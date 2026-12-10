package app.bg.g

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.BitmapShader
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Shader

/* The widget's cover in each of the app's cover styles, drawn here from the app's own pictures (assets/public/img, the
   same files the page uses) with the geometry of css/discflow.css and css/mdflow.css: the plain cover; a booklet in a
   CD jewel case; the sleeve with its record peeking out (out further while it plays, in the large widget); a MiniDisc
   with the cover on its sticker. A liked song gets a small heart in the corner */
object Covers {
    private val cache = mutableMapOf<String, Bitmap?>()
    private fun asset(ctx: Context, path: String): Bitmap? = cache.getOrPut(path) {
        runCatching { ctx.assets.open("public/$path").use { BitmapFactory.decodeStream(it) } }.getOrNull() }
    private val MD = listOf("amber", "axia", "bridge", "bronze", "butterfly", "clear", "cobalt", "crimson", "dusk", "emerald", "gold", "himd",
        "mint", "obsidian", "sailor", "signal", "skyline", "smoke", "sony80", "sonyes", "teal", "victor", "violet")

    /* the art, cut to fill a box like background-size:cover (fy: where the cut sits up and down, 0 top … 1 bottom) */
    private fun fill(cv: Canvas, art: Bitmap?, r: RectF, ac: Int, radius: Float = 0f, fy: Float = .5f, oval: Boolean = false) {
        val p = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
        if (art != null) { val sh = BitmapShader(art, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP)
            val s = maxOf(r.width() / art.width, r.height() / art.height); val m = Matrix(); m.setScale(s, s)
            m.postTranslate(r.left + (r.width() - art.width * s) / 2, r.top + (r.height() - art.height * s) * fy); sh.setLocalMatrix(m); p.shader = sh }
        else p.shader = LinearGradient(r.left, r.top, r.right, r.bottom, mix(ac, Color.WHITE, .3f), ac, Shader.TileMode.CLAMP)
        if (oval) cv.drawOval(r, p) else cv.drawRoundRect(r, radius, radius, p)
    }
    private fun mix(a: Int, b: Int, t: Float) = Color.rgb((Color.red(a) * (1 - t) + Color.red(b) * t).toInt(), (Color.green(a) * (1 - t) + Color.green(b) * t).toInt(), (Color.blue(a) * (1 - t) + Color.blue(b) * t).toInt())

    /* style: plain / cd / md / vinyl; s: the height in pixels. The small vinyl is wider than tall (the record peeks out) */
    fun draw(ctx: Context, style: String, art: Bitmap?, s: Int, big: Boolean, playing: Boolean, md: String?, seed: String, liked: Boolean, look: Wg.Look): Bitmap {
        val S = s.toFloat(); val wide = style == "vinyl" && !big
        val out = Bitmap.createBitmap(if (wide) (S * 1.19f).toInt() else s, s, Bitmap.Config.ARGB_8888); val cv = Canvas(out)
        var heartAt = RectF(0f, 0f, S, S)
        when (style) {
            "cd" -> {
                fill(cv, art, RectF(.1182f * S, .0841f * S, .9489f * S, .9148f * S), look.ac)
                asset(ctx, "img/cdflow/" + (if (look.dark) "jewel-black-sq.webp" else "jewel-clear-sq.webp"))?.let {
                    cv.drawBitmap(it, null, RectF(0f, .0636f * S, S, .9364f * S), Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG)) }
                heartAt = RectF(.1182f * S, .0841f * S, .9489f * S, .9148f * S)
            }
            "md" -> {
                val id = md?.takeIf { it in MD } ?: MD[Math.floorMod(seed.hashCode(), MD.size)]
                asset(ctx, "img/mdflow/$id.webp")?.let { b -> val p = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
                    val sh = BitmapShader(b, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP); sh.setLocalMatrix(Matrix().apply { setScale(S / b.width, S / b.height) }); p.shader = sh
                    cv.drawRoundRect(RectF(0f, 0f, S, S), .05f * S, .05f * S, p) }
                val r = RectF(.081f * S, .122f * S, .584f * S, .89f * S); val cut = r.width() * .07f
                cv.save(); cv.clipPath(Path().apply { moveTo(r.left, r.top); lineTo(r.right, r.top); lineTo(r.right, r.bottom - cut); lineTo(r.right - cut, r.bottom); lineTo(r.left, r.bottom); close() })
                fill(cv, art, r, look.ac, S * .012f, .25f); cv.restore()
                heartAt = r
            }
            "vinyl" -> {
                val sleeve = if (big) RectF(0f, .13f * S, .74f * S, .87f * S) else RectF(0f, 0f, S, S)
                val d = if (big) .71f * S else .92f * S
                val dx = d * (if (big) (if (playing) .44f else .26f) else .24f)
                val disc = if (big) RectF(.015f * S + dx, .145f * S, .015f * S + dx + d, .145f * S + d) else RectF(.04f * S + dx, .04f * S, .04f * S + dx + d, .04f * S + d)
                asset(ctx, "img/vinylflow/vinyl-black.webp")?.let { cv.drawBitmap(it, null, disc, Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG)) }
                val l = disc.width() * .344f; fill(cv, art, RectF(disc.centerX() - l / 2, disc.centerY() - l / 2, disc.centerX() + l / 2, disc.centerY() + l / 2), look.ac, oval = true)
                fill(cv, art, sleeve, look.ac, S * .015f)
                /* the spine crease and a little gloss, as on the page */
                val g = Paint(Paint.ANTI_ALIAS_FLAG); g.shader = LinearGradient(sleeve.left, 0f, sleeve.left + sleeve.width() * .12f, 0f,
                    intArrayOf(0x33FFFFFF, 0x4D000000, 0x14FFFFFF, 0), floatArrayOf(0f, .33f, .58f, 1f), Shader.TileMode.CLAMP)
                cv.drawRect(sleeve.left, sleeve.top, sleeve.left + sleeve.width() * .12f, sleeve.bottom, g)
                heartAt = sleeve
            }
            else -> fill(cv, art, RectF(0f, 0f, S, S), look.ac, S * (if (big) .02f else .06f))
        }
        if (liked) heart(cv, heartAt, look.ac, if (big) .2f else .34f)
        return out
    }

    /* a heart badge in the bottom-right corner of the cover: the theme's accent, the heart white, a white ring */
    private fun heart(cv: Canvas, r: RectF, ac: Int, share: Float) {
        val d = minOf(r.width(), r.height()) * share; val cx = r.right - d * .62f; val cy = r.bottom - d * .62f
        val p = Paint(Paint.ANTI_ALIAS_FLAG); p.color = Color.WHITE; cv.drawCircle(cx, cy, d / 2 + d * .07f, p)
        p.color = ac; cv.drawCircle(cx, cy, d / 2, p)
        val u = d / 24f * .62f; val ox = cx - 12 * u; val oy = cy - 13 * u
        val h = Path().apply { moveTo(ox + 12 * u, oy + 20 * u)
            cubicTo(ox + 12 * u, oy + 20 * u, ox + 4.5f * u, oy + 15.4f * u, ox + 4.5f * u, oy + 9.8f * u)
            cubicTo(ox + 4.5f * u, oy + 5.2f * u, ox + 10f * u, oy + 4.2f * u, ox + 12 * u, oy + 7.2f * u)
            cubicTo(ox + 14f * u, oy + 4.2f * u, ox + 19.5f * u, oy + 5.2f * u, ox + 19.5f * u, oy + 9.8f * u)
            cubicTo(ox + 19.5f * u, oy + 15.4f * u, ox + 12 * u, oy + 20 * u, ox + 12 * u, oy + 20 * u); close() }
        /* the heart's colour follows the accent under it: dark on a light accent */
        val lum = (.2126f * Color.red(ac) + .7152f * Color.green(ac) + .0722f * Color.blue(ac)) / 255f
        p.color = if (lum > .6f) 0xFF141418.toInt() else Color.WHITE; cv.drawPath(h, p)
    }
}
