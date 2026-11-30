/* 博G · Strava: workouts from Strava count toward the day's burn. The person's own Strava API app (Client ID and
   Secret pasted in Settings › Advanced › Strava, kept only on this phone, never in a progress file); Strava has no
   flow without the secret, and 博G has no server to keep it. Signing in goes to Strava (the Strava app when it's
   installed) and comes back to bgc://localhost/strava in the app (js/app.js), or to this page on the web.
   Each workout of the last 60 days is read once (its calories, its sport, whether a power meter recorded it, the
   device), kept in tracktor-strava-acts, and summed per day into metrics[date].sv = {k, p, l}: all kcal, of which
   power-meter rides and low-intensity ones (walks, hikes, yoga). With COROS linked, workouts a COROS watch recorded
   are skipped: COROS already counts them. js/diet.js adds sv on top of the watch's own day (activeOf, watchBurn). */
(function(){
const K=LS+"-strava",CID=K+"-cid",SEC=K+"-sec",ACTS=K+"-acts",LAST=K+"-last",STATE=K+"-state",DAYS=60,PER_SYNC=40;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
const tok=()=>{try{return JSON.parse(get(K)||"null")}catch(e){return null}};
const REDIRECT=()=>IN_APP?"bgc://localhost/strava":location.origin+location.pathname;
const LOW=["Walk","Hike","Yoga","Pilates"],RIDE=["Ride","VirtualRide","GravelRide","MountainBikeRide","EBikeRide","EMountainBikeRide","Velomobile","Handcycle"];
window.stravaOn=()=>!!tok();

async function token(body){
  const r=await fetch("https://www.strava.com/oauth/token",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(Object.assign({client_id:get(CID),client_secret:get(SEC)},body))});
  const j=await r.json().catch(()=>({}));if(!r.ok||!j.access_token)throw new Error(j.message||("HTTP "+r.status));
  const old=tok()||{},who=j.athlete?[j.athlete.firstname,j.athlete.lastname].filter(Boolean).join(" "):old.who;
  put(K,JSON.stringify({a:j.access_token,r:j.refresh_token,e:j.expires_at,who}))}
async function access(){const t=tok();if(!t)throw new Error(T("还没连 Strava","Strava isn't connected"));
  if(t.e*1000>Date.now()+120e3)return t.a;await token({grant_type:"refresh_token",refresh_token:t.r});return tok().a}
async function api(path){
  const r=await fetch("https://www.strava.com/api/v3/"+path,{headers:{authorization:"Bearer "+await access()}});
  if(r.status===401){put(K,null);throw new Error(T("授权失效了，请重新连接","sign-in expired; connect again"))}
  if(r.status===429)throw new Error(T("Strava 限流了，过一刻钟再同步","Strava is rate limiting; sync again in a quarter of an hour"));
  if(!r.ok)throw new Error("HTTP "+r.status);return r.json()}

function connect(){const cid=get(CID),sec=get(SEC);
  if(!cid||!sec){toast(T("先填 Client ID 和 Client Secret","Fill in the Client ID and Client Secret first"));return}
  const st=Math.random().toString(36).slice(2);put(STATE,st);
  const u="https://www.strava.com/oauth/"+(IN_APP?"mobile/":"")+"authorize?"+new URLSearchParams({client_id:cid,redirect_uri:REDIRECT(),response_type:"code",approval_prompt:"auto",scope:"read,activity:read_all",state:st});
  if(IN_APP)window.Capacitor.Plugins.BgNative.open({url:u});else location.href=u}
/* back from Strava with ?code=…&scope=…&state=… ; true when the address was Strava's answer */
window.stravaCallback=async url=>{let q;try{q=new URL(url).searchParams}catch(e){return false}
  const st=get(STATE);if(!st||q.get("state")!==st)return false;put(STATE,null);
  if(q.get("error")||!q.get("code")){toast(T("Strava 没有授权","Strava wasn't authorized"));return true}
  if(!/activity:read/.test(q.get("scope")||"")){toast(T("要允许读取运动记录才能同步","Allow reading your activities to sync them"));return true}
  try{await token({code:q.get("code"),grant_type:"authorization_code"});toast(T("Strava 已连接，正在同步…","Strava connected, syncing…"));
    if(typeof advDone==="function")advDone("strava");const m=await stravaSync();if(m)toast(m)}
  catch(e){toast(T("Strava 没连上：","Strava didn't connect: ")+e.message)}
  return true};
if(!IN_APP)addEventListener("load",()=>{if(/[?&]state=/.test(location.search)&&get(STATE))
  stravaCallback(location.href).then(h=>{if(h&&history.replaceState)history.replaceState({},"",location.pathname)})});

let busy=false;
window.stravaSync=async()=>{if(!stravaOn()||busy)return "";busy=true;
  try{const after=Math.floor(Date.now()/1000)-DAYS*86400;let list=[];
    for(let p=1;p<=5;p++){const a=await api("athlete/activities?per_page=100&page="+p+"&after="+after);list=list.concat(a);if(a.length<100)break}
    let acts={};try{acts=JSON.parse(get(ACTS)||"{}")||{}}catch(e){}
    const keep={};let fetched=0,left=0;
    for(const a of list){const id=String(a.id);if(acts[id]){keep[id]=acts[id];continue}
      if(fetched>=PER_SYNC){left++;continue}
      const x=await api("activities/"+id);fetched++;
      const t=x.sport_type||x.type||"",k=Math.round(+x.calories||+x.kilojoules||0);
      keep[id]={d:String(x.start_date_local||"").slice(0,10),k,p:RIDE.includes(t)&&x.device_watts?1:0,l:LOW.includes(t)?1:0,dev:String(x.device_name||"")}}
    put(ACTS,JSON.stringify(keep));
    const coros=!!get(LS+"-coros-token"),per={};
    Object.values(keep).forEach(v=>{if(!v.d||!v.k||(coros&&/coros/i.test(v.dev)))return;const s=per[v.d]||(per[v.d]={k:0,p:0,l:0});s.k+=v.k;if(v.p)s.p+=v.k;else if(v.l)s.l+=v.k});
    const from=ymdOffset(-DAYS+1);
    Object.entries(state.metrics).forEach(([d,m])=>{if(d>=from&&m.sv&&!per[d])delete m.sv});
    Object.entries(per).forEach(([d,s])=>setMetric(d,{sv:s}));
    put(LAST,String(Date.now()));lsSave();if(typeof renderAll==="function")renderAll();
    const n=Object.keys(per).length;
    return T("Strava：","Strava: ")+(n?T(n+" 天有运动",n+(n>1?" days":" day")+" with workouts"):T("没有要算的运动","no workouts to count"))+(left?T("，还有 "+left+" 个下次同步",", "+left+" more next sync"):"")}
  catch(e){return T("Strava 没同步成：","Strava didn't sync: ")+e.message}
  finally{busy=false}};
/* quietly, at most once an hour, a few seconds after opening */
addEventListener("load",()=>setTimeout(()=>{if(stravaOn()&&Date.now()-(+get(LAST)||0)>3600e3)stravaSync()},4000));

/* Settings › Advanced › Strava */
function panel(){const t=tok(),last=+get(LAST)||0;
  const S=p1Sheet("Strava",t
    ?'<p class="calc-msg">'+T("已连接","Connected")+(t.who?' · '+esc(t.who):'')+(last?T(" · 上次同步 "," · last synced ")+new Date(last).toLocaleString(LANG==="en"?"en":"zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}):'')+'</p>'
      +'<p class="calc-msg">'+T("每次同步读最近 60 天的运动，算进每天的消耗：普通运动七折，散步、徒步、瑜伽五折，有功率计的骑行全算。连着高驰时，高驰手表记的运动不重复算。","Each sync reads the last 60 days of workouts into each day's burn: workouts at 70%, walks, hikes and yoga at 50%, power-meter rides in full. With COROS linked, workouts a COROS watch recorded aren't counted twice.")+'</p>'
      +'<div class="row" style="gap:10px"><button class="btn ghost" type="button" data-svoff style="flex:1">'+T("断开","Disconnect")+'</button><button class="btn" type="button" data-svsync style="flex:1">'+T("现在同步","Sync now")+'</button></div>'
    :'<p class="calc-msg">'+T("在 strava.com/settings/api 建一个自己的应用，Authorization Callback Domain 填 localhost，再把它的 Client ID 和 Client Secret 粘贴到这里。只存在这台手机上，不进进度文件。","Create your own app at strava.com/settings/api with localhost as its Authorization Callback Domain, then paste its Client ID and Client Secret here. They stay on this phone and never go into a progress file.")+'</p>'
      +'<label class="flabel">Client ID<input id="svid" inputmode="numeric" autocomplete="off" value="'+esc(get(CID)||"")+'"></label>'
      +'<label class="flabel">Client Secret<input id="svsec" type="password" autocomplete="off" spellcheck="false" value="'+esc(get(SEC)||"")+'"></label>'
      +'<button class="btn wide" type="button" data-svgo>'+T("连接 Strava","Connect Strava")+'</button>','<span></span>');
  const on=(sel,f)=>{const b=S.q(sel);if(b)b.addEventListener("click",f)};
  on("[data-svgo]",()=>{put(CID,(S.q("#svid").value||"").trim()||null);put(SEC,(S.q("#svsec").value||"").trim()||null);connect()});
  on("[data-svsync]",async e=>{const b=e.currentTarget;b.disabled=true;const m=await stravaSync();b.disabled=false;toast(m);S.close();panel()});
  on("[data-svoff]",e=>armTap(e.currentTarget,()=>{put(K,null);put(ACTS,null);put(LAST,null);
    Object.values(state.metrics).forEach(m=>{delete m.sv});lsSave();renderAll();toast(T("已断开 Strava","Strava disconnected"));S.close();panel()},T("再点一次断开，Strava 算进来的运动会去掉","Tap again to disconnect; Strava's workouts come out of the burn")))}
if(window.p1Reg)p1Reg("strava",panel);
})();
