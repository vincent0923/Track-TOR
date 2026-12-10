package app.bg.g

import android.app.Activity
import android.appwidget.AppWidgetManager
import android.content.Intent
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.drawable.GradientDrawable
import android.media.MediaMetadata
import android.os.Bundle
import android.util.TypedValue
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.View
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView

/* The music widget's settings, also those of the lyrics over other apps (the widget's gear,
   long-press the widget › settings, or when it's added). Over the phone's own wallpaper (theme
   WidgetSetup), a card from the bottom in the widget's own colours: a bar to pull it down by and a gear; the widget's
   colours (the wallpaper's or plain light / dark), its cover style (the song playing drawn in each one owned); a
   preview of the lyrics through a window in the card onto the wallpaper, and their colour, backing and size; the
   lyric servers, on or off and dragged into order, kept the same as the app's (Wg.lySrc, WidgetPlugin). What's
   chosen is marked by a short bar in the accent; a tap applies it at once. Pulled down or a tap outside closes it */
class WidgetSetup : Activity() {
    private var d = 1f
    private lateinit var root: FrameLayout
    private var toggle: Toggle? = null
    /* the tab open (0 the widget, 1 the lyrics), kept while the app runs */
    companion object { private var tab = 0 }

    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        val id = intent?.extras?.getInt(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID) ?: AppWidgetManager.INVALID_APPWIDGET_ID
        setResult(RESULT_OK, Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id))
        d = resources.displayMetrics.density
        root = FrameLayout(this).apply { setOnClickListener { finish() } }
        setContentView(root); draw()
    }

    private fun px(v: Float) = (v * d).toInt()
    /* a row of list dragged by its grip: it follows the finger above the others, which slide out of its way; let go,
       the new order (the rows' tags) goes to done */
    @android.annotation.SuppressLint("ClickableViewAccessibility")
    private fun dragBy(grip: View, row: View, list: LinearLayout, h: Int, done: (List<String>) -> Unit) {
        var y0 = 0f; var from = 0; var to = 0
        grip.setOnTouchListener { v, e -> when (e.actionMasked) {
            android.view.MotionEvent.ACTION_DOWN -> { v.parent.requestDisallowInterceptTouchEvent(true); y0 = e.rawY; from = list.indexOfChild(row); to = from
                row.translationZ = 8 * d; row.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK) }
            android.view.MotionEvent.ACTION_MOVE -> { val dy = e.rawY - y0; row.translationY = dy
                val t = (from + Math.round(dy / h)).coerceIn(0, list.childCount - 1)
                if (t != to) { to = t; row.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)
                    for (i in 0 until list.childCount) { val c = list.getChildAt(i); if (c === row) continue
                        val shift = if (from < to && i in (from + 1)..to) -h else if (from > to && i in to until from) h else 0
                        c.animate().translationY(shift.toFloat()).setDuration(150).start() } } }
            android.view.MotionEvent.ACTION_UP, android.view.MotionEvent.ACTION_CANCEL -> { row.translationZ = 0f
                val ids = (0 until list.childCount).map { list.getChildAt(it).tag as String }.toMutableList()
                val id = ids.removeAt(from); ids.add(to, id)
                if (to == from) { row.animate().translationY(0f).setDuration(150).start() } else done(ids) } }
            true } }
    /* pulled down by its top far enough (or fast enough) the card slides away and the settings close; else it springs back */
    @android.annotation.SuppressLint("ClickableViewAccessibility")
    private fun pullDown(handle: View, card: View) {
        var y0 = 0f; var t0 = 0L
        handle.setOnTouchListener { _, e -> val s = card.parent as? View ?: card
            when (e.actionMasked) {
                android.view.MotionEvent.ACTION_DOWN -> { y0 = e.rawY; t0 = e.eventTime }
                android.view.MotionEvent.ACTION_MOVE -> s.translationY = (e.rawY - y0).coerceAtLeast(0f)
                android.view.MotionEvent.ACTION_UP, android.view.MotionEvent.ACTION_CANCEL -> { val dy = e.rawY - y0; val v = dy / ((e.eventTime - t0).coerceAtLeast(1))
                    if (dy > 90 * d || (v > .6f && dy > 20 * d)) s.animate().translationY(s.height.toFloat()).setDuration(180).withEndAction { finish(); overridePendingTransition(0, 0) }.start()
                    else s.animate().translationY(0f).setDuration(200).setInterpolator(android.view.animation.OvershootInterpolator(1.2f)).start() } }
            true } }
    private fun changed() { MusicWidget.render(this, true); LyricOverlay.restyle(this); draw() }

    private fun draw() {
        val pl = Wg.pal(this); val bg = getColor(pl.bg); val well = getColor(pl.well); val ink = getColor(pl.ink); val muted = getColor(pl.muted)
        val ac = if (Wg.dev(this)) getColor(R.color.w_ac) else Wg.look(this).ac
        /* the card, drawn here with a window cut in it where the lyrics' preview is, onto the wallpaper */
        var hole: View? = null
        val card = object : LinearLayout(this) {
            val pt = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = bg }
            var last: RectF? = null
            /* where the preview is in the card now, positions and slides included (null: not on show) */
            fun holeAt(): RectF? { val h = hole?.takeIf { it.isShown && it.width > 0 } ?: return null; var x = 0f; var y = 0f; var v: View = h
                while (v !== this) { x += v.left + v.translationX; y += v.top + v.translationY; v = v.parent as? View ?: return null }
                return RectF(x, y, x + h.width, y + h.height) }
            /* redrawn whenever the preview has moved (a tab changing, the height gliding), so the window stays on it */
            init { viewTreeObserver.addOnPreDrawListener { val r = holeAt(); if (r != last) { last = r; invalidate() }; true } }
            override fun onDraw(c: Canvas) { val r = holeAt(); last = r
                val path = android.graphics.Path().apply { fillType = android.graphics.Path.FillType.EVEN_ODD
                    addRoundRect(RectF(0f, 0f, width.toFloat(), height.toFloat()), 24 * d, 24 * d, android.graphics.Path.Direction.CW)
                    r?.let { addRoundRect(it, 16 * d, 16 * d, android.graphics.Path.Direction.CW) } }
                c.drawPath(path, pt) }
        }.apply { orientation = LinearLayout.VERTICAL; setWillNotDraw(false)
            setPadding(px(16f), 0, px(16f), px(16f)); isClickable = true }
        /* the top: the bar to pull the card down by, the gear, and two tabs: the widget, the lyrics. Changing tab shows
           the other pane and the card's height glides to it (LayoutTransition), nothing jumps */
        val top = FrameLayout(this)
        top.addView(View(this).apply { background = GradientDrawable().apply { setColor(Wg.alpha(ink, .3f)); cornerRadius = 2 * d } },
            FrameLayout.LayoutParams(px(36f), px(4f), Gravity.CENTER_HORIZONTAL or Gravity.TOP).apply { topMargin = px(10f) })
        top.addView(ImageView(this).apply { setImageResource(R.drawable.w_gear); setColorFilter(muted); contentDescription = getString(R.string.w_settings) },
            FrameLayout.LayoutParams(px(22f), px(22f), Gravity.START or Gravity.BOTTOM).apply { marginStart = px(4f); bottomMargin = px(11f) })
        val tabs = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL
            background = GradientDrawable().apply { setColor(well); cornerRadius = 22 * d }; setPadding(px(3f), px(3f), px(3f), px(3f)) }
        val paneW = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        val paneL = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        val keys = mutableListOf<ImageView>()
        val show = { for ((i, k) in keys.withIndex()) { k.setColorFilter(if (tab == i) ink else muted)
                k.background = if (tab == i) GradientDrawable().apply { setColor(bg); cornerRadius = 19 * d } else null }
            paneW.visibility = if (tab == 0) View.VISIBLE else View.GONE; paneL.visibility = if (tab == 1) View.VISIBLE else View.GONE; card.invalidate() }
        for ((i, ic) in listOf(R.drawable.w_tab_widget, R.drawable.w_lyric).withIndex()) {
            val k = ImageView(this).apply { setImageResource(ic); setPadding(px(10f), px(8f), px(10f), px(8f))
                contentDescription = getString(if (i == 0) R.string.w_s_widget else R.string.w_s_lyric)
                setOnClickListener { if (tab != i) { it.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK); tab = i; show() } } }
            keys += k; tabs.addView(k, LinearLayout.LayoutParams(px(56f), px(38f)))
        }
        top.addView(tabs, FrameLayout.LayoutParams(-2, -2, Gravity.CENTER_HORIZONTAL or Gravity.BOTTOM))
        card.addView(top, LinearLayout.LayoutParams(-1, px(72f)))
        pullDown(top, card)
        val panes = FrameLayout(this).apply { addView(paneW, FrameLayout.LayoutParams(-1, -2)); addView(paneL, FrameLayout.LayoutParams(-1, -2)) }
        show()
        val glide = { g: android.view.ViewGroup -> g.layoutTransition = android.animation.LayoutTransition().apply { enableTransitionType(android.animation.LayoutTransition.CHANGING); setDuration(220) } }
        glide(panes); glide(card)
        card.addView(panes, LinearLayout.LayoutParams(-1, -2).apply { topMargin = px(8f) })
        /* one choice: its picture over a bar in the accent when it's the one chosen */
        fun choice(pic: View, w: Float, on: Boolean, desc: String, pick: () -> Unit) = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER_HORIZONTAL; contentDescription = desc
            minimumWidth = px(48f); setPadding(px(4f), px(4f), px(4f), px(4f))
            addView(pic, LinearLayout.LayoutParams(px(w), px(w)))
            addView(View(context).apply { background = GradientDrawable().apply { setColor(if (on) ac else 0); cornerRadius = 2 * d } },
                LinearLayout.LayoutParams(px(22f), px(4f)).apply { topMargin = px(6f) })
            setOnClickListener { it.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK); pick() } }
        fun row() = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        fun add(r: LinearLayout, v: View) = r.addView(v, LinearLayout.LayoutParams(0, -2, 1f))
        fun paint(f: (Canvas, Float) -> Unit) = object : View(this) { override fun onDraw(c: Canvas) { f(c, width.toFloat()) } }

        /* the widget: its colours, then its cover style */
        /* the widget's colours: a switch, the phone's light or dark on the left, the wallpaper's on the right */
        val cols = row().apply { gravity = Gravity.CENTER; setPadding(0, px(4f), 0, px(4f)) }
        val dyn = if (android.os.Build.VERSION.SDK_INT >= 31) intArrayOf(getColor(android.R.color.system_accent2_100), getColor(android.R.color.system_accent2_700))
            else intArrayOf(getColor(R.color.wp_bg), 0xFF1C1C1E.toInt())
        fun side(on: Boolean, txt: Int) = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER_HORIZONTAL
            minimumWidth = px(48f); contentDescription = getString(txt)
            addView(paint { c, w -> val p = Paint(Paint.ANTI_ALIAS_FLAG); val r = RectF(w * .06f, w * .06f, w * .94f, w * .94f)
                p.color = if (on) dyn[0] else 0xFFF2F2F5.toInt(); c.drawArc(r, 90f, 180f, true, p)
                p.color = if (on) dyn[1] else 0xFF1C1C1E.toInt(); c.drawArc(r, 270f, 180f, true, p)
                p.style = Paint.Style.STROKE; p.strokeWidth = d; p.color = Wg.alpha(ink, .25f); c.drawOval(r, p) }, LinearLayout.LayoutParams(px(32f), px(32f)))
            addView(TextView(context).apply { text = getString(txt); setTextColor(if (Wg.dev(this@WidgetSetup) == on) ink else muted); setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
                gravity = Gravity.CENTER; maxLines = 1; setPadding(0, px(4f), 0, 0) })
            setOnClickListener { if (Wg.dev(this@WidgetSetup) != on) toggle?.flip() } }
        cols.addView(side(false, R.string.w_plain), LinearLayout.LayoutParams(0, -2, 1f))
        val tg = Toggle(this, Wg.dev(this), ac, well, d) { on -> Wg.setDev(this, on); changed() }; toggle = tg
        cols.addView(tg, LinearLayout.LayoutParams(px(56f), px(48f)))
        cols.addView(side(true, R.string.w_dev), LinearLayout.LayoutParams(0, -2, 1f))
        paneW.addView(cols)
        /* how see-through the widget is: a slider of three stops */
        val sb = row().apply { setPadding(px(4f), px(10f), 0, px(2f)) }
        sb.addView(TextView(this).apply { text = getString(R.string.w_bgcol); setTextColor(ink); setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f); maxLines = 1 },
            LinearLayout.LayoutParams(-2, -2).apply { marginEnd = px(14f) })
        sb.addView(Steps(this, 3, Wg.bgA(this), ac, well, d) { i -> Wg.setBgA(this, i); MusicWidget.render(this, true) }, LinearLayout.LayoutParams(0, px(44f), 1f))
        paneW.addView(sb)
        val owned = Wg.owned(this)
        if (owned.size > 1) {
            val c = MusicWidget.controller(this); val m = c?.metadata
            val art = m?.let { it.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART) ?: it.getBitmap(MediaMetadata.METADATA_KEY_ART) }
            val key = MusicWidget.songKey(c); val cur = Wg.style(this); val look = Wg.coverLook(this)
            val names = mapOf("plain" to R.string.w_st_plain, "cd" to R.string.w_st_cd, "md" to R.string.w_st_md, "vinyl" to R.string.w_st_vinyl)
            val r = row().apply { setPadding(0, px(10f), 0, 0) }
            for (k in owned) {
                val iv = ImageView(this).apply { setImageBitmap(Covers.draw(this@WidgetSetup, k, art, px(64f), true, true, Wg.md(this@WidgetSetup, key), key, look)); scaleType = ImageView.ScaleType.FIT_CENTER }
                add(r, choice(iv, 60f, k == cur, getString(names[k] ?: R.string.w_st_plain)) { Wg.setStyle(this, k); changed() })
            }
            paneW.addView(r)
        }

        /* the lyrics: a preview, then colour, backing, size */
        val lyc = Wg.lyColor(this); val lyA = Wg.LY_BG[Wg.lyBg(this)]; val lyS = Wg.LY_SIZE[Wg.lySize(this)]
        val prev = FrameLayout(this).apply { setPadding(px(8f), px(10f), px(8f), px(10f)) }
        prev.addView(TextView(this).apply { text = getString(R.string.w_ly_sample); setTextColor(lyc); setTextSize(TypedValue.COMPLEX_UNIT_SP, lyS); paint.isFakeBoldText = true
            setShadowLayer(2 * d, 0f, d, 0x80000000.toInt()); maxLines = 1
            background = GradientDrawable().apply { setColor(((lyA * 255).toInt()) shl 24); cornerRadius = 12 * d }
            setPadding(px(16f), px(2f), px(16f), px(2f)) }, FrameLayout.LayoutParams(-2, -2, Gravity.CENTER))
        paneL.addView(prev, LinearLayout.LayoutParams(-1, -2)); hole = prev
        val rc = row().apply { setPadding(0, px(10f), 0, 0); contentDescription = getString(R.string.w_ly_col) }
        for (i in Wg.LY_COL.indices) { val cc = Wg.lyColor(this, i)
            val pic = paint { c, w -> val p = Paint(Paint.ANTI_ALIAS_FLAG); p.color = cc; c.drawCircle(w / 2, w / 2, w * .42f, p)
                p.style = Paint.Style.STROKE; p.strokeWidth = d; p.color = Wg.alpha(ink, .3f); c.drawCircle(w / 2, w / 2, w * .42f, p) }
            add(rc, choice(pic, 32f, i == Wg.lyCol(this), getString(R.string.w_ly_col)) { Wg.setLy(this, "lyc", i); changed() }) }
        paneL.addView(rc)
        val rb = row().apply { contentDescription = getString(R.string.w_ly_bg) }
        for (i in Wg.LY_BG.indices) { val a = Wg.LY_BG[i]
            val pic = paint { c, w -> val p = Paint(Paint.ANTI_ALIAS_FLAG); val r = RectF(0f, w * .2f, w, w * .8f)
                p.shader = android.graphics.LinearGradient(0f, 0f, w, w, 0xFF8A9BB0.toInt(), 0xFFD9C9A8.toInt(), android.graphics.Shader.TileMode.CLAMP)
                c.drawRoundRect(r, w * .3f, w * .3f, p); p.shader = null; p.color = ((a * 255).toInt()) shl 24; c.drawRoundRect(r, w * .3f, w * .3f, p)
                p.color = 0xFFFFFFFF.toInt(); p.textSize = w * .3f; p.isFakeBoldText = true; p.textAlign = Paint.Align.CENTER; c.drawText("Aa", w / 2, w * .6f, p) }
            add(rb, choice(pic, 40f, i == Wg.lyBg(this), getString(R.string.w_ly_bg)) { Wg.setLy(this, "lyb", i); changed() }) }
        paneL.addView(rb)
        val rs = row().apply { contentDescription = getString(R.string.w_ly_size) }
        for (i in Wg.LY_SIZE.indices) { val f = .3f + i * .14f
            val pic = paint { c, w -> val p = Paint(Paint.ANTI_ALIAS_FLAG); p.color = ink; p.textSize = w * f; p.isFakeBoldText = true; p.textAlign = Paint.Align.CENTER
                c.drawText("A", w / 2, w / 2 + p.textSize * .36f, p) }
            add(rs, choice(pic, 40f, i == Wg.lySize(this), getString(R.string.w_ly_size)) { Wg.setLy(this, "lys", i); changed() }) }
        paneL.addView(rs)

        /* the lyric servers, as in the app (Settings › Lyrics): a grip to drag them into the order they're asked in, the
           name and what songs it knows best, a switch; at least one stays on */
        val src = Wg.lySrc(this); val on = src.on.toMutableList()
        val names = mapOf("lrclib" to R.string.w_src_lrclib, "netease" to R.string.w_src_netease, "qq" to R.string.w_src_qq,
            "kugou" to R.string.w_src_kugou, "migu" to R.string.w_src_migu, "ovh" to R.string.w_src_ovh)
        val zh = setOf("netease", "qq", "kugou", "migu")
        val list = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(0, px(12f), 0, 0) }
        val rowH = px(52f)
        fun save(o: List<String>?) { Wg.setLySrc(this, on.toList(), o, System.currentTimeMillis()); WidgetPlugin.lysrcChanged() }
        for (id in Wg.lyOrder(this)) {
            val r = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; tag = id }
            val grip = paint { c, w -> val p = Paint(Paint.ANTI_ALIAS_FLAG); p.color = muted; val rr = 1.6f * d
                for (i in -1..1) { c.drawCircle(w / 2 - 2.6f * d, w / 2 + i * 5f * d, rr, p); c.drawCircle(w / 2 + 2.6f * d, w / 2 + i * 5f * d, rr, p) } }
            grip.contentDescription = getString(R.string.w_drag)
            r.addView(grip, LinearLayout.LayoutParams(px(36f), px(44f)))
            r.addView(LinearLayout(this).apply { orientation = LinearLayout.VERTICAL
                addView(TextView(context).apply { text = getString(names[id] ?: R.string.w_src_lrclib); setTextColor(ink); setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f); maxLines = 1 })
                addView(TextView(context).apply { text = getString(if (id in zh) R.string.w_cov_zh else R.string.w_cov_en); setTextColor(muted); setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f); maxLines = 1 }) },
                LinearLayout.LayoutParams(0, -2, 1f))
            r.addView(Toggle(this, id in on, ac, well, d) { v ->
                if (v) { if (id !in on) on += id } else on.remove(id)
                if (on.isEmpty()) { on += id; window.decorView.performHapticFeedback(HapticFeedbackConstants.REJECT); draw(); return@Toggle }
                save(src.ord); draw() }, LinearLayout.LayoutParams(px(56f), px(44f)))
            list.addView(r, LinearLayout.LayoutParams(-1, rowH))
            dragBy(grip, r, list, rowH) { order -> save(order); draw() }
        }
        paneL.addView(list)

        val scroll = ScrollView(this).apply { isVerticalScrollBarEnabled = false; addView(card) }
        glide(scroll); glide(root)
        card.addOnLayoutChangeListener { v, _, _, _, _, _, _, _, _ -> v.invalidate() }
        val y = (root.getChildAt(0) as? ScrollView)?.scrollY ?: 0
        root.removeAllViews()
        root.addView(scroll, FrameLayout.LayoutParams(-1, -2, Gravity.BOTTOM).apply { setMargins(px(12f), px(12f), px(12f), px(16f)) })
        scroll.post { scroll.scrollTo(0, y) }
    }
}

/* a sliding switch: the thumb moves to the side tapped or dragged to; when it settles, the new state goes to done */
@android.annotation.SuppressLint("ViewConstructor", "ClickableViewAccessibility")
class Toggle(ctx: android.content.Context, private var on: Boolean, private val ac: Int, private val off: Int, private val d: Float,
             private val done: (Boolean) -> Unit) : View(ctx) {
    private var t = if (on) 1f else 0f
    private val p = Paint(Paint.ANTI_ALIAS_FLAG)
    init { isClickable = true; contentDescription = ctx.getString(R.string.w_dev) }
    private fun mix(a: Int, b: Int, f: Float) = android.graphics.Color.argb(255,
        (android.graphics.Color.red(a) + (android.graphics.Color.red(b) - android.graphics.Color.red(a)) * f).toInt(),
        (android.graphics.Color.green(a) + (android.graphics.Color.green(b) - android.graphics.Color.green(a)) * f).toInt(),
        (android.graphics.Color.blue(a) + (android.graphics.Color.blue(b) - android.graphics.Color.blue(a)) * f).toInt())
    override fun onDraw(c: Canvas) { val w = 52 * d; val h = 30 * d; val x = (width - w) / 2; val y = (height - h) / 2
        p.color = mix(off, ac, t); c.drawRoundRect(RectF(x, y, x + w, y + h), h / 2, h / 2, p)
        val r = h / 2 - 3 * d; p.color = 0xFFFFFFFF.toInt(); p.setShadowLayer(2 * d, 0f, d, 0x40000000)
        c.drawCircle(x + h / 2 + (w - h) * t, y + h / 2, r, p); p.clearShadowLayer() }
    private var x0 = 0f; private var t0 = 0f; private var moved = false
    override fun onTouchEvent(e: android.view.MotionEvent): Boolean { val span = 22 * d
        when (e.actionMasked) {
            android.view.MotionEvent.ACTION_DOWN -> { x0 = e.x; t0 = t; moved = false; parent?.requestDisallowInterceptTouchEvent(true) }
            android.view.MotionEvent.ACTION_MOVE -> { if (Math.abs(e.x - x0) > 4 * d) moved = true; if (moved) { t = (t0 + (e.x - x0) / span).coerceIn(0f, 1f); invalidate() } }
            android.view.MotionEvent.ACTION_UP -> settle(if (moved) t > .5f else !on)
            android.view.MotionEvent.ACTION_CANCEL -> settle(on) }
        return true }
    fun flip() = settle(!on)
    private fun settle(to: Boolean) { val from = t
        android.animation.ValueAnimator.ofFloat(from, if (to) 1f else 0f).apply { duration = 160
            addUpdateListener { t = it.animatedValue as Float; invalidate() }
            addListener(object : android.animation.AnimatorListenerAdapter() { override fun onAnimationEnd(a: android.animation.Animator) {
                if (to != on) { on = to; performHapticFeedback(android.view.HapticFeedbackConstants.CLOCK_TICK); done(to) } } })
            start() } }
}

/* a slider of a few stops (n): a track with a dot at each stop, the thumb dragged or tapped to one; it settles on the
   nearest, and that stop goes to done */
@android.annotation.SuppressLint("ViewConstructor", "ClickableViewAccessibility")
class Steps(ctx: android.content.Context, private val n: Int, private var at: Int, private val ac: Int, private val well: Int, private val d: Float,
            private val done: (Int) -> Unit) : View(ctx) {
    private var pos = at.toFloat()
    private val p = Paint(Paint.ANTI_ALIAS_FLAG)
    init { isClickable = true; contentDescription = ctx.getString(R.string.w_bgcol) }
    private fun xOf(f: Float) = paddingL + (width - 2 * paddingL) * f / (n - 1)
    private val paddingL get() = 14 * d
    override fun onDraw(c: Canvas) { val y = height / 2f; val h = 6 * d
        p.color = well; c.drawRoundRect(RectF(paddingL, y - h / 2, width - paddingL, y + h / 2), h / 2, h / 2, p)
        p.color = ac; c.drawRoundRect(RectF(paddingL, y - h / 2, xOf(pos), y + h / 2), h / 2, h / 2, p)
        for (i in 0 until n) { p.color = if (i <= pos + .01f) ac else well; c.drawCircle(xOf(i.toFloat()), y, 5 * d, p) }
        p.color = 0xFFFFFFFF.toInt(); p.setShadowLayer(2 * d, 0f, d, 0x40000000); c.drawCircle(xOf(pos), y, 12 * d, p); p.clearShadowLayer() }
    private fun fOf(x: Float) = ((x - paddingL) / (width - 2 * paddingL) * (n - 1)).coerceIn(0f, (n - 1).toFloat())
    override fun onTouchEvent(e: android.view.MotionEvent): Boolean { when (e.actionMasked) {
        android.view.MotionEvent.ACTION_DOWN -> { parent?.requestDisallowInterceptTouchEvent(true); pos = fOf(e.x); invalidate() }
        android.view.MotionEvent.ACTION_MOVE -> { val f = fOf(e.x); if (Math.round(f) != Math.round(pos)) performHapticFeedback(android.view.HapticFeedbackConstants.CLOCK_TICK); pos = f; invalidate() }
        android.view.MotionEvent.ACTION_UP, android.view.MotionEvent.ACTION_CANCEL -> { val to = Math.round(pos)
            android.animation.ValueAnimator.ofFloat(pos, to.toFloat()).apply { duration = 140; addUpdateListener { pos = it.animatedValue as Float; invalidate() }; start() }
            if (to != at) { at = to; done(to) } } }
        return true }
}
