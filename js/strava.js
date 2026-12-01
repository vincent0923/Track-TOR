/* 薄g · Strava: workouts from Strava count toward the day's burn. The person's own Strava API app (Client ID and
   Secret pasted in Settings › Advanced › Strava, kept only on this phone, never in a progress file); Strava has no
   flow without the secret, and 薄g has no server to keep it. Signing in goes to Strava (the Strava app when it's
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

let waiting=0;
function connect(){if(stravaOn())return;const cid=get(CID),sec=get(SEC);
  if(!cid||!sec){toast(T("先填 Client ID 和 Client Secret","Fill in the Client ID and Client Secret first"));return}
  const st=Math.random().toString(36).slice(2);put(STATE,st);
  const u="https://www.strava.com/oauth/"+(IN_APP?"mobile/":"")+"authorize?"+new URLSearchParams({client_id:cid,redirect_uri:REDIRECT(),response_type:"code",approval_prompt:"auto",scope:"read,activity:read_all",state:st});
  waiting=Date.now();paintWait();
  if(IN_APP)window.Capacitor.Plugins.BgNative.open({url:u});else location.href=u}
/* the connect key while Strava is asking: it can't be pressed again; back in the app without an answer, it comes
   back a few seconds later */
function paintWait(){const b=document.querySelector(".mask [data-svgo]");if(!b)return;const w=waiting&&Date.now()-waiting<120e3&&!stravaOn();
  b.disabled=!!w;b.textContent=w?T("等你在 Strava 里点授权…","Waiting for you to authorize in Strava…"):T("连接 Strava","Connect Strava")}
document.addEventListener("visibilitychange",()=>{if(document.hidden||!waiting)return;setTimeout(()=>{if(waiting&&!stravaOn()){waiting=0;paintWait()}},4000)});
/* back from Strava with ?code=…&scope=…&state=… ; true when the address was Strava's answer */
window.stravaCallback=async url=>{let q;try{q=new URL(url).searchParams}catch(e){return false}
  const st=get(STATE);if(!st||q.get("state")!==st)return false;put(STATE,null);
  if(q.get("error")||!q.get("code")){toast(T("Strava 没有授权","Strava wasn't authorized"));return true}
  if(!/activity:read/.test(q.get("scope")||"")){toast(T("要允许读取运动记录才能同步","Allow reading your activities to sync them"));return true}
  waiting=0;
  try{await token({code:q.get("code"),grant_type:"authorization_code"});
    /* connected: the open panel turns into the connected one, with a little celebration */
    refresh();toast(T("Strava 已连接 ✓ 正在同步…","Strava connected ✓ syncing…"));if(typeof celebrate==="function")celebrate(6,1);if(typeof SFX!=="undefined")SFX.done();
    if(typeof advDone==="function")advDone("strava");const m=await stravaSync();if(m)toast(m);refresh()}
  catch(e){paintWait();toast(T("Strava 没连上：","Strava didn't connect: ")+e.message)}
  return true};
let cur=null;
function refresh(){if(cur&&cur.m.isConnected){cur.m.remove();panel()}}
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
const cp=(k,v)=>'<span class="cprow"><span class="sp"><i>'+k+'</i>'+esc(v)+'</span><button class="mini" type="button" data-cp="'+esc(v)+'" aria-label="'+T("复制","Copy")+'">'+CP_ICON+'</button></span>';
const pf=(id,attrs,v)=>'<span class="pastef"><input id="'+id+'" data-sel autocomplete="off" '+attrs+' value="'+esc(v||"")+'"><button type="button" class="pastebtn" data-paste="'+id+'" aria-label="'+T("粘贴","Paste")+'">'+PASTE_ICON+'</button></span>';
const CP_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
/* a Client ID is digits; a Secret is 40 hex characters: whatever else came along with the copy is dropped */
const clean={svid:v=>(v.match(/\d{3,}/)||[""])[0],svsec:v=>(v.match(/[0-9a-f]{40}/i)||[v.trim()])[0]};
function panel(){const t=tok(),last=+get(LAST)||0;
  const S=cur=p1Sheet("Strava",t
    ?srcHead(BRAND.strava,"Strava",T("已连接","Connected")+(t.who?' · '+esc(t.who):'')+(last?' · '+new Date(last).toLocaleString(LANG==="en"?"en":"zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}):''),
        T("每次同步读最近 60 天的运动，算进每天的消耗：普通运动七折，散步、徒步、瑜伽五折，有功率计的骑行全算。连着高驰时，高驰手表记的运动不重复算。断开（链条）要点两下，Strava 算进来的运动会去掉。","Each sync reads the last 60 days of workouts into each day's burn: workouts at 70%, walks, hikes and yoga at 50%, power-meter rides in full. With COROS linked, workouts a COROS watch recorded aren't counted twice. Disconnecting (the chain) takes two taps and takes Strava's workouts out of the burn."))
      +srcKeys([["data-svsync",ICON.sync,T("现在同步","Sync now"),1],["data-svoff data-hold",ICON.unlink,T("断开","Disconnect")]])
    /* not connected: step by step, for someone who has never seen a developer page */
    :'<ol class="steps">'
      +'<li><b>'+T("打开 Strava 的开发者页面，登录你的 Strava 账号","Open Strava's developer page and sign in to your Strava account")+'</b>'
        +'<button class="btn wide" type="button" data-svweb>'+T("打开 Strava 开发者页面","Open Strava's developer page")+'</button></li>'
      +'<li><b>'+T("照着填这几格，点右边的键复制，再到 Strava 页面里粘贴","Fill in these boxes: copy with the key on the right, paste on the Strava page")+'</b>'
        +cp("Application Name","薄g")+cp("Website","http://localhost")+cp("Authorization Callback Domain","localhost")
        +'<span class="muted">'+T("Category 随便选一个；勾选同意条款，点 Create。Strava 一定要传一张图标：点下面的键把薄g 的图标存进相册，上传时选它。","Pick any Category; tick the agreement and tap Create. Strava insists on an icon: tap below to put bG's icon in your photos and pick it when uploading.")+'</span>'
        +'<button class="btn ghost wide" type="button" data-svicon>'+T("把图标存进相册","Save the icon to photos")+'</button></li>'
      +'<li><b>'+T("把页面上的 Client ID 和 Client Secret 复制过来（Secret 要先点 show 才看得到），点粘贴键","Copy the page's Client ID and Client Secret (tap show to see the Secret), then tap the paste keys")+'</b>'
        +'<label class="flabel">Client ID'+pf("svid",'inputmode="numeric"',get(CID))+'</label>'
        +'<label class="flabel">Client Secret'+pf("svsec",'spellcheck="false"',get(SEC))+'</label></li>'
      +'<li><b>'+T("点连接，在 Strava 里点「授权」","Tap Connect, then Authorize in Strava")+'</b>'
        +'<button class="btn wide" type="button" data-svgo>'+T("连接 Strava","Connect Strava")+'</button></li></ol>'
      +'<p class="calc-msg">'+T("Client ID 和 Secret 只存在这台手机上，不进进度文件。","The Client ID and Secret stay on this phone and never go into a progress file.")+'</p>','<span></span>');
  const on=(sel,f)=>{const b=S.q(sel);if(b)b.addEventListener("click",f)};if(t)srcBind(S);
  const keep=()=>{["svid","svsec"].forEach(id=>{const i=S.q("#"+id);if(i){i.value=clean[id](i.value||"");put(id==="svid"?CID:SEC,i.value||null)}})};
  ["svid","svsec"].forEach(id=>{const i=S.q("#"+id);if(i)i.addEventListener("change",keep)});
  on("[data-svweb]",()=>{buzz(8);const u="https://www.strava.com/settings/api";if(IN_APP)window.Capacitor.Plugins.BgNative.open({url:u,browser:true});else window.open(u,"_blank")});
  S.m.querySelectorAll("[data-cp]").forEach(b=>b.addEventListener("click",async()=>{buzz(8);toast(await clipCopy(b.dataset.cp)?T("已复制：","Copied: ")+b.dataset.cp:T("复制不了，请长按文字复制","Can't copy; long-press the text"))}));
  S.m.querySelectorAll("[data-paste]").forEach(b=>b.addEventListener("click",async()=>{const i=S.q("#"+b.dataset.paste);let v="";try{v=await clipRead()}catch(e){}
    v=clean[b.dataset.paste](String(v||""));if(!v){toast(T("剪贴板里没找到，先到 Strava 页面复制","Nothing usable on the clipboard; copy it on the Strava page first"));i.focus();return}
    i.value=v;keep();buzz(10);toast(T("已粘贴","Pasted"))}));
  on("[data-svgo]",()=>{keep();connect()});paintWait();
  on("[data-svicon]",async()=>{buzz(8);if(IN_APP){try{await window.Capacitor.Plugins.BgNative.saveImage({path:"icon-512.png",name:"bG-icon.png"});toast(T("图标存进相册了（薄g 文件夹）","The icon is in your photos (the 薄g album)"))}catch(e){toast(T("存不了，上传时选相册里任意一张图就行","Couldn't save it; any photo will do when uploading"))}return}
    const a=document.createElement("a");a.href="icon-512.png";a.download="bG-icon.png";document.body.appendChild(a);a.click();a.remove()});
  on("[data-svsync]",async e=>{const b=e.currentTarget;b.disabled=true;b.classList.add("spin");const m=await stravaSync();toast(m);refresh()});
  on("[data-svoff]",e=>holdDone(e.currentTarget,()=>{put(K,null);put(ACTS,null);put(LAST,null);
    Object.values(state.metrics).forEach(m=>{delete m.sv});lsSave();renderAll();toast(T("已断开 Strava","Strava disconnected"));S.close();panel()},T("再点一次断开，Strava 算进来的运动会去掉","Tap again to disconnect; Strava's workouts come out of the burn")))}
if(window.p1Reg)p1Reg("strava",panel);
})();
