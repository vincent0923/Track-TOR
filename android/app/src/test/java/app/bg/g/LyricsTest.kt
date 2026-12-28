package app.bg.g

import org.junit.Assert.assertEquals
import org.junit.Test

/* a song's name as the lyric servers are asked for it, against the page's lyrClean / lyrFull (js/p1music.js) */
class LyricsTest {
    @Test fun names() {
        val of = { t: String -> Lyrics.clean(t) + "|" + Lyrics.full(t) }
        assertEquals("情非得已|情非得已 (温柔版)", of("情非得已 - 温柔版"))
        assertEquals("情非得已|情非得已 (温柔版)", of("情非得已 (温柔版)"))
        assertEquals("Song|", of("Song - Remastered 2011")); assertEquals("歌|", of("歌 (feat. 某人)"))
        assertEquals("Song|Song (Live)", of("Song - Live")); assertEquals("晴天|", of("晴天")) }
    /* the right recording wins: 2:55 against the 2:40 one of the same name */
    @Test fun version() {
        val c = { n: String, d: Long -> Lyrics.Cand("kugou", "1", n, listOf("赵乃吉"), d) { null } }
        val f = { x: Lyrics.Cand, t: String -> Lyrics.fit(x, t, "赵乃吉", "赵乃吉", 175000) }
        assertEquals(true, f(c("情非得已(温柔版)", 175333), "情非得已 (温柔版)").ok); assertEquals(false, f(c("情非得已", 160679), "情非得已").ok) }
}
