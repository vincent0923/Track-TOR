/* 薄g · the iPod focus page (skins with ipod:1): the body, the Now Playing screen and the click wheel, the tilt,
   the battery, the stickers. The shared part is in js/p1focus.js. */
/* ---------- the iPod skins: the focus page is the player. A Now Playing screen (the move's cover at the left, its
   name and sets at the right, a progress bar for the reps or seconds of the set being done) over a click wheel:
   turn it to go round the moves (on the feel step, to pick the feel); − + (where ⏮ ⏭ sit) change the number; holding
   the centre button fills a check under the set (1.5 s) and does it; MENU swaps to-do and done; ▶II times the set
   (a move in seconds or minutes) or the rest after it (a move in reps, 90 s) ---------- */
const ipodOn=()=>"ipod" in document.documentElement.dataset;
const IP_I={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5l9 7-9 7z" fill="currentColor"/><path d="M15 5h2.2v14H15zM19 5h2.2v14H19z" fill="currentColor"/></svg>',
  prev:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h2.2v14H3zM13 5v14L5.5 12zM21.5 5v14L14 12z" fill="currentColor"/></svg>',
  next:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 5v14L10 12zM11 5v14l7.5-7zM18.8 5H21v14h-2.2z" fill="currentColor"/></svg>',
  minus:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.8h16v2.4H4z" fill="currentColor"/></svg>',
  plus:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.8 4h2.4v6.8H20v2.4h-6.8V20h-2.4v-6.8H4v-2.4h6.8z" fill="currentColor"/></svg>',
  st:on=>'<svg viewBox="0 0 16 16" aria-hidden="true">'+(on?'<path d="M4 3h3v10H4zM9 3h3v10H9z"/>':'<path d="M4.5 3l8 5-8 5z"/>')+'</svg>'};
const ipStep=e=>e.unit==="秒"?5:1;
function ipNums(){const e=run.p.ex[run.ex],a=run.sets[run.ex],ci=curSet(),T0=run.ipT;
  if(T0&&T0.rest&&Date.now()-(run.ipPeek||0)>1500){const s=Math.floor((Date.now()-T0.t0)/1000),R=90;return {l:Math.floor(s/60)+":"+pad(s%60),r:"−"+Math.floor(Math.max(0,R-s)/60)+":"+pad(Math.max(0,R-s)%60),w:Math.min(100,s/R*100),lab:T("休息","Rest")}}
  const v=ci<0?(a.length?+a[a.length-1].v||0:0):+a[ci].v||0,tg=+e.target||v||1,d=v-tg;
  return {l:v+'<small>'+U(e.unit)+'</small>',r:d<0?"−"+(-d):d>0?"+"+d:"0",w:Math.max(v>0?2:0,Math.min(100,v/Math.max(tg,1)*100)),over:d>0}}
function ipRender(anim,list,mini){const f=$("#focus"),p=run.p,e=p.ex[run.ex],a=run.sets[run.ex],ci=curSet(),pos=list.indexOf(run.ex),
    tot=run.sets.reduce((s,x)=>s+x.length,0),dn=run.sets.reduce((s,x)=>s+x.filter(y=>y.d).length,0),art=cfArt(run.ex),
    m=N(e).match(/[（(]([^）)]*)[）)]/),sub=[m&&m[1],e.note?NOTE(e):""].filter(Boolean).join(" · "),nb=ipNums(),feel=run.askFeel!=null;
  const title=feel?T("感觉如何","How was it"):run.stk==="done"?T("练好的","Done"):T("正在练","Now Training");
  const sets='<div class="f-setrow"><div class="f-sets"><div class="fs-track">'+a.map((x,i)=>chipHtml(x,i,ci,a.length)).join("")
    +(a.length<SET_MAX?'<i class="add" role="button" tabindex="0" data-act="addset" aria-label="'+T('加一组','One more set')+'">'+ICON.plus+'</i>':'')+'</div></div>'+'</div>';
  const scr='<div class="ip-scr" role="group" aria-label="'+esc(NS(e))+'"><div class="ip-bar"><b>'+title+'</b><span class="sp"></span><i class="ip-st'+(run.ipT?" on":"")+'">'+IP_I.st(!!run.ipT)+'</i><span class="n" id="fTime">0:00</span>'+ipBatHtml(dn,tot)+'</div>'
    +'<div class="ip-np'+(anim&&run.ipDir?" sl"+(run.ipDir>0?"r":"l"):"")+'"><div class="ip-artw"><div class="ip-artm"><div class="ip-art'+(art?"":" plain")+'"'+(art?' style="background-image:url('+art+')"':'')+'></div></div>'+mini+'</div><div class="ip-info"><h2>'+esc(NS(e))+'</h2>'
    +'<p>'+esc(sub||LAB(p))+'</p><p class="ip-pos n">'+(pos+1)+' / '+list.length+'</p>'+sets+'</div></div>'
    +(feel?'<div class="feelbar ip-feel" role="slider" tabindex="0" aria-label="'+T('这个动作感觉？','How did that feel?')+'" aria-valuemin="1" aria-valuemax="4"><span class="fl-lab">'+T('转一转','Turn')+'</span><div class="fl-bks">'+FEEL4.map((x,i)=>'<i style="--i:'+i+'"></i>').join("")+'</div></div>'
      :'<div class="ip-prog'+(nb.over?" over":"")+'"><span class="n" id="ipL">'+nb.l+'</span><i class="ip-trk"><i id="ipF" style="width:'+nb.w+'%"></i></i><span class="n" id="ipR">'+nb.r+'</span></div>')+'</div>';
  const wheel='<div class="ip-wheel" role="group" aria-label="'+T('转盘：转动换动作','Click wheel: turn to go through the moves')+'"><i class="ip-ring" aria-hidden="true"></i>'
    +'<button type="button" class="ip-k ip-menu" data-ip="menu" aria-label="'+T('切换没练 / 练好','Swap to-do and done')+'">MENU</button>'
    +'<button type="button" class="ip-k ip-prev" data-ip="prev" aria-label="'+(e.unit==="秒"?T('少 5 秒','5 s less'):T('少一个','One less'))+'">'+IP_I.minus+'</button>'
    +'<button type="button" class="ip-k ip-next" data-ip="next" aria-label="'+(e.unit==="秒"?T('多 5 秒','5 s more'):T('多一个','One more'))+'">'+IP_I.plus+'</button>'
    +'<button type="button" class="ip-k ip-play" data-ip="play" aria-label="'+(e.unit==="个"?T('休息计时','Rest timer'):T('计时','Time the set'))+'">'+IP_I.play+'</button>'
    +'<button type="button" class="ip-ok" data-ip="ok" aria-label="'+(feel?T('确定','OK'):ci<0?T('已练好','Done'):T('按住完成这一组','Hold to finish the set'))+'"></button></div>';
  const old=f.querySelector(".ip-wheel"),swap=run.ipStk&&run.ipStk!==run.stk?ipSnap():null;run.ipStk=run.stk;
  f.innerHTML='<div class="f-top ip-top"><button class="mini" data-act="fleave" data-hold aria-label="'+T('按住存好退出','Hold to save and leave')+'">'+SAVE_ICON+'</button><button class="mini" data-act="fmove" data-hold aria-label="'+T('按住加一个动作','Hold to add a move')+'">'+ICON.addMove+'</button><span class="sp"></span><span class="f-lab">'+LAB(p)+'</span></div>'
    +'<div class="f-body ip-body" id="fBody"><div class="ip3d"><div class="ipod"><i class="ip-jack" aria-hidden="true"></i><i class="ip-deco" aria-hidden="true"></i>'+(ipodDeco[document.documentElement.dataset.theme]||(()=>""))()+'<i class="ip-roll" aria-hidden="true"></i><i class="ip-sheen" aria-hidden="true"></i>'+scr+wheel+'</div>'+IP_SIDES+'</div></div><div></div>';
  /* the wheel stays the same element, so a finger still on it keeps turning across a redraw */
  if(old){f.querySelector(".ip-wheel").replaceWith(old)}else ipWheel(f.querySelector(".ip-wheel"));
  ipTiltBind();
  run.ipDir=0;run.cfIn=0;run.cfKey=null;{const th=document.documentElement.dataset.theme;f.querySelector(".ipod").style.setProperty("--ip-deco",IP_ART[th]?ipDecoUrl(th):"none")}if(swap)ipSwapFx(swap);
  const s=Math.floor((Date.now()-run.t0)/1000);$("#fTime").textContent=Math.floor(s/60)+":"+pad(s%60);
  setsCenter();feelBind($(".feelbar"));setsHold()}
/* swapping stacks: the big cover flies down into the small stack at its lower left corner while the other stack's
   cover grows out of that corner into the big place; transforms only, so the phone's compositor runs it at full rate */
function ipSnap(){const a=$(".ip-art"),m=$(".ip-artw .cf-mini .mc:last-of-type");if(!a)return null;
  return {a:a.getBoundingClientRect(),bg:a.style.backgroundImage,plain:a.classList.contains("plain"),m:m?m.getBoundingClientRect():null}}
function ipSwapFx(S){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const mv=$(".ip-artm"),art=$(".ip-art"),mini=$(".ip-artw .cf-mini"),mc=mini&&mini.querySelector(".mc:last-of-type"),info=$(".ip-info");if(!mv||!art)return;
  const E="cubic-bezier(.22,1,.36,1)",D=460,r=art.getBoundingClientRect();
  /* the new big cover starts where the small one was */
  if(S.m){const k=S.m.width/r.width;mv.animate([{transform:"translate("+(S.m.left-r.left)+"px,"+(S.m.top-r.top)+"px) scale("+k+")",opacity:.6},{transform:"none",opacity:1}],{duration:D,easing:E})}
  else mv.animate([{transform:"scale(.6)",opacity:0},{transform:"none",opacity:1}],{duration:D,easing:E});
  if(info)info.animate([{opacity:0,transform:"translateY(6px)"},{opacity:1,transform:"none"}],{duration:D*.8,delay:D*.2,easing:E,fill:"backwards"});
  /* the old big cover, copied, flies into the small stack, which waits empty until it lands */
  const g=document.createElement("i");g.className="ip-ghost"+(S.plain?" plain":"");g.style.cssText="left:"+S.a.left+"px;top:"+S.a.top+"px;width:"+S.a.width+"px;height:"+S.a.height+"px;"+(S.bg?"background-image:"+S.bg:"");
  document.body.appendChild(g);
  const t=mc?mc.getBoundingClientRect():(mini?mini.getBoundingClientRect():null);
  const end=t?{transform:"translate("+(t.left-S.a.left)+"px,"+(t.top-S.a.top)+"px) scale("+(t.width/S.a.width)+")",opacity:1}:{transform:"scale(.3)",opacity:0};
  if(mini)mini.style.opacity="0";
  g.animate([{transform:"none",opacity:1},end],{duration:D,easing:E}).onfinish=()=>{g.remove();if(mini){mini.style.opacity="";mini.classList.remove("got");void mini.offsetWidth;mini.classList.add("got")}}}
/* the battery on the screen is the phone's own where the browser tells (Android Chrome: level and charging, no
   permission needed); elsewhere it shows how much of the session is done */
const IP_BAT={};
function ipBatHtml(dn,tot){const has=IP_BAT.level!=null,lv=has?IP_BAT.level:dn/Math.max(1,tot),pc=Math.round(lv*100);
  return '<i class="ip-bat'+(has&&IP_BAT.charging?" chg":"")+(has&&lv<=.2&&!IP_BAT.charging?" low":"")+'" role="img" aria-label="'+(has?T("电量 ","Battery ")+pc+"%":dn+"/"+tot)+'"><i style="width:'+pc+'%"></i></i>'}
if(navigator.getBattery)navigator.getBattery().then(b=>{const up=()=>{IP_BAT.level=b.level;IP_BAT.charging=b.charging;const el=document.querySelector(".ip-bat");if(el&&run)el.outerHTML=ipBatHtml(0,1)};
  up();["levelchange","chargingchange"].forEach(k=>b.addEventListener(k,up))}).catch(()=>{});
/* the iPod as an object: four side faces stand back from its outline (10.5 mm deep, like the real one: a satin edge
   turning into the polished back), and pushing the body's empty face tilts it up to 5° toward the finger, the
   further the push the more, showing a side; the light on the face slides with it. Let go and it springs back */
const IP_SIDES='<i class="ip-sd ip-sl" aria-hidden="true"></i><i class="ip-sd ip-sr" aria-hidden="true"></i><i class="ip-sd ip-st" aria-hidden="true"></i><i class="ip-sd ip-sb" aria-hidden="true"></i>';
function ipTiltBind(){const w=$(".ip3d");if(!w||w.dataset.tilt)return;w.dataset.tilt=1;const ip=w.querySelector(".ipod");let st=null;
  w.style.setProperty("--T",(ip.offsetWidth*10.5/61.8).toFixed(1)+"px");
  const busy=e=>e.target.closest(".ip-wheel,.ip-scr [data-act],.ip-scr [role=button],.ip-scr .cf-mini,.feelbar,button");
  w.addEventListener("pointerdown",e=>{if(busy(e)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;st={x:e.clientX,y:e.clientY,id:e.pointerId};try{w.setPointerCapture(e.pointerId)}catch(err){}w.classList.add("tilting")});
  w.addEventListener("pointermove",e=>{if(!st||e.pointerId!==st.id)return;const M=5,k=Math.max(60,ip.offsetWidth*.35),c=v=>Math.max(-M,Math.min(M,v));
    const ry=c((e.clientX-st.x)/k*M),rx=c(-(e.clientY-st.y)/k*M);w.style.transform="rotateX("+rx.toFixed(2)+"deg) rotateY("+ry.toFixed(2)+"deg)";
    w.style.setProperty("--sx",(ry*3).toFixed(1)+"%");w.style.setProperty("--sy",(-rx*3).toFixed(1)+"%")});
  const up=()=>{if(!st)return;st=null;w.classList.remove("tilting");w.style.transform="";w.style.setProperty("--sx","0%");w.style.setProperty("--sy","0%")};
  w.addEventListener("pointerup",up);w.addEventListener("pointercancel",up)}
/* the numbers on the screen, redone in place while the wheel turns or the timer runs */
function ipPaint(){const L=$("#ipL");if(!L)return;const nb=ipNums();L.innerHTML=nb.l;$("#ipR").textContent=nb.r;$("#ipF").style.width=nb.w+"%";L.parentNode.classList.toggle("over",!!nb.over)}
function ipTurn(d){if(!run||run.finished)return;const fb=$(".feelbar");
  if(run.askFeel!=null){if(fb&&fb._show)fb._show(Math.max(1,Math.min(4,(+fb.dataset.lv||0)+d)));return}
  ipMove(d,true)}
/* − +: the number of the set being done, one rep (5 seconds) a press */
function ipNum(d){if(!run||run.finished||run.askFeel!=null)return;const ci=curSet();if(ci<0){SFX.tap();return}
  /* resting: the number shows for a moment while it changes, then the rest comes back */
  if(run.ipT&&run.ipT.rest)run.ipPeek=Date.now();else if(run.ipT)ipTime(false);
  const s=run.sets[run.ex][ci],st=ipStep(run.p.ex[run.ex]),v=Math.max(0,(+s.v||0)+d*st);if(v===+s.v)return;
  s.v=v;run.doc.edited=true;lsSave();SFX.detent();buzz(3);ipPaint()}
function ipMove(d,wrap){const {todo,done}=cfLists(),list=run.stk==="done"?done:todo,i=list.indexOf(run.ex);let j=i+d;
  if(wrap&&list.length>1)j=(j+list.length)%list.length;
  if(j<0||j>=list.length||j===i){SFX.tap();return}if(run.ipT)ipTime(false);run.ex=list[j];run.ipDir=d;cfTick(d,200);buzz(6);renderFocus(true)}
/* ▶II: a move in seconds or minutes counts the set up live; a move in reps times the rest (90 s, then a ding) */
function ipTime(on){clearInterval(run.ipTm);const T0=run.ipT;run.ipT=null;
  if(!on){if(T0&&!T0.rest){const e=run.p.ex[T0.ex],x=run.sets[T0.ex][T0.ci];if(x&&!x.d){const s=Math.floor((Date.now()-T0.t0)/1000);x.v=e.unit==="分钟"?Math.max(1,Math.round(s/60)):s;run.doc.edited=true;lsSave()}}renderFocus();return}
  const e=run.p.ex[run.ex],ci=curSet();if(e.unit==="个"&&ci<0&&!run.sets[run.ex].length)return;
  run.ipT={t0:Date.now(),ex:run.ex,ci,rest:e.unit==="个"||ci<0};
  run.ipTm=setInterval(()=>{if(!run||!run.ipT){return}const T1=run.ipT,s=Math.floor((Date.now()-T1.t0)/1000);
    if(T1.rest){if(s>=90){SFX.rest();buzz([30,60,30]);ipTime(false);return}}
    else{const x=run.sets[T1.ex][T1.ci];if(x)x.v=run.p.ex[T1.ex].unit==="分钟"?Math.floor(s/60):s}
    ipPaint()},250);
  SFX.tap();buzz(8);renderFocus()}
function ipPress(k){if(!run||run.finished)return;
  if(k==="ok"){if(run.askFeel!=null){const fb=$(".feelbar");if(fb&&fb._commit&&+fb.dataset.lv)fb._commit();else{SFX.tap();buzz(6)}return}
    if(curSet()<0){SFX.tap();return}if(run.ipT)ipTime(false);tickSet();
    /* a rep set done: the rest starts by itself */
    if(run&&!run.finished&&run.askFeel==null&&run.p.ex[run.ex].unit==="个"&&curSet()>=0)ipTime(true);return}
  if(k==="menu"){if(run.askFeel!=null)return;const L=cfLists();if(run.stk==="done"){if(!L.todo.length){SFX.tap();return}run.stk="todo";run.ex=L.todo[0]}else{if(!L.done.length){SFX.tap();return}run.stk="done";run.ex=cfLast(L.done)}if(run.ipT)ipTime(false);SFX.tap();buzz(8);renderFocus(true);return}
  if(k==="prev"||k==="next"){ipNum(k==="next"?1:-1);return}
  if(k==="play"){if(run.askFeel!=null)return;ipTime(!run.ipT)}}
/* holding the centre button: a check shows under the set being done and fills with the accent, glowing, in 0.9 s;
   full, the set is done and the check goes. Let go sooner and it fades. On the feel step it's a plain press */
const IP_HOLD=HOLD_MS;
function ipHoldBind(b){let h=null;
  const stop=()=>{if(!h)return;clearTimeout(h.tm);const c=h.el;h=null;if(c){c.classList.remove("on");c.classList.add("bye");setTimeout(()=>c.remove(),250)}};
  b.addEventListener("pointerdown",e=>{if(!run||run.finished)return;e.preventDefault();
    if(run.askFeel!=null||curSet()<0){ipPress("ok");return}
    stop();const scr=$(".ip-scr"),cur=$(".ip-scr .fs-track i.cur");let el=null;
    if(scr&&cur){const R=scr.getBoundingClientRect(),C=cur.getBoundingClientRect();el=document.createElement("i");el.className="ip-hold";el.setAttribute("aria-hidden","true");
      el.innerHTML='<svg viewBox="0 0 24 24"><path class="bg" d="M4.5 12.5l5 5 10-11" pathLength="1"/><path class="fg" d="M4.5 12.5l5 5 10-11" pathLength="1"/></svg>';
      el.style.left=(C.left+C.width/2-R.left)+"px";el.style.top=(C.bottom-R.top+4)+"px";scr.appendChild(el);void el.offsetWidth;el.classList.add("on")}
    buzz(4);SFX.detent();try{b.setPointerCapture(e.pointerId)}catch(err){}
    /* the buzz of the tick (tickSet) is the set being done, at the very moment the check is full */
    h={el,tm:setTimeout(()=>{const c=h&&h.el;h=null;if(c)c.remove();buzz(18);tickBuzzed=Date.now();ipPress("ok")},IP_HOLD)}});
  ["pointerup","pointercancel","lostpointercapture"].forEach(k=>b.addEventListener(k,()=>{if(h&&k==="pointerup")holdHint(b);stop()}))}
/* the wheel: a finger going round it goes one move every 36°; a touch that hardly turns is a press of the
   button under it; the centre button is a button of its own */
function ipWheel(w){if(!w)return;let st=null;const STEP=Math.PI/5;
  w.addEventListener("pointerdown",e=>{if(e.target.closest(".ip-ok"))return;const r=w.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    st={cx,cy,a:Math.atan2(e.clientY-cy,e.clientX-cx),acc:0,moved:0,k:(e.target.closest("[data-ip]")||{}).dataset};try{w.setPointerCapture(e.pointerId)}catch(err){}
    w.classList.add("down")});
  w.addEventListener("pointermove",e=>{if(!st)return;const a=Math.atan2(e.clientY-st.cy,e.clientX-st.cx);let d=a-st.a;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;st.a=a;st.acc+=d;st.moved+=Math.abs(d);
    while(st.acc>=STEP){st.acc-=STEP;ipTurn(1)}while(st.acc<=-STEP){st.acc+=STEP;ipTurn(-1)}});
  const up=e=>{if(!st)return;const s=st;st=null;w.classList.remove("down");if(e.type==="pointerup"&&s.moved<.3&&s.k&&s.k.ip)ipPress(s.k.ip)};
  w.addEventListener("pointerup",up);w.addEventListener("pointercancel",up);
  ipHoldBind(w.querySelector(".ip-ok"));
  /* keyboard: the buttons work with Enter or Space (the centre one at once); arrows up and down turn the wheel */
  w.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){const b=e.target.closest("[data-ip]");if(b){e.preventDefault();ipPress(b.dataset.ip)}}
    else if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();ipTurn(e.key==="ArrowUp"?1:-1)}});
  w.addEventListener("click",e=>e.stopPropagation());
  ["touchstart","touchmove","touchend"].forEach(k=>w.addEventListener(k,e=>e.stopPropagation(),{passive:true}))}
/* stickers and rhinestones on the body, by skin (drawn as SVG, nothing from the photos) */
const ipodDeco={
  /* the U2 face: a fine line of light running round inside the rolled edge */
  ipu2:()=>'<i class="ip-gloss" aria-hidden="true"></i>'};
/* what is laid on (or, for the clear shell, under) the body, drawn once per skin as one SVG picture in millimetres of the
   real iPod (61.8 × 103.5; screen window 4.7,7.6 52.4 × 39.8; wheel centre 30.9,75, radius 19) and used as a background,
   so it costs nothing while the page moves */
const IP_DECO=new Map();
function ipRnd(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
function ipDecoUrl(th){if(IP_DECO.has(th))return IP_DECO.get(th);const f=IP_ART[th];const svg=f?'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 61.8 103.5" preserveAspectRatio="none">'+f()+'</svg>':"";
  const u=svg?'url("data:image/svg+xml,'+encodeURIComponent(svg).replace(/'/g,"%27")+'")':"none";IP_DECO.set(th,u);return u}
const IP_STAR=(R,k)=>{let d="";for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?R*(k||.46):R;d+=(i?"L":"M")+(r*Math.cos(a)).toFixed(3)+","+(r*Math.sin(a)).toFixed(3)}return d+"Z"};
function ipGem(x,y,r,sp){
  let s='<g transform="translate('+x.toFixed(2)+','+y.toFixed(2)+')">'
    +'<circle r="'+(r*1.12).toFixed(2)+'" fill="rgba(22,48,74,.28)"/>'
    +'<circle r="'+r.toFixed(2)+'" fill="url(#gemG)" stroke="rgba(255,255,255,.78)" stroke-width=".12"/>'
    +'<polygon points="0,'+(-r*.72).toFixed(2)+' '+(r*.52).toFixed(2)+',0 0,'+(r*.72).toFixed(2)+' '+(-r*.52).toFixed(2)+',0" fill="rgba(255,255,255,.45)"/>'
    +'<circle cx="'+(-r*.26).toFixed(2)+'" cy="'+(-r*.26).toFixed(2)+'" r="'+(r*.28).toFixed(2)+'" fill="#fff" opacity=".92"/>';
  if(sp)s+='<path d="'+IP_STAR(r*2.4,.18)+'" fill="#fff" opacity=".9"/>';
  return s+'</g>';
}
function ipIceSvg(){
  let out='<defs><radialGradient id="gemG" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#fff"/><stop offset="45%" stop-color="#DCEEFF"/><stop offset="80%" stop-color="#8CB5D8"/><stop offset="100%" stop-color="#53799B"/></radialGradient></defs>';
  /* silver bezel frame around screen */
  out+='<rect x="4.1" y="7.0" width="53.6" height="41.0" rx="2.1" fill="none" stroke="rgba(255,255,255,.75)" stroke-width=".35"/>';
  out+='<rect x="4.4" y="7.3" width="53.0" height="40.4" rx="1.9" fill="none" stroke="rgba(130,162,192,.6)" stroke-width="1.3"/>';
  /* screen border rhinestones */
  const sx0=4.4,sy0=7.3,sx1=57.4,sy1=47.7,nx=27,ny=21;
  for(let i=0;i<=nx;i++){const x=sx0+(sx1-sx0)*i/nx;out+=ipGem(x,sy0,.56,i===0||i===nx);out+=ipGem(x,sy1,.56,i===nx)}
  for(let j=1;j<ny;j++){const y=sy0+(sy1-sy0)*j/ny;out+=ipGem(sx0,y,.56,j===10);out+=ipGem(sx1,y,.56,false)}
  /* wheel ring rhinestones */
  const wc=30.9,wy=75,wr=19.95,wn=46;
  for(let i=0;i<wn;i++){const a=i/wn*Math.PI*2;out+=ipGem(wc+wr*Math.cos(a),wy+wr*Math.sin(a),.58,i===7||i===31)}
  /* scattered rhinestones on lower body */
  const pts=[[3.4,61.5,.62,0],[5.2,65.2,.48,0],[2.6,69.8,.7,1],[6.1,75.4,.52,0],[3.2,80.6,.64,0],[8.4,84.2,.56,0],[4.1,87.5,.72,0],[9.8,90.4,.5,0],[3.5,93.6,.6,0],[7.2,96.8,.68,1],[13.5,95.2,.54,0],[17.8,98.6,.58,0],[23.5,99.4,.48,0],[38.2,99.2,.52,0],[44.5,97.4,.64,0],[49.8,95.6,.54,0],[54.2,97.2,.7,1],[57.8,92.8,.58,0],[53.2,89.6,.5,0],[58.1,86.2,.66,0],[55.4,80.4,.52,0],[58.5,74.8,.62,0],[55.8,68.8,.54,0],[58.2,63.2,.66,1],[54.8,59.4,.48,0]];
  for(const [x,y,r,sp] of pts)out+=ipGem(x,y,r,sp);
  return out;
}
function ipPcbSvg(c){
  const rnd=ipRnd(c.seed);
  let out='<defs>'
    +'<linearGradient id="pcb_'+c.id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="'+c.pcb0+'"/><stop offset="100%" stop-color="'+c.pcb1+'"/></linearGradient>'
    +'<linearGradient id="ic_'+c.id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2B2F36"/><stop offset="100%" stop-color="#111317"/></linearGradient>'
    +'<linearGradient id="can_'+c.id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6B7078"/><stop offset="50%" stop-color="#3F434A"/><stop offset="100%" stop-color="#22252A"/></linearGradient>'
    +'</defs>';
  /* inner translucent shell wall & structural posts */
  out+='<rect x="1.1" y="1.1" width="59.6" height="101.3" rx="4.9" fill="none" stroke="rgba(255,255,255,.32)" stroke-width=".4"/>';
  out+='<rect x="2.1" y="2.1" width="57.6" height="99.3" rx="4.2" fill="none" stroke="'+c.rim+'" stroke-width="1.35"/>';
  /* top headphone jack barrel & hold switch mechanism */
  out+='<rect x="7.8" y="1.2" width="3.8" height="4.8" rx=".6" fill="rgba(20,24,30,.28)" stroke="rgba(255,255,255,.22)" stroke-width=".22"/>';
  out+='<rect x="44" y="1.5" width="9.5" height="3.4" rx=".8" fill="rgba(20,24,30,.2)" stroke="rgba(255,255,255,.18)" stroke-width=".18"/>';
  /* upper inner bezel housing */
  out+='<rect x="3.5" y="6.2" width="54.8" height="42.5" rx="2.2" fill="'+c.housing+'" stroke="rgba(255,255,255,.18)" stroke-width=".3"/>';
  /* two silver screw bosses under the screen */
  for(const sx of [16.2,45.6]){
    out+='<circle cx="'+sx+'" cy="50.0" r="1.45" fill="rgba(255,255,255,.28)" stroke="rgba(0,0,0,.35)" stroke-width=".2"/>';
    out+='<circle cx="'+sx+'" cy="50.0" r=".82" fill="#C4CCD6" stroke="#4A5058" stroke-width=".2"/>';
    out+='<path d="M'+(sx-.42)+',50h.84M'+sx+',49.58v.84" stroke="#4A5058" stroke-width=".22"/>';
  }
  /* main lower PCB substrate */
  out+='<rect x="2.8" y="52.0" width="56.2" height="47.8" rx="3.4" fill="url(#pcb_'+c.id+')" stroke="rgba(255,255,255,.16)" stroke-width=".25"/>';
  /* subtle PCB copper/silver traces */
  out+='<g fill="none" stroke="'+c.trace+'" stroke-width=".22" opacity=".75">'
    +'<path d="M4.5,54h52.8M4.5,55.2h12l2,2h24.8l2-2h12"/>'
    +'<path d="M5,57v38l2,2h47.8l2-2V57"/>'
    +'<path d="M9.5,64.5v4.5M11.2,64.5v4.5M12.9,64.5v4.5"/>'
    +'<path d="M46,56v25M48,56v25M50,56v25M52,56v25M54,56v25"/>'
    +'<path d="M16,94.5h29.8M18,96.5h25.8"/>'
    +'</g>';
  /* left IC chips */
  out+='<rect x="6.0" y="56.4" width="6.8" height="8.4" rx=".6" fill="url(#ic_'+c.id+')" stroke="rgba(255,255,255,.2)" stroke-width=".2"/>';
  for(let i=0;i<6;i++){const y=57.1+i*1.35;out+='<rect x="5.2" y="'+y.toFixed(1)+'" width=".8" height=".55" fill="#BDC5CE"/><rect x="12.8" y="'+y.toFixed(1)+'" width=".8" height=".55" fill="#BDC5CE"/>'}
  out+='<rect x="5.2" y="67.5" width="5.8" height="5.8" rx=".5" fill="url(#ic_'+c.id+')" stroke="rgba(255,255,255,.18)" stroke-width=".2"/>';
  /* dense SMD resistors and capacitors on left & right */
  const smd=(x,y,w,h,col)=>{out+='<rect x="'+x.toFixed(2)+'" y="'+y.toFixed(2)+'" width="'+w.toFixed(2)+'" height="'+h.toFixed(2)+'" rx=".18" fill="'+col+'"/>'
    +'<rect x="'+x.toFixed(2)+'" y="'+y.toFixed(2)+'" width="'+(w*.22).toFixed(2)+'" height="'+h.toFixed(2)+'" fill="#C6CFD8"/>'
    +'<rect x="'+(x+w*.78).toFixed(2)+'" y="'+y.toFixed(2)+'" width="'+(w*.22).toFixed(2)+'" height="'+h.toFixed(2)+'" fill="#C6CFD8"/>'};
  for(let r=0;r<12;r++){const y=54.5+r*3.5;
    if(rnd()>.25)smd(3.6,y,1.5,.75,r%3?"#8B7355":"#2D3138");
    if(r>5&&rnd()>.2)smd(6.0,y+1.1,1.6,.8,r%2?"#9B8260":"#22262C");
    if(r<8&&rnd()>.25)smd(43.8,y,1.5,.75,r%2?"#8B7355":"#2B2F36");
    if(r<8&&rnd()>.2)smd(46.5,y+.8,1.6,.8,r%3?"#A68C68":"#252930");
    if(r<8&&rnd()>.25)smd(54.8,y+.3,1.6,.75,r%2?"#2B2F36":"#9A805C");
  }
  for(let i=0;i<6;i++){const x=4.4+i*1.7;smd(x,95.2,1.2,.7,i%2?"#9A805C":"#262A30")}
  /* bottom-right large square inductor / shield can */
  out+='<rect x="45.2" y="83.4" width="9.2" height="9.2" rx="1.2" fill="url(#can_'+c.id+')" stroke="rgba(255,255,255,.28)" stroke-width=".25"/>';
  out+='<rect x="46.4" y="84.6" width="6.8" height="6.8" rx=".7" fill="#1C1F24" stroke="rgba(255,255,255,.12)" stroke-width=".2"/>';
  /* bottom 30-pin dock solder array */
  out+='<rect x="19.5" y="95.4" width="22.8" height="3.2" rx=".5" fill="rgba(18,22,28,.85)" stroke="rgba(255,255,255,.2)" stroke-width=".2"/>';
  for(let i=0;i<15;i++){out+='<rect x="'+(20.3+i*1.45).toFixed(2)+'" y="95.8" width=".75" height="2.4" fill="#B8C2CC" opacity=".8"/>'}
  /* tiny solder vias */
  for(let i=0;i<22;i++){
    const vx=4+rnd()*53.8,vy=53.5+rnd()*44;
    if(Math.hypot(vx-30.9,vy-75)<19.5)continue;
    out+='<circle cx="'+vx.toFixed(1)+'" cy="'+vy.toFixed(1)+'" r=".28" fill="#C8D2DC" opacity=".65"/>';
  }
  return out;
}
const IP_ART={
  ipice:ipIceSvg,
  ipclr:()=>ipPcbSvg({id:"clr",seed:101,pcb0:"rgba(12,26,58,.86)",pcb1:"rgba(8,18,42,.92)",housing:"rgba(16,38,84,.72)",rim:"rgba(42,84,164,.55)",trace:"rgba(130,175,245,.55)"}),
  ipsmk:()=>ipPcbSvg({id:"smk",seed:202,pcb0:"rgba(24,26,30,.88)",pcb1:"rgba(14,15,18,.94)",housing:"rgba(36,39,44,.72)",rim:"rgba(82,86,94,.52)",trace:"rgba(175,182,192,.48)"}),
  ipylw:()=>ipPcbSvg({id:"ylw",seed:303,pcb0:"rgba(68,54,18,.82)",pcb1:"rgba(46,36,10,.9)",housing:"rgba(96,76,22,.66)",rim:"rgba(198,162,54,.55)",trace:"rgba(245,215,120,.52)"}),
  ipgrn:()=>ipPcbSvg({id:"grn",seed:404,pcb0:"rgba(24,44,24,.85)",pcb1:"rgba(15,30,16,.92)",housing:"rgba(40,68,40,.68)",rim:"rgba(98,142,94,.52)",trace:"rgba(165,212,158,.52)"})
};

/* the iPod row: from the left; once it doesn't fit, the set being done sits a third of the way in. No stacking */
function ipSetsX(v,t,at){const c=curChip(t),mid=at(c)+c.offsetWidth/2,w=t.scrollWidth;return w<=v.clientWidth?0:Math.min(0,Math.max(v.clientWidth-w,v.clientWidth/3-mid))}
FOCUS.ipod={render:ipRender,setsX:ipSetsX,stop:()=>{if(run){clearInterval(run.ipTm);run.ipT=null}}};
