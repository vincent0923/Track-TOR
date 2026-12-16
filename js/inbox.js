/* The in-app inbox: small letters about something the app did on its own, for whoever wants to know why. Nothing pops
   up: the person key in the header wears the number unread (gone once they're read), and Settings keeps the
   letters to read again. Each letter is stored as data (its kind and figures, in tracktor-p1-inbox, this phone only,
   the newest 30 for 60 days) and written out when opened, so it follows the language.
   Kinds: "stale" — a session left half done was put away at 4 am (js/p1.js heroCloseStale); "plan" — the engine
   changed days not yet trained (js/engine.js engPlanAll): for each day, each move's old and new sets × target and why;
   "week" — last week in numbers (js/weekly.js). */
(function(){
const KEY="tracktor-p1-inbox",KEEP=30,DAYS=60;
const load=()=>{try{const l=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(l)?l:[]}catch(e){return []}};
const save=l=>{try{localStorage.setItem(KEY,JSON.stringify(l))}catch(e){}};
function list(){const cut=Date.now()-DAYS*864e5;return load().filter(m=>m&&m.id&&m.t>cut).sort((a,b)=>b.t-a.t).slice(0,KEEP)}
const unread=()=>list().filter(m=>!m.r).length;
const ENV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg>';
/* other files add kinds of their own: window.INBOX_KINDS[k] = {icon(m), title(m), body(m)} ("week": js/weekly.js) */
const KX=m=>(window.INBOX_KINDS||{})[m.k];
const icon=m=>KX(m)?KX(m).icon(m):(m.k==="stale"||m.k==="plan")&&typeof ICON!=="undefined"?ICON.dumbbell:ENV;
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
function render(){const l=list(),host=document.getElementById("sheetBody");if(!host)return;
  host.innerHTML='<div class="sh-h"><h3>'+T("信箱","Inbox")+'</h3></div>'
    +'<div class="inbox">'+l.map(m=>'<div class="letter'+(m.r?'':' new')+(m.id===openId?' open':'')+'"><button class="opt" data-letter="'+m.id+'" aria-expanded="'+(m.id===openId)+'"><i class="lic">'+icon(m)+'</i><span class="sp">'+title(m)+'<small class="muted">'+dayLabel(new Date(m.t).getFullYear()+"-"+pad(new Date(m.t).getMonth()+1)+"-"+pad(new Date(m.t).getDate()))+'</small></span><i class="ldot" aria-hidden="true"></i></button>'
      +(m.id===openId?'<div class="lbody">'+body(m)+'</div>':'')+'</div>').join("")+'</div>'}
function open(){openId=null;const l=list(),f=l.find(m=>!m.r);if(f){openId=f.id;read(f.id)}openSheet("");render()}
function read(id){const l=load(),m=l.find(x=>x.id===id);if(m&&!m.r){m.r=1;save(l);paint()}}
window.inboxAdd=m=>{const l=load();if(l.some(x=>x.id===m.id))return;l.push(Object.assign({t:Date.now()},m));save(l.sort((a,b)=>b.t-a.t).slice(0,KEEP));paint()};
window.inboxOpen=open;window.inboxCount=()=>list().length;window.inboxUnread=unread;window.INBOX_ICON=ENV;
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-letter],[data-inday]");if(!t)return;
  if(t.dataset.inday){const d=t.dataset.inday;closeSheet(true);p1OpenDay(d);return}
  const id=t.dataset.letter;openId=openId===id?null:id;if(openId)read(id);if(typeof SFX!=="undefined")SFX.tap();render()});
document.addEventListener("DOMContentLoaded",paint);addEventListener("storage",e=>{if(e.key===KEY)paint()});
})();
