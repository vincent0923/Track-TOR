/* The colour tuner: shows snapshots of the app (tune-shots.json, made by tools/tune-shots.js) in a phone frame and lays
   a style sheet over them built from the colours picked below. The words on each surface follow its colour (dark on
   light, light on dark). "Copy" puts the picks on the clipboard as one line to hand back. The picks stay in this
   browser under bgtune-<theme>; nothing of the app's own data is touched. */
(function(){
const P=':root[data-theme="bike"][data-gloss][data-gloss]';
const RIVET="rivet",RIVET_IMG="url(../../img/rivet.webp)";
const PAL=["#2F3F54","#192333","#747A78","#E5E9E1","#D6C7AC","#8EB8CB","#D9B26C","#FFFFFF","#F4F5F4","#17191C"];
/* each knob: its name, the screen it shows on, the part to flash, the starting colour, and whether a rivet can go there */
const K=[
  {id:"page",zh:"页面底色",v:"#747A78",scr:"train",at:"body"},
  {id:"panel",zh:"面板",v:"#2F3F54",scr:"train",at:".cal,.card:not(.hero)"},
  {id:"well",zh:"凹面板",v:"#D6C7AC",scr:"train",at:".hero.dark"},
  {id:"dock",zh:"底栏",v:"#17191C",scr:"train",at:".dock"},
  {id:"mini",zh:"迷你播放器",v:"#17191C",scr:"train",at:".mini-pl"},
  {id:"focus",zh:"专注页背景",v:"#2F3F54",scr:"focus",at:".focus"},
  {id:"key",zh:"胶囊按键",v:"#F4F5F4",scr:"train",at:".hgo,.btn"},
  {id:"round",zh:"圆按键",v:RIVET,scr:"train",at:".top .circ,.top button",rivet:1},
  {id:"knob",zh:"开关圆钮",v:RIVET,scr:"set",at:".opt .sw",rivet:1},
  {id:"tick",zh:"打勾键",v:RIVET,scr:"focus",at:".tickb",rivet:1},
  {id:"push",zh:"推练点缀",v:"#8EB8CB",scr:"train",at:".dd.trn"},
  {id:"pull",zh:"拉练点缀",v:"#D9B26C",scr:"train",at:".dd.trn"}];
const SCR=[["train","训练"],["diet","饮食"],["prog","统计"],["set","设定"],["focus","专注"]];
const KEY="bgtune-bike";
let pick={};try{pick=JSON.parse(localStorage.getItem(KEY)||"{}")}catch(e){}
const val=k=>pick[k.id]||k.v;

/* colour sums */
const rgb=h=>{h=h.replace("#","");return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const hex=a=>"#"+a.map(x=>Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,"0")).join("").toUpperCase();
const mix=(h,to,t)=>{const a=rgb(h),b=rgb(to);return hex(a.map((x,i)=>x+(b[i]-x)*t))};
const lum=h=>{const c=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const light=h=>lum(h)>.22;
const inkOn=h=>light(h)?{ink:"#1E2735",muted:mix(h,"#1E2735",.62),line:"rgba(25,35,51,.12)",sub:"rgba(25,35,51,.06)",track:"rgba(25,35,51,.14)",good:"#2E7D4F",bad:"#B3412F"}
  :{ink:"#EEF1F4",muted:mix(h,"#EEF1F4",.62),line:"rgba(255,255,255,.1)",sub:"rgba(255,255,255,.08)",track:"rgba(255,255,255,.16)",good:"#8FD3A8",bad:"#F2907F"};
const inkVars=h=>{const i=inkOn(h);return `--ink:${i.ink};--muted:${i.muted};--line:${i.line};--sub:${i.sub};--track:${i.track};--good:${i.good};--bad:${i.bad};color:var(--ink)`};
const gloss=h=>`linear-gradient(180deg,rgba(255,255,255,.09) 0%,rgba(255,255,255,.02) 38%,rgba(255,255,255,0) 38.5%),linear-gradient(172deg,${mix(h,"#FFFFFF",.08)} 0%,${h} 58%,${mix(h,"#000000",.14)} 100%)`;
const dish=h=>h===RIVET?`${RIVET_IMG} center/100% 100% no-repeat`:`radial-gradient(circle at 45% 40%,${mix(h,"#FFFFFF",.35)} 0%,${h} 65%,${mix(h,"#000000",.18)} 100%)`;
const dishInk=h=>h===RIVET?"#262930":inkOn(h).ink;

function css(){const v={};K.forEach(k=>v[k.id]=val(k));const o=[];const X=":not(#x):not(#y)";
  const pg=inkOn(v.page),pn=inkOn(v.panel),wl=inkOn(v.well),fc=inkOn(v.focus),mp=inkOn(v.mini),dk=inkOn(v.dock),ky=inkOn(v.key);
  o.push(`${P}{--bg:${v.page};--card:${v.panel};--navy:${gloss(v.panel)};${inkVars(v.panel)};--dark:${v.well};--dark-solid:${v.well};--on-dark:${wl.ink};--g-btn:${v.key};
    --push:${v.push};--kpush:${v.push};--pull:${v.pull};--kpull:${v.pull};--ac:${v.push};--ac-text:${v.push};--on-ac:${inkOn(v.push).ink}}`);
  o.push(`${P} body::before{background:radial-gradient(90% 45% at 30% -5%,rgba(255,255,255,.16),rgba(255,255,255,0) 70%),linear-gradient(180deg,${mix(v.page,"#FFFFFF",.05)} 0%,${v.page} 50%,${mix(v.page,"#000000",.08)} 100%)!important}`);
  o.push(`${P} :is(.top,.top *){--ink:${pg.ink};--muted:${pg.muted}}`);
  o.push(`${P} :is(.fs-peek i,.fstack[data-fs="hero"] .fs-peek i)${X}{background:${mix(v.panel,"#000000",.15)}}`);
  o.push(`${P} :is(.hero.dark,.card .bricks)${X}{background:var(--grain),${v.well};background-size:200px 200px,auto;background-blend-mode:soft-light,normal}`);
  o.push(`${P} .dark${X}{${inkVars(v.well)}}`);
  o.push(`${P} .dock.dock.dock{--dock-bg:var(--grain),${v.dock};--dock-bg-size:200px 200px,auto;--dock-bg-blend:soft-light,normal;--dock-ink:${dk.muted};--dock-ink-on:${ky.ink}}`);
  o.push(`${P} .mini-pl.mini-pl.mini-pl{--mp-bg:var(--grain),${v.mini};--mp-bg-size:200px 200px,auto;--mp-bg-blend:soft-light,normal;--mp-ink:${mp.ink};${inkVars(v.mini)}}`);
  o.push(`${P} .focus.focus.focus{background:${gloss(v.focus)};${inkVars(v.focus)}}`);
  o.push(`${P} :is(.btn:not(.ghost),.hgo,.btn.ghost)${X}{--btn-ink:${ky.ink};color:${ky.ink}}`);
  o.push(`${P} :is(.circ,.mini,#meBtn,#themeBtn,#syncBtn,.msyncb)${X}{--circ-bg:${dish(v.round)};--circ-bg-size:100% 100%;--mini-bg:${dish(v.round)};--mini-bg-size:100% 100%;--circ-ink:${dishInk(v.round)};--mini-ink:${dishInk(v.round)}}`);
  o.push(`${P} .opt .sw::after${X}{background:${dish(v.knob)}}`);
  o.push(`${P} .opt input:checked+.sw${X},${P} .opt .sw.on${X}{background:${v.push}}`);
  o.push(`${P} .focus .tickb.tickb.tickb${X}{background:${dish(v.tick)};color:${dishInk(v.tick)}}`);
  return o.join("\n")}

/* the phone */
let shots=null,scr="train";const fr=document.getElementById("fr"),phone=document.getElementById("phone");
function fit(){const w=Math.min(innerWidth-32,390),h=innerWidth<760?innerHeight*.58:innerHeight-90;phone.style.setProperty("--k",Math.min(w/390,h/844).toFixed(3))}
addEventListener("resize",fit);fit();
function paint(){const d=fr.contentDocument;if(!d||!d.head)return;let s=d.getElementById("tune");if(!s){s=d.createElement("style");s.id="tune";d.head.appendChild(s)}s.textContent=css()}
function load(){fr.onload=()=>{paint();if(flashAt)flash(flashAt)};const h=shots[scr].replace("<head>",'<head><base href="'+new URL("../../",location.href).href+'">');fr.srcdoc=h}
let flashAt="";function flash(sel){flashAt="";const d=fr.contentDocument;if(!d)return;let s=d.getElementById("flash");if(!s){s=d.createElement("style");s.id="flash";d.head.appendChild(s)}
  s.textContent=`@keyframes tuneFlash{0%,100%{outline-color:rgba(255,64,64,0)}50%{outline-color:rgba(255,64,64,1)}}:is(${sel}){outline:3px solid rgba(255,64,64,0)!important;outline-offset:2px!important;animation:tuneFlash .45s 3!important}`;
  setTimeout(()=>{s.textContent=""},1500)}
const tabs=document.getElementById("tabs");
function tabsPaint(){tabs.innerHTML=SCR.map(([id,zh])=>`<button data-s="${id}" aria-pressed="${id===scr}">${zh}</button>`).join("")}
tabs.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;scr=b.dataset.s;tabsPaint();load()});

/* the knobs */
const kn=document.getElementById("knobs");const PEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
const face=c=>c===RIVET?`background:${RIVET_IMG.replace("../../","../../")} center/cover`:`background:${c}`;
let open="";
function knobs(){kn.innerHTML=K.map(k=>{const c=val(k),opts=(k.rivet?[RIVET]:[]).concat(PAL);
  return `<div class="k${open===k.id?" open":""}" data-k="${k.id}"><button data-act="open"><i class="chip" style="${face(c)}"></i><b>${k.zh}</b><small>${c===RIVET?"铆钉":c}</small></button>
  <div class="pal">${opts.map(o=>`<button data-c="${o}" class="${o===c?"on":""}" style="${face(o)}" aria-label="${o===RIVET?"铆钉":o}"></button>`).join("")}
  <label aria-label="自选颜色">${PEN}<input type="color" value="${c===RIVET?"#C8CCD0":c}"></label></div></div>`}).join("")}
kn.addEventListener("click",e=>{const box=e.target.closest(".k");if(!box)return;const k=K.find(x=>x.id===box.dataset.k);
  if(e.target.closest('[data-act="open"]')){open=open===k.id?"":k.id;knobs();if(open){if(scr!==k.scr){scr=k.scr;tabsPaint();flashAt=k.at;load()}else flash(k.at)}return}
  const b=e.target.closest("[data-c]");if(b){set(k,b.dataset.c)}});
kn.addEventListener("input",e=>{const box=e.target.closest(".k");if(!box||e.target.type!=="color")return;const k=K.find(x=>x.id===box.dataset.k);pick[k.id]=e.target.value.toUpperCase();save();paint();
  const ch=box.querySelector(".chip"),sm=box.querySelector("small");ch.style.background=pick[k.id];sm.textContent=pick[k.id]});
kn.addEventListener("change",e=>{if(e.target.type==="color")knobs()});
function set(k,c){pick[k.id]=c;save();knobs();paint()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(pick))}catch(e){}}

/* the bar */
document.getElementById("reset").addEventListener("click",e=>{pick={};save();knobs();paint();e.currentTarget.classList.remove("done");void e.currentTarget.offsetWidth;e.currentTarget.classList.add("done")});
document.getElementById("copy").addEventListener("click",async e=>{const t="单车主题配色："+K.map(k=>{const c=val(k);return k.zh+" "+(c===RIVET?"铆钉":c)}).join("，");
  try{await navigator.clipboard.writeText(t)}catch(_){const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();document.execCommand("copy");a.remove()}
  const b=e.currentTarget;b.classList.remove("done");void b.offsetWidth;b.classList.add("done");const s=b.innerHTML;b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';setTimeout(()=>{b.innerHTML=s},1400)});

tabsPaint();knobs();
fetch("tune-shots.json").then(r=>r.json()).then(j=>{shots=j;load()});
})();
