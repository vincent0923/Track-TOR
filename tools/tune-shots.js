/* Snapshots of the app for the colour tuner (docs/catalog/tune.html): opens the app with made-up data in one theme,
   and saves five screens (training with the mini player, diet, stats, settings › effects, the focus page) as plain
   HTML without scripts into docs/catalog/tune-shots.json. The tuner shows them in frames and lays its colours over
   them. Needs a server on 8765 (python3 -m http.server 8765 in the repo).
   node tools/tune-shots.js [theme]   (default bike) */
const {chromium}=require("playwright"),fs=require("fs"),path=require("path");const {demo}=require("./demo.cjs");
const TH=process.argv[2]||"bike",OUT=path.join(__dirname,"..","docs","catalog","tune-shots.json");
(async()=>{const b=await chromium.launch(),pg=await b.newPage({viewport:{width:390,height:844}});
  await pg.goto("http://127.0.0.1:8765/index.html");
  const fix=await pg.evaluate(id=>(THEMES.find(t=>t.id===id)||{}).fix||"light",TH);
  const D=demo();
  await pg.evaluate(([D2,th,md])=>{localStorage.clear();localStorage.setItem("tracktor-data",JSON.stringify({sessions:{},metrics:D2.metrics,diet:D2.diet,
      settings:{plan:"cyclist",sex:"m",height:178,birth:"1990-05-01",theme:th,buys:[{id:th,g:0}],goals:{w:70}}}));
    localStorage.setItem("tracktor-p1-welcomed","1");localStorage.setItem("tracktor-p1-mode",md);localStorage.setItem("tracktor-lang","zh");
    localStorage.setItem("tracktor-p1-dust","0")},[{metrics:D.metrics,diet:D.diet},TH,fix]);
  await pg.reload();await pg.waitForTimeout(600);
  /* a few finished sessions, so the calendar shows both kinds of training day */
  await pg.evaluate(()=>{let n=0;for(const p of PROGRAM.slice(0,8)){const doc=sessionDoc(p.sid);p.ex.forEach(e=>doc.sets[e.id].forEach(x=>{x.d=true}));
    doc.done=true;const d=new Date();d.setDate(d.getDate()-(15-n*2));doc.date=d.toISOString().slice(0,10);n++}lsSave()});
  await pg.reload();await pg.waitForTimeout(900);
  await pg.evaluate(()=>{document.querySelectorAll("body>.mask").forEach(m=>m.remove());spSetMode("demo");spStart()});
  const snap=()=>pg.evaluate(()=>{const cv=[...document.querySelectorAll("canvas")].map(c=>{try{return c.width&&c.height?c.toDataURL("image/webp",.7):""}catch(e){return ""}});
    const d=document.documentElement.cloneNode(true);
    d.querySelectorAll("canvas").forEach((c,i)=>{if(!cv[i])return;const im=document.createElement("img");im.src=cv[i];im.className=c.className;im.setAttribute("style",(c.getAttribute("style")||"")+";width:"+document.querySelectorAll("canvas")[i].clientWidth+"px;height:"+document.querySelectorAll("canvas")[i].clientHeight+"px");c.replaceWith(im)});
    d.querySelectorAll("script,meta[http-equiv],link[rel=manifest],link[rel=icon]").forEach(x=>x.remove());
    d.querySelectorAll("canvas").forEach(x=>x.remove());let h="<!doctype html>"+d.outerHTML;
    /* covers drawn in the app live at blob: addresses; carry them along as data */
    const bl=[...new Set(h.match(/blob:[^)"'\s&]+/g)||[])];
    return Promise.all(bl.map(u=>new Promise(ok=>{const im=new Image();im.onload=()=>{const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;
        c.getContext("2d").drawImage(im,0,0);ok([u,c.toDataURL("image/webp",.75)])};im.onerror=()=>ok([u,""]);im.src=u})))
      .then(ps=>{ps.forEach(([u,dt])=>{h=h.split(u).join(dt)});return h})});
  const out={theme:TH};
  for(const v of ["train","diet","prog"]){await pg.evaluate(v=>{show(v,false);scrollTo(0,0)},v);await pg.waitForTimeout(1200);out[v]=await snap()}
  await pg.evaluate(()=>show("train",false));await pg.waitForTimeout(500);
  await pg.click("#meBtn");await pg.waitForTimeout(700);
  await pg.evaluate(()=>{const e=[...document.querySelectorAll(".sheet *")].find(x=>x.children.length===0&&/特效/.test(x.textContent));e.closest("button,.row,div").click()});
  await pg.waitForTimeout(1200);out.set=await snap();
  await pg.evaluate(()=>{document.querySelectorAll("body>.mask").forEach(m=>m.remove());document.querySelectorAll(".sheet.on,#sheet.on").forEach(x=>x.classList.remove("on"))});
  await pg.evaluate(()=>{const d=heroDeck()[0];startRun(d.sid||d.p.sid)});await pg.waitForTimeout(1800);out.focus=await snap();
  fs.writeFileSync(OUT,JSON.stringify(out));console.log(OUT,fs.statSync(OUT).size);await b.close()})();
