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
import android.widget.RemoteViews
import androidx.core.app.NotificationManagerCompat

/* The music widget on the home screen: what the phone is playing (any app's media session, 薄g's own free music
   included), its cover, and previous / play-pause / next. It runs without the app: the notification listener
   (MediaListener) redraws it when a session changes, its keys go straight to that session. A tap on the cover or the
   words opens 薄g's full player (bgc://localhost/player, js/app.js). Without notification access it says so and a tap
   opens the app, where the music settings ask for it. */
class MusicWidget : AppWidgetProvider() {
    override fun onUpdate(ctx: Context, mgr: AppWidgetManager, ids: IntArray) { render(ctx, true) }

    override fun onReceive(ctx: Context, intent: Intent) {
        super.onReceive(ctx, intent)
        val a = intent.action ?: return
        if (!a.startsWith(ACT)) return
        val c = controller(ctx)
        if (c == null) { ctx.startActivity(openIntent(ctx).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return }
        val t = c.transportControls
        when (a.removePrefix(ACT)) {
            "prev" -> t.skipToPrevious(); "next" -> t.skipToNext()
            "toggle" -> if (c.playbackState?.state == PlaybackState.STATE_PLAYING) t.pause() else t.play()
        }
    }

    companion object {
        private const val ACT = "app.bg.g.widget."
        private var lastKey = ""

        private fun granted(ctx: Context) = NotificationManagerCompat.getEnabledListenerPackages(ctx).contains(ctx.packageName)
        private fun controllers(ctx: Context): List<MediaController> = if (!granted(ctx)) emptyList() else runCatching {
            ctx.getSystemService(MediaSessionManager::class.java).getActiveSessions(ComponentName(ctx, MediaListener::class.java)) }.getOrDefault(emptyList())
        private fun playing(c: MediaController) = c.playbackState?.state.let { it == PlaybackState.STATE_PLAYING || it == PlaybackState.STATE_BUFFERING }
        /* the session playing, else the latest one that has a song */
        fun controller(ctx: Context): MediaController? { val l = controllers(ctx)
            return l.firstOrNull { playing(it) } ?: l.firstOrNull { it.metadata != null } }

        private fun openIntent(ctx: Context) = Intent(Intent.ACTION_VIEW, Uri.parse("bgc://localhost/player")).setPackage(ctx.packageName)
        private fun key(ctx: Context, what: String) = PendingIntent.getBroadcast(ctx, what.hashCode(),
            Intent(ctx, MusicWidget::class.java).setAction(ACT + what), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)

        /* small enough for a widget update (they have a size limit), square */
        private fun thumb(b: Bitmap?): Bitmap? { b ?: return null
            return runCatching { val s = minOf(b.width, b.height); val sq = Bitmap.createBitmap(b, (b.width - s) / 2, (b.height - s) / 2, s, s)
                if (s > 240) Bitmap.createScaledBitmap(sq, 240, 240, true) else sq }.getOrNull() }

        /* redraw every music widget; force: even when nothing it shows has changed */
        fun render(ctx: Context, force: Boolean = false) {
            val mgr = AppWidgetManager.getInstance(ctx)
            val ids = mgr.getAppWidgetIds(ComponentName(ctx, MusicWidget::class.java)); if (ids.isEmpty()) return
            val ok = granted(ctx); val c = if (ok) controller(ctx) else null; val m = c?.metadata
            val title = m?.getString(MediaMetadata.METADATA_KEY_TITLE) ?: m?.getString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE)
            val artist = m?.getString(MediaMetadata.METADATA_KEY_ARTIST) ?: m?.getString(MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE)
            val art = m?.let { it.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART) ?: it.getBitmap(MediaMetadata.METADATA_KEY_ART) ?: it.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON) }
            val on = c != null && playing(c)
            val k = listOf(ok, c?.packageName, title, artist, on, art?.let { System.identityHashCode(it) }).joinToString("|")
            if (!force && k == lastKey) return; lastKey = k
            val v = RemoteViews(ctx.packageName, R.layout.widget_music)
            v.setTextViewText(R.id.w_title, title?.takeIf { it.isNotBlank() } ?: ctx.getString(if (ok) R.string.w_none else R.string.app_name))
            v.setTextViewText(R.id.w_artist, if (!ok) ctx.getString(R.string.w_allow) else artist ?: "")
            val t = thumb(art); if (t != null) v.setImageViewBitmap(R.id.w_art, t) else v.setImageViewResource(R.id.w_art, R.drawable.w_note)
            v.setImageViewResource(R.id.w_toggle, if (on) R.drawable.w_pause else R.drawable.w_play)
            v.setContentDescription(R.id.w_toggle, ctx.getString(if (on) R.string.w_pause else R.string.w_play))
            v.setOnClickPendingIntent(R.id.w_prev, key(ctx, "prev")); v.setOnClickPendingIntent(R.id.w_next, key(ctx, "next"))
            v.setOnClickPendingIntent(R.id.w_toggle, key(ctx, "toggle"))
            val open = PendingIntent.getActivity(ctx, 7, openIntent(ctx), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            v.setOnClickPendingIntent(R.id.w_art, open); v.setOnClickPendingIntent(R.id.w_body, open)
            mgr.updateAppWidget(ids, v)
        }
    }
}
