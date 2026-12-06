/* 薄g · MDFlow: Photorealistic MiniDisc Cover Flow & Music Player Artwork
   Unlocked in Effects for 360 G (3 × 120 G theme price).
   Applies ONLY to Cover Flow themes (never iPod themes).
   Uses 14 factory-matched photorealistic MiniDisc shells (window.MD_ART in js/mdflow-art.js),
   with an optional Effects toggle ("随机混搭滑盖") to mix-and-match shutters (window.MD_SHUTTERS). */
(function(){
  const MDF_PRICE = 360;            /* 3 themes × 120 G */
  const MDF_BUY_ID = "fx:mdflow";
  const PREFIX = typeof PK === "string" ? PK : "tracktor-p1-";
  const MDF_KEY = PREFIX + "mdflow";
  const MDMIX_KEY = PREFIX + "mdmix";
  const MD_DISCS = ["cobalt", "smoke", "amber", "clear", "mint", "sony80", "sonyes", "victor", "axia", "zebra", "himd", "crimson", "sailor", "butterfly"];
  const MD_SALT = Math.floor(Math.random() * 1e6);

  const MD_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    + '<rect x="3" y="3" width="18" height="18" rx="2.5"/>'
    + '<rect x="5.5" y="5.5" width="9" height="13" rx="1"/>'
    + '<rect x="16" y="8.5" width="5" height="7" rx="1" fill="currentColor" fill-opacity=".2"/>'
    + '</svg>';

  const MIX_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    + '<path d="M16 3h5v5M4 20l17-17M21 16v5h-5M15 15l6 6M4 4l5 5"/>'
    + '</svg>';

  const MD_HEAD = '<div class="md-head" aria-hidden="true">'
    + '<svg class="md-head-svg" viewBox="0 0 160 15" preserveAspectRatio="xMinYMid meet">'
    + '<path d="M2 11.2L6.4 3.8L10.8 11.2Z" fill="currentColor"/>'
    + '<text x="15" y="10.8" font-size="7.4" font-weight="700" letter-spacing="0.55" fill="currentColor" font-family="system-ui,-apple-system,sans-serif">INSERT THIS END</text>'
    + '</svg></div>';

  const mdIsIpod = () => "ipod" in document.documentElement.dataset;

  function mdDedupBuys(){
    try{
      if(typeof state === "undefined" || !state || !state.settings || !Array.isArray(state.settings.buys)) return;
      let seen = false, changed = false;
      const cleaned = [];
      for(const b of state.settings.buys){
        if(b && b.id === MDF_BUY_ID){
          if(seen){ changed = true; continue; }
          seen = true;
        }
        cleaned.push(b);
      }
      if(changed){
        state.settings.buys = cleaned;
        if(typeof lsSave === "function") lsSave();
      }
    }catch(e){}
  }

  function mdFlowOwned(){
    try{
      return !!(typeof state !== "undefined" && state && state.settings && Array.isArray(state.settings.buys)
        && state.settings.buys.some(b => b && b.id === MDF_BUY_ID));
    }catch(e){ return false; }
  }

  function mdFlowOn(){
    try{ return localStorage.getItem(MDF_KEY) === "1"; }catch(e){ return false; }
  }

  function mdMixOn(){
    try{ return localStorage.getItem(MDMIX_KEY) === "1"; }catch(e){ return false; }
  }

  function mdFlowActive(){
    return mdFlowOwned() && mdFlowOn() && !mdIsIpod();
  }

  window.mdFlowOwned = mdFlowOwned;
  window.mdFlowOn = mdFlowOn;
  window.mdMixOn = mdMixOn;
  window.mdFlowActive = mdFlowActive;

  function mdHash(s){
    let h = 2166136261;
    const str = String(s || "");
    for(let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return h >>> 0;
  }

  function mdDiscFor(seed, idxOffset){
    return MD_DISCS[(mdHash(seed) + (idxOffset || 0)) % MD_DISCS.length];
  }

  function mdShellBg(disc){
    const u = window.MD_ART && window.MD_ART[disc];
    return u ? "url('" + u + "')" : "";
  }

  function mdMixShutterHtml(disc, seed, idxOffset){
    if(!mdMixOn() || !window.MD_SHUTTERS) return "";
    const shut = MD_DISCS[(mdHash(seed + ":" + MD_SALT) + (idxOffset || 0) * 5 + 3) % MD_DISCS.length];
    if(shut === disc) return "";
    const u = window.MD_SHUTTERS[shut];
    return u ? '<i class="md-shut-img" aria-hidden="true" style="background-image:url(\'' + u + '\')"></i>' : "";
  }

  /* Collect recently heard real song covers (newest first) */
  function mdRecentCovers(){
    const out = [];
    const seen = new Set();
    const push = u => {
      if(!u || typeof u !== "string" || seen.has(u)) return;
      if(!/^(https:|data:image\/)/.test(u)) return;
      seen.add(u);
      out.push(u);
    };
    try{
      if(typeof SP !== "undefined" && SP.st && SP.st.art){
        const isGenRadio = SP.free && typeof FR !== "undefined" && FR.ch && SP.st.art === FR.ch.art;
        if(!isGenRadio) push(SP.st.art);
      }
    }catch(e){}
    try{
      if(typeof MD_COVERS !== "undefined" && Array.isArray(MD_COVERS)){
        for(let i = MD_COVERS.length - 1; i >= 0; i--){
          const m = MD_COVERS[i];
          if(m && m.src && (!m.complete || m.naturalWidth > 0)) push(m.src);
        }
      }
    }catch(e){}
    try{
      if(typeof FR_ART !== "undefined" && FR_ART){
        Object.values(FR_ART).forEach(arr => {
          if(Array.isArray(arr)) arr.forEach(push);
        });
      }
    }catch(e){}
    return out;
  }

  function mdFallbackPattern(i){
    const pats = [
      "radial-gradient(circle at 50% 50%,#141418 0 11%,#F4F2EC 11.5% 21%,#141418 21.5% 31%,#F4F2EC 31.5% 41%,#141418 41.5% 51%,#F4F2EC 51.5% 62%,#141418 62.5% 100%)",
      "linear-gradient(135deg,#19191E 0 42%,#D92929 42% 68%,#F2F0E8 68% 100%)",
      "linear-gradient(180deg,#2C1B38 0%,#8E4E9E 52%,#341A3F 100%)",
      "repeating-linear-gradient(135deg,#1D2530 0 10px,#3E7CE8 10px 16px,#EBF2FA 16px 22px)",
      "radial-gradient(circle at 30% 25%,#F3C44E 0 28%,#D96426 29% 58%,#1F1B24 59% 100%)",
      "linear-gradient(90deg,#121619 0 34%,#E6E2D8 34% 66%,#2F8F76 66% 100%)"
    ];
    return pats[i % pats.length];
  }

  function mdSync(refreshFocus){
    const on = mdFlowActive();
    document.documentElement.classList.toggle("mdflow", on);
    if(on && typeof cfMusicOn === "function" && cfMusicOn() && typeof spMdCovers === "function" && typeof SP !== "undefined" && SP.tok && !SP.demo){
      spMdCovers();
    }
    const mini = document.getElementById("mini");
    if(mini) mini._h = "";
    if(typeof spPaint === "function") spPaint();
    if(typeof spSheetOpen === "function" && spSheetOpen() && typeof spPaintSheet === "function") spPaintSheet();
    if(refreshFocus && typeof run !== "undefined" && run && typeof renderFocus === "function"){
      run.cfKey = "";
      renderFocus();
    }
  }
  window.mdSync = mdSync;

  /* ---------- 1. Effects sheet integration (fxSheet) ---------- */
  function mdInjectFxRow(){
    mdDedupBuys();
    const list = document.querySelector("#sheet .setlist");
    if(!list || list.querySelector('[data-act="mdflow"]')) return;
    const own = mdFlowOwned();
    const on = own && mdFlowOn();
    const ipod = mdIsIpod();
    const bal = typeof coinTotal === "function" ? coinTotal() : 0;
    const coinHtml = typeof COIN !== "undefined" ? COIN : "G";
    let html;
    if(!own){
      html = '<button class="opt mdf-opt locked" type="button" data-act="mdflow" data-hold>'
        + MD_ICON
        + '<span class="sp"><span>MDFlow</span><small class="mdf-sub">'
        + T("MiniDisc 封面流与播放器（仅 Cover Flow 主题）", "MiniDisc Cover Flow & player (Cover Flow themes only)")
        + '</small></span>'
        + '<span class="pill pprice' + (bal >= MDF_PRICE ? " ac" : "") + '">' + coinHtml + " " + MDF_PRICE + '</span>'
        + '</button>';
    }else{
      const mixDisabled = ipod || !on;
      html = '<button class="opt mdf-opt" type="button" data-act="mdflow" role="switch" aria-checked="' + (on && !ipod) + '"'
        + (ipod ? ' aria-disabled="true"' : '') + '>'
        + MD_ICON
        + '<span class="sp"><span>MDFlow</span>'
        + (ipod ? '<small class="mdf-sub">' + T("仅适用于 Cover Flow 主题", "Cover Flow themes only") + '</small>' : '')
        + '</span>'
        + '<span class="sw" aria-hidden="true"></span>'
        + '</button>'
        + '<button class="opt mdf-opt" type="button" data-act="mdmix" role="switch" aria-checked="' + (mdMixOn() && !mixDisabled) + '"'
        + (mixDisabled ? ' aria-disabled="true"' : '') + '>'
        + MIX_ICON
        + '<span class="sp"><span>' + T("MDFlow 随机混搭滑盖", "MDFlow random shutter mix") + '</span>'
        + '<small class="mdf-sub">' + T("关闭时使用 14 款原配碟身与滑盖", "Off uses 14 factory-matched shells & shutters") + '</small>'
        + '</span>'
        + '<span class="sw" aria-hidden="true"></span>'
        + '</button>';
    }
    list.insertAdjacentHTML("beforeend", html);
  }

  if(typeof window.fxSheet === "function"){
    const origFxSheet = window.fxSheet;
    window.fxSheet = function(){
      const r = origFxSheet.apply(this, arguments);
      mdInjectFxRow();
      return r;
    };
  }

  document.addEventListener("click", function(e){
    if(e.target.closest && e.target.closest('[data-act="cfart"]')){
      if(mdFlowActive()) setTimeout(() => mdSync(true), 0);
      return;
    }
    const mixBtn = e.target.closest && e.target.closest('[data-act="mdmix"]');
    if(mixBtn){
      if(!mdFlowActive()) return;
      const next = !mdMixOn();
      try{ localStorage.setItem(MDMIX_KEY, next ? "1" : "0"); }catch(err){}
      mixBtn.setAttribute("aria-checked", String(next));
      if(typeof buzz === "function") buzz(8);
      if(typeof SFX !== "undefined") SFX.tap();
      mdSync(true);
      return;
    }
    const b = e.target.closest && e.target.closest('[data-act="mdflow"]');
    if(!b) return;
    if(!mdFlowOwned()){
      const bal = typeof coinTotal === "function" ? coinTotal() : 0;
      if(bal < MDF_PRICE){
        toast(T("MDFlow 要 " + MDF_PRICE + " G，还差 " + (MDF_PRICE - bal) + " G",
          "MDFlow costs " + MDF_PRICE + " G; you need " + (MDF_PRICE - bal) + " more"));
        if(typeof buzz === "function") buzz([25, 40, 25]);
        return;
      }
      state.settings.buys = (state.settings.buys || []).concat([{
        id: MDF_BUY_ID, g: MDF_PRICE, d: today()
      }]);
      try{ localStorage.setItem(MDF_KEY, "1"); }catch(err){}
      lsSave();
      if(typeof celebrate === "function") celebrate(6, 1);
      if(typeof SFX !== "undefined") SFX.done();
      if(typeof buzz === "function") buzz([20, 40, 20]);
      mdSync(true);
      const up = typeof SHEET_UP !== "undefined" ? SHEET_UP : null;
      if(typeof fxSheet === "function") fxSheet();
      if(typeof SHEET_UP !== "undefined") SHEET_UP = up;
      toast(mdIsIpod()
        ? T("已解锁 MDFlow，切到 Cover Flow 主题即生效", "MDFlow unlocked; switch to a Cover Flow theme to see it")
        : T("已解锁并开启 MDFlow", "MDFlow unlocked and enabled"));
      return;
    }
    if(mdIsIpod()){
      toast(T("MDFlow 仅适用于 Cover Flow 主题", "MDFlow is for Cover Flow themes only"));
      if(typeof buzz === "function") buzz([15, 25, 15]);
      return;
    }
    const next = !mdFlowOn();
    try{ localStorage.setItem(MDF_KEY, next ? "1" : "0"); }catch(err){}
    b.setAttribute("aria-checked", String(next));
    const mb = document.querySelector('#sheet [data-act="mdmix"]');
    if(mb){
      if(next) mb.removeAttribute("aria-disabled");
      else mb.setAttribute("aria-disabled", "true");
      mb.setAttribute("aria-checked", String(next && mdMixOn()));
    }
    if(typeof buzz === "function") buzz(8);
    if(typeof SFX !== "undefined") SFX.tap();
    mdSync(true);
  });

  /* ---------- 2. Cover Flow cards as MiniDiscs (cfCard) ---------- */
  if(typeof window.cfCard === "function"){
    const origCfCard = window.cfCard;
    window.cfCard = function(i, cls){
      if(!mdFlowActive()) return origCfCard.apply(this, arguments);
      const e = run.p.ex[i], a = run.sets[i];
      const vs = a.map(x => x.v);
      const sum = !a.length ? "—" : vs.every(v => v === vs[0]) ? a.length + " × " + vs[0] : vs.join("·");
      const disc = mdDiscFor(run.sid || "md", i);
      const shellBg = mdShellBg(disc);
      const useMusic = typeof cfMusicOn === "function" && cfMusicOn();
      const covers = useMusic ? mdRecentCovers() : [];
      const cov = covers.length ? covers[i % covers.length] : (typeof cfArt === "function" ? cfArt(i) : "");
      const artStyle = cov
        ? ' style="background-image:url(\'' + esc(cov) + '\')"'
        : ' style="background-image:' + mdFallbackPattern(i) + '"';
      return '<div class="cf-card md-shell' + (cls || "") + '" data-md="' + disc + '"'
        + (shellBg ? ' style="background-image:' + shellBg + '"' : '')
        + ' data-i="' + i + '" role="option" aria-selected="' + (i === run.ex) + '">'
        + '<div class="md-sticker">'
        +   MD_HEAD
        +   '<div class="md-art"' + artStyle + '></div>'
        +   '<div class="md-info">'
        +     '<h2>' + esc(NS(e)) + '</h2>'
        +     '<div class="md-row"><p class="cf-sum n">' + sum + (a.length ? '<small>' + U(e.unit) + '</small>' : '') + '</p>'
        +     '<span class="cf-pips">' + a.map(x => '<i' + (x.d ? ' class="dn"' : '') + '></i>').join("") + '</span></div>'
        +   '</div>'
        + '</div>'
        + mdMixShutterHtml(disc, run.sid || "md", i)
        + '</div>';
    };
  }

  /* ---------- 3. Music player artwork as MiniDiscs ---------- */
  function mdDecorateArt(el, s, showFoot){
    if(!el || el.classList.contains("md-shell")) return;
    const bgImg = el.style.backgroundImage;
    const bgSz = el.style.backgroundSize;
    const bgRep = el.style.backgroundRepeat;
    const bgPos = el.style.backgroundPosition;
    const innerNote = !bgImg ? el.innerHTML : "";
    const seed = (s && (s.title || s.ctx || s.device)) || "bg-md";
    const disc = mdDiscFor(seed, 0);
    const shellBg = mdShellBg(disc);

    el.classList.add("md-shell");
    el.dataset.md = disc;
    el.style.backgroundImage = shellBg;
    el.style.backgroundSize = "";
    el.style.backgroundRepeat = "";
    el.style.backgroundPosition = "";

    const rawTitle = (s && s.title) || "MiniDisc";
    const rawArtist = (s && s.artist) || "74 MIN · STEREO";
    const vlen = str => Array.from(String(str)).reduce((a, c) => a + (c.charCodeAt(0) > 127 ? 1.75 : /[A-Z]/.test(c) ? 1.15 : /[\s.,'":;ilI|!]/.test(c) ? .55 : 1), 0);
    const tl = vlen(rawTitle), al = vlen(rawArtist);
    const tf = tl <= 12 ? 10 : tl <= 18 ? 9 : tl <= 28 ? 8 : 7.2;
    const af = al <= 14 ? 8 : al <= 22 ? 7.2 : 6.4;
    const title = esc(rawTitle);
    const artist = esc(rawArtist);
    el.innerHTML = '<div class="md-sticker">'
      +   MD_HEAD
      +   '<div class="md-art">' + innerNote + '</div>'
      +   (showFoot ? '<div class="md-foot" style="--md-tf:' + tf + 'px;--md-af:' + af + 'px"><b>' + title + '</b><small>' + artist + '</small></div>' : '')
      + '</div>'
      + mdMixShutterHtml(disc, seed, 0);

    const artEl = el.querySelector(".md-art");
    if(artEl && bgImg){
      artEl.style.backgroundImage = bgImg;
      if(bgSz) artEl.style.backgroundSize = bgSz;
      if(bgRep) artEl.style.backgroundRepeat = bgRep;
      if(bgPos) artEl.style.backgroundPosition = bgPos;
    }else if(artEl && !bgImg && !innerNote){
      artEl.style.backgroundImage = mdFallbackPattern(mdHash(seed));
    }
  }

  if(typeof window.spPaint === "function"){
    const origSpPaint = window.spPaint;
    window.spPaint = function(){
      const r = origSpPaint.apply(this, arguments);
      if(mdFlowActive()){
        const mp = document.querySelector("#mini .mp-art");
        if(mp) mdDecorateArt(mp, typeof SP !== "undefined" ? SP.st : null, true);
      }
      return r;
    };
  }

  if(typeof window.spPaintSheet === "function"){
    const origSpPaintSheet = window.spPaintSheet;
    window.spPaintSheet = function(){
      const r = origSpPaintSheet.apply(this, arguments);
      if(mdFlowActive()){
        const sp = document.querySelector(".sheet.on .sp-full .sp-art");
        if(sp) mdDecorateArt(sp, typeof SP !== "undefined" ? SP.st : null, true);
      }
      return r;
    };
  }

  /* ---------- 4. Theme switch hook (auto-disable on iPod themes) ---------- */
  if(typeof window.applyMode === "function"){
    const origApplyMode = window.applyMode;
    window.applyMode = function(){
      const r = origApplyMode.apply(this, arguments);
      mdSync(false);
      return r;
    };
  }

  mdDedupBuys();
  mdSync(false);
})();
