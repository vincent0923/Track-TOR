/* A new App, from inside the App (薄gc only; the web version updates itself, js/pwa-update.js). The web copy has app.json:
   {code: build number, ver, size, sha: SHA-256 of the package, url, zh: [what's new], en: [...]}. It is read a few seconds
   after the App opens, when it comes back after an hour, and when the version number is tapped. A higher code than the
   installed one (APP_BUILD, js/p1.js) writes one letter (kind "upd") and puts "Update" beside the version number in
   Settings; tapping either downloads the package (AppUpdatePlugin.kt: it checks the SHA-256 and whose package it is) and
   hands it to the phone's installer, which asks. Kept on this phone only: tracktor-p1-upd, so it also shows offline. */
(function(){
const KEY="tracktor-p1-upd",URL_="https://vincent0923.github.io/Track-TOR/app.json",AGAIN=36e5;
const on=()=>IN_APP&&!MFLOW,plug=()=>window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.AppUpdate;
const good=u=>!!u&&Number.isInteger(u.code)&&u.code>0&&typeof u.ver==="string";
const whole=u=>/^https:\/\//.test(u.url||"")&&/^[0-9a-f]{64}$/.test(u.sha||"");   /* there is a package to fetch */
let U=null,pct=-1,last=0;try{const u=JSON.parse(localStorage.getItem(KEY)||"null");if(good(u))U=u}catch(e){}
const mine=()=>+APP_BUILD||0,fresh=()=>on()&&!!U&&mine()>0&&U.code>mine()&&whole(U);
const word=()=>pct>=0?pct+"%":T("更新","Update");
/* beside the version number in Settings, and the key in the letter */
function paint(){document.querySelectorAll("#sheet [data-upver]").forEach(e=>{e.hidden=!fresh();e.textContent=pct>=0?word():T("可更新","Update")});
  document.querySelectorAll("#sheet [data-upgo]").forEach(e=>{e.textContent=word();e.setAttribute("aria-busy",pct>=0)})}
/* one letter per package; the ones about older packages count as read */
function letter(){if(!fresh())return;const id="upd:"+U.code;
  if(typeof inboxRead==="function")inboxRead(m=>m.k==="upd"&&m.code<U.code);
  inboxAdd({id,k:"upd",code:U.code,ver:U.ver,size:U.size||0,zh:U.zh||[],en:U.en||[]})}
async function check(){if(!on()||navigator.onLine===false)return false;last=Date.now();
  try{const r=await fetch(URL_+"?t="+Date.now(),{cache:"no-store"});if(!r.ok)return false;const u=await r.json();if(!good(u))return false;
    if(!mine())await appBuild();
    U=u;try{localStorage.setItem(KEY,JSON.stringify(u))}catch(e){}
    if(fresh())letter();else if(typeof inboxRead==="function")inboxRead(m=>m.k==="upd"&&m.code<=mine());paint();return true}catch(e){return false}}
let hooked=false;
async function go(){const P=plug();if(!P||pct>=0||!fresh())return;pct=0;paint();
  if(!hooked){hooked=true;P.addListener("progress",e=>{if(pct>=0&&e.pct!==pct){pct=e.pct;paint()}})}
  try{await P.install({url:U.url,sha:U.sha,code:U.code})}
  catch(e){const c=String(e&&e.message||"");toast(c==="bad"?T("安装包不完整，没有安装，请再试一次","The package was incomplete and wasn't installed. Try again"):c==="denied"?T("手机没有允许这个 App 安装更新","The phone doesn't allow this App to install updates"):T("没下载成，请检查网络再试","Couldn't download it. Check the connection and try again"))}
  pct=-1;paint()}
/* the version number: an update waiting is fetched; otherwise it looks for one and says what it found */
async function tapVer(){SFX.tap();if(fresh())return go();const ok=await check();if(fresh())return;toast(ok?T("已经是最新版本","You have the latest version"):T("没连上，稍后再试","Couldn't connect. Try again later"))}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-upgo],button[data-fpsver]");if(!b||!on())return;
  if(b.hasAttribute("data-upgo")){SFX.tap();go()}else waitKey(b,tapVer)});
addEventListener("load",()=>setTimeout(check,5000));
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-last>AGAIN)check()});
window.INBOX_KINDS=window.INBOX_KINDS||{};
const notes=m=>(T("zh","en")==="en"?m.en:m.zh)||[];
window.INBOX_KINDS.upd={icon:()=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>',title:m=>T("新版本 ","New version ")+esc(m.ver)+T(" 可以更新了"," is ready"),
  preview:m=>notes(m)[0]||T("点开更新","Open to update"),
  body:m=>'<div class="setlist"><div class="row"><span class="sp">'+T("新版本","New version")+'</span><b class="n">'+esc(m.ver)+" · "+(+m.code||"")+'</b></div>'
    +'<div class="row"><span class="sp">'+T("现在的版本","Installed")+'</span><b class="n">'+esc(($("#ver")||{}).textContent||"")+(mine()?" · "+mine():"")+'</b></div>'
    +(m.size?'<div class="row"><span class="sp">'+T("大小","Size")+'</span><b class="n">'+(m.size/1e6).toFixed(1)+' MB</b></div>':'')+'</div>'
    +notes(m).map(t=>'<p>'+esc(t)+'</p>').join("")+'<p>'+T("更新不会动你的记录。","Your records stay as they are.")+'</p>'
    +(mine()>=m.code?'<p class="muted">'+T("这一版已经装好了。","This version is installed.")+'</p>':fresh()?'<button class="btn" type="button" data-upgo>'+word()+'</button>':'')};
window.appUpdate={check,fresh,paint};
})();
