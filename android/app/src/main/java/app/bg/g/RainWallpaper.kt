package app.bg.g

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Rect
import android.graphics.Shader
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.service.wallpaper.WallpaperService
import android.view.SurfaceHolder

/* mFlow's live wallpaper: the user's photo (chosen in the app, kept as files/mf_wall.jpg; a night-blue gradient
   without one) behind a pane of glass with the weather on it (Glass: the city's rain or snow, or always). Drawn about
   30 times a second while something runs down the glass, a few times a second while beads only sit and land, once
   with no weather; nothing while the home screen isn't showing */
class RainWallpaper : WallpaperService() {
    override fun onCreateEngine(): Engine = E()
    inner class E : Engine() {
        private val main = Handler(Looper.getMainLooper())
        private val glass = Glass(resources.displayMetrics.density)
        private var shown = false; private var w = 0; private var h = 0; private var last = 0L
        private var photo: Bitmap? = null; private var photoAt = -1L
        private val bp = Paint(Paint.FILTER_BITMAP_FLAG); private val gp = Paint()
        private val frame = Runnable { draw() }
        override fun onSurfaceChanged(holder: SurfaceHolder?, format: Int, width: Int, height: Int) { w = width; h = height; glass.size(w, h); photoAt = -1; draw() }
        override fun onVisibilityChanged(visible: Boolean) { shown = visible; main.removeCallbacks(frame); if (visible) { last = SystemClock.uptimeMillis(); draw() } }
        override fun onSurfaceDestroyed(holder: SurfaceHolder?) { shown = false; main.removeCallbacks(frame) }
        private fun bg(): Bitmap? { val f = java.io.File(filesDir, "mf_wall.jpg"); val m = if (f.exists()) f.lastModified() else 0L
            if (m != photoAt) { photoAt = m; photo?.recycle(); photo = if (m > 0) runCatching { BitmapFactory.decodeFile(f.path) }.getOrNull() else null }
            return photo }
        private fun draw() { main.removeCallbacks(frame); if (w == 0) return
            val (fx, lv) = Glass.now(this@RainWallpaper); glass.dark = Wg.night(this@RainWallpaper); glass.set(fx, lv)
            val now = SystemClock.uptimeMillis(); glass.step((now - last) / 1000f); last = now
            val c: Canvas = runCatching { surfaceHolder.lockHardwareCanvas() }.getOrNull() ?: runCatching { surfaceHolder.lockCanvas() }.getOrNull() ?: return
            try { val b = bg()
                if (b != null) { val s = maxOf(w / b.width.toFloat(), h / b.height.toFloat()); val sw = (w / s).toInt(); val sh = (h / s).toInt()
                    val x = (b.width - sw) / 2; val y = (b.height - sh) / 2; c.drawBitmap(b, Rect(x, y, x + sw, y + sh), Rect(0, 0, w, h), bp) }
                else { gp.shader = LinearGradient(0f, 0f, w.toFloat(), h.toFloat(), 0xFF1B2340.toInt(), 0xFF0E5E6F.toInt(), Shader.TileMode.CLAMP); c.drawRect(0f, 0f, w.toFloat(), h.toFloat(), gp) }
                glass.draw(c) } finally { runCatching { surfaceHolder.unlockCanvasAndPost(c) } }
            if (shown && fx != "none") main.postDelayed(frame, if (glass.moving()) 33L else 250L)
            else if (shown) main.postDelayed(frame, 60_000L) }
    }
}
