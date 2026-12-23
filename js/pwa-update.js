/* PWA auto-update on launch / foreground + native long-press menu guard (skipped inside Capacitor GC app) */
(function(){
  if(typeof IN_APP!=="undefined"&&IN_APP)return;
  document.addEventListener("contextmenu",e=>{
    if(!e.target.closest("input,textarea,[contenteditable],.selectable"))e.preventDefault();
  },true);
  if(!("serviceWorker" in navigator))return;
  addEventListener("load",()=>{
    let reloading=false,pending=false;
    const hadCtrl=!!navigator.serviceWorker.controller;
    const doReload=()=>{
      if(reloading)return;
      /* never in the middle of training: once it is over */
      if(document.querySelector(".focus.on")){if(!pending){pending=true;const t=setInterval(()=>{if(!document.querySelector(".focus.on")){clearInterval(t);doReload()}},2000)}return}
      reloading=true;
      location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange",()=>{if(hadCtrl)doReload()});
    navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).then(reg=>{
      const chk=()=>{if(pending&&!document.querySelector(".focus.on"))doReload();else reg.update().catch(()=>{})};
      reg.update().catch(()=>{});
      document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")chk()});
      addEventListener("pageshow",e=>{if(e.persisted)chk()});
    }).catch(()=>{});
  });
})();
