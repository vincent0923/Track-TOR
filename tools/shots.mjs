/* Standard photos, to see that a tidy-up changed nothing: node tools/shots.mjs <folder> [theme,theme…]
   Every theme in each of its light and dark (themes with one look: that one) is photographed the same way every time:
   the three pages, a day's food, the settings, the profile, the food log, the focus page, the full music player, and every part in
   the parts library (docs/catalog/board.html). Same made-up data (tools/demo.cjs), the clock moved by hand,
   chance made repeatable, motion off. Then compare two runs: python3 tools/shotdiff.py <before> <after>.
   Photos go outside the repo (never commit them). Takes a few minutes for every theme. */
import {createRequire} from "node:module";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import {fileURLToPath} from "node:url";

const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),"..");
const require=createRequire(import.meta.url);
const OUT=process.argv[2];if(!OUT){console.error("usage: node tools/shots.mjs <folder> [theme,theme…]");process.exit(2)}
const ONLY=(process.argv[3]||"").split(",").filter(Boolean);
fs.mkdirSync(OUT,{recursive:true});

/* the one moment everything happens at (the demo data ends the day before) */
const FIX=new Date("2026-06-10T10:00:00").getTime();
/* the demo data is made with this script's clock stopped at that moment too, then the clock is given back (the browser
   tool needs it running) */
const D=(()=>{const R=Date;global.Date=class extends R{constructor(...a){super(...(a.length?a:[FIX]))}static now(){return FIX}};
  try{return require("./demo.cjs").demo()}finally{global.Date=R}})();

const TYPES={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".json":"application/json",".webp":"image/webp",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".woff2":"font/woff2",".webmanifest":"application/manifest+json"};
const server=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split("?")[0]);if(u.endsWith("/"))u+="index.html";const p=path.join(ROOT,u.replace(/^\/+/,""));
  if(!p.startsWith(ROOT)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{"Content-Type":TYPES[path.extname(p)]||"application/octet-stream"});fs.createReadStream(p).pipe(r)});
await new Promise(res=>server.listen(0,"127.0.0.1",res));
const BASE="http://127.0.0.1:"+server.address().port+"/";

const pw=require("playwright");const b=await pw.chromium.launch();
/* repeatable chance, no motion, no blinking caret */
const STILL=`*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important;caret-color:transparent!important}
  #fTime{visibility:hidden!important}`;  /* the focus page's running clock depends on how busy the machine is */
async function page(w,h){const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:true,isMobile:true,reducedMotion:"reduce",serviceWorkers:"block"});
  await ctx.clock.install({time:FIX});
  await ctx.route(u=>!u.href.startsWith(BASE),r=>r.abort());  /* nothing from the internet: covers and fonts from outside differ run to run */
  await ctx.addInitScript(()=>{let s=20261208;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}});
  const pg=await ctx.newPage();const errs=[];
  /* time only moves when told to: the same steps of every animation and timer each run */
  pg.wait=async ms=>{await pg.clock.runFor(ms);await pg.waitForTimeout(60)};pg.on("pageerror",e=>errs.push(e.message));pg.errs=errs;return pg}
const settle=async pg=>{await pg.addStyleTag({content:STILL});await pg.evaluate(()=>document.fonts.ready);await pg.wait(350)};

/* which themes, and which looks each has */
const pg0=await page(390,844);await pg0.goto(BASE);await pg0.wait(300);
const THS=(await pg0.evaluate(()=>THEMES.map(t=>({id:t.id,fix:t.fix||""})))).filter(t=>!ONLY.length||ONLY.includes(t.id));
await pg0.context().close();
let n=0,problems=[];
for(const t of THS)for(const mode of t.fix?[t.fix]:["light","dark"]){const tag=t.id+"-"+mode;
  const pg=await page(390,844);await pg.goto(BASE);
  await pg.evaluate(([d,th,mode])=>{localStorage.clear();localStorage.setItem("tracktor-data",JSON.stringify({sessions:{},metrics:d.metrics,diet:d.diet,
      settings:{plan:"cyclist",sex:"m",height:178,birth:"1990-05-01",buys:[{id:th,g:0}],theme:th}}));
    localStorage.setItem("tracktor-p1-welcomed","1");localStorage.setItem("tracktor-p1-fx","0");localStorage.setItem("tracktor-p1-mode",mode)},[{metrics:D.metrics,diet:D.diet},t.id,mode]);
  await pg.reload();await pg.wait(900);await pg.evaluate(()=>document.querySelectorAll("body>.mask").forEach(m=>m.remove()));
  await pg.evaluate(()=>{SP.demo=false;SP.free=true;SP.st={title:"Tip Toe",artist:"HYBS",dur:200000,pos:60000,playing:false,vol:50};SP.at=Date.now();spPaint()});
  const shot=async(name,full)=>{await settle(pg);await pg.screenshot({path:path.join(OUT,tag+"-"+name+".png"),fullPage:!!full});n++};
  for(const [v,name] of [["train","1train"],["diet","2diet"],["prog","3stats"]]){await pg.click('.dock button[data-v="'+v+'"]');await pg.wait(400);await shot(name,true)}
  await pg.evaluate(()=>daySheet(ymdAdd(today(),-1)));await pg.wait(400);await shot("4day");await pg.evaluate(()=>closeSheet(true));
  await pg.evaluate(()=>meSheet());await pg.wait(400);await shot("5settings");await pg.evaluate(()=>closeSheet(true));
  await pg.evaluate(()=>p1Open("profile"));await pg.wait(400);await shot("6profile");await pg.evaluate(()=>{closeSheet(true);document.querySelectorAll("body>.mask").forEach(m=>m.remove())});
  await pg.evaluate(()=>{const d=heroDeck()[0];startRun(d.sid||d.p.sid)});await pg.wait(2500);await shot("7focus");await pg.evaluate(()=>closeRun());await pg.wait(300);
  await pg.evaluate(()=>openDietEntryModal(ymdAdd(today(),-1)));await pg.wait(400);await shot("9dietlog");await pg.evaluate(()=>document.querySelectorAll("body>.mask").forEach(m=>m.remove()));
  await pg.evaluate(()=>spOpen());await pg.wait(400);await shot("8player");await pg.evaluate(()=>closeSheet(true));
  if(pg.errs.length)problems.push(tag+": "+pg.errs.join("; "));
  await pg.context().close();
  /* the parts library, this theme and look, every part */
  const cp=await page(430,900);await cp.goto(BASE+"docs/catalog/board.html?t="+t.id+"&m="+mode);await cp.wait(1200);await settle(cp);
  const ids=await cp.$$eval(".spec[data-c]",a=>a.map(e=>e.dataset.c));
  /* each part alone at the top of the page, so adding or moving another part never shifts its photo */
  for(const id of ids){await cp.evaluate(id=>{document.querySelectorAll(".spec[data-c]").forEach(e=>e.style.display=e.dataset.c===id?"":"none");
      document.querySelectorAll(".grp").forEach(g=>g.style.display=g.querySelector('.spec[data-c="'+id+'"]')?"":"none");scrollTo(0,0)},id);await cp.wait(80);
    const el=await cp.$('.spec[data-c="'+id+'"]');if(!el)continue;try{await el.screenshot({path:path.join(OUT,tag+"-part-"+id+".png")});n++}catch(e){problems.push(tag+" part "+id+": "+e.message)}}
  if(cp.errs.length)problems.push(tag+" parts: "+cp.errs.join("; "));
  await cp.context().close();
  console.log(tag+" ✓")}
await b.close();server.close();
console.log(n+" photos in "+OUT+(problems.length?"\nproblems:\n  "+problems.join("\n  "):""));
