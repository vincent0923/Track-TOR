/* Theme thumbnails for the blind box and the theme list: the three main pages (training, food, progress) of every
   theme and look, filled with made-up demo data, in English (one set for every language), shot in a headless browser and joined into one strip per look
   at img/th/<theme>-<light|dark>.webp. Run from the repo root after a theme or a main page changes visibly:
     python3 -m http.server 8765 &   then   node tools/thumbs.js   (or  node tools/thumbs.js aqua,eink  for just those themes)
   Needs Playwright (require('playwright')). */
const {chromium}=require("playwright"),fs=require("fs"),path=require("path");
const BASE="http://localhost:8765/index.html",OUT=path.join(__dirname,"..","img","th"),PW=330,PH=714;
const {demo}=require("./demo.cjs");
(async()=>{fs.mkdirSync(OUT,{recursive:true});
  const b=await chromium.launch(),pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
  await pg.goto(BASE);
  const themes=await pg.evaluate(()=>THEMES.map(t=>({id:t.id,fix:t.fix||null})));
  const D=demo();
  await pg.evaluate(D2=>{const dd={sessions:{},metrics:D2.metrics,diet:D2.diet,settings:{plan:"cyclist",sex:"m",height:178,birth:"1990-05-01",buys:[]}};
    localStorage.clear();localStorage.setItem("tracktor-data",JSON.stringify(dd));["welcomed"].forEach(k=>localStorage.setItem("tracktor-p1-"+k,"1"));
    localStorage.setItem("tracktor-p1-fx","0");localStorage.setItem("tracktor-lang","en");localStorage.setItem("tracktor-p1-dust","0");localStorage.setItem("tracktor-p1-rt","0")},{metrics:D.metrics,diet:D.diet});
  await pg.reload();await pg.waitForTimeout(600);
  /* finish the first sessions every other day, with pull-ups creeping up */
  await pg.evaluate(()=>{let n=0;for(const p of PROGRAM.slice(0,14)){const doc=sessionDoc(p.sid),k=n;p.ex.forEach(e=>doc.sets[e.id].forEach((x,i)=>{x.d=true;if(e.id==="pullup")x.v=Math.max(1,Math.round(2+k*.35-i*.5))}));
      doc.done=true;const d=new Date();d.setDate(d.getDate()-(28-n*2));doc.date=d.toISOString().slice(0,10);n++}
    state.settings.buys=THEMES.filter(t=>t.price).map(t=>({id:t.id,g:0,d:"2026-01-01"}));lsSave()});
  await pg.reload();await pg.waitForTimeout(600);
  const only=process.argv[2]?process.argv[2].split(","):null;
  for(const t of themes.filter(t=>!only||only.includes(t.id)))for(const mode of t.fix?[t.fix]:["light","dark"]){
    await pg.evaluate(([id,m])=>{state.settings.theme=id;lsSave();localStorage.setItem("tracktor-p1-mode",m);applyMode();
      document.querySelectorAll("#sheet.on").forEach(x=>x.classList.remove("on"));document.querySelectorAll("body>.mask").forEach(x=>x.remove())},[t.id,mode]);
    const shots=[];
    for(const v of ["train","diet","prog"]){await pg.evaluate(v=>{show(v,false);scrollTo(0,0)},v);await pg.waitForTimeout(900);
      shots.push((await pg.screenshot({type:"png"})).toString("base64"))}
    /* join the three pages into one strip, scaled down, as webp */
    const data=await pg.evaluate(async([s,W,H])=>{const cv=document.createElement("canvas");cv.width=W*3;cv.height=H;const c=cv.getContext("2d");
      for(let i=0;i<3;i++){const im=new Image();im.src="data:image/png;base64,"+s[i];await im.decode();c.drawImage(im,i*W,0,W,H)}return cv.toDataURL("image/webp",.72)},[shots,PW,PH]);
    const f=path.join(OUT,t.id+"-"+mode+".webp");fs.writeFileSync(f,Buffer.from(data.split(",")[1],"base64"));console.log(f,fs.statSync(f).size)}
  await b.close()})();
