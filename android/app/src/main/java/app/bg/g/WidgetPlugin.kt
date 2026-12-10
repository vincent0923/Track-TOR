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

/* The page's side of the home-screen music widget and the lyrics over other apps (js/widget.js): it sends the theme's
   accent and the cover styles owned (look), the song's MD disc and lyrics (song), the lyrics key (lysub) and the lyric
   servers (lysrc; "lysrc" events when the widget's settings change them). state() says how many widgets there are, whether
   lyrics may go over other apps and the key as the widget left it; "lysub" events say when the widget or the
   subtitles themselves turned it on or off */
@CapacitorPlugin(name = "BgWidget")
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
        fun lysubChanged(on: Boolean) { self?.let { p -> Handler(Looper.getMainLooper()).post { p.notifyListeners("lysub", JSObject().put("on", on)) } } }
    }
    override fun load() { self = this
        /* the pictures of the player bar the widget used to be drawn on */
        for (k in listOf("mini", "big")) runCatching { java.io.File(context.filesDir, "w_$k.png").delete() } }

    @PluginMethod fun state(call: PluginCall) {
        val mgr = AppWidgetManager.getInstance(context)
        val n = mgr.getAppWidgetIds(ComponentName(context, MusicWidget::class.java)).size + mgr.getAppWidgetIds(ComponentName(context, MusicWidgetMini::class.java)).size
        val o = JSObject().put("widgets", n).put("overlay", Settings.canDrawOverlays(context)).put("y", Wg.lyY(context).toDouble())
        Wg.lysub(context)?.let { o.put("lysub", it) }
        o.put("lysrc", srcJs(context))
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
            /* a pick by hand wins over what the page found */
            if (Lyrics.pick(context, key) == null) { val l = ls.takeIf { it.size > 2 }
                LyricOverlay.put(key, l?.let { Lyrics.Res(it, call.getString("src") ?: "", call.getString("cid") ?: "", call.getString("nm") ?: "", call.getString("ar") ?: "") }) } }
        if (call.data.has("md") && Wg.setMd(context, key, call.getString("md"))) MusicWidget.render(context, true)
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
    @PluginMethod fun lysub(call: PluginCall) {
        call.getBoolean("on")?.let { Wg.setLysub(context, it) }
        call.getDouble("y")?.let { Wg.setLyY(context, it.toFloat()) }
        MusicWidget.render(context, true); call.resolve() }
    /* the system page where lyrics are allowed over other apps */
    @PluginMethod fun ask(call: PluginCall) {
        runCatching { activity.startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + context.packageName))) }
        call.resolve() }
}
