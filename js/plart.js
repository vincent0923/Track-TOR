/* 薄g · the music players' cover from song to song, in every cover style (Cover Flow's plain cover, MDFlow, Vinyl Flow,
   CD Flow). The player bar and the full player are rebuilt whenever anything in them changes, so the cover showing is
   kept as one element and put back into each rebuild of the same song and style. A new song slides in like a carousel: next
   from the right (the old one leaving to the left), previous from the left, in 0.3 s, once its pictures are decoded. A style that needs to read
   the new song first (MDFlow's disc colours, window.mdPlWait) keeps the old cover up until it's ready, at most 1.5 s, so
   no stand-in flashes for a moment. One change at a time: whatever comes while a cover is moving (a sharper picture of
   the same song, the next song) waits for it to finish. The same song's new picture fades in over the old one. Web
   Animations, so a rebuild in the middle doesn't restart them; translate and opacity only, so the players' own
   transforms stay as they are */
(function(){
  const PL = {};
  let dir = 1;
  if(typeof window.spCmd === "function"){
    const orig = window.spCmd;
    window.spCmd = function(kind){ if(kind === "prev") dir = -1; else if(kind === "next" || kind === "chnext") dir = 1; return orig.apply(this, arguments); };
  }
  const styleKey = () => { const de = document.documentElement; return ["mdflow", "vinylflow", "cdflow"].filter(c => de.classList.contains(c)).join() + "|" + de.dataset.theme + "|" + de.dataset.mode; };
  /* a song is its title and artist; its picture can change under it (players send the title first, the cover a moment
     later, sometimes in steps) and is swapped in place, without sliding again */
  const songKey = s => s ? [s.title || "", s.artist || ""].join("|") : "";
  const artOf = s => (s && s.art) || "";
  function repaint(kind){
    if(kind === "mini"){ const m = document.getElementById("mini"); if(m && typeof spPaint === "function"){ m._h = ""; spPaint(); } }
    else if(typeof spPaintSheet === "function"){ const f = document.querySelector(".sheet.on .sp-full"); if(f){ f._h = ""; spPaintSheet(); } }
  }
  function keep(kind, box, sel){
    const cur = box && box.querySelector(sel);
    if(!cur) return;
    const st = PL[kind] || (PL[kind] = {});
    if(cur === st.node) return;
    const s = typeof SP !== "undefined" ? SP.st : null, sk = songKey(s), sty = styleKey(), key = sk + "#" + artOf(s) + "#" + sty;
    const prev = st.node && st.box === box ? st.node : null;
    const put = () => {
      if(cur.classList.contains("on") !== prev.classList.contains("on")) prev.classList.toggle("on");
      cur.replaceWith(prev);
      if(st.out && st.outLive && !st.out.isConnected) prev.before(st.out);
    };
    if(prev && st.key === key){ put(); return; }
    const same = prev && st.sty === sty, turn = same && st.sk !== sk;
    if(same && st.outLive){ put(); st.later = true; return; }
    /* the phone's player: a new song whose own cover hasn't come yet keeps the old one up (at most 1.8 s), so it
       slides once, with its cover. Songs of one album share theirs, and some players never have one: no waiting */
    if(turn && SP.sys && st.aforce !== sk && st.art && (!artOf(s) || artOf(s) === st.art && !(s.alb && s.alb === st.alb))){
      put();
      if(st.await !== sk){ st.await = sk; setTimeout(() => { if(st.await === sk){ st.await = null; st.aforce = sk; repaint(kind); } }, 1800); }
      return;
    }
    st.await = null;
    if(same && st.force !== key && typeof window.mdPlWait === "function" && window.mdPlWait(s, () => { if(st.wait === key){ st.wait = null; repaint(kind); } })){
      put();
      if(st.wait !== key){ st.wait = key; setTimeout(() => { if(st.wait === key){ st.wait = null; st.force = key; repaint(kind); } }, 1500); }
      return;
    }
    st.wait = null;
    st.node = cur; st.box = box; st.key = key; st.sk = sk; st.sty = sty; st.art = artOf(s); st.alb = s && s.alb;
    /* under an open player the bar just changes: nobody sees it, and two slides at once cost frames */
    if(same && !(kind === "mini" && typeof spSheetOpen === "function" && spSheetOpen())) slide(kind, st, prev, cur, !turn);
    else if(st.out){ st.out.remove(); st.out = null; st.outLive = false; }
  }
  /* the images a cover is drawn with (its own and its layers'), decoded before it moves in: a phone that shows a cover
     before its pictures are ready paints nothing for a frame or two, which looked like the player going blank */
  function ready(el){
    const urls = new Set();
    [el, ...el.querySelectorAll("*")].forEach(n => { const bg = getComputedStyle(n).backgroundImage; if(bg && bg !== "none") bg.replace(/url\(["']?([^"')]+)["']?\)/g, (m, u) => { urls.add(u); return m; }); });
    const all = [...urls].map(u => { const im = new Image(); im.src = u; return im.decode ? im.decode().catch(() => {}) : Promise.resolve(); });
    return Promise.race([Promise.all(all), new Promise(r => setTimeout(r, 900))]);
  }
  /* two frames, so a cover put up unseen is really painted before it moves (never stuck when the page isn't shown) */
  const painted = () => Promise.race([new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), new Promise(r => setTimeout(r, 150))]);
  /* the slide lasts as long as songs are kept apart (js/p1music.js SP_SKIP_MS) */
  const SLIDE_MS = typeof SP_SKIP_MS === "number" ? SP_SKIP_MS : 700;
  function slide(kind, st, old, neu, fade){
    const d = dir; if(!fade) dir = 1;
    old.classList.add("pl-out");
    old.style.pointerEvents = "none";
    old.style.gridArea = neu.style.gridArea = "1 / 1";
    neu.before(old); st.out = old; st.outLive = true;
    old.getAnimations().forEach(a => a.cancel());
    const done = () => {
      if(st.out !== old) return;
      st.outLive = false; old.remove(); st.out = null;
      if(st.later){ st.later = false; repaint(kind); }
    };
    if(!old.animate){ done(); return; }
    const calm = fade || matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* the new one lies over the old one, too faint to see but painted, until its pictures are ready: the first frame of
       the slide then has nothing left to draw */
    const hold = neu.animate([{ opacity: .004 }, { opacity: .004 }], { duration: 1e6, fill: "forwards" });
    const stay = old.animate([{ translate: "0 0", opacity: 1 }, { translate: "0 0", opacity: 1 }], { duration: 1e6, fill: "forwards" });
    ready(neu).then(painted).then(() => {
      if(st.out !== old){ hold.cancel(); return; }
      if(calm){
        neu.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: "ease-in-out", fill: "backwards" }).onfinish = done;
      }else{
        /* a carousel: the old one slides out to one side and the new one slides in from the other, starting and ending gently */
        const t = { duration: SLIDE_MS, easing: "cubic-bezier(.45,.05,.15,1)" };
        old.animate([{ translate: "0 0", opacity: 1 }, { opacity: 1, offset: .3 }, { translate: (-d * 100) + "% 0", opacity: 0 }], Object.assign({ fill: "forwards" }, t)).onfinish = done;
        neu.animate([{ translate: (d * 100) + "% 0", opacity: 0 }, { opacity: 1, offset: .55 }, { translate: "0 0", opacity: 1 }], Object.assign({ fill: "backwards" }, t));
      }
      hold.cancel(); stay.cancel();
    });
  }
  if(typeof window.spPaint === "function"){
    const orig = window.spPaint;
    window.spPaint = function(){ const r = orig.apply(this, arguments); keep("mini", document.getElementById("mini"), ".mp-artw > .mp-art:not(.pl-out)"); return r; };
  }
  if(typeof window.spPaintSheet === "function"){
    const orig = window.spPaintSheet;
    window.spPaintSheet = function(){ const r = orig.apply(this, arguments); keep("sheet", document.querySelector(".sheet.on .sp-full"), ":scope > .sp-art:not(.pl-out)"); return r; };
  }
})();
