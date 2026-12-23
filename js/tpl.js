/* Training-day templates: a day's training kept to train from again (settings.tpls, in the backup with the rest of
   the settings). Each is {id, zh (its name), kind, d (the day it came from), ex:[{id,name,en,unit,sets,target,tempo}]}.
   One comes from a finished session (the finish page offers it when the moves or sets differ from the last session of
   the same kind; any day's record offers it too). Saving a new one, or editing the one a day follows, puts it on its
   training day: from today the next session of that kind starts from these moves and the engine builds on them
   (apply; js/engine.js setDays). The saved ones are listed with the starting templates to pick again. */
(function(){
const TPL_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h4"/></svg>';
const PEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
const list=()=>state.settings.tpls||(state.settings.tpls=[]);
const defName=d=>(d||today()).replace(/-/g,"")+T("训练模板"," template");
const nameOf=t=>t.zh||defName(t.d);
/* a name left as the date's default is kept empty, so it reads in the language the app is in */
const isDef=(n,d)=>{const k=(d||today()).replace(/-/g,"");return n===k+"训练模板"||n===k+" template"};
const work=ex=>(ex||[]).filter(e=>e.unit!=="分钟");
const sig=ex=>work(ex).map(e=>e.id+"x"+e.sets).sort().join();
/* the session's content in full (each done set's value too): a template keeps it (ss) with the session it came from
   (src), so the save key shows a tick until that session is changed */
const full=sid=>{const doc=state.sessions[sid];if(!doc||!doc.sets)return "";return Object.keys(doc.sets).sort().map(k=>k+":"+doc.sets[k].filter(x=>x.d).map(x=>+x.v||0).join(".")).join("|")};
const savedOf=sid=>{const f=full(sid);return f&&list().find(x=>x.src===sid&&x.ss===f)||null};
/* what a finished session did: its moves with at least one set done, as many sets as were done, from the smallest */
function fromSid(sid){const p=BYID[sid],doc=state.sessions[sid];if(!p||!doc)return null;const ex=[];
  (p.ex||[]).forEach(e=>{const got=((doc.sets&&doc.sets[e.id])||[]).filter(x=>x.d).map(x=>+x.v||0);if(!got.length)return;
    ex.push({id:e.id,name:engBase(e),en:engBaseEn(e)||engBase(e),unit:e.unit,sets:got.length,target:Math.max(1,Math.min(...got)),tempo:engTempo(e),kg:e.kg||null})});
  return work(ex).length?{kind:p.kind,d:doc.date||today(),ex}:null}
/* worth offering: the moves or sets differ from the last session of the same kind, and no template has them already */
function differs(sid){if(savedOf(sid))return true;const t=fromSid(sid);if(!t)return false;const s=sig(t.ex),doc=state.sessions[sid];
  if(t.kind==="free")return true;
  const prev=engDone(t.kind).filter(p=>p.sid!==sid&&(state.sessions[p.sid].date||"")<=(doc.date||today())).pop(),ps=prev&&fromSid(prev.sid);
  if(ps&&sig(ps.ex)===s)return false;return !list().some(x=>x.kind===t.kind&&sig(x.ex)===s)}
/* follow a template: it becomes its kind's training day from today; sessions of that kind not started are planned again */
function apply(t){const pl=state.settings.plan,on=pl&&pl.days&&pl.days.find(d=>d.tpl===t.id);
  if(!on&&(t.kind==="free"||engFree())){if(!addDay(t))toast(T("五个训练日都满了","All five days are full"));return}
  const k=on?on.kind:t.kind,old=pl&&pl.days?pl.days:planKinds().map(x=>{const n=nextOf(x),q=dayName(x);return {kind:x,zh:q.zh,en:q.en,ex:n?n.ex:[]}}),o=old.find(d=>d.kind===k),q=o||dayName(k),
    day={kind:k,zh:q.zh,en:q.en||q.zh,ex:t.ex.map(e=>Object.assign({},e)),ai:!(o&&o.ai===false),tpl:t.id};
  setDays(o?old.map(d=>d.kind===k?day:Object.assign({},d,{same:true})):old.map(d=>Object.assign({},d,{same:true})).concat([day]),pl&&pl.days?pl.id:"custom")}
const following=t=>{const pl=state.settings.plan;return !!(pl&&pl.days&&pl.days.some(d=>d.tpl===t.id))};
/* three places, like game saves: each template keeps its place (t.s); ones saved before places get the free ones. Kept
   from the time there were five: more than three saved stay, each in a place of its own, until deleted */
const MAX=3;
function slots(){const l=list(),out=new Array(Math.max(MAX,l.length)).fill(null);l.forEach(t=>{if(t.s>=0&&t.s<out.length&&!out[t.s])out[t.s]=t;else t.s=null});
  l.forEach(t=>{if(t.s==null){const i=out.indexOf(null);if(i>=0){t.s=i;out[i]=t}}});return out}
const sumOf=t=>work(t.ex).map(e=>esc(mvT(e.id,e.name,e.en))+" "+moveAmount(e)).join(T("、",", "));
const key=n=>String(n||"").trim().toLowerCase();
/* asked once a new one is saved, in a small panel of its own: train by it from the next session of its kind, or just
   keep it (pulling the panel away keeps it too) */
function askFollow(t,done){const S=p1Sheet(T("以后照这个模板练？","Train by this template from now on?"),'<p class="u-m0 muted">'+esc(nameOf(t))+'</p>',
    '<button class="btn ghost recsave tplgo" type="button" data-keep>'+T("只存起来","Just keep it")+'</button><button class="btn recsave tplgo" type="button" data-follow>'+T("以后照它练","Train by it")+'</button>');
  /* either way, the starting templates open next, the new one among them (picked when followed) */
  let did=false;const end=f=>{if(did)return;did=true;if(f)apply(t);renderAll();if(done)done(t);setTimeout(()=>{if(typeof p1Open!=="function")return;p1Open("plan");
    setTimeout(()=>{const r=document.querySelector('.tpll [data-pre="tpl:'+t.id+'"]');if(r){r.scrollIntoView({block:"center",behavior:"smooth"});r.classList.add("tplland")}},380)},320)};
  S.q("[data-keep]").addEventListener("click",()=>{SFX.tap();S.close();okTick();end(false)});
  S.q("[data-follow]").addEventListener("click",()=>{SFX.tap();S.close();okTick();end(true)});
  new MutationObserver((_,o)=>{if(!S.m.isConnected){o.disconnect();end(false)}}).observe(document.body,{childList:true})}
/* where a new one goes, shown, not said: the one being saved on top with an arrow down to the three places under it.
   An empty place is a dashed outline with a +: a tap puts it there. A taken one shows what's in it with a swap mark;
   held, what's there fades and is struck through while the new one shows through it, and at the end it's replaced.
   Saved there at once (named after what it replaced, when that had a name), then asked whether to train by it */
const ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v15M6 13l6 6 6-6"/></svg>';
const SWAP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>';
const face=t=>'<b class="pdk"><i style="background:var(--k'+t.kind+')"></i>'+esc(nameOf(t))+'</b><span class="muted">'+sumOf(t)+'</span>';
function pickSlot(t,then){const sl=slots();
  const S=p1Sheet(T("存到哪一格？","Save to which place?"),'<div class="tplpick"><div class="preset tplnew">'+face(t)+'</div><span class="tplarr">'+ARROW+'</span><span class="tpll">'
    +sl.map((o,i)=>o?'<button type="button" class="preset tplslot" data-hold data-slot="'+i+'" aria-label="'+T("长按：换掉","Hold: replace")+' '+esc(nameOf(o))+'"><span class="tplold">'+face(o)+'</span><span class="tplin" aria-hidden="true">'+face(t)+'</span><i class="tplsw" aria-hidden="true">'+SWAP+'</i></button>'
      :'<button type="button" class="preset tplempty" data-slot="'+i+'" aria-label="'+T("存到这一格（空）","Save here (empty)")+'">'+ICON.plus+'</button>').join("")+'</span></div>'," ");
  let went=false;
  S.m.addEventListener("click",e=>{const r=e.target.closest("[data-slot]");if(!r||went)return;went=true;const i=+r.dataset.slot;SFX.tap();buzz(12);
    /* the new one lands in the place: it shows there, then the panel goes */
    r.classList.add("tplland");r.innerHTML='<span class="tplold">'+face(t)+'</span>';okTick();setTimeout(()=>{S.close();setTimeout(()=>then(i,sl[i]),200)},450)})}
/* the editor: a name, each move's sets and reps (or seconds) with − +, a held × to take a move out. A new one goes
   into the place picked (named after what it replaces unless renamed), then asks whether to train by it; an old one
   is saved (and followed again if its day follows it) or deleted. A name another template has replaces that one:
   said under the name, and the save key is then held */
function edit(t0,isNew,done,slot,occ){const t=JSON.parse(JSON.stringify(t0));if(isNew&&occ)t.zh=nameOf(occ);
  const S=p1Sheet(isNew?T("存成训练模板","Save as a template"):T("训练模板","Template"),
    '<label class="flabel">'+T("名字","Name")+'<input data-tn maxlength="20" value="'+esc(t.zh||"")+'" placeholder="'+esc(defName(t.d))+'"></label><p class="tplwarn" hidden></p><div class="tplx"></div>',
    (isNew?'':'<button class="btn ghost recsave" type="button" data-hold data-tdel aria-label="'+T("删掉这个模板（长按）","Delete this template (hold)")+'">'+ICON.trash+'</button>')
    +'<button class="btn recsave" type="button" data-ok aria-label="'+T("保存","Save")+'">'+SAVE_ICON+'</button>');
  const box=S.q(".tplx"),step=e=>e.unit==="秒"?5:1,u=e=>e.unit==="个"?"":" "+U(e.unit),inp=S.q("[data-tn]"),warn=S.q(".tplwarn"),ok=S.q("[data-ok]");
  const nm=()=>nameCap((inp.value||"").trim())||defName(t.d);
  const clash=()=>list().find(x=>x.id!==t.id&&x!==occ&&key(nameOf(x))===key(nm()))||null;
  const check=()=>{const c=clash();warn.hidden=!c;if(c)warn.textContent=T("会换掉同名的「"+nameOf(c)+"」","Replaces “"+nameOf(c)+"”, which has this name");if(c)ok.setAttribute("data-hold","");else ok.removeAttribute("data-hold")};
  inp.addEventListener("input",check);check();
  const sed=(i,k,v,lab)=>'<span class="sed on"><button type="button" data-tv="'+i+'" data-k="'+k+'" data-d="-1" aria-label="'+T("减","Less")+'">−</button><span class="v n" aria-label="'+lab+'">'+v+'</span><button type="button" data-tv="'+i+'" data-k="'+k+'" data-d="1" aria-label="'+T("加","More")+'">+</button></span>';
  const paint=()=>{box.innerHTML=t.ex.map((e,i)=>'<div class="tplr"><div class="row"><b class="sp">'+esc(mvT(e.id,e.name,e.en))+'</b>'
      +(work(t.ex).length>1||e.unit==="分钟"?'<button class="fsreset" type="button" data-hold data-tx="'+i+'" aria-label="'+T("长按：拿掉这个动作","Hold: take this move out")+'">'+ICON.x+'</button>':'')+'</div>'
      +(e.unit==="分钟"?'':'<div class="row tpls">'+sed(i,"sets",e.sets+T(" 组"," sets"),T("组数","Sets"))+'<span class="muted">×</span>'+sed(i,"target",e.target+u(e),T("每组","Each set"))+'</div>')+'</div>').join("")};
  paint();
  S.m.addEventListener("click",e=>{const b=e.target.closest("[data-tv]");if(b){const x=t.ex[+b.dataset.tv],k=b.dataset.k,d=+b.dataset.d;
      if(k==="sets")x.sets=Math.max(1,Math.min(SET_MAX,x.sets+d));else x.target=Math.max(step(x),setCap(x.target+d*step(x),x.unit,x.target));SFX.tap();buzz(6);paint();return}
    const r=e.target.closest("[data-tx]");if(r){t.ex.splice(+r.dataset.tx,1);SFX.tap();buzz([10,30,10]);growBox(box,paint);return}
    if(e.target.closest("[data-tdel]")){drop(t.id);S.close();okTick();if(done)done(null)}});
  ok.addEventListener("click",()=>{t.zh=isDef(nm(),t.d)?"":nm();const c=clash();if(c)drop(c.id);const l=list();
    if(!isNew){const i=l.findIndex(x=>x.id===t.id);if(i>=0)l[i]=t;else l.push(t);if(following(t))apply(t);else lsSave();S.close();renderAll();okTick();if(done)done(t);return}
    if(occ)drop(occ.id);t.id="t"+Date.now().toString(36);t.s=slot;list().push(t);lsSave();askFollow(t,done);S.close()})}
/* the save key: with a green tick while this session's content is saved as a template it opens that template;
   otherwise it asks which place to save into and saves it there (the pen in the starting templates edits it) */
/* a free session has no day of its own: asked first, only a template to pick again, or a day of its own in the rotation */
function saveFree(t,done){const S=p1Sheet(T("留下这次练的？","Keep this session?"),'<p class="u-m0 muted">'+sumOf(t)+'</p>',
    '<button class="btn ghost recsave tplgo" type="button" data-one>'+T("只存成模板","Just a template")+'</button><button class="btn recsave tplgo" type="button" data-day>'+T("变成训练日","A training day")+'</button>');
  S.q("[data-one]").addEventListener("click",()=>{SFX.tap();S.close();pickSlot(t,(i,occ)=>{if(occ){t.zh=occ.zh||"";drop(occ.id)}t.id="t"+Date.now().toString(36);t.s=i;list().push(t);lsSave();if(done)done(t)})});
  S.q("[data-day]").addEventListener("click",()=>{SFX.tap();if(!addDay(t)){toast(T("五个训练日都满了","All five days are full"));return}S.close();okTick();renderAll();if(done)done(t)})}
function saveFrom(sid,done){const had=savedOf(sid);if(had){edit(had,false,done);return}const t=fromSid(sid);if(!t)return;t.zh="";t.src=sid;t.ss=full(sid);if(t.kind==="free"){saveFree(t,done);return}
  pickSlot(t,(i,occ)=>{if(occ){t.zh=occ.zh||"";drop(occ.id)}t.id="t"+Date.now().toString(36);t.s=i;list().push(t);lsSave();askFollow(t,done)})}
const keyHtml=(sid,cls,act)=>{const on=!!savedOf(sid);return '<button type="button" class="mini tplk'+(cls?" "+cls:"")+(on?" saved":"")+'" data-act="'+act+'" data-sid="'+sid+'" aria-label="'+(on?T("已存成训练模板","Saved as a template"):T("存成训练模板","Save as a template"))+'">'+TPL_ICON+'<i class="tplok" aria-hidden="true"></i></button>'};
/* the saved ones in the starting-template panel: a row each (its day's colour, name, moves), a pen to edit it */
function rowsHtml(pick){const l=slots().filter(Boolean);if(!l.length)return "";
  return '<span class="tpll">'+l.map(t=>'<span class="tplrw"><button type="button" class="preset tpl'+(pick==="tpl:"+t.id?' on':'')+'" aria-pressed="'+(pick==="tpl:"+t.id)+'" data-pre="tpl:'+t.id+'"><b class="pdk"><i style="background:var(--k'+t.kind+')"></i>'+esc(nameOf(t))+'</b>'
    +'<span class="muted">'+sumOf(t)+'</span></button>'
    +'<button type="button" class="mini" data-tedit="'+t.id+'" aria-label="'+T("改这个模板","Edit this template")+'">'+PEN+'</button>'
    +'<button type="button" class="mini" data-hold data-tgone="'+t.id+'" aria-label="'+T("长按：删掉这个模板","Hold: delete this template")+'">'+ICON.trash+'</button></span>').join("")+'</span>'}
/* a template deleted (held): gone from the list; a day that followed it keeps its moves */
function drop(id){const l=list(),i=l.findIndex(x=>x.id===id);if(i<0)return;l.splice(i,1);const pl=state.settings.plan;if(pl&&pl.days)pl.days.forEach(d=>{if(d.tpl===id)delete d.tpl});lsSave()}
const byId=id=>list().find(t=>t.id===id);
window.TPL={icon:TPL_ICON,keyHtml,savedOf,differs,saveFrom,edit,apply,rowsHtml,byId,drop,name:nameOf};
})();
