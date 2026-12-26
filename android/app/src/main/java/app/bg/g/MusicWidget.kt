package app.bg.g

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.media.MediaMetadata
import android.media.session.MediaController
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.widget.RemoteViews
import androidx.core.app.NotificationManagerCompat

/* The music widget on the home screen, laid out like Apple Music's. One widget, stretched to any height: one row (widget_music),
   two (widget_music_big), more: one big cover (widget_music_poster); see wide. The lyrics one (MusicWidgetTall) is chosen
   by itself and stays 4 × 4. At 4 × 4 a tap on the cover turns that widget over: the big cover to the lyrics, and back (flip). What the phone is playing (any app's media session, 薄g's own included), its cover in the widget's
   cover style, floating (Covers), previous / play-pause / next and the lyrics key, which puts the lyrics over other apps
   (LyricOverlay). Its colours are the cover's (Covers.wash); how see-through it is is set in its
   settings (the thin gear in the corner: WidgetSetup). Nothing
   on it opens the app; until 薄g may see what's playing, a tap on the cover or the words asks for it. It runs without the
   app: the notification listener (MediaListener) redraws it when a session changes */
open class MusicWidget : AppWidgetProvider() {
    /* the broadcast is kept open until the drawing is done, so the system doesn't stop the app before it */
    private fun redraw(ctx: Context) { val r = goAsync(); render(ctx, true) { r?.finish() } }
    override fun onUpdate(ctx: Context, mgr: AppWidgetManager, ids: IntArray) { redraw(ctx) }
    override fun onAppWidgetOptionsChanged(ctx: Context, mgr: AppWidgetManager, id: Int, o: Bundle?) { redraw(ctx) }

    override fun onDeleted(ctx: Context, ids: IntArray) { val f = flips(ctx); if (ids.any { it in f }) setFlips(ctx, f - ids.toSet()) }

    override fun onReceive(ctx: Context, intent: Intent) {
        super.onReceive(ctx, intent)
        val a = intent.action ?: return
        if (!a.startsWith(ACT)) return
        val what = a.removePrefix(ACT); if (what == "swiped") { MusicNote.swiped(); return }
        if (what == "flip") { flip(ctx, intent.getIntExtra("id", 0)); redraw(ctx); return }
        if (what !in listOf("prev", "next", "toggle")) return
        /* skips at most one per 0.7 s, like the app's player (SP_SKIP_MS): taps in between are dropped, not queued */
        if (what != "toggle") { val n = android.os.SystemClock.elapsedRealtime(); if (n - lastSkip < SKIP_MS) return; lastSkip = n }
        val c = runCatching { Players.target(ctx) ?: controller(ctx) }.getOrNull() ?: return
        val res = goAsync()
        runCatching { Players.command(ctx, c, what) { render(ctx, true) { res.finish() } } }.onFailure { fail(ctx, "key", it); res.finish() }
    }

    companion object {
        private const val ACT = "app.bg.g.widget."
        /* every size there is */
        val KINDS = listOf(MusicWidget::class.java, MusicWidgetMini::class.java, MusicWidgetTall::class.java, MusicWidgetPoster::class.java)
        /* where the look changes, in dp: one row, two rows, more */
        private const val MID_H = 125; private const val BIG_H = 245
        private var lastKey = ""
        /* the 4 × 4 widgets turned over by a tap on their cover, kept by id: a big cover showing the lyrics, or the lyrics one the big cover */
        private fun flips(ctx: Context): Set<Int> = ctx.getSharedPreferences("bgw", 0).getStringSet("flip", null)?.mapNotNull { it.toIntOrNull() }?.toSet() ?: emptySet()
        private fun setFlips(ctx: Context, s: Set<Int>) { ctx.getSharedPreferences("bgw", 0).edit().putStringSet("flip", s.map { it.toString() }.toSet()).apply() }
        private fun flip(ctx: Context, id: Int) { if (id != 0) flips(ctx).let { setFlips(ctx, if (id in it) it - id else it + id) } }
        private fun flipKey(ctx: Context, id: Int) = PendingIntent.getBroadcast(ctx, id, Intent(ctx, MusicWidget::class.java).setAction(ACT + "flip").putExtra("id", id),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        private const val SKIP_MS = 700L; private var lastSkip = 0L

        fun granted(ctx: Context) = NotificationManagerCompat.getEnabledListenerPackages(ctx).contains(ctx.packageName)
        /* the sessions it may follow: with favourite players chosen, only theirs (and 薄g's own); the others playing are
           only noted (Players.saw), to be offered first among the favourites to choose */
        fun sessions(ctx: Context): List<MediaController> = if (!granted(ctx)) emptyList() else runCatching {
            val l = ctx.getSystemService(MediaSessionManager::class.java).getActiveSessions(ComponentName(ctx, MediaListener::class.java))
            Players.saw(ctx, l); l.filter { Players.allowed(ctx, it.packageName) } }.getOrDefault(emptyList())
        /* playing: and not a left-behind session. Apple Music (and others) can leave an old session behind that keeps
           saying "playing" the song it had when a new one took over; its clock then runs past the song's end */
        fun playing(c: MediaController): Boolean { val st = c.playbackState ?: return false
            if (st.state != PlaybackState.STATE_PLAYING && st.state != PlaybackState.STATE_BUFFERING) return false
            val dur = runCatching { c.metadata?.getLong(MediaMetadata.METADATA_KEY_DURATION) ?: 0L }.getOrDefault(0L)
            if (dur <= 0 || st.state != PlaybackState.STATE_PLAYING) return true
            val pos = st.position + ((android.os.SystemClock.elapsedRealtime() - st.lastPositionUpdateTime) * st.playbackSpeed).toLong()
            return pos < dur + 15_000 }
        /* of the sessions playing, the one the phone shows (its media notification, what the status bar and vivo's
           island follow), then the one whose state changed last */
        fun best(l: List<MediaController>): MediaController? { val shown = MediaListener.shown()
            return l.filter { playing(it) }.maxWithOrNull(compareBy<MediaController>({ it.sessionToken in shown }, { it.playbackState?.lastPositionUpdateTime ?: 0L })) }
        /* the session playing, else the latest one that has a song */
        fun controller(ctx: Context): MediaController? { val l = sessions(ctx)
            return best(l) ?: l.firstOrNull { it.metadata != null && it.sessionToken in MediaListener.shown() } ?: l.firstOrNull { it.metadata != null } }
        fun title(m: MediaMetadata?) = m?.getString(MediaMetadata.METADATA_KEY_TITLE) ?: m?.getString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE)
        fun artist(m: MediaMetadata?) = m?.getString(MediaMetadata.METADATA_KEY_ARTIST) ?: m?.getString(MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE)
        /* a song's key, the same as the page's (title|artist) */
        fun songKey(c: MediaController?) = (title(c?.metadata) ?: "") + "|" + (artist(c?.metadata) ?: "")

        fun openIntent(ctx: Context) = Intent(Intent.ACTION_VIEW, Uri.parse(ctx.getString(R.string.scheme) + "://localhost/player")).setPackage(ctx.packageName)
        fun key(ctx: Context, what: String) = PendingIntent.getBroadcast(ctx, what.hashCode(),
            Intent(ctx, MusicWidget::class.java).setAction(ACT + what), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        private fun tap(ctx: Context, what: String) = PendingIntent.getActivity(ctx, ("tap" + what).hashCode(),
            Intent(ctx, WidgetTap::class.java).setAction(what), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)

        /* redraw every music widget; force: even when nothing it shows has changed */
        /* never lets an error leave the widget blank (the launcher then shows its own empty "loading" box for good): each
           step on its own, a plain cover when the drawn one fails; what went wrong is kept (fail) and shown at the bottom
           of the widget's settings */
        /* on the music thread (Work), never the caller's; later: only a song changed, so it may wait for the page's slide; after: once it's drawn */
        fun render(ctx: Context, force: Boolean = false, later: Boolean = false, after: (() -> Unit)? = null) = Work.redraw(ctx, force, later, after)
        fun drawNow(ctx: Context, force: Boolean) { try { draw(ctx, force) } catch (e: Throwable) { fail(ctx, "render", e) } }
        fun fail(ctx: Context, where: String, e: Throwable) { runCatching {
            val t = where + ": " + e.javaClass.simpleName + " " + (e.message ?: "").take(160) + " @ " + e.stackTrace.take(3).joinToString(" < ") { it.fileName + ":" + it.lineNumber }
            ctx.getSharedPreferences("bgw", 0).edit().putString("err", t).putLong("errAt", System.currentTimeMillis()).apply() } }
        private fun draw(ctx: Context, force: Boolean) {
            runCatching { LyricOverlay.sync(ctx) }.onFailure { fail(ctx, "lyrics", it) }
            runCatching { RainOverlay.sync(ctx) }.onFailure { fail(ctx, "rain", it) }
            val mgr = AppWidgetManager.getInstance(ctx)
            val (big, mini, lyr, pos) = KINDS.map { mgr.getAppWidgetIds(ComponentName(ctx, it)) }
            val n = big.size + mini.size + lyr.size + pos.size; val turned = flips(ctx)
            /* all but the lyrics one: what each is now, by its size (the size it was put down as, when the launcher doesn't say) */
            val wide = listOf(big to 156, mini to 62, pos to 330).flatMap { (ids, dh) -> ids.map { it to size(mgr.getAppWidgetOptions(it), dh) } } +
                lyr.filter { it in turned }.map { it to size(mgr.getAppWidgetOptions(it), 330).let { (w, h) -> w to h.coerceAtLeast(BIG_H) } }
            /* the ones showing the lyrics now: the lyrics widget, and a big cover turned over */
            val tall = (lyr.filter { it !in turned } + wide.filter { (id, o) -> id !in lyr && id in turned && o.second >= BIG_H }.map { it.first }).toIntArray()
            runCatching { WidgetLyrics.ids(ctx, tall) }
            runCatching { WidgetKeep.schedule(ctx, n > 0 || MusicNote.on(ctx)) }.onFailure { fail(ctx, "keep", it) }
            if (n == 0 && !MusicNote.on(ctx)) return
            val ok = granted(ctx); val all = if (ok) sessions(ctx) else emptyList()   /* asked of the phone once per redraw */
            val c = if (ok) Players.target(ctx, all) else null; val m = c?.metadata
            /* the music app it's for (playing, or the one play would start), in grey beside the song's name */
            val pk = if (ok) Players.shown(ctx, all) else null
            /* a favourite playing becomes the one last used */
            if (c != null && playing(c) && c.packageName in Players.fav(ctx) && c.packageName != Players.last(ctx)) { Players.setLast(ctx, c.packageName); WidgetPlugin.playerChanged(c.packageName) }
            val title = title(m); val artist = artist(m)
            val art = m?.let { it.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART) ?: it.getBitmap(MediaMetadata.METADATA_KEY_ART) ?: it.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON) }
            val on = c != null && playing(c); val sk = songKey(c)
            val k = listOf(ok, c?.packageName, pk, title, artist, on, art?.let { System.identityHashCode(it) }, Wg.style(ctx), Wg.md(ctx, sk), Wg.lysub(ctx),
                ctx.getSharedPreferences("bgw", 0).all.hashCode(), ctx.resources.configuration.uiMode, wide, tall.toList()).joinToString("|")
            if (!force && k == lastKey) return; lastKey = k
            val sq = art?.let { runCatching { val s = minOf(it.width, it.height); val b = Bitmap.createBitmap(it, (it.width - s) / 2, (it.height - s) / 2, s, s)
                val top = if (wide.any { it.second.second >= BIG_H }) 900 else 400; if (s > top) Bitmap.createScaledBitmap(b, top, top, true) else b }.getOrNull() }
            val S = Song(ok, title, artist, sq, on, sk, pk)
            /* the same song as a notification, when that's on (MusicNote) */
            if (MusicNote.on(ctx)) runCatching { MusicNote.show(ctx, sk, title, artist, sq, on, pk) }.onFailure { fail(ctx, "note", it) }
            /* each size on its own: built, then put up; a failure is tried once more without the cover */
            fun put(ids: IntArray, make: (Song) -> RemoteViews) { if (ids.isEmpty()) return
                val v = runCatching { make(S) }.getOrElse { fail(ctx, "build", it); runCatching { make(Song(S.ok, S.title, S.artist, null, S.playing, S.key, null)) }.getOrNull() } ?: return
                for (id in ids) runCatching { mgr.updateAppWidget(id, v) }.onFailure { fail(ctx, "update", it)
                    runCatching { mgr.updateAppWidget(id, make(Song(S.ok, S.title, S.artist, null, S.playing, S.key, null))) } } }
            fun turn(v: RemoteViews, id: Int, s: Song) { if (s.ok) { val f = flipKey(ctx, id); v.setOnClickPendingIntent(R.id.w_art, f); v.setOnClickPendingIntent(R.id.w_full, f) } }
            for ((id, o) in wide) if (id !in tall) put(intArrayOf(id)) { s -> wide(ctx, s, o.first, o.second).also { v -> if (o.second >= BIG_H) turn(v, id, s) } }
            for (id in tall) put(intArrayOf(id)) { s -> size(mgr.getAppWidgetOptions(id), 330).let { (w, h) -> build(ctx, s, w, h.coerceAtLeast(200), R.layout.widget_music_tall) }.also { v -> turn(v, id, s); runCatching { WidgetLyrics.fill(ctx, v) }.onFailure { fail(ctx, "lines", it) } } }
        }
        private class Song(val ok: Boolean, val title: String?, val artist: String?, val art: Bitmap?, val playing: Boolean, val key: String, val app: String?)

        /* the keys that do the same on every size: previous, next, play / pause, lyrics, the gear, a tap that does nothing */
        private fun wire(ctx: Context, v: RemoteViews, s: Song, prev: Boolean) {
            if (prev) v.setOnClickPendingIntent(R.id.w_prev, key(ctx, "prev"))
            v.setOnClickPendingIntent(R.id.w_next, key(ctx, "next"))
            /* playing: paused right here; otherwise play goes through WidgetTap, which may start or open the player (Players.play) */
            v.setOnClickPendingIntent(R.id.w_toggle, if (s.playing) key(ctx, "toggle") else tap(ctx, "play"))
            v.setImageViewResource(R.id.w_toggle, if (s.playing) R.drawable.w_pause else R.drawable.w_play)
            v.setContentDescription(R.id.w_toggle, ctx.getString(if (s.playing) R.string.w_pause else R.string.w_play))
            v.setOnClickPendingIntent(R.id.w_lyric, tap(ctx, "lyric"))
            /* the gear: the settings. Taps off the keys land on w_catch, under everything, and do nothing (the widget itself
               isn't made a key, which some launchers press down whole) */
            v.setOnClickPendingIntent(R.id.w_catch, key(ctx, "noop"))
            v.setOnClickPendingIntent(R.id.w_app, PendingIntent.getActivity(ctx, 8, Intent(ctx, WidgetSetup::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE))
            if (!s.ok) { val ask = tap(ctx, "allow"); v.setOnClickPendingIntent(R.id.w_body, ask); v.setOnClickPendingIntent(R.id.w_art, ask) } }
        /* the music app's icon, in white like the other small keys: opens that app */
        private fun app(ctx: Context, v: RemoteViews, s: Song, d: Float) {
            val ai = s.app?.let { runCatching { Players.icon(ctx, it, (28 * d).toInt(), true, 0xD9FFFFFF.toInt()) }.getOrNull() }
            v.setViewVisibility(R.id.w_player, if (ai != null) android.view.View.VISIBLE else android.view.View.GONE)
            if (ai != null) { v.setImageViewBitmap(R.id.w_player, ai); v.setInt(R.id.w_player, "setImageAlpha", 200)
                v.setContentDescription(R.id.w_player, s.app?.let { Players.label(ctx, it) })
                /* the icon opens that music app (the gear has the settings) */
                val go = s.app?.let { ctx.packageManager.getLaunchIntentForPackage(it) }
                if (go != null) v.setOnClickPendingIntent(R.id.w_player, PendingIntent.getActivity(ctx, 9, go.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)) } }

        private fun words(ctx: Context, v: RemoteViews, s: Song) {
            v.setTextViewText(R.id.w_title, s.title?.takeIf { it.isNotBlank() } ?: ctx.getString(if (s.ok) R.string.w_none else R.string.app_name))
            v.setTextViewText(R.id.w_artist, if (!s.ok) ctx.getString(R.string.w_allow) else s.artist ?: "") }

        /* a widget's size upright in dp: the narrow width, the tall height (dh when the launcher doesn't say, or says nonsense) */
        private fun size(o: Bundle?, dh: Int) = (o?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH) ?: 0).let { if (it in 200..700) it else 330 } to
            (o?.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT) ?: 0).let { if (it in 40..900) it else dh }

        /* the widget that can be stretched: its look by its height */
        private fun wide(ctx: Context, s: Song, w: Int, h: Int) = if (h < MID_H) build(ctx, s, w, h, R.layout.widget_music) else if (h < BIG_H) build(ctx, s, w, h, R.layout.widget_music_big) else buildPoster(ctx, s, w, h)

        /* every size's card: the cover's own colours, washed out (Covers.wash), as see-through as set; the bar under the keys in the deepest of them, which it gives back */
        private fun paint(ctx: Context, v: RemoteViews, s: Song, w: Int, h: Int): Int {
            val d = minOf(ctx.resources.displayMetrics.density, 3f); val (card, deep) = Covers.wash(s.art, (w * d).toInt(), (h * d).toInt(), 22 * d, Wg.coverLook(ctx).ac)
            v.setImageViewBitmap(R.id.w_bgimg, card); v.setInt(R.id.w_bgimg, "setImageAlpha", Wg.BG_ALPHA[Wg.bgA(ctx)])
            v.setInt(R.id.w_band, "setColorFilter", deep); v.setInt(R.id.w_band, "setImageAlpha", 224); return deep }

        /* one big cover: the plain one over the whole card while that cuts off no more than an eighth of it, anything else
           whole, over the bar, on a card of its own colours */
        private fun buildPoster(ctx: Context, s: Song, w: Int, h: Int): RemoteViews {
            val d = minOf(ctx.resources.displayMetrics.density, 3f); val v = RemoteViews(ctx.packageName, R.layout.widget_music_poster)
            val look = Wg.coverLook(ctx); val st = Wg.style(ctx)
            val full = s.art != null && st == "plain" && minOf(w, h) >= maxOf(w, h) * .875f
            val deep = paint(ctx, v, s, w, h); if (full) v.setInt(R.id.w_bgimg, "setImageAlpha", 0)
            v.setViewVisibility(R.id.w_full, if (full) android.view.View.VISIBLE else android.view.View.GONE); v.setViewVisibility(R.id.w_art, if (full) android.view.View.GONE else android.view.View.VISIBLE)
            if (full) v.setImageViewBitmap(R.id.w_full, if (Build.VERSION.SDK_INT >= 31) s.art else Covers.round(s.art!!, w, h, 22f))
            /* clear of the small keys at the right */
            else { v.setViewPadding(R.id.w_art, 0, 0, (46 * ctx.resources.displayMetrics.density).toInt(), 0); val px = (minOf(w - 50, h - 78) * d).toInt().coerceIn(200, 800)
                v.setImageViewBitmap(R.id.w_art, runCatching { Covers.draw(ctx, st, s.art, px, true, s.playing, Wg.md(ctx, s.key), s.key, look, s.title?.takeIf { it.isNotBlank() }?.let { it to (s.artist ?: "") }) }
                    .getOrElse { fail(ctx, "cover", it); Covers.draw(ctx, "plain", null, 400, true, s.playing, null, s.key, look) }) }
            words(ctx, v, s); wire(ctx, v, s, true)
            app(ctx, v, s, d)
            /* on the photo itself the small keys need a ground: the bar's shape and colour, behind all of them */
            v.setViewVisibility(R.id.w_keysbg, if (full) android.view.View.VISIBLE else android.view.View.GONE)
            v.setInt(R.id.w_keysbg, "setColorFilter", deep); v.setInt(R.id.w_keysbg, "setImageAlpha", 224)
            v.setInt(R.id.w_lyric, "setImageAlpha", if (Wg.lysub(ctx) == true) 255 else 120)
            return v }

        private fun build(ctx: Context, s: Song, w: Int, h: Int, layout: Int): RemoteViews {
            val d = minOf(ctx.resources.displayMetrics.density, 3f); val big = layout != R.layout.widget_music; val tall = layout == R.layout.widget_music_tall
            val v = RemoteViews(ctx.packageName, layout)
            paint(ctx, v, s, w, h)
            if (tall) v.setOnClickPendingIntent(R.id.w_lyfind, PendingIntent.getActivity(ctx, 10, Intent(ctx, WidgetSetup::class.java).putExtra("lyfind", true)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE))
            val artPx = ((if (tall) 114 else h - 10).coerceIn(40, 190) * d).toInt()
            v.setImageViewBitmap(R.id.w_art, runCatching { Covers.draw(ctx, Wg.style(ctx), s.art, artPx, big, s.playing, Wg.md(ctx, s.key), s.key, Wg.coverLook(ctx)) }
                .getOrElse { fail(ctx, "cover", it); Covers.draw(ctx, "plain", null, artPx, big, s.playing, null, s.key, Wg.coverLook(ctx)) })
            v.setInt(R.id.w_lyric, "setImageAlpha", if (Wg.lysub(ctx) == true) 255 else 120)
            words(ctx, v, s); wire(ctx, v, s, big)
            /* two rows: the words under the small keys, the whole width theirs; lower, or over the lyrics: beside them. One row, narrow: no lyrics key */
            val D = ctx.resources.displayMetrics.density; fun px(n: Int) = (n * D).toInt()
            if (big) { app(ctx, v, s, d); if (!tall && h >= 145) v.setViewPadding(R.id.w_body, 0, px(34), 0, 0) else v.setViewPadding(R.id.w_body, 0, 0, px(if (s.app != null) 120 else 84), 0) }
            else v.setViewVisibility(R.id.w_lyric, if (w < 340) android.view.View.GONE else android.view.View.VISIBLE)
            return v
        }
    }
}

/* the 4 × 4 music widget: the 4 × 2 one with the lyrics under it (WidgetLyrics keeps them moving) */
class MusicWidgetTall : MusicWidget()

/* put down as 4 × 4 or 4 × 1 before the widget could be stretched: the same widget now, kept for those on a home screen */
class MusicWidgetPoster : MusicWidget()
class MusicWidgetMini : MusicWidget()
