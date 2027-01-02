package app.bg.g

import android.content.Intent
import android.net.Uri
import android.provider.Settings
import androidx.core.content.FileProvider
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest

/* A new version of the App, downloaded and handed to the phone's installer (js/appupdate.js). install({url, sha, code}):
   the package goes to the cache, its SHA-256 must match and it must be this very App with that build number; then the
   installer opens and asks the user (Android itself refuses a package signed with another key). The first time, Android
   wants "install unknown apps" allowed for this App: its page opens, and coming back goes on from there. Events:
   progress {pct}. Errors: net (not downloaded), bad (not the right package), denied (not allowed to install). */
@CapacitorPlugin(name = "AppUpdate")
class AppUpdatePlugin : Plugin() {
    private var waiting: PluginCall? = null
    private var ready: File? = null

    /* packages already installed, or given up on, are cleared out */
    override fun load() { dir().listFiles()?.forEach { if ((it.nameWithoutExtension.toLongOrNull() ?: 0) <= myCode()) it.delete() } }

    private fun dir() = File(context.cacheDir, "update").apply { mkdirs() }
    private fun myCode() = runCatching { context.packageManager.getPackageInfo(context.packageName, 0).let { if (android.os.Build.VERSION.SDK_INT >= 28) it.longVersionCode else @Suppress("DEPRECATION") it.versionCode.toLong() } }.getOrDefault(0L)

    @PluginMethod
    fun install(call: PluginCall) {
        val url = call.getString("url") ?: ""
        val sha = call.getString("sha") ?: ""
        val code = call.getInt("code", 0) ?: 0
        if (!url.startsWith("https://") || sha.length != 64 || code <= myCode()) { call.reject("bad"); return }
        Thread {
            val f = File(dir(), "$code.apk")
            try {
                if (!f.exists() || digest(f) != sha) {
                    dir().listFiles()?.forEach { it.delete() }
                    val part = File(dir(), "$code.part")
                    fetch(url, part)
                    if (digest(part) != sha || !part.renameTo(f)) { part.delete(); call.reject("bad"); return@Thread }
                }
                val p = context.packageManager.getPackageArchiveInfo(f.path, 0)
                if (p == null || p.packageName != context.packageName) { f.delete(); call.reject("bad"); return@Thread }
            } catch (e: Exception) { call.reject("net"); return@Thread }
            activity.runOnUiThread { allowed(call, f) }
        }.start()
    }

    private fun allowed(call: PluginCall, f: File) {
        if (context.packageManager.canRequestPackageInstalls()) { hand(call, f); return }
        waiting = call; ready = f
        try { activity.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + context.packageName))) }
        catch (e: Exception) { waiting = null; call.reject("denied") }
    }

    /* back from Android's "install unknown apps" page */
    override fun handleOnResume() {
        super.handleOnResume()
        val call = waiting ?: return
        val f = ready ?: return
        waiting = null; ready = null
        if (context.packageManager.canRequestPackageInstalls()) hand(call, f) else call.reject("denied")
    }

    private fun hand(call: PluginCall, f: File) {
        try {
            val u = FileProvider.getUriForFile(context, context.packageName + ".fileprovider", f)
            activity.startActivity(Intent(Intent.ACTION_VIEW).setDataAndType(u, "application/vnd.android.package-archive")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION))
            call.resolve()
        } catch (e: Exception) { call.reject("denied") }
    }

    private fun fetch(url: String, to: File) {
        val c = URL(url).openConnection() as HttpURLConnection
        try {
            c.connectTimeout = 15000; c.readTimeout = 30000
            if (c.responseCode != 200) throw java.io.IOException("http " + c.responseCode)
            val all = c.contentLengthLong
            var got = 0L
            var shown = -1
            c.inputStream.use { i -> to.outputStream().use { o ->
                val b = ByteArray(65536)
                while (true) {
                    val n = i.read(b)
                    if (n < 0) break
                    o.write(b, 0, n); got += n
                    val pct = if (all > 0) (got * 100 / all).toInt() else 0
                    if (pct != shown) { shown = pct; notifyListeners("progress", JSObject().put("pct", pct)) }
                }
            } }
        } finally { c.disconnect() }
    }

    private fun digest(f: File): String {
        val m = MessageDigest.getInstance("SHA-256")
        f.inputStream().use { i -> val b = ByteArray(65536); while (true) { val n = i.read(b); if (n < 0) break; m.update(b, 0, n) } }
        return m.digest().joinToString("") { "%02x".format(it) }
    }
}
