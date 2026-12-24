/* 薄g in the app (Capacitor, branch "capacitor"): what only the app can do, through the native plugins in
   android/app/src/main/java/app/bg/g. Nothing here runs on the web. Health Connect: the phone's own health store fills
   the days COROS and your own hand left empty (weightC, steps, active, sleepH, rhr, hrv), on every sync, at start and
   when the app comes back; switched on in Settings › Data sources (tracktor-hc). */
(function(){if(!IN_APP)return;
/* no browser long-press menus (open link, save image, copy) anywhere but in text boxes and text meant to be copied */
document.addEventListener("contextmenu",e=>{if(!e.target.closest("input,textarea,[contenteditable],.selectable"))e.preventDefault()},true);
const HC=window.Capacitor.Plugins.Health,HC_K="tracktor-hc";
const hcOn=()=>{try{return localStorage.getItem(HC_K)==="1"}catch(e){return false}};
const NAMES={weightC:["体重","weight"],steps:["步数","steps"],active:["活动热量","active calories"],sleepH:["睡眠","sleep"],rhr:["静息心率","resting HR"],hrv:["HRV","HRV"]};
let busy=false,lastRead=0;
async function hcFill(force){if(!hcOn()||busy||(!force&&Date.now()-lastRead<10*60e3))return "";busy=true;
  try{const r=await HC.read({days:30});lastRead=Date.now();const got={};
    Object.entries(r.days||{}).forEach(([d,v])=>{const m=state.metrics[d]||{},patch={};
      Object.entries(v).forEach(([k,x])=>{if(x==null||m[k]!=null||(k==="weightC"&&m.weight!=null))return;patch[k]=x;got[k]=(got[k]||0)+1});
      if(Object.keys(patch).length)setMetric(d,patch)});
    if(!Object.keys(got).length)return "";
    lsSave();renderAll();
    return T("Health Connect 补了 ","Health Connect filled ")+Object.entries(got).map(([k,n])=>T(NAMES[k][0]+" "+n+" 日",NAMES[k][1]+" "+n+" days")).join(T("、",", "))}
  catch(e){return ""}finally{busy=false}}
/* the phone's own haptics (@capacitor/haptics) in place of the web's plain vibration: buzz(ms) in js/p1data.js comes
   here first. A short buzz is a light tick, a firm one a medium knock, a long one heavy; a pattern (a move or the
   session done) is the success feel; v: how strong (0–2, Settings › Haptics), a step lighter or heavier; a pattern opening with a little tap (a set dropped) a medium knock */
const HP=window.Capacitor.Plugins.Haptics;
window.hap=(k,v)=>{if(!HP)return false;v=v==null?1:v;const L=["LIGHT","MEDIUM","HEAVY"],st=i=>L[Math.max(0,Math.min(2,i+v-1))];try{
  if(Array.isArray(k)){if(k[0]<=10){HP.impact({style:st(1)});return true}k="success"}
  if(k==="success"){if(v)HP.notification({type:"SUCCESS"});else HP.impact({style:"MEDIUM"});if(v>1)setTimeout(()=>HP.impact({style:"HEAVY"}),160);return true}
  const ms=typeof k==="number"?k:{tick:6,light:12,medium:18,heavy:30}[k]||12;
  HP.impact({style:st(ms<=8?0:ms<20?1:2)});return true}catch(e){return false}};
/* Android's back key and back gesture: close what's on top first (the set menu, then the topmost panel, then the main
   panel), then leave the focus page (everything ticked is saved), then go back to the training page; on the
   training page a second back within a second sends the app to the background */
let backAt=0;const LEAVE_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4H6.5A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20H14"/><path d="M10 12h10M16.5 8.5 20 12l-3.5 3.5"/></svg>';
try{const A=window.Capacitor.Plugins.App;A.addListener("backButton",()=>{
  const sm=document.querySelector(".smenu-mask");if(sm){sm.click();return}
  const masks=[...document.querySelectorAll("body>.mask")],m=masks[masks.length-1];
  if(m&&m.classList.contains("pg")||!m&&pgEl()){pgBack();return}
  if(m){const x=m.querySelector("[data-x],[data-close]");if(x)x.click();else if(m._close)m._close();else m.remove();return}
  if(document.querySelector("#sheet.on")){closeSheet();return}
  if(typeof editCancel==="function"&&editCancel())return;
  if(document.querySelector(".focus.on")){if(typeof run!=="undefined"&&run&&!run.finished&&typeof focusLeave==="function")focusLeave();else if(typeof closeRun==="function")closeRun();return}
  if(typeof dockEd!=="undefined"&&dockEd.on){dockCancel();return}
  if(typeof cur!=="undefined"&&cur!==dockFirst()){show(dockFirst(),true);return}
  /* nothing left to go back to: a second back within a second leaves; the first only shows the leave mark */
  const now=Date.now();if(now-backAt<1000){backAt=0;A.minimizeApp();return}backAt=now;buzz(8);
  if(typeof iconPop==="function")iconPop(LEAVE_SVG,1000,"leave")})}catch(e){}
/* full screen as it was left (Settings › Look) */
/* in full screen the page runs up to the top edge; its content keeps clear of the camera cut-out (MainActivity) */
function cutSync(){try{const P=window.Capacitor.Plugins.BgNative;if(P&&P.cut)P.cut().then(r=>document.documentElement.style.setProperty("--cut-top",((r&&+r.top)||0)+"px")).catch(()=>{})}catch(e){}}
addEventListener("resize",()=>{cutSync();setTimeout(cutSync,400)});
addEventListener("load",()=>{if(typeof fullApply==="function")fullApply();setTimeout(cutSync,300)});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&typeof fullApply==="function"&&fullOn())fullApply()});
/* a text box tapped in a panel: once the keyboard is up (the page has shrunk above it, MainActivity), bring the
   box into the middle of what's left */
document.addEventListener("focusin",e=>{const t=e.target;if(!t.matches||!t.matches("input,textarea,select")||t.type==="checkbox")return;
  setTimeout(()=>{try{t.scrollIntoView({block:"center",behavior:"smooth"})}catch(err){}},350)});
/* addresses opened into the app (bgc://localhost/…, mFlow's mflow://localhost/…): Strava's and Spotify's sign-in coming back; the music widget's
   cover or words (…/player) open the full player; its settings' gear by the players (…/players) the favourite players */
try{const A=window.Capacitor.Plugins.App;const back=u=>{if(!u)return;if(/^[a-z]+:\/\/localhost\/players/.test(u)){setTimeout(()=>{if(typeof p1Open==="function")p1Open("players")},300);return}if(/^[a-z]+:\/\/localhost\/player/.test(u)){setTimeout(()=>{if(typeof spOpen==="function"&&!spSheetOpen())spOpen()},300);return}if(/^[a-z]+:\/\/localhost\/spotify/.test(u)){if(typeof spCallback==="function")spCallback(u)}else if(typeof stravaCallback==="function")stravaCallback(u)};
  A.addListener("appUrlOpen",e=>back(e&&e.url));if(typeof A.getLaunchUrl!=="function")throw 0;
  /* the app was closed while Strava asked: it starts again with that address */
  addEventListener("load",()=>A.getLaunchUrl().then(r=>back(r&&r.url)).catch(()=>{}))}catch(e){}
/* every sync (COROS or not) ends with Health Connect */
const sync0=window.p1Sync;window.p1Sync=async q=>{await sync0(q);const m=await hcFill(true);if(m&&!q)toast(m)};
/* after the first seconds: the app's start is busy enough (the page drawn, the player and the widget caught up) */
addEventListener("load",()=>setTimeout(()=>hcFill(),6000));
document.addEventListener("visibilitychange",()=>{if(!document.hidden)hcFill()});
/* the home-screen icon follows the one picked in Settings › Look › App icon (js/p1.js iconApply) */
window.appIcon=id=>{try{window.Capacitor.Plugins.BgNative.icon({id})}catch(e){}};
/* its own panel under Settings › Data sources */
if(window.p1Reg)p1Reg("hc",()=>{const S=p1Sheet("Health Connect","",'<span></span>'),box=document.createElement("div");S.q(".form-body").appendChild(box);
  const draw=async()=>{let s={available:false,granted:0};try{s=await HC.status()}catch(e){}
    const on=hcOn()&&s.granted,about=infoHtml("hc");
    if(on){box.innerHTML=srcHead(BRAND.hc,"Health Connect",SRC_ON(),about)+srcKeys([["data-hcsync",ICON.sync,T("现在读一次","Read now"),1],["data-hc data-hold",ICON.unlink,T("断开","Disconnect")]]);srcBind({q:x=>box.querySelector(x)});
      const hs=box.querySelector("[data-hcsync]");hs.addEventListener("click",()=>waitKey(hs,async()=>{buzz(8);toast(await hcFill(true)||T("没有要补的数据","Nothing to fill in"))}))}
    else box.innerHTML='<p class="calc-msg">'
      +(!s.available?T("这台手机还没有 Health Connect（安卓 14 起是系统自带的，更早的要从应用商店装）。","This phone doesn't have Health Connect yet (built in from Android 14; install it from the store on older phones).")
       :hcOn()&&s.granted?T("已连接。同步时读最近 30 日的体重、步数、活动热量、睡眠时长、静息心率和 HRV，只补高驰和手动没记的天。","Connected. Each sync reads the last 30 days of weight, steps, active calories, sleep, resting HR and HRV, filling only days COROS and you left empty.")
       :T("读手机里的健康数据（体重秤、手环、手机计步写进去的），补高驰没有的天。","Reads the phone's health data (from scales, bands, the phone's step counter) to fill days COROS doesn't have."))+'</p>'
      +(s.available?'<button class="btn'+(hcOn()&&s.granted?' ghost':'')+' wide" type="button" data-hc>'+(hcOn()&&s.granted?T("断开","Disconnect"):T("连接 Health Connect","Connect Health Connect"))+'</button>':'');
    const b=box.querySelector("[data-hc]");if(b)b.addEventListener("click",async()=>{
      if(on){holdDone(b,()=>{try{localStorage.removeItem(HC_K)}catch(e){}toast(T("已断开 Health Connect，读进来的数据都保留","Health Connect disconnected; what it brought in stays"));draw()},T("再点一次断开 Health Connect","Tap again to disconnect Health Connect"));return}
      await waitKey(b,async()=>{
      let g=0;try{g=(await HC.connect()).granted}catch(e){}
      if(!g){toast(T("没有允许读取，Health Connect 没连上","Reading wasn't allowed; Health Connect isn't connected"));return}
      try{localStorage.setItem(HC_K,"1")}catch(e){}draw();const m=await hcFill(true);
      toast(m||T("连上了。没有要补的数据（已有的天不覆盖）","Connected. Nothing to fill in (days you have aren't overwritten)"))})})};
  draw()});
})();
