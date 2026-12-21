/* 薄g · the focus page, the part both kinds share: the session being done (run), its stacks of moves, the sets and
   their chips, ticking and dropping sets, the set menu, the covers drawn for each move, the feel bar and the finish
   screen. renderFocus works out what shows, then hands the page to its kind: the Cover Flow page (js/p1cflow.js) or,
   for the iPod skins, the player (js/p1ipod.js). Loaded after js/p1.js, same global scope. */
/* ---------- focus page kinds ----------
   Each kind of focus page lives in its own file and registers itself here, so kinds never reach into each other:
     FOCUS[id] = { render(anim, list, mini, fly)   draws the whole page for the current move,
                   setsX(v, t, at)                  where the row of set chips sits (px), stacking it if it likes,
                   act(a, b, e)?                    its own keys (return true when handled),
                   stop()?                          ends its timers when the session closes or finishes }
   A theme picks its kind with focus:"<id>" in THEMES (ipod:1 themes are "ipod"); without one it's "cflow". Now:
   cflow (js/p1cflow.js) and ipod (js/p1ipod.js). A new kind (a MiniDisc player, say) is one new js file with its
   FOCUS entry, its own css file, and focus:"<id>" on its themes. */
const FOCUS={};
function focusKind(){const th=THEMES.find(x=>x.id===document.documentElement.dataset.theme)||{};return FOCUS[th.focus||(th.ipod?"ipod":"cflow")]||FOCUS.cflow}
function focusStop(){Object.values(FOCUS).forEach(k=>{if(k.stop)k.stop()})}
/* ---------- focus mode ---------- */
let run=null,clockT=0;
/* how a move felt, four bricks: 1 easy … 4 hard (the engine reads the key) */
const FEEL4=[["easy","轻松","Easy"],["ok","还行","OK"],["tough","有点难","Tough"],["hard","难","Hard"]];
/* the sets are the session's own arrays (sessionDoc), so every tick, change and finish is saved as it happens */
function startRun(sid){
  /* a wide screen shows the app beside the focus page (css/wide.css); one workout at a time */
  if(run&&$("#focus").classList.contains("on")){buzz(12);return}
  const p=BYID[sid],doc=sessionDoc(sid),pb=pullSeries();
  run={sid,p,doc,sets:p.ex.map(e=>doc.sets[e.id]),ex:0,t0:Date.now(),best0:pb.length?Math.max(...pb.map(x=>x.y)):0,coins0:coinTotal()};
  run.ex=Math.max(0,run.sets.findIndex(a=>a.some(x=>!x.d)));run.s0=JSON.stringify(run.sets);
  const f=$("#focus");f.classList.add("on");document.documentElement.classList.add("infocus");f.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
  clearInterval(clockT);clockT=setInterval(fiPaint,1000);
  renderFocus()}
/* the focus page's corner: how long since starting, which session of the week this is (Monday to Sunday), and, full
   screen only (the phone's own clock hidden), the time now; a tap goes to the next, remembered (tracktor-p1-finfo).
   #fTime, or the iPod screen's #ipClock */
const FI_K=PK+"finfo";
function fiModes(){return IN_APP&&typeof fullOn==="function"&&fullOn()?["clock","run","week"]:["run","week"]}
function fiMode(){const m=fiModes();let v="";try{v=localStorage.getItem(FI_K)||""}catch(e){}return m.includes(v)?v:m[0]}
function fiText(){const m=fiMode();
  if(m==="clock"){const d=new Date();return d.getHours()+":"+pad(d.getMinutes())}
  if(m==="week"){const ws=weekStart(new Date()),w=ws.getFullYear()+"-"+pad(ws.getMonth()+1)+"-"+pad(ws.getDate());let n=0;
    Object.values(state.sessions).forEach(x=>{if(x&&x.done&&x.date&&x.date>=w&&!(run&&x===run.doc))n++});return T("本周第 "+(n+1)+" 练","Week's no. "+(n+1))}
  const s=run?Math.floor((Date.now()-run.t0)/1000):0;return Math.floor(s/60)+":"+pad(s%60)}
function fiPaint(){if(!run)return;const el=document.getElementById("fTime")||document.getElementById("ipClock");if(el){const t=fiText();if(el.textContent!==t)el.textContent=t}}
document.addEventListener("click",e=>{if(!run||!e.target.closest||!e.target.closest("#fTime,#ipClock"))return;const m=fiModes(),i=m.indexOf(fiMode());
  try{localStorage.setItem(FI_K,m[(i+1)%m.length])}catch(err){}SFX.tap();buzz(6);fiPaint()});
function closeRun(){clearInterval(clockT);if(run)focusStop();document.documentElement.classList.remove("cfmove");const f=$("#focus");f.classList.remove("on");document.documentElement.classList.remove("infocus");f.setAttribute("aria-hidden","true");document.body.style.overflow="";run=null;renderTrainView()}
function curSet(){return run.sets[run.ex].findIndex(x=>!x.d)}
/* the moves are two stacks: the ones still to do and the ones done. The stack in focus is a cover flow, one "record"
   per move (name, tempo, sets × reps, a pip per set); the other sits small at the right of the sets, a tick on the done
   one and a dumbbell on the one still to do; tap it to swap. A finished move flies into the done stack */
function cfLists(){const todo=[],done=[];run.sets.forEach((a,i)=>(a.every(y=>y.d)?done:todo).push(i));return {todo,done}}
const cfLast=done=>done.slice().sort((x,y)=>Math.max(0,...run.sets[y].map(z=>z.o||0))-Math.max(0,...run.sets[x].map(z=>z.o||0)))[0];
function renderFocus(anim){
  const allDone=run.sets.every(x=>x.every(y=>y.d));
  if(allDone&&!run.finished&&run.askFeel==null){finishRun();return}
  const {todo,done}=cfLists();let list;
  if(run.askFeel!=null){run.stk="todo";run.ex=run.askFeel;list=todo.concat(run.askFeel).sort((x,y)=>x-y)}
  else{if(run.stk==="done"&&!done.includes(run.ex)){if(todo.includes(run.ex)||!done.length)run.stk="todo";else run.ex=cfLast(done)}
    if(run.stk==="done")list=done;else{run.stk="todo";list=todo;if(!list.includes(run.ex))run.ex=list[0]}}
  const other=run.stk==="done"?todo:done.filter(i=>i!==run.askFeel),
    fly=run.cfPrevStk==="todo"&&run.stk==="todo"&&run.cfPrev?run.cfPrev.find(i=>!list.includes(i)&&done.includes(i)):undefined;
  run.cfPrev=list;run.cfPrevStk=run.stk;
  /* the other stack, small: two of its records' covers, one tucked behind the other, and a badge (a tick on the finished
     ones, a dumbbell on the ones still to do). A cover style that shows a record's cover sharp gives the same one here
     (window.cfCoverAt); otherwise the record's own art. A kind of page that can draw its records small (K.mini) shows
     them as they are: a small MiniDisc, LP or CD */
  const pick=run.stk==="done"?other.slice(0,2):done.slice().sort((x,y)=>Math.max(0,...run.sets[y].map(z=>z.o||0))-Math.max(0,...run.sets[x].map(z=>z.o||0))).filter(i=>i!==run.askFeel).slice(0,2),
    K=focusKind(),mc=i=>{if(K.mini)return K.mini(i);const u=(typeof window.cfCoverAt==="function"&&window.cfCoverAt(i))||cfArt(i);return '<i class="mc'+(u?"":" plain")+'"'+(u?' style="background-image:url('+u+')"':'')+'></i>'},
    mini=pick.length?'<button class="cf-mini'+(run.stk==="done"?"":" dn")+(pick.length>1?" two":"")+'" data-act="cfswap" aria-label="'+(run.stk==="done"?T('回到没练的动作','Back to the moves to do'):T('看练好的动作','See the finished moves'))+'">'
    +pick.slice().reverse().map(mc).join("")+'<b class="mb">'+(run.stk==="done"?ICON.dumbbell:ICON.check)+'</b></button>':'';
  focusKind().render(anim,list,mini,fly)}
/* the set being done sits where its kind of page wants it (cfSetsX centres it and stacks what won't fit; ipSetsX
   starts from the left on the narrow iPod screen); the row slides there */
function setsCenter(){const v=$(".f-sets"),t=v&&v.firstElementChild;if(!t)return;
  /* positions inside the row, measured on screen (both boxes move with the row, so the difference holds) */
  const at=el=>el.getBoundingClientRect().left-t.getBoundingClientRect().left,x=focusKind().setsX(v,t,at);
  if(run.setsX!=null&&run.setsK===run.ex){t.style.transition="none";t.style.transform="translateX("+run.setsX+"px)";void t.offsetWidth;t.style.transition=""}
  t.style.transform="translateX("+x+"px)";run.setsX=x;run.setsK=run.ex}
const curChip=t=>t.querySelector(".cur")||[...t.querySelectorAll(".dn")].pop()||t.firstElementChild;
/* Cover Flow's tick: a band-passed triangle chirp over a breath of noise, panned across as the record passes */
function cfTick(dir,v){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const c=AC,t=c.currentTime,vn=Math.min(Math.abs(v)/300,1),pk=.28*(.55+vn*.45),f=1600*(.88+vn*.24),bd=.022-vn*.008,cd=bd*.3,ps=dir<0?.7:-.7;
  const pan=c.createStereoPanner?c.createStereoPanner():null,out=pan||c.destination;if(pan){pan.pan.setValueAtTime(ps,t);pan.pan.linearRampToValueAtTime(-ps,t+bd);pan.connect(c.destination)}
  const bg=c.createGain();bg.gain.setValueAtTime(pk,t);bg.gain.exponentialRampToValueAtTime(1e-4,t+bd);bg.connect(out);
  const fl=c.createBiquadFilter();fl.type="bandpass";fl.frequency.value=f;fl.Q.value=6;fl.connect(bg);
  const o=c.createOscillator();o.type="triangle";o.frequency.setValueAtTime(f*1.25,t);o.frequency.exponentialRampToValueAtTime(f*.65,t+bd);o.connect(fl);o.start(t);o.stop(t+bd);
  const ns=Math.ceil(c.sampleRate*cd),nb=c.createBuffer(1,ns,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<ns;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(ns*.2));
  const ng=c.createGain();ng.gain.setValueAtTime(pk*.35,t);ng.gain.exponentialRampToValueAtTime(1e-4,t+cd);ng.connect(out);
  const hp=c.createBiquadFilter();hp.type="highpass";hp.frequency.value=2400;hp.connect(ng);const src=c.createBufferSource();src.buffer=nb;src.connect(hp);src.start(t);src.stop(t+cd)}catch(e){}}
/* each move's record is a cover: one of eight soft gradient designs in the skin's own colours, picked from the move's id so a
   move keeps its cover; or, with Effects › records from your songs, the cover of a song you played lately, drawn
   far out of focus so it reads as colour, not as the artwork. Drawn once per skin and cached */
const CF_ART=new Map();
function cfMusicOn(){try{return localStorage.getItem(PK+"cfart")==="1"}catch(e){return false}}
function cfHash(s){let h=2166136261;for(const ch of String(s))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0}
/* the skin's colours, read once per skin and look */
const CF_PAL=new Map();
function cfPal(){const de=document.documentElement,k=de.dataset.theme+"|"+de.dataset.mode;if(CF_PAL.has(k))return CF_PAL.get(k);
  const pr=document.createElement("i");pr.style.display="none";document.body.appendChild(pr);
  const rd=k=>{pr.style.color="";pr.style.color="var("+k+")";return getComputedStyle(pr).color};
  const cols=[...new Set(["--ac","--push","--pull","--third","--good","--sleep","--bad"].map(rd))],r={cols,ink:rd("--ink"),card:rd("--card"),bg:rd("--bg")};pr.remove();CF_PAL.set(k,r);return r}
/* a cover for move i of a list of moves: drawn by the worker (js/cfart-worker.js) when the phone has one, so the page
   never waits; until it is ready the record shows plain and the page is redrawn when it comes ("cfartready"). The next
   training's covers are drawn ahead while the training page sits idle (cfPrewarm), so they are usually ready */
function cfArt(i){return run?cfArtOf(run.p.ex,i):""}
function cfArtOf(ex,i,plain){const e=ex[i];if(!e)return "";const de=document.documentElement,music=!plain&&cfMusicOn()&&typeof MD_COVERS!=="undefined"?MD_COVERS.filter(m=>m.complete&&m.naturalWidth):[],
    cov=music.length?music[i%music.length]:null,des=cfDesOf(ex,i),key=[de.dataset.theme,de.dataset.mode,e.id,cov?cov.src:des].join("|");
  if(CF_ART.has(key))return CF_ART.get(key);
  const job={key,e,cov,des};if(cfArtAsk(job))return "";
  const url=cfArtDraw(job);CF_ART.set(key,url);return url}
/* the drawing itself, on the page (no worker, or the worker couldn't) */
function cfArtDraw({e,cov,des}){const S=480,cv=document.createElement("canvas");cv.width=cv.height=S;const g=cv.getContext("2d");let url="";
  try{if(cov){g.filter="blur(26px)";const k=Math.max(S/cov.naturalWidth,S/cov.naturalHeight)*1.35,cw=cov.naturalWidth*k,ch=cov.naturalHeight*k;g.drawImage(cov,(S-cw)/2,(S-ch)/2,cw,ch);g.filter="none"}
    else cfDesign(g,S,cfHash(e.id),cfPal(),des);
    cfFinish(g,S);
    url=cv.toDataURL("image/jpeg",.86)}catch(err){url=""}
  /* a song's cover that can't be read back (a server without CORS taints the canvas): the move's own drawn cover */
  if(!url&&cov)try{const c2=document.createElement("canvas");c2.width=c2.height=S;const g2=c2.getContext("2d");cfDesign(g2,S,cfHash(e.id),cfPal(),des);cfFinish(g2,S);url=c2.toDataURL("image/jpeg",.86)}catch(err){url=""}
  return url}
let CF_W=null;const CF_JOBS=new Map();
function cfWorker(){if(CF_W!==null)return CF_W;CF_W=false;
  try{if(typeof Worker==="function"&&typeof OffscreenCanvas==="function"&&typeof createImageBitmap==="function"){const sc=document.querySelector('script[src*="js/cfart.js"]'),v=sc&&/\?v=([^&]+)/.exec(sc.getAttribute("src"));
    CF_W=new Worker("js/cfart-worker.js"+(v?"?v="+v[1]:""));
    CF_W.onmessage=m=>{const {key,blob}=m.data||{},job=CF_JOBS.get(key);CF_JOBS.delete(key);if(!job)return;
      CF_ART.set(key,blob?URL.createObjectURL(blob):cfArtDraw(job));cfArtDone()};
    /* a worker that fails altogether: everything waiting is drawn here, and from now on always here */
    CF_W.onerror=()=>{CF_W=false;CF_JOBS.forEach(job=>CF_ART.set(job.key,cfArtDraw(job)));CF_JOBS.clear();cfArtDone()}}}catch(e){CF_W=false}
  return CF_W}
function cfArtAsk(job){const w=cfWorker();if(!w)return false;if(CF_JOBS.has(job.key))return true;CF_JOBS.set(job.key,job);
  const msg={key:job.key,S:480,h:cfHash(job.e.id),P:cfPal(),des:job.des,bmp:null},send=()=>{try{w.postMessage(msg,msg.bmp?[msg.bmp]:[])}catch(e){CF_JOBS.delete(job.key);CF_ART.set(job.key,cfArtDraw(job));cfArtDone()}};
  /* a song cover goes over as a bitmap; one that can't (a server without CORS) is drawn by the page, as before */
  if(job.cov)createImageBitmap(job.cov).then(b=>{msg.bmp=b;send()}).catch(()=>{CF_JOBS.delete(job.key);CF_ART.set(job.key,cfArtDraw(job));cfArtDone()});
  else send();
  return true}
/* covers that came in: the focus page (if open) redrawn once for all of them, in place */
let cfArtT=0;
function cfArtDone(){if(cfArtT)return;cfArtT=requestAnimationFrame(()=>{cfArtT=0;if(typeof run!=="undefined"&&run&&!run.finished&&$("#focus.on"))renderFocus()})}
/* the next training's covers drawn ahead, when the phone is idle (after start and after a change of skin) */
let cfWarmT=0;
function cfPrewarm(){clearTimeout(cfWarmT);cfWarmT=setTimeout(()=>{const go=()=>{try{if(run||!cfWorker())return;const d=typeof heroDeck==="function"&&heroDeck()[0],p=d&&(d.p||BYID[d.sid]);
    if(p&&p.ex)p.ex.forEach((x,i)=>cfArtOf(p.ex,i))}catch(e){}};
  if(typeof requestIdleCallback==="function")requestIdleCallback(go,{timeout:3000});else go()},3500)}
addEventListener("load",cfPrewarm);
if(typeof applyMode==="function"){const am0=applyMode;applyMode=function(){const r=am0.apply(this,arguments);cfPrewarm();return r}}
/* which of the eight designs: the move's own, unless an earlier move of this session has it, then the next free one */
function cfDes(i){return cfDesOf(run.p.ex,i)}
function cfDesOf(ex,i){const used=new Set();let d=0;for(let j=0;j<=i;j++){d=cfHash(ex[j].id)%8;for(let k=0;k<8&&used.has(d);k++)d=(d+1)%8;used.add(d)}return d}
/* the feel bar: tap or drag across four bricks; let go and it's kept (touch again within a moment to change it) */
function feelBind(el){if(!el)return;const bks=[...el.querySelectorAll(".fl-bks i")],lab=el.querySelector(".fl-lab");let lv=0,drag=0,tm=0;
  const show=n=>{if(n===lv)return;lv=n;bks.forEach((b,i)=>b.classList.toggle("on",i<n));const f=FEEL4[n-1];lab.textContent=T(f[1],f[2]);el.setAttribute("aria-valuenow",n);el.dataset.lv=n;SFX.detent();buzz(6)};
  const at=x=>{const r=el.querySelector(".fl-bks").getBoundingClientRect();return Math.max(1,Math.min(4,Math.ceil((x-r.left)/r.width*4)))};
  const commit=()=>{if(!run||run.askFeel==null||!lv)return;const id=run.p.ex[run.askFeel].id;run.doc.feel=run.doc.feel||{};run.doc.feel[id]=FEEL4[lv-1][0];lsSave();
    run.askFeel=null;SFX.land();buzz(12);const nx=run.sets.findIndex(x=>x.some(y=>!y.d));if(nx>=0)run.ex=nx;renderFocus(true)};
  el._show=show;el._commit=commit;
  ["touchstart","touchmove","touchend"].forEach(k=>el.addEventListener(k,e=>e.stopPropagation(),{passive:true}));
  el.addEventListener("pointerdown",e=>{clearTimeout(tm);drag=1;el.setPointerCapture(e.pointerId);show(at(e.clientX))});
  el.addEventListener("pointermove",e=>{if(drag)show(at(e.clientX))});
  const up=()=>{if(!drag)return;drag=0;clearTimeout(tm);tm=setTimeout(commit,650)};
  el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);
  el.addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();show(Math.max(1,Math.min(4,(lv||0)+(e.key==="ArrowRight"?1:-1))))}else if(e.key==="Enter")commit()})}
function tickSet(v){const a=run.sets[run.ex],ci=curSet();if(ci<0)return;if(!(+(v!=null?v:a[ci].v)>0)){dropRunSet(ci);return}a[ci].o=maxOrdOf(run.doc)+1;a[ci].d=true;if(v!=null)a[ci].v=v;if(!run.doc.st||a[ci].o===1)run.doc.st=Date.now();lsSave();if(typeof wxMark==="function")wxMark();
  SFX.tick();if(Date.now()-tickBuzzed>300)buzz(18);
  const e=run.p.ex[run.ex];
  const nm=fxEx(e),nd=a.filter(x=>x.d).length;
  if(!a.every(x=>x.d))celebrate(1,0,T(nm+" 第 "+nd+"/"+a.length+" 组",nm+" · set "+nd+" of "+a.length));
  if(a.every(x=>x.d)){SFX.ex();buzz([20,40,30]);const over=a.some(x=>+x.v>+(e.target||0));popper();celebrate(3,over?1:0,{t:T(nm+" 练完 "+a.length+" 组",nm+" · all "+a.length+" sets done"),s:over?T("有一组超过了目标","Beat the target in a set"):""});
    {const nx=run.sets.findIndex(x=>x.some(y=>!y.d));if(nx>=0)run.ex=nx;renderFocus(true);return}}
  renderFocus(true)}
/* a set can go: hold its chip (done or not), or bring its number down to 0, where the big button turns into ×.
   Nothing is ever kept at 0; a move left with no sets counts as skipped (the engine eases it next time) */
function dropRunSet(i){const arr=run.sets[run.ex],x=arr[i];if(!x)return;
  if(x.o){const o=x.o;Object.values(run.doc.sets).forEach(a2=>a2.forEach(y=>{if(y.o>o)y.o--}))}
  arr.splice(i,1);run.doc.edited=true;run.setsX=null;lsSave();SFX.tap();buzz([10,30,10]);
  if(!x.d&&arr.length&&arr.every(y=>y.d)){SFX.ex();const nx=run.sets.findIndex(y=>y.some(z=>!z.d));if(nx>=0)run.ex=nx}
  /* a move counts as done only with sets actually done. Every done set gone (logged by mistake), or no set left at all:
     the move is back among the ones still to do, with its planned sets if none is left, and without its feel */
  if(!arr.some(y=>y.d)&&(x.d||!arr.length)){const e=run.p.ex[run.ex];if(!arr.length)for(let k=0;k<(e.sets||1);k++)arr.push({v:e.target,d:false});
    if(run.doc.feel)delete run.doc.feel[e.id];if(run.askFeel===run.ex)run.askFeel=null;run.stk="todo";lsSave()}
  renderFocus(true)}
/* a set chip; from three sets on they stack like cards around the set being done, six at most to see (more look the same) */
function chipHtml(x,i,ci){
  return x.d?'<i class="dn" role="button" tabindex="0" data-act="speek" data-i="'+i+'" aria-label="'+T('第 '+(i+1)+' 组 '+x.v,'Set '+(i+1)+': '+x.v)+'">'+ICON.check+x.v+'</i>'
    :'<i class="'+(i===ci?"cur":"")+'" data-i="'+i+'">'+(i===ci?T("第 "+(i+1)+" 组","Set "+(i+1)):i+1)+'</i>'}
/* the set menu: the chip lifts above a dimmed screen, the menu springs open under it. chipMenu is shared (the day
   sheet's extra practice uses it too): keys is [[id, icon, label, bad?]], pick(id) runs after the menu closes */
function chipMenu(ch,keys,pick,noLift){const r=ch.getBoundingClientRect(),m=document.createElement("div");m.className="smenu-mask";
  const lift=noLift?document.createElement("i"):ch.cloneNode(true);lift.className=ch.className+" smenu-chip";lift.removeAttribute("data-act");const cs=getComputedStyle(ch);
  lift.style.cssText="left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px;border-radius:"+cs.borderRadius+";background:"+cs.backgroundColor+";color:"+cs.color+";font:"+cs.font+";display:flex;align-items:center;justify-content:center;gap:3px;padding:0;white-space:nowrap;box-sizing:border-box";
  const w=keys.length*52+6,up=r.top>innerHeight*.62,x=Math.max(12,Math.min(innerWidth-w-12,r.left+r.width/2-w/2));
  m.innerHTML='<div class="smenu'+(up?" up":"")+'" role="menu" style="left:'+x+'px;'+(up?'bottom:'+(innerHeight-r.top+8):'top:'+(r.bottom+8))+'px;transform-origin:'+(r.left+r.width/2-x)+'px '+(up?'100%':'0')+'">'
    +keys.map(k=>'<button role="menuitem" data-sm="'+k[0]+'"'+(k[3]?' class="bad"':'')+' aria-label="'+k[2]+'">'+k[1]+'</button>').join('')+'</div>';
  if(!noLift)m.appendChild(lift);document.body.appendChild(m);requestAnimationFrame(()=>m.classList.add("on"));
  const close=()=>{m.classList.remove("on");m.classList.add("off");setTimeout(()=>m.remove(),220)};
  m.addEventListener("click",e=>{const b=e.target.closest("[data-sm]");close();if(b)pick(b.dataset.sm)})}
function setMenu(ch,i){chipMenu(ch,[["reset",ICON.reset,T('重设这组','Reset set')],["drop",ICON.trash,T('删掉这组','Drop set'),1]],sm=>{if(!run)return;
    if(sm==="drop"){dropRunSet(i);return}
    const x=run.sets[run.ex][i],e0=run.p.ex[run.ex];if(!x)return;
    if(x.o){const o=x.o;delete x.o;Object.values(run.doc.sets).forEach(a=>a.forEach(y=>{if(y.o>o)y.o--}))}
    x.d=false;x.v=e0.target;run.doc.edited=true;lsSave();SFX.tap();buzz(8);renderFocus(true)})}
/* a move's record held (each focus style binds its own records): a menu of three keys, start the move over (its
   planned sets and reps, every tick cleared), swap it for another move in the same place, or drop it with its sets
   (at least one move stays). The hold is the care. The record isn't lifted: its style draws it in place */
function moveMenu(el,k){if(!run||run.finished||run.askFeel!=null||!run.p.ex[k])return;
  chipMenu(el,[["reset",ICON.reset,T('重来这个动作','Start this move over')],["edit",ICON.pen,T('换一个动作','Swap the move')],["drop",ICON.trash,T('删掉这个动作','Drop this move'),1]],sm=>{
    if(sm==="drop")dropRunMove(k);else if(sm==="reset")restartRunMove(k);
    else if(sm==="edit"&&typeof movePick==="function"){const r=run;movePick(new Set(run.p.ex.map(e=>e.id)),mv=>{if(run===r&&!run.finished)swapRunMove(k,mv)},T('换一个动作','Swap the move'))}},1)}
/* a move whose sets or numbers differ from what the engine suggested (each kind shows a reset key for it) */
function exChanged(i){const e=run.p.ex[i],a=run.sets[i];if(!e||!a)return false;const dn=a.filter(x=>x.d).length;
  return a.length!==Math.max(+e.sets||1,dn)||a.some(x=>!x.d&&+x.v!==+e.target)}
/* the reset key (held): back to the suggested sets and reps; done sets stay */
function rsBack(){const i=run.ex,e0=run.p.ex[i],a=run.sets[i],dn=a.filter(x=>x.d);
  a.length=0;dn.forEach(x=>a.push(x));for(let k=dn.length;k<(+e0.sets||1);k++)a.push({v:e0.target,d:false});
  run.doc.edited=true;run.setsX=null;lsSave();renderFocus(true)}
/* the tick order of the sets left closes up over a move's ticked sets taken away */
function closeTicks(id){const doc=run.doc,gone=(doc.sets[id]||[]).map(y=>y.o).filter(Boolean);
  if(gone.length)Object.keys(doc.sets).forEach(j=>{if(j!==id)(doc.sets[j]||[]).forEach(y=>{if(y.o)y.o-=gone.filter(o=>o<y.o).length})})}
/* a new move as the session takes it: the last numbers it was done with, else sensible ones */
function moveEntry(mv){const known=(typeof knownMoves==="function"?knownMoves():[]).find(k=>k.id===mv.id),
    target=+mv.last>0?+mv.last:known&&known.target?known.target:mv.id==="pullup"?5:mv.unit==="秒"?30:10;
  return {id:mv.id,name:mv.name,en:mv.en||mv.name,unit:mv.unit,target,sets:Math.max(1,Math.min(SET_MAX,known?known.sets:3)),note:null,noteEn:null,tempo:null}}
/* the moves of the session rewritten (doc.ex), then the run picks them up again */
function runMoves(ex,at){const doc=run.doc;doc.ex=ex;doc.edited=true;registerPlanned({[run.sid]:doc});run.p=BYID[run.sid];
  run.sets=run.p.ex.map(x=>doc.sets[x.id]||(doc.sets[x.id]=[]));run.ex=Math.max(0,Math.min(at,run.sets.length-1));run.setsX=null;run.cfPrev=null}
function restartRunMove(k){const e=run.p.ex[k],doc=run.doc;if(!e)return;closeTicks(e.id);
  doc.sets[e.id]=Array.from({length:Math.max(1,+e.sets||1)},()=>({v:e.target,d:false}));if(doc.feel)delete doc.feel[e.id];doc.edited=true;
  run.sets[k]=doc.sets[e.id];run.ex=k;run.stk="todo";run.setsX=null;lsSave();SFX.tap();buzz(8);renderFocus()}
function swapRunMove(k,mv){const old=run.p.ex[k];if(!old)return;const doc=run.doc,e=moveEntry(mv);closeTicks(old.id);
  delete doc.sets[old.id];if(doc.feel)delete doc.feel[old.id];doc.sets[e.id]=Array.from({length:e.sets},()=>({v:e.target,d:false}));
  runMoves(run.p.ex.map((x,j)=>j===k?e:Object.assign({},x)),k);run.stk="todo";lsSave();SFX.land();buzz(12);renderFocus()}
function dropRunMove(k){if(!run||run.finished)return;const e=run.p.ex[k];if(!e)return;
  if(run.p.ex.length<2){toast(T("至少留一个动作","Keep at least one move"));buzz([25,40,25]);return}
  const doc=run.doc;closeTicks(e.id);delete doc.sets[e.id];if(doc.feel)delete doc.feel[e.id];
  runMoves(run.p.ex.filter((x,j)=>j!==k).map(x=>Object.assign({},x)),run.ex>k?run.ex-1:run.ex);
  document.dispatchEvent(new CustomEvent("focusmovedrop",{detail:k}));
  lsSave();SFX.tap();buzz([10,30,10]);renderFocus()}
/* a move has 15 sets at most (the + goes) */
const SET_MAX=15;
/* the moment the hold is full: the buzz and the look of the set done go out in the same frame, the bookkeeping
   (and the redraw, the celebration) right after, so the hand feels and sees the tick at once */
let tickBuzzed=0;
/* a set chip held: a little menu lifts out of it (reset the set, or drop it), as Superlist does for a list held */
function setsHold(){document.querySelectorAll(".fs-track i[data-i]").forEach(ch=>holdBind(ch,()=>{run.held=Date.now();setMenu(ch,+ch.dataset.i)}))}
/* a done set tapped: only a look. The chip pops and the big number shows that set's count for a moment, then the set
   being done comes back; nothing is undone (a hold opens the set's menu to reset or drop it) */
let peekT=0;
function peekSet(i,b){if(Date.now()-(run.held||0)<800)return;const x=run.sets[run.ex][i];if(!x||!x.d)return;SFX.tap();buzz(6);
  const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;if(b&&!RM)b.animate([{transform:"scale(1)"},{transform:"scale(1.12)"},{transform:"scale(1)"}],{duration:300,easing:"cubic-bezier(.22,1,.36,1)"});
  const v=document.getElementById("fVal");if(!v)return;if(v._v==null)v._v=v.textContent;clearTimeout(peekT);
  v.textContent=x.v;v.style.color="var(--muted)";v.classList.remove("pop");void v.offsetWidth;v.classList.add("pop");
  peekT=setTimeout(()=>{if(!v.isConnected)return;v.textContent=v._v;v._v=null;v.style.color="";v.classList.remove("pop");void v.offsetWidth;v.classList.add("pop")},1600)}
function finishRun(){run.finished=1;clearInterval(clockT);focusStop();const p=run.p,secs=Math.floor((Date.now()-run.t0)/1000);
  run.doc.done=true;run.doc.date=today();delete run.doc.sd;delete run.doc.st;lsSave();heroSid=null;heroI=null;planWatch(engPlanAll);
  let reps=0,sets=0,pu=0;run.sets.forEach((a,i)=>a.forEach(x=>{if(!x.d)return;sets++;if(p.ex[i].unit==="个")reps+=x.v;if(isMain(p.ex[i]))pu=Math.max(pu,x.v)}));
  SFX.done();buzz([30,60,30,60,80]);
  cannons();celebrate(10,1,{t:T(LAB(p)+" 练完了",LAB(p)+" done"),s:T(sets+" 组 · "+Math.max(1,Math.round(secs/60))+" 分钟",sets+" sets · "+Math.max(1,Math.round(secs/60))+" min")});
  run.pu=pu;const bal=coinTotal(),earn=bal-run.coins0;
  $("#focus").innerHTML='<div class="f-top"><span class="sp"></span><button class="mini" data-act="fclose" aria-label="'+T('关闭','Close')+'">'+ICON.x+'</button></div>'
    +'<div class="f-body"><div class="fin"><div class="fin-g"><span></span><div class="medal">'+ICON.trophy+'</div><span></span></div>'
    +'<p class="eyebrow">'+LAB(p)+'</p><h2>'+T('练完了','Done')+'</h2>'
    +'<div class="fbrief" id="finBrief">'+finBriefHtml()+'</div></div></div>'
    +'<div class="f-bottom"><button class="mini f-x" data-act="cal" data-d="today" aria-label="'+T('加练','Extra practice')+'">'+ICON.plus+'</button><div class="f-bc"><button class="btn" data-act="fclose">'+T('练完','Finish')+'</button>'
    +'<p class="f-hint">'+(firstOpen()?T('下一次：','Next: ')+LAB(firstOpen()):T('计划全部完成','Plan complete'))+'</p></div>'
    /* trained differently from last time: a key to keep today as a template to train from */
    +(typeof TPL!=="undefined"&&TPL.differs(run.sid)?TPL.keyHtml(run.sid,"f-x ftpl","ftpl"):'<span class="f-x"></span>')+'</div>';
  const fb=$("#finBrief");finFit();fb.addEventListener("click",e=>{if(e.target.closest("[data-act]")||!fb.classList.contains("long"))return;fb.classList.toggle("open");finFit();buzz(6)});
  finRise(earn)}
/* the G earned rises from the foot of the screen, past the trophy, and fades away (the balance itself isn't shown here:
   a big one would crowd the screen); a coin's chime as it goes */
function finRise(earn){if(!(earn>0))return;const f=$("#focus");if(!f)return;const el=document.createElement("span");
  el.className="coinchip big fin-rise";el.innerHTML=COIN+'<b class="n">+'+fmt(earn)+'</b>';f.appendChild(el);
  [0,180,360].forEach((d,k)=>setTimeout(()=>tone(1300+k*120,0,.07,"sine",.06),700+d));
  el.addEventListener("animationend",()=>el.remove())}
/* today's brief on the finish screen: every session done today and every extra, in one card (it grows if you keep going) */
function finToday(t){t=t||today();const out=[];
  PROGRAM.filter(p=>{const d=state.sessions[p.sid];return d&&d.done&&d.date===t}).forEach(p=>{const doc=state.sessions[p.sid];
    out.push({h:LAB(p),kind:p.kind,rows:p.ex.map(e=>{const a=(doc.sets[e.id]||[]).filter(x=>x.d);return a.length?{n:N(e),v:setsTxt(a.map(x=>x.v),e.unit),pr:t===today()&&run&&run.pu>run.best0&&isMain(e)&&a.some(x=>+x.v===run.pu)}:null}).filter(Boolean),xs:doc.xs||[]})});
  const xs=[].concat(...out.map(o=>o.xs),(state.dayx[t]&&state.dayx[t].xs)||[]).filter(it=>it.sets.some(x=>x.d));
  return {out,xs:xs.map(it=>({n:typeof p1XName==="function"?p1XName(it):it.name||it.id,v:setsTxt(it.sets.filter(x=>x.d).map(x=>x.v),it.unit)}))}}
function finBriefHtml(){const {out,xs}=finToday(),row=r=>'<div class="row"><span class="sp">'+r.n+(r.pr?' <i class="pill ac fb-pr">'+T('新纪录','Best')+'</i>':'')+'</span><b class="n">'+r.v+'</b></div>';
  return '<div class="fb-in">'+out.map((o,i)=>'<div class="row fb-h"><i class="kd" style="background:var(--'+o.kind+')"></i><b class="sp">'+o.h+'</b>'+(i?'':'<button class="mini fb-share" data-act="fshare" aria-label="'+T('分享','Share')+'">'+ICON.share+'</button>')+'</div>'+o.rows.map(row).join("")).join("")
    +(xs.length?'<p class="xhead fb-x">'+T('加练','Extra practice')+'</p>'+xs.map(row).join(""):'')+'</div>'}
function finRefresh(){const b=$("#finBrief");if(run&&run.finished&&b){b.innerHTML=finBriefHtml();finFit()}}
function finFit(){const b=$("#finBrief");if(b)b.classList.toggle("long",b.scrollHeight>b.clientHeight+4||b.classList.contains("open"))}
/* the focus page's keys (from the page-wide click handler in js/p1.js): the page kind answers its own first */
function focusAct(a,b,e){const K=focusKind();if(K.act&&K.act(a,b,e))return;
    if(a==="fclose")closeRun();
    else if(a==="fleave")focusLeave();
    else if(a==="speek")peekSet(+b.dataset.i,b);
    else if(a==="feel"){const id=run.p.ex[run.askFeel].id;if(b.dataset.f){run.doc.feel=run.doc.feel||{};run.doc.feel[id]=b.dataset.f;lsSave()}
      run.askFeel=null;SFX.tap();const nx=run.sets.findIndex(x=>x.some(y=>!y.d));if(nx>=0)run.ex=nx;renderFocus(true)}
    else if(a==="tick")tickSet();
    else if(a==="addset"){const arr=run.sets[run.ex],l=arr[arr.length-1];if(arr.length>=SET_MAX)return;arr.push({v:l?l.v:run.p.ex[run.ex].target,d:false});run.doc.edited=true;lsSave();run.askFeel=null;SFX.tap();buzz(8);renderFocus(true)}
    else if(a==="fshare"){SFX.tap();finShare()}
    else if(a==="ftpl"){SFX.tap();TPL.saveFrom(run.sid,()=>{if(!b.isConnected)return;const w=document.createElement("span");w.innerHTML=TPL.differs(run.sid)?TPL.keyHtml(run.sid,"f-x ftpl","ftpl"):'<span class="f-x"></span>';b.replaceWith(w.firstChild)})}
    else if(a==="fmove"){SFX.tap();focusAddMove()}
    else if(a==="rsback")rsBack();
    else if(a==="cfswap"){if(run.askFeel!=null)return;const L=cfLists();if(run.stk==="done"){run.stk="todo";run.ex=L.todo[0]}else{run.stk="done";run.ex=cfLast(L.done)}run.cfIn=1;SFX.tap();buzz(8);renderFocus(true)}
}
/* save and leave (the door key on every kind of focus page, a held key like any other: data-hold); everything ticked
   is already saved */
/* the key that leaves the focus page (one tap: every change is already written): a door while the session is as it
   was opened, a disk once anything in it was tried or changed (a set ticked, a number, a set or move added or dropped) */
const runTouched=()=>!!run&&JSON.stringify(run.sets)!==run.s0;
function leaveKey(cls){const t=runTouched();return '<button class="mini'+(cls||"")+'" data-act="fleave" aria-label="'+(t?T('存好退出','Save and leave'):T('退出','Leave'))+'">'+(t?SAVE_ICON:EXIT_ICON)+'</button>'}
function focusLeave(){if(!run)return;if(!run.finished&&run.sets.some(x=>x.some(y=>y.d)))okTick();closeRun()}
/* a move added in the middle of a session (+ at the bottom right; on the iPod next to the door): the moves practised
   before first, then the common ones, then one of the user's own. It joins this session for good (doc.ex, edited), so a
   plan can grow out of what is actually done (free training and a plan of one's own read it back) */
/* one the session already has (shown 「已有」): no second copy, a set is added to it and it comes to the front */
function focusAddMove(){if(!run||run.finished||typeof movePick!=="function")return;const r=run;movePick(new Set(),mv=>{if(run!==r||run.finished)return;if(mv.have)focusMoreOf(mv.id);else focusPutMove(mv)},undefined,new Map(run.p.ex.map(e=>[e.id,e])))}
function focusMoreOf(id){const i=run.p.ex.findIndex(e=>e.id===id);if(i<0)return;const arr=run.sets[i],l=arr[arr.length-1];
  if(arr.length<SET_MAX)arr.push({v:l?l.v:run.p.ex[i].target,d:false});run.doc.edited=true;run.ex=i;run.stk="todo";run.askFeel=null;lsSave();SFX.land();buzz(12);renderFocus(true)}
function focusPutMove(mv){const e=moveEntry(mv),doc=run.doc;
  run.p.ex.forEach(x=>{doc.sets[x.id]=doc.sets[x.id]||[]});doc.sets[e.id]=Array.from({length:e.sets},()=>({v:e.target,d:false}));
  runMoves(run.p.ex.map(x=>Object.assign({},x)).concat([e]),run.p.ex.length);run.stk="todo";run.askFeel=null;
  lsSave();SFX.land();buzz(12);renderFocus(true)}
