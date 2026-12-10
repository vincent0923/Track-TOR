/* 薄g · the home-screen music widget and the lyrics over other apps, the page's side (App only; the native side is
   WidgetPlugin.kt, MusicWidget.kt, LyricOverlay.kt). The widget is made to look like the player bar: the page sends
   the theme's player colours and the cover styles owned (look), and once per theme, mode and size has the App take a
   picture of the bar's own background, the bar's contents hidden for that moment (snap: small bar and big card, each
   when it is on screen and still). For the song playing it sends the MD disc it gave the song and its timed lyrics
   (song), so the widget's MD and the lyrics over other apps are the same as in the page. The lyrics key is one switch
   for both: the page's subtitles while the App is on screen, the native ones over other apps once it isn't; the
   widget's lyrics key and a long press on those subtitles turn it too ("lysub" events). The first time it is turned on
   here, Android's "display over other apps" page opens once. The Spotify login goes to the widget too (its double tap
   likes Spotify songs through Spotify's Web API, Likes.kt), and a like a player didn't take becomes a letter */
(function(){
  if(typeof IN_APP === "undefined" || !IN_APP) return;
  const W = () => window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.BgWidget;
  const SNAP_V = 1;
  let info = null, lookK = "", songK = "", lyK = "", busy = false;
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
  const widgets = () => !!(info && info.widgets);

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

  /* the bar's background: once per theme, mode, size and kind, when the bar is on screen, uncovered and has stood still a moment */
  async function snap(){
    const w = W(), m = document.getElementById("mini");
    if(!w || !widgets() || !m || busy || document.hidden) return;
    if(document.querySelector(".sheet.on") || de.classList.contains("infocus") || m.classList.contains("flick")) return;
    const r = m.getBoundingClientRect();
    if(r.top < 0 || r.bottom > innerHeight || r.width < 100 || r.height < 40) return;
    const kind = document.body.classList.contains("mini-big") ? "big" : "mini";
    const k = [de.dataset.theme, de.dataset.mode, kind, Math.round(r.width), Math.round(r.height), SNAP_V].join("|");
    let old = ""; try{ old = localStorage.getItem(PK + "wsnap-" + kind) || ""; }catch(e){}
    if(old === k){ snap.k = ""; return; }
    if(snap.k !== k){ snap.k = k; snap.t = Date.now(); return; }
    if(Date.now() - snap.t < 1200) return;
    busy = true; m.classList.add("wsnap");
    try{
      await new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f)));
      await new Promise(f => setTimeout(f, 40));
      const b = m.getBoundingClientRect();
      await w.snap({ kind, x: b.left, y: b.top, w: b.width, h: b.height, r: parseFloat(getComputedStyle(m).borderTopLeftRadius) || 0, vw: innerWidth });
      try{ localStorage.setItem(PK + "wsnap-" + kind, k); }catch(e){}
    }catch(e){}
    m.classList.remove("wsnap"); busy = false;
  }

  /* the song: its MD disc, and its lyrics while the lyrics are on (found here even while the App is in the background) */
  function song(){
    const w = W(); if(!w || !info) return;
    const s = typeof SP !== "undefined" && SP.st; if(!s || !s.title || SP.demo) return;
    const ly = !!(window.LS_SUB && LS_SUB.on);
    if(!widgets() && !ly) return;
    const key = s.title + "|" + (s.artist || "");
    const mel = document.querySelector("#mini .mp-art.md-shell"), md = (mel && mel.dataset.md) || null;
    if(ly && typeof lyrLoad === "function") lyrLoad(s, key);
    const r = typeof LY !== "undefined" ? LY.cache.get(key) : undefined;
    const lines = r && r.sync && r.lines ? r.lines.map(l => [Math.round(l.t), l.w || ""]) : r === null ? [] : undefined;
    const k = key + "#" + md + "#" + (lines ? lines.length : "-");
    if(k === songK) return; songK = k;
    const o = { title: s.title, artist: s.artist || "" };
    if(md) o.md = md;
    if(lines) o.lines = lines;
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

  /* the Spotify login, both ways: the widget likes songs with it; a token the widget refreshed comes back here */
  let spK = "";
  function spPush(){
    const w = W(); if(!w || !info || typeof SP === "undefined") return;
    if(!SP.tok && typeof spLoad === "function") spLoad();
    const t = SP.tok, cid = typeof spCid === "function" ? spCid() : "";
    const k = t && cid ? cid + "|" + t.r + "|" + t.x : ""; if(k === spK) return; spK = k;
    w.spotify(t && cid ? { cid, a: t.a, r: t.r, x: t.x } : {}).catch(() => { spK = ""; });
  }
  function spAdopt(n){
    if(!n || !n.r || typeof SP === "undefined") return;
    if(!SP.tok && typeof spLoad === "function") spLoad();
    if(SP.tok && n.x > (SP.tok.x || 0)){ SP.tok.a = n.a; SP.tok.r = n.r; SP.tok.x = n.x; if(typeof spSave === "function") spSave(); }
  }
  function favFail(o){ if(o && o.pkg && typeof spFavFail === "function") spFavFail({ pkg: o.pkg, app: o.app, acts: o.acts || [], sp: !!o.sp }); }

  async function refresh(){
    const w = W(); if(!w) return;
    try{ info = await w.state(); }catch(e){ info = null; return; }
    if(info.lysub == null) lyPush(); else lyApply(info.lysub, info.y);
    spAdopt(info.sp); favFail(info.favfail);
    lookK = ""; songK = "";
    tick();
  }
  function tick(){ if(!info) return; lyPush(); spPush(); look(); song(); snap(); }

  window.addEventListener("load", () => {
    const w = W(); if(!w) return;
    try{ w.addListener("lysub", e => lyApply(e && e.on, null)); w.addListener("favfail", favFail); }catch(e){}
    setTimeout(refresh, 1500);
    setInterval(tick, 1500);
    document.addEventListener("visibilitychange", () => { if(!document.hidden) refresh(); });
  });
})();
