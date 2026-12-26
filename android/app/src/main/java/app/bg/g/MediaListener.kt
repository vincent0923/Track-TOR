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
   read, only which media sessions have a notification up (the one the phone itself shows as playing). While it is connected it follows the media sessions and redraws the music widget (MusicWidget) when a song,
   its cover or play / pause changes. */
class MediaListener : NotificationListenerService() {
    companion object { @Volatile private var me: MediaListener? = null
        /* the sessions with a media notification up now; empty while the listener isn't connected. Kept until one is posted
           or taken away: reading every notification on the phone takes a while, and this is asked often */
        @Volatile private var up: Set<android.media.session.MediaSession.Token>? = null
        fun shown(): Set<android.media.session.MediaSession.Token> = up ?: ver.let { v -> read()?.also { if (v == ver) up = it } ?: emptySet() }
        @Volatile private var ver = 0
        private fun stale() { ver++; up = null }
        private fun read(): Set<android.media.session.MediaSession.Token>? = runCatching { me?.activeNotifications?.mapNotNull {
            if (android.os.Build.VERSION.SDK_INT >= 33) it.notification.extras.getParcelable(android.app.Notification.EXTRA_MEDIA_SESSION, android.media.session.MediaSession.Token::class.java)
            else @Suppress("DEPRECATION") it.notification.extras.getParcelable<android.media.session.MediaSession.Token>(android.app.Notification.EXTRA_MEDIA_SESSION) }?.toSet() }.getOrNull() }
    /* a media notification posted or changed: often the first sign of a new session taking over */
    override fun onNotificationPosted(sbn: android.service.notification.StatusBarNotification?) {
        /* only a session not followed yet: players update their notification often (every play / pause, some more),
           and hooking everything again each time redrew the widget for nothing */
        if (sbn?.notification?.extras?.containsKey(android.app.Notification.EXTRA_MEDIA_SESSION) != true) return
        stale()
        runCatching { val l = msm?.getActiveSessions(ComponentName(this, MediaListener::class.java)) ?: return
            val have = hooked.keys.map { it.sessionToken }.toSet()
            if (l.any { it.sessionToken !in have } || l.size != hooked.size) hook(l) } }
    override fun onNotificationRemoved(sbn: android.service.notification.StatusBarNotification?) { stale() }
    private val main = Handler(Looper.getMainLooper())
    private var msm: MediaSessionManager? = null
    private val hooked = mutableMapOf<MediaController, MediaController.Callback>()
    private val sessions = MediaSessionManager.OnActiveSessionsChangedListener { hook(it) }
    private val redraw = Runnable { MusicWidget.render(this, later = true) }
    /* a burst of changes (title, then the cover a moment later) is drawn once */
    private fun soon() { main.removeCallbacks(redraw); main.postDelayed(redraw, 300) }

    override fun onListenerConnected() { me = this; stale()
        runCatching { val m = getSystemService(MediaSessionManager::class.java); msm = m; val me = ComponentName(this, MediaListener::class.java)
            m.addOnActiveSessionsChangedListener(sessions, me, main); hook(m.getActiveSessions(me)) }
        /* access given (or the app updated): the widget drawn again at once, no longer asking for it */
        runCatching { MusicWidget.render(this, true) }
        /* the screen coming on: the sessions read afresh (a change missed while the phone slept, or while this was stopped) */
        if (!wake) { wake = true; runCatching { registerReceiver(waker, android.content.IntentFilter().apply { addAction(android.content.Intent.ACTION_SCREEN_ON); addAction(android.content.Intent.ACTION_USER_PRESENT) }) } }
    }
    private var wake = false
    private val waker = object : android.content.BroadcastReceiver() { override fun onReceive(c: android.content.Context, i: android.content.Intent) {
        runCatching { msm?.getActiveSessions(ComponentName(this@MediaListener, MediaListener::class.java))?.let { hook(it) } } } }
    /* stopped by the system (some phones stop it to save power): asked back, so the widget keeps following */
    override fun onListenerDisconnected() { if (me === this) me = null; stale(); runCatching { msm?.removeOnActiveSessionsChangedListener(sessions) }; hook(null)
        if (wake) { wake = false; runCatching { unregisterReceiver(waker) } }
        runCatching { requestRebind(ComponentName(this, MediaListener::class.java)) } }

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
