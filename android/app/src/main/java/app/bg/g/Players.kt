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
import android.media.session.PlaybackState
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
    /* with favourites chosen, only they (and 薄g's own player) are followed and controlled; none chosen: any */
    fun allowed(ctx: Context, pkg: String): Boolean { if (pkg == ctx.packageName) return true; val f = fav(ctx); return f.isEmpty() || pkg in f }
    /* players seen playing, with when (prefs bgw pseen): the page lists those not chosen first among the ones to pick.
       Kept in memory, written when one is new or a minute has passed; a month at most, twelve at most */
    private var seenMem: MutableMap<String, Long>? = null
    fun seen(ctx: Context): Map<String, Long> { seenMem?.let { return it }
        val m = mutableMapOf<String, Long>(); runCatching { val o = org.json.JSONObject(p(ctx).getString("pseen", "{}") ?: "{}"); o.keys().forEach { m[it] = o.getLong(it) } }
        seenMem = m; return m }
    @Synchronized fun saw(ctx: Context, all: List<MediaController>) { val now = System.currentTimeMillis(); val m = seen(ctx) as MutableMap; var dirty = false
        for (c in all) { val k = c.packageName; if (k == ctx.packageName || !MusicWidget.playing(c)) continue
            val was = m[k]; m[k] = now; if (was == null || now - was > 60_000) dirty = true }
        if (!dirty) return
        val keep = m.entries.filter { now - it.value < 30L * 86_400_000 }.sortedByDescending { it.value }.take(12)
        m.clear(); keep.forEach { m[it.key] = it.value }
        p(ctx).edit().putString("pseen", org.json.JSONObject(m as Map<*, *>).toString()).apply() }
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
        /* two "playing" (one app often keeps saying so after another took the sound): the one whose state changed last */
        MusicWidget.best(l)?.let { return it }
        if (fav(ctx).isNotEmpty()) { val pk = pref(ctx); return l.firstOrNull { it.packageName == pk } }
        return l.firstOrNull { it.metadata != null } }

    /* the app's icon, in grey (the widget) or as it is (the settings), cut square */
    /* grey: the open shape, no plate (Spotify's circle, Apple Music's note): the app's themed-icon glyph (Android 13) in
       tint, else the front layer of its adaptive icon in grey, cut to what's drawn and fitted; the whole icon in grey
       only when neither has a shape of its own */
    private val openCache = HashMap<String, Bitmap?>()
    fun icon(ctx: Context, pkg: String, px: Int, grey: Boolean, tint: Int = 0xFF9A9AA0.toInt()): Bitmap? {
        if (!grey) return draw(ctx, pkg, px, false, tint)
        val k = "$pkg|$px|$tint"; synchronized(openCache) { if (openCache.containsKey(k)) return openCache[k] }
        val b = draw(ctx, pkg, px, true, tint); synchronized(openCache) { if (openCache.size > 12) openCache.clear(); openCache[k] = b }; return b }
    private fun draw(ctx: Context, pkg: String, px: Int, grey: Boolean, tint: Int): Bitmap? = runCatching {
        val dr = ctx.packageManager.getApplicationIcon(pkg)
        if (grey && dr is android.graphics.drawable.AdaptiveIconDrawable) {
            val mono = if (android.os.Build.VERSION.SDK_INT >= 33) dr.monochrome else null
            (mono ?: dr.foreground)?.let { open(it, px, if (mono != null) tint else null) }?.let { return@runCatching it } }
        val b = Bitmap.createBitmap(px, px, Bitmap.Config.ARGB_8888); val c = Canvas(b)
        dr.setBounds(0, 0, px, px)
        if (grey) { val l = c.saveLayer(0f, 0f, px.toFloat(), px.toFloat(), Paint().apply { colorFilter = ColorMatrixColorFilter(ColorMatrix().apply { setSaturation(0f) }) })
            dr.draw(c); c.restoreToCount(l) } else dr.draw(c)
        b }.getOrNull()
    /* one layer drawn big, cut to its drawn part and fitted into px (tint: one colour, else grey); null when it fills
       nearly all the layer (a plate of its own) or draws nothing */
    private fun open(layer: android.graphics.drawable.Drawable, px: Int, tint: Int?): Bitmap? {
        val n = px * 3; val big = Bitmap.createBitmap(n, n, Bitmap.Config.ARGB_8888); val c = Canvas(big)
        layer.setBounds(0, 0, n, n)
        val l = c.saveLayer(0f, 0f, n.toFloat(), n.toFloat(), Paint().apply { colorFilter = if (tint != null) android.graphics.PorterDuffColorFilter(tint, android.graphics.PorterDuff.Mode.SRC_IN)
            else ColorMatrixColorFilter(ColorMatrix().apply { setSaturation(0f) }) })
        layer.draw(c); c.restoreToCount(l)
        val px2 = IntArray(n * n); big.getPixels(px2, 0, n, 0, 0, n, n)
        var x0 = n; var y0 = n; var x1 = -1; var y1 = -1
        for (y in 0 until n) for (x in 0 until n) if ((px2[y * n + x] ushr 24) > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
        if (x1 < 0) return null
        val w = x1 - x0 + 1; val h = y1 - y0 + 1
        /* the adaptive icon shows the middle 72 of 108: a layer drawn past that is a plate */
        if (w > n * .7f && h > n * .7f) return null
        val out = Bitmap.createBitmap(px, px, Bitmap.Config.ARGB_8888); val s = px.toFloat() / maxOf(w, h)
        val dw = w * s; val dh = h * s; val l0 = (px - dw) / 2; val t0 = (px - dh) / 2
        Canvas(out).drawBitmap(big, android.graphics.Rect(x0, y0, x1 + 1, y1 + 1), android.graphics.RectF(l0, t0, l0 + dw, t0 + dh), Paint(Paint.FILTER_BITMAP_FLAG))
        return out }
    fun label(ctx: Context, pkg: String): String = runCatching { ctx.packageManager.getApplicationLabel(ctx.packageManager.getApplicationInfo(pkg, 0)).toString() }.getOrDefault(pkg)

    /* play pressed: a session waiting resumes; otherwise the player chosen is started (its play key, then the app if it
       hasn't begun in 1.5 s); with nothing chosen and no default app, the system's own play key (the last media app).
       Runs in WidgetTap, which may open an app; done() when finished */
    fun play(a: Activity, done: () -> Unit) {
        target(a)?.let { c -> command(a, c, "toggle") { done() }; return }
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
    /* a key for a player (widget, the page's mini player, play): told through its session; some players (Apple Music,
       its newer versions, or a session it left behind) ignore what other apps tell their session, so a moment later,
       if nothing moved (play / pause: not in the state asked for; a skip: still the same song, not skipping), the
       same key as the phone's own media key: to the app playing (the system passes it on as from itself), or with
       nothing playing to that app's media-key receiver. Play and pause are sent as themselves, never as a toggle, so
       a late answer can't undo them. after: when it's settled */
    fun command(ctx: Context, c: MediaController, what: String, after: (() -> Unit)? = null) {
        val was = MusicWidget.playing(c); val song = MusicWidget.songKey(c)
        val want = when (what) { "toggle" -> if (was) "pause" else "play"; else -> what }
        runCatching { val t = c.transportControls
            when (want) { "prev" -> t.skipToPrevious(); "next" -> t.skipToNext(); "pause" -> t.pause(); "play" -> t.play(); else -> {} } }
        Handler(Looper.getMainLooper()).postDelayed({ try {
            val now = MusicWidget.sessions(ctx).firstOrNull { it.sessionToken == c.sessionToken }
            val st = now?.playbackState?.state
            val moved = now != null && when (want) {
                "pause" -> !MusicWidget.playing(now); "play" -> MusicWidget.playing(now)
                else -> MusicWidget.songKey(now) != song || st == PlaybackState.STATE_SKIPPING_TO_NEXT || st == PlaybackState.STATE_SKIPPING_TO_PREVIOUS || st == PlaybackState.STATE_BUFFERING || st == PlaybackState.STATE_CONNECTING }
            if (!moved) { val code = when (want) { "prev" -> KeyEvent.KEYCODE_MEDIA_PREVIOUS; "next" -> KeyEvent.KEYCODE_MEDIA_NEXT
                    "pause" -> KeyEvent.KEYCODE_MEDIA_PAUSE; else -> KeyEvent.KEYCODE_MEDIA_PLAY }
                if (was || !keyTo(ctx, c.packageName, code)) systemKey(ctx, code) }
        } catch (_: Throwable) {} finally { after?.invoke() } }, 1000)
    }
    private fun systemKey(ctx: Context, code: Int) { runCatching { val am = ctx.getSystemService(AudioManager::class.java); val t = SystemClock.uptimeMillis()
        am.dispatchMediaKeyEvent(KeyEvent(t, t, KeyEvent.ACTION_DOWN, code, 0)); am.dispatchMediaKeyEvent(KeyEvent(t, t, KeyEvent.ACTION_UP, code, 0)) } }
    private fun keyTo(ctx: Context, pkg: String, code: Int): Boolean = runCatching {
        val r = ctx.packageManager.queryBroadcastReceivers(Intent(Intent.ACTION_MEDIA_BUTTON).setPackage(pkg), 0).firstOrNull() ?: return false
        val cn = ComponentName(r.activityInfo.packageName, r.activityInfo.name)
        listOf(KeyEvent.ACTION_DOWN, KeyEvent.ACTION_UP).forEach { act -> ctx.sendBroadcast(Intent(Intent.ACTION_MEDIA_BUTTON).setComponent(cn).putExtra(Intent.EXTRA_KEY_EVENT, KeyEvent(act, code))) }
        true }.getOrDefault(false)
    private fun mediaKey(ctx: Context, pkg: String): Boolean = runCatching {
        val r = ctx.packageManager.queryBroadcastReceivers(Intent(Intent.ACTION_MEDIA_BUTTON).setPackage(pkg), 0).firstOrNull() ?: return false
        val cn = ComponentName(r.activityInfo.packageName, r.activityInfo.name)
        listOf(KeyEvent.ACTION_DOWN, KeyEvent.ACTION_UP).forEach { act ->
            ctx.sendBroadcast(Intent(Intent.ACTION_MEDIA_BUTTON).setComponent(cn).putExtra(Intent.EXTRA_KEY_EVENT, KeyEvent(act, KeyEvent.KEYCODE_MEDIA_PLAY))) }
        true }.getOrDefault(false)
}
