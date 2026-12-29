/* Many phones, one run: node tools/devices.mjs <folder> [theme]     (tools/check.mjs runs it with --quick: the three hardest
   phones only, no pictures; ONLY=small-320-f130,vivo-384 runs just those phones)
   Opens the app (made-up data, tools/demo.cjs) as a row of phones: small old Androids to big ones, a foldable opened,
   a tablet, and the phone's own "font size" at its smallest, at 130% and at 200% (the app's web view follows it up to 200%,
   MainActivity.textZoom). On each it
   goes through the three pages, the charts, every settings panel, the music player and the focus page (SCREENS), and
   looks for what breaks on screens nobody
   tried by hand:
     - the page scrolls sideways (something wider than the screen)
     - text sticking out of its card, key, panel or bar
     - text cut short with "…"
     - two lines of text drawn over each other
   It writes a picture of every screen, one contact sheet (all phones side by side, page by page) and report.txt with
   every problem found (phone, screen, where, the text). Exit code 1 when there is any. Pictures go outside the repo. */
import {createRequire} from "node:module";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import {fileURLToPath} from "node:url";

const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),"..");
const require=createRequire(import.meta.url);
const QUICK=process.argv[2]==="--quick";
const OUT=QUICK?fs.mkdtempSync(path.join(require("node:os").tmpdir(),"bg-dev-")):process.argv[2];if(!OUT){console.error("usage: node tools/devices.mjs <folder> [theme] | --quick");process.exit(2)}
const THEME=QUICK?"":process.argv[3]||"";
fs.mkdirSync(OUT,{recursive:true});
const pw=require("playwright");
const {demo}=require("./demo.cjs");
import {SCREENS,CLOSE} from "./screens.mjs";
import {growFonts,audit} from "./audit.mjs";

/* width × height in CSS pixels (what the page sees), the screen's density, the font size set on the phone */
const PHONES=[
  {id:"small-320",n:"小屏旧安卓 320",w:320,h:640,dpr:2,f:1},
  {id:"a-360",n:"安卓 360（很多中低端机）",w:360,h:780,dpr:3,f:1},
  {id:"se-375",n:"iPhone SE 375",w:375,h:667,dpr:2,f:1},
  {id:"vivo-384",n:"vivo X200 Pro mini 约 384",w:384,h:832,dpr:3,f:1},
  {id:"i-390",n:"iPhone 14 390",w:390,h:844,dpr:3,f:1},
  {id:"px-412",n:"Pixel / 大多数旗舰 412",w:412,h:915,dpr:2.6,f:1},
  {id:"max-430",n:"大屏 430",w:430,h:932,dpr:3,f:1},
  {id:"fold-673",n:"折叠屏打开 673",w:673,h:841,dpr:2.5,f:1},
  {id:"tab-800",n:"平板 800",w:800,h:1280,dpr:2,f:1},
  {id:"small-320-f130",n:"320 · 字体 130%",w:320,h:640,dpr:2,f:1.3},
  {id:"a-360-f130",n:"安卓 360 · 字体 130%",w:360,h:780,dpr:3,f:1.3},
  {id:"vivo-384-f130",n:"vivo 384 · 字体 130%",w:384,h:832,dpr:3,f:1.3},
  {id:"max-430-f130",n:"430 · 字体 130%",w:430,h:932,dpr:3,f:1.3},
  {id:"a-360-f200",n:"安卓 360 · 字体 200%",w:360,h:780,dpr:3,f:2},
  {id:"vivo-384-f200",n:"vivo 384 · 字体 200%",w:384,h:832,dpr:3,f:2},
  {id:"a-360-f085",n:"安卓 360 · 字体 85%",w:360,h:780,dpr:3,f:.85}];

if(process.env.ONLY)PHONES.splice(0,PHONES.length,...PHONES.filter(p=>process.env.ONLY.split(",").includes(p.id)));
if(QUICK)PHONES.splice(0,PHONES.length,...PHONES.filter(p=>p.id==="small-320-f130"||p.id==="fold-673"||p.id==="vivo-384-f200"));
const TYPES={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".json":"application/json",".webp":"image/webp",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".woff2":"font/woff2",".webmanifest":"application/manifest+json"};
const server=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split("?")[0]);if(u.endsWith("/"))u+="index.html";const p=path.join(ROOT,u.replace(/^\/+/,""));
  if(!p.startsWith(ROOT)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{"Content-Type":TYPES[path.extname(p)]||"application/octet-stream"});fs.createReadStream(p).pipe(r)});
await new Promise(res=>server.listen(0,"127.0.0.1",res));
const BASE="http://127.0.0.1:"+server.address().port+"/index.html";
const D=demo();

/* --quick (tools/check.mjs): the pages and the busiest panels */
const QUICK_SCREENS=["训练页","饮食页","饮食某天","统计页","统计页（往下）","热量盈缺大图","估算","设定","G 商店","五个碗","开练前的建议","个人资料","看板","专注页"];

const b=await pw.chromium.launch();const report=[];const shots={};
for(const ph of PHONES){const ctx=await b.newContext({viewport:{width:ph.w,height:ph.h},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const pg=await ctx.newPage();const errs=[];pg.on("pageerror",e=>errs.push(e.message));
  await pg.goto(BASE);await pg.waitForTimeout(300);
  await pg.evaluate(([D2,th])=>{localStorage.clear();localStorage.setItem("tracktor-data",JSON.stringify({sessions:{},metrics:D2.metrics,diet:D2.diet,settings:Object.assign({sex:"m",height:178,birth:"1990-05-01",w:65,fat:4,buys:th?[{id:th}]:[]},th?{theme:th}:{})}));
    localStorage.setItem("tracktor-p1-welcomed","1");localStorage.setItem("tracktor-p1-fx","0")},[{metrics:D.metrics,diet:D.diet},THEME]);
  await pg.reload();await pg.waitForTimeout(1200);await pg.evaluate(()=>document.querySelectorAll("body>.mask").forEach(m=>m.replaceWith()));
  await pg.addStyleTag({content:"*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;transition-delay:0s!important}"});
  await pg.evaluate(growFonts,[ph.f,1]);
  shots[ph.id]=[];
  for(const [name,go] of SCREENS){if(QUICK&&!QUICK_SCREENS.includes(name))continue;
    try{if(name!=="统计页（往下）")await pg.evaluate(CLOSE);await pg.waitForTimeout(150);await pg.evaluate(go)}catch(e){report.push(ph.n+" · "+name+"：打不开（"+e.message.split("\n")[0]+"）");continue}
    await pg.waitForTimeout(500);await pg.evaluate(growFonts,[ph.f,0]);await pg.waitForTimeout(100);
    const f=ph.id+"-"+SCREENS.findIndex(s=>s[0]===name)+".png";await pg.screenshot({path:path.join(OUT,f)});shots[ph.id].push(f);
    for(const p of await pg.evaluate(audit))report.push(ph.n+" · "+name+"：「"+p.kind+"」 "+p.text+"   ["+p.where+"]")}
  for(const e of errs)report.push(ph.n+"：脚本报错 "+e);
  await ctx.close()}

if(QUICK){await b.close();server.close();fs.rmSync(OUT,{recursive:true,force:true});for(const r of report)console.log("  "+r);process.exit(report.length?1:0)}
/* the contact sheet: one row per screen, the phones side by side at the same scale */
const S=.32,cell=ph=>Math.round(ph.w*S);
const html='<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#e9e9ee;font:600 12px system-ui;color:#333}table{border-spacing:10px}td{vertical-align:top}img{display:block;border-radius:6px;box-shadow:0 1px 3px rgba(0,0,0,.25)}th{text-align:left;font-weight:600;width:'+Math.round(800*S)+'px}</style><table><tr><td></td>'
  +PHONES.map(p=>'<th style="width:'+cell(p)+'px">'+p.n+'</th>').join("")+'</tr>'
  +SCREENS.map((s,i)=>'<tr><td style="width:70px">'+s[0]+'</td>'+PHONES.map(p=>{const f=p.id+"-"+i+".png";return '<td>'+(fs.existsSync(path.join(OUT,f))?'<img src="'+f+'" style="width:'+cell(p)+'px">':'')+'</td>'}).join("")+'</tr>').join("")+'</table>';
fs.writeFileSync(path.join(OUT,"sheet.html"),html);
const ctx=await b.newContext({viewport:{width:2400,height:1000},deviceScaleFactor:1});const pg=await ctx.newPage();await pg.goto("file://"+path.resolve(OUT,"sheet.html"));await pg.waitForTimeout(800);
await pg.screenshot({path:path.join(OUT,"sheet.png"),fullPage:true});
await b.close();server.close();
fs.writeFileSync(path.join(OUT,"report.txt"),report.length?report.join("\n")+"\n":"没有发现问题\n");
console.log(report.length?report.length+" 个问题，见 "+path.join(OUT,"report.txt"):"没有发现问题");
process.exit(report.length?1:0);
