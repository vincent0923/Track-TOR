/* 薄g · the Cover Flow focus page (every skin but the iPods): the row of records, the sets centred under them
   (stacking only what won't fit), the number with − +, the reset key under a changed move, and the tick key held
   to finish a set. The shared part is in js/p1focus.js. */
/* the Cover Flow focus page: the records, the sets, the number with − +, and the tick key held to finish a set */
function cfRender(anim,list,mini,fly){const f=$("#focus"),p=run.p,e=p.ex[run.ex],a=run.sets[run.ex],ci=curSet(),val=ci<0?(a.length?a[a.length-1].v:"—"):a[ci].v;
  let bottom;
  if(run.askFeel!=null)bottom='<div class="feelbar" role="slider" tabindex="0" aria-label="'+T('这个动作感觉？','How did that feel?')+'" aria-valuemin="1" aria-valuemax="4"><span class="fl-lab">'+T('感觉？','Feel?')+'</span><div class="fl-bks">'+FEEL4.map((x,i)=>'<i style="--i:'+i+'"></i>').join("")+'</div></div><button class="f-hint" data-act="feel" data-f="">'+T('跳过','Skip')+'</button>';
  else if(ci<0)bottom='<button class="tickb done" disabled>'+ICON.check+'</button>';
  else bottom=+val>0?'<button class="tickb hold" data-tick aria-label="'+T('按住完成这一组','Hold to finish the set')+'">'+TICK_SVG+'</button>'
    :'<button class="tickb skip" data-act="tick" aria-label="'+T('去掉这一组','Drop this set')+'">'+ICON.x+'</button>';
  const keep=fly==null&&!run.cfIn&&run.cfKey===run.stk+list.join()?$(".cflow"):null;run.cfKey=run.stk+list.join();
  const H='<div class="f-top"><span class="f-lab">'+LAB(p)+'</span><span class="sp"></span><span class="f-time n" id="fTime">0:00</span></div>'
    +'<div class="f-body" id="fBody"><div class="cflow'+(run.cfIn?" in":"")+'"><button class="mini f-add" data-act="fmove" data-hold aria-label="'+T('按住加一个动作','Hold to add a move')+'">'+ICON.addMove+'</button><div class="cf-scroll'+(run.askFeel!=null?" lock":"")+'" tabindex="0" role="listbox" aria-label="'+T('动作','Moves')+'"><div class="cf-rail">'+list.map(i=>'<div class="cf-slot">'+cfCard(i)+'</div>').join("")+'</div></div>'+(fly!=null?cfCard(fly," cf-fly"):"")+'</div>'
    +'<div class="f-rsrow">'+(exChanged(run.ex)?'<button class="f-rs" data-act="rsback" data-hold aria-label="'+T('按住恢复建议的组数和个数','Hold to go back to the suggested sets and reps')+'">'+ICON.reset+'</button>':'')+'</div>'
    +'<div class="f-setrow"><div class="f-sets"><div class="fs-track">'+a.map((x,i)=>chipHtml(x,i,ci,a.length)).join("")
    +(a.length<SET_MAX?'<i class="add" role="button" tabindex="0" data-act="addset" aria-label="'+T('加一组','One more set')+'">'+ICON.plus+'</i>':'')+'</div></div>'+mini+'</div>'
    +'<div class="f-num">'+(ci<0?'<span style="width:46px"></span>':'<button class="mini" data-act="dec" aria-label="'+T('减一','Less')+'">−</button>')+'<b class="n"><span id="fVal"'+(anim?' class="pop"':'')+'>'+val+'</span>'+(a.length?'<small>'+U(e.unit)+'</small>':'')+'</b>'
    +(ci<0?'<span style="width:46px"></span>':'<button class="mini" data-act="inc" aria-label="'+T('加一','More')+'">+</button>')+'</div></div>'
    +'<div class="f-bottom" id="fBottom"><button class="mini f-x" data-act="fleave" data-hold aria-label="'+T('按住存好退出','Hold to save and leave')+'">'+SAVE_ICON+'</button><div class="f-bc">'+bottom+'</div><span class="f-x"></span></div>';
  /* same stack, same moves (the flow came to rest on another record, or a set was ticked): the row of records stays exactly where it is (taking it out and
     putting it back made the phone redraw it from scratch, a visible blink); only the rest of the page is replaced */
  if(keep){const t=document.createElement("div"),body=f.querySelector("#fBody");t.innerHTML=H;
    f.querySelector(".f-top").replaceWith(t.querySelector(".f-top"));f.querySelector("#fBottom").replaceWith(t.querySelector("#fBottom"));
    [...body.children].forEach(c=>{if(!c.classList.contains("cflow"))c.remove()});[...t.querySelector("#fBody").children].forEach(c=>{if(!c.classList.contains("cflow"))body.appendChild(c)});
    /* a record whose numbers changed (a tick, an added or dropped set) gets its words and dots redone in place, and
       one whose cover came in (drawn, or a song's) its own look; the record itself stays, so its turn never restarts */
    const fresh=[...t.querySelectorAll(".cf-slot .cf-card")];let fit=0;keep.querySelectorAll(".cf-slot .cf-card").forEach((c,j)=>{const n=fresh[j];if(!n)return;
      [...c.attributes].forEach(x=>{if(!n.hasAttribute(x.name))c.removeAttribute(x.name)});[...n.attributes].forEach(x=>{if(c.getAttribute(x.name)!==x.value)c.setAttribute(x.name,x.value)});
      if(c.innerHTML!==n.innerHTML){c.innerHTML=n.innerHTML;fit=1}});if(fit)cfFit();
    keep.querySelector(".cf-scroll").classList.toggle("lock",run.askFeel!=null)}
  else f.innerHTML=H;
  run.cfIn=0;
  const s=Math.floor((Date.now()-run.t0)/1000);$("#fTime").textContent=Math.floor(s/60)+":"+pad(s%60);
  tickHold($('.tickb[data-tick]'));
  setsCenter();if(!keep){cfBind($(".cf-scroll"),list);cfFit();if(document.fonts)document.fonts.ready.then(cfFit)}else document.querySelectorAll(".cf-card").forEach((c,j)=>c.setAttribute("aria-selected",list[j]===run.ex));feelBind($(".feelbar"));setsHold();if(fly!=null)cfFly()}
function cfCard(i,cls){const e=run.p.ex[i],a=run.sets[i],m=N(e).match(/[（(]([^）)]*)[）)]/),sub=[m&&m[1],e.note?NOTE(e):""].filter(Boolean).join(" · "),
    vs=a.map(x=>x.v),sum=!a.length?"—":vs.every(v=>v===vs[0])?a.length+" × "+vs[0]:vs.join(" · ");
  const art=cfArt(i);
  return '<div class="cf-card'+(art?" art":"")+(cls||"")+'"'+(art?' style="background-image:url('+art+')"':'')+' data-i="'+i+'" role="option" aria-selected="'+(i===run.ex)+'"><h2>'+esc(NS(e))+'</h2>'+(sub?'<p class="cf-sub">'+esc(sub)+'</p>':'')
    +'<p class="cf-sum n">'+sum+(a.length?'<small>'+U(e.unit)+'</small>':'')+'</p><span class="cf-pips">'+a.map(x=>'<i'+(x.d?' class="dn"':'')+'></i>').join("")+'</span>'+CF_EDGES+'</div>'}
/* each record's edge is rounded over, like the rim of an aluminium iPod: lit along the top and left, shaded along the
   bottom and right, drawn once on the record (nothing moves with the scrolling) */
const CF_EDGES='<i class="cf-bev" aria-hidden="true"></i>';
/* a move's name may take two lines on its record; one that still doesn't fit shrinks */
/* the size found is kept per name, record width and skin, so each name is measured once */
const CF_FIT=new Map();
function cfFit(){const de=document.documentElement;document.querySelectorAll(".cf-card:not(.md-shell) h2").forEach(h=>{const k=h.textContent+"|"+h.clientWidth+"|"+de.dataset.theme+"|"+de.dataset.mode;
  if(CF_FIT.has(k)){const v=CF_FIT.get(k);if(h.style.fontSize!==v)h.style.fontSize=v;return}
  h.style.fontSize="";
  for(let k=0;k<14&&(h.scrollHeight>h.clientHeight+4||h.scrollWidth>h.clientWidth+1);k++){const f=parseFloat(getComputedStyle(h).fontSize);if(f<=11)break;h.style.fontSize=Math.max(11,f*.92)+"px"}
  CF_FIT.set(k,h.style.fontSize)})}
/* the cover flow is the browser's own scrolling: the records sit in a row of narrow snap slots and CSS turns each one
   by where it is in the row (a scroll-driven animation, after Bramus's CSS Cover Flow demo on
   scroll-driven-animations.style, Apache 2.0, docs/SDA-LICENSE.txt), so the turning runs off the main thread; slot size, angles and reflection as in that demo. Script only clicks as a record passes the middle, brings a tapped record round, and when the
   scrolling stops makes the middle record's move the current one */
function cfBind(sc,list){if(!sc)return;const slots=[...sc.querySelectorAll(".cf-slot")],n=slots.length;if(!n)return;
  const sw=slots[0].offsetWidth||100;
  const idx=()=>Math.max(0,Math.min(n-1,Math.round(sc.scrollLeft/sw)));
  sc.scrollLeft=Math.max(0,list.indexOf(run.ex))*sw;let shown=idx(),lx=sc.scrollLeft,lt=performance.now(),tm=0;
  const done=()=>{clearTimeout(tm);const ex=list[idx()];if(run&&!run.finished&&run.askFeel==null&&ex!=null&&ex!==run.ex){run.ex=ex;buzz(8);requestAnimationFrame(()=>{if(run&&!run.finished)renderFocus(true)})}};
  /* coalesce scroll reads into rAF for 120Hz responsiveness; rain stays visible (paced at 30fps via WX.hold) */
  let raf=0;
  const onFrame=()=>{raf=0;const t=performance.now(),x=sc.scrollLeft,i=Math.max(0,Math.min(n-1,Math.round(x/sw)));
    if(i!==shown){cfTick(i-shown,Math.abs(x-lx)/Math.max(1,t-lt)*1000);setTimeout(()=>buzz(4),0);shown=i}
    lx=x;lt=t;clearTimeout(tm);tm=setTimeout(done,"onscrollend" in window?600:160)};
  sc.addEventListener("scroll",()=>{if(typeof WX!=="undefined")WX.hold=performance.now()+200;if(!raf)raf=requestAnimationFrame(onFrame)},{passive:true});
  if("onscrollend" in window)sc.addEventListener("scrollend",done);
  slots.forEach((el,j)=>el.addEventListener("click",()=>{if(run.askFeel==null&&j!==idx())sc.scrollTo({left:j*sw,behavior:"smooth"})}));
  ["touchstart","touchmove","touchend"].forEach(k=>sc.addEventListener(k,e=>e.stopPropagation(),{passive:true}));
  /* a record held still for the hold time opens the move menu (js/p1focus.js moveMenu); any scroll lets go. Not
     holdBind: its press animation would replace the record's own scroll-driven turn */
  slots.forEach((el,j)=>{el.addEventListener("contextmenu",e=>e.preventDefault());
    el.addEventListener("pointerdown",e=>{if(e.button>0||run.askFeel!=null)return;const x=e.clientX,y=e.clientY;
      const off=()=>["pointermove","pointerup","pointercancel"].forEach(k=>removeEventListener(k,cancel,true)),
        cancel=ev=>{if(ev.type!=="pointermove"||Math.hypot(ev.clientX-x,ev.clientY-y)>10){clearTimeout(tm);off()}};
      ["pointermove","pointerup","pointercancel"].forEach(k=>addEventListener(k,cancel,true));
      const tm=setTimeout(()=>{off();if(typeof SFX!=="undefined")SFX.tap();buzz(18);run.held=Date.now();moveMenu(el.querySelector(".cf-card")||el,list[j])},HOLD_MS)})})}
/* a move just finished: its record shrinks into the done stack, which gives a little bump */
function cfFly(){const c=$(".cf-fly"),m=$(".cf-mini");if(!c)return;
  if(!m||matchMedia("(prefers-reduced-motion: reduce)").matches){c.remove();return}
  const r=c.getBoundingClientRect(),q=m.getBoundingClientRect();c.style.setProperty("--fx",(q.left+q.width/2-r.left-r.width/2).toFixed(0)+"px");c.style.setProperty("--fy",(q.top+q.height/2-r.top-r.height/2).toFixed(0)+"px");
  requestAnimationFrame(()=>requestAnimationFrame(()=>c.classList.add("go")));
  setTimeout(()=>{c.remove();m.classList.remove("got");void m.offsetWidth;m.classList.add("got")},520)}
/* the sets still to do after the current one stack behind each other only when the row would push the + past the
   screen's edge; three layers at most, the rest out of sight. Done sets never stack */
function setsFit(v,t,x,at){t.classList.remove("stk");t.querySelectorAll("i.far").forEach(i=>i.classList.remove("far"));t.querySelectorAll("i[data-i]").forEach(i=>i.style.zIndex="");
  const add=t.querySelector(".add")||t.lastElementChild;if(!add||at(add)+add.offsetWidth+x<=v.clientWidth-4)return;
  const cur=t.querySelector(".cur");if(!cur)return;const rest=[];let n=cur.nextElementSibling;while(n&&n.dataset.i!=null){rest.push(n);n=n.nextElementSibling}
  if(!rest.length)return;t.classList.add("stk");cur.style.zIndex=30;rest.forEach((c,k)=>{c.style.zIndex=29-k;if(k>=2)c.classList.add("far")})}
/* a move changed from what was suggested (sets added or dropped, reps or seconds changed on a set not yet done) */
function exChanged(i){const e=run.p.ex[i],a=run.sets[i];if(!e||!a)return false;const dn=a.filter(x=>x.d).length;
  return a.length!==Math.max(+e.sets||1,dn)||a.some(x=>!x.d&&+x.v!==+e.target)}
/* the reset key comes and goes in place as the numbers change */
function rsSync(){const r=$(".f-rsrow");if(!r||!run)return;const on=exChanged(run.ex);if(on===!!r.firstElementChild)return;
  r.innerHTML=on?'<button class="f-rs" data-act="rsback" data-hold aria-label="'+T('按住恢复建议的组数和个数','Hold to go back to the suggested sets and reps')+'">'+ICON.reset+'</button>':''}
/* held half a second (a swipe through the covers can't set it off): back to the suggested sets and reps; done sets stay */
function rsBack(){const i=run.ex,e0=run.p.ex[i],a=run.sets[i],dn=a.filter(x=>x.d);
  a.length=0;dn.forEach(x=>a.push(x));for(let k=dn.length;k<(+e0.sets||1);k++)a.push({v:e0.target,d:false});
  run.doc.edited=true;run.setsX=null;lsSave();renderFocus(true)}
/* the tick: held, the check inside the button fills and glows (TICK_MS); the buzz at the end is the set being done,
   at that very moment. Let go sooner and it empties. The iPod's centre button holds the same way (ipHoldBind) */
const TICK_MS=HOLD_MS,TICK_SVG='<svg class="tk" viewBox="0 0 24 24" aria-hidden="true"><path class="bg" d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"/><path class="fg" d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"/></svg>';
function tickHold(b){if(!b)return;let tm=0;
  const stop=()=>{clearTimeout(tm);tm=0;b.classList.remove("filling")};
  b.addEventListener("pointerdown",e=>{if(!run||run.finished)return;stop();try{b.setPointerCapture(e.pointerId)}catch(err){}void b.offsetWidth;b.classList.add("filling");buzz(4);
    tm=setTimeout(()=>{tm=0;b.classList.remove("filling");b.classList.add("filled");tickNow()},TICK_MS)});
  ["pointerup","pointercancel","lostpointercapture"].forEach(k=>b.addEventListener(k,()=>{if(tm){if(k==="pointerup")holdHint(b);stop()}}));
  b.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();tickSet()}})}
function tickNow(){buzz(18);tickBuzzed=Date.now();const c=document.querySelector(".fs-track i.cur");if(c){c.classList.add("dn");c.classList.remove("cur");c.innerHTML=ICON.check+(run.sets[run.ex][curSet()]||{}).v}
  requestAnimationFrame(()=>tickSet())}
/* the Cover Flow row: the set being done in the middle; what still won't fit stacks behind it (setsFit) */
function cfSetsX(v,t,at){const xOf=()=>{const c=curChip(t);return v.clientWidth/2-(at(c)+c.offsetWidth/2)};setsFit(v,t,xOf(),at);return xOf()}
/* its own keys: − + change the number of the set being done */
function cfAct(a){if(a==="rsback"){rsBack();return true}if(a!=="inc"&&a!=="dec")return false;
  {const ci=curSet();if(ci<0)return true;run.doc.edited=true;const s=run.sets[run.ex][ci],st=run.p.ex[run.ex].unit==="秒"?5:1;s.v=Math.max(0,(+s.v||0)+(a==="inc"?st:-st));
      /* only this set: the planned numbers for the rest stay put; the engine adjusts after sessions, never mid-session */lsSave();SFX.tap();buzz(6);if(!$(".tickb.skip")!==s.v>0){renderFocus();return true}const el=$("#fVal");el.textContent=s.v;el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop");rsSync()}
  return true}
FOCUS.cflow={render:cfRender,setsX:cfSetsX,act:cfAct};
