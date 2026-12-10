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

/* The music widget's settings, also those of the lyrics over other apps (long-press the widget › settings, when it's
   added, or a tap on the lyrics' grip). A card in the widget's own colours: the widget's colours (the wallpaper's or
   plain light / dark), its cover style (the song playing drawn in each one owned), and the lyrics' colour, backing and
   size over a preview. What's chosen is marked by a short bar in the accent; a tap applies it at once, a tap outside
   closes */
class WidgetSetup : Activity() {
    private var d = 1f
    private lateinit var root: FrameLayout

    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        val id = intent?.extras?.getInt(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID) ?: AppWidgetManager.INVALID_APPWIDGET_ID
        setResult(RESULT_OK, Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id))
        d = resources.displayMetrics.density
        root = FrameLayout(this).apply { setBackgroundColor(0x66000000); setOnClickListener { finish() } }
        setContentView(root); draw()
    }

    private fun px(v: Float) = (v * d).toInt()
    private fun changed() { MusicWidget.render(this, true); LyricOverlay.restyle(this); draw() }

    private fun draw() {
        val pl = Wg.pal(this); val bg = getColor(pl.bg); val well = getColor(pl.well); val ink = getColor(pl.ink); val muted = getColor(pl.muted)
        val ac = if (Wg.dev(this)) getColor(R.color.w_ac) else Wg.look(this).ac
        val card = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL
            setPadding(px(16f), px(8f), px(16f), px(16f))
            background = GradientDrawable().apply { setColor(bg); cornerRadius = 24 * d }; isClickable = true }
        fun label(res: Int) = TextView(this).apply { text = getString(res); setTextColor(muted); setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
            paint.isFakeBoldText = true; setPadding(px(4f), px(12f), 0, px(8f)) }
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
        card.addView(label(R.string.w_s_widget))
        val cols = row()
        val dyn = if (android.os.Build.VERSION.SDK_INT >= 31) intArrayOf(getColor(android.R.color.system_accent2_100), getColor(android.R.color.system_accent2_700))
            else intArrayOf(getColor(R.color.wp_bg), 0xFF1C1C1E.toInt())
        for ((on, txt) in listOf(true to R.string.w_dev, false to R.string.w_plain)) {
            val pic = paint { c, w -> val p = Paint(Paint.ANTI_ALIAS_FLAG); val r = RectF(w * .06f, w * .06f, w * .94f, w * .94f)
                if (on) { p.color = dyn[0]; c.drawArc(r, 90f, 180f, true, p); p.color = dyn[1]; c.drawArc(r, 270f, 180f, true, p) }
                else { p.color = 0xFFF2F2F5.toInt(); c.drawArc(r, 90f, 180f, true, p); p.color = 0xFF1C1C1E.toInt(); c.drawArc(r, 270f, 180f, true, p) }
                p.style = Paint.Style.STROKE; p.strokeWidth = d; p.color = Wg.alpha(ink, .25f); c.drawOval(r, p) }
            val box = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER_HORIZONTAL
                addView(choice(pic, 40f, Wg.dev(this@WidgetSetup) == on, getString(txt)) { Wg.setDev(this@WidgetSetup, on); changed() })
                addView(TextView(context).apply { text = getString(txt); setTextColor(ink); setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f); gravity = Gravity.CENTER; maxLines = 1 }) }
            add(cols, box)
        }
        card.addView(cols)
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
            card.addView(r)
        }

        /* the lyrics: a preview, then colour, backing, size */
        card.addView(label(R.string.w_s_lyric))
        val lyc = Wg.lyColor(this); val lyA = Wg.LY_BG[Wg.lyBg(this)]; val lyS = Wg.LY_SIZE[Wg.lySize(this)]
        val prev = FrameLayout(this).apply { background = GradientDrawable(GradientDrawable.Orientation.TL_BR, intArrayOf(0xFF8A9BB0.toInt(), 0xFFD9C9A8.toInt(), 0xFF4A5A6E.toInt())).apply { cornerRadius = 16 * d }
            setPadding(px(8f), px(14f), px(8f), px(14f)) }
        prev.addView(TextView(this).apply { text = getString(R.string.w_ly_sample); setTextColor(lyc); setTextSize(TypedValue.COMPLEX_UNIT_SP, lyS); paint.isFakeBoldText = true
            setShadowLayer(2 * d, 0f, d, 0x80000000.toInt()); maxLines = 1
            background = GradientDrawable().apply { setColor(((lyA * 255).toInt()) shl 24); cornerRadius = 12 * d }
            setPadding(px(16f), px(2f), px(16f), px(2f)) }, FrameLayout.LayoutParams(-2, -2, Gravity.CENTER))
        card.addView(prev, LinearLayout.LayoutParams(-1, px(84f)))
        val rc = row().apply { setPadding(0, px(10f), 0, 0); contentDescription = getString(R.string.w_ly_col) }
        for (i in Wg.LY_COL.indices) { val cc = Wg.lyColor(this, i)
            val pic = paint { c, w -> val p = Paint(Paint.ANTI_ALIAS_FLAG); p.color = cc; c.drawCircle(w / 2, w / 2, w * .42f, p)
                p.style = Paint.Style.STROKE; p.strokeWidth = d; p.color = Wg.alpha(ink, .3f); c.drawCircle(w / 2, w / 2, w * .42f, p) }
            add(rc, choice(pic, 32f, i == Wg.lyCol(this), getString(R.string.w_ly_col)) { Wg.setLy(this, "lyc", i); changed() }) }
        card.addView(rc)
        val rb = row().apply { contentDescription = getString(R.string.w_ly_bg) }
        for (i in Wg.LY_BG.indices) { val a = Wg.LY_BG[i]
            val pic = paint { c, w -> val p = Paint(Paint.ANTI_ALIAS_FLAG); val r = RectF(0f, w * .2f, w, w * .8f)
                p.shader = android.graphics.LinearGradient(0f, 0f, w, w, 0xFF8A9BB0.toInt(), 0xFFD9C9A8.toInt(), android.graphics.Shader.TileMode.CLAMP)
                c.drawRoundRect(r, w * .3f, w * .3f, p); p.shader = null; p.color = ((a * 255).toInt()) shl 24; c.drawRoundRect(r, w * .3f, w * .3f, p)
                p.color = 0xFFFFFFFF.toInt(); p.textSize = w * .3f; p.isFakeBoldText = true; p.textAlign = Paint.Align.CENTER; c.drawText("Aa", w / 2, w * .6f, p) }
            add(rb, choice(pic, 40f, i == Wg.lyBg(this), getString(R.string.w_ly_bg)) { Wg.setLy(this, "lyb", i); changed() }) }
        card.addView(rb)
        val rs = row().apply { contentDescription = getString(R.string.w_ly_size) }
        for (i in Wg.LY_SIZE.indices) { val f = .3f + i * .14f
            val pic = paint { c, w -> val p = Paint(Paint.ANTI_ALIAS_FLAG); p.color = ink; p.textSize = w * f; p.isFakeBoldText = true; p.textAlign = Paint.Align.CENTER
                c.drawText("A", w / 2, w / 2 + p.textSize * .36f, p) }
            add(rs, choice(pic, 40f, i == Wg.lySize(this), getString(R.string.w_ly_size)) { Wg.setLy(this, "lys", i); changed() }) }
        card.addView(rs)

        val scroll = ScrollView(this).apply { isVerticalScrollBarEnabled = false; addView(card) }
        val y = (root.getChildAt(0) as? ScrollView)?.scrollY ?: 0
        root.removeAllViews()
        root.addView(scroll, FrameLayout.LayoutParams(-1, -2, Gravity.BOTTOM).apply { setMargins(px(12f), px(12f), px(12f), px(16f)) })
        scroll.post { scroll.scrollTo(0, y) }
    }
}
