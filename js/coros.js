/* ---------- COROS sync ---------- */
let mcp=null, syncing=false, mcpReady=false;
const SYNC_K=LS+"-lastsync";
function lastSync(){try{return localStorage.getItem(SYNC_K)||""}catch(e){return ""}}
/* the interface paints the sync state itself (p1SyncUI) */
function syncUI(){if(typeof p1SyncUI==="function")p1SyncUI()}
function syncMsg(t){if(!window.P1Quiet)toast(t)}
function ymdOffset(days){const d=new Date();d.setDate(d.getDate()+days);return d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())}
/* a reply's text; what is asked and how it is read: js/corosmap.js, js/corosask.js */
function toText(r){let t=typeof r.payload==="string"?r.payload:"";
  if(!t&&r.content)t=r.content.filter(b=>b.type==="text").map(b=>b.text).join("\n");
  if(!t&&r.payload)t=JSON.stringify(r.payload);return t||""}
const ymdOf=d=>d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate());
const askRange=(k,old)=>(from,to)=>corosAsk(k,{from,to,old});
/* one kind of number, saved day by day: kind, its names, days asked for, and save(row). What went wrong goes to syncBad (kind → text);
   nothing back counts as wrong only when this kind did come in during those days, or when it was asked for by itself */
let syncBad={},syncAlone=false;
async function syncKind(k,zh,en,days,save){delete syncBad[k];
  try{const rows=await askRange(k)(ymdOffset(1-days),ymdOffset(0));
    if(!rows.length){const l=series(k).pop();if(syncAlone||l&&dnum(today())-l.x<59)syncBad[k]=T("没有读到"+zh,"No "+en+" came back");return false}
    rows.forEach(save);lsSave();return true}
  catch(e){if(!e||e.code!=="mcp_error")throw e;syncBad[k]=T(zh+"读取失败","Couldn't read "+en);return false}}
/* older history, 60 days per request, going back from the earliest night on record until COROS returns an empty stretch; runs once per kind */
async function backfill(flag,first,fetchRange,saveRow,has){
  let done=false;try{done=localStorage.getItem(LS+flag)==="done"}catch(e){}
  if(done)return null;
  let end=new Date(first?first.date+"T12:00":Date.now());end.setDate(end.getDate()-1);
  let added=0,earliest=null;
  for(let k=0;k<24;k++){
    const start=new Date(end);start.setDate(start.getDate()-59);
    let rows;try{rows=await fetchRange(ymdOf(start),ymdOf(end))}catch(e){break}
    if(!rows.length){try{localStorage.setItem(LS+flag,"done")}catch(e){}break}
    for(const x of rows){if(!has(x)){saveRow(x);added++}}
    if(added)lsSave();
    earliest=rows.map(x=>x.date).sort()[0];
    end=new Date(start);end.setDate(end.getDate()-1);
  }
  return added?{added,earliest}:null;
}
async function syncRhr(){
  /* the first sync asks for 400 days of history, later syncs for the last 60 */
  let first=true;try{first=localStorage.getItem(LS+"-rhrbf2")!=="done"}catch(e){}
  if(await syncKind("rhr","静息心率","resting HR",first?400:60,x=>{const m=state.metrics[x.date];if(!(m&&m.rhr===x.rhr))setMetric(x.date,{rhr:x.rhr})}))try{localStorage.setItem(LS+"-rhrbf2","done")}catch(e){}
}
async function syncHrv(){
  const save=x=>setMetric(x.date,{hrv:x.hrv});
  if(await syncKind("hrv","HRV","HRV",60,save))await backfill("-hrvbf",series("hrv")[0],askRange("hrv",1),save,x=>state.metrics[x.date]&&state.metrics[x.date].hrv!=null);
}
/* sleep scores for the last 60 nights, plus any older history not yet saved */
async function syncSleep(){
  const save=x=>setMetric(x.date,{sleep:x.sleep,sleepH:x.sleepH});
  if(await syncKind("sleep","睡眠","sleep",60,save))await backfill("-sleepbf",series("sleep")[0],askRange("sleep",1),save,x=>state.metrics[x.date]&&state.metrics[x.date].sleep!=null);
}
const BIKE_TYPES = [200,201,202,203,204,205,299], PM_K = LS + "-pm";
/* low-intensity workouts: walk, hike (the same walking under another name; COROS files it with running), yoga, custom
   leisure / other / common (housework is usually logged as custom) */
const LOW_TYPES = [900,104,904,9801,9807,9904,9999];
/* does this ride have power data (a power meter)? asked once per ride, then remembered */
async function rideHasPower(r){
  let pm = {}; try{ pm = JSON.parse(localStorage.getItem(PM_K) || "{}") || {}; }catch(e){}
  if(r.id && r.id in pm) return pm[r.id] === 1;
  let yes = false;
  try{ const [m] = await corosAsk("power",{ id: r.id, sport: r.sport }); yes = !!(m && m.watts > 0); }
  catch(e){ return false; }                  /* unknown: counted like any workout, and asked again next time */
  if(r.id){ pm[r.id] = yes ? 1 : 0; try{ localStorage.setItem(PM_K, JSON.stringify(pm)); }catch(e){} }
  return yes;
}
/* the last 60 days of watch calories and steps, plus how much of each day was logged workouts (ex) and
   rides with a power meter (exP), which the diet page turns into burn */
async function syncCalories(){
  try{
    const rows = {}; delete syncBad.active;
    for(const x of await corosAsk("daily")) rows[x.date] = { active: x.active, steps: x.steps };
    const dates = Object.keys(rows);
    if(!dates.length){ const l = series("active").pop(); if(l && dnum(today()) - l.x < 59) syncBad.active = T("没有读到活动热量","No active calories came back"); return; }
    let split = null;                         /* null = workouts couldn't be read; those days keep their old split */
    try{
      const recs = await corosAsk("sport",{ from: ymdOffset(-59), to: ymdOffset(0) });
      split = {};
      for(const r of recs){
        const s = split[r.date] || (split[r.date] = { ex:0, exP:0, exL:0 });
        s.ex += r.kcal;
        if(BIKE_TYPES.includes(r.sport) && await rideHasPower(r)) s.exP += r.kcal;
        else if(LOW_TYPES.includes(r.sport)) s.exL += r.kcal;
      }
    }catch(e){}
    for(const date of dates){
      const v = rows[date], patch = { active: v.active, steps: v.steps }, old = state.metrics[date];
      /* workouts unreadable this time: an old split no longer matches a changed day total (it would count new
         workouts as everyday movement at full value), so that day falls back to "workouts unknown" (×0.7) */
      const stale = !split && old && old.ex != null && old.active !== v.active;
      if(split){ const s = split[date] || { ex:0, exP:0, exL:0 }; patch.ex = s.ex; patch.exP = s.exP; patch.exL = s.exL; }
      setMetric(date, patch);
      if(stale){ delete state.metrics[date].ex; delete state.metrics[date].exP; delete state.metrics[date].exL; }
    }
    lsSave();
    renderAll();
  }catch(e){ if(!e || e.code !== "mcp_error") throw e; syncBad.active = T("活动热量读取失败","Couldn't read active calories"); }
}
/* the sync key on a chart pulls only that chart's data; true when it came */
const CHART_SYNC={sleep:()=>syncSleep(),hrv:()=>syncHrv(),rhr:()=>syncRhr(),wt:async()=>{delete syncBad.weight;takeWeight((await corosAsk("user"))[0])}};
const sayBad=()=>Object.values(syncBad).join(T("；","; "));
async function syncOne(k){syncing=true;syncAlone=true;syncBad={};syncUI();
  try{await CHART_SYNC[k]();lsSave();renderAll();const bad=sayBad();if(bad)syncMsg(bad);sfx(bad?"syncfail":"syncok");return !bad}
  catch(err){sfx("syncfail");
    if(err&&err.code==="needs_reauth"){syncMsg(T("高驰授权已失效，请重新授权。","COROS authorization expired — please authorize again."));promptCorosToken()}
    else syncMsg(T("同步失败（"+((err&&err.code)||"未知原因")+"），稍后再试。","Sync failed ("+((err&&err.code)||"unknown")+"), try again later."));
    return false}
  finally{syncing=false;syncAlone=false;syncUI()}}
window.syncOne=syncOne;
/* the weight in the COROS profile, logged for today when it changed */
function takeWeight(u){if(!u||!(u.weight>0)){if(syncAlone)syncBad.weight=T("没有读到高驰的体重","No weight came back from COROS");return}
  const w=+u.weight.toFixed(1),td=today(),now=state.metrics[td];
  const prev=Object.values(state.metrics).filter(m=>m.weightC!=null&&m.date<td).sort((a,b)=>a.date<b.date?1:-1)[0];
  if(prev&&prev.weightC===w&&!(now&&now.weightC!=null))return;
  saveMetric(td,{weightC:w})}
async function doSync(){
  syncing=true;syncUI();
  try{
    /* each kind by itself: one that can't be read doesn't keep the others from coming in */
    syncBad={};
    if(syncOn("sleep"))await syncSleep();
    if(syncOn("hrv"))await syncHrv();
    if(syncOn("rhr"))await syncRhr();
    await syncCalories();
    try{
      const [u]=await corosAsk("user");
      if(u&&u.height){state.settings.hC=u.height;if(state.settings.hSrc!=="manual")state.settings.h=u.height;saveSettings()}
      /* birthday and sex only fill empty fields, so anything the user typed stays */
      if(u&&u.birthday&&!state.settings.b)state.settings.b=u.birthday.slice(0,7);
      if(u&&u.gender&&!state.settings.sex)state.settings.sex=u.gender.toLowerCase()==="female"?"f":"m";
      if(u&&(u.birthday||u.gender)){saveSettings();renderAll()}
      if(syncOn("weight"))takeWeight(u);
    }catch(e2){if(!e2||e2.code!=="mcp_error")throw e2;syncBad.weight=T("体重读取失败","Couldn't read weight")}
    lsSave();renderAll();const bad=sayBad();if(bad)syncMsg(bad);sfx("syncok");
    try{const d=new Date();localStorage.setItem(SYNC_K,today()+" "+pad(d.getHours())+":"+pad(d.getMinutes()))}catch(e){}
  }catch(e){
    sfx("syncfail");
    const c=e&&e.code;
    if(c==="needs_reauth"){
      /* 令牌失效或还没连接：打开连接弹窗重新授权 */
      syncMsg(T("高驰授权已失效，请重新授权。","COROS authorization expired — please authorize again."));
      promptCorosToken();
    }
    else if(c==="mcp_error")syncMsg(T("COROS 返回错误：","COROS error: ")+(e.message||T("未知原因","unknown")));
    else syncMsg(T("同步失败（"+(c||"未知原因")+"），稍后再试。","Sync failed ("+(c||"unknown")+"), try again later."));
  }finally{syncing=false;syncUI()}
}
/* 有令牌就算已连接，不因断网或令牌到期打扰用户；剩余不足 15 日就提前续期，经常打开就一直不用重新授权 */
const COROS_RENEW_WITHIN = 15*864e2;
async function connectMcp(){
  const tk = readCorosToken();
  if(!tk || !tk.access_token){ mcp=null;mcpReady=false;syncUI();return; }
  mcpReady=true;
  mcp={ callTool: (srv, tool, args) => callCorosDirectBrowser(tool, args) };
  syncUI();
  if(!tk.expires_at_epoch || tk.expires_at_epoch - Date.now()/1000 < COROS_RENEW_WITHIN) await refreshCorosToken(tk);
}

/* ---------- COROS 连接：纯前端 PKCE 授权 ---------- */
function readCorosToken(){
  try{ return JSON.parse(localStorage.getItem("tracktor-coros-token") || "null"); }catch(e){ return null; }
}

/* --- 登出高驰：两步确认。可选清掉同步来的数据，手动记录（引体、手动体重、腰围、饮食）都保留 --- */
function corosLogout(wipe){
  try{ localStorage.removeItem("tracktor-coros-token"); sessionStorage.removeItem("tracktor-coros-pending"); }catch(e){}
  if(wipe){
    const SYNCED=["weightC","sleep","sleepH","hrv","rhr","active","steps","ex","exP","exL"];
    for(const [d,m] of Object.entries(state.metrics)){
      SYNCED.forEach(k=>delete m[k]);
      if(Object.keys(m).every(k=>k==="date"||m[k]==null))delete state.metrics[d];
    }
    const st=state.settings; st.hC=null; if(st.hSrc!=="manual")st.h=null;
    /* next login backfills history again */
    ["-hrvbf","-sleepbf","-rhrbf2","-lastsync"].forEach(k=>{try{localStorage.removeItem(LS+k)}catch(e){}});
    lsSave(); renderAll();
  }
  mcp=null; mcpReady=false; syncUI();
  toast(wipe?T("已登出高驰，同步的数据已清除","Logged out of COROS; synced data deleted"):T("已登出高驰，数据都保留","Logged out of COROS; all data kept"));
}
/* --- 纯前端 PKCE 授权流程 --- */
const COROS_REGIONS = { cn:"https://mcpcn.coros.com", eu:"https://mcpeu.coros.com", us:"https://mcpus.coros.com" };
const COROS_REGION_K = "tracktor-coros-region";
/* 优先用已选区域，其次已存令牌的区域，最后按时区猜一个默认值 */
function corosRegion(){
  let saved = null;
  try{ saved = localStorage.getItem(COROS_REGION_K); }catch(e){}
  if(COROS_REGIONS[saved]) return saved;
  const tk = readCorosToken();
  const fromToken = tk && Object.keys(COROS_REGIONS).find(k=>COROS_REGIONS[k]===tk.issuer);
  if(fromToken) return fromToken;
  let tz = "";
  try{ tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; }catch(e){}
  if(tz==="Asia/Shanghai"||tz==="Asia/Urumqi") return "cn";
  if(tz.startsWith("Europe/")) return "eu";
  return "us";
}
function corosIssuer(){ return COROS_REGIONS[corosRegion()]; }
const COROS_REDIRECT = "https://vincent0923.github.io/Track-TOR/";
const COROS_SCOPE = "openid offline_access mcp.tools";

function _b64url(buf){ let s=""; for(let i=0;i<buf.length;i++) s+=String.fromCharCode(buf[i]); return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); }
function _randBytes(n){ const a=new Uint8Array(n); (crypto.getRandomValues ? crypto.getRandomValues(a) : a.forEach((_,i)=>a[i]=Math.floor(Math.random()*256))); return a; }
function _pkceVerifier(){ return _b64url(_randBytes(32)); }
async function _pkceChallenge(v){ const d=new TextEncoder().encode(v); const h=await crypto.subtle.digest("SHA-256", d); return _b64url(new Uint8Array(h)); }

async function _corosPost(url, body, headers){
  const h = Object.assign({"Content-Type":"application/json"}, headers||{});
  const r = await fetch(url, { method:"POST", headers:h, body: JSON.stringify(body||{}) });
  const txt = await r.text();
  let j = {}; try{ j = JSON.parse(txt); }catch(e){}
  if(!r.ok) throw new Error(j.error || j.message || ("HTTP "+r.status));
  return j;
}

/* 动态注册公开客户端（无 secret） */
async function corosRegisterClient(){
  const j = await _corosPost(corosIssuer() + "/connect/register", {
    client_name: "Track-TOR Web",
    redirect_uris: [COROS_REDIRECT],
    grant_types: ["authorization_code","refresh_token"],
    response_types: ["code"],
    scope: COROS_SCOPE,
    token_endpoint_auth_method: "none"
  });
  if(!j.client_id) throw new Error("register missing client_id");
  return j.client_id;
}

/* 创建 CLI 登录会话 */
async function corosCreateSession(clientId){
  return await _corosPost(corosIssuer() + "/api/v1/cli/login-sessions", { clientId });
}

/* 轮询 claim 会话状态，返回 {status, loginTicket?, ...} */
async function corosClaim(sessionId, pollToken){
  const r = await fetch(corosIssuer() + "/api/v1/cli/login-sessions/" + encodeURIComponent(sessionId) + "/claim", {
    method:"POST",
    headers:{ "Content-Type":"application/json", "X-Poll-Token": pollToken }
  });
  const txt = await r.text();
  let j = {}; try{ j = JSON.parse(txt); }catch(e){}
  if(!r.ok) throw new Error(j.error || ("HTTP "+r.status));
  return j;
}

/* 用授权码换 token（PKCE） */
async function corosExchangeCode(issuer, clientId, code, verifier){
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: clientId,
    code: code,
    redirect_uri: COROS_REDIRECT,
    code_verifier: verifier
  });
  const r = await fetch(issuer + "/oauth2/token", {
    method:"POST",
    headers:{ "Content-Type":"application/x-www-form-urlencoded" },
    body: body.toString()
  });
  const txt = await r.text();
  let j = {}; try{ j = JSON.parse(txt); }catch(e){}
  if(!r.ok) throw new Error(j.error_description || j.error || ("HTTP "+r.status));
  return j;
}

function promptCorosToken(){
  const mask = document.createElement("div");
  mask.className = "mask";
  mask.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${T("连接高驰","Connect COROS")}" style="max-width:480px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <b style="font-size:17px">${T("连接高驰","Connect COROS")}</b>
      <button type="button" data-close class="mini" aria-label="${T("关闭","Close")}">${CLOSE_ICON}</button>
    </div>
    <p class="sub" style="margin:0 0 12px">${T(
      "同步健康数据需要先连接你的高驰账号。",
      "Connect your COROS account to sync health data."
    )}</p>

    <div id="corosAuthBox">
      <div class="field" style="margin-bottom:10px"><label for="corosRegionSel">${T("高驰账号所在区域","COROS account region")}</label>
        <select id="corosRegionSel" style="width:100%;font:inherit;font-size:17px;padding:8px 10px;border:1px solid var(--line);border-radius:9px;background:var(--sunk);color:var(--ink)">
          <option value="cn">${T("中国大陆","Mainland China")}</option>
          <option value="eu">${T("欧洲","Europe")}</option>
          <option value="us">${T("美国及其他地区","US & other regions")}</option>
        </select>
      </div>
      <button id="corosAuthBtn" type="button" class="btn" style="width:100%;background:var(--push);font-size:15px;padding:12px">${T("授权登录高驰账号","Authorize COROS account")}</button>
      <p class="note" style="margin:10px 0 0">${T("授权失败的话，稍等一分钟再试，或换个区域。请不要连续点，太频繁会被高驰暂时拒绝。","If authorization fails, wait a minute and try again, or pick another region. Please don't tap repeatedly; COROS temporarily refuses rapid attempts.")}</p>
      <p class="note" id="corosAuthMsg" style="margin:6px 0 0;min-height:16px"></p>
    </div>

  </div>`;
  document.body.appendChild(mask);
  const regionSel = mask.querySelector("#corosRegionSel");
  regionSel.value = corosRegion();
  regionSel.addEventListener("change", ()=>{ try{ localStorage.setItem(COROS_REGION_K, regionSel.value); }catch(e){} });
  const regionIssuer = ()=>COROS_REGIONS[regionSel.value];
  const close = ()=>{ mask.remove(); };
  sheetPull(mask, close);
  mask.addEventListener("click", e=>{ if(e.target===mask) close(); });

  /* 自动授权主流程 */
  mask.querySelector("#corosAuthBtn").addEventListener("click", async ()=>{
    const btn = mask.querySelector("#corosAuthBtn");
    const msgEl = mask.querySelector("#corosAuthMsg");
    btn.disabled = true;
    regionSel.disabled = true;
    btn.classList.add("busy");
    msgEl.textContent = "";
    try{
      /* 整个授权过程固定用这个区域 */
      try{ localStorage.setItem(COROS_REGION_K, regionSel.value); }catch(e){}
      const issuer = regionIssuer();
      /* 1. 注册 client + 生成 PKCE */
      const verifier = _pkceVerifier();
      const clientId = await corosRegisterClient();
      const session = await corosCreateSession(clientId);
      const loginUrl = session.loginUrl || session.login_url;
      const sessionId = session.sessionId || session.session_id;
      const pollToken = session.pollToken || session.poll_token;
      if(!loginUrl || !sessionId || !pollToken) throw new Error("session missing fields");

      /* 保存授权上下文（供页面刷新后从 URL code 恢复） */
      try{
        sessionStorage.setItem("tracktor-coros-pending", JSON.stringify({ clientId, verifier, sessionId, pollToken, ts: Date.now() }));
      }catch(e){}

      /* 2. 打开登录链接 */
      
      msgEl.textContent = IN_APP?T("登录并授权后回到薄g，会自动连接。","Log in and authorize, then come back to bG; it connects by itself."):T("新窗口已打开，请登录并授权。完成后会自动连接。","A new window opened — log in and authorize. It will auto-connect.");
      const loginWin = window.open(loginUrl, "_blank");

      /* 3. 轮询 claim，直到 authorized */
      let ticket = null;
      for(let i=0;i<100;i++){   /* 最多约 5 分钟 */
        await new Promise(r=>setTimeout(r, 3000));
        const res = await corosClaim(sessionId, pollToken);
        const st = String(res.status || "").toLowerCase();
        if(st === "authorized"){
          ticket = res.loginTicket || res.login_ticket;
          break;
        }
        if(st && st !== "pending") throw new Error("session status: " + st);
      }
      if(!ticket) throw new Error("authorization timeout");
      /* 高驰登录页不会自己跳回来；授权成功后替用户关掉它 */
      try{ if(loginWin && !loginWin.closed) loginWin.close(); }catch(e){}

      /* 4. 拿 loginTicket 访问 authorize_url 换 code：直接让用户跳转（会回到本页带 code） */
      const challenge = await _pkceChallenge(verifier);
      const state = _pkceVerifier();
      const authUrl = issuer + "/oauth2/authorize?" + new URLSearchParams({
        response_type: "code",
        client_id: clientId,
        redirect_uri: COROS_REDIRECT,
        scope: COROS_SCOPE,
        code_challenge: challenge,
        code_challenge_method: "S256",
        resource: issuer + "/mcp",
        state: state,
        login_ticket: ticket
      }).toString();
      sessionStorage.setItem("tracktor-coros-pending", JSON.stringify({ issuer, clientId, verifier, state, ts: Date.now() }));
      /* in the app the redirect would leave for the browser: read where it points natively and come back to this
         page with its code, the same way the web version arrives back */
      if(IN_APP){const r=await window.Capacitor.Plugins.BgNative.location({url:authUrl});
        if(!r.location)throw new Error("no redirect ("+r.status+")");
        window.location.replace(window.location.pathname+new URL(r.location,issuer).search);return}
      window.location.href = authUrl;

    }catch(e){
      btn.disabled = false;
      regionSel.disabled = false;
      btn.classList.remove("busy");
      msgEl.textContent = T("授权失败：","Authorization failed: ") + (e.message || e) + T("。稍等一分钟再试，或换个区域。",". Wait a minute and retry, or try another region.");
      syncMsg(T("授权失败。稍等一分钟再试，或换个区域。","Authorization failed. Wait a minute and retry, or try another region."));
    }
  });

}

/* 页面加载时：检测 URL 是否带回授权 code（从高驰跳转回来） */
async function handleCorosCallback(){
  try{
    const q = new URLSearchParams(window.location.search);
    const code = q.get("code");
    /* 高驰拒绝授权时带 error 回来，以前会被静默忽略 */
    const err = q.get("error");
    if(!code && err && sessionStorage.getItem("tracktor-coros-pending")){
      sessionStorage.removeItem("tracktor-coros-pending");
      if(window.history && window.history.replaceState) window.history.replaceState({}, "", window.location.pathname);
      syncMsg(T("高驰授权没有完成：","COROS authorization didn't finish: ") + (q.get("error_description") || err) + T("。稍等一分钟再试，或换个区域。",". Wait a minute and retry, or try another region."));
      return false;
    }
    if(!code) return false;
    const st = q.get("state");
    const pend = JSON.parse(sessionStorage.getItem("tracktor-coros-pending") || "null");
    if(!pend || !pend.verifier || !pend.clientId) return false;
    if(pend.state && st && st !== pend.state) return false;
    /* 换 token */
    
    const issuer = pend.issuer || corosIssuer();
    const tkResp = await corosExchangeCode(issuer, pend.clientId, code, pend.verifier);
    const tk = {
      access_token: tkResp.access_token,
      refresh_token: tkResp.refresh_token,
      token_type: tkResp.token_type || "Bearer",
      expires_in: tkResp.expires_in,
      obtained_at_epoch: Math.floor(Date.now()/1000),
      expires_at_epoch: Math.floor(Date.now()/1000) + (tkResp.expires_in||3600),
      client_id: pend.clientId,
      issuer
    };
    if(!tk.access_token || !tk.refresh_token) throw new Error("token response missing fields");
    localStorage.setItem("tracktor-coros-token", JSON.stringify(tk));
    sessionStorage.removeItem("tracktor-coros-pending");
    /* 清掉 URL 里的 code/state，避免刷新重复换码 */
    if(window.history && window.history.replaceState){
      window.history.replaceState({}, "", window.location.pathname);
    }
    await connectMcp();
    if(mcpReady){
      okTick();
      p1Sync();
    }
    return true;
  }catch(e){
    syncMsg(T("获取令牌失败：","Token fetch failed: ") + (e.message||e));
    return false;
  }
}

/* ---------- talking to COROS: token refresh, one MCP tool call, and the daily-health reply ---------- */
function parseMcpResponseText(ct, raw){
  if(!raw || !raw.trim()) return {};
  if(ct && ct.toLowerCase().includes("text/event-stream")){
    const payloads = [];
    let cur = [];
    for(const line of raw.split(/\r?\n/)){
      if(!line.trim()){
        if(cur.length){ payloads.push(cur.join("\n")); cur = []; }
        continue;
      }
      if(line.startsWith("data:")) cur.push(line.slice(5).trimStart());
    }
    if(cur.length) payloads.push(cur.join("\n"));
    return payloads.length ? JSON.parse(payloads[payloads.length - 1]) : {};
  }
  return JSON.parse(raw);
}

/* 用 refresh_token 换新令牌。失败时保留现有令牌，下次再试 */
async function refreshCorosToken(tk){
  if(!tk || !tk.refresh_token) return false;
  try{
    const issuer = (tk.issuer || "https://mcpus.coros.com").replace(/\/+$/, "");
    const r = await fetch(issuer + "/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "refresh_token", client_id: tk.client_id || "", refresh_token: tk.refresh_token }).toString()
    });
    if(!r.ok) return false;
    const j = await r.json();
    if(!j.access_token) return false;
    tk.access_token = j.access_token;
    if(j.refresh_token) tk.refresh_token = j.refresh_token;
    if(j.expires_in) tk.expires_at_epoch = Math.floor(Date.now()/1000) + Number(j.expires_in);
    localStorage.setItem("tracktor-coros-token", JSON.stringify(tk));
    return true;
  }catch(e){ return false; }
}

async function callCorosDirectBrowser(toolName, args){
  let tk = null;
  try{ tk = JSON.parse(localStorage.getItem("tracktor-coros-token") || "null"); }catch(e){}
  if(!tk || !tk.access_token){
    const err = new Error("needs_reauth"); err.code = "needs_reauth"; throw err;
  }
  const issuer = (tk.issuer || "https://mcpus.coros.com").replace(/\/+$/, "");
  if(tk.expires_at_epoch && Date.now()/1000 >= tk.expires_at_epoch - 60) await refreshCorosToken(tk);
  const send = async () => {
    const headers = {
      "Authorization": (tk.token_type || "Bearer") + " " + tk.access_token,
      "Content-Type": "application/json",
      "Accept": "application/json, text/event-stream"
    };
    await fetch(issuer + "/mcp", {
      method: "POST",
      headers,
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "COROS MCP Gateway CLI", version: "1.0.0" } }
      })
    });
    return fetch(issuer + "/mcp", {
      method: "POST",
      headers,
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/call",
        params: { name: toolName, arguments: args || {} }
      })
    });
  };
  let callResp = await send();
  /* 令牌被拒就先自动续期再试一次，续期也失败才需要用户重新授权 */
  if(callResp.status === 401 && await refreshCorosToken(tk)) callResp = await send();
  const raw = await callResp.text();
  if(callResp.status === 401){
    const err = new Error("needs_reauth"); err.code = "needs_reauth"; throw err;
  }
  const rpc = parseMcpResponseText(callResp.headers.get("content-type") || "", raw);
  /* a query COROS no longer has may come back as a "result" marked isError */
  if(!callResp.ok || rpc.error || !rpc.result || rpc.result.isError){
    const err = new Error((rpc.error && rpc.error.message) || (rpc.result && toText(rpc.result)) || "mcp call failed");
    err.code = "mcp_error";
    throw err;
  }
  return rpc.result;
}

