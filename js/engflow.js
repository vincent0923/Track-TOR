/* What the i on the engine opens (window.engFlow): one sentence, and behind its arrow how it thinks, drawn: the last session as bars, one question, three roads, and what each asks; then the
   one thing it does by itself. As few words as the picture can do with; the reasoning and the sources (js/infodata.js
   "engine", "plan") stay behind the key at the bottom. Follows js/engine.js engAsks and engEase: change them together. */
(function(){
/* sets as bars, against the goal (dashed): a set short of it is hollow */
const bars=(v,goal,o)=>{o=o||{};const mx=o.max||10,h=x=>Math.round(x/mx*100);
  return '<span class="efb'+(o.c?' '+o.c:'')+'"><i class="efg" style="bottom:'+h(goal)+'%"></i>'+v.map(x=>'<i class="efs'+(x<(o.need||goal)?' efmiss':'')+'" style="height:'+h(x)+'%">'+(o.n?'<b>'+x+'</b>':'')+'</i>').join("")+'</span>'};
const wires=(d,c)=>'<svg class="efw" viewBox="0 0 300 24" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="'+(d?"M150 0V12M50 24V12H250V24M150 12V24":"M50 0V12H250V0M150 12V24")+'"/></svg>';
const tag=(t,c)=>'<span class="eft '+c+'">'+t+'</span>';
window.engFlow=function(){const down='<span class="efd" aria-hidden="true">'+ICON.chev+'</span>';
  const road=(c,pic,cap,out,t)=>'<div class="efr '+c+'">'+pic+'<span>'+cap+'</span>'+down+'<b>'+out+'</b>'+(t?'<span class="eftt">'+t.map(x=>tag(x,"")).join("")+'</span>':'')+'</div>';
  return '<div class="planlead efh"><div class="efh1">'+infoHtml("engine.short")+'</div><button class="mini more" type="button" data-efwhy aria-expanded="false" aria-label="'+T("它怎么想","How it thinks")+'">'+ICON.chev+'</button></div><div hidden><div class="efl">'
    +'<div class="efbox">'+bars([8,8,7,8],8,{n:1})+'<span>'+T("上次练的","Last time")+'</span></div>'+down
    +'<div class="efq">'+T("每组都做到了吗？","Did every set make it?")+'</div>'+wires(1)
    +'<div class="efrs">'
      +road("efup",bars([8,8,8],8),T("都做到了","All of them"),T("加一点","Add a bit"),[T("多 1 个","+1 rep"),T("多一组","+1 set"),T("放慢","Slower"),T("加重","Heavier")])
      +road("",bars([8,8,6],8),T("差一点","Nearly"),T("照旧","Same again"))
      +road("efdn",'<span class="ef2">'+bars([6,5],8)+bars([6,5],8)+'</span>',T("连着两次差很多","Far off, twice"),T("减一点","Ease off"),[T("少 1 个","−1 rep"),T("少一组","−1 set")])
    +'</div>'+wires(0)
    +'<div class="efbox efask"><span class="efyn"><i class="efy">'+ICON.check+'</i><i class="efn">'+CLOSE_ICON+'</i></span><b>'+T("先问你，点头才改","It asks; you decide")+'</b></div>'
    +'<h4>'+T("只有一件事它自己改","The one thing it changes itself")+'</h4>'
    +'<div class="efpk"><div class="efbox">'+bars([10,8,7,6],10,{n:1})+'<span>'+T("最好 10 个，撑不到每组","Best is 10, not every set")+'</span></div><span class="efrt" aria-hidden="true">'+ICON.chev+'</span>'
      +'<div class="efbox efup">'+bars([7,7,7,7],10,{n:1,need:1})+'<span>'+T("每组改 7 个，留点力气","7 each, some left in you")+'</span></div></div>'
    +'<button class="mini more" type="button" data-efwhy aria-expanded="false" aria-label="'+T("为什么、出处","Why, and the sources")+'">'+ICON.chev+'</button></div>'
    +'<div class="theory" hidden>'+infoHtml("engine")+infoHtml("plan")+'</div></div>'};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-efwhy]");if(!b)return;const x=b.closest(".efl,.efh").nextElementSibling;infoFlip(b,x);
  /* the text under the chart opens below the fold: bring its start up */
  if(!x.hidden&&b.closest(".efl"))setTimeout(()=>b.scrollIntoView({behavior:"smooth",block:"start"}),60)});
})();
