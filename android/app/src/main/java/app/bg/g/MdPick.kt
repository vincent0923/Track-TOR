package app.bg.g

import android.content.Context
import android.graphics.Bitmap

/* Which MiniDisc goes with a song on the widget: the page's own list (MD_SHELLS, read out of its js/mddiscs.js, or the newer list MdDiscs has) and the
   page's own choice, step for step (mdOneOf, mdLab, mdWeigh, mdCoverFeat, mdAlike, mdNearDiscs there: change one, change the other),
   so a song has the same disc here and in the App, whether the App is open or not */
object MdPick {
    /* one colour of a palette (as lab gives it) and how much it counts */
    class Ink(val q: DoubleArray, val w: Double)
    class Feat(val pal: List<Ink>, val lab: DoubleArray, val rgb: DoubleArray)

    @Volatile private var shells: Map<String, List<Ink>>? = null
    private fun list(ctx: Context): Map<String, List<Ink>> = shells ?: runCatching {
        (MdDiscs.kept(ctx)?.let { "const MD_SHELLS = {${it.list}\n};" } ?: ctx.assets.open("public/js/mddiscs.js").use { it.readBytes().toString(Charsets.UTF_8) }).also { js -> places = spots(js); lucks = luck(js) }.let(::parse) }.getOrDefault(emptyMap()).also { if (it.isNotEmpty()) shells = it }
    /* where each disc's label goes, in parts of the disc: left, top, width, height ("at" in the list; css/mdflow.css has the usual place too) */
    private val AT = floatArrayOf(.067f, .128f, .503f, .782f)
    @Volatile private var places: Map<String, FloatArray> = emptyMap()
    fun at(id: String): FloatArray = places[id] ?: AT
    /* how readily each disc is drawn ("luck" in the list; 1 when not given) */
    @Volatile private var lucks: Map<String, Double> = emptyMap()
    fun luck(js: String) = Regex("\"([\\w-]+)\": \\{[^}]*\"luck\": ([\\d.]+)").findAll(js).associate { it.groupValues[1] to it.groupValues[2].toDouble() }
    /* the list was swapped (MdDiscs): read it again */
    fun reset() { shells = null }
    private fun spots(js: String) = Regex("\"([\\w-]+)\": \\{[^}]*\"at\": \"(\\d+) (\\d+) (\\d+) (\\d+)\"").findAll(js)
        .associate { m -> m.groupValues[1] to FloatArray(4) { m.groupValues[it + 2].toInt() / 1000f } }
    /* one disc a line: "id": {"pal": [[41, 35, 26, 67], …]} */
    fun parse(js: String): Map<String, List<Ink>> { val out = LinkedHashMap<String, List<Ink>>()
        val body = js.substringAfter("const MD_SHELLS = {", "").substringBefore("\n};")
        for (m in Regex("\"([\\w-]+)\":\\s*\\{([^}]*)\\}").findAll(body)) {
            val pal = Regex("\\[(\\d+), (\\d+), (\\d+), (\\d+)\\]").findAll(m.groupValues[2]).map { c -> val v = c.groupValues.drop(1).map { it.toDouble() }
                val q = lab(v[0], v[1], v[2]); Ink(q, weigh(q, v[3] / 100)) }.toList()
            if (pal.isNotEmpty()) out[m.groupValues[1]] = pal }
        return out }

    /* the page's word for this song first (what the App shows), else its cover's colours, else its name */
    fun forSong(ctx: Context, said: String?, art: Bitmap?, seed: String): String { val all = list(ctx)
        if (said != null && said in all) return said
        if (all.isEmpty()) return "bronze"
        return art?.let { a -> runCatching { pick(all, feat(pixels(a)), seed, lucks) }.getOrNull() } ?: oneOf(all.keys, seed) }

    /* 128 × 128, halved on the way down so a big cover isn't read from a few stray pixels */
    private fun pixels(art: Bitmap): IntArray { var b = if (art.config == Bitmap.Config.HARDWARE) art.copy(Bitmap.Config.ARGB_8888, false) else art
        while (b.width >= 256 && b.height >= 256) b = Bitmap.createScaledBitmap(b, b.width / 2, b.height / 2, true)
        val sm = Bitmap.createScaledBitmap(b, 128, 128, true); return IntArray(128 * 128).also { sm.getPixels(it, 0, 128, 0, 0, 128, 128) } }

    /* the label's ground and the ink on it, from the cover's average colour: the page's mdStickerPalette, step for step (dark or light
       ink, whichever reads better; a middling colour moved until it does, 5.5:1). No cover: the page's own dark label */
    fun label(art: Bitmap?): Pair<Int, Boolean> {
        val m = art?.let { runCatching { feat(pixels(it)).rgb }.getOrNull() } ?: return 0xFF221A24.toInt() to false
        fun lin(v: Int): Double { val c = v / 255.0; return if (c <= .03928) c / 12.92 else Math.pow((c + .055) / 1.055, 2.4) }
        fun rel(r: Int, g: Int, b: Int) = .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b)
        fun cr(a: Double, b: Double) = (maxOf(a, b) + .05) / (minOf(a, b) + .05)
        val lw = rel(247, 246, 250); val ld = rel(20, 20, 24); val c = IntArray(3) { Math.round(m[it]).toInt() }
        var y = rel(c[0], c[1], c[2]); val dark = cr(lw, y) >= cr(y, ld); var k = 0
        while (k++ < 6 && maxOf(cr(lw, y), cr(y, ld)) < 5.5) { for (i in 0..2) c[i] = Math.round(if (dark) c[i] * .86 else c[i] + (255 - c[i]) * .18).toInt(); y = rel(c[0], c[1], c[2]) }
        return android.graphics.Color.rgb(c[0], c[1], c[2]) to (cr(y, ld) > cr(lw, y)) }

    /* which of the labels' wear a song has (1 to 3), as on the page */
    fun wear(seed: String) = 1 + ((hash(seed).toLong() and 0xFFFFFFFFL) % 3).toInt()
    private fun hash(s: String): Int { var h = -2128831035; for (c in s) h = (h xor c.code) * 16777619; return h }
    fun oneOf(ids: Collection<String>, seed: String, luck: Map<String, Double> = emptyMap()): String { var best = ids.first(); var bh = Double.NEGATIVE_INFINITY
        for (id in ids) { var h = hash("$seed#$id"); h = (h xor (h ushr 15)) * 0x2c1b3c6d; h = h xor (h ushr 13); val u = Math.log(((h.toLong() and 0xFFFFFFFFL) + 1) / 4294967296.0) / (luck[id] ?: 1.0)
            if (u > bh || (u == bh && id < best)) { bh = u; best = id } }
        return best }

    private fun lab(r: Double, g: Double, b: Double): DoubleArray {
        fun f(v: Double): Double { val c = v / 255; return if (c <= .04045) c / 12.92 else Math.pow((c + .055) / 1.055, 2.4) }
        val R = f(r); val G = f(g); val B = f(b)
        val l = Math.cbrt(.4122214708 * R + .5363325363 * G + .0514459929 * B); val m = Math.cbrt(.2119034982 * R + .6806995451 * G + .1073969566 * B); val s = Math.cbrt(.0883024619 * R + .2817188376 * G + .6299787005 * B)
        val x = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s; val y = .0259040371 * l + .7827717662 * m - .808675766 * s; val c = Math.sqrt(x * x + y * y)
        val k = if (c > .002) Math.pow(c / .1, .65 - 1) else 1.0
        return doubleArrayOf(.2104542553 * l + .793617785 * m - .0040720468 * s, x * k, y * k) }
    private fun far(p: DoubleArray, q: DoubleArray): Double { val l = (p[0] - q[0]) * .7; val a = (p[1] - q[1]) * 2.2; val b = (p[2] - q[2]) * 2.2; return Math.sqrt(l * l + a * a + b * b) }

    private fun vivid(q: DoubleArray) = minOf(1.0, Math.sqrt(q[1] * q[1] + q[2] * q[2]) / .1)
    private fun weigh(q: DoubleArray, share: Double) = Math.pow(maxOf(.05, share), .5) * (1 + 2 * vivid(q))

    fun feat(px: IntArray): Feat {
        val cells = ArrayList<DoubleArray>(640); val heavy = ArrayList<Double>(640); val rim = ArrayList<Double>(640); var r = 0.0; var g = 0.0; var b = 0.0; var ws = 0.0
        for (y0 in 0 until 32) for (x0 in 6 until 26) { var r0 = 0; var g0 = 0; var b0 = 0
            for (y in 0 until 4) for (x in 0 until 4) { val c = px[(y0 * 4 + y) * 128 + x0 * 4 + x]; r0 += (c shr 16) and 255; g0 += (c shr 8) and 255; b0 += c and 255 }
            val R = r0 / 16.0; val G = g0 / 16.0; val B = b0 / 16.0
            val q = lab(R, G, B); val e = if (y0 < 4 || y0 > 27 || x0 < 10 || x0 > 21) 4.0 else 1.0; val w = (.5 + (maxOf(R, G, B) - minOf(R, G, B)) / 255) * e
            cells += q; rim += e; heavy += 1 + 2 * vivid(q); r += R * w; g += G * w; b += B * w; ws += w }
        val near = List(cells.size) { ArrayList<Int>() }; val left = BooleanArray(cells.size) { true }; val mids = ArrayList<DoubleArray>()
        for (k in cells.indices) for (i in 0..k) { val p = cells[k]; val q = cells[i]; val l = (p[0] - q[0]) * .7; val a = (p[1] - q[1]) * 2.2; val c = (p[2] - q[2]) * 2.2
            if (l * l + a * a + c * c < .11 * .11) { near[k] += i; if (i < k) near[i] += k } }
        while (mids.size < 5) { var best = -1; var bs = 0.0
            for (k in cells.indices) { if (!left[k]) continue
                var sum = 0.0; for (i in near[k]) if (left[i]) sum += heavy[i]
                if (sum > bs) { bs = sum; best = k } }
            if (best < 0 || bs / cells.size < .04) break
            val mid = DoubleArray(3); var n = 0; for (i in near[best]) if (left[i]) { n++; for (j in 0..2) mid[j] += cells[i][j] }
            val q = DoubleArray(3) { mid[it] / n }
            for (i in near[best]) left[i] = false
            for (i in cells.indices) if (left[i] && far(q, cells[i]) < .16) left[i] = false
            mids += q }
        val size = DoubleArray(mids.size); var all = 0.0
        cells.forEachIndexed { i, c -> var best = 0; var bd = 9.0; mids.forEachIndexed { k, q -> val d = far(q, c); if (d < bd) { bd = d; best = k } }; size[best] += rim[i]; all += rim[i] }
        return Feat(mids.mapIndexed { k, q -> Ink(q, weigh(q, size[k] / all)) }, lab(r / ws, g / ws, b / ws), doubleArrayOf(r / ws, g / ws, b / ws)) }

    private fun alike(disc: List<Ink>, cover: List<Ink>): Double { var more = 0.0; var stray = 0.0
        fun found(P: List<Ink>, Q: List<Ink>, count: Boolean): Double { var sum = 0.0; var all = 0.0
            for (p in P) { var d = 9.0; for (q in Q) d = minOf(d, far(p.q, q.q))
                val hit = Math.exp(-(d * d) / (.17 * .17)); all += p.w; sum += p.w * hit; if (count) { val v = vivid(p.q); val s = p.w / (1 + 2 * v); more += hit * (.25 + .75 * v); stray += s * s * v * (1 - hit) } }
            return if (all > 0) sum / all else 0.0 }
        return (found(disc, cover, true) + found(cover, disc, false)) / 2 + .1 * maxOf(0.0, minOf(3.0, more) - 1) - .8 * (1 - .9 * (cover.maxOfOrNull { vivid(it.q) } ?: 0.0)) * stray }
    fun pick(all: Map<String, List<Ink>>, f: Feat, seed: String, luck: Map<String, Double>): String {
        val like = all.mapValues { alike(it.value, f.pal) }; val top = like.values.max()
        if (top >= .5) return oneOf(like.filter { (id, v) -> v == top || (v >= .3 && v >= top - .25 - .03 * Math.log(luck[id] ?: 1.0)) }.keys, seed, luck)
        val far = all.mapValues { far(it.value[0].q, f.lab) }; val min = far.values.min()
        return oneOf(far.filterValues { it <= min + .14 }.keys, seed, luck) }
}
