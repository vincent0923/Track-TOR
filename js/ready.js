/* ---------- readiness: last night's HRV against the user's own recent nights, asked at the start key ----------
   The rule is Kiviniemi et al. 2007 (sources in the i, js/infodata.js "hrvlow"): today's HRV below the reference value,
   the mean minus one SD of the 10 days before, means train lightly or rest. Judged only when today has a value and at
   least 7 of those 10 days do. Holding the start key on such a day opens a panel with three keys instead of the focus
   page: train as planned, lighter, or another day. Lighter cuts every move's sets by 40% (reps kept, as the engine's
   deload) and marks the session doc.lite = the day it was chosen: it counts as trained, but the engine never learns
   from it (js/engine.js engLite), and if it is never begun it goes back to the full plan the next day (heroCloseStale).
   A session already begun, or a day already answered with train or lighter, isn't asked again. */
const READY_K=LS+"-p1-ready";
function hrvLow(){const s=series("hrv"),t=today(),cur=s.find(p=>p.date===t);if(!cur)return null;
  const from=ymdAdd(t,-10),ref=s.filter(p=>p.date<t&&p.date>=from).map(p=>p.y);if(ref.length<7)return null;
  const m=ref.reduce((a,b)=>a+b,0)/ref.length,sd=Math.sqrt(ref.reduce((a,b)=>a+(b-m)*(b-m),0)/(ref.length-1));
  return cur.y<m-sd?{v:cur.y,m:Math.round(m)}:null}
const readyAsked=()=>{try{return localStorage.getItem(READY_K)===today()}catch(e){return false}};
const readyMark=()=>{try{localStorage.setItem(READY_K,today())}catch(e){}};
/* less: a battery a little under half full */
const LITE_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="7" width="17" height="10" rx="2.5"/><path d="M22 10.5v3"/><rect x="5.5" y="10" width="5" height="4" rx="1" fill="currentColor" stroke="none"/></svg>';
function readyStart(sid){const doc=state.sessions[sid];
  if(engStarted(doc)||readyAsked())return startRun(sid);
  const h=hrvLow();if(!h)return startRun(sid);
  openSheet('<div class="sh-h"><h3>HRV <span class="n u-c-bad">'+fmt(h.v)+'</span> <small class="muted">ms</small></h3></div>'
    +'<div class="planlead"><p class="muted">'+T('前 10 天平均 '+h.m+' ms','10-day average '+h.m+' ms')+'</p><button class="mini more" data-act="theory" aria-expanded="false" aria-label="'+T('依据','The reasoning')+'">'+ICON.chev+'</button></div>'
    +'<div class="theory" hidden>'+infoHtml("hrvlow")+'</div>'
    +'<div class="dkeys" style="grid-template-columns:repeat(3,1fr)">'
      +'<button class="btn ghost" type="button" data-ready="go" aria-label="'+T('照计划练','Train as planned')+'">'+ICON.play+'<span>'+T('练','Train')+'</span></button>'
      +'<button class="btn" type="button" data-ready="lite" aria-label="'+T('减量练','Train lighter')+'">'+LITE_ICON+'<span>'+T('减量','Lighter')+'</span></button>'
      +'<button class="btn ghost" type="button" data-ready="rest" aria-label="'+T('改日再练','Another day')+'">'+ICON.moon+'<span>'+T('改日','Rest')+'</span></button>'
    +'</div>');
  document.querySelectorAll("#sheet [data-ready]").forEach(b=>b.addEventListener("click",()=>{const a=b.dataset.ready;SFX.tap();buzz(6);closeSheet(true);
    if(a==="rest")return;readyMark();if(a==="lite")readyLite(sid);startRun(sid)}))}
/* the session's moves with 40% fewer sets (at least one each; stretching untouched), kept as its own plan */
function readyLite(sid){const p=BYID[sid];if(!p)return;
  const ex=p.ex.map(e=>e.unit==="分钟"?Object.assign({},e):Object.assign({},e,{sets:Math.max(1,Math.round(e.sets*0.6)),why:"HRV 偏低，这次减量",whyEn:"Low HRV: a lighter session"}));
  engWrite(sid,p.kind,ex);state.sessions[sid].lite=today();lsSave()}
