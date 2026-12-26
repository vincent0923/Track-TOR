package app.bg.g

import android.annotation.SuppressLint
import android.appwidget.AppWidgetManager
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.widget.RemoteViews

/* The lyrics on the 4 × 4 music widget (MusicWidgetTall), always there, on the widget only: the lyrics key still just turns
   the lyrics over other apps on and off (LyricOverlay). Over them the song's progress (the time played is a chronometer that
   counts by itself; the bar moves every two seconds or so), then a line before, the line being sung, two after; the same lines
   as the overlay's (LyricOverlay.now), paused where the song is paused. Only the five lines are sent to the widget, and
   only when the line changes; looked at when the next line or the bar's next step is due (LyClock), not at all with the
   screen off or without a 4 × 4 widget. Each line has a slot of its own height in the layout
   and a long one gets smaller to fit it (auto-size) */
@SuppressLint("StaticFieldLeak")
object WidgetLyrics {
    private val main = Handler(Looper.getMainLooper())
    private var app: Context? = null
    @Volatile private var ids = IntArray(0)
    private var running = false
    private var last = ""
    private val L = intArrayOf(R.id.w_l1, R.id.w_l2, R.id.w_l3, R.id.w_l4)

    /* the 4 × 4 widgets there are now (MusicWidget.render): the lyrics run while there's one */
    fun ids(ctx: Context, now: IntArray) { app = ctx.applicationContext; ids = now
        if (now.isNotEmpty()) { running = true; kick() } }
    fun kick() { main.post { if (running) { main.removeCallbacks(tick); tick.run() } } }

    /* now: the four lines (one before, the one sung, two after) and the song's place: ms played, length, playing */
    class St(val lines: Array<String>, val pos: Long, val dur: Long, val on: Boolean, val wait: Long)
    fun state(c: Context): St {
        val mc = MusicWidget.controller(c); val w = LyricOverlay.now(c, mc); val ls = w.lines
        val out = Array(4) { "" }
        when {
            ls != null -> for (i in 0..3) ls.getOrNull(w.k - 1 + i)?.let { out[i] = it.second }
            w.k == -4 -> out[1] = "···"
            w.k == -5 -> out[1] = "♪"  /* no lyrics: a note, no words */
        }
        val on = mc != null && MusicWidget.playing(mc); val st = mc?.playbackState
        var pos = st?.position ?: 0L
        if (st?.state == android.media.session.PlaybackState.STATE_PLAYING) pos += ((android.os.SystemClock.elapsedRealtime() - st.lastPositionUpdateTime) * st.playbackSpeed).toLong()
        val dur = mc?.metadata?.getLong(android.media.MediaMetadata.METADATA_KEY_DURATION) ?: 0L
        return St(out, pos.coerceIn(0, if (dur > 0) dur else Long.MAX_VALUE), dur, on, w.wait) }
    private fun step(dur: Long) = maxOf(2000L, dur / 300)
    private fun mmss(ms: Long) = (ms / 1000).let { "%d:%02d".format(it / 60, it % 60) }
    /* into the views: the lines, and the bar; the time played counts by itself (a chronometer) */
    fun put(v: RemoteViews, t: St) {
        for (i in 0..3) v.setTextViewText(L[i], t.lines[i])
        val has = t.dur > 0; v.setViewVisibility(R.id.w_progrow, if (has) android.view.View.VISIBLE else android.view.View.GONE)
        if (has) { v.setProgressBar(R.id.w_prog, 1000, (t.pos * 1000 / t.dur).toInt(), false)
            v.setChronometer(R.id.w_pos, android.os.SystemClock.elapsedRealtime() - t.pos, null, t.on); v.setTextViewText(R.id.w_dur, mmss(t.dur)) } }
    /* what's drawn: the lines, and the bar to a thousandth of the song every two seconds or so */
    fun sig(t: St) = t.lines.joinToString("\n") + "|" + t.on + "|" + t.dur + "|" + (if (t.dur > 0) t.pos / step(t.dur) else 0) + "|" + (if (t.on) 0 else t.pos / 1000)
    /* how long until there may be something new to draw */
    fun next(t: St) = if (t.lines[1] == "···") t.wait else if (!t.on) LyClock.IDLE else if (t.dur > 0) minOf(t.wait, step(t.dur) - t.pos % step(t.dur) + 10) else t.wait
    /* the lines into a whole redraw of the widget */
    fun fill(ctx: Context, v: RemoteViews) { val t = state(ctx.applicationContext); put(v, t); last = sig(t) }

    private val tick: Runnable = object : Runnable { override fun run() {
        val c = app; if (c == null || ids.isEmpty()) { running = false; return }
        if (LyClock.off(c)) return
        val t = runCatching { state(c) }.getOrElse { MusicWidget.fail(c, "lines", it); main.postDelayed(this, 2000); return }; val k = sig(t)
        if (k != last) { last = k
            runCatching { val v = RemoteViews(c.packageName, R.layout.widget_music_tall); put(v, t)
                AppWidgetManager.getInstance(c).partiallyUpdateAppWidget(ids, v) }.onFailure { MusicWidget.fail(c, "lines", it) } }
        main.postDelayed(this, next(t)) } }
}
