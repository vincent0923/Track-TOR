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
function startRun(sid){const p=BYID[sid],doc=sessionDoc(sid),pb=pullSeries();
  run={sid,p,doc,sets:p.ex.map(e=>doc.sets[e.id]),ex:0,t0:Date.now(),best0:pb.length?Math.max(...pb.map(x=>x.y)):0,coins0:coinTotal()};
  run.ex=Math.max(0,run.sets.findIndex(a=>a.some(x=>!x.d)));
  const f=$("#focus");f.classList.add("on");document.documentElement.classList.add("infocus");f.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
  clearInterval(clockT);clockT=setInterval(()=>{const el=$("#fTime");if(el){const s=Math.floor((Date.now()-run.t0)/1000);el.textContent=Math.floor(s/60)+":"+pad(s%60)}},1000);
  renderFocus()}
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
     ones, a dumbbell on the ones still to do) */
  const pick=run.stk==="done"?other.slice(0,2):done.slice().sort((x,y)=>Math.max(0,...run.sets[y].map(z=>z.o||0))-Math.max(0,...run.sets[x].map(z=>z.o||0))).filter(i=>i!==run.askFeel).slice(0,2),
    mc=i=>{const u=cfArt(i);return '<i class="mc'+(u?"":" plain")+'"'+(u?' style="background-image:url('+u+')"':'')+'></i>'},
    mini=pick.length?'<button class="cf-mini'+(run.stk==="done"?"":" dn")+(pick.length>1?" two":"")+'" data-act="cfswap" aria-label="'+(run.stk==="done"?T('回到没练的动作','Back to the moves to do'):T('看练好的动作','See the finished moves'))+'">'
    +pick.slice().reverse().map(mc).join("")+'<b class="mb">'+(run.stk==="done"?ICON.dumbbell:ICON.check)+'</b></button>':'';
  focusKind().render(anim,list,mini,fly);leaveHold($('#focus [data-hold="leave"]'))}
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
function cfPal(){const pr=document.createElement("i");pr.style.display="none";document.body.appendChild(pr);
  const rd=k=>{pr.style.color="";pr.style.color="var("+k+")";return getComputedStyle(pr).color};
  const cols=[...new Set(["--ac","--push","--pull","--third","--good","--sleep","--bad"].map(rd))],r={cols,ink:rd("--ink"),card:rd("--card"),bg:rd("--bg")};pr.remove();return r}
function cfArt(i){if(document.documentElement.dataset.theme==="eink")return "";const e=run.p.ex[i],de=document.documentElement,music=cfMusicOn()&&typeof MD_COVERS!=="undefined"?MD_COVERS.filter(m=>m.complete&&m.naturalWidth):[],
    cov=music.length?music[i%music.length]:null,key=[de.dataset.theme,de.dataset.mode,e.id,cov?cov.src:cfDes(i)].join("|");
  if(CF_ART.has(key))return CF_ART.get(key);
  const S=480,cv=document.createElement("canvas");cv.width=cv.height=S;const g=cv.getContext("2d");let url="";
  try{if(cov){g.filter="blur(26px)";const k=Math.max(S/cov.naturalWidth,S/cov.naturalHeight)*1.35,cw=cov.naturalWidth*k,ch=cov.naturalHeight*k;g.drawImage(cov,(S-cw)/2,(S-ch)/2,cw,ch);g.filter="none"}
    else cfDesign(g,S,cfHash(e.id),cfPal(),cfDes(i));
    cfFinish(g,S);
    url=cv.toDataURL("image/jpeg",.86)}catch(err){url=""}
  CF_ART.set(key,url);return url}
/* which of the eight designs: the move's own, unless an earlier move of this session has it, then the next free one */
function cfDes(i){const used=new Set();let d=0;for(let j=0;j<=i;j++){d=cfHash(run.p.ex[j].id)%8;for(let k=0;k<8&&used.has(d);k++)d=(d+1)%8;used.add(d)}return d}
/* Apple Music style: two of the skin's colours across the cover at the design's angle, two or three soft clouds of
   the others melted in, a pale wash from the top-left corner (where the words sit, in dark ink) and a deep shadow in
   the bottom-right; two of the eight designs lay a soft grid of round lights over it */
function cfDesign(g,S,h,P,des){let sd=h||1;const rnd=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296};
  const pool=P.cols.slice(),pick=()=>pool.length?pool.splice(Math.floor(rnd()*pool.length),1)[0]:P.cols[Math.floor(rnd()*P.cols.length)];
  const c0=pick(),c1=pick(),c2=pick(),c3=pick(),an=des*Math.PI/4+rnd()*.4,dx=Math.cos(an)*S*.7,dy=Math.sin(an)*S*.7;
  g.filter="saturate(1.35)";const lg=g.createLinearGradient(S/2-dx,S/2-dy,S/2+dx,S/2+dy);lg.addColorStop(0,c0);lg.addColorStop(1,c1);g.fillStyle=lg;g.fillRect(0,0,S,S);
  g.filter="blur("+Math.round(S*.1)+"px) saturate(1.35)";[c2,c3,c0].slice(0,2+(des%2)).forEach(c=>{g.globalAlpha=.85;g.fillStyle=c;g.beginPath();g.ellipse(S*(.15+rnd()*.75),S*(.25+rnd()*.7),S*(.22+rnd()*.2),S*(.18+rnd()*.2),rnd()*3,0,7);g.fill()});
  g.globalAlpha=1;g.filter="none";
  if(des===3||des===6){const n=3,r=S/(n*2),gl=g.createLinearGradient(0,0,S,S);gl.addColorStop(0,c2);gl.addColorStop(1,c3);g.filter="blur(1.5px) saturate(1.35)";g.globalAlpha=.7;
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){g.fillStyle=gl;g.beginPath();g.arc(r+x*2*r,r+y*2*r+S*.04,r*.97,0,7);g.fill()}g.globalAlpha=1;g.filter="none"}}
function cfFinish(g,S){const w=g.createRadialGradient(0,0,0,0,0,S*1.05);w.addColorStop(0,"rgba(255,255,255,.7)");w.addColorStop(.38,"rgba(255,255,255,.22)");w.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=w;g.fillRect(0,0,S,S);
  const d=g.createRadialGradient(S,S,0,S,S,S*.75);d.addColorStop(0,"rgba(12,8,18,.88)");d.addColorStop(.5,"rgba(12,8,18,.35)");d.addColorStop(1,"rgba(12,8,18,0)");g.fillStyle=d;g.fillRect(0,0,S,S)}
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
function tickSet(v){const a=run.sets[run.ex],ci=curSet();if(ci<0)return;if(!(+(v!=null?v:a[ci].v)>0)){dropRunSet(ci);return}a[ci].o=maxOrdOf(run.doc)+1;a[ci].d=true;if(v!=null)a[ci].v=v;if(!run.doc.sd||a[ci].o===1)run.doc.sd=today();lsSave();if(typeof wxMark==="function")wxMark();
  SFX.tick();if(Date.now()-tickBuzzed>300)buzz(18);
  const e=run.p.ex[run.ex];
  if(!a.every(x=>x.d))celebrate(1,0);
  if(a.every(x=>x.d)){SFX.ex();buzz([20,40,30]);popper();celebrate(3,a.some((x,i)=>+x.v>+(run.p.ex[run.ex].target||0))?1:0);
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
  return x.d?'<i class="dn" role="button" tabindex="0" data-act="untick" data-i="'+i+'" aria-label="'+T('撤销第 '+(i+1)+' 组','Undo set '+(i+1))+'">'+ICON.check+x.v+'</i>'
    :'<i class="'+(i===ci?"cur":"")+'" data-i="'+i+'">'+(i===ci?T("第 "+(i+1)+" 组","Set "+(i+1)):i+1)+'</i>'}
/* the set menu: the chip lifts above a dimmed screen, the menu springs open under it */
function setMenu(ch,i){const r=ch.getBoundingClientRect(),m=document.createElement("div");m.className="smenu-mask";
  const lift=ch.cloneNode(true);lift.className=ch.className+" smenu-chip";lift.removeAttribute("data-act");const cs=getComputedStyle(ch);
  lift.style.cssText="left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px;border-radius:"+cs.borderRadius+";background:"+cs.backgroundColor+";color:"+cs.color+";font:"+cs.font+";display:flex;align-items:center;justify-content:center;gap:3px;padding:0;white-space:nowrap;box-sizing:border-box";
  const up=r.top>innerHeight*.62,x=Math.max(12,Math.min(innerWidth-120,r.left+r.width/2-54));
  m.innerHTML='<div class="smenu'+(up?" up":"")+'" role="menu" style="left:'+x+'px;'+(up?'bottom:'+(innerHeight-r.top+8):'top:'+(r.bottom+8))+'px;transform-origin:'+(r.left+r.width/2-x)+'px '+(up?'100%':'0')+'">'
    +'<button role="menuitem" data-sm="reset" aria-label="'+T('重设这组','Reset set')+'">'+ICON.reset+'</button>'
    +'<button role="menuitem" data-sm="drop" class="bad" aria-label="'+T('删掉这组','Drop set')+'">'+ICON.trash+'</button></div>';
  m.appendChild(lift);document.body.appendChild(m);requestAnimationFrame(()=>m.classList.add("on"));
  const close=()=>{m.classList.remove("on");m.classList.add("off");setTimeout(()=>m.remove(),220)};
  m.addEventListener("click",e=>{const b=e.target.closest("[data-sm]");close();if(!b||!run)return;
    if(b.dataset.sm==="drop"){dropRunSet(i);return}
    const x=run.sets[run.ex][i],e0=run.p.ex[run.ex];if(!x)return;
    if(x.o){const o=x.o;delete x.o;Object.values(run.doc.sets).forEach(a=>a.forEach(y=>{if(y.o>o)y.o--}))}
    x.d=false;x.v=e0.target;run.doc.edited=true;lsSave();SFX.tap();buzz(8);renderFocus(true)})}
/* a move has 15 sets at most (the + goes) */
const SET_MAX=15;
/* the moment the hold is full: the buzz and the look of the set done go out in the same frame, the bookkeeping
   (and the redraw, the celebration) right after, so the hand feels and sees the tick at once */
let tickBuzzed=0;
/* a set chip held: a little menu lifts out of it (reset the set, or drop it), as Superlist does for a list held */
function setsHold(){document.querySelectorAll(".fs-track i[data-i]").forEach(ch=>{let tm=0,x0=0,y0=0;
  const end=()=>{clearTimeout(tm);tm=0;ch.classList.remove("hold")};
  ch.addEventListener("pointerdown",e=>{clearTimeout(tm);x0=e.clientX;y0=e.clientY;ch.classList.add("hold");tm=setTimeout(()=>{tm=0;run.held=Date.now();ch.classList.remove("hold");buzz(15);setMenu(ch,+ch.dataset.i)},500)});
  ch.addEventListener("pointermove",e=>{if(tm&&Math.hypot(e.clientX-x0,e.clientY-y0)>10)end()});
  ["pointerup","pointercancel"].forEach(k=>ch.addEventListener(k,end))})}
function untick(i){if(Date.now()-(run.held||0)<800)return;const x=run.sets[run.ex][i];if(!x||!x.d)return;x.d=false;
  if(x.o){const o=x.o;delete x.o;Object.values(run.doc.sets).forEach(arr=>arr.forEach(y=>{if(y.o>o)y.o--}))}
  lsSave();SFX.tap();renderFocus(true)}
function finishRun(){run.finished=1;clearInterval(clockT);focusStop();const p=run.p,secs=Math.floor((Date.now()-run.t0)/1000);
  run.doc.done=true;run.doc.date=today();delete run.doc.sd;lsSave();heroSid=null;heroI=null;planWatch(engPlanAll);
  let reps=0,sets=0,pu=0;run.sets.forEach((a,i)=>a.forEach(x=>{if(!x.d)return;sets++;if(p.ex[i].unit==="个")reps+=x.v;if(isMain(p.ex[i]))pu=Math.max(pu,x.v)}));
  SFX.done();buzz([30,60,30,60,80]);
  cannons();celebrate(10,1);
  run.pu=pu;const bal=coinTotal(),earn=bal-run.coins0;
  $("#focus").innerHTML='<div class="f-top"><span class="sp"></span><button class="mini" data-act="fclose" aria-label="'+T('关闭','Close')+'">'+ICON.x+'</button></div>'
    +'<div class="f-body"><div class="fin"><div class="fin-g"><span class="coinchip big fin-bal">'+COIN+'<b class="n" id="finBal">'+gShow(run.coins0)+'</b></span><div class="medal">'+ICON.trophy+'</div>'
    +(earn>0?'<span class="coinchip big fin-earn" id="finEarn">+'+fmt(earn)+' G</span>':'<span></span>')+'</div>'
    +'<p class="eyebrow">'+LAB(p)+'</p><h2>'+T('练完了','Done')+'</h2>'
    +'<div class="fbrief" id="finBrief">'+finBriefHtml()+'</div></div></div>'
    +'<div class="f-bottom"><button class="mini f-x" data-act="cal" data-d="today" aria-label="'+T('加练','Extra practice')+'">'+ICON.plus+'</button><div class="f-bc"><button class="btn" data-act="fclose">'+T('练完','Finish')+'</button>'
    +'<p class="f-hint">'+(firstOpen()?T('下一次：','Next: ')+LAB(firstOpen()):T('计划全部完成','Plan complete'))+'</p></div><span class="f-x"></span></div>';
  const fb=$("#finBrief");finFit();fb.addEventListener("click",e=>{if(e.target.closest("[data-act]")||!fb.classList.contains("long"))return;fb.classList.toggle("open");finFit();buzz(6)});
  finCoins(run.coins0,bal)}
/* the G earned flies over to the balance and counts it up, then the "+N G" fades away */
function finCoins(from,to){const bEl=$("#finBal"),eEl=$("#finEarn");if(!bEl||!eEl||to<=from)return;
  const n=Math.min(6,Math.max(2,Math.round((to-from)/10)));
  setTimeout(()=>{if(!bEl.isConnected)return;const a=eEl.getBoundingClientRect(),b=bEl.parentNode.getBoundingClientRect();
    for(let k=0;k<n;k++){const c=document.createElement("span");c.className="fin-fly";c.innerHTML=COIN;c.style.left=(a.left+16)+"px";c.style.top=(a.top+a.height/2-11)+"px";document.body.appendChild(c);
      setTimeout(()=>{c.style.transform="translate("+(b.left+14-a.left-16)+"px,"+(-30-Math.random()*30)+"px) scale(1.1)";setTimeout(()=>{c.style.transform="translate("+(b.left+14-a.left-16)+"px,0) scale(.6)";c.style.opacity="0"},260);setTimeout(()=>{c.remove();tone(1300+k*90,0,.06,"sine",.06)},560)},k*110)}
    const t0=performance.now()+400,dur=n*110+500;const go=t=>{if(!bEl.isConnected)return;const k=Math.max(0,Math.min(1,(t-t0)/dur));bEl.textContent=gShow(Math.round(from+(to-from)*k));
      if(k<1)requestAnimationFrame(go);else{bEl.parentNode.classList.add("bump");eEl.classList.add("gone")}};requestAnimationFrame(go)},700)}
/* today's brief on the finish screen: every session done today and every extra, in one card (it grows if you keep going) */
function finToday(t){t=t||today();const out=[];
  PROGRAM.filter(p=>{const d=state.sessions[p.sid];return d&&d.done&&d.date===t}).forEach(p=>{const doc=state.sessions[p.sid];
    out.push({h:LAB(p),kind:p.kind,rows:p.ex.map(e=>{const a=(doc.sets[e.id]||[]).filter(x=>x.d);return a.length?{n:N(e),v:a.map(x=>x.v).join("·"),pr:t===today()&&run&&run.pu>run.best0&&isMain(e)&&a.some(x=>+x.v===run.pu)}:null}).filter(Boolean),xs:doc.xs||[]})});
  const xs=[].concat(...out.map(o=>o.xs),(state.dayx[t]&&state.dayx[t].xs)||[]).filter(it=>it.sets.some(x=>x.d));
  return {out,xs:xs.map(it=>({n:typeof p1XName==="function"?p1XName(it):it.name||it.id,v:it.sets.filter(x=>x.d).map(x=>x.v).join("·")}))}}
function finBriefHtml(){const {out,xs}=finToday(),row=r=>'<div class="row"><span class="sp">'+r.n+(r.pr?' <i class="pill ac fb-pr">'+T('新纪录','Best')+'</i>':'')+'</span><b class="n">'+r.v+'</b></div>';
  return '<div class="fb-in">'+out.map((o,i)=>'<div class="row fb-h"><i class="kd" style="background:var(--'+o.kind+')"></i><b class="sp">'+o.h+'</b>'+(i?'':'<button class="mini fb-share" data-act="fshare" aria-label="'+T('分享','Share')+'">'+ICON.share+'</button>')+'</div>'+o.rows.map(row).join("")).join("")
    +(xs.length?'<p class="xhead fb-x">'+T('加练','Extra practice')+'</p>'+xs.map(row).join(""):'')+'</div>'}
function finRefresh(){const b=$("#finBrief");if(run&&run.finished&&b){b.innerHTML=finBriefHtml();finFit()}}
function finFit(){const b=$("#finBrief");if(b)b.classList.toggle("long",b.scrollHeight>b.clientHeight+4||b.classList.contains("open"))}
/* the focus page's keys (from the page-wide click handler in js/p1.js): the page kind answers its own first */
function focusAct(a,b,e){const K=focusKind();if(K.act&&K.act(a,b,e))return;
    if(a==="fclose")closeRun();
    else if(a==="untick")untick(+b.dataset.i);
    else if(a==="feel"){const id=run.p.ex[run.askFeel].id;if(b.dataset.f){run.doc.feel=run.doc.feel||{};run.doc.feel[id]=b.dataset.f;lsSave()}
      run.askFeel=null;SFX.tap();const nx=run.sets.findIndex(x=>x.some(y=>!y.d));if(nx>=0)run.ex=nx;renderFocus(true)}
    else if(a==="tick")tickSet();
    else if(a==="addset"){const arr=run.sets[run.ex],l=arr[arr.length-1];if(arr.length>=SET_MAX)return;arr.push({v:l?l.v:run.p.ex[run.ex].target,d:false});run.doc.edited=true;lsSave();run.askFeel=null;SFX.tap();buzz(8);renderFocus(true)}
    else if(a==="fshare"){SFX.tap();finShare()}
    else if(a==="cfswap"){if(run.askFeel!=null)return;const L=cfLists();if(run.stk==="done"){run.stk="todo";run.ex=L.todo[0]}else{run.stk="done";run.ex=cfLast(L.done)}run.cfIn=1;SFX.tap();buzz(8);renderFocus(true)}
}
/* save and leave (the door key on every kind of focus page): held 0.3 s, then a buzz and out; a tap does nothing, so a
   stray touch can't end the session. Everything ticked is already saved */
const LEAVE_MS=300;
function focusLeave(){if(!run)return;if(!run.finished&&run.sets.some(x=>x.some(y=>y.d)))toast(T("打过的勾都已保存，下次接着练","Your ticks are saved; carry on next time"));closeRun()}
function leaveHold(b){if(!b||b._lh)return;b._lh=1;let tm=0;const stop=()=>{clearTimeout(tm);tm=0;b.classList.remove("holding")};
  b.addEventListener("pointerdown",e=>{stop();try{b.setPointerCapture(e.pointerId)}catch(err){}b.classList.add("holding");
    tm=setTimeout(()=>{tm=0;b.classList.remove("holding");buzz(18);focusLeave()},LEAVE_MS)});
  ["pointerup","pointercancel","lostpointercapture"].forEach(k=>b.addEventListener(k,()=>{if(tm)stop()}));
  b.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();buzz(18);focusLeave()}})}
