/* 薄g main interface: settings sheets. Training plan, profile, goals, the food table link, charts &
   watch calories, backup and restore (the archive CSV, js/archive.js), the first-visit welcome and the
   5-day backup reminder. Editors use the shared .mask > .sheet look (css/p1.css). */
(function(){
const PASTE_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="3" width="8" height="4" rx="1.5"/><path d="M16 5h1.5A2.5 2.5 0 0 1 20 7.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18.5v-11A2.5 2.5 0 0 1 6.5 5H8"/></svg>';
/* the clipboard for the paste and copy keys beside link and key boxes: in the app through the native plugin (a web
   view may not read it), on the web through the browser */
async function clipRead(){if(IN_APP){try{return (await window.Capacitor.Plugins.BgNative.paste()).text||""}catch(e){}}return await navigator.clipboard.readText()}
async function clipCopy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){}
  try{const a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();const ok=document.execCommand("copy");a.remove();return ok}catch(e){return false}}
/* a connected data source's panel (COROS, Strava, Health Connect): its mark, name and state in one line with the
   "i" for the explanation, then its actions as round icon keys (srcKeys: [attr, icon, label, accent]) */
const SRC_ON=()=>'<i class="dot-on" aria-label="'+T("已连接","Connected")+'"></i>';window.SRC_ON=SRC_ON;
function srcHead(mark,name,state,about){return '<div class="srchead">'+mark+'<span class="sp"><b>'+esc(name)+'</b><span class="muted">'+state+'</span></span><button class="hwhy info" type="button" data-srci aria-expanded="false" aria-label="'+T("说明","About")+'">'+ICON.info+'</button></div><p class="calc-msg theory" data-srcabout hidden>'+about+'</p>'}
function srcKeys(keys){return '<div class="srckeys">'+keys.map(([a,ic,l,ac])=>'<button class="srckey'+(ac?' ac':'')+'" type="button" '+a+' aria-label="'+esc(l)+'" title="'+esc(l)+'">'+ic+'</button>').join("")+'</div>'}
function srcBind(S){const b=S.q("[data-srci]"),p=S.q("[data-srcabout]");if(b&&p)b.addEventListener("click",()=>infoFlip(b,p))}
window.srcHead=srcHead;window.srcKeys=srcKeys;window.srcBind=srcBind;
/* a list that reorders moves its rows, never jumps (FLIP): each row's place is noted, the list is redrawn, and each
   row slides from where it was to where it is on the house spring; new rows fade in. Rows are matched by an
   attribute (key); root may hold several lists, so a row can travel from one to another. No motion on e-ink. */
function flipMove(root,sel,key,render){const before=new Map();root.querySelectorAll(sel).forEach(e=>before.set(e.getAttribute(key),e.getBoundingClientRect()));render();
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const spring=getComputedStyle(document.documentElement).getPropertyValue("--spring").trim()||"cubic-bezier(.34,1.3,.64,1)";
  root.querySelectorAll(sel).forEach(e=>{const r0=before.get(e.getAttribute(key)),r=e.getBoundingClientRect();
    if(!r0){e.animate([{opacity:0,transform:"scale(.97)"},{opacity:1,transform:"none"}],{duration:260,easing:"ease-out"});return}
    const dx=r0.left-r.left,dy=r0.top-r.top;if(Math.abs(dx)<1&&Math.abs(dy)<1)return;
    e.animate([{transform:"translate("+dx+"px,"+dy+"px)"},{transform:"none"}],{duration:460,easing:spring})})}
window.flipMove=flipMove;
window.PASTE_ICON=PASTE_ICON;window.clipRead=clipRead;window.clipCopy=clipCopy;
/* a box for a key or a link (data-sel) selects all it holds when tapped, so whatever is pasted replaces it */
document.addEventListener("focusin",e=>{const t=e.target;if(t&&t.matches&&t.matches("input[data-sel],textarea[data-sel]"))setTimeout(()=>{try{t.select()}catch(err){}},0)});
const SAVE=SAVE_ICON;   /* save and close: a disk, everywhere in the app */
/* a panel's save key stands at the right of its title, a plain icon, lit once something in the panel is another than when it opened
   (lit from the start where saving is the way on: class go). m._sv: how it was then; a panel drawn again keeps it.
   A page whose one key does its job at once (export, copy) marks it data-top: same place, always lit */
function saveUp(m){const t=m.querySelector(".sheet>.row [data-top]");if(t){const r=t.parentElement;t.className="bwk bwsv go";m.querySelector(".sheet>h3").appendChild(t);if(!r.querySelector("button"))r.remove();return}
  const b=[...m.querySelectorAll(".sheet>.row [data-ok],.sheet>.row [data-dsave],.sheet>.row [data-recsave]")].find(x=>x.innerHTML.includes("M19 21H5a2"));if(!b)return;
  const row=b.parentElement;b.className="bwk bwsv";m.querySelector(".sheet>h3").appendChild(b);if(!row.querySelector("button"))row.remove();
  const sync=()=>{const k=m.querySelector(".sheet>h3>.bwsv");if(k&&m._sv!=null)k.classList.toggle("on",pgSig(m)!==m._sv)},soon=()=>{setTimeout(sync,0);setTimeout(sync,400)};
  if(m._svOn){sync();return}m._svOn=1;const first=()=>{if(m._sv==null)m._sv=pgSig(m)};setTimeout(first,60);
  ["pointerdown","focusin"].forEach(t=>m.addEventListener(t,first,true));["input","change","click"].forEach(t=>m.addEventListener(t,soon))}
window.saveUp=saveUp;
/* about: the panel's explanation, if it has one; it waits behind an "i" next to the close key */
function sheet(title,body,actions,about){const m=document.createElement("div");m.className="mask";
  m.innerHTML='<div class="sheet" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><h3><span>'+esc(title)+'</span>'+(about?'<button class="hwhy info" type="button" data-shi aria-expanded="false" aria-label="'+T("说明","About")+'">'+ICON.info+'</button>':'')+'<button class="mini" type="button" data-x aria-label="'+T("关闭","Close")+'">'+CLOSE_ICON+'</button></h3>'
    +'<div class="form-body">'+(about?'<div class="calc-msg theory" data-shabout hidden>'+about+'</div>':'')+body+'</div><div class="u-jc-e u-g8 row">'+(actions||'<button class="btn recsave" type="button" data-ok aria-label="'+T("保存","Save")+'">'+SAVE+'</button>')+'</div></div>';
  /* closing a panel opened from a settings menu goes back to that menu */
  document.body.appendChild(m);const close=()=>{if(m.classList.contains("pg")){pgClose(m);return}m.remove();if(typeof P1_BACK==="function"&&!document.querySelector(".mask:not(.pg)")){const f=P1_BACK;P1_BACK=null;f()}};
  saveUp(m);if(pgWant())pgMask(m);else if(m.querySelector("[data-ok]"))m.querySelector("[data-x]").addEventListener("click",close);else sheetPull(m,close);
  const ib=m.querySelector("[data-shi]");if(ib)ib.addEventListener("click",()=>infoFlip(ib,m.querySelector("[data-shabout]")));
  let armed=false;m.addEventListener("pointerdown",e=>{armed=e.target===m});m.addEventListener("click",e=>{if(e.target===m&&armed)close()});
  return {m,close,q:s=>m.querySelector(s)}}
/* two boxes that fill each other in (waist cm ↔ waist-to-height, fat kg ↔ %): a chain link sits in the gap between them */
const LINKED='<i class="lnk" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><g transform="rotate(-45 12 12)"><path d="M15 8V5.5a3 3 0 0 0-6 0v6a3 3 0 0 0 4.6 2.5"/><path d="M9 16v2.5a3 3 0 0 0 6 0v-6a3 3 0 0 0-4.6-2.5"/></g></svg></i>';
const num=(id,label,val,step,ph)=>'<label class="flabel">'+label+'<input id="'+id+'" type="number" inputmode="decimal" step="'+(step||0.1)+'" value="'+(val??"")+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+'></label>';
const st=()=>state.settings;
function lastW(){const w=wtMerged();return w.length?w[w.length-1].y:null}
function profileBody(){const s=st();
  return '<div class="fgrid"><label class="flabel">'+T("性别","Sex")+'<select id="sx"><option value=""></option><option value="m"'+(s.sex==="m"?" selected":"")+'>'+T("男","Male")+'</option><option value="f"'+(s.sex==="f"?" selected":"")+'>'+T("女","Female")+'</option></select></label>'
    +'<label class="flabel">'+T("出生年月","Birth month")+'<input id="bm" type="month" value="'+((s.b||"").slice(0,7))+'"></label>'
    +num("hh",T("身高（cm）","Height (cm)"),s.h,0.5)+num("cw",T("现在体重（kg）","Weight now (kg)"),"",0.1,lastW()!=null?lastW().toFixed(1):"")+'</div>'+(typeof cycRow==="function"?cycRow():'')}
/* moves to pick the main exercise from: the plan's days and what's planned next */
function planMoves(){const seen={},out=[];const add=e=>{if(e&&e.id&&!seen[e.id]&&e.unit!=="分钟"){seen[e.id]=1;out.push({id:e.id,zh:String(e.name).replace(/（.*）/,""),en:String(e.en||e.name).replace(/\s*\(.*\)/,""),unit:e.unit})}};
  add({id:"pullup",name:"标准引体",en:"Strict pull-ups",unit:"个"});
  const pl=st().plan;(pl&&pl.days||[]).forEach(d=>d.ex.forEach(add));
  planKinds().forEach(k=>{const n=nextOf(k);if(n)n.ex.forEach(add)});
  /* plus every move you've logged (extras too); the most-logged first, each with its count */
  if(typeof knownMoves==="function")knownMoves().forEach(m=>add({id:m.id,name:m.name,en:m.en,unit:m.unit}));
  const c=moveSetCounts();out.forEach(m=>m.n=c[m.id]||0);out.sort((a,b)=>b.n-a.n);return out}
const MAIN_UNITS=[["个","次","reps"],["秒","秒","s"],["分钟","分钟","min"],["km","km","km"],["kg","kg","kg"]];
function mainBody(){const m=mainEx(),moves=planMoves(),cust=!!m.custom;
  return '<div class="mainpick"><label class="flabel">'+T("主项","Main exercise")+'<select id="gmx">'+moves.map(x=>'<option value="'+esc(x.id)+'"'+(!cust&&x.id===m.id?' selected':'')+'>'+esc(mvT(x.id,x.zh,x.en))+(x.n?T(' · 记了 '+x.n+' 组',' · '+x.n+' sets logged'):'')+'</option>').join("")
    +'<option value="__c"'+(cust?' selected':'')+'>'+T("其他（自己写，手动记录）","Other (your own, logged by hand)")+'</option></select></label>'
    +'<div class="fgrid" id="gmc"'+(cust?'':' hidden')+'><label class="flabel">'+T("名字","Name")+'<input id="gmn" maxlength="20" value="'+esc(cust?m.zh:"")+'" placeholder="'+T("例如 跑步、游泳","e.g. Running, Swimming")+'"></label>'
    +'<label class="flabel">'+T("单位","Unit")+'<select id="gmu">'+MAIN_UNITS.map(([v,z,e])=>'<option value="'+v+'"'+(cust&&m.unit===v?' selected':'')+'>'+T(z,e)+'</option>').join("")+'</select></label></div>'
    +'<p class="u-m0 calc-msg">'+T("按单组（或单次）最好的一次算。训练里的动作打勾就自动记，训练引擎也不会把它换成别的动作。","Counted by your best single set or effort. A move in your training is recorded as you tick it, and the engine won't swap it for another move.")+'</p></div>'}
function goalsBody(){const s=st(),m=mainEx();
  return mainBody()+'<div class="fgrid wide">'+num("gp",'<span>'+T("目标","Goal")+T("（"," (")+'<i id="gpu" class="u-fsn">'+mainUnit()+'</i>'+T("）",")")+'</span>',s.p,m.unit==="km"||m.unit==="kg"?0.1:1)+num("gw",T("目标体重（kg）","Target weight (kg)"),s.w,0.1)+'</div>'
    +'<div class="fgrid lk">'+num("gz",T("目标腰围（cm）","Target waist (cm)"),s.z,0.1)+num("gzr",T("目标腰高比","Target waist-to-height"),s.z&&+s.h>0?+(s.z/s.h).toFixed(2):"",0.01)+LINKED+'</div>'+fatGoalHtml(s)}
function saveProfile(q){const s=st();s.sex=q("#sx").value||null;s.b=q("#bm").value||null;if(typeof cycSave==="function")cycSave(q);
  const h=numOrNull(q("#hh").value);if(h==null||h<100||h>230){s.h=s.hC||null;s.hSrc="coros"}else{s.h=h;s.hSrc="manual"}
  const w=numOrNull(q("#cw").value);if(w!=null&&w>=20&&w<=300)saveMetric(today(),{weight:+w.toFixed(1)})}
function saveMain(q){const s=st(),v=q("#gmx").value,old=mainEx().id;
  if(v==="__c"){const name=nameCap(q("#gmn").value.trim());if(!name)return;s.mainEx={id:"c:"+name,zh:name,en:name,unit:q("#gmu").value,custom:true}}
  else{const x=planMoves().find(e=>e.id===v);if(x)s.mainEx=x.id==="pullup"?null:{id:x.id,zh:x.zh,en:x.en,unit:x.unit};if(!s.mainEx)delete s.mainEx}
  if(mainEx().id!==old&&typeof engPlanAll==="function")engPlanAll()}
/* the main exercise's goal can be a decimal (km, kg); the others as before */
function bindMain(q){bindFat(q);const sel=q("#gmx"),c=q("#gmc"),u=q("#gpu");if(!sel)return;
  const sync=()=>{const cust=sel.value==="__c";c.hidden=!cust;const x=planMoves().find(e=>e.id===sel.value),un=cust?q("#gmu").value:(x?x.unit:"个");u.textContent=U(un)};
  sel.addEventListener("change",sync);q("#gmu").addEventListener("change",sync)}
/* each goal kept to what a body can do (a slip of the finger shouldn't make a 900-day countdown) */
const GOAL_LIM={p:[1,10000],fat:[0.1,60],w:[30,250],z:[40,180]};
function saveGoals(q){saveMain(q);const s=st(),dec=/km|kg/.test(mainEx().unit);[["gp","p",!dec],["gf","fat"],["gw","w"],["gz","z"]].forEach(([id,k,int])=>{let v=numOrNull(q("#"+id).value);if(v==null||v<=0){delete s[k];return}const [lo,hi]=GOAL_LIM[k];v=Math.min(hi,Math.max(lo,v));s[k]=int?Math.round(v):+v.toFixed(k==="fat"?2:1)});
  const fv=q('[data-fv="pct"]');if(fv&&fv.getAttribute("aria-pressed")==="true")s.fatv="pct";else delete s.fatv}
/* the fat-loss goal: kilograms of fat or points of body fat, typing one fills in the other (fatPctOf / fatKgOf, js/p1.js);
   which of the two the goals card shows is picked here (settings.fatv) */
function fatGoalHtml(s){const p=s.fat?fatPctOf(+s.fat):null,pct=s.fatv==="pct";
  return '<div class="fgrid lk">'+num("gf",T("目标减脂（kg）","Fat-loss goal (kg)"),s.fat,0.1)+num("gfp",T("体脂率下降（%）","Body-fat drop (%)"),p!=null?+p.toFixed(2):"",0.01)+LINKED+'</div>'
    +'<div class="fatv"><p class="eyebrow">'+T("目标卡显示","On the goals card")+'</p><div class="mode-tabs" role="group" aria-label="'+T("目标卡显示","On the goals card")+'"><button type="button" data-fv="kg" class="'+(pct?'':'active')+'" aria-pressed="'+!pct+'">'+T("kg 脂肪","kg of fat")+'</button><button type="button" data-fv="pct" class="'+(pct?'active':'')+'" aria-pressed="'+pct+'">'+T("% 体脂率","% body fat")+'</button></div></div>'}
/* the waist goal in centimetres or as waist-to-height (the height from the profile): typing one fills in the other */
function bindWaist(q){const a=q("#gz"),b=q("#gzr");if(!a||!b)return;
  /* the welcome sheet asks for the height in the same panel: the one typed there counts */
  const h=()=>{const e=q("#hh"),v=e?numOrNull(e.value):null;return v>=100&&v<=230?v:+st().h||0};
  a.addEventListener("input",()=>{const v=numOrNull(a.value),k=h();b.value=v>0&&k?+(v/k).toFixed(2):""});
  b.addEventListener("input",()=>{const v=numOrNull(b.value),k=h();a.value=v>0&&k?+(v*k).toFixed(1):""})}
function bindFat(q){bindWaist(q);const a=q("#gf"),b=q("#gfp");if(!a||!b)return;
  a.addEventListener("input",()=>{const v=fatPctOf(numOrNull(a.value));b.value=v!=null?+v.toFixed(2):""});
  b.addEventListener("input",()=>{const v=fatKgOf(numOrNull(b.value));a.value=v!=null?+v.toFixed(2):""});
  q(".fatv .mode-tabs").addEventListener("click",e=>{const t=e.target.closest("[data-fv]");if(!t)return;q(".fatv .mode-tabs").querySelectorAll("button").forEach(x=>{x.classList.toggle("active",x===t);x.setAttribute("aria-pressed",String(x===t))});buzz(6)})}
function openProfile(){const S=sheet(T("个人资料","Profile"),profileBody()+'<p class="calc-msg">'+T("用来算基础代谢和热量缺口。","Used for your resting burn and calorie gap.")+'</p>');
  S.q("[data-ok]").addEventListener("click",()=>{saveProfile(S.q);lsSave();S.close();renderAll();okTick()})}
function openGoals(){const S=sheet(T("目标","Goals"),goalsBody()+'<p class="calc-msg">'+T("留空就是不设。","Leave blank for no goal.")+'</p>');bindMain(S.q);
  S.q("[data-ok]").addEventListener("click",()=>{saveGoals(S.q);lsSave();S.close();renderAll();okTick()})}
/* first visit: everything can stay blank and be changed later from the avatar */
function openWelcome(){const S=sheet(T("欢迎来到薄g","Welcome to bG"),'<p class="u-m0 calc-msg">'+T("填几项，热量和目标进度才算得准。都可以留空，以后点右上角头像改。","A few details make the calorie and goal maths right. All optional; change them later from the avatar.")+'</p>'+profileBody()+goalsBody()+'<p class="calc-msg">'+infoText("disclaimer.short")+'</p>');
  bindMain(S.q);S.q("[data-ok]").classList.add("go");
  S.q("[data-ok]").addEventListener("click",()=>{saveProfile(S.q);saveGoals(S.q);lsSave();S.close();renderAll();setTimeout(()=>pgOpen(()=>openBowls(true)),350)})}
function sheetStatusTxt(){let s=null;try{s=JSON.parse(localStorage.getItem(SHEET_STATUS_K)||"null")}catch(e){}
  if(!s)return "";return s.ok?T("上次同步 ","Last synced ")+s.at+T(" · "+s.rows+" 条 / "+s.days+" 日"," · "+s.rows+" rows / "+s.days+" days"):s.msg}
function openTable(){let url="";try{url=localStorage.getItem(SHEET_URL_K)||""}catch(e){}
  const S=sheet(T("饮食表格","Food table"),'<label class="flabel">'+T("表格的分享链接","The table's share link")+'<span class="pastef"><input id="tu" data-sel type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="'+T("粘贴表格的分享链接","Paste your sheet's share link")+'" value="'+esc(url)+'"><button type="button" class="pastebtn" data-paste aria-label="'+T("粘贴","Paste")+'">'+PASTE_ICON+'</button></span></label>'
    +'<p class="calc-msg srchead"><span id="tdot">'+(sheetOK()?SRC_ON():'')+'</span><span id="ts">'+esc(sheetStatusTxt())+'</span></p>',
    '<button class="btn ghost" type="button" data-pull>'+T("保存并拉取","Save and pull")+'</button>',infoHtml("table"));
  const tu=S.q("#tu"),save=()=>{const v=extractUrl(tu.value);tu.value=v;try{if(v)localStorage.setItem(SHEET_URL_K,v);else localStorage.removeItem(SHEET_URL_K)}catch(e){}};
  /* tapping the box selects the link that's there, so pasting replaces it */
  tu.addEventListener("focus",()=>setTimeout(()=>tu.select(),0));
  tu.addEventListener("change",save);
  tu.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();S.q("[data-pull]").click()}});
  /* paste: whatever's on the clipboard replaces the box (just the link, if there's more text) */
  S.q("[data-paste]").addEventListener("click",async()=>{let t="";
    try{t=await clipRead()}catch(e){tu.focus();toast(T("读不到剪贴板，请长按输入框粘贴","Can't read the clipboard; long-press the box to paste"));return}
    if(!String(t).trim()){toast(T("剪贴板是空的","The clipboard is empty"));return}
    tu.value=extractUrl(t);save();buzz(10)});
  const pl=S.q("[data-pull]");pl.addEventListener("click",()=>waitKey(pl,async()=>{const v=extractUrl(S.q("#tu").value);try{if(v)localStorage.setItem(SHEET_URL_K,v);else localStorage.removeItem(SHEET_URL_K)}catch(e){}
    S.q("#ts").textContent=T("拉取中…","Pulling…");const r=await pullSheetQuiet({});S.q("#ts").textContent=r.ok?r.note:sheetStatusTxt();S.q("#tdot").innerHTML=sheetOK()?SRC_ON():"";if(r.ok)renderAll()}))}
const SYNCS=[["sleep","睡眠","Sleep"],["hrv","HRV","HRV"],["rhr","静息心率","Resting HR"],["weight","体重","Weight"]];
function syncOnP(k){const s=st().sync;return !s||s[k]!==false}
/* Settings › Food log › Watch calories: whether the watch's calories count in full or discounted */
/* Settings › Food log › Watch calories: whether the watch's calories count discounted (the default) or in full */
function openWatch(){const full=!!st().watchFull;
  const S=sheet(T("手表热量","Watch calories"),'<div class="mode-tabs" role="group"><button type="button" data-wf="0" class="'+(full?"":"active")+'">'+T("打折","Discounted")+'</button><button type="button" data-wf="1" class="'+(full?"active":"")+'">'+T("全算","In full")+'</button></div>'
    ,'<span></span>',infoHtml("watchcal"));
  S.m.addEventListener("click",e=>{const w=e.target.closest("[data-wf]");if(!w)return;const on=w.dataset.wf==="1";if(on)st().watchFull=true;else delete st().watchFull;S.m.querySelectorAll("[data-wf]").forEach(b=>b.classList.toggle("active",b===w));lsSave();renderAll();buzz(8)})}
/* which of COROS's numbers to sync (inside the COROS panel) */
function syncSwHtml(){return '<p class="u-mt12 eyebrow">'+T("同步哪些","What to sync")+'</p><div class="card setgrp">'+SYNCS.map(([k,z,e])=>'<button type="button" class="opt" data-sync="'+k+'" role="switch" aria-checked="'+syncOnP(k)+'"><span class="sp">'+T(z,e)+'</span><span class="sw" aria-hidden="true"></span></button>').join("")+'</div>'}
function syncSwBind(S){S.m.addEventListener("click",e=>{const c=e.target.closest("[data-sync]");if(!c)return;const s=Object.assign({},st().sync||{}),on=!syncOnP(c.dataset.sync);s[c.dataset.sync]=on;st().sync=s;c.setAttribute("aria-checked",String(on));lsSave();renderAll();buzz(8)})}
/* files out: the archive CSV is the backup (older progress files and Markdown exports still restore), the Markdown is a
   report for an AI; iPhone home-screen apps save through the share sheet */
/* backup: the whole archive CSV, always all kinds; it counts as backed up */
function saveBackup(){return saveFile(archiveCsv({}),archiveName("csv",false),"text/csv",markBackedUp)}
/* the report for an AI (js/archive.js archiveMd): only the picked kinds; not a backup */
function saveReport(){const cats=archCatsGet();return saveFile(archiveMd({cats}),archiveName("md",cats.length<ARCH_CATS.length),"text/markdown",()=>{})}
async function saveFile(text,name,mime,done){const file=new File([text],name,{type:mime});
  if(IN_APP){const B=window.Capacitor.Plugins.BgNative,data=await blobB64(file);
    try{await B.saveFile({data,name,mime});done();toast(T("已存到 下载/薄g："+name,"Saved to Download/薄g: "+name))}
    catch(e){try{await B.share({data,name,mime});done()}catch(e2){toast(T("保存失败，请再试一次","Couldn't save; try again"))}}
    return}
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent);
  if(ios&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]});done();okTick()}catch(e){if(!e||e.name!=="AbortError")toast(T("保存失败，请再试一次","Couldn't save; try again"))}return}
  const url=URL.createObjectURL(file),a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1e4);
  done();okTick()}
/* a partial export (j.part) adds and overwrites only what it holds: its sessions, its days of the kinds it carries */
function mergeImport(j){const P=new Set(j.part);
  if(P.has("train")){Object.assign(state.sessions,j.sessions);if(j.dayx)state.dayx=Object.assign(state.dayx||{},j.dayx)}
  Object.entries(j.metrics||{}).forEach(([d,m])=>{state.metrics[d]=Object.assign({},state.metrics[d]||{},m)});
  if(P.has("food")&&j.diet)state.diet=Object.assign(state.diet||{},j.diet)}
function applyImport(j){if(j.part){mergeImport(j);dropZeroSets();resetPlanned(state.sessions);if(j.su){try{localStorage.setItem(SHEET_URL_K,j.su)}catch(e){}}
    lsSave();engPlanAll();renderAll();okTick();return}
  state.sessions=j.sessions;state.metrics=j.metrics;if(j.diet)state.diet=j.diet;if(j.settings)state.settings=j.settings;if(j.dayx)state.dayx=j.dayx;
  if(j.extras)moveDatedExtras(j.extras);dropZeroSets();resetPlanned(state.sessions);
  if(j.su){try{localStorage.setItem(SHEET_URL_K,j.su)}catch(e){}}
  lsSave();engPlanAll();renderAll();okTick()}
/* what a backup holds, in one line, before it replaces anything (also the cloud backups, js/cloudbk.js) */
const bkSum=j=>{const n=Object.values(j.sessions).filter(s=>s&&s.done).length,m=Object.keys(j.metrics).length,d=j.diet?Object.keys(j.diet).length:0;
  if(j.part){const nm=j.part.map(k=>{const c=ARCH_CATS.find(x=>x[0]===k);return c?T(c[1],c[2]):k}).join(T("、",", "));
    return T("只含"+nm+"：导入只补上和覆盖文件里有的日子，别的不动。","Only "+nm+": importing adds and overwrites the days in the file and leaves everything else alone.")}
  return T("含 "+n+" 次完成训练、"+m+" 日身体数据"+(d?"、"+d+" 日饮食":"")+"，导入会覆盖当前进度。","Contains "+n+" finished sessions, "+m+" days of body data"+(d?", "+d+" days of food":"")+". Importing replaces current progress.")};
window.p1BkSum=bkSum;window.p1Import=j=>applyImport(j);
/* closing a cloud backup's panel comes back here, and from here back to the menu it was opened from */
const UP_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V9M7 14l5-5 5 5M5 3h14"/></svg>';
const DL_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>';
/* the report for an AI: pick the kinds, export the Markdown; the i says it can go straight to the user's own AI */
function openReport(){
  const S=sheet(T("给 AI 的报告","Report for your AI"),archSwHtml(archCatsGet()),
    '<button type="button" data-top data-exgo aria-label="'+T("导出 MD","Export MD")+'">'+DL_ICON+'</button>',
    infoHtml("report"));
  archSwBind(S.q("[data-expc]"),null,true);
  S.q("[data-exgo]").addEventListener("click",e=>waitKey(e.currentTarget,saveReport))}
function openBackup(){const t=lastBackupTs();
  const S=sheet(T("备份进度","Backup"),''
    +'<p class="calc-msg">'+(t?T("上次备份 ","Last backup ")+new Date(t).toLocaleDateString(LANG==="en"?"en-US":"zh-CN"):T("还没备份过","Never backed up"))+'</p>'
    +'<div class="u-g8" style="display:grid;grid-template-columns:repeat(2,1fr)"><button class="u-b48 btn" type="button" data-bksave aria-label="'+T("导出存档","Export archive")+'">'+DL_ICON+'</button>'
    +'<button class="u-b48 btn ghost" type="button" data-bkload aria-label="'+T("从存档恢复","Restore from archive")+'">'+UP_ICON+'</button></div>'
    +'<input type="file" accept=".csv,.md,.txt,text/csv,text/markdown,text/plain" data-bkfile hidden>'
    +(typeof cloudRows==="function"?'<p class="u-mt16 u-mb8 eyebrow">'+T("云备份","Cloud backup")+'</p>'+cloudRows():'')
    ,'<span></span>',infoHtml("backup"));
  S.m.addEventListener("click",e=>{const b=e.target.closest("[data-cloud]");if(!b)return;p1Open(b.dataset.cloud)});
  S.q("[data-bksave]").addEventListener("click",e=>waitKey(e.currentTarget,saveBackup));
  S.q("[data-bkload]").addEventListener("click",()=>S.q("[data-bkfile]").click());
  S.q("[data-bkfile]").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;const txt=await f.text();e.target.value="";
    if(txt.trim().startsWith("PP2g:")){giftImport(txt.trim());return}
    let j;try{j=await decodeBackup(txt)}catch(err){toast(T("这不是薄g的存档","Not a bG archive"));return}
    pgOpen(()=>openRestore(j))})}
/* restore: what the file holds, every kind in it switched on; switching some off brings back only those (added to what
   is there, nothing deleted). All of a full archive replaces everything, as before. */
function openRestore(j){const have=bkKinds(j);let sel=have.slice();
  const msg=()=>{const all=!j.part&&sel.length===have.length;return bkSum(all?j:bkPick(j,sel))};
  const S=sheet(T("从存档恢复","Restore from archive"),'<p class="u-m0 u-mb12 calc-msg" data-rsm></p>'+archSwHtml(sel,have),
    '<button class="btn recsave" type="button" data-rsgo data-hold aria-label="'+T("导入","Import")+'">'+UP_ICON+'</button>');
  const paint=()=>{S.q("[data-rsm]").textContent=msg()};paint();
  archSwBind(S.q("[data-expc]"),a=>{sel=a;paint()});
  S.q("[data-rsgo]").addEventListener("click",()=>{const all=!j.part&&sel.length===have.length;applyImport(all?j:bkPick(j,sel));PG.stack=[];S.close()})}
/* a G top-up file ("PP2g:" + {"id","g"}) adds G and touches nothing else; the same file counts once */
function giftImport(txt){let o=null;try{o=JSON.parse(txt.slice(5))}catch(e){}
  /* {"id","lock":"themes"}: every bought theme goes back on the shelf (its G comes back), the free one is worn again */
  if(o&&o.lock==="themes"&&o.id){const s=st(),key="lock:"+String(o.id).slice(0,40);s.buys=s.buys||[];if(s.buys.some(b=>b.id===key)){toast(T("这份文件已经用过了","This file was already used"));return}
    const ids=new Set(THEMES.map(t=>t.id));s.buys=s.buys.filter(b=>!ids.has(b.id));s.buys.push({id:key,g:0,d:today()});s.theme=DEF_THEME;lsSave();
    if(typeof applyMode==="function")applyMode();toast(T("主题都锁上了，G 已退回","Themes locked again; your G is back"));if(typeof SFX!=="undefined")SFX.done();return}
  const g=o&&Math.round(+o.g),id=o&&String(o.id||"").slice(0,40);
  if(!id||!(g>0&&g<=100000)){toast(T("这不是薄g的存档","Not a bG archive"));return}
  const s=st(),key="gift:"+id;s.buys=s.buys||[];if(s.buys.some(b=>b.id===key)){toast(T("这份 G 已经加过了","This G was already added"));return}
  s.buys.push({id:key,g:-g,d:today()});lsSave();if(typeof celebrate==="function")celebrate(6,1,{t:"+"+g+" G",s:T("收到 G 礼物","A gift of G")});else toast("+"+g+" G");if(typeof SFX!=="undefined")SFX.done()}
/* plans to unlock: push/pull, free training and your own plan come with the app; the other presets cost G (bought ones
   are kept in settings.buys as plan:<id>; the plan you are already on stays yours) */
const PLAN_G=200;
function planOwned(id){return id==="cyclist"||id==="free"||id==="custom"||(st().plan&&st().plan.id===id)||(st().buys||[]).some(b=>b.id==="plan:"+id)}
window.PLAN_G=PLAN_G;window.planOwned=planOwned;
/* the training days themselves: js/bowls.js */
/* letters from the days when two training days alike were offered as one: still readable */
window.INBOX_KINDS=window.INBOX_KINDS||{};
window.INBOX_KINDS.merge={icon:()=>ICON.sliders,
  title:m=>T(m.n+" 个训练日练的一样",m.n+" training days, the same moves"),
  preview:()=>T("合成一天？","Make them one day?"),
  body:m=>'<p>'+T("你的 "+m.n+" 个训练日现在练的动作一模一样。合成一天，每次都练这一天，组数和次数接着现在的往上加。","Your "+m.n+" training days now have exactly the same moves. Made into one day, every session is that day, and sets and reps carry on from where they are.")+'</p>'};
/* the rules to hand an AI that keeps the food table, so the table reads cleanly here (see js/sheetcore.js) */
const AI_FMT=()=>T(`请帮我把每天吃的东西记到一张 Google 表格里，格式这样：
1. 第一行是表头：日期 | 食物 | 蛋白质 | 脂肪 | 碳水 | 蔬菜 | 热量
2. 一行只写一种食物（一餐吃了三样就写三行）。
3. 日期写成 2026-11-14 这样。
4. 蛋白质、脂肪、碳水、蔬菜的单位是克，热量是千卡，格子里只写数字。
5. 估不出来的格子留空；热量留空时会按 蛋白质×4 + 脂肪×9 + 碳水×4 算。
6. 想补充说明就单独写一行，食物列写「备注：……」，数字格留空。
7. 不用加合计行；如果加，食物列写「合计」。
8. 表格的共享设置是「知道链接的任何人都可以查看」。`,`Please keep what I eat in a Google Sheet like this:
1. First row is the header: Date | Food | Protein | Fat | Carbs | Veg | Calories
2. One food per row (three things in a meal means three rows).
3. Dates like 2026-11-14.
4. Protein, fat, carbs and veg in grams, calories in kcal; numbers only in those cells.
5. Leave a cell empty if you can't estimate it; empty calories are worked out as protein×4 + fat×9 + carbs×4.
6. For a note, use its own row with "Notes: …" in the Food column and the number cells empty.
7. No total rows needed; if you add one, write "Total" in the Food column.
8. Share the sheet so anyone with the link can view it.`);
function openAiFmt(){const S=sheet(T("记账 AI 的格式","Format for your food-logging AI"),'<textarea id="aif" readonly rows="12" class="u-f13 u-lh15">'+esc(AI_FMT())+'</textarea>',
    '<button type="button" data-top data-cp aria-label="'+T("复制","Copy")+'">'+ICON.copy+'</button>',infoHtml("aifmt"));
  S.q("[data-cp]").addEventListener("click",async()=>{try{if(!await clipCopy(AI_FMT()))throw 0;okTick();buzz(10)}catch(e){const t=S.q("#aif");t.focus();t.select();toast(T("复制不了，请长按选择","Can't copy; long-press to select"))}})}
/* Data sources: where the health numbers come from, in one place: COROS, Strava and, in the app, Health Connect.
   Each row says whether it's connected and opens its own panel; closing that panel comes back here. */
function openSources(){const hc=IN_APP&&OPEN.hc,hcOn=(()=>{try{return localStorage.getItem("tracktor-hc")==="1"}catch(e){return false}})();
  const row=(k,ic,name,on)=>'<button class="opt" type="button" data-src="'+k+'">'+ic+'<span class="sp">'+name+'</span>'+(on?'<i class="dot-on" aria-label="'+T("已连接","Connected")+'"></i>':'')+''+ICON.right+'</button>';
  const S=sheet(T("数据来源","Data sources"),'<div class="card setgrp">'+row("coros",BRAND.co,T("高驰","COROS"),!!readCorosToken())+row("strava",BRAND.strava,"Strava"+T("（要付费会员）"," (paid subscribers)"),typeof stravaOn==="function"&&stravaOn())
    +(hc?row("hc",BRAND.hc,"Health Connect",hcOn):'')+'</div>','<span></span>');
  S.m.addEventListener("click",e=>{const b=e.target.closest("[data-src]");if(!b)return;
    p1Open(b.dataset.src)})}
/* COROS: connect, or sync now and sign out (two taps; with or without what it synced) */
function openCoros(){if(!readCorosToken()){promptCorosToken();return}
  const S=sheet(T("高驰","COROS"),srcHead(BRAND.co,T("高驰","COROS"),SRC_ON(),infoHtml("coros"))
    +srcKeys([["data-cosync",ICON.sync,T("现在同步","Sync now"),1],["data-co=\"keep\" data-hold",ICON.unlink,T("断开，保留数据","Disconnect, keep data")],["data-co=\"wipe\" data-hold",ICON.trash,T("断开并清除同步的数据","Disconnect and delete synced data")]])+syncSwHtml(),'<span></span>');srcBind(S);syncSwBind(S);
  S.q("[data-cosync]").addEventListener("click",()=>{S.close();p1Sync()});
  S.m.querySelectorAll("[data-co]").forEach(c=>c.addEventListener("click",()=>{const wipe=c.dataset.co==="wipe";
    holdDone(c,()=>{corosLogout(wipe);S.close();renderAll();toast(wipe?T("已登出高驰，同步来的数据清掉了","Signed out of COROS; synced data deleted"):T("已登出高驰，数据都保留","Signed out of COROS; all data stays"))},
      wipe?T("再点一次登出并清除同步来的数据，手动记录的不动","Tap again to sign out and delete what COROS synced; manual records stay"):T("再点一次登出高驰，数据都保留","Tap again to sign out of COROS; all data stays"))}))}
const OPEN={sources:()=>openSources(),coros:openCoros,profile:openProfile,goals:openGoals,table:openTable,watch:openWatch,backup:()=>openBackup(),report:openReport,aifmt:openAiFmt};
/* Settings › Food log › each daily target opens the same panel as holding that ring */
["p","c","f","veg","kcal"].forEach(k=>{OPEN["dg_"+k]=()=>openTarget(k)});
/* travel mode: on or off, and how many calories an empty day gets at 22:30 (js/diet.js tripFill) */
OPEN.trip=()=>{const g=state.settings=state.settings||{},t=g.trip||{on:0,kcal:tripDefault()};let on=!!t.on;
  const S=sheet(T("旅行模式","Travel mode"),'<div class="card setgrp"><button class="opt" type="button" data-trip role="switch" aria-checked="'+on+'">'+TRIP_SVG+'<span class="sp">'+T("旅行模式","Travel mode")+'</span><span class="sw" aria-hidden="true"></span></button></div>'
    +num("tripK",T("没记饮食的日子，22:30 自动记（千卡）","Days with no food logged get, at 22:30 (kcal)"),t.kcal||tripDefault(),50));
  S.q("[data-trip]").addEventListener("click",e=>{on=!on;e.currentTarget.setAttribute("aria-checked",on);buzz(8)});
  S.q("[data-ok]").addEventListener("click",()=>{const k=Math.round(+S.q("#tripK").value)||tripDefault();g.trip={on:on?1:0,kcal:k,from:on?(t.on&&t.from?t.from:today()):(t.from||today())};
    lsSave();S.close();if(tripFill)tripFill();renderAll();okTick()})};
window.p1Sheet=sheet;window.p1Reg=(k,f)=>{OPEN[k]=f};
/* everything here is a full page (js/pages.js) but the few that only set one thing: those are drawers, over the page they
   were opened from */
const DRAWER=/^(dg_|watch$|trip$)/;
window.p1Open=k=>{if(!DRAWER.test(k)){pgOpen(()=>OPEN[k]());return}if(!pgEl())closeSheet(true);OPEN[k]()};
/* first visit and the 5-day backup reminder */
setTimeout(()=>{if(MFLOW)return;let seen=false;try{seen=localStorage.getItem("tracktor-p1-welcomed")==="1"}catch(e){}
  if(FRESH&&!seen){try{localStorage.setItem("tracktor-p1-welcomed","1")}catch(e){}openWelcome();return}
  if(backupRemindDue()){const S=sheet(T("该备份进度了","Time to back up"),'<p class="u-m0 calc-msg">'+T("浏览器偶尔会清空本地数据，建议每 5 日导出一次存档。","Browsers sometimes clear local data; export an archive every 5 days or so.")+'</p>','<button class="btn ghost" type="button" data-later>'+T("以后","Later")+'</button><button class="u-bauto btn recsave" type="button" data-now>'+T("现在导出","Export now")+'</button>');
    S.q("[data-later]").addEventListener("click",()=>{markBackedUp();S.close()});S.q("[data-now]").addEventListener("click",()=>{S.close();saveBackup()})}},900);
/* drop-down lists open the app's own picker instead of the phone's: a panel titled with what is being picked, a close
   button, the options with a tick on the current one. The <select> stays in the page showing the value (taps pass
   through it, CSS) and gets the choice with a change event, so the code around it is unchanged */
document.addEventListener("click",e=>{const box=e.target.closest("label,.field");const sel=e.target.matches&&e.target.matches("select")?e.target:box&&box.querySelector("select");
  if(!sel||sel.multiple||sel.disabled||e.target.closest(".mask.pick"))return;e.preventDefault();
  const lab=sel.closest("label")||(box&&box.querySelector("label")),title=((lab&&[...lab.childNodes].filter(n=>n.nodeType===3||n.tagName==="SPAN").map(n=>n.textContent).join("").trim())||T("选择","Choose"));
  const opts=[...sel.options];
  const S=sheet(title,'<div class="card setgrp">'+opts.map((o,i)=>'<button class="opt" type="button" data-i="'+i+'"'+(o.selected?' aria-pressed="true"':'')+'><span class="sp">'+(esc(o.textContent.trim())||T("不填","None"))+'</span>'+(o.selected?ICON.check:'')+'</button>').join("")+'</div>',' ');
  S.m.classList.add("pick");
  S.m.querySelectorAll("[data-i]").forEach(b=>b.addEventListener("click",()=>{sel.selectedIndex=+b.dataset.i;sel.dispatchEvent(new Event("input",{bubbles:true}));sel.dispatchEvent(new Event("change",{bubbles:true}));buzz(6);S.close()}));
  const cur=S.m.querySelector('[aria-pressed="true"]');if(cur)cur.scrollIntoView({block:"center"})},true);
})();
