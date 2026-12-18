/* 薄g · the music players' cover from song to song, in every cover style (Cover Flow's plain cover, MDFlow, Vinyl Flow,
   CD Flow). The player bar and the full player are rebuilt whenever anything in them changes, so the cover showing is
   kept as one element and put back into each rebuild of the same song and style. A new song slides in like a carousel: next
   from the right (the old one leaving to the left), previous from the left, in 0.3 s, once its pictures are decoded. A style that needs to read
   the new song first (MDFlow's disc colours, window.mdPlWait) keeps the old cover up until it's ready, at most 1.5 s, so
   no stand-in flashes for a moment. Web Animations, so a rebuild in the middle doesn't restart them; translate and
   opacity only, so the players' own transforms stay as they are */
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
    else if(typeof spPaintSheet === "function") spPaintSheet();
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
      if(st.gone && st.gone._live && !st.gone.isConnected) (st.out && st.out.isConnected ? st.out : prev).before(st.gone);
    };
    if(prev && st.key === key){ put(); return; }
    const turn = prev && st.sk !== sk && st.sty === sty;
    /* the phone's player: a new song whose own cover hasn't come yet keeps the old one up (at most 0.8 s), so it
       slides once, with its cover */
    if(turn && SP.sys && st.aforce !== sk && (!artOf(s) || artOf(s) === st.art)){
      put();
      if(st.await !== sk){ st.await = sk; setTimeout(() => { if(st.await === sk){ st.await = null; st.aforce = sk; repaint(kind); } }, 800); }
      return;
    }
    st.await = null;
    if(turn && st.force !== key && typeof window.mdPlWait === "function" && window.mdPlWait(s, () => { if(st.wait === key){ st.wait = null; repaint(kind); } })){
      put();
      if(st.wait !== key){ st.wait = key; setTimeout(() => { if(st.wait === key){ st.wait = null; st.force = key; repaint(kind); } }, 1500); }
      return;
    }
    st.wait = null;
    st.node = cur; st.box = box; st.key = key; st.sk = sk; st.sty = sty; st.art = artOf(s);
    if(turn) slide(st, prev, cur);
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
  /* where an element is in its slide right now, so a new song mid-slide carries on from there instead of jumping */
  function now(el){ const cs = getComputedStyle(el); return { translate: cs.translate === "none" ? "0px 0px" : cs.translate, opacity: +cs.opacity }; }
  /* the slide lasts as long as songs are kept apart (js/p1music.js SP_SKIP_MS), so one change ends as the next may start */
  const SLIDE_MS = typeof SP_SKIP_MS === "number" ? SP_SKIP_MS : 500;
  function slide(st, old, neu){
    const d = dir; dir = 1;
    /* a new song while the last change is still sliding: no second slide on top of it, the new cover is just put up
       (quick skipping stays smooth; the look of it matters less than not stalling) */
    if(st.out && st.outLive){
      [st.gone, st.out, old].forEach(n => { if(n && n !== neu){ n._live = false; n.getAnimations().forEach(a => a.cancel()); n.remove(); } });
      st.gone = null; st.out = null; st.outLive = false;
      neu.getAnimations().forEach(a => a.cancel());
      return;
    }
    /* a cover still leaving from the song before: frozen where it is, then it leaves with this one */
    const gone = st.out && st.outLive ? st.out : null;
    if(st.gone && st.gone !== gone){ st.gone._live = false; st.gone.remove(); }
    if(gone && !gone.isConnected) neu.before(gone);
    const gFrom = gone ? now(gone) : null;
    st.gone = gone;
    if(gone){ gone._live = true; gone.getAnimations().forEach(a => a.cancel()); gone.animate([gFrom, gFrom], { duration: 1e6, fill: "forwards" }); }
    old.classList.add("pl-out");
    old.style.pointerEvents = "none";
    old.style.gridArea = neu.style.gridArea = "1 / 1";
    neu.before(old); st.out = old; st.outLive = true;
    const from = now(old);
    old.getAnimations().forEach(a => a.cancel());
    const done = () => { st.outLive = false; old.remove(); if(st.out === old) st.out = null; };
    if(!old.animate){ done(); return; }
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* held where the old one is (fully hidden, the old one fully shown) until the new one's pictures are ready */
    const hold = neu.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1e6, fill: "forwards" });
    const stay = old.animate([from, from], { duration: 1e6, fill: "forwards" });
    const rest = Math.max(0, 1 - from.opacity - (gFrom ? gFrom.opacity : 0));
    ready(neu).then(() => {
      hold.cancel(); stay.cancel();
      if(gone){ gone.getAnimations().forEach(a => a.cancel()); gone.animate([gFrom, { translate: (-d * 100) + "% 0", opacity: 0 }], { duration: SLIDE_MS, easing: "cubic-bezier(.32,.72,.24,1)", fill: "forwards" }).onfinish = () => { gone._live = false; gone.remove(); }; }
      if(st.out !== old) return;
      if(calm){
        old.animate([{ opacity: from.opacity }, { opacity: 0 }], { duration: SLIDE_MS, fill: "forwards" }).onfinish = done;
        neu.animate([{ opacity: rest }, { opacity: 1 }], { duration: SLIDE_MS, fill: "backwards" });
        return;
      }
      /* a carousel: the old one slides out to one side and the new one slides in from the other, quickly */
      const t = { duration: SLIDE_MS, easing: "cubic-bezier(.32,.72,.24,1)" };
      old.animate([from, { opacity: from.opacity, offset: .3 }, { translate: (-d * 100) + "% 0", opacity: 0 }], Object.assign({ fill: "forwards" }, t)).onfinish = done;
      neu.animate([{ translate: (d * 100) + "% 0", opacity: rest }, { opacity: 1, offset: .55 }, { translate: "0 0", opacity: 1 }], Object.assign({ fill: "backwards" }, t));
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
