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
    /** discs whose picture has a dark label of its own, further right than the pocket (--md-x in css/mdflow.css) */
    private val RIGHT = setOf("amber", "clear", "cobalt", "smoke")
    /* the last few pictures used: there are many discs, and each is a few MB once opened */
    private val cache = object : LinkedHashMap<String, Bitmap?>(8, .75f, true) { override fun removeEldestEntry(e: MutableMap.MutableEntry<String, Bitmap?>) = size > 8 }
    fun reset() = synchronized(cache) { cache.clear() }
    private fun asset(ctx: Context, path: String): Bitmap? = synchronized(cache) { cache.getOrPut(path) {
        runCatching { ctx.assets.open("public/$path").use { BitmapFactory.decodeStream(it) } }.getOrNull() } }
    private fun disc(ctx: Context, id: String): Bitmap? = synchronized(cache) { cache["md:$id"] ?: MdDiscs.picture(ctx, id)?.also { cache["md:$id"] = it } } ?: asset(ctx, "img/mdflow/$id.webp")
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
    fun draw(ctx: Context, style: String, art: Bitmap?, s: Int, big: Boolean, playing: Boolean, md: String?, seed: String, look: Wg.Look, words: Pair<String, String>? = null): Bitmap =
        lift(face(ctx, style, art, (s / (1 + 2 * PAD)).toInt().coerceAtLeast(8), md, seed, look, words))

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

    /* a cover cut to a w × h card (dp) with round corners of its own: before Android 12 a widget can't clip its own */
    fun round(art: Bitmap, w: Int, h: Int, rad: Float): Bitmap { val k = 2f; val out = Bitmap.createBitmap((w * k).toInt(), (h * k).toInt(), Bitmap.Config.ARGB_8888)
        fill(Canvas(out), art, RectF(0f, 0f, w * k, h * k), 0, rad * k); return out }

    /* a widget's card: the cover's own colours washed out over all of it, every spot
       darkened until white words read on it (luminance at most .1). Also gives its deepest colour, for the bar under the keys */
    fun wash(art: Bitmap?, w: Int, h: Int, rad: Float, ac: Int): Pair<Bitmap, Int> {
        val n = 7; val src = Bitmap.createBitmap(n, n, Bitmap.Config.ARGB_8888); val c0 = Canvas(src)
        if (art != null) { var b: Bitmap = art; while (b.width > n * 4) b = Bitmap.createScaledBitmap(b, b.width / 2, b.height / 2, true)
            c0.drawBitmap(b, null, RectF(0f, 0f, n.toFloat(), n.toFloat()), Paint(Paint.FILTER_BITMAP_FLAG)) } else c0.drawColor(ac)
        var rr = 0; var gg = 0; var bb = 0; val g = IntArray(n * n)
        for (y in 0 until n) for (x in 0 until n) { val c = src.getPixel(n - 1 - x, y); val hsv = FloatArray(3); Color.colorToHSV(c, hsv); hsv[1] = minOf(1f, hsv[1] * 1.15f); val k = Color.HSVToColor(hsv)
            val l = Color.luminance(k); val f = if (l > .1f) Math.pow(.1 / l, 1 / 2.3).toFloat() else 1f
            val q = Color.rgb((Color.red(k) * f).toInt(), (Color.green(k) * f).toInt(), (Color.blue(k) * f).toInt()); g[y * n + x] = q; rr += Color.red(q); gg += Color.green(q); bb += Color.blue(q) }
        /* halfway to their average: a wash, not blots */
        val av = Color.rgb(rr / (n * n), gg / (n * n), bb / (n * n)); for (i in g.indices) g[i] = mix(g[i], av, .5f); val t = Bitmap.createBitmap(g, n, n, Bitmap.Config.ARGB_8888)
        val out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); val p = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
        val soft = Bitmap.createScaledBitmap(Bitmap.createScaledBitmap(t, 28, 28, true), 112, 112, true)
        val sh = BitmapShader(soft, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP)
        sh.setLocalMatrix(Matrix().apply { setScale(w / 112f, h / 112f) }); p.shader = sh
        Canvas(out).drawRoundRect(RectF(0f, 0f, w.toFloat(), h.toFloat()), rad, rad, p); return out to mix(av, Color.BLACK, .35f) }

    /* the whole printed label, as on the page's big cover (mdDecorateArt, .sp-art.md-shell in css/mdflow.css; u: one of its px at
       184 across): ▲ INSERT THIS END along the top, the cover, under it the song and the artist, on the cover's average colour,
       its paper (not the cover, which stays clear) printed in fine dots (img/mdwear, tools/mdwear.py; the wear itself goes over it in face). Change one, change the other */
    private fun sticker(ctx: Context, cv: Canvas, art: Bitmap?, r: RectF, u: Float, ac: Int, words: Pair<String, String>) {
        val (bg, darkInk) = MdPick.label(art); val ink = if (darkInk) 0xFF141418.toInt() else 0xFFF7F6FA.toInt(); val mut = if (darkInk) 0xAD141418.toInt() else 0xC2F7F6FA.toInt()
        cv.drawRect(r, Paint().apply { color = bg })
        /* sizes by how long the words are, a Chinese one counting 1.75 */
        fun len(s: String) = s.sumOf { c -> if (c.code > 127) 1.75 else if (c in 'A'..'Z') 1.15 else if (c.isWhitespace() || c in ".,'\":;ilI|!") .55 else 1.0 }
        val tl = len(words.first); val al = len(words.second)
        fun text(s: String, size: Float, weight: Int, col: Int, lines: Int, w: Float, gap: Float): android.text.StaticLayout {
            val p = android.text.TextPaint(Paint.ANTI_ALIAS_FLAG).apply { textSize = size * u; color = col
                typeface = if (android.os.Build.VERSION.SDK_INT >= 28) android.graphics.Typeface.create(android.graphics.Typeface.DEFAULT, weight, false) else if (weight > 600) android.graphics.Typeface.DEFAULT_BOLD else android.graphics.Typeface.DEFAULT }
            return android.text.StaticLayout.Builder.obtain(s, 0, s.length, p, w.toInt().coerceAtLeast(1)).setMaxLines(lines).setEllipsize(android.text.TextUtils.TruncateAt.END)
                .setIncludePad(false).setLineSpacing(0f, gap).build() }
        val w = r.width() - 12 * u
        val t = text(words.first, if (tl <= 12) 10f else if (tl <= 18) 9f else if (tl <= 28) 8f else 7.2f, 700, ink, 2, w, 1f)
        val a = if (words.second.isBlank()) null else text(words.second, if (al <= 14) 8f else if (al <= 22) 7.2f else 6.4f, 500, mut, 1, w - 8 * u, 1f)
        val top = r.bottom - (9 + 1.5f) * u - t.height - (a?.height ?: 0)
        val box = RectF(r.left, r.top + 11 * u, r.right, top)
        fill(cv, art, box, ac)
        cv.drawRect(box, Paint().apply { shader = LinearGradient(box.left, box.top, box.left + box.width() * .42f, box.bottom, intArrayOf(0x24FFFFFF, 0x00FFFFFF, 0x2E000000), floatArrayOf(0f, .42f, 1f), Shader.TileMode.CLAMP) })
        asset(ctx, "img/mdwear/dots.webp")?.let { b -> val sh = BitmapShader(b, Shader.TileMode.REPEAT, Shader.TileMode.REPEAT)
            val k = 13.34f * u / b.width; sh.setLocalMatrix(Matrix().apply { setScale(k, k); postTranslate(r.left, r.top) }); val p = Paint(Paint.FILTER_BITMAP_FLAG).apply { shader = sh }
            cv.drawRect(r.left, r.top, r.right, box.top, p); cv.drawRect(r.left, box.bottom, r.right, r.bottom, p) }
        cv.save(); cv.translate(r.left + 6 * u, top + 4.5f * u); t.draw(cv); cv.translate(0f, t.height + 1.5f * u); a?.draw(cv); cv.restore()
        /* the head: drawn 160 × 15 across the label, 5 in from each side */
        val k = (r.width() - 10 * u) / 160; val head = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = ink; alpha = 214 }
        cv.save(); cv.translate(r.left + 5 * u, r.top + (11 * u - 15 * k) / 2); cv.scale(k, k)
        cv.drawPath(Path().apply { moveTo(2f, 11.2f); lineTo(6.4f, 3.8f); lineTo(10.8f, 11.2f); close() }, head)
        cv.drawText("INSERT THIS END", 15f, 10.8f, head.apply { textSize = 7.4f; letterSpacing = .55f / 7.4f; typeface = android.graphics.Typeface.DEFAULT_BOLD }); cv.restore()
        cv.drawRect(r.left, r.top + 10.5f * u, r.right, r.top + 11 * u, Paint().apply { color = ink; alpha = 31 }) }

    private fun face(ctx: Context, style: String, art: Bitmap?, s: Int, md: String?, seed: String, look: Wg.Look, words: Pair<String, String>?): Bitmap {
        val S = s.toFloat(); val wide = style == "vinyl"
        val out = Bitmap.createBitmap(if (wide) (S * 1.19f).toInt() else s, s, Bitmap.Config.ARGB_8888); val cv = Canvas(out)
        when (style) {
            "cd" -> {
                fill(cv, art, RectF(.1182f * S, .0841f * S, .9489f * S, .9148f * S), look.ac)
                asset(ctx, "img/cdflow/" + (if (look.dark) "jewel-black-sq.webp" else "jewel-clear-sq.webp"))?.let {
                    cv.drawBitmap(it, null, RectF(0f, .0636f * S, S, .9364f * S), Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG)) }
            }
            "md" -> {
                val id = MdPick.forSong(ctx, md, art, seed)
                disc(ctx, id)?.let { b -> val p = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
                    val sh = BitmapShader(b, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP); sh.setLocalMatrix(Matrix().apply { setScale(S / b.width, S / b.height) }); p.shader = sh
                    cv.drawRoundRect(RectF(0f, 0f, S, S), .05f * S, .05f * S, p) }
                val x = if (id in RIGHT) .081f else .066f; val r = RectF(x * S, (if (id.startsWith("chum-")) .18f else .122f) * S, (x + .503f) * S, .89f * S); val cut = if (words != null) S * 10 / 184 else r.width() * .07f; val q = if (words != null) S * 2.5f / 184 else 0f
                cv.save(); cv.clipPath(Path().apply { moveTo(r.left, r.top + q); quadTo(r.left, r.top, r.left + q, r.top); lineTo(r.right - q, r.top); quadTo(r.right, r.top, r.right, r.top + q); lineTo(r.right, r.bottom - cut); lineTo(r.right - cut, r.bottom); lineTo(r.left + q, r.bottom); quadTo(r.left, r.bottom, r.left, r.bottom - q); close() })
                if (words != null) sticker(ctx, cv, art, r, S / 184f, look.ac, words) else fill(cv, art, r, look.ac, S * .012f, .25f); cv.restore()
                if (words != null) asset(ctx, "img/mdwear/wear-${MdPick.wear(seed)}.webp")?.let { val e = .045f * S
                    cv.drawBitmap(it, null, RectF(r.left - e, r.top - e, r.right + e, r.bottom + e), Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG)) }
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
