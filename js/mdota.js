/* 薄g · new MiniDiscs over the air (the App only). The web copy's css/themes/manifest.json has the hash of the disc list
   (js/mddiscs.js, MD_SHELLS) and of every picture (img/mdflow); the App's native side (MdDiscs.kt) reads it, fetches what
   differs from what it was built with, checks it and keeps it in the phone's files, where the widget reads it too. This
   file asks it a few seconds after the App opens (and when it comes back after an hour), and swaps the list in place:
   added, changed and removed discs all work, with no new App. What it got last is kept in localStorage
   (tracktor-p1-mdota: { v: the script stamp of the App it was got for, list, art: { id: the picture's address } }), so
   the next start has it before js/mdflow.js reads the list; a newly installed App starts from its own again. */
(function(){
  const KEY = "tracktor-p1-mdota", AGAIN = 36e5;
  const me = (/[?&]v=([0-9a-f]+)/.exec((document.currentScript && document.currentScript.src) || "") || [])[1] || "";
  const plugin = () => window.Capacitor && typeof Capacitor.isNativePlatform === "function" && Capacitor.isNativePlatform() && Capacitor.Plugins && Capacitor.Plugins.BgWidget;
  const built = JSON.stringify(MD_SHELLS);
  const good = l => !!l && typeof l === "object" && Object.keys(l).length > 9 && Object.values(l).every(d => d && Array.isArray(d.pal) && d.pal.length && d.pal.every(c => Array.isArray(c) && c.length === 4 && c.every(Number.isFinite)));
  /* the list is one object shared by every script: emptied and filled again, never replaced */
  function use(list, art){
    Object.keys(MD_SHELLS).forEach(id => delete MD_SHELLS[id]);
    Object.assign(MD_SHELLS, JSON.parse(JSON.stringify(list)));
    window.MD_OTA_ART = art || {};
  }
  let kept = null;
  try{ kept = JSON.parse(localStorage.getItem(KEY) || "null"); }catch(e){}
  if(kept && kept.v === me && good(kept.list) && plugin()) use(kept.list, kept.art); else kept = null;

  let busy = false, last = 0;
  async function check(){
    const p = plugin();
    if(busy || !p || !p.discs || navigator.onLine === false || !(window.mdFlowOwned && mdFlowOwned())) return;
    busy = true; last = Date.now();
    try{
      const r = await p.discs();
      let next = null;
      if(r && r.list){
        const list = JSON.parse(r.list), art = {};
        if(!good(list)) return;
        for(const id in r.art || {}) art[id] = Capacitor.convertFileSrc(r.art[id]);
        next = { v: me, list, art };
      }
      if(JSON.stringify(next) === JSON.stringify(kept)) return;
      kept = next;
      try{ if(next) localStorage.setItem(KEY, JSON.stringify(next)); else localStorage.removeItem(KEY); }catch(e){}
      use(next ? next.list : JSON.parse(built), next && next.art);
      if(window.mdListChanged) mdListChanged();
    }catch(e){}finally{ busy = false; }
  }
  addEventListener("load", () => setTimeout(check, 6000));
  document.addEventListener("visibilitychange", () => { if(!document.hidden && Date.now() - last > AGAIN) check(); });
  window.mdOta = { check };
})();
