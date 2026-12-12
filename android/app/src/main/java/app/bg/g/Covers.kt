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
   CD jewel case; the sleeve with its record peeking out; a MiniDisc with the cover on its sticker; each lifted off the
   widget by a soft shadow */
object Covers {
    private val cache = mutableMapOf<String, Bitmap?>()
    private fun asset(ctx: Context, path: String): Bitmap? = cache.getOrPut(path) {
        runCatching { ctx.assets.open("public/$path").use { BitmapFactory.decodeStream(it) } }.getOrNull() }
    private val MD = listOf("amber", "axia", "bridge", "bronze", "butterfly", "clear", "cobalt", "crimson", "dusk", "emerald", "gold", "himd",
        "mint", "obsidian", "sailor", "signal", "skyline", "smoke", "sony80", "sonyes", "teal", "victor", "violet")

    /* which MiniDisc goes with a cover, as the page picks it (js/mdflow.js mdSampleArtMeta / mdFeat / mdScoreDisc /
       mdPickByColor): the cover read at 16 × 16, its colour weighted toward vivid pixels and the top and bottom bands,
       each shell scored on hue, lightness and how colourful; of those close to the best one, one by the song (the page
       picks at random there; here it stays the same for a song) */
    private class Pal(val neu: Boolean, val h: Float, val l: Float, val s: Float, val light: Int, val bw: Boolean = false)
    private val MD_PAL = mapOf(
        "obsidian" to Pal(true, 240f, 11f, .06f, 0), "axia" to Pal(true, 220f, 22f, .08f, 0), "smoke" to Pal(true, 220f, 36f, .08f, 0),
        "clear" to Pal(true, 210f, 55f, .08f, 1), "sony80" to Pal(true, 215f, 70f, .07f, 1), "signal" to Pal(true, 0f, 55f, .03f, 1, true),
        "sonyes" to Pal(true, 45f, 86f, .06f, 2), "crimson" to Pal(false, 356f, 42f, .70f, 0), "amber" to Pal(false, 26f, 52f, .70f, 0),
        "bronze" to Pal(false, 32f, 34f, .42f, 0), "gold" to Pal(false, 46f, 64f, .56f, 1), "emerald" to Pal(false, 142f, 44f, .65f, 0),
        "mint" to Pal(false, 165f, 64f, .46f, 1), "teal" to Pal(false, 182f, 36f, .56f, 0), "butterfly" to Pal(false, 198f, 44f, .68f, 0),
        "victor" to Pal(false, 206f, 58f, .64f, 0), "himd" to Pal(false, 218f, 40f, .72f, 0), "cobalt" to Pal(false, 226f, 34f, .68f, 0),
        "violet" to Pal(false, 274f, 46f, .58f, 0), "sailor" to Pal(false, 335f, 70f, .36f, 1), "skyline" to Pal(false, 196f, 55f, .80f, 1),
        "bridge" to Pal(false, 64f, 55f, .70f, 1), "dusk" to Pal(false, 284f, 28f, .50f, 0))
    private val matched = object : LinkedHashMap<String, String>(16, .75f, true) { override fun removeEldestEntry(e: MutableMap.MutableEntry<String, String>?) = size > 30 }
    private fun match(art: Bitmap, seed: String): String? = synchronized(matched) { matched[seed] } ?: runCatching {
        val sm = Bitmap.createScaledBitmap(art, 16, 16, true); val px = IntArray(256); sm.getPixels(px, 0, 16, 0, 0, 16, 16)
        var sumL = 0.0; var sumL2 = 0.0; var sumS = 0.0; var dark = 0; var light = 0
        var wr = 0.0; var wg = 0.0; var wb = 0.0; var ws = 0.0; var mr = 0.0; var mg = 0.0; var mb = 0.0
        for (i in 0 until 256) { val c = px[i]; val R = Color.red(c); val G = Color.green(c); val B = Color.blue(c)
            val mx = maxOf(R, G, B); val mn = minOf(R, G, B); val l = .299 * R + .587 * G + .114 * B; val sa = if (mx > 24) (mx - mn).toDouble() / mx else 0.0
            sumL += l; sumL2 += l * l; sumS += sa; if (l < 65) dark++; if (l > 190) light++; mr += R; mg += G; mb += B
            val row = i / 16; val w = (.25 + sa * sa * 1.9) * (if (row <= 2 || row >= 13) 1.35 else 1.0); wr += R * w; wg += G * w; wb += B * w; ws += w }
        val avgL = sumL / 256; val avgS = sumS / 256; val lStd = Math.sqrt(maxOf(0.0, sumL2 / 256 - avgL * avgL)); val dF = dark / 256.0; val lF = light / 256.0
        val bwC = (dF >= .16 && lF >= .16) || (lStd >= 66 && dF >= .10 && lF >= .10)
        val bl = ((avgS - .10) / .12).coerceIn(0.0, 1.0)
        val r = mr / 256 * (1 - bl) + wr / ws * bl; val g = mg / 256 * (1 - bl) + wg / ws * bl; val b = mb / 256 * (1 - bl) + wb / ws * bl
        /* its hue and saturation (as mdRgbToHsl) */
        val rr = r / 255; val gg = g / 255; val bb = b / 255; val mx = maxOf(rr, gg, bb); val mn = minOf(rr, gg, bb); val d = mx - mn
        var h = 0.0; if (d > 1e-5) h = when (mx) { rr -> ((gg - bb) / d + (if (gg < bb) 6 else 0)) * 60; gg -> ((bb - rr) / d + 2) * 60; else -> ((rr - gg) / d + 4) * 60 }
        val hs = if (d > 1e-5) d / (1 - Math.abs(mx + mn - 1)) else 0.0
        val covL = avgL / 2.55; val chroma = if (covL < 16 && hs < .22) minOf(hs, avgS) else maxOf(hs, avgS * .85)
        val scored = MD.mapNotNull { id -> val p = MD_PAL[id] ?: return@mapNotNull null
            var sc = if (p.bw) (if (bwC && chroma < .22) 4 + chroma * 40 else 260.0)
                else if (p.neu) Math.abs(covL - p.l) * 1.85 + Math.abs(avgS - p.s) * 95 + (if (chroma > .16) (chroma - .16) * 340 else 0.0)
                else { var dh = Math.abs(h - p.h); if (dh > 180) dh = 360 - dh
                    dh * 1.45 + Math.abs(covL - p.l) * .85 + Math.abs(chroma - p.s) * 42 + (if (chroma < .15) (.15 - chroma) * 380 else 0.0) }
            if (!p.bw) { if (covL < 38 && p.light == 2) sc += 180 else if (covL < 28 && p.light == 1) sc += 95 else if (covL > 76 && p.l < 26) sc += 130 }
            id to sc }
        val best = scored.minOf { it.second }; val margin = minOf(18.0, best * .22 + 9)
        val pool = scored.filter { it.second <= best + margin }.map { it.first }
        pool[Math.floorMod(seed.hashCode(), pool.size)].also { synchronized(matched) { matched[seed] = it } } }.getOrNull()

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

    /* style: plain / cd / md / vinyl; s: the height in pixels, the shadow under it included (see lift). The vinyl is
       wider than tall: the sleeve full height, the record peeking out of it whole */
    fun draw(ctx: Context, style: String, art: Bitmap?, s: Int, big: Boolean, playing: Boolean, md: String?, seed: String, look: Wg.Look): Bitmap =
        lift(face(ctx, style, art, (s / (1 + 2 * PAD)).toInt().coerceAtLeast(8), md, seed, look))

    /* the cover floating over the widget: a soft shadow below it, a margin around it for the shadow (PAD of its height) */
    private const val PAD = .07f
    private fun lift(b: Bitmap): Bitmap { val m = (b.height * PAD).toInt()
        val out = Bitmap.createBitmap(b.width + 2 * m, b.height + 2 * m, Bitmap.Config.ARGB_8888); val cv = Canvas(out)
        val sh = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0x73000000; maskFilter = android.graphics.BlurMaskFilter(m * .8f, android.graphics.BlurMaskFilter.Blur.NORMAL) }
        cv.drawBitmap(b.extractAlpha(), m.toFloat(), m + m * .45f, sh)
        val near = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0x33000000; maskFilter = android.graphics.BlurMaskFilter(m * .25f, android.graphics.BlurMaskFilter.Blur.NORMAL) }
        cv.drawBitmap(b.extractAlpha(), m.toFloat(), m + m * .12f, near)
        cv.drawBitmap(b, m.toFloat(), m.toFloat(), Paint(Paint.FILTER_BITMAP_FLAG))
        return out }

    private fun face(ctx: Context, style: String, art: Bitmap?, s: Int, md: String?, seed: String, look: Wg.Look): Bitmap {
        val S = s.toFloat(); val wide = style == "vinyl"
        val out = Bitmap.createBitmap(if (wide) (S * 1.19f).toInt() else s, s, Bitmap.Config.ARGB_8888); val cv = Canvas(out)
        when (style) {
            "cd" -> {
                fill(cv, art, RectF(.1182f * S, .0841f * S, .9489f * S, .9148f * S), look.ac)
                asset(ctx, "img/cdflow/" + (if (look.dark) "jewel-black-sq.webp" else "jewel-clear-sq.webp"))?.let {
                    cv.drawBitmap(it, null, RectF(0f, .0636f * S, S, .9364f * S), Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG)) }
            }
            "md" -> {
                val id = md?.takeIf { it in MD } ?: art?.let { match(it, seed) } ?: MD[Math.floorMod(seed.hashCode(), MD.size)]
                asset(ctx, "img/mdflow/$id.webp")?.let { b -> val p = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
                    val sh = BitmapShader(b, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP); sh.setLocalMatrix(Matrix().apply { setScale(S / b.width, S / b.height) }); p.shader = sh
                    cv.drawRoundRect(RectF(0f, 0f, S, S), .05f * S, .05f * S, p) }
                val r = RectF(.081f * S, .122f * S, .584f * S, .89f * S); val cut = r.width() * .07f
                cv.save(); cv.clipPath(Path().apply { moveTo(r.left, r.top); lineTo(r.right, r.top); lineTo(r.right, r.bottom - cut); lineTo(r.right - cut, r.bottom); lineTo(r.left, r.bottom); close() })
                fill(cv, art, r, look.ac, S * .012f, .25f); cv.restore()
            }
            "vinyl" -> {
                val sleeve = RectF(0f, 0f, S, S); val d = .92f * S; val dx = d * .24f
                val disc = RectF(.04f * S + dx, .04f * S, .04f * S + dx + d, .04f * S + d)
                asset(ctx, "img/vinylflow/vinyl-black.webp")?.let { cv.drawBitmap(it, null, disc, Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG)) }
                val l = disc.width() * .344f; fill(cv, art, RectF(disc.centerX() - l / 2, disc.centerY() - l / 2, disc.centerX() + l / 2, disc.centerY() + l / 2), look.ac, oval = true)
                fill(cv, art, sleeve, look.ac, S * .015f)
                /* the spine crease and a little gloss, as on the page */
                val g = Paint(Paint.ANTI_ALIAS_FLAG); g.shader = LinearGradient(sleeve.left, 0f, sleeve.left + sleeve.width() * .12f, 0f,
                    intArrayOf(0x33FFFFFF, 0x4D000000, 0x14FFFFFF, 0), floatArrayOf(0f, .33f, .58f, 1f), Shader.TileMode.CLAMP)
                cv.drawRect(sleeve.left, sleeve.top, sleeve.left + sleeve.width() * .12f, sleeve.bottom, g)
            }
            else -> fill(cv, art, RectF(0f, 0f, S, S), look.ac, S * .04f)
        }
        return out
    }
}
