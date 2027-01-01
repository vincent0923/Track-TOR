/* 薄g · mini player: Spotify through the Web API (Spotify Connect). On the web the Spotify app on the phone plays;
   in the app (薄gc) the page itself is the player (Web Playback SDK, below). This page shows what's on and sends play / pause / next / previous / volume. Sign-in is PKCE with no server; the tokens
   live in tracktor-sp, which backups don't carry. Control needs Premium.
   The client id is the user's own (Settings › Advanced › Spotify, tracktor-sp-cid). A preview with a sample track
   (tracktor-p1-music = demo) has no switch in the panel; it is there for tests.
   tracktor-p1-music: "on" (connected player shown), "demo" (preview), anything else: hidden. */
const SPC_K="tracktor-sp-cid";
function spCid(){try{return (localStorage.getItem(SPC_K)||"").trim()}catch(e){return ""}}
const SP_K="tracktor-sp",SPM_K="tracktor-p1-music";
/* everything playback-related in one sign-in, so a later feature never has to ask again */
const SP_SCOPES="user-read-playback-state user-modify-playback-state user-read-currently-playing user-read-recently-played user-read-playback-position user-top-read playlist-read-private playlist-read-collaborative user-library-read user-library-modify user-follow-read user-read-private streaming";
const SP={tok:null,st:null,at:0,poll:0,busy:false,demo:false};
/* the app signs in through the web version's address (already registered in the user's Spotify app; Spotify no
   longer takes localhost): that page sees an "app." state and hands the code on to bgc://localhost/spotify */
const SP_WEB="https://vincent0923.github.io/Track-TOR/";
const spRedirect=()=>IN_APP?SP_WEB:location.origin+location.pathname.replace(/index\.html$/,"");
function spMode(){try{return localStorage.getItem(SPM_K)||""}catch(e){return ""}}
function spSetMode(v){try{v?localStorage.setItem(SPM_K,v):localStorage.removeItem(SPM_K)}catch(e){}}
function spLoad(){try{SP.tok=JSON.parse(localStorage.getItem(SP_K)||"null")}catch(e){SP.tok=null}}
function spSave(){try{SP.tok?localStorage.setItem(SP_K,JSON.stringify(SP.tok)):localStorage.removeItem(SP_K)}catch(e){}}
const b64u=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");

/* ---------- sign-in (authorization code with PKCE) ---------- */
async function spConnect(){if(!spCid())return;const v=b64u(crypto.getRandomValues(new Uint8Array(48))),state=(IN_APP?(MFLOW?"mf.":"app."):"")+b64u(crypto.getRandomValues(new Uint8Array(12)));
  const ch=b64u(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v)));
  try{localStorage.setItem(SP_K+"-v",JSON.stringify({v,state}))}catch(e){}
  const u="https://accounts.spotify.com/authorize?"+new URLSearchParams({client_id:spCid(),response_type:"code",redirect_uri:spRedirect(),
    code_challenge_method:"S256",code_challenge:ch,scope:SP_SCOPES,state});
  if(IN_APP)window.Capacitor.Plugins.BgNative.open({url:u});else location.href=u}
async function spToken(body){const r=await fetch("https://accounts.spotify.com/api/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},
    body:new URLSearchParams(Object.assign({client_id:spCid()},body))});
  if(!r.ok)throw new Error("token "+r.status);const j=await r.json();
  SP.tok={a:j.access_token,r:j.refresh_token||(SP.tok&&SP.tok.r),x:Date.now()+(j.expires_in-60)*1000,s:j.scope||(SP.tok&&SP.tok.s)||""};spSave()}
/* back from Spotify with ?code=… (on the web this page; in the app the bgc:// address, see js/app.js) */
async function spCallback(url){const q=new URLSearchParams(url?(url.split("?")[1]||""):location.search),code=q.get("code");if(!code&&!q.get("error"))return;
  /* the web page, reached by the app's sign-in: pass it on to the app, with a key to tap if the browser holds it back */
  if(!url&&!IN_APP&&/^(app|mf)\./.test(q.get("state")||"")){const mf=/^mf\./.test(q.get("state")),to=(mf?"mflow":"bgc")+"://localhost/spotify"+location.search;history.replaceState(null,"",spRedirect());
    const a=document.createElement("a");a.href=to;a.className="btn spback";a.innerHTML=BRAND.sp+'<span>'+(mf?T("回到 mFlow","Back to mFlow"):T("回到薄gc","Back to bGc"))+'</span>';
    document.body.appendChild(a);setTimeout(()=>{location.href=to},60);return}
  let saved=null;try{saved=JSON.parse(localStorage.getItem(SP_K+"-v")||"null")}catch(e){}
  if(!url)history.replaceState(null,"",spRedirect());if(!code||!saved||q.get("state")!==saved.state)return;
  try{await spToken({grant_type:"authorization_code",code,redirect_uri:spRedirect(),code_verifier:saved.v});spSetMode("on");localStorage.removeItem(SP_K+"-v");buzz("land");if(typeof advDone==="function")advDone("spotify");spStart()}
  catch(e){toast(T("连接 Spotify 失败","Couldn't connect Spotify"))}}
async function spAuth(){spLoad();if(!SP.tok)return null;if(Date.now()>SP.tok.x){try{await spToken({grant_type:"refresh_token",refresh_token:SP.tok.r})}catch(e){SP.tok=null;spSave();return null}}return SP.tok.a}
async function spApi(path,method,body){const a=await spAuth();if(!a)throw new Error("auth");
  const r=await fetch("https://api.spotify.com/v1"+path,{method:method||"GET",headers:Object.assign({Authorization:"Bearer "+a},body?{"Content-Type":"application/json"}:{}),body:body?JSON.stringify(body):undefined});
  if(r.status===401&&SP.tok){SP.tok.x=0;return spApi(path,method,body)}
  if(r.status===204)return null;let j=null;try{j=await r.json()}catch(e){}
  if(!r.ok){const e=new Error((j&&j.error&&j.error.reason)||String(r.status));e.status=r.status;throw e}return j}

/* ---------- state ---------- */
const SP_DEMO={shuf:false,rep:"off",title:T("示例歌曲","Sample track"),artist:T("薄g · 预览","bG · preview"),art:"",dur:214000,pos:61000,playing:true,vol:62,device:T("这台手机","This phone")};
function spNow(){const s=SP.st;if(!s)return null;if(SP.free&&FR.a)return FR.a.currentTime*1000;return s.playing?Math.min(s.dur,s.pos+(Date.now()-SP.at)):s.pos}
async function spPull(){if(SP.demo||SP.busy||SP.free||SP.sys)return;try{const j=await spApi("/me/player");
    if(!j||!j.item)SP.st=j&&j.device?{title:"",artist:"",art:"",dur:0,pos:0,playing:false,vol:j.device.volume_percent,device:j.device.name,idle:true}:null;
    else{const it=j.item;SP.st={id:it.id,ep:it.type==="episode",title:it.name,artist:(it.artists||[]).map(a=>a.name).join(", ")||(it.show&&it.show.name)||"",art:spCover((it.album||it).images,480),
      dur:it.duration_ms,pos:j.progress_ms||0,playing:!!j.is_playing,ctx:j.context&&j.context.uri,shuf:!!j.shuffle_state,smart:!!j.smart_shuffle,rep:j.repeat_state||"off",vol:j.device&&j.device.volume_percent,device:j.device&&j.device.name,did:j.device&&j.device.id}}
    SP.at=Date.now();spPaint()}catch(e){if(e.message==="auth"){spSetMode("");spPaint()}}}
/* ---------- in the app: Spotify plays right here (Web Playback SDK), no Spotify app on the phone needed ----------
   The page is a Spotify Connect device named 薄gc; everything else (playlists, pause, skip) still goes through the
   Web API, aimed at this device. Premium only. The web version keeps remote-controlling the phone's Spotify. */
const SPW={p:null,dev:null,load:null,err:""};
function spwLoad(){if(SPW.load)return SPW.load;SPW.load=new Promise((res,rej)=>{if(window.Spotify&&Spotify.Player){res();return}
  window.onSpotifyWebPlaybackSDKReady=res;const sc=document.createElement("script");sc.src="https://sdk.scdn.co/spotify-player.js";sc.async=true;
  sc.onerror=()=>{SPW.load=null;rej(new Error("sdk"))};document.head.appendChild(sc)});return SPW.load}
async function spwStart(){if(!IN_APP||SPW.p||spMode()!=="on"||!SP.tok)return;try{await spwLoad()}catch(e){SPW.err="net";return}if(SPW.p)return;
  const p=new Spotify.Player({name:"薄gc",getOAuthToken:cb=>{spAuth().then(a=>{if(a)cb(a)})},volume:((SP.st&&SP.st.vol)||70)/100});SPW.p=p;
  let pt=0;p.addListener("ready",({device_id})=>{SPW.dev=device_id;SPW.err=""});p.addListener("not_ready",()=>{SPW.dev=null});
  p.addListener("player_state_changed",()=>{clearTimeout(pt);pt=setTimeout(spPull,250)});
  p.addListener("initialization_error",()=>{SPW.err="init"});p.addListener("authentication_error",()=>{SPW.err="auth"});
  p.addListener("account_error",()=>{SPW.err="premium";toast(T("在薄g 里直接放需要 Spotify Premium","Playing here needs Spotify Premium"))});
  p.addListener("playback_error",()=>{SPW.err="play"});p.connect()}
function spwStop(){if(SPW.p){try{SPW.p.disconnect()}catch(e){}}SPW.p=null;SPW.dev=null}
/* the first tap wakes the player's audio (phones only start sound from a touch) */
function spwWake(){if(SPW.p&&SPW.p.activateElement)try{SPW.p.activateElement()}catch(e){}}
/* play on the phone by default: Spotify otherwise starts on whatever device was last active (a sound bar at home).
   The phone shows up as a "Smartphone" while Spotify is open there; if it isn't listed, Spotify picks as before */
async function spPhone(){if(IN_APP){spwStart();if(!SPW.dev)return null}
  try{const d=await spApi("/me/player/devices"),ph=((d&&d.devices)||[]).find(x=>SPW.dev?x.id===SPW.dev:/smartphone/i.test(x.type));return ph?{id:ph.id,active:!!ph.is_active}:SPW.dev?{id:SPW.dev,active:false}:null}catch(e){return null}}
/* the phone's Spotify isn't open: open it, and when the user comes back here finish what they pressed */
function spOpenApp(then){SP.pending={f:then,at:Date.now()};location.href="spotify:"}
/* back from Spotify: if music is already playing (the user picked something there, Liked Songs say), leave it alone;
   only when nothing plays, and within two minutes, finish the play that sent them there */
async function spResume(){const p=SP.pending;SP.pending=null;if(!p||Date.now()-p.at>120000)return;
  try{const j=await spApi("/me/player");if(j&&j.is_playing){spPull();return}}catch(e){}p.f()}
async function spPhoneWait(){for(let i=0;i<(IN_APP?12:5);i++){const ph=await spPhone();if(ph)return ph;await new Promise(r=>setTimeout(r,800))}return null}
/* changing songs goes at most once every 0.7 s, the length of the cover's slide and the bar's wobble: a key or a swipe
   inside that time does nothing at all, no sound, no movement (a burst of skips made the phone redraw everything for
   every song it passed) */
const SP_SKIP_MS=700;
function spSkipLocked(){return Date.now()-(spCmd.at||0)<SP_SKIP_MS}
async function spCmd(kind,back,force){if(/^(next|prev)$/.test(kind)&&!force){if(spSkipLocked())return;spCmd.at=Date.now()}const s=SP.st;SFX.tap();spwWake();if(typeof SFX!=="undefined")SFX.tap();
  if(SP.sys){sysCmd(kind);return}
  if(SP.free){if(kind==='shuf'||kind==='rep')return;frCmd(kind);return}if(kind==='chprev'||kind==='chnext')return;
  if(kind==="shuf"||kind==="rep"){if(!s)return;if(kind==="shuf"){if(s.smart){s.smart=false;s.shuf=true}s.shuf=!s.shuf;try{localStorage.setItem(SP_K+"-shuf",s.shuf?"1":"0")}catch(e){}}else s.rep={off:"context",context:"track",track:"off"}[s.rep||"off"];
    spPaint();if(SP.demo)return;SP.busy=true;try{await spApi(kind==="shuf"?"/me/player/shuffle?state="+s.shuf:"/me/player/repeat?state="+s.rep,"PUT")}catch(e){if(e.status===403)toast(T("控制需要 Spotify Premium","Control needs Spotify Premium"))}SP.busy=false;setTimeout(spPull,600);return}
  /* nothing playing: start the last playlist again */
  if(kind==="toggle"&&(!s||!s.title)&&spLast()){spPlayList(spLast());return}
  if(SP.demo){if(kind==="toggle"){s.pos=spNow();s.playing=!s.playing;SP.at=Date.now()}else if(kind==="next"||kind==="prev"){s.pos=0;SP.at=Date.now();s.playing=true}spPaint();return}
  SP.busy=true;try{
    if(kind==="toggle"){if(s&&s.playing){s.pos=spNow();s.playing=false;spPaint();await spApi("/me/player/pause","PUT")}else{const ph=back||IN_APP?await spPhoneWait():await spPhone();if(!ph&&!back&&!IN_APP){SP.busy=false;spOpenApp(()=>spCmd("toggle",1));return}
      if(s){s.playing=true;SP.at=Date.now();spPaint()}
      if(ph&&!ph.active)await spApi("/me/player","PUT",{device_ids:[ph.id],play:true});else await spApi("/me/player/play","PUT")}}
    else{/* repeat-one makes Spotify replay the same song on "next": like its own app, drop to repeat-all first */
      if(s&&s.rep==="track"){s.rep="context";await spApi("/me/player/repeat?state=context","PUT").catch(()=>{})}
      await spApi(kind==="next"?"/me/player/next":"/me/player/previous","POST")}}
  catch(e){if(e.status===404)toast(T("先在 Spotify 里放一首","Play something in Spotify first"));else if(e.status===403)toast(T("控制需要 Spotify Premium","Control needs Spotify Premium"));else toast(T("Spotify 没响应，再试一次","Spotify didn't respond; try again"))}
  SP.busy=false;
  /* Spotify reports the new song a moment late (longer on speakers): look again until it changes */
  if(kind==="toggle"){setTimeout(spPull,400);return}const was=s&&s.title;[700,1600,3000].forEach(t=>setTimeout(()=>{if(!SP.st||SP.st.title===was)spPull()},t))}
let spVolT=0;function spVol(v){if(!SP.st)return;SP.st.vol=v;if(SP.demo)return;if(SP.free){frAudio().volume=v/100;return}clearTimeout(spVolT);spVolT=setTimeout(()=>spApi("/me/player/volume?volume_percent="+v,"PUT").catch(()=>{}),250)}

/* ---------- free music, no account: internet radio (‹ › change station) and Audius (free
   streaming of artists' own uploads; ‹ › change track). Plays here in an <audio>, with the phone's media controls.
   Mode "free" (tracktor-p1-music); the last channel in tracktor-sp-free ---------- */
/* radio: streams checked to answer an ordinary phone (SomaFM turned out to refuse them); rp = the Radio Paradise
   channel whose now-playing it can read */
const FR_CH=[["radio","https://media-ssl.musicradio.com/ChillMP3","Smooth Chill"],["radio","https://0nlineradio.radioho.st/technolovers-deep-house","Deep House"],
  ["radio","https://0nlineradio.radioho.st/lounge-ibiza-chillout-lounge","Ibiza Chillout"],["radio","https://stream.nightride.fm/chillsynth.mp3","Chillsynth"],
  ["radio","https://stream.nightride.fm/datawave.mp3","Datawave"],["radio","https://stream.radioparadise.com/mellow-128","Radio Paradise Mellow",1],["radio","https://stream.radioparadise.com/global-128","Radio Paradise Global",3],
  ["aud","melodic house","Melodic House"],["aud","organic house","Organic House"],["aud","deep house","Deep House"],["aud","downtempo","Downtempo"],["aud","chillwave","Chillwave"],["aud","melodic techno","Melodic Techno"]]
  .map(([k,id,name,rp],i)=>({k,id,name,rp,uri:k+":"+id,art:"",hue:Math.round(i*137.5)%360}));
/* each channel's cover, drawn once here: a soft two-colour gradient with a glow, the channel's name large, and
   RADIO or AUDIUS small, like a station card (the stations publish no art of their own) */
function frCover(c){const S=320,cv=document.createElement("canvas");cv.width=cv.height=S;const g=cv.getContext("2d"),h=c.hue,h2=(h+55)%360;
  const lg=g.createLinearGradient(0,0,S,S);lg.addColorStop(0,"hsl("+h+" 72% 58%)");lg.addColorStop(1,"hsl("+h2+" 64% 30%)");g.fillStyle=lg;g.fillRect(0,0,S,S);
  const rg=g.createRadialGradient(S*.25,S*.2,0,S*.25,S*.2,S*.75);rg.addColorStop(0,"rgba(255,255,255,.38)");rg.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=rg;g.fillRect(0,0,S,S);
  g.strokeStyle="rgba(255,255,255,.16)";g.lineWidth=2;for(let r=40;r<S*1.2;r+=34){g.beginPath();g.arc(S*.95,S*.95,r,0,7);g.stroke()}
  
  g.fillStyle="#fff";g.font="800 46px -apple-system,Roboto,sans-serif";const words=c.name.split(" "),lines=[];let cur="";
  words.forEach(w=>{const t=cur?cur+" "+w:w;if(g.measureText(t).width>S-48&&cur){lines.push(cur);cur=w}else cur=t});lines.push(cur);
  lines.slice(-3).forEach((l,i,arr)=>g.fillText(l,24,S-30-(arr.length-1-i)*52));
  try{return cv.toDataURL("image/jpeg",.85)}catch(e){return ""}}
/* drawn the first time it's shown, not all at start: thirteen pictures drawn and encoded at once held up the app's first second */
FR_CH.forEach(c=>{let a=null;Object.defineProperty(c,"art",{get(){return a==null?(a=frCover(c)):a},set(v){a=v},enumerable:true,configurable:true})});
/* stations that never name their songs show their own picture (listed with each station in the Radio Browser
   directory; linked, not copied); Smooth Chill's is a see-through wordmark, so it sits small on white */
const FR_LOGO={"radio:https://media-ssl.musicradio.com/ChillMP3":{u:"https://herald.musicradio.com/media/914a4134-9987-41ca-b8b3-5d3f032ff6bf.png",fit:"74% auto",bg:"#fff"},
  "radio:https://0nlineradio.radioho.st/technolovers-deep-house":{u:"https://i.ibb.co/Y7PzyGxb/Deep-House-TL.png"},
  "radio:https://0nlineradio.radioho.st/lounge-ibiza-chillout-lounge":{u:"https://i.ibb.co/jPkfdprq/rb-Ibiza.png"},
  "radio:https://stream.nightride.fm/chillsynth.mp3":{u:"https://f4.bcbits.com/img/0021204033_20.jpg"},
  "radio:https://stream.nightride.fm/datawave.mp3":{u:"https://f4.bcbits.com/img/0021204033_20.jpg"}};
/* a cover never shows empty: the song's art on top, the station's own picture under it, the drawn card at the
   bottom, so whichever fails to load, the next one shows through */
function frLayers(c,song){const L=[],q=u=>"url('"+esc(u)+"')";
  /* four songs or more: the channel's card is the four latest in a 2×2, like a playlist cover */
  if(Array.isArray(song)){if(song.length>=4)song.slice(0,4).forEach((u,i)=>L.push([q(u),"51% 51%",["0 0","100% 0","0 100%","100% 100%"][i]]));song=song[0]}
  if(!L.length&&song&&/^https:/.test(song))L.push([q(song),"cover"]);
  const g=c&&FR_LOGO[c.uri];if(g){L.push([q(g.u),g.fit||"cover"]);if(g.bg)L.push(["linear-gradient("+g.bg+","+g.bg+")","cover"])}
  if(c&&c.art)L.push([q(c.art),"cover"]);
  return L.length?' style="background-image:'+L.map(x=>x[0]).join(",")+';background-size:'+L.map(x=>x[1]).join(",")+';background-repeat:no-repeat;background-position:'+L.map(x=>x[2]||"center").join(",")+'"':''}
/* covers of songs heard lately, for the effects (Cover Flow, the MiniDisc discs): only real song art, never a
   station's drawn card; the addresses are kept (tracktor-md-covers) so a reload still has them, and they are fetched
   again at start so they are ready before the focus page draws */
const MD_K="tracktor-md-covers";
/* a cover the phone's own player handed over (a data: picture, js/sysmusic.js): shrunk to 480 px first (sharp on
   a CD case or a sleeve, small enough that a handful fit in storage) and survive a restart */
/* the phone's player hands over a 480 px jpeg already: kept as it is (decoding and encoding it again cost a frame or
   more on every song change); anything else is scaled down first */
function frCoverData(u){if(!/^data:image\//.test(u||"")||frCoverData.last===u)return;frCoverData.last=u;if(/^data:image\/jpeg/.test(u)&&u.length<160000){frCovers(u);return}const im=new Image();
  im.onload=()=>{try{const c=document.createElement("canvas"),k=Math.min(1,480/Math.max(im.naturalWidth,im.naturalHeight,1));c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
    c.getContext("2d").drawImage(im,0,0,c.width,c.height);frCovers(c.toDataURL("image/jpeg",.8))}catch(e){}};im.src=u}
function frCovers(u,keep){if(typeof MD_COVERS==="undefined"||!u||!/^(https:|data:image\/)/.test(u)||MD_COVERS.some(m=>m.src===u))return;const im=new Image();if(/^https:/.test(u))im.crossOrigin="anonymous";
  const drop=()=>{const i=MD_COVERS.indexOf(im);if(i>=0)MD_COVERS.splice(i,1);frCoversSave()};im.onerror=drop;
  /* the tiny copies kept before (96 px) look blurred beside the others: let them go */
  if(/^data:/.test(u))im.onload=()=>{if(Math.max(im.naturalWidth,im.naturalHeight)<200)drop()};im.src=u;MD_COVERS.push(im);if(MD_COVERS.length>24)MD_COVERS.shift();if(keep!==false)frCoversSave()}
/* written once things are quiet: the list carries a few pictures, and writing it while a song changes or a page
   slides cost frames */
let FRC_T=0;function frCoversSave(){clearTimeout(FRC_T);FRC_T=setTimeout(()=>{const go=frCoversWrite;if(window.requestIdleCallback)requestIdleCallback(go,{timeout:8000});else go()},1500)}
function frCoversWrite(){try{const L=MD_COVERS.map(m=>m.src),d=L.filter(x=>/^data:/.test(x)).slice(-8);localStorage.setItem(MD_K,JSON.stringify(L.filter(x=>/^https:/.test(x)||d.includes(x))))}catch(e){}}
try{(JSON.parse(localStorage.getItem(MD_K)||"[]")||[]).forEach(u=>frCovers(u,false))}catch(e){}
/* each channel's last song cover (tracktor-fr-art), shown on its card in the channel list; a station that never
   names its songs keeps its drawn card */
/* each channel's recent song covers, newest first (tracktor-fr-art; an older copy kept one address, not a list) */
const FR_ART_K="tracktor-fr-art";let FR_ART={};try{FR_ART=JSON.parse(localStorage.getItem(FR_ART_K)||"{}")||{}}catch(e){}
for(const k in FR_ART)if(!Array.isArray(FR_ART[k]))FR_ART[k]=FR_ART[k]?[FR_ART[k]]:[];
function frArt(c,u){if(!c||!/^https:/.test(u||""))return;const L=FR_ART[c.uri]||[];if(L[0]===u)return;FR_ART[c.uri]=[u].concat(L.filter(x=>x!==u)).slice(0,4);
  try{localStorage.setItem(FR_ART_K,JSON.stringify(FR_ART))}catch(e){}}
const FR={a:null,ch:null,q:[],qi:0,meta:0,want:false,host:"https://api.audius.co"};
const frOn=()=>spMode()==="free";
function frLast(){let u="";try{u=localStorage.getItem(SP_K+"-free")||""}catch(e){}return FR_CH.find(c=>c.uri===u)||FR_CH[0]}
function frAudio(){if(FR.a)return FR.a;const a=FR.a=new Audio();a.preload="none";a.crossOrigin="anonymous";
  const st=()=>{const s=SP.st;if(!s)return;s.playing=!a.paused;s.dur=isFinite(a.duration)?a.duration*1000:0;s.pos=a.currentTime*1000;SP.at=Date.now();spPaint();frSession()};
  ["play","pause","loadedmetadata","durationchange"].forEach(k=>a.addEventListener(k,st));a.addEventListener("playing",()=>{FR.dead=0;clearTimeout(FR.dog)});
  a.addEventListener("ended",()=>frStep(1));
  /* the user wants it playing (picked a channel, skipped, pressed play): whenever it can play, it plays */
  const go=()=>{if(FR.want&&a.paused)a.play().catch(()=>{})};["canplay","loadeddata","stalled"].forEach(k=>a.addEventListener(k,go));
  a.addEventListener("error",()=>{const c=FR.ch;if(!c||!a.getAttribute("src"))return;if(c.k==="aud"){frStep(1);return}frSkipDead(c)});
  if(SP.st&&SP.st.vol!=null)a.volume=SP.st.vol/100;return a}
/* the lock screen and the notification shade get the title, the art and the buttons */
function frSession(){if(!("mediaSession" in navigator)||!SP.st)return;const s=SP.st;
  try{navigator.mediaSession.metadata=new MediaMetadata({title:s.title||"",artist:s.artist||"",album:FR.ch?FR.ch.name:"",artwork:(u=>u?[{src:u,sizes:"480x480"}]:[])(/^https:/.test(s.art||"")?s.art:FR.ch&&FR_LOGO[FR.ch.uri]&&!FR_LOGO[FR.ch.uri].bg?FR_LOGO[FR.ch.uri].u:s.art)});
    navigator.mediaSession.playbackState=s.playing?"playing":"paused"}catch(e){}}
function frSessionBind(){if(!("mediaSession" in navigator)||frSessionBind.done)return;frSessionBind.done=1;const m=navigator.mediaSession;
  [["play",()=>spCmd("toggle")],["pause",()=>spCmd("toggle")],["nexttrack",()=>spCmd("next")],["previoustrack",()=>spCmd("prev")]].forEach(([k,f])=>{try{m.setActionHandler(k,f)}catch(e){}})}
async function frAud(path){const r=await fetch(FR.host+path+(path.includes("?")?"&":"?")+"app_name=bG");if(!r.ok)throw new Error(r.status);return (await r.json()).data}
async function frQueue(c){let list=[];try{list=await frAud("/v1/tracks/search?query="+encodeURIComponent(c.id)+"&limit=50")}catch(e){}
  if(list.length<8){try{list=list.concat(await frAud("/v1/tracks/trending?genre=Electronic&limit=50"))}catch(e){}}
  list=list.filter(t=>t&&t.is_streamable!==false&&t.duration>90&&t.duration<1500);for(let i=list.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[list[i],list[j]]=[list[j],list[i]]}return list}
function frSetTrack(t){const s=SP.st,a=frAudio();frBeatReset("aud:"+t.id);if(t.artwork&&t.artwork["480x480"]){frCovers(t.artwork["480x480"]);frArt(FR.ch,t.artwork["480x480"])}Object.assign(s,{title:t.title,artist:t.user&&t.user.name||"",art:(t.artwork&&(t.artwork["480x480"]||t.artwork["150x150"]))||(FR.ch&&FR.ch.art)||"",dur:(t.duration||0)*1000,pos:0});
  a.src=FR.host+"/v1/tracks/"+t.id+"/stream?app_name=bG";FR.want=true;a.play().catch(()=>{});SP.at=Date.now();spPaint();frSession()}
async function frMeta(){const c=FR.ch;if(!c||!c.rp)return;try{const j=await (await fetch("https://api.radioparadise.com/api/now_playing?chan="+c.rp)).json();
  if(j&&SP.st&&FR.ch===c){SP.st.title=j.title||c.name;SP.st.artist=j.artist||"";if(j.cover_med){SP.st.art=j.cover_med;frCovers(j.cover_med);frArt(c,j.cover_med)}spPaint();frSession()}}catch(e){}}
async function frPlay(c){frBeatOn();FR.ch=c;FR.retry=0;clearInterval(FR.meta);try{localStorage.setItem(SP_K+"-free",c.uri)}catch(e){}frSessionBind();const a=frAudio();
  SP.st=Object.assign(SP.st||{},{title:c.name,artist:c.k==="radio"?T("电台","Radio"):"Audius",art:c.art,dur:0,pos:0,playing:false,ctx:c.uri,device:T("薄g","bG"),shuf:false,rep:"off"});spPaint();
  frBeatReset(c.uri);FR.want=true;if(c.k==="radio"){a.src=c.id;a.play().catch(()=>{});frWatch(c);if(c.rp){frMeta();FR.meta=setInterval(()=>{if(!document.hidden)frMeta()},20000)}return}
  FR.q=await frQueue(c);FR.qi=0;if(FR.ch!==c)return;if(!FR.q.length){toast(T("Audius 现在连不上","Audius isn't answering"));return}frSetTrack(FR.q[0])}
function frStep(d){const c=FR.ch||frLast();FR.want=true;
  if(c.k==="radio"){const R=FR_CH.filter(x=>x.k==="radio"),i=R.indexOf(c);frPlay(R[(i+d+R.length)%R.length]);return}
  if(d<0&&FR.a&&FR.a.currentTime>4){FR.a.currentTime=0;return}
  if(!FR.q.length){frPlay(c);return}FR.qi=(FR.qi+d+FR.q.length)%FR.q.length;frSetTrack(FR.q[FR.qi])}
function frCmd(kind){const a=frAudio();if(kind==="chprev"||kind==="chnext"){const c=FR.ch||frLast(),i=FR_CH.indexOf(c),n=FR_CH.length;frPlay(FR_CH[(i+(kind==="chnext"?1:-1)+n)%n]);return}if(kind==="toggle"){if(!FR.ch||!a.src){frPlay(frLast());return}if(a.paused){FR.want=true;a.play().catch(()=>{})}else{FR.want=false;a.pause()}return}
  if(kind==="next"||kind==="prev"){frStep(kind==="next"?1:-1);return}}
/* the music groove from what actually plays: the sound goes through an analyser (only while the groove effect is on),
   the low end's energy is watched for kicks 40 times a second, and every two seconds the last eight seconds are autocorrelated for a
   tempo between 70 and 180 BPM; tempo, loudness and where the last kick fell go into SP_BPM under the playing id, which
   spBeat already turns into the page's beat. Once two answers in a row agree it rests 10 s, then listens again */
const FB={ctx:null,an:null,buf:null,env:[],t0:0,last:0,id:null,tm:0,rest:0,ok:0,calc:0,lv:0};
function frBeatReset(id){FB.id=id;FB.env=[];FB.t0=0;FB.rest=FB.ok=0;if(SP.st)SP.st.id=id;delete SP_BPM[id]}
function frBeatOn(){frAudio();if(FB.ctx||(typeof grooveOn==="function"&&!grooveOn()))return;try{const C=window.AudioContext||window.webkitAudioContext,ctx=FB.ctx=new C();
    const src=ctx.createMediaElementSource(FR.a),an=FB.an=ctx.createAnalyser();an.fftSize=1024;an.smoothingTimeConstant=0;src.connect(an);an.connect(ctx.destination);FB.buf=new Uint8Array(an.frequencyBinCount)}catch(e){FB.ctx=null;return}
  const lowBins=Math.max(2,Math.round(150/(FB.ctx.sampleRate/1024)));
  /* only while the radio plays and the page shows: paused or hidden the loop stops, and playing or coming back starts it again */
  const tick=()=>{FB.tm=0;if(!FR.a||FR.a.paused||document.hidden||!grooveOn())return;const rest=FB.rest-performance.now();if(rest>0){FB.tm=setTimeout(tick,rest);return}FB.tm=setTimeout(tick,25);FB.an.getByteFrequencyData(FB.buf);
    let e=0;for(let i=1;i<=lowBins;i++)e+=FB.buf[i];e/=lowBins*255;const now=FR.a.currentTime,E=FB.env;if(E.length&&(now<E[E.length-1][0]||now-E[E.length-1][0]>.5))E.length=0;FB.env.push([now,e]);while(FB.env.length&&now-FB.env[0][0]>8)FB.env.shift();FB.lv=FB.lv*.98+e*.02;
    if(performance.now()-FB.calc>2000&&FB.env.length>200){FB.calc=performance.now();frTempo()}};
  const go=FB.go=()=>{if(!FB.tm)tick()};FR.a.addEventListener("play",go);FR.a.addEventListener("playing",go);document.addEventListener("visibilitychange",go);
  if(FB.ctx.state==="suspended")FB.ctx.resume();tick()}
function frTempo(){const E=FB.env,n=E.length,dt=(E[n-1][0]-E[0][0])/(n-1);if(!(dt>0))return;
  /* onset strength: how much the energy rises over its recent average */
  const on=[];let avg=E[0][1];for(let i=0;i<n;i++){avg=avg*.9+E[i][1]*.1;on.push(Math.max(0,E[i][1]-avg))}
  let best=0,bl=0;for(let bpm=70;bpm<=180;bpm+=1){const lag=Math.round(60/bpm/dt);if(lag<2||lag>=n/2)continue;let s=0;for(let i=lag;i<n;i++)s+=on[i]*on[i-lag];s/=(n-lag);if(s>best){best=s;bl=bpm}}
  /* finer: the same over four beats, between the samples, within 4% of it */
  if(bl){let b4=0,f=bl;for(let q=bl*.96;q<=bl*1.04;q+=.25){const L=240/q/dt,k=Math.floor(L),w=L-k;if(k+1>=n*.7)continue;let s=0;for(let i=k+1;i<n;i++)s+=on[i]*(on[i-k]*(1-w)+on[i-k-1]*w);s/=n-k-1;if(s>b4){b4=s;f=q}}bl=f}
  if(!bl||best<1e-5)return;let pk=0,pt=E[n-1][0];for(let i=Math.max(0,n-Math.round(60/bl/dt)*2);i<n;i++)if(on[i]>pk){pk=on[i];pt=E[i][0]}
  const id=FB.id;if(!id||!SP.st||SP.st.id!==id)return;const old=SP_BPM[id];
  const same=old&&Math.abs(old.t-bl)<old.t*.02;SP_BPM[id]={t:same?old.t*.6+bl*.4:bl,e:Math.min(1,FB.lv*2.2),ph:pt};
  FB.ok=same?FB.ok+1:0;if(FB.ok>=2){FB.ok=0;FB.rest=performance.now()+10000}if(!same)spBeat.last=null;spGroove()}

/* a station that fails, or hasn't made a sound 10 s after it was picked, gives way to the next one by itself; after
   every station has failed in a row it stops trying */
function frSkipDead(c){clearTimeout(FR.dog);if(FR.ch!==c||!FR.want)return;FR.dead=(FR.dead||0)+1;
  if(FR.dead>=FR_CH.filter(x=>x.k===c.k).length){FR.dead=0;FR.want=false;toast(T("电台都连不上，稍后再试","No station answers; try later"));return}frStep(1)}
function frWatch(c){clearTimeout(FR.dog);FR.dog=setTimeout(()=>{const a=FR.a;if(FR.ch===c&&FR.want&&a&&(a.paused||a.currentTime<.5))frSkipDead(c)},10000)}
/* the channel grid in the full player */
function frGrid(f){const old=f.querySelector(".sp-grid"),top=old?old.scrollTop:-1,cur=FR.ch&&FR.ch.uri,sec=(k,t)=>'<p class="eyebrow fr-h">'+t+'</p>'+FR_CH.map((c,i)=>c.k!==k?'':'<button class="sp-cell'+(c.uri===cur?' on':'')+'" type="button" data-fi="'+i+'"><span class="sp-cover"'+frLayers(c,FR_ART[c.uri]||[])+'>'+(c.art?'':SPI.note)+(c.uri===cur?'<i class="sp-eq"><i></i><i></i><i></i></i>':'')+'</span><span class="sp-name">'+esc(c.name)+'</span></button>').join("");
  f.innerHTML='<div class="sp-grid fr-grid">'+sec("radio",T("电台","Radio"))+sec("aud",T("可切歌 · Audius","Skippable · Audius"))+'</div><div class="sp-plf"><span></span><button class="circ sp-x" type="button" data-spback aria-label="'+T('返回播放器','Back to the player')+'">'+ICON.x+'</button></div>';
  const g=f.querySelector(".sp-grid"),edge=()=>{g.classList.toggle("up",g.scrollTop>4);g.classList.toggle("dn",g.scrollTop+g.clientHeight<g.scrollHeight-4)};
  /* a re-draw after a pick keeps the place; a fresh open starts at the top, so the stations always show first */
  if(top>0)g.scrollTop=top;edge();g.addEventListener("scroll",edge,{passive:true});
  f.querySelectorAll("[data-fi]").forEach(b=>b.addEventListener("click",()=>{SFX.tap();frPlay(FR_CH[+b.dataset.fi]);frGrid(f)}));
  f.querySelector("[data-spback]").addEventListener("click",()=>{SFX.tap();spPaintSheet()})}

/* ---------- the capsule above the dock ---------- */
const SPI={play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
  pause:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.4"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.4"/></svg>',
  next:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 6.2v11.6a1 1 0 0 0 1.5.86L15 13.4v4.1a1 1 0 0 0 2 0v-11a1 1 0 0 0-2 0v4.1L6.5 5.34A1 1 0 0 0 5 6.2z"/></svg>',
  prev:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.2v11.6a1 1 0 0 1-1.5.86L9 13.4v4.1a1 1 0 0 1-2 0v-11a1 1 0 0 1 2 0v4.1l8.5-5.26A1 1 0 0 1 19 6.2z"/></svg>',
  note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+GLYPH.note()+'</svg>',
  down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  list:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h12M3 12h12M3 18h8"/><path d="M17 18V9l4-1"/><circle cx="15.5" cy="18" r="1.8"/></svg>',
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  rep:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg>',
  rep1:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/><path d="M11 10h1v4" stroke-width="1.8"/></svg>',
  smart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 4h4v4M7 20l14-14M21 16v4h-4M15 15l6 5"/><path d="M6 2.5l1 2.5 2.5 1-2.5 1L6 9.5 5 7 2.5 6 5 5z" fill="currentColor" stroke="none"/></svg>',
  shuf:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5M4 20l17-17M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>'};
/* where the sound comes from, in the corner of the mini player's cover: a broadcast mark for radio (drawn in the
   text colour, no background), the app's own mark for Audius and Spotify */
const SRC_I={radio:'<svg viewBox="-1.5 -1.5 27 27" overflow="visible" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7.8 8.2a5.6 5.6 0 0 0 0 7.6M16.2 8.2a5.6 5.6 0 0 1 0 7.6M5.1 5.5a9.4 9.4 0 0 0 0 13M18.9 5.5a9.4 9.4 0 0 1 0 13M2.4 2.9a13.2 13.2 0 0 0 0 18.2M21.6 2.9a13.2 13.2 0 0 1 0 18.2"/><path d="M9.2 12h1l.9-2 1.6 4.2.9-2.2h1.2"/></svg>',
  aud:'<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#CC0FE0"/><path d="M12 4.6 19.2 17.4H4.8z" fill="#fff"/><path d="M12 10.2 15.6 16.4H8.4z" fill="#CC0FE0"/></svg>',
  /* stroked at 2 units, the same weight as the bar of the skip buttons beside them */
  ch:d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(d<0?'<path d="M14.5 6.5 9 12l5.5 5.5M19 8v8"/>':'<path d="M9.5 6.5 15 12l-5.5 5.5M5 8v8"/>')+'</svg>'};
/* every free source (radio stations and Audius alike) shows the one generic broadcast mark; Spotify shows its own icon */
function srcMark(big){const k=big?' big':'';if(SP.sys)return '<i class="mp-src'+k+'">'+sysMark()+'</i>';if(SP.free)return '<i class="mp-src bare'+k+'">'+SRC_I.radio+'</i>';
  return '<i class="mp-src'+k+'">'+(typeof BRAND!=="undefined"?BRAND.sp:'')+'</i>'}
/* the phone's player sends its cover as text (data:, tens of KB): shown through a short blob: address, so a rebuild of the
   player doesn't read all of it again */
const SP_BLOB=new Map();
function spSrc(u){if(!/^data:image\/[\w+.-]+;base64,/.test(u||""))return u;let b=SP_BLOB.get(u);if(b)return b;
  try{const i=u.indexOf(","),t=atob(u.slice(i+1)),n=new Uint8Array(t.length);for(let k=0;k<n.length;k++)n[k]=t.charCodeAt(k);b=URL.createObjectURL(new Blob([n],{type:u.slice(5,i).split(";")[0]}))}catch(e){return u}
  SP_BLOB.set(u,b);if(SP_BLOB.size>8){const [k,v]=SP_BLOB.entries().next().value;SP_BLOB.delete(k);URL.revokeObjectURL(v)}return b}
const spArt=(s,cls)=>{const c=SP.free&&s?(FR.ch||frLast()):null;return '<span class="'+cls+'"'+(c?frLayers(c,s.art):s&&s.art?' style="background-image:url(\''+esc(spSrc(s.art))+'\')"':'')+'>'+(c||s&&s.art?'':SPI.note)+'</span>'};
/* easter egg: while music plays, the bricks, the days trained and the start key bounce on the beat (css html.groove) */
/* the beat: each song's tempo and energy from ReccoBeats (free, no key; Spotify no longer gives new apps audio features),
   looked up by the Spotify track id; the moves then land on the song's beats, timed from where it is playing now */
const SP_BPM={};
async function spTempo(id){if(!id||SP_BPM[id]!==undefined)return SP_BPM[id];if(/^sys:/.test(id))return SP_BPM[id]=null;/* the phone's player gives no Spotify id: nothing to look up */SP_BPM[id]=null;
  try{const r=await fetch("https://api.reccobeats.com/v1/audio-features?ids="+encodeURIComponent(id));if(r.ok){const j=await r.json(),f=(j.content||[])[0];if(f&&f.tempo>30)SP_BPM[id]={t:+f.tempo,e:+f.energy||.6}}}catch(e){}
  return SP_BPM[id]}
function spBeat(){const de=document.documentElement,s=SP.st,b=s&&SP_BPM[s.id];if(!b){["--beat","--bd"].forEach(v=>de.style.removeProperty(v));delete de.dataset.amp;return}
  const bpm=b.t>160?b.t/2:b.t,beat=60/bpm,pos=(spNow()||0)/1000-(b.ph||0);
  /* restyling the page costs a little, so only when the song changes or the timing has drifted (a seek) */
  const anchor=performance.now()/1000-pos,L=spBeat.last;
  const dr=L?((anchor-L.anchor)%beat+beat)%beat:0;if(L&&L.id===s.id&&(dr<.08||dr>beat-.08))return;spBeat.last={id:s.id,anchor};
  de.style.setProperty("--beat",beat.toFixed(3)+"s");de.style.setProperty("--bd",(-(pos%beat)).toFixed(3)+"s");de.dataset.amp=b.e<.45?"lo":b.e>.75?"hi":"mid"}
function spGroove(){const de=document.documentElement,s=SP.st,on=!!(s&&s.playing)&&!document.hidden&&(typeof grooveOn!=="function"||grooveOn())&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
  de.classList.toggle("groove",on);if(on&&s.id){if(SP.free)spBeat();else if(SP_BPM[s.id]===undefined)spTempo(s.id).then(spBeat);else spBeat()}
  if(on&&SP.free&&FB.go)FB.go()}
/* in the App, while bG itself plays (Spotify inside bG, the free radio), a native media session takes the headphone
   keys (MediaPlugin own); the phone's player mode leaves them to that player */
const SPO={k:"",bound:0};
function spOwn(){const bm=IN_APP&&window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.BgMedia;if(!bm||!bm.own)return;const s=SP.st;
  const on=!!s&&!SP.sys&&!SP.demo&&(SP.free||(spMode()==="on"&&!!SPW.dev&&s.did===SPW.dev));
  const k=on?[s.playing,s.title,s.artist].join("|"):"";if(k===SPO.k)return;SPO.k=k;
  if(on&&!SPO.bound){SPO.bound=1;bm.addListener("key",e=>{const c=e&&e.cmd,p=!!(SP.st&&SP.st.playing);
    if(c==="next"||c==="prev")spCmd(c);else if(c==="play"&&!p||c==="pause"&&p)spCmd("toggle")})}
  try{bm.own(on?{on:true,playing:!!s.playing,title:s.title||"",artist:s.artist||""}:{on:false})}catch(e){}}
function spPaint(){spGroove();spOwn();if(typeof lampSync==="function")lampSync();let el=document.getElementById("mini");const on=SP.demo||SP.free||SP.sys||(spMode()==="on"&&SP.tok);
  document.body.classList.toggle("has-mini",!!on);fsidePaint();if(!on){if(el)el.remove();if(window.LS_SUB&&LS_SUB.el)lySub();return}
  if(!el){el=document.createElement("div");el.id="mini";el.className="mini-pl";document.body.appendChild(el);
    el.addEventListener("click",e=>{if(el.dataset.swiped){delete el.dataset.swiped;return}const b=e.target.closest("[data-sp]");if(b){e.stopPropagation();if(b.dataset.sp==="lysub"){if(Date.now()-(LS_SUB.held||0)<700)return;lySubToggle();return}if(Date.now()-(SP.chHeld||0)<600)return;spCmd(b.dataset.sp);return}
      spOpen()});
    /* free radio: hold the next button to change channel; a see-through fill sweeps across the cover from the left,
       and when it covers it the channel changes; let go before that and it's an ordinary skip */
    let hT=0;const hEnd=()=>{clearTimeout(hT);hT=0;const f=el.querySelector(".mp-hold>i");if(f){f.style.transition="transform .2s ease-out";f.style.transform="translateX(-101%)"}};
    el.addEventListener("pointerdown",e=>{const b=e.target.closest('[data-sp="next"]');if(!b||!SP.free)return;const f=el.querySelector(".mp-hold>i");if(!f)return;
      f.style.transition="none";f.style.transform="translateX(-101%)";void f.offsetWidth;f.style.transition="transform .5s linear";f.style.transform="translateX(0)";
      hT=setTimeout(()=>{hT=0;SP.chHeld=holdAt=Date.now();buzz("hold");SFX.tap();spCmd("chnext");f.style.transition="opacity .35s";f.style.opacity="0";setTimeout(()=>{f.style.transition="none";f.style.transform="translateX(-101%)";f.style.opacity=""},350)},HOLD_MS)});
    ["pointerup","pointercancel","pointerleave"].forEach(k=>el.addEventListener(k,()=>{if(hT)hEnd()}));
    /* a sideways swipe on the bar changes the song: right for the next, left for the previous (like turning a page forward) */
    let x0=null,y0=0,dx=0,ex=0;const sp=Motion.speed(),back=v=>{const x=ex;ex=0;el.style.transition="";el.style.translate="";if(!x||Motion.calm()||!el.animate)return;const m=Motion.ease(-x,v);el.animate([{translate:x+"px 0"},{translate:"0 0"}],m)};
    /* the bar follows with the independent translate property (composited, no restyle of what's inside); the song
       changes once the bar has sprung back, so redrawing it doesn't stall the spring */
    el.addEventListener("touchstart",e=>{if(spSkipLocked()){x0=null;return}x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=0;sp.start(x0,e.timeStamp)},{passive:true});
    el.addEventListener("touchmove",e=>{if(x0==null)return;sp.move(e.touches[0].clientX,e.timeStamp);dx=e.touches[0].clientX-x0;if(Math.abs(dx)>Math.abs(e.touches[0].clientY-y0)&&Math.abs(dx)>8){el.style.transition="none";ex=60*Math.tanh(dx/120);el.style.translate=ex.toFixed(1)+"px 0"}},{passive:true});
    el.addEventListener("touchcancel",()=>{x0=null;back(0)},{passive:true});
    el.addEventListener("touchend",e=>{if(x0==null)return;x0=null;back(sp.end(e.timeStamp)/2);
      if(Math.abs(dx)>50){el.dataset.swiped=1;setTimeout(()=>delete el.dataset.swiped,400);el.classList.remove("flick");void el.offsetWidth;el.classList.add("flick");const c=dx>0?"next":"prev";spCmd.at=Date.now();setTimeout(()=>spCmd(c,undefined,true),260)}})}
  const s=SP.st;
  const last=(!s||!s.title)&&spLast();
  /* the bar is rebuilt only when what it shows changes: a stream fires status events often, and every rebuild
     restarts the cover's loading, so on a phone the drawn card underneath could stay showing; a new cover is
     fetched first and the bar drawn again once it has arrived */
  if(s&&/^https:/.test(s.art||"")&&spPaint.art!==s.art){spPaint.art=s.art;const im=new Image(),u=s.art;im.onload=()=>{if(SP.st&&SP.st.art===u){el._h="";spPaint()}};im.src=u}
  const h='<span class="mp-artw">'+spArt(s,"mp-art")+'<i class="mp-hold" aria-hidden="true"><i></i></i>'+'</span>'+'<span class="mp-t"><b>'+esc(s&&s.title||(SP.free?frLast().name:last?T("继续放「"+last.name+"」","Play "+last.name):T("Spotify 没在播放","Nothing playing")))+'</b><small>'+srcMark()+esc(s&&s.title?s.artist:last?T("上次的歌单","Your last playlist"):(s&&s.device)||"")+'</small></span>'
    +'<button class="mp-b mp-p" data-sp="prev" aria-label="'+T("上一首","Previous")+'">'+SPI.prev+'</button>'
    +'<button class="mp-b mp-ly'+(window.LS_SUB&&LS_SUB.on?' on':'')+'" data-sp="lysub" aria-pressed="'+!!(window.LS_SUB&&LS_SUB.on)+'" aria-label="'+T("歌词字幕","Lyrics subtitles")+'">'+LY_ICON+'</button>'
    +'<button class="mp-b" data-sp="toggle" aria-label="'+T("播放 / 暂停","Play / pause")+'">'+(s&&s.playing?SPI.pause:SPI.play)+'</button>'
    +'<button class="mp-b mp-n" data-sp="next" aria-label="'+T("下一首","Next")+'">'+SPI.next+'</button><i class="mp-bar"></i>';
  if(el._h!==h){el._h=h;el.innerHTML=h;spKeyIn(el);const ly=el.querySelector(".mp-ly");if(ly&&typeof holdBind==="function")holdBind(ly,()=>{LS_SUB.held=Date.now();lyrSrcOpen()})}
  el.classList.toggle("playing",!!(s&&s.playing));if(window.LS_SUB&&LS_SUB.on&&!LS_SUB.el)lySub();spTick();if(spSheetOpen()&&SP.view!=="pl")spPaintSheet();else if(SP.view==="pl")spMarkPl()}
/* the player drawn again with play become pause, or back: only then its icon comes in */
function spKeyIn(el){const on=!!(SP.st&&SP.st.playing);if(el._on!=null&&el._on!==on)Motion.icon(el.querySelector('[data-sp="toggle"] svg'));el._on=on}
function spTick(){const s=SP.st,el=document.getElementById("mini");if(!el||!s)return;const p=s.dur?spNow()/s.dur:0;el.style.setProperty("--p",p);
  document.querySelectorAll(".sp-full").forEach(f=>{if(f.querySelector(".sp-prog.drag"))return;f.style.setProperty("--p",p);const t=f.querySelectorAll(".sp-time span");if(t.length===2){t[0].textContent=spFmt(spNow());t[1].textContent=s.dur?"-"+spFmt(s.dur-spNow()):SP.sys?"":T("直播","Live")}})}
/* a wide screen (an open foldable or a tablet: 600 wide and more, not a phone on its side) splits the focus page:
   the workout on the left, and on the right the song playing with a big cover, or, with no music, the app itself
   (css/wide.css, html.split) */
const SPLIT_MQ=matchMedia("(min-width:600px) and (min-height:480px)");
function splitSet(){document.documentElement.classList.toggle("split",SPLIT_MQ.matches);fsidePaint()}
function fsidePaint(){let el=document.getElementById("fside");if(!SPLIT_MQ.matches||!document.body.classList.contains("has-mini")){if(el)el.remove();return}
  if(!el){el=document.createElement("div");el.id="fside";el.className="fside";document.body.appendChild(el);
    el.addEventListener("click",e=>{const b=e.target.closest("[data-sp]");if(b){if(/^(next|prev)$/.test(b.dataset.sp)&&spSkipLocked())return;spCmd(b.dataset.sp);SFX.tap()}})}
  const s=SP.st||{},last=!s.title&&spLast(),
    h='<div class="sp-full">'+spArt(s,"sp-art"+(s.playing?" on":""))+'<div class="sp-meta"><b>'+esc(s.title||(SP.free?frLast().name:last?last.name:T("没在播放","Nothing playing")))+'</b><span class="muted">'+esc(s.artist||"")+'</span></div>'
    +'<div class="sp-prog"><i></i></div><div class="sp-time n muted"><span></span><span></span></div>'
    +'<div class="sp-ctl"><button class="mp-b" data-sp="prev" aria-label="'+T("上一首","Previous")+'">'+SPI.prev+'</button><button class="mp-b hgo sp-big" data-sp="toggle" aria-label="'+T("播放 / 暂停","Play / pause")+'">'+(s.playing?SPI.pause:SPI.play)+'</button><button class="mp-b" data-sp="next" aria-label="'+T("下一首","Next")+'">'+SPI.next+'</button></div></div>';
  if(el._h!==h){el._h=h;el.innerHTML=h;spKeyIn(el)}}
SPLIT_MQ.addEventListener("change",splitSet);splitSet();
/* jump to a point in the song: the phone's player (when it allows seeking), a free song from Audius (not live radio), or
   Spotify. Returns false when this one can't be moved */
function spCanSeek(){const s=SP.st;if(!s||!s.dur||SP.demo)return false;if(SP.sys)return s.canSeek!==false;if(SP.free)return !!(FR.a&&isFinite(FR.a.duration));return true}
function spSeek(ms){const s=SP.st;if(!spCanSeek())return false;ms=Math.max(0,Math.min(s.dur-500,ms));s.pos=ms;SP.at=Date.now();
  if(SP.sys){const bm=typeof sysBM==="function"&&sysBM();if(bm)bm.control({pkg:SYS.pkg||undefined,action:"seek",ms}).catch(()=>{})}
  else if(SP.free){try{FR.a.currentTime=ms/1000}catch(e){}}
  else spApi("/me/player/seek?position_ms="+Math.round(ms),"PUT").catch(()=>{});
  LY.at=-2;if(window.LS_SUB)LS_SUB.at=-99;spTick();if(typeof lyrSync==="function")lyrSync();return true}
const spFmt=ms=>{const t=Math.max(0,Math.round(ms/1000));return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")};

/* ---------- the full player (bottom sheet) ---------- */
const spSheetOpen=()=>!!document.querySelector(".sheet.on .sp-full");
function spOpen(){SP.view="player";openSheet('<div class="sh-h"><span class="sp-srch" role="button" tabindex="0" aria-label="'+T('音乐设置（长按）','Music settings (hold)')+'">'+srcMark(1)+'</span></div><div class="sp-wrap'+(LY.on?' lyr':'')+'"><div class="sp-lyr" aria-live="off"></div><div class="sp-full"></div></div>');
  spPaintSheet();
  lyrPaint();const h=document.querySelector(".sheet.on .sp-srch");if(h&&typeof holdOpen==="function")holdOpen(h,()=>bridge("p1:music"));
  /* the phone's player: a tap on its mark chooses which music app (js/sysmusic.js) */
  if(h)h.addEventListener("click",()=>{if(SP.sys&&typeof sysPick==="function")sysPick()})}
/* ---------- lyrics: the song's words in place of its cover (the key at the top of the full player), from LRCLIB (free,
   no key). Timed lyrics follow the song, the line being sung in the middle and bright; untimed ones just scroll.
   Remembered per song for this run; the view itself (on or off) is remembered (tracktor-p1-lyr) ---------- */
const LY_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-4.5 3.5v-3.5H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z"/><path d="M9 9.5v2.5M9 9.5h1.6M13.5 9.5V12M13.5 9.5h1.6" stroke-width="2.2"/></svg>';
/* the grip's side: a phone with the tab on its left or right edge */
const LY_GRIP_L='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="2.5" width="13" height="19" rx="2.5"/><path d="M5.5 9h3a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-3z" fill="currentColor"/></svg>';
const LY_GRIP_R='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="2.5" width="13" height="19" rx="2.5"/><path d="M18.5 9h-3a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h3z" fill="currentColor"/></svg>';
const LY={on:(()=>{try{return localStorage.getItem(PK+"lyr")==="1"}catch(e){return false}})(),cache:new Map(),missAt:{},key:"",at:-1,t:0};
/* a lyric server's reply as text; LY.net keeps what went wrong last (an HTTP status, or "net" when it didn't answer),
   so the Lyric sources panel can say whether a server had nothing or couldn't be reached */
async function lyrText(url,headers){try{if(IN_APP&&window.Capacitor&&window.Capacitor.Plugins.BgNative){const r=await window.Capacitor.Plugins.BgNative.fetchText(headers?{url,headers}:{url});
    if(!r||r.status>=400){if(!r||r.status!==404)LY.net=r?r.status:"net";return ""}return r.text||""}
  const r=await fetch(url);if(!r.ok){if(r.status!==404)LY.net=r.status;return ""}return r.text()}catch(e){LY.net="net";return ""}}
/* credits (作词 : …, Producer: …) aren't lyrics: dropped */
const LY_CRED=/^(作词|作曲|编曲|改编词|改编|合声|歌手名|制作人|监制|混音|母带|混音\/母带|企划|宣发|封面|艺人|统筹|录音|和声|吉他|贝斯|鼓|弦乐|钢琴|出品|发行|OP|SP|ISRC|Lyrics|Lyricist|Composer|Arranger|Producer|Mixing|Mastering)[^:：]{0,12}[:：]/i;
function lyrLrc(t){const out=[];String(t||"").split(/\r?\n/).forEach(l=>{const ts=[...l.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)],w=l.replace(/\[[^\]]*\]/g,"").trim();
    if(LY_CRED.test(w)||/^[^:：]{1,16}\s[:：]/.test(w))return;ts.forEach(m=>out.push({t:(+m[1]*60+ +String(m[2]).replace(":","."))*1000,w}))});
  out.sort((a,b)=>a.t-b.t);while(out.length&&!out[0].w)out.shift();return out.length>2?{sync:1,lines:out}:null}
function lyrParse(j){if(!j)return null;if(j.syncedLyrics){const r=lyrLrc(j.syncedLyrics);if(r)return r}
  if(j.plainLyrics)return {sync:0,lines:j.plainLyrics.split(/\r?\n/).map(w=>({t:0,w:w.trim()})).filter(l=>!LY_CRED.test(l.w))};if(j.instrumental)return {sync:0,lines:[],inst:1};return null}
/* Traditional ⇄ Simplified: a player may say 周杰倫 where a server says 周杰伦 (or the other way round); names are
   compared in Simplified, and a lookup that finds nothing is tried again in the other script */
let LY_T2S=null;
function lyrT2S(x){x=String(x||"");if(typeof HANT_MAP==="undefined")return x;if(!LY_T2S){LY_T2S={};for(const k in HANT_MAP)if(!LY_T2S[HANT_MAP[k]])LY_T2S[HANT_MAP[k]]=k}return [...x].map(c=>LY_T2S[c]||c).join("")}
function lyrS2T(x){x=String(x||"");return typeof s2t==="function"?s2t(x):x}
const lyrNorm=x=>lyrT2S(x).toLowerCase().replace(/[\s()（）\[\]【】《》〈〉「」『』“”‘’\-–—'"·.,:!?！？：，。]/g,"");
/* words too common to tell two artists apart: "of" in 《The Art of Explanation》 is in many a singer's name */
const LY_STOP=new Set(["the","of","and","a","an","to","in","on","at","for","with","feat","ft","vs","by","my","me","you","de","la","le","el","los","das","der","die"]);
/* a name part worth comparing: two characters of Chinese, Japanese or Korean, or three letters that aren't a common word */
const lyrPartOk=x=>/[぀-ヿ㐀-鿿가-힯]/.test(x)?x.length>=2:x.length>=3&&!LY_STOP.has(x);
/* an artist can go by different names on different services (白浩贤BlueC here, 白浩贤 or 布鲁昔 there): any part of the
   name counts, split where Chinese meets Latin letters */
const lyrParts=a=>String(a||"").split(/[\s,，、&\/;《》「」『』“”()（）\[\]【】]+|(?<=[㐀-鿿])(?=[A-Za-z])|(?<=[A-Za-z])(?=[㐀-鿿])/).map(lyrNorm).filter(lyrPartOk);
/* how well a search result fits the song playing: the name (4 the same, 2 one inside the other), the artist (3), the
   length (3 within 1.5 s, 2 within 3 s, 1 within 5 s), timed lyrics a little ahead. ok: good enough to use unasked.
   When the artist is known it has to match: many songs share a name. A song listed under another artist passes only
   with the same name and the same length to the second (the same recording, the artist under another name there). Both
   lengths known and more than 10 s apart: another recording, never used unasked */
function lyrFit(s,title,artist,dur){const tn=lyrNorm(title),n=lyrNorm(s.name),t=n===tn?4:n&&tn&&(n.includes(tn)||tn.includes(n))?2:0,want=lyrParts(artist||LY.wantA);
  const a=want.length&&(s.artists||[]).some(x=>{const xs=lyrParts(x.name).concat(lyrNorm(x.name)).filter(Boolean);return want.some(w=>xs.some(y=>y.includes(w)||w.includes(y)))})?3:0;
  const d=dur&&s.duration?Math.abs(s.duration-dur):1e9,dd=d<1500?3:d<3000?2:d<5000?1:0;
  return {sc:t+a+dd+(s.pref||0)*.5,t,ok:!!t&&!(d<1e9&&d>10000)&&(want.length?(a?t+a+dd>=6:t===4&&d<1000):t+dd>=6)}}
/* not a song, so no lyrics are looked up: longer than 15 minutes (an audiobook chapter, a podcast, a mix), or named
   like a chapter ("Track 1", "Chapter 3 - …", "第 12 章", "01"; a bare "22" or "1999" can be a song) */
const LY_NOTSONG=/^\s*(?:(?:track|chapter|part|kapitel|disc|cd|ch\.?)\s*\d+|0\d+)(?:\s*[-–—:._].*)?\s*$|^\s*第\s*[\d一二三四五六七八九十百千零〇两]+\s*[章节集回部卷讲课]/i;
const lyrNotSong=(title,dur)=>dur>15*60000||LY_NOTSONG.test(String(title||""));
const lyrFits=(songs,title,artist,dur)=>(songs||[]).map(s=>[lyrFit(s,title,artist,dur),s]).filter(x=>x[0].ok).sort((x,y)=>y[0].sc-x[0].sc).map(x=>x[1]);
const lyrPickSong=(songs,title,artist,dur)=>lyrFits(songs,title,artist,dur)[0]||null;
/* each lyric server lists what its search finds ({id, name, artists:[{name}], duration in ms, get() → the lyrics});
   lyrVia picks the one that fits and fetches its words, keeping which one it was (cid, nm, ar); one without timed words
   (a server lists the same song several times) leaves it to the next, up to three */
async function lyrVia(x,title,artist,dur){let first=null;for(const c of lyrFits(await x.s(title,artist,dur),title,artist,dur).slice(0,3)){
    const r=await c.get();if(!r)continue;r.cid=String(c.id);r.nm=c.name;r.ar=(c.artists||[]).map(a=>a.name).join(" / ");if(r.sync)return r;if(!first)first=r}
  return first}
/* NetEase Cloud Music: the most Chinese songs (app only: no CORS) */
const LY_163={Referer:"https://music.163.com/"};
async function lysNetease(title,artist,dur){if(!IN_APP)return [];const q=encodeURIComponent((title+" "+(artist||"")).trim());
  const get=id=>async()=>{try{const l=JSON.parse(await lyrText("https://music.163.com/api/song/lyric?id="+id+"&lv=-1&kv=-1&tv=-1",LY_163)||"{}");if(l.nolyric||l.pureMusic)return {sync:0,lines:[],inst:1};return lyrLrc(l.lrc&&l.lrc.lyric)}catch(e){return null}};
  const look=async(u,map)=>{try{const r=JSON.parse(await lyrText(u,LY_163)||"{}");if(r.code&&r.code!==200)LY.net="163:"+r.code;return ((r.result&&r.result.songs)||[]).map(map).map(x=>Object.assign(x,{get:get(x.id)}))}catch(e){return []}};
  /* two of its public search addresses: when one answers with nothing that fits (it sometimes turns away repeated searches), the other too */
  const a=await look("https://music.163.com/api/search/get?s="+q+"&type=1&limit=10",x=>({id:x.id,name:x.name,artists:x.artists||[],duration:x.duration}));
  return lyrPickSong(a,title,artist,dur)?a:a.concat(await look("https://music.163.com/api/cloudsearch/pc?s="+q+"&type=1&limit=10",x=>({id:x.id,name:x.name,artists:x.ar||[],duration:x.dt})))}
/* LRCLIB: free and open, mostly songs in English, many timed; its results carry the words already */
async function lysLrclib(title,artist,dur){const q=k=>encodeURIComponent(k||""),base="https://lrclib.net/api/",one=j=>j&&j.id!=null?{id:j.id,name:j.trackName,artists:[{name:j.artistName||""}],duration:(j.duration||0)*1000,pref:j.syncedLyrics?1:0,get:async()=>lyrParse(j)}:null;
  let out=[];try{const t=artist?await lyrText(base+"get?track_name="+q(title)+"&artist_name="+q(artist)+(dur>0?"&duration="+Math.round(dur/1000):"")):"";if(t){const c=one(JSON.parse(t));if(c)out.push(c)}}catch(e){}
  for(const u of [base+"search?track_name="+q(title)+"&artist_name="+q(artist),base+"search?q="+q(title+" "+(artist||""))]){if(lyrPickSong(out,title,artist,dur))break;
    try{const a=JSON.parse(await lyrText(u)||"[]");if(Array.isArray(a))out=out.concat(a.slice(0,10).map(one).filter(Boolean))}catch(e){}}
  return out}
/* QQ Music (app only: no CORS; asks for its own page as Referer) */
async function lysQQ(title,artist){if(!IN_APP)return [];const H={Referer:"https://y.qq.com/"};
  try{const req={req:{module:"music.search.SearchCgiService",method:"DoSearchForQQMusicDesktop",param:{query:(title+" "+(artist||"")).trim(),num_per_page:8,page_num:1,search_type:0}}};
    const d=JSON.parse(await lyrText("https://u.y.qq.com/cgi-bin/musicu.fcg?data="+encodeURIComponent(JSON.stringify(req)),H)||"{}"),L=(((d.req||{}).data||{}).body||{}).song;
    return (L&&L.list||[]).map(x=>({id:x.mid,name:x.name,artists:(x.singer||[]).map(a=>({name:a.name})),duration:(x.interval||0)*1000,
      get:async()=>{try{const l=JSON.parse(await lyrText("https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg?songmid="+x.mid+"&format=json&nobase64=1&g_tk=5381",H)||"{}");
        return lyrLrc(String(l.lyric||"").replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(+n)))}catch(e){return null}}}))}catch(e){return []}}
/* Kugou (app only): its lyric search goes by name and length, the file comes back in base64 */
async function lysKugou(title,artist,dur){if(!IN_APP)return [];
  try{const d=JSON.parse(await lyrText("https://lyrics.kugou.com/search?ver=1&man=yes&client=pc&keyword="+encodeURIComponent((artist?artist+" - ":"")+title)+(dur>0?"&duration="+Math.round(dur):""))||"{}");
    return (d.candidates||[]).slice(0,10).map(c=>({id:c.id,name:c.song||"",artists:String(c.singer||"").split(/[、,&\/]/).map(n=>({name:n.trim()})),duration:+c.duration||0,
      get:async()=>{try{const l=JSON.parse(await lyrText("https://lyrics.kugou.com/download?ver=1&client=pc&id="+c.id+"&accesskey="+c.accesskey+"&fmt=lrc&charset=utf8")||"{}");if(!l.content)return null;
        const bin=atob(l.content),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);return lyrLrc(new TextDecoder().decode(u8))}catch(e){return null}}}))}catch(e){return []}}
/* Migu Music (app only): its search hands back each song's timed lyric file */
async function lysMigu(title,artist){if(!IN_APP)return [];
  try{const d=JSON.parse(await lyrText("https://pd.musicapp.migu.cn/MIGUM3.0/v1.0/content/search_all.do?text="+encodeURIComponent((title+" "+(artist||"")).trim())+"&pageNo=1&pageSize=10&searchSwitch="+encodeURIComponent('{"song":1}'))||"{}");
    return (((d.songResultData||{}).result)||[]).filter(x=>x.lyricUrl).map(x=>({id:x.lyricUrl,name:x.name,artists:(x.singers||[]).map(a=>({name:a.name})),get:async()=>lyrLrc(await lyrText(x.lyricUrl))}))}catch(e){return []}}
/* lyrics.ovh: words only (no timing), songs in English; asked by artist and name, so its one answer is that song */
async function lysOvh(title,artist){if(!artist)return [];
  return [{id:artist+"/"+title,name:title,artists:[{name:artist}],get:async()=>{try{const j=JSON.parse(await lyrText("https://api.lyrics.ovh/v1/"+encodeURIComponent(artist)+"/"+encodeURIComponent(title))||"{}");
    return j.lyrics?{sync:0,lines:j.lyrics.split(/\r?\n/).map(w=>({t:0,w:w.trim()}))}:null}catch(e){return null}}}]}
/* the lyric servers (Settings › Advanced › Lyrics, or hold a lyrics key): by default one for songs in English and one for
   songs in Chinese, since every server more is one more wait when a song isn't found. cov: what it covers best; app:
   reachable only from the app */
const LY_SRC=[{id:"lrclib",n:["LRCLIB","LRCLIB"],cov:"en",def:1,s:lysLrclib},{id:"netease",n:["网易云音乐","NetEase Cloud Music"],cov:"zh",def:1,app:1,s:lysNetease},
  {id:"qq",n:["QQ 音乐","QQ Music"],cov:"zh",app:1,s:lysQQ},{id:"kugou",n:["酷狗","Kugou"],cov:"zh",app:1,s:lysKugou},{id:"migu",n:["咪咕音乐","Migu Music"],cov:"zh",app:1,s:lysMigu},{id:"ovh",n:["lyrics.ovh","lyrics.ovh"],cov:"en",s:lysOvh}];
const LY_SRC_K=PK+"lysrc";
/* the order the user dragged the servers into (none yet: songs in Chinese ask the Chinese servers first, songs in
   English the English ones) */
const LY_ORD_K=PK+"lyord";
function lySrcOrd(){try{const a=JSON.parse(localStorage.getItem(LY_ORD_K));if(Array.isArray(a)){const ids=LY_SRC.map(x=>x.id);return a.filter(id=>ids.includes(id)).concat(ids.filter(id=>!a.includes(id)))}}catch(e){}return null}
function lySrcOn(){try{const a=JSON.parse(localStorage.getItem(LY_SRC_K));if(Array.isArray(a))return a}catch(e){}return LY_SRC.filter(x=>x.def).map(x=>x.id)}
/* the name as a lyric server knows it: no "(Live)", "(feat. …)", "- Remastered 2011"; the first of several artists */
const lyrClean=t=>String(t||"").replace(/\s*[(（\[【][^)）\]】]*[)）\]】]\s*/g," ").replace(/\s+-\s+.*(remaster|live|version|edit|mix|版).*$/i,"").trim()||String(t||"");
/* the name with its version, "情非得已 - 温柔版" as 情非得已 (温柔版), the way the servers write it: asked too when the bare name
   finds nothing, for a version has its own length and its own entry. "" when there is none, or it says nothing about the
   recording (a remaster, a guest) */
const lyrFull=t=>{t=String(t||"").trim();if(lyrClean(t)===t||/remaster|重制|feat|ft\.|with |soundtrack|原声|主题曲|片头|片尾|插曲/i.test(t))return "";return t.replace(/\s+-\s+([^()（）]+)$/," ($1)")};
const lyrArtist=a=>String(a||"").split(/\s*(?:,|，|、|&|\/|;| feat\.? | ft\.? | x )\s*/i)[0].trim();
async function lyrFetch(title0,artist0,dur){if(lyrNotSong(title0,dur)){LY.last={t:title0,from:"",tried:[],fail:{},notSong:1};return null}const title=lyrClean(title0),artist=lyrArtist(artist0),cjk=/[぀-ヿ㐀-鿿가-힯]/.test(title+artist),on=lySrcOn();
  const uo=lySrcOrd(),ord=uo?(a,b)=>uo.indexOf(a.id)-uo.indexOf(b.id):(a,b)=>((a.cov==="zh")===cjk?0:1)-((b.cov==="zh")===cjk?0:1),ok=x=>!x.app||IN_APP;
  /* the servers that are on first; only when none of them has the song are the others asked too, so a song counts as
     not found after every server has been tried */
  const list=LY_SRC.filter(x=>on.includes(x.id)&&ok(x)).sort(ord).concat(LY_SRC.filter(x=>!on.includes(x.id)&&ok(x)).sort(ord));
  const vars=[[title,artist]];if(cjk){const sT=lyrT2S(title),sA=lyrT2S(artist),tT=lyrS2T(title),tA=lyrS2T(artist);
    [[sT,sA],[tT,tA]].forEach(v=>{if(!vars.some(w=>w[0]===v[0]&&w[1]===v[1]))vars.push(v)})}
  const full=lyrFull(title0);if(full)vars.push([full,artist]);if(artist&&!vars.some(v=>!v[1]))vars.push([title,""]);LY.wantA=artist0;
  let plain=null;const tried=[];LY.fail={};
  for(const x of list){if(plain&&!on.includes(x.id))break;tried.push(x.id);LY.net=0;let r=null;for(const v of vars){let q=null;try{q=await lyrVia(x,v[0],v[1],dur)}catch(e){}if(q&&(q.sync||!r&&(q.lines.length||q.inst)))r=q;if(r&&(r.sync||r.inst))break}
    if(!r&&LY.net)(LY.fail=LY.fail||{})[x.id]=LY.net;else if(LY.fail)delete LY.fail[x.id];if(r)r.src=x.id;if(r&&r.sync){LY.last={t:title0,from:x.id,tried,fail:LY.fail};return r}if(r&&!plain&&(r.lines.length||r.inst))plain=[r,x.id]}
  LY.last={t:title0,from:plain?plain[1]:"",tried,fail:LY.fail};return plain?plain[0]:null}
/* the lyrics of the song playing, once per song: the player's own, else looked up; both views read LY.cache */
/* "from NetEase": where a song's lyrics came from, shown where the lyrics start */
/* a song whose lyrics were chosen by hand (Lyric sources › the song's line): kept per song, the last 60
   (tracktor-p1-lypick), used before anything else */
const LY_PICK_K=PK+"lypick";
function lyPicks(){try{return JSON.parse(localStorage.getItem(LY_PICK_K))||{}}catch(e){return {}}}
function lyPickSet(key,r){const m=lyPicks();delete m[key];if(r)m[key]=r;const ks=Object.keys(m);ks.slice(0,Math.max(0,ks.length-60)).forEach(k=>delete m[k]);try{localStorage.setItem(LY_PICK_K,JSON.stringify(m))}catch(e){}}
/* every song a lyric server lists for the one playing, best fitting first (only ones whose name is related), for
   choosing by hand when the one found was another artist's song of the same name. A server also lists songs it has no
   words for: each one's lyrics are fetched first, and only those with any are listed, so every row can be chosen */
async function lyrCands(s){const title=lyrClean(s.title),artist=lyrArtist(s.artist),dur=s.dur,seen=new Set();LY.wantA=s.artist;
  const srcs=LY_SRC.filter(x=>x.id!=="ovh"&&(!x.app||IN_APP));
  const run=async(t,a)=>[].concat(...await Promise.all(srcs.map(async x=>{try{return (await x.s(t,a,dur)).map(c=>Object.assign(c,{src:x.id}))}catch(e){return []}})));
  const full=lyrFull(s.title);let all=[].concat(...await Promise.all([run(title,artist)].concat(full?[run(full,artist)]:[])));if(artist&&all.length<6)all=all.concat(await run(title,""));
  const top=all.filter(c=>{const k=c.src+"|"+c.id;if(seen.has(k))return false;seen.add(k);return true}).map(c=>{const a=lyrFit(c,title,artist,dur),b=full?lyrFit(c,full,artist,dur):a;return [b.sc>a.sc?b:a,c]}).filter(x=>x[0].t)
    .sort((a,b)=>b[0].sc-a[0].sc).slice(0,16).map(x=>x[1]);
  const got=await Promise.all(top.map(async c=>{try{const r=await c.get();return r&&(r.lines.length||r.inst)?r:null}catch(e){return null}}));
  return top.map((c,i)=>got[i]&&Object.assign(c,{get:async()=>got[i]})).filter(Boolean).slice(0,12)}
function lyrLoad(s,key){if(!LY.cache.get(key)){const pk=lyPicks()[key];if(pk&&Array.isArray(pk.lines)){LY.cache.set(key,pk);return}}if(s.lyr&&!LY.cache.get(key)){const r=lyrLrc(s.lyr);if(r){r.src="player";LY.cache.set(key,r);return}}if(LY.cache.has(key)&&!(LY.cache.get(key)===null&&Date.now()-(LY.missAt[key]||0)>180000))return;LY.cache.set(key,undefined);
  /* in the App, what the lyrics over other apps already have for the song comes first (js/widget.js wLyKnown), so both show the same */
  (window.wLyKnown?wLyKnown(key):Promise.resolve(null)).then(k=>k||lyrFetch(s.title,s.artist,s.dur)).then(r=>{LY.cache.set(key,r);if(!r)LY.missAt[key]=Date.now();LY.key="";if(SP.st&&(SP.st.title+"|"+SP.st.artist)===key)lyrPaint()})}
/* ---------- lyrics as subtitles: the key on the mini player puts the line being sung (and the next, faint) over the
   bottom of any page, see-through; the bar on top of it drags it up or down (kept in tracktor-p1-lysuby, a share of the
   screen height). Only the bar takes touches, so the page under it works as usual (tracktor-p1-lysub) ---------- */
/* the grip's side (tracktor-p1-lyside, "1" right; in the App the same as the lyrics over other apps') */
function lySide(){try{return localStorage.getItem(PK+"lyside")==="1"?1:0}catch(e){return 0}}
function lySideSet(v){try{localStorage.setItem(PK+"lyside",v?"1":"")}catch(e){}if(LS_SUB.el)LS_SUB.el.classList.toggle("right",!!v);if(window.wLySide)wLySide(v)}
var LS_SUB={on:(()=>{try{return localStorage.getItem(PK+"lysub")==="1"}catch(e){return false}})(),y:(()=>{try{return +localStorage.getItem(PK+"lysuby")||.935}catch(e){return .935}})(),el:null,t:0,at:-2,key:""};
function lySubToggle(){LS_SUB.on=!LS_SUB.on;try{localStorage.setItem(PK+"lysub",LS_SUB.on?"1":"")}catch(e){}SFX.tap();const m=document.getElementById("mini");if(m)m._h="";spPaint();lySub()}
/* in the App with "display over other apps" allowed, the lyrics over other apps show inside the App too (one window,
   js/widget.js wLyOwn): the page's own subtitles only where that can't be */
function lySub(){const want=LS_SUB.on&&!!document.getElementById("mini")&&!(window.wLyOwn&&wLyOwn());clearInterval(LS_SUB.t);
  if(!want){if(LS_SUB.el){LS_SUB.el.remove();LS_SUB.el=null}return}
  if(!LS_SUB.el){const el=LS_SUB.el=document.createElement("div");el.id="lysub";el.setAttribute("aria-live","off");
    el.innerHTML='<i class="ls-grip" role="slider" aria-label="'+T('拖动字幕位置','Drag the subtitles')+'">'+ICON.grip+'</i><p class="ls-cur"></p><p class="ls-nx"></p>';document.body.appendChild(el);
    el.style.top=(LS_SUB.y*100)+"dvh";el.classList.toggle("right",!!lySide());LS_SUB.at=-2;LS_SUB.key="";
    /* the grip sits on the screen's edge, as over other apps: up and down moves the lyrics, across to the other half of the screen moves it to that edge */
    const g=el.querySelector(".ls-grip");let dy=0,x0=0;
    g.addEventListener("pointerdown",e=>{g.setPointerCapture(e.pointerId);dy=e.clientY-el.getBoundingClientRect().top-el.offsetHeight/2;x0=e.clientX;el.classList.add("drag");buzz("hold")});
    g.addEventListener("pointermove",e=>{if(!el.classList.contains("drag"))return;const y=Math.max(.08,Math.min(.95,(e.clientY-dy)/innerHeight));LS_SUB.y=y;el.style.top=(y*100)+"dvh"});
    const up=e=>{if(!el.classList.contains("drag"))return;el.classList.remove("drag");try{localStorage.setItem(PK+"lysuby",LS_SUB.y.toFixed(3))}catch(err){}
      const to=e&&e.clientX>innerWidth/2?1:0;if(e&&Math.abs(e.clientX-x0)>48&&to!==lySide()){lySideSet(to);buzz("land")}};
    g.addEventListener("pointerup",up);g.addEventListener("pointercancel",up)}
  LS_SUB.t=setInterval(lySubTick,250);lySubTick()}
function lySubTick(){const el=LS_SUB.el;if(!el)return;if(document.hidden)return;const s=SP.st||{},key=(s.title||"")+"|"+(s.artist||""),cur=el.querySelector(".ls-cur"),nx=el.querySelector(".ls-nx");
  const put=(a,b,k)=>{if(LS_SUB.at===k&&LS_SUB.key===key)return;LS_SUB.at=k;LS_SUB.key=key;
    /* the next line rolls up into the place of the one just sung, which drifts up and fades; nothing jumps */
    const roll=a&&a===nx.textContent&&cur.textContent&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(!roll){cur.textContent=a;nx.textContent=b;el.classList.toggle("quiet",!a);return}
    const r0=nx.getBoundingClientRect(),gone=cur.cloneNode(true),c0=cur.getBoundingClientRect(),box=el.getBoundingClientRect();
    gone.className="ls-gone";gone.style.cssText="position:absolute;left:"+(c0.left-box.left)+"px;top:"+(c0.top-box.top)+"px;width:"+c0.width+"px;margin:0";el.appendChild(gone);
    cur.textContent=a;nx.textContent=b;el.classList.remove("quiet");
    const r1=cur.getBoundingClientRect(),E=Motion.CURVE,sc=r0.height/(r1.height||1);
    gone.animate([{transform:"none",opacity:1},{transform:"translateY(-70%) scale(.92)",opacity:0}],{duration:350,easing:E}).onfinish=()=>gone.remove();
    cur.animate([{transform:"translate("+((r0.left+r0.width/2)-(r1.left+r1.width/2))+"px,"+(r0.top-r1.top)+"px) scale("+sc+")",opacity:.7},{transform:"none",opacity:1}],{duration:350,easing:E});
    nx.animate([{transform:"translateY(60%)",opacity:0},{transform:"none",opacity:1}],{duration:350,delay:80,easing:E,fill:"backwards"})};
  if(!s.title||SP.demo){put("","",-3);return}
  lyrLoad(s,key);const r=LY.cache.get(key);
  /* still looking: three dots breathing, so the key doesn't look broken */
  if(r===undefined){if(LS_SUB.at===-4&&LS_SUB.key===key)return;put("","",-4);el.classList.remove("quiet");
    cur.innerHTML='<span class="ls-wait" role="img" aria-label="'+T('正在找歌词','Finding lyrics')+'"><i></i><i></i><i></i></span>';return}
  /* no words for this song: a music note when it is instrumental; when nothing was found, the lyrics mark struck out and
     "no lyrics found" for a moment, then nothing (again each time the lyrics are turned on, or the song changes) */
  if(!r||!r.lines.length){const k=r&&r.inst?-8:-5;if(LS_SUB.at===k&&LS_SUB.key===key)return;put("","",k);el.classList.remove("quiet");
    cur.innerHTML='<span class="ls-none" role="img" aria-label="'+(k===-8?T('纯音乐','Instrumental'):T('未找到歌词','No lyrics found'))+'">'+(k===-8?ICON.music:LY_ICON.replace('</svg>','<path d="M3 3l18 18"/></svg>')+'<b>'+T('未找到歌词','No lyrics found')+'</b>')+'</span>';
    if(k===-5){clearTimeout(LS_SUB.nt);const c=cur;LS_SUB.nt=setTimeout(()=>{if(LS_SUB.at===-5&&c.isConnected){const a=c.animate([{opacity:1},{opacity:0}],{duration:350,fill:"forwards"});a.onfinish=()=>{if(LS_SUB.at===-5&&c.isConnected){c.innerHTML="";el.classList.add("quiet")}a.cancel()}}},2500)}
    return}
  if(!r.sync){const w=r.lines.find(l=>l.w)?.w||"";put(w,"",-6);return}
  const now=(spNow()||0)+300;let i=-1;for(let k=0;k<r.lines.length&&r.lines[k].t<=now;k++)i=k;
  const nxt=r.lines.slice(i+1).find(l=>l.w);
  if(i<0){put("",nxt?nxt.w:"",-9);return}
  put(r.lines[i].w,nxt?nxt.w:"",i)}
function lyrPaint(){const w=document.querySelector(".sheet.on .sp-wrap");if(!w)return;w.classList.toggle("lyr",LY.on);clearInterval(LY.t);if(!LY.on)return;
  const box=w.querySelector(".sp-lyr"),s=SP.st||{},key=(s.title||"")+"|"+(s.artist||"");
  /* a tap on a timed line jumps the song there */
  if(!box._seek){box._seek=1;box.addEventListener("click",e=>{const p=e.target.closest(".ly-in p");if(!p)return;const r=LY.cache.get(LY.key);if(!r||!r.sync)return;
    const i=[...box.querySelectorAll(".ly-in p")].indexOf(p),l=r.lines[i];if(l&&spSeek(l.t)){SFX.tap()}})}
  const show=r=>{if(LY.key===key&&box.dataset.k===key)return;LY.key=key;LY.at=-1;box.dataset.k=key;box.classList.toggle("sync",!!(r&&r.sync));
    box.innerHTML=r===undefined?'<p class="ly-msg ly-wait" aria-label="'+T('正在找歌词','Finding lyrics')+'"><i></i><i></i><i></i></p>':!r||!r.lines.length?'<p class="ly-msg muted"><span class="ls-none" role="img" aria-label="'+(r&&r.inst?T('纯音乐','Instrumental'):T('没找到这首歌的歌词','No lyrics found for this song'))+'">'+(r&&r.inst?ICON.music:LY_ICON.replace('</svg>','<path d="M3 3l18 18"/></svg>'))+'</span></p>'
      :'<div class="ly-in">'+r.lines.map(l=>l.w?'<p>'+esc(l.w)+'</p>':'<p class="gap"></p>').join("")+'</div>';box.scrollTop=0};
  if(!s.title||SP.demo){LY.key="";box.dataset.k="";box.innerHTML='<p class="ly-msg muted">'+T('没有在放的歌','Nothing playing')+'</p>';return}
  lyrLoad(s,key);show(LY.cache.get(key));
  LY.t=setInterval(lyrSync,250);lyrSync()}
function lyrSync(){const box=document.querySelector(".sheet.on .sp-lyr.sync");if(!box){if(!document.querySelector(".sheet.on .sp-lyr"))clearInterval(LY.t);return}
  const r=LY.cache.get(LY.key);if(!r||!r.sync)return;const now=(spNow()||0)+300;let i=-1;for(let k=0;k<r.lines.length&&r.lines[k].t<=now;k++)i=k;if(i===LY.at)return;LY.at=i;
  const ps=box.querySelectorAll(".ly-in p");ps.forEach((p,k)=>p.classList.toggle("on",k===i));const p=ps[Math.max(0,i)];
  if(p)box.scrollTo({top:p.offsetTop-box.clientHeight/2+p.offsetHeight/2,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}
function spPaintSheet(){const f=document.querySelector(".sheet.on .sp-full");if(!f)return;if(LY.on)lyrPaint();SP.view="player";f.classList.toggle("sys",!!SP.sys);const s=SP.st||{};
  const h=spArt(s,"sp-art"+(s.playing?" on":""))+'<div class="sp-meta"><b>'+esc(s.title||T("Spotify 没在播放","Nothing playing"))+'</b><span class="muted">'+esc(s.artist||"")+'</span>'+'<button class="mini sp-lyb'+(LY.on?' on':'')+'" data-lyr aria-pressed="'+LY.on+'" aria-label="'+T('歌词','Lyrics')+'">'+LY_ICON+'</button></div>'
    +'<div class="sp-prog"><i></i></div><div class="sp-time n muted"><span></span><span></span></div>'
    +'<div class="sp-ctl">'+(SP.free?'<button class="mp-b sp-ch" data-sp="chprev" aria-label="'+T("上一个台","Previous channel")+'">'+SRC_I.ch(-1)+'</button>':'<button class="mp-b sp-mode'+(s.shuf||s.smart?' on':'')+'" data-sp="shuf" aria-pressed="'+!!(s.shuf||s.smart)+'" aria-label="'+(s.smart?T("智能随机（在 Spotify 里开的）","Smart shuffle (turned on in Spotify)"):T("随机播放","Shuffle"))+'">'+(s.smart?SPI.smart:SPI.shuf)+'</button>')+'<button class="mp-b" data-sp="prev" aria-label="'+T("上一首","Previous")+'">'+SPI.prev+'</button><button class="mp-b hgo sp-big" data-sp="toggle" aria-label="'+T("播放 / 暂停","Play / pause")+'">'+(s.playing?SPI.pause:SPI.play)+'</button><button class="mp-b" data-sp="next" aria-label="'+T("下一首","Next")+'">'+SPI.next+'</button>'+(SP.free?'<button class="mp-b sp-ch" data-sp="chnext" aria-label="'+T("下一个台","Next channel")+'">'+SRC_I.ch(1)+'</button>':'<button class="mp-b sp-mode'+(s.rep&&s.rep!=="off"?' on':'')+'" data-sp="rep" aria-label="'+T("循环","Repeat")+'">'+(s.rep==="track"?SPI.rep1:SPI.rep)+'</button>')+'</div>'
    +'<label class="sp-vol"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/></svg><input type="range" min="0" max="100" value="'+(s.vol==null?50:s.vol)+'" aria-label="'+T("音量","Volume")+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" stroke="none"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg></label>'
    +'<button class="btn ghost sp-plbtn" type="button" data-sppl>'+SPI.list+'<span>'+T('歌单','Playlists')+'</span>'+SPI.down+'</button>'
    ;
  /* nothing in it changed (the phone reports a song in several steps): left as it is, so a cover sliding isn't torn down */
  if(f._h===h&&f.querySelector(":scope>.sp-art")){spTick();return}f._h=h;f.innerHTML=h;spKeyIn(f);
  f.querySelectorAll("[data-sp]").forEach(b=>b.addEventListener("click",()=>spCmd(b.dataset.sp)));

  {const lb0=f.querySelector("[data-lyr]");if(typeof holdBind==="function")holdBind(lb0,()=>{LY.held=Date.now();lyrSrcOpen()})}
  {const pr=f.querySelector(".sp-prog");if(pr&&spCanSeek()){pr.classList.add("seek");let drag=0;
    const at=x=>{const r=pr.getBoundingClientRect();return Math.max(0,Math.min(1,(x-r.left)/r.width))},show=v=>{f.style.setProperty("--p",v);const t=f.querySelectorAll(".sp-time span");if(t.length===2){const ms=v*SP.st.dur;t[0].textContent=spFmt(ms);t[1].textContent="-"+spFmt(SP.st.dur-ms)}};
    pr.addEventListener("pointerdown",e=>{drag=1;pr.setPointerCapture(e.pointerId);pr.classList.add("drag");show(at(e.clientX));buzz("step")});
    pr.addEventListener("pointermove",e=>{if(drag)show(at(e.clientX))});
    const up=e=>{if(!drag)return;drag=0;pr.classList.remove("drag");spSeek(at(e.clientX)*SP.st.dur);SFX.tap()};pr.addEventListener("pointerup",up);pr.addEventListener("pointercancel",()=>{drag=0;pr.classList.remove("drag");spTick()})}}
  f.querySelector("[data-lyr]").addEventListener("click",e=>{if(Date.now()-(LY.held||0)<700)return;const lb=e.currentTarget;LY.on=!LY.on;try{localStorage.setItem(PK+"lyr",LY.on?"1":"")}catch(err){}lb.classList.toggle("on",LY.on);lb.setAttribute("aria-pressed",LY.on);SFX.tap();lyrPaint()});
  f.querySelector(".sp-vol input").addEventListener("input",e=>spVol(+e.target.value));f.querySelector("[data-sppl]").addEventListener("click",spPlView);spTick()}
/* ---------- playlists: the user's own and followed ones; tap one to play it from the start (or shuffled) ---------- */
const SP_DEMO_PL=[["晨练","Morning push"],["引体专用","Pull-up power"],["慢跑","Easy run"],["拉伸放松","Stretch & cool down"],["老歌","Oldies"],["专注","Focus"]].map(([z,e],i)=>({name:T(z,e),uri:"demo:"+i,n:[24,41,58,17,93,30][i],art:"",hue:[12,220,150,280,40,190][i]}));
const spShuf=()=>{if(SP.st&&SP.st.shuf!=null&&!SP.demo)return SP.st.shuf;try{return localStorage.getItem(SP_K+"-shuf")==="1"}catch(e){return false}};
/* while the grid is open a refresh only moves the "playing" mark */
function spMarkPl(){const cur=SP.st&&SP.st.ctx,list=SP.demo?SP_DEMO_PL:SP.pls;if(!list)return;
  document.querySelectorAll(".sheet.on .sp-cell").forEach(c=>{const p=list[+c.dataset.i],on=!!(p&&p.uri===cur);if(c.classList.contains("on")===on)return;c.classList.toggle("on",on);
    const cv=c.querySelector(".sp-cover"),eq=cv&&cv.querySelector(".sp-eq");if(on&&!eq)cv.insertAdjacentHTML("beforeend",'<i class="sp-eq"><i></i><i></i><i></i></i>');if(!on&&eq)eq.remove()})}
/* recent plays, newest first (Spotify keeps about the last 50; follow the cursor in case it gives more) */
async function spRecent(){const out=[];let url="/me/player/recently-played?limit=50";
  for(let k=0;k<4&&url;k++){const r=await spApi(url),items=(r&&r.items)||[];items.forEach(it=>{const t=it.track;if(t&&t.uri)out.push({u:t.uri,c:it.context&&it.context.uri,t:Date.parse(it.played_at)||0})});
    const nx=r&&r.cursors&&r.cursors.before;url=items.length===50&&nx?"/me/player/recently-played?limit=50&before="+nx:null}
  return out}
/* a playlist's track uris, cached by snapshot so only changed playlists are fetched again */
const SPT_K=SP_K+"-pt";
async function spTracks(p,cache){const c=cache[p.uri];if(c&&c.s===p.snap)return c.t;const id=p.uri.split(":").pop(),t=[];
  const pull=async base=>{let url=base+"?limit=100&offset=0";for(let k=0;k<5&&url;k++){const j=await spApi(url);((j&&j.items)||[]).forEach(x=>{const tr=x&&(x.item||x.track);if(tr&&tr.uri)t.push(tr.uri.split(":").pop())});
    url=j&&j.next?j.next.replace("https://api.spotify.com/v1",""):null}};
  try{await pull("/playlists/"+id+"/items")}catch(e){t.length=0;await pull("/playlists/"+id+"/tracks")}
  cache[p.uri]={s:p.snap,t};return t}
/* covers: the smallest one still sharp in a third of the screen (Spotify lists 640, 300 and 60 px; mosaics too) */
function spCover(im,min){min=min||240;im=(im||[]).filter(x=>x&&x.url);if(!im.length)return "";const w=x=>x.width||0;if(!im.some(w))return im[0].url;
  const ok=im.filter(x=>w(x)>=min).sort((a,b)=>w(a)-w(b));return (ok[0]||im.slice().sort((a,b)=>w(b)-w(a))[0]).url}
const SP_NEED=["user-read-recently-played","playlist-read-private","user-modify-playback-state"];
/* long-press the Spotify button: forget the cached playlists and their songs and rank again; a sign-in missing a
   permission the ranking needs is renewed once (asks for everything at once) */
function spReset(){const s=(SP.tok&&SP.tok.s)||"";if(SP.tok&&SP_NEED.some(k=>!s.split(" ").includes(k))){toast(T("重新授权一次，之后不用再授权","Sign in once more; it won't ask again"));setTimeout(spConnect,700);return}
  try{localStorage.removeItem(SPT_K)}catch(e){}SP.pls=null;SP.rec=null;SP.ranked=false;toast(T("已清空歌单缓存，重新排序","Playlist cache cleared; ranking again"));spPlView()}
async function spPlaylists(){if(SP.demo)return SP_DEMO_PL;if(SP.pls&&Date.now()-SP.plsAt<300000)return SP.pls;const out=[];let url="/me/playlists?limit=50";
  for(let k=0;k<4&&url;k++){const j=await spApi(url);(j.items||[]).forEach(p=>{if(p)out.push({name:p.name,uri:p.uri,snap:p.snapshot_id||"",n:p.tracks?p.tracks.total:(p.items&&p.items.total)||0,art:spCover(p.images)})});
    url=j.next?j.next.replace("https://api.spotify.com/v1",""):null}
  /* first pass: when each playlist was last played from, plus playlists started here and the one playing now */
  let rec=[];try{rec=await spRecent()}catch(e){}SP.rec=rec;
  const at={};rec.forEach(r=>{if(r.c&&r.t>(at[r.c]||0))at[r.c]=r.t});
  try{Object.entries(JSON.parse(localStorage.getItem(SP_K+"-played")||"{}")).forEach(([u,t])=>{if(t>(at[u]||0))at[u]=t})}catch(e){}
  if(SP.st&&SP.st.ctx)at[SP.st.ctx]=Date.now();
  out.forEach((p,i)=>{p.k=i;p.at=at[p.uri]||0;p.hit=0});out.sort((a,b)=>b.at-a.at||a.k-b.k);
  SP.pls=out;SP.plsAt=Date.now();SP.ranked=false;return out}
/* second pass (slower, so the grid shows first): rank by how many of the recent plays are songs in each playlist,
   newer plays counting a little more; ties keep the last-played order */
async function spRank(list){if(SP.demo||SP.ranked||!SP.rec||!SP.rec.length)return false;let cache={};try{cache=JSON.parse(localStorage.getItem(SPT_K)||"{}")}catch(e){}
  const n=SP.rec.length,w={};SP.rec.forEach((r,i)=>{w[r.u]=(w[r.u]||0)+1+(n-i)/n});
  const ctxW={};SP.rec.forEach((r,i)=>{if(r.c)ctxW[r.c]=(ctxW[r.c]||0)+1+(n-i)/n});
  let q=list.slice();const work=async()=>{while(q.length){const p=q.shift();try{const t=await spTracks(p,cache),seen=new Set(t);let h=0;seen.forEach(u=>{if(w["spotify:track:"+u])h+=w["spotify:track:"+u]});p.hit=Math.max(h,ctxW[p.uri]||0)}catch(e){p.hit=ctxW[p.uri]||0}}};
  await Promise.all([work(),work(),work(),work()]);
  const keep={};list.forEach(p=>{if(cache[p.uri])keep[p.uri]=cache[p.uri]});try{localStorage.setItem(SPT_K,JSON.stringify(keep))}catch(e){}
  list.sort((a,b)=>b.hit-a.hit||b.at-a.at||a.k-b.k);SP.ranked=true;return true}
/* playlists as a grid of big covers (easy to hit mid-workout) */
async function spPlView(){const f=document.querySelector(".sheet.on .sp-full");if(!f)return;SFX.tap();SP.view="pl";if(SP.free){frGrid(f);return}if(SP.sys)return;spLoad();
  /* one row along the bottom: the Spotify icon (tap opens the app, hold re-ranks) on the left, back to the player on the right */
  const head='';
  const foot='<div class="sp-plf"><a class="sp-pill" href="spotify:" data-spapp aria-label="'+T('打开 Spotify','Open Spotify')+'">'+BRAND.sp+'</a><button class="circ sp-x" type="button" data-spback aria-label="'+T('返回播放器','Back to the player')+'">'+ICON.x+'</button></div>';
  const bind=()=>{f.querySelector("[data-spback]").addEventListener("click",()=>{SFX.tap();spPaintSheet()});
    const ap=f.querySelector("[data-spapp]");let held=0;if(ap&&typeof holdOpen==="function"){holdOpen(ap,()=>{held=Date.now();if(!SP.demo)spReset()});ap.addEventListener("click",e=>{if(Date.now()-held<1500)e.preventDefault()})}
};
  const reconnect=()=>{
    f.innerHTML=head+'<p class="calc-msg">'+T('读歌单需要多一项授权，重新连接一次 Spotify 就好。','Reading playlists needs one more permission; connect Spotify once more.')+'</p><button class="btn" type="button" data-sprec>'+T('重新连接','Reconnect')+'</button>'+foot;
    bind();f.querySelector("[data-sprec]").addEventListener("click",spConnect)};
  f.innerHTML=head+'<div class="sp-grid" aria-busy="true">'+'<span class="sp-cell sp-skel"><span class="sp-cover"></span><span class="sp-name"></span></span>'.repeat(6)+'</div>'+foot;bind();
  let list=[];try{list=await spPlaylists()}catch(e){if(SP.view!=="pl")return;if(e.status===401||e.status===403){reconnect();return}const g=f.querySelector(".sp-grid");if(g)g.innerHTML='<p class="muted" style="font-size:13px;grid-column:1/-1;text-align:center">'+T('读不到歌单，稍后再试','Couldn\'t load playlists; try later')+'</p>';return}
  const draw=()=>{const cur=SP.st&&SP.st.ctx,box=f.querySelector(".sp-grid");if(!box||SP.view!=="pl"||!f.isConnected)return;
  box.innerHTML=list.length?list.map((p,i)=>'<button class="sp-cell'+(p.uri===cur?' on':'')+'" type="button" data-i="'+i+'"><span class="sp-cover"'+(p.art?' style="background-image:url(\''+esc(p.art)+'\')"':p.hue!=null?' style="background:linear-gradient(135deg,hsl('+p.hue+' 80% 62%),hsl('+(p.hue+40)+' 70% 45%))"':'')+'>'+(p.art?'':SPI.note)+(p.uri===cur?'<i class="sp-eq"><i></i><i></i><i></i></i>':'')+'</span><span class="sp-name">'+esc(p.name)+'</span></button>').join("")
    :'<p class="muted" style="font-size:13px;grid-column:1/-1;text-align:center">'+T('你还没有歌单','No playlists yet')+'</p>';
  box.querySelectorAll("[data-i]").forEach(b=>b.addEventListener("click",()=>spPlayList(list[+b.dataset.i])))};
  draw();spRank(list).then(ch=>{if(ch)draw()}).catch(()=>{})}
function spLast(){try{return JSON.parse(localStorage.getItem(SP_K+"-last")||"null")}catch(e){return null}}
async function spPlayList(p,back){SFX.tap();spwWake();if(typeof SFX!=="undefined")SFX.tap();
  if(SP.demo){const s=SP.st;s.shuf=spShuf();Object.assign(s,{title:p.name+T(" · 第 1 首"," · track 1"),artist:T("薄g · 预览","bG · preview"),pos:0,playing:true,ctx:p.uri});SP.at=Date.now();spPaint();return}
  try{localStorage.setItem(SP_K+"-last",JSON.stringify({name:p.name,uri:p.uri}));const pl=JSON.parse(localStorage.getItem(SP_K+"-played")||"{}");pl[p.uri]=Date.now();localStorage.setItem(SP_K+"-played",JSON.stringify(pl))}catch(e){}
  const body={context_uri:p.uri};
  const go=async dev=>{await spApi("/me/player/play"+(dev?"?device_id="+encodeURIComponent(dev):""),"PUT",body)};
  const ph=back||IN_APP?await spPhoneWait():await spPhone();if(!ph&&!back&&!IN_APP){spOpenApp(()=>spPlayList(p,1));return}
  try{await go(ph?ph.id:null)}catch(e){
    if(e.status===404){try{const d=await spApi("/me/player/devices"),devs=(d&&d.devices)||[],pick=devs.find(x=>x.is_active)||devs.find(x=>/smartphone/i.test(x.type))||devs[0];
        if(!pick){toast(IN_APP?T("Spotify 播放器没准备好，再试一次","Spotify's player isn't ready; try again"):T("先打开手机上的 Spotify","Open Spotify on your phone first"));return}await go(pick.id)}catch(e2){toast(T("放不了这个歌单","Couldn't play that playlist"));return}}
    else{toast(e.status===403?T("控制需要 Spotify Premium","Control needs Spotify Premium"):T("放不了这个歌单","Couldn't play that playlist"));return}}
  toast(T("开始播放「","Playing ")+p.name+T("」",""));if(SP.st)SP.st.ctx=p.uri;spMarkPl();setTimeout(spPull,900)}

/* ---------- Settings › Advanced › Spotify ---------- */
const SP_PASTE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="3" width="8" height="4" rx="1.5"/><path d="M16 5h1.5A2.5 2.5 0 0 1 20 7.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18.5v-11A2.5 2.5 0 0 1 6.5 5H8"/></svg>';
function openMusic(){const mode=spMode(),con=!!SP.tok,cid=spCid();let tab=mode==="demo"?"on":mode;
  /* where the music comes from: one list, one on at a time, like Effects › Cover style. A source with settings of its
     own has a small arrow; its settings open under it while it is on */
  const sub=(v,h)=>'<div class="msub" data-pane="'+v+'" hidden>'+h+'</div>';
  const go=(to,ic,t,a)=>'<button class="opt" type="button" '+(a||'data-mgo="'+to+'"')+'>'+ic+'<span class="sp">'+t+'</span>'+ICON.right+'</button>';
  const row=(v,ic,name,more)=>'<button class="opt" type="button" data-msrc="'+v+'" role="radio" aria-checked="false">'+ic+'<span class="sp">'+name+'</span>'+(more?'<span class="mchev">'+ICON.right+'</span>':'')+'<span class="sw" aria-hidden="true"></span></button>';
  /* Spotify: the Client ID, then two keys: connect (lit while there's something to connect) and disconnect (held) */
  const spP=(con?'':'<label class="flabel">Client ID<span class="pastef"><input id="spcid" data-sel autocomplete="off" spellcheck="false" value="'+esc(cid)+'"><button type="button" class="pastebtn" data-sppaste aria-label="'+T("粘贴","Paste")+'">'+SP_PASTE+'</button></span></label>')
    +srcKeys([["data-spc"+(con?" disabled":""),ICON.link,T("连接","Connect"),!con],["data-spx data-hold"+(con?"":" disabled"),ICON.unlink,T("断开","Disconnect")]]);
  const list='<div class="setlist msrcl" role="radiogroup" aria-label="'+T("音乐来源","Music source")+'">'
    +row("",ICON.nomusic,T("不放音乐","No music"))
    +(IN_APP?row("sys",ICON.phonemusic,T("手机播放器","Phone player"),1)+sub("sys",'<div class="setlist"><span data-sysgrantw hidden>'+go("",ICON.phone,T("允许读取正在播放","Allow seeing what's playing"),"data-sysgrant")+'</span>'+go("players",ICON.music,T("常用播放器","Favourite players"))+'</div>'):'')
    +row("free",SRC_I.radio,T("免费电台","Free radio"),1)+sub("free",'<div class="setlist">'+go("",ICON.list,T("选台","Pick a channel"),"data-frpick")+'</div>')
    +row("on",'<span class="msp">'+BRAND.sp+'</span>','Spotify<i class="apitag">API</i>'+(con?SRC_ON():''),1)+sub("on",spP)+'</div>';
  /* everything else about music: lyrics, records with song covers, beat */
  const sw=(act,on,ic,t)=>'<button class="opt" type="button" data-act="'+act+'" role="switch" aria-checked="'+on+'">'+ic+'<span class="sp">'+t+'</span><span class="sw" aria-hidden="true"></span></button>';
  const more='<div class="setlist" style="margin-top:16px">'+go("lyrics",LY_ICON,T("歌词来源","Lyric sources"))
    +sw("cfart",typeof cfMusicOn==="function"&&cfMusicOn(),ICON.covtrain,T("动作卡片跟随歌曲封面","Exercise cards follow the song cover"))+sw("groove",typeof grooveOn==="function"&&grooveOn(),ICON.music,T("音乐律动","Move with the music"))
    +(window.wNote?sw("",wNote.on(),ICON.bell,T("在通知里显示正在放的歌","Song playing in a notification")).replace('data-act=""','data-note'):'')+'</div>';
  const S=p1Sheet(T("音乐","Music"),list+more,' ');
  S.m.addEventListener("click",e=>{const g=e.target.closest("[data-mgo]");if(!g)return;const k=g.dataset.mgo;p1Open(k)});
  const show=()=>{S.m.querySelectorAll("[data-msrc]").forEach(x=>x.setAttribute("aria-checked",String(x.dataset.msrc===tab)));S.m.querySelectorAll("[data-pane]").forEach(x=>x.hidden=x.dataset.pane!==tab)};show();
  const inp=S.q("#spcid")||document.createElement("input"),save=()=>{const v=inp.value.replace(/[^A-Za-z0-9]/g,"").slice(0,64);inp.value=v;try{v?localStorage.setItem(SPC_K,v):localStorage.removeItem(SPC_K)}catch(e){}};
  inp.addEventListener("change",save);inp.addEventListener("focus",()=>setTimeout(()=>inp.select(),0));
  if(S.q("[data-sppaste]"))S.q("[data-sppaste]").addEventListener("click",async()=>{try{inp.value=await clipRead();save();SFX.tap()}catch(e){inp.focus();toast(T("读不到剪贴板，请长按输入框粘贴","Can't read the clipboard; long-press the box to paste"))}});
  const c=S.q("[data-spc]");if(c)c.addEventListener("click",()=>{save();if(!spCid()){toast(T("先填 Client ID","Fill in the Client ID first"));inp.focus();return}if(spMode()==="demo"){spSetMode("");spStop()}spConnect()});
  const x=S.q("[data-spx]");if(x)holdBind(x,()=>{if(!SP.tok)return;SP.tok=null;spSave();spSetMode("");spStop();spwStop();buzz("hold");S.close()});
  S.q("[data-frpick]").addEventListener("click",()=>{closeSheet(true);spOpen();spPlView()});
  /* the song as a notification: the phone may ask first; back from its page the switch says what came of it */
  const nb=S.q("[data-note]");if(nb){const set=()=>{if(nb.isConnected)nb.setAttribute("aria-checked",String(wNote.on()))};
    nb.addEventListener("click",async()=>{if(typeof SFX!=="undefined")SFX.tap();const on=nb.getAttribute("aria-checked")!=="true";nb.setAttribute("aria-checked",String(on));
      try{const r=await wNote.set(on);if(on&&!r.on)toast(r.need==="see"?T("还要允许薄g读取正在播放","bG also needs to see what's playing"):T("还要允许薄g发通知","bG also needs to be allowed notifications"))}catch(e){}set()});
    const back=()=>{if(!nb.isConnected){document.removeEventListener("visibilitychange",back);return}if(!document.hidden)setTimeout(set,900)};document.addEventListener("visibilitychange",back)}
  /* the phone player: the permission row shows only while it's missing */
  const sg=S.q("[data-sysgrant]");if(sg&&typeof sysBM==="function"&&sysBM()){sysBM().status().then(r=>{const w=S.q("[data-sysgrantw]");if(w)w.hidden=!!r.granted}).catch(()=>{});
    sg.addEventListener("click",()=>sysBM().grant())}
  /* off, the phone player and free radio take effect at once; Spotify only once it is connected */
  S.m.querySelectorAll("[data-msrc]").forEach(b=>b.addEventListener("click",()=>{if(tab===b.dataset.msrc)return;tab=b.dataset.msrc;if(typeof SFX!=="undefined")SFX.tap();show();
    if(tab==="on"){if(SP.tok&&spMode()!=="on"){spSetMode("on");spStart()}return}
    if(spMode()!==tab){spSetMode(tab);spStart()}}));
}
p1Reg("music",openMusic);

/* ---------- run ---------- */
/* the MiniDisc skin's celebration puts the covers of songs you played lately on its little discs (MD_COVERS in
   js/p1fx.js); without Spotify they stay plain */
async function spMdCovers(){if(spMdCovers.done||typeof MD_COVERS==="undefined")return;spMdCovers.done=true;
  try{const r=await spApi("/me/player/recently-played?limit=30"),seen=new Set();
    ((r&&r.items)||[]).forEach(it=>{const u=spCover(it.track&&it.track.album&&it.track.album.images,480);if(u&&!seen.has(u)&&seen.size<14){seen.add(u);frCovers(u)}})}
  catch(e){spMdCovers.done=false}}
function spStart(){if(IN_APP&&spMode()==="demo")spSetMode("sys");spStop();SP.demo=spMode()==="demo";SP.sys=typeof sysOn==="function"&&sysOn();if(SP.sys){sysStart();return}SP.free=frOn();if(SP.free){const c=frLast();SP.st={title:c.name,artist:c.k==="radio"?T("电台","Radio"):"Audius",art:c.art,dur:0,pos:0,playing:false,vol:70,device:T("薄g","bG"),ctx:c.uri,shuf:false,rep:"off"};SP.at=Date.now();spPaint();SP.poll=setInterval(()=>{if(!document.hidden)spTick()},1000);return}if(SP.demo){SP.st=Object.assign({},SP_DEMO);SP.at=Date.now()}
  else if(!(spMode()==="on"&&SP.tok)){spPaint();return}
  spPaint();if(!SP.demo){spPull();spMdCovers();spwStart()}
  SP.poll=setInterval(()=>{if(document.hidden)return;const s=SP.st;if(SP.demo&&s&&s.playing&&spNow()>=s.dur){s.pos=0;SP.at=Date.now()}
    if(!SP.demo&&Date.now()-SP.at>5000)spPull();spTick()},1000)}
function spStop(){if(spMode()!=="on")spwStop();clearInterval(SP.poll);SP.poll=0;SP.demo=false;SP.sys=false;if(SP.free&&FR.a){FR.want=false;FR.a.pause();FR.a.removeAttribute("src")}clearInterval(FR.meta);SP.free=false;FR.ch=null;SP.st=null;spPaint()}
document.addEventListener("visibilitychange",()=>{if(document.hidden)return;if(SP.pending)setTimeout(spResume,300);const had=!!SP.tok;spLoad();if(!had&&SP.tok&&spMode()==="on"){spStart();return}if(SP.poll&&!SP.demo)spPull()});
addEventListener("storage",e=>{if(e.key===SP_K){spLoad();if(SP.tok&&spMode()==="on"&&!SP.poll)spStart()}});
spLoad();spCallback().finally(spStart);

/* Settings › Advanced › Lyrics (also: hold either lyrics key): which lyric servers to ask and in what order (drag a
   row by its grip); below, what happened to the last song looked up, and a key to look it up again (it spins while
   looking; the line above it changes when found, it shakes when there's still nothing) */
function lyrSrcPanel(){const on=new Set(lySrcOn());
  const ord=lySrcOrd()||LY_SRC.map(x=>x.id),srcs=ord.map(id=>LY_SRC.find(x=>x.id===id));
  const row=x=>'<button class="opt" type="button" data-lys="'+x.id+'" role="switch" aria-checked="'+on.has(x.id)+'"'+(x.app&&!IN_APP?' disabled':'')+'><span class="lygrip" aria-label="'+T("拖动排序","Drag to reorder")+'">'+ICON.grip+'</span><span class="sp">'+T(x.n[0],x.n[1])+'</span><span class="sw" aria-hidden="true"></span></button>';
  const nm=id=>{const x=LY_SRC.find(y=>y.id===id);return x?T(x.n[0],x.n[1]):id};
  const tried=L=>T("：试过 "+L.tried.map(id=>nm(id)+(L.fail&&L.fail[id]?"（连不上 "+L.fail[id]+"）":"")).join("、")+"，都没有",": not on "+L.tried.map(id=>nm(id)+(L.fail&&L.fail[id]?" (unreachable, "+L.fail[id]+")":"")).join(", "));
  /* the song playing (whatever its lyrics came from: looked up here, chosen by hand, or found by the lyrics over other
     apps): its line, with the artist and the server, opens the list of what the servers have for it, to choose by hand */
  const key=SP.st&&SP.st.title?SP.st.title+"|"+(SP.st.artist||""):"",cur=key&&LY.cache.get(key);
  const L=LY.last&&(!key||LY.last.t===SP.st.title)?LY.last:null,from=cur&&cur.src&&cur.src!=="player"?cur.src:L?L.from:"";
  const line=key?'「'+esc(SP.st.title)+'」'+(cur&&cur.ar?'<span class="muted"> · '+esc(cur.ar)+'</span>':'')+(from?T("：在 "+nm(from)+" 找到","： found on "+nm(from)):cur===null?(L?tried(L):T("：没找到",": not found")):"")
    :L?'「'+esc(L.t)+'」'+(L.from?T("：在 "+nm(L.from)+" 找到","： found on "+nm(L.from)):tried(L)):"";
  const last=line?'<p class="calc-msg sp" data-lylast>'+line+'</p>':'<span class="sp"></span>';
  const lastP=key?'<p class="calc-msg sp lypick" data-lylast data-lycand role="button" tabindex="0" aria-expanded="false" aria-label="'+T("选别的歌词","Choose other lyrics")+'">'+line+'<span class="lychev" aria-hidden="true">'+ICON.chev+'</span></p>':last;
  const again=SP.st&&SP.st.title?'<button class="mini" type="button" data-lyagain aria-label="'+T("重新找这首的歌词","Look this song up again")+'">'+ICON.reset+'</button>':'';
  const sideK=(v,lab,ic)=>'<button type="button" class="segic" data-lyside="'+v+'" aria-pressed="'+(lySide()===v)+'" aria-label="'+lab+'">'+ic+'</button>';
  const S=p1Sheet(T("歌词来源","Lyric sources"),'<div class="row"><span class="sp"></span><div class="seg">'+sideK(0,T("把手在左边","Grip on the left"),LY_GRIP_L)+sideK(1,T("把手在右边","Grip on the right"),LY_GRIP_R)+'</div></div><div class="setlist lylist">'+srcs.map(row).join("")+'</div>'
    +(last||again?'<div class="row lyfoot">'+lastP+again+'</div><div class="setlist lycands" hidden></div>':''),'<span></span>');
  let cands=[];const none='<p class="ly-msg muted"><span class="ls-none" role="img" aria-label="'+T('没找到这首歌的歌词','No lyrics for this song')+'">'+LY_ICON.replace('</svg>','<path d="M3 3l18 18"/></svg>')+'</span></p>';
  const crow=(c,i)=>{const on=cur&&cur.src===c.src&&cur.cid===String(c.id);return '<button class="opt lyc'+(on?' on':'')+'" type="button" data-lyc="'+i+'"><span class="sp">'+esc(c.name)+'<small class="muted lycov">'
    +esc([(c.artists||[]).map(a=>a.name).filter(Boolean).join(" / ")||T("歌手不详","Unknown artist"),c.duration?spFmt(c.duration):"",nm(c.src)].filter(Boolean).join(" · "))+'</small></span>'+(on?'<span class="lyok" aria-label="'+T("在用","In use")+'">'+ICON.check+'</span>':'')+'</button>'};
  const list=S.m.querySelector(".lylist");lyDrag(list);
  S.m.addEventListener("click",e=>{if(e.target.closest(".lygrip"))return;const sd=e.target.closest("[data-lyside]");
    if(sd){const v=+sd.dataset.lyside;S.m.querySelectorAll("[data-lyside]").forEach(x=>x.setAttribute("aria-pressed",x===sd));if(v!==lySide()){lySideSet(v);SFX.tap()}return}
    const b=e.target.closest("[data-lys]");
    if(b){const id=b.dataset.lys;if(on.has(id))on.delete(id);else on.add(id);if(!on.size){on.add(id);toast(T("至少留一个","Keep at least one"));buzz("no");return}
      try{localStorage.setItem(LY_SRC_K,JSON.stringify([...on]))}catch(err){}b.setAttribute("aria-checked",on.has(id));SFX.tap();[...LY.cache.keys()].forEach(k=>{if(LY.cache.get(k)===null)LY.cache.delete(k)});return}
    const lc=e.target.closest("[data-lycand]");
    if(lc){const box=S.m.querySelector(".lycands"),open=lc.getAttribute("aria-expanded")!=="true";lc.setAttribute("aria-expanded",open);SFX.tap();
      /* the list opens and closes by growing and shrinking, and the rows waiting for the servers are blocks the size of a
         row, so nothing on screen jumps */
      growBox(box,()=>{box.hidden=!open;if(open&&!box.dataset.done){box.dataset.done="1";box.innerHTML='<i class="lyc-skel"></i><i class="lyc-skel"></i><i class="lyc-skel"></i>';
        lyrCands(SP.st||{}).then(cs=>{cands=cs;if(S.m.isConnected)growBox(box,()=>{box.innerHTML=cs.length?cs.map(crow).join(""):none})})}});
      if(open)setTimeout(()=>{if(box.isConnected)box.scrollIntoView({block:"nearest",behavior:"smooth"})},300);return}
    const pc=e.target.closest("[data-lyc]");
    if(pc){if(pc.classList.contains("busy"))return;const c=cands[+pc.dataset.lyc];if(!c)return;pc.classList.add("busy");SFX.tap();
      /* a server that fails counts as no lyrics (the row shakes), never leaves the row stuck */
      Promise.resolve().then(()=>c.get()).catch(()=>null).then(r=>{pc.classList.remove("busy");if(!S.m.isConnected)return;
        if(r&&(r.lines.length||r.inst)){r.src=c.src;r.cid=String(c.id);r.nm=c.name;r.ar=(c.artists||[]).map(a=>a.name).join(" / ");lyPickSet(key,r);LY.cache.set(key,r);LY.key="";LS_SUB.key="";if(window.wLyPick)wLyPick(key,r);
          LY.last={t:SP.st.title,from:c.src,tried:[c.src],fail:{}};lyrPaint();okTick();S.close()}
        else{buzz("no");pc.classList.remove("hnudge");void pc.offsetWidth;pc.classList.add("hnudge")}});return}
    const ag=e.target.closest("[data-lyagain]");
    if(ag&&!ag.classList.contains("busy")){const s=SP.st||{},key=(s.title||"")+"|"+(s.artist||"");lyPickSet(key,null);LY.cache.delete(key);LY.key="";LS_SUB.key="";SFX.tap();if(window.wLyPick)wLyPick(key,null);SFX.tap();ag.classList.add("busy");
      lyrLoad(s,key);const wait=setInterval(()=>{const r=LY.cache.get(key);if(r===undefined)return;clearInterval(wait);ag.classList.remove("busy");
        if(!S.m.isConnected)return;if(r){buzz("land");S.m.remove();lyrSrcPanel()}else{buzz("no");ag.classList.remove("hnudge");void ag.offsetWidth;ag.classList.add("hnudge")}},300)}})}
/* drag a row up or down by its grip (.lygrip): the others make room; done(ids) gets the new order of the rows' attr on letting go */
function gripSort(list,attr,done){let d=null;
  list.addEventListener("pointerdown",e=>{const g=e.target.closest(".lygrip");if(!g)return;e.preventDefault();const row=g.closest("["+attr+"]"),rows=[...list.children].filter(r=>r.hasAttribute(attr)),i=rows.indexOf(row);if(i<0)return;
    d={row,rows,i,to:i,y:e.clientY,step:rows.length>1?rows[1].offsetTop-rows[0].offsetTop:row.offsetHeight};try{g.setPointerCapture(e.pointerId)}catch(err){}row.classList.add("lydrag");buzz("hold")});
  list.addEventListener("pointermove",e=>{if(!d)return;const dy=e.clientY-d.y,to=Math.max(0,Math.min(d.rows.length-1,Math.round(d.i+dy/d.step)));d.row.style.transform="translateY("+dy+"px)";
    if(to!==d.to){d.to=to;buzz("step")}d.rows.forEach((r,k)=>{if(r===d.row)return;r.style.transform=d.i<k&&k<=to?"translateY("+(-d.step)+"px)":to<=k&&k<d.i?"translateY("+d.step+"px)":""})});
  const end=()=>{if(!d)return;const {row,rows,i,to}=d;d=null;row._dragged=Date.now();const ids=rows.map(r=>r.getAttribute(attr));ids.splice(to,0,ids.splice(i,1)[0]);
    rows.forEach(r=>{r.style.transform="";r.classList.remove("lydrag")});ids.forEach(id=>list.appendChild(list.querySelector("["+attr+'="'+id+'"]')));
    if(to!==i)done(ids)};
  list.addEventListener("pointerup",end);list.addEventListener("pointercancel",end)}
function lyDrag(list){gripSort(list,"data-lys",ids=>{try{localStorage.setItem(LY_ORD_K,JSON.stringify(ids))}catch(err){}LY.cache.forEach((v,k)=>{if(v===null)LY.cache.delete(k)})})}
function lyrSrcOpen(){bridge("p1:lyrics")}
if(window.p1Reg)p1Reg("lyrics",lyrSrcPanel);
