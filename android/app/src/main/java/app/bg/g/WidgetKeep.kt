package app.bg.g

import android.app.job.JobInfo
import android.app.job.JobParameters
import android.app.job.JobScheduler
import android.app.job.JobService
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.PowerManager
import android.service.notification.NotificationListenerService

/* Keeping the music widget up to date when the phone has stopped 薄g in the background (vivo and others do, to save
   power; the widget then stays on the last song, its time running on). Two things:
   - a job every 15 minutes while a music widget is on the home screen (the system runs it when it suits the battery):
     it asks Android to connect the media listener again (MediaListener) and redraws the widget;
   - once, the phone's own question to let 薄g run in the background (battery optimisation), asked from the app or the
     widget's settings, both on screen (the question can't come from the background) */
class WidgetKeep : JobService() {
    override fun onStartJob(p: JobParameters?): Boolean {
        runCatching { NotificationListenerService.requestRebind(ComponentName(this, MediaListener::class.java)) }
        MusicWidget.render(this, true) { jobFinished(p, false) }
        return true }
    override fun onStopJob(p: JobParameters?) = false

    companion object {
        private const val ID = 7301
        fun schedule(ctx: Context, on: Boolean) { val js = ctx.getSystemService(JobScheduler::class.java) ?: return
            val have = js.getPendingJob(ID) != null
            if (!on) { if (have) js.cancel(ID); return }
            if (have) return
            runCatching { js.schedule(JobInfo.Builder(ID, ComponentName(ctx, WidgetKeep::class.java)).setPeriodic(15 * 60_000L).setPersisted(true).build()) } }
        /* the phone's question, once: only with a widget on the home screen and the listener allowed */
        fun ask(ctx: Context) { val s = ctx.getSharedPreferences("bgw", Context.MODE_PRIVATE)
            if (s.getBoolean("keepAsked", false) || !MusicWidget.granted(ctx)) return
            if (ctx.getSystemService(PowerManager::class.java).isIgnoringBatteryOptimizations(ctx.packageName)) return
            s.edit().putBoolean("keepAsked", true).apply()
            runCatching { ctx.startActivity(Intent(android.provider.Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + ctx.packageName))
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } }
    }
}
