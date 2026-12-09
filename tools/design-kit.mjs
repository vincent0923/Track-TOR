/* The designer's kit: node tools/design-kit.mjs [theme] [folder] [mockups]
   Photographs the App the same way every time, phone-shaped and sharp (2x): the training, food, progress and focus
   pages, and each group of the parts library (docs/catalog/board.html), in each look of the theme. With no arguments it
   makes the reference set Gemini paints over (the default theme into docs/design/ref, see docs/design/BRIEF.md).
   Given a folder of mockups named like the reference shots (light-1train.jpg …), each one is put beside the App's own
   photo of the same screen in <folder>/cmp-<name>.jpg, to see how close a theme came to its design. */
import {createRequire} from "node:module";
import {execFileSync} from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import {fileURLToPath} from "node:url";

const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),"..");
const require=createRequire(import.meta.url);
const TH=process.argv[2]||"aurora",OUT=process.argv[3]||path.join(ROOT,"docs/design/ref"),MOCK=process.argv[4];
fs.mkdirSync(OUT,{recursive:true});
const FIX=new Date("2026-06-10T10:00:00").getTime();
const D=(()=>{const R=Date;global.Date=class extends R{constructor(...a){super(...(a.length?a:[FIX]))}static now(){return FIX}};
  try{return require("./demo.cjs").demo()}finally{global.Date=R}})();
const TYPES={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".webp":"image/webp",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".woff2":"font/woff2"};
const server=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split("?")[0]);if(u.endsWith("/"))u+="index.html";const p=path.join(ROOT,u.replace(/^\/+/,""));
  if(!p.startsWith(ROOT)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{"Content-Type":TYPES[path.extname(p)]||"application/octet-stream"});fs.createReadStream(p).pipe(r)});
await new Promise(res=>server.listen(0,"127.0.0.1",res));
const BASE="http://127.0.0.1:"+server.address().port+"/";
const STILL=`*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important;caret-color:transparent!important}#fTime{visibility:hidden!important}`;
const b=await require("playwright").chromium.launch();
async function page(w,h){const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,hasTouch:true,isMobile:true,reducedMotion:"reduce",serviceWorkers:"block"});
  await ctx.clock.install({time:FIX});await ctx.route(u=>!u.href.startsWith(BASE),r=>r.abort());
  await ctx.addInitScript(()=>{let s=20261208;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}});
  const pg=await ctx.newPage();pg.wait=async ms=>{await pg.clock.runFor(ms);await pg.waitForTimeout(60)};return pg}
const settle=async pg=>{await pg.addStyleTag({content:STILL});await pg.evaluate(()=>document.fonts.ready);await pg.wait(350)};
const jpg=async(el,name)=>{await el.screenshot({path:path.join(OUT,name+".jpg"),type:"jpeg",quality:88})};

const p0=await page(390,844);await p0.goto(BASE);await p0.wait(300);
const th=await p0.evaluate(id=>THEMES.find(t=>t.id===id),TH);await p0.context().close();
if(!th){console.error("no theme "+TH);process.exit(2)}
const names=[];
for(const mode of th.fix?[th.fix]:["light","dark"]){
  const pg=await page(390,844);await pg.goto(BASE);
  await pg.evaluate(([d,th,mode])=>{localStorage.clear();localStorage.setItem("tracktor-data",JSON.stringify({sessions:{},metrics:d.metrics,diet:d.diet,
      settings:{plan:"cyclist",sex:"m",height:178,birth:"1990-05-01",buys:[{id:th,g:0}],theme:th}}));
    localStorage.setItem("tracktor-p1-welcomed","1");localStorage.setItem("tracktor-p1-fx","0");localStorage.setItem("tracktor-p1-mode",mode)},[{metrics:D.metrics,diet:D.diet},TH,mode]);
  await pg.reload();await pg.wait(900);await pg.evaluate(()=>document.querySelectorAll("body>.mask").forEach(m=>m.remove()));
  await pg.evaluate(()=>{SP.demo=false;SP.free=true;SP.st={title:"Tip Toe",artist:"HYBS",dur:200000,pos:60000,playing:false,vol:50};SP.at=Date.now();spPaint()});
  const shot=async n=>{await settle(pg);await pg.evaluate(()=>scrollTo(0,0));await jpg(pg,mode+"-"+n);names.push(mode+"-"+n)};
  for(const [v,n] of [["train","1train"],["diet","2diet"],["prog","3stats"]]){await pg.click('.dock button[data-v="'+v+'"]');await pg.wait(400);await shot(n)}
  await pg.evaluate(()=>{const d=heroDeck()[0];startRun(d.sid||d.p.sid)});await pg.wait(2500);await shot("4focus");
  await pg.context().close();
  /* the parts library, one picture per group */
  const cp=await page(430,900);await cp.goto(BASE+"docs/catalog/board.html?t="+TH+"&m="+mode);await cp.wait(1200);await settle(cp);
  for(const g of (await cp.$$eval(".grp[id]",a=>a.map(e=>e.id))).filter(g=>g!=="g-skin")){const el=await cp.$("#"+g);try{await jpg(el,mode+"-part-"+g.replace(/^g-/,""));names.push(mode+"-part-"+g.replace(/^g-/,""))}catch(e){}}
  await cp.context().close();console.log(TH+"-"+mode+" ✓")}
await b.close();server.close();
/* side by side with the mockups: design on the left, the App on the right */
if(MOCK){const pairs=names.map(n=>[n,["jpg","jpeg","png","webp"].map(x=>path.join(MOCK,n+"."+x)).find(f=>fs.existsSync(f))]).filter(p=>p[1]);
  execFileSync("python3",["-I","-c",`import sys,json
from PIL import Image
out,pairs=sys.argv[1],json.loads(sys.argv[2])
for n,m in pairs:
  a=Image.open(m).convert("RGB");b=Image.open(out+"/"+n+".jpg").convert("RGB");h=max(a.height,b.height)
  a=a.resize((round(a.width*b.height/a.height),b.height));c=Image.new("RGB",(a.width+b.width+16,b.height),(128,128,128))
  c.paste(a,(0,0));c.paste(b,(a.width+16,0));c.save(out+"/cmp-"+n+".jpg",quality=85)`,OUT,JSON.stringify(pairs)]);
  console.log(pairs.length+" comparisons in "+OUT)}
console.log(names.length+" photos in "+OUT);
