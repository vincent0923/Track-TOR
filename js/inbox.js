/* The in-app inbox: small letters about something the app did on its own, for whoever wants to know why. Nothing pops
   up: the person key in the header wears the number unread (gone once they're read), and Settings keeps the
   letters to read again. Each letter is stored as data (its kind and figures, in tracktor-p1-inbox, this phone only,
   the newest 30 for 60 days) and written out when opened, so it follows the language.
   Kinds: "stale" — a session left half done was put away at 4 am (js/p1.js heroCloseStale); "plan" — the engine
   changed days not yet trained (js/engine.js engPlanAll): for each day, each move's old and new sets × target and why;
   "week" — last week in numbers (js/weekly.js). */
(function(){
const KEY="tracktor-p1-inbox",KEEP=100,DAYS=400;
const load=()=>{try{const l=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(l)?l:[]}catch(e){return []}};
const save=l=>{try{localStorage.setItem(KEY,JSON.stringify(l))}catch(e){}};
function list(){const cut=Date.now()-DAYS*864e5;return load().filter(m=>m&&m.id&&m.t>cut).sort((a,b)=>b.t-a.t).slice(0,KEEP)}
const unread=()=>list().filter(m=>!m.r).length;
const ENV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg>';
/* other files add kinds of their own: window.INBOX_KINDS[k] = {icon(m), title(m), body(m)} ("week": js/weekly.js) */
const KX=m=>(window.INBOX_KINDS||{})[m.k];
/* the letter's mark: an envelope, with what it's about in a small disc on its corner (a dumbbell, a trophy…) */
const kindIcon=m=>KX(m)?KX(m).icon(m):typeof ICON==="undefined"?"":m.k==="plan"?ICON.sliders:ICON.dumbbell;
const icon=m=>'<i class="lic" aria-hidden="true">'+ENV+'<i class="lkind">'+kindIcon(m)+'</i></i>';
/* the one grey line under the title in the list */
function preview(m){if(KX(m)&&KX(m).preview)return KX(m).preview(m);
  if(m.k==="stale"){const o=dateObj(m.d);return T("练过的 "+m.n+" 组记成了 "+(o.getMonth()+1)+"."+o.getDate()+" 的加练",m.n+" set"+(m.n>1?"s":"")+" saved as extra practice on "+MON_EN[o.getMonth()]+" "+o.getDate())}
  if(m.k==="plan")return (m.L||[]).map(x=>LAB(x)).join(" · ");return ""}
/* when: the time today, then yesterday, a weekday this week, the date (with the year from another year) */
const WD=["日","一","二","三","四","五","六"],WD_EN=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const ymd0=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()),hm=d=>pad(d.getHours())+":"+pad(d.getMinutes());
function when(t){const d=new Date(t),s=ymd0(d),now=today();if(s===now)return hm(d);if(s===ymdAdd(now,-1))return T("昨天","Yesterday");
  if(s>ymdAdd(now,-7))return T("周"+WD[d.getDay()],WD_EN[d.getDay()]);
  const md=T((d.getMonth()+1)+"."+d.getDate(),MON_EN[d.getMonth()]+" "+d.getDate());return d.getFullYear()===new Date().getFullYear()?md:T(d.getFullYear()+"."+md,md+", "+d.getFullYear())}
const whenFull=t=>{const d=new Date(t);return T(d.getFullYear()+"."+(d.getMonth()+1)+"."+d.getDate()+" 周"+WD[d.getDay()]+" "+hm(d),WD_EN[d.getDay()]+", "+MON_EN[d.getMonth()]+" "+d.getDate()+", "+d.getFullYear()+" "+hm(d))};
function title(m){if(KX(m))return KX(m).title(m);if(m.k==="stale"){const n=LAB({kind:m.kind,day:m.day});return T(n+" 没练完",n+" unfinished")}
  if(m.k==="plan")return T("后面的训练调整了","Sessions ahead adjusted"); return ""}
const fmSet=x=>x.s+" × "+x.t+(x.u?T(" 秒"," s"):"")+(x.tp?" · "+T("慢速","slow"):"");
function planBody(m){return '<p>'+T('引擎按你最新的记录，重新排了后面还没练的训练：','The engine re-planned the sessions ahead from your latest records:')+'</p>'
  +m.L.map(x=>'<p><b>'+LAB(x)+'</b></p><div class="setlist">'+x.ch.map(c=>'<div class="row"><span class="sp">'+esc(T(c.z,c.e))+'</span><b class="n">'
    +(c.from?fmSet(c.from):'')+(c.from&&c.to?' → ':'')+(c.to?fmSet(c.to):(c.from?' → ':'')+T('去掉','dropped'))+'</b></div>'
    +(c.to&&(c.to.wz||c.to.we)?'<p class="muted" style="font-size:12px;margin:0 0 8px">'+esc(T(c.to.wz,c.to.we))+'</p>':!c.to&&c.wz?'<p class="muted" style="font-size:12px;margin:0 0 8px">'+esc(T(c.wz,c.we))+'</p>':'')).join('')+'</div>').join('')}
function body(m){if(KX(m))return KX(m).body(m);if(m.k==="plan")return planBody(m);if(m.k!=="stale")return "";const name=LAB({kind:m.kind,day:m.day}),o=dateObj(m.d),md=(o.getMonth()+1)+"."+o.getDate(),
    mdEn=MON_EN[o.getMonth()]+" "+o.getDate(),rel=dayLabel(m.d),when=rel===md?md:rel+"（"+md+"）",whenEn=rel===md?mdEn:rel+" ("+mdEn+")";
  return '<p>'+T(when+'你没有练完'+name+'，但记录不会丢：练过的 '+m.n+' 组都记下了，算作 '+md+' 的加练。',whenEn+" you didn't finish "+name+", but nothing is lost: the "+m.n+" set"+(m.n>1?"s":"")+" you did are saved as extra practice on "+mdEn+".")+'</p>'
    +'<div class="setlist"><button class="opt" data-inday="'+m.d+'">'+(typeof ICON!=="undefined"?ICON.dumbbell:'')+'<span class="sp">'+md+'</span>'+(typeof ICON!=="undefined"?ICON.right:'')+'</button></div>'
    +'<p>'+T('没练完的一次说明不了什么，所以这几组不算进训练引擎的参考，后面的训练照原来的记录排。','A session cut short says little, so these sets aren\'t used to plan what comes next.')
      +(m.free?'':T('你可以重新再练一次'+name+'。',' You can do '+name+' again whenever you like.'))+'</p>'}
/* no key of its own: while something is unread, the person key (Settings, where the inbox is) wears the number */
function paint(){const b=document.getElementById("meBtn");if(!b)return;const n=unread();let g=b.querySelector(".ibadge");
  if(!n){if(g)g.remove();b.setAttribute("aria-label",T("设定","Settings"));return}
  if(!g){g=document.createElement("b");g.className="ibadge";b.appendChild(g)}g.textContent=n>9?"9+":n;
  b.setAttribute("aria-label",T("设定","Settings")+" · "+T("信箱","Inbox")+" "+n)}
let openId=null;
/* a list like any phone's mail: newest first, unread in bold with a dot; tap one to read it, ‹ (or back) to the list */
function render(dir){const l=list(),host=document.getElementById("sheetBody");if(!host)return;
  /* a letter slides in from the right as it opens, the list back in from the left */
  const slide=()=>{if(dir&&!matchMedia("(prefers-reduced-motion: reduce)").matches)host.animate([{transform:"translateX("+dir*32+"px)",opacity:0},{transform:"none",opacity:1}],{duration:320,easing:"cubic-bezier(.22,1,.36,1)"})};
  const m=openId&&l.find(x=>x.id===openId);
  if(m){SHEET_UP=()=>{openId=null;if(typeof SFX!=="undefined")SFX.back();render(-1)};
    host.innerHTML='<div class="sh-h lhead"><button class="mini" type="button" data-lback aria-label="'+T("返回信箱","Back to inbox")+'">'+ICON.left+'</button><h3>'+title(m)+'</h3></div>'
      +'<p class="ldate muted">'+whenFull(m.t)+'</p><div class="lbody">'+body(m)+'</div>';slide();return}
  SHEET_UP=null;
  host.innerHTML='<div class="sh-h"><h3>'+T("信箱","Inbox")+'</h3></div>'
    +(l.length?'<div class="inbox">'+l.map(m=>'<button class="letter'+(m.r?'':' new')+'" type="button" data-letter="'+m.id+'">'+icon(m)
      +'<span class="lmain"><span class="lt"><b>'+title(m)+'</b><small class="ld">'+when(m.t)+'</small></span><span class="lp">'+esc(preview(m))+'</span></span>'
      +'<i class="ldot" aria-label="'+(m.r?'':T("未读","Unread"))+'"></i></button>').join("")+'</div>'
     :'<div class="inbox empty" role="img" aria-label="'+T("没有信","No letters")+'">'+icon({k:""})+'</div>');slide()}
function open(){openId=null;openSheet("");render()}
function read(id){const l=load(),m=l.find(x=>x.id===id);if(m&&!m.r){m.r=1;save(l);paint()}}
window.inboxAdd=m=>{const l=load();if(l.some(x=>x.id===m.id))return;l.push(Object.assign({t:Date.now()},m));save(l.sort((a,b)=>b.t-a.t).slice(0,KEEP));paint()};
window.inboxOpen=open;window.inboxCount=()=>list().length;window.inboxUnread=unread;window.INBOX_ICON=ENV;
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-letter],[data-inday]");if(!t)return;
  if(t.dataset.inday){const d=t.dataset.inday;closeSheet(true);p1OpenDay(d);return}
  openId=t.dataset.letter;read(openId);if(typeof SFX!=="undefined")SFX.open();if(typeof buzz==="function")buzz(6);render(1)});
document.addEventListener("click",e=>{if(!(e.target.closest&&e.target.closest("[data-lback]")))return;openId=null;if(typeof SFX!=="undefined")SFX.back();if(typeof buzz==="function")buzz(6);render(-1)});
/* in a letter, a swipe to the right follows the finger and lets go back to the list, like any phone's mail */
let sw=null;document.addEventListener("pointerdown",e=>{const h=document.getElementById("sheetBody");if(!openId||!h||!h.contains(e.target)||!h.querySelector(".lhead"))return;sw={x:e.clientX,y:e.clientY,h,on:0}},{passive:true});
document.addEventListener("pointermove",e=>{if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;
  if(!sw.on){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){sw=null;return}if(dx>10)sw.on=1;else return}
  const d=Math.max(0,dx);sw.d=d;sw.h.style.transform="translateX("+d+"px)";sw.h.style.opacity=String(1-Math.min(d/400,.5))},{passive:true});
const swEnd=()=>{if(!sw)return;const s=sw;sw=null;if(!s.on)return;s.h.style.transform=s.h.style.opacity="";
  if(s.d>80){openId=null;if(typeof SFX!=="undefined")SFX.back();if(typeof buzz==="function")buzz(6);render(-1)}
  else if(!matchMedia("(prefers-reduced-motion: reduce)").matches)s.h.animate([{transform:"translateX("+s.d+"px)"},{transform:"none"}],{duration:220,easing:"cubic-bezier(.22,1,.36,1)"})};
document.addEventListener("pointerup",swEnd);document.addEventListener("pointercancel",swEnd);
document.addEventListener("DOMContentLoaded",paint);addEventListener("storage",e=>{if(e.key===KEY)paint()});
})();
