/* ---------- training engine: plans the next session of each kind from the last two ----------
   No AI, just rules from proven methods: double progression (add reps up to the top of the range, then make the
   exercise harder and drop back), autoregulation from how each exercise felt (easy / right / hard) and how much the
   reps fell from the first set to the last, bodyweight progression ladders, a session cap of 5–12 working sets, and a
   lighter session after two rough ones in a row. Sessions already started (a tick or an edited number) are left alone.
   Planned sessions keep their exercises in doc.ex and the reasons in doc.why (see registerPlanned in js/core.js). */
const ENG_SETS_MIN=2,ENG_SETS_MAX=4,ENG_SESSION_MIN=5,ENG_SESSION_MAX=12,ENG_LOOK=2,ENG_AHEAD=1;
/* easier → harder; each step keeps its own id, so history follows the exercise actually done */
const ENG_LADDERS=[
  [{id:"incline",name:"斜板俯卧撑",en:"Incline push-ups"},{id:"std",name:"标准俯卧撑",en:"Push-ups"},{id:"decline",name:"下斜俯卧撑",en:"Decline push-ups"},
   {id:"diamond",name:"钻石俯卧撑",en:"Diamond push-ups"},{id:"archer",name:"弓箭手俯卧撑",en:"Archer push-ups"}],
  [{id:"ecc",name:"离心引体",en:"Negative pull-ups"},{id:"pullup",name:"标准引体",en:"Strict pull-ups"}],
  [{id:"row",name:"反向划船",en:"Inverted rows"},{id:"rowft",name:"抬脚反向划船",en:"Feet-up inverted rows"}],
  [{id:"situp",name:"仰卧起坐",en:"Sit-ups"},{id:"kneeraise",name:"悬垂举膝",en:"Hanging knee raises"},{id:"legraise",name:"悬垂举腿",en:"Hanging leg raises"}],
  [{id:"pike",name:"派克俯卧撑",en:"Pike push-ups"},{id:"pikeft",name:"抬脚派克俯卧撑",en:"Feet-up pike push-ups"}],
  [{id:"squat",name:"深蹲",en:"Squats"},{id:"splitsq",name:"分腿蹲",en:"Split squats"},{id:"bulgarian",name:"保加利亚分腿蹲",en:"Bulgarian split squats"}],
  [{id:"bridge",name:"臀桥",en:"Glute bridges"},{id:"slbridge",name:"单腿臀桥",en:"Single-leg glute bridges"}]];
/* ---------- plan presets: how many training days (1–3), what each is called and what it starts with ----------
   They differ only in data: the engine treats every day the same. Kinds are push / pull / third whatever the names.
   settings.plan = {id, days:[{kind, zh, en, ex}], from}: from = the date it was chosen; sessions planned after that
   start from the preset's moves (history of the same moves still sets the numbers). */
const E=(id,name,en,unit,sets,target,extra)=>Object.assign({id,name,en,unit,sets,target},extra||{});
const STRETCH_E=E("stretch","拉伸","Stretch","分钟",1,5);
const PRESETS=[
  {id:"cyclist",zh:"打造上身薄肌：引体 + 俯卧撑",en:"Lean upper body: pull-ups + push-ups",dz:"一切为了线条利落又结实的薄肌上身：一天推、一天拉，专攻胸、肩、背和手臂。适合想快速塑形的人。",de:"Everything aimed at a lean, defined, solid upper body: push one day, pull the next, for chest, shoulders, back and arms. For shaping up fast.",
   days:[{kind:"push",zh:"推练",en:"Push",ex:[E("std","标准俯卧撑","Push-ups","个",3,8),E("incline","斜板俯卧撑","Incline push-ups","个",3,10),E("plank","平板支撑","Plank","秒",2,45),E("situp","仰卧起坐","Sit-ups","个",2,12),STRETCH_E]},
         {kind:"pull",zh:"拉练",en:"Pull",ex:[E("pullup","标准引体","Strict pull-ups","个",3,3,{note:"第一个做；留 1 个余力",noteEn:"Do first; leave 1 in reserve"}),E("row","反向划船","Inverted rows","个",3,10),E("hang","悬吊","Dead hang","秒",2,30),E("ecc","离心引体","Negative pull-ups","个",2,4),STRETCH_E]}]},
  {id:"full",zh:"全身紧致：每次练遍全身",en:"Toned all over: the whole body every time",dz:"一周两三次、每次半小时左右，全身一起收紧，穿什么都更挺拔。适合时间少的人。",de:"Two or three half-hour sessions a week tighten everything at once, so whatever you wear sits better. For busy weeks.",
   days:[{kind:"push",zh:"全身",en:"Full body",ex:[E("std","标准俯卧撑","Push-ups","个",3,10),E("row","反向划船","Inverted rows","个",3,10),E("squat","深蹲","Squats","个",3,10),E("ecc","离心引体","Negative pull-ups","个",2,4),E("plank","平板支撑","Plank","秒",1,40),STRETCH_E]}]},
  {id:"upperlower",zh:"宽肩翘臀：上下肢 AB",en:"Broad shoulders, strong glutes: upper / lower",dz:"一天练宽肩和挺拔的后背，一天练结实的腿和翘臀，身材比例一起拉好。",de:"One day for broad shoulders and an upright back, the next for strong legs and glutes: proportions that work together.",
   days:[{kind:"push",zh:"上肢",en:"Upper",ex:[E("std","标准俯卧撑","Push-ups","个",3,10),E("row","反向划船","Inverted rows","个",3,10),E("pike","派克俯卧撑","Pike push-ups","个",3,8),E("ecc","离心引体","Negative pull-ups","个",2,4),STRETCH_E]},
         {kind:"pull",zh:"下肢",en:"Lower",ex:[E("squat","深蹲","Squats","个",3,10),E("splitsq","分腿蹲","Split squats","个",3,8),E("bridge","臀桥","Glute bridges","个",3,10),E("plank","平板支撑","Plank","秒",2,45),STRETCH_E]}]},
  {id:"ppl",zh:"雕刻全身线条：推 / 拉 / 腿",en:"Sculpt every line: push / pull / legs",dz:"三天轮换，每块肌肉都练到，最均衡、最完整的线条。适合一周能练三次以上、想看到明显变化的人。",de:"Three rotating days so every muscle gets its turn: the most balanced, complete shape. For three or more sessions a week and visible change.",
   days:[{kind:"push",zh:"推",en:"Push",ex:[E("std","标准俯卧撑","Push-ups","个",3,10),E("pike","派克俯卧撑","Pike push-ups","个",3,8),E("incline","斜板俯卧撑","Incline push-ups","个",2,10),E("plank","平板支撑","Plank","秒",2,45),STRETCH_E]},
         {kind:"pull",zh:"拉",en:"Pull",ex:[E("pullup","标准引体","Strict pull-ups","个",3,3),E("row","反向划船","Inverted rows","个",3,10),E("hang","悬吊","Dead hang","秒",2,30),E("kneeraise","悬垂举膝","Hanging knee raises","个",2,10),STRETCH_E]},
         {kind:"third",zh:"腿",en:"Legs",ex:[E("squat","深蹲","Squats","个",3,10),E("splitsq","分腿蹲","Split squats","个",3,8),E("bridge","臀桥","Glute bridges","个",3,10),E("wallsit","靠墙静蹲","Wall sit","秒",2,30),STRETCH_E]}]}];
/* the moves done so far, newest record of each: what a custom plan is built from */
function engMoves(){const out={};engDoneAll().forEach(p=>{const doc=state.sessions[p.sid];p.ex.forEach(e=>{const a=(doc.sets&&doc.sets[e.id])||[],got=a.filter(x=>x.d).map(x=>+x.v||0);if(!got.length)return;
    out[e.id]={id:e.id,name:engBase(e),en:engBaseEn(e)||engBase(e),unit:e.unit,kind:p.kind,sets:Math.max(1,a.length),target:e.target,tempo:engTempo(e),got,date:doc.date||""}})});
  return Object.values(out)}
/* every move done so far, from sessions and from extra practice (activities left out) */
function knownMoves(){const mv={};engMoves().forEach(m=>mv[m.id]=m);
  freeLog().pool.forEach(m=>{if(mv[m.id]&&mv[m.id].date>=m.last)return;const g=freeGroup(m.id);
    mv[m.id]={id:m.id,name:m.name,en:m.en,unit:m.unit,kind:g==="pull"?"pull":g==="push"?"push":"third",sets:m.sets||3,target:m.min,tempo:null,got:Array(m.sets||3).fill(m.min),date:m.last}});
  return Object.values(mv).filter(m=>!engActivity(m))}
/* a plan of the user's own: days = [{zh, en, ids:[move ids]}] (1–3); each move starts from its own last record */
function setCustomPlan(days){const mv={};knownMoves().forEach(m=>mv[m.id]=m);const lib={};PRESETS.forEach(p=>p.days.forEach(d=>d.ex.forEach(e=>{if(!lib[e.id])lib[e.id]=e})));
  const kinds=["push","pull","third"],old=state.settings.plan;
  state.settings.plan={id:"custom",days:days.map((d,i)=>({kind:kinds[i],zh:d.zh,en:d.en||d.zh,ex:d.ids.map(id=>{const m=mv[id];
      if(m)return {id,name:m.name,en:m.en,unit:m.unit,sets:Math.min(ENG_SETS_MAX,Math.max(ENG_SETS_MIN,m.sets)),target:m.target,tempo:m.tempo||null};
      const e=lib[id];return e?Object.assign({},e):null}).filter(Boolean).concat(d.ids.includes("stretch")?[]:[Object.assign({},STRETCH_E)])})),from:today()};
  Object.entries(state.sessions).forEach(([sid,doc])=>{if(doc&&!doc.done&&doc.ex&&!engStarted(doc)){delete doc.ex;doc.sets={}}});
  registerPlanned(state.sessions);engPlanAll();lsSave()}
function planKinds(){const pl=state.settings.plan;return pl&&pl.days&&pl.days.length?pl.days.map(d=>d.kind):["push","pull"]}
/* choose a preset; the cyclist plan with no plan chosen before is the programme already running, so it keeps going */
function setPlan(id){const p=PRESETS.find(x=>x.id===id);if(!p)return;const old=state.settings.plan;
  state.settings.plan={id,days:p.days.map(d=>({kind:d.kind,zh:d.zh,en:d.en,ex:d.ex.map(e=>Object.assign({},e))})),from:(!old&&id==="cyclist")?null:today()};
  /* planned sessions not started yet are redone from the new plan */
  Object.entries(state.sessions).forEach(([sid,doc])=>{if(doc&&!doc.done&&doc.ex&&!engStarted(doc)){delete doc.ex;doc.sets={}}});
  registerPlanned(state.sessions);engPlanAll();lsSave()}
const ENG_STEP={};ENG_LADDERS.forEach((l,li)=>l.forEach((x,i)=>ENG_STEP[x.id]={li,i}));
/* rep ranges: strength moves 5–10, core moves 10–15; pull-ups and negatives may start lower */
/* the main exercise (the goal move) is never swapped for another: its reps (or seconds) just keep climbing */
function engRange(e){if(typeof isMain==="function"&&isMain(e)){const r=engRange0(e);return [r[0],999]}return engRange0(e)}
function engRange0(e){if(e.unit==="秒")return [20,60];if(e.id==="bridge"||e.id==="slbridge"||e.id==="squat")return [8,15];if(e.unit==="分钟")return [e.target,e.target];
  if(e.id==="situp"||e.id==="kneeraise"||e.id==="legraise")return [10,15];if(e.id==="pullup")return [1,10];if(e.id==="ecc")return [3,8];return [5,10]}
const engBase=e=>e.name.replace(/（.*）/,""),engBaseEn=e=>(e.en||"").replace(/\s*\(.*\)/,"");
function engName(e){return {name:engBase(e)+(e.tempo?"（慢速 "+e.tempo+"）":""),en:engBaseEn(e)+(e.tempo?" (slow "+e.tempo+")":"")}}
function engDone(kind){return PROGRAM.filter(p=>p.kind===kind&&state.sessions[p.sid]&&state.sessions[p.sid].done)
  .sort((a,b)=>{const x=state.sessions[a.sid].date||"",y=state.sessions[b.sid].date||"";return x<y?-1:x>y?1:a.day-b.day})}
/* every finished session of any kind, oldest first: where a move's history is found when its own day has none
   (a custom plan can put a move on a different day than it used to be done on) */
function engDoneAll(){return ["push","pull","third"].flatMap(engDone).sort((a,b)=>{const x=state.sessions[a.sid].date||"",y=state.sessions[b.sid].date||"";return x<y?-1:x>y?1:0})}
/* a custom plan, and free training, keep the user's own moves: harder means more reps, slower, more sets, never another move */
const engCustom=()=>!!(state.settings.plan&&(state.settings.plan.id==="custom"||state.settings.plan.id==="free"));
/* one exercise's result in one finished session */
/* extra practice is the user's own (a max test, a few sets for fun): with a plan it never feeds the plan, only the
   sessions do. Free training has no plan to follow, so there everything logged counts: sets of the same move logged
   after the session fill the sets it missed, and any more beyond those, at half the target or better, mean there was
   more in the tank (unless it felt tough or hard) */
function engDayXs(d){if(!d)return [];const out=[];Object.values(state.sessions).forEach(s=>{if(s&&s.done&&s.date===d&&s.xs)out.push(...s.xs)});
  if(state.dayx&&state.dayx[d]&&state.dayx[d].xs)out.push(...state.dayx[d].xs);return out}
function engResult(p,id){const doc=state.sessions[p.sid],e=p.ex.find(x=>x.id===id);if(!e)return null;const a=(doc.sets&&doc.sets[id])||[];
  const r={target:e.target,planned:a.length||e.sets,got:a.filter(x=>x.d).map(x=>+x.v||0),feel:doc.feel&&doc.feel[id]||null,tempo:engTempo(e)};
  const xg=!engFree()?[]:[].concat(...engDayXs(doc.date).filter(it=>it.id===id).map(it=>it.sets.filter(x=>x.d&&!x.st).map(x=>+x.v||0))).sort((x,y)=>y-x);
  if(xg.length){const miss=Math.max(0,r.planned-r.got.length);r.got=r.got.concat(xg.slice(0,miss));const left=xg.slice(miss);
    if(left.some(v=>v>=r.target*0.5)&&r.feel!=="tough"&&r.feel!=="hard")r.feel="easy";r.xtra=xg}
  /* no feel asked any more: it is read from what was done. Every planned set done and the fewest reps above the target
     is easy (adds more); a set that fell well short (under 70% of the target) is hard (eases back) */
  if(!r.feel&&r.got.length){const lo=Math.min(...r.got);if(r.got.length>=r.planned&&lo>r.target)r.feel="easy";else if(lo<r.target*0.7)r.feel="hard"}
  return r}
/* free training only: a move done as extra practice on another training day counts too, when its best set reached the target */
function engXRecs(id,target){const out=[],days=new Set(Object.values(state.sessions).filter(s=>s&&s.done&&s.date).map(s=>s.date));
  days.forEach(d=>{if(PROGRAM.some(p=>{const s=state.sessions[p.sid];return s&&s.done&&s.date===d&&p.ex.some(e=>e.id===id)}))return;
    const got=[].concat(...engDayXs(d).filter(it=>it.id===id).map(it=>it.sets.filter(x=>x.d&&!x.st).map(x=>+x.v||0)));
    if(got.length&&Math.max(...got)>=target)out.push([d,{target:Math.min(...got),planned:got.length,got,feel:null,tempo:null}])});return out}
/* the old programme wrote the tempo into the name */
function engTempo(e){return e.tempo||(/慢速\s*3-1-1/.test(e.name||"")?"3-1-1":null)}
const engMin=a=>a.length?Math.min(...a):0;
function engVerdict(h,lo,hi){const full=h.got.length>=h.planned&&h.got.length>0,mn=engMin(h.got);
  return {top:full&&mn>=hi,ok:full&&mn>=h.target,miss:!full||h.got.filter(v=>v<=h.target-2).length>=Math.ceil(h.planned/2),
    drop:h.got.length>=2&&h.got[0]>=5&&h.got[h.got.length-1]<h.got[0]*0.7}}
/* four levels: easy pushes harder, ok adds the usual step, tough holds, hard steps back sooner */
const ENG_FEEL={easy:"轻松",ok:"还行",tough:"有点难",hard:"难"};
function engHist(h){return h.got.length?h.got.join("·"):"没做"}
/* plan one exercise from its history (oldest first); returns the new definition and why */
function engPlanEx(e,H,inSession){
  const n=Object.assign({},e),[lo,hi]=engRange(e),last=H[H.length-1],V=H.map(h=>engVerdict(h,lo,hi)),lv=V[V.length-1];
  /* the second session ahead is planned as if the one before goes to plan: say so, it is not a real record */
  const LZ=last&&last.sim?"如果上一次照计划练完：":"上次 ",LE=last&&last.sim?"If the session before goes to plan: ":"Last time ";
  const say=(zh,en)=>{n.why=zh.replace(/^上次 /,LZ);n.whyEn=en.replace(/^Last time /,LE);return n};
  if(e.unit==="分钟")return say("保持","Kept");
  if(!last)return say("还没有记录，先按这个练","No record yet; start here");
  /* the numbers carry on from the last record: a plan just picked starts its moves at the preset's numbers, which
     must not pull a move back below where its own history already is */
  if(last.target!=null&&+last.target>e.target){e=Object.assign({},e,{target:+last.target});n.target=e.target}
  const tops=V.filter(v=>v.top).length,misses=V.filter(v=>v.miss).length,hist=engHist(last),histE=hist;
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
  const heavy=last.feel==="hard"||last.feel==="tough";
  if((tops>=2&&!heavy)||(lv.top&&last.feel==="easy"))return levelUp();
  if(lv.ok&&!heavy&&!lv.drop){
    /* fast progress: start from the fewest reps actually done, not the old target */
    const t=Math.max(e.target,engMin(last.got))+step*(last.feel==="easy"?2:1);
    if(t>hi)return levelUp();
    n.target=t;const u=e.unit==="秒"?" 秒":" 个";return say("上次 "+hist+(last.feel?"（"+ENG_FEEL[last.feel]+"）":"")+"，下次每组 "+t+u,"Last time "+histE+": "+t+(e.unit==="秒"?" s":"")+" per set next")}
  if(misses>=2||(lv.miss&&last.feel==="hard")){const t=e.target-step;if(t<lo)return levelDown();n.target=t;return say("最近几次没达标（"+hist+"），下次每组 "+t+(e.unit==="秒"?" 秒":" 个"),"Missed recently ("+histE+"): "+t+" per set next")}
  const keep=()=>{if(lv.ok)n.target=Math.min(hi,Math.max(e.target,engMin(last.got)))};
  if(lv.drop){keep();return say("上次后面几组掉得多（"+hist+"），先保持","Reps fell off last time ("+histE+"); kept")}
  keep();const u0=e.unit==="秒"?" 秒":" 个";return say("上次 "+hist+(heavy?"（"+ENG_FEEL[last.feel]+"）":"")+"，保持每组 "+n.target+u0,"Last time "+histE+"; kept at "+n.target+(e.unit==="秒"?" s":""))}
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
    if(H.length&&!tp&&engFree()){const from=H[0][0];H=H.concat(engXRecs(e.id,e.target).filter(x=>x[0]>=from)).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0)}
    H=H.map(x=>x[1]);
    if(!H.length)H=engMoveHist(e.id).filter(r=>r.tempo===tp).slice(-ENG_LOOK);
    if(sim&&sim[e.id])H.push(sim[e.id]);
    const n=engPlanEx(Object.assign({sets:e.sets},e,{tempo:tp}),H.slice(-ENG_LOOK),inSession);
    if(n.id!==e.id){inSession.delete(e.id);inSession.add(n.id)}
    Object.assign(n,engName(n));return n});
  ex=engCap(ex);
  if(deload)ex.forEach(e=>{if(e.unit!=="分钟"){e.sets=Math.max(ENG_SETS_MIN,Math.round(e.sets*0.6));e.why="连续两次多个动作没达标，这次减量恢复";e.whyEn="Two rough sessions in a row: a lighter one to recover"}});
  return ex.map(e=>({id:e.id,name:e.name,en:e.en,unit:e.unit,target:e.target,sets:e.sets,note:e.note||null,noteEn:e.noteEn||null,tempo:e.tempo||null,why:e.why,whyEn:e.whyEn}))}
function engBaseFor(kind,hist){const pl=state.settings.plan,day=pl&&pl.days&&pl.days.find(d=>d.kind===kind),last=hist[hist.length-1];
  const ld=last&&state.sessions[last.sid].date||"";
  if(day&&(!last||(pl.from&&ld<=pl.from)))return day.ex.map(e=>Object.assign({},e));
  return last?last.ex:(nextOf(kind)||PROGRAM.find(p=>p.kind===kind)).ex}
function engStarted(doc){return !!(doc&&(doc.edited||Object.values(doc.sets||{}).some(a=>a.some(x=>x.d))))}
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
const freeGroup=id=>FREE_GROUP[id]||id;
const FREE_GROUP_NAME={push:["推","Push"],pull:["拉","Pull"],legs:["腿","Legs"],core:["核心","Core"]};
const FREE_STARTERS={core:E("plank","平板支撑","Plank","秒",2,30),legs:E("squat","深蹲","Squats","个",3,10),pull:E("row","反向划船","Inverted rows","个",3,8),push:E("std","标准俯卧撑","Push-ups","个",3,8)};
const engActivity=m=>m.unit==="分钟"||m.unit==="km"||/散步|走路|步行|跑步|慢跑|骑|游泳|徒步|爬山|walk|run|jog|ride|cycl|bike|swim|hike/i.test((m.name||"")+" "+(m.en||""));
function engFree(){const pl=state.settings.plan;return !!(pl&&pl.id==="free")}
function freePlanDoc(){return {id:"free",days:[{kind:"push",zh:"自由练",en:"Free training",ex:[]}],from:today()}}
function setFreePlan(){state.settings.plan=freePlanDoc();
  Object.entries(state.sessions).forEach(([sid,doc])=>{if(doc&&!doc.done&&doc.ex&&!engStarted(doc)){delete doc.ex;doc.sets={}}});
  registerPlanned(state.sessions);engPlanAll();lsSave()}
/* one move's results, oldest first, from finished sessions (and, in free training, from extra practice) */
function engMoveHist(id){const out=[];
  engDoneAll().forEach(p=>{const r=engResult(p,id);if(r&&r.got.length)out.push([state.sessions[p.sid].date||"",r])});
  /* extras on a day whose session had the move are already in that session's result */
  const inSess=new Set(engDoneAll().filter(p=>p.ex.some(e=>e.id===id)).map(p=>state.sessions[p.sid].date));
  const xs=(d,items)=>(items||[]).forEach(it=>{if(it.id!==id||inSess.has(d))return;const got=it.sets.filter(x=>x.d&&!x.st).map(x=>+x.v||0);if(got.length)out.push([d,{target:Math.min(...got),planned:got.length,got,feel:null,tempo:null}])});
  if(engFree()){Object.values(state.sessions).forEach(s=>{if(s&&s.date)xs(s.date,s.xs)});Object.values(state.dayx||{}).forEach(x=>{if(x&&x.date)xs(x.date,x.xs)})}
  return out.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0).map(x=>x[1])}
/* the strength moves of the last 3 weeks, each with its newest record, and which moves each day had */
function freeLog(){const cut=ymdAdd(today(),-21),mv={},days={};
  const note=(id,name,en,unit,d,got,sets)=>{if(!d||d<cut)return;const m={id,name,en:en||name,unit};if(engActivity(m)||m.unit==="分钟")return;
    const o=mv[id]=mv[id]||Object.assign(m,{last:"",n:0});if(d>=o.last){o.last=d;o.name=name;o.en=en||name;o.unit=unit;o.sets=sets;o.min=Math.min(...got)}o.n++;(days[d]=days[d]||new Set()).add(id)};
  engDoneAll().forEach(p=>{const doc=state.sessions[p.sid];p.ex.forEach(e=>{const a=(doc.sets&&doc.sets[e.id])||[],got=a.filter(x=>x.d).map(x=>+x.v||0);if(got.length)note(e.id,engBase(e),engBaseEn(e),e.unit,doc.date,got,a.length)})});
  const xs=(d,items)=>(items||[]).forEach(it=>{const got=it.sets.filter(x=>x.d&&!x.st).map(x=>+x.v||0);if(got.length)note(it.id,typeof xName==="function"?xName(it):it.name,it.name,it.unit,d,got,got.length)});
  Object.values(state.sessions).forEach(s=>{if(s&&s.date)xs(s.date,s.xs)});Object.values(state.dayx||{}).forEach(x=>{if(x&&x.date)xs(x.date,x.xs)});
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
    Object.keys(b).forEach(sid=>{const A=a[sid],B=b[sid];if(!A)return;const ch=[],key=e=>[e.s,e.t,e.tp].join("|");
      B.ex.forEach((e,i)=>{const o=A.ex.find(x=>x.id===e.id)||(A.ex[i]&&!B.ex.some(y=>y.id===A.ex[i].id)?A.ex[i]:null);
        if(!o)ch.push({z:e.z,e:e.e,to:e});else if(o.id!==e.id||key(o)!==key(e))ch.push({z:o.id!==e.id?o.z+" → "+e.z:e.z,e:o.id!==e.id?o.e+" → "+e.e:e.e,from:o,to:e})});
      A.ex.forEach(o=>{if(B.ex.some(e=>e.id===o.id)||B.ex.some((e,i)=>A.ex[i]===o))return;const sk=engSkipped(engDone(B.kind),o.id);
        ch.push({z:o.z,e:o.e,from:o,wz:sk?"最近两次都没做，先拿掉":"",we:sk?"Skipped the last two times; left out for now":""})});
      if(ch.length)L.push({kind:B.kind,day:B.day,ch})});
    if(L.length)inboxAdd({id:"plan:"+Date.now(),k:"plan",L})}
  return r}
/* the days not yet started, as the letter needs them: names and reasons in both languages, the figures bare */
/* only days the engine planned itself (doc.ex): a day without it still shows the fixed programme's old numbers (after
   restoring a file or picking a plan), which were never the user's plan and would make a letter of nothing */
function engAhead(){const o={};PROGRAM.forEach(p=>{const s=state.sessions[p.sid];if(!s||!s.ex||s.done||engStarted(s))return;
  o[p.sid]={kind:p.kind,day:p.day,ex:p.ex.map(e=>({id:e.id,z:(e.name||"").replace(/（.*）/,""),e:(e.en||e.name||"").replace(/\s*\(.*\)/,""),s:e.sets,t:e.target,tp:e.tempo?1:0,u:e.unit==="秒"?1:0,wz:e.why||"",we:e.whyEn||e.why||""}))}});return o}
/* days of a kind past the one just planned, not started: an older version planned two ahead; drop those guesses */
function engDropBeyond(kind,d){let n=0;PROGRAM.filter(q=>q.kind===kind&&q.day>d).forEach(q=>{const doc=state.sessions[q.sid];if(!doc||doc.done||engStarted(doc))return;
  delete state.sessions[q.sid];n++;const b=baseEx(q.sid);if(b)q.ex=b;else{PROGRAM.splice(PROGRAM.indexOf(q),1);delete BYID[q.sid]}});return n}
function engPlanCore(){let changed=false;
  /* a new user who never picked a plan trains free */
  if(!state.settings.plan&&!Object.values(state.sessions).some(s=>s&&s.done))state.settings.plan=freePlanDoc();
  if(engFree()){const kind="push",hist=engDone(kind),virtual={};let d=hist.length?Math.max(...hist.map(p=>p.day)):0,sim=null;
    for(let k=0;k<ENG_AHEAD;k++){d++;const sid=kind+"-"+pad(d),doc=state.sessions[sid],when=ymdAdd(today(),k+1);
      if(engStarted(doc)){BYID[sid].ex.forEach(e=>virtual[e.id]=when);continue}
      const ex=engPlanSession(kind,hist,sim,freeBase(virtual));
      const before=doc&&doc.ex?JSON.stringify(doc.ex):"";if(JSON.stringify(ex)!==before){engWrite(sid,kind,ex);changed=true}
      ex.forEach(e=>virtual[e.id]=when);sim={};ex.forEach(e=>sim[e.id]={target:e.target,planned:e.sets,got:Array(e.sets).fill(e.target),feel:null,sim:1})}
    if(engDropBeyond(kind,d))changed=true;
    if(changed)lsSave();return changed}
  planKinds().forEach(kind=>{
    const hist=engDone(kind),lastDay=hist.length?Math.max(...hist.map(p=>p.day)):0;
    let d=lastDay,sim=null,base=null;
    for(let k=0;k<ENG_AHEAD;k++){d++;const sid=kind+"-"+pad(d),doc=state.sessions[sid];
      if(engStarted(doc)){/* in progress: leave it, and plan the next one as if it goes to plan */
        const p=BYID[sid];base=p.ex;sim={};p.ex.forEach(e=>sim[e.id]={target:e.target,planned:e.sets,got:Array(e.sets).fill(e.target),feel:null,sim:1});continue}
      const ex=engPlanSession(kind,hist,sim,base);base=ex;
      const before=doc&&doc.ex?JSON.stringify(doc.ex):"";if(JSON.stringify(ex)!==before){engWrite(sid,kind,ex);changed=true}
      sim={};ex.forEach(e=>sim[e.id]={target:e.target,planned:e.sets,got:Array(e.sets).fill(e.target),feel:null,sim:1});
      }
    if(engDropBeyond(kind,d))changed=true;
  });
  if(changed)lsSave();
  return changed}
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
  const fm=e=>e.s+" × "+e.t+(e.u==="秒"?T(" 秒"," s"):"")+(e.tp?" · "+T("慢速","slow"):"");
  Object.keys(b).forEach(k=>{const A=a[k],B=b[k];if(!A||A.sid!==B.sid&&!A.ex.length)return;const ch=[];
    B.ex.forEach((e,i)=>{const o=A.ex.find(x=>x.id===e.id)||(A.ex[i]&&!B.ex.some(y=>y.id===A.ex[i].id)?A.ex[i]:null);
      if(!o)ch.push({n:e.n,from:"",to:fm(e),why:e.why,d:1});else if(o.id!==e.id||o.t!==e.t||o.s!==e.s||o.tp!==e.tp)ch.push({n:o.id!==e.id?o.n+" → "+e.n:e.n,from:fm(o),to:fm(e),why:e.why,d:planDir(o,e)})});
    A.ex.forEach(o=>{if(!B.ex.some(e=>e.id===o.id)&&!B.ex.some((e,i)=>A.ex[i]===o))ch.push({n:o.n,from:fm(o),to:T("去掉","dropped"),why:"",d:-1})});
    if(ch.length)lines.push({lab:B.lab,ch})});
  if(lines.length&&typeof planNote==="function")planNote(lines);return r}
