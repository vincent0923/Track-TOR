/* 薄g · Vinyl Flow and CD Flow: the Cover Flow records drawn as LP sleeves or CD jewel cases, and the music player's
   cover as a record peeking out of its sleeve (sliding out and spinning while it plays, in the big player) or a booklet in a jewel case. Each is bought in
   the blind box (G shop) and switched in Effects; one cover style shows at a time (turning one on turns MDFlow and the other off). On iPod
   themes only the player changes; the iPod's own training screen stays as it is. The artwork (img/vinylflow/, img/cdflow/) is referenced only by rules under html.vinylflow /
   html.cdflow, so the phone reads it only once a style is on. */
(function(){
  const PREFIX = typeof PK === "string" ? PK : "tracktor-p1-";
  const KEY = PREFIX + "discflow";
  const KINDS = {
    vinyl: { buy: "fx:vinylflow", name: "Vinyl Flow",
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="14" height="16" rx="1.5"/><path d="M17 5.8a6.5 6.5 0 0 1 0 12.4"/><circle cx="10" cy="12" r="2.4"/></svg>' },
    cd: { buy: "fx:cdflow", name: "CD Flow",
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="1.5"/><path d="M6 3v18"/><circle cx="13.5" cy="12" r="5"/><circle cx="13.5" cy="12" r="1.2"/></svg>' }
  };
  const isIpod = () => "ipod" in document.documentElement.dataset;
  const owned = k => { try{ return !!(state && state.settings && Array.isArray(state.settings.buys) && state.settings.buys.some(b => b && b.id === KINDS[k].buy)); }catch(e){ return false; } };
  const chosen = () => { try{ return localStorage.getItem(KEY) || ""; }catch(e){ return ""; } };
  const choose = v => { try{ localStorage.setItem(KEY, v); }catch(e){} };
  /* the style showing now: "vinyl", "cd" or "" */
  function dfActive(){ const k = chosen(); return KINDS[k] && owned(k) ? k : ""; }
  window.dfActive = dfActive;

  function dfSync(refreshFocus){
    const k = dfActive(), de = document.documentElement;
    de.classList.toggle("vinylflow", k === "vinyl");
    de.classList.toggle("cdflow", k === "cd");
    const mini = document.getElementById("mini");
    if(mini) mini._h = "";
    if(typeof spPaint === "function") spPaint();
    if(typeof spSheetOpen === "function" && spSheetOpen() && typeof spPaintSheet === "function") spPaintSheet();
    if(refreshFocus && typeof run !== "undefined" && run && typeof renderFocus === "function"){ run.cfKey = ""; renderFocus(); }
  }
  window.dfSync = dfSync;

  /* ---------- Effects rows ---------- */
  /* Effects › Cover style: one block of four, only one on at a time. Cover Flow (the plain records, always there),
     then MDFlow, Vinyl Flow and CD Flow once they're yours (they come out of the blind box in the G shop). Choosing one
     turns the others off; the one that's on stays on when tapped (there's always a style) */
  const CF_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 7.5l3.5 1.2v6.6l-3.5 1.2z"/><rect x="8" y="5" width="8" height="14" rx="1.5"/><path d="M21.5 7.5l-3.5 1.2v6.6l3.5 1.2z"/></svg>';
  const mdOwned = () => typeof mdFlowOwned === "function" && mdFlowOwned();
  /* the style chosen now: "", "md", "vinyl" or "cd" */
  function cvNow(){ const k = dfActive(); if(k) return k; return typeof mdFlowActive === "function" && mdFlowActive() ? "md" : ""; }
  function cvRow(k, icon, name){
    return '<button class="opt" type="button" data-act="cvstyle" data-k="' + k + '" role="radio" aria-checked="' + (cvNow() === k) + '">'
      + icon + '<span class="sp"><span>' + name + '</span></span><span class="sw" aria-hidden="true"></span></button>';
  }
  function injectRows(){
    const list = document.querySelector("#sheet .setlist");
    if(!list || document.querySelector('#sheet [data-act="cvstyle"]')) return;
    if(!mdOwned() && !owned("vinyl") && !owned("cd")) return;
    const html = '<p class="eyebrow" style="margin:14px 0 8px">' + T("封面样式", "Cover style") + '</p><div class="setlist" role="radiogroup">'
      + cvRow("", CF_ICON, "Cover Flow")
      + (mdOwned() ? cvRow("md", window.MD_ICON || CF_ICON, "MD Flow") : "")
      + (owned("vinyl") ? cvRow("vinyl", KINDS.vinyl.icon, KINDS.vinyl.name) : "")
      + (owned("cd") ? cvRow("cd", KINDS.cd.icon, KINDS.cd.name) : "")
      + '</div>';
    list.insertAdjacentHTML("afterend", html);
  }
  function paintRows(){
    const now = cvNow();
    document.querySelectorAll('#sheet [data-act="cvstyle"]').forEach(b => b.setAttribute("aria-checked", String(b.dataset.k === now)));
  }
  if(typeof window.fxSheet === "function"){
    const orig = window.fxSheet;
    window.fxSheet = function(){ const r = orig.apply(this, arguments); injectRows(); return r; };
  }
  /* the blind box's "Use": turn on the style just won (MDFlow, Vinyl Flow or CD Flow), the others off */
  window.flowUse = function(id){
    if(id === "fx:mdflow"){ choose(""); try{ localStorage.setItem(PREFIX + "mdflow", "1"); }catch(e){} if(typeof mdSync === "function") mdSync(true); dfSync(true); return; }
    const k = Object.keys(KINDS).find(x => KINDS[x].buy === id);
    if(!k) return;
    choose(k); mdOff(); dfSync(true);
  };
  /* MDFlow off whenever one of these goes on */
  function mdOff(){
    try{ localStorage.setItem(PREFIX + "mdflow", "0"); }catch(e){}
    if(typeof mdSync === "function") mdSync(false);
  }
  document.addEventListener("click", function(e){
    if(!e.target.closest) return;
    if(e.target.closest('[data-act="cfart"]')){ if(dfActive()) setTimeout(() => dfSync(true), 0); return; }
    const b = e.target.closest('[data-act="cvstyle"]');
    if(!b) return;
    const k = b.dataset.k;
    if(k === cvNow()) return;
    if(k === "md"){ if(!mdOwned()) return; }
    else if(k && !owned(k)) return;
    choose(k === "md" ? "" : k);
    try{ localStorage.setItem(PREFIX + "mdflow", k === "md" ? "1" : "0"); }catch(err){}
    if(typeof buzz === "function") buzz(8);
    if(typeof SFX !== "undefined") SFX.tap();
    if(typeof mdSync === "function") mdSync(false);
    dfSync(true);
    paintRows();
  });

  /* ---------- Cover Flow records ---------- */
  /* recently heard song covers, newest first */
  function recentCovers(){
    const out = [], seen = new Set(), push = u => { if(u && typeof u === "string" && !seen.has(u) && /^(https:|data:image\/)/.test(u)){ seen.add(u); out.push(u); } };
    try{ if(typeof SP !== "undefined" && SP.st && SP.st.art && !(SP.free && typeof FR !== "undefined" && FR.ch && SP.st.art === FR.ch.art)) push(SP.st.art); }catch(e){}
    try{ if(typeof MD_COVERS !== "undefined") for(let i = MD_COVERS.length - 1; i >= 0; i--){ const m = MD_COVERS[i]; if(m && m.src && (!m.complete || m.naturalWidth > 0)) push(m.src); } }catch(e){}
    return out;
  }
  /* each new cover goes onto the first record still without one and stays there for the session, so no two records
     share a cover and none changes under the thumb */
  /* a move dropped from the session: the records after it keep their covers, one place down */
  document.addEventListener("focusmovedrop", e => { if(typeof run === "undefined" || !run) return; const k = e.detail;
    const shift = m => { if(!m) return m; const o = {}; Object.keys(m).forEach(i => { i = +i; if(i !== k) o[i > k ? i - 1 : i] = m[i]; }); return o; };
    run.dfCov = shift(run.dfCov); });
  /* the same song's cover can arrive under two addresses (Spotify's picture and the phone player's copy, or two sizes):
     a tiny print of each picture (8 × 8 in colour) tells them apart: a twin differs from it by a few shades, another
     cover by far more, so no two
     records show the same art */
  const PRINT = new Map();
  function printOf(u){
    if(PRINT.has(u)) return PRINT.get(u);
    let im = null;
    try{ if(typeof MD_COVERS !== "undefined") im = MD_COVERS.find(m => m && m.src === u) || null; }catch(e){}
    /* not loaded yet: null for now, and the records are looked at again once it is (a picture that can't load or be
       read back gets "", a print that matches nothing) */
    if(!im || !im.complete || !im.naturalWidth){
      if(!im){ im = new Image(); if(/^https:/.test(u)) im.crossOrigin = "anonymous"; im.onload = () => { PRINT.delete(u); coverTick(); }; im.onerror = () => { PRINT.set(u, ""); coverTick(); }; im.src = u; PRINT.set(u, null); }
      else if(!im.complete){ PRINT.set(u, null); im.addEventListener("load", () => { PRINT.delete(u); coverTick(); }, { once: true }); im.addEventListener("error", () => { PRINT.set(u, ""); coverTick(); }, { once: true }); }
      else PRINT.set(u, "");
      return null;
    }
    let p = "";
    try{
      const c = document.createElement("canvas"); c.width = c.height = 8;
      const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, 8, 8);
      const d = g.getImageData(0, 0, 8, 8).data, v = [];
      for(let i = 0; i < d.length; i += 4) v.push(d[i], d[i+1], d[i+2]);
      p = v;
    }catch(e){ p = ""; }
    PRINT.set(u, p);
    return p;
  }
  const alike = (a, b) => { if(!a || !b) return false; let d = 0; for(let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]); return d / a.length < 14; };
  function runCovers(){
    const map = run.dfCov || (run.dfCov = {}), n = run.p.ex.length;
    /* a record already given a cover that turns out to be another's twin gives it back */
    const seen = [];
    Object.keys(map).map(Number).sort((a, b) => a - b).forEach(i => { const p = printOf(map[i]); if(p && seen.some(q => alike(p, q))) delete map[i]; else if(p) seen.push(p); });
    const used = new Set(Object.values(map));
    let i = 0;
    for(const u of recentCovers()){
      if(used.has(u)) continue;
      const p = printOf(u);
      /* its print isn't read yet: placed on a later pass, so a twin can't slip in meanwhile; one that can't be read at all
         (a server without CORS) is left out, as there's no telling it from its twin (the saved copy of the same cover is
         readable and is used instead) */
      if(!p) continue;
      if(p && seen.some(q => alike(p, q))) continue;
      if(p) seen.push(p);
      while(i < n && map[i]) i++;
      if(i >= n) break;
      map[i] = u; used.add(u);
    }
    return map;
  }
  /* plain Cover Flow (no sleeve, no case, no MiniDisc) with song covers on: the records show the songs' covers sharp,
     the same as a CD's booklet without the case */
  /* the iPod page's album art uses the same covers, one song per move (js/p1ipod.js ipArt) */
  window.dfRunCovers = () => (typeof run !== "undefined" && run && run.p ? runCovers() : {});
  function flatOn(){ return !dfActive() && !isIpod() && !(typeof mdFlowActive === "function" && mdFlowActive()) && typeof cfMusicOn === "function" && cfMusicOn() && document.documentElement.dataset.theme !== "eink"; }
  /* the small stack of finished moves shows each record's sharp cover, the same one its card wears */
  { const prev = window.cfCoverAt;
    window.cfCoverAt = function(i){
      const music = typeof cfMusicOn === "function" && cfMusicOn();
      if(run && music && !isIpod() && (dfActive() || flatOn())){ const rc = runCovers(); if(dfActive() || Object.keys(rc).length) return rc[i] || (typeof cfArtOf === "function" ? cfArtOf(run.p.ex, i, true) : ""); }
      return prev ? prev(i) : "";
    }; }
  let tickT = 0;
  function coverTick(){
    clearTimeout(tickT);
    tickT = setTimeout(() => {
      if(typeof run === "undefined" || !run || !run.p || !(dfActive() || flatOn() || isIpod()) || !(typeof cfMusicOn === "function" && cfMusicOn())) return;
      const before = JSON.stringify(run.dfCov || {});
      runCovers();
      if(JSON.stringify(run.dfCov) !== before && typeof renderFocus === "function") renderFocus();   /* redone in place */
    }, 400);
  }
  if(typeof window.frCovers === "function"){
    const orig = window.frCovers;
    window.frCovers = function(){ const r = orig.apply(this, arguments); coverTick(); return r; };
  }

  /* the sleeve takes a dark wash of its song cover's colour: the cover's average, weighted to its colourful pixels and
     lifted to a clear mid tone; read once per cover (a cover that can't be read leaves the sleeve plain black) */
  const TINT = new Map();
  /* each cover gets one of three sleeves, the same every time: printed to the edge, a thin border in a dark shade of
     the cover's colour, or a wide border of old paper */
  function frameOf(u){ let h = 0; for(let i = Math.max(0, u.length - 64); i < u.length; i++) h = (h * 31 + u.charCodeAt(i)) >>> 0; return h % 3; }
  function dfTint(u){
    if(TINT.has(u)) return TINT.get(u);
    TINT.set(u, "");
    const im = new Image();
    if(/^https:/.test(u)) im.crossOrigin = "anonymous";
    im.onload = () => {
      try{
        const c = document.createElement("canvas"); c.width = c.height = 16;
        const x = c.getContext("2d"); x.drawImage(im, 0, 0, 16, 16);
        const d = x.getImageData(0, 0, 16, 16).data;
        let r = 0, g = 0, b = 0, w = 0;
        for(let i = 0; i < d.length; i += 4){
          const mx = Math.max(d[i], d[i+1], d[i+2]), mn = Math.min(d[i], d[i+1], d[i+2]), k = .15 + (mx - mn) / 255;
          r += d[i] * k; g += d[i+1] * k; b += d[i+2] * k; w += k;
        }
        r /= w; g /= w; b /= w;
        const mx = Math.max(r, g, b) || 1, f = 210 / mx;
        const t = [r, g, b].map(v => Math.round(Math.min(255, v * f))).join(",");
        TINT.set(u, t);
        document.querySelectorAll(".df-vinyl[data-df-cov]").forEach(el => {
          if(el.dataset.dfCov === u){ el.style.setProperty("--df-tint", t); el.classList.add("df-tinted"); }
        });
      }catch(e){}
    };
    im.src = u;
    return "";
  }

  if(typeof window.cfCard === "function"){
    const orig = window.cfCard;
    window.cfCard = function(i, cls){
      let k = dfActive();
      if(!k && flatOn() && Object.keys(runCovers()).length) k = "flat";
      if(!k || isIpod()) return orig.apply(this, arguments);
      const e = run.p.ex[i], a = run.sets[i], vs = a.map(x => x.v);
      const sum = !a.length ? "—" : vs.every(v => v === vs[0]) ? a.length + " × " + vs[0] : vs.join("·");
      const music = typeof cfMusicOn === "function" && cfMusicOn();
      /* more moves than songs heard: the rest get the app's own drawn covers (each different), never a song's cover
         twice and never a blurred one */
      const rc = music ? runCovers() : null;
      const cov = music ? (rc[i] || (typeof cfArtOf === "function" ? cfArtOf(run.p.ex, i, true) : "")) : (typeof cfArt === "function" ? cfArt(i) : "");
      const art = cov ? ' style="background-image:url(\'' + esc(cov) + '\')"' : "";
      const tint = k === "vinyl" && cov ? dfTint(cov) : "";
      const body = '<div class="df-body"><h2>' + esc(NS(e)) + '</h2>'
        + '<div class="df-meta"><p class="cf-sum n">' + sum + (a.length ? '<small>' + U(e.unit) + '</small>' : '') + '</p>'
        + '<span class="cf-pips">' + a.map(x => '<i' + (x.d ? ' class="dn"' : '') + '></i>').join("") + '</span></div></div>';
      const fr = cov ? frameOf(cov) : 0;
      const face = k === "flat" ? '<i class="df-bk"' + art + '></i><i class="cf-bev" aria-hidden="true"></i>' : k === "vinyl"
        ? '<i class="df-disc"><i class="df-spin"><i class="df-vin"></i><i class="df-dl' + (cov ? '' : ' blank') + '"' + art + '></i></i><i class="df-sheen"></i></i>'
          + '<i class="df-sleeve df-fr' + fr + '"><i class="df-art' + (cov ? '' : ' blank') + '"' + art + '></i><i class="df-wear"></i></i>'
        : '<i class="df-bk' + (cov ? '' : ' blank') + '"' + art + '></i><i class="df-case"></i>';
      return '<div class="cf-card df-card df-' + k + (cov ? '' : ' df-blank') + (tint ? ' df-tinted' : '') + (k === "vinyl" ? ' df-f' + fr : '') + (cls || "") + '"'
        + (cov && k === "vinyl" ? ' data-df-cov="' + esc(cov) + '"' : '') + (tint ? ' style="--df-tint:' + tint + '"' : '')
        + ' data-i="' + i + '" role="option" aria-selected="' + (i === run.ex) + '">'
        + face + body + '</div>';
    };
  }

  /* ---------- the music player's cover ---------- */
  function decorate(el){
    const k = dfActive();
    if(!el || !k || el.classList.contains("df-pl")) return;
    const st = el.style, bg = { i: st.backgroundImage, s: st.backgroundSize, r: st.backgroundRepeat, p: st.backgroundPosition };
    el.classList.add("df-pl", "df-" + k);
    st.backgroundImage = st.backgroundSize = st.backgroundRepeat = st.backgroundPosition = "";
    const cov = '<i class="df-cov' + (bg.i ? '' : ' none') + '"></i>';
    el.innerHTML = k === "cd"
      ? cov + '<i class="df-case"></i>'
      : '<i class="df-disc"><i class="df-spin"><i class="df-vin"></i>' + cov.replace("df-cov", "df-cov df-dl") + '</i><i class="df-sheen"></i></i><i class="df-sleeve df-fr' + (bg.i ? frameOf(bg.i) : 0) + '">' + cov + '<i class="df-wear"></i></i>';
    /* the sleeve's thin border takes the cover's colour once it's read */
    const u = (/url\(["']?([^"')]+)["']?\)/.exec(bg.i || "") || [])[1];
    if(k === "vinyl" && u){ el.dataset.dfCov = u; const t = dfTint(u); if(t){ el.style.setProperty("--df-tint", t); el.classList.add("df-tinted"); } }
    if(bg.i) el.querySelectorAll(".df-cov").forEach(c => { c.style.backgroundImage = bg.i; if(bg.s) c.style.backgroundSize = bg.s; if(bg.r) c.style.backgroundRepeat = bg.r; if(bg.p) c.style.backgroundPosition = bg.p; });
  }
  if(typeof window.spPaint === "function"){
    const orig = window.spPaint;
    window.spPaint = function(){ const r = orig.apply(this, arguments); if(dfActive()) decorate(document.querySelector("#mini .mp-art")); return r; };
  }
  if(typeof window.spPaintSheet === "function"){
    const orig = window.spPaintSheet;
    window.spPaintSheet = function(){ const r = orig.apply(this, arguments); if(dfActive()) decorate(document.querySelector(".sheet.on .sp-full .sp-art")); return r; };
  }
  if(typeof window.applyMode === "function"){
    const orig = window.applyMode;
    window.applyMode = function(){ const r = orig.apply(this, arguments); dfSync(false); return r; };
  }
  dfSync(false);
})();
