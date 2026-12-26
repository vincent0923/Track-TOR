/* A goal reached (its ring at 100%): the app asks at once for the next one, with three to pick from; left unanswered, a
   letter asks again 12 hours later (kind "gnext"). Asked once per goal: a new goal starts over, "keep it" ends it.
   This phone only: tracktor-p1-goalnext {ring: {raw: the goal as set, t: when it was asked, ok: answered, mail: letter sent}}.
   Goals reached are also kept in settings.gdone [[ring, goal, day]] (it comes along in backups), so the G for one stays
   when the goal is moved on (js/p1data.js coinBadges): one per ring a week at most, a whole unit apart */
(function(){
const KEY="tracktor-p1-goalnext",H12=12*36e5,INK={waist:"z",weight:"w",fat:"fat"},keyOf=k=>INK[k]||"p";
let L={};try{L=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(e){L={}}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(L))}catch(e){}};
const seen={},num=v=>+(+v).toFixed(2);
const near=(k,raw)=>(state.settings.gdone||[]).some(x=>x[0]===k&&Math.abs(x[1]-raw)<1);
window.goalKept=near;
function bank(k,raw,d,old){const l=state.settings.gdone||[];if(near(k,raw)||!old&&l.some(x=>x[0]===k&&x[2]>ymdAdd(d,-7)))return;state.settings.gdone=l.concat([[k,raw,d]]);lsSave()}
/* goals reached and moved on from before this was kept: their letters still say so */
function older(){if(L._old)return;L._old=1;keep();try{(JSON.parse(localStorage.getItem("tracktor-p1-inbox")||"[]")||[]).forEach(m=>{if(m.k==="goal"&&m.to>=100&&+m.tg&&m.u!=="%"){const d=new Date(m.t);bank(m.gk,+m.tg,d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()),true)}})}catch(e){}}
/* the next goals to pick from: whole steps on from where one is now, never under a healthy weight or waist */
function nexts(g){const st=state.settings,h=+st.h||0,c=+g.cur,down=g.k==="waist"||g.k==="weight"&&g.tg<g.start,fat=g.k==="fat",body=INK[g.k];
  const s=body?1:g.u===U("个")?(c<20?1:c<50?5:10):g.u===U("秒")?(c<60?5:15):/kg/.test(g.u)?2.5:/km/.test(g.u)?1:5;
  return [1,2,3].map(i=>down?Math.ceil(c-.5)-i:body?Math.floor(c+.5)+i:num((Math.floor(c/s)+i)*s)).map(v=>[v,fat&&g.u==="%"?fatKgOf(v):v]).filter(([v,raw])=>{if(!(raw>0))return false;if(!h)return true;
    if(g.k==="waist")return v/h>=.42;const low=18.5*h*h/1e4;if(g.k==="weight")return !down||v>=low;if(fat){const w=avg7(wtMerged()),b=w.length&&w[w.length-1].y;return !b||b-(raw-(gapAllTime()||{s:0}).s/7700)>=low}return true}).map(([v,raw])=>[v,+raw.toFixed(2)])}
const row=(at,t,ic)=>'<button class="opt" type="button" '+at+'><span class="sp n">'+t+'</span>'+(ic||'')+'</button>';
const facts=g=>'<div class="setlist"><div class="row"><span class="sp">'+T("现在","Now")+'</span><b class="n">'+g.cur+" "+g.u+'</b></div><div class="row"><span class="sp">'+T("目标","Goal")+'</span><b class="n">'+g.tg+" "+g.u+'</b></div></div>';
const picks=g=>'<div class="card setgrp" data-gk="'+esc(g.k)+'">'+nexts(g).map(([v,raw])=>row('data-gnext="'+raw+'"',v+" "+g.u)).join("")+row('data-gown',T("自己定","Set my own"),ICON.right)+row('data-gstay',T("先保持 ","Keep ")+g.tg+" "+g.u)+'</div>';
/* in a letter answered already: the goal as it is now */
const nowRow=(k,raw)=>{const g=seen[k];return g&&g.raw!==raw?'<div class="setlist"><div class="row"><span class="sp">'+T("新目标","New goal")+'</span><b class="n">'+g.tg+" "+g.u+'</b></div></div>':""};
/* asked when nothing else is open: not over a panel, a training session or the first seconds of syncing */
const busyNow=()=>document.hidden||performance.now()<6000||typeof run!=="undefined"&&run||PG.on||document.querySelector("body>.mask")||$("#sheet").classList.contains("on")||typeof arrEdit!=="undefined"&&arrEdit||tileEdit;
let tm=0;const waiting=()=>Object.values(seen).find(g=>g.hit&&L[g.k]&&L[g.k].raw===g.raw&&!L[g.k].t);
function ask(){tm=0;const g=waiting();if(!g)return;if(busyNow()){later(1500);return}L[g.k].t=Date.now();keep();
  const S=p1Sheet(goalName({gk:g.k,n:g.n,u:g.u})+T("达标了"," goal reached"),facts(g)+'<h4 class="sthead">'+T("定个新目标？","Set a new one?")+'</h4>'+picks(g),' ');S.m.classList.add("pick");S.m._gn=S}
const later=ms=>{if(!tm)tm=setTimeout(ask,ms)};
/* 12 hours without an answer: the letter, dated when it was due */
function mail(){Object.values(seen).forEach(g=>{const r=L[g.k];if(!r||!g.hit||r.raw!==g.raw||!r.t||r.ok||r.mail||Date.now()-r.t<H12)return;r.mail=1;keep();
  inboxAdd({id:"gnext:"+g.k+":"+g.raw,k:"gnext",gk:g.k,n:g.n,cur:g.cur,start:g.start,tg:g.tg,u:g.u,raw:g.raw,t:r.t+H12})})}
/* every ring as the goals card draws it (js/p1.js goalsHtml) */
window.goalSeen=(g,hit)=>{seen[g.k]={k:g.k,n:g.n,cur:g.cur,start:g.start,tg:g.tg,u:g.u,raw:g.raw,hit};if(!hit)return;const r=L[g.k];
  if(!r||r.raw!==g.raw){L[g.k]={raw:g.raw};keep()}
  setTimeout(()=>{bank(g.k,+state.settings[keyOf(g.k)]||0,today());mail();if(waiting())later(1800)},0)};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-gnext],[data-gown],[data-gstay]");if(!b)return;const box=b.closest("[data-gk]"),k=box.dataset.gk,m=b.closest(".mask"),S=m&&m._gn,r=L[k]&&Object.assign({},L[k]);SFX.tap();buzz(6);
  if(b.hasAttribute("data-gown")){if(S)S.close();setTimeout(()=>p1Open("goals"),S?260:0);return}
  if(b.hasAttribute("data-gstay")){if(L[k]){L[k].ok=1;keep()}}else{state.settings[keyOf(k)]=+b.dataset.gnext;lsSave();renderAll()}
  if(S)S.close();else growBox(box.parentNode,()=>{box.outerHTML=nowRow(k,r&&r.raw)});okTick()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){mail();if(waiting())later(1800)}});setInterval(mail,6e5);
/* the card was drawn before this file loaded, or another page is showing: the rings are worked out once more */
document.addEventListener("DOMContentLoaded",()=>setTimeout(()=>{older();goalsHtml()},1000));
window.INBOX_KINDS=window.INBOX_KINDS||{};
const live=m=>{const g=seen[m.gk];return g&&g.hit&&g.raw===m.raw&&!(L[m.gk]||{}).ok?g:null};
window.INBOX_KINDS.gnext={icon:()=>ICON.target||ICON.trophy,title:m=>goalName(m)+T("达标了，换个新目标？"," goal reached. A new one?"),
  preview:m=>m.cur+" "+m.u+T(" · 目标 "," · goal ")+m.tg+" "+m.u,
  body:m=>'<p>'+T("你定的"+goalName(m)+"目标已经做到了，恭喜！","You've reached the "+goalName(m).toLowerCase()+" goal you set. Well done!")+'</p>'+facts(m)
    +'<p>'+T("目标做到了，圆环就停在 100%，后面的进步看不出来。看看要不要换一个，想先稳住也很好。","Once a goal is reached its ring stays at 100% and further progress doesn't show. See if you'd like a new one; holding steady is fine too.")+'</p>'+(live(m)?picks(live(m)):nowRow(m.gk,m.raw))};
})();
