/* register/update the 7 high-DPI iPod themes in THEMES without touching js/p1.js */
(function(){if(typeof THEMES==="undefined")return;
  const i0=THEMES.findIndex(t=>t.id==="ipc"),i1=THEMES.findIndex(t=>t.id==="ipgrn");
  if(i0<0||i1<i0)return;
  THEMES.splice(i0,i1-i0+1,
    {id:"ipc",ipod:1,zh:"经典 · 银与黑",en:"Classic · Silver & Black",price:120,sw:["#D3B386","#F7F7F8","#4E5155","#3D3D41"],dz:"经典 iPod：亮是银色阳极铝机身、白转盘；暗是黑色阳极铝机身、黑转盘",de:"Classic iPod: silver anodised aluminium with a white wheel in light mode, black aluminium with a black wheel in dark mode"},
    {id:"ipu2",ipod:1,zh:"U2 特别版",en:"U2 Special Edition",price:120,sw:["#F7F7F8","#222326","#A61C18","#FFFFFF"],dz:"亮是白色塑料机身、浅灰转盘；暗是哑光黑灰机身、红转盘与黑中键",de:"Light: white plastic with a pale grey wheel; dark: satin charcoal-black with a crimson wheel and black centre button"},
    {id:"ipclr",ipod:1,zh:"磨砂深海蓝",en:"Frosted Deep Blue",price:120,sw:["#004B87","#02477A","#091018","#4396D9"],dz:"亮：薄磨砂深海蓝透明壳透出电路板、深蓝转盘；暗：夜间护眼压暗平衡",de:"Light: Frosted deep-blue translucent shell over a circuit board; dark: balanced night mode"},
    {id:"ipsmk",ipod:1,zh:"磨砂烟灰",en:"Frosted Smoke",price:120,sw:["#55585D","#75937A","#E7C42F","#EEF0F2"],dz:"亮：薄磨砂烟灰透明壳透出电路板、鼠尾草绿转盘、柠黄中键；暗：夜间护眼压暗平衡",de:"Light: Frosted smoke translucent shell over a circuit board, sage wheel and yellow centre button; dark: balanced night mode"},
    {id:"ipylw",ipod:1,zh:"磨砂柠黄",en:"Frosted Lemon",price:120,sw:["#EECE5C","#EABB0F","#5E5A3C","#F1F0EA"],dz:"亮：薄磨砂柠黄透明壳透出电路板、黄转盘；暗：夜间护眼压暗平衡",de:"Light: Frosted lemon translucent shell over a circuit board with a yellow wheel; dark: balanced night mode"},
    {id:"ipgrn",ipod:1,zh:"磨砂青绿",en:"Frosted Sage",price:120,sw:["#78A874","#7B947D","#3E5640","#EDF1EC"],dz:"亮：薄磨砂青绿透明壳透出电路板、绿转盘；暗：夜间护眼压暗平衡",de:"Light: Frosted sage translucent shell over a circuit board with a green wheel; dark: balanced night mode"});
  if(typeof state!=="undefined"&&state.settings&&state.settings.theme==="ipclr"&&typeof applyMode==="function")applyMode();
})();
/* 薄g · the iPod focus page (skins with ipod:1): the body, the Now Playing screen and the click wheel, the tilt,
   the battery, the stickers. The shared part is in js/p1focus.js. */
/* ---------- the iPod skins: the focus page is the player. A Now Playing screen (the move's cover at the left, its
   name and sets at the right, a progress bar for the reps or seconds of the set being done) over a click wheel:
   turn it to go round the moves (on the feel step, to pick the feel); − + (where ⏮ ⏭ sit) change the number; holding
   the centre button fills a check under the set (1.5 s) and does it; MENU swaps to-do and done; ▶II times the set
   of a move in seconds or minutes, and on a move in reps plays or pauses the music (the app never times anyone's rest).
   The top of the screen shows the clock, as an iPod does ---------- */
const ipodOn=()=>"ipod" in document.documentElement.dataset;
const IP_I={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5l9 7-9 7z" fill="currentColor"/><path d="M15 5h2.2v14H15zM19 5h2.2v14H19z" fill="currentColor"/></svg>',
  prev:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h2.2v14H3zM13 5v14L5.5 12zM21.5 5v14L14 12z" fill="currentColor"/></svg>',
  next:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 5v14L10 12zM11 5v14l7.5-7zM18.8 5H21v14h-2.2z" fill="currentColor"/></svg>',
  minus:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.8h16v2.4H4z" fill="currentColor"/></svg>',
  plus:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.8 4h2.4v6.8H20v2.4h-6.8V20h-2.4v-6.8H4v-2.4h6.8z" fill="currentColor"/></svg>',
  st:on=>'<svg viewBox="0 0 16 16" aria-hidden="true">'+(on?'<path d="M4 3h3v10H4zM9 3h3v10H9z"/>':'<path d="M4.5 3l8 5-8 5z"/>')+'</svg>'};
const ipStep=e=>e.unit==="秒"?5:1;
function ipNums(){const e=run.p.ex[run.ex],a=run.sets[run.ex],ci=curSet();
  const v=ci<0?(a.length?+a[a.length-1].v||0:0):+a[ci].v||0,tg=+e.target||v||1,d=v-tg;
  /* a move in reps: the bar is cut into one piece per rep (up to 30) and fills piece by piece */
  const seg=e.unit==="个"&&tg>1&&tg<=30?tg:0;
  return {l:v+'<small>'+U(e.unit)+'</small>',r:d<0?"−"+(-d):d>0?"+"+d:"0",w:seg?Math.min(100,v/tg*100):Math.max(v>0?2:0,Math.min(100,v/Math.max(tg,1)*100)),over:d>0,seg}}
/* the clock at the top of the screen (hours:minutes) */
const ipClock=()=>{const d=new Date();return d.getHours()+":"+pad(d.getMinutes())};
setInterval(()=>{const c=document.getElementById("ipClock");if(c)c.textContent=ipClock()},5000);
function ipRender(anim,list,mini){const f=$("#focus"),p=run.p,e=p.ex[run.ex],a=run.sets[run.ex],ci=curSet(),
    tot=run.sets.reduce((s,x)=>s+x.length,0),dn=run.sets.reduce((s,x)=>s+x.filter(y=>y.d).length,0),art=ipArt(run.ex),
    m=N(e).match(/[（(]([^）)]*)[）)]/),sub=[m&&m[1],e.note?NOTE(e):""].filter(Boolean).join(" · "),nb=ipNums(),feel=run.askFeel!=null;
  /* the screen's title bar: what's showing, then the session's name (推练 D14) */
  const title=(feel?T("感觉如何","How was it"):run.stk==="done"?T("练好的","Done"):T("正在练","Now Training"))+" · "+LAB(p);
  const sets='<div class="f-setrow"><div class="f-sets"><div class="fs-track">'+a.map((x,i)=>chipHtml(x,i,ci,a.length)).join("")
    +(a.length<SET_MAX?'<i class="add" role="button" tabindex="0" data-act="addset" aria-label="'+T('加一组','One more set')+'">'+ICON.plus+'</i>':'')+'</div></div>'+'</div>';
  const scr='<div class="ip-scr" role="group" aria-label="'+esc(NS(e))+'"><div class="ip-bar"><b>'+esc(title)+'</b><span class="sp"></span><i class="ip-st'+(run.ipT?" on":"")+'">'+IP_I.st(!!run.ipT)+'</i><span class="n" id="ipClock">'+ipClock()+'</span>'+ipBatHtml(dn,tot)+'</div>'
    +'<div class="ip-np'+(anim&&run.ipDir?" sl"+(run.ipDir>0?"r":"l"):"")+'"><div class="ip-artw"><div class="ip-artm"><div class="ip-art'+(art?"":" plain")+'"'+(art?' style="background-image:url('+art+')"':'')+'></div></div></div><div class="ip-info"><h2>'+esc(NS(e))+'</h2>'
    +(sub?'<p>'+esc(sub)+'</p>':'')+mini+'</div></div>'+sets
    +(feel?'<div class="feelbar ip-feel" role="slider" tabindex="0" aria-label="'+T('这个动作感觉？','How did that feel?')+'" aria-valuemin="1" aria-valuemax="4"><span class="fl-lab">'+T('转一转','Turn')+'</span><div class="fl-bks">'+FEEL4.map((x,i)=>'<i style="--i:'+i+'"></i>').join("")+'</div></div>'
      :'<div class="ip-prog'+(nb.over?" over":"")+'"><span class="n" id="ipL">'+nb.l+'</span><i class="ip-trk'+(nb.seg?' seg" style="--reps:'+nb.seg:'')+'"><i id="ipF" style="width:'+nb.w+'%"></i></i><span class="n" id="ipR">'+nb.r+'</span></div>')+'</div>';
  const wheel='<div class="ip-wheel" role="group" aria-label="'+T('转盘：转动换动作','Click wheel: turn to go through the moves')+'"><i class="ip-ring" aria-hidden="true"></i>'
    +'<button type="button" class="ip-k ip-menu" data-ip="menu" aria-label="'+T('切换没练 / 练好','Swap to-do and done')+'">MENU</button>'
    +'<button type="button" class="ip-k ip-prev" data-ip="prev" aria-label="'+(e.unit==="秒"?T('少 5 秒','5 s less'):T('少一个','One less'))+'">'+IP_I.minus+'</button>'
    +'<button type="button" class="ip-k ip-next" data-ip="next" aria-label="'+(e.unit==="秒"?T('多 5 秒','5 s more'):T('多一个','One more'))+'">'+IP_I.plus+'</button>'
    +'<button type="button" class="ip-k ip-play" data-ip="play" aria-label="'+(e.unit==="个"?T('播放 / 暂停音乐','Play / pause the music'):T('计时','Time the set'))+'">'+IP_I.play+'</button>'
    +'<button type="button" class="ip-ok" data-ip="ok" aria-label="'+(feel?T('确定','OK'):ci<0?T('已练好','Done'):T('按住完成这一组','Hold to finish the set'))+'"></button></div>';
  const old=f.querySelector(".ip-wheel"),swap=run.ipStk&&run.ipStk!==run.stk?ipSnap():null;run.ipStk=run.stk;
  const th=document.documentElement.dataset.theme,md=document.documentElement.dataset.mode;
  const shell=typeof ipShellOf==="function"?ipShellOf(th,md):"",photo=!!shell;
  f.innerHTML='<div class="f-top ip-top"><button class="mini" data-act="fleave" data-hold aria-label="'+T('按住存好退出','Hold to save and leave')+'">'+SAVE_ICON+'</button><button class="mini" data-act="fmove" data-hold aria-label="'+T('按住加一个动作','Hold to add a move')+'">'+ICON.addMove+'</button><span class="ip-rs">'+ipRsKey()+'</span><span class="sp"></span><span class="f-lab">'+LAB(p)+'</span></div>'
    +'<div class="f-body ip-body" id="fBody"><div class="ip3d'+(photo?" ip-photo3d":"")+'"><div class="ipod'+(photo?" ip-photo":"")+'">'+(photo?"":(ipodDeco[th]||(()=>""))()+'<i class="ip-roll" aria-hidden="true"></i>')+'<i class="ip-dim" aria-hidden="true"></i><i class="ip-rim" aria-hidden="true"></i><i class="ip-sheen" aria-hidden="true"></i>'+scr+wheel+'</div>'+IP_SIDES+'</div></div><div></div>';
  /* the wheel stays the same element, so a finger still on it keeps turning across a redraw */
  if(old){f.querySelector(".ip-wheel").replaceWith(old)}else ipWheel(f.querySelector(".ip-wheel"));
  ipTiltBind();
  run.ipDir=0;run.cfIn=0;run.cfKey=null;{const ip=f.querySelector(".ipod");if(photo)ip.style.setProperty("--ip-shell",'url("'+shell+'")');else if(IP_ART[th])ip.style.setProperty("--ip-deco",ipDecoUrl(th))}if(swap)ipSwapFx(swap);
  /* the big cover held: the move menu (start over, swap, drop), as on a Cover Flow record */
  holdBind(f.querySelector(".ip-artw"),()=>{run.held=Date.now();moveMenu(f.querySelector(".ip-art"),run.ex)});
  setsCenter();feelBind($(".feelbar"));setsHold()}
/* the reset key in the top row, next to add-a-move: only while this move's sets or numbers differ from the suggestion */
const ipRsKey=()=>run&&run.askFeel==null&&exChanged(run.ex)?'<button class="mini" data-act="rsback" data-hold aria-label="'+T('按住恢复建议的组数和个数','Hold to go back to the suggested sets and reps')+'">'+ICON.reset+'</button>':'';
function ipRsSync(){const r=$(".ip-rs");if(!r)return;const k=ipRsKey();if(!!k!==!!r.firstElementChild)r.innerHTML=k}
/* swapping stacks: the big cover flies down into the small stack at its lower left corner while the other stack's
   cover grows out of that corner into the big place; transforms only, so the phone's compositor runs it at full rate */
function ipSnap(){const a=$(".ip-art"),m=$(".ip-np .cf-mini .mc:last-of-type");if(!a)return null;
  return {a:a.getBoundingClientRect(),bg:a.style.backgroundImage,plain:a.classList.contains("plain"),m:m?m.getBoundingClientRect():null}}
function ipSwapFx(S){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const mv=$(".ip-artm"),art=$(".ip-art"),mini=$(".ip-np .cf-mini"),mc=mini&&mini.querySelector(".mc:last-of-type"),info=$(".ip-info");if(!mv||!art)return;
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
function ipPaint(){const L=$("#ipL");if(!L)return;const nb=ipNums();L.innerHTML=nb.l;$("#ipR").textContent=nb.r;$("#ipF").style.width=nb.w+"%";L.parentNode.classList.toggle("over",!!nb.over);ipRsSync()}
function ipTurn(d){if(!run||run.finished)return;const fb=$(".feelbar");
  if(run.askFeel!=null){if(fb&&fb._show)fb._show(Math.max(1,Math.min(4,(+fb.dataset.lv||0)+d)));return}
  ipMove(d,true)}
/* − +: the number of the set being done, one rep (5 seconds) a press */
function ipNum(d){if(!run||run.finished||run.askFeel!=null)return;const ci=curSet();if(ci<0){SFX.tap();return}
  if(run.ipT)ipTime(false);
  const s=run.sets[run.ex][ci],st=ipStep(run.p.ex[run.ex]),v=Math.max(0,(+s.v||0)+d*st);if(v===+s.v)return;
  s.v=v;run.doc.edited=true;lsSave();SFX.detent();buzz(3);ipPaint()}
function ipMove(d,wrap){const {todo,done}=cfLists(),list=run.stk==="done"?done:todo,i=list.indexOf(run.ex);let j=i+d;
  if(wrap&&list.length>1)j=(j+list.length)%list.length;
  if(j<0||j>=list.length||j===i){SFX.tap();return}if(run.ipT)ipTime(false);run.ex=list[j];run.ipDir=d;cfTick(d,200);buzz(6);renderFocus(true)}
/* ▶II on a move in seconds or minutes: counts the set being done up live */
function ipTime(on){clearInterval(run.ipTm);const T0=run.ipT;run.ipT=null;
  if(!on){if(T0){const e=run.p.ex[T0.ex],x=run.sets[T0.ex][T0.ci];if(x&&!x.d){const s=Math.floor((Date.now()-T0.t0)/1000);x.v=e.unit==="分钟"?Math.max(1,Math.round(s/60)):s;run.doc.edited=true;lsSave()}}renderFocus();return}
  const e=run.p.ex[run.ex],ci=curSet();if(e.unit==="个"||ci<0){SFX.tap();return}
  run.ipT={t0:Date.now(),ex:run.ex,ci};
  run.ipTm=setInterval(()=>{if(!run||!run.ipT){return}const T1=run.ipT,s=Math.floor((Date.now()-T1.t0)/1000);
    const x=run.sets[T1.ex][T1.ci];if(x)x.v=run.p.ex[T1.ex].unit==="分钟"?Math.floor(s/60):s;
    ipPaint()},250);
  SFX.tap();buzz(8);renderFocus()}
function ipPress(k){if(!run||run.finished)return;
  if(k==="ok"){if(run.askFeel!=null){const fb=$(".feelbar");if(fb&&fb._commit&&+fb.dataset.lv)fb._commit();else{SFX.tap();buzz(6)}return}
    if(curSet()<0){SFX.tap();return}if(run.ipT)ipTime(false);tickSet();return}
  if(k==="menu"){if(run.askFeel!=null)return;const L=cfLists();if(run.stk==="done"){if(!L.todo.length){SFX.tap();return}run.stk="todo";run.ex=L.todo[0]}else{if(!L.done.length){SFX.tap();return}run.stk="done";run.ex=cfLast(L.done)}if(run.ipT)ipTime(false);SFX.tap();buzz(8);renderFocus(true);return}
  if(k==="prev"||k==="next"){ipNum(k==="next"?1:-1);return}
  if(k==="play"){if(run.askFeel!=null)return;
    if(run.p.ex[run.ex].unit==="个"){if(typeof SP!=="undefined"&&SP.st&&typeof spCmd==="function"){spCmd("toggle");buzz(8)}else SFX.tap();return}
    ipTime(!run.ipT)}}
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
const IP_ART={};

/* the iPod row never scrolls: once the sets don't fit, the set being done and the + keep their size and the others
   share what's left evenly, as slim pills; when a pill gets too narrow for its number it shows only its colour */
function ipSetsX(v,t){v.classList.remove("tight","bare");if(t.scrollWidth<=v.clientWidth)return 0;
  v.classList.add("tight");const k=[...t.children],o=k.filter(c=>!c.classList.contains("cur")&&!c.classList.contains("add"));
  /* each slim pill's share of the row (fixed chips measured as they are; the pills may still be animating) */
  const fixed=k.filter(c=>!o.includes(c)).reduce((w,c)=>w+c.offsetWidth,0),share=(v.clientWidth-fixed-3*(k.length-1))/(o.length||1);
  if(share<22)v.classList.add("bare");return 0}
function ipArt(i){if(!(typeof cfMusicOn==="function"&&cfMusicOn()&&typeof window.dfRunCovers==="function"))return cfArt(i);
  return window.dfRunCovers()[i]||cfArtOf(run.p.ex,i,true)}
function ipMini(i){const u=ipArt(i);return '<i class="mc'+(u?"":" plain")+'"'+(u?' style="background-image:url('+u+')"':'')+'></i>'}
FOCUS.ipod={mini:ipMini,render:ipRender,setsX:ipSetsX,stop:()=>{if(run){clearInterval(run.ipTm);run.ipT=null}}};
