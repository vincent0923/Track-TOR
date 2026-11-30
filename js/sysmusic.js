/* 博G · the phone's own music player, in the app (music mode "sys", tracktor-p1-music): whatever is playing on the
   phone (Apple Music, Spotify, QQ 音乐, 网易云…) shows in the mini player and answers its keys, through the native
   plugin BgMedia (android/…/MediaPlugin.kt, media sessions; needs notification access, asked for once).
   Which player: the one playing; else the one picked (tracktor-sysplayer, by tapping the player's mark at the top
   left of the player); else the best on the phone by sysRank: music apps first, then audiobooks and podcasts, then
   anything else, then sleep and meditation sounds, the phone maker's own player last. A play key with nothing playing starts that player itself. */
const SYS={pkg:null,granted:false,hooked:false,players:null};
const SYS_MUSIC=["com.apple.android.music","com.spotify.music","com.tencent.qqmusic","com.netease.cloudmusic","com.kugou.android","com.kugou.android.lite","cn.kuwo.player","com.luna.music","cmccwm.mobilemusic","com.google.android.apps.youtube.music","com.amazon.mp3","com.aspiro.tidal","deezer.android.app","com.soundcloud.android"];
const SYS_BOOK=["com.ximalaya.ting.android","fm.qingting.qtradio","bubei.tingshu","com.tencent.weread","com.dragon.read","com.audible.application","au.com.shiftyjelly.pocketcasts","app.podcast.cosmos","com.lizhi.fm"];
const SYS_OWN=["com.android.bbkmusic","com.miui.player","com.sec.android.app.music","com.heytap.music","com.oppo.music","com.huawei.music","com.android.music","com.google.android.music"];
function sysRank(p){const i=SYS_MUSIC.indexOf(p.pkg);if(i>=0)return i;if(SYS_BOOK.includes(p.pkg)||/书|听|book|podcast|audible|播客|电台|fm\b/i.test(p.app||""))return 100;if(/潮汐|冥想|白噪|助眠|睡眠|sleep|meditat|calm/i.test(p.app||""))return 250;if(SYS_OWN.includes(p.pkg))return 300;return 200}
const sysPrefK="tracktor-sysplayer";
function sysPref(){let v="";try{v=localStorage.getItem(sysPrefK)||""}catch(e){}const L=SYS.players||[];
  if(v&&L.some(p=>p.pkg===v))return v;const best=L.slice().sort((a,b)=>sysRank(a)-sysRank(b))[0];return best?best.pkg:(v||null)}
const sysBM=()=>window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.BgMedia;
const sysOn=()=>IN_APP&&spMode()==="sys"&&!!sysBM();
function sysIdle(msg){const pr=(SYS.players||[]).find(p=>p.pkg===sysPref());
  SP.st={title:msg||(pr?pr.app:T("没有在放的歌","Nothing playing")),artist:SYS.granted?T("点 ▶ 开始播放","Tap ▶ to play"):T("点这里，允许博G 看到正在放的歌","Tap to let bG see what's playing"),art:"",dur:0,pos:0,playing:false,vol:70,device:pr?pr.app:"",ctx:"",shuf:false,rep:"off",id:""};SYS.pkg=pr?pr.pkg:null;SP.at=Date.now()}
function sysApply(np){
  if(!np){sysIdle()}
  else{SYS.pkg=np.pkg;const pos=np.playing?np.pos+Math.max(0,(np.now-np.at))*(np.speed||1):np.pos;
    SP.st={title:np.title||np.app,artist:np.artist||np.app,art:np.art||"",dur:np.dur>0?np.dur:0,pos:Math.max(0,pos),playing:!!np.playing,vol:70,device:np.app,ctx:np.pkg,shuf:false,rep:"off",id:"sys:"+np.pkg+":"+np.title,app:np.app,canSeek:np.canSeek}}
  SP.at=Date.now();spPaint();if(SP.view==="player"&&document.querySelector(".sheet.on .sp-full"))spPaintSheet()}
async function sysStart(){const bm=sysBM();sysIdle(T("读取中…","Loading…"));spPaint();await sysPlayers();
  try{const r=await bm.watch({pref:sysPref()||undefined});SYS.granted=!!r.granted}catch(e){SYS.granted=false}
  if(!SYS.hooked&&SYS.granted){SYS.hooked=true;bm.addListener("media",e=>{if(SP.sys)sysApply(e&&e.np)})}
  try{const n=await bm.now({pref:sysPref()||undefined});SYS.granted=!!n.granted;sysApply(n.np)}catch(e){sysIdle()}
  SP.poll=setInterval(()=>{if(!document.hidden)spTick()},1000)}
async function sysCmd(kind){const bm=sysBM();if(!SYS.granted){bm.grant();return}
  if(!["toggle","next","prev"].includes(kind))return;
  const s=SP.st;if(kind==="toggle"&&s&&s.ctx){s.pos=spNow();s.playing=!s.playing;SP.at=Date.now();spPaint()}
  try{await bm.control({pkg:SYS.pkg||sysPref()||undefined,action:kind})}catch(e){toast(T("先在音乐 App 里放一首","Play something in a music app first"))}}
/* the source mark: the playing app's own icon */
function sysMark(){const p=(SYS.players||[]).find(x=>x.pkg===(SYS.pkg||sysPref()));return p&&p.icon?'<img class="brand" alt="" src="'+p.icon+'">':SPI.note}
/* the phone lists every app that takes media keys (banks, cloud drives, chat apps too): only the music and
   audiobook players are kept, known by package or by name, and whatever is playing or was picked */
const SYS_NAME=/音乐|music|听|书|播客|podcast|电台|radio|\bfm\b|audible|喜马拉雅|蜻蜓|酷狗|酷我|汽水|网易云|潮汐|冥想|白噪|abook|audiobook/i;
function sysKeep(p){const k=[].concat(SYS_MUSIC,SYS_BOOK,SYS_OWN);let pick="";try{pick=localStorage.getItem(sysPrefK)||""}catch(e){}
  return k.includes(p.pkg)||p.pkg===SYS.pkg||p.pkg===pick||(SYS_NAME.test(p.app||"")&&!/notebook|onenote|记事|笔记/i.test(p.app||""))}
async function sysPlayers(){if(SYS.players)return SYS.players;try{SYS.players=((await sysBM().players()).players||[]).filter(sysKeep)}catch(e){SYS.players=[]}return SYS.players}
/* back in the app after granting access in the system settings */
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&SP.sys&&!SYS.granted){clearInterval(SP.poll);sysStart()}});

/* ---------- choosing the player: a tap on its mark at the top left of the player ---------- */
async function sysPick(){const players=(await sysPlayers()).slice().sort((a,b)=>sysRank(a)-sysRank(b)),cur=SYS.pkg||sysPref();
  if(!players.length){toast(T("手机上没找到音乐 App","No music app found on the phone"));return}
  const S=p1Sheet(T("用哪个播放器","Which player"),'<div class="setlist">'+players.map(p=>'<button class="opt" type="button" data-pk="'+esc(p.pkg)+'" aria-pressed="'+(p.pkg===cur)+'">'+(p.icon?'<img class="brand" alt="" src="'+p.icon+'">':SPI.note)+'<span class="sp">'+esc(p.app)+'</span>'+(p.pkg===cur?ICON.check:'')+'</button>').join("")+'</div>','<span></span>');
  S.m.querySelectorAll("[data-pk]").forEach(b=>b.addEventListener("click",async()=>{const pk=b.dataset.pk;try{localStorage.setItem(sysPrefK,pk)}catch(e){}buzz(8);S.close();
    try{const n=await sysBM().now({pref:pk});sysApply(n.np&&n.np.pkg===pk?n.np:null)}catch(e){sysIdle()}spPaint();if(document.querySelector(".sheet.on .sp-full"))spPaintSheet();const h=document.querySelector(".sheet.on .sp-srch");if(h)h.innerHTML=srcMark(1)}))}
