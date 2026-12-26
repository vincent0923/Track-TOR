/* 薄g · a frame meter for checking smoothness on the phone itself: hold the version line at the foot of Settings for
   the hold time to switch it on or off (tracktor-p1-fps, off by default). A small pill at the top: frames per second,
   in the app also what the window drew while things moved, the screen's rate and the rate the system gives;
   the slowest frame and how many frames ran long (over one and a half of the usual) in the last two seconds. Its frame
   loop runs only while it is on. On the Cover Flow focus page a tap on the pill runs a speed test: the records are
   swiped across and back once as they are, then once with each costly ingredient left out for that run only, and the
   frame rate of each run is listed (a tap closes the list), so the phone itself shows what costs the frames */
(function(){
  const K = (typeof PK === "string" ? PK : "tracktor-p1-") + "fps";
  let el = null, raf = 0, last = 0, d = [], t = 0, nat = null;
  /* in the app: what the screen and the window really do (BgNativePlugin.frames); the page's own count comes last */
  const N = () => { try{ const P = window.Capacitor.Plugins.BgNative; return typeof IN_APP !== "undefined" && IN_APP && P && P.frames ? P : null; }catch(e){ return null; } };
  const ask = on => { const P = N(); if(P) P.frames({ on }).then(r => { nat = on ? r : null; }).catch(() => { nat = null; }); };
  const on = () => { try{ return localStorage.getItem(K) === "1"; }catch(e){ return false; } };
  function tick(now){
    if(last) d.push([now, now - last]);
    last = now;
    while(d.length && now - d[0][0] > 2000) d.shift();
    if(now - t > 500 && d.length > 4){
      t = now;
      const ms = d.map(x => x[1]), sorted = ms.slice().sort((a, b) => a - b), mid = sorted[sorted.length >> 1];
      const fps = Math.round(ms.length / (ms.reduce((a, b) => a + b, 0) / 1000)), worst = Math.round(sorted[sorted.length - 1]),
        late = ms.filter(x => x > mid * 1.5).length;
      ask(true);
      el.textContent = (nat ? T("画 ", "drawn ") + (nat.drawn || "–") + T(" · 屏 ", " · screen ") + nat.hz + (nat.max > nat.hz ? "/" + nat.max : "") + T(" · 系统给 ", " · given ") + (nat.app || "–") + T(" · 脚本 ", " · script ") + fps : fps + " fps") + " · " + T("最慢 ", "worst ") + worst + " ms · " + T("卡 ", "late ") + late;
    }
    raf = requestAnimationFrame(tick);
  }
  const LAB = [
    [T("原样", "As is"), ""],
    [T("无倒影", "No reflections"), ".cflow .cf-card.cf-card{-webkit-box-reflect:unset!important}.cf-rw{display:none!important}"],
    [T("无立体", "No 3D depth"), ".cf-rail,.cf-slot{transform-style:flat!important}"],
    [T("不转动", "No turning"), ".cflow .cf-card.cf-card{animation:none!important}"],
    [T("无毛玻璃", "No frosted glass"), "*{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}"],
    [T("无阴影", "No shadows"), "#focus *,.mini-pl,.mini-pl *{box-shadow:none!important;text-shadow:none!important;filter:none!important}"],
    [T("只留卡片", "Records only"), "#focus *:not(.cflow,.cflow *,:has(.cflow)),.mini-pl,.wxl{visibility:hidden!important}"]];
  let busy = false;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function sweep(sc, to){
    const g = []; let l = 0, go = true;
    const f = n => { if(l) g.push(n - l); l = n; if(go) requestAnimationFrame(f); };
    requestAnimationFrame(f); sc.scrollTo({ left: to, behavior: "smooth" }); await wait(1100); go = false;
    return g;
  }
  async function lab(){
    const sc = document.querySelector("#focus .cf-scroll"), sl = sc && sc.querySelector(".cf-slot");
    if(busy || !sc || !sl) return;
    busy = true; cancelAnimationFrame(raf); raf = 0;
    const sw = sl.offsetWidth, n = sc.querySelectorAll(".cf-slot").length, home = sc.scrollLeft, i0 = Math.round(home / sw),
      far = (i0 < n / 2 ? Math.min(n - 1, i0 + 4) : Math.max(0, i0 - 4)) * sw, st = document.createElement("style"), out = [];
    document.head.appendChild(st);
    for(let k = 0; k < LAB.length; k++){
      el.textContent = (k + 1) + "/" + LAB.length + " · " + LAB[k][0];
      st.textContent = LAB[k][1]; await wait(500);
      const g = (await sweep(sc, far)).concat(await sweep(sc, home)), s2 = g.slice().sort((a, b) => a - b);
      out.push([LAB[k][0], Math.round(g.length / (g.reduce((a, b) => a + b, 0) / 1000)), Math.round(s2[Math.floor(s2.length * .95)] || 0)]);
    }
    st.remove();
    el.classList.add("lab"); el.innerHTML = out.map(r => "<div><span>" + r[0] + "</span><b>" + r[1] + " fps</b><small>" + r[2] + " ms</small></div>").join("")
      + "<div><span>" + (document.documentElement.dataset.theme || "") + (document.documentElement.classList.contains("mdflow") ? " · MD" : "") + "</span><b>" + innerWidth + "×" + innerHeight + "</b><small>×" + devicePixelRatio + "</small></div>";
    el.addEventListener("click", () => { el.classList.remove("lab"); busy = false; last = 0; d = []; raf = requestAnimationFrame(tick); }, { once: true });
  }
  function start(){
    if(el) return;
    el = document.createElement("div"); el.className = "fpsm n"; el.setAttribute("aria-hidden", "true"); el.textContent = "…";
    el.addEventListener("click", () => { if(!el.classList.contains("lab")) lab(); });
    document.body.appendChild(el); last = 0; d = []; raf = requestAnimationFrame(tick);
  }
  function stop(){ ask(false); cancelAnimationFrame(raf); raf = 0; if(el) el.remove(); el = null; }
  document.addEventListener("visibilitychange", () => { if(!el) return; if(document.hidden){ cancelAnimationFrame(raf); raf = 0; ask(false); } else if(!raf){ last = 0; d = []; raf = requestAnimationFrame(tick); } });
  addEventListener("pointerdown", e => {
    const v = e.target.closest && e.target.closest("[data-fpsver]");
    if(!v || typeof holdArm !== "function") return;
    holdArm(v, e, () => { const next = !on(); try{ localStorage.setItem(K, next ? "1" : "0"); }catch(err){} next ? start() : stop(); });
  }, true);
  if(on()) addEventListener("load", start);
})();
