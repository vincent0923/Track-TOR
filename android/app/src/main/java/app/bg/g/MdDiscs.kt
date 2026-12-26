package app.bg.g

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest

/* MiniDiscs added after this App was built (js/mdota.js has the whole story). The web copy's css/themes/manifest.json has
   under "md" the hash of the disc list ("list", the lines of MD_SHELLS in js/mddiscs.js) and of every picture ("img").
   What differs from the App's own copy of that file is fetched, its hash checked, and kept in files/mdflow: the pictures
   as <id>-<hash>.webp and the state in discs.json { app: the App it was got for, list, img: { id: hash } }. A disc whose
   picture could not be had is left out until the next try. The page and the widget both use what is here */
object MdDiscs {
    private const val BASE = "https://vincent0923.github.io/Track-TOR/"
    class State(val list: String, val img: Map<String, String>)

    fun body(js: String) = js.substringAfter("const MD_SHELLS = {", "").substringBefore("\n};", "")
    fun hash(b: ByteArray) = MessageDigest.getInstance("SHA-1").digest(b).joinToString("") { "%02x".format(it) }.take(8)
    /* the list without the discs that have no picture; one disc a line */
    fun without(list: String, gone: Set<String>) = if (gone.isEmpty()) list else
        list.split("\n").filter { l -> l.isNotBlank() && Regex("^\\s*\"([\\w-]+)\"").find(l)?.groupValues?.get(1) !in gone }.joinToString("\n", "\n").trimEnd(',')

    private fun dir(ctx: Context) = File(ctx.filesDir, "mdflow")
    private fun app(ctx: Context) = runCatching { ctx.packageManager.getPackageInfo(ctx.packageName, 0).lastUpdateTime }.getOrDefault(0L)
    private fun file(ctx: Context, id: String, h: String) = File(dir(ctx), "$id-$h.webp")
    private fun strs(o: JSONObject?): Map<String, String> = o?.keys()?.asSequence()?.associateWith { o.optString(it) } ?: emptyMap()

    @Volatile private var known = false
    @Volatile private var now: State? = null
    /* what is kept for this very App, or null: then its own list and pictures are the ones */
    fun kept(ctx: Context): State? { if (!known) synchronized(this) { if (!known) { now = runCatching {
            val o = JSONObject(File(dir(ctx), "discs.json").readText()); if (o.getLong("app") != app(ctx)) null else State(o.getString("list"), strs(o.optJSONObject("img"))) }.getOrNull(); known = true } }
        return now }
    fun picture(ctx: Context, id: String): Bitmap? = kept(ctx)?.img?.get(id)?.let { runCatching { BitmapFactory.decodeFile(file(ctx, id, it).path) }.getOrNull() }
    fun paths(ctx: Context): Map<String, String> = kept(ctx)?.img?.mapValues { file(ctx, it.key, it.value).path } ?: emptyMap()

    private fun get(path: String): ByteArray = (URL(BASE + path).openConnection() as HttpURLConnection).run { connectTimeout = 10000; readTimeout = 20000; useCaches = false
        try { if (responseCode != 200) throw java.io.IOException("$responseCode"); inputStream.use { it.readBytes() } } finally { disconnect() } }

    /* looks once (off the main thread); true when something changed */
    @Synchronized fun check(ctx: Context): Boolean {
        val own = JSONObject(ctx.assets.open("public/css/themes/manifest.json").use { it.readBytes().toString(Charsets.UTF_8) }).optJSONObject("md") ?: return false
        val web = JSONObject(get("css/themes/manifest.json?t=" + System.currentTimeMillis()).toString(Charsets.UTF_8)).optJSONObject("md") ?: return false
        val mine = strs(own.optJSONObject("img")); val want = strs(web.optJSONObject("img")); val before = kept(ctx)
        if (web.optString("list") == own.optString("list") && want == mine) { dir(ctx).deleteRecursively(); if (before == null) return false
            now = null; MdPick.reset(); Covers.reset(); return true }
        var list = body(get("js/mddiscs.js?v=" + web.optString("list")).toString(Charsets.UTF_8))
        /* the web copy is halfway through being replaced: next time */
        if (hash(list.toByteArray(Charsets.UTF_8)) != web.optString("list")) return false
        dir(ctx).mkdirs(); val img = LinkedHashMap<String, String>(); val gone = mutableSetOf<String>()
        for (id in MdPick.parse("const MD_SHELLS = {$list\n};").keys) { val h = want[id]
            if (h == null || !Regex("[0-9a-f]{8}").matches(h)) { gone += id; continue }
            if (mine[id] == h) continue
            val f = file(ctx, id, h)
            if (!f.exists() && runCatching { val b = get("img/mdflow/$id.webp?v=$h"); check(hash(b) == h)
                    val t = File(dir(ctx), "$id.tmp"); t.writeBytes(b); check(t.renameTo(f)) }.isFailure) { gone += id; continue }
            img[id] = h }
        list = without(list, gone)
        if (MdPick.parse("const MD_SHELLS = {$list\n};").size < 10) return false
        if (before != null && before.list == list && before.img == img) return false
        val t = File(dir(ctx), "discs.tmp"); t.writeText(JSONObject().put("app", app(ctx)).put("list", list).put("img", JSONObject(img as Map<*, *>)).toString()); if (!t.renameTo(File(dir(ctx), "discs.json"))) return false
        now = State(list, img); known = true; MdPick.reset(); Covers.reset()
        val keep = img.map { file(ctx, it.key, it.value).name }.toSet() + "discs.json"; dir(ctx).listFiles()?.forEach { if (it.name !in keep) it.delete() }
        return true }
}
