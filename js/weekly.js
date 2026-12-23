/* ---------- the weekly letter: last week (Monday to Sunday) in a few numbers, in the inbox ----------
   Written the first time the app opens in a new week, once (its id is the Monday), only if last week has anything in
   it. The figures are worked out then and kept in the letter, so it reads the same later: sessions and sets, the days
   trained, the main exercise's best then and a week before, every move whose best set went up (the main one apart),
   the calorie balance over the days logged, the days protein reached the target, and the average HRV against the
   week before. */
(function(){
const d2=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const inW=(d,a,b)=>!!d&&d>=a&&d<=b;
function weekFigures(from,to){const days=new Set();let n=0,sets=0;
  Object.values(state.sessions).forEach(s=>{if(!s||!s.done||!inW(s.date,from,to))return;n++;days.add(s.date);
    Object.values(s.sets||{}).forEach(a=>(a||[]).forEach(x=>{if(x&&x.d)sets++}));(s.xs||[]).forEach(it=>(it.sets||[]).forEach(x=>{if(x&&x.d)sets++}))});
  Object.values(state.dayx||{}).forEach(x=>{if(!x||!inW(x.date,from,to))return;let k=0;(x.xs||[]).forEach(it=>(it.sets||[]).forEach(z=>{if(z&&z.d)k++}));if(k){sets+=k;days.add(x.date)}});
  /* the main exercise: its personal best at the end of the week and at the end of the week before */
  const ms=mainSeries(),at=d=>{let v=null;ms.forEach(p=>{if(p.date<=d)v=p.y});return v},m=mainEx();
  const main=at(to)!=null?{z:mvAka(m.id)||m.zh,e:mvAka(m.id)||m.en||m.zh,u:m.unit==="秒"?1:0,v:at(to),w:at(ymdAdd(from,-1))}:null;
  /* new bests: a move's best set this week above every set of it before */
  const mv={};(typeof knownMoves==="function"?knownMoves():[]).forEach(x=>mv[x.id]=x);const pr=[];
  Object.keys(typeof moveSetCounts==="function"?moveSetCounts():{}).forEach(id=>{const x=mv[id];if(!x||id===m.id||x.unit==="分钟")return;
    let b=0,w=0;setsOfMove(id).forEach(([d,v])=>{if(inW(d,from,to))b=Math.max(b,v);else if(d<from)w=Math.max(w,v)});
    if(w>0&&b>w)pr.push({z:mvAka(id)||x.name,e:mvAka(id)||x.en||x.name,u:x.unit==="秒"?1:0,v:b,w})});
  const g=gapSeries().filter(p=>inW(p.date,from,to)),gap=g.length?{s:g.reduce((a,p)=>a+p.y,0),n:g.length}:null;
  const pp=protSeries().filter(p=>inW(p.date,from,to)),prot=pp.length?{ok:pp.filter(p=>p.y>=Math.round(proteinNeed(p.date)||0)).length,n:pp.length}:null;
  const hv=(a,b)=>{const v=series("hrv").filter(p=>inW(p.date,a,b)).map(p=>p.y);return v.length?Math.round(v.reduce((x,y)=>x+y,0)/v.length):null};
  const ha=hv(from,to),hrv=ha!=null?{a:ha,b:hv(ymdAdd(from,-7),ymdAdd(from,-1))}:null;
  return {n,days:days.size,sets,main,pr,gap,prot,hrv}}
function weekCheck(){if(typeof inboxAdd!=="function"||typeof state==="undefined")return;
  const mon=weekStart(new Date()),from=d2(new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()-7)),to=ymdAdd(from,6);
  const f=weekFigures(from,to);if(!f.n&&!f.sets&&!f.gap&&!f.prot)return;
  inboxAdd(Object.assign({id:"week:"+from,k:"week",from,to},f))}
const md=d=>{const o=dateObj(d);return (o.getMonth()+1)+"."+o.getDate()},mdEn=d=>{const o=dateObj(d);return MON_EN[o.getMonth()]+" "+o.getDate()};
const row=(k,v)=>'<div class="row"><span class="sp">'+k+'</span><b class="n">'+v+'</b></div>';
const arrow=(v,w,up)=>w==null||v===w?'':' <small class="'+((v>w)===up?'u-c-good':'u-c-bad')+'">'+(v>w?'↑':'↓')+fmt(Math.abs(v-w))+'</small>';
const unitOf=x=>x.u?T(" 秒"," s"):"";
window.INBOX_KINDS=window.INBOX_KINDS||{};
window.INBOX_KINDS.week={
  icon:()=>ICON.trophy,
  preview:m=>T("练了 "+m.n+" 次 · "+m.sets+" 组","Trained "+m.n+"× · "+m.sets+" sets")+(m.pr&&m.pr.length?T(" · "+m.pr.length+" 项新纪录"," · "+m.pr.length+" new best"+(m.pr.length>1?"s":"")):"")+(m.gap?T(" · 缺口 "," · deficit ")+fmt(Math.abs(m.gap.s))+" kcal":""),
  title:m=>T("上周小结 "+md(m.from)+"–"+md(m.to),"Last week · "+mdEn(m.from)+"–"+mdEn(m.to)),
  body:m=>{let h='<div class="setlist">'+row(T("训练","Training"),T(m.n+" 次 · "+m.sets+" 组",m.n+" session"+(m.n===1?"":"s")+" · "+m.sets+" sets"))
      +(m.days!==m.n?row(T("练了几天","Days trained"),T(m.days+" 日",m.days+" day"+(m.days===1?"":"s"))):"");
    if(m.main)h+=row(esc(T(m.main.z,m.main.e)),fmt(m.main.v)+unitOf(m.main)+arrow(m.main.v,m.main.w,true));
    if(m.gap)h+=row(T("热量缺口 · "+m.gap.n+" 日","Calorie balance · "+m.gap.n+" day"+(m.gap.n===1?"":"s")),'<span class="'+(m.gap.s>=0?'u-c-good':'u-c-bad')+'">'+fmt(Math.abs(m.gap.s))+'</span> <small class="muted">kcal</small>');
    if(m.prot)h+=row(T("蛋白质达标","Protein on target"),T(m.prot.ok+" / "+m.prot.n+" 日",m.prot.ok+" of "+m.prot.n+" days"));
    if(m.hrv)h+=row("HRV",m.hrv.a+' <small class="muted">ms</small>'+arrow(m.hrv.a,m.hrv.b,true));
    h+='</div>';
    if(m.pr&&m.pr.length)h+='<p><b>'+T("新纪录","New bests")+'</b></p><div class="setlist">'+m.pr.map(x=>row(esc(T(x.z,x.e)),fmt(x.w)+" → "+fmt(x.v)+unitOf(x))).join("")+'</div>';
    return h}};
/* ---------- stuck at a few: a move counted in reps, no weight on it, whose best set has been 5 or fewer and no better
   over its last 4 days (10 days or more apart, the last within 2 weeks) gets one letter, once: spread it over the day.
   The wording is js/infodata.js "few" ---------- */
const FEW=5,FEW_DAYS=4;
function fewCheck(){if(typeof inboxAdd!=="function"||typeof state==="undefined")return;const mv={},t=today();
  engRefAll().forEach(p=>p.ex.forEach(e=>{if(e.unit!=="个"||e.id==="ecc")return;const m=mv[e.id]=mv[e.id]||{e};if(e.kg)m.kg=1}));
  for(const id in mv){const m=mv[id];if(m.kg)continue;const by={};setsOfMove(id).forEach(([d,v])=>{by[d]=Math.max(by[d]||0,v)});
    const ds=Object.keys(by).sort();if(ds.length<FEW_DAYS||ds.some(d=>by[d]>FEW))continue;
    const l=ds.slice(-FEW_DAYS),a=l[0],z=l[l.length-1],n=by[a];
    if(!n||z<ymdAdd(t,-14)||a>ymdAdd(z,-10)||l.some(d=>by[d]>n))continue;
    const best=Math.max(...l.map(d=>by[d]));inboxAdd({id:"few:"+id,k:"few",z:mvAka(id)||engBase(m.e),e:mvAka(id)||engBaseEn(m.e),n:best})}}
window.INBOX_KINDS.few={icon:()=>ICON.dumbbell,title:m=>esc(T(m.z+"卡在 "+m.n+" 个了？",m.e+": stuck at "+m.n+"?")),preview:()=>T("把量拆到一整天试试","Try spreading it over the day"),
  body:m=>infoHtml("few",{name:esc(T(m.z,m.e)),n:m.n,k:m.n>2?"1–2":"1"})};
const letters=()=>{weekCheck();fewCheck()};
document.addEventListener("DOMContentLoaded",()=>setTimeout(letters,1500));
document.addEventListener("visibilitychange",()=>{if(!document.hidden)letters()});
})();
