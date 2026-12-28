/* the page for the acceptance checks (tools/truth.mjs, tools/smooth.mjs): a copy of the app served on a free port and
   opened at a fixed time (Sunday 27 December 2026, 10:00), so an answer worked out by hand stays right */
import {createRequire} from "node:module";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
const pw=createRequire(import.meta.url)("playwright");
const TYPES={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".webp":"image/webp",".png":"image/png",".svg":"image/svg+xml",".woff2":"font/woff2",".webmanifest":"application/manifest+json"};
export const launch=()=>pw.chromium.launch();
export async function serve(root){const s=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split("?")[0]).replace(/^\/+/,"")||"index.html");
    if(!p.startsWith(root)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);r.end();return}
    r.writeHead(200,{"Content-Type":TYPES[path.extname(p)]||"application/octet-stream"});fs.createReadStream(p).pipe(r)});
  await new Promise(res=>s.listen(0,"127.0.0.1",res));return {url:"http://127.0.0.1:"+s.address().port+"/",close:()=>s.close()}}
/* the moment every check holds the page at; made-up data counts back from it too (demo(DAY)), or what is on screen changes with the real date */
export const DAY="2026-12-27T10:00:00+08:00";
/* data: what tracktor-data holds; keys: other localStorage entries. Nothing outside the served copy is reached */
export async function open(b,url,data,keys={}){
  const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:"block",timezoneId:"Asia/Shanghai",locale:"zh-CN"}),pg=await ctx.newPage(),errs=[];
  pg.on("pageerror",e=>errs.push(e.message+" "+((e.stack||"").split("\n")[1]||"").trim()));
  await ctx.route(u=>!u.href.startsWith(url),r=>r.abort());
  await pg.addInitScript(([d,k,at])=>{const R=Date,off=new R(at).getTime()-R.now();
    window.Date=class extends R{constructor(...a){if(a.length)super(...a);else super(R.now()+off)}static now(){return R.now()+off}};
    if(sessionStorage.getItem("put"))return;sessionStorage.setItem("put","1");localStorage.clear();
    Object.entries(Object.assign({"tracktor-p1-welcomed":"1","tracktor-lang":"zh","tracktor-p1-fx":"0"},k)).forEach(([a,v])=>localStorage.setItem(a,v));
    localStorage.setItem("tracktor-data",JSON.stringify(Object.assign({sessions:{},metrics:{},diet:{},settings:{}},d)))},[data||{},keys,DAY]);
  await pg.goto(url+"index.html");await pg.waitForFunction(()=>typeof renderAll==="function"&&typeof heroDeck==="function");await pg.waitForTimeout(900);
  const cdp=await ctx.newCDPSession(pg),touch=(type,x,y)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:type==="touchEnd"?[]:[{x,y}]});
  const mid=async sel=>{const l=pg.locator(sel).first();await l.scrollIntoViewIfNeeded();const r=await l.boundingBox();if(!r)throw new Error("看不到 "+sel);return [r.x+r.width/2,r.y+r.height/2]};
  /* a finger: tap, hold (ms), drag from one point to another in n moves */
  const tap=async sel=>{const [x,y]=await mid(sel);await touch("touchStart",x,y);await pg.waitForTimeout(40);await touch("touchEnd")};
  const hold=async(sel,ms=700)=>{const [x,y]=await mid(sel);await touch("touchStart",x,y);await pg.waitForTimeout(ms);await touch("touchEnd")};
  const drag=async(x,y,x2,y2,n=12,each)=>{await touch("touchStart",x,y);for(let i=1;i<=n;i++){await touch("touchMove",x+(x2-x)*i/n,y+(y2-y)*i/n);await pg.waitForTimeout(16);if(each)await each(i)}await touch("touchEnd")};
  return {ctx,pg,errs,cdp,tap,hold,drag,wait:ms=>pg.waitForTimeout(ms)}}
