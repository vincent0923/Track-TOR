package app.bg.g

import android.media.MediaMetadata
import android.media.Rating
import android.media.session.MediaController

/* a player's own like key, when it offers one: a custom action named like / love / favourite / 收藏 / 喜欢 (its name or
   id says whether the song is liked already: "remove", "unlike", 取消…), or else a heart or thumbs-up rating. 薄g's own
   session offers "bg.like" while the page can like the song (Spotify inside bG) */
object Fav {
    private val FAV = Regex("like|love|favou?rite|heart|thumbs?.?up|收藏|喜欢|红心", RegexOption.IGNORE_CASE)
    private val FAV_NOT = Regex("dislike|thumbs?.?down|不喜欢|不感兴趣", RegexOption.IGNORE_CASE)
    private val FAV_ON = Regex("remove|unlike|unlove|unfav|取消|已收藏|已喜欢", RegexOption.IGNORE_CASE)
    class F(val id: String?, val rate: Int, val on: Boolean)
    fun of(c: MediaController): F? {
        val st = c.playbackState
        val a = st?.customActions?.firstOrNull { a -> val k = a.action + " " + a.name; FAV.containsMatchIn(k) && !FAV_NOT.containsMatchIn(k) }
        if (a != null) return F(a.action, 0, FAV_ON.containsMatchIn(a.action + " " + a.name))
        if (c.ratingType == Rating.RATING_HEART || c.ratingType == Rating.RATING_THUMB_UP_DOWN) {
            val r = runCatching { c.metadata?.getRating(MediaMetadata.METADATA_KEY_USER_RATING) }.getOrNull()
            return F(null, c.ratingType, r != null && r.isRated && (if (c.ratingType == Rating.RATING_HEART) r.hasHeart() else r.isThumbUp)) }
        return null
    }
    fun set(c: MediaController, f: F, on: Boolean) { val t = c.transportControls
        if (f.id != null) t.sendCustomAction(f.id, null)
        else t.setRating(if (f.rate == Rating.RATING_THUMB_UP_DOWN) Rating.newThumbRating(on) else Rating.newHeartRating(on)) }
}
