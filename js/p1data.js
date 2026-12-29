/* 薄g data helpers. js/core.js holds the programme, storage (lsLoad / lsSave) and sessionDoc; js/diet.js the
   calorie maths and the food editor; this file the rest: series for charts, next sessions, records, G, sounds. */

let toastT=0;
/* something went fine (saved, copied, connected): a tick pops up where a message would, no words */
function iconPop(svg,ms,cls){const el=document.getElementById("toast");if(!el)return;el.classList.remove("on","leave");el.innerHTML=svg;el.classList.add("ok");if(cls)el.classList.add(cls);void el.offsetWidth;el.classList.add("on");
  clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove("on"),ms||1300)}
/* a key whose work takes a moment (making a picture, reading a phone's data, a file): from the tap until it's done it
   wears a ring of turning dots (round keys inside it, wide ones on their right end) and takes no more taps (the capture
   listener below swallows them), so it can't be set off twice. waitKey(key, () => promise) */
function waitKey(b,fn){if(!b)return Promise.resolve().then(fn);if(b.classList.contains("wait"))return Promise.resolve();
  const wide=b.offsetWidth>72;b.classList.add("wait");b.classList.toggle("waitw",wide);if(getComputedStyle(b).position==="static")b.classList.add("waitrel");b.setAttribute("aria-busy","true");
  return Promise.resolve().then(fn).catch(e=>{console.error(e)}).finally(()=>{b.classList.remove("wait","waitw","waitrel");b.removeAttribute("aria-busy")})}
document.addEventListener("click",e=>{const w=e.target.closest&&e.target.closest(".wait");if(w){e.stopImmediatePropagation();e.preventDefault()}},true);
function okTick(){iconPop(typeof ICON!=="undefined"?ICON.check:"✓");if(typeof SFX!=="undefined")SFX.ok()}
/* a line of words stays as long as it takes to read: 1.5 s, and 0.2 s for each Chinese character (0.06 s for others) */
const toastMs=t=>{const zh=(t.match(/[\u3400-\u9fff]/g)||[]).length;return Math.min(10000,Math.max(3000,1500+zh*200+(t.length-zh)*60))};
function toast(t,ms){const el=document.getElementById("toast");if(!el)return;clearInterval(undoT);el.classList.remove("ok","leave","act");el.textContent=t;el.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>{clearInterval(undoT);el.classList.remove("on","act")},ms||toastMs(t))}
/* something deleted can be brought back for 6 s from the line that says so. docs: what the deleting changes, as
   [holder, key] pairs (a session, a day, a list in the settings); act does it; back() redraws after a return. The key
   goes as soon as anything else changes the same records, so a return never takes a newer change with it. An object
   comes back in place: the focus page holds on to the session it is drawing */
let undoT=0;
function undoable(say,docs,act,back){const take=()=>docs.map(([o,k])=>o[k]===undefined?null:JSON.stringify(o[k])),was=take();act();const now=JSON.stringify(take());if(now===JSON.stringify(was))return;undoToast(say,()=>{
    docs.forEach(([o,k],i)=>{if(was[i]==null){delete o[k];return}const v=JSON.parse(was[i]),c=o[k];
      if(c&&typeof c==="object"&&!Array.isArray(c)&&!Array.isArray(v)){Object.keys(c).forEach(x=>delete c[x]);Object.assign(c,v)}else o[k]=v});
    lsSave();if(back)back()},()=>JSON.stringify(take())===now)}
function undoToast(say,fn,ok){toast(say,6000);const el=document.getElementById("toast"),b=document.createElement("button");b.type="button";b.setAttribute("aria-label",T("撤销","Undo"));b.innerHTML=ICON.undo;
  const off=()=>{clearInterval(undoT);clearTimeout(toastT);el.classList.remove("on","act")};
  b.addEventListener("click",e=>{e.stopPropagation();const g=!ok||ok();off();if(!g)return;if(typeof SFX!=="undefined")SFX.tap();fn()});
  el.classList.add("act");el.appendChild(b);if(ok)undoT=setInterval(()=>{if(!ok())off()},250)}
/* v1.02a kept extras by date: move each day into the session done that day, else the latest one before it, else the
   next one (the same as js/train.js, so data opened here first is migrated, not dropped) */
function moveDatedExtras(byDate){
  let moved=false;
  Object.keys(byDate||{}).sort().forEach(d=>{
    const items=byDate[d].filter(it=>it.sets.some(x=>x.d));
    if(!items.length)return;
    const done=PROGRAM.filter(p=>{const s=state.sessions[p.sid];return s&&s.done&&s.date&&s.date<=d}).sort((x,y)=>state.sessions[x.sid].date<state.sessions[y.sid].date?-1:1);
    const same=done.filter(p=>state.sessions[p.sid].date===d);
    const open=PROGRAM.find(p=>!(state.sessions[p.sid]&&state.sessions[p.sid].done));
    const sid=same.length?same[0].sid:done.length?done[done.length-1].sid:(open?open.sid:PROGRAM[PROGRAM.length-1].sid);
    const doc=sessionDoc(sid);
    doc.xs=doc.xs||[];
    items.forEach(it=>{const have=doc.xs.find(y=>y.id===it.id);if(have)have.sets.push(...it.sets);else doc.xs.push(it)});
    moved=true;
  });
  return moved;
}
function maxOrdOf(s){let m=0;Object.values(s.sets).forEach(a=>a.forEach(y=>{if(y.o>m)m=y.o}));return m}
function dnum(s){const p=s.split("-");return Date.UTC(+p[0],+p[1]-1,+p[2])/864e5}
/* a watch reading of 0 (sleep, HRV, resting heart rate) means it didn't measure: left out, so it shows as – */
const ZERO_NONE=new Set(["sleep","hrv","rhr"]);
function series(key){return Object.values(state.metrics).filter(m=>m[key]!=null&&m.date&&!(ZERO_NONE.has(key)&&!(+m[key]>0))).sort((a,b)=>a.date<b.date?-1:1).map(m=>({date:m.date,x:dnum(m.date),y:+m[key]}))}
function wtMerged(){return Object.values(state.metrics).filter(m=>m.date&&(m.weight!=null||m.weightC!=null)).sort((a,b)=>a.date<b.date?-1:1).map(m=>({date:m.date,x:dnum(m.date),y:+(m.weight??m.weightC)}))}
function avg7(pts,n=7){return pts.map(p=>{const w=pts.filter(q=>q.x<=p.x&&q.x>p.x-n);return {x:p.x,y:w.reduce((a,q)=>a+q.y,0)/w.length,date:p.date}})}
/* the main exercise: the one move shown as a goal. One of the plan's moves (tracked from training: the best set,
   and the engine never swaps it for another move), or one the user names (logged by hand only). Pull-ups unless
   chosen otherwise; their hand-logged numbers stay in metrics.pullups, any other move's in metrics.gm[id].
   settings.mainEx = {id, zh, en, unit, custom}; the goal number is settings.p. */
const MAIN_DEF={id:"pullup",zh:"引体向上",en:"Pull-ups",unit:"个"};
function mainEx(){const m=state.settings&&state.settings.mainEx;return m&&m.id&&m.id!=="pullup"?m:MAIN_DEF}
const isMain=e=>!!e&&e.id===mainEx().id;
function mainName(){const m=mainEx();return mvT(m.id,m.zh,m.en)}
function mainUnit(){const u=mainEx().unit;return typeof U==="function"?U(u):u}
function mainManualOf(m){const id=mainEx().id;return id==="pullup"?m.pullups:(m.gm&&m.gm[id])}
/* every ticked set of a move, [date, value, where], from sessions, their extras and extras on days without a session */
function setsOfMove(id){const out=[];
  Object.entries(state.sessions).forEach(([sid,s])=>{if(!s||!BYID[sid])return;const d=s.date||today();
    ((s.sets&&s.sets[id])||[]).forEach(x=>{if(x.d)out.push([d,+x.v||0,sid])});
    (s.xs||[]).forEach(it=>{if(it.id===id)it.sets.forEach(x=>{if(x.d)out.push([d,+x.v||0,sid])})})});
  Object.entries(state.dayx||{}).forEach(([d,x])=>((x&&x.xs)||[]).forEach(it=>{if(it.id===id)(it.sets||[]).forEach(z=>{if(z.d)out.push([d,+z.v||0,"x:"+d])})}));
  return out}
/* how many ticked sets each move has, everywhere (sessions, their extras, day extras) */
function moveSetCounts(){const n={},add=(id,sets)=>(sets||[]).forEach(z=>{if(z&&z.d)n[id]=(n[id]||0)+1});
  Object.values(state.sessions).forEach(s=>{if(!s)return;Object.entries(s.sets||{}).forEach(([id,a])=>add(id,a));(s.xs||[]).forEach(it=>add(it.id,it.sets))});
  Object.values(state.dayx||{}).forEach(x=>((x&&x.xs)||[]).forEach(it=>add(it.id,it.sets)));return n}
/* the main exercise over time is a personal best: it only goes up, when a set trained beats it or a higher number is
   logged by hand. A weaker day (6 after 8) leaves it where it is; only a lower number logged by hand brings it down
   (that's the user saying so), and training goes on from there. Every set counts wherever it was done (any training day,
   free training, extras), the same as the main card's (js/p1.js mainStats) */
function mainSeries(){const m=mainEx(),manual={},tr={};
  Object.values(state.metrics).forEach(r=>{const v=r.date&&mainManualOf(r);if(v!=null)manual[r.date]=+v});
  if(!m.custom){const by={};setsOfMove(m.id).forEach(([d,v,sid])=>{const k=sid;by[k]=by[k]||{d,v:0};by[k].v=Math.max(by[k].v,v);if(d<by[k].d)by[k].d=d});
    Object.values(by).forEach(({d,v})=>{tr[d]=Math.max(tr[d]||0,v)})}
  const days=[...new Set(Object.keys(manual).concat(Object.keys(tr)))].sort(),out=[];let pr=null;
  days.forEach(d=>{if(manual[d]!=null)pr=manual[d];if(tr[d]!=null)pr=Math.max(pr==null?0:pr,tr[d]);
    if(pr>0||manual[d]!=null)out.push({date:d,x:dnum(d),y:pr})});
  return out}
const pullSeries=mainSeries;
lsLoad();

/* ---------- training data ---------- */
/* the next session of a kind is the first one after the last finished day of that kind (a day skipped earlier stays
   behind); the next session overall is the kind trained less recently */
function lastDoneOf(kind){let d=0,date="";PROGRAM.forEach(p=>{const s=state.sessions[p.sid];if(p.kind===kind&&s&&s.done){if(p.day>d)d=p.day;if((s.date||"")>date)date=s.date||""}});return {day:d,date}}
function nextOf(kind){const l=lastDoneOf(kind).day;return PROGRAM.filter(p=>p.kind===kind&&p.day>l&&!(state.sessions[p.sid]&&state.sessions[p.sid].done)).sort((a,b)=>a.day-b.day)[0]}
function firstOpen(except){const ks=(typeof planKinds==="function"?planKinds():["push","pull"]).filter(k=>k!==except);
  const c=ks.map(k=>({k,n:nextOf(k),l:lastDoneOf(k)})).filter(x=>x.n);if(!c.length)return null;
  c.sort((a,b)=>a.l.date<b.l.date?-1:a.l.date>b.l.date?1:a.l.day-b.l.day);return c[0].n}
function setsOf(sid){const s=state.sessions[sid];const p=BYID[sid];if(!p)return [];
  return p.ex.map(e=>{const a=s&&s.sets&&s.sets[e.id];return a?a.map(x=>({v:+x.v,d:!!x.d})):Array.from({length:e.sets},()=>({v:e.target,d:false}))})}
function dayMarks(){const m={};const add=(d,k)=>{(m[d]=m[d]||new Set()).add(k)};
  Object.entries(state.sessions).forEach(([sid,s])=>{if(s&&s.done&&s.date&&BYID[sid])add(s.date,BYID[sid].kind);
    if(s&&s.xs&&s.date&&s.xs.some(it=>it.sets.some(x=>x.d))&&!s.done)add(s.date,"x")});
  Object.values(state.dayx||{}).forEach(x=>{if(x&&x.date&&x.xs&&x.xs.some(it=>it.sets.some(y=>y.d)))add(x.date,"x")});
  return m}

/* sound and touch. Every sound is a real recording (snd/<name>.mp3, decoded once and kept), the same in every theme.
   sndLoad gets them ready before they're needed; sndPlay plays one, with a hair of random pitch so repeats don't sound
   copied; solo cuts off the last one of the same name (a fast spin stays a run of clicks, not a pile) */
/* Settings › Sound effects and Haptics (js/p1.js sndSheet, hapSheet), kept on this phone: on: all of them, v: 0–2 how loud
   or how strong, off: the kinds switched off */
const FEEL={get(k){let o={};try{o=JSON.parse(localStorage.getItem(PK+k))||{}}catch(e){}return {on:o.on!==0,v:o.v==null?1:o.v,off:o.off||[]}},
  set(k,o){try{localStorage.setItem(PK+k,JSON.stringify({on:o.on?1:0,v:o.v,off:o.off}))}catch(e){}}};
const sndKind=n=>/^tap/.test(n)?"key":n==="detent"?"sw":n==="open"||n==="back"?"page":/^fx-|^tear/.test(n)?"party":"done";
const SND_VOL=[.4,1,1.8];
let AC=null;const SND={},SOLO={};
function sndLoad(...names){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  names.forEach(n=>{if(!SND[n])SND[n]=fetch("snd/"+n+".mp3").then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>AC.decodeAudioData(b)).catch(()=>{SND[n]=null;return null})})}
function sndPlay(n,vol,solo,vary,kind){const F=FEEL.get("snd");if(!F.on||F.off.includes(kind||sndKind(n)))return;vol=Math.min(1,(vol==null?1:vol)*SND_VOL[F.v]);vary=vary||.05;sndLoad(n);const t0=performance.now();if(!SND[n])return;if(AC.state!=="running")AC.resume().catch(()=>{});
  SND[n].then(b=>{if(!b||performance.now()-t0>250)return;const s=AC.createBufferSource(),g=AC.createGain(),t=AC.currentTime;s.buffer=b;s.playbackRate.value=1+(Math.random()-.5)*vary;g.gain.value=vol;s.connect(g).connect(AC.destination);
    if(solo){const o=SOLO[n];if(o){o.g.gain.setTargetAtTime(0,t,.004);o.s.stop(t+.03)}SOLO[n]={s,g}}s.start()})}
/* one action, one sound and one buzz. What is asked for within the same few milliseconds is one action (a key that opens a
   panel, a hold that also ticks a set): only the one that says the most (r) plays, and nothing that says less follows on its
   heels. Steps (r 1) may run on, up to 28 a second */
const oneOf=()=>{let q=null,at=-1e9,r0=0;const f=(r,fn)=>{if(q){if(r>q.r)q={r,fn};return}
    const t=performance.now();if(r<=r0&&t-at<(r===1?35:90))return;q={r,fn};setTimeout(()=>{const x=q;q=null;at=performance.now();r0=x.r;x.fn()},8)};
  f.since=()=>q?0:performance.now()-at;return f};
const sndOne=oneOf(),hapOne=oneOf();
/* every action's sound (the user's own pick, docs/DESIGN.md) and its buzz, side by side: call one of these, not both a
   sound and a buzz. Going in and out of pages and panels never buzzes: the phone already does for its back gesture */
let tapN=0;const SFX=(()=>{const a=(r,k,...p)=>{sndOne(r,()=>sndPlay(...p));if(k)buzz(k)};return {
  detent(){a(1,"step","detent",.21,1)},                 /* one notch of a number, the move dial, the dock: a toggle switch */
  flip(){a(2,"step","open",.13)},                       /* a card or a tab swiped over: a page turned, barely */
  tap(){tapN^=1;a(3,"key","tap"+(tapN+1),.26)},          /* a key: a torch's button */
  sw(){a(4,"key","detent",.55,1)},                      /* a switch turned on or off: the toggle switch, firmer */
  off(){a(5,"key","back",.24,0,0,"key")},               /* something taken away: a lighter's click */
  up(){a(6,"","open",.17)},down(){a(6,"","back",.16)},  /* a panel in and out: as a page, softer */
  open(){a(7,"","open",.26)},back(){a(7,"","back",.24)},/* a page in: a page turned; a page out: a lighter's click */
  land(){a(8,"land","lever",.46)},                      /* put in place, saved: a lever, softly */
  tick(){a(9,"set","tick",.65)},                        /* a set ticked: a metal ballpoint */
  ex(){buzz("done");setTimeout(()=>sndPlay("ex",.85),130)},/* a move done: a clip pushed home, just after the last tick */
  done(){a(10,"done","lever",.98)},                     /* the session done: a lever thrown */
  /* it worked: heard and felt only when the key that asked for it was a while ago */
  ok(){if(Math.min(sndOne.since(),hapOne.since())>400)this.land()}}})();
/* every switch and every segmented key sounds by itself, in one place, so a new one can't be left silent (capture: before
   its own handler, which may redraw it away) */
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;const s=t.closest('[role="switch"]');
  if(s){if(!s.dataset.own&&!s.disabled&&s.getAttribute("aria-disabled")!=="true"&&!s.closest('[aria-disabled="true"]'))SFX.sw();return}
  if(t.closest(".seg button:not(:disabled):not([data-own]),.mode-tabs button:not(:disabled)"))SFX.tap()},true);
/* ready before the first tap */
addEventListener("load",()=>setTimeout(()=>sndLoad("tick","ex","lever","tap1","tap2","open","back","detent"),600));
/* buzz(what): step a notch, key a key, land put in place, hold a long press reached, set a set ticked, done a move or the
   session done, no it can't be done. In the app window.hap (js/app.js) plays it on the phone's own motor; on the web it's
   the plain vibration */
const HAP={step:[1,"step",5],key:[2,"key",10],no:[3,"key",[14,50,14]],land:[4,"key",14],hold:[5,"hold",20],set:[6,"done",20],done:[7,"done",[16,60,28]]};
const buzz=what=>{const h=HAP[what];if(!h)return;try{const F=FEEL.get("hap");if(!F.on||F.off.includes(h[1]))return;
  hapOne(h[0],()=>{try{if(typeof window.hap==="function"&&window.hap(what,F.v))return;
    const f=[.6,1,1.7][F.v],k=x=>Math.round(x*f);navigator.vibrate&&navigator.vibrate(Array.isArray(h[2])?h[2].map((x,i)=>i%2?x:k(x)):k(h[2]))}catch(e){}})}catch(e){}};


/* ---------- records, celebrations ---------- */
function md(s){if(!s)return "";const p=s.split("-");return (+p[1])+"."+(+p[2])}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
function numOrNull(v){if(v===""||v==null)return null;const n=Number(v);return isFinite(n)?n:null}
/* setMetric changes one day in memory; saveMetric also writes it to storage */
function setMetric(date,patch){
  const m=Object.assign({date},state.metrics[date]||{});
  Object.keys(patch).forEach(k=>{if(patch[k]!=null)m[k]=patch[k]});
  state.metrics[date]=m;
}
function saveMetric(date,patch){setMetric(date,patch);lsSave()}
/* one number for a chosen date (pull-ups, weight or waist); empty clears that day's record */
/* date: open on that day (a hold on a chart's day); done: called after saving */
function openRecord(key,date,done){
  const mu=mainEx().unit,mdec=mu==="km"||mu==="kg";
  const def={pullups:mainEx().id==="pullup"?{name:T("引体向上","Pull-ups"),unit:T("个","reps"),step:1,mode:"numeric",min:0,max:200,int:true,hint:T("下巴过杠才算一个","Strict reps, chin over the bar")}
      :{name:mainName(),unit:mainUnit(),step:mdec?0.1:1,mode:mdec?"decimal":"numeric",min:0,max:100000,int:!mdec,hint:T("这次最好的一组 / 一次","Your best set or effort")},
    weight:{name:T("体重","Weight"),unit:"kg",step:0.1,mode:"decimal",min:20,max:300,hint:T("清晨空腹体重","Morning weight, before eating")},
    waist:{name:T("腰围","Waist"),unit:"cm",step:0.1,mode:"decimal",min:30,max:180,hint:T("量三次肚脐眼位置，选最大值或者平均值","Measure 3 times at the navel; take the largest or the average")}}[key];
  const m=document.createElement("div");
  m.className="mask";
  m.innerHTML='<div class="sheet" role="dialog" aria-modal="true" aria-label="'+esc(def.name)+'" style="max-width:360px">'
    +'<h3><span>'+esc(def.name)+'</span><button class="mini" type="button" data-close aria-label="'+T("取消","Cancel")+'">'+CLOSE_ICON+'</button></h3>'
    +'<div class="form-body"><label class="flabel">'+T("日期","Date")+'<input id="recDate" type="date" value="'+(date||today())+'" max="'+today()+'"></label>'
    +'<label class="flabel">'+esc(def.name)+'（'+def.unit+'）<input id="recVal" type="number" inputmode="'+def.mode+'" min="0" step="'+def.step+'" placeholder="'+esc(def.hint)+'"></label><p class="recerr" id="recErr" role="alert" hidden></p></div>'
    +'<div class="row u-g8" style="justify-content:flex-end"><button class="btn ghost recsave" type="button" data-recdel data-hold hidden aria-label="'+T("删掉这天的记录（长按）","Delete this day's entry (hold)")+'">'+ICON.trash+'</button><button class="btn recsave" type="button" data-recsave aria-label="'+T("保存并关闭","Save and close")+'">'+SAVE_ICON+'</button></div></div>';
  document.body.appendChild(m);saveUp(m);
  const dateEl=m.querySelector("#recDate"),valEl=m.querySelector("#recVal");
  /* the main exercise's hand-logged number: metrics.pullups for pull-ups, metrics.gm[id] for any other move */
  const gm=key==="pullups"&&mainEx().id!=="pullup"?mainEx().id:null;
  const getV=r=>!r?null:gm?(r.gm&&r.gm[gm]):key==="weight"?(r.weight??r.weightC):r[key];
  const delBtn=m.querySelector("[data-recdel]");
  const load=()=>{const r=state.metrics[dateEl.value],v=getV(r);valEl.value=v!=null?v:"";delBtn.hidden=v==null};
  load();dateEl.addEventListener("change",load);
  m.querySelector("[data-close]").addEventListener("click",()=>m.remove());
  let armed=false;m.addEventListener("pointerdown",e=>{armed=e.target===m});m.addEventListener("click",e=>{if(e.target===m&&armed)m.remove()});
  const saveBtn=m.querySelector("[data-recsave]"),errEl=m.querySelector("#recErr");
  const valid=()=>{const s=valEl.value.trim();if(!s)return !valEl.validity.badInput;const n=Number(s);return isFinite(n)&&n>=def.min&&n<=def.max&&(!def.int||Number.isInteger(n))};
  const check=()=>{const ok=valid();saveBtn.disabled=!ok;valEl.classList.toggle("bad",!ok);errEl.hidden=ok;
    if(!ok)errEl.textContent=T("请填 "+def.min+"–"+def.max+" 之间的"+(def.int?"整数":"数字")+"（"+def.unit+"）","Enter a "+(def.int?"whole number":"number")+" from "+def.min+" to "+def.max+" ("+def.unit+")");return ok};
  valEl.addEventListener("input",check);dateEl.addEventListener("change",check);
  saveBtn.addEventListener("click",()=>{if(!check())return;
    const date=dateEl.value||today(),v=numOrNull(valEl.value),r=state.metrics[date];
    if(gm){if(v!=null){const o=Object.assign({},r&&r.gm,{[gm]:v});saveMetric(date,{gm:o})}
      else if(r&&r.gm&&r.gm[gm]!=null){delete r.gm[gm];if(!Object.keys(r.gm).length)delete r.gm;if(Object.keys(r).every(k=>k==="date"))delete state.metrics[date];lsSave()}}
    else if(v!=null)saveMetric(date,{[key]:v});
    else if(r&&r[key]!=null){delete r[key];if(Object.keys(r).every(k=>k==="date"))delete state.metrics[date];lsSave()}
    m.remove();renderAll();if(done)done();okTick()});
  /* a day already logged can be deleted outright (a hold, as it loses a record); weight also drops the synced reading */
  holdBind(delBtn,()=>{const date=dateEl.value||today(),r=state.metrics[date];if(!r)return;
    undoable(T("删掉了 ","Deleted ")+dayLabel(date)+T(" 的"," · ")+def.name,[[state.metrics,date]],()=>{if(gm){if(r.gm){delete r.gm[gm];if(!Object.keys(r.gm).length)delete r.gm}}else{delete r[key];if(key==="weight")delete r.weightC}
    if(Object.keys(r).every(k=>k==="date"))delete state.metrics[date];lsSave()},()=>{renderAll();if(done)done()});m.remove();renderAll();if(done)done()});
  check();valEl.focus();
}

/* ---------- G (Grind): points for real progress in strength, fat loss and waist ----------
   Worked out from the records every time, never stored, so restoring a progress file brings them back and the backup
   format is untouched. Each badge pays once. Values follow the plan: training 10, a week with 3 training days 30 (+5
   per week in a row, up to 60), a new strict pull-up best 50 per rep (ticked sets in training only), every 0.5 kg of
   fat 50 (the smaller of the estimate and the drop in 7-day average weight), every cm off the waist 50, the plan at
   10/20/40 sessions 100/200/400, each goal reached 500 (kept when the goal is moved on). */
function coinWeekKey(d){const x=dateObj0(d),k=(x.getDay()+6)%7;x.setDate(x.getDate()-k);return x.getFullYear()+"-"+pad(x.getMonth()+1)+"-"+pad(x.getDate())}
function dateObj0(s){const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)}
function pullBestTrained(){/* best set of the main exercise ticked in training (a move the user named has none) */
  const m=mainEx();if(m.custom)return 0;let best=0;setsOfMove(m.id).forEach(([,v])=>{if(v>best)best=v});
  Object.values(state.dayx||{}).forEach(dx=>(dx&&dx.xs||[]).forEach(it=>{if(it.id===m.id)it.sets.forEach(x=>{if(x.d&&+x.v>best)best=+x.v})}));return best}
function fatKgSure(){/* the smaller of the estimated fat loss and what the 7-day average weight did since the first food log */
  const g=gapAllTime();if(!g)return 0;const est=g.s/7700,ks=Object.keys(state.diet).sort(),a=wtMA7(ymdAdd(ks[0],-1)),b=wtMA7(ymdAdd(today(),-1));
  return Math.max(0,a!=null&&b!=null?Math.min(est,a-b):0)}
function waistDrop(){const z=series("waist");if(z.length<2)return 0;const last=z.slice(-3),avg=last.reduce((s,p)=>s+p.y,0)/last.length;return Math.max(0,z[0].y-avg)}
/* advanced setup: each outside service connected for the first time is worth 1000 G (settings.adv, kept in backups) */
function advDone(k){const s=state.settings,a=s.adv=s.adv||{};if(a[k])return;a[k]=today();lsSave();
  setTimeout(()=>{if(typeof celebrate==="function")celebrate(6,1,{t:"+1000 G",s:T("进阶设置完成","Advanced setup done")})},600)}
/* the rain egg (js/p1weather.js wxEggWin) shows here only once won, so it stays a surprise */
function coinBadges(){
  const st=state.settings,eggN=(st.eggs||[]).length,done=PROGRAM.filter(p=>state.sessions[p.sid]&&state.sessions[p.sid].done).length;
  /* weeks with 3+ training days, and the run of such weeks each belongs to */
  const days=Object.keys(dayMarks()).sort(),wk={};days.forEach(d=>{const k=coinWeekKey(d);wk[k]=(wk[k]||0)+1});
  let weekPts=0,run=0,weeks=0,prev=null;Object.keys(wk).sort().forEach(k=>{if(wk[k]<3){run=0;prev=k;return}
    const gap=prev?Math.round((dateObj0(k)-dateObj0(prev))/6048e5):1;run=(prev&&gap===1&&run>0)?run+1:1;prev=k;weeks++;weekPts+=Math.min(60,30+5*(run-1))});
  const pb=pullBestTrained(),mb=Math.max(pb,0,...mainSeries().map(x=>x.y)),fat=fatKgSure(),wd=waistDrop(),wt=avg7(wtMerged()),wNow=wt.length?wt[wt.length-1].y:null,zz=series("waist");
  const zNow=zz.length?zz.slice(-3).reduce((s,p)=>s+p.y,0)/Math.min(3,zz.length):null,g=gapAllTime(),fatNow=g?g.s/7700:0;
  /* goals reached now, and those reached before and since moved on (settings.gdone, js/goalnext.js), each once */
  const kept=(k,v)=>typeof goalKept==="function"&&goalKept(k,+v),goalN=(st.gdone||[]).length+[[mainEx().id==="pullup"?"pullups":"main:"+mainEx().id,st.p,mb>=+st.p],["waist",st.z,zNow!=null&&zNow<=+st.z],["weight",st.w,wNow!=null&&wNow<=+st.w],["fat",st.fat,fatNow>=+st.fat]].filter(([k,v,ok])=>+v>0&&ok&&!kept(k,v)).length;
  return [
    {k:"train",ic:"dumbbell",name:T("出勤","Turn up"),what:T("每练完一次训练","Every finished session"),pts:done*10,have:done,unit:T("次",""),step:1,per:10},
    {k:"week",ic:"flame",name:T("周连练","Weekly run"),what:T("一周练够 3 日；连着几周越给越多","3 training days in a week; more for each week in a row"),pts:weekPts,have:weeks,unit:T("周","wk"),step:1,per:30},
    {k:"pr",ic:"pullup",name:T(mainEx().zh+"纪录",(mainEx().en||mainEx().zh)+" best"),what:T("训练里打勾的"+mainEx().zh+"单组每多 1 "+(mainEx().unit==="秒"?"秒（每 5 秒算 1）":"个"),"Each "+(mainEx().unit==="秒"?"5 s":"rep")+" more in your best "+(mainEx().en||mainEx().zh)+" set, ticked in training"),pts:(mainEx().unit==="秒"?Math.floor(pb/5):pb)*50,have:pb,unit:mainUnit(),step:1,per:50},
    {k:"fat",ic:"drop",name:T("减脂","Fat loss"),what:T("每减 0.5 kg 脂肪（估算和体重变化取小的）","Every 0.5 kg of fat (the smaller of the estimate and the weight trend)"),pts:Math.floor(fat/0.5)*50,have:+fat.toFixed(2),unit:"kg",step:0.5,per:50},
    {k:"waist",ic:"tape",name:T("腰围","Waist"),what:T("比第一次记录每少 1 cm","Every cm off since your first record"),pts:Math.floor(wd)*50,have:+wd.toFixed(1),unit:"cm",step:1,per:50},
    {k:"plan",ic:"flag",name:T("累计训练","Sessions"),what:T("累计练完 10、20、40 次","10, 20 and 40 sessions finished"),pts:(done>=10?100:0)+(done>=20?200:0)+(done>=40?400:0),have:done,unit:T("次",""),tiers:[10,20,40]},
    {k:"goal",ic:"target",name:T("达成目标","Goals reached"),what:T(mainEx().zh+"、腰围、体重、减脂，每达成一个自己设的目标","Each goal you set and reach: "+(mainEx().en||mainEx().zh)+", waist, weight, fat loss"),pts:500*goalN,have:goalN,unit:T("个",""),tiers:[1,2,3,4]},
    {k:"adv",ic:"flag",name:T("进阶设置","Advanced setup"),what:T("每连好一项：饮食表格、Spotify","Each one you connect: food table, Spotify"),pts:1000*Object.keys(st.adv||{}).length,have:Object.keys(st.adv||{}).length,unit:T("项",""),tiers:[1,2]}].concat(eggN?[{k:"egg",ic:"drop",name:T("雨中彩蛋","Rain egg"),what:T("下雨时把水珠滚进桶里","A raindrop rolled into the bucket while it rained"),pts:500*eggN,have:eggN,unit:T("次",""),step:1,per:500}]:[])}
/* G earned minus G spent on themes (settings.buys) */
/* themes taken out of the app: what was spent on them counts as given back (the records themselves stay) */
const GONE_THEMES=new Set((typeof themeRegNow==="function"?themeRegNow():THEME_REG).gone||[]);
/* G spent on a theme that's gone, or on the default theme (it was 120 G before it became the default), comes back */
/* a theme or app icon that's no longer offered gives its G back */
const goneBuy=id=>GONE_THEMES.has(id)||id===DEF_THEME||(/^icon:/.test(id)&&typeof ICONS!=="undefined"&&!ICONS.some(x=>"icon:"+x[0]===id));
function coinSpent(){return (state.settings.buys||[]).reduce((a,b)=>a+(goneBuy(b.id)?0:(+b.g||0)),0)}
function coinTotal(){return coinBadges().reduce((a,b)=>a+b.pts,0)-coinSpent()}

/* ---------- what js/coros.js expects from the page ---------- */
function saveSettings(){lsSave()}
function syncOn(k){const s=state.settings.sync;if(k==="heat")return !!(s&&s.heat===true);return !s||s[k]!==false}
function sfx(k){}
