package app.bg.g

import android.Manifest
import android.app.Activity
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioPlaybackCaptureConfiguration
import android.media.AudioRecord
import android.media.MediaMetadata
import android.media.projection.MediaProjection
import android.media.projection.MediaProjectionManager
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.ParcelFileDescriptor
import android.os.SystemClock
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import org.json.JSONArray
import org.json.JSONObject

/* Captions for what isn't a song: an audiobook, a podcast, a video (YouTube, Audible…). The sound the other app plays is
   captured (Android 10+ playback capture: the system asks "start recording or casting?" each time, and once for the
   microphone, which is never used) and handed as a stream to the phone's speech recognition (Android 13+): Google's own
   on-device model first (the one Chrome's Live Caption uses), else the phone's default recogniser. The lines take the
   place of the lyrics: LyricOverlay.now gives them to the 4 × 4 widget and to the lyrics over other apps, and the page
   gets them as "caption" events (WidgetPlugin). Offered (the CC key) only while the app playing isn't one of the
   favourite players, or what plays isn't a song (Lyrics.notSong); turned off by itself once that is no longer so */
object Captions {
    @Volatile var on = false; private set
    @Volatile var err = ""; private set
    private val finals = ArrayList<String>()
    @Volatile private var partial = ""
    @Volatile var ver = 0; private set
    private val main = Handler(Looper.getMainLooper())

    /* offered for this session? */
    fun eligible(ctx: Context, mc: android.media.session.MediaController?): Boolean {
        val m = mc?.metadata ?: return false; if (mc.packageName == ctx.packageName) return false
        val fav = Players.fav(ctx); val title = MusicWidget.title(m) ?: ""; val dur = m.getLong(MediaMetadata.METADATA_KEY_DURATION)
        return (fav.isNotEmpty() && mc.packageName !in fav) || Lyrics.notSong(title, dur) }

    /* a line at most this long: a whole sentence split where there's a space (or anywhere, in Chinese) */
    private fun chunks(t: String): List<String> { val s = t.trim(); if (s.isEmpty()) return emptyList()
        val cjk = Regex("[\\u3040-\\u30ff\\u3400-\\u9fff\\uac00-\\ud7af]").containsMatchIn(s); val max = if (cjk) 20 else 44
        if (s.length <= max) return listOf(s)
        val out = ArrayList<String>(); var rest = s
        while (rest.length > max) { var cut = if (cjk) max else rest.lastIndexOf(' ', max).let { if (it < max / 2) max else it }
            out += rest.substring(0, cut).trim(); rest = rest.substring(cut).trim() }
        if (rest.isNotEmpty()) out += rest; return out }

    /* the lines to show, oldest first; the last one is being spoken */
    fun lines(): List<String> = synchronized(finals) { (finals.flatMap { chunks(it) } + chunks(partial)).takeLast(12) }

    /* in the shape of a song's lyrics (LyricOverlay.Now): -4 while nothing was heard yet */
    fun now(key: String): LyricOverlay.Now {
        if (err.isNotEmpty()) return LyricOverlay.Now(key, 0, listOf(0L to err))
        val ls = lines(); if (ls.isEmpty()) return LyricOverlay.Now(key, -4, null)
        return LyricOverlay.Now(key, ls.size - 1, ls.map { 0L to it }) }

    fun json(): JSONObject = JSONObject().put("on", on).put("err", err).put("lines", JSONArray(lines()))

    private var lastSent = 0L; private var pending = false
    private fun changed() { ver++
        val t = SystemClock.uptimeMillis(); if (pending) return
        val wait = maxOf(0L, 200 - (t - lastSent)); pending = true
        main.postDelayed({ pending = false; lastSent = SystemClock.uptimeMillis(); WidgetPlugin.captionChanged(json()) }, wait) }

    internal fun started() { on = true; err = ""; synchronized(finals) { finals.clear() }; partial = ""; changed() }
    internal fun heard(text: String, final: Boolean) {
        if (final) synchronized(finals) { if (text.isNotBlank()) finals += text.trim(); while (finals.size > 8) finals.removeAt(0); partial = "" }
        else partial = text
        if (err.isNotEmpty()) err = ""
        changed() }
    internal fun fail(ctx: Context, msg: String) { err = msg; on = true; changed(); MusicWidget.render(ctx, true)
        /* shown for a few seconds, then off */
        main.postDelayed({ if (err == msg) stop(ctx) }, 6000) }

    fun stop(ctx: Context) { val was = on; on = false; err = ""; synchronized(finals) { finals.clear() }; partial = ""
        runCatching { ctx.stopService(Intent(ctx, CaptionService::class.java)) }
        if (was) { changed(); MusicWidget.render(ctx, true) } }

    /* the CC key: off, or on through the screens the system shows (CaptionStart) */
    fun toggle(ctx: Context) {
        if (on) { stop(ctx); return }
        ctx.startActivity(Intent(ctx, CaptionStart::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }

    /* the language to listen for: from the name of what plays (Chinese, Japanese, Korean letters), else English */
    fun lang(ctx: Context): String { val mc = runCatching { MusicWidget.controller(ctx) }.getOrNull(); val m = mc?.metadata
        val t = (MusicWidget.title(m) ?: "") + " " + (MusicWidget.artist(m) ?: "")
        return when { Regex("[\\u3040-\\u30ff]").containsMatchIn(t) -> "ja-JP"; Regex("[\\uac00-\\ud7af]").containsMatchIn(t) -> "ko-KR"
            Regex("[\\u3400-\\u9fff]").containsMatchIn(t) -> if (t != Lyrics.simpOf(t)) "zh-TW" else "zh-CN"; else -> "en-US" } }
}

/* The CC key's invisible screen: the microphone permission (once; playback capture needs it), then the system's "start
   recording or casting?", then the capture itself (CaptionService) */
class CaptionStart : Activity() {
    override fun onCreate(b: Bundle?) { super.onCreate(b); overridePendingTransition(0, 0)
        if (Build.VERSION.SDK_INT < 33) { Captions.fail(this, getString(R.string.cap_old)); return done() }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), 1)
        else ask() }
    override fun onRequestPermissionsResult(code: Int, p: Array<out String>, r: IntArray) {
        if (r.firstOrNull() == PackageManager.PERMISSION_GRANTED) ask() else { Captions.fail(this, getString(R.string.cap_nomic)); done() } }
    private fun ask() { runCatching { @Suppress("DEPRECATION") startActivityForResult(getSystemService(MediaProjectionManager::class.java).createScreenCaptureIntent(), 2) }
        .onFailure { Captions.fail(this, getString(R.string.cap_fail)); done() } }
    @Deprecated("Deprecated in Java")
    override fun onActivityResult(req: Int, res: Int, data: Intent?) {
        if (req == 2 && res == RESULT_OK && data != null) runCatching {
            startForegroundService(Intent(this, CaptionService::class.java).putExtra("code", res).putExtra("data", data)) }
            .onFailure { Captions.fail(this, getString(R.string.cap_fail)) }
        done() }
    private fun done() { if (!isFinishing) { finish(); overridePendingTransition(0, 0) } }
}

/* Runs while the captions are on: holds the capture (a foreground service of the media projection type, with its
   notification and a stop key), pumps the sound into a pipe, keeps the recogniser listening to it */
class CaptionService : Service() {
    private val main = Handler(Looper.getMainLooper())
    private var mp: MediaProjection? = null
    private var rec: AudioRecord? = null
    @Volatile private var out: ParcelFileDescriptor.AutoCloseOutputStream? = null
    private var inp: ParcelFileDescriptor? = null
    private var sr: SpeechRecognizer? = null
    private var onDevice = false
    @Volatile private var alive = false
    private var errs = 0
    private var gone = 0L

    override fun onBind(i: Intent?): IBinder? = null

    override fun onStartCommand(i: Intent?, flags: Int, id: Int): Int {
        if (i?.action == "stop") { Captions.stop(this); return START_NOT_STICKY }
        val code = i?.getIntExtra("code", 0) ?: 0
        @Suppress("DEPRECATION") val data: Intent? = i?.getParcelableExtra("data")
        if (data == null || alive) return START_NOT_STICKY
        startForeground(7, note(), if (Build.VERSION.SDK_INT >= 29) ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION else 0)
        runCatching { begin(code, data) }.onFailure { Captions.fail(this, getString(R.string.cap_fail)); stopSelf() }
        return START_NOT_STICKY }

    private fun note(): Notification { val nm = getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(NotificationChannel("captions", getString(R.string.cap_name), NotificationManager.IMPORTANCE_LOW))
        val stop = PendingIntent.getService(this, 7, Intent(this, CaptionService::class.java).setAction("stop"), PendingIntent.FLAG_IMMUTABLE)
        return Notification.Builder(this, "captions").setSmallIcon(R.drawable.w_cap).setContentTitle(getString(R.string.cap_name))
            .setContentText(getString(R.string.cap_note)).setOngoing(true)
            .addAction(Notification.Action.Builder(null, getString(R.string.cap_stop), stop).build()).build() }

    @Suppress("MissingPermission")
    private fun begin(code: Int, data: Intent) {
        val p = getSystemService(MediaProjectionManager::class.java).getMediaProjection(code, data) ?: throw IllegalStateException("projection")
        mp = p; p.registerCallback(object : MediaProjection.Callback() { override fun onStop() { main.post { Captions.stop(this@CaptionService) } } }, main)
        val cfg = AudioPlaybackCaptureConfiguration.Builder(p).addMatchingUsage(AudioAttributes.USAGE_MEDIA)
            .addMatchingUsage(AudioAttributes.USAGE_UNKNOWN).addMatchingUsage(AudioAttributes.USAGE_GAME).build()
        val fmt = AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT).setSampleRate(RATE).setChannelMask(AudioFormat.CHANNEL_IN_MONO).build()
        val buf = maxOf(AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT), RATE / 5 * 2)
        val r = AudioRecord.Builder().setAudioFormat(fmt).setBufferSizeInBytes(buf * 2).setAudioPlaybackCaptureConfig(cfg).build()
        rec = r; r.startRecording(); alive = true; Captions.started()
        /* the sound into whichever pipe the recogniser is reading now */
        Thread { val b = ByteArray(buf); while (alive) { val n = r.read(b, 0, b.size); if (n > 0) runCatching { out?.write(b, 0, n) } } }.start()
        onDevice = SpeechRecognizer.isOnDeviceRecognitionAvailable(this)
        if (!onDevice && !SpeechRecognizer.isRecognitionAvailable(this)) { Captions.fail(this, getString(R.string.cap_norec)); stopSelf(); return }
        listen(); main.postDelayed(watch, 3000); MusicWidget.render(this, true) }

    /* off by itself once what plays is a song in a favourite player again, or nothing has played for two minutes */
    private val watch: Runnable = object : Runnable { override fun run() { if (!alive) return
        val mc = runCatching { MusicWidget.controller(this@CaptionService) }.getOrNull()
        if (mc != null && !Captions.eligible(this@CaptionService, mc)) { Captions.stop(this@CaptionService); return }
        val playing = mc != null && MusicWidget.playing(mc); if (playing) gone = 0 else if (gone == 0L) gone = SystemClock.uptimeMillis()
        else if (SystemClock.uptimeMillis() - gone > 120000) { Captions.stop(this@CaptionService); return }
        main.postDelayed(this, 3000) } }

    /* one listening session: a fresh pipe, the recogniser told to read it as a stream in segments, results as they come */
    private fun listen() { if (!alive) return
        runCatching { out?.close() }; runCatching { inp?.close() }
        val pipe = ParcelFileDescriptor.createPipe(); inp = pipe[0]; out = ParcelFileDescriptor.AutoCloseOutputStream(pipe[1])
        val s = sr ?: (if (onDevice) SpeechRecognizer.createOnDeviceSpeechRecognizer(this) else SpeechRecognizer.createSpeechRecognizer(this)).also { sr = it; it.setRecognitionListener(L) }
        val it = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, Captions.lang(this)).putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
            .putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true)
            .putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE, pipe[0]).putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_CHANNEL_COUNT, 1)
            .putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_ENCODING, AudioFormat.ENCODING_PCM_16BIT).putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_SAMPLING_RATE, RATE)
            .putExtra(RecognizerIntent.EXTRA_SEGMENTED_SESSION, RecognizerIntent.EXTRA_AUDIO_SOURCE)
        runCatching { s.startListening(it) }.onFailure { again(500) } }
    private fun again(ms: Long) { main.removeCallbacks(relisten); main.postDelayed(relisten, ms) }
    private val relisten = Runnable { runCatching { sr?.cancel() }; listen() }
    /* the on-device model doesn't have this language (and can't fetch it now): the phone's default recogniser instead */
    private fun fallBack(): Boolean { if (!onDevice || !SpeechRecognizer.isRecognitionAvailable(this)) return false
        if (Build.VERSION.SDK_INT >= 34) runCatching { sr?.triggerModelDownload(Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE, Captions.lang(this))) }
        runCatching { sr?.destroy() }; sr = null; onDevice = false; again(300); return true }

    private val L = object : RecognitionListener {
        private fun text(b: Bundle?) = b?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull() ?: ""
        override fun onPartialResults(b: Bundle?) { val t = text(b); if (t.isNotBlank()) Captions.heard(t, false) }
        override fun onSegmentResults(b: Bundle) { errs = 0; Captions.heard(text(b), true) }
        override fun onResults(b: Bundle?) { errs = 0; Captions.heard(text(b), true); again(100) }
        override fun onEndOfSegmentedSession() { again(100) }
        override fun onError(e: Int) { if (!alive) return
            when (e) {
                SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> again(100)
                SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED, SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE ->
                    if (!fallBack()) Captions.fail(this@CaptionService, getString(R.string.cap_nolang))
                SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> Captions.fail(this@CaptionService, getString(R.string.cap_nomic))
                else -> { errs++
                    if (errs == 4 && fallBack()) return
                    if (errs > 8) Captions.fail(this@CaptionService, getString(R.string.cap_fail)) else again(400L * errs) } } }
        override fun onReadyForSpeech(p: Bundle?) {}
        override fun onBeginningOfSpeech() {}
        override fun onRmsChanged(v: Float) {}
        override fun onBufferReceived(b: ByteArray?) {}
        override fun onEndOfSpeech() {}
        override fun onEvent(t: Int, p: Bundle?) {}
    }

    override fun onDestroy() { alive = false; main.removeCallbacksAndMessages(null)
        runCatching { sr?.destroy() }; sr = null; runCatching { out?.close() }; runCatching { inp?.close() }
        runCatching { rec?.stop() }; runCatching { rec?.release() }; rec = null; runCatching { mp?.stop() }; mp = null
        super.onDestroy() }

    companion object { const val RATE = 16000 }
}
