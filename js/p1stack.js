/* 薄g · frosted swipe stack: one way to move through cards everywhere (training days, calendar months and weeks,
   food records five at a time). While a card is dragged sideways, the card that way lies under it as frosted glass;
   let go past the threshold and the top card flies off while the one below clears in 0.3 s. With nothing more that
   way, the card stretches like rubber and springs back. Finger to the right goes back in time, to the left forward;
   a stack that just cycles (the training days) treats both the same.
   fsWrap(id, cardHtml, peeks) gives the markup (peeks: 0–3 cards showing behind, stepped right and down);
   fsBind(id, {get(dir) → html|null, commit(dir), render() → fsWrap(...), peekDir}) makes it live after it's in the page. */
const FS={};
function fsWrap(id,cardHtml,peeks){peeks=Math.max(0,Math.min(3,peeks|0));
  return '<div class="fstack" data-fs="'+id+'" style="--n:'+peeks+'">'+cardHtml
    +(peeks?'<button class="fs-peek" data-act="fsnext" data-fs="'+id+'" aria-label="'+T('下一张','Next card')+'">'+Array.from({length:peeks},(_,j)=>'<i style="--i:'+(peeks-j)+'"></i>').join("")+'</button>':'')+'</div>'}
/* a sideways swipe is not a tap: swallow the click that follows it */
function fsEatClick(){const stop=e=>{e.stopPropagation();e.preventDefault()};addEventListener("click",stop,true);setTimeout(()=>removeEventListener("click",stop,true),400)}
function fsHost(id){return document.querySelector('.fstack[data-fs="'+id+'"]')}
function fsUnder(host,html){const t=document.createElement("div");t.innerHTML=html;const u=t.firstElementChild;u.classList.add("fs-under");u.setAttribute("inert","");u.setAttribute("aria-hidden","true");
  host.insertBefore(u,host.firstElementChild.nextSibling);return u}
/* a finger put down on the top or bottom 24 px of a stack's top card belongs to the page (a sideways swipe there changes
   tab, js/p1.js), so the narrow gaps between cards are easier to hit */
const FS_EDGE=24;function fsEdge(card,y){const r=card.getBoundingClientRect();return y<r.top+FS_EDGE||y>r.bottom-FS_EDGE}
function fsBind(id,o){FS[id]=o;const host=fsHost(id);if(!host)return;const top=host.firstElementChild;top.classList.add("fs-top");
  let x0=null,y0=0,dx=0,eff=0,lock=null,under=null,udir=0;const sp=Motion.speed();
  const back=v=>{const x=eff;eff=0;top.style.transform="";if(x)Motion.run(top,x,0,{at:FS_AT,v});void top.offsetWidth;top.style.transition=""};
  const drop=()=>{if(under){const u=under;u.classList.remove("clear");setTimeout(()=>u.remove(),300)}under=null;udir=0};
  /* a second finger, or the system taking the touch, lets the card go back */
  const letGo=()=>{host.classList.remove("fs-touch");if(x0==null)return;x0=null;back(0);drop()};
  top.addEventListener("touchstart",e=>{if(e.touches.length>1){letGo();return}if(fsEdge(top,e.touches[0].clientY)){x0=null;return}host.classList.add("fs-touch");x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=eff=0;lock=null;top.style.transition="none";sp.start(x0,e.timeStamp)},{passive:true});
  top.addEventListener("touchmove",e=>{if(x0==null)return;const mx=e.touches[0].clientX-x0,my=e.touches[0].clientY-y0;
    if(lock==null&&(Math.abs(mx)>8||Math.abs(my)>8))lock=Math.abs(mx)>Math.abs(my)?"x":"y";if(lock!=="x")return;
    e.preventDefault();sp.move(e.touches[0].clientX,e.timeStamp);dx=mx;const dir=dx<0?-1:1;
    if(dir!==udir){drop();const h=o.get(dir);if(h){under=fsUnder(host,h);udir=dir}}
    eff=under?dx:dx*.22;top.style.transform=FS_AT(eff)},{passive:false});
  top.addEventListener("touchcancel",letGo);
  top.addEventListener("touchend",e=>{host.classList.remove("fs-touch");if(x0==null)return;x0=null;if(lock!=="x"){top.style.transition="";return}fsEatClick();const v=sp.end(e.timeStamp),d=dx<0?-1:1;
    if(under&&(Math.abs(dx)>70&&v*d>-.2||Math.abs(dx)>24&&v*d>.45))fsFly(id,d,top,under,eff,v);else{back(under?v:v*.22);drop()}})}
/* a card moved x px aside, tilted a little as it goes */
const FS_AT=x=>"translateX("+x+"px) rotate("+x/25+"deg)";
/* it flies off from where the finger left it, at the finger's speed */
function fsFly(id,dir,top,under,x,v){const o=FS[id];if(typeof SFX!=="undefined")SFX.tap();if(typeof buzz==="function")buzz(10);
  top.style.transform="";Motion.run(top,x||0,dir*top.offsetWidth*1.25,{at:FS_AT,v,out:1,resp:.4,stay:1});void top.offsetWidth;top.style.transition="";top.classList.add("fs-fly");
  requestAnimationFrame(()=>under.classList.add("clear"));
  dispatchEvent(new Event("fs-swipe"));
  setTimeout(()=>{o.commit(dir);fsRender(id)},320)}
/* the same move without a finger (tapping the edges below, or a button) */
function fsGo(id,dir){const o=FS[id],host=fsHost(id);if(!o||!host)return false;const h=o.get(dir);if(!h)return false;
  fsFly(id,dir,host.firstElementChild,fsUnder(host,h));return true}
/* redraw a stack; when the new card is taller or shorter (a month of six weeks after one of five, the month folded to a
   week), its height follows from the old one instead of jumping (growFrom) */
function fsRender(id){const o=FS[id],host=fsHost(id);if(!o||!host)return;const h0=host.offsetHeight,t=document.createElement("div");t.innerHTML=o.render();const n=t.firstElementChild;host.replaceWith(n);fsBind(id,o);if(typeof growFrom==="function")growFrom(n,h0)}
/* jump straight back (to today, to the latest): redraw, and the new card settles in */
function fsReset(id){fsRender(id);const c=document.querySelector('.fstack[data-fs="'+id+'"] .fs-top');if(typeof SFX!=="undefined")SFX.tap();
  if(c){c.classList.add("fs-in");requestAnimationFrame(()=>requestAnimationFrame(()=>c.classList.remove("fs-in")))}}
