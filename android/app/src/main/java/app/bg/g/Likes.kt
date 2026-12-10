package app.bg.g

import android.content.Context
import android.media.session.MediaController
import android.os.Handler
import android.os.Looper
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

/* Liking the song playing, and knowing whether it's liked, for the widget's double tap and its heart.
   Spotify (its app, or Spotify inside bG): through Spotify's own Web API with the login the page made (js/widget.js
   sends it; a refreshed token goes back to the page): the song is found as Spotify's "currently playing", then saved
   to or removed from Liked Songs, and whether it's there is asked once per song. Its media session's own buttons
   aren't used: they don't save to Liked Songs. Any other player: its own like key in its media session (Fav), checked
   a moment later; if the player didn't take it, the heart goes back and the page writes a letter saying why (with what
   the player does offer) */
object Likes {
    const val SPOTIFY = "com.spotify.music"
    private val main = Handler(Looper.getMainLooper())
    private fun p(ctx: Context) = ctx.getSharedPreferences("bgw", Context.MODE_PRIVATE)

    /* the login, from the page */
    fun setSpotify(ctx: Context, cid: String?, a: String?, r: String?, x: Long) {
        val e = p(ctx).edit(); if (cid.isNullOrBlank() || r.isNullOrBlank()) e.remove("sp_cid").remove("sp_a").remove("sp_r").remove("sp_x")
        else if (x >= p(ctx).getLong("sp_x", 0)) e.putString("sp_cid", cid).putString("sp_a", a).putString("sp_r", r).putLong("sp_x", x)
        e.apply() }
    fun spotifyLogin(ctx: Context): JSONObject? { val s = p(ctx); val r = s.getString("sp_r", null) ?: return null
        return JSONObject().put("a", s.getString("sp_a", "")).put("r", r).put("x", s.getLong("sp_x", 0)) }
    fun hasSpotify(ctx: Context) = p(ctx).getString("sp_r", null) != null
    private fun token(ctx: Context): String? { val s = p(ctx)
        val cid = s.getString("sp_cid", null) ?: return null; val r = s.getString("sp_r", null) ?: return null
        if (System.currentTimeMillis() < s.getLong("sp_x", 0)) return s.getString("sp_a", null)
        val j = http("https://accounts.spotify.com/api/token", "POST", null,
            "grant_type=refresh_token&refresh_token=" + URLEncoder.encode(r, "UTF-8") + "&client_id=" + URLEncoder.encode(cid, "UTF-8")) ?: return null
        val o = JSONObject(j); val a = o.optString("access_token").ifBlank { return null }
        s.edit().putString("sp_a", a).putString("sp_r", o.optString("refresh_token").ifBlank { r })
            .putLong("sp_x", System.currentTimeMillis() + (o.optLong("expires_in", 3600) - 60) * 1000).apply()
        return a }
    private fun http(url: String, method: String, tok: String?, form: String? = null): String? = runCatching {
        (URL(url).openConnection() as HttpURLConnection).run {
            requestMethod = method; connectTimeout = 8000; readTimeout = 8000
            if (tok != null) setRequestProperty("Authorization", "Bearer $tok")
            if (form != null) { doOutput = true; setRequestProperty("Content-Type", "application/x-www-form-urlencoded"); outputStream.use { it.write(form.toByteArray()) } }
            else if (method == "PUT" || method == "DELETE") { doOutput = method == "PUT"; if (doOutput) { setRequestProperty("Content-Length", "0"); outputStream.close() } }
            if (responseCode !in 200..299) null else inputStream.bufferedReader().readText() } }.getOrNull()

    /* is this session's song Spotify's? */
    fun isSpotify(ctx: Context, c: MediaController) = (c.packageName == SPOTIFY || (c.packageName == ctx.packageName && Fav.of(c)?.id == "bg.like")) && hasSpotify(ctx)

    /* songs as Spotify knows them: song key → track id and whether it's in Liked Songs */
    private class Sp(val id: String, var on: Boolean)
    private val known = mutableMapOf<String, Sp?>(); private val asking = mutableSetOf<String>()
    private fun norm(s: String?) = (s ?: "").lowercase().replace(Regex("[\\s\\p{Punct}（）【】「」·]"), "")
    private fun find(ctx: Context, key: String, title: String?): Sp? {
        val t = token(ctx) ?: return null
        val j = http("https://api.spotify.com/v1/me/player/currently-playing", "GET", t)?.let { JSONObject(it) } ?: return null
        val it = j.optJSONObject("item") ?: return null; val id = it.optString("id").ifBlank { return null }
        val n = norm(it.optString("name")); val want = norm(title)
        if (want.isNotEmpty() && n.isNotEmpty() && !n.contains(want) && !want.contains(n)) return null
        val on = http("https://api.spotify.com/v1/me/tracks/contains?ids=$id", "GET", t)?.let { JSONArray(it).optBoolean(0) } ?: false
        return Sp(id, on) }

    /* whether the song is liked: known now (null: not known) — and, for Spotify, asked in the background the first time, then the widget drawn again */
    fun liked(ctx: Context, c: MediaController): Boolean? {
        val key = MusicWidget.songKey(c)
        if (isSpotify(ctx, c)) { synchronized(known) { if (known.containsKey(key)) return known[key]?.on; if (!asking.add(key)) return null }
            val title = MusicWidget.title(c.metadata); val app = ctx.applicationContext
            Thread { val r = runCatching { find(app, key, title) }.getOrNull(); synchronized(known) { known[key] = r; asking.remove(key) }
                main.post { MusicWidget.render(app, true) } }.start()
            return null }
        return Fav.of(c)?.on }

    /* like or take back; done(ok, on) on the main thread */
    fun toggle(ctx: Context, c: MediaController, done: (Boolean, Boolean) -> Unit) {
        val app = ctx.applicationContext; val key = MusicWidget.songKey(c)
        if (isSpotify(ctx, c)) { val title = MusicWidget.title(c.metadata)
            val cur = synchronized(known) { known[key] }
            Thread { val sp = cur ?: runCatching { find(app, key, title) }.getOrNull()
                if (sp == null) { main.post { done(false, false) }; return@Thread }
                val on = !sp.on; val t = token(app)
                val ok = t != null && http("https://api.spotify.com/v1/me/tracks?ids=" + sp.id, if (on) "PUT" else "DELETE", t) != null
                if (ok) { sp.on = on; synchronized(known) { known[key] = sp } }
                main.post { done(ok, on) } }.start(); return }
        val f = Fav.of(c) ?: run { report(app, c); done(false, false); return }
        val on = !f.on; runCatching { Fav.set(c, f, on) }
        /* the player says what it did a moment later: if its like didn't turn, it didn't take it */
        main.postDelayed({ val now = MusicWidget.controller(app)?.takeIf { MusicWidget.songKey(it) == key }?.let { Fav.of(it) }
            if (now != null && now.on == on) done(true, on) else { report(app, c); done(false, f.on) } }, 1500) }

    /* what this player offers other apps, for the page's letter (its custom actions' names, whether it takes a rating) */
    private fun report(ctx: Context, c: MediaController) {
        val acts = JSONArray(); c.playbackState?.customActions?.forEach { acts.put(it.name.toString()) }
        val o = JSONObject().put("pkg", c.packageName).put("app", runCatching { ctx.packageManager.getApplicationLabel(ctx.packageManager.getApplicationInfo(c.packageName, 0)).toString() }.getOrDefault(c.packageName))
            .put("acts", acts).put("rate", c.ratingType).put("sp", c.packageName == SPOTIFY).put("t", System.currentTimeMillis())
        p(ctx).edit().putString("favfail", o.toString()).apply(); WidgetPlugin.favFailed(o) }
    fun takeReport(ctx: Context): String? { val s = p(ctx); val r = s.getString("favfail", null); if (r != null) s.edit().remove("favfail").apply(); return r }
}
