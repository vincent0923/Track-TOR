package app.bg.g

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Rect
import java.io.File

/* What the home-screen music widget and the lyrics over other apps borrow from the app (prefs "bgw"): the player's
   colours in the current theme, the cover style chosen for the widget and the styles owned, the MD disc the app gave
   the song playing, and whether the lyrics are on. The page sends them (WidgetPlugin, js/widget.js); the player bar's
   own background, small and big, is a picture the page has the app take of it (w_mini.png / w_big.png) */
object Wg {
    private fun p(ctx: Context) = ctx.getSharedPreferences("bgw", Context.MODE_PRIVATE)
    class Look(val ink: Int, val muted: Int, val icon: Int, val ac: Int, val bg: Int, val dark: Boolean)
    fun look(ctx: Context): Look { val s = p(ctx)
        val night = (ctx.resources.configuration.uiMode and android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES
        return Look(s.getInt("ink", if (night) 0xFFF2F2F4.toInt() else 0xFF1C1C1E.toInt()), s.getInt("muted", if (night) 0xFF9A9AA0.toInt() else 0xFF66666B.toInt()),
            s.getInt("icon", s.getInt("ink", if (night) 0xFFF2F2F4.toInt() else 0xFF1C1C1E.toInt())), s.getInt("ac", 0xFF2F8A4A.toInt()),
            s.getInt("bg", if (night) 0xFF26272B.toInt() else 0xFFF5F5F2.toInt()), s.getBoolean("dark", night)) }
    fun setLook(ctx: Context, ink: Int, muted: Int, icon: Int, ac: Int, bg: Int, dark: Boolean, appStyle: String, owned: Set<String>) {
        p(ctx).edit().putInt("ink", ink).putInt("muted", muted).putInt("icon", icon).putInt("ac", ac).putInt("bg", bg).putBoolean("dark", dark)
            .putString("appStyle", appStyle).putStringSet("owned", owned).apply() }

    /* the widget's cover style: "plain", "cd", "md" or "vinyl"; until one is picked, the app's own */
    val STYLES = listOf("plain", "md", "cd", "vinyl")
    fun owned(ctx: Context): List<String> { val o = p(ctx).getStringSet("owned", emptySet()) ?: emptySet(); return STYLES.filter { it == "plain" || it in o } }
    fun style(ctx: Context): String { val s = p(ctx); val k = s.getString("style", null) ?: s.getString("appStyle", "plain") ?: "plain"
        return if (k in owned(ctx)) k else "plain" }
    fun setStyle(ctx: Context, k: String) { p(ctx).edit().putString("style", k).apply() }

    /* the MD disc the app chose for a song (title|artist) */
    fun md(ctx: Context, key: String): String? = p(ctx).let { if (it.getString("mdKey", "") == key) it.getString("md", null) else null }
    fun setMd(ctx: Context, key: String, id: String?): Boolean { val s = p(ctx); if (s.getString("mdKey", "") == key && s.getString("md", null) == id) return false
        s.edit().putString("mdKey", key).putString("md", id).apply(); return true }

    /* a like just made from the widget: shown at once, then what Spotify or the player answered, for a while (players report it late or not at all) */
    private var likeKey = ""; private var likeOn = false; private var likeAt = 0L
    fun liked(key: String, fromPlayer: Boolean?): Boolean? = if (key == likeKey && System.currentTimeMillis() - likeAt < 20000) likeOn else fromPlayer
    fun liking(key: String, on: Boolean) { likeKey = key; likeOn = on; likeAt = System.currentTimeMillis() }

    /* lyrics over other apps: on or off (null: never set), and the height they sit at, a share of the screen */
    fun lysub(ctx: Context): Boolean? = p(ctx).let { if (it.contains("ly")) it.getBoolean("ly", false) else null }
    fun setLysub(ctx: Context, on: Boolean) { p(ctx).edit().putBoolean("ly", on).apply() }
    fun lyY(ctx: Context) = p(ctx).getFloat("lyy", .935f)
    fun setLyY(ctx: Context, y: Float) { p(ctx).edit().putFloat("lyy", y).apply() }

    /* the player bar's background, taken by the app: the picture, its corner radius and the pixels per dp it was taken at */
    fun snapFile(ctx: Context, kind: String) = File(ctx.filesDir, "w_$kind.png")
    fun setSnap(ctx: Context, kind: String, r: Float, scale: Float) { p(ctx).edit().putFloat("r_$kind", r).putFloat("sc_$kind", scale).putLong("snapAt", System.currentTimeMillis()).apply() }
    private val snaps = mutableMapOf<String, Pair<Long, Bitmap?>>()
    private fun snap(ctx: Context, kind: String): Bitmap? { val f = snapFile(ctx, kind); if (!f.exists()) return null
        val c = snaps[kind]; if (c != null && c.first == f.lastModified()) return c.second
        val b = runCatching { BitmapFactory.decodeFile(f.path) }.getOrNull(); snaps[kind] = f.lastModified() to b; return b }
    /* the bar's background at w × h dp (pixels per dp: sc): the picture cut in nine, corners kept as they are, edges and
       middle stretched. The small widget prefers the small bar's picture, the large one the big card's */
    fun background(ctx: Context, big: Boolean, wDp: Float, hDp: Float, sc: Float): Bitmap? {
        val kind = if (big) "big" else "mini"; val other = if (big) "mini" else "big"
        val k = if (snap(ctx, kind) != null) kind else other; val src = snap(ctx, k) ?: return null
        val s = p(ctx); val ss = s.getFloat("sc_$k", 3f); val r = s.getFloat("r_$k", 20f)
        val w = (wDp * sc).toInt().coerceIn(8, 1600); val h = (hDp * sc).toInt().coerceIn(8, 1000)
        val out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); val cv = Canvas(out)
        val cs = (r + 3 * ss).toInt().coerceAtMost(minOf(src.width, src.height) / 2 - 1).coerceAtLeast(1)
        val cd = (cs * sc / ss).toInt().coerceAtMost(minOf(w, h) / 2).coerceAtLeast(1)
        val xs = intArrayOf(0, cs, src.width - cs, src.width); val ys = intArrayOf(0, cs, src.height - cs, src.height)
        val xd = intArrayOf(0, cd, w - cd, w); val yd = intArrayOf(0, cd, h - cd, h)
        val pt = android.graphics.Paint(android.graphics.Paint.FILTER_BITMAP_FLAG)
        for (i in 0..2) for (j in 0..2) cv.drawBitmap(src, Rect(xs[i], ys[j], xs[i + 1], ys[j + 1]), Rect(xd[i], yd[j], xd[i + 1], yd[j + 1]), pt)
        return out
    }
    fun alpha(c: Int, a: Float) = Color.argb((Color.alpha(c) * a).toInt(), Color.red(c), Color.green(c), Color.blue(c))
}
