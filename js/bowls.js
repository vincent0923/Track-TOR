/* The training days as five bowls (Settings › Training days): the moves by body part on the left (js/moves.js and the user's
   own), the bowls on the right; a move is dragged across, or tapped into the bowl picked. As many bowls as hold
   something is the split; none is free training. Each bowl has its own switch for the engine (AI). Starting templates and
   saved ones (js/tpl.js) only fill bowls; nothing changes until the page is saved (engine.js setDays).
   Also here: what the engine asks before the next session (askDay), the free session beside the plan (freeStart), and
   the route (settings.route: grow muscle, or grease the groove). */
(function(){
const SPARK=ICON.ai;
const secs=t=>String(t||"").split("-").reduce((a,x)=>a+(+x||0),0),kgN=k=>String(+(+k).toFixed(1)),clean=e=>e.name.replace(/（.*）/,"");
const nm=e=>mvT(e.id,clean(e),(e.en||clean(e)).replace(/\s*\(.*\)/,""));
/* a move's numbers in one short line: 3×8 · 20 kg · 5 s */
function amount(e){return e.sets+"×"+e.target+(e.unit==="个"?"":" "+U(e.unit))+(e.kg?" · "+kgN(e.kg)+" kg":"")+(engTempo(e)?T(" · 每个 "+secs(engTempo(e))+" 秒"," · "+secs(engTempo(e))+" s each"):"")}
window.moveAmount=amount;
const pure=e=>({id:e.id,name:clean(e),en:(e.en||clean(e)).replace(/\s*\(.*\)/,""),unit:e.unit,target:+e.target,sets:+e.sets,note:e.note||null,noteEn:e.noteEn||null,tempo:engTempo(e),kg:+e.kg||null});
const sig=ex=>JSON.stringify(ex.map(e=>[e.id,e.sets,e.target,e.kg||0,e.tempo||0]));
const entry=mv=>mv.id==="stretch"?pure(STRETCH_E):pure(moveEntry(mv));
const kgStep=(k,d)=>k>10||k===10&&d>0?2.5:1;

/* ---------- the page ---------- */
let openPart=null;
function openBowls(first,groups){const pl=state.settings.plan,free=!!(pl&&pl.id==="free"),trained=Object.values(state.sessions).some(s=>s&&s.done);
  const B=DAY_KINDS.map(k=>{const d=!free&&pl&&pl.days&&pl.days.find(x=>x.kind===k),on=d||!free&&(trained||typeof pl==="string")&&!(pl&&pl.days)&&planKinds().includes(k),n=on&&nextOf(k);if(!on)return {kind:k,zh:"",en:"",ai:true,ex:[]};
    const x=dayName(k),ex=((n&&n.ex)||(d&&d.ex)||[]).map(pure);return {kind:k,zh:x.zh,en:x.en||x.zh,ai:!(d&&d.ai===false),ex,tpl:d&&d.tpl,was:d?sig(ex):null}});
  let id=pl&&pl.days&&!free?pl.id:"custom";
  if(groups){const ms=knownMoves().filter(m=>m.unit!=="分钟");groups.forEach((g,i)=>{if(B[i])B[i].ex=ms.filter(m=>g.includes(freeGroup(m.id))).map(entry)})}
  let sel=Math.max(0,B.findIndex(b=>!b.ex.length));if(sel<0||B.some(b=>b.ex.length))sel=0;
  const S=p1Sheet(T("训练日","Training days"),'<div class="bwtop"><button class="chip" type="button" data-tp>'+ICON.template+T("模板","Templates")+'</button><span class="sp"></span><button class="mini" type="button" data-adv aria-label="'+T("高级","Advanced")+'">'+ICON.sliders+'</button></div>'
    +'<div class="bwgrid" data-noswipe><div class="bwlib"></div><div class="bwbowls"></div></div>');
  S.m.classList.add("bwpg");const lib=S.q(".bwlib"),bow=S.q(".bwbowls"),grid=S.q(".bwgrid");
  const known=new Map(knownMoves().map(m=>[m.id,m])),gone=mvGone(),own=[...known.values()].filter(m=>!MOVE_OF[m.id]&&m.id!=="stretch"&&!gone.includes(m.id)).map(m=>({id:m.id,name:clean(m),en:(m.en||clean(m)).replace(/\s*\(.*\)/,""),unit:m.unit}));
  const parts=()=>[["own",T("自己的","Your own"),own]].concat(MOVE_PARTS.map(([p,z,e])=>[p,T(z,e),MOVE_LIB[p].map(([i])=>MOVE_OF[i]).concat(p==="core"?[STRETCH_E]:[])]));
  if(openPart==null)openPart="chest";
  const mvOf=i=>i==="stretch"?STRETCH_E:own.find(m=>m.id===i)||MOVE_OF[i];
  const paintLib=()=>{lib.innerHTML=parts().map(([p,t,l])=>{const on=openPart===p;return '<div class="bwg"><button class="bwh" type="button" data-part="'+p+'" aria-expanded="'+on+'"><span class="sp">'+t+'</span>'+ICON.chev+'</button>'
      +(on?'<div class="bwts">'+l.map(m=>'<button class="bwt" type="button" data-t="'+esc(m.id)+'">'+esc(nm(m))+'</button>').join("")+(p==="own"?'<button class="bwt bwnew" type="button" data-new aria-label="'+T("新动作","A new move")+'">'+ICON.plus+'</button>':'')+'</div>':'')+'</div>'}).join("")};
  const dn=i=>{const b=B[i];return b.zh||b.en?T(b.zh||b.en,b.en||b.zh):T(dayLetter(i)+" 日","Day "+dayLetter(i))};
  const paint=()=>{const y=bow.scrollTop,ys=[...bow.querySelectorAll(".bwl")].map(x=>x.scrollTop);
    bow.innerHTML=B.map((b,i)=>'<section class="bowl'+(i===sel?" sel":"")+(b.ex.length?"":" mt")+'" data-b="'+i+'" style="--kc:var(--k'+b.kind+')"><div class="bwhd"><button class="bwn" type="button" data-n="'+i+'"><i class="kd"></i><span>'+esc(dn(i))+'</span></button>'
      +(b.ex.length?'<button class="bwai" type="button" role="switch" data-ai="'+i+'" aria-checked="'+b.ai+'" aria-label="'+T("自适应引擎","Adaptive engine")+'"><span>'+SPARK+'AI</span></button>':'')+'</div>'
      +'<div class="bwl">'+b.ex.map((e,j)=>'<button class="bwm" type="button" data-m="'+i+':'+j+'"><b>'+esc(nm(e))+'</b><span class="n">'+amount(e)+'</span></button>').join("")+'</div></section>').join("");
    bow.scrollTop=y;bow.querySelectorAll(".bwl").forEach((x,i)=>x.scrollTop=ys[i]||0)};
  const pick=i=>{sel=i;bow.querySelectorAll(".bowl").forEach((x,k)=>x.classList.toggle("sel",k===i))};
  const land=(i,id)=>{pick(i);paint();const j=B[i].ex.findIndex(e=>e.id===id),el=bow.querySelector('[data-m="'+i+':'+j+'"]');if(el){const l=el.parentNode;l.scrollTop=el.offsetTop-l.offsetTop-l.clientHeight+el.offsetHeight+8;el.classList.add("tplland")}SFX.land();buzz(12)};
  /* one a bowl already has gets a set more: a session keeps its sets by move */
  const put=(i,e)=>{const h=B[i].ex.find(x=>x.id===e.id);if(h)h.sets=Math.min(SET_MAX,h.sets+1);else B[i].ex.push(e);land(i,e.id)};
  paintLib();paint();S.m._sig=pgSig(S.m);
  if(first)tplPick();

  /* dragging: sideways takes the move along (up and down still scrolls the lists); from a bowl back to the left takes it out */
  let d=null;const at=(x,y)=>{const el=document.elementFromPoint(x,y);return {b:el&&el.closest(".bowl"),l:el&&el.closest(".bwlib")}};
  const stop=()=>{if(!d)return;cancelAnimationFrame(d.raf);if(d.g)d.g.remove();d.t.classList.remove("lift");grid.querySelectorAll(".over").forEach(x=>x.classList.remove("over"));d=null};
  const tick=()=>{if(!d||!d.g)return;const r=bow.getBoundingClientRect();if(d.x>r.left){if(d.y>r.bottom-56)bow.scrollTop+=8;else if(d.y<r.top+56)bow.scrollTop-=8}
    const o=at(d.x,d.y).b;if(o!==d.o){if(d.o)d.o.classList.remove("over");if(o){o.classList.add("over");buzz(6)}d.o=o}d.raf=requestAnimationFrame(tick)};
  grid.addEventListener("pointerdown",e=>{const t=e.target.closest(".bwt:not(.bwnew),.bwm");if(!t||e.button)return;stop();d={t,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,p:e.pointerId}});
  grid.addEventListener("pointermove",e=>{if(!d||e.pointerId!==d.p)return;d.x=e.clientX;d.y=e.clientY;
    if(!d.g){const dx=Math.abs(d.x-d.x0),dy=Math.abs(d.y-d.y0);if(e.pointerType==="mouse"?dx+dy<8:dx<8||dx<dy)return;const r=d.t.getBoundingClientRect();d.g=d.t.cloneNode(true);d.g.className="bwghost card";d.g.removeAttribute("data-m");d.g.removeAttribute("data-t");d.g.style.width=r.width+"px";document.body.appendChild(d.g);d.ox=d.x0-r.left;d.oy=d.y0-r.top;d.t.classList.add("lift");buzz(8);try{d.t.setPointerCapture(d.p)}catch(_){}d.raf=requestAnimationFrame(tick)}
    d.g.style.transform="translate("+(d.x-d.ox)+"px,"+(d.y-d.oy)+"px) scale(1.04)"});
  grid.addEventListener("touchmove",e=>{if(d&&d.g&&e.cancelable)e.preventDefault()},{passive:false});
  grid.addEventListener("pointercancel",stop);
  grid.addEventListener("pointerup",()=>{if(!d)return;if(!d.g){d=null;return}const o=at(d.x,d.y),t=d.t;stop();fsEatClick();const i=o.b?+o.b.dataset.b:-1;
    if(t.dataset.t){if(i>=0)put(i,entry(mvOf(t.dataset.t)));return}
    const [bi,j]=t.dataset.m.split(":").map(Number);if(i===bi||i<0&&!o.l)return;const e=B[bi].ex.splice(j,1)[0];if(i>=0)put(i,e);else{paint();SFX.tap();buzz([10,30,10])}});

  S.m.addEventListener("click",e=>{const c=k=>e.target.closest("["+k+"]");let b;
    if((b=c("data-part"))){openPart=openPart===b.dataset.part?"":b.dataset.part;paintLib();SFX.tap();return}
    if(c("data-new")){movePick(new Set(own.map(m=>m.id)),mv=>{if(!MOVE_OF[mv.id]&&!own.some(m=>m.id===mv.id)){own.push({id:mv.id,name:mv.name,en:mv.en,unit:mv.unit});paintLib()}put(sel,entry(mv))});return}
    if((b=c("data-t"))){put(sel,entry(mvOf(b.dataset.t)));return}
    if((b=c("data-ai"))){const i=+b.dataset.ai;B[i].ai=!B[i].ai;b.setAttribute("aria-checked",B[i].ai);SFX.tap();buzz(8);return}
    if((b=c("data-n"))){pick(+b.dataset.n);nameEdit(+b.dataset.n);return}
    if((b=c("data-m"))){const [i,j]=b.dataset.m.split(":").map(Number);pick(i);moveEdit(B[i].ex[j],paint,()=>{B[i].ex.splice(j,1);paint()});return}
    if((b=c("data-b"))){pick(+b.dataset.b);SFX.tap();return}
    if(c("data-tp")){tplPick();return}
    if(c("data-adv")){routePick();return}
    if(c("data-ok"))save()});
  function nameEdit(i){const b=B[i],D=p1Sheet(dn(i),'<label class="flabel">'+T("名字","Name")+'<input data-bn maxlength="12" value="'+esc(b.zh||b.en?dn(i):"")+'" placeholder="'+esc(T(dayLetter(i)+" 日","Day "+dayLetter(i)))+'"></label>',
      b.ex.length?'<button class="btn ghost recsave" type="button" data-hold data-emp aria-label="'+T("倒空（长按）","Empty it (hold)")+'">'+ICON.trash+'</button>':'<span></span>');
    D.q("[data-bn]").addEventListener("input",e=>{const v=nameCap(e.target.value.trim());if(!v){b.zh=b.en=""}else if(LANG==="en"){b.en=v;b.zh=b.zh||v}else{b.zh=v;if(!b.en||/^Day [A-E]$/.test(b.en))b.en=v}paint()});
    const x=D.q("[data-emp]");if(x)x.addEventListener("click",()=>{b.ex=[];delete b.tpl;D.close();paint();SFX.tap();buzz([10,30,10])})}
  /* the templates: a starting one fills the bowls from the first, a saved day fills the bowl picked */
  function tplPick(){const D=p1Sheet(T("模板","Templates"),'<div class="bwtp">'+PRESETS.map(p=>{const o=planOwned(p.id);return '<button type="button" class="preset'+(o?'':' locked')+'" data-ps="'+p.id+'"'+(o?'':' data-hold')+'><b>'+T(p.zh,p.en)+(o?'':'<span class="pill pprice">'+COIN+' '+PLAN_G+'</span>')+'</b><span class="pdays">'+p.days.map(x=>'<span><i style="background:var(--k'+x.kind+')"></i>'+T(x.zh,x.en)+'</span>').join("")+'</span></button>'}).join("")+'</div>'+TPL.rowsHtml(""),'<span></span>');
    D.m.addEventListener("click",e=>{const g=e.target.closest("[data-tgone]");if(g){const r=g.closest(".tplrw");TPL.drop(g.dataset.tgone);B.forEach(b=>{if(b.tpl===g.dataset.tgone)delete b.tpl});SFX.tap();buzz([10,30,10]);growBox(r.parentNode,()=>r.remove());return}
      const te=e.target.closest("[data-tedit]");if(te){const t=TPL.byId(te.dataset.tedit);D.close();if(t)TPL.edit(t,false);return}
      const sv=e.target.closest("[data-pre]");if(sv){const t=TPL.byId(sv.dataset.pre.slice(4));if(!t)return;const b=B[sel];b.ex=t.ex.map(pure);b.tpl=t.id;D.close();paint();SFX.land();buzz(12);return}
      const ps=e.target.closest("[data-ps]");if(!ps)return;const p=PRESETS.find(x=>x.id===ps.dataset.ps);
      if(!planOwned(p.id)){const n=PLAN_G-coinTotal();if(n>0){toast(T("还差 "+n+" G","You need "+n+" more G"));return}
        state.settings.buys=(state.settings.buys||[]).concat([{id:"plan:"+p.id,g:PLAN_G,d:today()}]);lsSave();celebrate(6,1,{t:T("换到了「"+p.zh+"」","You got "+p.en),s:"−"+PLAN_G+" G"})}
      B.forEach((b,i)=>{const x=p.days[i];b.ex=x?x.ex.map(q=>{const k=known.get(q.id);return pure(k&&k.got&&k.got.length?Object.assign({},q,{sets:k.sets||q.sets,target:k.target||q.target,kg:k.kg,tempo:k.tempo}):q)}):[];b.zh=x?x.zh:"";b.en=x?x.en:"";b.ai=true;delete b.tpl});id=p.id;pick(0);D.close();paint();SFX.land();buzz(12)})}
  function save(){const days=B.map((b,i)=>Object.assign({},b,{zh:b.zh||dayLetter(i)+" 日",en:b.en||"Day "+dayLetter(i),same:b.was!=null&&b.was===sig(b.ex)})).filter(b=>b.ex.length).map(({was,...b})=>b);
    if(days.length||!free&&(pl||trained)||!pl)setDays(days,id);heroI=null;if(first)PG.stack=[];S.close();renderAll();okTick()}}
/* one move's sets, reps or time, weight and speed; every change is on the page at once (the page's own save keeps it) */
function moveEdit(e,ch,gone){const st=e.unit==="秒"?5:1,D=p1Sheet(nm(e),'<div class="bwed"></div>','<button class="btn ghost recsave" type="button" data-rm aria-label="'+T("拿掉","Take it out")+'">'+ICON.trash+'</button>');
  const box=D.q(".bwed"),sed=(k,l,v)=>'<div class="row"><span class="sp">'+l+'</span><span class="sed on"><button type="button" data-k="'+k+'" data-d="-1" aria-label="'+T("减","Less")+'">−</button><span class="v n">'+v+'</span><button type="button" data-k="'+k+'" data-d="1" aria-label="'+T("加","More")+'">+</button></span></div>';
  const draw=()=>{box.innerHTML=sed("sets",T("组数","Sets"),e.sets)+sed("target",e.unit==="个"?T("每组个数","Reps a set"):T("每组时间","Time a set"),e.target+(e.unit==="个"?"":" "+U(e.unit)))+(e.unit==="分钟"?"":sed("kg",T("重量","Weight"),(e.kg?kgN(e.kg):"0")+" kg"))
    +(e.unit==="个"?'<div class="row"><span class="sp">'+T("每个几秒","Seconds a rep")+'</span></div><div class="seg">'+ENG_TEMPO.map(t=>'<button type="button" data-tm="'+(t||"")+'" aria-pressed="'+((e.tempo||null)===t)+'">'+(t?secs(t)+T(" 秒"," s"):T("正常","Normal"))+'</button>').join("")+'</div>':'')};draw();
  D.m.addEventListener("click",x=>{if(x.target.closest("[data-rm]")){D.close();SFX.tap();buzz([10,30,10]);gone();return}
    const t=x.target.closest("[data-tm]"),b=x.target.closest("[data-k]");if(t)e.tempo=t.dataset.tm||null;
    else if(b){const k=b.dataset.k,s=+b.dataset.d;if(k==="sets")e.sets=Math.max(1,Math.min(SET_MAX,e.sets+s));else if(k==="target")e.target=Math.max(st,e.target+s*st);else e.kg=Math.max(0,Math.min(500,(e.kg||0)+s*kgStep(e.kg||0,s)))||null}else return;
    SFX.tap();buzz(6);draw();ch()})}
function routePick(){const D=p1Sheet(T("高级","Advanced"),'<p class="eyebrow">'+T("练法","Route")+'</p><div class="setlist">'+[["",T("增肌","Build muscle")],["gtg","Grease the Groove"]].map(([k,t])=>'<button class="opt" type="button" data-rt="'+k+'" aria-pressed="'+((state.settings.route||"")===k)+'"><span class="sp">'+t+'</span></button>').join("")+'</div>','<span></span>');
  D.m.addEventListener("click",e=>{const b=e.target.closest("[data-rt]");if(!b)return;if(b.dataset.rt)state.settings.route=b.dataset.rt;else delete state.settings.route;lsSave();
    D.m.querySelectorAll("[data-rt]").forEach(x=>x.setAttribute("aria-pressed",x===b));SFX.tap();buzz(8);renderAll()})}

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
function freeStart(sid){movePick(new Set(),mv=>{engWrite(sid,"free",[moveEntry(mv)]);state.sessions[sid].edited=true;lsSave();startRun(sid)},T("先练什么？","What first?"))}
function freeDrop(sid){delete state.sessions[sid];const i=PROGRAM.findIndex(p=>p.sid===sid);if(i>=0)PROGRAM.splice(i,1);delete BYID[sid]}
/* a day kept in the rotation: the first empty bowl takes it; false when all five are full */
function addDay(t){const pl=state.settings.plan,old=engFree()?[]:(pl&&pl.days)||planKinds().map(k=>{const n=nextOf(k),x=dayName(k);return {kind:k,zh:x.zh,en:x.en,ex:n?n.ex:[]}}),k=DAY_KINDS.find(x=>!old.some(d=>d.kind===x));if(!k)return false;
  const i=DAY_KINDS.indexOf(k);setDays(old.map(d=>Object.assign({},d,{same:true})).concat([{kind:k,zh:t.zh||dayLetter(i)+" 日",en:t.zh||"Day "+dayLetter(i),ex:t.ex.map(pure),ai:true,tpl:t.id}]),pl&&!engFree()&&pl.id||"custom");return true}
/* the weight of the move being done (a tap on it on the focus page) */
function focusKg(){if(!run||run.finished)return;const e=run.p.ex[run.ex],r=run,D=p1Sheet(nm(e),'<div class="bwed"></div>','<span></span>'),box=D.q(".bwed");
  const draw=()=>box.innerHTML='<div class="row"><span class="sp">'+T("重量","Weight")+'</span><span class="sed on"><button type="button" data-d="-1" aria-label="'+T("减","Less")+'">−</button><span class="v n">'+(e.kg?kgN(e.kg):"0")+' kg</span><button type="button" data-d="1" aria-label="'+T("加","More")+'">+</button></span></div>';draw();
  D.m.addEventListener("click",x=>{const b=x.target.closest("[data-d]");if(!b||run!==r)return;const s=+b.dataset.d;e.kg=Math.max(0,Math.min(500,(e.kg||0)+s*kgStep(e.kg||0,s)))||null;
    if(!run.doc.ex)run.doc.ex=run.p.ex;run.doc.edited=true;lsSave();SFX.tap();buzz(6);draw();renderFocus()})}
window.openBowls=openBowls;window.askDay=askDay;window.freeStart=freeStart;window.freeDrop=freeDrop;window.addDay=addDay;window.focusKg=focusKg;
p1Reg("plan",()=>openBowls(false));
})();
