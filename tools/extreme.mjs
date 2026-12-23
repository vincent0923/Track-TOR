/* The extremes: node tools/extreme.mjs [folder] [--quick]     (tools/check.mjs runs it with --quick)
   People don't train like the made-up data: 50 reps a set or one, 15 sets, 500 kg, an hour's hold, a dozen moves a day,
   the longest names, names with < > " ' in them, nothing done at all. This puts such numbers in and
     - goes through every training screen on a small phone with big letters, a common one and an opened foldable, in both
       languages, on the plain and the iPod focus page, with the same look for broken text as tools/devices.mjs
     - lives through months of training at random (js/engine.js: days filled, sessions done well, badly, not at all,
       suggestions taken and refused) and after every step checks: no number is missing, zero or past its limit, every
       suggestion changes something, finished records are never touched, a progress file brings everything back
     - taps keys at random on the training pages and expects no script error.
   With a folder (outside the repo) it writes a picture of every screen there. Exit code 1 when anything is wrong.
   SEED=<n> repeats a random run. */
import {createRequire} from "node:module";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {growFonts,audit} from "./audit.mjs";
import {CLOSE} from "./screens.mjs";
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),".."),require=createRequire(import.meta.url);
const pw=require("playwright"),{demo}=require("./demo.cjs");
const ONLY=process.env.ONLY||"";   /* looks, live or taps: only that part */
const QUICK=process.argv.includes("--quick"),OUT=process.argv.slice(2).find(a=>!a.startsWith("--"));if(OUT)fs.mkdirSync(OUT,{recursive:true});
const SEED=+process.env.SEED||(QUICK?7:Date.now()%1e6);
const TYPES={".js":"text/javascript",".css":"text/css",".html":"text/html",".json":"application/json",".webp":"image/webp",".svg":"image/svg+xml",".woff2":"font/woff2"};
const server=http.createServer((q,r)=>{const p=path.join(ROOT,decodeURIComponent(q.url.split("?")[0]).replace(/^\/+/,"")||"index.html");
  if(!p.startsWith(ROOT)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{"Content-Type":TYPES[path.extname(p)]||"application/octet-stream"});fs.createReadStream(p).pipe(r)});
await new Promise(res=>server.listen(0,"127.0.0.1",res));
const BASE="http://127.0.0.1:"+server.address().port+"/index.html",D=demo(),report=[];

/* ---------- the worlds: each a plan and what was done ---------- */
const mv=(id,name,en,unit,sets,target,kg)=>({id,name,en,unit,sets,target,kg:kg||null,tempo:null,note:null,noteEn:null});
const LONG="单臂跪姿弹力带高位下拉加转体",LONGE="Single-arm half-kneeling banded pulldown with rotation";
const WORLDS={
  huge:{days:[0,1,2,3,4].map(d=>[mv("bench","杠铃卧推","Barbell bench press","个",15,999,500),mv("x-long"+d,LONG,LONGE,"个",15,999,497.5),mv("plank","平板支撑","Plank","秒",15,3600),mv("std","标准俯卧撑","Push-ups","个",15,999)]
      .concat(["squat","row","situp","diamond","decline","legraise","incline","kneeraise"].map(i=>mv(i,"动作"+i,"Move "+i,"个",15,999)))),names:["十二个字长的训练日名字呀","胸","","腿","全身"]},
  fifty:{days:[[mv("std","标准俯卧撑","Push-ups","个",5,50),mv("squat","深蹲","Squats","个",5,100)],[mv("pullup","标准引体","Strict pull-ups","个",10,50)]],names:["推","拉"]},
  one:{days:[[mv("pullup","标准引体","Strict pull-ups","个",1,1)]],names:["拉"]},
  odd:{days:[[mv("x-odd",'<u class=xs>"卧\'推"</u>&',"<u class=xs>\"o'dd\"</u>&",'个',3,8,.5),mv("x-emoji","💪🏽👨‍👩‍👧‍👦💪🏽","💪🏽👨‍👩‍👧‍👦💪🏽","个",3,8)]],names:["<u class=xs>&"]}};
/* in the page: put a world in, two finished sessions of every day (done exactly), then plan ahead */
const setUp=([w,lang])=>{const KINDS=["push","pull","third","fourth","fifth"];
  setDays(w.days.map((ex,i)=>({kind:KINDS[i],zh:w.names[i]||dayLetter(i)+" 日",en:w.names[i]||"Day "+dayLetter(i),ai:true,ex})),"custom");
  for(let r=0;r<2;r++)w.days.forEach((ex,i)=>{const p=nextOf(KINDS[i]),doc=sessionDoc(p.sid);Object.values(doc.sets).forEach(a=>a.forEach(x=>x.d=true));doc.done=true;doc.date=ymdAdd(today(),-(r?0:4)-i);engPlanAll()});
  state.dayx[today()]={date:today(),xs:[{id:w.days[0][0].id,name:w.days[0][0].name,en:w.days[0][0].en,unit:"个",sets:Array.from({length:15},()=>({v:w.days[0][0].target,d:true}))}]};
  state.settings.mainEx={id:w.days[0][0].id,zh:w.days[0][0].name,en:w.days[0][0].en,unit:"个"};lsSave();renderAll()};
const FOCUS='const d=heroDeck()[0];startRun(d.sid||d.p.sid)';
const SCREENS=[
  ["训练卡",'heroI=0;renderAll();document.querySelector(\'.dock button[data-v="train"]\').click()'],
  ["开练前的建议",'askDay("push")'],
  ["碗",'p1Open("plan")'],
  ["碗 · 腿臀",'p1Open("plan");document.querySelector(\'[data-part="leg"]\').click()'],
  ["碗里的动作",'p1Open("plan");document.querySelector("[data-m]").click()'],
  ["训练日",'p1OpenDay(today())'],
  ["分享",'finShare(today())'],
  ["统计页",'document.querySelector(\'.dock button[data-v="prog"]\').click()'],
  ["目标",'p1Open("goals")'],
  ["专注页",FOCUS],
  ["专注页 · 个数撑满",FOCUS+';run.sets[0].forEach(x=>x.v=999);run.sets[0][0].v=1;renderFocus(true)'],
  ["专注页 · 计时",FOCUS+';const i=run.p.ex.findIndex(e=>e.unit==="秒");if(i>=0){run.ex=i;renderFocus()}'],
  ["专注页 · 重量",FOCUS+';focusKg()'],
  ["练完",FOCUS+';run.sets.forEach(a=>a.forEach(x=>x.d=true));run.doc.done=true;finishRun();run.doc.done=false;run.doc.date=null'],
  ["信箱",'document.querySelector(\'.dock button[data-v="train"]\').click();inboxAdd({id:"few:x",k:"few",z:"'+LONG+'",e:"'+LONGE+'",n:5});inboxOpen()']];
const PHONES=[{id:"small",n:"320 · 字体 130%",w:320,h:640,f:1.3},{id:"mid",n:"390",w:390,h:844,f:1},{id:"fold",n:"折叠屏 673",w:673,h:841,f:1}];
const RUNS=[];for(const ph of PHONES)for(const lang of ["zh","en"])for(const th of ["sysbo","ipc"]){if(QUICK&&(ph.id==="mid"||ph.id==="fold"&&lang==="en"))continue;RUNS.push({ph,lang,th})}
const b=await pw.chromium.launch();
async function open(ph,lang,th){const ctx=await b.newContext({viewport:{width:ph.w,height:ph.h},deviceScaleFactor:1,isMobile:true,hasTouch:true}),pg=await ctx.newPage(),errs=[];pg.on("pageerror",e=>errs.push(e.message+" "+((e.stack||"").split("\n")[1]||"").trim()));
  await ctx.route(u=>!u.href.startsWith(BASE.replace("/index.html","")),r=>r.abort());await pg.goto(BASE);
  await pg.evaluate(([m,d,lang,th])=>{localStorage.clear();localStorage.setItem("tracktor-data",JSON.stringify({sessions:{},metrics:m,diet:d,settings:{sex:"m",height:178,birth:"1990-05-01",w:65,p:12,buys:[{id:th}],theme:th}}));
    localStorage.setItem("tracktor-lang",lang);localStorage.setItem("tracktor-p1-lang",lang);localStorage.setItem("tracktor-p1-welcomed","1");localStorage.setItem("tracktor-p1-fx","0")},[D.metrics,D.diet,lang,th]);
  await pg.reload();await pg.waitForTimeout(900);await pg.evaluate(()=>document.querySelectorAll("body>.mask").forEach(m=>m.remove()));
  await pg.addStyleTag({content:"*:not(.cf-card):not(.cf-rw),*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;transition-delay:0s!important}"});return {ctx,pg,errs}}

async function looks({ph,lang,th}){for(const [wn,w] of Object.entries(WORLDS)){const {ctx,pg,errs}=await open(ph,lang,th),tag=ph.n+" · "+lang+" · "+th+" · "+wn;await pg.evaluate(growFonts,[ph.f,1]);
  await pg.evaluate(setUp,[w,lang]);
  for(const [name,go] of SCREENS){if(th==="ipc"&&!name.startsWith("专注页"))continue;
    try{await pg.evaluate(CLOSE);await pg.evaluate("{"+go+"}")}catch(e){report.push(tag+" · "+name+"：打不开（"+e.message.split("\n")[0]+"）");continue}
    await pg.waitForTimeout(250);await pg.evaluate(growFonts,[ph.f,0]);await pg.waitForTimeout(60);
    if(OUT)await pg.screenshot({path:path.join(OUT,[wn,ph.id,lang,th,name.replace(/[ ·]+/g,"")].join("-")+".png")});
    let f=await pg.evaluate(audit);if(f.length){await pg.waitForTimeout(500);f=await pg.evaluate(audit)}   /* still moving in: look again */
    for(const p of f)if(!/span\.lt > b$|span\.lp$|ip-bar > b$/.test(p.where))report.push(tag+" · "+name+"：「"+p.kind+"」 "+p.text+"   ["+p.where+"]");
    /* a name is text, never markup */
    if(await pg.evaluate(()=>!!document.querySelector('u[class^=xs]')))report.push(tag+" · "+name+"：名字里的符号被当成了网页代码")}
  for(const e of new Set(errs))report.push(tag+"：脚本报错 "+e);await ctx.close()}}

/* ---------- months of training at random ---------- */
const live=([seed,steps])=>{let s=seed;const R=()=>(s=(s*1103515245+12345)%2147483648)/2147483648,pick=a=>a[Math.floor(R()*a.length)],bad=[],KINDS=["push","pull","third","fourth","fifth"];
  const say=(k,x)=>{if(bad.length<20)bad.push(k+" "+JSON.stringify(x).slice(0,220))};
  const reps=[0,1,2,3,5,8,10,12,30,50,100,999],kgs=[null,null,.5,1,10,20,42.5,100,500],names=[...Object.values(MOVE_OF)];
  const real=window.today;let day=ymdAdd(real(),-steps);window.today=()=>day;
  const mk=()=>{const m=pick(names);return {id:m.id,name:m.name,en:m.en,unit:m.unit,sets:pick([1,2,3,4,15]),target:m.unit==="秒"?pick([5,30,60,600,3600]):pick(reps.slice(1)),kg:m.unit==="个"?pick(kgs):null,tempo:m.unit==="个"?pick([null,null,"3-0-3"].concat(ENG_TEMPO)):null}};
  const fill=()=>{const n=Math.floor(R()*6);return KINDS.slice(0,n).map((kind,i)=>{const seen=new Set();return {kind,zh:"日"+i,en:"D"+i,ai:R()>.2,ex:Array.from({length:1+Math.floor(R()*pick([2,5,14]))},mk).filter(e=>!seen.has(e.id)&&seen.add(e.id))}})};
  const kept=()=>JSON.stringify(Object.entries(state.sessions).filter(([,d])=>d.done).sort().map(([k,d])=>[k,d.date,d.sets,d.ex]));
  const sound=(at,ex)=>ex.forEach(e=>{if(!(Number.isInteger(+e.sets)&&e.sets>=1&&e.sets<=SET_MAX&&+e.target>=1&&+e.target<=3605&&(e.kg==null||e.kg>0&&e.kg<=500)&&e.id&&(e.name||e.en)))say(at,e)});
  try{for(let i=0;i<steps;i++){day=ymdAdd(day,1);const was=kept();
    if(i%25===0){const f=fill();setDays(f,"custom");if(kept()!==was)say("装碗动了练过的记录",i)}
    const ks=planKinds();if(!ks.length)continue;const kind=pick(ks),A=engAsks(kind);
    A.forEach(a=>{const amt=e=>[e.id,e.sets,e.target,e.kg||0,e.tempo||""].join();if(!a.opts.length)say("没有选项",a);a.opts.forEach(o=>{if(o.k!=="drop"&&amt(Object.assign({},a.e,o.to))===amt(a.e))say("选了等于没改",[a.e,o]);if(o.to)sound("建议 "+o.k,[Object.assign({},a.e,o.to)])})});
    if(A.length){const picks={};A.forEach(a=>picks[a.id]=R()<.7?pick(a.opts):null);engAnswer(kind,picks);if(engAsks(kind).length)say("答过又问",kind);
      const n=nextOf(kind);A.forEach(a=>{if(!picks[a.id]){const e=n.ex.find(x=>x.id===a.id);if(!e||e.sets!==a.e.sets||+e.target!==+a.e.target||(e.kg||0)!==(a.e.kg||0))say("没选却改了",[a.e,e])}})}
    if(kept()!==was)say("建议动了练过的记录",i);
    const p=nextOf(kind);if(!p){say("没有下一次",kind);continue}sound("下一次",p.ex);if(new Set(p.ex.map(e=>e.id)).size!==p.ex.length)say("同一个动作排了两次",p.ex.map(e=>e.id));
    const doc=sessionDoc(p.sid),mood=R();Object.values(doc.sets).forEach(a=>a.forEach(x=>{x.v=mood<.5?+x.v:mood<.7?pick(reps):Math.max(0,x.v-2);x.d=mood<.9?true:R()<.3}));
    if(!Object.values(doc.sets).some(a=>a.some(x=>x.d)))continue;doc.done=true;doc.date=day;engPlanAll();
    if(i%40===39){const a=kept(),u=unpack(JSON.parse(JSON.stringify(pack()))),k=JSON.stringify(Object.entries(u.sessions).filter(([,d])=>d.done).sort().map(([k,d])=>[k,d.date,d.sets,d.ex]));if(k!==a)say("进度文件带不回来",i);
      if(typeof archiveCsv==="function"&&JSON.stringify(csvToPack(archiveCsv()).s)!==JSON.stringify(pack().s))say("CSV 带不回来",i);renderAll();
      if(/NaN|undefined|Infinity/.test(document.body.innerText))say("画面上有坏数字",(document.body.innerText.match(/.{0,20}(NaN|undefined|Infinity).{0,20}/)||[])[0])}
  }}catch(e){say("报错",e.message+" "+(e.stack||"").split("\n")[1])}
  window.today=real;return bad};

/* ---------- keys tapped at random ---------- */
const monkey=([seed])=>{let s=seed;const R=()=>(s=(s*1103515245+12345)%2147483648)/2147483648;return (async()=>{for(let i=0;i<25;i++){
    const top=document.querySelector(".focus.on")||[...document.querySelectorAll("body>.mask")].pop()||document.querySelector("#sheet.on")||document.body;
    const ks=[...top.querySelectorAll('button:not([disabled]),[role="button"],[data-act]')].filter(b=>b.offsetParent&&!b.closest("a"));if(!ks.length)continue;
    ks[Math.floor(R()*ks.length)].click();if(i%5===4)await new Promise(r=>setTimeout(r,30))}
  return /NaN|undefined|Infinity/.test(document.body.innerText)?(document.body.innerText.match(/.{0,20}(NaN|undefined|Infinity).{0,20}/)||[])[0]:""})()};

const jobs=ONLY&&ONLY!=="looks"?[]:RUNS.map(r=>()=>looks(r));
if(!ONLY||ONLY==="live")for(let i=0;i<(QUICK?1:4);i++)jobs.push(async()=>{const {ctx,pg,errs}=await open(PHONES[1],"zh","sysbo");for(const x of await pg.evaluate(live,[SEED+i,QUICK?200:400]))report.push("几个月随机训练（SEED="+(SEED+i)+"）："+x);for(const e of new Set(errs))report.push("随机训练脚本报错 "+e);await ctx.close()});
if(!ONLY||ONLY==="taps")for(let i=0;i<(QUICK?1:4);i++)jobs.push(async()=>{const {ctx,pg,errs}=await open(PHONES[1],i%2?"en":"zh",i<2?"sysbo":"ipc");await pg.evaluate(setUp,[WORLDS[["fifty","huge","huge","odd"][i]],"zh"]);
  const S=SCREENS.filter(s=>!/练完|分享|统计|信箱/.test(s[0]));for(let r=0;r<(QUICK?10:28);r++){const [n,go]=S[r%S.length];try{await pg.evaluate(CLOSE);await pg.evaluate("{"+go+"}")}catch(e){report.push("乱点（SEED="+(SEED+i)+"）之后 "+n+" 打不开："+e.message.split("\n")[0]);continue}
    await pg.waitForTimeout(120);const x=await pg.evaluate(monkey,[SEED+i*100+r]).catch(e=>/navigation|closed/.test(e.message)?"":"跑不完："+e.message.split("\n")[0]);if(x)report.push("乱点（SEED="+(SEED+i)+"）"+n+"："+x)}for(const e of new Set(errs))report.push("乱点（SEED="+(SEED+i)+"）脚本报错 "+e);await ctx.close()});
let next=0;await Promise.all([0,1,2].map(async()=>{while(next<jobs.length){const j=jobs[next++];await j().catch(e=>report.push("没跑完："+e.message.split("\n")[0]))}}));
await b.close();server.close();
for(const r of report)console.log("  "+r);console.log(report.length?report.length+" 个问题（SEED="+SEED+"）":"极限测试没有发现问题");process.exit(report.length?1:0);
