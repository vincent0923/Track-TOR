package app.bg.g

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.provider.Settings

/* The widget's lyrics key, on an invisible screen of its own (opening the system settings from one is always allowed):
   the lyrics over other apps on or off; the first time, the system's "display over other apps" page. And, until 薄g
   may see what's playing, a tap on the widget opens the notification access page */
class WidgetTap : Activity() {
    override fun onCreate(b: Bundle?) { super.onCreate(b); overridePendingTransition(0, 0); handle(intent) }
    override fun onNewIntent(i: Intent) { super.onNewIntent(i); handle(i) }

    private fun handle(i: Intent?) { when (i?.action) {
        "lyric" -> { val on = Wg.lysub(this) != true; Wg.setLysub(this, on)
            if (on && !Settings.canDrawOverlays(this)) runCatching {
                startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:$packageName")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
            WidgetPlugin.lysubChanged(on); MusicWidget.render(this, true); done() }
        /* the CC key: captions on or off (Captions) */
        "cap" -> { Captions.toggle(this); done() }
        /* only while 薄g really can't see what's playing (the widget may have been drawn before access was given) */
        "allow" -> { if (!MusicWidget.granted(this)) runCatching { startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
            MusicWidget.render(this, true); done() }
        /* play with nothing playing: the player chosen is woken (Players.play); this screen lets touches through meanwhile */
        "play" -> { window.addFlags(android.view.WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or android.view.WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE)
            Players.play(this) { MusicWidget.render(this, true); done() } }
        else -> done() } }

    private fun done() { if (!isFinishing) { finish(); overridePendingTransition(0, 0) } }
}
