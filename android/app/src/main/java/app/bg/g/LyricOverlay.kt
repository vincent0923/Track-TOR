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
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

/* The lyrics as subtitles over other apps, the same as the page's own (#lysub: the line being sung and the next one,
   faint, on see-through dark): on while the lyrics key is on (in the app or on the widget) and 薄g itself isn't on
   screen, where the page shows its own. They follow whatever the phone plays. The lines come from the page (it finds
   them, js/widget.js), else from the player's own metadata, else LRCLIB. Drag moves them up or down (the same height
   as in the app); a long press (0.5 s) turns them off */
@SuppressLint("StaticFieldLeak")
object LyricOverlay {
    private val main = Handler(Looper.getMainLooper())
    private var front = false
    private var box: LinearLayout? = null; private var cur: TextView? = null; private var nx: TextView? = null
    private var lp: WindowManager.LayoutParams? = null
    private var app: Context? = null

    /* lyrics by song (title|artist): times in ms and lines; null when there are none */
    private val lyr = object : LinkedHashMap<String, List<Pair<Long, String>>?>(16, .75f, true) {
        override fun removeEldestEntry(e: MutableMap.MutableEntry<String, List<Pair<Long, String>>?>?) = size > 40 }
    private val asking = mutableSetOf<String>()
    fun put(key: String, lines: List<Pair<Long, String>>?) { synchronized(lyr) { lyr[key] = lines } }
    private val LRC = Regex("\\[(\\d+):(\\d+(?:[.:]\\d+)?)]")
    fun parse(t: String): List<Pair<Long, String>>? { val out = mutableListOf<Pair<Long, String>>()
        t.lines().forEach { l -> val w = l.replace(Regex("\\[[^]]*]"), "").trim()
            LRC.findAll(l).forEach { m -> out += ((m.groupValues[1].toLong() * 60000) + (m.groupValues[2].replace(':', '.').toDouble() * 1000).toLong()) to w } }
        out.sortBy { it.first }; while (out.isNotEmpty() && out[0].second.isEmpty()) out.removeAt(0)
        return if (out.size > 2) out else null }

    fun front(ctx: Context, f: Boolean) { front = f; sync(ctx) }
    fun sync(ctx: Context) { main.post {
        val c = ctx.applicationContext; app = c
        val want = Wg.lysub(c) == true && !front && Settings.canDrawOverlays(c)
        if (want && box == null) show(c) else if (!want && box != null) hide(c) } }

    private fun wm(c: Context) = c.getSystemService(WindowManager::class.java)
    private fun dp(c: Context, v: Float) = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, c.resources.displayMetrics)
    @SuppressLint("ClickableViewAccessibility")
    private fun show(c: Context) {
        val pill = { a: Int -> GradientDrawable().apply { setColor(a shl 24); cornerRadius = dp(c, 12f) } }
        val maxW = (c.resources.displayMetrics.widthPixels - dp(c, 96f)).toInt()
        val t1 = TextView(c).apply { setTextColor(0xFFFFFFFF.toInt()); textSize = 17f; paint.isFakeBoldText = true; gravity = Gravity.CENTER
            setShadowLayer(dp(c, 2f), 0f, dp(c, 1f), 0x80000000.toInt()); background = pill(0x61); maxWidth = maxW
            setPadding(dp(c, 16f).toInt(), dp(c, 2f).toInt(), dp(c, 16f).toInt(), dp(c, 2f).toInt()) }
        val t2 = TextView(c).apply { setTextColor(0xB8FFFFFF.toInt()); textSize = 13f; paint.isFakeBoldText = true; gravity = Gravity.CENTER
            background = pill(0x38); maxWidth = maxW; setPadding(dp(c, 16f).toInt(), dp(c, 1f).toInt(), dp(c, 16f).toInt(), dp(c, 1f).toInt()) }
        val b = LinearLayout(c).apply { orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER_HORIZONTAL
            addView(t1, LinearLayout.LayoutParams(-2, -2)); addView(t2, LinearLayout.LayoutParams(-2, -2).apply { topMargin = dp(c, 2f).toInt() }) }
        val H = c.resources.displayMetrics.heightPixels
        val p = WindowManager.LayoutParams(-2, -2, WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS, PixelFormat.TRANSLUCENT)
        p.gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL; p.y = (Wg.lyY(c) * H - dp(c, 30f)).toInt()
        /* drag up or down; hold still for half a second to turn the lyrics off */
        var y0 = 0f; var py = 0; var moved = false
        val off = Runnable { b.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS); Wg.setLysub(c, false); WidgetPlugin.lysubChanged(false); MusicWidget.render(c, true) }
        b.setOnTouchListener { _, e -> when (e.actionMasked) {
            MotionEvent.ACTION_DOWN -> { y0 = e.rawY; py = p.y; moved = false; main.postDelayed(off, 500) }
            MotionEvent.ACTION_MOVE -> { val dy = e.rawY - y0; if (Math.abs(dy) > dp(c, 6f)) { moved = true; main.removeCallbacks(off) }
                if (moved) { p.y = (py + dy).toInt().coerceIn(0, H - b.height); runCatching { wm(c).updateViewLayout(b, p) } } }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> { main.removeCallbacks(off)
                if (moved) Wg.setLyY(c, ((p.y + b.height / 2f) / H).coerceIn(.08f, .95f)) } }
            true }
        runCatching { wm(c).addView(b, p) }.onFailure { return }
        box = b; cur = t1; nx = t2; lp = p; at = -2; atKey = ""; main.post(tick)
    }
    private fun hide(c: Context) { main.removeCallbacks(tick); box?.let { runCatching { wm(c).removeView(it) } }; box = null; cur = null; nx = null }

    private var at = -2; private var atKey = ""
    private val tick: Runnable = object : Runnable { override fun run() {
        val c = app ?: return; val b = box ?: return
        val mc = MusicWidget.controller(c); val key = MusicWidget.songKey(mc)
        var a = ""; var n = ""; var k = -3
        if (mc != null && key != "|") {
            val m = mc.metadata
            val have = synchronized(lyr) { lyr.containsKey(key) }
            if (!have) { m?.keySet()?.firstNotNullOfOrNull { runCatching { m.getText(it)?.toString() }.getOrNull()?.let { t -> parse(t) } }?.let { put(key, it) } ?: fetch(key, m) }
            val ls = synchronized(lyr) { lyr[key] }
            if (ls != null) { val st = mc.playbackState
                var pos = st?.position ?: 0L
                if (st?.state == PlaybackState.STATE_PLAYING) pos += ((SystemClock.elapsedRealtime() - st.lastPositionUpdateTime) * st.playbackSpeed).toLong()
                k = ls.indexOfLast { it.first <= pos + 150 }
                if (k >= 0) { a = ls[k].second; n = ls.getOrNull(k + 1)?.second ?: "" } else n = ls[0].second }
        }
        if (k != at || key != atKey) { at = k; atKey = key
            cur?.text = a; cur?.visibility = if (a.isEmpty()) View.GONE else View.VISIBLE
            nx?.text = n; nx?.visibility = if (n.isEmpty()) View.GONE else View.VISIBLE
            b.visibility = if (a.isEmpty() && n.isEmpty()) View.INVISIBLE else View.VISIBLE }
        main.postDelayed(this, 250) } }

    /* LRCLIB, when the page hasn't sent this song's lines (the app not running): its synced lyrics by title, artist and length */
    private fun fetch(key: String, m: MediaMetadata?) {
        if (!asking.add(key)) return
        val title = MusicWidget.title(m) ?: return; val artist = MusicWidget.artist(m) ?: ""
        val dur = (m?.getLong(MediaMetadata.METADATA_KEY_DURATION) ?: 0L) / 1000
        Thread { val lines = runCatching {
            val u = URL("https://lrclib.net/api/get?track_name=" + URLEncoder.encode(title, "UTF-8") + "&artist_name=" + URLEncoder.encode(artist, "UTF-8") + (if (dur > 0) "&duration=$dur" else ""))
            (u.openConnection() as HttpURLConnection).run { connectTimeout = 8000; readTimeout = 8000; setRequestProperty("User-Agent", "bG")
                if (responseCode != 200) null else inputStream.bufferedReader().readText().let { JSONObject(it).optString("syncedLyrics", "") }.let { parse(it) } }
        }.getOrNull()
            synchronized(lyr) { if (lyr[key] == null) lyr[key] = lines } }.start()
    }
}
