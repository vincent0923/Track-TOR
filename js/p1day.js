/* 薄g main interface: one day. Tap a day on the calendar for what was done that day: the finished sessions (with
   a way to correct them), extra practice (pull-ups by default, or any move), and that day's food and body numbers.
   Extras go in the day's finished session (doc.xs), or in dayx[date] on a day without one. */
(function(){
const QUICK=[["pullup","引体向上","Pull-ups","个"],["pushup","俯卧撑","Push-ups","个"],["squat","深蹲","Squats","个"],["plank","平板支撑","Plank","秒"],["hang","悬吊","Dead hang","秒"]];
const qOf=id=>QUICK.find(q=>q[0]===id);
const xName=it=>{const a=mvAka(it.id);if(a)return a;const q=qOf(it.id);return q?T(q[1],q[2]):plain(T(it.name,it.en||(typeof engEnOf==="function"&&engEnOf(it.id))||it.name))};
/* an extra's name in each language, for code that keeps both (js/engine.js freeLog) */
window.p1XZh=it=>{const q=qOf(it.id);return q?q[1]:it.name};
window.p1XEn=it=>{const q=qOf(it.id);return q?q[2]:it.en||(typeof engEnOf==="function"&&engEnOf(it.id))||it.name};
/* moves to add, in the order a person reaches for them: what they have practised (most recent first), then the common
   ones (the quick five, every move the engine knows and every preset's), then a move of their own. Each is
   [id, zh, en, unit, last value, practised?] */
function xLibrary(){const out=[],seen=new Set(),add=(id,zh,en,u)=>{if(seen.has(id)||(u&&u!=="个"&&u!=="秒"))return;seen.add(id);out.push([id,zh,en||zh,u||"个",null,0])};
  QUICK.forEach(q=>add(q[0],q[1],q[2],q[3]));
  const units={};if(typeof PRESETS!=="undefined")PRESETS.forEach(pl=>pl.days.forEach(d=>d.ex.forEach(e=>{units[e.id]=e.unit})));
  if(typeof ENG_LADDERS!=="undefined")ENG_LADDERS.forEach(l=>l.forEach(m=>add(m.id,m.name,m.en,units[m.id]||"个")));
  MOVE_PARTS.forEach(([p])=>MOVE_LIB[p].forEach(([id])=>{const m=MOVE_OF[id];add(id,m.name,m.en,m.unit)}));
  if(typeof PRESETS!=="undefined")PRESETS.forEach(pl=>pl.days.forEach(d=>d.ex.forEach(e=>add(e.id,e.name.replace(/（.*）/,""),(e.en||"").replace(/\s*\(.*\)/,""),e.unit))));
  return out}
function xChoices(){const hist=(typeof knownMoves==="function"?knownMoves():[]).filter(m=>m.unit==="个"||m.unit==="秒"||!m.unit)
    .sort((a,b)=>(b.date||"").localeCompare(a.date||"")).map(m=>{const q=qOf(m.id),last=m.got&&m.got.length?m.got[m.got.length-1]:null;
      return q?[q[0],q[1],q[2],q[3],last,1]:[m.id,m.name.replace(/（.*）/,""),(m.en||m.name).replace(/\s*\(.*\)/,""),m.unit==="秒"?"秒":"个",last,1]});
  const have=new Set(hist.map(h=>h[0])),g=mvGone();/* the ones merged into another (js/mvmerge.js) are gone as well */
  const mg=mvMerged();return hist.filter(h=>!g.includes(h[0])).concat(xLibrary().filter(q=>!have.has(q[0]))).filter(h=>!mg.has(h[0]))}
/* how close a typed name is to a move's name, in the language on screen: 0 is no match. A name that contains what was
   typed ranks first (the shorter the closer), then the typed letters in order with gaps, then most of them anywhere */
function xMatch(q,name){const n=x=>(typeof HANT!=="undefined"&&HANT&&typeof s2t==="function"?s2t(String(x||"")):String(x||"")).toLowerCase().replace(/[\s\-–—_·.,()（）]/g,"");q=n(q);name=n(name);if(!q)return 1;if(!name)return 0;
  if(name===q)return 1000;const i=name.indexOf(q);if(i>=0)return 600-i*4-(name.length-q.length);
  let j=0,gap=0;for(const c of name){if(c===q[j]){j++;if(j===q.length)break}else if(j)gap++}
  if(j===q.length&&gap<=q.length)return 300-gap*3-(name.length-q.length);
  if(!/[\u3400-\u9fff]/.test(q))return 0;
  const hit=[...q].filter(c=>name.includes(c)).length/q.length;return hit>=.6?100*hit-(name.length-q.length):0}
/* the move picker (extra practice and the focus page's +): a search box that also names a move of one's own, then a
   list: practised first, then common. Typing narrows it to the closest names (English names on the English screen);
   anything typed that isn't on the list can be added as it is, counted in reps or seconds. pick(move) gets
   {id, name, en, unit, last} */
/* the last three moves added through the picker, newest first (tracktor-p1-mvrecent): they head the list */
/* a name of one's own is kept short: 12 letters or 5 characters (a character is about 2.4 letters wide) */
function nameCap(s,max){max=max||12;let w=0,o="";for(const c of String(s||"")){w+=/[\u2e80-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(c)?2.4:1;if(w>max+.01)break;o+=c}return o}
window.nameCap=nameCap;
/* moves of one's own that were deleted (settings.mvgone): gone from the picker, the plan editor and free practice; the days
   they were logged on keep their record */
function mvGone(){const g=state.settings&&state.settings.mvgone;return Array.isArray(g)?g:[]}
window.mvGone=mvGone;
const MV_RECENT=PK+"mvrecent";
function mvRecent(){try{const a=JSON.parse(localStorage.getItem(MV_RECENT)||"[]"),g=mvGone(),mg=mvMerged();return Array.isArray(a)?a.filter(r=>!g.includes(r[0])&&!mg.has(r[0])):[]}catch(e){return []}}
function mvRemember(c){try{localStorage.setItem(MV_RECENT,JSON.stringify([c.slice(0,4)].concat(mvRecent().filter(x=>x[0]!==c[0])).slice(0,3)))}catch(e){}}
/* have: moves already in (the session, the day's extras; a Map id → {name, en, unit}): listed with a small 「已有」 and picked they come back with
   have set, for the caller to add sets to that one rather than a second copy of it */
/* the list when nothing is typed is laid out like the training days' (js/bowls.js): those done in the last two weeks, one's
   own, then the body parts, each group in its colour, one open at a time. The words typed look through all of them, each
   hit wearing its group's icon */
/* cur: the move being edited ({id, name, en}, the pencil of a move on the focus page, the ⌄ of a day's extra): a field on
   top holds its name, and its disk key renames it everywhere (mvRename), sets kept; an empty name brings the first one
   back; renamed() is called after. The list below swaps it for another move */
const mvPart=id=>id==="stretch"?"core":id==="pushup"?"chest":MOVE_OF[id]?MOVE_OF[id].part:"own";
function movePick(exclude,pick,title,have,cur,renamed){title=title||T('加一个动作','Add a move');have=have||new Map();const seenN=new Set(),all0=xChoices(),rec=mvRecent().map(r=>{const c=all0.find(x=>x[0]===r[0]);return c?c.slice():[r[0],r[1],r[2],r[3],null,1]});
  rec.forEach(c=>c[5]=2);const all=rec.concat(all0.filter(c=>!rec.some(r=>r[0]===c[0]))).filter(c=>!exclude.has(c[0])&&!seenN.has(T(c[1],c[2]))&&seenN.add(T(c[1],c[2]))),m=document.createElement("div");m.className="mask mpick-mask";
  /* each one already in shows once, as itself: another move of the same name gives way to it */
  have.forEach((v,id)=>{const n=T(v.name,v.en||v.name);for(let i=all.length-1;i>=0;i--)if(all[i][0]!==id&&T(all[i][1],all[i][2])===n)all.splice(i,1);
    if(!all.some(c=>c[0]===id))all.push([id,v.name,v.en||v.name,v.unit,null,1])});
  const cur0=cur?T(...(q=>q?[q[1],q[2]]:[String(cur.name||"").replace(/（.*）/,""),String(cur.en||cur.name||"").replace(/\s*\(.*\)/,"")])(qOf(cur.id))):"",curN=cur?mvAka(cur.id)||cur0:"";
  m.innerHTML='<div class="sheet'+(cur?' mp-ed':'')+'" role="dialog" aria-modal="true" aria-label="'+title+'"><h3><span>'+title+'</span><button class="mini" type="button" data-x aria-label="'+T('关闭','Close')+'">'+CLOSE_ICON+'</button></h3>'
    +(cur?'<div class="mp-nm"><p class="mp-h" id="mpNm">'+T('名字','Name')+'</p><div class="row"><input type="text" data-nm enterkeyhint="done" autocomplete="off" aria-labelledby="mpNm" placeholder="'+esc(cur0)+'" value="'+esc(curN)+'"><button class="mini mp-sv" type="button" data-sv aria-label="'+T('存好名字','Save the name')+'">'+SAVE_ICON+'</button></div><p class="mp-h">'+T('换成','Swap for')+'</p></div>':'')
    +'<div class="mp-q"><input type="search" data-mq maxlength="15" enterkeyhint="done" placeholder="'+T('搜索，或写一个新动作','Search, or name a new move')+'" aria-label="'+T('动作名字','Name of the move')+'"></div>'
    +'<div class="form-body mp-list" role="listbox"></div></div>';
  document.body.appendChild(m);const list=m.querySelector(".mp-list"),inp=m.querySelector("[data-mq]"),close=()=>m.remove(),ids=Object.keys(MOVE_OF),when=new Map(knownMoves().map(k=>[k.id,k.date||""])),day=c=>when.get(c[0])||"",
      parts=[["done",T('练过的','Done lately'),()=>all.filter(c=>day(c)>ymdAdd(today(),-14)).sort((a,b)=>day(b).localeCompare(day(a))).slice(0,10)],["own",T('自定义','Custom'),()=>all.filter(c=>mvPart(c[0])==="own")]].concat(MOVE_PARTS.map(([p,z,e])=>[p,T(z,e),()=>all.filter(c=>mvPart(c[0])===p).sort((a,b)=>(ids.indexOf(a[0])+1||999)-(ids.indexOf(b[0])+1||999))]));
  /* open at first: the group of the move being swapped, otherwise what's been done lately */
  let open=cur&&mvPart(cur.id)!=="own"?mvPart(cur.id):parts[0][2]().length?"done":"chest";if(cur)m.querySelector("[data-x]").addEventListener("click",close);else sheetPull(m,close);
  /* one's own name keeps to nameCap's length, or to the length the move came with if that is longer */
  if(cur){const f=m.querySelector("[data-nm]"),sv=m.querySelector("[data-sv]"),wide=[...cur0].reduce((w,c)=>w+(/[\u2e80-\u9fff]/.test(c)?2.4:1),0),val=()=>nameCap(f.value.trim(),Math.max(12,wide)),
      same=()=>(val()||cur0)===curN,sync=()=>sv.classList.toggle("on",!same()),
      save=()=>{if(same()){close();return}const v=val();mvRename(cur.id,v===cur0?"":v);lsSave();close();okTick();if(renamed)renamed()};
    f.addEventListener("input",e=>{if(!e.isComposing){const c=nameCap(f.value,Math.max(12,wide));if(c!==f.value)f.value=c}sync()});
    f.addEventListener("compositionend",()=>{f.value=nameCap(f.value,Math.max(12,wide));sync()});
    f.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing)save()});sv.addEventListener("click",save)}
  const lib=new Set(xLibrary().map(q=>q[0]));(typeof PRESETS!=="undefined"?PRESETS:[]).forEach(p=>p.days.forEach(d=>d.ex.forEach(e=>lib.add(e.id))));const own=c=>!lib.has(c[0])&&!qOf(c[0])&&c[0]!=="stretch",nm=c=>mvT(c[0],c[1],c[2]),row=(c,ic)=>'<div class="mp-rw"><button class="mp-row" role="option" data-mv="'+esc(c[0])+'">'+(ic===true?'<i class="mp-ic" style="--pc:var(--p'+mvPart(c[0])+')" aria-hidden="true">'+PART_ICON[mvPart(c[0])]+'</i>':'')+'<span class="sp">'+esc(nm(c))+(have.has(c[0])?'</span><i class="bwin" role="img" aria-label="'+T('已有','Already in')+'">'+ICON.check+'</i>':'</span>')+(c[4]>0?'<small class="n">'+c[4]+(c[3]==="秒"?T(' 秒',' s'):'')+'</small>':c[3]==="秒"?'<small>'+XU_SECS+'</small>':'')+'</button>'
    +(own(c)?'<button class="mini mp-del" data-del="'+esc(c[0])+'" data-hold aria-label="'+T('按住删掉这个动作','Hold to delete this move')+'">'+ICON.trash+'</button>':'')+'</div>';
  const paint=()=>{const q=inp.value.trim();let h="";
    if(!q)h=parts.map(([p,t,L])=>{const l=L(),on=open===p;return l.length?'<div class="bwg" style="--pc:var(--p'+p+')"><button class="bwh" type="button" data-part="'+p+'" aria-expanded="'+on+'"><i class="bwi" aria-hidden="true">'+PART_ICON[p]+'</i><span class="sp">'+t+'</span>'+ICON.chev+'</button>'+(on?'<div class="bwts">'+l.map(row).join("")+'</div>':'')+'</div>':""}).join("");
    else{const hits=all.map(c=>[Math.max(xMatch(q,nm(c)),mvAka(c[0])?xMatch(q,T(c[1],c[2])):0,c[0]==="pullup"?xMatch(q,T("标准引体","Strict pull-ups")):0,LANG==="en"?0:xMatch(q,c[2])*.5,...mvWas(c[0]).map(n=>xMatch(q,n)))+(c[5]?20:0),c]).filter(x=>x[0]>25).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
      const exact=hits.some(c=>nm(c).toLowerCase()===q.toLowerCase()||mvWas(c[0]).some(n=>n.toLowerCase()===q.toLowerCase())||c[0]==="pullup"&&/^(标准引体(向上)?|標準引體(向上)?|strict pull-ups?)$/i.test(q));
      h=hits.map(c=>row(c,true)).join("")+(exact?"":'<div class="mp-new"><span class="sp">+ 「'+esc(q)+'」</span><button class="mini" data-u="个" aria-label="'+T('按个数','Counts reps')+'">'+XU_REPS+'</button><button class="mini" data-u="秒" aria-label="'+T('按秒','Counts seconds')+'">'+XU_SECS+'</button></div>')}
    list.innerHTML=h};
  paint();inp.addEventListener("input",()=>{const c=nameCap(inp.value);if(c!==inp.value)inp.value=c;paint()});
  let armed=false;m.addEventListener("pointerdown",e=>{armed=e.target===m});
  m.addEventListener("click",e=>{if(e.target===m&&armed){close();return}
    const mo=e.target.closest("[data-part]");if(mo){const p=mo.dataset.part,y=mo.getBoundingClientRect().top;open=open===p?"":p;paint();
      /* the group above folds away: the heading tapped stays under the finger */
      list.scrollTop+=list.querySelector('[data-part="'+p+'"]').getBoundingClientRect().top-y;SFX.tap();return}
    const dl=e.target.closest("[data-del]");if(dl){const id=dl.dataset.del,g=state.settings,i=all.findIndex(c=>c[0]===id),c=all[i];
      undoable(T("删掉了「"+(c?c[1]:"")+"」","Deleted "+(c?c[2]||c[1]:"")),[[g,"mvgone"]],()=>{g.mvgone=mvGone().concat([id]);if(i>=0)all.splice(i,1);lsSave()},()=>{if(c&&!all.includes(c))all.splice(i,0,c);if(m.isConnected)paint()});if(typeof SFX!=="undefined")SFX.tap();paint();return}
    const b=e.target.closest("[data-mv],[data-u]");if(!b)return;let mv;
    if(b.dataset.mv){const c=all.find(x=>x[0]===b.dataset.mv);if(!c)return;mv={id:c[0],name:c[1],en:c[2],unit:c[3],last:c[4],have:have.has(c[0])}}
    else{const nmv=nameCap(inp.value.trim());if(!nmv)return;mv={id:"c"+Date.now().toString(36),name:nmv,en:nmv,unit:b.dataset.u,last:null}}
    mvRemember([mv.id,mv.name,mv.en,mv.unit]);if(typeof SFX!=="undefined")SFX.tap();close();pick(mv)})}
window.movePick=movePick;

window.p1XName=xName;
let editSid=null,curDay=null;
/* a move of your own counts reps (tally) or seconds (stopwatch) */
const XU_REPS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 5v14M10 5v14M14 5v14M18 5v14M3.5 16.5l17-9"/></svg>',
  XU_SECS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M10 2.5h4M18.5 6.5l1.5-1.5"/></svg>';
function sessionsOn(d){return PROGRAM.filter(p=>{const s=state.sessions[p.sid];return s&&s.done&&s.date===d})}
function xDocFor(d,make){const ss=sessionsOn(d);if(ss.length)return state.sessions[ss[0].sid];
  if(state.dayx[d])return state.dayx[d];if(!make)return null;return state.dayx[d]={date:d,xs:null}}
/* the last value logged for an extra, anywhere, so a new set starts there */
function lastVal(id){let best=null,bd="";const look=(doc,date)=>{(doc&&doc.xs||[]).forEach(it=>{if(it.id!==id)return;const s=it.sets.filter(x=>x.d);if(s.length&&(date||"")>=bd){bd=date||"";best=+s[s.length-1].v}})};
  Object.values(state.sessions).forEach(s=>look(s,s&&s.date));Object.values(state.dayx||{}).forEach(x=>look(x,x&&x.date));return best}
const pending={};let editX=false,planDirty=false;   /* editX: editing a day of extras only (to move them); planDirty: a record moved, so re-plan when done */   /* the value waiting in each extra's stepper */
/* edit has become save, or back: what is on the key now comes in */
function editKeyIn(a,sid){const k=[...document.querySelectorAll('#sheetBody [data-act="'+a+'"]')].find(x=>!sid||x.dataset.sid===sid);if(k)Motion.icon(k.querySelector("svg")||k)}
function sessHtml(p){const doc=state.sessions[p.sid],ed=editSid===p.sid;
  return '<div class="plan1"><div class="row"><i class="kd" style="background:var(--'+p.kind+')"></i><b class="sp">'+LAB(p)+'</b>'+(ed?'<button class="mini dreset" data-act="dreset" data-hold data-sid="'+p.sid+'" aria-label="'+T('重置这次训练','Reset this session')+'">'+ICON.reset+'</button>':'')+(!ed&&typeof TPL!=="undefined"&&doc.done?TPL.keyHtml(p.sid,"dtpl","dtpl"):'')+'<button class="pill'+(ed?' ac dsave':'')+'" data-act="dedit" data-sid="'+p.sid+'"'+(ed?' aria-label="'+T('保存','Save')+'"':'')+'>'+(ed?SAVE_ICON:T('修改','Edit'))+'</button></div>'
    +p.ex.map(e=>{const a=(doc.sets&&doc.sets[e.id])||[];
      if(!ed&&!a.length)return '';
      if(!ed)return '<div class="pex"><div class="row"><span class="sp">'+N(e)+kgTxt(e)+'</span><b class="n">'+(!a.length?'–':a.length>SETS_MAX_SHOWN||a.map(x=>x.v).join('·').length>SETS_MAX_CH?setsTxt(a.filter(x=>x.d).map(x=>x.v),e.unit):a.map(x=>x.d?x.v:'<span class="muted">'+x.v+'</span>').join('·'))+'</b></div></div>';
      /* editing: one record to a row, × on the right takes it away, + beside the move adds one */
      const at=' data-sid="'+p.sid+'" data-e="'+e.id+'"';
      return '<div class="pex ed"><div class="row"><b class="sp">'+N(e)+'</b><button class="fsreset" data-act="dadd"'+at+' aria-label="'+T('加一组','Add a set')+'">'+ICON.plus+'</button></div>'+a.map((x,i)=>
        '<div class="row srow"><span class="sed'+(x.d?' on':'')+'"><button data-act="dsv"'+at+' data-i="'+i+'" data-d="-1" aria-label="'+T('减','Less')+'">−</button>'
        +'<button class="v n" data-act="dst" data-hold'+at+' data-i="'+i+'" aria-label="'+T('长按：做了 / 没做','Hold: done / not done')+'">'+x.v+'</button>'
        +'<button data-act="dsv"'+at+' data-i="'+i+'" data-d="1" aria-label="'+T('加','More')+'">+</button></span><span class="sp"></span>'
        +'<button class="fsreset sx" data-act="ddel" data-hold'+at+' data-i="'+i+'" aria-label="'+T('长按：删掉这一组','Hold: delete this set')+'">'+ICON.x+'</button></div>').join('')+'</div>'}).join('')+'</div>'}
/* a finished session with no record left is not finished: it goes back to "ready" (so the one after it locks again),
   its sets return to the plan, and any extras logged with it stay on that day */
function reopenIfEmpty(sid){const doc=state.sessions[sid];if(!doc||!doc.done||Object.values(doc.sets||{}).some(a=>a.some(x=>x.d)))return false;return resetSession(sid)}
/* a session back to how it was planned and not yet done: its planned sets, no ticks, no feel, no date; extra practice
   logged inside it moves to that day's extras so nothing practised is lost; the engine then re-plans what follows */
function resetSession(sid){const doc=state.sessions[sid];if(!doc)return false;
  const p=BYID[sid],d=doc.date;if(doc.xs&&doc.xs.length&&d){const dx=state.dayx[d]=state.dayx[d]||{date:d,xs:[]};dx.xs=(dx.xs||[]).concat(doc.xs)}
  delete doc.xs;delete doc.feel;delete doc.edited;delete doc.lite;doc.done=false;doc.date=null;doc.sets={};p.ex.forEach(e=>{doc.sets[e.id]=Array.from({length:e.sets},()=>({v:e.target,d:false}))});
  editSid=null;planWatch(engPlanAll);toast(LAB(p)+T(' 回到可练',' is ready again'));return true}
/* a finished session moved to another day (logged late): its extras go with it; extras already on the new day, kept
   apart there for want of a session, join it; the sheet follows it to that day */
function moveSession(sid,nd){const doc=state.sessions[sid];if(!doc||!doc.done||!doc.date||!nd||nd>today()||nd===doc.date)return false;
  const dx=state.dayx[nd];if(dx&&!sessionsOn(nd).length){xJoin(doc,dx);if(Object.keys(dx).every(k=>k==="date"||k==="xs"))delete state.dayx[nd]}
  doc.date=nd;curDay=nd;$("#sheetBody").dataset.day=nd;planDirty=true;return true}
/* extras put onto another record keep their own rows (never folded into a row of the same move), so each one can be
   moved again on its own; a note goes along */
function xJoin(to,from){to.xs=(to.xs||[]).concat(from.xs||[]);if(!to.xs.length)to.xs=null;from.xs=null;if(from.note){to.note=[to.note,from.note].filter(Boolean).join("\n");delete from.note}}
/* the same move done in the session and again as extra practice that day is one move: its extra sets join the session's
   (the record shows 9·5·5·4·4, and the training plan counts five sets). The extra's row stays (empty) while the day is
   open so more sets can be logged; sets kept apart from a session left unfinished (st) stay extras */
function xSame(sid,it){const p=BYID[sid];if(!p)return null;const e=p.ex.find(e=>e.id===it.id)||p.ex.find(e=>engBase(e)===it.name);return e?e.id:null}
function xFold(d){let moved=false;sessionsOn(d).forEach(p=>{const doc=state.sessions[p.sid];if(!doc.xs)return;
  doc.xs.forEach(it=>{const id=xSame(p.sid,it);if(!id)return;const keep=[];
    it.sets.forEach(x=>{if(!x.d||x.st){keep.push(x);return}const arr=doc.sets[id]=doc.sets[id]||[];arr.push({v:x.v,d:true,o:maxOrdOf(doc)+1});moved=true});it.sets=keep});
  });return moved}
/* where extras land on a day: its finished session if it has one, else that day's own extras */
function xHost(d){const ss=sessionsOn(d);return ss.length?state.sessions[ss[0].sid]:(state.dayx[d]=state.dayx[d]||{date:d,xs:null})}
/* a day of extras only, moved whole to a picked day */
function moveExtras(nd){const src=state.dayx[curDay];if(!src||sessionsOn(curDay).length||!nd||nd>today()||nd===curDay)return false;
  const to=xHost(nd);xJoin(to,src);delete state.dayx[curDay];if(!sessionsOn(nd).length)editX=true;else editX=false;
  curDay=nd;$("#sheetBody").dataset.day=nd;planDirty=true;return true}
/* one extra (a row with its sets) moved to a picked day; the sheet stays on this day */
function moveItem(k,nd){const doc=xDocFor(curDay,false);if(!doc||!doc.xs||!doc.xs[k]||!nd||nd>today()||nd===curDay)return false;
  const it=doc.xs.splice(k,1)[0],to=xHost(nd);to.xs=(to.xs||[]).concat([it]);
  if(!doc.xs.length){doc.xs=null;if(state.dayx[curDay]===doc&&!doc.note)delete state.dayx[curDay]}planDirty=true;return true}
const CAL_ICO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
/* the date picker: a round key with the phone's own date picker over it, today at the latest */
const datePick=(mv,k,d,cls)=>'<label class="mini dpick'+(cls||'')+'" aria-label="'+T('改日期','Change the date')+'">'+CAL_ICO+'<input type="date" data-mv="'+mv+'"'+(k!=null?' data-k="'+k+'"':'')+' value="'+d+'" max="'+today()+'"></label>';
function dropSet(doc,id,i){const arr=doc.sets[id],x=arr[i];if(!x)return;arr.splice(i,1);if(x.d&&x.o)Object.values(doc.sets).forEach(r=>r.forEach(y=>{if(y.o>x.o)y.o--}));if(typeof SFX!=="undefined")SFX.off()}
function extrasHtml(d){const doc=xDocFor(d,false),items=(doc&&doc.xs)||[],have=new Set(items.map(i=>i.id));
  const moving=(editSid&&sessionsOn(d).some(p=>p.sid===editSid))||editX;
  const rows=items.map((it,k)=>{const unit=it.unit==="秒"?T(" 秒"," s"):"",v=pending[it.id]!=null?pending[it.id]:(lastVal(it.id)??(it.id==="pullup"?1:10));pending[it.id]=v;
    return '<div class="xitem"><div class="row"><button type="button" class="sp xname" data-act="xren" data-k="'+k+'" aria-label="'+T('编辑动作','Edit the move')+'"><b>'+esc(xName(it))+'</b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button>'+(moving&&it.sets.some(x=>x.d)?datePick("x",k,d):'')+'</div>'
      +'<div class="xsets">'+it.sets.filter(x=>x.d).map((x,i)=>'<span class="pill ac xchip" tabindex="0" data-k="'+k+'" data-i="'+i+'" aria-label="'+T('长按：删掉这一组','Hold: delete this set')+'">'+x.v+unit+'</span>').join('')+'</div>'
      +'<div class="row xstep"><button class="mini" data-act="xv" data-id="'+it.id+'" data-dv="-1" aria-label="'+T('减','Less')+'">−</button><b class="n">'+v+'</b><button class="mini" data-act="xv" data-id="'+it.id+'" data-dv="1" aria-label="'+T('加','More')+'">+</button>'
      +'<span class="sp"></span><button class="pill ac xlog" data-act="xlog" data-k="'+k+'"'+(v>0?'':' disabled')+'>'+T('记一组','Log a set')+'</button></div></div>'}).join('');
  const solo=!sessionsOn(d).length&&items.some(it=>it.sets.some(x=>x.d))&&!editSid;
  return '<p class="xhead">'+T('加练','Extra practice')+(solo?'<button class="pill'+(editX?' ac dsave':'')+'" data-act="xedit"'+(editX?' aria-label="'+T('保存','Save')+'"':'')+'>'+(editX?SAVE_ICON:T('修改','Edit'))+'</button>':'')+'</p>'+rows+'<div class="xadds"><button class="pill xpick" data-act="xpick">'+ICON.plus+T('加一个动作','Add a move')+'</button></div>'}
/* an extra set's chip: a tap only nudges it (and says to hold); held, the set menu lifts out of it with 🗑 */
/* a session brought back: the engine plans what follows from the records as they were, the sheet redraws if it is open */
function dayBack(sid){const doc=state.sessions[sid];if(doc&&BYID[sid]&&doc.ex)registerPlanned({[sid]:doc});engPlanAll();lsSave();if(typeof renderAll==="function")renderAll();if($("#sheet").classList.contains("on")&&$("#sheetBody").dataset.day===curDay)render()}
function xDrop(k,i){const h=sessionsOn(curDay)[0];undoable(T("删掉了一组","Set deleted"),h?[[state.sessions,h.sid]]:[[state.dayx,curDay]],()=>xDropNow(k,i),()=>dayBack(h&&h.sid))}
function xDropNow(k,i){const doc=xDocFor(curDay,false),it=doc&&doc.xs[k];if(!it)return;const done=it.sets.filter(x=>x.d),x=done[i];if(!x)return;it.sets.splice(it.sets.indexOf(x),1);
  if(!it.sets.length)doc.xs.splice(k,1);if(doc.xs&&!doc.xs.length&&state.dayx[curDay]===doc&&!doc.note)delete state.dayx[curDay];SFX.off();changed()}
function xChips(){document.querySelectorAll("#sheetBody .xchip").forEach(ch=>{holdBind(ch,()=>{ch._held=Date.now();chipMenu(ch,[["drop",ICON.trash,T('删掉这组','Drop set'),1]],()=>xDrop(+ch.dataset.k,+ch.dataset.i))});
  ch.addEventListener("click",()=>{if(Date.now()-(ch._held||0)<600)return;ch.classList.remove("hnudge");void ch.offsetWidth;ch.classList.add("hnudge");buzz("key");holdHint(ch)})})}
function render(){if(xFold(curDay)){lsSave();if(typeof planWatch==="function")planWatch(engPlanAll)}const d=curDay,dt=dateObj(d),ss=sessionsOn(d);
  const head=LANG==="en"?["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][dt.getDay()]+", "+MON_EN[dt.getMonth()]+" "+dt.getDate():(dt.getMonth()+1)+"月"+dt.getDate()+"日 周"+WD[dt.getDay()];
  const any=ss.length||(xDocFor(d,false)&&(xDocFor(d,false).xs||[]).some(it=>it.sets.some(x=>x.d)));
  const ed=(editSid&&ss.some(p=>p.sid===editSid))||(editX&&!ss.length&&state.dayx[d]),mv=ed?datePick("day",null,d):'';
  const html='<div class="sh-h"><h3>'+(d===today()?T('今天','Today'):head)+'</h3>'+mv+(typeof cycOn==="function"&&cycOn()&&d<=today()?'<button class="mini cyck" data-act="cyc" aria-pressed="'+cycPeriod(d)+'" aria-label="'+T('经期','Period')+'">'+CYC_ICON+'</button>':'')+(any&&!editSid&&!editX?'<button class="mini" data-act="tshare" aria-label="'+T('分享','Share')+'">'+ICON.share+'</button>':'')+(editSid||editX?'':'<button class="mini" data-act="close" aria-label="'+T('保存并关闭','Save and close')+'">'+SAVE_ICON+'</button>')+'</div>'
    +(d===today()?'<p class="muted" style="font-size:12px;margin:-8px 0 12px">'+head+'</p>':'')
    +(ss.length?ss.map(sessHtml).join(''):'<p class="muted" style="font-size:13px">'+T('这天没有完成的训练','No finished session this day')+'</p>')
    +extrasHtml(d);
  const body=$("#sheetBody"),sc=$("#sheet .panel").scrollTop;
  if($("#sheet").classList.contains("on")&&body.dataset.day===d){body.innerHTML=html;$("#sheet .panel").scrollTop=sc}else{openSheet(html);body.dataset.day=d}xChips()}
function openDay(d){if(d==="today")d=today();if(d>today())return;curDay=d;editSid=null;editX=false;Object.keys(pending).forEach(k=>delete pending[k]);
  if(typeof run!=="undefined"&&run&&!run.finished)closeRun();$("#sheetBody").dataset.day="";render()}
window.p1OpenDay=openDay;window.p1ResetSession=resetSession;
/* after a record moves day, the engine plans what comes next again from the records in their new order (planWatch
   writes to the inbox what that changed); also when the sheet is closed mid-edit */
function replan(){if(!planDirty)return;planDirty=false;planWatch(engPlanAll);lsSave();if(typeof renderAll==="function")renderAll()}
new MutationObserver(()=>{if(!$("#sheet").classList.contains("on")){editX=false;replan()}}).observe($("#sheet"),{attributes:true,attributeFilter:["class"]});
function changed(){if(typeof engFree==="function"&&engFree())engPlanAll();lsSave();if(typeof renderAll==="function")renderAll();render();if(typeof finRefresh==="function")finRefresh()}
document.addEventListener("change",e=>{const t=e.target;if(!t.matches||!t.matches(".dpick input[data-mv]")||!curDay)return;const nd=t.value;
  const ok=t.dataset.mv==="x"?moveItem(+t.dataset.k,nd):editSid?moveSession(editSid,nd):editX&&moveExtras(nd);
  if(ok){if(typeof SFX!=="undefined")SFX.tap();lsSave();if(typeof renderAll==="function")renderAll();render();okTick()}else render()});
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="cal"){openDay(b.dataset.d);return}
  if(!curDay||!$("#sheet").classList.contains("on")||$("#sheetBody").dataset.day!==curDay)return;
  if(a==="cyc"){cycToggle(curDay);if(typeof SFX!=="undefined")SFX.tap();changed();return}
  if(a==="tshare"){if(typeof SFX!=="undefined")SFX.tap();finShare(curDay);return}
  if(a==="dreset"){const sid=b.dataset.sid,p=BYID[sid];if(!p)return;
    holdDone(b,()=>{undoable(LAB(p)+T(" 回到可练"," is ready again"),[[state.sessions,sid],[state.dayx,curDay]],()=>{resetSession(sid);lsSave()},()=>dayBack(sid));changed()},T('再点一次，「'+LAB(p)+'」退回没练的样子（加练会留下）','Tap again to put '+LAB(p)+' back as not done (extra practice stays)'));return}
  if(a==="dtpl"){if(typeof SFX!=="undefined")SFX.tap();TPL.saveFrom(b.dataset.sid,()=>render());return}
  if(a==="dedit"){const was=editSid;editSid=was===b.dataset.sid?null:b.dataset.sid;if(was&&!editSid){planDirty=false;planWatch(engPlanAll);changed();okTick()}else render();editKeyIn(a,b.dataset.sid);return}
  if(a==="xedit"){editX=!editX;if(!editX){replan();okTick()}render();editKeyIn(a);return}
  if(a==="dsv"||a==="dst"||a==="ddel"||a==="dadd"){const sid=b.dataset.sid,doc=state.sessions[sid],id=b.dataset.e,arr=doc.sets[id]=doc.sets[id]||[],i=+b.dataset.i,x=arr[i],e=BYID[sid].ex.find(y=>y.id===id);
    if(a==="dadd"){const l=arr[arr.length-1];arr.push({v:l?l.v:(e?e.target:1),d:true,o:maxOrdOf(doc)+1});if(typeof SFX!=="undefined")SFX.tap()}
    else if(a==="ddel"){undoable(T("删掉了一组","Set deleted"),[[state.sessions,sid],[state.dayx,doc.date||curDay]],()=>{dropSet(doc,id,i);if(!reopenIfEmpty(sid))lsSave()},()=>dayBack(sid));if(!doc.done)changed();else{lsSave();render()}return}
    else if(a==="dsv"){const st=e&&e.unit==="秒"?5:1;x.v=Math.max(st,setCap((+x.v||0)+(+b.dataset.d)*st,e&&e.unit,x.v))}
    else{x.d=!x.d;if(x.d)x.o=maxOrdOf(doc)+1;else if(x.o){const o=x.o;delete x.o;Object.values(doc.sets).forEach(r=>r.forEach(y=>{if(y.o>o)y.o--}))}}
    if(reopenIfEmpty(sid)){changed();return}
    lsSave();render();return}
  if(a==="xv"){const id=b.dataset.id,it=(xDocFor(curDay,false).xs||[]).find(i=>i.id===id),st=it&&it.unit==="秒"?5:1;pending[id]=setCap((pending[id]||0)+(+b.dataset.dv)*st,it&&it.unit,pending[id]);render();return}
  if(a==="xlog"){const doc=xDocFor(curDay,true),it=doc.xs[+b.dataset.k];if(!(+pending[it.id]>0))return;it.sets.push({v:pending[it.id],d:true});if(curDay===today()&&typeof wxMark==="function")wxMark();if(typeof SFX!=="undefined")SFX.tick();if(curDay===today())celebrate(1,0,T(xName(it)+" 加练 +1 组",xName(it)+" · extra set +1"));changed();return}
  /* an extra picked by mistake: tap its name to pick the right move; its sets stay (a move the day's session has
     takes them in, xFold) */
  if(a==="xren"){const doc=xDocFor(curDay,false),k=+b.dataset.k,it=doc&&doc.xs&&doc.xs[k],d=curDay;if(!it)return;
    const have=new Set(doc.xs.filter(x=>x!==it).map(i=>i.id));
    movePick(have,mv=>{if(curDay!==d||!doc.xs.includes(it))return;const old=it.id;it.id=mv.id;it.name=mv.name;it.unit=mv.unit;delete it.en;if(mv.en&&mv.en!==mv.name&&!qOf(mv.id))it.en=mv.en;
      if(pending[old]!=null){pending[mv.id]=pending[old];delete pending[old]}if(typeof SFX!=="undefined")SFX.tap();changed()},T('编辑动作','Edit the move'),undefined,it,changed);return}
  if(a==="xpick"){const doc=xDocFor(curDay,false),have=new Map(((doc&&doc.xs)||[]).map(i=>[i.id,i])),d=curDay;
    /* one already there: not a second copy; its row is brought into view for the next set */
    movePick(new Set(),mv=>{if(curDay!==d)return;if(mv.have){const k=((xDocFor(d,false)||{}).xs||[]).findIndex(x=>x.id===mv.id);
        const r=document.querySelector('#sheet [data-act="xren"][data-k="'+k+'"]');if(r)r.closest(".xitem").scrollIntoView({block:"center",behavior:"smooth"});if(typeof SFX!=="undefined")SFX.tap();return}
      const doc=xDocFor(d,true);doc.xs=doc.xs||[];const it={id:mv.id,name:mv.name,unit:mv.unit,sets:[]};if(mv.en&&mv.en!==mv.name&&!qOf(mv.id))it.en=mv.en;
      doc.xs.push(it);pending[mv.id]=lastVal(mv.id)??(mv.last>0?mv.last:(mv.id==="pullup"?1:mv.unit==="秒"?30:10));lsSave();render()},undefined,have);return}
});
})();
