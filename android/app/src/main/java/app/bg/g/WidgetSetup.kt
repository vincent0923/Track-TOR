package app.bg.g

import android.app.Activity
import android.appwidget.AppWidgetManager
import android.content.Intent
import android.graphics.drawable.GradientDrawable
import android.media.MediaMetadata
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout

/* The widget's settings (long-press the widget › settings, or when it's added): its cover style, shown as the song
   playing drawn in each style, the one in use underlined in the accent. The plain cover always, MD, CD and vinyl once
   they're bought in the app. A tap picks it and closes; a tap outside just closes */
class WidgetSetup : Activity() {
    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        val id = intent?.extras?.getInt(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID) ?: AppWidgetManager.INVALID_APPWIDGET_ID
        setResult(RESULT_OK, Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id))
        val d = resources.displayMetrics.density; val look = Wg.look(this)
        val c = MusicWidget.controller(this); val m = c?.metadata
        val art = m?.let { it.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART) ?: it.getBitmap(MediaMetadata.METADATA_KEY_ART) }
        val key = MusicWidget.songKey(c); val cur = Wg.style(this)
        val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER
            setPadding((16 * d).toInt(), (20 * d).toInt(), (16 * d).toInt(), (16 * d).toInt())
            background = GradientDrawable().apply { setColor(look.bg); cornerRadius = 24 * d }
            isClickable = true }
        val names = mapOf("plain" to R.string.w_st_plain, "cd" to R.string.w_st_cd, "md" to R.string.w_st_md, "vinyl" to R.string.w_st_vinyl)
        for (k in Wg.owned(this)) {
            val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER_HORIZONTAL
                setPadding((6 * d).toInt(), 0, (6 * d).toInt(), 0) }
            val iv = ImageView(this).apply { setImageBitmap(Covers.draw(this@WidgetSetup, k, art, (72 * d).toInt(), true, true, Wg.md(this@WidgetSetup, key), key, false, look))
                adjustViewBounds = true; contentDescription = getString(names[k] ?: R.string.w_st_plain)
                minimumWidth = (48 * d).toInt(); minimumHeight = (48 * d).toInt() }
            col.addView(iv, LinearLayout.LayoutParams((72 * d).toInt(), (72 * d).toInt()))
            col.addView(View(this).apply { background = GradientDrawable().apply { setColor(if (k == cur) look.ac else 0); cornerRadius = 2 * d } },
                LinearLayout.LayoutParams((28 * d).toInt(), (4 * d).toInt()).apply { topMargin = (10 * d).toInt() })
            col.setOnClickListener { it.performHapticFeedback(android.view.HapticFeedbackConstants.CLOCK_TICK)
                Wg.setStyle(this, k); MusicWidget.render(this, true); finish() }
            row.addView(col)
        }
        val root = FrameLayout(this).apply { setBackgroundColor(0x66000000); setOnClickListener { finish() } }
        root.addView(row, FrameLayout.LayoutParams(FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.CENTER))
        setContentView(root)
    }
}
