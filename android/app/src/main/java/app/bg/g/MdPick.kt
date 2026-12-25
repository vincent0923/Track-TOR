package app.bg.g

import android.content.Context
import android.graphics.Bitmap

/* Which MiniDisc goes with a song on the widget: the page's own list (MD_SHELLS, read out of its js/mddiscs.js) and the
   page's own choice, step for step (mdOneOf, mdCoverFeat, mdEcho, mdScoreDisc, mdNearDiscs there: change one, change the other),
   so a song has the same disc here and in the App, whether the App is open or not */
object MdPick {
    class Shell(val lab: DoubleArray, val accents: List<DoubleArray>, val mix: Double, val bw: Boolean)
    class Feat(val lab: DoubleArray, val bw: Boolean, val cells: List<DoubleArray>)

    @Volatile private var shells: Map<String, Shell>? = null
    private fun list(ctx: Context): Map<String, Shell> = shells ?: runCatching {
        parse(ctx.assets.open("public/js/mddiscs.js").use { it.readBytes().toString(Charsets.UTF_8) }) }.getOrDefault(emptyMap()).also { if (it.isNotEmpty()) shells = it }
    /* one disc a line: "id": {"r": 5, "g": 50, …} */
    fun parse(js: String): Map<String, Shell> { val out = LinkedHashMap<String, Shell>()
        val body = js.substringAfter("const MD_SHELLS = {", "").substringBefore("\n};")
        for (m in Regex("\"([\\w-]+)\":\\s*\\{([^}]*)\\}").findAll(body)) {
            val v = Regex("\"(\\w+)\":\\s*([\\d.]+)").findAll(m.groupValues[2]).associate { it.groupValues[1] to it.groupValues[2].toDouble() }
            out[m.groupValues[1]] = Shell(lab(v["r"] ?: 0.0, v["g"] ?: 0.0, v["b"] ?: 0.0), listOf(2, 3).filter { v["r$it"] != null }.map { lab(v["r$it"]!!, v["g$it"] ?: 0.0, v["b$it"] ?: 0.0) }, v["mix"] ?: 0.0, (v["bw"] ?: 0.0) > 0) }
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

    private fun lab(r: Double, g: Double, b: Double): DoubleArray {
        fun f(v: Double): Double { val c = v / 255; return if (c <= .04045) c / 12.92 else Math.pow((c + .055) / 1.055, 2.4) }
        val R = f(r); val G = f(g); val B = f(b)
        val l = Math.cbrt(.4122214708 * R + .5363325363 * G + .0514459929 * B); val m = Math.cbrt(.2119034982 * R + .6806995451 * G + .1073969566 * B); val s = Math.cbrt(.0883024619 * R + .2817188376 * G + .6299787005 * B)
        return doubleArrayOf(.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s) }
    private fun far(p: DoubleArray, q: DoubleArray): Double { val l = (p[0] - q[0]) * .7; val a = (p[1] - q[1]) * 2.2; val b = (p[2] - q[2]) * 2.2; return Math.sqrt(l * l + a * a + b * b) }

    fun feat(px: IntArray): Feat {
        val cells = ArrayList<DoubleArray>(160); var dark = 0; var light = 0; var col = 0; var r = 0.0; var g = 0.0; var b = 0.0; var ws = 0.0
        for (y0 in 0 until 16) for (x0 in 3 until 13) { var r0 = 0; var g0 = 0; var b0 = 0
            for (y in 0 until 8) for (x in 0 until 8) { val c = px[(y0 * 8 + y) * 128 + x0 * 8 + x]; r0 += (c shr 16) and 255; g0 += (c shr 8) and 255; b0 += c and 255 }
            val R = r0 / 64.0; val G = g0 / 64.0; val B = b0 / 64.0
            val c = (maxOf(R, G, B) - minOf(R, G, B)) / 255; val l = .299 * R + .587 * G + .114 * B
            if (l < 65) dark++; if (l > 190) light++; if (c > .16) col++
            cells += lab(R, G, B)
            val w = (.5 + c) * (if (y0 < 2 || y0 > 13 || x0 < 5 || x0 > 10) 4.0 else 1.0); r += R * w; g += G * w; b += B * w; ws += w }
        return Feat(lab(r / ws, g / ws, b / ws), dark >= 20 && light >= 20 && col < 10, cells) }

    private fun len(p: DoubleArray) = Math.sqrt(p[1] * p[1] + p[2] * p[2])
    private fun echo(p: Shell, f: Feat): Double { var best = 0.0
        for (q in p.accents) { val cq = len(q); val n = f.cells.count { c -> val cc = len(c); cc > .05 && c[1] * q[1] + c[2] * q[2] > .95 * cc * cq }
            best = maxOf(best, minOf(1.0, maxOf(0.0, (n.toDouble() / f.cells.size - .03) / .09))) }
        return best }
    private fun score(p: Shell, f: Feat): Double { val echo = echo(p, f)
        if (p.bw && (f.bw || echo < .35)) return if (f.bw) 0.0 else 1e3
        val q = p.lab; val cc = len(f.lab); val cq = len(q); val grey = maxOf(0.0, 1 - cc / .08)
        val tint = minOf(1.0, maxOf(0.0, cc - .03) / .02); val same = if (cc > 0 && cq > 0) (f.lab[1] * q[1] + f.lab[2] * q[2]) / (cc * cq) * minOf(1.0, cq / .03) else 0.0
        return far(q, f.lab) + tint * (1 - same) * .1 * (1 - echo) + (p.mix * grey * .9 + maxOf(0.0, p.mix - .15) * .6) * (1 - echo) }
    fun pick(all: Map<String, Shell>, f: Feat, seed: String): String {
        val sc = all.mapValues { score(it.value, f) }; val up = sc.values.sorted()
        val made = all.filter { sc[it.key]!! <= .12 && echo(it.value, f) >= .35 }.keys
        if (made.isNotEmpty()) return oneOf(sc.filter { it.key in made || it.value <= .065 }.keys, seed)
        val max = maxOf(up[0], .13, minOf(.24, up[minOf(2, up.size - 1)]))
        return oneOf(sc.filterValues { it <= max }.keys, seed) }
}
