package app.bg.g

import android.annotation.SuppressLint
import android.appwidget.AppWidgetManager
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.widget.RemoteViews

/* The lyrics on the 4 × 4 music widget (MusicWidgetTall), always there, on the widget only: the lyrics key still just turns
   the lyrics over other apps on and off (LyricOverlay). Two lines before, the line being sung, two after; the same lines
   as the overlay's (LyricOverlay.now), paused where the song is paused. Only the five lines are sent to the widget, and
   only when the line changes; looked at four times a second while a song plays, once a second when paused, every two
   seconds with the screen off, not at all without a 4 × 4 widget. Each line has a slot of its own height in the layout
   and a long one gets smaller to fit it (auto-size) */
@SuppressLint("StaticFieldLeak")
object WidgetLyrics {
    private val main = Handler(Looper.getMainLooper())
    private var app: Context? = null
    @Volatile private var ids = IntArray(0)
    private var running = false
    private var last = ""
    private val L = intArrayOf(R.id.w_l0, R.id.w_l1, R.id.w_l2, R.id.w_l3, R.id.w_l4)

    /* the 4 × 4 widgets there are now (MusicWidget.render): the lyrics run while there's one */
    fun ids(ctx: Context, now: IntArray) { app = ctx.applicationContext; ids = now
        if (now.isNotEmpty() && !running) { running = true; main.post(tick) } }

    /* the five lines as they are now */
    private fun lines(c: Context): Array<String> {
        val mc = MusicWidget.controller(c); val w = LyricOverlay.now(c, mc); val ls = w.lines
        val out = Array(5) { "" }
        when {
            ls != null -> for (i in 0..4) ls.getOrNull(w.k - 2 + i)?.let { out[i] = it.second }
            w.k == -4 -> out[2] = "···"
            w.k == -5 -> out[2] = c.getString(R.string.w_ly_none)
        }
        return out }
    /* the lines into a whole redraw of the widget */
    fun fill(ctx: Context, v: RemoteViews) { val t = lines(ctx.applicationContext); for (i in 0..4) v.setTextViewText(L[i], t[i]); last = t.joinToString("\n") }

    private val tick: Runnable = object : Runnable { override fun run() {
        val c = app; if (c == null || ids.isEmpty()) { running = false; return }
        if (!c.getSystemService(android.os.PowerManager::class.java).isInteractive) { main.postDelayed(this, 2000); return }
        val t = lines(c); val k = t.joinToString("\n")
        if (k != last) { last = k
            val v = RemoteViews(c.packageName, R.layout.widget_music_tall); for (i in 0..4) v.setTextViewText(L[i], t[i])
            runCatching { AppWidgetManager.getInstance(c).partiallyUpdateAppWidget(ids, v) } }
        val mc = MusicWidget.controller(c)
        main.postDelayed(this, if (mc != null && MusicWidget.playing(mc)) 250L else 1000L) } }
}
