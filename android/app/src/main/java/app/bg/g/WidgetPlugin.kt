package app.bg.g

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Intent
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import com.getcapacitor.annotation.PermissionCallback

/* The page's side of the home-screen music widget and the lyrics over other apps (js/widget.js): it sends the theme's
   accent and the cover styles owned (look), the song's MD disc and lyrics (song), the lyrics key (lysub) and the lyric
   servers (lysrc; "lysrc" events when the widget's settings change them). state() says how many widgets there are, whether
   lyrics may go over other apps and the key as the widget left it; "lysub" events say when the widget or the
   subtitles themselves turned it on or off */
@CapacitorPlugin(name = "BgWidget", permissions = [Permission(alias = "note", strings = ["android.permission.POST_NOTIFICATIONS"])])
class WidgetPlugin : Plugin() {
    companion object {
        private var self: WidgetPlugin? = null
        /* the lyric servers changed in the widget's settings: the page takes them */
        fun lysrcChanged() { self?.let { p -> Handler(Looper.getMainLooper()).post { p.notifyListeners("lysrc", srcJs(p.context)) } } }
        private fun srcJs(ctx: android.content.Context): JSObject { val s = Wg.lySrc(ctx)
            return JSObject().put("on", org.json.JSONArray(s.on)).put("ord", s.ord?.let { org.json.JSONArray(it) } ?: org.json.JSONObject.NULL).put("t", s.t) }
        /* a song's lyrics chosen in the widget's settings (r), or looked up again there (r null): the page does the same */
        fun lyPicked(key: String, r: Lyrics.Res?) { self?.let { p -> Handler(Looper.getMainLooper()).post {
            p.notifyListeners("lypick", JSObject().put("key", key).put("r", r?.let { JSObject.fromJSONObject(Lyrics.toJs(it)) })) } } }
        /* the lyrics' look changed (the widget's settings, or the phone turned light or dark): the page's subtitles take it */
        fun lookChanged() { self?.let { p -> Handler(Looper.getMainLooper()).post { p.notifyListeners("lylook", lookJs(p.context)) } } }
        /* the lyrics' colour, backing and size as the page draws its subtitles: ink, back and back2 (the next line's) as
           0xAARRGGBB, sh (the words' shadow), fs (sp), side (0 left, 1 right) and y (where, a share of the screen) */
        fun lookJs(ctx: android.content.Context): JSObject { val ink = Wg.lyColor(ctx); val a = Wg.LY_BG[Wg.lyBg(ctx)]
            return JSObject().put("ink", ink).put("back", Wg.lyBack(ink, a)).put("back2", Wg.lyBack(ink, a * .6f)).put("sh", Wg.lyShadow(ink, .5f))
                .put("fs", Wg.LY_SIZE[Wg.lySize(ctx)].toDouble()).put("side", Wg.lySide(ctx)).put("y", Wg.lyY(ctx).toDouble()) }
        /* the player switched to in the widget's settings, or started by its play key: the page takes it (tracktor-sysplayer) */
        fun playerChanged(pkg: String) { self?.let { p -> Handler(Looper.getMainLooper()).post { p.notifyListeners("player", JSObject().put("pkg", pkg)) } } }
        fun lysubChanged(on: Boolean) { self?.let { p -> Handler(Looper.getMainLooper()).post { p.notifyListeners("lysub", JSObject().put("on", on)) } } }
    }
    override fun handleOnStart() { Work.seen(true) }
    override fun handleOnStop() { Work.seen(false) }
    override fun load() { self = this; Work.seen(true)
        /* the pictures of the player bar the widget used to be drawn on */
        for (k in listOf("mini", "big")) runCatching { java.io.File(context.filesDir, "w_$k.png").delete() } }

    /* mFlow's glass (Glass): where it is (app, wall, over), the effect mode and the city, from the page (js/mflow.js) */
    @PluginMethod fun glass(call: PluginCall) { val e = Glass.p(context).edit()
        call.getString("place")?.let { e.putString("place", it) }; call.getString("mode")?.let { e.putString("mode", it) }
        val lat = call.getString("lat"); val lon = call.getString("lon")
        if (lat != null && lon != null) { val s = Glass.p(context); if (s.getString("lat", null) != lat || s.getString("lon", null) != lon) e.putLong("at", 0) ; e.putString("lat", lat).putString("lon", lon) }
        call.getString("fx")?.let { e.putString("fx", it).putInt("lv", call.getInt("lv") ?: 1).putLong("at", System.currentTimeMillis()) }
        e.apply(); RainOverlay.sync(context); call.resolve(JSObject().put("overlay", android.provider.Settings.canDrawOverlays(context))) }
    /* the live wallpaper's photo (base64 JPEG from the page), and the phone's own screen to set the live wallpaper */
    @PluginMethod fun wallPhoto(call: PluginCall) { val b = call.getString("b64") ?: return call.reject("none")
        runCatching { val bytes = android.util.Base64.decode(b.substringAfter(","), 0); val f = java.io.File(context.filesDir, "mf_wall.jpg")
            val t = java.io.File(context.filesDir, "mf_wall.tmp"); t.writeBytes(bytes); t.renameTo(f) }
        call.resolve() }
    @PluginMethod fun wallSet(call: PluginCall) { runCatching {
            context.startActivity(android.content.Intent(android.app.WallpaperManager.ACTION_CHANGE_LIVE_WALLPAPER)
                .putExtra(android.app.WallpaperManager.EXTRA_LIVE_WALLPAPER_COMPONENT, android.content.ComponentName(context, RainWallpaper::class.java))
                .addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
            .onFailure { runCatching { context.startActivity(android.content.Intent(android.app.WallpaperManager.ACTION_LIVE_WALLPAPER_CHOOSER).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) } }
        call.resolve() }
    @PluginMethod fun overlayAsk(call: PluginCall) { runCatching { context.startActivity(android.content.Intent(android.provider.Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
            android.net.Uri.parse("package:" + context.packageName)).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }; call.resolve() }
    /* the widget's settings, opened from the page (mFlow's home) */
    @PluginMethod fun setup(call: PluginCall) { context.startActivity(android.content.Intent(context, WidgetSetup::class.java).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)); call.resolve() }
    @PluginMethod fun state(call: PluginCall) {
        val mgr = AppWidgetManager.getInstance(context)
        val n = MusicWidget.KINDS.sumOf { mgr.getAppWidgetIds(ComponentName(context, it)).size }
        /* a widget out and the app on screen: the media listener asked to reconnect, the background question asked once */
        if (n > 0 || MusicNote.on(context)) { runCatching { android.service.notification.NotificationListenerService.requestRebind(ComponentName(context, MediaListener::class.java)) }
            activity?.let { WidgetKeep.ask(it) } }
        val o = JSObject().put("widgets", n).put("note", MusicNote.on(context) && MusicNote.allowed(context) && MusicWidget.granted(context)).put("overlay", Settings.canDrawOverlays(context)).put("y", Wg.lyY(context).toDouble())
        Wg.lysub(context)?.let { o.put("lysub", it) }
        o.put("lysrc", srcJs(context)); o.put("look", lookJs(context))
        o.put("picks", JSObject.fromJSONObject(org.json.JSONObject(context.getSharedPreferences("bgw", android.content.Context.MODE_PRIVATE).getString("lypick", "{}") ?: "{}")))
        call.resolve(o) }
    @PluginMethod fun look(call: PluginCall) {
        val owned = mutableSetOf<String>(); call.getArray("owned")?.toList<String>()?.forEach { owned += it }
        Wg.setLook(context, call.getInt("ink") ?: 0, call.getInt("muted") ?: 0, call.getInt("icon") ?: 0, call.getInt("ac") ?: 0, call.getInt("bg") ?: 0,
            call.getBoolean("dark") == true, call.getString("style") ?: "plain", owned)
        MusicWidget.render(context, true); call.resolve() }

    /* the song playing in the page: title, artist, the MD disc the page gave it, its timed lyrics ([[ms, line], …]) */
    @PluginMethod fun song(call: PluginCall) {
        val key = (call.getString("title") ?: "") + "|" + (call.getString("artist") ?: "")
        if (call.data.has("lines")) { val a = call.getArray("lines"); val ls = mutableListOf<Pair<Long, String>>()
            if (a != null) for (i in 0 until a.length()) { val l = a.getJSONArray(i); ls += l.getLong(0) to l.optString(1, "") }
            /* a pick by hand wins over what the page found: the page is told so it shows the same */
            val pk = Lyrics.pick(context, key)
            if (pk != null) { if (pk.cid != (call.getString("cid") ?: "") || pk.src != (call.getString("src") ?: "")) lyPicked(key, pk) }
            else { val l = ls.takeIf { it.size > 2 }
                LyricOverlay.put(key, l?.let { Lyrics.Res(it, call.getString("src") ?: "", call.getString("cid") ?: "", call.getString("nm") ?: "", call.getString("ar") ?: "") }) } }
        if (call.data.has("md") && Wg.setMd(context, key, call.getString("md"))) MusicWidget.render(context, true, later = true)
        call.resolve() }

    /* the page's lyric servers: on (ids), ord (ids, or none for the page's own order), t (when they changed) */
    @PluginMethod fun lysrc(call: PluginCall) {
        val on = call.getArray("on")?.toList<String>() ?: return call.reject("on")
        val ord = if (call.data.has("ord") && !call.data.isNull("ord")) call.getArray("ord")?.toList<String>() else null
        val t = call.getDouble("t")?.toLong() ?: System.currentTimeMillis()
        if (t >= Wg.lySrc(context).t) Wg.setLySrc(context, on, ord, t)
        call.resolve() }
    /* a song's lyrics chosen in the page ({key, r: the page's lyrics} or no r: looked up again) */
    @PluginMethod fun lypick(call: PluginCall) {
        val key = call.getString("key") ?: return call.reject("key")
        val o = call.getObject("r"); val r = o?.let { Lyrics.fromJs(it) }
        Lyrics.setPick(context, key, o as org.json.JSONObject?); if (r != null) LyricOverlay.put(key, r) else LyricOverlay.forget(key)
        call.resolve() }
    /* what the lyrics over other apps already have for a song (a pick, or found while the page wasn't running), so the
       page shows the same instead of looking it up on its own ({key} → {r} or nothing) */
    @PluginMethod fun lyknown(call: PluginCall) {
        val key = call.getString("key") ?: return call.reject("key")
        val r = Lyrics.pick(context, key) ?: LyricOverlay.meta[key]
        call.resolve(if (r != null) JSObject().put("r", JSObject.fromJSONObject(Lyrics.toJs(r))) else JSObject()) }
    /* the grip's side, chosen in the page (0 left, 1 right) */
    @PluginMethod fun lyside(call: PluginCall) {
        val s = call.getInt("side") ?: return call.reject("side")
        if (s != Wg.lySide(context)) { Wg.setLySide(context, s); LyricOverlay.restyle(context, false) }
        call.resolve() }
    /* the page's players: fav (its favourites), list (what it offers to switch among), last (tracktor-sysplayer) */
    @PluginMethod fun players(call: PluginCall) {
        val fav = call.getArray("fav")?.toList<String>() ?: emptyList(); val list = call.getArray("list")?.toList<String>() ?: emptyList()
        Players.setFrom(context, fav, list, call.getString("last")); MusicWidget.render(context, true); call.resolve() }
    @PluginMethod fun lysub(call: PluginCall) {
        call.getBoolean("on")?.let { Wg.setLysub(context, it) }
        call.getDouble("y")?.let { Wg.setLyY(context, it.toFloat()) }
        MusicWidget.render(context, true); call.resolve() }
    /* new MiniDiscs from the web (MdDiscs): looks, then says what is kept: list (JSON, none when the App's own is the one)
       and art { id: the picture's path } */
    @PluginMethod fun discs(call: PluginCall) { Thread {
        if (runCatching { MdDiscs.check(context) }.getOrDefault(false)) MusicWidget.render(context, true)
        val o = JSObject(); MdDiscs.kept(context)?.let { k -> o.put("list", "{" + k.list + "\n}"); o.put("art", JSObject().also { a -> MdDiscs.paths(context).forEach { (id, p) -> a.put(id, p) } }) }
        call.resolve(o) }.start() }
    /* the song playing as a notification (MusicNote), on or off. Turned on it needs notifications allowed (asked by the phone, 13
       and up; refused before, its page opens) and to see what's playing (that page opens): on comes back true once both are */
    @PluginMethod fun note(call: PluginCall) {
        if (call.getBoolean("on") != true) { MusicNote.set(context, false); return call.resolve(JSObject().put("on", false)) }
        if (!MusicNote.allowed(context) && android.os.Build.VERSION.SDK_INT >= 33) requestPermissionForAlias("note", call, "noteAsked") else noteOn(call) }
    @PermissionCallback private fun noteAsked(call: PluginCall) { noteOn(call) }
    private fun noteOn(call: PluginCall) {
        val ok = MusicNote.allowed(context); val see = MusicWidget.granted(context)
        /* kept on: it starts by itself once what's missing is allowed */
        MusicNote.set(context, true)
        if (!ok) runCatching { activity.startActivity(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)) }
        else if (!see) runCatching { activity.startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)) }
        call.resolve(JSObject().put("on", ok && see).put("need", if (!ok) "note" else if (!see) "see" else "")) }
    /* the system page where lyrics are allowed over other apps */
    @PluginMethod fun ask(call: PluginCall) {
        runCatching { activity.startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + context.packageName))) }
        call.resolve() }
}
