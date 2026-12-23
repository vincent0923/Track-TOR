/* Can every word be read? node tools/contrast.mjs [theme,theme-dark…] [--all]
   (tools/check.mjs runs it with --quick: every look, the main screens)
   Opens the app (made-up data, tools/demo.cjs) in every theme, light and dark, goes through the pages, panels, a
   training session, its finish page and the menus on it, and measures each piece of text and each icon against what is
   really painted behind it: the colour comes from the styles, the ground from a picture of the screen taken with the
   text hidden, so gradients, textures, photos and see-through layers all count.
     - under 3:1, text or icon: a problem, and the check fails
     - text at 3 to 4.5:1 (big text, 24px or 18px bold, is fine from 3): listed with --all, new styles should stay above it
   Switched-off keys are left out; so is anything covered by something else. Exit code 1 when there is any problem.
   ONLY=练完页,设定 runs just those screens; SHOTS=<folder outside the repo> also saves a picture of each screen with a problem. */
import {createRequire} from "node:module";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {SCREENS,CLOSE} from "./screens.mjs";
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),".."),require=createRequire(import.meta.url),pw=require("playwright"),{demo}=require("./demo.cjs");
const reg=JSON.parse(fs.readFileSync(path.join(ROOT,"css/themes/registry.json"),"utf8")),ALL=process.argv.includes("--all"),want=(process.argv.slice(2).find(a=>!a.startsWith("--"))||"").split(",").filter(Boolean),only=(process.env.ONLY||"").split(",").filter(Boolean),SHOTS=process.env.SHOTS||"";
if(SHOTS)fs.mkdirSync(SHOTS,{recursive:true});
const LOOKS=reg.themes.flatMap(t=>(t.fix?[t.fix]:["light","dark"]).map(m=>({id:t.id,m,n:t.zh+(t.fix?"":m==="dark"?"（暗）":"（亮）")}))).filter(l=>!want.length||want.includes(l.id)||want.includes(l.id+"-"+l.m));
/* a session done first, so the calendar, the records and the finish page have something on them; [name, code, tall?] */
const RUN='const d=heroDeck()[0];startRun(d.sid||d.p.sid);';
/* --quick: the screens where a theme paints something of its own, each kind once */
const QUICK=process.argv.includes("--quick"),QUICK_LIST=["专注页打了勾","动作菜单","编辑动作","练完页","提示条","庆祝条","饮食页","记饮食","统计页","热量盈缺大图","设定","G 商店","五个碗","开练前的建议"];
const LIST=[
  ["专注页",RUN],
  ["专注页打了勾",RUN+'tickSet()'],
  ["动作菜单",RUN+'moveMenu(document.querySelector("#focus h2")||document.querySelector("#focus"),0)'],
  ["编辑动作",RUN+'movePick(new Set(),()=>{},"编辑动作",undefined,run.p.ex[0],()=>{})'],
  ["练完页",RUN+'run.sets.forEach((a,i)=>a.forEach((x,j)=>{x.d=true;x.o=i*20+j+1}));finishRun();document.querySelectorAll(".fin-rise").forEach(e=>e.remove())'],
  ["提示条",'toast("Saved 存好了")'],["庆祝条",'cheer("蛋白质达标 Protein goal")'],
  ...SCREENS.filter(s=>!["专注页","统计页（往下）"].includes(s[0])),
  ["主题",'coinSheet()'],["选图标加卡片",'tileAddSheet()'],["训练建议",'planSheet()'],["睡眠大图",'metricSheet("sleep")'],
  ...["ai","gdrive","lyrics","music","strava","weather"].map(k=>["设定 "+k,'p1Open("'+k+'")'])].filter(s=>only.length?only.includes(s[0]):!QUICK||QUICK_LIST.includes(s[0]));
/* the pages slide in by script: measured once they have stopped */
const WAIT=new Set(["训练页","饮食页","统计页"]);
const SHORT=new Set(["专注页","专注页打了勾","动作菜单","编辑动作","练完页","播放器","盲盒"]);
const TYPES={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".webp":"image/webp",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".woff2":"font/woff2"};
const server=http.createServer((q,r)=>{const p=path.join(ROOT,decodeURIComponent(q.url.split("?")[0]).replace(/^\/+/,"")||"index.html");
  if(!p.startsWith(ROOT)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{"Content-Type":TYPES[path.extname(p)]||"application/octet-stream"});fs.createReadStream(p).pipe(r)});
await new Promise(res=>server.listen(0,"127.0.0.1",res));const BASE="http://127.0.0.1:"+server.address().port+"/index.html",D=demo();

/* in the page: every piece of text and icon on top, with its colour, size and place; then hide them all */
const collect=()=>{const out=[],cv=document.createElement("canvas").getContext("2d",{willReadFrequently:true});
  const rgba=c=>{cv.clearRect(0,0,1,1);cv.fillStyle="#000";cv.fillStyle=c;cv.globalAlpha=1;cv.fillRect(0,0,1,1);const d=cv.getImageData(0,0,1,1).data;return [d[0],d[1],d[2],d[3]/255]};
  const where=e=>{const p=[];for(let x=e;x&&x!==document.body&&p.length<4;x=x.parentElement)p.unshift(x.tagName.toLowerCase()+(x.id?"#"+x.id:"")+(x.classList.length?"."+[...x.classList].slice(0,3).join("."):""));return p.join(" > ")};
  const look=e=>{let a=1;for(let x=e;x&&x.nodeType===1;x=x.parentElement){const c=getComputedStyle(x);if(c.display==="none"||c.visibility==="hidden")return 0;a*=+c.opacity}return a};
  const off=e=>!!e.closest(":disabled,[aria-disabled=true],[aria-hidden=true] .cf-refl");
  /* the part of a rect no clipping parent hides and nothing covers */
  const shown=(el,r)=>{let l=Math.max(0,r.left),t=Math.max(0,r.top),R=Math.min(innerWidth,r.right),B=Math.min(innerHeight,r.bottom);
    for(let x=el;x&&x!==document.documentElement;x=x.parentElement){const c=getComputedStyle(x);if(c.overflowX!=="visible"||c.overflowY!=="visible"){const q=x.getBoundingClientRect();l=Math.max(l,q.left);t=Math.max(t,q.top);R=Math.min(R,q.right);B=Math.min(B,q.bottom)}}
    if(R-l<3||B-t<3)return null;const h=document.elementFromPoint((l+R)/2,(t+B)/2);if(!h||!(h===el||h.contains(el)||el.contains(h)))return null;return [l,t,R-l,B-t]};
  const add=(el,r,col,txt,big,icon)=>{if(off(el))return;const a=look(el);if(a<.05)return;const s=shown(el,r);if(!s)return;const c=rgba(col);c[3]*=a;if(c[3]<.02&&!icon)return;out.push({r:s,c,t:txt.slice(0,30),big,icon,w:where(el)})};
  const top=document.querySelector(".smenu-mask")||[...document.querySelectorAll("body>.mask")].pop()||document.querySelector("#sheet.on")||document.querySelector(".focus.on")||document.body;
  const tw=document.createTreeWalker(top,NodeFilter.SHOW_TEXT);let n;
  /* a notice on top of everything counts on its own screen only (elsewhere it is one left from before) */
  while((n=tw.nextNode())){const t=n.textContent.replace(/\s+/g," ").trim(),el=n.parentElement;if(!t||el.closest("script,style,option"))continue;const c=getComputedStyle(el);
    if(c.webkitBackgroundClip==="text"||c.backgroundClip==="text")continue;const svg=el.closest("svg"),fs=parseFloat(c.fontSize);
    const rg=document.createRange();rg.selectNodeContents(n);const r=[...rg.getClientRects()].find(r=>r.width>2&&r.height>2);if(!r)continue;
    add(el,r,svg?c.fill:c.webkitTextFillColor,t,fs>=24||(fs>=18&&+c.fontWeight>=700),false)}
  for(const e of top.querySelectorAll("input,textarea")){if(/checkbox|radio|range|date|month|file|color/.test(e.type))continue;const ph=!e.value,t=e.value||e.placeholder;if(!t)continue;const c=getComputedStyle(e,ph?"::placeholder":null);
    add(e,e.getBoundingClientRect(),c.webkitTextFillColor,t,false,false)}
  for(const e of top.querySelectorAll("svg")){const m=e.getAttribute("stroke")==="currentColor"||e.getAttribute("fill")==="currentColor";if(!m)continue;const r=e.getBoundingClientRect();if(r.width<8||r.width>64)continue;
    e.dataset.ct="";add(e,r,getComputedStyle(e).color,"图标 "+((e.closest("[aria-label]")||e).getAttribute("aria-label")||""),false,true)}
  document.documentElement.dataset.cthide="";return out};
const HIDE="*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}canvas,#dust,#fps{display:none!important}#toast.on,.cheer{pointer-events:auto!important}"
  +"[data-cthide] *:not(svg):not(svg *),[data-cthide] *::placeholder{-webkit-text-fill-color:transparent!important;text-shadow:none!important}[data-cthide] svg text{fill:transparent!important;stroke:none!important}[data-cthide] svg[data-ct]{visibility:hidden!important}";
/* every movement run by script jumps to its end (endless ones stop), so nothing is measured half faded in */
const SETTLE='document.getAnimations().forEach(a=>{try{a.finish()}catch(e){a.cancel()}})';
/* in the page: each one against the pixels behind it; the middle one counts (grain, a key's shine and a line crossing leave half as they are) */
const measure=async([b64,list])=>{delete document.documentElement.dataset.cthide;const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  const im=await createImageBitmap(new Blob([u],{type:"image/png"})),x=new OffscreenCanvas(im.width,im.height).getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0);
  const L=(r,g,b)=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)},out=[];
  for(const o of list){const [l,t,w,h]=o.r.map(Math.round),d=x.getImageData(l,t,Math.max(1,w),Math.max(1,h)).data,cs=[],n=d.length/4,st=Math.max(1,Math.floor(n/300));
    for(let i=0;i<n;i+=st){const r=d[i*4],g=d[i*4+1],b=d[i*4+2],a=o.c[3],A=L(o.c[0]*a+r*(1-a),o.c[1]*a+g*(1-a),o.c[2]*a+b*(1-a)),B=L(r,g,b);cs.push([(Math.max(A,B)+.05)/(Math.min(A,B)+.05),r,g,b])}
    cs.sort((p,q)=>p[0]-q[0]);const k=cs[Math.floor(cs.length*.5)];if(k[0]<(o.all&&!o.big&&!o.icon?4.5:3)-.05)out.push({t:o.t,w:o.w,v:+k[0].toFixed(2),fg:o.c.map((v,i)=>i<3?v:+v.toFixed(2)).join(","),bg:k.slice(1).join(","),icon:o.icon})}
  return out};

const b=await pw.chromium.launch(),rows=[];let done=0;
/* the pieces and the picture of the same moment: anything that changed while the picture was taken (a cover just drawn, a
   page still sliding) means another go; after a few, only what stood still is measured */
async function still(pg){const clear=()=>pg.evaluate(()=>{delete document.documentElement.dataset.cthide});let keep=[],shot="";
  for(let i=0;i<6;i++){const a=await pg.evaluate(collect);shot=(await pg.screenshot({animations:"disabled"})).toString("base64");await clear();const b=new Set((await pg.evaluate(collect)).map(o=>JSON.stringify(o)));await clear();
    keep=a.filter(o=>b.has(JSON.stringify(o)));if(keep.length===a.length)break;await pg.waitForTimeout(250)}
  return [keep.map(o=>({...o,all:ALL})),shot]}
async function one(l){const ctx=await b.newContext({viewport:{width:390,height:1900},isMobile:true,hasTouch:true,deviceScaleFactor:1}),pg=await ctx.newPage(),errs=[];pg.on("pageerror",e=>errs.push(e.message));
  /* pictures still on their way (a theme's photos): waited for */
  let load=0;pg.on("request",()=>load++);for(const ev of ["requestfinished","requestfailed"])pg.on(ev,()=>load--);const loaded=async()=>{for(let i=0;i<30&&load>0;i++)await pg.waitForTimeout(60)};
  await pg.goto(BASE);await pg.evaluate(([D2,l])=>{localStorage.clear();localStorage.setItem("tracktor-data",JSON.stringify({sessions:{},metrics:D2.metrics,diet:D2.diet,settings:{sex:"m",height:178,h:178,birth:"1990-05-01",w:65,fat:4,p:12,z:80,plan:"cyclist",buys:[{id:l.id}],theme:l.id}}));
    localStorage.setItem("tracktor-p1-welcomed","1");localStorage.setItem("tracktor-p1-fx","0");localStorage.setItem("tracktor-p1-mode",l.m)},[{metrics:D.metrics,diet:D.diet},l]);
  await pg.reload();await pg.waitForTimeout(700);await pg.addStyleTag({content:HIDE});await pg.evaluate(()=>document.querySelectorAll("body>.mask").forEach(m=>m.replaceWith()));
  const got=await pg.evaluate(()=>[document.documentElement.dataset.theme,document.documentElement.dataset.mode]);if(got[0]!==l.id||got[1]!==l.m)rows.push({l,s:"主题",t:"没换上："+got.join("-"),v:0,w:""});
  let H=1900;for(const [s,go] of LIST){const h=SHORT.has(s)?844:1900;if(h!==H){await pg.setViewportSize({width:390,height:h});H=h}
    try{await pg.evaluate(CLOSE+";document.querySelectorAll(\".smenu-mask,.plannote,.fin-rise\").forEach(m=>m.remove());document.querySelectorAll(\"#toast.on,.cheer.on\").forEach(m=>m.classList.remove(\"on\"))");await pg.evaluate(go);await pg.waitForTimeout(WAIT.has(s)?800:SHORT.has(s)?600:200);await loaded();await pg.evaluate(SETTLE);await pg.waitForTimeout(80);const [list,shot]=await still(pg),bad=await pg.evaluate(measure,[shot,list]);
      bad.forEach(x=>rows.push({l,s,...x}));if(bad.length&&SHOTS)await pg.screenshot({path:path.join(SHOTS,l.id+"-"+l.m+"-"+s+".png")})}
    catch(e){rows.push({l,s,t:"打不开（"+e.message.split("\n")[0]+"）",v:0,w:""})}}
  errs.forEach(e=>rows.push({l,s:"脚本报错",t:e,v:0,w:""}));await ctx.close();done++}
const q=LOOKS.slice();await Promise.all(Array.from({length:8},async()=>{while(q.length)await one(q.shift())}));await b.close();server.close();
/* the same place in many themes or screens is one line */
const g=new Map();rows.forEach(r=>{const k=r.w+"|"+(r.icon?"icon":"")+"|"+(r.w?"":r.t),o=g.get(k)||{r,ls:new Map(),v:9};if(r.v<o.v){o.v=r.v;o.r=r}o.ls.set(r.l.id+"-"+r.l.m,Math.min(r.v,o.ls.get(r.l.id+"-"+r.l.m)||9));g.set(k,o)});
[...g.values()].sort((a,b)=>a.v-b.v).forEach(o=>console.log("  "+(o.v<1.5?"看不见 ":"看不清 ")+o.v+"  「"+o.r.t+"」 "+o.r.s+"  ["+o.r.w+"]  字 "+o.r.fg+" 底 "+o.r.bg+"  "+[...o.ls].map(([k,v])=>k+" "+v).join(", ")));
console.log(rows.length?g.size+" 处字看不清（"+LOOKS.length+" 种外观）":LOOKS.length+" 种外观 × "+LIST.length+" 个画面，字都看得清");process.exit(rows.length?1:0);
