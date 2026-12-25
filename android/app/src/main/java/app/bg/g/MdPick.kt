package app.bg.g

import android.content.Context
import android.graphics.Bitmap

/* Which MiniDisc goes with a song on the widget: the page's own list (MD_SHELLS, read out of its js/mddiscs.js) and the
   page's own choice, step for step (mdOneOf, mdCoverFeat, mdScoreDisc, mdNearDiscs there: change one, change the other),
   so a song has the same disc here and in the App, whether the App is open or not */
object MdPick {
    class Shell(val neu: Boolean, val bw: Boolean, val h: Double, val l: Double, val s: Double, val light: Int)
    class Feat(val h: Double, val covL: Double, val chroma: Double, val avgS: Double, val bw: Boolean)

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
        var sumL = 0.0; var sumL2 = 0.0; var dark = 0; var light = 0
        var wr = 0.0; var wg = 0.0; var wb = 0.0; var ws = 0.0; var mr = 0.0; var mg = 0.0; var mb = 0.0; var el = 0.0; var es = 0.0; var en = 0.0
        for (row in 0 until 16) for (col in 0 until 16) { var r0 = 0; var g0 = 0; var b0 = 0
            for (y in 0 until 8) for (x in 0 until 8) { val c = px[(row * 8 + y) * 128 + col * 8 + x]; r0 += (c shr 16) and 255; g0 += (c shr 8) and 255; b0 += c and 255 }
            val R = r0 / 64.0; val G = g0 / 64.0; val B = b0 / 64.0
            val mx = maxOf(R, G, B); val mn = minOf(R, G, B); val l = .299 * R + .587 * G + .114 * B; val s = if (mx > 24) (mx - mn) / mx else 0.0
            sumL += l; sumL2 += l * l; if (l < 65) dark++; if (l > 190) light++; val e = if (row < 2 || row > 13 || col < 2 || col > 13) 4.0 else 1.0
            mr += R * e; mg += G * e; mb += B * e; el += l * e; es += s * e; en += e
            val w = (.5 + s * s) * e; wr += R * w; wg += G * w; wb += B * w; ws += w }
        val n = 256.0; val avgL = sumL / n; val avgS = es / en; val lStd = Math.sqrt(maxOf(0.0, sumL2 / n - avgL * avgL)); val dF = dark / n; val lF = light / n
        val bw = (dF >= .16 && lF >= .16) || (lStd >= 66 && dF >= .10 && lF >= .10); val bl = ((avgS - .10) / .12).coerceIn(0.0, 1.0)
        val a = (mr / en * (1 - bl) + wr / ws * bl) / 255; val c = (mg / en * (1 - bl) + wg / ws * bl) / 255; val e = (mb / en * (1 - bl) + wb / ws * bl) / 255
        val mx = maxOf(a, c, e); val mn = minOf(a, c, e); val d = mx - mn
        val h = if (d > 1e-5) (if (mx == a) (c - e) / d + (if (c < e) 6 else 0) else if (mx == c) (e - a) / d + 2 else (a - c) / d + 4) * 60 else 0.0
        val hs = if (d > 1e-5) d / (1 - Math.abs(mx + mn - 1)) else 0.0; val covL = el / en / 2.55
        return Feat(h, covL, if (covL < 16 && hs < .22) minOf(hs, avgS) else maxOf(hs, avgS * .85), avgS, bw) }

    private fun score(p: Shell, f: Feat): Double {
        if (p.bw) return if (f.bw && f.chroma < .22) 4 + f.chroma * 40 else 260.0
        var sc = if (p.neu) Math.abs(f.covL - p.l) * 1.85 + Math.abs(f.avgS - p.s) * 95 + (if (f.chroma > .16) (f.chroma - .16) * 340 else 0.0)
            else { var dh = Math.abs(f.h - p.h); if (dh > 180) dh = 360 - dh
                dh * 1.45 + Math.abs(f.covL - p.l) * .85 + Math.abs(f.chroma - p.s) * 42 + (if (f.chroma < .15) (.15 - f.chroma) * 380 else 0.0) }
        if (f.covL < 38 && p.light == 2) sc += 180 else if (f.covL < 28 && p.light == 1) sc += 95 else if (f.covL > 76 && p.l < 26) sc += 130
        return sc }
    fun pick(all: Map<String, Shell>, f: Feat, seed: String): String {
        val sc = all.mapValues { score(it.value, f) }; val up = sc.values.sorted()
        val max = maxOf(up[0], 42.0, minOf(68.0, up[minOf(2, up.size - 1)]))
        return oneOf(sc.filterValues { it <= max }.keys, seed) }
}
