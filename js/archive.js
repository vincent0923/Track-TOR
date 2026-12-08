/* 薄g · the archive: everything the app keeps, as one CSV a spreadsheet opens (Excel, Numbers, Google Sheets).
   One row per thing: date, type, item, value, unit, note, then a key. The first six columns are for people: every
   set of every session, each food with its calories, each body number with its unit. The key column is what brings
   it all back: a code (which session and set, which body number…) and, for things with more inside them, the whole
   record as JSON after a space. The archive is the backup too: it turns into the same object as the old progress
   file (pack() in js/backupcore.js) and is read back through unpack(). Simple numbers edited in a spreadsheet (a set,
   a weight, a food's calories) are taken as edited.
   Keys: bg (archive version) · s:<session> {n} (done, date, note) · s:<session>:<move>:<set> · p:<session> [moves,
   feel] · x:<session>:<i> (extra practice item) · dx:<date> · m:<column> · f (a food) · fd (the rest of a food day)
   · g (settings) · su (food table link) · k:<name> (anything newer, kept whole)
   Rows with an empty key are only for reading (a person, or the AI they hand the file to): what the columns mean, the
   profile and goals, and each day's intake, protein, estimated burn and calorie gap. Restoring skips them. */
/* An export can hold only some kinds (ARCH_CATS) and only days from a date on: its bg row then carries {part, from}, and
   importing it adds and overwrites just what is in it, leaving everything else alone (applyImport). The same rows also
   come as a Markdown report for reading (archiveMd), which is not a backup. */
const ARCH_CATS=[["train","训练","Training"],["body","体重腰围","Weight & waist"],["sleep","睡眠恢复","Sleep & recovery"],["act","活动","Activity"],["food","饮食","Food"]];
const ARCH_COL={pullups:"train",gm:"train",weight:"body",waist:"body",weightC:"body",sleep:"sleep",sleepH:"sleep",hrv:"sleep",rhr:"sleep",active:"act",steps:"act",ex:"act",exP:"act",exL:"act",sv:"act"};
const ARCH_CK=LS+"-p1-expc";
const archCatsGet=()=>{try{const a=JSON.parse(localStorage.getItem(ARCH_CK));if(Array.isArray(a)&&a.length)return a.filter(k=>ARCH_CATS.some(c=>c[0]===k))}catch(e){}return ARCH_CATS.map(c=>c[0])};
/* the same kinds as a list of switches (advanced export, restore): only the kinds in `have`, `on` switched on */
const ARCH_IC={train:()=>ICON.dumbbell,body:()=>ICON.target,sleep:()=>ICON.moon,act:()=>ICON.pulse,
  food:()=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v8a2 2 0 0 0 2 2v8"/><path d="M11 3v8a2 2 0 0 1-2 2"/><path d="M17 21V3c-2 1-3 4-3 8h3"/></svg>'};
function archSwHtml(on,have){have=have||ARCH_CATS.map(c=>c[0]);return '<div class="setlist" data-expc>'+ARCH_CATS.filter(c=>have.includes(c[0])).map(([k,z,e])=>'<button class="opt" type="button" data-c="'+k+'" role="switch" aria-checked="'+on.includes(k)+'">'+ARCH_IC[k]()+'<span class="sp">'+T(z,e)+'</span><span class="sw" aria-hidden="true"></span></button>').join("")+'</div>'}
/* store: remember the pick (the export's); at least one stays on */
function archSwBind(box,cb,store){box.addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(!b)return;const on=b.getAttribute("aria-checked")!=="true";
  if(!on&&box.querySelectorAll('[aria-checked="true"]').length<2){buzz(20);return}
  b.setAttribute("aria-checked",String(on));const a=[...box.querySelectorAll('[aria-checked="true"]')].map(x=>x.dataset.c);
  if(store){try{localStorage.setItem(ARCH_CK,JSON.stringify(a))}catch(err){}}buzz(8);if(cb)cb(a)})}
/* which kinds an unpacked backup holds, and the same backup cut down to some kinds (it then imports as a partial one) */
function bkKinds(j){const k=new Set(),P=j.part?new Set(j.part):null;
  if(Object.values(j.sessions||{}).some(s=>s&&s.date)||Object.keys(j.dayx||{}).length)k.add("train");
  Object.values(j.metrics||{}).forEach(m=>Object.keys(m).forEach(c=>{if(ARCH_COL[c])k.add(ARCH_COL[c])}));
  if(j.diet&&Object.keys(j.diet).length)k.add("food");return ARCH_CATS.map(c=>c[0]).filter(c=>k.has(c)&&(!P||P.has(c)))}
function bkPick(j,sel){const S=new Set(sel),m={};
  Object.entries(j.metrics||{}).forEach(([d,r])=>{const o={};Object.keys(r).forEach(c=>{if(S.has(ARCH_COL[c]))o[c]=r[c]});if(Object.keys(o).length)m[d]=Object.assign({date:d},o)});
  return {sessions:S.has("train")?j.sessions:{},dayx:S.has("train")?j.dayx:null,metrics:m,diet:S.has("food")?j.diet:null,su:S.has("food")?j.su:"",part:[...S]}}
const ARCH_V=1;
const ARCH_METRIC={pullups:["引体向上","Pull-ups","个","reps"],weight:["体重","Weight","kg","kg"],waist:["腰围","Waist","cm","cm"],
  sleep:["睡眠评分","Sleep score","分","pts"],sleepH:["睡眠时长","Sleep","小时","h"],weightC:["体重（同步）","Weight (synced)","kg","kg"],
  hrv:["HRV","HRV","ms","ms"],rhr:["静息心率","Resting HR","次/分","bpm"],active:["活动热量","Active calories","kcal","kcal"],
  steps:["步数","Steps","步","steps"],ex:["运动热量","Workout calories","kcal","kcal"],exP:["功率计骑行热量","Power-meter ride calories","kcal","kcal"],
  exL:["低强度运动热量","Easy workout calories","kcal","kcal"],gm:["主项（手记）","Main lift (logged)","",""],sv:["Strava 运动","Strava workouts","kcal","kcal"]};
const archCell=v=>{const s=v==null?"":String(v);return /[",\r\n]|^\s|\s$/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
const archD6=t=>t?"20"+t.slice(0,2)+"-"+t.slice(2,4)+"-"+t.slice(4,6):"";
const archSid=k=>KEY_KIND[k[0]]+"-"+pad(+k.slice(1));
function archiveRows(o){o=o||{};const j=pack(),rows=[],cats=new Set(o.cats||ARCH_CATS.map(c=>c[0])),from=o.from||"",part=from||ARCH_CATS.some(c=>!cats.has(c[0]));
  const has=k=>cats.has(k),inD=d=>!from||(d&&d>=from),put=(d,ty,it,v,u,n,k)=>{if(!d||inD(d))rows.push([d,ty,it,v,u,n,k])};
  const TR=T("训练","Training"),EX=T("加练","Extra"),BD=T("身体","Body"),FD=T("饮食","Food"),ST=T("设定","Settings");
  rows.push([today(),"薄g",T("存档","Archive"),ARCH_V,"","",part?"bg "+JSON.stringify({part:[...cats],from}):"bg"]);
  /* for reading: what the columns mean, who this is, what they aim for */
  const AB=T("说明","About"),PF=T("个人资料","Profile"),GL=T("目标","Goals"),s0=state.settings||{},me=x=>put("",PF,x[0],x[1],x[2]||"","","");
  put("",AB,T("这份文件","This file"),"","",T("薄g 的训练、身体数据和饮食记录，一行一样东西。日期、类别、项目、数值、单位、备注给人和 AI 看；最后一列「键」是给薄g 恢复用的，分析时可以忽略。训练：每组一行，数值是次数（或秒、公斤），备注 ✓ 是做完了；每次训练的第一行是这次训练本身。饮食：每样食物一行，数值是热量，备注里是蛋白质、碳水、脂肪克数。「每日汇总」是薄g 算出的当天摄入、蛋白质、估算的总消耗（基础代谢 + 手表活动热量 + 消化耗能）和热量缺口（消耗 − 摄入，正数是亏空）。",
    "bG's workouts, body numbers and food, one thing per row. Date, Type, Item, Value, Unit and Note are for people and AI; the last column, Key, is for bG to restore from and can be ignored. Training: one row per set, the value is reps (or seconds, kg), ✓ in Note means done; each session's first row is the session itself. Food: one row per food, the value is its calories, Note has protein, carbs and fat in grams. Daily summary rows are bG's own sums for the day: intake, protein, estimated total burn (resting metabolism + the watch's active calories + digestion) and the calorie gap (burn − intake; positive means a deficit)."),"");
  if(s0.sex)me([T("性别","Sex"),s0.sex==="m"?T("男","male"):s0.sex==="f"?T("女","female"):s0.sex]);
  if(s0.b)me([T("出生","Born"),s0.b]);
  if(s0.h)me([T("身高","Height"),s0.h,"cm"]);
  try{const mx=mainEx();if(mx)put("",GL,T("主项","Main lift"),T(mx.zh,mx.en||mx.zh),mx.unit?U(mx.unit):"","","")}catch(e){}
  [["p",T("主项目标","Main lift goal"),""],["w",T("目标体重","Goal weight"),"kg"],["z",T("目标腰围","Goal waist"),"cm"],["fat",T("目标减脂","Fat-loss goal"),"kg"]].forEach(([k,l,u])=>{if(s0[k]!=null)put("",GL,l,s0[k],u,k==="fat"?T("要减掉的脂肪公斤数，不是体脂率","kg of fat to lose, not a body-fat percentage"):"","")});
  if(has("train")){Object.entries(j.s||{}).forEach(([k,v])=>{if(from&&!v[1])return;const sid=archSid(k),p=BYID[sid],pe=j.pe&&j.pe[k],ex=(pe?pe[0]:baseEx(sid))||[],d=archD6(v[1]);
    put(d,TR,p?LAB(p):k,v[0],v[0]?T("完成","done"):T("没练完","unfinished"),v[2]||"","s:"+k+" "+JSON.stringify({n:(v[3]||[]).length}));
    if(pe)put(d,T("训练计划","Plan"),ex.map(e=>N(e)).join(" · "),"","","","p:"+k+" "+JSON.stringify(pe));
    (v[3]||[]).forEach((a,ei)=>{if(!Array.isArray(a))return;const e=ex[ei]||{};
      a.forEach((n,si)=>put(d,TR,e.name?N(e):"#"+(ei+1),n<0?-n-1:n,e.unit?U(e.unit):"",n<0?"":"✓","s:"+k+":"+ei+":"+si))});
    (v[4]||[]).forEach((it,i)=>put(d,EX,typeof p1XName==="function"?p1XName(it):it.name||it.id,(it.sets||[]).filter(x=>x.d).map(x=>x.v).join("·"),"","","x:"+k+":"+i+" "+JSON.stringify(it)))});
  Object.entries(j.dx||{}).forEach(([d,v])=>{const noted=Array.isArray(v)&&v.length===2&&typeof v[1]==="string"&&Array.isArray(v[0]),xs=noted?v[0]:v;
    put(d,EX,xs.map(it=>typeof p1XName==="function"?p1XName(it):it.name||it.id).join(" · "),"","",noted?v[1]:"","dx:"+d+" "+JSON.stringify(v))})}
  (j.m||[]).forEach(r=>{const d=archD6(r[0]);MK.forEach((c,i)=>{const v=r[i+1];if(v==null||!has(ARCH_COL[c]||"act"))return;const L=ARCH_METRIC[c]||[c,c,"",""];
    if(typeof v==="number")put(d,BD,T(L[0],L[1]),v,T(L[2],L[3]),"","m:"+c);
    else put(d,BD,T(L[0],L[1]),c==="sv"&&v&&typeof v==="object"?(+v.k||0):"",T(L[2],L[3]),"","m:"+c+" "+JSON.stringify(v))})});
  if(has("food"))Object.entries(j.d||{}).forEach(([d,day])=>{if(!day||typeof day!=="object")return;const rest=Object.assign({},day);delete rest.items;
    (day.items||[]).forEach(f=>put(d,FD,f.name||"",f.kcal,"kcal",[["蛋白质","Protein",f.p],["碳水","Carbs",f.c],["脂肪","Fat",f.f]].filter(x=>x[2]!=null&&x[2]!=="").map(x=>T(x[0],x[1])+" "+x[2]+"g").join(" · "),"f "+JSON.stringify(f)));
    put(d,FD,T("当天","The day"),"","",rest.note||"","fd "+JSON.stringify(rest))});
  /* for reading: each day's sums, as the app shows them */
  if(typeof intakeOf==="function"&&(has("food")||has("act"))){const SM=T("每日汇总","Daily summary"),days=new Set(Object.keys(state.diet||{}).concat(Object.keys(state.metrics||{})));
    [...days].sort().forEach(d=>{let i=null,b=null,pr=null;try{i=intakeOf(d);b=burnOfDate(d);const dd=state.diet[d];if(dd&&dd.items&&dd.items.length)pr=dietTotals(dd).p}catch(e){}
      if(!has("food"))i=pr=null;if(!has("act")&&!has("food"))b=null;
      if(i!=null)put(d,SM,T("摄入","Intake"),Math.round(i),"kcal","","");if(pr)put(d,SM,T("蛋白质","Protein"),Math.round(pr),"g","","");
      if(b!=null)put(d,SM,T("估算消耗","Estimated burn"),Math.round(b),"kcal","","");if(i!=null&&b!=null)put(d,SM,T("热量缺口","Calorie gap"),Math.round(b-i),"kcal","","")})}
  if(!part){put("",ST,T("设定","Settings"),"","","","g "+JSON.stringify(j.g||{}));
    Object.keys(j).forEach(k=>{if(!["v","s","m","g","d","dx","pe","su"].includes(k))put("","",k,"","","","k:"+k+" "+JSON.stringify(j[k]))})}
  if(j.su&&has("food"))put("",ST,T("饮食表格","Food table"),j.su,"","","su");
  const head=[T("日期","Date"),T("类别","Type"),T("项目","Item"),T("数值","Value"),T("单位","Unit"),T("备注","Note"),T("键","Key")];
  return {head,rows,part}}
function archiveCsv(o){const {head,rows}=archiveRows(o);return "﻿"+[head].concat(rows).map(r=>r.map(archCell).join(",")).join("\r\n")+"\r\n"}
/* Markdown: a report to hand to an AI that is also a backup. Built from the app's state, oldest day first: a word to
   the AI (what to look at, and to skip the last part), who and what for (with the resting metabolism the app counts
   with), the finished sessions one move to a row (the sets done, joined with ·, and how it felt), the extra practice,
   one row a day for the body, activity and food sums (only the columns that have something), then each food. Sessions
   not finished are left out. Last comes the backup itself, small: pack() deflated and in base64 ("PP2z:", the old
   progress-file form) in a ```bg block; a partial export carries only its kinds and days, with {part}. Restoring reads
   only that block (archFromMd), so the words above it never matter. Older Markdown exports carried the CSV in a
   ```csv block; those still restore. */
/* pack() cut down to some kinds and days from a date, the way archiveRows cuts the CSV */
function archPack(o){const j=pack(),cats=new Set(o.cats||ARCH_CATS.map(c=>c[0])),from=o.from||"",part=!!from||ARCH_CATS.some(c=>!cats.has(c[0]));if(!part)return j;
  const f6=from?from.replace(/-/g,"").slice(2):"",ok6=t=>!f6||(t&&t>=f6),okD=d=>!from||d>=from;
  if(!cats.has("train")){delete j.s;delete j.pe;delete j.dx}else{
    Object.keys(j.s||{}).forEach(k=>{if(!ok6(j.s[k][1])){delete j.s[k];if(j.pe)delete j.pe[k]}});Object.keys(j.dx||{}).forEach(d=>{if(!okD(d))delete j.dx[d]})}
  j.m=(j.m||[]).filter(r=>ok6(r[0])).map(r=>{const o2=[r[0]].concat(MK.map((c,i)=>cats.has(ARCH_COL[c]||"act")?r[i+1]??null:null));while(o2.length>1&&o2[o2.length-1]==null)o2.pop();return o2}).filter(r=>r.length>1);
  if(!cats.has("food")){delete j.d;delete j.su}else Object.keys(j.d||{}).forEach(d=>{if(!okD(d))delete j.d[d]});
  Object.keys(j).forEach(k=>{if(!["v","s","m","d","dx","pe","su"].includes(k))delete j[k]});j.part=[...cats];return j}
async function archPackText(o){const s=JSON.stringify(archPack(o||{}));
  if(typeof CompressionStream==="undefined")return "PP2:"+s;
  const st=new Blob([s]).stream().pipeThrough(new CompressionStream("deflate-raw")),u=new Uint8Array(await new Response(st).arrayBuffer());
  let b="";for(let i=0;i<u.length;i+=8192)b+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return "PP2z:"+btoa(b).replace(/(.{100})/g,"$1\n")}
const ARCH_FEEL={easy:["轻松","easy"],ok:["正好","about right"],tough:["有点难","a bit hard"],hard:["难","hard"]};
async function archiveMd(o){o=o||{};const cats=new Set(o.cats||ARCH_CATS.map(c=>c[0])),from=o.from||"",has=k=>cats.has(k),inD=d=>!!d&&(!from||d>=from);
  const cl=v=>String(v==null?"":v).replace(/\|/g,"\\|").replace(/\r?\n/g," "),r0=v=>v==null||v===""||!isFinite(+v)?"":Math.round(+v*10)/10;
  const tbl=(h,rows)=>rows.length?"| "+h.join(" | ")+" |\n|"+" --- |".repeat(h.length)+"\n"+rows.map(r=>"| "+r.map(cl).join(" | ")+" |").join("\n")+"\n\n":"";
  const XN=it=>typeof p1XName==="function"?p1XName(it):it.name||it.id,s0=state.settings||{},td=today();
  let md="# "+T("薄g 记录","bG records")+" · "+td+(from?" · "+T("从 ","from ")+from:"")+"\n\n";
  md+="## "+T("给 AI 的话","To the AI")+"\n\n"+T("这是我在健身 App「薄g」里的记录。请你当我的教练，读完下面的表格后告诉我：\n\n1. 这段时间做得好的地方（坚持、进步、饮食、恢复），说出具体是哪几天、哪些数。\n2. 可以加强的地方：训练量和进步的节奏、主项离目标还有多远、热量缺口和蛋白质够不够、睡眠和恢复。\n3. 接下来两周最值得做的三件事，要具体到能照着做。\n\n文件最后「恢复用数据」那一段是 App 自己读的编码，请忽略。",
    "These are my records from the fitness app bG. Please act as my coach; after reading the tables below, tell me:\n\n1. What went well in this period (consistency, progress, food, recovery), naming the days and numbers.\n2. What could be stronger: training volume and the pace of progress, how far the main lift is from its goal, whether the calorie gap and protein are right, sleep and recovery.\n3. The three most worthwhile things to do in the next two weeks, concrete enough to follow.\n\nThe last part, Restore data, is code the app reads for itself; please ignore it.")+"\n\n";
  md+="## "+T("说明","About")+"\n\n"+T("每张表都按日期从早到晚。","Every table runs from the oldest day to the newest.")+"\n\n";
  const L=[],li=(a,b)=>L.push("- "+a+"："+b);
  if(s0.sex)li(T("性别","Sex"),s0.sex==="m"?T("男","male"):s0.sex==="f"?T("女","female"):s0.sex);
  if(s0.b)li(T("出生","Born"),s0.b);if(s0.h)li(T("身高","Height"),s0.h+" cm");
  try{if(typeof bmrOfDate==="function")li(T("基础代谢","Resting metabolism (BMR)"),Math.round(bmrOfDate(td))+" kcal "+T("（Mifflin-St Jeor，按最近的体重；「估算消耗」用它，每天按当天体重算）","(Mifflin-St Jeor at the latest weight; Estimated burn uses it, at each day's weight)"))}catch(e){}
  try{const mx=mainEx(),mn=T(mx.zh,mx.en||mx.zh),u=mx.unit?U(mx.unit):"";li(T("主项","Main lift"),mn);if(s0.p!=null)li(T("主项目标","Main lift goal"),T("单组 "+s0.p+" "+u,s0.p+" "+u+" in one set"))}catch(e){}
  [["w",T("目标体重","Goal weight"),"kg"],["z",T("目标腰围","Goal waist"),"cm"]].forEach(([k,l,u])=>{if(s0[k]!=null)li(l,s0[k]+" "+u)});
  /* the fat goal is kilograms of fat to lose (the calorie gap since the first food log, 7700 kcal a kg), not a body-fat percentage */
  if(s0.fat!=null){let g=null;try{g=gapAllTime()}catch(e){}const now=g?(g.s/7700).toFixed(1):null;
    li(T("目标减脂","Fat-loss goal"),T("减掉 "+s0.fat+" kg 脂肪（不是体脂率；按记饮食以来累计的热量缺口算，7700 千卡约 1 kg"+(now!=null?"，现在约 "+now+" kg":"")+"）",
      "lose "+s0.fat+" kg of fat (not a body-fat percentage; counted from the calorie gap since food logging began, 7700 kcal ≈ 1 kg"+(now!=null?"; about "+now+" kg so far":"")+")"))}
  if(L.length)md+="## "+T("个人资料和目标","Profile and goals")+"\n\n"+L.join("\n")+"\n\n";
  if(has("train")){const tr=[],xr=[];
    PROGRAM.map(p=>[p,state.sessions[p.sid]]).filter(([p,d])=>d&&d.done&&inD(d.date)).sort((a,b)=>a[1].date<b[1].date?-1:a[1].date>b[1].date?1:0).forEach(([p,doc])=>{let first=true;
      (doc.ex||p.ex).forEach(e=>{const a=(doc.sets&&doc.sets[e.id])||[],got=a.filter(x=>x.d).map(x=>x.v);if(!got.length)return;
        const f=doc.feel&&ARCH_FEEL[doc.feel[e.id]],nt=[f?T(f[0],f[1]):"",got.length<a.length?T("计划 "+a.length+" 组",a.length+" sets planned"):"",first&&doc.note?doc.note:""].filter(Boolean).join(" · ");
        tr.push([doc.date,LAB(p),N(e),got.join("·"),e.unit?U(e.unit):"",nt]);first=false});
      (doc.xs||[]).forEach(it=>xr.push([doc.date,it,""]))});
    Object.values(state.dayx||{}).forEach(x=>{if(!x||!inD(x.date))return;(x.xs||[]).forEach((it,i)=>xr.push([x.date,it,i===0?x.note||"":""]));if(!(x.xs||[]).length&&x.note)xr.push([x.date,null,x.note])});
    md+="## "+T("训练","Training")+"\n\n"+(tbl([T("日期","Date"),T("训练","Session"),T("动作","Move"),T("各组","Sets"),T("单位","Unit"),T("备注","Note")],tr)||T("（这段时间没有练完的训练）","(No finished sessions in this period)")+"\n\n");
    const xrows=xr.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0).map(([d,it,n])=>{if(!it)return [d,"","","",n];const got=(it.sets||[]).filter(x=>x.d);if(!got.length&&!n)return null;
      return [d,XN(it),got.map(x=>x.v).join("·"),it.unit?U(it.unit):"",[got.some(x=>x.st)?T("没练完、收作加练（训练引擎不参考）","an unfinished session's sets, kept as extra (the engine ignores them)"):"",n].filter(Boolean).join(" · ")]}).filter(Boolean);
    if(xrows.length)md+="## "+T("加练","Extra practice")+"\n\n"+tbl([T("日期","Date"),T("动作","Move"),T("各组","Sets"),T("单位","Unit"),T("备注","Note")],xrows)}
  /* one row a day: body, sleep, activity, then the food sums, burn and gap */
  const MC=["weight","weightC","waist","sleep","sleepH","hrv","rhr","steps","active","ex","exP","exL","sv","pullups"].filter(c=>has(ARCH_COL[c]));
  const days=[...new Set(Object.keys(state.metrics||{}).concat(has("food")?Object.keys(state.diet||{}):[]))].filter(inD).sort();
  const cols=MC.map(c=>{const L=ARCH_METRIC[c];return [T(L[0],L[1])+(L[2]?" ("+T(L[2],L[3])+")":""),d=>{const m=state.metrics[d],v=m&&m[c];return c==="sv"?(v&&typeof v==="object"?r0(v.k):""):typeof v==="number"?r0(v):""}]});
  if(has("food")||has("act")){const tot=d=>{const dd=state.diet&&state.diet[d];return dd&&dd.items&&dd.items.length&&typeof dietTotals==="function"?dietTotals(dd):null};
    if(has("food")){cols.push([T("摄入 (kcal)","Intake (kcal)"),d=>{try{return r0(intakeOf(d))}catch(e){return ""}}]);
      [["p","蛋白质","Protein"],["c","碳水","Carbs"],["f","脂肪","Fat"],["veg","蔬菜","Veg"]].forEach(([k,z,e])=>cols.push([T(z,e)+" (g)",d=>{const t=tot(d);return t&&t[k]?Math.round(t[k]):""}]))}
    cols.push([T("估算消耗 (kcal)","Estimated burn (kcal)"),d=>{try{return r0(burnOfDate(d))}catch(e){return ""}}]);
    if(has("food"))cols.push([T("缺口 (kcal)","Gap (kcal)"),d=>{try{const i=intakeOf(d),b=burnOfDate(d);return i!=null&&b!=null?Math.round(b-i):""}catch(e){return ""}}])}
  const grid=days.map(d=>[d].concat(cols.map(c=>{const v=c[1](d);return v==null?"":v}))),live=cols.map((c,i)=>grid.some(r=>r[i+1]!==""));
  const dense=grid.filter(r=>r.slice(1).some((v,i)=>v!==""&&cols[i][0].indexOf(T("估算消耗","Estimated burn"))<0)).map(r=>[r[0]].concat(r.slice(1).filter((v,i)=>live[i])));
  if(dense.length)md+="## "+T("每天","Daily")+"\n\n"+T("估算消耗 = 基础代谢 + 手表的活动热量（按设定打折）+ 消化；缺口 = 估算消耗 − 摄入，正数是吃得比消耗少。","Estimated burn = resting metabolism + the watch's active calories (discounted as set) + digestion; Gap = burn − intake, positive means eating under it.")+"\n\n"
    +tbl([T("日期","Date")].concat(cols.filter((c,i)=>live[i]).map(c=>c[0])),dense);
  if(has("food")){const fr=[];Object.keys(state.diet||{}).filter(inD).sort().forEach(d=>{const day=state.diet[d];if(!day)return;
      (day.items||[]).forEach(f=>{const n=k=>f[k]==null||f[k]===""?"":f[k];if(!(+f.kcal)&&n("p")===""&&n("c")===""&&n("f")==="")return;fr.push([d,f.name||"",n("kcal"),n("p"),n("c"),n("f"),n("veg"),f.note||""])});
      if(String(day.note||"").trim())fr.push([d,T("（当天备注）","(day note)"),"","","","","",day.note])});
    if(fr.length)md+="## "+T("饮食","Food")+"\n\n"+tbl([T("日期","Date"),T("食物","Food"),"kcal",T("蛋白质 (g)","Protein (g)"),T("碳水 (g)","Carbs (g)"),T("脂肪 (g)","Fat (g)"),T("蔬菜 (g)","Veg (g)"),T("备注","Note")],fr)}
  return md+"## "+T("恢复用数据（薄g 读这一段，AI 请忽略）","Restore data (bG reads this part; AI, please skip it)")+"\n\n```bg\n"+await archPackText(o)+"\n```\n"}
/* the CSV inside a Markdown export */
function archFromMd(text){const b=/```bg\r?\n([\s\S]*?)```/.exec(text);if(b&&/^\s*PP2z?:/.test(b[1]))return b[1];const m=/```csv\r?\n([\s\S]*?)```/.exec(text);return m&&isArchive(m[1])?m[1]:null}
/* RFC 4180: quoted cells may hold commas, quotes ("") and line breaks */
function archRows(text){const out=[];let row=[],cell="",q=false;text=text.replace(/^﻿/,"");
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c;continue}
    if(c==='"')q=true;else if(c===","){row.push(cell);cell=""}else if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;row.push(cell);out.push(row);row=[];cell=""}else cell+=c}
  if(cell||row.length){row.push(cell);out.push(row)}return out}
/* the archive, not some other CSV: its header ends in the key column */
function isArchive(text){const l=text.replace(/^﻿/,"").split(/\r?\n/,1)[0]||"";return /,(键|鍵|Key)\s*$/i.test(l)}
/* a spreadsheet may have rewritten 2026-12-08 as 2026/12/8 */
const archDate=s=>{const m=/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(String(s||"").trim());return m?m[1]+"-"+pad(+m[2])+"-"+pad(+m[3]):""};
const archNum=s=>{const t=String(s==null?"":s).trim();return t!==""&&isFinite(+t)?+t:null};
function csvToPack(text){const j={v:4,s:{},m:[],g:null,d:{},dx:{},pe:{}},M={},S=j.s;let ok=false;
  const row6=d=>d?d.replace(/-/g,"").slice(2):"";
  archRows(text).slice(1).forEach(r=>{const [d0,,it,val,,note,key0]=r,key=String(key0||"").trim();if(!key)return;
    const sp=key.indexOf(" "),code=sp<0?key:key.slice(0,sp),js=sp<0?null:key.slice(sp+1),o=js?JSON.parse(js):null,d=archDate(d0),c=code.split(":");
    if(code==="bg"){ok=true;if(o&&Array.isArray(o.part))j.part=o.part;return}
    if(c[0]==="s"&&c.length===2){const v=S[c[1]]||(S[c[1]]=[0,"","",[]]);v[0]=archNum(val)?1:0;v[1]=row6(d);v[2]=note||"";if(o&&o.n>v[3].length)for(let i=v[3].length;i<o.n;i++)v[3][i]=0;return}
    if(c[0]==="s"&&c.length===4){const v=S[c[1]]||(S[c[1]]=[0,"","",[]]),ei=+c[2],si=+c[3],n=archNum(val)||0;
      for(let i=v[3].length;i<=ei;i++)v[3][i]=0;if(!Array.isArray(v[3][ei]))v[3][ei]=[];v[3][ei][si]=String(note||"").trim()?n:-n-1;return}
    if(c[0]==="p"){j.pe[c[1]]=o;return}
    if(c[0]==="x"){const v=S[c[1]]||(S[c[1]]=[0,"","",[]]);(v[4]||(v[4]=[]))[+c[2]]=o;return}
    if(c[0]==="dx"){j.dx[c.slice(1).join(":")]=o;return}
    if(c[0]==="m"){const k=MK.indexOf(c[1]);if(k<0||!d)return;const v=o!=null?o:archNum(val);if(v==null)return;(M[d]||(M[d]={}))[c[1]]=v;return}
    if(code==="f"&&d){const f=Object.assign({},o);if(it!=null&&it!==f.name)f.name=it;const k=archNum(val);if(k!=null)f.kcal=k;
      const day=j.d[d]||(j.d[d]={});(day.items||(day.items=[])).push(f);return}
    if(code==="fd"&&d){j.d[d]=Object.assign(o||{},j.d[d]||{});return}
    if(code==="g"){j.g=o;return}
    if(code==="su"){j.su=String(val||"");return}
    if(c[0]==="k"){j[c.slice(1).join(":")]=o}});
  if(!ok)throw new Error("bad");
  j.m=Object.keys(M).sort().map(d=>{const r=[row6(d)].concat(MK.map(k=>M[d][k]??null));while(r.length>1&&r[r.length-1]==null)r.pop();return r});
  if(!j.g)delete j.g;if(!j.su)delete j.su;return j}
function archiveName(ext,part){const d=new Date();return (part?T("薄g输出","bG-export"):T("薄g存档","bG-archive"))+"-"+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+"-"+pad(d.getHours())+pad(d.getMinutes())+"."+(ext||"csv")}
