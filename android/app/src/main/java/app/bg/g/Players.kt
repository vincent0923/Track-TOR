package app.bg.g

import android.app.Activity
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.ColorMatrix
import android.graphics.ColorMatrixColorFilter
import android.graphics.Paint
import android.media.AudioManager
import android.media.session.MediaController
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.KeyEvent
import org.json.JSONArray

/* Which music app the widget plays, the same as in the page (js/sysmusic.js): the favourite players chosen there
   (tracktor-sysfav, three at most) and the one last switched to (tracktor-sysplayer), sent here by js/widget.js and kept
   in prefs bgw (pfav, plast); list is what the page offers to switch among (the favourites, or with none the phone's
   players best first). With favourites, the one last used of them, else the first; with none, the phone's default
   music app. Play with nothing going: its play key sent to it alone; if it isn't playing a moment later, it opens */
object Players {
    private fun p(ctx: Context) = ctx.getSharedPreferences("bgw", Context.MODE_PRIVATE)
    private fun ids(s: String?): List<String> = runCatching { val a = JSONArray(s ?: "[]"); (0 until a.length()).map { a.getString(it) } }.getOrDefault(emptyList())
    fun fav(ctx: Context) = ids(p(ctx).getString("pfav", null))
    fun list(ctx: Context) = ids(p(ctx).getString("plist", null)).ifEmpty { fav(ctx) }
    fun last(ctx: Context): String? = p(ctx).getString("plast", null)
    fun setFrom(ctx: Context, fav: List<String>, list: List<String>, last: String?) {
        p(ctx).edit().putString("pfav", JSONArray(fav).toString()).putString("plist", JSONArray(list).toString()).putString("plast", last).apply() }
    fun setLast(ctx: Context, pkg: String) { p(ctx).edit().putString("plast", pkg).apply() }
    private fun installed(ctx: Context, pkg: String) = ctx.packageManager.getLaunchIntentForPackage(pkg) != null

    /* the phone's default music app (none chosen as default: the only one, else nothing) */
    fun defaultApp(ctx: Context): String? = runCatching {
        ctx.packageManager.resolveActivity(Intent.makeMainSelectorActivity(Intent.ACTION_MAIN, Intent.CATEGORY_APP_MUSIC), 0)
            ?.activityInfo?.packageName?.takeIf { it != "android" && it != ctx.packageName } }.getOrNull()
    /* the one to start when nothing is going */
    fun pref(ctx: Context): String? { val f = fav(ctx).filter { installed(ctx, it) }
        if (f.isEmpty()) return last(ctx)?.takeIf { installed(ctx, it) && it in list(ctx) } ?: defaultApp(ctx)
        return last(ctx)?.takeIf { it in f } ?: f.first() }
    /* the app shown in the widget: the one playing (or paused) that play would go to, else the one play would start */
    fun shown(ctx: Context, all: List<MediaController> = MusicWidget.sessions(ctx)): String? = target(ctx, all)?.packageName ?: pref(ctx)
    /* the session play goes to: one playing; else with favourites, the chosen one's (pref) if it has a session; else the latest with a song */
    fun target(ctx: Context, all: List<MediaController> = MusicWidget.sessions(ctx)): MediaController? { val l = all.filter { it.packageName != ctx.packageName || MusicWidget.playing(it) }
        l.firstOrNull { MusicWidget.playing(it) }?.let { return it }
        if (fav(ctx).isNotEmpty()) { val pk = pref(ctx); return l.firstOrNull { it.packageName == pk } }
        return l.firstOrNull { it.metadata != null } }

    /* the app's icon, in grey (the widget) or as it is (the settings), cut square */
    fun icon(ctx: Context, pkg: String, px: Int, grey: Boolean): Bitmap? = runCatching {
        val dr = ctx.packageManager.getApplicationIcon(pkg)
        val b = Bitmap.createBitmap(px, px, Bitmap.Config.ARGB_8888); val c = Canvas(b)
        dr.setBounds(0, 0, px, px)
        if (grey) { val l = c.saveLayer(0f, 0f, px.toFloat(), px.toFloat(), Paint().apply { colorFilter = ColorMatrixColorFilter(ColorMatrix().apply { setSaturation(0f) }) })
            dr.draw(c); c.restoreToCount(l) } else dr.draw(c)
        b }.getOrNull()
    fun label(ctx: Context, pkg: String): String = runCatching { ctx.packageManager.getApplicationLabel(ctx.packageManager.getApplicationInfo(pkg, 0)).toString() }.getOrDefault(pkg)

    /* play pressed: a session waiting resumes; otherwise the player chosen is started (its play key, then the app if it
       hasn't begun in 1.5 s); with nothing chosen and no default app, the system's own play key (the last media app).
       Runs in WidgetTap, which may open an app; done() when finished */
    fun play(a: Activity, done: () -> Unit) {
        target(a)?.let { c -> if (MusicWidget.playing(c)) c.transportControls.pause() else c.transportControls.play(); return done() }
        val pkg = pref(a)
        if (pkg == null) { val am = a.getSystemService(AudioManager::class.java); val t = SystemClock.uptimeMillis()
            runCatching { am.dispatchMediaKeyEvent(KeyEvent(t, t, KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_MEDIA_PLAY, 0))
                am.dispatchMediaKeyEvent(KeyEvent(t, t, KeyEvent.ACTION_UP, KeyEvent.KEYCODE_MEDIA_PLAY, 0)) }
            return done() }
        setLast(a, pkg); WidgetPlugin.playerChanged(pkg)
        val open = { runCatching { a.packageManager.getLaunchIntentForPackage(pkg)?.let { a.startActivity(it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } }; Unit }
        if (!mediaKey(a, pkg)) { open(); return done() }
        Handler(Looper.getMainLooper()).postDelayed({
            val s = MusicWidget.sessions(a).firstOrNull { it.packageName == pkg }
            if (s == null || !MusicWidget.playing(s)) open()
            done() }, 1500)
    }
    private fun mediaKey(ctx: Context, pkg: String): Boolean = runCatching {
        val r = ctx.packageManager.queryBroadcastReceivers(Intent(Intent.ACTION_MEDIA_BUTTON).setPackage(pkg), 0).firstOrNull() ?: return false
        val cn = ComponentName(r.activityInfo.packageName, r.activityInfo.name)
        listOf(KeyEvent.ACTION_DOWN, KeyEvent.ACTION_UP).forEach { act ->
            ctx.sendBroadcast(Intent(Intent.ACTION_MEDIA_BUTTON).setComponent(cn).putExtra(Intent.EXTRA_KEY_EVENT, KeyEvent(act, KeyEvent.KEYCODE_MEDIA_PLAY))) }
        true }.getOrDefault(false)
}
