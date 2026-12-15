/* Many phones, one run: node tools/devices.mjs <folder> [theme]     (tools/check.mjs runs it with --quick: the two hardest
   phones only, no pictures; ONLY=small-320-f130,vivo-384 runs just those phones)
   Opens the app (made-up data, tools/demo.cjs) as a row of phones: small old Androids to big ones, a foldable opened,
   a tablet, and the phone's own "font size" at its smallest and at 130% (the app's web view follows it up to 130%,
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
  {id:"a-360-f085",n:"安卓 360 · 字体 85%",w:360,h:780,dpr:3,f:.85}];

if(process.env.ONLY)PHONES.splice(0,PHONES.length,...PHONES.filter(p=>process.env.ONLY.split(",").includes(p.id)));
if(QUICK)PHONES.splice(0,PHONES.length,...PHONES.filter(p=>p.id==="small-320-f130"||p.id==="fold-673"));
const TYPES={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".json":"application/json",".webp":"image/webp",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".woff2":"font/woff2",".webmanifest":"application/manifest+json"};
const server=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split("?")[0]);if(u.endsWith("/"))u+="index.html";const p=path.join(ROOT,u.replace(/^\/+/,""));
  if(!p.startsWith(ROOT)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{"Content-Type":TYPES[path.extname(p)]||"application/octet-stream"});fs.createReadStream(p).pipe(r)});
await new Promise(res=>server.listen(0,"127.0.0.1",res));
const BASE="http://127.0.0.1:"+server.address().port+"/index.html";
const D=demo();

/* the phone's font size, as the web view applies it: every font size in the styles (and, after each screen is drawn,
   in style attributes) times f; sizes set in em or % follow their parent, which already grew */
const growFonts=([f,sheets])=>{if(f===1)return;const walk=rules=>{for(const r of rules){if(r.cssRules)walk(r.cssRules);const st=r.style;if(!st)continue;const v=st.getPropertyValue("font-size");
    if(v&&!/^[\d.]+(em|%)$/.test(v.trim())&&!/inherit|initial|unset/.test(v))st.setProperty("font-size","calc(("+v+") * "+f+")",st.getPropertyPriority("font-size"))}};
  if(sheets)for(const s of document.styleSheets){try{walk(s.cssRules)}catch(e){}}
  for(const e of document.querySelectorAll("[style*=font-size]")){if(e.dataset.fz)continue;const v=e.style.fontSize;if(v&&!/em|%/.test(v)){e.style.fontSize="calc(("+v+") * "+f+")";e.dataset.fz=1}}};

/* what breaks: run in the page, returns a list of problems */
const audit=()=>{const out=[],W=innerWidth,seen=new Set();
  /* only what is on top: the focus page or an open panel, else the page */
  const top=document.querySelector(".focus.on")||[...document.querySelectorAll("body>.mask")].pop()||document.querySelector("#sheet.on")||document.body;
  const vis=e=>{for(let x=e;x&&x.nodeType===1;x=x.parentElement){const c=getComputedStyle(x);if(c.display==="none"||c.visibility==="hidden"||+c.opacity===0)return false}return true};
  const where=e=>{const p=[];for(let x=e;x&&x!==document.body&&p.length<4;x=x.parentElement)p.unshift(x.tagName.toLowerCase()+(x.id?"#"+x.id:"")+(x.classList.length?"."+[...x.classList].slice(0,2).join("."):""));return p.join(" > ")};
  const add=(kind,e,t)=>{const k=kind+where(e)+t;if(seen.has(k))return;seen.add(k);out.push({kind,where:where(e),text:t.slice(0,40)})};
  if(document.scrollingElement.scrollWidth>W+1)add("页面能左右滚（有东西比屏幕宽）",document.body,"scrollWidth "+document.scrollingElement.scrollWidth+" > "+W);
  /* the boxes text has to stay inside: small ones (tiles, keys, bars) on every side, big ones (cards, panels) only left and
     right, since a panel scrolls up and down */
  const SMALL=".tile,.btn,.seg,.pill,.chip,.dock,.mini-pl,.opt,.circ",BIG=".hcard,.mcard,.goalcard,.card,.cal,#sheet .panel,.mask .sheet";
  /* the part of a box no scrolling or clipping parent (below stop) hides, as {l, t, r, b}; null when nothing of it shows */
  const shown=(el,r,stop)=>{let a={l:r.left,t:r.top,r:r.right,b:r.bottom};for(let x=el;x&&x!==document.documentElement&&x!==stop;x=x.parentElement){const c=getComputedStyle(x);
      if(c.overflowX!=="visible"||c.overflowY!=="visible"){const q=x.getBoundingClientRect();a={l:Math.max(a.l,q.left),t:Math.max(a.t,q.top),r:Math.min(a.r,q.right),b:Math.min(a.b,q.bottom)};if(a.r-a.l<1||a.b-a.t<1)return null}}
    return a};
  const lines=[];const tw=document.createTreeWalker(top,NodeFilter.SHOW_TEXT);let n;
  while((n=tw.nextNode())){const t=n.textContent.replace(/\s+/g," ").trim();const el=n.parentElement;if(!t||!el||!vis(el)||el.closest("svg,script,style"))continue;
    const rg=document.createRange();rg.selectNodeContents(n);const rs=[...rg.getClientRects()].filter(r=>r.width>1&&r.height>1);if(!rs.length)continue;
    const sm=el.closest(SMALL),bg=el.closest(BIG);
    for(const r0 of rs){if(!shown(el,r0)||r0.bottom<0||r0.top>innerHeight)continue;
      /* clipped by its own element or others inside its box (a name cut with "…"): only what still shows counts; the box
         itself clipping it is the problem */
      const c=shown(el,r0,sm||bg),r={left:c.l,top:c.t,right:c.r,bottom:c.b,width:c.r-c.l,height:c.b-c.t};
      if(r.right>W+1||r.left<-1)add("字超出屏幕",el,t);
      const tol=2;
      if(sm){const b=sm.getBoundingClientRect();if(r.right>b.right+tol||r.left<b.left-tol||r.bottom>b.bottom+tol||r.top<b.top-tol)add("字超出它的框",el,t)}
      else if(bg){const b=bg.getBoundingClientRect();if(r.right>b.right+tol||r.left<b.left-tol)add("字超出它的框",el,t)}
      lines.push({r,el,t,box:sm||bg})}}
  /* text cut short with "…" */
  for(const el of top.querySelectorAll("*")){const c=getComputedStyle(el);if(c.textOverflow!=="ellipsis"||el.scrollWidth<=el.clientWidth+1||!vis(el))continue;
    const r=el.getBoundingClientRect();if(r.width<1||!shown(el,r)||r.bottom<0||r.top>innerHeight)continue;add("字被截成「…」",el,el.textContent.replace(/\s+/g," ").trim())}
  /* two lines of text over each other (inside the same box, from different elements) */
  for(let i=0;i<lines.length;i++)for(let j=i+1;j<lines.length;j++){const a=lines[i],b=lines[j];if(a.el===b.el||a.t===b.t||a.box!==b.box||a.el.contains(b.el)||b.el.contains(a.el))continue;
    const x=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),y=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);
    if(x>2&&y>Math.min(a.r.height,b.r.height)*.5)add("两行字叠在一起",a.el,a.t+" ／ "+b.t)}
  return out};

/* each screen: a name and what to run in the page to get there (everything else is closed first) */
const SCREENS=[
  ["训练页",'document.querySelector(\'.dock button[data-v="train"]\').click()'],
  ["训练日",'p1OpenDay(today())'],
  ["饮食页",'document.querySelector(\'.dock button[data-v="diet"]\').click()'],
  ["饮食某天",'daySheet(today())'],
  ["记饮食",'openDietEntryModal(today())'],
  ["摄入与消耗",'openIntake()'],
  ["归档",'archSheet()'],
  ["统计页",'document.querySelector(\'.dock button[data-v="prog"]\').click()'],
  ["统计页（往下）",'scrollTo(0,document.body.scrollHeight)'],
  ["热量盈缺大图",'metricSheet("dgap")'],
  ["体重大图",'metricSheet("wt")'],
  ["蛋白质大图",'metricSheet("prot")'],
  ["估算",'document.querySelector(\'[data-act="eta"]\').click()'],
  ["设定",'meSheet()'],
  ["G 商店",'coinSheet(true)'],
  ["App 图标",'iconSheet()'],
  ["特效",'fxSheet()'],
  ["饮食菜单",'dietSheet()'],
  ["训练计划",'p1Open("plan")'],
  ["个人资料",'p1Open("profile")'],
  ["目标",'p1Open("goals")'],
  ["蛋白质目标",'openProtein()'],
  ["数据来源",'p1Open("sources")'],
  ["高驰",'p1Open("coros")'],
  ["饮食表格",'p1Open("table")'],
  ["AI 记账",'p1Open("aifmt")'],
  ["备份",'p1Open("backup")'],
  ["报告",'p1Open("report")'],
  ["看板",'openBoard()'],
  ["音乐",'openMusic()'],
  ["播放器",'SP.demo=false;SP.free=true;SP.st={title:"Blinding Lights",artist:"Artist",dur:200000,pos:1000,playing:true,vol:50};SP.at=Date.now();spPaint();spOpen()'],
  ["盲盒",'openBox()'],
  ["专注页",'const d=heroDeck()[0];startRun(d.sid||d.p.sid)']];
/* --quick (tools/check.mjs): the pages and the busiest panels */
const QUICK_SCREENS=["训练页","饮食页","饮食某天","统计页","统计页（往下）","热量盈缺大图","估算","设定","G 商店","训练计划","个人资料","看板","专注页"];
const CLOSE='try{if(document.querySelector(".focus.on"))closeRun()}catch(e){}try{closeSheet(true)}catch(e){}document.querySelectorAll("body>.mask").forEach(m=>m.remove());scrollTo(0,0)';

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
