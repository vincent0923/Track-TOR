package app.bg.g

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.media.MediaMetadata
import android.media.session.PlaybackState
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.provider.Settings
import android.util.TypedValue
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.LinearLayout
import android.widget.TextView

/* The lyrics as subtitles over other apps, the same as the page's own (#lysub: the line being sung and the next one,
   faint, on see-through dark; colour, backing and size from the widget's settings, Wg): on while the lyrics key is on
   (in the app or on the widget), 薄g itself isn't on screen (the page shows its own) and something is playing. They
   follow whatever the phone plays. The lines come from the page (it finds them, js/widget.js), else from the player's
   own metadata, else the lyric servers (Lyrics.kt); while they're being looked for, three dots breathe, and when there are none "no
   lyrics found" shows for a moment (again each time the lyrics are turned on). The words let touches through to the app below; a small grip at the screen's left edge,
   level with them, moves them up or down (the same height as in the app) and holding it half a second turns the
   lyrics off */
@SuppressLint("StaticFieldLeak")
object LyricOverlay {
    private val main = Handler(Looper.getMainLooper())
    private var box: LinearLayout? = null; private var cur: TextView? = null; private var nx: TextView? = null; private var dots: View? = null
    private var lp: WindowManager.LayoutParams? = null
    private var grip: View? = null; private var gp: WindowManager.LayoutParams? = null
    private var app: Context? = null

    /* lyrics by song (title|artist): times in ms and lines; null when there are none */
    private val lyr = object : LinkedHashMap<String, List<Pair<Long, String>>?>(16, .75f, true) {
        override fun removeEldestEntry(e: MutableMap.MutableEntry<String, List<Pair<Long, String>>?>?) = size > 40 }
    private val asking = mutableSetOf<String>()
    /* songs nothing was found for, and when: asked again after three minutes, for a server may only have been out of reach */
    private val missAt = java.util.concurrent.ConcurrentHashMap<String, Long>()
    fun put(key: String, lines: List<Pair<Long, String>>?) { synchronized(lyr) { lyr[key] = lines } }
    /* which song's lyrics they are (server, its id, name, artist), when known */
    val meta = java.util.concurrent.ConcurrentHashMap<String, Lyrics.Res>()
    fun put(key: String, r: Lyrics.Res?) { put(key, r?.lines); if (r != null) meta[key] = r else meta.remove(key); LyClock.kick() }
    fun known(key: String) = synchronized(lyr) { lyr.containsKey(key) }
    fun lines(key: String) = synchronized(lyr) { lyr[key] }
    /* looked up again: forgotten, so it's asked for anew */
    fun forget(key: String) { synchronized(lyr) { lyr.remove(key); asking.remove(key) }; meta.remove(key); LyClock.kick() }
    private val LRC = Regex("\\[(\\d+):(\\d+(?:[.:]\\d+)?)]")
    fun parse(t: String): List<Pair<Long, String>>? { val out = mutableListOf<Pair<Long, String>>()
        t.lines().forEach { l -> val w = l.replace(Regex("\\[[^]]*]"), "").trim()
            LRC.findAll(l).forEach { m -> out += ((m.groupValues[1].toLong() * 60000) + (m.groupValues[2].replace(':', '.').toDouble() * 1000).toLong()) to w } }
        out.sortBy { it.first }; while (out.isNotEmpty() && out[0].second.isEmpty()) out.removeAt(0)
        return if (out.size > 2) out else null }

    @Suppress("UNUSED_PARAMETER") fun front(ctx: Context, f: Boolean) { sync(ctx) }
    fun sync(ctx: Context) { main.post {
        val c = ctx.applicationContext; app = c; watch(c)
        /* one window for the lyrics in and out of the App: the page draws its own subtitles only without this permission */
        val want = Wg.lysub(c) == true && Settings.canDrawOverlays(c)
        if (want && box == null) show(c) else if (!want && box != null) hide(c) else kick() } }
    /* looked at now: the song, its place or its lyrics changed */
    fun kick() { main.post { if (box != null) { main.removeCallbacks(tick); tick.run() } } }
    /* the phone turned light or dark: the colours that follow it are worked out again */
    private var watching = false; private var wasNight: Boolean? = null
    private fun watch(c: Context) { if (watching) return; watching = true; wasNight = Wg.night(c)
        c.registerComponentCallbacks(object : android.content.ComponentCallbacks {
            override fun onConfigurationChanged(n: android.content.res.Configuration) { val now = Wg.night(c); if (now != wasNight) { wasNight = now; restyle(c) } }
            @Deprecated("") override fun onLowMemory() {} }) }
    /* the settings changed: drawn again with them */
    fun restyle(ctx: Context, tell: Boolean = true) { main.post { val c = ctx.applicationContext; if (box != null) { hide(c); sync(c) } }
        if (tell) WidgetPlugin.lookChanged() }
    /* the whole screen's height, bars included: the page's subtitles are drawn edge to edge, so a share of it is the same place */
    fun screenH(c: Context): Int = if (android.os.Build.VERSION.SDK_INT >= 30) wm(c).currentWindowMetrics.bounds.height()
        else android.util.DisplayMetrics().also { @Suppress("DEPRECATION") wm(c).defaultDisplay.getRealMetrics(it) }.heightPixels

    private fun wm(c: Context) = c.getSystemService(WindowManager::class.java)
    private fun dp(c: Context, v: Float) = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, c.resources.displayMetrics)
    @SuppressLint("ClickableViewAccessibility")
    private fun show(c: Context) {
        val col = Wg.lyColor(c); val bgA = Wg.LY_BG[Wg.lyBg(c)]; val sz = Wg.LY_SIZE[Wg.lySize(c)]
        val pill = { a: Float -> GradientDrawable().apply { setColor(Wg.lyBack(col, a)); cornerRadius = dp(c, 12f) } }
        val maxW = (c.resources.displayMetrics.widthPixels - dp(c, 96f)).toInt()
        val t1 = TextView(c).apply { setTextColor(col); textSize = sz; paint.isFakeBoldText = true; gravity = Gravity.CENTER
            setShadowLayer(dp(c, 2f), 0f, dp(c, 1f), Wg.lyShadow(col, .5f)); background = pill(bgA); maxWidth = maxW
            setPadding(dp(c, 16f).toInt(), dp(c, 2f).toInt(), dp(c, 16f).toInt(), dp(c, 2f).toInt()) }
        val t2 = TextView(c).apply { setTextColor(Wg.alpha(col, .72f)); textSize = sz * .76f; paint.isFakeBoldText = true; gravity = Gravity.CENTER
            setShadowLayer(dp(c, 2f), 0f, dp(c, 1f), Wg.lyShadow(col, .4f)); background = pill(bgA * .6f); maxWidth = maxW
            setPadding(dp(c, 16f).toInt(), dp(c, 1f).toInt(), dp(c, 16f).toInt(), dp(c, 1f).toInt()) }
        /* still looking: three dots breathing on the same backing */
        val dv = object : View(c) {
            val pt = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply { color = col }
            override fun onDraw(cv: android.graphics.Canvas) { super.onDraw(cv)
                val t = (SystemClock.uptimeMillis() % 1100) / 1100f; val r = dp(c, 3.2f); val gap = dp(c, 12f)
                for (i in 0..2) { var f = ((t - i * .14f) % 1f + 1f) % 1f; f = if (f < .4f) f / .4f else if (f < .8f) 1 - (f - .4f) / .4f else 0f
                    pt.alpha = (255 * (.3f + .7f * f)).toInt(); cv.drawCircle(width / 2f + (i - 1) * gap, height / 2f, r * (.7f + .3f * f), pt) }
                if (visibility == View.VISIBLE) postInvalidateOnAnimation() }
        }.apply { background = pill(bgA.coerceAtLeast(.2f)); visibility = View.GONE }
        val b = LinearLayout(c).apply { orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER_HORIZONTAL
            addView(dv, LinearLayout.LayoutParams(dp(c, 64f).toInt(), dp(c, sz * 1.5f).toInt()))
            addView(t1, LinearLayout.LayoutParams(-2, -2)); addView(t2, LinearLayout.LayoutParams(-2, -2).apply { topMargin = dp(c, 2f).toInt() }) }
        val H = screenH(c)
        val p = WindowManager.LayoutParams(-2, -2, WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS, PixelFormat.TRANSLUCENT)
        p.gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL; p.y = (Wg.lyY(c) * H - dp(c, 30f)).toInt()
        /* measured from the very top of the screen, as the page's are (under the status bar and the camera's cutout too) */
        if (android.os.Build.VERSION.SDK_INT >= 28) p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        runCatching { wm(c).addView(b, p) }.onFailure { return }

        /* the grip: six dots on a small dark tab at the left or right edge (Wg.lySide), level with the lyrics */
        val gw = dp(c, 22f).toInt(); val gh = dp(c, 48f).toInt()
        val right = Wg.lySide(c) == 1
        val g = Grip(c, right, bgA, col)
        val q = WindowManager.LayoutParams(gw, gh, WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS, PixelFormat.TRANSLUCENT)
        if (android.os.Build.VERSION.SDK_INT >= 28) q.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        q.gravity = Gravity.TOP or (if (right) Gravity.END else Gravity.START); q.x = 0; q.y = p.y + dp(c, 30f).toInt() - gh / 2
        val place = { val bh = if (b.height > 0) b.height else dp(c, 60f).toInt(); q.y = p.y + bh / 2 - gh / 2; runCatching { wm(c).updateViewLayout(g, q) }; Unit }
        var y0 = 0f; var py = 0; var moved = false; var held = false
        val off = Runnable { held = true; g.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS); Wg.setLysub(c, false); WidgetPlugin.lysubChanged(false); MusicWidget.render(c, true) }
        g.setOnTouchListener { _, e -> when (e.actionMasked) {
            MotionEvent.ACTION_DOWN -> { y0 = e.rawY; py = p.y; moved = false; held = false; main.postDelayed(off, 500) }
            MotionEvent.ACTION_MOVE -> { val dy = e.rawY - y0; if (!held && Math.abs(dy) > dp(c, 6f)) { moved = true; main.removeCallbacks(off) }
                if (moved) { p.y = (py + dy).toInt().coerceIn(0, H - b.height); runCatching { wm(c).updateViewLayout(b, p) }; place() } }
            MotionEvent.ACTION_UP -> { main.removeCallbacks(off)
                if (moved) Wg.setLyY(c, ((p.y + b.height / 2f) / H).coerceIn(.08f, .95f)) }
            MotionEvent.ACTION_CANCEL -> main.removeCallbacks(off) }
            true }
        runCatching { wm(c).addView(g, q) }
        /* y is where the middle of the lyrics sits (as in the page): kept there as their height changes */
        b.addOnLayoutChangeListener { _, _, t, _, bo, _, ot, _, ob -> if (bo - t != ob - ot) { if (!moved) { p.y = (Wg.lyY(c) * H - (bo - t) / 2f).toInt(); runCatching { wm(c).updateViewLayout(b, p) } }; place() } }
        box = b; cur = t1; nx = t2; dots = dv; lp = p; grip = g; gp = q; at = -2; atKey = ""; noneKey = ""; main.post(tick)
    }
    /* the grip's tab: dark as the words' backing, six dots, rounded on the side away from the screen's edge (also the settings' preview) */
    class Grip(c: Context, right: Boolean, backing: Float, ink: Int) : View(c) {
        private val d = c.resources.displayMetrics.density
        private val dot = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG)
        /* the dots in the words' colour, the tab the words' backing (Wg.lyBack) */
        var ink = ink; set(v) { if (v != field) { field = v; shape() } }
        var right = right; set(v) { if (v != field) { field = v; shape() } }
        /* as dark as the words' backing (Wg.LY_BG) */
        var backing = backing; set(v) { if (v != field) { field = v; shape() } }
        private fun shape() { val r = 12 * d
            dot.color = Wg.alpha(ink, .9f); invalidate()
            background = GradientDrawable().apply { setColor(Wg.lyBack(ink, backing)); cornerRadii = if (right) floatArrayOf(r, r, 0f, 0f, 0f, 0f, r, r) else floatArrayOf(0f, 0f, r, r, r, r, 0f, 0f) } }
        init { shape(); contentDescription = c.getString(R.string.w_s_lyric) }
        override fun onDraw(cv: android.graphics.Canvas) { super.onDraw(cv)
            val r = 1.8f * d; val x0 = width / 2f - 2.6f * d; val x1 = width / 2f + 2.6f * d
            for (i in -1..1) { val y = height / 2f + i * 5.2f * d; cv.drawCircle(x0, y, r, dot); cv.drawCircle(x1, y, r, dot) } }
    }
    private fun hide(c: Context) { main.removeCallbacks(tick); box?.let { runCatching { wm(c).removeView(it) } }; grip?.let { runCatching { wm(c).removeView(it) } }
        box = null; cur = null; nx = null; dots = null; grip = null }

    private var at = -2; private var atKey = ""
    /* "no lyrics found" shows for a moment once per song each time the lyrics come on: the song, and until when */
    private var noneKey = ""; private var noneUntil = 0L
    private val tick: Runnable = object : Runnable { override fun run() {
        val c = app ?: return; val b = box ?: return
        /* screen off: nothing to show, nothing asked of the phone, until it comes on (LyClock) */
        if (LyClock.off(c)) return
        val mc = MusicWidget.controller(c); val key = MusicWidget.songKey(mc)
        var a = ""; var n = ""; var k = -3; var wait = LyClock.IDLE
        if (mc != null && MusicWidget.playing(mc)) { val w = now(c, mc); k = w.k; wait = w.wait
            if (w.lines == null && k == -5) { val t = SystemClock.uptimeMillis()
                if (noneKey != key) { noneKey = key; noneUntil = t + 2500 }
                if (t < noneUntil) { a = "♪"; wait = noneUntil - t + 10 } else k = -3 /* no lyrics: a note, no words */ }
            else if (w.lines != null) { val ls = w.lines; if (k >= 0) { a = ls[k].second; n = ls.getOrNull(k + 1)?.second ?: "" } else n = ls[0].second } }
        if (k != at || key != atKey) { at = k; atKey = key
            cur?.text = a; cur?.visibility = if (a.isEmpty()) View.GONE else View.VISIBLE
            nx?.text = n; nx?.visibility = if (n.isEmpty()) View.GONE else View.VISIBLE
            dots?.visibility = if (k == -4) View.VISIBLE else View.GONE; dots?.invalidate()
            b.visibility = if (a.isEmpty() && n.isEmpty() && k != -4) View.INVISIBLE else View.VISIBLE
            grip?.let { g -> g.visibility = b.visibility; gp?.let { q -> val f = if (b.visibility == View.VISIBLE) q.flags and WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE.inv()
                else q.flags or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE; if (f != q.flags) { q.flags = f; runCatching { wm(c).updateViewLayout(g, q) } } } } }
        main.postDelayed(this, wait) } }

    /* where a song is in its lyrics: k the line being sung (-1 before the first), -4 still looking, -5 none found, -3 no
       song; lines when there are some; wait: how long until there is something new to see (the next line). Asks for them when they aren't known yet (also for the widget's lyrics, WidgetLyrics) */
    class Now(val key: String, val k: Int, val lines: List<Pair<Long, String>>?, val wait: Long = LyClock.IDLE)
    fun now(ctx: Context, mc: android.media.session.MediaController?): Now {
        val c = ctx.applicationContext; if (app == null) app = c
        val key = MusicWidget.songKey(mc); if (mc == null || key == "|") return Now(key, -3, null)
        val m = mc.metadata
        if (!known(key)) Lyrics.pick(c, key)?.let { put(key, it) } ?: run { m?.keySet()?.firstNotNullOfOrNull { runCatching { m.getText(it)?.toString() }.getOrNull()?.let { t -> parse(t) } }?.let { put(key, it) } ?: fetch(key, m) }
        if (!known(key)) return Now(key, -4, null, 400)
        val ls = lines(key) ?: run { val t = missAt.getOrPut(key) { SystemClock.elapsedRealtime() }
            if (SystemClock.elapsedRealtime() - t > 180000) { missAt.remove(key); synchronized(lyr) { asking.remove(key) }; fetch(key, m) }
            return Now(key, -5, null) }
        val st = mc.playbackState; var pos = st?.position ?: 0L
        if (st?.state == PlaybackState.STATE_PLAYING) pos += ((SystemClock.elapsedRealtime() - st.lastPositionUpdateTime) * st.playbackSpeed).toLong()
        val k = ls.indexOfLast { it.first <= pos + 150 }
        val next = ls.getOrNull(k + 1)?.first?.minus(pos + 150); val sp = st?.playbackSpeed?.takeIf { it > 0f } ?: 1f
        return Now(key, k, ls, if (next == null) LyClock.IDLE else (next / sp).toLong().plus(10).coerceIn(50, LyClock.IDLE)) }

    /* when the page hasn't sent this song's lines (the app not running): a pick by hand, else the lyric servers (Lyrics) */
    private fun fetch(key: String, m: MediaMetadata?) {
        if (!synchronized(lyr) { asking.add(key) }) return
        val c = app ?: return
        Lyrics.pick(c, key)?.let { return put(key, it) }
        val title = MusicWidget.title(m) ?: return put(key, null as Lyrics.Res?); val artist = MusicWidget.artist(m) ?: ""
        val dur = m?.getLong(MediaMetadata.METADATA_KEY_DURATION) ?: 0L
        Thread { val r = runCatching { Lyrics.find(c, title, artist, dur) }.getOrNull()
            synchronized(lyr) { if (lyr[key] == null) { lyr[key] = r?.lines; if (r != null) meta[key] = r } }; if (r != null) LyClock.kick() }.start()
    }
}

/* when the lyrics (over other apps, and on the widget) are looked at: at the time of the next line, not many times a
   second. A song, a pause or a jump tells them at once (MediaListener redraws the widget, which calls kick); IDLE is
   only for what no one told them. With the screen off nothing runs at all, until it comes on again */
object LyClock {
    const val IDLE = 3000L
    private var watching = false
    fun kick() { LyricOverlay.kick(); WidgetLyrics.kick(); MusicNote.kick() }
    /* the screen is off: the caller stops, and is called back when it comes on */
    fun off(c: Context): Boolean {
        if (!watching) { watching = true
            c.applicationContext.registerReceiver(object : android.content.BroadcastReceiver() { override fun onReceive(x: Context, i: android.content.Intent) { kick() } },
                android.content.IntentFilter(android.content.Intent.ACTION_SCREEN_ON)) }
        return !c.getSystemService(android.os.PowerManager::class.java).isInteractive }
}
