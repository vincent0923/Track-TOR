/* 薄g · how things the finger moves carry on once it lets go. One spring for all of them (panels, pages, tabs, cards):
   it starts at the finger's own speed, so nothing stops and starts again, and settles without bouncing back. Motion.ease
   gives it as a linear() curve for Web Animations, so the phone's compositor runs it; an older web view gets --ease-sheet
   instead. Things that move by themselves use the curves in css/p1.css (:root): --ease-sheet for a panel, a page or a
   height, --ease for small fades and nudges, --spring for a key or a small thing popping. */
const Motion = (function(){
  const MOVE = 350, CURVE = "cubic-bezier(.32,.72,0,1)", calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lin = false; try{ lin = CSS.supports("transition-timing-function", "linear(0,1)"); }catch(e){}
  /* dist: how far is left (px, signed); v: the finger's speed (px/ms, signed); out: it leaves the screen, so it may go as
     fast as it was thrown; resp: how quick the spring is (s). A critically damped spring from 0 to 1 */
  function ease(dist, v, out, resp){
    let w = 2 * Math.PI / (resp || .42), n = Math.abs(dist) < 1 ? 0 : (v || 0) * 1000 / dist;
    if(out) w = Math.max(w, Math.min(n, 60)); n = Math.max(-w, Math.min(w, n));
    const x = t => 1 - Math.exp(-w * t) * (1 + (w - n) * t);
    let T = .12; while(T < .9 && 1 - x(T) > .002) T += .01;
    if(!lin) return { duration: MOVE, easing: CURVE };
    const p = []; for(let i = 0; i <= 40; i++) p.push(i === 40 ? 1 : +x(T * i / 40).toFixed(4));
    return { duration: Math.round(T * 1000), easing: "linear(" + p.join(",") + ")" };
  }
  /* el from one place to another; at(px): the transform for a place. Resolves (done) once, also when cut short */
  function run(el, from, to, o){ o = o || {}; const at = o.at || (x => "translateY(" + x + "px)"), end = o.done || (() => {});
    if(calm() || !el.animate || Math.abs(to - from) < .5){ end(); return null; }
    const a = el.animate([{ transform: at(from) }, { transform: at(to) }], Object.assign({ fill: "both" }, ease(to - from, o.v, o.out, o.resp)));
    let did = 0; const fin = () => { if(did) return; did = 1; end(); if(!o.stay) a.cancel(); };
    a.onfinish = fin; a.oncancel = fin; return a; }
  /* the finger's speed, smoothed, forgotten when it rests before letting go */
  function speed(){ let x = 0, t = 0, v = 0; return {
    start(p, at){ x = p; t = at; v = 0; }, move(p, at){ const d = at - t; if(d > 0){ v = .6 * (p - x) / d + .4 * v; x = p; t = at; } }, end: at => at - t > 90 ? 0 : v }; }

  /* ---------- panels from the bottom: #sheet and every .mask ---------- */
  /* they go in 0.2 s and come in 0.35 s, the two lengths every animation here has (docs/DESIGN.md): a small step up while they appear, a small sink while they fade. Nothing large
     travels across the screen, so there is nothing to see stepping, whatever rate the phone draws at */
  const GONE = 200, SINK = 56;
  /* the shade behind a panel follows the finger: its fade, held at a point */
  function shade(host, p){ if(!host || !host.animate) return; let a = host._sh;
    if(!a){ try{ a = host._sh = host.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1000, fill: "both", pseudoElement: "::before" }); a.pause(); }catch(e){ return; } }
    a.currentTime = Math.max(0, Math.min(1, p)) * 999; }
  function shadeTo(host, to){ const s = host._sh; host._sh = null; if(!host.animate) return; const p = s ? s.currentTime / 999 : to ? 0 : 1; if(s) s.cancel();
    try{ return host.animate([{ opacity: 1 - p }, { opacity: 1 - to }], { duration: GONE, easing: "ease-out", fill: "both", pseudoElement: "::before" }); }catch(e){} }
  /* sinks a little from y (further when thrown) and fades; then done */
  function leave(host, pnl, y, v, done){ const sh = shadeTo(host, 1);
    const end = () => { done(); if(sh) sh.cancel(); }; if(!pnl.animate){ end(); return null; }
    const to = calm() ? y : y + Math.max(SINK, Math.min(140, (v || 0) * GONE * .7));
    const a = pnl.animate([{ transform: "translateY(" + y + "px)", opacity: 1 }, { transform: "translateY(" + to + "px)", opacity: 0 }], { duration: GONE, easing: "cubic-bezier(.3,.3,.7,1)", fill: "both" });
    a.onfinish = end; return a; }
  /* back up, or on up again after it had begun to leave */
  function rise(host, pnl, y, v){ const sh = shadeTo(host, 0); run(pnl, y, 0, { v, done: () => { if(sh) sh.cancel(); } }); }
  const where = pnl => { const m = getComputedStyle(pnl).transform; return m && m !== "none" ? new DOMMatrixReadOnly(m).m42 : 0; };

  /* the main panel: closeSheet took its .on away; the panel is still where the finger left it (_go) */
  function sheetOut(sh, pnl){ const g = pnl._go || { y: where(pnl), v: 0 }; pnl._go = null; pnl.style.visibility = "visible"; pnl.style.transition = "none"; pnl.style.transform = ""; pnl.getAnimations().forEach(a => a.cancel());
    let a = null; a = leave(sh, pnl, g.y, g.v, () => { if(!a || pnl._out !== a) return; pnl._out = null; pnl.style.visibility = ""; void pnl.offsetWidth; pnl.style.transition = ""; a.cancel(); });
    pnl._out = a; if(!a) pnl.style.visibility = pnl.style.transition = ""; }
  /* opened again before it was gone: up from where it is */
  function sheetIn(sh, pnl){ const a = pnl._out; if(!a) return; const y = where(pnl), o = getComputedStyle(pnl).opacity; pnl._out = null; a.cancel(); pnl.style.visibility = ""; pnl.style.transition = "none"; void pnl.offsetWidth; pnl.animate([{ opacity: o }, { opacity: 1 }], { duration: GONE }); rise(sh, pnl, y, 0); setTimeout(() => { pnl.style.transition = ""; }, 50); }

  /* the separate panels are simply taken out of the page (m.remove()) by the code that made them: a still copy slides away
     in their place. A panel that takes another's place doesn't rise again: its height follows from the last one's */
  addEventListener("scroll", e => { const t = e.target; if(t.nodeType === 1 && t.closest("body>.mask")) t._st = t.scrollTop; }, { capture: true, passive: true });
  const mask = n => n.nodeType === 1 && n.classList.contains("mask") && !n.classList.contains("pg") && n.querySelector(":scope>.sheet");
  function ghost(m){ const s = m.querySelector(":scope>.sheet"), g = s._go || { y: 0, v: 0 }, all = [...m.querySelectorAll("*")], c = pgCopy(m), cs = c.querySelectorAll("*");
    let l = document.getElementById("mbye"); if(!l){ l = document.createElement("div"); l.id = "mbye"; l.setAttribute("aria-hidden", "true"); document.body.appendChild(l); }
    const p = c.querySelector(":scope>.sheet"); p.style.transform = ""; l.appendChild(c); all.forEach((n, i) => { if(n._st && cs[i]) cs[i].scrollTop = n._st; });
    if(!leave(c, p, g.y, g.v, () => c.remove())) c.remove(); }
  function watch(){ new MutationObserver(rs => { const gone = [], come = [];
      rs.forEach(r => { r.removedNodes.forEach(n => { if(mask(n) && !n.isConnected) gone.push(n); }); r.addedNodes.forEach(n => { if(mask(n) && n.isConnected) come.push(n); }); });
      if(!gone.length || calm() && come.length) return;
      if(come.length){ const n = come[come.length - 1], s = n.querySelector(":scope>.sheet"), h0 = gone[0].querySelector(":scope>.sheet")._h, h1 = s.offsetHeight; n.classList.add("swap");
        if(h0 && Math.abs(h1 - h0) > 2) s.animate([{ height: h0 + "px" }, { height: h1 + "px" }], { duration: MOVE, easing: CURVE }); return; }
      ghost(gone[gone.length - 1]); }).observe(document.body, { childList: true }); }
  if(typeof MutationObserver === "function"){ if(document.body) watch(); else document.addEventListener("DOMContentLoaded", watch); }

  /* a key's icon that has become another one: it comes up out of a fade instead of being there at once */
  function icon(el){ if(el && el.animate) el.animate(calm() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "none" }], { duration: GONE, easing: "ease-out" }); }
  /* what stands in for something that would have moved: a fade, for whoever asked for less motion */
  function fade(el){ if(el && el.animate) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: GONE, easing: "ease-out" }); }

  return { CURVE, icon, fade, ease, run, speed, shade, rise, sheetOut, sheetIn, calm };
})();
