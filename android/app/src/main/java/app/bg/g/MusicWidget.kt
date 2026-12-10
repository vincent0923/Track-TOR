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

/* The music widget on the home screen, laid out like Apple Music's, two fixed sizes: 4 × 2 (this) and 4 × 1
   (MusicWidgetMini). What the phone is playing (any app's media session, 薄g's own included), its cover in the widget's
   cover style (Covers), previous / play-pause / next and the lyrics key, which puts the lyrics over other apps
   (LyricOverlay). Its colours are the device's (the wallpaper's, Android 12 and later) or plain light / dark, chosen in
   its settings (a tap on the cover, or long-press › settings: WidgetSetup), and follow the phone's light or dark by themselves. Only 薄g's icon
   in the corner opens the app, a tap on the cover opens the settings and anywhere else does nothing; until 薄g may see
   what's playing, a tap on the cover or the words asks for it. It runs without the
   app: the notification listener (MediaListener) redraws it when a session changes */
open class MusicWidget : AppWidgetProvider() {
    override fun onUpdate(ctx: Context, mgr: AppWidgetManager, ids: IntArray) { render(ctx, true) }
    override fun onAppWidgetOptionsChanged(ctx: Context, mgr: AppWidgetManager, id: Int, o: Bundle?) { render(ctx, true) }

    override fun onReceive(ctx: Context, intent: Intent) {
        super.onReceive(ctx, intent)
        val a = intent.action ?: return
        if (!a.startsWith(ACT)) return
        val c = controller(ctx) ?: return
        val t = c.transportControls
        when (a.removePrefix(ACT)) {
            "prev" -> t.skipToPrevious(); "next" -> t.skipToNext()
            "toggle" -> if (c.playbackState?.state == PlaybackState.STATE_PLAYING) t.pause() else t.play()
        }
    }

    companion object {
        private const val ACT = "app.bg.g.widget."
        private var lastKey = ""

        fun granted(ctx: Context) = NotificationManagerCompat.getEnabledListenerPackages(ctx).contains(ctx.packageName)
        private fun controllers(ctx: Context): List<MediaController> = if (!granted(ctx)) emptyList() else runCatching {
            ctx.getSystemService(MediaSessionManager::class.java).getActiveSessions(ComponentName(ctx, MediaListener::class.java)) }.getOrDefault(emptyList())
        fun playing(c: MediaController) = c.playbackState?.state.let { it == PlaybackState.STATE_PLAYING || it == PlaybackState.STATE_BUFFERING }
        /* the session playing, else the latest one that has a song */
        fun controller(ctx: Context): MediaController? { val l = controllers(ctx)
            return l.firstOrNull { playing(it) } ?: l.firstOrNull { it.metadata != null } }
        fun title(m: MediaMetadata?) = m?.getString(MediaMetadata.METADATA_KEY_TITLE) ?: m?.getString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE)
        fun artist(m: MediaMetadata?) = m?.getString(MediaMetadata.METADATA_KEY_ARTIST) ?: m?.getString(MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE)
        /* a song's key, the same as the page's (title|artist) */
        fun songKey(c: MediaController?) = (title(c?.metadata) ?: "") + "|" + (artist(c?.metadata) ?: "")

        fun openIntent(ctx: Context) = Intent(Intent.ACTION_VIEW, Uri.parse("bgc://localhost/player")).setPackage(ctx.packageName)
        private fun key(ctx: Context, what: String) = PendingIntent.getBroadcast(ctx, what.hashCode(),
            Intent(ctx, MusicWidget::class.java).setAction(ACT + what), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        private fun tap(ctx: Context, what: String) = PendingIntent.getActivity(ctx, ("tap" + what).hashCode(),
            Intent(ctx, WidgetTap::class.java).setAction(what), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)

        /* redraw every music widget; force: even when nothing it shows has changed */
        fun render(ctx: Context, force: Boolean = false) {
            LyricOverlay.sync(ctx)
            val mgr = AppWidgetManager.getInstance(ctx)
            val big = mgr.getAppWidgetIds(ComponentName(ctx, MusicWidget::class.java)); val mini = mgr.getAppWidgetIds(ComponentName(ctx, MusicWidgetMini::class.java))
            if (big.isEmpty() && mini.isEmpty()) return
            val ok = granted(ctx); val c = if (ok) controller(ctx) else null; val m = c?.metadata
            val title = title(m); val artist = artist(m)
            val art = m?.let { it.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART) ?: it.getBitmap(MediaMetadata.METADATA_KEY_ART) ?: it.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON) }
            val on = c != null && playing(c); val sk = songKey(c)
            val k = listOf(ok, c?.packageName, title, artist, on, art?.let { System.identityHashCode(it) }, Wg.style(ctx), Wg.md(ctx, sk), Wg.lysub(ctx),
                ctx.getSharedPreferences("bgw", 0).all.hashCode(), ctx.resources.configuration.uiMode, appIcon(ctx), big.size, mini.size).joinToString("|")
            if (!force && k == lastKey) return; lastKey = k
            val sq = art?.let { runCatching { val s = minOf(it.width, it.height); val b = Bitmap.createBitmap(it, (it.width - s) / 2, (it.height - s) / 2, s, s)
                if (s > 400) Bitmap.createScaledBitmap(b, 400, 400, true) else b }.getOrNull() }
            val S = Song(ok, title, artist, sq, on, sk)
            if (big.isNotEmpty()) { val v = build(ctx, S, true); for (id in big) runCatching { mgr.updateAppWidget(id, v) } }
            if (mini.isNotEmpty()) { val v = build(ctx, S, false); for (id in mini) runCatching { mgr.updateAppWidget(id, v) } }
        }
        private class Song(val ok: Boolean, val title: String?, val artist: String?, val art: Bitmap?, val playing: Boolean, val key: String)

        /* 薄g's icon as it is on the home screen (the g chosen in the app): its number, and the picture with round corners */
        private fun appIcon(ctx: Context): Int = (2..7).firstOrNull { n -> runCatching { ctx.packageManager.getComponentEnabledSetting(ComponentName(ctx, "app.bg.g.IconG$n")) ==
            android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_ENABLED }.getOrDefault(false) } ?: 1
        private var iconN = 0; private var iconB: Bitmap? = null
        private fun iconBitmap(ctx: Context): Bitmap? { val n = appIcon(ctx); if (n == iconN && iconB != null) return iconB
            val id = ctx.resources.getIdentifier("ic_g${n}_bg", "drawable", ctx.packageName); if (id == 0) return null
            val src = runCatching { android.graphics.BitmapFactory.decodeResource(ctx.resources, id) }.getOrNull() ?: return null
            val S = 96; val out = Bitmap.createBitmap(S, S, Bitmap.Config.ARGB_8888); val cv = android.graphics.Canvas(out)
            val p = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG or android.graphics.Paint.FILTER_BITMAP_FLAG)
            cv.drawRoundRect(android.graphics.RectF(0f, 0f, S.toFloat(), S.toFloat()), S * .24f, S * .24f, p)
            p.xfermode = android.graphics.PorterDuffXfermode(android.graphics.PorterDuff.Mode.SRC_IN)
            cv.drawBitmap(src, android.graphics.Rect(0, 0, src.width, src.height), android.graphics.Rect(0, 0, S, S), p)
            iconN = n; iconB = out; return out }

        /* a colour from the resources, kept as a reference on Android 12 and later so the launcher follows the wallpaper and light / dark itself */
        private fun col(ctx: Context, v: RemoteViews, id: Int, method: String, res: Int) {
            if (Build.VERSION.SDK_INT >= 31) v.setColor(id, method, res) else v.setInt(id, method, ctx.getColor(res)) }

        private fun build(ctx: Context, s: Song, big: Boolean): RemoteViews {
            val d = ctx.resources.displayMetrics.density; val pl = Wg.pal(ctx)
            val v = RemoteViews(ctx.packageName, if (big) R.layout.widget_music_big else R.layout.widget_music)
            col(ctx, v, R.id.w_bgimg, "setColorFilter", pl.bg); if (big) col(ctx, v, R.id.w_band, "setColorFilter", pl.well)
            v.setTextViewText(R.id.w_title, s.title?.takeIf { it.isNotBlank() } ?: ctx.getString(if (s.ok) R.string.w_none else R.string.app_name))
            v.setTextViewText(R.id.w_artist, if (!s.ok) ctx.getString(R.string.w_allow) else s.artist ?: "")
            col(ctx, v, R.id.w_title, "setTextColor", pl.ink); col(ctx, v, R.id.w_artist, "setTextColor", pl.muted)
            val artPx = ((if (big) 140f else 44f) * minOf(d, 3f)).toInt()
            v.setImageViewBitmap(R.id.w_art, Covers.draw(ctx, Wg.style(ctx), s.art, artPx, big, s.playing, Wg.md(ctx, s.key), s.key, Wg.coverLook(ctx)))
            v.setImageViewResource(R.id.w_toggle, if (s.playing) R.drawable.w_pause else R.drawable.w_play)
            v.setContentDescription(R.id.w_toggle, ctx.getString(if (s.playing) R.string.w_pause else R.string.w_play))
            for (i in listOfNotNull(if (big) R.id.w_prev else null, R.id.w_toggle, R.id.w_next)) col(ctx, v, i, "setColorFilter", pl.ink)
            if (Wg.lysub(ctx) == true) col(ctx, v, R.id.w_lyric, "setColorFilter", if (Wg.dev(ctx)) R.color.w_ac else pl.ink)
            else v.setInt(R.id.w_lyric, "setColorFilter", Wg.alpha(ctx.getColor(pl.ink), .45f))
            if (big) v.setOnClickPendingIntent(R.id.w_prev, key(ctx, "prev"))
            v.setOnClickPendingIntent(R.id.w_next, key(ctx, "next"))
            v.setOnClickPendingIntent(R.id.w_toggle, key(ctx, "toggle")); v.setOnClickPendingIntent(R.id.w_lyric, tap(ctx, "lyric"))
            iconBitmap(ctx)?.let { v.setImageViewBitmap(R.id.w_app, it) }
            v.setOnClickPendingIntent(R.id.w_app, PendingIntent.getActivity(ctx, 7, openIntent(ctx), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE))
            /* a tap on the widget itself does nothing (without this some launchers open the app); on the cover, the settings */
            v.setOnClickPendingIntent(android.R.id.background, key(ctx, "noop"))
            v.setOnClickPendingIntent(R.id.w_art, PendingIntent.getActivity(ctx, 8, Intent(ctx, WidgetSetup::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE))
            if (!s.ok) { val ask = tap(ctx, "allow"); v.setOnClickPendingIntent(R.id.w_body, ask); v.setOnClickPendingIntent(R.id.w_art, ask) }
            return v
        }
    }
}

/* the 4 × 1 music widget: the same as the 4 × 2 one, drawn small (MusicWidget.render draws both) */
class MusicWidgetMini : MusicWidget()
