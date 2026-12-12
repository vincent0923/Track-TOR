package app.bg.g

import android.content.Context
import android.graphics.Color

/* What the home-screen music widget and the lyrics over other apps keep (prefs "bgw"): the widget's colours (the
   device's, from the wallpaper, or plain light / dark), the cover style chosen for it and the styles owned (sent by the
   page, WidgetPlugin, js/widget.js, with the theme's accent), the MD disc the app gave the song playing, and the lyrics:
   on or off, the height they sit at, their colour, backing and size (WidgetSetup) */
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

    /* lyrics over other apps: on or off (null: never set), and the height they sit at, a share of the screen */
    fun lysub(ctx: Context): Boolean? = p(ctx).let { if (it.contains("ly")) it.getBoolean("ly", false) else null }
    fun setLysub(ctx: Context, on: Boolean) { p(ctx).edit().putBoolean("ly", on).apply() }
    /* which edge the lyrics' grip sits at: 0 left, 1 right */
    fun lySide(ctx: Context) = p(ctx).getInt("lyside", 0)
    fun setLySide(ctx: Context, v: Int) { p(ctx).edit().putInt("lyside", v).apply() }
    fun lyY(ctx: Context) = p(ctx).getFloat("lyy", .935f)
    fun setLyY(ctx: Context, y: Float) { p(ctx).edit().putFloat("lyy", y).apply() }

    /* the widget's colours: plain, following the phone's light or dark (resources wp_*, the launcher switches them itself) */
    class Pal(val bg: Int, val well: Int, val ink: Int, val muted: Int)
    val PAL = Pal(R.color.wp_bg, R.color.wp_well, R.color.wp_ink, R.color.wp_muted)
    class Cols(val bg: Int, val well: Int, val ink: Int, val muted: Int, val ac: Int)
    fun cols(ctx: Context) = Cols(ctx.getColor(R.color.wp_bg), ctx.getColor(R.color.wp_well), ctx.getColor(R.color.wp_ink), ctx.getColor(R.color.wp_muted), ctx.getColor(R.color.w_ac))
    /* the stops of every see-through slider, solid at the left, clear at the right: the widget's card (BG_ALPHA, of
       255) and the lyrics' backing (LY_BG) go by the same ones */
    val OPAC = floatArrayOf(1f, .75f, .5f, .25f, 0f)
    val BG_ALPHA = IntArray(OPAC.size) { Math.round(OPAC[it] * 255) }
    fun bgA(ctx: Context) = p(ctx).getInt("bga", 0).coerceIn(0, BG_ALPHA.size - 1)
    fun setBgA(ctx: Context, i: Int) { p(ctx).edit().putInt("bga", i).apply() }
    /* what the covers are drawn with: the device's accent (or the theme's) and the phone's light or dark */
    fun coverLook(ctx: Context): Look { val night = (ctx.resources.configuration.uiMode and android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES
        val c = cols(ctx); return Look(c.ink, c.muted, c.ink, c.ac, c.bg, night) }

    /* the lyrics' look: colour (LY_COL; 1 is the wallpaper's and 4 follows the phone's light or dark, both worked out in
       lyColor; shown in LY_ORDER), backing (LY_BG, how strong behind the words: dark under light words, light under dark
       ones, lyBack) and size (LY_SIZE, sp) */
    val LY_COL = intArrayOf(0xFFFFFFFF.toInt(), 0, 0xFFFFE45C.toInt(), 0xFF8CF5C8.toInt(), 0, 0xFF1C1C1E.toInt(), 0xFFFFA8CF.toInt(), 0xFF8FD3FF.toInt())
    val LY_ORDER = intArrayOf(4, 0, 5, 1, 2, 3, 6, 7)
    val LY_BG = OPAC
    val LY_SIZE = floatArrayOf(14f, 17f, 20f, 24f)
    fun lyCol(ctx: Context) = p(ctx).getInt("lyc", 4).coerceIn(0, LY_COL.size - 1)
    /* kept as "lyo" (a stop of OPAC); "lyb" was a stop of the old backing (0, .2, .38, .62), taken over once */
    fun lyBg(ctx: Context): Int { val sp = p(ctx)
        if (!sp.contains("lyo") && sp.contains("lyb")) sp.edit().putInt("lyo", intArrayOf(4, 3, 2, 2)[sp.getInt("lyb", 2).coerceIn(0, 3)]).apply()
        return sp.getInt("lyo", 2).coerceIn(0, LY_BG.size - 1) }
    fun lySize(ctx: Context) = p(ctx).getInt("lys", 1).coerceIn(0, LY_SIZE.size - 1)
    fun setLy(ctx: Context, what: String, i: Int) { p(ctx).edit().putInt(what, i).apply() }
    fun night(ctx: Context) = (ctx.resources.configuration.uiMode and android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES
    fun lyColor(ctx: Context, i: Int = lyCol(ctx)): Int { val n = night(ctx); return when (i) {
        1 -> if (android.os.Build.VERSION.SDK_INT >= 31) ctx.getColor(if (n) android.R.color.system_accent1_100 else android.R.color.system_accent1_700) else (if (n) 0xFFB8D4FF else 0xFF2F5BA8).toInt()
        4 -> if (n) 0xFFFFFFFF.toInt() else 0xFF1C1C1E.toInt()
        else -> LY_COL[i] } }
    /* light words or dark ones (by luminance): the backing and the shadow are the other way */
    fun lyLight(ink: Int) = (.2126 * android.graphics.Color.red(ink) + .7152 * android.graphics.Color.green(ink) + .0722 * android.graphics.Color.blue(ink)) / 255 > .5
    fun lyBack(ink: Int, a: Float): Int = ((a * 255).toInt().coerceIn(0, 255) shl 24) or (if (lyLight(ink)) 0 else 0xFFFFFF)
    fun lyShadow(ink: Int, a: Float): Int = lyBack(ink, a)

    /* the lyric servers (the page's LY_SRC, js/p1music.js): which are on and the order they're asked in (null: the
       page's own, by the song's language), the same as the page's "lysrc" / "lyord", with when they last changed (t),
       so the newer side wins (WidgetPlugin.lysrc, js/widget.js) */
    val LY_SRCS = listOf("lrclib", "netease", "qq", "kugou", "migu", "ovh")
    class Src(val on: List<String>, val ord: List<String>?, val t: Long)
    private fun ids(j: String?): List<String>? = runCatching { val a = org.json.JSONArray(j ?: return null); (0 until a.length()).map { a.getString(it) }.filter { it in LY_SRCS } }.getOrNull()
    fun lySrc(ctx: Context): Src { val s = p(ctx); return Src(ids(s.getString("lysrc", null)) ?: listOf("lrclib", "netease"), ids(s.getString("lyord", null)), s.getLong("lyt", 0)) }
    fun setLySrc(ctx: Context, on: List<String>, ord: List<String>?, t: Long) {
        p(ctx).edit().putString("lysrc", org.json.JSONArray(on).toString()).putString("lyord", ord?.let { org.json.JSONArray(it).toString() }).putLong("lyt", t).apply() }
    fun lyOrder(ctx: Context): List<String> { val o = lySrc(ctx).ord ?: LY_SRCS; return o + LY_SRCS.filter { it !in o } }

    fun alpha(c: Int, a: Float) = Color.argb((Color.alpha(c) * a).toInt(), Color.red(c), Color.green(c), Color.blue(c))
}

