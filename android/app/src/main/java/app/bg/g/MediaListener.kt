package app.bg.g

import android.content.ComponentName
import android.media.MediaMetadata
import android.media.session.MediaController
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.os.Handler
import android.os.Looper
import android.service.notification.NotificationListenerService

/* Android only lets an app see other apps' media sessions (what Apple Music, Spotify, QQ 音乐 or 网易云 are playing)
   when it holds notification access; this listener is what the user grants it to. Notifications themselves are never
   read. While it is connected it follows the media sessions and redraws the music widget (MusicWidget) when a song,
   its cover or play / pause changes. */
class MediaListener : NotificationListenerService() {
    private val main = Handler(Looper.getMainLooper())
    private var msm: MediaSessionManager? = null
    private val hooked = mutableMapOf<MediaController, MediaController.Callback>()
    private val sessions = MediaSessionManager.OnActiveSessionsChangedListener { hook(it) }
    private val redraw = Runnable { runCatching { MusicWidget.render(this) } }
    /* a burst of changes (title, then the cover a moment later) is drawn once */
    private fun soon() { main.removeCallbacks(redraw); main.postDelayed(redraw, 300) }

    override fun onListenerConnected() {
        runCatching { val m = getSystemService(MediaSessionManager::class.java); msm = m; val me = ComponentName(this, MediaListener::class.java)
            m.addOnActiveSessionsChangedListener(sessions, me, main); hook(m.getActiveSessions(me)) }
        /* access given (or the app updated): the widget drawn again at once, no longer asking for it */
        runCatching { MusicWidget.render(this, true) }
    }
    override fun onListenerDisconnected() { runCatching { msm?.removeOnActiveSessionsChangedListener(sessions) }; hook(null) }

    private fun hook(list: List<MediaController>?) {
        hooked.forEach { (c, cb) -> runCatching { c.unregisterCallback(cb) } }; hooked.clear()
        list?.forEach { c -> val cb = object : MediaController.Callback() {
                override fun onMetadataChanged(metadata: MediaMetadata?) { soon() }
                override fun onPlaybackStateChanged(state: PlaybackState?) { soon() }
                override fun onSessionDestroyed() { soon() } }
            runCatching { c.registerCallback(cb, main); hooked[c] = cb } }
        soon()
    }
}
