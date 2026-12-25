package app.bg.g

import android.content.Context
import android.graphics.Bitmap

/* Which MiniDisc goes with a song on the widget: the page's own list (MD_SHELLS, read out of its js/mddiscs.js) and the
   page's own choice, step for step (mdOneOf, mdCoverFeat, mdScoreDisc, mdNearDiscs there: change one, change the other),
   so a song has the same disc here and in the App, whether the App is open or not */
object MdPick {
    class Shell(val neu: Boolean, val bw: Boolean, val h: Double, val l: Double, val s: Double, val light: Int)
    class Feat(val h: Double, val covL: Double, val chroma: Double, val bw: Boolean)

    @Volatile private var shells: Map<String, Shell>? = null
    private fun list(ctx: Context): Map<String, Shell> = shells ?: runCatching {
        parse(ctx.assets.open("public/js/mddiscs.js").use { it.readBytes().toString(Charsets.UTF_8) }) }.getOrDefault(emptyMap()).also { if (it.isNotEmpty()) shells = it }
    /* one disc a line: "id": {"neu": 0, "h": 226, …} */
    fun parse(js: String): Map<String, Shell> { val out = LinkedHashMap<String, Shell>()
        val body = js.substringAfter("const MD_SHELLS = {", "").substringBefore("\n};")
        for (m in Regex("\"([\\w-]+)\":\\s*\\{([^}]*)\\}").findAll(body)) {
            val v = Regex("\"(\\w+)\":\\s*([\\d.]+)").findAll(m.groupValues[2]).associate { it.groupValues[1] to it.groupValues[2].toDouble() }
            out[m.groupValues[1]] = Shell((v["neu"] ?: 0.0) > 0, (v["bw"] ?: 0.0) > 0, v["h"] ?: 0.0, v["l"] ?: 0.0, v["s"] ?: 0.0, (v["light"] ?: 0.0).toInt()) }
        return out }

    /* the page's word for this song first (what the App shows), else its cover's colours, else its name */
    fun forSong(ctx: Context, said: String?, art: Bitmap?, seed: String): String { val all = list(ctx)
        if (said != null && said in all) return said
        if (all.isEmpty()) return "cobalt"
        return art?.let { a -> runCatching { pick(all, feat(pixels(a)), seed) }.getOrNull() } ?: oneOf(all.keys, seed) }

    /* 128 × 128, halved on the way down so a big cover isn't read from a few stray pixels */
    private fun pixels(art: Bitmap): IntArray { var b = if (art.config == Bitmap.Config.HARDWARE) art.copy(Bitmap.Config.ARGB_8888, false) else art
        while (b.width >= 256 && b.height >= 256) b = Bitmap.createScaledBitmap(b, b.width / 2, b.height / 2, true)
        val sm = Bitmap.createScaledBitmap(b, 128, 128, true); return IntArray(128 * 128).also { sm.getPixels(it, 0, 128, 0, 0, 128, 128) } }

    private fun hash(s: String): Int { var h = -2128831035; for (c in s) h = (h xor c.code) * 16777619; return h }
    fun oneOf(ids: Collection<String>, seed: String): String { var best = ids.first(); var bh = -1L
        for (id in ids) { var h = hash("$seed#$id"); h = (h xor (h ushr 15)) * 0x2c1b3c6d; h = h xor (h ushr 13); val u = h.toLong() and 0xFFFFFFFFL
            if (u > bh || (u == bh && id < best)) { bh = u; best = id } }
        return best }

    fun feat(px: IntArray): Feat {
        val kn = 27; val n = IntArray(kn); val sr = DoubleArray(kn); val sg = DoubleArray(kn); val sb = DoubleArray(kn); var dark = 0; var light = 0
        for (row in 0 until 32) for (col in 0 until 32) { var r0 = 0; var g0 = 0; var b0 = 0
            for (y in 0 until 4) for (x in 0 until 4) { val c = px[(row * 4 + y) * 128 + col * 4 + x]; r0 += (c shr 16) and 255; g0 += (c shr 8) and 255; b0 += c and 255 }
            val R = r0 / 16.0; val G = g0 / 16.0; val B = b0 / 16.0
            val mx = maxOf(R, G, B); val d = mx - minOf(R, G, B); val l = .299 * R + .587 * G + .114 * B
            if (l < 65) dark++; if (l > 190) light++
            val k = if (d < 26 || d < mx * .2) (if (l < 70) 24 else if (l > 185) 26 else 25)
                else Math.floor((if (mx == R) (G - B) / d + (if (G < B) 6 else 0) else if (mx == G) (B - R) / d + 2 else (R - G) / d + 4) * 4).toInt() % 24
            n[k]++; sr[k] += R; sg[k] += G; sb[k] += B }
        var best = 0; var bn = -1
        for (k in 0 until kn) { val c = if (k < 24) n[k] + n[(k + 1) % 24] + n[(k + 23) % 24] else n[k]; if (c > bn) { bn = c; best = k } }
        val own = if (best < 24) listOf(best, (best + 1) % 24, (best + 23) % 24) else listOf(best)
        var r = 0.0; var g = 0.0; var b = 0.0; for (k in own) { r += sr[k]; g += sg[k]; b += sb[k] }; r /= bn; g /= bn; b /= bn
        val mx = maxOf(r, g, b); val mn = minOf(r, g, b); val d = mx - mn; val sum = (mx + mn) / 255
        val h = if (d > 1e-5) (if (mx == r) (g - b) / d + (if (g < b) 6 else 0) else if (mx == g) (b - r) / d + 2 else (r - g) / d + 4) * 60 else 0.0
        val hs = if (d > 1e-5) d / 255 / (1 - Math.abs(sum - 1)) else 0.0
        return Feat(h, (.299 * r + .587 * g + .114 * b) / 2.55, if (best < 24) maxOf(hs, .16) else minOf(hs, .1), best >= 24 && dark >= 164 && light >= 164) }

    private fun score(p: Shell, f: Feat): Double {
        if (p.bw) return if (f.bw) 4 + f.chroma * 40 else 260.0
        var sc = if (p.neu) Math.abs(f.covL - p.l) * 1.85 + Math.abs(f.chroma - p.s) * 95 + (if (f.chroma > .16) (f.chroma - .16) * 340 else 0.0)
            else { var dh = Math.abs(f.h - p.h); if (dh > 180) dh = 360 - dh
                dh * 1.45 + Math.abs(f.covL - p.l) * .85 + Math.abs(f.chroma - p.s) * 42 + (if (f.chroma < .15) (.15 - f.chroma) * 380 else 0.0) }
        if (f.covL < 38 && p.light == 2) sc += 180 else if (f.covL < 28 && p.light == 1) sc += 95 else if (f.covL > 76 && p.l < 26) sc += 130
        return sc }
    fun pick(all: Map<String, Shell>, f: Feat, seed: String): String {
        val sc = all.mapValues { score(it.value, f) }; val up = sc.values.sorted()
        val max = maxOf(up[0], 42.0, minOf(62.0, up[minOf(2, up.size - 1)]))
        return oneOf(sc.filterValues { it <= max }.keys, seed) }
}
