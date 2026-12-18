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
  const main=at(to)!=null?{z:m.zh,e:m.en||m.zh,u:m.unit==="秒"?1:0,v:at(to),w:at(ymdAdd(from,-1))}:null;
  /* new bests: a move's best set this week above every set of it before */
  const mv={};(typeof knownMoves==="function"?knownMoves():[]).forEach(x=>mv[x.id]=x);const pr=[];
  Object.keys(typeof moveSetCounts==="function"?moveSetCounts():{}).forEach(id=>{const x=mv[id];if(!x||id===m.id||x.unit==="分钟")return;
    let b=0,w=0;setsOfMove(id).forEach(([d,v])=>{if(inW(d,from,to))b=Math.max(b,v);else if(d<from)w=Math.max(w,v)});
    if(w>0&&b>w)pr.push({z:x.name,e:x.en||x.name,u:x.unit==="秒"?1:0,v:b,w})});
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
/* ---------- the waist against the calories: the fat lost by the calorie count should show on the waist, roughly
   1 cm for every kg. Checked with the weekly letter over the last 28 days (to yesterday): at least 20 days logged
   and 1.5 kg or more of fat by the calories, and the waist measured near both ends (the average of the week before
   the start's first week and of the last week). Less than 0.5 cm off the waist and a letter says the count is
   likely too kind (food logged short, a watch's burn too high, or the tape in another place). One letter in 28 days;
   the figures are kept in it. ---------- */
const WAIST_DAYS=28,WAIST_MIN_LOGGED=20,WAIST_MIN_KG=1.5,WAIST_MIN_CM=.5;
function waistCheck(){if(typeof inboxAdd!=="function"||typeof state==="undefined")return;
  const to=ymdAdd(today(),-1),from=ymdAdd(to,-(WAIST_DAYS-1));
  const g=gapSeries().filter(p=>inW(p.date,from,to));if(g.length<WAIST_MIN_LOGGED)return;
  const kg=g.reduce((a,p)=>a+p.y,0)/7700;if(kg<WAIST_MIN_KG)return;
  const w=series("waist"),avg=(a,b)=>{const v=w.filter(p=>inW(p.date,a,b)).map(p=>p.y);return v.length?v.reduce((x,y)=>x+y,0)/v.length:null};
  const a=avg(ymdAdd(from,-7),ymdAdd(from,6)),b=avg(ymdAdd(to,-6),to);if(a==null||b==null||a-b>=WAIST_MIN_CM)return;
  const L=typeof inboxList==="function"?inboxList():[];if(L.some&&L.some(m=>m.k==="waist"&&m.to>ymdAdd(to,-WAIST_DAYS)))return;
  inboxAdd({id:"waist:"+to,k:"waist",from,to,kg:Math.round(kg*100)/100,a:Math.round(a*10)/10,b:Math.round(b*10)/10})}
window.INBOX_KINDS.waist={
  icon:()=>ICON.target,
  preview:m=>T("热量算出减了 "+m.kg+" kg 脂肪，腰围 "+m.a+" → "+m.b+" cm","The calories say "+m.kg+" kg of fat; waist "+m.a+" → "+m.b+" cm"),
  title:m=>T("腰围没跟上热量","The waist didn't follow the calories"),
  body:m=>'<div class="setlist">'+row(T("按热量算的减脂 · "+md(m.from)+"–"+md(m.to),"Fat by the calories · "+mdEn(m.from)+"–"+mdEn(m.to)),m.kg+' <small class="muted">kg</small>')
    +row(T("腰围","Waist"),m.a+" → "+m.b+' <small class="muted">cm</small>')+'</div>'
    +'<p>'+T("真减掉这么多脂肪，腰围一般会小差不多同样多的厘米（每减 1 kg 约小 1 cm）。腰围几乎没动，多半是热量算得太乐观：","Losing that much fat usually takes about as many centimetres off the waist (roughly 1 cm per kg). With the waist barely moving, the count is most likely too kind:")+'</p>'
    +'<p>'+T("· 吃的记少了：油、酱、饮料、零食最容易漏<br>· 手表把消耗算多了：手表算的消耗常常偏高 20% 以上<br>· 量腰的位置或时间不一样：每次早上空腹、在肚脐那一圈量","· Food logged short: oil, sauces, drinks and snacks slip by most<br>· The watch counts too much burn: watches often overshoot by 20% or more<br>· The tape went elsewhere: measure each time in the morning before eating, round the navel")+'</p>'
    +'<p class="muted">'+T("出处：Han 等《减重时腰围的减少和心血管获益》（International Journal of Obesity，1997）。只是估算，不是医疗建议。","Source: Han et al., Waist circumference reduction and cardiovascular benefits during weight loss in women (International Journal of Obesity, 1997). An estimate, not medical advice.")+'</p>'};
document.addEventListener("DOMContentLoaded",()=>setTimeout(()=>{weekCheck();waistCheck()},1500));
document.addEventListener("visibilitychange",()=>{if(!document.hidden){weekCheck();waistCheck()}});
})();
