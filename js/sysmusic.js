/* 薄g · the phone's own music player, in the app (music mode "sys", tracktor-p1-music): whatever is playing on the
   phone (Apple Music, Spotify, QQ 音乐, 网易云…) shows in the mini player and answers its keys, through the native
   plugin BgMedia (android/…/MediaPlugin.kt, media sessions; needs notification access, asked for once).
   The user's own three players (Settings › Advanced › Favourite players, tracktor-sysfav): the player's mark at the
   top left switches among them. With any chosen, only they are followed and answer the keys, here and on the widget
   (the phone leaves the others out: Players.allowed). Which one: the one playing; else the one last switched to (tracktor-sysplayer); else
   the first favourite; with no favourites yet, the best on the phone by sysRank (music apps, then audiobooks and
   podcasts, then anything else, then sleep sounds, the phone maker's own player last). A play key with nothing
   playing starts that player itself. */
const SYS={pkg:null,granted:false,hooked:false,players:null,all:null};
const sysFavK="tracktor-sysfav",sysFavMK="tracktor-sysfavm";
/* names and icons of the favourites, kept here: one picked from all the apps isn't in the phone's list of players */
function sysFavMeta(){try{return JSON.parse(localStorage.getItem(sysFavMK)||"{}")||{}}catch(e){return {}}}
function sysApp(pkg){return (SYS.all||[]).find(p=>p.pkg===pkg)||(sysFavMeta()[pkg]&&Object.assign({pkg},sysFavMeta()[pkg]))||null}
/* with Spotify connected (Settings › Music › Spotify) Spotify plays inside bG itself, a device of its own on the
   account; the phone's Spotify app is then left out here entirely (not shown, not picked, never started, even as
   favourite no. 1), since one account plays on one device at a time and the two would take the music from each other.
   It stays in the saved favourites and comes back once Spotify is disconnected */
const SYS_SP="com.spotify.music";
function sysSpApi(){try{return !!JSON.parse(localStorage.getItem("tracktor-sp")||"null")}catch(e){return false}}
const sysSkip=pkg=>pkg===SYS_SP&&sysSpApi();
function sysFavRaw(){try{const a=JSON.parse(localStorage.getItem(sysFavK)||"[]");return Array.isArray(a)?a:[]}catch(e){return []}}
function sysFav(){return sysFavRaw().filter(k=>!sysSkip(k)).slice(0,3)}
const SYS_MUSIC=["com.apple.android.music","com.spotify.music","com.tencent.qqmusic","com.netease.cloudmusic","com.kugou.android","com.kugou.android.lite","cn.kuwo.player","com.luna.music","cmccwm.mobilemusic","cn.wenyu.bodian","com.google.android.apps.youtube.music","com.amazon.mp3","com.aspiro.tidal","deezer.android.app","com.soundcloud.android","com.qobuz.music","com.pandora.android","com.clearchannel.iheartradio.controller","com.shazam.android"];
const SYS_BOOK=["com.ximalaya.ting.android","fm.qingting.qtradio","bubei.tingshu","com.xs.fm","com.tencent.weread","com.dragon.read","com.lizhi.fm","app.podcast.cosmos","com.audible.application","au.com.shiftyjelly.pocketcasts","fm.castbox.audiobook.radio.podcast","grit.storytel.app","com.overdrive.mobile.android.libby","com.google.android.apps.podcasts","com.bambuna.podcastaddict"];
const SYS_OWN=["com.android.bbkmusic","com.miui.player","com.sec.android.app.music","com.heytap.music","com.oppo.music","com.huawei.music","com.android.music","com.google.android.music"];
function sysRank(p){const i=SYS_MUSIC.indexOf(p.pkg);if(i>=0)return i;if(SYS_BOOK.includes(p.pkg)||/书|听|book|podcast|audible|播客|电台|fm\b/i.test(p.app||""))return 100;if(/潮汐|冥想|白噪|助眠|睡眠|sleep|meditat|calm/i.test(p.app||""))return 250;if(SYS_OWN.includes(p.pkg))return 300;return 200}
/* apps the user added to the list by hand (Favourite players › Add another app), kept with their names and icons in
   tracktor-sysfavm like the favourites */
const sysAddK="tracktor-sysadd";
function sysAdded(){try{const a=JSON.parse(localStorage.getItem(sysAddK)||"[]");return Array.isArray(a)?a:[]}catch(e){return []}}
const sysPrefK="tracktor-sysplayer";
function sysPref(){let v="";try{v=localStorage.getItem(sysPrefK)||""}catch(e){}const A=SYS.all||[],F=sysFav().filter(k=>sysApp(k));
  if(sysSkip(v))v="";
  if(v&&(F.length?F.includes(v):A.some(p=>p.pkg===v)))return v;if(F.length)return F[0];
  const best=(SYS.players||[]).filter(p=>!sysSkip(p.pkg)).slice().sort((a,b)=>sysRank(a)-sysRank(b))[0];return best?best.pkg:(v||null)}
const sysBM=()=>window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.BgMedia;
const sysOn=()=>IN_APP&&spMode()==="sys"&&!!sysBM();
function sysIdle(msg){const pr=sysApp(sysPref());
  SP.st={title:msg||(pr?pr.app:T("没有在放的歌","Nothing playing")),artist:SYS.granted?T("点 ▶ 开始播放","Tap ▶ to play"):T("点这里，允许薄g 看到正在放的歌","Tap to let bG see what's playing"),art:"",dur:0,pos:0,playing:false,vol:70,device:pr?pr.app:"",ctx:"",shuf:false,rep:"off",id:""};SYS.pkg=pr?pr.pkg:null;SP.at=Date.now()}
/* a song change arrives as a few events at once (title, cover, playing): drawn once, 80 ms after the first */
function sysApply(np){
  if(np&&sysSkip(np.pkg))np=null;
  if(!np){sysIdle()}
  else{SYS.pkg=np.pkg;const pos=np.playing?np.pos+Math.max(0,(np.now-np.at))*(np.speed||1):np.pos;
    /* the phone's player's cover also feeds the records' covers on the focus page (Effects › music covers) */
    if(np.art&&typeof frCovers==="function"){if(/^data:/.test(np.art))frCoverData(np.art);else frCovers(np.art)}
    SP.st={title:np.title||np.app,artist:np.artist||np.app,art:np.art||"",dur:np.dur>0?np.dur:0,pos:Math.max(0,pos),playing:!!np.playing,vol:70,device:np.app,ctx:np.pkg,lyr:np.lyr||"",shuf:false,rep:"off",id:"sys:"+np.pkg+":"+np.title,app:np.app,canSeek:np.canSeek}}
  SP.at=Date.now();spPaint();if(SP.view==="player"&&document.querySelector(".sheet.on .sp-full"))spPaintSheet()}
async function sysStart(){const bm=sysBM();sysIdle();spPaint();SYS.players=null;await sysPlayers();
  try{const r=await bm.watch({pref:sysPref()||undefined});SYS.granted=!!r.granted}catch(e){SYS.granted=false}
  if(!SYS.hooked&&SYS.granted){SYS.hooked=true;bm.addListener("media",e=>{if(!SP.sys)return;SYS.next=e&&e.np;if(SYS.evT)return;SYS.evT=setTimeout(()=>{SYS.evT=0;if(SP.sys)sysApply(SYS.next)},80)})}
  try{const n=await bm.now({pref:sysPref()||undefined});SYS.granted=!!n.granted;sysApply(n.np)}catch(e){sysIdle()}
  /* the phone asked again every few seconds and on coming back: a change the player's events didn't bring (a new
     session taking over, events lost while the app slept) still shows */
  let n5=0;SP.poll=setInterval(()=>{if(document.hidden)return;spTick();if(++n5%5===0)sysRefresh()},1000)}
/* only when something really changed (another song or player, play / pause, a jump in the song): redrawing the player
   for nothing every few seconds cost frames everywhere, panels included */
async function sysRefresh(){if(!SP.sys||!SYS.granted)return;try{const n=await sysBM().now({pref:sysPref()||undefined}),np=n.np;if(!SP.sys)return;
  const s=SP.st,same=np&&s&&s.ctx===np.pkg&&s.title===(np.title||np.app)&&s.artist===(np.artist||np.app)&&s.playing===!!np.playing&&(s.art||"")===(np.art||"");
  if(same){const pos=np.playing?np.pos+Math.max(0,np.now-np.at)*(np.speed||1):np.pos;if(Math.abs(pos-(spNow()||0))<2500)return}
  if(!np&&(!s||!s.ctx))return;
  sysApply(np)}catch(e){}}
async function sysCmd(kind){const bm=sysBM();if(!SYS.granted){bm.grant();return}
  if(!["toggle","next","prev"].includes(kind))return;
  const s=SP.st;if(kind==="toggle"&&s&&s.ctx){s.pos=spNow();s.playing=!s.playing;SP.at=Date.now();spPaint()}
  try{await bm.control({pkg:SYS.pkg||sysPref()||undefined,action:kind})}catch(e){toast(T("先在音乐 App 里放一首","Play something in a music app first"))}}
/* the source mark: the playing app's own icon */
function sysMark(){const p=sysApp(SYS.pkg||sysPref());return p&&p.icon?'<img class="brand" alt="" src="'+p.icon+'">':SPI.note}
/* the phone lists every app that takes media keys (banks, cloud drives, chat apps too): only the music and
   audiobook players are kept, known by package or by name, and whatever is playing or was picked */
const SYS_NAME=/音乐|music|听|书|播客|podcast|电台|radio|\bfm\b|audible|喜马拉雅|蜻蜓|酷狗|酷我|汽水|网易云|潮汐|冥想|白噪|abook|audiobook/i;
function sysAudio(p){return [].concat(SYS_MUSIC,SYS_BOOK,SYS_OWN).includes(p.pkg)||sysAdded().includes(p.pkg)||(SYS_NAME.test(p.app||"")&&!/notebook|onenote|记事|笔记/i.test(p.app||""))}
function sysKeep(p){if(sysSkip(p.pkg))return false;const k=[].concat(SYS_MUSIC,SYS_BOOK,SYS_OWN,sysAdded());let pick="";try{pick=localStorage.getItem(sysPrefK)||""}catch(e){}
  return k.includes(p.pkg)||p.pkg===SYS.pkg||p.pkg===pick||(SYS_NAME.test(p.app||"")&&!/notebook|onenote|记事|笔记/i.test(p.app||""))}
async function sysPlayers(){if(SYS.players)return SYS.players;try{SYS.all=(await sysBM().players()).players||[]}catch(e){SYS.all=[]}SYS.players=SYS.all.filter(sysKeep);return SYS.players}
/* back in the app after granting access in the system settings */
document.addEventListener("visibilitychange",()=>{if(document.hidden||!SP.sys)return;if(!SYS.granted){clearInterval(SP.poll);sysStart()}else{try{sysBM().watch({pref:sysPref()||undefined})}catch(e){}sysRefresh()}});

/* ---------- choosing the player: a tap on its mark at the top left of the player ---------- */
async function sysPick(){await sysPlayers();const F=sysFav().map(sysApp).filter(Boolean),cur=SYS.pkg||sysPref();
  const list=F.length?F:SYS.players.slice().sort((a,b)=>sysRank(a)-sysRank(b));
  const S=p1Sheet(T("用哪个播放器","Which player"),'<div class="setlist">'+list.map(p=>'<button class="opt" type="button" data-pk="'+esc(p.pkg)+'" aria-pressed="'+(p.pkg===cur)+'">'+(p.icon?'<img class="brand" alt="" src="'+p.icon+'">':SPI.note)+'<span class="sp">'+esc(p.app)+'</span>'+(p.pkg===cur?ICON.check:'')+'</button>').join("")
    +'<button class="opt" type="button" data-favs>'+ICON.sliders+'<span class="sp">'+T(F.length?"换常用播放器":"选三个常用播放器…",F.length?"Change favourite players":"Pick three favourite players…")+'</span>'+ICON.right+'</button></div>','<span></span>');
  S.q("[data-favs]").addEventListener("click",()=>{S.m.remove();closeSheet(true);setTimeout(()=>p1Open("players"),250)});
  S.m.querySelectorAll("[data-pk]").forEach(b=>b.addEventListener("click",async()=>{const pk=b.dataset.pk;try{localStorage.setItem(sysPrefK,pk)}catch(e){}buzz(8);S.close();
    try{const n=await sysBM().now({pref:pk});sysApply(n.np&&n.np.pkg===pk?n.np:null)}catch(e){sysIdle()}spPaint();if(document.querySelector(".sheet.on .sp-full"))spPaintSheet();const h=document.querySelector(".sheet.on .sp-srch");if(h)h.innerHTML=srcMark(1)}))}
/* Settings › Music › Favourite players: the three chosen on top, in their order, each with a grip on the left to drag it
   up or down (like the lyric servers); a tap takes one out. Under them a chevron opens the rest: the music and
   audiobook apps on the phone (known by package or by name): those seen playing lately but not chosen first, latest
   on top (the phone notes them: Players.saw), then any the user added by hand, then by sysRank, and
   "Add another app", which searches all the phone's apps for one that doesn't say it plays audio (Tide); an added one
   stays in the list until it's held to take it out again. A tap there puts it among the three. Nothing chosen yet:
   the rest is open. Spotify stays listed while it's connected inside bG, greyed out (sysSkip) */
function sysFavPanel(){const bm=sysBM();if(!bm)return;let every=null,q="";
  const S=p1Sheet(T("常用播放器","Favourite players"),'<div class="setlist" data-favtop></div>'
    +'<button class="favmore" type="button" data-favmore aria-expanded="false" aria-label="'+T("更多 App","More apps")+'"><span class="lychev">'+ICON.chev+'</span></button>'
    +'<div data-favrest hidden><div class="setlist" data-favlist><i class="lyc-skel"></i><i class="lyc-skel"></i><i class="lyc-skel"></i></div>'
    +'<div data-allbox style="margin-top:12px"><button class="btn ghost wide" type="button" data-all>'+ICON.plus+T("添加别的 App","Add another app")+'</button></div></div>','<span></span>');
  const meta=p=>{const M=sysFavMeta();if(p&&!M[p.pkg]){M[p.pkg]={app:p.app,icon:p.icon};try{localStorage.setItem(sysFavMK,JSON.stringify(M))}catch(e){}}};
  const icon=p=>p.icon?'<img class="brand" alt="" src="'+p.icon+'">':SPI.note;
  const top=p=>'<button class="opt" type="button" data-fv="'+esc(p.pkg)+'" role="switch" aria-checked="true"><span class="lygrip" aria-label="'+T("拖动排序","Drag to reorder")+'">'+ICON.grip+'</span>'+icon(p)+'<span class="sp">'+esc(p.app)+'</span><span class="sw" aria-hidden="true"></span></button>';
  const rest=p=>{const off=sysSkip(p.pkg);return '<button class="opt" type="button" data-fv="'+esc(p.pkg)+'" role="switch" aria-checked="false"'+(off?' aria-disabled="true"':'')+'>'+icon(p)+'<span class="sp">'+esc(p.app)+'</span>'+(off?'':'<span class="sw" aria-hidden="true"></span>')+'</button>'};
  /* the three, kept with Spotify's place while it's hidden (connected inside bG) */
  const save=F=>{const raw=sysFavRaw(),hid=raw.indexOf(SYS_SP);if(hid>=0&&sysSkip(SYS_SP)&&!F.includes(SYS_SP))F.splice(Math.min(hid,F.length),0,SYS_SP);
    try{localStorage.setItem(sysFavK,JSON.stringify(F))}catch(e){}if(SP.sys){if(!SP.st||!SP.st.playing)sysIdle();spPaint()}};
  const moved=()=>flipMove(S.m,"[data-fv]","data-fv",draw);
  const tick=k=>{if(sysSkip(k)){buzz([20,30,20]);return}let F=sysFav();if(F.includes(k))F=F.filter(x=>x!==k);else{if(F.length>=3){toast(T("最多三个，先去掉一个","Three at most; take one out first"));buzz([20,30,20]);return}F.push(k)
      meta((SYS.all||[]).concat(every||[]).find(x=>x.pkg===k))}
    save(F);buzz(8);moved()};
  /* an app from all apps: into the list for good, and among the three when there's room */
  const add=k=>{const p=(every||[]).find(x=>x.pkg===k);if(!p)return;meta(p);const A=sysAdded();if(!A.includes(k)){A.push(k);try{localStorage.setItem(sysAddK,JSON.stringify(A))}catch(e){}}
    SYS.players=null;if(sysFav().length<3&&!sysFav().includes(k))tick(k);else{buzz(8);moved()}};
  const others=()=>{const F=sysFav(),seen=new Set(F),out=[],put=p=>{if(p&&!seen.has(p.pkg)){seen.add(p.pkg);out.push(p)}};
    (SYS.all||[]).filter(p=>p.seen).sort((a,b)=>b.seen-a.seen).forEach(put);
    sysAdded().map(sysApp).forEach(put);
    (SYS.all||[]).filter(sysAudio).sort((a,b)=>sysRank(a)-sysRank(b)||String(a.app).localeCompare(String(b.app))).forEach(put);
    if(sysSkip(SYS_SP))put(sysApp(SYS_SP));
    return out};
  const draw=()=>{const F=sysFav(),tb=S.q("[data-favtop]"),box=S.q("[data-favlist]");if(!box)return;
    tb.innerHTML=F.map(sysApp).filter(Boolean).map(p=>top(p)).join("");tb.hidden=!F.length;
    const L=others();
    box.innerHTML=L.map(rest).join("")||(F.length?'':'<p class="muted">'+T("手机上没找到放音乐或有声书的 App","No music or audiobook app found on the phone")+'</p>');
    S.m.querySelectorAll("[data-fv]").forEach(b=>{b.onclick=e=>{if(e.target.closest(".lygrip")||Date.now()-(b._held||0)<600||Date.now()-(b._dragged||0)<400)return;tick(b.dataset.fv)};
      /* one added by hand: hold it to take it back out of the list (and out of the three) */
      if(sysAdded().includes(b.dataset.fv)&&typeof holdBind==="function")holdBind(b,()=>{b._held=Date.now();const k=b.dataset.fv;
        try{localStorage.setItem(sysAddK,JSON.stringify(sysAdded().filter(x=>x!==k)));localStorage.setItem(sysFavK,JSON.stringify(sysFavRaw().filter(x=>x!==k)))}catch(e){}
        SYS.players=null;buzz(18);moved();if(SP.sys){if(!SP.st||!SP.st.playing)sysIdle();spPaint()}})});
    const all=S.q("[data-alllist]");if(all){const shown=new Set(F.concat(L.map(p=>p.pkg))),k=q.trim().toLowerCase();
      all.innerHTML=(every||[]).filter(p=>!shown.has(p.pkg)&&(!k||String(p.app).toLowerCase().includes(k)||p.pkg.includes(k))).slice(0,k?60:30).map(p=>'<button class="opt" type="button" data-add="'+esc(p.pkg)+'">'+icon(p)+'<span class="sp">'+esc(p.app)+'</span>'+ICON.plus+'</button>').join("")||'<p class="muted">'+T("没有找到","Nothing found")+'</p>';
      all.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>add(b.dataset.add))}};
  gripSort(S.q("[data-favtop]"),"data-fv",ids=>{save(ids);buzz(8)});
  /* the chevron: the rest opens and closes by growing, nothing jumps */
  const more=S.q("[data-favmore]"),restBox=S.q("[data-favrest]");
  const openRest=o=>{more.setAttribute("aria-expanded",o);growBox(restBox,()=>{restBox.hidden=!o})};
  more.addEventListener("click",()=>{SFX.tap();buzz(6);const o=more.getAttribute("aria-expanded")!=="true";openRest(o);if(o)setTimeout(()=>{if(more.isConnected)more.scrollIntoView({block:"start",behavior:"smooth"})},300)});
  S.q("[data-all]").addEventListener("click",async()=>{buzz(6);const box=S.q("[data-allbox]");
    growBox(restBox,()=>{box.innerHTML='<i class="lyc-skel"></i><i class="lyc-skel"></i>'});
    try{every=(await bm.apps()).apps||[]}catch(e){every=[]}
    growBox(restBox,()=>{box.innerHTML='<p class="eyebrow" style="margin:6px 0 8px">'+T("添加别的 App","Add another app")+'</p><input data-sel data-allq placeholder="'+T("搜索 App，比如 潮汐","Search apps, e.g. Tide")+'" autocomplete="off"><div class="setlist" data-alllist style="margin-top:10px"></div>';
      S.q("[data-allq]").addEventListener("input",e=>{q=e.target.value;draw()});draw()});S.q("[data-allq]").focus()});
  SYS.players=null;draw();if(!sysFav().length)openRest(true);sysPlayers().then(()=>growBox(restBox,draw))}
if(window.p1Reg&&IN_APP)p1Reg("players",sysFavPanel);
