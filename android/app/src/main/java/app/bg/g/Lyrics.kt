package app.bg.g

import android.content.Context
import android.util.Base64
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

/* Timed lyrics looked up natively, the same as the page's (js/p1music.js lyrFetch / lyrCands / lyrFit): the lyric
   servers that are on, in their order (Wg.lySrc), then the others; a song found by its name, an artist's name, its
   length. For the lyrics over other apps when the page isn't there, and for the widget's settings: look a song up
   again, or choose its lyrics from everything the servers list for it. A song's lyrics chosen by hand are kept (prefs
   bgw "lypick", the last 60) and win over anything found, here and in the page */
object Lyrics {
    class Res(val lines: List<Pair<Long, String>>, var src: String = "", var cid: String = "", var nm: String = "", var ar: String = "")
    class Cand(val src: String, val id: String, val name: String, val artists: List<String>, val dur: Long, val pref: Int = 0, val get: () -> List<Pair<Long, String>>?)

    private fun enc(s: String) = URLEncoder.encode(s, "UTF-8")
    fun text(url: String, headers: Map<String, String> = emptyMap()): String? = runCatching {
        (URL(url).openConnection() as HttpURLConnection).run { connectTimeout = 8000; readTimeout = 8000
            setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android) bG"); headers.forEach { (k, v) -> setRequestProperty(k, v) }
            if (responseCode != 200) null else inputStream.bufferedReader().readText() } }.getOrNull()
    private fun json(url: String, h: Map<String, String> = emptyMap()) = text(url, h)?.let { runCatching { JSONObject(it) }.getOrNull() }
    private fun JSONArray?.objs(): List<JSONObject> = if (this == null) emptyList() else (0 until length()).mapNotNull { optJSONObject(it) }
    private fun names(a: JSONArray?) = a.objs().map { it.optString("name") }

    /* ---- names: traditional to simplified, the bits a server leaves out ---- */
    private val t2s by lazy { runCatching { if (android.os.Build.VERSION.SDK_INT >= 29) android.icu.text.Transliterator.getInstance("Hant-Hans") else null }.getOrNull() }
    private fun simp(x: String) = runCatching { t2s?.transliterate(x) }.getOrNull() ?: x
    fun simpOf(x: String) = simp(x)
    private fun norm(x: String) = simp(x).lowercase().replace(Regex("[\\s()（）\\[\\]【】《》〈〉「」『』“”‘’\\-–—'\"·.,:!?！？：，。]"), "")
    /* words too common to tell two artists apart ("of" in 《The Art of Explanation》); a part worth comparing is two
       characters of Chinese, Japanese or Korean, or three letters that aren't one of them (the page's lyrPartOk) */
    private val STOP = setOf("the","of","and","a","an","to","in","on","at","for","with","feat","ft","vs","by","my","me","you","de","la","le","el","los","das","der","die")
    private fun partOk(x: String) = if (CJK.containsMatchIn(x)) x.length >= 2 else x.length >= 3 && x !in STOP
    private val SPLIT = Regex("[\\s,，、&/;《》「」『』“”()（）\\[\\]【】]+|(?<=[\\u3400-\\u9fff])(?=[A-Za-z])|(?<=[A-Za-z])(?=[\\u3400-\\u9fff])")
    private fun parts(a: String) = a.split(SPLIT).map { norm(it) }.filter { partOk(it) }
    fun clean(t: String) = t.replace(Regex("\\s*[(（\\[【][^)）\\]】]*[)）\\]】]\\s*"), " ").replace(Regex("(?i)\\s+-\\s+.*(remaster|live|version|edit|mix|版).*$"), "").trim().ifEmpty { t }
    /* the name with its version, "情非得已 - 温柔版" as 情非得已 (温柔版), the way the servers write it (the page's lyrFull): asked too when
       the bare name finds nothing; "" when there is none, or it says nothing about the recording */
    private val SAME = Regex("remaster|重制|feat|ft\\.|with |soundtrack|原声|主题曲|片头|片尾|插曲", RegexOption.IGNORE_CASE)
    fun full(t0: String): String { val t = t0.trim(); return if (clean(t) == t || SAME.containsMatchIn(t)) "" else t.replace(Regex("\\s+-\\s+([^()（）]+)$"), " ($1)") }
    fun mainArtist(a: String) = a.split(Regex("(?i)\\s*(?:,|，|、|&|/|;| feat\\.? | ft\\.? | x )\\s*"))[0].trim()
    private val CJK = Regex("[\\u3040-\\u30ff\\u3400-\\u9fff\\uac00-\\ud7af]")

    /* how well a result fits (the page's lyrFit): sc to sort by, t the name's share, ok good enough to use unasked */
    class Fit(val sc: Double, val t: Int, val ok: Boolean)
    fun fit(c: Cand, title: String, artist: String, want0: String, dur: Long): Fit {
        val tn = norm(title); val n = norm(c.name); val t = if (n == tn) 4 else if (n.isNotEmpty() && tn.isNotEmpty() && (n.contains(tn) || tn.contains(n))) 2 else 0
        val want = parts(artist.ifEmpty { want0 })
        val a = if (want.isNotEmpty() && c.artists.any { x -> val xs = (parts(x) + norm(x)).filter { it.isNotEmpty() }; want.any { w -> xs.any { y -> y.contains(w) || w.contains(y) } } }) 3 else 0
        val d = if (dur > 0 && c.dur > 0) Math.abs(c.dur - dur) else Long.MAX_VALUE
        val dd = if (d < 1500) 3 else if (d < 3000) 2 else if (d < 5000) 1 else 0
        val ok = t > 0 && !(d != Long.MAX_VALUE && d > 10000) && (if (want.isNotEmpty()) (if (a > 0) t + a + dd >= 6 else t == 4 && d < 1000) else t + dd >= 6)
        return Fit(t + a + dd + c.pref * .5, t, ok) }
    private fun fits(cs: List<Cand>, title: String, artist: String, want: String, dur: Long) =
        cs.map { fit(it, title, artist, want, dur) to it }.filter { it.first.ok }.sortedByDescending { it.first.sc }.map { it.second }
    private fun pick(cs: List<Cand>, title: String, artist: String, want: String, dur: Long) = fits(cs, title, artist, want, dur).firstOrNull()

    /* ---- the servers: what each lists for a song (searches with title, artist; dur in ms) ---- */
    private val H163 = mapOf("Referer" to "https://music.163.com/")
    private val HQQ = mapOf("Referer" to "https://y.qq.com/")
    private fun lrclib(title: String, artist: String, dur: Long, want: String): List<Cand> {
        val base = "https://lrclib.net/api/"
        /* words without timing can't follow the song here: such an entry is left out, or it would stand in the way of a timed one */
        fun one(j: JSONObject) = if (!j.has("id") || j.isNull("syncedLyrics") || j.optString("syncedLyrics").isEmpty()) null else Cand("lrclib", j.optString("id"), j.optString("trackName"), listOf(j.optString("artistName")),
            (j.optDouble("duration", 0.0) * 1000).toLong(), 1) { LyricOverlay.parse(j.optString("syncedLyrics")) }
        val out = mutableListOf<Cand>()
        if (artist.isNotEmpty()) json(base + "get?track_name=" + enc(title) + "&artist_name=" + enc(artist) + (if (dur > 0) "&duration=" + Math.round(dur / 1000.0) else ""))?.let { one(it)?.let { c -> out += c } }
        for (u in listOf(base + "search?track_name=" + enc(title) + "&artist_name=" + enc(artist), base + "search?q=" + enc("$title $artist".trim()))) {
            if (pick(out, title, artist, want, dur) != null) break
            text(u)?.let { runCatching { JSONArray(it) }.getOrNull() }.objs().take(10).forEach { j -> one(j)?.let { out += it } } }
        return out }
    private fun netease(title: String, artist: String, dur: Long, want: String): List<Cand> {
        val q = enc("$title $artist".trim())
        fun get(id: String): () -> List<Pair<Long, String>>? = { json("https://music.163.com/api/song/lyric?id=$id&lv=-1&kv=-1&tv=-1", H163)?.optJSONObject("lrc")?.optString("lyric")?.let { LyricOverlay.parse(it) } }
        fun look(u: String, arK: String, durK: String) = json(u, H163)?.optJSONObject("result")?.optJSONArray("songs").objs().map { x -> val id = x.optString("id")
            Cand("netease", id, x.optString("name"), names(x.optJSONArray(arK)), x.optLong(durK), 0, get(id)) }
        val a = look("https://music.163.com/api/search/get?s=$q&type=1&limit=10", "artists", "duration")
        return if (pick(a, title, artist, want, dur) != null) a else a + look("https://music.163.com/api/cloudsearch/pc?s=$q&type=1&limit=10", "ar", "dt") }
    private fun qq(title: String, artist: String): List<Cand> {
        val req = JSONObject().put("req", JSONObject().put("module", "music.search.SearchCgiService").put("method", "DoSearchForQQMusicDesktop")
            .put("param", JSONObject().put("query", "$title $artist".trim()).put("num_per_page", 8).put("page_num", 1).put("search_type", 0)))
        val list = json("https://u.y.qq.com/cgi-bin/musicu.fcg?data=" + enc(req.toString()), HQQ)?.optJSONObject("req")?.optJSONObject("data")?.optJSONObject("body")?.optJSONObject("song")?.optJSONArray("list")
        return list.objs().map { x -> val mid = x.optString("mid")
            Cand("qq", mid, x.optString("name"), names(x.optJSONArray("singer")), x.optLong("interval") * 1000) {
                json("https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg?songmid=$mid&format=json&nobase64=1&g_tk=5381", HQQ)?.optString("lyric")
                    ?.replace(Regex("&#(\\d+);")) { m -> m.groupValues[1].toInt().toChar().toString() }?.let { LyricOverlay.parse(it) } } } }
    private fun kugou(title: String, artist: String, dur: Long): List<Cand> {
        val d = json("https://lyrics.kugou.com/search?ver=1&man=yes&client=pc&keyword=" + enc((if (artist.isNotEmpty()) "$artist - " else "") + title) + (if (dur > 0) "&duration=$dur" else ""))
        return d?.optJSONArray("candidates").objs().take(10).map { c -> val id = c.optString("id"); val key = c.optString("accesskey")
            Cand("kugou", id, c.optString("song"), c.optString("singer").split(Regex("[、,&/]")).map { it.trim() }, c.optLong("duration")) {
                json("https://lyrics.kugou.com/download?ver=1&client=pc&id=$id&accesskey=$key&fmt=lrc&charset=utf8")?.optString("content")?.takeIf { it.isNotEmpty() }
                    ?.let { runCatching { String(Base64.decode(it, Base64.DEFAULT), Charsets.UTF_8) }.getOrNull() }?.let { LyricOverlay.parse(it) } } } }
    private fun migu(title: String, artist: String): List<Cand> {
        val d = json("https://pd.musicapp.migu.cn/MIGUM3.0/v1.0/content/search_all.do?text=" + enc("$title $artist".trim()) + "&pageNo=1&pageSize=10&searchSwitch=" + enc("{\"song\":1}"))
        return d?.optJSONObject("songResultData")?.optJSONArray("result").objs().filter { it.optString("lyricUrl").isNotEmpty() }.map { x -> val u = x.optString("lyricUrl")
            Cand("migu", u, x.optString("name"), names(x.optJSONArray("singers")), 0) { text(u)?.let { LyricOverlay.parse(it) } } } }
    /* lyrics.ovh has words only, no timing: nothing to show over other apps, so not asked here */
    private val ASK = listOf("lrclib", "netease", "qq", "kugou", "migu")
    private val ZH = setOf("netease", "qq", "kugou", "migu")
    private fun search(id: String, title: String, artist: String, dur: Long, want: String): List<Cand> = runCatching { when (id) {
        "lrclib" -> lrclib(title, artist, dur, want); "netease" -> netease(title, artist, dur, want); "qq" -> qq(title, artist)
        "kugou" -> kugou(title, artist, dur); "migu" -> migu(title, artist); else -> emptyList() } }.getOrDefault(emptyList())

    /* the lyrics of a song: a pick first, then the servers on (their order; none set, songs in Chinese ask the Chinese
       ones first), then the others; each with the name as it is, in simplified and traditional, and without the artist */
    /* not a song, so nothing is looked up (the page's lyrNotSong): longer than 15 minutes, or named like a chapter */
    private val NOT_SONG = Regex("^\\s*(?:(?:track|chapter|part|kapitel|disc|cd|ch\\.?)\\s*\\d+|0\\d+)(?:\\s*[-–—:._].*)?\\s*$|^\\s*第\\s*[\\d一二三四五六七八九十百千零〇两]+\\s*[章节集回部卷讲课]", RegexOption.IGNORE_CASE)
    fun notSong(title: String, dur: Long) = dur > 15 * 60000 || NOT_SONG.containsMatchIn(title)
    fun find(ctx: Context, title0: String, artist0: String, dur: Long): Res? {
        if (notSong(title0, dur)) return null
        val cjk = CJK.containsMatchIn(clean(title0) + mainArtist(artist0))
        val src = Wg.lySrc(ctx); val on = src.on
        val ord = src.ord?.let { o -> compareBy<String> { o.indexOf(it).let { i -> if (i < 0) 99 else i } } } ?: compareBy { if ((it in ZH) == cjk) 0 else 1 }
        val list = ASK.filter { it in on }.sortedWith(ord) + ASK.filter { it !in on }.sortedWith(ord)
        return look(list, title0, artist0, dur) }
    /* the servers in this order; from each the ones that fit, best first, until one has timed words (a server lists the same
       song several times), three at most */
    fun look(list: List<String>, title0: String, artist0: String, dur: Long): Res? {
        val title = clean(title0); val artist = mainArtist(artist0); val cjk = CJK.containsMatchIn(title + artist)
        val vars = mutableListOf(title to artist)
        if (cjk) (simp(title) to simp(artist)).let { if (it !in vars) vars += it }
        full(title0).let { if (it.isNotEmpty()) vars += it to artist }
        if (artist.isNotEmpty()) vars += title to ""
        for (id in list) for ((t, a) in vars) for (c in fits(search(id, t, a, dur, artist0), t, a, artist0, dur).take(3)) {
            val ls = runCatching { c.get() }.getOrNull() ?: continue
            return Res(ls, id, c.id, c.name, c.artists.filter { it.isNotEmpty() }.joinToString(" / ")) }
        return null }

    /* everything the servers list for a song whose name is related, best fitting first (at most 12). A server also lists
       songs it has no words for: each one's lyrics are fetched here, and only those with timed words are given (as the page's lyrCands) */
    fun cands(title0: String, artist0: String, dur: Long): List<Cand> {
        val title = clean(title0); val artist = mainArtist(artist0)
        val full = full(title0)
        fun run(title: String, a: String): List<Cand> { val out = arrayOfNulls<List<Cand>>(ASK.size)
            ASK.mapIndexed { i, id -> Thread { out[i] = search(id, title, a, dur, artist0) }.apply { start() } }.forEach { it.join() }
            return out.filterNotNull().flatten() }
        var all = run(title, artist); if (full.isNotEmpty()) all = run(full, artist) + all; if (artist.isNotEmpty() && all.size < 6) all = all + run(title, "")
        val seen = HashSet<String>()
        val top = all.filter { seen.add(it.src + "|" + it.id) }.map { c -> val f = fit(c, title, artist, artist0, dur)
                (if (full.isEmpty()) f else fit(c, full, artist, artist0, dur).let { if (it.sc > f.sc) it else f }) to c }.filter { it.first.t > 0 }
            .sortedByDescending { it.first.sc }.take(16).map { it.second }
        val got = arrayOfNulls<List<Pair<Long, String>>>(top.size)
        top.mapIndexed { i, c -> Thread { got[i] = runCatching { c.get() }.getOrNull() }.apply { start() } }.forEach { it.join() }
        return top.mapIndexedNotNull { i, c -> got[i]?.takeIf { it.size > 2 }?.let { ls -> Cand(c.src, c.id, c.name, c.artists, c.dur, c.pref) { ls } } }.take(12) }

    /* ---- picks by hand, by song (title|artist) ---- */
    private fun prefs(ctx: Context) = ctx.getSharedPreferences("bgw", Context.MODE_PRIVATE)
    private fun picks(ctx: Context) = runCatching { JSONObject(prefs(ctx).getString("lypick", "{}") ?: "{}") }.getOrDefault(JSONObject())
    fun pick(ctx: Context, key: String): Res? = picks(ctx).optJSONObject(key)?.let { fromJs(it) }
    fun setPick(ctx: Context, key: String, r: Res?) = setPick(ctx, key, r?.let { toJs(it) })
    /* kept as the page gave it (words without timing too, the page uses them) */
    fun setPick(ctx: Context, key: String, o: JSONObject?) { val m = picks(ctx); m.remove(key); if (o != null) m.put(key, o)
        val ks = m.keys().asSequence().toList(); ks.take(maxOf(0, ks.size - 60)).forEach { m.remove(it) }
        prefs(ctx).edit().putString("lypick", m.toString()).apply() }
    /* as the page keeps them: {sync, lines: [{t, w}], src, cid, nm, ar} */
    fun toJs(r: Res): JSONObject = JSONObject().put("sync", 1).put("src", r.src).put("cid", r.cid).put("nm", r.nm).put("ar", r.ar)
        .put("lines", JSONArray().apply { r.lines.forEach { put(JSONObject().put("t", it.first).put("w", it.second)) } })
    fun fromJs(o: JSONObject): Res? { val a = o.optJSONArray("lines") ?: return null
        val ls = (0 until a.length()).mapNotNull { a.optJSONObject(it) }.map { it.optLong("t") to it.optString("w") }
        return if (o.optInt("sync", 1) == 0 || ls.size < 3) null else Res(ls, o.optString("src"), o.optString("cid"), o.optString("nm"), o.optString("ar")) }
}
