/* 薄g · a frame meter for checking smoothness on the phone itself: hold the version line at the foot of Settings for
   the hold time to switch it on or off (tracktor-p1-fps, off by default). A small pill at the top: frames per second,
   the slowest frame and how many frames ran long (over one and a half of the usual) in the last two seconds. Its frame
   loop runs only while it is on */
(function(){
  const K = (typeof PK === "string" ? PK : "tracktor-p1-") + "fps";
  let el = null, raf = 0, last = 0, d = [], t = 0;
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
      el.textContent = fps + " fps · " + T("最慢 ", "worst ") + worst + " ms · " + T("卡 ", "late ") + late;
    }
    raf = requestAnimationFrame(tick);
  }
  function start(){
    if(el) return;
    el = document.createElement("div"); el.className = "fpsm n"; el.setAttribute("aria-hidden", "true"); el.textContent = "…";
    document.body.appendChild(el); last = 0; d = []; raf = requestAnimationFrame(tick);
  }
  function stop(){ cancelAnimationFrame(raf); raf = 0; if(el) el.remove(); el = null; }
  document.addEventListener("visibilitychange", () => { if(!el) return; if(document.hidden){ cancelAnimationFrame(raf); raf = 0; } else if(!raf){ last = 0; d = []; raf = requestAnimationFrame(tick); } });
  addEventListener("pointerdown", e => {
    const v = e.target.closest && e.target.closest("[data-fpsver]");
    if(!v || typeof holdArm !== "function") return;
    holdArm(v, e, () => { const next = !on(); try{ localStorage.setItem(K, next ? "1" : "0"); }catch(err){} next ? start() : stop(); });
  }, true);
  if(on()) addEventListener("load", start);
})();
