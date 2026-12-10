package app.bg.g

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.Rect
import android.graphics.RectF
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.view.PixelCopy
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.io.FileOutputStream

/* The page's side of the home-screen music widget and the lyrics over other apps (js/widget.js): it sends the theme's
   player colours and cover styles (look), has the app take a picture of the player bar's own background (snap), sends
   the song's MD disc and lyrics (song), and the lyrics key (lysub). state() says how many widgets there are, whether
   lyrics may go over other apps and the key as the widget left it; "lysub" events say when the widget or the
   subtitles themselves turned it on or off */
@CapacitorPlugin(name = "BgWidget")
class WidgetPlugin : Plugin() {
    companion object {
        private var self: WidgetPlugin? = null
        /* a like the player didn't take: the page writes the letter (or finds it at the next start, Likes.takeReport) */
        fun favFailed(o: org.json.JSONObject) { self?.let { p -> Handler(Looper.getMainLooper()).post { runCatching { p.notifyListeners("favfail", JSObject(o.toString())) } } } }
        fun lysubChanged(on: Boolean) { self?.let { p -> Handler(Looper.getMainLooper()).post { p.notifyListeners("lysub", JSObject().put("on", on)) } } }
    }
    override fun load() { self = this }

    @PluginMethod fun state(call: PluginCall) {
        val n = AppWidgetManager.getInstance(context).getAppWidgetIds(ComponentName(context, MusicWidget::class.java)).size
        val o = JSObject().put("widgets", n).put("overlay", Settings.canDrawOverlays(context)).put("y", Wg.lyY(context).toDouble())
        Wg.lysub(context)?.let { o.put("lysub", it) }
        Likes.spotifyLogin(context)?.let { o.put("sp", JSObject(it.toString())) }
        Likes.takeReport(context)?.let { o.put("favfail", JSObject(it)) }
        call.resolve(o) }
    /* the page's Spotify login (cid, a, r, x), for liking songs from the widget; none: logged out */
    @PluginMethod fun spotify(call: PluginCall) {
        Likes.setSpotify(context, call.getString("cid"), call.getString("a"), call.getString("r"), call.getLong("x") ?: 0L)
        MusicWidget.render(context, true); call.resolve() }

    @PluginMethod fun look(call: PluginCall) {
        val owned = mutableSetOf<String>(); call.getArray("owned")?.toList<String>()?.forEach { owned += it }
        Wg.setLook(context, call.getInt("ink") ?: 0, call.getInt("muted") ?: 0, call.getInt("icon") ?: 0, call.getInt("ac") ?: 0, call.getInt("bg") ?: 0,
            call.getBoolean("dark") == true, call.getString("style") ?: "plain", owned)
        MusicWidget.render(context, true); call.resolve() }

    /* the player bar, its contents hidden by the page for this moment: x, y, w, h in CSS pixels, r its corner radius,
       vw the page's width. Kept with its corners cut round, so what's behind them doesn't come along */
    @PluginMethod fun snap(call: PluginCall) {
        val kind = if (call.getString("kind") == "big") "big" else "mini"
        val act = activity ?: return call.reject("no window"); val wv = bridge.webView
        val sc = wv.width / (call.getDouble("vw") ?: 1.0).toFloat()
        val loc = IntArray(2); wv.getLocationInWindow(loc)
        val x = (loc[0] + (call.getDouble("x") ?: 0.0) * sc).toInt(); val y = (loc[1] + (call.getDouble("y") ?: 0.0) * sc).toInt()
        val w = ((call.getDouble("w") ?: 0.0) * sc).toInt(); val h = ((call.getDouble("h") ?: 0.0) * sc).toInt()
        if (w < 8 || h < 8) return call.reject("size")
        val r = ((call.getDouble("r") ?: 0.0) * sc).toFloat()
        val bm = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        runCatching { PixelCopy.request(act.window, Rect(x, y, x + w, y + h), bm, { res ->
            if (res != PixelCopy.SUCCESS) { call.reject("copy $res"); return@request }
            val out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); val cv = Canvas(out); val p = Paint(Paint.ANTI_ALIAS_FLAG)
            cv.drawRoundRect(RectF(0f, 0f, w.toFloat(), h.toFloat()), r, r, p); p.xfermode = PorterDuffXfermode(PorterDuff.Mode.SRC_IN); cv.drawBitmap(bm, 0f, 0f, p)
            runCatching { FileOutputStream(Wg.snapFile(context, kind)).use { out.compress(Bitmap.CompressFormat.PNG, 100, it) } }
            Wg.setSnap(context, kind, r, sc); MusicWidget.render(context, true); call.resolve() }, Handler(Looper.getMainLooper())) }
            .onFailure { call.reject(it.message ?: "copy") }
    }

    /* the song playing in the page: title, artist, the MD disc the page gave it, its timed lyrics ([[ms, line], …]) */
    @PluginMethod fun song(call: PluginCall) {
        val key = (call.getString("title") ?: "") + "|" + (call.getString("artist") ?: "")
        if (call.data.has("lines")) { val a = call.getArray("lines"); val ls = mutableListOf<Pair<Long, String>>()
            if (a != null) for (i in 0 until a.length()) { val l = a.getJSONArray(i); ls += l.getLong(0) to l.optString(1, "") }
            LyricOverlay.put(key, ls.takeIf { it.size > 2 }) }
        if (call.data.has("md") && Wg.setMd(context, key, call.getString("md"))) MusicWidget.render(context, true)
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
