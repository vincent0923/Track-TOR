package app.bg.g

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Canvas
import android.graphics.PixelFormat
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.provider.Settings
import android.view.View
import android.view.WindowManager

/* mFlow's glass over every app (Glass on a see-through window the size of the screen that takes no touches), shown
   when the user put the glass there (Glass.place "over"), there's weather to show and 薄g may draw over other apps.
   About 30 frames a second while beads run, four while they only sit and land; nothing with the screen off (looked at
   again every two seconds) */
@SuppressLint("StaticFieldLeak")
object RainOverlay {
    private val main = Handler(Looper.getMainLooper())
    private var view: GlassView? = null

    fun sync(ctx: Context) { main.post { val c = ctx.applicationContext
        val want = Glass.place(c) == "over" && Glass.now(c).first != "none" && Settings.canDrawOverlays(c)
        if (want && view == null) show(c) else if (!want && view != null) hide(c) } }
    private fun wm(c: Context) = c.getSystemService(WindowManager::class.java)
    private fun show(c: Context) { val v = GlassView(c)
        val p = WindowManager.LayoutParams(-1, -1, WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN, PixelFormat.TRANSLUCENT)
        if (android.os.Build.VERSION.SDK_INT >= 28) p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        /* Android 12 on: a window that takes no touches must stay see-through enough for touches to pass it */
        if (android.os.Build.VERSION.SDK_INT >= 31) p.alpha = .8f
        runCatching { wm(c).addView(v, p); view = v } }
    private fun hide(c: Context) { view?.let { it.stop(); runCatching { wm(c).removeView(it) } }; view = null }

    private class GlassView(c: Context) : View(c) {
        private val glass = Glass(resources.displayMetrics.density); private var last = SystemClock.uptimeMillis(); private var on = true
        private val tick = Runnable { invalidate() }
        fun stop() { on = false; removeCallbacks(tick) }
        override fun onSizeChanged(w: Int, h: Int, ow: Int, oh: Int) { glass.size(w, h) }
        override fun onDraw(cv: Canvas) { if (!on) return
            val c = context
            if (!c.getSystemService(android.os.PowerManager::class.java).isInteractive) { last = SystemClock.uptimeMillis(); postDelayed(tick, 2000); return }
            val (fx, lv) = Glass.now(c); glass.dark = Wg.night(c); glass.set(fx, lv)
            if (fx == "none") { sync(c); return }
            val now = SystemClock.uptimeMillis(); glass.step((now - last) / 1000f); last = now
            glass.draw(cv); postDelayed(tick, if (glass.moving()) 33L else 250L) }
    }
}
