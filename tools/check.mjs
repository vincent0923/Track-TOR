/* Run before every commit, by every AI working here: node tools/check.mjs
   1. stamps the script and style addresses in index.html (tools/stamp.py), so phones never pair a new page with old files
   2. parses every js file for syntax errors, and checks css/p1.css keeps to the size scale (tools/scale.mjs)
   3. opens the app in a headless browser (Playwright) with made-up data (tools/demo.cjs), goes through the three pages,
      today's day sheet, a training session in the focus page and the full music player, and fails on any page error.
   4. opens it again on a 320-wide phone with the font at 130%, a 384-wide one at 200% and an opened foldable (tools/devices.mjs --quick), and
      fails on text cut off, lines drawn over each other or a page wider than the screen.
   5. goes through every theme, light and dark, and fails on a word or icon too close to the colour painted behind it
      (tools/contrast.mjs --quick).
   6. puts the extremes in: 999 reps, 15 sets, 500 kg, one rep, the longest and oddest names, months of training at random and
      keys tapped at random (tools/extreme.mjs --quick).
   Serves the repo itself on a free port; needs no other server. Without Playwright, step 3 is skipped with a warning
   (say so in the PR). Exit code 0 = all passed. */
import {execFileSync,spawn} from "node:child_process";
import {createRequire} from "node:module";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import vm from "node:vm";
import {fileURLToPath} from "node:url";

const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),"..");
const require=createRequire(import.meta.url);
let bad=0;const fail=m=>{bad++;console.error("✗ "+m)},ok=m=>console.log("✓ "+m);

/* 1. stamp */
try{execFileSync("python3",[path.join(ROOT,"tools/stamp.py")],{cwd:ROOT,stdio:"pipe"});ok("stamped index.html")}
catch(e){fail("tools/stamp.py failed: "+(e.stderr||e.message))}

/* 2. syntax */
const js=fs.readdirSync(path.join(ROOT,"js")).filter(f=>f.endsWith(".js"));
for(const f of js){try{new vm.Script(fs.readFileSync(path.join(ROOT,"js",f),"utf8"),{filename:f})}catch(e){fail("js/"+f+": "+e.message)}}
if(!bad)ok(js.length+" js files parse");

/* 2b. size scale: font sizes, radii and spacing in css/p1.css, css/parts/ and the themes stay on the steps in tools/scale.mjs */
{const {scan}=await import("./scale.mjs");const files=["css/p1.css",...fs.readdirSync(path.join(ROOT,"css/parts")).filter(f=>f.endsWith(".css")).map(f=>"css/parts/"+f),...fs.readdirSync(path.join(ROOT,"css/themes")).filter(f=>f.endsWith(".css")).map(f=>"css/themes/"+f)];let bad=0;
  for(const f of files){const r=scan(fs.readFileSync(path.join(ROOT,f),"utf8"));if(r.bad.length){bad++;fail(f+": "+r.bad.length+" size(s) off the scale (node tools/scale.mjs lists them, --snap fixes them): "+r.bad.slice(0,5).join(", "))}}
  if(!bad)ok("sizes on the scale")}
/* 2c. themes over the air: every theme has its file, its <link data-th> and a manifest entry with the page version */
{const man=JSON.parse(fs.readFileSync(path.join(ROOT,"css/themes/manifest.json"),"utf8")),html=fs.readFileSync(path.join(ROOT,"index.html"),"utf8"),ver=(/<span id="ver"[^>]*>([^<]+)</.exec(html)||[])[1];
  const linked=[...html.matchAll(/href="css\/themes\/([\w-]+)\.css\?v=([0-9a-f]+)" data-th="([\w-]+)"/g)];
  const bad=linked.filter(m=>m[1]!==m[3]||man.th[m[1]]!==m[2]).map(m=>m[1]);
  if(man.ver!==ver||bad.length||linked.length!==Object.keys(man.th).length)fail("css/themes: manifest out of step (run python3 tools/stamp.py)"+(bad.length?": "+bad.join(", "):""));else ok("theme files and manifest in step")
  /* the theme registry: every theme has its look file and both thumbnails, ids are unique, removed ids stay removed,
     and every celebration written as data uses only known sounds and shapes that draw */
  {const reg=JSON.parse(fs.readFileSync(path.join(ROOT,"css/themes/registry.json"),"utf8")),rb=[],seen=new Set(),SND=new Set(["tone","bell","ding","chip","click","whoosh"]),SH=new Set(["circle","rect","leaf","star","heart"]);
    if(!Array.isArray(reg.themes)||!Array.isArray(reg.gone)||typeof reg.thv!=="number")rb.push("needs themes, gone and thv");
    (reg.themes||[]).forEach(t=>{const id=t&&t.id;if(!/^[a-z0-9]+$/.test(id||"")){rb.push("bad id "+id);return}
      if(seen.has(id))rb.push(id+" twice");seen.add(id);if((reg.gone||[]).includes(id))rb.push(id+" is also in gone");
      if(!t.zh||!t.en||typeof t.price!=="number"||!Array.isArray(t.sw)||t.sw.length!==4)rb.push(id+": needs zh, en, price, sw[4]");
      if(!fs.existsSync(path.join(ROOT,"css/themes/"+id+".css")))rb.push(id+": no css/themes/"+id+".css");
      (t.fix?[t.fix]:["light","dark"]).forEach(m=>{if(!fs.existsSync(path.join(ROOT,"img/th/"+id+"-"+m+".webp")))rb.push(id+": no img/th/"+id+"-"+m+".webp")});
      if(!html.includes('data-th="'+id+'"'))rb.push(id+": no <link data-th> in index.html");
      const f=t.fx;if(f){const snds=[].concat(...["burst","big"].map(k=>(f.snd||{})[k]||[]),...Object.values(f.sfx||{}));
        snds.forEach(n=>{if(!Array.isArray(n)||!SND.has(n[0])||n.slice(1).some(x=>typeof x!=="number"))rb.push(id+": bad sound "+JSON.stringify(n))});
        ((f.p||{}).shapes||[]).forEach(d=>{if(!SH.has(d)&&!/^[MmLlHhVvCcSsQqTtAaZz0-9 ,.\-]+$/.test(d))rb.push(id+": bad shape "+d)})}});
    if(rb.length)fail("css/themes/registry.json: "+rb.join("; "));else ok("theme registry ("+seen.size+" themes)")}
  /* every shared style file in the page is linked with data-css="<name>" and its manifest hash, so it updates over the air too */
  const sl=[...html.matchAll(/<link rel="stylesheet" href="css\/((?:parts\/)?[\w.-]+)\.css\?v=([0-9a-f]+)"([^>]*)>/g)],
    sbad=sl.filter(m=>!(man.css||{})[m[1]]||man.css[m[1]]!==m[2]||!m[3].includes('data-css="'+m[1]+'"')).map(m=>m[1]);
  if(sbad.length)fail("css: shared style files out of step with the manifest or missing data-css (run python3 tools/stamp.py): "+sbad.join(", "));else ok("shared style files and manifest in step")}

/* 2d. parts: every style rule belongs to a part registered in docs/catalog/parts.json, and the parts library has them */
try{ok(execFileSync(process.execPath,[path.join(ROOT,"tools/info-register.mjs"),"--check"],{cwd:ROOT,stdio:"pipe"}).toString().trim())}
catch(e){fail("tools/info-register.mjs --check (the i texts in js/infodata.js): "+((e.stdout||"")+(e.stderr||"")).toString().trim())}
try{ok(execFileSync("python3",[path.join(ROOT,"tools/parts.py"),"--check"],{cwd:ROOT,stdio:"pipe"}).toString().trim())}
catch(e){fail("tools/parts.py --check: "+((e.stdout||"")+(e.stderr||"")).toString().trim())}

/* 3. browser */
let pw=null;try{pw=require("playwright")}catch(e){}
if(!pw){console.warn("! Playwright not found: browser test skipped (mention it in the PR)");process.exit(bad?1:0)}
const TYPES={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".json":"application/json",".webp":"image/webp",".png":"image/png",".svg":"image/svg+xml",".woff2":"font/woff2",".webmanifest":"application/manifest+json"};
const server=http.createServer((q,r)=>{const p=path.join(ROOT,decodeURIComponent(q.url.split("?")[0]).replace(/^\/+/,"")||"index.html");
  if(!p.startsWith(ROOT)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{"Content-Type":TYPES[path.extname(p)]||"application/octet-stream"});fs.createReadStream(p).pipe(r)});
await new Promise(res=>server.listen(0,"127.0.0.1",res));
const BASE="http://127.0.0.1:"+server.address().port+"/index.html";
const {demo}=require("./demo.cjs");
const b=await pw.chromium.launch(),pg=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
const errs=[];pg.on("pageerror",e=>errs.push(e.stack||e.message));
pg.on("console",m=>{if(m.type()==="error"&&!/Failed to load resource|net::ERR_/.test(m.text()))errs.push("console: "+m.text())});
const step=async(name,fn)=>{const n=errs.length;try{await fn()}catch(e){errs.push(name+": "+e.message)}if(errs.length>n)fail(name+"\n  "+errs.slice(n).join("\n  "));else ok(name)};
await step("open the app",async()=>{await pg.goto(BASE);await pg.waitForTimeout(500);
  const D=demo();await pg.evaluate(D2=>{localStorage.clear();localStorage.setItem("tracktor-data",JSON.stringify({sessions:{},metrics:D2.metrics,diet:D2.diet,settings:{plan:"cyclist",sex:"m",height:178,birth:"1990-05-01",buys:[]}}));
    localStorage.setItem("tracktor-p1-welcomed","1");localStorage.setItem("tracktor-p1-fx","0")},{metrics:D.metrics,diet:D.diet});
  await pg.reload();await pg.waitForTimeout(1200);await pg.evaluate(()=>document.querySelectorAll("body>.mask").forEach(m=>m.replaceWith()))});
for(const v of ["diet","prog","train"])await step("page "+v,async()=>{await pg.click('.dock button[data-v="'+v+'"]');await pg.waitForTimeout(450)});
await step("today's day sheet",async()=>{await pg.evaluate(()=>p1OpenDay("today"));await pg.waitForTimeout(400);await pg.evaluate(()=>closeSheet(true));await pg.waitForTimeout(300)});
await step("focus page: tick, add a set, leave",async()=>{await pg.evaluate(()=>{const d=heroDeck()[0];startRun(d.sid||d.p.sid)});await pg.waitForTimeout(700);
  await pg.evaluate(()=>{tickSet();focusAct("addset",document.body)});await pg.waitForTimeout(400);await pg.evaluate(()=>closeRun());await pg.waitForTimeout(300)});
await step("full music player",async()=>{await pg.evaluate(()=>{SP.demo=false;SP.free=true;SP.st={title:"Song",artist:"Artist",dur:200000,pos:1000,playing:true,vol:50};SP.at=Date.now();spPaint();spOpen()});
  await pg.waitForTimeout(400);await pg.evaluate(()=>closeSheet(true))});
await b.close();server.close();
/* narrow phone with the font turned up, and an opened foldable: nothing cut off, squeezed or wider than the screen;
   and every theme's words stand off what is painted behind them */
const run=f=>new Promise(res=>{const p=spawn(process.execPath,[path.join(ROOT,"tools",f),"--quick"]);let o="";p.stdout.on("data",d=>o+=d);p.stderr.on("data",d=>o+=d);p.on("close",code=>res({code,o:o.trimEnd()}))});
{const [d,k]=await Promise.all([run("devices.mjs"),run("contrast.mjs")]);
  if(d.code===0)ok("other phones (tools/devices.mjs)");else fail("other phones (tools/devices.mjs: run it with a folder to see the pictures)\n"+d.o);
  if(k.code===0)ok("words readable in every theme (tools/contrast.mjs: "+k.o+")");else fail("words too close to the colour behind them (tools/contrast.mjs, docs/DESIGN.md)\n"+k.o)}
{const x=await run("extreme.mjs");if(x.code===0)ok("the extremes (tools/extreme.mjs)");else fail("the extremes (tools/extreme.mjs: run it with a folder to see the pictures)\n"+x.o)}
/* what passed is noted, and from now on git itself refuses web files that were not checked (.claude/hooks/pre-commit) */
try{const sh=(c,...a)=>execFileSync(c,a,{cwd:ROOT,encoding:"utf8"}).trim();sh("git","config","core.hooksPath",".claude/hooks");const slip=path.resolve(ROOT,sh("git","rev-parse","--git-path","check-ok"));
  if(bad)fs.rmSync(slip,{force:true});else fs.writeFileSync(slip,sh("bash","tools/web-hash.sh","work"))}catch(e){/* not a git checkout */}
console.log(bad?"\n"+bad+" problem(s): fix before committing.":"\nAll checks passed.");process.exit(bad?1:0);
