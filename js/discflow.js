/* 薄g · Vinyl Flow and CD Flow: the Cover Flow records drawn as LP sleeves or CD jewel cases, and the music player's
   cover as a record peeking out of its sleeve (sliding out and spinning while it plays, in the big player) or a booklet in a jewel case. Each is bought in
   Effects (360 G, like MDFlow); one cover style shows at a time (turning one on turns MDFlow and the other off), and
   only on Cover Flow themes. The artwork (img/vinylflow/, img/cdflow/) is referenced only by rules under html.vinylflow /
   html.cdflow, so the phone reads it only once a style is on. */
(function(){
  const PRICE = 360;
  const PREFIX = typeof PK === "string" ? PK : "tracktor-p1-";
  const KEY = PREFIX + "discflow";
  const KINDS = {
    vinyl: { buy: "fx:vinylflow", name: "Vinyl Flow",
      sub: () => T("黑胶封套封面流，唱片从封套里滑出转动", "LP sleeves in Cover Flow; the record slides out and spins"),
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="13" height="16" rx="1.5"/><path d="M15.5 6.2a7 7 0 1 1 0 11.6"/><circle cx="15.5" cy="12" r="1.6"/></svg>' },
    cd: { buy: "fx:cdflow", name: "CD Flow",
      sub: () => T("CD 盒封面流，歌曲封面就是盒里的小册子", "CD jewel cases in Cover Flow, the song cover as the booklet"),
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="1.5"/><path d="M6 3v18"/><circle cx="13.5" cy="12" r="5"/><circle cx="13.5" cy="12" r="1.2"/></svg>' }
  };
  const isIpod = () => "ipod" in document.documentElement.dataset;
  const owned = k => { try{ return !!(state && state.settings && Array.isArray(state.settings.buys) && state.settings.buys.some(b => b && b.id === KINDS[k].buy)); }catch(e){ return false; } };
  const chosen = () => { try{ return localStorage.getItem(KEY) || ""; }catch(e){ return ""; } };
  const choose = v => { try{ localStorage.setItem(KEY, v); }catch(e){} };
  /* the style showing now: "vinyl", "cd" or "" */
  function dfActive(){ const k = chosen(); return KINDS[k] && owned(k) && !isIpod() ? k : ""; }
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
  function rowHtml(k){
    const K = KINDS[k], own = owned(k), ipod = isIpod(), on = own && chosen() === k && !ipod;
    if(!own){
      const bal = typeof coinTotal === "function" ? coinTotal() : 0;
      return '<button class="opt mdf-opt locked" type="button" data-act="discflow" data-k="' + k + '" data-hold>' + K.icon
        + '<span class="sp"><span>' + K.name + '</span><small class="mdf-sub">' + K.sub() + '</small></span>'
        + '<span class="pill pprice' + (bal >= PRICE ? " ac" : "") + '">' + (typeof COIN !== "undefined" ? COIN : "G") + " " + PRICE + '</span></button>';
    }
    return '<button class="opt mdf-opt" type="button" data-act="discflow" data-k="' + k + '" role="switch" aria-checked="' + on + '"' + (ipod ? ' aria-disabled="true"' : '') + '>'
      + K.icon + '<span class="sp"><span>' + K.name + '</span>'
      + (ipod ? '<small class="mdf-sub">' + T("仅适用于 Cover Flow 主题", "Cover Flow themes only") + '</small>' : '')
      + '</span><span class="sw" aria-hidden="true"></span></button>';
  }
  function injectRows(){
    const list = document.querySelector("#sheet .setlist");
    if(!list || list.querySelector('[data-act="discflow"]')) return;
    const md = list.querySelector('[data-act="mdflow"]'), html = rowHtml("vinyl") + rowHtml("cd");
    if(md) md.insertAdjacentHTML("afterend", html); else list.insertAdjacentHTML("beforeend", html);
  }
  function paintRows(){
    document.querySelectorAll('#sheet [data-act="discflow"][role="switch"]').forEach(b => b.setAttribute("aria-checked", String(dfActive() === b.dataset.k)));
    const md = document.querySelector('#sheet [data-act="mdflow"][role="switch"]');
    if(md && typeof mdFlowOn === "function") md.setAttribute("aria-checked", String(mdFlowOn() && !isIpod()));
  }
  if(typeof window.fxSheet === "function"){
    const orig = window.fxSheet;
    window.fxSheet = function(){ const r = orig.apply(this, arguments); injectRows(); return r; };
  }
  /* MDFlow off whenever one of these goes on */
  function mdOff(){
    try{ localStorage.setItem(PREFIX + "mdflow", "0"); }catch(e){}
    if(typeof mdSync === "function") mdSync(false);
  }
  document.addEventListener("click", function(e){
    if(!e.target.closest) return;
    /* MDFlow was just switched on (its own handler ran first): this style steps aside */
    if(e.target.closest('[data-act="mdflow"]')){
      if(typeof mdFlowOn === "function" && mdFlowOn() && chosen()){ choose(""); dfSync(true); paintRows(); }
      return;
    }
    if(e.target.closest('[data-act="cfart"]')){ if(dfActive()) setTimeout(() => dfSync(true), 0); return; }
    const b = e.target.closest('[data-act="discflow"]');
    if(!b) return;
    const k = b.dataset.k, K = KINDS[k];
    if(!K) return;
    if(!owned(k)){
      const bal = typeof coinTotal === "function" ? coinTotal() : 0;
      if(bal < PRICE){
        toast(T(K.name + " 要 " + PRICE + " G，还差 " + (PRICE - bal) + " G", K.name + " costs " + PRICE + " G; you need " + (PRICE - bal) + " more"));
        if(typeof buzz === "function") buzz([25, 40, 25]);
        return;
      }
      state.settings.buys = (state.settings.buys || []).concat([{ id: K.buy, g: PRICE, d: today() }]);
      lsSave();
      choose(k); mdOff();
      if(typeof celebrate === "function") celebrate(6, 1);
      if(typeof SFX !== "undefined") SFX.done();
      if(typeof buzz === "function") buzz([20, 40, 20]);
      dfSync(true);
      const up = typeof SHEET_UP !== "undefined" ? SHEET_UP : null;
      if(typeof fxSheet === "function") fxSheet();
      if(typeof SHEET_UP !== "undefined") SHEET_UP = up;
      return;
    }
    if(isIpod()){
      toast(T(K.name + " 仅适用于 Cover Flow 主题", K.name + " is for Cover Flow themes only"));
      if(typeof buzz === "function") buzz([15, 25, 15]);
      return;
    }
    const next = chosen() === k ? "" : k;
    choose(next);
    if(next) mdOff();
    if(typeof buzz === "function") buzz(8);
    if(typeof SFX !== "undefined") SFX.tap();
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
  function runCovers(){
    const map = run.dfCov || (run.dfCov = {}), used = new Set(Object.values(map)), n = run.p.ex.length;
    let i = 0;
    for(const u of recentCovers()){
      if(used.has(u)) continue;
      while(i < n && map[i]) i++;
      if(i >= n) break;
      map[i] = u; used.add(u);
    }
    return map;
  }
  let tickT = 0;
  function coverTick(){
    clearTimeout(tickT);
    tickT = setTimeout(() => {
      if(typeof run === "undefined" || !run || !run.p || !dfActive() || !(typeof cfMusicOn === "function" && cfMusicOn())) return;
      const before = JSON.stringify(run.dfCov || {});
      runCovers();
      if(JSON.stringify(run.dfCov) !== before && typeof renderFocus === "function"){ run.cfKey = ""; renderFocus(); }
    }, 400);
  }
  if(typeof window.frCovers === "function"){
    const orig = window.frCovers;
    window.frCovers = function(){ const r = orig.apply(this, arguments); coverTick(); return r; };
  }

  /* the sleeve takes a dark wash of its song cover's colour: the cover's average, weighted to its colourful pixels and
     lifted to a clear mid tone; read once per cover (a cover that can't be read leaves the sleeve plain black) */
  const TINT = new Map();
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
      const k = dfActive();
      if(!k) return orig.apply(this, arguments);
      const e = run.p.ex[i], a = run.sets[i], vs = a.map(x => x.v);
      const sum = !a.length ? "—" : vs.every(v => v === vs[0]) ? a.length + " × " + vs[0] : vs.join("·");
      const music = typeof cfMusicOn === "function" && cfMusicOn();
      const cov = music ? (runCovers()[i] || "") : (typeof cfArt === "function" ? cfArt(i) : "");
      const art = cov ? ' style="background-image:url(\'' + esc(cov) + '\')"' : "";
      const tint = k === "vinyl" && cov ? dfTint(cov) : "";
      const body = '<div class="df-body"><h2>' + esc(NS(e)) + '</h2>'
        + '<div class="df-meta"><p class="cf-sum n">' + sum + (a.length ? '<small>' + U(e.unit) + '</small>' : '') + '</p>'
        + '<span class="cf-pips">' + a.map(x => '<i' + (x.d ? ' class="dn"' : '') + '></i>').join("") + '</span></div></div>';
      const face = k === "vinyl"
        ? '<i class="df-shd"></i><i class="df-lab' + (cov ? '' : ' blank') + '"' + art + '></i><i class="df-slv"></i><i class="df-tint"></i>'
        : '<i class="df-bk' + (cov ? '' : ' blank') + '"' + art + '></i><i class="df-case"></i>';
      return '<div class="cf-card df-card df-' + k + (cov ? '' : ' df-blank') + (tint ? ' df-tinted' : '') + (cls || "") + '"'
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
      : '<i class="df-disc"><i class="df-spin"><i class="df-vin"></i>' + cov.replace("df-cov", "df-cov df-dl") + '</i><i class="df-sheen"></i></i><i class="df-sleeve">' + cov + '</i>';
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
