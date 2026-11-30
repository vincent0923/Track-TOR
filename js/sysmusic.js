/* 博G · the phone's own music player, in the app (music mode "sys", tracktor-p1-music): whatever is playing on the
   phone (Apple Music, Spotify, QQ 音乐, 网易云…) shows in the mini player and answers its keys, through the native
   plugin BgMedia (android/…/MediaPlugin.kt, media sessions; needs notification access, asked for once). The Playlists
   view lists the players on the phone; a player that opens its library to other apps (its media browser, the one car
   screens use) is browsed folder by folder and played from here; one that doesn't gets playlists by name, kept per
   player in tracktor-sysq-<package> and asked for the way a voice assistant asks (play from search). */
const SYS={pkg:null,granted:false,hooked:false,players:null,bpkg:null,path:[]};
const sysBM=()=>window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.BgMedia;
const sysOn=()=>IN_APP&&spMode()==="sys"&&!!sysBM();
function sysIdle(msg){SP.st={title:msg||T("没有在放的歌","Nothing playing"),artist:SYS.granted?T("在任意音乐 App 里放一首","Play something in any music app"):T("点这里，允许博G 看到正在放的歌","Tap to let bG see what's playing"),art:"",dur:0,pos:0,playing:false,vol:70,device:"",ctx:"",shuf:false,rep:"off",id:""};SP.at=Date.now()}
function sysApply(np){
  if(!np){sysIdle()}
  else{SYS.pkg=np.pkg;const pos=np.playing?np.pos+Math.max(0,(np.now-np.at))*(np.speed||1):np.pos;
    SP.st={title:np.title||np.app,artist:np.artist||np.app,art:np.art||"",dur:np.dur>0?np.dur:0,pos:Math.max(0,pos),playing:!!np.playing,vol:70,device:np.app,ctx:np.pkg,shuf:false,rep:"off",id:"sys:"+np.pkg+":"+np.title,app:np.app,canSeek:np.canSeek}}
  SP.at=Date.now();spPaint();if(SP.view==="player"&&document.querySelector(".sheet.on .sp-full"))spPaintSheet()}
async function sysStart(){const bm=sysBM();sysIdle(T("读取中…","Loading…"));spPaint();
  try{const r=await bm.watch();SYS.granted=!!r.granted}catch(e){SYS.granted=false}
  if(!SYS.hooked&&SYS.granted){SYS.hooked=true;bm.addListener("media",e=>{if(SP.sys)sysApply(e&&e.np)})}
  try{const n=await bm.now();SYS.granted=!!n.granted;sysApply(n.np)}catch(e){sysIdle()}
  SP.poll=setInterval(()=>{if(!document.hidden)spTick()},1000)}
async function sysCmd(kind){const bm=sysBM();if(!SYS.granted){bm.grant();return}
  if(!["toggle","next","prev"].includes(kind))return;
  const s=SP.st;if(kind==="toggle"&&s&&s.ctx){s.pos=spNow();s.playing=!s.playing;SP.at=Date.now();spPaint()}
  try{await bm.control({pkg:SYS.pkg||undefined,action:kind})}catch(e){toast(T("先在音乐 App 里放一首","Play something in a music app first"))}}
/* the source mark: the playing app's own icon */
function sysMark(){const p=(SYS.players||[]).find(x=>x.pkg===SYS.pkg);return p&&p.icon?'<img class="brand" alt="" src="'+p.icon+'">':SPI.note}
async function sysPlayers(){if(SYS.players)return SYS.players;try{SYS.players=(await sysBM().players()).players||[]}catch(e){SYS.players=[]}return SYS.players}
/* back in the app after granting access in the system settings */
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&SP.sys&&!SYS.granted){clearInterval(SP.poll);sysStart()}});

/* ---------- the Playlists view ---------- */
const sysQ=pkg=>{try{return JSON.parse(localStorage.getItem("tracktor-sysq-"+pkg)||"[]")}catch(e){return []}};
const sysQSave=(pkg,l)=>{try{localStorage.setItem("tracktor-sysq-"+pkg,JSON.stringify(l.slice(0,30)))}catch(e){}};
async function sysPlView(f){const bm=sysBM(),players=await sysPlayers();if(SP.view!=="pl"||!f.isConnected)return;
  if(!SYS.bpkg||!players.some(p=>p.pkg===SYS.bpkg))SYS.bpkg=SYS.pkg&&players.some(p=>p.pkg===SYS.pkg)?SYS.pkg:(players[0]&&players[0].pkg);
  const pl=players.find(p=>p.pkg===SYS.bpkg);
  const chips='<div class="sys-apps">'+players.map(p=>'<button type="button" class="sys-app'+(p.pkg===SYS.bpkg?' on':'')+'" data-pk="'+esc(p.pkg)+'" aria-label="'+esc(p.app)+'">'+(p.icon?'<img alt="" src="'+p.icon+'">':SPI.note)+'</button>').join("")+'</div>';
  const foot='<div class="sp-plf">'+(pl?'<button class="sp-pill" type="button" data-sysopen aria-label="'+T('打开 ','Open ')+esc(pl.app)+'">'+(pl.icon?'<img class="brand" alt="" src="'+pl.icon+'">':SPI.note)+'</button>':'<span></span>')+'<button class="circ sp-x" type="button" data-spback aria-label="'+T('返回播放器','Back to the player')+'">'+ICON.x+'</button></div>';
  const msg=t=>'<p class="muted" style="font-size:13px;grid-column:1/-1;text-align:center">'+t+'</p>';
  f.innerHTML=chips+(SYS.path.length?'<button class="sys-up" type="button" data-up>‹ '+esc(SYS.path[SYS.path.length-1].title)+'</button>':'')+'<div class="sp-grid">'+msg(pl?T('读取中…','Loading…'):T('手机上没找到音乐 App','No music app found on the phone'))+'</div>'+foot;
  f.querySelector("[data-spback]").addEventListener("click",()=>{buzz(6);spPaintSheet()});
  f.querySelectorAll("[data-pk]").forEach(b=>b.addEventListener("click",()=>{SYS.bpkg=b.dataset.pk;SYS.path=[];buzz(6);sysPlView(f)}));
  const up=f.querySelector("[data-up]");if(up)up.addEventListener("click",()=>{SYS.path.pop();buzz(6);sysPlView(f)});
  const op=f.querySelector("[data-sysopen]");if(op)op.addEventListener("click",()=>bm.open({pkg:SYS.bpkg}).catch(()=>{}));
  if(!pl)return;const box=f.querySelector(".sp-grid"),pkg=pl.pkg;
  const cell=(i,title,art,eq)=>'<button class="sp-cell'+(eq?' on':'')+'" type="button" data-i="'+i+'"><span class="sp-cover"'+(art?' style="background-image:url(\''+esc(art)+'\')"':'')+'>'+(art?'':SPI.note)+'</span><span class="sp-name">'+esc(title)+'</span></button>';
  try{const r=await bm.browse({pkg,id:SYS.path.length?SYS.path[SYS.path.length-1].id:undefined});if(SYS.bpkg!==pkg||!box.isConnected)return;
    const items=r.items||[];
    box.innerHTML=items.length?items.map((it,i)=>cell(i,it.title+(it.sub&&!it.browsable?' · '+it.sub:''),it.art)).join(""):msg(T('这里是空的','Nothing here'));
    box.querySelectorAll("[data-i]").forEach(b=>b.addEventListener("click",async()=>{const it=items[+b.dataset.i];buzz(8);
      if(it.browsable&&!it.playable){SYS.path.push(it);sysPlView(f);return}
      try{await bm.play({pkg,id:it.id});SFX.tap();setTimeout(()=>spPaintSheet(),400)}catch(e){toast(T('「'+pl.app+'」没有放','“'+pl.app+'” didn\'t play it'))}}))}
  catch(e){if(SYS.bpkg!==pkg||!box.isConnected)return;
    /* the player keeps its library to itself: its playlists by name */
    const names=sysQ(pkg);
    box.innerHTML=msg(T('「'+pl.app+'」不让别的 App 读它的歌单。把歌单名字记在这里，点一下就让它去放。','“'+pl.app+'” doesn\'t let other apps read its playlists. Keep their names here; a tap asks it to play one.'))
      +names.map((n,i)=>cell(i,n,"")).join("")
      +'<div class="sys-add" style="grid-column:1/-1"><input id="sysqn" autocomplete="off" placeholder="'+T('歌单名字','Playlist name')+'"><button class="btn" type="button" data-qadd>'+T('记下','Add')+'</button></div>';
    const inp=box.querySelector("#sysqn");
    box.querySelector("[data-qadd]").addEventListener("click",()=>{const v=(inp.value||"").trim();if(!v)return;sysQSave(pkg,[v].concat(names.filter(x=>x!==v)));buzz(8);sysPlView(f)});
    box.querySelectorAll("[data-i]").forEach(b=>{const n=names[+b.dataset.i];
      b.addEventListener("click",async()=>{buzz(8);try{await bm.search({pkg,query:n});SFX.tap();toast(T('让「'+pl.app+'」放「'+n+'」','Asked '+pl.app+' to play “'+n+'”'))}catch(err){toast(T('「'+pl.app+'」不接受按名字播放，先打开它','“'+pl.app+'” won\'t play by name; open it instead'));bm.open({pkg}).catch(()=>{})}});
      if(typeof holdOpen==="function")holdOpen(b,()=>{sysQSave(pkg,names.filter(x=>x!==n));buzz(12);sysPlView(f)})})}}
