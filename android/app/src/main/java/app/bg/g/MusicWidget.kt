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
import android.view.KeyEvent
import android.widget.RemoteViews
import androidx.core.app.NotificationManagerCompat

/* The music widget on the home screen, laid out like Apple Music's, two fixed sizes: 4 × 2 (this) and 4 × 1
   (MusicWidgetMini). What the phone is playing (any app's media session, 薄g's own included), its cover in the widget's
   cover style, floating (Covers), previous / play-pause / next and the lyrics key, which puts the lyrics over other apps
   (LyricOverlay). Its colours follow the phone's light or dark by themselves; how see-through it is is set in its
   settings (the thin gear in the corner: WidgetSetup). Nothing
   on it opens the app; until 薄g may see what's playing, a tap on the cover or the words asks for it. It runs without the
   app: the notification listener (MediaListener) redraws it when a session changes */
open class MusicWidget : AppWidgetProvider() {
    override fun onUpdate(ctx: Context, mgr: AppWidgetManager, ids: IntArray) { render(ctx, true) }
    override fun onAppWidgetOptionsChanged(ctx: Context, mgr: AppWidgetManager, id: Int, o: Bundle?) { render(ctx, true) }

    override fun onReceive(ctx: Context, intent: Intent) {
        super.onReceive(ctx, intent)
        val a = intent.action ?: return
        if (!a.startsWith(ACT)) return
        val what = a.removePrefix(ACT); if (what !in listOf("prev", "next", "toggle")) return
        val c = runCatching { Players.target(ctx) ?: controller(ctx) }.getOrNull() ?: return
        /* sent to the session shown; some players (Apple Music) leave that one deaf at times while another of theirs
           plays: if it was playing and nothing about it has moved a moment later, the system's own media key, which goes
           to the app the phone is really playing (that one, then) */
        val before = stamp(c); val res = goAsync()
        runCatching { val t = c.transportControls
            when (what) { "prev" -> t.skipToPrevious(); "next" -> t.skipToNext()
                else -> if (c.playbackState?.state == PlaybackState.STATE_PLAYING) t.pause() else t.play() } }.onFailure { fail(ctx, "key", it) }
        android.os.Handler(android.os.Looper.getMainLooper()).postDelayed({ try {
            val now = sessions(ctx).firstOrNull { it.sessionToken == c.sessionToken }
            if (playing(c) && (now == null || stamp(now) == before)) runCatching {
                val code = when (what) { "prev" -> KeyEvent.KEYCODE_MEDIA_PREVIOUS; "next" -> KeyEvent.KEYCODE_MEDIA_NEXT; else -> KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE }
                val am = ctx.getSystemService(android.media.AudioManager::class.java); val t = android.os.SystemClock.uptimeMillis()
                am.dispatchMediaKeyEvent(KeyEvent(t, t, KeyEvent.ACTION_DOWN, code, 0)); am.dispatchMediaKeyEvent(KeyEvent(t, t, KeyEvent.ACTION_UP, code, 0)) }
                .onFailure { fail(ctx, "mediakey", it) }
            render(ctx, true) } finally { res.finish() } }, 900)
    }
    /* what a session says about itself: a key that worked changes it (state, clock or song) */
    private fun stamp(c: MediaController) = listOf(c.playbackState?.state, c.playbackState?.lastPositionUpdateTime, songKey(c)).joinToString("|")

    companion object {
        private const val ACT = "app.bg.g.widget."
        private var lastKey = ""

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
        private fun key(ctx: Context, what: String) = PendingIntent.getBroadcast(ctx, what.hashCode(),
            Intent(ctx, MusicWidget::class.java).setAction(ACT + what), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        private fun tap(ctx: Context, what: String) = PendingIntent.getActivity(ctx, ("tap" + what).hashCode(),
            Intent(ctx, WidgetTap::class.java).setAction(what), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)

        /* redraw every music widget; force: even when nothing it shows has changed */
        /* never lets an error leave the widget blank (the launcher then shows its own empty "loading" box for good): each
           step on its own, a plain cover when the drawn one fails; what went wrong is kept (fail) and shown at the bottom
           of the widget's settings */
        fun render(ctx: Context, force: Boolean = false) { try { draw(ctx, force) } catch (e: Throwable) { fail(ctx, "render", e) } }
        fun fail(ctx: Context, where: String, e: Throwable) { runCatching {
            val t = where + ": " + e.javaClass.simpleName + " " + (e.message ?: "").take(160) + " @ " + e.stackTrace.take(3).joinToString(" < ") { it.fileName + ":" + it.lineNumber }
            ctx.getSharedPreferences("bgw", 0).edit().putString("err", t).putLong("errAt", System.currentTimeMillis()).apply() } }
        private fun draw(ctx: Context, force: Boolean) {
            runCatching { LyricOverlay.sync(ctx) }.onFailure { fail(ctx, "lyrics", it) }
            runCatching { RainOverlay.sync(ctx) }.onFailure { fail(ctx, "rain", it) }
            val mgr = AppWidgetManager.getInstance(ctx)
            val big = mgr.getAppWidgetIds(ComponentName(ctx, MusicWidget::class.java)); val mini = mgr.getAppWidgetIds(ComponentName(ctx, MusicWidgetMini::class.java))
            val tall = mgr.getAppWidgetIds(ComponentName(ctx, MusicWidgetTall::class.java)); runCatching { WidgetLyrics.ids(ctx, tall) }
            runCatching { WidgetKeep.schedule(ctx, big.isNotEmpty() || mini.isNotEmpty() || tall.isNotEmpty()) }.onFailure { fail(ctx, "keep", it) }
            if (big.isEmpty() && mini.isEmpty() && tall.isEmpty()) return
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
                ctx.getSharedPreferences("bgw", 0).all.hashCode(), ctx.resources.configuration.uiMode, big.size, mini.size, tall.size).joinToString("|")
            if (!force && k == lastKey) return; lastKey = k
            val sq = art?.let { runCatching { val s = minOf(it.width, it.height); val b = Bitmap.createBitmap(it, (it.width - s) / 2, (it.height - s) / 2, s, s)
                if (s > 400) Bitmap.createScaledBitmap(b, 400, 400, true) else b }.getOrNull() }
            val S = Song(ok, title, artist, sq, on, sk, pk)
            /* each size on its own: built, then put up; a failure is tried once more without the cover */
            fun put(ids: IntArray, make: (Song) -> RemoteViews) { if (ids.isEmpty()) return
                val v = runCatching { make(S) }.getOrElse { fail(ctx, "build", it); runCatching { make(Song(S.ok, S.title, S.artist, null, S.playing, S.key, null)) }.getOrNull() } ?: return
                for (id in ids) runCatching { mgr.updateAppWidget(id, v) }.onFailure { fail(ctx, "update", it)
                    runCatching { mgr.updateAppWidget(id, make(Song(S.ok, S.title, S.artist, null, S.playing, S.key, null))) } } }
            put(big) { build(ctx, it, true) }
            put(tall) { s -> build(ctx, s, true, R.layout.widget_music_tall).also { v -> runCatching { WidgetLyrics.fill(ctx, v) }.onFailure { fail(ctx, "lines", it) } } }
            put(mini) { build(ctx, it, false) }
        }
        private class Song(val ok: Boolean, val title: String?, val artist: String?, val art: Bitmap?, val playing: Boolean, val key: String, val app: String?)

        /* a colour from the resources, kept as a reference on Android 12 and later so the launcher follows light / dark itself */
        private fun col(ctx: Context, v: RemoteViews, id: Int, method: String, res: Int) {
            if (Build.VERSION.SDK_INT >= 31) v.setColor(id, method, res) else v.setInt(id, method, ctx.getColor(res)) }

        private fun build(ctx: Context, s: Song, big: Boolean, layout: Int = if (big) R.layout.widget_music_big else R.layout.widget_music): RemoteViews {
            val d = ctx.resources.displayMetrics.density; val pl = Wg.PAL; val cs = Wg.cols(ctx)
            val v = RemoteViews(ctx.packageName, layout)
            /* a colour, kept as a resource so the launcher follows light / dark itself */
            @Suppress("UNUSED_PARAMETER") fun set(id: Int, m: String, res: (Wg.Pal) -> Int, n: Int) = col(ctx, v, id, m, res(pl))
            set(R.id.w_bgimg, "setColorFilter", { it.bg }, cs.bg); if (big) set(R.id.w_band, "setColorFilter", { it.well }, cs.well)
            val ba = Wg.BG_ALPHA[Wg.bgA(ctx)]; v.setInt(R.id.w_bgimg, "setImageAlpha", ba); if (big) v.setInt(R.id.w_band, "setImageAlpha", maxOf(ba, 110))
            v.setTextViewText(R.id.w_title, s.title?.takeIf { it.isNotBlank() } ?: ctx.getString(if (s.ok) R.string.w_none else R.string.app_name))
            v.setTextViewText(R.id.w_artist, if (!s.ok) ctx.getString(R.string.w_allow) else s.artist ?: "")
            set(R.id.w_title, "setTextColor", { it.ink }, cs.ink); set(R.id.w_artist, "setTextColor", { it.muted }, cs.muted)
            if (layout == R.layout.widget_music_tall) { set(R.id.w_lyfind, "setColorFilter", { it.muted }, cs.muted)
                v.setOnClickPendingIntent(R.id.w_lyfind, PendingIntent.getActivity(ctx, 10, Intent(ctx, WidgetSetup::class.java).putExtra("lyfind", true)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE))
                for (i in listOf(R.id.w_l1, R.id.w_l3, R.id.w_l4, R.id.w_pos, R.id.w_dur)) set(i, "setTextColor", { it.muted }, cs.muted)
                set(R.id.w_l2, "setTextColor", { it.ink }, cs.ink) }
            val artPx = ((if (big) 114f else 84f) * minOf(d, 3f)).toInt()
            v.setImageViewBitmap(R.id.w_art, runCatching { Covers.draw(ctx, Wg.style(ctx), s.art, artPx, big, s.playing, Wg.md(ctx, s.key), s.key, Wg.coverLook(ctx)) }
                .getOrElse { fail(ctx, "cover", it); Covers.draw(ctx, "plain", null, artPx, big, s.playing, null, s.key, Wg.coverLook(ctx)) })
            v.setImageViewResource(R.id.w_toggle, if (s.playing) R.drawable.w_pause else R.drawable.w_play)
            v.setContentDescription(R.id.w_toggle, ctx.getString(if (s.playing) R.string.w_pause else R.string.w_play))
            for (i in listOfNotNull(if (big) R.id.w_prev else null, R.id.w_toggle, R.id.w_next)) set(i, "setColorFilter", { it.ink }, cs.ink)
            if (Wg.lysub(ctx) == true) set(R.id.w_lyric, "setColorFilter", { R.color.w_ac }, cs.ac)
            else v.setInt(R.id.w_lyric, "setColorFilter", Wg.alpha(cs.ink, .45f))
            if (big) v.setOnClickPendingIntent(R.id.w_prev, key(ctx, "prev"))
            v.setOnClickPendingIntent(R.id.w_next, key(ctx, "next"))
            /* playing: paused right here; otherwise play goes through WidgetTap, which may start or open the player (Players.play) */
            v.setOnClickPendingIntent(R.id.w_toggle, if (s.playing) key(ctx, "toggle") else tap(ctx, "play"))
            val ai = if (!big) null else s.app?.let { runCatching { Players.icon(ctx, it, (28 * minOf(d, 3f)).toInt(), true, Wg.cols(ctx).muted) }.getOrNull() }
            if (big) v.setViewVisibility(R.id.w_player, if (ai != null) android.view.View.VISIBLE else android.view.View.GONE)
            if (ai != null) { v.setImageViewBitmap(R.id.w_player, ai); v.setInt(R.id.w_player, "setImageAlpha", 200)
                v.setContentDescription(R.id.w_player, s.app?.let { Players.label(ctx, it) })
                /* the icon opens that music app (the gear has the settings) */
                val go = s.app?.let { ctx.packageManager.getLaunchIntentForPackage(it) }
                if (go != null) v.setOnClickPendingIntent(R.id.w_player, PendingIntent.getActivity(ctx, 9, go.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)) }
 v.setOnClickPendingIntent(R.id.w_lyric, tap(ctx, "lyric"))
            /* the gear: the settings. Taps off the keys land on w_catch, under everything, and do nothing (the widget itself
               isn't made a key, which some launchers press down whole) */
            v.setOnClickPendingIntent(R.id.w_catch, key(ctx, "noop"))
            set(R.id.w_app, "setColorFilter", { it.muted }, cs.muted)
            v.setOnClickPendingIntent(R.id.w_app, PendingIntent.getActivity(ctx, 8, Intent(ctx, WidgetSetup::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE))
            if (!s.ok) { val ask = tap(ctx, "allow"); v.setOnClickPendingIntent(R.id.w_body, ask); v.setOnClickPendingIntent(R.id.w_art, ask) }
            return v
        }
    }
}

/* the 4 × 4 music widget: the 4 × 2 one with the lyrics under it (WidgetLyrics keeps them moving) */
class MusicWidgetTall : MusicWidget()

/* the 4 × 1 music widget: the same as the 4 × 2 one, drawn small (MusicWidget.render draws both) */
class MusicWidgetMini : MusicWidget()
