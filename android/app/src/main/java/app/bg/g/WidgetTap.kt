package app.bg.g

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.view.HapticFeedbackConstants
import android.view.MotionEvent

/* The widget's taps that need more than a broadcast, on an invisible screen of their own (opening the app or the
   system settings from one is always allowed). "art": one tap opens 薄g's player a moment later; a second tap within
   that moment (on the widget again, or on this screen, which is over it) likes the song instead, or takes the like
   back. "lyric": the lyrics over other apps on or off; the first time, the system's "display over other apps" page */
class WidgetTap : Activity() {
    private val h = Handler(Looper.getMainLooper())
    private var pending: Runnable? = null

    override fun onCreate(b: Bundle?) { super.onCreate(b); overridePendingTransition(0, 0); handle(intent) }
    override fun onNewIntent(i: Intent) { super.onNewIntent(i); handle(i) }
    override fun onTouchEvent(e: MotionEvent): Boolean {
        if (e.actionMasked == MotionEvent.ACTION_DOWN) { if (pending != null) like() else done() }
        return true }

    private fun handle(i: Intent?) { when (i?.action) {
        "art" -> if (pending != null) like() else { val r = Runnable { pending = null
                runCatching { startActivity(MusicWidget.openIntent(this).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }; done() }
            pending = r; h.postDelayed(r, 320) }
        "lyric" -> { val on = Wg.lysub(this) != true; Wg.setLysub(this, on)
            if (on && !Settings.canDrawOverlays(this)) runCatching {
                startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:$packageName")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
            WidgetPlugin.lysubChanged(on); MusicWidget.render(this, true); done() }
        else -> done() } }

    private fun like() {
        pending?.let { h.removeCallbacks(it) }; pending = null
        val c = MusicWidget.controller(this); val f = c?.let { Fav.of(it) }
        if (c != null && f != null) { val key = MusicWidget.songKey(c); val on = !(Wg.liked(key, f.on) ?: false)
            runCatching { Fav.set(c, f, on) }; Wg.liking(key, on)
            window.decorView.performHapticFeedback(if (on) HapticFeedbackConstants.CONFIRM else HapticFeedbackConstants.CLOCK_TICK)
            MusicWidget.render(this, true)
            /* the player says what it did a moment later: drawn again then */
            h.postDelayed({ MusicWidget.render(applicationContext, true) }, 1500) }
        done() }
    private fun done() { if (!isFinishing) { finish(); overridePendingTransition(0, 0) } }
}
