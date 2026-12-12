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
   WidgetSetup), a card from the bottom in the widget's own colours, as see-through as it: a bar to pull it down by,
   two tabs. The widget: how see-through (a slider of four stops, the card following it as it moves), its cover style (the song playing drawn in each one owned); a
   preview of the lyrics through a window in the card onto the wallpaper, and their colour, backing and size; the
   lyric servers, on or off and dragged into order, kept the same as the app's (Wg.lySrc, WidgetPlugin). What's
   chosen is marked by a short bar in the accent; a tap applies it at once. Pulled down or a tap outside closes it */
class WidgetSetup : Activity() {
    private var d = 1f
    private lateinit var root: FrameLayout
    /* the tab open (0 the widget, 1 the lyrics), kept while the app runs */
    companion object { private var tab = 0 }

    private var find = false; private var findAt: View? = null
    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        /* from the 4 × 4 widget's find key: straight to the lyrics, the list of what the servers have open */
        find = intent?.getBooleanExtra("lyfind", false) == true; if (find) tab = 1
        val id = intent?.extras?.getInt(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID) ?: AppWidgetManager.INVALID_APPWIDGET_ID
        setResult(RESULT_OK, Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id))
        d = resources.displayMetrics.density
        root = FrameLayout(this).apply { setOnClickListener { finish() } }
        /* a thin blur over the wallpaper behind (Android 12 on, where the phone allows it): the preview's window shows it frosted */
        if (android.os.Build.VERSION.SDK_INT >= 31) { window.addFlags(android.view.WindowManager.LayoutParams.FLAG_BLUR_BEHIND)
            window.attributes = window.attributes.apply { blurBehindRadius = (6 * d).toInt() } }
        setContentView(root); draw()
        WidgetKeep.ask(this)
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
                if (to == from) { row.animate().translationY(0f).setDuration(150).start(); return@setOnTouchListener true }
                /* the rows take their new places where they are now on screen, so nothing flashes */
                val dy = row.translationY - (to - from) * h
                for (i in 0 until list.childCount) list.getChildAt(i).let { it.animate().cancel(); it.translationY = 0f }
                list.removeView(row); list.addView(row, to); row.translationY = dy
                row.animate().translationY(0f).setDuration(150).start(); done(ids) } }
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

    private fun draw() {
        val cs = Wg.cols(this); val bg = cs.bg; val well = cs.well; val ink = cs.ink; val muted = cs.muted; val ac = cs.ac
        /* the card, drawn here with a window cut in it where the lyrics' preview is, onto the wallpaper */
        var hole: View? = null
        val card = object : LinearLayout(this) {
            val pt = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = bg; alpha = Wg.BG_ALPHA[Wg.bgA(this@WidgetSetup)] }
            /* as see-through as the slider at f (0 … the last stop, between stops too) */
            fun see(f: Float) { val a = Wg.BG_ALPHA; val i = f.toInt().coerceIn(0, a.size - 1); val j = minOf(i + 1, a.size - 1)
                pt.alpha = (a[i] + (a[j] - a[i]) * (f - i)).toInt().coerceIn(0, 255); invalidate() }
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
                    r?.let { addRect(it, android.graphics.Path.Direction.CW) } }
                c.drawPath(path, pt)
                /* the window isn't clear through: a thin veil of the card over it */
                r?.let { veil.color = bg; veil.alpha = 70; c.drawRect(it, veil) } }
            val veil = Paint()
        }.apply { orientation = LinearLayout.VERTICAL; setWillNotDraw(false)
            setPadding(px(16f), 0, px(16f), px(16f)); isClickable = true }
        /* the top: the bar to pull the card down by, the gear, and two tabs: the widget, the lyrics. Changing tab shows
           the other pane and the card's height glides to it (LayoutTransition), nothing jumps */
        val top = FrameLayout(this)
        top.addView(View(this).apply { background = GradientDrawable().apply { setColor(Wg.alpha(ink, .3f)); cornerRadius = 2 * d } },
            FrameLayout.LayoutParams(px(36f), px(4f), Gravity.CENTER_HORIZONTAL or Gravity.TOP).apply { topMargin = px(10f) })
        val tabs = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL
            background = GradientDrawable().apply { setColor(well); cornerRadius = 22 * d }; setPadding(px(3f), px(3f), px(3f), px(3f)) }
        val paneW = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        val paneL = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        val keys = mutableListOf<ImageView>()
        val show = { for ((i, k) in keys.withIndex()) { k.setColorFilter(if (tab == i) ink else muted)
                k.background = if (tab == i) GradientDrawable().apply { setColor(bg); cornerRadius = 19 * d } else null }
            paneW.visibility = if (tab == 0) View.VISIBLE else View.INVISIBLE; paneL.visibility = if (tab == 1) View.VISIBLE else View.INVISIBLE; card.invalidate() }
        for ((i, ic) in listOf(R.drawable.w_tab_widget, R.drawable.w_lyric).withIndex()) {
            val k = ImageView(this).apply { setImageResource(ic); setPadding(px(10f), px(8f), px(10f), px(8f))
                contentDescription = getString(if (i == 0) R.string.w_s_widget else R.string.w_s_lyric)
                setOnClickListener { if (tab != i) { it.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK); tab = i; show() } } }
            keys += k; tabs.addView(k, LinearLayout.LayoutParams(px(56f), px(38f)))
        }
        top.addView(tabs, FrameLayout.LayoutParams(-2, -2, Gravity.CENTER_HORIZONTAL or Gravity.BOTTOM))
        /* the app's g at the right: opens 薄g */
        top.addView(ImageView(this).apply { setImageResource(R.drawable.w_g); setPadding(px(9f), px(9f), px(9f), px(9f)); scaleType = ImageView.ScaleType.FIT_CENTER; contentDescription = getString(R.string.app_name)
            background = android.graphics.drawable.RippleDrawable(android.content.res.ColorStateList.valueOf(Wg.alpha(ink, .12f)), null, GradientDrawable().apply { setColor(-1); cornerRadius = 22 * d })
            setOnClickListener { v -> v.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)
                packageManager.getLaunchIntentForPackage(packageName)?.let { startActivity(it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }; finish() } },
            FrameLayout.LayoutParams(px(44f), px(44f), Gravity.END or Gravity.BOTTOM).apply { bottomMargin = (-3 * d).toInt() })
        card.addView(top, LinearLayout.LayoutParams(-1, px(72f)))
        pullDown(top, card)
        val panes = FrameLayout(this).apply { addView(paneW, FrameLayout.LayoutParams(-1, -2)); addView(paneL, FrameLayout.LayoutParams(-1, -2)) }
        show()
        val glide = { g: android.view.ViewGroup -> g.layoutTransition = android.animation.LayoutTransition().apply { enableTransitionType(android.animation.LayoutTransition.CHANGING); setDuration(220) } }
        glide(panes); glide(card)
        card.addView(panes, LinearLayout.LayoutParams(-1, -2).apply { topMargin = px(8f) })
        /* the widget's last error, if one came in the last two days (MusicWidget.fail): small, at the bottom, to send to us */
        getSharedPreferences("bgw", 0).let { p -> val e = p.getString("err", null)
            if (e != null && System.currentTimeMillis() - p.getLong("errAt", 0) < 2 * 86400_000L)
                card.addView(TextView(this).apply { text = e; setTextColor(muted); setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f); setTextIsSelectable(true) },
                    LinearLayout.LayoutParams(-1, -2).apply { topMargin = px(12f) }) }
        /* one choice: its picture, ringed in the accent when it's the one chosen (mark) */
        fun mark(v: View, on: Boolean) { v.background = if (on) GradientDrawable().apply { setStroke(px(2f), ac); cornerRadius = 8 * d } else null }
        fun choice(pic: View, w: Float, on: Boolean, desc: String, pick: () -> Unit) = FrameLayout(this).apply {
            contentDescription = desc; minimumWidth = px(44f); minimumHeight = px(44f)
            val ring = FrameLayout(context).apply { setPadding(px(4f), px(4f), px(4f), px(4f)); addView(pic, FrameLayout.LayoutParams(px(w), px(w))) }
            mark(ring, on); addView(ring, FrameLayout.LayoutParams(-2, -2, Gravity.CENTER))
            setOnClickListener { it.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK); pick() } }
        fun row() = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        fun add(r: LinearLayout, v: View) = r.addView(v, LinearLayout.LayoutParams(0, -2, 1f))
        fun paint(f: (Canvas, Float) -> Unit) = object : View(this) { override fun onDraw(c: Canvas) { f(c, width.toFloat()) } }

        /* a setting of a few stops: its icon on the left, a slider on the right */
        fun slider(icon: View, s: Steps) = row().apply { setPadding(px(4f), px(4f), 0, px(4f))
            addView(icon, LinearLayout.LayoutParams(px(28f), px(28f)).apply { marginEnd = px(4f) })
            addView(s, LinearLayout.LayoutParams(0, px(44f), 1f)) }

        /* the music app at the top left (the one playing, or the one play would start; Players), as in 薄g's player: a tap
           opens a row of the players to switch among (the favourites, or the phone's best), the gear at its end 薄g's
           favourite players. The widget's grey icon opens this with the row open */
        val pickRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER; visibility = View.GONE }
        val appKey = ImageView(this).apply { setPadding(px(9f), px(9f), px(9f), px(9f)); adjustViewBounds = false; scaleType = ImageView.ScaleType.FIT_CENTER
            background = android.graphics.drawable.RippleDrawable(android.content.res.ColorStateList.valueOf(Wg.alpha(ink, .12f)), null, GradientDrawable().apply { setColor(-1); cornerRadius = 22 * d }) }
        fun appPaint() { val pk = Players.shown(this)
            appKey.setImageBitmap(pk?.let { Players.icon(this, it, px(26f), false) }); appKey.contentDescription = pk?.let { Players.label(this, it) }
            appKey.visibility = if (pk == null) View.INVISIBLE else View.VISIBLE }
        fun pickFill() { pickRow.removeAllViews(); val cur = Players.shown(this)
            val l = Players.list(this).ifEmpty { listOfNotNull(Players.defaultApp(this)) }
            for (pkg in l) { val pic = ImageView(this).apply { setImageBitmap(Players.icon(this@WidgetSetup, pkg, px(26f), false)) }
                pickRow.addView(choice(pic, 26f, pkg == cur, Players.label(this, pkg)) {
                    if (pkg != Players.shown(this)) { Players.setLast(this, pkg); WidgetPlugin.playerChanged(pkg); MusicWidget.render(this, true) }
                    pickRow.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK); appPaint(); pickRow.visibility = View.GONE }) }
            pickRow.addView(ImageView(this).apply { setImageResource(R.drawable.w_set); setColorFilter(muted); setPadding(px(13f), px(13f), px(13f), px(13f))
                contentDescription = getString(R.string.w_players)
                setOnClickListener { startActivity(Intent(Intent.ACTION_VIEW, android.net.Uri.parse(getString(R.string.scheme) + "://localhost/players")).setPackage(packageName).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); finish() } },
                LinearLayout.LayoutParams(px(52f), px(52f))) }
        appKey.setOnClickListener { v -> v.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)
            if (pickRow.visibility == View.VISIBLE) pickRow.visibility = View.GONE else { pickFill(); pickRow.visibility = View.VISIBLE } }
        appPaint()
        top.addView(appKey, FrameLayout.LayoutParams(px(44f), px(44f), Gravity.START or Gravity.BOTTOM).apply { bottomMargin = (-3 * d).toInt() })
        card.addView(pickRow, 1, LinearLayout.LayoutParams(-1, -2).apply { topMargin = px(8f) })
        if (intent?.getBooleanExtra("pick", false) == true) { pickFill(); pickRow.visibility = View.VISIBLE }

        /* how see-through the widget is: a slider of four stops; while it moves the card here turns as see-through, then
           the cover style */
        paneW.addView(slider(paint { c, w -> Ico.opacity(c, w, muted, d) },
            Steps(this, Wg.BG_ALPHA.size, Wg.bgA(this), ac, well, d, getString(R.string.w_bgcol), { f -> card.see(f) }) { i -> Wg.setBgA(this, i); MusicWidget.render(this, true) }))
        val owned = Wg.owned(this)
        if (owned.size > 1) {
            val c = MusicWidget.controller(this); val m = c?.metadata
            val art = m?.let { it.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART) ?: it.getBitmap(MediaMetadata.METADATA_KEY_ART) }
            val key = MusicWidget.songKey(c); val cur = Wg.style(this); val look = Wg.coverLook(this)
            val names = mapOf("plain" to R.string.w_st_plain, "cd" to R.string.w_st_cd, "md" to R.string.w_st_md, "vinyl" to R.string.w_st_vinyl)
            val r = row().apply { setPadding(0, px(10f), 0, 0) }
            for (k in owned) {
                val iv = ImageView(this).apply { setImageBitmap(Covers.draw(this@WidgetSetup, k, art, px(80f), true, true, Wg.md(this@WidgetSetup, key), key, look)); scaleType = ImageView.ScaleType.FIT_CENTER }
                lateinit var ch: FrameLayout
                ch = choice(iv, 74f, k == cur, getString(names[k] ?: R.string.w_st_plain)) { Wg.setStyle(this, k); MusicWidget.render(this, true)
                    for (i in 0 until r.childCount) mark((r.getChildAt(i) as FrameLayout).getChildAt(0), r.getChildAt(i) === ch) }
                add(r, ch)
            }
            paneW.addView(r)
        }

        /* on the first page too, under the covers: the lyrics' preview, then colour, backing, size */
        val lyc = Wg.lyColor(this); val lyA = Wg.LY_BG[Wg.lyBg(this)]; val lyS = Wg.LY_SIZE[Wg.lySize(this)]
        val prev = FrameLayout(this).apply { setPadding(px(8f), px(10f), px(8f), px(10f)) }
        prev.addView(TextView(this).apply { text = getString(R.string.w_ly_sample); setTextColor(lyc); setTextSize(TypedValue.COMPLEX_UNIT_SP, lyS); paint.isFakeBoldText = true
            setShadowLayer(2 * d, 0f, d, Wg.lyShadow(lyc, .5f)); maxLines = 1
            background = GradientDrawable().apply { setColor(Wg.lyBack(lyc, lyA)); cornerRadius = 12 * d }
            setPadding(px(16f), px(2f), px(16f), px(2f)) }, FrameLayout.LayoutParams(-2, -2, Gravity.CENTER))
        /* as tall as the biggest size's line, so changing the size never moves the card */
        val fm = Paint().apply { textSize = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, Wg.LY_SIZE.last(), resources.displayMetrics) }.fontMetrics
        paneW.addView(prev, LinearLayout.LayoutParams(-1, (fm.descent - fm.ascent).toInt() + px(26f)).apply { topMargin = px(10f) }); hole = prev
        /* the grip, as over other apps, at the edge chosen (Wg.lySide): a tap on the preview's other half moves it there */
        /* the grip, as over other apps (its backing as dark as the words'), at the edge chosen (Wg.lySide): dragged
           across, or a tap on the preview's other half, moves it there */
        val pg = LyricOverlay.Grip(this, Wg.lySide(this) == 1, Wg.LY_BG[Wg.lyBg(this)], lyc)
        prev.clipToPadding = false; prev.clipChildren = false
        prev.addView(pg, FrameLayout.LayoutParams(px(22f), px(44f), Gravity.CENTER_VERTICAL or Gravity.START).apply { leftMargin = -prev.paddingLeft })
        val endX = { (prev.width - px(22f)).toFloat() }
        prev.post { if (Wg.lySide(this) == 1) pg.translationX = endX() }
        /* anywhere on the preview: a finger moving sideways carries the grip with it, and on letting go it settles on the
           nearer edge; a tap moves it to the half tapped */
        var downX = 0f; var t0 = 0f; var dragging = false
        prev.setOnTouchListener { v, e -> when (e.actionMasked) {
            android.view.MotionEvent.ACTION_DOWN -> { downX = e.x; t0 = pg.translationX; dragging = false; pg.animate().cancel() }
            android.view.MotionEvent.ACTION_MOVE -> { if (!dragging && Math.abs(e.x - downX) > px(8f)) { dragging = true; v.parent.requestDisallowInterceptTouchEvent(true) }
                if (dragging) pg.translationX = (t0 + e.x - downX).coerceIn(0f, endX()) }
            android.view.MotionEvent.ACTION_UP, android.view.MotionEvent.ACTION_CANCEL -> {
                val side = if (dragging) (if (pg.translationX + px(11f) > v.width / 2f) 1 else 0)
                    else if (e.actionMasked == android.view.MotionEvent.ACTION_UP) (if (downX > v.width / 2f) 1 else 0) else Wg.lySide(this)
                pg.right = side == 1
                pg.animate().translationX(if (side == 1) endX() else 0f).setDuration(220).start()
                if (side != Wg.lySide(this)) { Wg.setLySide(this, side); v.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK); LyricOverlay.restyle(this) }
                dragging = false } }
            true }
        /* colour, backing, size (the backing with the card's stops, Wg.OPAC); the preview follows the thumb, the lyrics take it when it settles */
        val prevT = prev.getChildAt(0) as TextView
        val face = { col: Int, bgI: Int, sz: Int -> val ink = Wg.lyColor(this, col); prevT.setTextColor(ink)
            prevT.setShadowLayer(2 * d, 0f, d, Wg.lyShadow(ink, .5f))
            (prevT.background as GradientDrawable).setColor(Wg.lyBack(ink, Wg.LY_BG[bgI]))
            pg.backing = Wg.LY_BG[bgI]; pg.ink = ink
            prevT.setTextSize(TypedValue.COMPLEX_UNIT_SP, Wg.LY_SIZE[sz]) }
        var col = Wg.lyCol(this); var bgI = Wg.lyBg(this); var sz = Wg.lySize(this)
        val colIco = paint { c, w -> Ico.colour(c, w, Wg.lyColor(this, col), muted, d, col == 4) }
        /* v: the stop to the value kept (the colours are shown in Wg.LY_ORDER) */
        fun ly(key: String, n: Int, at: Int, ico: View, desc: Int, v: (Int) -> Int = { it }, set: (Int) -> Unit) = paneW.addView(slider(ico,
            Steps(this, n, at, ac, well, d, getString(desc), { f -> set(v(Math.round(f))); face(col, bgI, sz); ico.invalidate() }) { i ->
                set(v(i)); Wg.setLy(this, key, v(i)); MusicWidget.render(this, true); LyricOverlay.restyle(this) }))
        ly("lyc", Wg.LY_ORDER.size, Wg.LY_ORDER.indexOf(col).coerceAtLeast(0), colIco, R.string.w_ly_col, { Wg.LY_ORDER[it] }) { col = it }
        ly("lyo", Wg.LY_BG.size, bgI, paint { c, w -> Ico.backing(c, w, muted, d) }, R.string.w_ly_bg) { bgI = it }
        ly("lys", Wg.LY_SIZE.size, sz, paint { c, w -> Ico.size(c, w, muted) }, R.string.w_ly_size) { sz = it }

        /* the lyric servers, as in the app (Settings › Lyrics): a grip to drag them into the order they're asked in, the
           name and what songs it knows best, a switch; at least one stays on */
        val src = Wg.lySrc(this); val on = src.on.toMutableList()
        val names = mapOf("lrclib" to R.string.w_src_lrclib, "netease" to R.string.w_src_netease, "qq" to R.string.w_src_qq,
            "kugou" to R.string.w_src_kugou, "migu" to R.string.w_src_migu, "ovh" to R.string.w_src_ovh)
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
                addView(TextView(context).apply { text = getString(names[id] ?: R.string.w_src_lrclib); setTextColor(ink); setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f); maxLines = 1 }) },
                LinearLayout.LayoutParams(0, -2, 1f))
            lateinit var tg: Toggle
            tg = Toggle(this, id in on, ac, well, d, getString(names[id] ?: R.string.w_src_lrclib)) { v ->
                if (v) { if (id !in on) on += id } else on.remove(id)
                /* the last one on springs back on */
                if (on.isEmpty()) { on += id; tg.performHapticFeedback(HapticFeedbackConstants.REJECT); tg.flip(); return@Toggle }
                save(Wg.lySrc(this).ord) }
            r.addView(tg, LinearLayout.LayoutParams(px(56f), px(44f)))
            list.addView(r, LinearLayout.LayoutParams(-1, rowH))
            dragBy(grip, r, list, rowH) { order -> save(order) }
        }
        paneL.addView(list)

        /* the song playing: whose lyrics are in use (artist, server). The song opens everything the servers list for it,
           to choose by hand (kept as a pick, the page told); the round key looks it up again */
        val mc = MusicWidget.controller(this); val mm = mc?.metadata; val sKey = MusicWidget.songKey(mc); val sTitle = MusicWidget.title(mm)
        if (sTitle != null) {
            val sArtist = MusicWidget.artist(mm) ?: ""; val sDur = mm?.getLong(MediaMetadata.METADATA_KEY_DURATION) ?: 0L
            val srcName = { id: String -> names[id]?.let { getString(it) } ?: id }
            val ok = { v: View -> v.performHapticFeedback(if (android.os.Build.VERSION.SDK_INT >= 30) HapticFeedbackConstants.CONFIRM else HapticFeedbackConstants.CLOCK_TICK) }
            val nope = { v: View -> v.performHapticFeedback(if (android.os.Build.VERSION.SDK_INT >= 30) HapticFeedbackConstants.REJECT else HapticFeedbackConstants.LONG_PRESS)
                android.animation.ObjectAnimator.ofFloat(v, "translationX", 0f, 8 * d, -6 * d, 4 * d, 0f).setDuration(280).start() }
            fun line(t: String, big: Boolean) = TextView(this).apply { text = t; setTextColor(if (big) ink else muted); maxLines = 1
                ellipsize = android.text.TextUtils.TruncateAt.END; setTextSize(TypedValue.COMPLEX_UNIT_SP, if (big) 15f else 12f) }
            val press = { android.graphics.drawable.RippleDrawable(android.content.res.ColorStateList.valueOf(Wg.alpha(ink, .12f)), null,
                GradientDrawable().apply { setColor(-1); cornerRadius = 14 * d }) }
            val sub = line("", false)
            fun subPaint() { val r = LyricOverlay.meta[sKey]
                sub.text = if (r != null) listOf(r.ar, srcName(r.src)).filter { it.isNotEmpty() }.joinToString(" · ")
                    else if (LyricOverlay.known(sKey) && LyricOverlay.lines(sKey) == null) getString(R.string.w_ly_none) else ""
                sub.visibility = if (sub.text.isEmpty()) View.GONE else View.VISIBLE }
            subPaint()
            var open = false
            val chev = paint { c, w -> val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = muted; style = Paint.Style.STROKE; strokeWidth = 1.8f * d; strokeCap = Paint.Cap.ROUND; strokeJoin = Paint.Join.ROUND }
                c.drawPath(android.graphics.Path().apply { moveTo(w * .3f, w * .42f); lineTo(w * .5f, w * .62f); lineTo(w * .7f, w * .42f) }, p) }
            val song = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
                setPadding(px(8f), px(6f), px(4f), px(6f)); background = press(); contentDescription = getString(R.string.w_ly_pick)
                addView(LinearLayout(context).apply { orientation = LinearLayout.VERTICAL; addView(line(sTitle, true)); addView(sub) }, LinearLayout.LayoutParams(0, -2, 1f))
                addView(chev, LinearLayout.LayoutParams(px(24f), px(24f))) }
            val again = paint { c, w -> val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = ink; style = Paint.Style.STROKE; strokeWidth = 1.8f * d; strokeCap = Paint.Cap.ROUND }
                val r = w * .2f; val o = RectF(w / 2 - r, w / 2 - r, w / 2 + r, w / 2 + r); c.drawArc(o, -60f, 300f, false, p)
                val a = Math.toRadians(-60.0); val x = (w / 2 + r * Math.cos(a)).toFloat(); val y = (w / 2 + r * Math.sin(a)).toFloat()
                p.style = Paint.Style.FILL; c.drawPath(android.graphics.Path().apply { moveTo(x + 3.2f * d, y - 1.6f * d); lineTo(x - 2.2f * d, y - 3.4f * d); lineTo(x + .4f * d, y + 3f * d); close() }, p) }
            again.background = press(); again.isClickable = true; again.contentDescription = getString(R.string.w_ly_again)
            val foot = row().apply { setPadding(0, px(12f), 0, 0) }
            foot.addView(song, LinearLayout.LayoutParams(0, -2, 1f)); foot.addView(again, LinearLayout.LayoutParams(px(44f), px(44f)).apply { marginStart = px(4f) })
            paneL.addView(foot)
            if (find) { findAt = foot; song.post { if (!open) song.performClick() } }
            /* what the servers have for it: rows the size of a row pulse while they're asked, so nothing jumps */
            val box = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }; glide(box)
            paneL.addView(box)
            var cands: List<Lyrics.Cand>? = null; var asking = false
            fun rows() { box.removeAllViews(); val cs = cands ?: return; val cur = LyricOverlay.meta[sKey]
                if (cs.isEmpty()) { box.addView(line(getString(R.string.w_ly_none), false).apply { setPadding(px(8f), px(12f), px(8f), px(12f)) }); return }
                for (c in cs) { val inUse = cur != null && cur.src == c.src && cur.cid == c.id
                    val r = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; background = press()
                        setPadding(px(8f), px(6f), px(8f), px(6f)); minimumHeight = px(52f)
                        val meta = listOf(c.artists.filter { it.isNotEmpty() }.joinToString(" / ").ifEmpty { getString(R.string.w_ly_unknown) },
                            if (c.dur > 0) "%d:%02d".format(c.dur / 60000, c.dur / 1000 % 60) else "", srcName(c.src)).filter { it.isNotEmpty() }.joinToString(" · ")
                        addView(LinearLayout(context).apply { orientation = LinearLayout.VERTICAL; addView(line(c.name, true)); addView(line(meta, false)) }, LinearLayout.LayoutParams(0, -2, 1f))
                        if (inUse) addView(paint { cv, w -> val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = ac; style = Paint.Style.STROKE; strokeWidth = 2.2f * d; strokeCap = Paint.Cap.ROUND; strokeJoin = Paint.Join.ROUND }
                            cv.drawPath(android.graphics.Path().apply { moveTo(w * .25f, w * .52f); lineTo(w * .43f, w * .7f); lineTo(w * .76f, w * .32f) }, p) }, LinearLayout.LayoutParams(px(24f), px(24f))) }
                    var busy = false
                    r.setOnClickListener { v -> if (busy) return@setOnClickListener; busy = true; v.alpha = .5f; v.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)
                        Thread { val ls = runCatching { c.get() }.getOrNull()
                            runOnUiThread { if (isDestroyed) return@runOnUiThread; busy = false; v.alpha = 1f
                                if (ls != null && ls.size > 2) { val res = Lyrics.Res(ls, c.src, c.id, c.name, c.artists.filter { it.isNotEmpty() }.joinToString(" / "))
                                    Lyrics.setPick(this, sKey, res); LyricOverlay.put(sKey, res); WidgetPlugin.lyPicked(sKey, res); ok(v); subPaint(); rows() }
                                else nope(v) } }.start() }
                    box.addView(r, LinearLayout.LayoutParams(-1, -2)) } }
            fun load() { if (asking) return; asking = true; cands = null; box.removeAllViews()
                repeat(3) { box.addView(View(this).apply { background = GradientDrawable().apply { setColor(well); cornerRadius = 14 * d }
                    android.animation.ObjectAnimator.ofFloat(this, "alpha", 1f, .4f).apply { duration = 700; repeatMode = android.animation.ValueAnimator.REVERSE; repeatCount = -1; start() } },
                    LinearLayout.LayoutParams(-1, px(48f)).apply { topMargin = px(6f) }) }
                Thread { val cs = runCatching { Lyrics.cands(sTitle, sArtist, sDur) }.getOrDefault(emptyList())
                    runOnUiThread { if (isDestroyed) return@runOnUiThread; asking = false; cands = cs; if (open) rows() } }.start() }
            song.setOnClickListener { v -> open = !open; v.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK); chev.animate().rotation(if (open) 180f else 0f).setDuration(180).start()
                if (!open) box.removeAllViews() else if (cands != null) rows() else load() }
            var spin: android.animation.ObjectAnimator? = null
            again.setOnClickListener { v -> if (spin != null) return@setOnClickListener; v.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)
                spin = android.animation.ObjectAnimator.ofFloat(v, "rotation", 0f, 360f).apply { duration = 900; repeatCount = -1; interpolator = android.view.animation.LinearInterpolator(); start() }
                Lyrics.setPick(this, sKey, null as Lyrics.Res?); LyricOverlay.forget(sKey); WidgetPlugin.lyPicked(sKey, null); subPaint()
                Thread { val r = runCatching { Lyrics.find(this, sTitle, sArtist, sDur) }.getOrNull()
                    runOnUiThread { if (isDestroyed) return@runOnUiThread; spin?.cancel(); spin = null; v.rotation = 0f
                        LyricOverlay.put(sKey, r); subPaint(); if (open) rows(); if (r != null) ok(v) else nope(v) } }.start() }
        }

        val scroll = ScrollView(this).apply { isVerticalScrollBarEnabled = false; addView(card) }
        findAt?.let { f -> scroll.postDelayed({ var y = 0; var v: View? = f; while (v != null && v !== card) { y += v.top; v = v.parent as? View }
            scroll.smoothScrollTo(0, y - px(12f)) }, 250) }
        find = false; findAt = null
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
             desc: String, private val done: (Boolean) -> Unit) : View(ctx) {
    private var t = if (on) 1f else 0f
    private val p = Paint(Paint.ANTI_ALIAS_FLAG)
    init { isClickable = true; contentDescription = desc }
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
            desc: String, private val slide: (Float) -> Unit = {}, private val done: (Int) -> Unit) : View(ctx) {
    private var pos = at.toFloat()
    private val p = Paint(Paint.ANTI_ALIAS_FLAG)
    init { isClickable = true; contentDescription = desc }
    private fun xOf(f: Float) = paddingL + (width - 2 * paddingL) * f / (n - 1)
    private val paddingL get() = 14 * d
    override fun onDraw(c: Canvas) { val y = height / 2f; val h = 6 * d
        p.color = well; c.drawRoundRect(RectF(paddingL, y - h / 2, width - paddingL, y + h / 2), h / 2, h / 2, p)
        p.color = ac; c.drawRoundRect(RectF(paddingL, y - h / 2, xOf(pos), y + h / 2), h / 2, h / 2, p)
        for (i in 0 until n) { p.color = if (i <= pos + .01f) ac else well; c.drawCircle(xOf(i.toFloat()), y, 5 * d, p) }
        p.color = 0xFFFFFFFF.toInt(); p.setShadowLayer(2 * d, 0f, d, 0x40000000); c.drawCircle(xOf(pos), y, 12 * d, p); p.clearShadowLayer() }
    private fun fOf(x: Float) = ((x - paddingL) / (width - 2 * paddingL) * (n - 1)).coerceIn(0f, (n - 1).toFloat())
    override fun onTouchEvent(e: android.view.MotionEvent): Boolean { when (e.actionMasked) {
        android.view.MotionEvent.ACTION_DOWN -> { parent?.requestDisallowInterceptTouchEvent(true); pos = fOf(e.x); slide(pos); invalidate() }
        android.view.MotionEvent.ACTION_MOVE -> { val f = fOf(e.x); if (Math.round(f) != Math.round(pos)) performHapticFeedback(android.view.HapticFeedbackConstants.CLOCK_TICK); pos = f; slide(pos); invalidate() }
        android.view.MotionEvent.ACTION_UP, android.view.MotionEvent.ACTION_CANCEL -> { val to = Math.round(pos)
            android.animation.ValueAnimator.ofFloat(pos, to.toFloat()).apply { duration = 140; addUpdateListener { pos = it.animatedValue as Float; slide(pos); invalidate() }; start() }
            if (to != at) { at = to; done(to) } } }
        return true }
}

/* the settings' small icons, drawn in the ink (w: the icon's size) */
object Ico {
    private fun pen(c: Int, d: Float) = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = c; style = Paint.Style.STROKE; strokeWidth = 1.6f * d; strokeJoin = Paint.Join.ROUND }
    /* see-through: two circles overlapping, the upper left solid, the lower right faint, where they meet stripes of both
       (cx, cy, r: the box they fit in) */
    fun half(c: Canvas, cx: Float, cy: Float, r: Float, ink: Int, d: Float) {
        val q = r * .62f; val o = r - q
        val a = android.graphics.Path().apply { addCircle(cx - o, cy - o, q, android.graphics.Path.Direction.CW) }
        val b = android.graphics.Path().apply { addCircle(cx + o, cy + o, q, android.graphics.Path.Direction.CW) }
        val p = Paint(Paint.ANTI_ALIAS_FLAG)
        c.drawPath(b, p.apply { color = Wg.alpha(ink, .32f) })
        c.drawPath(a, p.apply { color = ink })
        val l = c.save(); c.clipPath(a); c.clipPath(b)
        c.drawPath(a, p.apply { color = Wg.alpha(ink, .55f) })
        val sw = q * .22f; p.color = ink; p.strokeWidth = sw; p.style = Paint.Style.STROKE
        var k = -2 * r; while (k < 2 * r) { c.drawLine(cx + k - r, cy - r, cx + k + r, cy + r, p); k += sw * 2 }
        c.restoreToCount(l) }
    /* every icon in the column spans the same width, from L to 1 - L, so their left edges line up */
    private const val L = .12f
    fun opacity(c: Canvas, w: Float, ink: Int, d: Float) = half(c, w / 2, w / 2, w * (.5f - L), ink, d)
    /* a dot in the colour chosen, ringed */
    fun colour(c: Canvas, w: Float, col: Int, ink: Int, d: Float, auto: Boolean = false) { val r = w * (.5f - L)
        c.drawCircle(w / 2, w / 2, r, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = if (auto) 0xFFFFFFFF.toInt() else col })
        /* following light and dark: half white, half black */
        if (auto) c.drawArc(RectF(w / 2 - r, w / 2 - r, w / 2 + r, w / 2 + r), 90f, 180f, true, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0xFF1C1C1E.toInt() })
        c.drawCircle(w / 2, w / 2, r, pen(Wg.alpha(ink, .5f), d)) }
    /* the see-through circle with a small Aa over the lower left, cut clear around the letters: how strong behind the words */
    fun backing(c: Canvas, w: Float, ink: Int, d: Float) { val l = c.saveLayer(0f, 0f, w, w, null)
        half(c, w * (1 - L - .32f), w * .4f, w * .32f, ink, d)
        val t = Paint(Paint.ANTI_ALIAS_FLAG).apply { textSize = w * .34f; textAlign = Paint.Align.LEFT; isFakeBoldText = true }
        val base = w - t.fontMetrics.descent - w * .04f
        c.drawText("Aa", w * L, base, Paint(t).apply { style = Paint.Style.STROKE; strokeWidth = 2.6f * d; strokeJoin = Paint.Join.ROUND
            xfermode = android.graphics.PorterDuffXfermode(android.graphics.PorterDuff.Mode.CLEAR) })
        c.drawText("Aa", w * L, base, t.apply { color = ink }); c.restoreToCount(l) }
    /* Aa: the words' size */
    fun size(c: Canvas, w: Float, ink: Int) = aa(c, w * L, w * .5f, w * .72f, w * .5f, ink)
    private fun aa(c: Canvas, cx: Float, @Suppress("UNUSED_PARAMETER") cy: Float, base: Float, sz: Float, ink: Int) { val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = ink; textSize = sz; textAlign = Paint.Align.LEFT }
        c.drawText("Aa", cx, base, p) }
}
