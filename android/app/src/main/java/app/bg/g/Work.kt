package app.bg.g

import android.content.Context
import android.os.Handler
import android.os.HandlerThread
import android.os.Process

/* The one thread everything drawn or asked for outside the page runs on: the music widgets, the song's notification, the
   lyrics on both, the cover handed to the page. Never the main thread: the web view's frames go through that one, so a
   widget drawn there stopped a sliding cover halfway. While the app is on screen (showing) this thread also gives way to
   the page, and a new song's widget waits until its cover has finished sliding in (AFTER_SLIDE) */
object Work {
    private val thread = HandlerThread("bg-music").apply { start() }
    val h = Handler(thread.looper)
    const val AFTER_SLIDE = 1500L
    @Volatile var showing = false
        private set
    private var pace = Int.MIN_VALUE
    /* how hard it works: behind the page while the app is on screen, as usual otherwise */
    private fun pace() { val p = if (showing) Process.THREAD_PRIORITY_BACKGROUND else Process.THREAD_PRIORITY_DEFAULT
        if (p != pace) { pace = p; runCatching { Process.setThreadPriority(p) } } }

    /* a redraw of the widgets: several asked for meanwhile are one. later: a song changed, it can wait for the slide */
    private val lock = Any(); private val done = ArrayList<() -> Unit>()
    private var app: Context? = null; private var force = false
    private var due = false; private var waits = false   /* one is on its way; it's one that waits */
    private val draw = Runnable {
        val (c, f, d) = synchronized(lock) { due = false; Triple(app, force, done.toList()).also { force = false; done.clear() } }
        pace(); if (c != null) MusicWidget.drawNow(c, f)
        d.forEach { runCatching { it() } } }
    fun redraw(ctx: Context, hard: Boolean, later: Boolean, after: (() -> Unit)?) { synchronized(lock) {
        app = ctx.applicationContext; force = force || hard; if (after != null) done += after
        if (due && !waits) return
        due = true; waits = later && showing; h.removeCallbacks(draw); h.postDelayed(draw, if (waits) AFTER_SLIDE else 0L) } }
    /* the app came on screen or left it; left, a redraw still waiting is done at once */
    fun seen(on: Boolean) { showing = on
        if (!on) synchronized(lock) { if (due && waits) { waits = false; h.removeCallbacks(draw); h.post(draw) } } }
}
