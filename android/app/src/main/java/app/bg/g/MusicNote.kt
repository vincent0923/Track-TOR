package app.bg.g

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.View
import android.widget.RemoteViews
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat

/* The song playing as a notification of 薄g's own (Settings › Music, off until turned on): the same cover, MD disc and colours
   as the widget (MusicWidget draws both from one Song), previous / play-pause / next, and opened up the song's progress and
   the lyrics (WidgetLyrics' own state). It sits beside the phone's own media card, which is the player's and can't be drawn
   on. It is no media session: the headset keys and the phone's card stay the player's.
   Silent. While a song plays it stays; paused it can be swiped away and goes by itself after KEEP. Swiped away while playing
   it stays away until the next song, or until the music is stopped and started again. Lines and bar move as the widget's do
   (only when there's something new, never with the screen off) */
object MusicNote {
    private const val ID = 7401; private const val CH = "nowplaying"; private const val KEEP = 10 * 60_000L
    private val main = Handler(Looper.getMainLooper())
    private var app: Context? = null
    private var song: Shown? = null
    private var gone: String? = null; private var wasOn = false; private var pausedAt = 0L; private var last = ""
    private class Shown(val key: String, val title: String, val artist: String, val on: Boolean, val cover: Bitmap, val open: PendingIntent?, val wash: (Int) -> Bitmap) {
        /* the card in the cover's colours, drawn to its height (dp), so its corners stay round; kept while the song shows */
        private val cards = HashMap<Int, Bitmap>(); fun card(h: Int) = cards.getOrPut(h) { wash(h) } }

    private fun p(ctx: Context) = ctx.getSharedPreferences("bgw", Context.MODE_PRIVATE)
    fun on(ctx: Context) = p(ctx).getBoolean("note", false)
    fun allowed(ctx: Context) = NotificationManagerCompat.from(ctx).areNotificationsEnabled()
    fun set(ctx: Context, on: Boolean) { p(ctx).edit().putBoolean("note", on).apply(); gone = null; if (!on) hide(ctx); MusicWidget.render(ctx, true) }
    /* swiped away: not put back for this song */
    fun swiped() { main.post { gone = song?.key; song = null; main.removeCallbacks(tick) } }
    fun kick() { main.post { if (song != null) { main.removeCallbacks(tick); tick.run() } } }
    private fun hide(ctx: Context) { main.post { song = null; main.removeCallbacks(tick); runCatching { NotificationManagerCompat.from(ctx).cancel(ID) } } }

    /* a redraw (MusicWidget.draw): the song as it is now, or none */
    fun show(ctx: Context, key: String, title: String?, artist: String?, art: Bitmap?, playing: Boolean, pkg: String?) {
        if (title.isNullOrBlank() || !on(ctx) || !allowed(ctx)) { hide(ctx); return }
        val c = ctx.applicationContext; val d = minOf(c.resources.displayMetrics.density, 3f)
        val look = Wg.coverLook(c); val px = (100 * d).toInt()
        val cover = runCatching { Covers.draw(c, Wg.style(c), art, px, true, playing, Wg.md(c, key), key, look) }
            .getOrElse { MusicWidget.fail(c, "note", it); Covers.draw(c, "plain", null, px, true, playing, null, key, look) }
        val go = pkg?.let { c.packageManager.getLaunchIntentForPackage(it) }?.let { PendingIntent.getActivity(c, 11, it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE) }
        val s = Shown(key, title, artist ?: "", playing, cover, go) { h -> Covers.wash(art, (330 * d).toInt() / 2, (h * d).toInt() / 2, 8 * d, look.ac).first }
        main.post {
            if (gone != null && (gone != key || (playing && !wasOn))) gone = null
            if (!playing && (wasOn || pausedAt == 0L)) pausedAt = SystemClock.elapsedRealtime()
            /* paused: only what was already up stays, and not for long */
            val had = song != null; wasOn = playing
            if (gone != null) return@post
            if (!playing && (!had || SystemClock.elapsedRealtime() - pausedAt > KEEP)) { hide(c); return@post }
            app = c; song = s; last = ""; main.removeCallbacks(tick); tick.run() } }

    private val tick: Runnable = object : Runnable { override fun run() {
        val c = app ?: return; val s = song ?: return
        /* the first drawing goes up even with the screen off, the lock screen shows it when it comes on */
        if (last != "" && LyClock.off(c)) return
        if (!s.on && SystemClock.elapsedRealtime() - pausedAt > KEEP) { hide(c); return }
        val t = runCatching { WidgetLyrics.state(c) }.getOrElse { MusicWidget.fail(c, "note", it); main.postDelayed(this, 2000); return }
        val k = WidgetLyrics.sig(t)
        if (k != last) { last = k; runCatching { post(c, s, t) }.onFailure { MusicWidget.fail(c, "note", it) } }
        main.postDelayed(this, WidgetLyrics.next(t)) } }

    private fun fill(c: Context, layout: Int, s: Shown, card: Bitmap): RemoteViews { val v = RemoteViews(c.packageName, layout)
        v.setImageViewBitmap(R.id.w_bgimg, card); v.setImageViewBitmap(R.id.w_art, s.cover)
        v.setTextViewText(R.id.w_title, s.title); v.setTextViewText(R.id.w_artist, s.artist)
        v.setImageViewResource(R.id.w_toggle, if (s.on) R.drawable.w_pause else R.drawable.w_play)
        v.setContentDescription(R.id.w_toggle, c.getString(if (s.on) R.string.w_pause else R.string.w_play))
        v.setOnClickPendingIntent(R.id.w_prev, MusicWidget.key(c, "prev")); v.setOnClickPendingIntent(R.id.w_next, MusicWidget.key(c, "next"))
        v.setOnClickPendingIntent(R.id.w_toggle, MusicWidget.key(c, "toggle")); return v }

    private fun post(c: Context, s: Shown, t: WidgetLyrics.St) {
        val nm = NotificationManagerCompat.from(c)
        c.getSystemService(NotificationManager::class.java).createNotificationChannel(
            NotificationChannel(CH, c.getString(R.string.w_name), NotificationManager.IMPORTANCE_LOW).apply { setShowBadge(false); lockscreenVisibility = Notification.VISIBILITY_PUBLIC })
        /* no lyrics: their two lines aren't there */
        val ly = t.lines[1].isNotBlank() && t.lines[1] != "♪" || t.lines[2].isNotBlank()
        val big = fill(c, R.layout.note_music_big, s, s.card(108 + (if (t.dur > 0) 20 else 0) + (if (ly) 48 else 0))); WidgetLyrics.put(big, t)
        big.setViewVisibility(R.id.w_lines, if (ly) View.VISIBLE else View.GONE)
        val n = NotificationCompat.Builder(c, CH).setSmallIcon(R.drawable.w_note).setStyle(NotificationCompat.DecoratedCustomViewStyle())
            .setCustomContentView(fill(c, R.layout.note_music, s, s.card(48))).setCustomBigContentView(big).setContentTitle(s.title).setContentText(s.artist)
            .setContentIntent(s.open).setDeleteIntent(MusicWidget.key(c, "swiped"))
            .setOngoing(s.on).setAutoCancel(false).setOnlyAlertOnce(true).setSilent(true).setShowWhen(false).setLocalOnly(true)
            .setCategory(NotificationCompat.CATEGORY_TRANSPORT).setVisibility(NotificationCompat.VISIBILITY_PUBLIC).setPriority(NotificationCompat.PRIORITY_LOW)
        if (!s.on) n.setTimeoutAfter((KEEP - (SystemClock.elapsedRealtime() - pausedAt)).coerceAtLeast(1000))
        @android.annotation.SuppressLint("MissingPermission") if (allowed(c)) nm.notify(ID, n.build()) }
}
