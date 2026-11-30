package app.bg.g

import android.content.ComponentName
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.media.MediaMetadata
import android.media.session.MediaController
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.MediaStore
import android.provider.Settings
import android.support.v4.media.MediaBrowserCompat
import android.support.v4.media.session.MediaControllerCompat
import android.util.Base64
import androidx.core.app.NotificationManagerCompat
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.io.ByteArrayOutputStream

/* The music player the phone is using, whichever it is (Apple Music, Spotify, QQ 音乐, 网易云…), for the page's mini
   player (js/sysmusic.js). Through its media session: what's playing (title, artist, cover, position) and the keys
   (play, pause, next, previous, seek), with an event "media" on every change. Through its media browser, the one car
   screens use, its playlists, where the app lets other apps in; where it doesn't, a playlist is asked for by name
   (play from search, as a voice assistant does). Needs notification access (MediaListener), granted in the system
   settings; nothing of the notifications is read. */
@CapacitorPlugin(name = "BgMedia")
class MediaPlugin : Plugin() {
    private val main = Handler(Looper.getMainLooper())
    private val msm get() = context.getSystemService(MediaSessionManager::class.java)
    private val listener get() = ComponentName(context, MediaListener::class.java)
    private fun granted() = NotificationManagerCompat.getEnabledListenerPackages(context).contains(context.packageName)
    private fun controllers(): List<MediaController> = if (!granted()) emptyList() else runCatching { msm.getActiveSessions(listener) }.getOrDefault(emptyList())
    private fun label(pkg: String) = runCatching { context.packageManager.getApplicationLabel(context.packageManager.getApplicationInfo(pkg, 0)).toString() }.getOrDefault(pkg)
    private fun png(d: Drawable?, size: Int = 96): String? { d ?: return null
        val b = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888); val c = Canvas(b); d.setBounds(0, 0, size, size); d.draw(c)
        val o = ByteArrayOutputStream(); b.compress(Bitmap.CompressFormat.PNG, 100, o); return "data:image/png;base64," + Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP) }
    private fun jpg(b: Bitmap?, size: Int = 320): String? { b ?: return null
        val s = Bitmap.createScaledBitmap(b, size, size * b.height / maxOf(1, b.width), true)
        val o = ByteArrayOutputStream(); s.compress(Bitmap.CompressFormat.JPEG, 82, o); return "data:image/jpeg;base64," + Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP) }
    private fun icon(pkg: String) = runCatching { png(context.packageManager.getApplicationIcon(pkg)) }.getOrNull()

    private var lastArtKey = ""; private var lastArt: String? = null
    private fun describe(c: MediaController): JSObject {
        val m = c.metadata; val st = c.playbackState; val o = JSObject()
        o.put("pkg", c.packageName); o.put("app", label(c.packageName))
        o.put("playing", st?.state == PlaybackState.STATE_PLAYING || st?.state == PlaybackState.STATE_BUFFERING)
        o.put("pos", st?.position ?: 0); o.put("at", st?.lastPositionUpdateTime ?: 0); o.put("speed", st?.playbackSpeed ?: 1f)
        o.put("now", android.os.SystemClock.elapsedRealtime())
        val acts = st?.actions ?: 0L
        o.put("canNext", acts and PlaybackState.ACTION_SKIP_TO_NEXT != 0L); o.put("canPrev", acts and PlaybackState.ACTION_SKIP_TO_PREVIOUS != 0L); o.put("canSeek", acts and PlaybackState.ACTION_SEEK_TO != 0L)
        if (m != null) {
            val title = m.getString(MediaMetadata.METADATA_KEY_TITLE) ?: m.getString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE) ?: ""
            val artist = m.getString(MediaMetadata.METADATA_KEY_ARTIST) ?: m.getString(MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE) ?: m.getString(MediaMetadata.METADATA_KEY_ALBUM_ARTIST) ?: ""
            o.put("title", title); o.put("artist", artist); o.put("album", m.getString(MediaMetadata.METADATA_KEY_ALBUM) ?: "")
            o.put("dur", m.getLong(MediaMetadata.METADATA_KEY_DURATION))
            /* the cover, re-encoded only when the song changes */
            val key = c.packageName + "|" + title + "|" + artist
            if (key != lastArtKey) { lastArtKey = key
                lastArt = jpg(m.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART) ?: m.getBitmap(MediaMetadata.METADATA_KEY_ART) ?: m.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON)) }
            o.put("art", lastArt)
        }
        return o
    }
    /* the session to show: the one playing, else the most recent */
    private fun current(pkg: String? = null): MediaController? { val l = controllers()
        return (if (pkg != null) l.firstOrNull { it.packageName == pkg } else null) ?: l.firstOrNull { it.playbackState?.state == PlaybackState.STATE_PLAYING } ?: l.firstOrNull() }

    @PluginMethod fun status(call: PluginCall) { call.resolve(JSObject().put("granted", granted())) }
    @PluginMethod fun grant(call: PluginCall) {
        val i = if (Build.VERSION.SDK_INT >= 30) Intent(Settings.ACTION_NOTIFICATION_LISTENER_DETAIL_SETTINGS).putExtra(Settings.EXTRA_NOTIFICATION_LISTENER_COMPONENT_NAME, listener.flattenToString())
            else Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)
        runCatching { activity.startActivity(i) }.onFailure { activity.startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)) }
        call.resolve()
    }
    @PluginMethod fun now(call: PluginCall) { val c = current(call.getString("pkg")); call.resolve(JSObject().put("granted", granted()).put("np", c?.let { describe(it) })) }

    /* changes: which apps have sessions, and every change in the shown one, as "media" events */
    private val cbs = mutableMapOf<MediaController, MediaController.Callback>()
    private fun emit() = main.post { val c = current(); notifyListeners("media", JSObject().put("np", c?.let { describe(it) })) }
    private fun hook(list: List<MediaController>?) {
        cbs.forEach { (c, cb) -> runCatching { c.unregisterCallback(cb) } }; cbs.clear()
        (list ?: emptyList()).forEach { c -> val cb = object : MediaController.Callback() {
            override fun onMetadataChanged(metadata: MediaMetadata?) { emit() }
            override fun onPlaybackStateChanged(state: PlaybackState?) { emit() }
            override fun onSessionDestroyed() { emit() } }
            c.registerCallback(cb, main); cbs[c] = cb }
        emit()
    }
    private val sessions = MediaSessionManager.OnActiveSessionsChangedListener { hook(it) }
    private var watching = false
    @PluginMethod fun watch(call: PluginCall) {
        if (!granted()) { call.resolve(JSObject().put("granted", false)); return }
        if (!watching) { runCatching { msm.addOnActiveSessionsChangedListener(sessions, listener, main); watching = true } }
        hook(controllers()); call.resolve(JSObject().put("granted", true))
    }
    override fun handleOnDestroy() { if (watching) runCatching { msm.removeOnActiveSessionsChangedListener(sessions) }; hook(null); browsers.values.forEach { runCatching { it.disconnect() } } }

    @PluginMethod fun control(call: PluginCall) {
        val c = current(call.getString("pkg")) ?: run { call.reject("nothing playing"); return }; val t = c.transportControls
        when (call.getString("action")) {
            "play" -> t.play(); "pause" -> t.pause(); "next" -> t.skipToNext(); "prev" -> t.skipToPrevious()
            "toggle" -> if (c.playbackState?.state == PlaybackState.STATE_PLAYING) t.pause() else t.play()
            "seek" -> t.seekTo((call.getDouble("ms") ?: 0.0).toLong())
        }
        call.resolve()
    }
    @PluginMethod fun open(call: PluginCall) { val pkg = call.getString("pkg") ?: return call.reject("pkg")
        val i = context.packageManager.getLaunchIntentForPackage(pkg) ?: return call.reject("no app"); activity.startActivity(i); call.resolve() }

    /* the players on the phone that offer a media browser (the music apps), with their icons */
    @PluginMethod fun players(call: PluginCall) {
        val pm = context.packageManager; val out = JSArray(); val seen = mutableSetOf<String>()
        val svc = pm.queryIntentServices(Intent("android.media.browse.MediaBrowserService"), 0)
        svc.forEach { r -> val pkg = r.serviceInfo.packageName; if (pkg == context.packageName || !seen.add(pkg)) return@forEach
            if (pm.getLaunchIntentForPackage(pkg) == null) return@forEach
            out.put(JSObject().put("pkg", pkg).put("app", label(pkg)).put("icon", icon(pkg))) }
        controllers().forEach { c -> if (seen.add(c.packageName)) out.put(JSObject().put("pkg", c.packageName).put("app", label(c.packageName)).put("icon", icon(c.packageName))) }
        call.resolve(JSObject().put("players", out))
    }

    /* browsing a player's library: connect to its media browser, list a folder (its root first) */
    private val browsers = mutableMapOf<String, MediaBrowserCompat>()
    private fun service(pkg: String) = context.packageManager.queryIntentServices(Intent("android.media.browse.MediaBrowserService").setPackage(pkg), 0).firstOrNull()?.serviceInfo
    private fun withBrowser(pkg: String, call: PluginCall, then: (MediaBrowserCompat) -> Unit) {
        browsers[pkg]?.takeIf { it.isConnected }?.let { then(it); return }
        val s = service(pkg) ?: run { call.reject("no browser"); return }
        main.post {
            var done = false; var b: MediaBrowserCompat? = null
            val timeout = Runnable { if (!done) { done = true; runCatching { b?.disconnect() }; call.reject("refused") } }
            b = MediaBrowserCompat(context, ComponentName(s.packageName, s.name), object : MediaBrowserCompat.ConnectionCallback() {
                override fun onConnected() { if (done) return; done = true; main.removeCallbacks(timeout); browsers[pkg] = b!!; then(b!!) }
                override fun onConnectionFailed() { if (done) return; done = true; main.removeCallbacks(timeout); call.reject("refused") }
            }, Bundle().apply { putBoolean("android.service.media.extra.RECENT", false) })
            main.postDelayed(timeout, 7000); b!!.connect()
        }
    }
    @PluginMethod fun browse(call: PluginCall) { val pkg = call.getString("pkg") ?: return call.reject("pkg")
        withBrowser(pkg, call) { b ->
            val id = call.getString("id") ?: b.root
            var done = false
            val timeout = Runnable { if (!done) { done = true; call.reject("timeout") } }
            b.subscribe(id, object : MediaBrowserCompat.SubscriptionCallback() {
                override fun onChildrenLoaded(parentId: String, children: MutableList<MediaBrowserCompat.MediaItem>) {
                    if (done) return; done = true; main.removeCallbacks(timeout); b.unsubscribe(parentId)
                    val arr = JSArray()
                    children.take(80).forEach { it2 -> val d = it2.description
                        val art = d.iconBitmap?.let { bm -> jpg(bm, 160) } ?: d.iconUri?.let { u -> if (u.scheme == "https") u.toString() else runCatching {
                            context.contentResolver.openInputStream(u)?.use { s -> jpg(android.graphics.BitmapFactory.decodeStream(s), 160) } }.getOrNull() }
                        arr.put(JSObject().put("id", it2.mediaId).put("title", d.title?.toString() ?: "").put("sub", d.subtitle?.toString() ?: "")
                            .put("art", art).put("browsable", it2.isBrowsable).put("playable", it2.isPlayable)) }
                    call.resolve(JSObject().put("items", arr))
                }
                override fun onError(parentId: String) { if (done) return; done = true; main.removeCallbacks(timeout); call.reject("refused") }
            })
            main.postDelayed(timeout, 8000)
        }
    }
    @PluginMethod fun play(call: PluginCall) { val pkg = call.getString("pkg") ?: return call.reject("pkg"); val id = call.getString("id") ?: return call.reject("id")
        withBrowser(pkg, call) { b -> runCatching { MediaControllerCompat(context, b.sessionToken).transportControls.playFromMediaId(id, null) }
            .onSuccess { call.resolve() }.onFailure { call.reject(it.message ?: "play failed") } } }
    /* a playlist by name, as a voice assistant asks for it: through the app's session when it has one, else the
       system's "play from search" intent aimed at that app */
    @PluginMethod fun search(call: PluginCall) { val pkg = call.getString("pkg") ?: return call.reject("pkg"); val q = call.getString("query") ?: ""
        val extras = Bundle().apply { putString(MediaStore.EXTRA_MEDIA_FOCUS, MediaStore.Audio.Playlists.ENTRY_CONTENT_TYPE); putString("android.intent.extra.playlist", q); putString(android.app.SearchManager.QUERY, q) }
        val c = controllers().firstOrNull { it.packageName == pkg }
        if (c != null && (c.playbackState?.actions ?: 0L) and PlaybackState.ACTION_PLAY_FROM_SEARCH != 0L) { c.transportControls.playFromSearch(q, extras); call.resolve(JSObject().put("via", "session")); return }
        val i = Intent(MediaStore.INTENT_ACTION_MEDIA_PLAY_FROM_SEARCH).setPackage(pkg).putExtras(extras).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        if (i.resolveActivity(context.packageManager) != null) { activity.startActivity(i); call.resolve(JSObject().put("via", "intent")); return }
        call.reject("unsupported")
    }
}
