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
import android.util.SizeF
import android.widget.RemoteViews
import androidx.core.app.NotificationManagerCompat

/* The music widget on the home screen, made to look like the app's own player: one row is the player bar, two or more
   the big player card (the background is a picture of the app's own, Wg; the colours are the theme's). What the phone
   is playing (any app's media session, 薄g's own included), its cover in the widget's cover style (Covers; long-press ›
   settings, WidgetSetup), previous / lyrics / play-pause / next. A tap on the cover opens 薄g's player, a double tap
   likes the song or takes the like back (WidgetTap), and a liked song has a small heart. The lyrics key puts the
   lyrics over other apps (LyricOverlay). It runs without the app: the notification listener (MediaListener) redraws
   it when a session changes. Android widgets take taps only, so songs change with the keys, not a swipe */
class MusicWidget : AppWidgetProvider() {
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
            val ids = mgr.getAppWidgetIds(ComponentName(ctx, MusicWidget::class.java)); if (ids.isEmpty()) return
            val ok = granted(ctx); val c = if (ok) controller(ctx) else null; val m = c?.metadata
            val title = title(m); val artist = artist(m)
            val art = m?.let { it.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART) ?: it.getBitmap(MediaMetadata.METADATA_KEY_ART) ?: it.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON) }
            val on = c != null && playing(c); val sk = songKey(c)
            val liked = c?.let { Wg.liked(sk, Likes.liked(ctx, it)) } == true
            val k = listOf(ok, c?.packageName, title, artist, on, liked, art?.let { System.identityHashCode(it) }, Wg.style(ctx), Wg.md(ctx, sk),
                Wg.lysub(ctx), ctx.getSharedPreferences("bgw", 0).all.hashCode(), Wg.snapFile(ctx, "mini").lastModified(), Wg.snapFile(ctx, "big").lastModified()).joinToString("|")
            if (!force && k == lastKey) return; lastKey = k
            val sq = art?.let { runCatching { val s = minOf(it.width, it.height); val b = Bitmap.createBitmap(it, (it.width - s) / 2, (it.height - s) / 2, s, s)
                if (s > 400) Bitmap.createScaledBitmap(b, 400, 400, true) else b }.getOrNull() }
            val S = Song(ok, title, artist, sq, on, liked, sk, c != null)
            for (id in ids) {
                val views = if (Build.VERSION.SDK_INT >= 31) {
                    val sizes = mgr.getAppWidgetOptions(id).getParcelableArrayList<SizeF>(AppWidgetManager.OPTION_APPWIDGET_SIZES)
                    if (!sizes.isNullOrEmpty()) RemoteViews(sizes.distinct().take(3).associateWith { build(ctx, S, it.width, it.height) }) else fallback(ctx, mgr, id, S)
                } else fallback(ctx, mgr, id, S)
                runCatching { mgr.updateAppWidget(id, views) }
            }
        }
        private class Song(val ok: Boolean, val title: String?, val artist: String?, val art: Bitmap?, val playing: Boolean, val liked: Boolean, val key: String, val any: Boolean)
        private fun fallback(ctx: Context, mgr: AppWidgetManager, id: Int, s: Song): RemoteViews { val o = mgr.getAppWidgetOptions(id)
            return build(ctx, s, o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 300).toFloat(), o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 70).toFloat()) }

        private fun build(ctx: Context, s: Song, wDp: Float, hDp: Float): RemoteViews {
            val big = hDp >= 110; val look = Wg.look(ctx); val d = ctx.resources.displayMetrics.density; val sc = minOf(d, 2.5f)
            val v = RemoteViews(ctx.packageName, if (big) R.layout.widget_music_big else R.layout.widget_music)
            val bg = Wg.background(ctx, big, wDp, hDp, sc)
            if (bg != null) { v.setImageViewBitmap(R.id.w_bgimg, bg); v.setInt(R.id.w_bgimg, "setColorFilter", 0) }
            else v.setInt(R.id.w_bgimg, "setColorFilter", look.bg)
            v.setTextViewText(R.id.w_title, s.title?.takeIf { it.isNotBlank() } ?: ctx.getString(if (s.ok) R.string.w_none else R.string.app_name))
            v.setTextViewText(R.id.w_artist, if (!s.ok) ctx.getString(R.string.w_allow) else s.artist ?: "")
            v.setTextColor(R.id.w_title, look.ink); v.setTextColor(R.id.w_artist, look.muted)
            val artPx = ((if (big) (hDp - 32).coerceIn(60f, 200f) else 48f) * minOf(d, 3f)).toInt()
            v.setImageViewBitmap(R.id.w_art, Covers.draw(ctx, Wg.style(ctx), s.art, artPx, big, s.playing, Wg.md(ctx, s.key), s.key, s.liked, look))
            v.setImageViewResource(R.id.w_toggle, if (s.playing) R.drawable.w_pause else R.drawable.w_play)
            v.setContentDescription(R.id.w_toggle, ctx.getString(if (s.playing) R.string.w_pause else R.string.w_play))
            for (i in listOf(R.id.w_prev, R.id.w_toggle, R.id.w_next)) v.setInt(i, "setColorFilter", look.icon)
            v.setInt(R.id.w_lyric, "setColorFilter", if (Wg.lysub(ctx) == true) look.ac else Wg.alpha(look.icon, .55f))
            v.setOnClickPendingIntent(R.id.w_prev, key(ctx, "prev")); v.setOnClickPendingIntent(R.id.w_next, key(ctx, "next"))
            v.setOnClickPendingIntent(R.id.w_toggle, key(ctx, "toggle")); v.setOnClickPendingIntent(R.id.w_lyric, tap(ctx, "lyric"))
            val open = PendingIntent.getActivity(ctx, 7, openIntent(ctx), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            v.setOnClickPendingIntent(R.id.w_art, if (s.any) tap(ctx, "art") else open); v.setOnClickPendingIntent(R.id.w_body, open)
            return v
        }
    }
}
