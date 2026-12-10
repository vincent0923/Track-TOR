package app.bg.g

import android.content.ComponentName
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.media.MediaMetadata
import android.media.Rating
import android.media.session.MediaController
import android.media.session.MediaSession
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.Settings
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
   (play, pause, next, previous, seek), with an event "media" on every change. The page names the player it prefers
   (pref): shown when nothing plays, and the one a play key starts when it has no session yet, by sending it the
   media play key directly (so the system's "last media app" isn't woken instead). players() lists the music apps on
   the phone. Needs notification access (MediaListener), granted in the system settings; no notification is read. */
@CapacitorPlugin(name = "BgMedia")
class MediaPlugin : Plugin() {
    private val main = Handler(Looper.getMainLooper())
    private val msm get() = context.getSystemService(MediaSessionManager::class.java)
    private val listener get() = ComponentName(context, MediaListener::class.java)
    private fun granted() = NotificationManagerCompat.getEnabledListenerPackages(context).contains(context.packageName)
    private fun controllers(): List<MediaController> = if (!granted()) emptyList() else runCatching { msm.getActiveSessions(listener).filter { it.packageName != context.packageName } }.getOrDefault(emptyList())
    private fun label(pkg: String) = runCatching { context.packageManager.getApplicationLabel(context.packageManager.getApplicationInfo(pkg, 0)).toString() }.getOrDefault(pkg)
    private fun png(d: Drawable?, size: Int = 96): String? { d ?: return null
        val b = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888); val c = Canvas(b); d.setBounds(0, 0, size, size); d.draw(c)
        val o = ByteArrayOutputStream(); b.compress(Bitmap.CompressFormat.PNG, 100, o); return "data:image/png;base64," + Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP) }
    private fun jpg(b: Bitmap?, size: Int = 480): String? { b ?: return null
        val s = Bitmap.createScaledBitmap(b, size, size * b.height / maxOf(1, b.width), true)
        val o = ByteArrayOutputStream(); s.compress(Bitmap.CompressFormat.JPEG, 82, o); return "data:image/jpeg;base64," + Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP) }
    private fun icon(pkg: String) = runCatching { png(context.packageManager.getApplicationIcon(pkg)) }.getOrNull()

    private var lastArtKey = ""; private var lastArt: String? = null
    private val FAV = Regex("like|love|favou?rite|heart|thumbs?.?up|收藏|喜欢|红心", RegexOption.IGNORE_CASE)
    private val FAV_NOT = Regex("dislike|thumbs?.?down|不喜欢|不感兴趣", RegexOption.IGNORE_CASE)
    private val FAV_ON = Regex("remove|unlike|unlove|unfav|取消|已收藏|已喜欢", RegexOption.IGNORE_CASE)
    private fun describe(c: MediaController): JSObject {
        val m = c.metadata; val st = c.playbackState; val o = JSObject()
        o.put("pkg", c.packageName); o.put("app", label(c.packageName))
        o.put("playing", st?.state == PlaybackState.STATE_PLAYING || st?.state == PlaybackState.STATE_BUFFERING)
        o.put("pos", st?.position ?: 0); o.put("at", st?.lastPositionUpdateTime ?: 0); o.put("speed", st?.playbackSpeed ?: 1f)
        o.put("now", android.os.SystemClock.elapsedRealtime())
        val acts = st?.actions ?: 0L
        o.put("canNext", acts and PlaybackState.ACTION_SKIP_TO_NEXT != 0L); o.put("canPrev", acts and PlaybackState.ACTION_SKIP_TO_PREVIOUS != 0L); o.put("canSeek", acts and PlaybackState.ACTION_SEEK_TO != 0L)
        /* the player's own like key, when it offers one: a custom action named like / love / favourite / 收藏 / 喜欢
           (the name or its id says whether the song is liked already: "remove", "unlike", 取消…), or else a heart or
           thumbs-up rating. favId / favRate tell the page which, favOn whether it's on */
        val fav = st?.customActions?.firstOrNull { a -> val k = a.action + " " + a.name; FAV.containsMatchIn(k) && !FAV_NOT.containsMatchIn(k) }
        if (fav != null) { o.put("favId", fav.action); o.put("favOn", FAV_ON.containsMatchIn(fav.action + " " + fav.name)) }
        else if (c.ratingType == Rating.RATING_HEART || c.ratingType == Rating.RATING_THUMB_UP_DOWN) { o.put("favRate", c.ratingType)
            val r = runCatching { c.metadata?.getRating(MediaMetadata.METADATA_KEY_USER_RATING) }.getOrNull()
            o.put("favOn", r != null && r.isRated && (if (c.ratingType == Rating.RATING_HEART) r.hasHeart() else r.isThumbUp)) }
        if (m != null) {
            val title = m.getString(MediaMetadata.METADATA_KEY_TITLE) ?: m.getString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE) ?: ""
            val artist = m.getString(MediaMetadata.METADATA_KEY_ARTIST) ?: m.getString(MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE) ?: m.getString(MediaMetadata.METADATA_KEY_ALBUM_ARTIST) ?: ""
            o.put("title", title); o.put("artist", artist); o.put("album", m.getString(MediaMetadata.METADATA_KEY_ALBUM) ?: "")
            o.put("dur", m.getLong(MediaMetadata.METADATA_KEY_DURATION))
            /* some players put the song's timed lyrics (LRC) in their media metadata: pass them on when they do */
            m.keySet().firstNotNullOfOrNull { k -> runCatching { m.getText(k)?.toString() }.getOrNull()?.takeIf { LRC.containsMatchIn(it) } }?.let { o.put("lyr", it) }
            /* the cover, re-encoded when the song changes, and again until one comes: players often send the title
               first and the picture a moment later. A bitmap, or else the picture's address (https as it is, a
               content:// one read here) */
            val key = c.packageName + "|" + title + "|" + artist
            if (key != lastArtKey || lastArt == null) { lastArtKey = key
                val bm = m.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART) ?: m.getBitmap(MediaMetadata.METADATA_KEY_ART) ?: m.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON)
                val uri = listOf(MediaMetadata.METADATA_KEY_ALBUM_ART_URI, MediaMetadata.METADATA_KEY_ART_URI, MediaMetadata.METADATA_KEY_DISPLAY_ICON_URI).firstNotNullOfOrNull { m.getString(it)?.takeIf { s -> s.isNotBlank() } }
                lastArt = jpg(bm) ?: uri?.let { u -> if (u.startsWith("https://")) u else runCatching {
                    context.contentResolver.openInputStream(android.net.Uri.parse(u))?.use { s -> jpg(android.graphics.BitmapFactory.decodeStream(s)) } }.getOrNull() } }
            o.put("art", lastArt)
        }
        return o
    }
    /* the session to show: the one playing, else the preferred player's, else none (an idle stranger isn't shown) */
    private var pref: String? = null
    private fun current(pkg: String? = null): MediaController? { val l = controllers()
        return (if (pkg != null) l.firstOrNull { it.packageName == pkg } else null) ?: l.firstOrNull { it.playbackState?.state == PlaybackState.STATE_PLAYING }
            ?: pref?.let { p -> l.firstOrNull { it.packageName == p } } }

    @PluginMethod fun status(call: PluginCall) { call.resolve(JSObject().put("granted", granted())) }
    @PluginMethod fun grant(call: PluginCall) {
        val i = if (Build.VERSION.SDK_INT >= 30) Intent(Settings.ACTION_NOTIFICATION_LISTENER_DETAIL_SETTINGS).putExtra(Settings.EXTRA_NOTIFICATION_LISTENER_COMPONENT_NAME, listener.flattenToString())
            else Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)
        runCatching { activity.startActivity(i) }.onFailure { activity.startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)) }
        call.resolve()
    }
    @PluginMethod fun now(call: PluginCall) { call.getString("pref")?.let { pref = it }; val c = current(); call.resolve(JSObject().put("granted", granted()).put("np", c?.let { describe(it) })) }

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
        call.getString("pref")?.let { pref = it }
        if (!granted()) { call.resolve(JSObject().put("granted", false)); return }
        if (!watching) { runCatching { msm.addOnActiveSessionsChangedListener(sessions, listener, main); watching = true } }
        hook(controllers()); call.resolve(JSObject().put("granted", true))
    }
    override fun handleOnDestroy() { if (watching) runCatching { msm.removeOnActiveSessionsChangedListener(sessions) }; hook(null); mine?.release(); mine = null }

    /* bG's own media session, while the page itself plays (Spotify inside bG, the free radio): the WebView makes
       none, so headphone keys (AirPods squeeze, double squeeze), the lock screen and the car would reach nobody.
       The page reports what plays (own {on, playing, title, artist}); the keys come back as "key" events
       {cmd: toggle / next / prev} */
    private var mine: MediaSession? = null
    @PluginMethod fun own(call: PluginCall) { main.post {
        if (call.getBoolean("on") != true) { mine?.run { isActive = false; release() }; mine = null; call.resolve(); return@post }
        val ms = mine ?: MediaSession(context, "bG").also { m -> mine = m
            val key = { c: String -> notifyListeners("key", JSObject().put("cmd", c)) }
            m.setCallback(object : MediaSession.Callback() {
                override fun onPlay() { key("play") }
                override fun onPause() { key("pause") }
                override fun onStop() { key("pause") }
                override fun onSkipToNext() { key("next") }
                override fun onSkipToPrevious() { key("prev") } }, main) }
        val playing = call.getBoolean("playing") == true
        ms.setPlaybackState(PlaybackState.Builder().setActions(PlaybackState.ACTION_PLAY or PlaybackState.ACTION_PAUSE or PlaybackState.ACTION_PLAY_PAUSE or
            PlaybackState.ACTION_SKIP_TO_NEXT or PlaybackState.ACTION_SKIP_TO_PREVIOUS or PlaybackState.ACTION_STOP)
            .setState(if (playing) PlaybackState.STATE_PLAYING else PlaybackState.STATE_PAUSED, PlaybackState.PLAYBACK_POSITION_UNKNOWN, 1f).build())
        ms.setMetadata(MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, call.getString("title") ?: "")
            .putString(MediaMetadata.METADATA_KEY_ARTIST, call.getString("artist") ?: "").build())
        ms.isActive = true; call.resolve() } }

    @PluginMethod fun control(call: PluginCall) {
        val pkg = call.getString("pkg"); val action = call.getString("action")
        val c = (if (pkg != null) controllers().firstOrNull { it.packageName == pkg } else current())
        if (c == null) {
            /* the player has no session yet: its own play key, sent to it alone; failing that, the app opens */
            if (pkg != null && (action == "play" || action == "toggle")) { start(pkg); call.resolve(); return }
            call.reject("nothing playing"); return }
        val t = c.transportControls
        when (call.getString("action")) {
            "play" -> t.play(); "pause" -> t.pause(); "next" -> t.skipToNext(); "prev" -> t.skipToPrevious()
            "toggle" -> if (c.playbackState?.state == PlaybackState.STATE_PLAYING) t.pause() else t.play()
            "seek" -> t.seekTo((call.getDouble("ms") ?: 0.0).toLong())
            "custom" -> call.getString("id")?.let { t.sendCustomAction(it, null) }
            "rate" -> { val on = call.getBoolean("on") ?: true
                t.setRating(if (c.ratingType == Rating.RATING_THUMB_UP_DOWN) Rating.newThumbRating(on) else Rating.newHeartRating(on)) }
        }
        call.resolve()
    }
    private fun mediaKey(pkg: String): Boolean = runCatching {
        val r = context.packageManager.queryBroadcastReceivers(Intent(Intent.ACTION_MEDIA_BUTTON).setPackage(pkg), 0).firstOrNull() ?: return false
        val cn = ComponentName(r.activityInfo.packageName, r.activityInfo.name)
        listOf(android.view.KeyEvent.ACTION_DOWN, android.view.KeyEvent.ACTION_UP).forEach { a ->
            context.sendBroadcast(Intent(Intent.ACTION_MEDIA_BUTTON).setComponent(cn).putExtra(Intent.EXTRA_KEY_EVENT, android.view.KeyEvent(a, android.view.KeyEvent.KEYCODE_MEDIA_PLAY))) }
        true }.getOrDefault(false)
    /* a player with nothing going: its play key; if it hasn't started playing a moment later (many audiobook apps
       only play from their own screen), the app itself opens */
    private fun start(pkg: String) {
        val opened = !mediaKey(pkg)
        val open = { runCatching { context.packageManager.getLaunchIntentForPackage(pkg)?.let { activity.startActivity(it) } } }
        if (opened) { open(); return }
        main.postDelayed({ val c = controllers().firstOrNull { it.packageName == pkg }
            if (c?.playbackState?.state != PlaybackState.STATE_PLAYING && c?.playbackState?.state != PlaybackState.STATE_BUFFERING) open() }, 1500)
    }
    @PluginMethod fun open(call: PluginCall) { val pkg = call.getString("pkg") ?: return call.reject("pkg")
        val i = context.packageManager.getLaunchIntentForPackage(pkg) ?: return call.reject("no app"); activity.startActivity(i); call.resolve() }

    /* every app on the home screen, small icons, for picking a player the phone doesn't list as one (Tide, a
       white-noise or audiobook app that declares nothing) */
    @PluginMethod fun apps(call: PluginCall) {
        val pm = context.packageManager; val out = JSArray(); val seen = mutableSetOf<String>()
        pm.queryIntentActivities(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0)
            .map { it.activityInfo.packageName }.filter { it != context.packageName && seen.add(it) }
            .map { it to label(it) }.sortedBy { it.second.lowercase() }
            .forEach { (pkg, app) -> out.put(JSObject().put("pkg", pkg).put("app", app).put("icon", runCatching { png(pm.getApplicationIcon(pkg), 48) }.getOrNull())) }
        call.resolve(JSObject().put("apps", out))
    }
    /* the music apps on the phone (those offering a media browser or taking media keys, and any with a session), with
       their icons; the page ranks them */
    @PluginMethod fun players(call: PluginCall) {
        val pm = context.packageManager; val out = JSArray(); val seen = mutableSetOf<String>()
        val pkgs = pm.queryIntentServices(Intent("android.media.browse.MediaBrowserService"), 0).map { it.serviceInfo.packageName } +
            pm.queryBroadcastReceivers(Intent(Intent.ACTION_MEDIA_BUTTON), 0).map { it.activityInfo.packageName }
        pkgs.forEach { pkg -> if (pkg == context.packageName || !seen.add(pkg)) return@forEach
            if (pm.getLaunchIntentForPackage(pkg) == null) return@forEach
            out.put(JSObject().put("pkg", pkg).put("app", label(pkg)).put("icon", icon(pkg))) }
        controllers().forEach { c -> if (seen.add(c.packageName)) out.put(JSObject().put("pkg", c.packageName).put("app", label(c.packageName)).put("icon", icon(c.packageName))) }
        call.resolve(JSObject().put("players", out))
    }

}

private val LRC = Regex("\\[\\d{1,2}:\\d{2}[.:]\\d")
