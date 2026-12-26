/* Pages: Settings and everything inside it is a stack of full pages, as in a phone's own settings. A page comes in from
   the right over the one it was opened from; the arrow at its top left, a swipe to the right anywhere on it (the page
   follows the finger, the one underneath shows) and Android's back all go back exactly one level. Small things that
   only pick one of a few, or set one number, stay drawers from the bottom (js/p1.js sheetPull) and open over the page.

   Two kinds of element can be a page: the main panel (#sheet, openSheet(html,1)) and the separate ones (.mask, sheet() in
   js/p1settings.js); class pg makes either a page. pgOpen(fn) goes one level in: fn draws the new page and is kept to
   draw it again. The page left behind isn't kept alive: a still copy of it (its look, its scroll) waits in PG.stack to be
   shown under the swipe, and going back draws it afresh, so its values are up to date. */
const PG={on:false,stack:[],cur:null,next:0,quiet:0};
const PG_IN=420,PG_UNDER=-24;
const pgStill=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
/* the page showing now (a drawer may be open over it) */
function pgEl(){const m=[...document.querySelectorAll("body>.mask.pg")].pop();if(m)return m;const s=document.getElementById("sheet");return s&&s.classList.contains("on")&&s.classList.contains("pg")?s:null}
const pgScroller=el=>el&&(el.id==="sheet"?document.getElementById("sheetBody"):el.querySelector(".form-body"));
/* the next panel made is a page: one was asked for, or the page showing took itself away to be drawn again */
const pgWant=()=>!!PG.next||PG.on&&!pgEl();
/* what scrolls in the main panel: the page's body, or the drawer itself */
const shPane=()=>{const s=document.getElementById("sheet");return s.classList.contains("pg")?document.getElementById("sheetBody"):s.querySelector(".panel")};

/* a still copy: no ids, no running animations, what was typed and drawn kept */
function pgCopy(el){const c=el.cloneNode(true),sc=pgScroller(el),of=el.querySelectorAll("input,textarea,select,canvas"),to=c.querySelectorAll("input,textarea,select,canvas");
  of.forEach((f,i)=>{const t=to[i];if(f.tagName==="CANVAS"){try{t.getContext("2d").drawImage(f,0,0)}catch(e){}}else{t.value=f.value;t.checked=f.checked}});
  const body=el.id==="sheet"?c.querySelector("#sheetBody"):c.querySelector(".form-body");if(body)body.classList.add("pgsc");
  [c,...c.querySelectorAll("[id]")].forEach(n=>n.removeAttribute("id"));c.classList.remove("under");c.style.transform="";c.inert=true;c._y=sc?sc.scrollTop:0;return c}
/* the two layers beside the live page: under it (the page it came from) and over it (the page on its way out) */
function pgLayer(id,copy){let l=document.getElementById(id);if(!l){l=document.createElement("div");l.id=id;l.setAttribute("aria-hidden","true");document.body.appendChild(l)}
  l.replaceChildren(...(copy?[copy]:[]));l.classList.add("on");if(copy){const b=copy.querySelector(".pgsc");if(b)b.scrollTop=copy._y}return l}
function pgClear(id){const l=document.getElementById(id);if(l){l.getAnimations({subtree:true}).forEach(a=>a.cancel());l.classList.remove("on");l.replaceChildren()}}
const pgHome=hide=>document.documentElement.classList.toggle("paged",hide);
/* while nothing moves only the page itself is drawn: the app behind it is hidden */
function pgSettle(){pgClear("pgu");pgClear("pgo");pgHome(!!pgEl())}
let PG_N=0;
/* e: how it moves when a finger let it go (Motion.ease), else the panels' own curve */
function pgAnim(parts,ms,done,e){if(e)ms=e.duration;const n=++PG_N;const as=parts.filter(p=>p[0]).map(([n,from,to])=>n.animate([from,to],{duration:ms,easing:e?e.easing:Motion.CURVE,fill:"both"}));
  const end=()=>{if(n!==PG_N)return;as.forEach(a=>a.cancel());done()};if(!as.length)return end();as[0].onfinish=end;setTimeout(end,ms+120)}
const pgX=x=>({transform:"translateX("+x+")"}),pgShade=l=>l&&l.querySelector(".pgshade");

/* one level in */
function pgOpen(open){const from=pgEl();if(!from&&!PG.on)PG.stack=[];
  if(from){PG.stack.push({copy:pgCopy(from),re:PG.cur});if(from.id==="sheet")from.classList.remove("on");else from.remove()}
  P1_BACK=null;SHEET_UP=null;PG.on=true;PG.next=1;PG.cur=open;try{open()}finally{PG.next=0}
  /* nothing was drawn (a page that opened elsewhere): back where we were */
  if(!pgEl())pgHeal()}
/* a panel has become the page: called by openSheet and by pgMask below */
function pgShow(el){const go=PG.next||!PG.on;PG.next=0;if(!PG.on){PG.on=true;PG.stack=[]}
  if(!el._pgsw){el._pgsw=1;pgSwipe(el)}
  if(el.id!=="sheet")pgWatch(el);
  if(PG.quiet||!go)return;
  SFX.open();buzz(6);const sc=pgScroller(el);if(sc)sc.scrollTop=0;
  if(pgStill()){pgSettle();return}
  pgClear("pgo");pgHome(false);const top=PG.stack[PG.stack.length-1],u=pgLayer("pgu",top?top.copy:null);pgAddShade(u);
  if(top)pgHome(true);
  pgAnim([[el,pgX("100%"),pgX("0")],[top&&top.copy,pgX("0"),pgX(PG_UNDER+"%")],[pgShade(u),{opacity:0},{opacity:1}]],PG_IN,pgSettle)}
function pgAddShade(l){const s=document.createElement("i");s.className="pgshade";l.appendChild(s)}
/* the header of a page: the arrow, then the title and its keys. The main panel's header (.sh-h) is lifted out of what scrolls */
const pgArrow=()=>'<button class="pgb" type="button" data-pgb aria-label="'+T("返回","Back")+'">'+ICON.left+'</button>';
function pgHead(on){const b=document.getElementById("sheetBody");let h=b.parentNode.querySelector(":scope>.pghead");if(h)h.remove();if(!on)return;
  h=document.createElement("div");h.className="pghead";const t=b.querySelector(":scope>.sh-h");if(t)h.appendChild(t);else h.innerHTML='<div class="sh-h"></div>';
  h.firstChild.insertAdjacentHTML("afterbegin",pgArrow());b.parentNode.insertBefore(h,b)}
/* a separate panel as a page: no × and no handle; close() goes back a level (nothing left to save) */
function pgMask(m){const s=m.querySelector(".sheet"),h=s.querySelector(":scope>h3")||s.firstElementChild;m.classList.add("pg");
  const x=h.querySelector("[data-x],[data-close]");if(x)x.remove();h.classList.add("pgt");h.insertAdjacentHTML("afterbegin",pgArrow());
  if(!s.querySelector(":scope>.form-body")){const b=document.createElement("div");b.className="form-body pgflow";while(h.nextSibling)b.appendChild(h.nextSibling);s.appendChild(b)}
  const r=s.querySelector(":scope>.form-body+.row");if(r&&!r.querySelector("button"))r.remove();
  m._close=()=>pgBack();pgShow(m)}
/* close() of a page's panel in the code around it: it has saved, so nothing is asked */
function pgClose(m){if(pgEl()===m)pgBack(true);else m.remove()}

/* one level out: the page that leaves slides off as a copy while the one before it, or the app, is already drawn under it.
   dx: how far a finger has taken it */
function pgBack(sure,dx,v){const el=pgEl();if(!el)return false;
  if(!sure&&pgDirty(el)){pgAsk(el);return true}
  const up=PG.stack.pop(),copy=pgCopy(el),W=el.clientWidth||innerWidth,p=Math.min(1,(dx||0)/W);
  document.activeElement&&el.contains(document.activeElement)&&document.activeElement.blur();
  if(el.id==="sheet")el.classList.remove("on");else el.remove();
  SFX.back();buzz(6);pgClear("pgu");
  if(up)pgRe(up);else pgOff();
  if(pgStill()){pgSettle();return true}
  pgHome(!!up);const o=pgLayer("pgo",copy),now=up&&pgEl(),u=pgLayer("pgu");pgAddShade(u);u.classList.add("pgover");
  pgAnim([[copy,pgX(p*100+"%"),pgX("100%")],[now,pgX(PG_UNDER*(1-p)+"%"),pgX("0")],[pgShade(u),{opacity:1-p},{opacity:0}]],PG_IN,pgDone,dx?Motion.ease(W-dx,v,1,.4):null);
  return true}
function pgDone(){const u=document.getElementById("pgu");if(u)u.classList.remove("pgover");pgSettle()}
function pgRe(up){PG.cur=up.re;PG.quiet=1;PG.on=true;try{if(up.re)up.re();else pgOff()}finally{PG.quiet=0}const s=pgScroller(pgEl());if(s)s.scrollTop=up.copy._y}
/* the last page is gone: the app itself again */
function pgOff(){PG.on=false;PG.stack=[];PG.cur=null;P1_BACK=null;pgHome(false);if(!run&&!document.querySelector("#sheet.on"))document.body.style.overflow=""}
/* every page away at once, without moving (something else opens in their place) */
function pgReset(){document.querySelectorAll("body>.mask.pg").forEach(m=>m.remove());const s=document.getElementById("sheet");if(s.classList.contains("pg"))s.classList.remove("on");PG_N++;pgOff();pgClear("pgu");pgClear("pgo");const u=document.getElementById("pgu");if(u)u.classList.remove("pgover")}
/* a page whose element was taken away by its own code (a sign-in that finished): the one before it comes back. Called by
   sheetDim (js/p1.js) whenever panels come and go */
function pgHeal(){if(!PG.on||pgEl())return;const up=PG.stack.pop();if(up)pgRe(up);else pgOff();pgSettle()}
/* the page as it is now, drawn again where it is scrolled to (a drawer over it changed something) */
function pgRedraw(){const el=pgEl();if(!el||!PG.cur)return;const s=pgScroller(el),y=s?s.scrollTop:0;if(el.id!=="sheet")el.remove();
  PG.quiet=1;try{PG.cur()}finally{PG.quiet=0}const n=pgScroller(pgEl());if(n)n.scrollTop=y}

/* ---------- a page with a save key ----------
   Back never throws away what was typed: if anything differs from when the page was first touched, a small drawer asks,
   leave without saving or save */
const pgSig=m=>JSON.stringify([[...m.querySelectorAll("input,textarea,select")].map(i=>i.type==="checkbox"?i.checked:i.value),[...m.querySelectorAll("[aria-pressed],[aria-checked]")].map(b=>b.getAttribute("aria-pressed")||b.getAttribute("aria-checked")),[...m.querySelectorAll(".tplr,.bowl .bwl")].map(r=>r.textContent)]);
function pgWatch(m){const first=()=>{if(m._sig==null&&m.querySelector("[data-ok]"))m._sig=pgSig(m)};m.addEventListener("pointerdown",first,true);m.addEventListener("focusin",first,true);m.addEventListener("click",first,true)}
const pgDirty=m=>m._sig!=null&&!!m.querySelector("[data-ok]")&&pgSig(m)!==m._sig;
function pgAsk(el){const S=p1Sheet(T("改动还没存","Changes not saved"),'','<button class="btn recsave ghost" type="button" data-pgno aria-label="'+T("不存，离开","Leave without saving")+'">'+EXIT_ICON+'</button>'
    +'<button class="btn recsave" type="button" data-pgyes aria-label="'+T("保存","Save")+'">'+SAVE_ICON+'</button>');
  S.m.classList.add("pgask");buzz(12);
  S.q("[data-pgno]").addEventListener("click",()=>{S.m.remove();pgBack(true)});
  S.q("[data-pgyes]").addEventListener("click",()=>{S.m.remove();const ok=el.querySelector("[data-ok]");if(ok)ok.click()})}

/* ---------- the swipe ---------- */
const PG_NO="input,textarea,select,.bricks,.fstack,.tchart,.chart,.ovs-pad,.knob,.lygrip,.lampk,[data-noswipe]";
function pgSwipe(el){let s=null;
  el.addEventListener("touchstart",e=>{s=null;if(e.touches.length>1||!el.classList.contains("pg")||pgEl()!==el||document.querySelector("body>.mask:not(.pg),.smenu-mask")||e.target.closest(PG_NO))return;
    for(let n=e.target;n&&n!==el;n=n.parentElement)if(n.scrollWidth>n.clientWidth+2&&/(auto|scroll)/.test(getComputedStyle(n).overflowX)&&n.scrollLeft>0)return;
    const t=e.touches[0];s={x:t.clientX,y:t.clientY,x1:t.clientX,t:e.timeStamp,v:0,on:0,d:0}},{passive:true});
  el.addEventListener("touchmove",e=>{if(!s)return;const t=e.touches[0],dx=t.clientX-s.x,dy=t.clientY-s.y;
    if(!s.on){if(Math.abs(dx)<6&&Math.abs(dy)<6)return;if(dx<=0||dx<Math.abs(dy)*1.2||!e.cancelable){s=null;return}
      s.on=1;s.x=t.clientX;PG_N++;el.getAnimations().forEach(a=>a.cancel());const top=PG.stack[PG.stack.length-1];pgHome(!!top);s.u=pgLayer("pgu",top?top.copy:null);pgAddShade(s.u);s.c=top&&top.copy;s.W=el.clientWidth;el.classList.add("pgdrag")}
    e.preventDefault();const dt=e.timeStamp-s.t;if(dt>0){s.v=.6*(t.clientX-s.x1)/dt+.4*s.v;s.x1=t.clientX;s.t=e.timeStamp}
    s.d=Math.max(0,t.clientX-s.x);const p=s.d/s.W;el.style.transform="translateX("+s.d+"px)";if(s.c)s.c.style.transform="translateX("+PG_UNDER*(1-p)+"%)";const sh=pgShade(s.u);if(sh)sh.style.opacity=1-p},{passive:false});
  const end=e=>{if(!s)return;const g=s;s=null;if(!g.on)return;if(e.timeStamp-g.t>90)g.v=0;el.classList.remove("pgdrag");el.style.transform="";if(g.c)g.c.style.transform="";fsEatClick();
    const go=e.type==="touchend"&&(g.d>g.W*.35&&g.v>-.2||g.d>32&&g.v>.45),ask=go&&pgDirty(el);
    if(go&&!ask){pgBack(true,g.d,g.v);return}
    if(pgStill()){pgSettle();if(ask)pgAsk(el);return}
    const p=g.d/g.W;pgAnim([[el,pgX(g.d+"px"),pgX("0px")],[g.c,pgX(PG_UNDER*(1-p)+"%"),pgX(PG_UNDER+"%")],[pgShade(g.u),{opacity:1-p},{opacity:1}]],240,pgSettle,Motion.ease(-g.d,g.v));if(ask)pgAsk(el)};
  el.addEventListener("touchend",end);el.addEventListener("touchcancel",end)}
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-pgb]"))pgBack()});
