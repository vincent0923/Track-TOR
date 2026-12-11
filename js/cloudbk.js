/* 薄g · cloud backup: the archive (js/archive.js) kept in the person's own Google Drive or Firebase, never on a
   server of ours. Settings › Backup lists both; each panel walks through setting it up with links and copy / paste
   keys, then backs up by itself and restores the latest copy.
   Google Drive: in the app, the phone's own Google sign-in (GDrivePlugin.kt hands over a token for drive.file: only
   the files this app made); on the web, a small Apps Script the person deploys as their own web app (script copied
   from here, with a random key in it that only this phone knows). Either way one file a day in the Drive folder
   「薄g 备份」, the latest 30.
   Firebase: the person's own Realtime Database, a six-digit code and a few lines of rules pasted once (FB_RULES). The
   code, stretched slowly (PBKDF2), gives a 64-letter drawer name and the key that locks the archive on the phone
   (AES-GCM), so the database only ever holds scrambled copies, and the same code finds and opens them on any phone;
   the rules let anyone in only by a full drawer name, never list the drawers. One copy a day under /bg/<drawer>/<yyyymmdd>,
   the latest 30. Set up before this, with the database secret: copies under /bg/<yyyymmdd>, as plain text.
   The address, key and secret stay on this phone (tracktor-cloud), never in the archive. A backup goes up a few
   seconds after the app opens, when it goes to the background and every 10 minutes while open, only when the
   records changed since the last one. A good backup counts as backing up (markBackedUp), so the 5-day reminder
   stays away while it works and comes back when it doesn't. */
(function(){
const K=LS+"-cloud",KEEP=30;
const cfg=()=>{try{return JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(e){return {}}};
const save=c=>{try{localStorage.setItem(K,JSON.stringify(c))}catch(e){}};
const on=k=>{const c=cfg()[k];return !!(c&&c.ok)};
window.cloudOn=()=>on("gd")||on("fb");
const ymd=()=>today().replace(/-/g,"");
const d10=d=>d.slice(0,4)+"-"+d.slice(4,6)+"-"+d.slice(6,8);
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))|0;return (h>>>0).toString(36)+"."+s.length.toString(36)};
const rand=()=>{const a=new Uint8Array(18);crypto.getRandomValues(a);return Array.from(a,b=>"abcdefghijklmnopqrstuvwxyz0123456789"[b%36]).join("")};
async function http(url,method,body){const r=await fetch(url,{method:method||"GET",body,cache:"no-store",redirect:"follow"});return {status:r.status,text:await r.text()}}
const mark=svg=>'<img class="brand" alt="" src="data:image/svg+xml,'+encodeURIComponent(svg)+'">';
const DOWN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5a4 4 0 0 1 .5 7.97"/><path d="M12 12v8M9 17l3 3 3-3"/></svg>';

/* the Apps Script the person deploys: answers only with this phone's key */
const SCRIPT=key=>`// 薄g 备份 · bG backup
const KEY="${key}",DIR="薄g 备份",KEEP=${KEEP};
function dir(){const i=DriveApp.getFoldersByName(DIR);return i.hasNext()?i.next():DriveApp.createFolder(DIR)}
function files(){const a=[],i=dir().getFiles();while(i.hasNext())a.push(i.next());return a.sort((x,y)=>x.getName()<y.getName()?1:-1)}
function out(t){return ContentService.createTextOutput(t)}
function doGet(e){if(e.parameter.k!==KEY)return out("no");if(e.parameter.ping)return out("bg-ok");const f=files()[0];return out(f?f.getBlob().getDataAsString("UTF-8"):"")}
function doPost(e){if(e.parameter.k!==KEY)return out("no");const n="薄g-"+String(e.parameter.d||"").replace(/\\D/g,"").slice(0,8)+".csv",d=dir(),o=d.getFilesByName(n);
  while(o.hasNext())o.next().setTrashed(true);d.createFile(n,e.postData.contents,MimeType.CSV);files().slice(KEEP).forEach(f=>f.setTrashed(true));return out("bg-ok")}
`;
const FB_RULES=JSON.stringify({rules:{bg:{"$k":{".read":"$k.length === 64",".write":"$k.length === 64"}}}},null,2);
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),unb64=t=>Uint8Array.from(atob(t),ch=>ch.charCodeAt(0));
const FBK=new Map();
async function fbLock(c){const id=c.url+"|"+c.pin;if(FBK.has(id))return FBK.get(id);const enc=new TextEncoder();
  const base=await crypto.subtle.importKey("raw",enc.encode(c.pin),"PBKDF2",false,["deriveBits"]);
  const bits=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",salt:enc.encode("bG backup|"+c.url.replace(/^https:\/\//,"").split("/")[0]),iterations:100000,hash:"SHA-256"},base,512));
  const o={name:Array.from(bits.slice(0,32),x=>x.toString(16).padStart(2,"0")).join(""),key:await crypto.subtle.importKey("raw",bits.slice(32),"AES-GCM",false,["encrypt","decrypt"])};
  FBK.set(id,o);return o}
const fbRoot=c=>c.url.replace(/\/+$/,"")+"/bg";
async function fbBaseOf(c){return c.pin?fbRoot(c)+"/"+(await fbLock(c)).name:fbRoot(c)}
const fbAuth=c=>c.pin?"":"auth="+encodeURIComponent(c.sec);
async function fbSeal(c,csv){if(!c.pin)return JSON.stringify(csv);const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},(await fbLock(c)).key,new TextEncoder().encode(csv));return JSON.stringify({v:1,iv:b64(iv),ct:b64(ct)})}
async function fbOpen(c,v){if(!v)return "";if(typeof v==="string")return v;
  const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(v.iv)},(await fbLock(c)).key,unb64(v.ct));return new TextDecoder().decode(pt)}
async function fbKeys(c){const r=await http((await fbBaseOf(c))+".json?shallow=true&"+fbAuth(c));if(r.status!==200)throw new Error("HTTP "+r.status);return Object.keys(JSON.parse(r.text)||{}).filter(x=>/^\d{8}$/.test(x)).sort()}
/* Google Drive through the app's sign-in: the Drive API with a token the phone hands over (silent: no screen, for
   the backups that run by themselves) */
const GDN=()=>IN_APP&&window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.GDrive;
const DIR="薄g 备份",DAPI="https://www.googleapis.com/drive/v3/files",UAPI="https://www.googleapis.com/upload/drive/v3/files";
let gtok=null;
async function gToken(silent){if(gtok&&gtok.exp>Date.now())return gtok.t;let r;
  try{r=await GDN().token({silent:!!silent})}catch(e){const m=String(e&&e.message||e);throw new Error(/consent/.test(m)?T("要重新登录一次 Google","Sign in to Google again"):/cancel/.test(m)?T("没有登录","Not signed in"):m)}
  gtok={t:r.token,exp:Date.now()+50*60e3};return gtok.t}
async function gApi(url,opt,silent){const t=await gToken(silent);const o=Object.assign({cache:"no-store"},opt||{});o.headers=Object.assign({Authorization:"Bearer "+t},o.headers||{});
  const r=await fetch(url,o);if(r.status===401){gtok=null}if(!r.ok)throw new Error("HTTP "+r.status);return r}
const gq=q=>DAPI+"?q="+encodeURIComponent(q)+"&spaces=drive&fields=files(id,name)&pageSize=100";
async function gDir(c,silent){if(c.dir)return c.dir;let f=(await (await gApi(gq("name='"+DIR+"' and mimeType='application/vnd.google-apps.folder' and trashed=false"),null,silent)).json()).files[0];
  if(!f)f=await (await gApi(DAPI+"?fields=id",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:DIR,mimeType:"application/vnd.google-apps.folder"})},silent)).json();
  const all=cfg();if(all.gd){all.gd.dir=f.id;save(all)}c.dir=f.id;return f.id}
/* the folder was deleted in Drive: forget it, the next backup makes a new one */
async function gFiles(c,silent){const d=await gDir(c,silent);let r;try{r=await (await gApi(gq("'"+d+"' in parents and trashed=false")+"&orderBy=name desc",null,silent)).json()}
  catch(e){if(/404/.test(e.message)){const all=cfg();if(all.gd){delete all.gd.dir;save(all)}delete c.dir}throw e}return (r.files||[]).filter(f=>/\.csv$/.test(f.name))}
const GD_OAUTH={
  ping:async c=>{await gToken(false);await gDir(c,false)},
  put:async(c,csv)=>{const n="薄g-"+ymd()+".csv",fs=await gFiles(c,true),same=fs.find(f=>f.name===n);
    if(same)await gApi(UAPI+"/"+same.id+"?uploadType=media",{method:"PATCH",headers:{"Content-Type":"text/csv"},body:csv},true);
    else{const b="bg"+rand(),meta=JSON.stringify({name:n,parents:[await gDir(c,true)],mimeType:"text/csv"});
      await gApi(UAPI+"?uploadType=multipart&fields=id",{method:"POST",headers:{"Content-Type":"multipart/related; boundary="+b},
        body:"--"+b+"\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"+meta+"\r\n--"+b+"\r\nContent-Type: text/csv\r\n\r\n"+csv+"\r\n--"+b+"--"},true)}
    const old=(await gFiles(c,true)).slice(KEEP);for(const f of old)await gApi(DAPI+"/"+f.id,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({trashed:true})},true)},
  get:async c=>{const f=(await gFiles(c,false))[0];if(!f)return "";return (await gApi(DAPI+"/"+f.id+"?alt=media",null,false)).text()},
  list:async c=>(await gFiles(c,false)).map(f=>({id:f.id,d:f.name.replace(/\D/g,"").slice(0,8)})).filter(x=>x.d.length===8),
  one:async(c,id)=>(await gApi(DAPI+"/"+id+"?alt=media",null,false)).text()};
const SV={
  gd:{to:"gdrive",name:"Google Drive",
    mark:()=>mark('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="5" fill="#fff"/><g transform="translate(3.6 4.6) scale(.1925)"><path d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z" fill="#0066da"/><path d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z" fill="#00ac47"/><path d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z" fill="#ea4335"/><path d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z" fill="#00832d"/><path d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684fc"/><path d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z" fill="#ffba00"/></g></svg>'),
    clean:v=>(v.match(/https:\/\/script\.google\.com\/(?:a\/[^/\s]+\/)?macros\/s\/[\w-]+\/exec/)||[""])[0],
    ping:async c=>{if(c.oauth)return GD_OAUTH.ping(c);let r;try{r=await http(c.url+"?k="+c.key+"&ping=1")}catch(e){throw new Error(T("连不上，检查一下网络","Can't reach it; check the connection"))}
      if(r.text.trim()!=="bg-ok")throw new Error(T("连不上脚本：部署时「谁有权访问」要选「任何人」，脚本要整段换成复制的那份","The script didn't answer: deploy with access for Anyone, and replace the whole script with the copied one"))},
    put:async(c,csv)=>{if(c.oauth)return GD_OAUTH.put(c,csv);const r=await http(c.url+"?k="+c.key+"&d="+ymd(),"POST",csv);if(r.text.trim()!=="bg-ok")throw new Error("HTTP "+r.status)},
    list:c=>c.oauth?GD_OAUTH.list(c):null,one:(c,id)=>GD_OAUTH.one(c,id),
    get:async c=>{if(c.oauth)return GD_OAUTH.get(c);const r=await http(c.url+"?k="+c.key);if(r.status!==200||r.text.trim()==="no")throw new Error("HTTP "+r.status);return r.text}},
  fb:{to:"fbase",name:"Firebase",
    mark:()=>mark('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="5" fill="#fff"/><path d="M6 18.2 8.3 3.9c.08-.5.75-.62.99-.17l2.4 4.5z" fill="#ffa000"/><path d="m12.6 10.1-1.9-3.6L6 18.2z" fill="#f57c00"/><path d="m18 18.2-1.8-11.3c-.06-.42-.58-.58-.87-.27L6 18.2l5.4 3c.37.2.83.2 1.2 0z" fill="#ffca28"/></svg>'),
    clean:{cbu:v=>(v.match(/https:\/\/[\w-]+(?:\.[\w-]+)*\.(?:firebaseio\.com|firebasedatabase\.app)/)||[""])[0],cbs:v=>(v.match(/[A-Za-z0-9]{40}/)||[""])[0],cbp:v=>String(v).replace(/\D/g,"").slice(0,6)},
    ping:async c=>{let r;try{r=await http((await fbBaseOf(c))+".json?shallow=true&"+fbAuth(c))}catch(e){throw new Error(T("连不上，检查一下网络和数据库网址","Can't reach it; check the connection and the database address"))}
      if(r.status===401||r.status===403)throw new Error(c.pin?T("规则还没贴好：复制规则，整段替换后点「发布」","The rules aren't in yet: copy them, paste over the old ones and tap Publish"):T("密钥不对，重新复制一次","The secret was refused; copy it again"));if(r.status!==200)throw new Error(T("数据库网址不对","That database address doesn't work")+" (HTTP "+r.status+")")},
    put:async(c,csv)=>{const B=await fbBaseOf(c),r=await http(B+"/"+ymd()+".json?"+fbAuth(c),"PUT",await fbSeal(c,csv));if(r.status!==200)throw new Error("HTTP "+r.status);
      const old=(await fbKeys(c)).reverse().slice(KEEP);for(const k of old)await http(B+"/"+k+".json?"+fbAuth(c),"DELETE")},
    list:async c=>(await fbKeys(c)).reverse().map(k=>({id:k,d:k})),
    one:async(c,id)=>{const r=await http((await fbBaseOf(c))+"/"+id+".json?"+fbAuth(c));if(r.status!==200)throw new Error("HTTP "+r.status);return fbOpen(c,JSON.parse(r.text))},
    get:async c=>{const k=(await fbKeys(c)).pop();if(!k)return "";const r=await http((await fbBaseOf(c))+"/"+k+".json?"+fbAuth(c));if(r.status!==200)throw new Error("HTTP "+r.status);return fbOpen(c,JSON.parse(r.text))}}};

/* privacy backup (off by default; per phone, tracktor-cloud .priv {on, pin}): the sign-ins kept only on this phone
   (COROS, Strava, Spotify, the AI key for photo logging) go up too, locked (AES-GCM) in a copy of their own next to the
   archives, never inside one, so an archive stays a plain record any AI can read and the locked copy is unreadable
   without the code. Firebase with a code: locked with that code's key, at /bg/<drawer>/k; Google Drive (the app's
   sign-in) or Firebase without a code: a 6-digit code of its own (PBKDF2), 「薄g-密钥.bin」 / /bg/k. Restoring an archive
   brings them back too, asking for the code when this phone doesn't know it, so nothing has to be connected again
   (Health Connect is the phone's own permission and is asked again). Turned off, the cloud copy is deleted */
const PRIV_KEYS=["tracktor-coros-token","tracktor-coros-region","tracktor-strava","tracktor-strava-cid","tracktor-strava-sec","tracktor-sp","tracktor-sp-cid","tracktor-ai"];
const PFILE="薄g-密钥.bin";
const priv=()=>cfg().priv||{};
const privCan=k=>{const c=cfg()[k];return !!c&&(k==="fb"||!!c.oauth)};
const PKS=new Map();
async function pinKey(pin){if(PKS.has(pin))return PKS.get(pin);const enc=new TextEncoder(),base=await crypto.subtle.importKey("raw",enc.encode(pin),"PBKDF2",false,["deriveKey"]);
  const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:enc.encode("bG secrets"),iterations:100000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);PKS.set(pin,key);return key}
/* the key for place k: Firebase's own when it has a code, else the privacy code's (null: not known on this phone) */
async function privKey(k,pin){const c=cfg()[k];if(!pin&&k==="fb"&&c&&c.pin)return (await fbLock(c)).key;pin=pin||priv().pin;return pin?pinKey(pin):null}
const privNeedsPin=k=>!(k==="fb"&&cfg().fb&&cfg().fb.pin);
function privData(){const ls={};PRIV_KEYS.forEach(x=>{try{const v=localStorage.getItem(x);if(v!=null)ls[x]=v}catch(e){}});return {v:1,ls}}
async function privSeal(key,txt){const iv=crypto.getRandomValues(new Uint8Array(12));return {v:1,iv:b64(iv),ct:b64(await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(txt)))}}
async function privOpen(key,v){return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(v.iv)},key,unb64(v.ct))))}
const gFind=async(c,silent)=>{const d=await gDir(c,silent);return ((await (await gApi(gq("'"+d+"' in parents and name='"+PFILE+"' and trashed=false"),null,silent)).json()).files||[])[0]};
const PS={
  fb:{put:async(c,v)=>{const r=await http((await fbBaseOf(c))+"/k.json?"+fbAuth(c),"PUT",JSON.stringify(v));if(r.status!==200)throw new Error("HTTP "+r.status)},
    get:async c=>{const r=await http((await fbBaseOf(c))+"/k.json?"+fbAuth(c));if(r.status!==200)throw new Error("HTTP "+r.status);return JSON.parse(r.text)||null},
    del:async c=>{await http((await fbBaseOf(c))+"/k.json?"+fbAuth(c),"DELETE")}},
  gd:{put:async(c,v)=>{const f=await gFind(c,true),body=JSON.stringify(v);
      if(f)await gApi(UAPI+"/"+f.id+"?uploadType=media",{method:"PATCH",headers:{"Content-Type":"application/octet-stream"},body},true);
      else{const b="bg"+rand(),meta=JSON.stringify({name:PFILE,parents:[await gDir(c,true)],mimeType:"application/octet-stream"});
        await gApi(UAPI+"?uploadType=multipart&fields=id",{method:"POST",headers:{"Content-Type":"multipart/related; boundary="+b},
          body:"--"+b+"\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"+meta+"\r\n--"+b+"\r\nContent-Type: application/octet-stream\r\n\r\n"+body+"\r\n--"+b+"--"},true)}},
    get:async c=>{const f=await gFind(c,false);return f?JSON.parse(await (await gApi(DAPI+"/"+f.id+"?alt=media",null,false)).text()):null},
    del:async c=>{const f=await gFind(c,true);if(f)await gApi(DAPI+"/"+f.id,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({trashed:true})},true)}}};
/* up when the sign-ins changed since the last copy there (force: now) */
async function privPut(k,force){if(!priv().on||!privCan(k))return;const txt=JSON.stringify(privData()),sig=hash(txt),c=cfg();if(!force&&c[k].psig===sig)return;
  const key=await privKey(k);if(!key)return;await PS[k].put(c[k],await privSeal(key,txt));const c2=cfg();if(c2[k]){c2[k].psig=sig;save(c2)}}
async function privOff(){const all=cfg();delete all.priv;["gd","fb"].forEach(k=>{if(all[k])delete all[k].psig});save(all);
  for(const k of ["gd","fb"])if(on(k)&&privCan(k))try{await PS[k].del(cfg()[k])}catch(e){}}
/* restoring on a phone: the locked sign-ins, if there are any (null: none; "pin": the code is needed; true: back) */
async function privGet(k,pin){let v;try{v=await PS[k].get(cfg()[k])}catch(e){return null}if(!v||!v.ct)return null;
  const key=await privKey(k,pin);if(!key)return "pin";let d;try{d=await privOpen(key,v)}catch(e){return "pin"}
  Object.keys(d.ls||{}).forEach(x=>{if(PRIV_KEYS.includes(x))try{localStorage.setItem(x,d.ls[x])}catch(e){}});
  const all=cfg();all.priv={on:1};if(pin)all.priv.pin=pin;else if(priv().pin)all.priv.pin=priv().pin;save(all);return true}

/* back up to each connected place whose last copy is older than the records (force: now, whatever changed) */
let busy=null;
function cloudBackup(force){if(busy)return busy;const ks=["gd","fb"].filter(on);if(!ks.length||typeof archiveCsv!=="function")return Promise.resolve(null);
  busy=(async()=>{const csv=archiveCsv(),sig=hash(csv.split("\r\n").slice(2).join("\n"));let ok=null;
    for(const k of ks){try{await privPut(k,force)}catch(e){}const c=cfg();if(!c[k]||(!force&&(c[k].sig===sig||Date.now()-(c[k].try||0)<120e3)))continue;c[k].try=Date.now();save(c);
      try{await SV[k].put(c[k],csv);const c2=cfg();if(c2[k]){c2[k].sig=sig;c2[k].at=Date.now();delete c2[k].err;save(c2)}markBackedUp();ok=ok!==false}
      catch(e){const c2=cfg();if(c2[k]){c2[k].err=String(e&&e.message||e).slice(0,120);save(c2)}ok=false}}
    return ok})().finally(()=>{busy=null});return busy}
window.cloudBackup=cloudBackup;
setTimeout(()=>cloudBackup(),8000);setInterval(()=>{if(!document.hidden)cloudBackup()},600e3);
document.addEventListener("visibilitychange",()=>{if(document.hidden)cloudBackup()});

/* Settings › Backup: one row each, a green dot when it's connected and working */
window.cloudRows=()=>'<div class="setlist">'+["gd","fb"].map(k=>{const c=cfg()[k];return '<button class="opt" type="button" data-cloud="'+SV[k].to+'">'+SV[k].mark()+'<span class="sp">'+SV[k].name+'</span>'
  +(on(k)&&!c.err?'<i class="dot-on" aria-label="'+T("已连接","Connected")+'"></i>':'')+ICON.right+'</button>'}).join("")+'</div>';

const web=u=>{buzz(8);if(IN_APP)window.Capacitor.Plugins.BgNative.open({url:u,browser:true});else window.open(u,"_blank")};
const pf=(id,attrs,v)=>'<span class="pastef"><input id="'+id+'" data-sel autocomplete="off" spellcheck="false" '+attrs+' value="'+esc(v||"")+'"><button type="button" class="pastebtn" data-paste="'+id+'" aria-label="'+T("粘贴","Paste")+'">'+PASTE_ICON+'</button></span>';
const when=t=>new Date(t).toLocaleString(LANG==="en"?"en":"zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"});
const empty=()=>!Object.values(state.sessions||{}).some(s=>s&&s.done)&&!Object.keys(state.metrics||{}).length&&!Object.keys(state.diet||{}).length;

function panel(k){return on(k)?connected(k):k==="gd"&&GDN()?gSetup():setup(k,cfg()[k]||{})}
function connected(k,autoGet){const s=SV[k],c=cfg()[k];let pending=null;
  const S=p1Sheet(s.name,srcHead(s.mark(),s.name,c.err?esc(T("上次备份没成功：","The last backup failed: ")+c.err):c.at?T("上次备份 ","Last backup ")+when(c.at):"",
      (privCan(k)?T("隐私备份：高驰、Strava、Spotify 的登录和 AI 拍照记账的密钥也加密存一份（和存档分开，没有密码打不开），换手机从云端恢复后不用重新连接；Health Connect 要在新手机上再允许一次。"+(privNeedsPin(k)?"打开时设一个 6 位数字密码，恢复时要输入；忘了就取不回。":"用的是这个数据库的 6 位密码。")+"关掉会删掉云端那份。","Private backup: the COROS, Strava and Spotify sign-ins and the photo-logging AI key are saved too, locked (apart from the archive, unreadable without the code), so after restoring on a new phone nothing needs connecting again; Health Connect asks once more on the new phone. "+(privNeedsPin(k)?"Turning it on asks for a 6-digit code, needed to restore; forget it and they can't be recovered. ":"It uses this database's 6-digit code. ")+"Turning it off deletes the cloud copy. "):"")+(k==="gd"?T("记录一有变化就自动存一份到你 Google Drive 的「薄g 备份」文件夹，一天一份，留最近 30 天。文件是存档表格，Google 表格能直接打开。断开（链条）不会删掉已经存的文件。","Whenever your records change, a copy goes to the 「薄g 备份」 folder in your Google Drive: one a day, the latest 30 kept. Each is the archive spreadsheet; Google Sheets opens it. Disconnecting (the chain) leaves the saved files alone.")
        :T("记录一有变化就自动存一份到你自己的 Firebase 数据库，一天一份，留最近 30 天。数据库网址和密钥只存在这台手机上。断开（链条）不会删掉已经存的备份。","Whenever your records change, a copy goes to your own Firebase database: one a day, the latest 30 kept. The address and secret stay on this phone. Disconnecting (the chain) leaves the saved copies alone.")))
    +srcKeys([["data-cbup",ICON.cloud,T("现在备份","Back up now"),1],["data-cbget",DOWN,T("从云端恢复","Restore from the cloud")],["data-cboff data-hold",ICON.unlink,T("断开","Disconnect")]])
    +(privCan(k)?'<div class="setlist"><button class="opt" type="button" role="switch" data-cbpriv aria-checked="'+!!priv().on+'">'+ICON.lock+'<span class="sp">'+T("隐私备份","Private backup")+'</span><span class="sw" aria-hidden="true"></span></button></div>'
      +'<div class="cbpin" data-cbpin hidden><span class="pastef"><input id="cbpp" data-sel type="text" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="••••••" aria-label="'+T("6 位数字密码","6-digit code")+'"></span></div>':'')
    +'<div class="cbdates" data-cbdates hidden></div><p class="calc-msg" data-cbm hidden></p><button class="btn wide" type="button" data-cbyes data-hold hidden>'+T("导入","Import")+'</button>','<span></span>');srcBind(S);
  const redraw=()=>{if(S.m.isConnected){S.m.remove();connected(k)}};
  /* the privacy switch: on at once with Firebase's code, else once a 6-digit code is typed; the same field asks for
     the code when a restore finds locked sign-ins it can't open */
  const pv=S.q("[data-cbpriv]"),pinBox=S.q("[data-cbpin]"),pinIn=S.q("#cbpp");let pinFor=null;
  const askPin=fn=>{pinFor=fn;pinIn.value="";pinBox.hidden=false;pinIn.focus()};
  if(pinIn)pinIn.addEventListener("input",async()=>{pinIn.value=pinIn.value.replace(/\D/g,"").slice(0,6);if(pinIn.value.length<6||!pinFor)return;pinIn.blur();
    const f=pinIn.closest(".pastef");f.classList.add("ai-busy");const ok=await pinFor(pinIn.value);f.classList.remove("ai-busy");
    if(ok){pinBox.hidden=true;pinFor=null}else{buzz([20,30,20]);f.classList.remove("hnudge");void f.offsetWidth;f.classList.add("hnudge");pinIn.value="";pinIn.focus()}});
  const privOn=async pin=>{const all=cfg();all.priv={on:1};if(pin)all.priv.pin=pin;save(all);pv.setAttribute("aria-checked","true");pv.classList.add("busy");
    try{for(const x of ["gd","fb"])if(on(x))await privPut(x,true);SFX.tap();okTick()}catch(e){toast(T("备份没成功：","Backup failed: ")+(e&&e.message||e))}pv.classList.remove("busy");return true};
  if(pv)pv.addEventListener("click",async()=>{buzz(8);if(pv.classList.contains("busy"))return;
    if(priv().on){pv.setAttribute("aria-checked","false");pinBox.hidden=true;await privOff();return}
    if(privNeedsPin(k)&&!priv().pin)askPin(privOn);else privOn()});
  /* turned on elsewhere with Firebase's code: here it still needs one of its own */
  if(pv&&priv().on&&privNeedsPin(k)&&!priv().pin)askPin(privOn);
  S.q("[data-cbup]").addEventListener("click",async e=>{const b=e.currentTarget;b.disabled=true;b.classList.add("spin");const ok=await cloudBackup(true);
    if(ok){SFX.done();if(typeof celebrate==="function")celebrate(4,0)}else{const c2=cfg()[k];toast(c2&&c2.err?T("备份没成功：","Backup failed: ")+c2.err:T("备份没成功","Backup failed"))}redraw()});
  /* restore: the days kept in the cloud as a row of dates, newest first and already picked; picking one reads it and
     says what's in it, the held Import brings it in */
  const show=j=>{pending=j;const m=S.q("[data-cbm]");m.textContent=p1BkSum(j);m.hidden=false;S.q("[data-cbyes]").hidden=false};
  const fail=e=>toast(T("读不到云端的备份：","Couldn't read the cloud backup: ")+(e&&e.message||e));
  const pick=async(it,btn)=>{const row=S.q("[data-cbdates]");row.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===btn));btn.classList.add("busy");
    S.q("[data-cbyes]").hidden=true;S.q("[data-cbm]").hidden=true;pending=null;
    try{const txt=await s.one(cfg()[k],it.id);if(txt&&txt.trim()&&btn.classList.contains("on"))show(await decodeBackup(txt))}catch(e){fail(e)}btn.classList.remove("busy")};
  const get=async()=>{const b=S.q("[data-cbget]");b.disabled=true;b.classList.add("spin");let j=null,list=null;
    try{list=s.list?await s.list(cfg()[k]):null;if(!list){const txt=await s.get(cfg()[k]);if(txt&&txt.trim())j=await decodeBackup(txt)}}catch(e){fail(e)}
    b.disabled=false;b.classList.remove("spin");
    if(list&&list.length){const row=S.q("[data-cbdates]"),fmt=d=>LANG==="en"?(+d.slice(4,6))+"/"+(+d.slice(6)):(+d.slice(4,6))+"月"+(+d.slice(6))+"日";
      row.innerHTML=list.map((it,i)=>'<button type="button" data-i="'+i+'" aria-label="'+d10(it.d)+'">'+fmt(it.d)+'</button>').join("");row.hidden=false;
      row.querySelectorAll("button").forEach(x=>x.addEventListener("click",()=>{buzz(6);pick(list[+x.dataset.i],x)}));pick(list[0],row.querySelector("button"));return}
    if(!j){if(!autoGet)toast(T("云端还没有备份","No backup in the cloud yet"));return}show(j)};
  S.q("[data-cbget]").addEventListener("click",()=>{buzz(8);get()});
  /* the archive in, then the locked sign-ins with it (asking for the code if this phone doesn't know it); with them back
     the app starts again so everything picks them up */
  const back=()=>{SFX.done();okTick();setTimeout(()=>location.reload(),900)};
  S.q("[data-cbyes]").addEventListener("click",async()=>{if(!pending)return;p1Import(pending);pending=null;S.q("[data-cbyes]").hidden=true;const c2=cfg();if(c2[k]){c2[k].sig="";save(c2)}
    if(!privCan(k))return S.close();const r=await privGet(k);if(r===true)return back();if(r!=="pin")return S.close();
    askPin(async pin=>{const r2=await privGet(k,pin);if(r2===true){back();return true}return false})});
  S.q("[data-cboff]").addEventListener("click",()=>{const c2=cfg();delete c2[k];save(c2);toast(T("已断开 ","Disconnected from ")+s.name);S.close()});
  if(autoGet)get()}
/* not connected: step by step, links that open the right page, copy and paste keys, and a check as soon as
   everything is pasted */
/* in the app, Google Drive is one key: the phone's Google sign-in */
function gSetup(){const s=SV.gd;const S=p1Sheet(s.name,'<div class="srchead">'+s.mark()+'<span class="sp"><b>'+s.name+'</b></span></div>'+srcKeys([["data-gsign",ICON.link,T("用 Google 登录","Sign in with Google"),1]]),'<span></span>',
    T("每天一份存档存进你 Google Drive 的「薄g 备份」文件夹，留最近 30 天。薄g 只能看到它自己存的这些文件。","One archive a day goes to the 「薄g 备份」 folder in your Google Drive, the latest 30 kept. bG can only see the files it saved there."));
  const b=S.q("[data-gsign]");b.addEventListener("click",async()=>{if(b.classList.contains("spin"))return;buzz(8);b.classList.add("spin");const all=cfg();all.gd={oauth:1};save(all);
    try{await GD_OAUTH.ping(cfg().gd);const a2=cfg();a2.gd.ok=1;save(a2);SFX.done();if(typeof celebrate==="function")celebrate(6,1);const fresh=empty();S.m.remove();connected("gd",fresh);if(!fresh)cloudBackup(true)}
    catch(e){const a2=cfg();delete a2.gd;save(a2);b.classList.remove("spin");toast(e&&e.message||String(e))}})}
function setup(k,c){const s=SV[k];if(k==="gd"&&!c.key){c.key=rand();const all=cfg();all.gd=c;save(all)}
  const body=k==="gd"?'<ol class="steps">'
      +'<li><b>'+T("打开 Google Apps Script，用你的 Google 账号登录","Open Google Apps Script and sign in with your Google account")+'</b><button class="btn wide" type="button" data-cbweb="https://script.new">'+T("打开 Apps Script","Open Apps Script")+'</button></li>'
      +'<li><b>'+T("复制脚本，到脚本页里全选、粘贴，替换原来的内容，点保存（磁盘图标）","Copy the script; on the script page select all, paste over it, and tap save (the disk)")+'</b><button class="btn ghost wide" type="button" data-cbcode>'+T("复制脚本","Copy the script")+'</button></li>'
      +'<li><b>'+T("点右上角「部署」›「新建部署」，类型（齿轮）选「Web 应用」，「谁有权访问」选「任何人」，点「部署」","Tap Deploy › New deployment, pick Web app as the type (the gear), set Who has access to Anyone, and tap Deploy")+'</b>'
        +'<span class="muted">'+T("要授权时：选你的账号 ›「高级」›「转至…（不安全）」›「允许」。这个脚本是你自己的，只用来存薄g 的存档。","When asked to authorise: pick your account › Advanced › Go to … (unsafe) › Allow. The script is your own and only keeps bG's archive.")+'</span></li>'
      +'<li><b>'+T("复制「Web 应用」的网址，点粘贴键","Copy the Web app URL and tap paste")+'</b>'+pf("cbu",'type="url" inputmode="url"',c.url)+'</li></ol>'
    :'<ol class="steps">'
      +'<li><b>'+T("打开 Firebase，用 Google 账号登录，新建一个项目（名字随便，Google Analytics 可以关掉）","Open Firebase, sign in with Google and create a project (any name; Google Analytics can be off)")+'</b><button class="btn wide" type="button" data-cbweb="https://console.firebase.google.com/">'+T("打开 Firebase","Open Firebase")+'</button></li>'
      +'<li><b>'+T("打开 Realtime Database，选刚建的项目，点「创建数据库」，位置随便，选「以锁定模式启动」","Open Realtime Database, pick the new project, tap Create database, any location, Start in locked mode")+'</b><button class="btn ghost wide" type="button" data-cbweb="https://console.firebase.google.com/project/_/database">'+T("打开 Realtime Database","Open Realtime Database")+'</button></li>'
      +'<li><b>'+T("复制页面上的数据库网址（https:// 开头），点粘贴键","Copy the database address on the page (starts with https://) and tap paste")+'</b>'+pf("cbu",'type="url" inputmode="url"',c.url)+'</li>'
      +'<li><b>'+T("复制规则，打开规则页，整段替换后点「发布」","Copy the rules, open the rules page, paste over everything and tap Publish")+'</b><div class="cbpair"><button class="btn ghost" type="button" data-cbrules>'+T("复制规则","Copy the rules")+'</button><button class="btn ghost" type="button" data-cbrpage>'+T("打开规则页","Open the rules")+'</button></div></li>'
      +'<li><b>'+T("想一个 6 位数字密码，换手机时输入同一个就能取回","Pick a 6-digit code; the same code gets it back on a new phone")+'</b><span class="pastef"><input id="cbp" data-sel type="text" inputmode="numeric" maxlength="6" autocomplete="off" value="'+esc(c.pin||"")+'"></span></li></ol>';
  const S=p1Sheet(s.name,body,'<span></span>',k==="fb"?T("存档在手机上用这 6 位数字加密后才上传，数据库里只有乱码。网址和密码只存在这台手机上，不进存档；密码忘了就取不回，记在别处。","The archive is locked with the 6-digit code on the phone before it goes up; the database only holds scrambled copies. The address and code stay on this phone, never in the archive. A forgotten code can't be recovered: keep it somewhere."):T("网址和密钥只存在这台手机上，不进存档。","The address and key stay on this phone and never go into the archive."));
  const clean=id=>k==="gd"?s.clean:s.clean[id];
  S.m.querySelectorAll("[data-cbweb]").forEach(b=>b.addEventListener("click",()=>web(b.dataset.cbweb)));
  const code=S.q("[data-cbcode]");if(code)code.addEventListener("click",async()=>{buzz(8);const ok=await clipCopy(SCRIPT(cfg().gd.key));if(ok){SFX.tap();okTick()}else toast(T("复制不了，请再试一次","Couldn't copy; try again"))});
  const fbProj=()=>{const h=SV.fb.clean.cbu(S.q("#cbu").value||"").replace(/^https:\/\//,"").split(".")[0];return {db:h,proj:h.replace(/-default-rtdb$/,"")}};
  const rc=S.q("[data-cbrules]");if(rc)rc.addEventListener("click",async()=>{buzz(8);if(await clipCopy(FB_RULES)){SFX.tap();okTick()}else toast(T("复制不了，请再试一次","Couldn't copy; try again"))});
  const rp=S.q("[data-cbrpage]");if(rp)rp.addEventListener("click",()=>{const p=fbProj();web(p.db?"https://console.firebase.google.com/project/"+p.proj+"/database/"+p.db+"/rules":"https://console.firebase.google.com/project/_/database")});
  let trying=false;
  const keep=()=>{const all=cfg(),c2=all[k]=all[k]||{};["cbu","cbp"].forEach(id=>{const i=S.q("#"+id);if(i){i.value=clean(id)(i.value||"");c2[id==="cbu"?"url":"pin"]=i.value||""}});if(k==="fb")delete c2.sec;save(all);return c2};
  const tryIt=async()=>{const c2=keep();if(trying||!c2.url||(k==="fb"&&(c2.pin||"").length!==6))return;trying=true;const f=S.q(k==="fb"?"#cbp":"#cbu").closest(".pastef");f.classList.add("ai-busy");
    try{await s.ping(c2);const all=cfg();all[k].ok=1;save(all);SFX.done();if(typeof celebrate==="function")celebrate(6,1);
      const fresh=empty();S.m.remove();connected(k,fresh);if(!fresh)cloudBackup(true)}
    catch(e){toast(e&&e.message||String(e));f.classList.remove("ai-busy")}trying=false};
  ["cbu","cbp"].forEach(id=>{const i=S.q("#"+id);if(i)i.addEventListener("change",tryIt)});
  const pin=S.q("#cbp");if(pin)pin.addEventListener("input",()=>{pin.value=clean("cbp")(pin.value);if(pin.value.length===6){pin.blur();tryIt()}});
  S.m.querySelectorAll("[data-paste]").forEach(b=>b.addEventListener("click",async()=>{const i=S.q("#"+b.dataset.paste);let v="";try{v=await clipRead()}catch(e){}
    v=clean(b.dataset.paste)(String(v||""));if(!v){toast(T("剪贴板里没找到，先到网页上复制","Nothing usable on the clipboard; copy it on the web page first"));i.focus();return}
    i.value=v;buzz(10);tryIt()}))}
p1Reg("gdrive",()=>panel("gd"));p1Reg("fbase",()=>panel("fb"));
})();
