/* Is it as smooth as before? node tools/smooth.mjs        (part of the acceptance, docs/runbooks/acceptance.md)
   The same finger movements on this version and on the reference version (REF, an accepted release, taken out of git), in
   turns on a processor slowed down 4 times: how long each keeps the page's own thread busy, and the longest it is stuck
   in one go. Fails when a movement got clearly slower (busy over 15 % and 25 ms longer, or stuck over 25 % and 25 ms longer), the middle one of three rounds, or of nine for one that looks slower. Comparing with
   a fixed version rather than the last one keeps small losses from adding up; REF moves on only when a slower movement was
   agreed to. It also fails when what is dragged isn't where the finger is.
   A computer without a graphics chip can't count a phone's frames: those are read on the phone (Settings, hold the version). */
import {execFileSync} from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {launch,serve,open,DAY} from "./page.mjs";
const REF="a8ce675",ROUNDS=3,ROOT=process.env.APP||path.join(path.dirname(fileURLToPath(import.meta.url)),"..");
const D=createRequire(import.meta.url)("./demo.cjs").demo(DAY),old=fs.mkdtempSync(path.join(os.tmpdir(),"bg-ref-"));
execFileSync("bash",["-c",'git archive '+REF+' index.html css js img fonts $(git ls-tree --name-only '+REF+' | grep -E "\\.(json|webmanifest|js|png)$") 2>/dev/null | tar x -C "$0"',old],{cwd:path.dirname(fileURLToPath(import.meta.url))+"/.."});
if(!fs.existsSync(path.join(old,"js/p1.js"))){console.log("拿不到参照版本 "+REF+"（先 git fetch --unshallow origin）");process.exit(1)}
const MOVES={
  "点底栏换页":async o=>{for(const v of ["diet","prog","train"]){await o.tap('.dock [data-v="'+v+'"]');await o.wait(350)}},
  "左右划换页":async o=>{await o.drag(330,300,60,300);await o.wait(350);await o.drag(60,300,330,300);await o.wait(350)},
  "开关设定":async o=>{await o.pg.evaluate(()=>meSheet());await o.wait(450);await o.pg.evaluate(()=>closeSheet(true));await o.wait(300)},
  "上下滚":async o=>{/* the statistics page: the training page is too short to scroll */await o.pg.evaluate(()=>show("prog"));await o.wait(300);for(let i=0;i<3;i++){await o.drag(200,600,200,200);await o.wait(150)}if(!await o.pg.evaluate(()=>scrollY>100))throw new Error("没滚起来");await o.pg.evaluate(()=>show("train"));await o.wait(200)},
  "翻专注页":async o=>{await o.pg.evaluate(()=>startRun(heroDeck()[0].p.sid));await o.wait(500);await o.drag(300,350,90,350);await o.wait(500);await o.pg.evaluate(()=>closeRun());await o.wait(300)},
  "拉下面板":async o=>{await o.pg.evaluate(()=>p1OpenDay(today()));await o.wait(450);const r=await o.pg.evaluate(()=>{const p=document.querySelector("#sheet .panel").getBoundingClientRect();return {x:p.x+p.width/2,y:p.y+14}});await o.drag(r.x,r.y,r.x,r.y+260);await o.wait(450);await o.pg.evaluate(()=>closeSheet(true));await o.wait(150)}};
const b=await launch(),A=await serve(ROOT),B=await serve(old),data={metrics:D.metrics,diet:D.diet,settings:{plan:"cyclist",sex:"m",h:178,b:"1990-05",p:12,w:68}},res={},bad=[];
const both=[await open(b,A.url,data),await open(b,B.url,data)];
for(const o of both){await o.cdp.send("Performance.enable");await o.cdp.send("Emulation.setCPUThrottlingRate",{rate:4});
  await o.pg.evaluate(()=>{window.LT=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>{LT=Math.max(LT,e.duration)})).observe({type:"longtask"})})}
const busy=async o=>(await o.cdp.send("Performance.getMetrics")).metrics.find(m=>m.name==="TaskDuration").value*1000;
const once=async(n,r)=>{for(const i of r%2?[1,0]:[0,1]){const o=both[i];await o.pg.evaluate(()=>{LT=0});const t0=await busy(o);
  try{await MOVES[n](o)}catch(e){if(!i)bad.push(n+"：做不完（"+e.message.split("\n")[0]+"）");continue}
  const t=await busy(o)-t0,l=await o.pg.evaluate(()=>LT);if(r)((res[n]=res[n]||[[],[]])[i]).push([t,l])}};
const med=(a,k)=>{const s=a.map(x=>x[k]).sort((x,y)=>x-y);return Math.round(s[s.length>>1])};
const slow=n=>{const [a,z]=res[n],t=med(a,0),t0=med(z,0),l=med(a,1),l0=med(z,1);return t>t0*1.15+25||Math.max(l,50)>Math.max(l0,50)*1.25+25};
/* a first round to warm up isn't counted; then this version and the reference take turns at going first */
for(let r=0;r<=ROUNDS;r++)for(const n in MOVES)await once(n,r);
/* three rounds can be off by a fifth on a shared computer: what looks slower is measured six times more, and the middle of all nine counts */
for(const n in res)if(slow(n))for(let r=1;r<=6;r++)await once(n,r);
for(const [n,[a,z]] of Object.entries(res)){const [t,t0,l,l0]=[med(a,0),med(z,0),med(a,1),med(z,1)],w=slow(n);/* the browser only reports being stuck for 50 ms or more: 0 means "under 50", not none */if(w)bad.push(n+"变慢了");
  console.log((w?"✗ ":"✓ ")+n+"：忙 "+t+" ms（参照 "+t0+"），最长一次卡 "+l+" ms（参照 "+l0+"）")}
/* follows the finger: a panel pulled down is where the finger is, a page swiped goes a third of the way */
{const o=both[0];await o.cdp.send("Emulation.setCPUThrottlingRate",{rate:1});const Y=s=>o.pg.evaluate(s=>new DOMMatrix(getComputedStyle(document.querySelector(s)).transform),s);let off=0;
  await o.pg.evaluate(()=>p1OpenDay(today()));await o.wait(500);const r=await o.pg.evaluate(()=>{const p=document.querySelector("#sheet .panel").getBoundingClientRect();return {x:p.x+p.width/2,y:p.y+14}});
  await o.drag(r.x,r.y,r.x,r.y+240,12,async i=>{if(i>2)off=Math.max(off,Math.abs((await Y("#sheet .panel")).f-240*i/12))});await o.wait(400);await o.pg.evaluate(()=>closeSheet(true));await o.wait(200);
  if(off>24)bad.push("面板不跟手");console.log((off>24?"✗ ":"✓ ")+"面板跟着手指：最多差 "+Math.round(off)+" px")}
for(const e of both[0].errs)bad.push("脚本报错 "+e);
await b.close();A.close();B.close();fs.rmSync(old,{recursive:true,force:true});
console.log(bad.length?"流畅关没过："+[...new Set(bad)].join("；"):"流畅关全过");process.exit(bad.length?1:0);
