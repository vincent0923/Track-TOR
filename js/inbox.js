/* The in-app inbox: small letters about something the app did on its own, for whoever wants to know why. Nothing pops
   up: the person key in the header wears the number unread (gone once they're read), and Settings keeps the
   letters to read again. Each letter is stored as data (its kind and figures, in tracktor-p1-inbox, this phone only,
   the newest 30 for 60 days) and written out when opened, so it follows the language.
   Kinds: "stale" — a session left half done was put away at 4 am (js/p1.js heroCloseStale); "plan" — the engine
   changed days not yet trained (js/engine.js engPlanAll): for each day, each move's old and new sets × target and why;
   "week" — last week in numbers, "few" — a move stuck at 5 reps or fewer (js/weekly.js); "goal" — a goal ring moved up a 2% step (js/p1fx.js milestone); "gnext" — a goal reached 12 hours ago and still not answered (js/goalnext.js); "upd" — a new App to install (js/appupdate.js). */
(function(){
const KEY="tracktor-p1-inbox",KEEP=100,DAYS=400;
const load=()=>{try{const l=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(l)?l:[]}catch(e){return []}};
const save=l=>{try{localStorage.setItem(KEY,JSON.stringify(l))}catch(e){}};
/* kinds of letter no longer written (and not readable any more): left out */
const GONE=new Set(["waist"]);
function list(){const cut=Date.now()-DAYS*864e5;return load().filter(m=>m&&m.id&&m.t>cut&&!GONE.has(m.k)).sort((a,b)=>b.t-a.t).slice(0,KEEP)}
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
/* what changed in a move, each figure with its name, never "4 × 10" (docs/DESIGN.md): what stayed is there too, in grey */
function chRows(c){const o=c.from,n=c.to,row=(l,a,b)=>'<div class="row'+(a===b?' muted':'')+'"><span class="sp">'+l+'</span><b class="n">'+(a==null||a===b?b:a+' → '+b)+'</b></div>',
    x=o&&n&&!o.u===!n.u?o:null,amt=e=>e.t+(e.u?T(" 秒"," s"):T(" 个",""));
  if(!n)return row(T("这次","This time"),null,T("去掉","Left out"));
  return row(T("组数","Sets"),x&&x.s,n.s)+row(n.u?T("每组时间","Time a set"):T("每组个数","Reps a set"),x&&(x.t===n.t?amt(n):String(x.t)),amt(n))
    +(n.tp||x&&x.tp?row(T("速度","Speed"),x&&(x.tp?T("慢速","Slow"):T("正常","Normal")),n.tp?T("慢速","Slow"):T("正常","Normal")):'')}
function planBody(m){return (m.L||[]).map(x=>'<p>'+T('根据最近训练记录，下次“'+LAB(x)+'”内容已作以下调整：','From your latest training, the next “'+LAB(x)+'” has been adjusted:')+'</p>'
  +x.ch.map(c=>'<div class="card lch"><b>'+esc(T(c.z,c.e))+'</b><div class="setlist">'+chRows(c)+'</div></div>').join('')).join('')}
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
/* a list like any phone's mail: newest first, unread in bold with a dot; tap one to read it; both are pages (js/pages.js) */
function render(){const l=list();
  const m=openId&&l.find(x=>x.id===openId);
  if(m){openSheet('<div class="sh-h lhead"><h3>'+title(m)+'</h3></div>'
      +'<p class="ldate muted">'+whenFull(m.t)+'</p><div class="lbody">'+body(m)+'</div>',1);return}
  openSheet('<div class="sh-h"><h3>'+T("信箱","Inbox")+'</h3></div>'
    +(l.length?'<div class="inbox">'+l.map(m=>'<button class="letter'+(m.r?'':' new')+'" type="button" data-letter="'+m.id+'">'+icon(m)
      +'<span class="lmain"><span class="lt"><b>'+title(m)+'</b><small class="ld">'+when(m.t)+'</small></span><span class="lp">'+esc(preview(m))+'</span></span>'
      +'<i class="ldot" aria-label="'+(m.r?'':T("未读","Unread"))+'"></i></button>').join("")+'</div>'
     :'<div class="inbox empty" role="img" aria-label="'+T("没有信","No letters")+'">'+icon({k:""})+'</div>'),1)}
function open(){openId=null;render()}
function read(id){const l=load(),m=l.find(x=>x.id===id);if(m&&!m.r){m.r=1;save(l);paint()}}
window.inboxAdd=m=>{const l=load();if(l.some(x=>x.id===m.id))return;l.push(Object.assign({t:Date.now()},m));save(l.sort((a,b)=>b.t-a.t).slice(0,KEEP));paint()};
/* letters that no longer need opening */
window.inboxRead=f=>{const l=load(),x=l.filter(m=>!m.r&&f(m));if(!x.length)return;x.forEach(m=>m.r=1);save(l);paint()};
window.inboxOpen=open;window.inboxCount=()=>list().length;window.inboxUnread=unread;window.INBOX_ICON=ENV;
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-letter],[data-inday]");if(!t)return;
  if(t.dataset.inday){const d=t.dataset.inday;closeSheet(true);p1OpenDay(d);return}
  const id=t.dataset.letter;read(id);pgOpen(()=>{openId=id;render()})});
document.addEventListener("DOMContentLoaded",paint);addEventListener("storage",e=>{if(e.key===KEY)paint()});
})();
