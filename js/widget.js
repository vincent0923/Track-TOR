/* 薄g · the home-screen music widget and the lyrics over other apps, the page's side (App only; the native side is
   WidgetPlugin.kt, MusicWidget.kt, LyricOverlay.kt). The page sends the cover styles owned and the theme's accent (look;
   the widget's own colours are the phone's, set in its settings). For the song playing it sends the MD disc it gave the song and its timed lyrics
   (song), so the widget's MD and the lyrics over other apps are the same as in the page. The lyrics key is one switch
   for both: the page's subtitles while the App is on screen, the native ones over other apps once it isn't; the
   widget's lyrics key and a long press on those subtitles turn it too ("lysub" events). The lyric servers (which
   are on, their order) are kept the same here and in the widget's settings, the side that changed them last winning; so
   are the lyrics chosen by hand for a song (picks). The first time it is turned on
   here, Android's "display over other apps" page opens once */
(function(){
  if(typeof IN_APP === "undefined" || !IN_APP) return;
  const W = () => window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.BgWidget;
  let info = null, lookK = "", songK = "", lyK = "", srcK = "";
  const de = document.documentElement;
  const cx = document.createElement("canvas").getContext("2d");
  /* any CSS colour as Android's 0xAARRGGBB (a signed 32-bit number) */
  function argb(c){
    c = String(c || "").trim(); if(!c) return 0;
    cx.fillStyle = "#000"; cx.fillStyle = c; const v = String(cx.fillStyle);
    let r, g, b, a = 1;
    if(v[0] === "#"){ r = parseInt(v.slice(1, 3), 16); g = parseInt(v.slice(3, 5), 16); b = parseInt(v.slice(5, 7), 16); }
    else{ const m = v.match(/[\d.]+/g) || [0, 0, 0]; r = +m[0]; g = +m[1]; b = +m[2]; if(m[3] != null) a = +m[3]; }
    return ((Math.round(a * 255) << 24) | (r << 16) | (g << 8) | b) | 0;
  }
  const widgets = () => !!(info && (info.widgets || info.note));   /* the notification draws like a widget */
  /* the song as a notification (Settings › Music): on or off, asking the phone for what it needs */
  window.wNote = { on: () => !!(info && info.note),
    async set(on){ const w = W(); if(!w) return { on: false }; const r = await w.note({ on }); if(info) info.note = !!r.on; if(r.on){ lookK = ""; songK = ""; tick(); } return r; } };

  function look(){
    const w = W(); if(!w || !widgets()) return;
    const cs = getComputedStyle(de), m = document.getElementById("mini");
    const col = sel => { const e = m && m.querySelector(sel); return e ? getComputedStyle(e).color : ""; };
    const ink = col(".mp-t b") || cs.getPropertyValue("--ink"), muted = col(".mp-t small") || cs.getPropertyValue("--muted");
    let bg = m ? getComputedStyle(m).backgroundColor : "";
    if(!bg || bg === "transparent" || /,\s*0\)$/.test(bg)) bg = cs.getPropertyValue("--card");
    const buys = ((typeof state !== "undefined" && state.settings && state.settings.buys) || []).map(b => b && b.id);
    const owned = [];
    if(typeof mdFlowOwned === "function" && mdFlowOwned()) owned.push("md");
    if(buys.includes("fx:cdflow")) owned.push("cd");
    if(buys.includes("fx:vinylflow")) owned.push("vinyl");
    const style = (typeof dfActive === "function" && dfActive()) || (typeof mdFlowActive === "function" && mdFlowActive() ? "md" : "") || "plain";
    const o = { ink: argb(ink), muted: argb(muted), icon: argb(col('[data-sp="toggle"]') || ink), ac: argb(cs.getPropertyValue("--ac")),
      bg: argb(bg), dark: de.dataset.mode === "dark", style, owned };
    const k = JSON.stringify(o); if(k === lookK) return; lookK = k;
    w.look(o).catch(() => { lookK = ""; });
  }

  /* the song: its MD disc, and its lyrics while the lyrics are on */
  function song(){
    const w = W(); if(!w || !info) return;
    const s = typeof SP !== "undefined" && SP.st; if(!s || !s.title || SP.demo) return;
    const ly = !!(window.LS_SUB && LS_SUB.on);
    if(!widgets() && !ly) return;
    const key = s.title + "|" + (s.artist || "");
    const md = typeof mdSongDisc === "function" ? mdSongDisc(s) : null;
    if(ly && typeof lyrLoad === "function") lyrLoad(s, key);
    const r = typeof LY !== "undefined" ? LY.cache.get(key) : undefined;
    const lines = r && r.sync && r.lines ? r.lines.map(l => [Math.round(l.t), l.w || ""]) : r === null ? [] : undefined;
    const k = key + "#" + md + "#" + (lines ? lines.length : "-");
    if(k === songK) return; songK = k;
    const o = { title: s.title, artist: s.artist || "" };
    if(md) o.md = md;
    if(lines){ o.lines = lines; ["src", "cid", "nm", "ar"].forEach(k => { if(r && r[k]) o[k] = String(r[k]); }); }
    w.song(o).catch(() => { songK = ""; });
  }

  /* the lyrics key, both ways */
  function lyPush(){
    const w = W(); if(!w || !info || !window.LS_SUB) return;
    const k = LS_SUB.on + "|" + (+LS_SUB.y).toFixed(3); if(k === lyK) return; lyK = k;
    w.lysub({ on: !!LS_SUB.on, y: +LS_SUB.y }).catch(() => {});
    if(LS_SUB.on && !info.overlay){
      let asked = ""; try{ asked = localStorage.getItem(PK + "wlyask") || ""; }catch(e){}
      if(!asked){ try{ localStorage.setItem(PK + "wlyask", "1"); }catch(e){} w.ask().catch(() => {}); }
    }
  }
  function lyApply(on, y){
    if(!window.LS_SUB) return;
    if(y && Math.abs(y - LS_SUB.y) > .001){ LS_SUB.y = y; try{ localStorage.setItem(PK + "lysuby", y.toFixed(3)); }catch(e){} if(LS_SUB.el) LS_SUB.el.style.top = (y * 100) + "dvh"; }
    if(on != null && !!on !== !!LS_SUB.on){
      LS_SUB.on = !!on; try{ localStorage.setItem(PK + "lysub", on ? "1" : ""); }catch(e){}
      const m = document.getElementById("mini"); if(m) m._h = "";
      if(typeof spPaint === "function") spPaint();
      if(typeof lySub === "function") lySub();
    }
    lyK = LS_SUB.on + "|" + (+LS_SUB.y).toFixed(3);
  }

  /* the lyric servers, both ways: whichever side changed them last wins (t, kept here in tracktor-p1-lyt) */
  const srcT = () => { try{ return +localStorage.getItem(PK + "lyt") || 0; }catch(e){ return 0; } };
  const srcNow = () => JSON.stringify([lySrcOn(), lySrcOrd()]);
  function srcAdopt(o){
    if(!o || !Array.isArray(o.on) || typeof lySrcOn !== "function" || !(o.t > srcT())) return;
    try{
      localStorage.setItem(LY_SRC_K, JSON.stringify(o.on));
      if(Array.isArray(o.ord)) localStorage.setItem(LY_ORD_K, JSON.stringify(o.ord)); else localStorage.removeItem(LY_ORD_K);
      localStorage.setItem(PK + "lyt", String(o.t));
    }catch(e){}
    if(typeof LY !== "undefined") [...LY.cache.keys()].forEach(k => { if(LY.cache.get(k) === null) LY.cache.delete(k); });
    srcK = srcNow();
  }
  function srcPush(){
    const w = W(); if(!w || !info || typeof lySrcOn !== "function") return;
    const k = srcNow(); if(k === srcK) return; srcK = k;
    const t = Date.now(); try{ localStorage.setItem(PK + "lyt", String(t)); }catch(e){}
    const o = { on: lySrcOn(), t }; const ord = lySrcOrd(); if(ord) o.ord = ord;
    w.lysrc(o).catch(() => { srcK = ""; });
  }

  /* lyrics chosen by hand, both ways: a pick (or "look it up again") in the page goes to the widget too (wLyPick, from
     the lyric sources panel), one in the widget's settings comes here ("lypick" events). The widget keeps them all, so
     on opening the page takes its list (the first time, the page's own go to the widget instead) */
  window.wLyPick = (key, r) => { const w = W(); if(w && info) w.lypick(r ? { key, r } : { key }).catch(() => {}); };
  function pickApply(key, r){
    if(typeof lyPickSet !== "function" || !key) return;
    lyPickSet(key, r || null); if(r) LY.cache.set(key, r); else LY.cache.delete(key);
    LY.key = ""; if(window.LS_SUB) LS_SUB.key = ""; songK = "";
    const s = typeof SP !== "undefined" && SP.st; if(!r && s && s.title && (s.title + "|" + (s.artist || "")) === key) lyrLoad(s, key);
    if(typeof lyrPaint === "function") lyrPaint();
  }
  function picksAdopt(m){
    if(!m || typeof lyPicks !== "function") return;
    let first = false; try{ first = !localStorage.getItem(PK + "lypickw"); localStorage.setItem(PK + "lypickw", "1"); }catch(e){}
    if(first){ const mine = lyPicks(); Object.keys(mine).forEach(k => { if(!m[k]) window.wLyPick(k, mine[k]); }); return; }
    const mine = lyPicks(), same = r => r ? [r.src, r.cid, (r.lines || []).length].join("|") : "";
    Object.keys(mine).forEach(k => { if(!m[k]) pickApply(k, null); });
    Object.keys(m).forEach(k => { if(same(mine[k]) !== same(m[k])) pickApply(k, m[k]); });
  }

  /* the lyrics over other apps and the page's subtitles look the same: colour, backing, size and the grip's side are
     chosen in the widget's settings (or the side here too, wLySide) and come here (state().look, "lylook" events) */
  const css = v => "rgba(" + ((v >>> 16) & 255) + "," + ((v >>> 8) & 255) + "," + (v & 255) + "," + (((v >>> 24) & 255) / 255).toFixed(3) + ")";
  function lookApply(o){
    if(!o) return;
    const st = de.style;
    st.setProperty("--ls-ink", css(o.ink)); st.setProperty("--ls-back", css(o.back)); st.setProperty("--ls-back2", css(o.back2));
    st.setProperty("--ls-sh", css(o.sh)); st.setProperty("--ls-fs", (+o.fs || 17) + "px");
    if(o.side != null && typeof lySide === "function" && +o.side !== lySide()){
      try{ localStorage.setItem(PK + "lyside", o.side ? "1" : ""); }catch(e){}
      if(window.LS_SUB && LS_SUB.el) LS_SUB.el.classList.toggle("right", !!o.side);
    }
  }
  /* the lyrics are drawn by the native window, in the App too, once it may draw over other apps */
  /* until the App has said whether it may (the first second or so), neither is drawn, so the two never both show */
  let known = false;
  window.wLyOwn = () => !known || !!(info && info.overlay);
  window.wLySide = v => { const w = W(); if(w && info) w.lyside({ side: v ? 1 : 0 }).catch(() => {}); };
  /* what the lyrics over other apps already have for a song (a pick, or found while the page wasn't running) */
  window.wLyKnown = key => { const w = W(); if(!w || !info) return Promise.resolve(null);
    return w.lyknown({ key }).then(o => o && o.r && Array.isArray(o.r.lines) && o.r.lines.length ? o.r : null).catch(() => null); };

  /* the players, both ways: the favourites, what the page offers to switch among and the one last switched to go to
     the widget (its play key wakes that one, Players.kt); one switched to or started there comes back ("player") */
  let plK = "";
  async function plPush(){
    const w = W(); if(!w || !info || typeof sysFav !== "function") return;
    const fav = sysFav(); let list = fav;
    if(!fav.length && typeof sysPlayers === "function"){ try{ list = (await sysPlayers()).slice().sort((a, b) => sysRank(a) - sysRank(b)).slice(0, 5).map(p => p.pkg); }catch(e){ list = []; } }
    const last = (typeof sysPref === "function" && sysPref()) || "";
    const k = JSON.stringify([fav, list, last]); if(k === plK) return; plK = k;
    w.players({ fav, list, last }).catch(() => { plK = ""; });
  }
  function plAdopt(pkg){
    if(!pkg || typeof sysPrefK === "undefined") return;
    try{ localStorage.setItem(sysPrefK, pkg); }catch(e){}
    if(typeof spPaint === "function") spPaint();
  }

  async function refresh(){
    const w = W(); if(!w) return;
    try{ info = await w.state(); }catch(e){ info = null; known = true; if(window.LS_SUB && LS_SUB.on && typeof lySub === "function") lySub(); return; }
    known = true;
    if(info.lysub == null) lyPush(); else lyApply(info.lysub, info.y);
    picksAdopt(info.picks); lookApply(info.look);
    if(typeof lySub === "function" && window.LS_SUB && LS_SUB.on) lySub();
    srcAdopt(info.lysrc); if(!srcK && info.lysrc && info.lysrc.t && !(info.lysrc.t > srcT())) srcK = JSON.stringify([info.lysrc.on, info.lysrc.ord || null]);
    lookK = ""; songK = "";
    tick();
  }
  /* only while the page shows: in the background the widget picks the disc and finds the lyrics itself (MdPick.kt, Lyrics.kt) */
  let tm = 0;
  function tick(){ if(!info) return; lyPush(); song(); look(); srcPush(); plPush(); }
  function run(){ clearInterval(tm); tm = document.hidden ? 0 : setInterval(tick, 1500); }

  window.addEventListener("load", () => {
    const w = W(); if(!w){ known = true; if(window.LS_SUB && LS_SUB.on && typeof lySub === "function") lySub(); return; }
    try{ w.addListener("lysub", e => lyApply(e && e.on, null)); }catch(e){}
    try{ w.addListener("lysrc", e => srcAdopt(e)); }catch(e){}
    try{ w.addListener("lypick", e => e && pickApply(e.key, e.r)); }catch(e){}
    try{ w.addListener("lylook", e => lookApply(e)); }catch(e){}
    try{ w.addListener("player", e => plAdopt(e && e.pkg)); }catch(e){}
    setTimeout(refresh, 1500);
    run();
    document.addEventListener("visibilitychange", () => { run(); if(document.hidden) tick(); else refresh(); });
  });
})();
