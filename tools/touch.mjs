/* Do the keys feel right under a finger? node tools/touch.mjs [word in a screen's name]     (part of the acceptance, docs/runbooks/acceptance.md)
   Goes through the screens of tools/screens.mjs and the focus page and tries every key there is:
     - a finger anywhere in the 44 × 44 around its middle must reach it (2 px are let go), or, where another key is closer
       than that, there must be no dead gap between the two and at least 40 each way
     - pressed, it must look different
   A key that is no plain key (a chart read by sliding, the strip torn open) is in SKIP with the reason. */
import path from "node:path";
import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {launch,serve,open,DAY} from "./page.mjs";
import {SCREENS,CLOSE} from "./screens.mjs";
const ROOT=process.env.APP||path.join(path.dirname(fileURLToPath(import.meta.url)),".."),D=createRequire(import.meta.url)("./demo.cjs").demo(DAY),ONLY=process.argv[2]||"";
const SKIP=".ovs-pad,.sp-prog,.ip-wheel,input,textarea,select,.wait";   /* ovs-pad: torn, not pressed; sp-prog: dragged; ip-wheel: turned */
const LIST=SCREENS.concat([["专注页","startRun(heroDeck()[0].p.sid)"]]).filter(x=>x[0].includes(ONLY)),b=await launch(),s=await serve(ROOT),small={},dead={},seen=new Set();/* something eaten today, so its rows are there to try */
const TD=DAY.slice(0,10);D.diet[TD]=Object.assign({},Object.values(D.diet).find(x=>(x.items||[]).length>1),{date:TD});let next=0,keys=0,bad=0;
const work=async()=>{const {pg,cdp,ctx}=await open(b,s.url,{metrics:D.metrics,diet:D.diet,settings:{plan:"cyclist",sex:"m",h:178,b:"1990-05",p:12,w:68,z:78,fat:3}});await cdp.send("DOM.enable");await cdp.send("CSS.enable");
  await pg.addStyleTag({content:"*,*::before,*::after{transition:none!important;animation:none!important}"});
  while(next<LIST.length){const [n,go]=LIST[next++];try{await pg.evaluate(CLOSE);await pg.evaluate("{"+go+"}").catch(async()=>{/* opened from a key on the statistics page */await pg.evaluate('show("prog")');await pg.waitForTimeout(300);await pg.evaluate("{"+go+"}")})}catch(e){bad++;console.log("✗ "+n+" 打不开："+e.message.split("\n")[0]);continue}await pg.waitForTimeout(450);
    const L=await pg.evaluate(SKIP=>{const C='button,a[href],[role=button],[role=switch],[role=tab],[role=radio],[data-act]',top=document.querySelector(".focus.on")||[...document.querySelectorAll("body>.mask")].pop()||document.querySelector("#sheet.on")||document.body,out=[];
      document.querySelectorAll("[data-au]").forEach(e=>e.removeAttribute("data-au"));let k=0;
      for(const e of top.querySelectorAll(C)){if(e.disabled||e.matches(SKIP)||!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;let q=e.getBoundingClientRect();if(!q.width||!q.height)continue;
        if(q.top<60||q.bottom>innerHeight-110){e.scrollIntoView({block:"center"});q=e.getBoundingClientRect()}
        const x=q.x+q.width/2,y=q.y+q.height/2,at=(a,c)=>document.elementFromPoint(a,c),h=at(x,y),own=t=>!!t&&(e.contains(t)||t.closest(C)===e);if(!h||!own(h))continue;
        const reach=(dx,dy)=>{let i=0;while(i<22&&own(at(x+dx*(i+1),y+dy*(i+1))))i++;if(i>=21)return [i,1];const t=at(x+dx*(i+2),y+dy*(i+2));return [i,t&&t.closest(C)?1:0]};
        const l=reach(-1,0),r=reach(1,0),u=reach(0,-1),d=reach(0,1),w=l[0]+r[0]+1,v=u[0]+d[0]+1,name=(e.className.baseVal==null?String(e.className):"").split(" ").slice(0,3).join(".")||e.tagName.toLowerCase()+" < "+String(e.parentElement.className).split(" ")[0];
        /* the same action on the thing round it: that is the target */
        const outer=e.parentElement&&e.parentElement.closest(C),same=outer&&outer.offsetHeight>=44;
        e.dataset.au=k;out.push([k++,name,(e.getAttribute("aria-label")||e.innerText||"").trim().slice(0,16).replace(/\s+/g," "),w,v,!same&&(w<40||v<40||w<42&&!(l[1]&&r[1])||v<42&&!(u[1]&&d[1]))])}return out},SKIP);
    keys+=L.length;for(const [k,name,label,w,v,sm] of L){if(sm)small[name+"「"+label+"」"]=w+"×"+v+"，在"+n;if(seen.has(name))continue;seen.add(name);
      try{const r=await cdp.send("Runtime.evaluate",{expression:'document.querySelector(\'[data-au="'+k+'"]\')'});await cdp.send("DOM.getDocument",{depth:0});const {nodeId}=await cdp.send("DOM.requestNode",{objectId:r.result.objectId});
        const look=()=>pg.evaluate(k=>{const e=document.querySelector('[data-au="'+k+'"]'),g=(x,p)=>{const c=getComputedStyle(x,p);return [c.transform,c.scale,c.filter,c.opacity,c.backgroundColor,c.backgroundImage,c.boxShadow,c.color].join()};return [g(e),g(e,"::before"),g(e,"::after")].concat([...e.querySelectorAll("*")].slice(0,10).map(x=>g(x))).join()},k);
        const a=await look();await cdp.send("CSS.forcePseudoState",{nodeId,forcedPseudoClasses:["active"]});const z=await look();await cdp.send("CSS.forcePseudoState",{nodeId,forcedPseudoClasses:[]});if(a===z)dead[name+"「"+label+"」"]="在"+n}catch(e){dead[name]="量不了："+e.message.split("\n")[0]}}}
  await ctx.close()};
await Promise.all([work(),work(),work()]);await b.close();s.close();
for(const [k,v] of Object.entries(small))console.log("✗ 太小："+k+" "+v);for(const [k,v] of Object.entries(dead))console.log("✗ 按下去没变化："+k+" "+v);
bad+=Object.keys(small).length+Object.keys(dead).length;if(!bad){console.log("✓ 能按的范围够大（"+LIST.length+" 个画面，"+keys+" 个键）");console.log("✓ 按下去都有反应（"+seen.size+" 种键）")}process.exit(bad?1:0);
