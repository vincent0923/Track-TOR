package app.bg.g

import android.service.notification.NotificationListenerService

/* Android only lets an app see other apps' media sessions (what Apple Music, Spotify, QQ 音乐 or 网易云 are playing)
   when it holds notification access; this empty listener is what the user grants it to. Notifications themselves are
   never read. */
class MediaListener : NotificationListenerService()
