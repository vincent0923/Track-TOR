/* ---------- training engine: works out how the next session of each day could go from the last two ----------
   It never changes a session by itself: the next one is the last one again, and what could change is put to the user as
   questions (engAsks: more reps, more sets, slower, heavier, a harder move, or easier), applied only once answered
   (engAnswer; js/asks.js draws them). A day with its engine off (day.ai === false) asks nothing. Free training with no
   plan (plan.id "free") still gets a suggested session (engPlanSession), as nothing is fixed there.
   No AI, only published rules (the sources are in the plan's i, js/infodata.js "plan"): add reps within the range
   (repetition progression, Plotkin et al. 2022), step up only after two sessions in a row at the top (ACSM 2009: two
   consecutive sessions above the target before adding load, then 2–10% more), 5–12 working sets a
   session (Schoenfeld, Ogborn & Krieger 2017), a rep no longer than about 8 s (Schoenfeld, Ogborn & Krieger 2015: 0.5–8 s
   a rep grows muscle alike, past 10 s less), and less work after two sessions in a row short of the target (a deload:
   volume cut, intensity kept; Bell et al. 2023, Pritchard et al. 2015).
   Sessions already started (a tick or an edited number) are left alone.
   Planned sessions keep their exercises in doc.ex and the reasons in doc.why (see registerPlanned in js/core.js). */
const ENG_SETS_MIN=2,ENG_SETS_MAX=4,ENG_SESSION_MIN=5,ENG_SESSION_MAX=12,ENG_LOOK=2,ENG_AHEAD=1;
/* easier → harder; each step keeps its own id, so history follows the exercise actually done */
const ENG_LADDERS=[
  [{id:"incline",name:"斜板俯卧撑",en:"Incline push-ups"},{id:"std",name:"标准俯卧撑",en:"Push-ups"},{id:"decline",name:"下斜俯卧撑",en:"Decline push-ups"},
   {id:"diamond",name:"钻石俯卧撑",en:"Diamond push-ups"},{id:"archer",name:"弓箭手俯卧撑",en:"Archer push-ups"}],
  [{id:"ecc",name:"离心引体",en:"Negative pull-ups"},{id:"pullup",name:"引体向上",en:"Pull-ups"}],
  [{id:"row",name:"反向划船",en:"Inverted rows"},{id:"rowft",name:"抬脚反向划船",en:"Feet-up inverted rows"}],
  [{id:"situp",name:"仰卧起坐",en:"Sit-ups"},{id:"kneeraise",name:"悬垂举膝",en:"Hanging knee raises"},{id:"legraise",name:"悬垂举腿",en:"Hanging leg raises"}],
  [{id:"pike",name:"派克俯卧撑",en:"Pike push-ups"},{id:"pikeft",name:"抬脚派克俯卧撑",en:"Feet-up pike push-ups"}],
  [{id:"squat",name:"深蹲",en:"Squats"},{id:"splitsq",name:"分腿蹲",en:"Split squats"},{id:"bulgarian",name:"保加利亚分腿蹲",en:"Bulgarian split squats"}],
  [{id:"bridge",name:"臀桥",en:"Glute bridges"},{id:"slbridge",name:"单腿臀桥",en:"Single-leg glute bridges"}]];
/* ---------- plan presets: how many training days (1–3), what each is called and what it starts with ----------
   They differ only in data: the engine treats every day the same. Kinds are DAY_KINDS (js/core.js) whatever the names.
   settings.plan = {id, days:[{kind, zh, en, ex, ai, at, n}], from}: up to five days (the bowls, js/bowls.js). ai false = the
   engine is off for that day; at / n = when the day was last filled and how many sessions it had then: the next one takes
   the day's moves and numbers as they are, and from then on the last session is what carries on. */
const E=(id,name,en,unit,sets,target,extra)=>Object.assign({id,name,en,unit,sets,target},extra||{});
const STRETCH_E=E("stretch","拉伸","Stretch","分钟",1,5);
const PRESETS=[
  {id:"cyclist",zh:"打造上身薄肌：引体 + 俯卧撑",en:"Lean upper body: pull-ups + push-ups",
   days:[{kind:"push",zh:"推练",en:"Push",ex:[E("std","标准俯卧撑","Push-ups","个",3,8),E("incline","斜板俯卧撑","Incline push-ups","个",3,10),E("plank","平板支撑","Plank","秒",2,45),E("situp","仰卧起坐","Sit-ups","个",2,12),STRETCH_E]},
         {kind:"pull",zh:"拉练",en:"Pull",ex:[E("pullup","引体向上","Pull-ups","个",3,3,{note:"第一个做；留 1 个余力",noteEn:"Do first; leave 1 in reserve"}),E("row","反向划船","Inverted rows","个",3,10),E("hang","悬吊","Dead hang","秒",2,30),E("ecc","离心引体","Negative pull-ups","个",2,4),STRETCH_E]}]},
  {id:"full",zh:"全身紧致：每次练遍全身",en:"Toned all over: the whole body every time",
   days:[{kind:"push",zh:"全身",en:"Full body",ex:[E("std","标准俯卧撑","Push-ups","个",3,10),E("row","反向划船","Inverted rows","个",3,10),E("squat","深蹲","Squats","个",3,10),E("ecc","离心引体","Negative pull-ups","个",2,4),E("plank","平板支撑","Plank","秒",1,40),STRETCH_E]}]},
  {id:"upperlower",zh:"宽肩翘臀：上下肢 AB",en:"Broad shoulders, strong glutes: upper / lower",
   days:[{kind:"push",zh:"上肢",en:"Upper",ex:[E("std","标准俯卧撑","Push-ups","个",3,10),E("row","反向划船","Inverted rows","个",3,10),E("pike","派克俯卧撑","Pike push-ups","个",3,8),E("ecc","离心引体","Negative pull-ups","个",2,4),STRETCH_E]},
         {kind:"pull",zh:"下肢",en:"Lower",ex:[E("squat","深蹲","Squats","个",3,10),E("splitsq","分腿蹲","Split squats","个",3,8),E("bridge","臀桥","Glute bridges","个",3,10),E("plank","平板支撑","Plank","秒",2,45),STRETCH_E]}]},
  {id:"ppl",zh:"雕刻全身线条：推 / 拉 / 腿",en:"Sculpt every line: push / pull / legs",
   days:[{kind:"push",zh:"推",en:"Push",ex:[E("std","标准俯卧撑","Push-ups","个",3,10),E("pike","派克俯卧撑","Pike push-ups","个",3,8),E("incline","斜板俯卧撑","Incline push-ups","个",2,10),E("plank","平板支撑","Plank","秒",2,45),STRETCH_E]},
         {kind:"pull",zh:"拉",en:"Pull",ex:[E("pullup","引体向上","Pull-ups","个",3,3),E("row","反向划船","Inverted rows","个",3,10),E("hang","悬吊","Dead hang","秒",2,30),E("kneeraise","悬垂举膝","Hanging knee raises","个",2,10),STRETCH_E]},
         {kind:"third",zh:"腿",en:"Legs",ex:[E("squat","深蹲","Squats","个",3,10),E("splitsq","分腿蹲","Split squats","个",3,8),E("bridge","臀桥","Glute bridges","个",3,10),E("wallsit","靠墙静蹲","Wall sit","秒",2,30),STRETCH_E]}]}];
/* a move's English name from the templates and the 20-day plan, for records kept with only the Chinese one */
function engEnOf(id){for(const p of PRESETS)for(const d of p.days)for(const e of d.ex)if(e.id===id&&e.en)return engBaseEn(e)||e.en;
  for(const p of (typeof PROGRAM!=="undefined"?PROGRAM:[]))for(const e of p.ex)if(e.id===id&&e.en)return String(e.en).replace(/\s*\(.*\)/,"");return null}
/* the moves done so far, newest record of each: what a custom plan is built from */
function engMoves(){const out={};engRefAll().forEach(p=>{const doc=state.sessions[p.sid];p.ex.forEach(e=>{const a=(doc.sets&&doc.sets[e.id])||[],got=a.filter(x=>x.d).map(x=>+x.v||0);if(!got.length)return;
    out[e.id]={id:e.id,name:engBase(e),en:engBaseEn(e)||engBase(e),unit:e.unit,kind:p.kind,sets:Math.max(1,a.length),target:e.target,kg:e.kg||null,tempo:engTempo(e),got,date:doc.date||""}})});
  return Object.values(out)}
/* every move done so far, from sessions and from extra practice (activities left out) */
function knownMoves(){const mv={};engMoves().forEach(m=>mv[m.id]=m);
  freeLog(true).pool.forEach(m=>{if(mv[m.id]&&mv[m.id].date>=m.last)return;const g=freeGroup(m.id);
    mv[m.id]={id:m.id,name:m.name,en:m.en,unit:m.unit,kg:m.kg||null,kind:g==="pull"?"pull":g==="push"?"push":"third",sets:m.sets||3,target:m.min,tempo:null,got:Array(m.sets||3).fill(m.min),date:m.last}});
  const g=typeof mvGone==="function"?mvGone():[];return Object.values(mv).filter(m=>!engActivity(m)&&!g.includes(m.id))}
/* the training days as the page leaves them (js/bowls.js): days = [{kind, zh, en, ex, ai, tpl, same}]. A day marked same keeps
   its session and history as they are; a changed one starts from its new moves next time. Records are never touched, nor
   a session already begun */
function setDays(days,id){const old=state.settings.plan,od=k=>old&&old.days&&old.days.find(x=>x.kind===k);
  if(!days.length){setFreePlan();return}
  const nx=engNx();
  state.settings.plan={id:id||"custom",from:null,days:days.map(d=>{const o=od(d.kind);if(d.same&&o)return Object.assign({},o,{zh:d.zh,en:d.en,ai:d.ai});
    const nxt=nextOf(d.kind),begun=nxt&&engStarted(state.sessions[nxt.sid]);
    delete nx[d.kind];Object.entries(state.sessions).forEach(([sid,doc])=>{if(doc&&!doc.done&&doc.ex&&!engStarted(doc)&&BYID[sid]&&BYID[sid].kind===d.kind){delete doc.ex;doc.sets={}}});
    return Object.assign({kind:d.kind,zh:d.zh,en:d.en,ai:d.ai,ex:d.ex.map(e=>Object.assign({},e)),at:Date.now(),n:begun?nxt.day:lastDoneOf(d.kind).day},d.tpl?{tpl:d.tpl}:{})})};
  registerPlanned(state.sessions);engPlanCore();lsSave()}
function planKinds(){const pl=state.settings.plan;return pl&&pl.days&&pl.days.length?pl.days.map(d=>d.kind):["push","pull"]}
const ENG_STEP={};ENG_LADDERS.forEach((l,li)=>l.forEach((x,i)=>ENG_STEP[x.id]={li,i}));
/* rep ranges: strength moves 5–10, core moves 10–15; pull-ups and negatives may start lower */
/* the main exercise (the goal move) is never swapped for another: its reps (or seconds) just keep climbing */
function engRange(e){if(typeof isMain==="function"&&isMain(e)){const r=engRange0(e);return [r[0],999]}return engRange0(e)}
function engRange0(e){if(e.unit==="秒")return [20,60];if(e.id==="bridge"||e.id==="slbridge"||e.id==="squat")return [8,15];if(e.unit==="分钟")return [e.target,e.target];
  if(e.id==="situp"||e.id==="kneeraise"||e.id==="legraise")return [10,15];if(MOVE_OF[e.id]&&MOVE_OF[e.id].kg)return [8,12];if(MOVE_OF[e.id]&&MOVE_OF[e.id].part==="core")return [10,15];if(e.id==="pullup")return [1,10];if(e.id==="ecc")return [3,8];return [5,10]}
const engBase=e=>mvStd(e.id,e.name).replace(/（.*）/,""),engBaseEn=e=>(mvStd(e.id,e.en)||"").replace(/\s*\(.*\)/,"");
function engName(e){return {name:engBase(e)+(e.tempo?"（慢速 "+e.tempo+"）":""),en:engBaseEn(e)+(e.tempo?" (slow "+e.tempo+")":"")}}
function engDone(kind){return PROGRAM.filter(p=>p.kind===kind&&state.sessions[p.sid]&&state.sessions[p.sid].done)
  .sort((a,b)=>{const x=state.sessions[a.sid].date||"",y=state.sessions[b.sid].date||"";return x<y?-1:x>y?1:a.day-b.day})}
/* every finished session of any kind, oldest first: where a move's history is found when its own day has none
   (a custom plan can put a move on a different day than it used to be done on) */
function engDoneAll(){return ALL_KINDS.flatMap(engDone).sort((a,b)=>{const x=state.sessions[a.sid].date||"",y=state.sessions[b.sid].date||"";return x<y?-1:x>y?1:0})}
/* a lighter session (chosen at the start on a low-HRV morning, js/ready.js; doc.lite) counts as trained, but its numbers
   were cut on purpose, so the engine never learns from it: the next one is planned as if it hadn't happened */
const engLite=p=>!!(state.sessions[p.sid]&&state.sessions[p.sid].lite);
const engRef=kind=>engDone(kind).filter(p=>!engLite(p)),engRefAll=()=>engDoneAll().filter(p=>!engLite(p));
/* a custom plan, and free training, keep the user's own moves: harder means more reps, slower, more sets, never another move */
const engCustom=()=>!!(state.settings.plan&&(state.settings.plan.id==="custom"||state.settings.plan.id==="free"));
/* one exercise's result in one finished session */
/* extra practice is the user's own (a max test, a few sets for fun): it never feeds the engine, with a starting
   template or in free training; only the sessions do */
function engResult(p,id){const doc=state.sessions[p.sid],e=p.ex.find(x=>x.id===id);if(!e)return null;const a=(doc.sets&&doc.sets[id])||[];
  /* how a session felt (old records have it) is not used: only what was done counts */
  return {target:e.target,plan:+e.sets||0,planned:a.length||e.sets,got:a.filter(x=>x.d).map(x=>+x.v||0),tempo:engTempo(e),kg:+e.kg||0}}
/* the old programme wrote the tempo into the name */
function engTempo(e){return e.tempo||(/慢速\s*3-1-1/.test(e.name||"")?"3-1-1":null)}
const engMin=a=>a.length?Math.min(...a):0;
/* n: how many sets it is about; one good set of a session whose others were taken out says nothing about seven of them,
   so with fewer done than n, or than the session had planned (h.plan), it is neither all done nor at the top */
function engVerdict(h,lo,hi,n){const full=h.got.length>=h.planned&&h.got.length>0,all=full&&h.got.length>=Math.max(n||0,h.plan||0),mn=engMin(h.got);
  return {top:all&&mn>=hi,ok:all&&mn>=h.target,miss:!full||h.got.filter(v=>v<=h.target-2).length>=Math.ceil(h.planned/2)}}
/* the best single set of a move (engBest) is not what every set of it can be: with several, each leaves a few in reserve
   (Refalo et al. 2024: 1–2 in reserve grow muscle like failure; Senna et al. 2011: reps fall from set to set), 15–30% by
   how many sets there are (the shares are the app's own: no study sets them). Whoever does all their sets at a number has a best above it: they carry on from there */
const engShare=n=>[1,1,.85,.8,.75][n]||.7;
/* the best of the last 90 days (of all time with none), extras and hand-logged ones too; slow or loaded sets count on their own */
function engBest(e){const tp=engTempo(e),kg=+e.kg||0,out=[];
  if(tp||kg)engRefAll().forEach(p=>{const r=engResult(p,e.id);if(r&&r.tempo===tp&&r.kg===kg)r.got.forEach(v=>out.push([state.sessions[p.sid].date||"",v]))});
  else{setsOfMove(e.id).forEach(x=>out.push(x));if(isMain(e))mainSeries().forEach(x=>out.push([x.date,x.y]))}
  const cut=ymdAdd(today(),-90),near=out.filter(x=>String(x[0])>=cut);return (near.length?near:out).reduce((a,x)=>Math.max(a,+x[1]||0),0)}
/* the most each of n sets should ask for after result h */
function engCapOf(e,h,n){const ok=h.got.length>=h.planned&&h.got.length>0,mn=ok?engMin(h.got):0,st=e.unit==="秒"?5:1;
  return Math.max(st,Math.floor(engShare(n)*Math.max(engBest(e),mn/engShare(h.got.length))/st+1e-6)*st,n<=h.got.length?mn:0)}
/* moves that tire the same muscles: chin-ups, wide pull-ups and pull-ups in one session are one long row of sets, not each a
   fresh start. A move whose number is its best (or that has no record yet: a pull-up grip is then taken at 80% of the best
   grip, an estimate of the app's own) comes down to what that many sets leave room for, unless that was done lately (engHeld) */
const ENG_GRIPS=["pullup","chinup","widepull","closepull","neutpull"],
  ENG_KIN=[ENG_GRIPS.concat("ecc","bandpu"),["std","incline","decline","diamond","archer","widepu","kneepu","closepu","pushup","pike","pikeft","dip","benchdip"]];
const engFam=e=>e.unit==="个"&&!+e.kg&&ENG_KIN.find(l=>l.includes(e.id));
/* the sets of the session that work what e works, by ex, or (sets given) those done */
const engKin=(ex,e,sets)=>{const f=engFam(e),n=x=>sets?(sets[x.id]||[]).filter(y=>y.d).length:+x.sets||0;return ex.filter(x=>x.id===e.id||f&&f.includes(x.id)&&engFam(x)).reduce((a,x)=>a+n(x),0)};
/* done lately: all of e's sets at its number, among as many sets for the same muscles */
const engHeld=(e,kin)=>engRefAll().slice(-12).some(p=>{const r=engResult(p,e.id);return r&&r.tempo===engTempo(e)&&r.kg===(+e.kg||0)&&r.got.length>=e.sets&&engMin(r.got)>=e.target&&(e.sets>1||engKin(p.ex,e,state.sessions[p.sid].sets||{})>=kin)});
function engGuess(e){const b=engBest(e);if(b||!ENG_GRIPS.includes(e.id))return b;
  return Math.max(0,...ENG_GRIPS.map(id=>engBest({id,unit:"个"})))*.8*(engTempo(e)?.7:1)}
function engTogether(ex){return ex.map(e=>{const n=engKin(ex,e);if(n<=e.sets)return e;const b=engGuess(e),c=Math.max(1,Math.floor(engShare(n)*b+1e-6));
  if(!b||e.target<b||e.target<=c||engHeld(e,n))return e;
  return Object.assign({},e,{target:c,why:"这次练同一处的动作加起来有 "+n+" 组，不会每组都到最好，所以每组排 "+c+" 个，留一点余力",whyEn:n+" sets in this session work the same muscles; not every one can be your best, so each is "+c+", with a little in reserve"})})}
/* a number not managed in every set, and at the best or far off, comes down to that; otherwise it stays */
function engEase(e,h,n,t){const v=engVerdict(h,1,9999,n);if(v.ok||e.unit==="分钟"||!h.got.length)return t;const c=engCapOf(e,h,n);return t>c&&(v.miss||t>=engBest(e))?c:t}
/* one more a set than the last time: at once while that is under the best, at the best or past it only after two sessions in
   a row with every set done */
function engMoreOk(e,H,t){const b=engBest(e);return t<b||H.length>1&&H.slice(-2).every(h=>engVerdict(h,1,9999,e.sets).ok)}
const engEaseWhy=(e,t)=>{const b=engBest(e),s=e.unit==="秒";return {why:"你最好的一组是 "+b+(s?" 秒":" 个")+"，不会每组都做得到，所以每组排 "+t+(s?" 秒":" 个")+"，留一点余力",whyEn:"Your best set is "+b+(s?" s":"")+"; not every set can be that, so each is "+t+(s?" s":"")+", with a little in reserve"}};
function engHist(h){return h.got.length?h.got.join("·"):"没做"}
/* plan one exercise from its history (oldest first); returns the new definition and why */
function engPlanEx(e,H,inSession){
  const n=Object.assign({},e),[lo,hi]=engRange(e),last=H[H.length-1],V=H.map(h=>engVerdict(h,lo,hi,e.sets)),lv=V[V.length-1];
  /* the second session ahead is planned as if the one before goes to plan: say so, it is not a real record */
  const LZ=last&&last.sim?"如果上一次照计划练完：":"上次 ",LE=last&&last.sim?"If the session before goes to plan: ":"Last time ";
  const say=(zh,en)=>{n.why=zh.replace(/^上次 /,LZ);n.whyEn=en.replace(/^Last time /,LE);return n};
  if(e.unit==="分钟")return say("保持","Kept");
  if(!last)return say("还没有记录，先按这个练","No record yet; start here");
  /* the numbers carry on from the last record: a plan just picked starts its moves at the preset's numbers, which
     must not pull a move back below where its own history already is */
  if(last.target!=null&&+last.target>e.target){e=Object.assign({},e,{target:+last.target});n.target=e.target}
  const tops=V.filter(v=>v.top).length,misses=V.filter(v=>v.miss).length,hist=engHist(last),histE=hist;
  if(!last.sim){const c=engEase(e,last,e.sets,e.target);if(c<e.target){n.target=c;return Object.assign(n,engEaseWhy(e,c))}}
  /* at the top: first slow the lowering (3-1-1), then one more set, and only then a harder move, so a new move
     (decline push-ups, say) never turns up while the easier one still has room */
  const levelUp=()=>{const st=engCustom()?null:ENG_STEP[e.id];
    if(e.unit!=="秒"&&!e.tempo&&e.id!=="pullup"){n.tempo="3-1-1";n.target=Math.max(lo,6);return say("上次 "+hist+"，到顶了，改成慢速 3-1-1","Last time "+histE+", at the top: slow 3-1-1 tempo")}
    if(e.sets<ENG_SETS_MAX){n.sets=e.sets+1;n.addSet=e.sets;n.target=e.unit==="秒"?hi:Math.max(lo,hi-3);return say("上次 "+hist+"，到顶了，加一组","Last time "+histE+", at the top: one more set")}
    if(e.unit!=="秒"&&st){const next=ENG_LADDERS[st.li][st.i+1];
      if(next&&!inSession.has(next.id)){n.id=next.id;n.name=next.name;n.en=next.en;n.tempo=null;n.note=null;n.noteEn=null;n.sets=Math.max(ENG_SETS_MIN,e.sets-1);n.target=engRange(n)[0]+1;
        return say("上次 "+hist+"，到顶了，换 "+next.name,"Last time "+histE+", at the top: moving to "+next.en)}}
    n.target=hi;return say("已经是最高档，保持","Already at the top; kept")};
  const levelDown=()=>{const st=engCustom()?null:ENG_STEP[e.id];
    if(e.unit!=="秒"&&st&&st.i>0&&e.id!=="pullup"&&!isMain(e)){const prev=ENG_LADDERS[st.li][st.i-1];
      if(!inSession.has(prev.id)){n.id=prev.id;n.name=prev.name;n.en=prev.en;n.tempo=null;n.note=null;n.noteEn=null;n.target=Math.min(8,engRange(n)[1]);
        return say("最近几次没达标（"+hist+"），先退到 "+prev.name,"Missed recently ("+histE+"): back to "+prev.en)}}
    if(e.tempo){n.tempo=null;n.target=Math.min(8,hi);return say("最近几次没达标，先去掉慢速","Missed recently: normal tempo again")}
    if(e.sets>ENG_SETS_MIN){n.sets=e.sets-1;n.target=lo;return say("最近几次没达标，少一组","Missed recently: one set fewer")}
    n.target=lo;return say("最近几次没达标，回到 "+lo,"Missed recently: back to "+lo)};
  const step=e.unit==="秒"?5:1;
  /* a harder step (slower, a set more, a harder move) needs two sessions in a row at the top of the range */
  if(tops>=2)return levelUp();
  if(lv.ok){
    /* within the range, one more rep (or 5 s) a set, from the fewest actually done */
    const t=Math.max(e.target,engMin(last.got))+step;
    if(!last.sim&&!engMoreOk(e,H,t)){n.target=t-step;return say("上次 "+hist+"，再这样做到一次就往上加","Last time "+histE+": once more like that and it steps up")}
    if(t>hi){n.target=hi;return say("上次 "+hist+"，到顶了，再到顶一次就往上加","Last time "+histE+", at the top: once more and it steps up")}
    n.target=t;const u=e.unit==="秒"?" 秒":" 个";return say("上次 "+hist+"，下次每组 "+t+u,"Last time "+histE+": "+t+(e.unit==="秒"?" s":"")+" per set next")}
  if(misses>=2){const t=e.target-step;if(t<lo)return levelDown();n.target=t;return say("最近几次没达标（"+hist+"），下次每组 "+t+(e.unit==="秒"?" 秒":" 个"),"Missed recently ("+histE+"): "+t+" per set next")}
  const keep=()=>{if(lv.ok)n.target=Math.min(hi,Math.max(e.target,engMin(last.got)))};
  keep();const u0=e.unit==="秒"?" 秒":" 个";return say("上次 "+hist+"，保持每组 "+n.target+u0,"Last time "+histE+"; kept at "+n.target+(e.unit==="秒"?" s":""))}
/* the session cap: 5–12 working sets (stretching doesn't count) */
const ENG_CORE=new Set(["situp","kneeraise","legraise","bridge","slbridge"]);
function engTrimRank(e){return isMain(e)?4:e.unit==="秒"?0:ENG_CORE.has(e.id)?1:e.id==="pullup"?3:2}
function engCap(ex){const work=ex.filter(e=>e.unit!=="分钟");let tot=work.reduce((a,e)=>a+e.sets,0);const was=new Map(work.map(e=>[e,e.sets]));
  while(tot>ENG_SESSION_MAX){const e=work.filter(x=>x.sets>ENG_SETS_MIN).sort((a,b)=>engTrimRank(a)-engTrimRank(b)||b.sets-a.sets)[0];if(!e)break;e.sets--;tot--}
  while(tot<ENG_SESSION_MIN){const e=work.find(x=>x.sets<ENG_SETS_MAX);if(!e)break;e.sets++;tot++}
  work.forEach(e=>{if(e.addSet!=null&&e.sets<=e.addSet){e.why="已经到顶，但全场最多 12 组，这项保持 "+e.sets+" 组";e.whyEn="At the top, but 12 sets a session at most: kept at "+e.sets;return}
    if(e.sets<was.get(e)){e.why=(e.why?e.why+"；":"")+"全场最多 12 组，这项排 "+e.sets+" 组";e.whyEn=(e.whyEn?e.whyEn+"; ":"")+"12 sets a session at most: "+e.sets+" here"}});
  return ex}
/* plan a session of this kind from finished history H (list of {p} oldest first) plus optional simulated results */
/* a move the user keeps skipping (planned in the last two sessions of this kind, not one set done) leaves the plan;
   with only one session so far, one skip is enough. The goal move always stays */
function engSkipped(hist,id){const had=hist.filter(p=>p.ex.some(e=>e.id===id)).slice(-2);if(!had.length||(had.length<2&&hist.length>1))return false;
  return had.every(p=>{const a=(state.sessions[p.sid].sets||{})[id]||[];return !a.some(x=>x.d)})}
function engPlanSession(kind,hist,sim,base){
  base=base||engBaseFor(kind,hist);
  if(!engFree()&&hist.length){const ids=new Set(base.map(e=>e.id)),kept=[];
    base.forEach(e=>{if((typeof isMain==="function"&&isMain(e))||!engSkipped(hist,e.id)){kept.push(e);return}
      /* skipped a harder rung: go back to the one below it, if that isn't in the session already */
      const st=engCustom()?null:ENG_STEP[e.id],prev=st&&st.i>0?ENG_LADDERS[st.li][st.i-1]:null;
      if(prev&&!ids.has(prev.id)){ids.add(prev.id);kept.push(Object.assign({},e,{id:prev.id,name:prev.name,en:prev.en,tempo:null,note:null,noteEn:null}))}});
    if(kept.length)base=kept}
  const inSession=new Set(base.map(e=>e.id));
  /* two rough sessions in a row (2+ exercises missed in each) → a lighter session */
  const rough=p=>p.ex.filter(e=>{const r=engResult(p,e.id);if(!r)return false;const [lo,hi]=engRange(e);return e.unit!=="分钟"&&engVerdict(r,lo,hi).miss}).length>=2;
  const deload=!sim&&hist.length>=2&&rough(hist[hist.length-1])&&rough(hist[hist.length-2]);
  let ex=base.map(e=>{
    const tp=engTempo(e),win=hist.slice(-ENG_LOOK);let H=engFree()?[]:win.map(p=>[state.sessions[p.sid].date||"",engResult(p,e.id)]).filter(x=>x[1]&&x[1].tempo===tp);
    H=H.map(x=>x[1]);
    if(!H.length)H=engMoveHist(e.id).filter(r=>r.tempo===tp).slice(-ENG_LOOK);
    if(sim&&sim[e.id])H.push(sim[e.id]);
    const n=engPlanEx(Object.assign({sets:e.sets},e,{tempo:tp}),H.slice(-ENG_LOOK),inSession);
    if(n.id!==e.id){inSession.delete(e.id);inSession.add(n.id)}
    Object.assign(n,engName(n));return n});
  ex=engCap(ex);
  if(deload)ex.forEach(e=>{if(e.unit!=="分钟"){e.sets=Math.max(ENG_SETS_MIN,Math.round(e.sets*0.6));e.why="连续两次多个动作没达标，这次减量恢复";e.whyEn="Two rough sessions in a row: a lighter one to recover"}});
  ex=engTogether(ex);
  return ex.map(e=>({id:e.id,name:e.name,en:e.en,unit:e.unit,target:e.target,sets:e.sets,note:e.note||null,noteEn:e.noteEn||null,tempo:e.tempo||null,kg:e.kg||null,why:e.why,whyEn:e.whyEn}))}
function engBaseFor(kind,hist){const pl=state.settings.plan,day=pl&&pl.days&&pl.days.find(d=>d.kind===kind),last=hist[hist.length-1];
  const ld=last&&state.sessions[last.sid].date||"";
  /* a day can start over on its own date (a template put on it, js/tpl.js) without the other days starting over */
  const fr=day&&(day.from||pl.from);
  if(day&&(!last||(day.n!=null?last.day<=day.n:fr&&ld<=fr)))return day.ex.map(e=>Object.assign({},e));
  return last?last.ex:(nextOf(kind)||PROGRAM.find(p=>p.kind===kind)).ex}
function engStarted(doc){return !!(doc&&(doc.lite||doc.edited||Object.values(doc.sets||{}).some(a=>a.some(x=>x.d))))}
function engWrite(sid,kind,ex){const m=/-(\d+)$/.exec(sid),day=+m[1];
  let doc=state.sessions[sid];if(!doc){doc=state.sessions[sid]={sid,done:false,date:null,sets:{},mig:1}}
  doc.ex=ex;doc.sets={};ex.forEach(e=>{doc.sets[e.id]=Array.from({length:e.sets},()=>({v:e.target,d:false}))});
  registerPlanned({[sid]:doc})}
/* plan the next one of each kind; returns true when anything changed. Only the next: what comes after depends on how
   that one goes, so it isn't guessed (planning ahead on the guess read like a real record and changed under the user) */
/* ---------- free training: no plan picked ----------
   The suggestion grows out of whatever the user logs (sessions and extra practice alike): every strength move of the
   last 3 weeks is in a pool (walking, cycling and the like are kept as records but never suggested); a session takes
   as many moves as the user usually does, at least 2 and 5 sets, the body part trained longest ago first, the same move
   not two days running; each move carries on from its own last record. Only one move so far: one from another part is
   added. settings.plan = {id:"free", days:[one day]}; a new user who never picked a plan is on it. */
const FREE_GROUP={std:"push",decline:"push",diamond:"push",archer:"push",incline:"push",pike:"push",pikeft:"push",pushup:"push",
  pullup:"pull",row:"pull",rowft:"pull",ecc:"pull",hang:"pull",squat:"legs",splitsq:"legs",bulgarian:"legs",bridge:"legs",slbridge:"legs",wallsit:"legs",
  plank:"core",situp:"core",kneeraise:"core",legraise:"core"};
const freeGroup=id=>{if(FREE_GROUP[id])return FREE_GROUP[id];const m=MOVE_OF[id];if(!m)return id;return m.arm||{chest:"push",shoulder:"push",back:"pull",core:"core",leg:"legs"}[m.part]};
const FREE_GROUP_NAME={push:["推","Push"],pull:["拉","Pull"],legs:["腿","Legs"],core:["核心","Core"]};
const FREE_STARTERS={core:E("plank","平板支撑","Plank","秒",2,30),legs:E("squat","深蹲","Squats","个",3,10),pull:E("row","反向划船","Inverted rows","个",3,8),push:E("std","标准俯卧撑","Push-ups","个",3,8)};
const engActivity=m=>m.unit==="分钟"||m.unit==="km"||/散步|走路|步行|跑步|慢跑|骑|游泳|徒步|爬山|walk|run|jog|ride|cycl|bike|swim|hike/i.test((m.name||"")+" "+(m.en||""));
function engFree(){const pl=state.settings.plan;return !!(pl&&pl.id==="free")}
function freePlanDoc(){return {id:"free",days:[{kind:"push",zh:"自由练",en:"Free training",ex:[]}],from:today()}}
function setFreePlan(){state.settings.plan=freePlanDoc();
  Object.entries(state.sessions).forEach(([sid,doc])=>{if(doc&&!doc.done&&doc.ex&&!engStarted(doc)){delete doc.ex;doc.sets={}}});
  registerPlanned(state.sessions);engPlanAll();lsSave()}
/* one move's results, oldest first, from finished sessions */
function engMoveHist(id){const out=[];
  engRefAll().forEach(p=>{const r=engResult(p,id);if(r&&r.got.length)out.push([state.sessions[p.sid].date||"",r])});
  return out.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0).map(x=>x[1])}
/* the strength moves of the last 3 weeks, each with its newest record, and which moves each day had; from sessions only
   (extra practice never feeds the engine); withX also lists moves done as extras, however long ago, for choosing moves
   (knownMoves): a move of one's own never drops out of the lists */
function freeLog(withX){const cut=withX?"":ymdAdd(today(),-21),mv={},days={};
  const gone=typeof mvGone==="function"?mvGone():[],note=(id,name,en,unit,d,got,sets)=>{if(!d||d<cut||gone.includes(id))return;const m={id,name,en:en||name,unit};if(engActivity(m)||m.unit==="分钟")return;
    const o=mv[id]=mv[id]||Object.assign(m,{last:"",n:0});if(d>=o.last){o.last=d;o.name=name;o.en=en||name;o.unit=unit;o.sets=sets;o.min=Math.min(...got)}o.n++;(days[d]=days[d]||new Set()).add(id)};
  engRefAll().forEach(p=>{const doc=state.sessions[p.sid];p.ex.forEach(e=>{const a=(doc.sets&&doc.sets[e.id])||[],got=a.filter(x=>x.d).map(x=>+x.v||0);if(got.length)note(e.id,engBase(e),engBaseEn(e),e.unit,doc.date,got,a.length)})});
  const xs=(d,items)=>(items||[]).forEach(it=>{const got=it.sets.filter(x=>x.d&&!x.st).map(x=>+x.v||0);if(got.length)note(it.id,window.p1XZh?p1XZh(it):it.name,window.p1XEn?p1XEn(it):it.en||engEnOf(it.id)||it.name,it.unit,d,got,got.length)});
  if(withX){Object.values(state.sessions).forEach(s=>{if(s&&s.date)xs(s.date,s.xs)});Object.values(state.dayx||{}).forEach(x=>{if(x&&x.date)xs(x.date,x.xs)})}
  return {pool:Object.values(mv),days}}
/* the moves for one free session; virtual = moves already planned in the sessions before it (treated as done then) */
function freeBase(virtual){virtual=virtual||{};const t=today(),{pool,days}=freeLog(),dn=d=>dnum(d);
  const recent=Object.keys(days).sort().slice(-3).map(d=>days[d].size).sort((a,b)=>a-b),med=recent.length?recent[Math.floor(recent.length/2)]:2;
  const n=Math.max(2,Math.min(5,med));
  const last=m=>virtual[m.id]||m.last,gLast={};pool.forEach(m=>{const g=freeGroup(m.id),l=last(m);if(!gLast[g]||l>gLast[g])gLast[g]=l});
  Object.keys(virtual).forEach(id=>{const g=freeGroup(id);if(!gLast[g]||virtual[id]>gLast[g])gLast[g]=virtual[id]});
  const ref=Object.values(virtual).sort().pop()||t,since=d=>dn(ref)-dn(d);
  const score=m=>since(gLast[freeGroup(m.id)])*10+since(last(m))-(since(last(m))<1?100:0);
  /* the part trained longest ago comes first, with all its moves; then the next part */
  const pick=pool.filter(m=>score(m)>-50).sort((a,b)=>score(b)-score(a)).slice(0,n);
  const ex=pick.map(m=>({id:m.id,name:m.name,en:m.en,unit:m.unit,sets:Math.min(ENG_SETS_MAX,Math.max(ENG_SETS_MIN,m.sets||3)),target:Math.max(1,m.min||1)}));
  /* nothing logged at all: the three most common first moves */
  if(!pool.length)return ["push","legs","core"].map(g=>Object.assign({},FREE_STARTERS[g])).concat([Object.assign({},STRETCH_E)]);
  /* too little: add a move for a part not trained yet */
  for(const g of ["core","legs","pull","push"]){if(ex.length>=2)break;if(ex.some(e=>freeGroup(e.id)===g)||pool.some(m=>freeGroup(m.id)===g&&since(last(m))<1))continue;ex.push(Object.assign({},FREE_STARTERS[g]))}
  if(ex.length<2)for(const g of ["core","legs","pull","push"]){if(ex.length>=2)break;if(!ex.some(e=>freeGroup(e.id)===g))ex.push(Object.assign({},FREE_STARTERS[g]))}
  return ex.concat([Object.assign({},STRETCH_E)])}
/* once the free log has settled into a pattern (the last 6 training days fall into 2–3 recurring kinds of day),
   offer to keep it as the user's own plan */
function freePattern(){if(!engFree())return null;const {days}=freeLog(),ds=Object.keys(days).sort().slice(-6);if(ds.length<6)return null;
  const sig=d=>[...new Set([...days[d]].map(freeGroup))].sort().join("+"),cnt={};ds.forEach(d=>{const k=sig(d);cnt[k]=(cnt[k]||0)+1});
  const keys=Object.keys(cnt).filter(k=>cnt[k]>=2);const cover=keys.reduce((a,k)=>a+cnt[k],0);
  if(keys.length<2||keys.length>3||cover<5)return null;
  const groups=keys.map(k=>k.split("+")),id=keys.sort().join("|");if(state.settings.freeHintOff===id)return null;
  return {id,groups:groups.sort((a,b)=>a.join()<b.join()?-1:1)}}
/* every re-plan writes the inbox a letter when a day not yet started changed (its moves, sets, targets or tempo),
   with the engine's reason for each; days that only now appear, and a change of plan, aren't letters */
function engPlanAll(){const pid=()=>{const p=state.settings.plan;return typeof p==="string"?p:p&&(p.id||"custom")},p0=pid(),a=engAhead(),r=engPlanCore();
  if(pid()===p0&&typeof inboxAdd==="function"){const b=engAhead(),L=[];
    Object.keys(b).forEach(sid=>{const B=b[sid];let A=a[sid];
      /* a day only now planned is a letter only for the numbers brought down (engEase), next to the last session's */
      if(!A){const l=engRef(B.kind).pop(),ex=l?B.ex.filter(e=>e.wz&&engResult(l,e.id)):[];if(!engFree()&&ex.length)L.push({kind:B.kind,day:B.day,ch:ex.map(e=>{const r=engResult(l,e.id);return {z:e.z,e:e.e,from:{s:r.planned,t:r.target,u:e.u,tp:e.tp},to:e}})});return}
      const ch=[],key=e=>[e.s,e.t,e.tp].join("|");
      B.ex.forEach((e,i)=>{const o=A.ex.find(x=>x.id===e.id)||(A.ex[i]&&!B.ex.some(y=>y.id===A.ex[i].id)?A.ex[i]:null);
        if(!o)ch.push({z:e.z,e:e.e,to:e});else if(o.id!==e.id||key(o)!==key(e))ch.push({z:o.id!==e.id?o.z+" → "+e.z:e.z,e:o.id!==e.id?o.e+" → "+e.e:e.e,from:o,to:e})});
      A.ex.forEach(o=>{if(B.ex.some(e=>e.id===o.id)||B.ex.some((e,i)=>A.ex[i]===o))return;const sk=engSkipped(engRef(B.kind),o.id);
        ch.push({z:o.z,e:o.e,from:o,wz:sk?"最近两次都没做，先拿掉":"",we:sk?"Skipped the last two times; left out for now":""})});
      if(ch.length)L.push({kind:B.kind,day:B.day,ch})});
    if(L.length)inboxAdd({id:"plan:"+Date.now(),k:"plan",L})}
  return r}
/* the days not yet started, as the letter needs them: names and reasons in both languages, the figures bare */
/* only days the engine planned itself (doc.ex): a day without it still shows the fixed programme's old numbers (after
   restoring a file or picking a plan), which were never the user's plan and would make a letter of nothing */
function engAhead(){const o={};PROGRAM.forEach(p=>{const s=state.sessions[p.sid];if(!s||!s.ex||s.done||engStarted(s))return;
  o[p.sid]={kind:p.kind,day:p.day,ex:p.ex.map(e=>({id:e.id,z:mvAka(e.id)||engBase(e),e:mvAka(e.id)||engBaseEn(e)||engBase(e),s:e.sets,t:e.target,tp:e.tempo?1:0,u:e.unit==="秒"?1:0,wz:e.why||"",we:e.whyEn||e.why||""}))}});return o}
/* days of a kind past the one just planned, not started: an older version planned two ahead; drop those guesses */
function engDropBeyond(kind,d){let n=0;PROGRAM.filter(q=>q.kind===kind&&q.day>d).forEach(q=>{const doc=state.sessions[q.sid];if(!doc||doc.done||engStarted(doc))return;
  delete state.sessions[q.sid];n++;const b=baseEx(q.sid);if(b)q.ex=b;else{PROGRAM.splice(PROGRAM.indexOf(q),1);delete BYID[q.sid]}});return n}
function engPlanCore(){let changed=false;
  /* a new user who never picked a plan trains free */
  if(!state.settings.plan&&!Object.values(state.sessions).some(s=>s&&s.done))state.settings.plan=freePlanDoc();
  if(engFree()){const kind="push",all=engDone(kind),hist=all.filter(p=>!engLite(p)),virtual={};let d=all.length?Math.max(...all.map(p=>p.day)):0,sim=null;
    for(let k=0;k<ENG_AHEAD;k++){d++;const sid=kind+"-"+pad(d),doc=state.sessions[sid],when=ymdAdd(today(),k+1);
      if(engStarted(doc)){BYID[sid].ex.forEach(e=>virtual[e.id]=when);continue}
      const ex=engPlanSession(kind,hist,sim,freeBase(virtual));
      const before=doc&&doc.ex?JSON.stringify(doc.ex):"";if(JSON.stringify(ex)!==before){engWrite(sid,kind,ex);changed=true}
      ex.forEach(e=>virtual[e.id]=when);sim={};ex.forEach(e=>sim[e.id]={target:e.target,planned:e.sets,got:Array(e.sets).fill(e.target),feel:null,sim:1})}
    if(engDropBeyond(kind,d))changed=true;
    if(changed)lsSave();return changed}
  const nx=engNx();
  planKinds().forEach(kind=>{const d=lastDoneOf(kind).day+1,sid=kind+"-"+pad(d),doc=state.sessions[sid];
    if(!engStarted(doc)){
      /* numbers the older engine had already set for a session not begun stay as they were shown */
      if(nx._old&&doc&&doc.ex)nx[kind]={sig:engSig(kind),ex:doc.ex};
      const ex=engNext(kind),before=doc&&doc.ex?JSON.stringify(doc.ex):"";if(JSON.stringify(ex)!==before){engWrite(sid,kind,ex);changed=true}}
    if(engDropBeyond(kind,d))changed=true});
  if(nx._old){delete nx._old;changed=true}
  if(changed)lsSave();
  return changed}
/* ---------- the next session of a day, and the questions about it ---------- */
const engDayOf=kind=>{const pl=state.settings.plan;return pl&&pl.days&&pl.days.find(d=>d.kind===kind)||null};
const engAiOn=kind=>{const d=engDayOf(kind);return !(d&&d.ai===false)};
/* settings.nx = {kind: {sig, ex}}: the next session as the user answered it, good only while what it was built on (sig) stands.
   The number the sig starts with goes up when the suggestions themselves were wrong: what was answered before is asked again.
   _old marks the first run after an update from the engine that set numbers by itself */
function engNx(){return state.settings.nx||(state.settings.nx={_old:1})}
function engSig(kind){const h=engDone(kind),l=h[h.length-1],d=engDayOf(kind);
  return "2/"+(d&&d.at||"")+"/"+(l?l.sid+":"+l.ex.map(e=>e.id+"="+((state.sessions[l.sid].sets||{})[e.id]||[]).filter(x=>x.d).map(x=>x.v).join(".")).join(";"):"")}
/* the last session again, with as many sets as were done (a session only ends with every set ticked or taken out, so fewer
   is the user's own choice). With the engine off, exactly as it was done; with it on, its targets stay (falling short is
   something to ask about) unless more was done than planned */
function engRepeat(p,ai){const doc=state.sessions[p.sid];return p.ex.map(e=>{const n=Object.assign({},e);delete n.why;delete n.whyEn;if(e.unit==="分钟")return n;
    const got=((doc.sets||{})[e.id]||[]).filter(x=>x.d).map(x=>+x.v||0).sort((a,b)=>a-b);if(!got.length)return n;
    const mid=got[Math.floor((got.length-1)/2)];n.sets=got.length;
    /* a set ticked at 0 (nothing managed) is no target: the last one stands */
    n.target=Math.max(1,ai?Math.max(+e.target||0,got[0]):mid||+e.target||1);
    if(ai){const h=engResult(p,e.id),c=engEase(e,h,n.sets,n.target);if(c<n.target){n.target=c;Object.assign(n,engEaseWhy(e,c))}}return n})}
function engNext(kind){const x=engNx()[kind];if(x&&x.sig===engSig(kind))return x.ex;
  const hist=engRef(kind),last=hist[hist.length-1],day=engDayOf(kind);
  const ex=day&&day.n!=null&&(!last||last.day<=day.n)?day.ex.map(e=>Object.assign({},e)):!last?engPlanSession(kind,hist,null,null):engAiOn(kind)?engTogether(engRepeat(last,true)):engRepeat(last,false);
  return ex.map(e=>Object.assign({id:e.id,name:engName(Object.assign({},e,{tempo:engTempo(e)})).name,en:engName(Object.assign({},e,{tempo:engTempo(e)})).en,unit:e.unit,target:e.target,sets:e.sets,note:e.note||null,noteEn:e.noteEn||null,tempo:engTempo(e),kg:e.kg||null},e.why?{why:e.why,whyEn:e.whyEn}:{}))}
/* slower, a step at a time: seconds down, held, up; the slowest is 8 s a rep */
const ENG_TEMPO=[null,"3-1-1","4-0-4"];
const engTempoUp=t=>!t?"3-1-1":t==="4-0-4"?null:"4-0-4";
const engKgStep=k=>k>=40?2.5:k>=10?1:.5;
/* what could change next time in this day: [{id, e, got, dir, why, whyEn, opts:[{k, to}]}], the first option the engine's
   pick. Nothing when the engine is off there, it has been answered, the session is under way, or there is nothing to say */
function engAsks(kind){if(engFree()||!engAiOn(kind)||!planKinds().includes(kind))return [];
  const x=engNx()[kind];if(x&&x.sig===engSig(kind))return [];
  const p=nextOf(kind),doc=p&&state.sessions[p.sid];if(!p||!doc||engStarted(doc))return [];
  const hist=engRef(kind),last=hist[hist.length-1],day=engDayOf(kind);if(!last||day&&day.n!=null&&last.day<=day.n)return [];
  const rough=q=>q.ex.filter(e=>{const h=engResult(q,e.id);return h&&e.unit!=="分钟"&&engVerdict(h,...engRange(e)).miss}).length>=2;
  const deload=hist.length>=2&&rough(last)&&rough(hist[hist.length-2]),total=p.ex.filter(e=>e.unit!=="分钟").reduce((a,e)=>a+e.sets,0),have=new Set(p.ex.map(e=>e.id));
  return p.ex.map(e=>{if(e.unit==="分钟")return null;const tp=engTempo(e),kg=+e.kg||0,[lo,hi]=engRange(e),step=e.unit==="秒"?5:1,opts=[],add=(k,to)=>opts.push({k,to}),
      out=(dir,why,whyEn)=>opts.length?{id:e.id,e,got:H[H.length-1].got,dir,why,whyEn,opts}:null;
    if(!isMain(e)&&engSkipped(hist,e.id)){const H=[{got:[]}];add("drop",null);return {id:e.id,e,got:[],dir:-1,why:"最近没练它",whyEn:"Not done lately",opts}}
    const H=engMoveHist(e.id).filter(h=>h.tempo===tp&&h.kg===kg).slice(-ENG_LOOK),l=H[H.length-1];if(!l)return null;
    const V=H.map(h=>engVerdict(h,lo,hi,e.sets)),lv=V[V.length-1],tops=V.filter(v=>v.top).length,misses=V.filter(v=>v.miss).length;
    const setUp=()=>{if(e.sets<ENG_SETS_MAX&&total<ENG_SESSION_MAX)add("set",{sets:e.sets+1,target:Math.min(e.target,engCapOf(e,l,e.sets+1))})},slow=()=>{const t=e.unit!=="秒"&&!(MOVE_OF[e.id]&&MOVE_OF[e.id].quick)&&engTempoUp(tp);if(t)add("slow",{tempo:t,target:Math.max(lo===1?1:Math.min(lo,e.target),Math.round(e.target*.7))})},
      heavy=()=>{if(kg&&kg+engKgStep(kg)<=KG_MAX)add("kg",{kg:kg+engKgStep(kg),target:Math.min(e.target,lo)})},hard=()=>{const s=ENG_STEP[e.id],n=s&&!isMain(e)&&ENG_LADDERS[s.li][s.i+1];if(n&&!have.has(n.id))add("hard",{id:n.id,name:n.name,en:n.en,tempo:null,note:null,noteEn:null,target:engRange0(Object.assign({},e,n))[0]+1})};
    if(deload){if(e.sets>1)add("less",{sets:Math.max(1,Math.round(e.sets*.6))});return out(-1,"连着两次好几个动作没达标","Several moves short, two times in a row")}
    if(tops>=2){heavy();if(e.id==="pullup"){setUp();slow()}else{slow();setUp()}hard();return out(1,"连着两次到顶","At the top two times in a row")}
    /* done once so far, every set of it: one more than what it came to, whatever number it was first given */
    if(H.length===1&&l.got.length>=Math.max(l.plan,e.sets)&&engMin(l.got)>=e.target&&e.target+step<=hi){add("rep",{target:e.target+step});return out(1,"第一次练它","First time doing it")}
    if(lv.ok){if(e.target+step>hi)return null;if(!engMoreOk(e,H,e.target+step))return null;add("rep",{target:e.target+step});setUp();slow();heavy();return out(1,"全做到了","All done")}
    /* already brought down to what every set can be */
    if(misses>=2&&e.target<l.target)return null;
    if(misses>=2){if(e.target-step>=Math.min(lo,e.target-step)&&e.target>step)add("rep-",{target:e.target-step});if(e.sets>1)add("set-",{sets:e.sets-1});if(kg>.5)add("kg-",{kg:Math.max(.5,kg-engKgStep(kg))});if(tp)add("fast",{tempo:null});return out(-1,"连着两次没达标","Short two times in a row")}
    return null}).filter(Boolean)}
/* the user's answers: picks = {move id: an option or null (stay)}; only what was agreed changes */
function engAnswer(kind,picks){const p=nextOf(kind);if(!p)return;const ex=p.ex.map(e=>{const o=picks[e.id];if(!o)return Object.assign({},e);if(o.k==="drop")return null;
    const n=Object.assign({},e,o.to);return Object.assign(n,engName(n))}).filter(Boolean);if(!ex.length)return;
  engNx()[kind]={sig:engSig(kind),ex};engWrite(p.sid,kind,ex);lsSave()}
/* telling the user when what lies ahead changes: planWatch(fn) notes the next open session of each kind, runs fn (which
   re-plans), and if any of those sessions' moves, sets, targets or tempo changed, shows a note listing each change with
   the engine's reason (tap or wait to close). Used where training results re-plan: finishing, editing or resetting a day */
function planSnap(){const out={};planKinds().forEach(k=>{const p=PROGRAM.filter(x=>x.kind===k&&!(state.sessions[x.sid]||{}).done).sort((a,b)=>a.day-b.day)[0];
  if(p)out[k]={sid:p.sid,lab:LAB(p),ex:p.ex.map(e=>({id:e.id,n:NS(e),t:e.target,s:e.sets,tp:e.tempo||"",u:e.unit,why:T(e.why||"",e.whyEn||e.why||"")}))}});return out}
/* which way a change goes: +1 harder (a harder variation, more sets × reps, a slower tempo), -1 eased, 0 even */
function planDir(o,e){const ld=x=>(+x.s||1)*(+x.t||0),why=String(e.why||"");
  if(/没达标|减量|missed|short of|rough|lighter|ease/i.test(why))return -1;
  if(o.id!==e.id||(!o.tp&&e.tp))return 1;
  const a=ld(o),b=ld(e);if(b<a&&/全场最多|sets a session at most/i.test(why))return 0;return b>a?1:b<a?-1:0}
function planWatch(fn){const a=planSnap();const r=fn();const b=planSnap(),lines=[];
  const fm=e=>e.s+" × "+e.t+(e.u==="秒"?T(" 秒"," s"):"")+(e.tp?" · "+tpLab(e.tp):"");
  Object.keys(b).forEach(k=>{const A=a[k],B=b[k];if(!A||A.sid!==B.sid&&!A.ex.length)return;const ch=[];
    B.ex.forEach((e,i)=>{const o=A.ex.find(x=>x.id===e.id)||(A.ex[i]&&!B.ex.some(y=>y.id===A.ex[i].id)?A.ex[i]:null);
      if(!o)ch.push({n:e.n,from:"",to:fm(e),why:e.why,d:1});else if(o.id!==e.id||o.t!==e.t||o.s!==e.s||o.tp!==e.tp)ch.push({n:o.id!==e.id?o.n+" → "+e.n:e.n,from:fm(o),to:fm(e),why:e.why,d:planDir(o,e)})});
    A.ex.forEach(o=>{if(!B.ex.some(e=>e.id===o.id)&&!B.ex.some((e,i)=>A.ex[i]===o))ch.push({n:o.n,from:fm(o),to:T("去掉","dropped"),why:"",d:-1})});
    if(ch.length)lines.push({lab:B.lab,ch})});
  if(lines.length&&engFree()&&typeof planNote==="function")planNote(lines);return r}
