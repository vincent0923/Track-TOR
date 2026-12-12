/* mFlow: the music of 薄gc as an app of its own (the Android app's mflow flavour; js/early.js marks the page when the
   user agent says mFlow). The training, food and stats pages and the header stay hidden (css/mflow.css); instead a
   home of six keys opens what's already here: the full player, where the music comes from (radio, Spotify, the
   phone's player), lyrics, the favourite players, weather effects on the glass and the home-screen widget's settings.
   The mini player stays at the bottom. Opened with music going on, the full player comes up by itself */
(function(){if(typeof MFLOW==="undefined"||!MFLOW)return;
const sv=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
const MF_I={
  play:sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3a9 9 0 0 1 9 9"/>'),
  src:sv('<path d="M5 12a7 7 0 0 1 14 0"/><path d="M8.5 12a3.5 3.5 0 0 1 7 0"/><circle cx="12" cy="12" r="1"/><path d="M12 13v8M9 21h6"/>'),
  lyr:sv('<path d="M5 4.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-4.5 3.5v-3.5H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z"/><path d="M9 9.5v2.5M9 9.5h1.6M13.5 9.5V12M13.5 9.5h1.6"/>'),
  apps:sv('<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><path d="M17 14v6M14 17h6"/>'),
  wx:sv('<path d="M7 16a4.5 4.5 0 1 1 1.2-8.8A6 6 0 0 1 19.5 10 3.5 3.5 0 0 1 18 16.8"/><path d="M9 18.5l-.8 2M13 18l-.8 2M17 18.5l-.8 2"/>'),
  wg:sv('<rect x="3.5" y="5" width="17" height="14" rx="3"/><rect x="6" y="7.5" width="5" height="5" rx="1"/><path d="M13.5 9h4.5M13.5 11.5h3M7 16h10"/>')};
const on=()=>!!(document.getElementById("mini"));
const KEYS=[
  ["play",T("播放器","Player"),()=>on()&&typeof spOpen==="function"?spOpen():p1Open("music")],
  ["src",T("音乐来源","Where the music comes from"),()=>p1Open("music")],
  ["lyr",T("歌词","Lyrics"),()=>p1Open("lyrics")],
  ["apps",T("常用播放器","Favourite players"),()=>p1Open("players")],
  ["wx",T("天气效果","Weather effects"),()=>p1Open("weather")],
  ["wg",T("桌面挂件","Home-screen widget"),()=>{try{Capacitor.Plugins.BgWidget.setup()}catch(e){}}]];
function build(){const h=document.createElement("section");h.id="mfHome";h.setAttribute("aria-label","mFlow");
  h.innerHTML='<h1 class="mf-name">mFlow</h1><div class="mf-keys">'+KEYS.map((k,i)=>'<button type="button" class="mf-key" data-mf="'+i+'" aria-label="'+k[1]+'">'+MF_I[k[0]]+'</button>').join("")+'</div>';
  document.body.insertBefore(h,document.body.firstChild);
  h.addEventListener("click",e=>{const b=e.target.closest("[data-mf]");if(!b)return;if(typeof buzz==="function")buzz(6);KEYS[+b.dataset.mf][2]()})}
addEventListener("load",()=>{build();setTimeout(()=>{if(on()&&typeof spOpen==="function"&&!document.querySelector(".sheet.on"))spOpen()},700)});
})();
