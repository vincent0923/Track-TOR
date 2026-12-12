package app.bg.g

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import kotlin.math.atan2
import kotlin.math.ceil
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.round
import kotlin.math.sin
import kotlin.random.Random

/* Water on the glass, the same as the page's (js/p1weather.js, ported): beads of uneven shape land and sit still,
   slowly dry; heavy ones run down in stop-and-go, leaving small beads and swallowing the ones they meet; heavy rain
   sends a gust across now and then; snow drifts down and now and then settles and melts into a bead. The top half of the
   screen gets a fifth of the beads the bottom half does. Sizes are in dp (d = density); step(dt) moves it on, draw(c)
   draws it; moving() says whether anything moves (else drawing a few times a second is enough). Used by the live
   wallpaper (RainWallpaper) and the layer over other apps (RainOverlay) */
class Glass(private val d: Float) {
    var fx = "none"; private set
    var lv = 1; private set
    var dark = true
    private var W = 0f; private var H = 0f
    private val rnd = Random(System.nanoTime())
    private fun r() = rnd.nextFloat()

    private class Drop(var x: Float, var y: Float, var r: Float, var k: FloatArray, var max: Float, val rot: Float, val asp: Float) {
        var v = 0f; var slide = false; var life = 0f; var melt = 0f; var blow = 0f; var lift = 0f
        val trail = ArrayList<FloatArray>()
        var sp: Bitmap? = null; var spKey = ""; var spOx = 0f; var spOy = 0f }
    private class Flake(var x: Float, var y: Float, val r: Float, val vy: Float, var p: Float) { var melt = 0f; var land = 0f }
    private val drops = ArrayList<Drop>(); private val flakes = ArrayList<Flake>()
    private var acc = 0f
    private var gust: FloatArray? = null; private var nextGust = 0L   /* dir, x, v */

    fun size(w: Int, h: Int) { W = w / d; H = h / d }
    fun set(f: String, l: Int) { val n = if (f == "rain" || f == "snow") f else "none"
        if (n != fx) { drops.clear(); flakes.clear() }; fx = n; lv = l.coerceIn(1, 3)
        if (fx == "rain" && drops.isEmpty() && W > 0) repeat(intArrayOf(8, 13, 18)[lv - 1]) { drops += drop() } }
    fun moving() = fx == "snow" || drops.any { it.slide || it.blow != 0f || it.melt > 0f }

    private fun shape(rad: Float): FloatArray { val n = 14; val small = rad < 2.2f
        val irr = if (small) .05f else .12f + r() * .14f; val a2 = if (small) .04f else r() * .2f; val a3 = if (small) 0f else r() * .12f
        val p2 = r() * 6.28f; val p3 = r() * 6.28f
        val k = FloatArray(n) { i -> val t = i.toFloat() / n * 6.2832f; 1 + a2 * cos(2 * t + p2) + a3 * cos(3 * t + p3) + (r() - .5f) * irr * 2 }
        return FloatArray(n) { i -> (k[(i + n - 1) % n] + k[i] * 2 + k[(i + 1) % n]) / 4 } }
    private fun ry() = if (r() < 1f / 6) r() * H / 2 else H / 2 + r() * H / 2
    private fun drop(rad0: Float = 0f, x: Float? = null, y: Float? = null): Drop { val big = r() < .22f
        val rad = if (rad0 > 0) rad0 else if (big) 4 + r() * 3 else 1.4f + r() * 2.2f
        return Drop(x ?: r() * W, y ?: ry(), rad, shape(rad), 25 + r() * 30, (r() - .5f) * 1.6f, if (rad < 2.2f) 1f else .78f + r() * .5f) }

    private val CAP = intArrayOf(23, 33, 43); private val SLIDERS = intArrayOf(3, 4, 6); private val RATE = floatArrayOf(1.28f, 2.55f, 4.08f)

    fun step(dt0: Float) { val dt = min(.07f, dt0); if (W <= 0) return
        when (fx) { "rain" -> rain(dt, false); "snow" -> { snow(dt); rain(dt, true) } } }

    private fun gustStep(dt: Float) { if (lv < 3) { gust = null; return }; val now = System.currentTimeMillis()
        if (nextGust == 0L) nextGust = now + 8000 + (r() * 10000).toLong()
        if (gust == null && now > nextGust) { val dir = if (r() < .5f) -1f else 1f; gust = floatArrayOf(dir, if (dir > 0) -40f else W + 40, W * 1.6f); nextGust = now + 9000 + (r() * 12000).toLong() }
        val g = gust ?: return; g[1] += g[0] * g[2] * dt
        for (i in drops.indices.reversed()) { val o = drops[i]; if (o.melt > 0 || o.blow != 0f) continue
            if (if (g[0] > 0) o.x > g[1] else o.x < g[1]) continue; if (r() < .18f) continue
            val sp = g[0] * (420 + r() * 520); o.slide = false; o.blow = sp; o.trail.clear()
            if (o.r > 3.4f) { repeat(2 + (r() * 2).toInt()) { val b = drop(1 + r() * 1.6f, o.x + (r() - .5f) * o.r * 2, o.y + (r() - .5f) * o.r * 2); b.blow = sp * (.6f + r() * .7f); b.lift = (r() - .5f) * 160; drops += b }
                o.r *= .7f; o.k = shape(o.r) }
            o.lift = (r() - .5f) * 120 }
        if (g[1] < -80 || g[1] > W + 80) gust = null }

    private fun rain(dt: Float, noNew: Boolean) { val l = lv - 1; val ux = 0f; val uy = 1f; val m = 1f
        if (!noNew) { acc += dt * RATE[l]; gustStep(dt) }
        while (!noNew && acc >= 1) { acc -= 1; val still = drops.filter { !it.slide && it.melt == 0f }
            if (still.size >= CAP[l]) { val o = still[(r() * still.size).toInt().coerceAtMost(still.size - 1)]; o.r = min(9f, hypot(o.r, 2.4f)); o.k = shape(o.r) }
            else { val n = drop(); val hit = still.firstOrNull { hypot(it.x - n.x, it.y - n.y) < it.r + n.r }
                if (hit != null) { hit.r = min(9f, hypot(hit.r, n.r)); hit.k = shape(hit.r); hit.life = 0f } else drops += n } }
        var sliders = drops.count { it.slide }
        var i = drops.size - 1
        while (i >= 0) { if (i >= drops.size) { i--; continue }; val o = drops[i]
            if (o.melt > 0) { o.melt += dt * 4; if (o.melt >= 1) drops.removeAt(i); i--; continue }
            if (o.blow != 0f) { o.x += o.blow * dt; o.y += o.lift * dt + uy * 30 * dt; o.blow *= .12f.pow(dt); o.lift *= .2f.pow(dt)
                o.trail += floatArrayOf(o.x, o.y); if (o.trail.size > 14) o.trail.removeAt(0)
                if (kotlin.math.abs(o.blow) < 30) { o.blow = 0f; o.trail.clear(); o.life = 0f }
                if (o.x < -30 || o.x > W + 30 || o.y < -30 || o.y > H + 30) drops.removeAt(i); i--; continue }
            if (!o.slide) { o.life += dt
                if (o.r > 4.6f && sliders < SLIDERS[l] && r() < dt * .9f * m) { o.slide = true; sliders++ }
                if (o.life > o.max) { o.r -= dt * .25f; if (o.r < .8f) drops.removeAt(i) }
                i--; continue }
            val vmax = (30 + o.r * 22) * m
            o.v = if (r() < dt * 1.5f) o.v * .15f else min(vmax, o.v + dt * (120 + o.r * 30) * m)
            val st = o.v * dt; val wob = sin((o.x + o.y) * .05f + o.r) * .15f
            o.x += ux * st - uy * wob; o.y += uy * st + ux * wob
            o.trail += floatArrayOf(o.x, o.y); if (o.trail.size > 40) o.trail.removeAt(0); o.r = max(3.6f, o.r - st * .004f)
            if (fx == "rain" && r() < st * .02f) { val b = drop(.9f + r() * 1.1f, o.x - ux * o.r * 1.8f + (r() - .5f) * 2, o.y - uy * o.r * 1.8f); b.max = 6 + r() * 10; drops += b }
            var j = drops.size - 1
            while (j >= 0) { val q = drops[j]; if (q !== o && !q.slide && q.melt == 0f && hypot(q.x - o.x, q.y - o.y) < o.r + q.r * .8f) {
                    o.r = min(10f, hypot(o.r, q.r)); drops.removeAt(j); if (j < i) i-- }; j-- }
            if (o.x < -30 || o.x > W + 30 || o.y < -30 || o.y > H + 30) drops.remove(o)
            i-- } }

    private fun snow(dt: Float) { val n = intArrayOf(21, 33, 48)[lv - 1]; val first = flakes.isEmpty()
        while (flakes.size < n) flakes += Flake(r() * W, if (first) r() * H else -10 - r() * 60, 1.2f + r() * 2.8f, 14 + r() * 26, r() * 6)
        for (i in flakes.indices.reversed()) { val f = flakes[i]
            if (f.melt > 0) { f.melt += dt * 3; if (f.melt >= 1) flakes.removeAt(i); continue }
            if (f.land > 0) { f.land += dt * .8f; if (f.land >= 1) { land(f); flakes.removeAt(i) }; continue }
            f.y += f.vy * dt; f.x += sin(f.p) * .35f; f.p += dt * .8f; if (f.y > 20 && r() < dt * .04f) f.land = .01f
            if (f.y > H + 10) { f.y = -10f; f.x = r() * W } } }
    private fun land(f: Flake) { val rad = 1.6f + f.r * .6f; val still = drops.filter { !it.slide && it.melt == 0f }
        val into = still.firstOrNull { hypot(it.x - f.x, it.y - f.y) < it.r + rad } ?: if (still.size >= 5) still[(r() * still.size).toInt().coerceAtMost(still.size - 1)] else null
        if (into != null) { into.r = min(9f, hypot(into.r, rad)); into.k = shape(into.r); into.life = 0f } else drops += drop(rad, f.x, f.y) }

    /* ---------- drawing ---------- */
    private val pt = Paint(Paint.ANTI_ALIAS_FLAG); private val bmp = Paint(Paint.FILTER_BITMAP_FLAG)
    private val trailP = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE; strokeCap = Paint.Cap.ROUND; strokeJoin = Paint.Join.ROUND }
    private fun path(k: FloatArray, rad: Float, run: Boolean): Path { val n = k.size
        val px = FloatArray(n); val py = FloatArray(n)
        for (i in 0 until n) { val a = i.toFloat() / n * 6.2832f; var x = cos(a) * rad * k[i]; var y = sin(a) * rad * k[i]
            y = if (y > 0) y * 1.1f else y * (if (run) 1.7f else .92f); if (run && y < 0) x *= 1 + y / (rad * 3.2f); px[i] = x; py[i] = y }
        val p = Path()
        for (i in 0..n) { val a = i % n; val b = (i + 1) % n; val mx = (px[a] + px[b]) / 2; val my = (py[a] + py[b]) / 2
            if (i == 0) p.moveTo(mx, my) else p.quadTo(px[a], py[a], mx, my) }
        p.close(); return p }
    private fun rgba(r: Int, g: Int, b: Int, a: Float) = Color.argb((a * 255).toInt().coerceIn(0, 255), r, g, b)
    /* a bead drawn once into a small picture (its shadow, an almost clear body darker uphill, a lens of the sky, a rim and a glint) */
    private fun sprite(o: Drop, rad: Float, run: Boolean) {
        val rq = max(.6f, round(rad * 4) / 4); val key = "$dark|$run|$rq"
        if (o.sp != null && o.spKey == key) return
        val pad = ceil(rq * 2.6f + 3); val w = pad * 2; val h = ceil(rq * 4.4f + 6); val ox = pad; val oy = ceil(rq * 2.6f + 3)
        val b = Bitmap.createBitmap(max(2, ceil(w * d).toInt()), max(2, ceil(h * d).toInt()), Bitmap.Config.ARGB_8888); val c = Canvas(b)
        c.scale(d, d); c.translate(ox, oy)
        val p = path(o.k, rq, run)
        c.save(); c.translate(0f, rq * .3f); pt.shader = null; pt.style = Paint.Style.FILL; pt.color = if (dark) rgba(0, 0, 0, .32f) else rgba(30, 50, 80, .14f); c.drawPath(p, pt); c.restore()
        c.save(); c.clipPath(p)
        pt.shader = LinearGradient(0f, -rq * 1.4f, 0f, rq, intArrayOf(if (dark) rgba(150, 175, 210, .30f) else rgba(40, 60, 90, .34f), if (dark) rgba(255, 255, 255, .05f) else rgba(255, 255, 255, .12f), if (dark) rgba(255, 255, 255, .08f) else rgba(255, 255, 255, .2f)), floatArrayOf(0f, .45f, 1f), Shader.TileMode.CLAMP)
        c.drawRect(-rq * 2, -rq * 2.5f, rq * 2, rq * 2, pt)
        if (rq > 1.3f) { pt.shader = RadialGradient(0f, rq * .55f, rq * .95f, intArrayOf(if (dark) rgba(225, 240, 255, .42f) else rgba(255, 255, 255, .85f), rgba(255, 255, 255, 0f)), null, Shader.TileMode.CLAMP)
            c.drawRect(-rq * 2, -rq * 2, rq * 2, rq * 2, pt) }
        c.restore(); pt.shader = null
        pt.style = Paint.Style.STROKE; pt.strokeWidth = max(.6f, rq * .12f); pt.color = if (dark) rgba(170, 195, 225, .22f) else rgba(40, 60, 90, .22f); c.drawPath(p, pt)
        pt.style = Paint.Style.FILL; pt.color = rgba(255, 255, 255, if (dark) .75f else .95f)
        c.save(); c.rotate(-.5f * 57.3f, -rq * .3f, -rq * .42f); val ew = max(.4f, rq * .2f); val eh = max(.25f, rq * .11f)
        c.drawOval(RectF(-rq * .3f - ew, -rq * .42f - eh, -rq * .3f + ew, -rq * .42f + eh), pt); c.restore()
        o.sp?.recycle(); o.sp = b; o.spKey = key; o.spOx = ox; o.spOy = oy }
    private var flakeSp: Bitmap? = null; private var flakeDark: Boolean? = null
    private fun flake(): Bitmap { flakeSp?.let { if (flakeDark == dark) return it }
        val S = 32f; val b = Bitmap.createBitmap(ceil(S * d).toInt(), ceil(S * d).toInt(), Bitmap.Config.ARGB_8888); val c = Canvas(b); c.scale(d, d)
        if (!dark) { pt.shader = null; pt.color = rgba(90, 110, 140, .22f); c.drawCircle(S / 2, S / 2 + 1.2f, 11.4f, pt) }
        pt.shader = RadialGradient(S / 2, S / 2, 10f, rgba(255, 255, 255, .95f), rgba(255, 255, 255, .25f), Shader.TileMode.CLAMP); c.drawCircle(S / 2, S / 2, 10f, pt); pt.shader = null
        flakeSp?.recycle(); flakeSp = b; flakeDark = dark; return b }

    fun draw(c: Canvas) { if (fx == "none") return
        c.save(); c.scale(d, d)
        for (o in drops) { val life = if (o.melt > 0) 1 - o.melt else 1f; if (life <= 0) continue; val run = o.slide || o.blow != 0f
            if (run && o.trail.size > 2) { trailP.strokeWidth = o.r * .75f; trailP.color = if (dark) rgba(200, 220, 255, .07f) else rgba(80, 100, 130, .09f)
                val tp = Path(); o.trail.forEachIndexed { i, q -> if (i == 0) tp.moveTo(q[0], q[1]) else tp.lineTo(q[0], q[1]) }; c.drawPath(tp, trailP) }
            val ang = if (o.blow != 0f) atan2(o.lift * .3f + 20, o.blow) - 1.5708f else if (run) 0f else o.rot
            val rad = o.r * (if (o.melt > 0) 1 - o.melt * .6f else 1f)
            sprite(o, rad, run); val sp = o.sp ?: continue
            c.save(); c.translate(o.x, o.y); c.rotate(ang * 57.3f); if (!run) c.scale(o.asp, 1 / kotlin.math.sqrt(o.asp))
            bmp.alpha = (life * 255).toInt(); c.drawBitmap(sp, null, RectF(-o.spOx, -o.spOy, sp.width / d - o.spOx, sp.height / d - o.spOy), bmp); c.restore() }
        if (fx == "snow") { val fs = flake()
            for (f in flakes) { val a = ((H - f.y) / 120).coerceIn(0f, 1f) * (if (f.melt > 0) 1 - f.melt else 1f) * (1 - f.land * .85f)
                val rad = f.r * (if (f.melt > 0) 1 + f.melt * .6f else 1f) * (1 - f.land * .3f); if (a <= .01f) continue; val sz = rad * 3.2f
                bmp.alpha = (a * 255).toInt(); c.drawBitmap(fs, null, RectF(f.x - sz / 2, f.y - sz / 2, f.x + sz / 2, f.y + sz / 2), bmp) } }
        bmp.alpha = 255; c.restore() }

    /* ---------- what to show: kept in prefs "glass", from the page (js/mflow.js) and the weather itself ---------- */
    companion object {
        fun p(ctx: Context) = ctx.getSharedPreferences("glass", Context.MODE_PRIVATE)
        /* where the glass is: app (only in the app, the page draws it), wall (the live wallpaper), over (over every app) */
        fun place(ctx: Context) = p(ctx).getString("place", "app") ?: "app"
        /* the effect now: the mode (off, auto, rain, snow) and, for auto, the last weather read for the city */
        fun now(ctx: Context): Pair<String, Int> { val s = p(ctx); val m = s.getString("mode", "off") ?: "off"
            if (m == "rain" || m == "snow") return m to 2
            if (m != "auto") return "none" to 1
            refresh(ctx); return (s.getString("fx", "none") ?: "none") to s.getInt("lv", 1) }
        @Volatile private var asking = false
        /* the city's weather, read again when half an hour old (Open-Meteo, as the page does) */
        fun refresh(ctx: Context) { val s = p(ctx); val lat = s.getString("lat", null) ?: return; val lon = s.getString("lon", null) ?: return
            if (asking || System.currentTimeMillis() - s.getLong("at", 0) < 30 * 60_000) return; asking = true
            Thread { runCatching {
                val t = Lyrics.text("https://api.open-meteo.com/v1/forecast?latitude=$lat&longitude=$lon&current=weather_code") ?: return@runCatching
                val code = org.json.JSONObject(t).optJSONObject("current")?.optInt("weather_code", -1) ?: -1
                val (f, l) = info(code); s.edit().putString("fx", f).putInt("lv", l).putLong("at", System.currentTimeMillis()).apply() }
                asking = false }.start() }
        /* Open-Meteo weather code → effect (js/p1weather.js wxInfo) */
        fun info(c: Int): Pair<String, Int> = when {
            c in 51..57 -> "rain" to 1; c == 61 || c == 80 || c == 66 -> "rain" to 1; c == 63 || c == 81 -> "rain" to 2
            c == 65 || c == 82 || c == 67 -> "rain" to 3; c in 71..77 || c == 85 || c == 86 -> "snow" to (if (c == 75 || c == 86) 3 else if (c == 73) 2 else 1)
            c >= 95 -> "rain" to 3; else -> "none" to 1 }
    }
}
