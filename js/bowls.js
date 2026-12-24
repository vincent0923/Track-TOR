/* The training days as five bowls (Settings › Training days): the moves by body part on the left (js/moves.js and the user's
   own, and those done lately), the bowls on the right; a move is dragged across, or tapped into the bowl picked (the arrow beside it fills up).
   A move already in a bowl is not added to it again; in the library it wears a tick with how many bowls hold it. Above the moves are the templates: whole days (saved ones, js/tpl.js, and the starting ones) dragged into a bowl the same way. As many bowls as hold
   something is the split; none is free training. Each bowl has its own switch for the engine (AI). Nothing
   changes until the page is saved (engine.js setDays).
   Also here: what the engine asks before the next session (askDay), and the free session beside the plan (freeGo). */
(function(){
const SPARK=ICON.ai;
const kgN=k=>String(+(+k).toFixed(1)),clean=e=>e.name.replace(/（.*）/,"");
const nm=e=>mvT(e.id,clean(e),(e.en||clean(e)).replace(/\s*\(.*\)/,""));
/* a move's numbers in one short line: 3×8 · 20 kg · slow */
function amount(e){return e.sets+"×"+e.target+(e.unit==="个"?"":" "+U(e.unit))+kgTxt(e)+(engTempo(e)?" · "+tpLab(engTempo(e)):"")}
window.moveAmount=amount;
const pure=e=>({id:e.id,name:clean(e),en:(e.en||clean(e)).replace(/\s*\(.*\)/,""),unit:e.unit,target:+e.target,sets:+e.sets,note:e.note||null,noteEn:e.noteEn||null,tempo:engTempo(e),kg:+e.kg||null});
const sig=ex=>JSON.stringify(ex.map(e=>[e.id,e.sets,e.target,e.kg||0,e.tempo||0]));
const entry=mv=>mv.id==="stretch"?pure(STRETCH_E):pure(moveEntry(mv));
const kgStep=(k,d)=>k>10||k===10&&d>0?2.5:1;

/* the arrow into the bowl picked: half faded, filling slowly with the bowl's colour, over and over; it never goes away */
const ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h17M13 5l7 7-7 7"/></svg>';
/* ---------- the page ---------- */
let openPart=null;
function openBowls(first,groups){const pl=state.settings.plan,free=!!(pl&&pl.id==="free"),trained=Object.values(state.sessions).some(s=>s&&s.done);
  const B=DAY_KINDS.map(k=>{const d=!free&&pl&&pl.days&&pl.days.find(x=>x.kind===k),on=d||!free&&(trained||typeof pl==="string")&&!(pl&&pl.days)&&planKinds().includes(k),n=on&&nextOf(k);if(!on)return {kind:k,zh:"",en:"",ai:true,ex:[]};
    const x=dayName(k),ex=((n&&n.ex)||(d&&d.ex)||[]).map(pure);return {kind:k,zh:x.zh,en:x.en||x.zh,ai:!(d&&d.ai===false),ex,tpl:d&&d.tpl,was:d?sig(ex):null}});
  let id=pl&&pl.days&&!free?pl.id:"custom";
  if(groups){const ms=knownMoves().filter(m=>m.unit!=="分钟");groups.forEach((g,i)=>{if(B[i])B[i].ex=ms.filter(m=>g.includes(freeGroup(m.id))).map(entry)})}
  let sel=Math.max(0,B.findIndex(b=>!b.ex.length));if(sel<0||B.some(b=>b.ex.length))sel=0;
  const S=p1Sheet(T("训练日","Training days"),'<div class="bwgrid" data-noswipe><div class="bwlib"></div><div class="bwcol"><button class="bwsc up" type="button" data-sc="-1" aria-label="'+T("往上","Up")+'">'+ICON.chev+'</button><div class="bwbowls"></div><button class="bwsc" type="button" data-sc="1" aria-label="'+T("往下","Down")+'">'+ICON.chev+'</button></div></div>','<span></span>');
  S.m.classList.add("bwpg");
  /* the header carries the page's keys: the i by the title, save at the right (lit once something changed) */
  S.m.querySelector(".pgt").insertAdjacentHTML("beforeend",'<button class="hwhy info" type="button" data-eng aria-label="'+T("训练引擎","Training engine")+'">'+ICON.info+'</button><button class="bwk bwsv" type="button" data-ok aria-label="'+T("保存","Save")+'">'+SAVE_ICON+'</button>');
  const now=()=>JSON.stringify(B.map(b=>[b.ex,b.zh,b.ai])),was0=now(),lit=()=>S.q("[data-ok]").classList.toggle("on",now()!==was0);
  const lib=S.q(".bwlib"),bow=S.q(".bwbowls"),grid=S.q(".bwgrid");
  const known=new Map(knownMoves().map(m=>[m.id,m])),gone=mvGone(),own=[...known.values()].filter(m=>!MOVE_OF[m.id]&&m.id!=="stretch"&&!gone.includes(m.id)).map(m=>({id:m.id,name:clean(m),en:(m.en||clean(m)).replace(/\s*\(.*\)/,""),unit:m.unit}));
  /* a move of one's own in a bowl is in the list too, trained or not */
  const ownAll=()=>{const h=new Set(own.map(m=>m.id));B.forEach(b=>b.ex.forEach(e=>{if(!MOVE_OF[e.id]&&e.id!=="stretch"&&!h.has(e.id)){h.add(e.id);own.push({id:e.id,name:e.name,en:e.en,unit:e.unit})}}));return own};
  /* done in the last two weeks, newest first, ten at most (also listed under their own part); no group when there are none */
  const lately=[...known.values()].filter(m=>m.date>ymdAdd(today(),-14)&&(MOVE_OF[m.id]||own.some(o=>o.id===m.id))).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,10).map(m=>m.id);
  const parts=()=>[["tpl",T("模板","Templates"),[]]].concat(lately.length?[["done",T("练过的","Done lately"),lately.map(mvOf)]]:[]).concat([["own",T("自定义","Custom"),ownAll()]]).concat(MOVE_PARTS.map(([p,z,e])=>[p,T(z,e),MOVE_LIB[p].map(([i])=>MOVE_OF[i]).concat(p==="core"?[STRETCH_E]:[]).filter(m=>!own.some(o=>nm(o)===nm(m)))]));
  if(openPart==null)openPart=first?"tpl":"chest";
  /* whole training days, ready to go into a bowl: the user's own templates (js/tpl.js) first, then the starting ones a day at a
     time, under what they are for (some cost G). A starting one takes the numbers of moves done before */
  const tplOf=k=>{if(k[0]==="t"){const t=TPL.byId(k.slice(2));return t&&{ex:t.ex,zh:t.zh?nameCap(t.zh):"",en:t.zh?nameCap(t.zh):"",tpl:t.id}}
    const [,id,n]=k.split(":"),x=PRESETS.find(p=>p.id===id).days[+n];return {zh:x.zh,en:x.en,ex:x.ex.map(q=>{const m=known.get(q.id);return m&&m.got&&m.got.length?Object.assign({},q,{sets:m.sets||q.sets,target:m.target||q.target,kg:m.kg,tempo:m.tempo}):q})}};
  const tplRow=(k,name,own,lock)=>{const ex=tplOf(k).ex.map(pure),g=sig(ex),is=!lock&&B.some(b=>b.ex.length&&sig(b.ex)===g);
    return '<div class="bwtr"><button class="bwt'+(lock?" lock":"")+'" type="button" '+(lock?'data-hold data-ps="'+lock+'"':'data-tl="'+k+'"')+'><span class="sp"><b>'+esc(name)+(is?' <i class="bwok" role="img" aria-label="'+T("已经在碗里","In a bowl")+'">'+ICON.check+'</i>':'')+'</b><small>'+esc(ex.filter(e=>e.unit!=="分钟").map(nm).join(T("、",", ")))+'</small></span>'+(lock?'':GRIP6)+'</button>'
      +(own?'<button class="bwx" type="button" data-tedit="'+own+'" aria-label="'+T("改这个模板","Edit this template")+'">'+ICON.pen+'</button>':'')+'</div>'};
  const tplHtml=()=>TPL.all().map(t=>tplRow("t:"+t.id,TPL.name(t),t.id)).join("")+PRESETS.map(p=>{const o=planOwned(p.id);
    return '<div class="bwsub"><span class="sp">'+T(p.zh.split("：")[0],p.en.split(":")[0])+'</span>'+(o?'':'<button class="pprice" type="button" data-hold data-ps="'+p.id+'" aria-label="'+T("长按：用 "+PLAN_G+" G 换","Hold: get it for "+PLAN_G+" G")+'">'+COIN+' '+PLAN_G+'</button>')+'</div>'+p.days.map((d,i)=>tplRow("p:"+p.id+":"+i,T(d.zh,d.en),"",o?"":p.id)).join("")}).join("");
  const mvOf=i=>i==="stretch"?STRETCH_E:own.find(m=>m.id===i)||MOVE_OF[i];
  const held=i=>B.filter(b=>b.ex.some(e=>e.id===i)).length,GRIP6='<i class="bwgr" aria-hidden="true">'+ICON.grip+'</i>';
  const paintLib=()=>{lit();lib.innerHTML=parts().map(([p,t,l])=>{const on=openPart===p;return '<div class="bwg" style="--pc:var(--p'+p+')"><button class="bwh" type="button" data-part="'+p+'" aria-expanded="'+on+'"><i class="bwi" aria-hidden="true">'+(p==="tpl"?ICON.template:PART_ICON[p])+'</i><span class="sp">'+t+'</span>'+ICON.chev+'</button>'
      +(on?'<div class="bwts">'+(p==="tpl"?tplHtml():"")+l.map(m=>{const n=held(m.id);return '<button class="bwt" type="button" data-t="'+esc(m.id)+'"><span class="sp">'+esc(nm(m))+'</span>'+(n?'<i class="bwin n" aria-label="'+T("在 "+n+" 个碗里","In "+n+(n>1?" bowls":" bowl"))+'">'+ICON.check+'<b>'+n+'</b></i>':'')+GRIP6+'</button>'}).join("")+(p==="own"?'<button class="bwt bwnew" type="button" data-new aria-label="'+T("新动作","A new move")+'">'+ICON.plus+'</button>':'')+'</div>':'')+'</div>'}).join("");fade(lib)};
  const air=new Set(),still=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dn=i=>{const b=B[i];return b.zh||b.en?T(b.zh||b.en,b.en||b.zh):T(dayLetter(i)+" 日","Day "+dayLetter(i))};
  const paint=(id,out)=>{paintLib();const y=bow.scrollTop,ys=[...bow.querySelectorAll(".bwl")].map(x=>x.scrollTop),hs=[...bow.children].map(x=>x.offsetHeight);
    bow.innerHTML=B.map((b,i)=>'<section class="bowl'+(i===sel?" sel":"")+(b.ex.length?"":" mt")+'" data-b="'+i+'" style="--kc:var(--k'+b.kind+')"><i class="bwar" aria-hidden="true">'+ARROW+'<i><i>'+ARROW+'</i></i></i><div class="bwhd"><button class="bwn" type="button" data-n="'+i+'"><i class="kd"></i><span>'+esc(dn(i))+'</span></button>'
      +(b.ex.length?'<button class="bwai" type="button" role="switch" data-ai="'+i+'" aria-checked="'+b.ai+'" aria-label="'+T("自适应引擎","Adaptive engine")+'"><span>'+SPARK+'AI</span></button>':'')+'</div>'
      +'<div class="bwl">'+b.ex.map((e,j)=>'<div class="bwm'+(air.has(b.kind+e.id)?" air":"")+'" data-m="'+i+':'+j+'"><button class="bwe" type="button"><b>'+esc(nm(e))+'</b><span class="n">'+amount(e)+'</span></button><button class="bwx" type="button" data-out aria-label="'+T("从这个碗里拿掉","Take it out of this bowl")+'">'+ICON.trash+'</button></div>').join("")+'</div></section>').join("");
    [...bow.children].forEach((x,i)=>{if(hs[i])x.style.flexBasis=hs[i]+"px"});bow.scrollTop=y;bow.querySelectorAll(".bwl").forEach((x,i)=>x.scrollTop=ys[i]||0);return settle(id,out||!hs.length)};
  /* the up / down keys show while there is more that way */
  const ends=()=>{const y=bow.scrollTop;grid.querySelectorAll(".bwsc").forEach(b=>b.classList.toggle("on",b.dataset.sc==="1"?y<bow.scrollHeight-bow.clientHeight-4:y>4));fade(bow)};bow.addEventListener("scroll",ends,{passive:true});
  /* a list fades out at the end that has more */
  function fade(l){l.classList.toggle("more",l.scrollHeight-l.clientHeight-l.scrollTop>8);l.classList.toggle("less",l.scrollTop>8)}lib.addEventListener("scroll",()=>fade(lib),{passive:true});bow.addEventListener("scroll",e=>{if(e.target!==bow)fade(e.target)},{passive:true,capture:true});
  /* the bowl picked opens up to show its moves, ten at most (then a bit of the next, fading), the others a third of the
     column each; heights and scrolling go together in one movement, to where the picked one shows whole. id: a move of
     its own to bring into view. PK, BT: the strips at the top and bottom where a bowl further that way fades out. Gives back that row's place on the screen once all has settled */
  const TEN=10,GAP=8,EDG=2,PK=28,BT=16;let mv=0;
  const settle=(id,now)=>{cancelAnimationFrame(mv);const xs=[...bow.children],H=bow.clientHeight,view=H-PK-BT,base=Math.max(132,(H-GAP-BT-2*GAP)/3),l=xs[sel].querySelector(".bwl"),rows=[...l.children],last=rows[Math.min(TEN,rows.length)-1];
    const h0=xs.map(x=>x.offsetHeight),h1=xs.map((x,i)=>i!==sel||!last?base:Math.min(Math.max(base,view),Math.max(base,last.offsetTop+last.offsetHeight+(rows.length>TEN?28:12)+EDG))),top=[];h1.reduce((a,h,i)=>{top[i]=a;return a+h+GAP},0);
    const max=Math.max(0,top[xs.length-1]+h1[xs.length-1]+2*GAP-H),to=t=>Math.min(Math.max(0,t+GAP-PK),max),y0=bow.scrollTop,ok=top.slice(0,sel+1).map(to).filter(t=>top[sel]+h1[sel]+GAP<=t+H-(t<max?BT:GAP)+1),y1=(ok.length?ok:[to(top[sel])]).reduce((a,t)=>Math.abs(t-y0)<Math.abs(a-y0)?t:a);
    const lh=h1[sel]-EDG-l.offsetTop,end=rows[rows.length-1],lmax=end?Math.max(0,end.offsetTop+end.offsetHeight-l.offsetTop+12-lh):0,el=id&&rows[B[sel].ex.findIndex(e=>e.id===id)],s0=l.scrollTop;let s1=Math.min(s0,lmax);
    if(el){const t=el.offsetTop-l.offsetTop,pad=el===end?12:32;if(t+el.offsetHeight+pad>s1+lh)s1=t+el.offsetHeight+pad-lh;if(t<s1)s1=t;s1=Math.max(0,Math.min(s1,lmax))}
    const put=k=>{xs.forEach((x,i)=>x.style.flexBasis=h0[i]+(h1[i]-h0[i])*k+"px");bow.scrollTop=y0+(y1-y0)*k;l.scrollTop=s0+(s1-s0)*k;bow.querySelectorAll(".bwl").forEach(fade)};
    const done=()=>{put(1);bow.classList.remove("mv");ends()};bow.classList.add("mv");
    if(now||still())done();else{const t0=performance.now(),go=t=>{const q=Math.min(1,Math.max(0,(t-t0)/340));if(q===1)return done();put(1-Math.pow(1-q,3));mv=requestAnimationFrame(go)};mv=requestAnimationFrame(go)}
    if(el){const w=bow.getBoundingClientRect(),b=xs[sel].getBoundingClientRect();return {x:l.getBoundingClientRect().left+8,y:w.top+GAP-y1+top[sel]+1+el.offsetTop-s1,w:b.width}}};
  new ResizeObserver(()=>{settle(null,true);fade(lib)}).observe(bow);
  const mark=i=>{sel=i;bow.querySelectorAll(".bowl").forEach((x,k)=>x.classList.toggle("sel",k===i))},pick=i=>{mark(i);settle()};
  /* a move put into bowl i. from: where it comes from ({r: its place on the screen, el: how it looked}): a copy of it flies
     over to its row, which stays empty until it's there; the bowl opens and slides to that row meanwhile (settle) */
  const land=(i,id,from)=>{mark(i);const key=B[i].kind+id,go=from&&!air.has(key)&&!still();if(go)air.add(key);const to=paint(id);
    const row=()=>bow.querySelector('[data-m="'+i+':'+B[i].ex.findIndex(e=>e.id===id)+'"]'),hit=()=>{const x=row();if(x)x.classList.add("bwland");SFX.land();buzz(12)};
    if(!go||!to)return hit();
    const g=from.el;g.className="bwghost card";["data-m","data-t","data-tl"].forEach(k=>g.removeAttribute(k));g.style.width=from.r.width+"px";document.body.appendChild(g);buzz(6);
    const at=(x,y,s)=>"translate("+x+"px,"+y+"px) scale("+s+")",x0=from.r.left,y0=from.r.top,x1=to.x-4,y1=to.y;g.style.transformOrigin="0 0";
    const end=()=>{g.remove();air.delete(key);const x=row();if(x)x.classList.remove("air");if(S.m.isConnected)hit()};
    g.animate([{transform:at(x0,y0,1),easing:"ease-out"},{transform:at(x0+(x1-x0)*.08,y0-8,1.06),offset:.22,easing:"cubic-bezier(.5,0,.2,1)"},{transform:at(x1,y1,.96)}],{duration:620,fill:"forwards"}).finished.then(end,end)};
  /* a template into bowl i: its moves instead of what was there, and its name when it has one */
  const fill=(i,k,from)=>{const x=tplOf(k),b=B[i];if(!x||!x.ex.length)return;b.ex=x.ex.map(pure);if(x.zh){b.zh=x.zh;b.en=x.en}if(x.tpl)b.tpl=x.tpl;else delete b.tpl;land(i,b.ex[0].id,from)};
  const copyOf=el=>({r:el.getBoundingClientRect(),el:el.cloneNode(true)});
  /* one a bowl already has stays as it is (its row lights up); j: the place it was dropped at */
  const put=(i,e,j,from)=>{const x=B[i].ex,has=x.some(q=>q.id===e.id);if(!has)x.splice(j==null?x.length:j,0,e);land(i,e.id,has?null:from)};
  paint();S.m._sig=pgSig(S.m);

  /* dragging: sideways takes the move along (up and down still scrolls the lists), by its six dots any way does; a line
     shows where it lands, also in its own bowl; from a bowl back to the left takes it out. The bowls scroll only while the
     finger is close to the top or bottom of the screen */
  let d=null;const at=(x,y)=>{const el=document.elementFromPoint(x,y);return {b:el&&el.closest(".bowl"),l:el&&el.closest(".bwlib")}};
  const stop=()=>{if(!d)return;cancelAnimationFrame(d.raf);if(d.g)d.g.remove();d.t.classList.remove("lift");bow.classList.remove("drag");grid.querySelectorAll(".over,.ins,.inb").forEach(x=>x.classList.remove("over","ins","inb"));d=null};
  const EDGE=72,slot=(b,y)=>{const r=[...b.querySelectorAll(".bwm")];let j=r.findIndex(x=>{const q=x.getBoundingClientRect();return y<q.top+q.height/2});return {j:j<0?r.length:j,r}};
  const tick=()=>{if(!d||!d.g)return;const h=innerHeight,k=d.y>h-EDGE?d.y-h+EDGE:d.y<EDGE?d.y-EDGE:0;if(k)bow.scrollTop+=Math.sign(k)*Math.min(12,2+Math.abs(k)/6);
    const o=at(d.x,d.y).b;if(o!==d.o){if(d.o)d.o.classList.remove("over");if(o){o.classList.add("over");buzz(6)}d.o=o}
    const s=o&&!d.t.dataset.tl&&slot(o,d.y),el=s&&s.r.length?s.r[s.j]||s.r[s.j-1]:null,c=s&&s.j<s.r.length?"ins":"inb";if(el!==d.el||c!==d.ec){if(d.el)d.el.classList.remove("ins","inb");if(el)el.classList.add(c);d.el=el;d.ec=c}d.raf=requestAnimationFrame(tick)};
  grid.addEventListener("pointerdown",e=>{const t=e.target.closest(".bwt:not(.bwnew,.lock),.bwm");if(!t||e.button)return;stop();d={t,gr:!!e.target.closest(".bwgr"),x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,p:e.pointerId}});
  grid.addEventListener("pointermove",e=>{if(!d||e.pointerId!==d.p)return;d.x=e.clientX;d.y=e.clientY;
    if(!d.g){const dx=Math.abs(d.x-d.x0),dy=Math.abs(d.y-d.y0);if(e.pointerType==="mouse"||d.gr?dx+dy<8:dx<8||dx<dy)return;const r=d.t.getBoundingClientRect();d.g=d.t.cloneNode(true);d.g.className="bwghost card";d.g.removeAttribute("data-m");d.g.removeAttribute("data-t");d.g.removeAttribute("data-tl");d.g.style.width=r.width+"px";document.body.appendChild(d.g);bow.classList.add("drag");d.ox=d.x0-r.left;d.oy=d.y0-r.top;if(d.t.dataset.m)d.t.classList.add("lift");buzz(8);try{d.t.setPointerCapture(d.p)}catch(_){}d.raf=requestAnimationFrame(tick)}
    d.g.style.transform="translate("+(d.x-d.ox)+"px,"+(d.y-d.oy)+"px) scale(1.04)"});
  grid.addEventListener("touchmove",e=>{if(d&&d.g&&e.cancelable)e.preventDefault()},{passive:false});
  grid.addEventListener("pointercancel",stop);
  grid.addEventListener("pointerup",()=>{if(!d)return;if(!d.g){d=null;return}const o=at(d.x,d.y),t=d.t,y=d.y,i=o.b?+o.b.dataset.b:-1,to=i>=0?slot(o.b,y).j:0,from=copyOf(d.g);stop();fsEatClick();
    if(t.dataset.tl){if(i>=0)fill(i,t.dataset.tl,from);return}
    if(t.dataset.t){if(i>=0)put(i,entry(mvOf(t.dataset.t)),to,from);return}
    const [bi,j]=t.dataset.m.split(":").map(Number);if(i<0&&!o.l)return;if(i>=0&&i!==bi&&B[i].ex.some(q=>q.id===B[bi].ex[j].id)){land(i,B[bi].ex[j].id);return}
    const e=B[bi].ex.splice(j,1)[0];if(i>=0)put(i,e,i===bi&&to>j?to-1:to,from);else{paint();SFX.tap();buzz([10,30,10])}});

  S.m.addEventListener("click",e=>{const c=k=>e.target.closest("["+k+"]");let b;
    if((b=c("data-part"))){const p=b.dataset.part,y=b.getBoundingClientRect().top;openPart=openPart===p?"":p;paintLib();
      /* the group above folds away: the heading tapped stays under the finger, or shows at the top */
      const h=lib.querySelector('[data-part="'+p+'"]');lib.scrollTop+=h.getBoundingClientRect().top-y;SFX.tap();return}
    if(c("data-new")){movePick(new Set(own.map(m=>m.id)),mv=>{if(!MOVE_OF[mv.id]&&!own.some(m=>m.id===mv.id)){own.push({id:mv.id,name:mv.name,en:mv.en,unit:mv.unit})}put(sel,entry(mv))});return}
    /* a template tapped goes into the bowl picked while that is empty, else into the first empty one: only a drag puts it over moves already there */
    if((b=c("data-tl"))){const i=B[sel].ex.length?B.findIndex(x=>!x.ex.length):sel;fill(i<0?sel:i,b.dataset.tl,copyOf(b));return}
    if((b=c("data-tedit"))){const id=b.dataset.tedit;TPL.edit(TPL.byId(id),false,t=>{B.forEach(x=>{if(x.tpl!==id)return;if(t)x.ex=t.ex.map(pure);else delete x.tpl});paint()});return}
    if((b=c("data-ps"))){const p=PRESETS.find(x=>x.id===b.dataset.ps),n=PLAN_G-coinTotal();if(n>0){toast(T("还差 "+n+" G","You need "+n+" more G"));return}
      state.settings.buys=(state.settings.buys||[]).concat([{id:"plan:"+p.id,g:PLAN_G,d:today()}]);lsSave();paintLib();celebrate(6,1,{t:T("换到了「"+p.zh+"」","You got "+p.en),s:"−"+PLAN_G+" G"});return}
    if((b=c("data-t"))){put(sel,entry(mvOf(b.dataset.t)),null,copyOf(b));return}
    if((b=c("data-ai"))){const i=+b.dataset.ai;B[i].ai=!B[i].ai;b.setAttribute("aria-checked",B[i].ai);lit();SFX.tap();buzz(8);return}
    if((b=c("data-n"))){pick(+b.dataset.n);nameEdit(+b.dataset.n);return}
    if((b=c("data-sc"))){const y=bow.scrollTop,t=[...bow.children].map(x=>Math.max(0,x.offsetTop-bow.firstChild.offsetTop+GAP-PK));bow.scrollTo({top:b.dataset.sc==="1"?t.find(v=>v>y+4):t.reverse().find(v=>v<y-4)||0,behavior:"smooth"});SFX.tap();return}
    if((b=c("data-out"))){const [i,j]=b.closest("[data-m]").dataset.m.split(":").map(Number);B[i].ex.splice(j,1);mark(i);paint();SFX.tap();buzz([10,30,10]);return}
    if((b=c("data-m"))){const [i,j]=b.dataset.m.split(":").map(Number);if(i!==sel){pick(i);SFX.tap();return}settle();const e=B[i].ex[j];moveEdit(e,paint,()=>{B[i].ex.splice(j,1);paint()},{all:()=>parts().flatMap(p=>p[2]),has:id=>B[i].ex.some(x=>x!==e&&x.id===id)});return}
    if((b=c("data-b"))){pick(+b.dataset.b);SFX.tap();return}
    if(c("data-eng")){SFX.tap();p1Sheet(T("训练引擎","Training engine"),engFlow(),'<span></span>');return}
    if(c("data-ok"))save()});
  function nameEdit(i){const b=B[i],D=p1Sheet(dn(i),'<label class="flabel">'+T("名字","Name")+'<input data-bn maxlength="12" value="'+esc(b.zh||b.en?dn(i):"")+'" placeholder="'+esc(T(dayLetter(i)+" 日","Day "+dayLetter(i)))+'"></label>',
      b.ex.length?'<button class="btn ghost recsave" type="button" data-hold data-emp aria-label="'+T("倒空（长按）","Empty it (hold)")+'">'+ICON.trash+'</button>':'<span></span>');
    D.q("[data-bn]").addEventListener("input",e=>{const v=nameCap(e.target.value.trim());if(!v){b.zh=b.en=""}else if(LANG==="en"){b.en=v;b.zh=b.zh||v}else{b.zh=v;if(!b.en||/^Day [A-E]$/.test(b.en))b.en=v}paint()});
    const x=D.q("[data-emp]");if(x)x.addEventListener("click",()=>{b.ex=[];delete b.tpl;D.close();paint();SFX.tap();buzz([10,30,10])})}
  function save(){const days=B.map((b,i)=>Object.assign({},b,{zh:b.zh||dayLetter(i)+" 日",en:b.en||"Day "+dayLetter(i),same:b.was!=null&&b.was===sig(b.ex)})).filter(b=>b.ex.length).map(({was,...b})=>b);
    if(days.length||!free&&(pl||trained)||!pl)setDays(days,id);heroI=null;if(first)PG.stack=[];S.close();renderAll();okTick()}}
/* the load: a weight, or extra on top of the body's own (js/core.js loadAdd) */
const kgVal=e=>(e.kg?(loadAdd(e)?"+":"")+kgN(e.kg):"0")+" kg",
  loadSeg=e=>'<div class="seg">'+[["wt",T("重量","Weight")],["add",T("额外负重","Extra load")]].map(([k,t])=>'<button type="button" data-ld="'+k+'" aria-pressed="'+(loadAdd(e)===(k==="add"))+'">'+t+'</button>').join("")+'</div>';
/* one move's name, sets, reps or time, weight and speed; every change is on the page at once (the page's own save keeps it).
   A library move given another name becomes a move of one's own with its own records (or the move that already has that
   name); one's own is simply renamed, its records kept. An empty name brings the old one back */
function moveEdit(e,ch,gone,cx){const was={id:e.id,name:e.name,en:e.en,note:e.note,noteEn:e.noteEn},nm0=nm(e),add0=loadAdd(e),cid="c"+Date.now().toString(36),lib=!!MOVE_OF[e.id],wide=[...nm0].reduce((w,c)=>w+(/[\u2e80-\u9fff]/.test(c)?2.4:1),0);
  const cut=v=>nameCap(v,Math.max(12,wide)),rename=v=>{v=cut(v.trim());if(!lib){mvRename(e.id,!v||v===clean(was)?"":v);lsSave();return}
    loadPick({id:cid},true);const same=v&&v!==nm0?cx.all().find(m=>m.id!==cid&&nm(m)===v):null;
    if(!v||v===nm0||same&&(cx.has(same.id)||same.unit!==e.unit))Object.assign(e,was);
    else if(same)Object.assign(e,{id:same.id,name:clean(same),en:same.en||clean(same),note:null,noteEn:null});
    else{Object.assign(e,{id:cid,name:v,en:v,note:null,noteEn:null});loadPick(e,add0)}};
  const st=e.unit==="秒"?5:1,D=p1Sheet(e.unit==="分钟"?nm(e):T("动作","Move"),(e.unit==="分钟"?'':'<label class="flabel">'+T("名字","Name")+'<input data-mn enterkeyhint="done" autocomplete="off" value="'+esc(nm0)+'" placeholder="'+esc(nm0)+'"></label>')+'<div class="bwed"></div>','<button class="btn ghost recsave" type="button" data-rm aria-label="'+T("拿掉","Take it out")+'">'+ICON.trash+'</button>');
  const box=D.q(".bwed"),sed=(k,l,v)=>'<div class="row"><span class="sp">'+l+'</span><span class="sed on"><button type="button" data-k="'+k+'" data-d="-1" aria-label="'+T("减","Less")+'">−</button><span class="v n">'+v+'</span><button type="button" data-k="'+k+'" data-d="1" aria-label="'+T("加","More")+'">+</button></span></div>';
  const draw=()=>{box.innerHTML=sed("sets",T("组数","Sets"),e.sets)+sed("target",e.unit==="个"?T("每组个数","Reps a set"):T("每组时间","Time a set"),e.target+(e.unit==="个"?"":" "+U(e.unit)))+(e.unit==="分钟"?"":sed("kg",T("负重","Load"),kgVal(e))+loadSeg(e))
    +(e.unit==="个"&&!(MOVE_OF[e.id]&&MOVE_OF[e.id].quick)?'<div class="row"><span class="sp">'+T("速度","Speed")+'</span></div><div class="seg">'+ENG_TEMPO.map(t=>'<button type="button" data-tm="'+(t||"")+'" aria-pressed="'+(tpLab(e.tempo)===tpLab(t))+'">'+(t?tpLab(t):T("正常","Normal"))+'</button>').join("")+'</div>':'')};draw();
  const f=D.q("[data-mn]");if(f){const set=x=>{if(!x.isComposing&&cut(f.value)!==f.value)f.value=cut(f.value);rename(f.value);draw();ch()};f.addEventListener("input",set);f.addEventListener("compositionend",set);f.addEventListener("keydown",x=>{if(x.key==="Enter"&&!x.isComposing)f.blur()})}
  D.m.addEventListener("click",x=>{if(x.target.closest("[data-rm]")){D.close();SFX.tap();buzz([10,30,10]);gone();return}
    const t=x.target.closest("[data-tm]"),b=x.target.closest("[data-k]"),l=x.target.closest("[data-ld]");if(l){loadPick(e,l.dataset.ld==="add");lsSave()}else if(t)e.tempo=t.dataset.tm||null;
    else if(b){const k=b.dataset.k,s=+b.dataset.d;if(k==="sets")e.sets=Math.max(1,Math.min(SET_MAX,e.sets+s));else if(k==="target")e.target=Math.max(st,setCap(e.target+s*st,e.unit,e.target));else e.kg=Math.max(0,Math.min(KG_MAX,(e.kg||0)+s*kgStep(e.kg||0,s)))||null}else return;
    SFX.tap();buzz(6);draw();ch()})}
/* ---------- what could change next time: asked, never done on its own ----------
   Each move with something to say has its choices as keys, the engine's pick on; a tap on it turns it off (stay as it is).
   The tick applies them all; closing without it changes nothing and it can be asked again */
const ASK={rep:e=>e.unit==="个"?T("加个数","More reps"):T("加时间","Longer"),"rep-":e=>e.unit==="个"?T("少几个","Fewer reps"):T("短一点","Shorter"),set:()=>T("加一组","One more set"),"set-":()=>T("少一组","One set less"),slow:()=>T("放慢","Slower"),fast:()=>T("正常速度","Normal speed"),kg:()=>T("加重","Heavier"),"kg-":()=>T("减重","Lighter"),less:()=>T("减量","Ease off"),hard:()=>T("换难一点的","A harder move"),drop:()=>T("拿掉","Take it out")};
function askDay(kind,then){const A=engAsks(kind);if(!A.length){if(then)then();return}const picks={};A.forEach(a=>picks[a.id]=a.opts[0]);
  const S=p1Sheet(T("下次怎么练？","How to go next time?"),'<div class="askl">'+A.map(a=>'<div class="askr"><div class="row"><b class="sp">'+esc(nm(a.e))+'</b><span class="n">'+amount(a.e)+'</span></div><p class="muted">'+T(a.why,a.whyEn)+(a.got.length?' · <span class="n">'+setsTxt(a.got,a.e.unit)+'</span>':'')+'</p>'
      +'<div class="askk">'+a.opts.map((o,i)=>'<button type="button" class="chip" data-q="'+esc(a.id)+'" data-o="'+i+'" aria-pressed="'+!i+'"><b>'+ASK[o.k](a.e)+'</b>'+(o.k==="drop"?'':'<span class="n">'+(o.k==="hard"?esc(T(o.to.name,o.to.en))+" ":"")+amount(Object.assign({},a.e,o.to))+'</span>')+'</button>').join("")+'</div></div>').join("")+'</div>',
    '<button class="btn recsave" type="button" data-ok aria-label="'+T("就这样","Go with these")+'">'+ICON.check+'</button>');
  S.m.addEventListener("click",e=>{const b=e.target.closest("[data-q]");if(b){const a=A.find(x=>x.id===b.dataset.q),o=a.opts[+b.dataset.o],on=picks[a.id]!==o;picks[a.id]=on?o:null;
      S.m.querySelectorAll("[data-q]").forEach(x=>{if(x.dataset.q===a.id)x.setAttribute("aria-pressed",on&&x===b)});SFX.tap();buzz(6);return}
    if(e.target.closest("[data-ok]")){engAnswer(kind,picks);S.close();renderAll();okTick();if(then)then()}})}

/* ---------- the free session beside the plan ---------- */
/* the first move picked begins it; more are added on the focus page */
function freeStart(sid){movePick(new Set(),mv=>{engWrite(sid,"free",[moveEntry(mv)]);state.sessions[sid].edited=true;state.sessions[sid].fd=today();lsSave();startRun(sid)},T("先练什么？","What first?"))}
/* one begun and not finished: carried on; one with nothing ticked is only kept for the day it was set up (doc.fd, this phone only). The Today key on the calendar, held */
function freeGo(){if(engFree()){const p=heroDeck()[0];if(p)startRun(p.p.sid);return}
  let p=nextOf("free");if(p&&!freeTicked(p)&&(state.sessions[p.sid]||{}).fd!==today()){freeDrop(p.sid);p=null}
  if(p)startRun(p.sid);else freeStart("free-"+pad(lastDoneOf("free").day+1))}
function freeDrop(sid){delete state.sessions[sid];const i=PROGRAM.findIndex(p=>p.sid===sid);if(i>=0)PROGRAM.splice(i,1);delete BYID[sid]}
/* a day kept in the rotation: the first empty bowl takes it; false when all five are full */
function addDay(t){const pl=state.settings.plan,old=engFree()?[]:(pl&&pl.days)||planKinds().map(k=>{const n=nextOf(k),x=dayName(k);return {kind:k,zh:x.zh,en:x.en,ex:n?n.ex:[]}}),k=DAY_KINDS.find(x=>!old.some(d=>d.kind===x));if(!k)return false;
  const i=DAY_KINDS.indexOf(k);setDays(old.map(d=>Object.assign({},d,{same:true})).concat([{kind:k,zh:t.zh||dayLetter(i)+" 日",en:t.zh||"Day "+dayLetter(i),ex:t.ex.map(pure),ai:true,tpl:t.id}]),pl&&!engFree()&&pl.id||"custom");return true}
/* the weight of the move being done (a tap on it on the focus page) */
function focusKg(){if(!run||run.finished)return;const e=run.p.ex[run.ex],r=run,D=p1Sheet(nm(e),'<div class="bwed"></div>','<span></span>'),box=D.q(".bwed");
  const draw=()=>box.innerHTML='<div class="row"><span class="sp">'+T("负重","Load")+'</span><span class="sed on"><button type="button" data-d="-1" aria-label="'+T("减","Less")+'">−</button><span class="v n">'+kgVal(e)+'</span><button type="button" data-d="1" aria-label="'+T("加","More")+'">+</button></span></div>'+loadSeg(e);draw();
  D.m.addEventListener("click",x=>{if(run!==r)return;const l=x.target.closest("[data-ld]");if(l){loadPick(e,l.dataset.ld==="add");lsSave();SFX.tap();buzz(6);draw();renderFocus();return}const b=x.target.closest("[data-d]");if(!b)return;const s=+b.dataset.d;e.kg=Math.max(0,Math.min(KG_MAX,(e.kg||0)+s*kgStep(e.kg||0,s)))||null;
    if(!run.doc.ex)run.doc.ex=run.p.ex;run.doc.edited=true;lsSave();SFX.tap();buzz(6);draw();renderFocus()})}
window.openBowls=openBowls;window.bowlsPart=p=>{openPart=p};window.askDay=askDay;window.freeGo=freeGo;window.freeDrop=freeDrop;window.addDay=addDay;window.focusKg=focusKg;
p1Reg("plan",()=>openBowls(false));
})();
