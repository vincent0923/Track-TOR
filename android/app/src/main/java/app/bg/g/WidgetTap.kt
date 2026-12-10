package app.bg.g

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.provider.Settings

/* The widget's lyrics key, on an invisible screen of its own (opening the system settings from one is always allowed):
   the lyrics over other apps on or off; the first time, the system's "display over other apps" page */
class WidgetTap : Activity() {
    override fun onCreate(b: Bundle?) { super.onCreate(b); overridePendingTransition(0, 0); handle(intent) }
    override fun onNewIntent(i: Intent) { super.onNewIntent(i); handle(i) }

    private fun handle(i: Intent?) { when (i?.action) {
        "lyric" -> { val on = Wg.lysub(this) != true; Wg.setLysub(this, on)
            if (on && !Settings.canDrawOverlays(this)) runCatching {
                startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:$packageName")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
            WidgetPlugin.lysubChanged(on); MusicWidget.render(this, true); done() }
        else -> done() } }

    private fun done() { if (!isFinishing) { finish(); overridePendingTransition(0, 0) } }
}
