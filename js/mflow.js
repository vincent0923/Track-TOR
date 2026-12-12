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
/* where the rain and snow are (the weather panel gets a row for it): only in the app (the page draws it, as in 薄gc), on
   the live wallpaper (Glass behind the home screen, the user's photo under it) or over every app. The page tells the
   app the place, the effect mode and the city; over every app the page draws nothing itself (the glass is already on it) */
const GL_K="tracktor-p1-glass",glPlace=()=>{try{return localStorage.getItem(GL_K)||"app"}catch(e){return "app"}};
const BW=()=>{try{return Capacitor.Plugins.BgWidget}catch(e){return null}};
let glFx="none",glLv=1;
function glSend(){const w=BW();if(!w||typeof wxMode!=="function")return Promise.resolve({});const c=wxSet&&wxSet(),m=wxMode();
  const o={place:glPlace(),mode:m};if(c&&c.lat!=null){o.lat=String(c.lat);o.lon=String(c.lon)}if(m==="auto"){o.fx=glFx;o.lv=glLv}
  return w.glass(o).catch(()=>({}))}
if(typeof wxApply==="function"){const orig=wxApply;wxApply=function(fx,lv){glFx=fx||"none";glLv=lv||1;glSend();return orig(glPlace()==="over"?"none":fx,lv)}}
const GL_I={app:sv('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
  wall:sv('<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M3.5 16l5-5 4 4 3-3 4.5 4.5"/><circle cx="15.5" cy="8.5" r="1.3"/>'),
  over:sv('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5"/><path d="M3 16.5l9 5 9-5"/>'),
  photo:sv('<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M20.5 15l-5-5-8.5 9"/>'),
  set:sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>')};
function glRow(){const tabs=document.querySelector(".sheet .wxmode,.mask .wxmode,.wxmode");if(!tabs||tabs.parentNode.querySelector(".mfglass"))return;
  const pl=glPlace(),opt=(v,al)=>'<button type="button" data-gl="'+v+'" aria-label="'+al+'" class="'+(pl===v?"active":"")+'">'+GL_I[v]+'</button>';
  const box=document.createElement("div");
  box.innerHTML='<div class="mode-tabs wxmode mfglass" role="group">'+opt("app",T("只在 mFlow 里","Only in mFlow"))+opt("wall",T("动态壁纸","Live wallpaper"))+opt("over",T("在所有 App 上","Over every app"))+'</div>'
    +'<div class="dkeys mf-wall"'+(pl==="wall"?'':' hidden')+'><button type="button" class="btn ghost" data-glp aria-label="'+T("换壁纸照片","Change the wallpaper photo")+'">'+GL_I.photo+'</button><button type="button" class="btn" data-gls aria-label="'+T("设为桌面壁纸","Set as wallpaper")+'">'+GL_I.set+'</button></div>'
    +'<input type="file" accept="image/*" data-glf hidden>';
  tabs.after(box);
  box.addEventListener("click",async e=>{const o=e.target.closest("[data-gl]");if(o){const v=o.dataset.gl;try{localStorage.setItem(GL_K,v)}catch(err){}
      box.querySelectorAll("[data-gl]").forEach(x=>x.classList.toggle("active",x===o));box.querySelector(".mf-wall").hidden=v!=="wall";if(typeof buzz==="function")buzz(6);
      if(typeof wxRefresh==="function")wxRefresh(false);const r=await glSend();
      if(v==="over"&&r&&r.overlay===false){toast(T("要允许 mFlow 显示在其他 App 上层，雨才能盖在所有 App 上","Allow mFlow to display over other apps so the rain can cover them"));const w=BW();if(w)w.overlayAsk()}
      if(v==="wall"){const w=BW();if(w)w.wallSet()}return}
    if(e.target.closest("[data-gls]")){const w=BW();if(w)w.wallSet();return}
    if(e.target.closest("[data-glp]"))box.querySelector("[data-glf]").click()});
  box.querySelector("[data-glf]").addEventListener("change",e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
    /* scaled to the screen's longer side, as a JPEG */
    const img=new Image(),u=URL.createObjectURL(f);img.onload=()=>{const L=Math.max(screen.width,screen.height)*Math.min(3,devicePixelRatio||1),k=Math.min(1,L/Math.max(img.width,img.height));
      const cv=document.createElement("canvas");cv.width=Math.round(img.width*k);cv.height=Math.round(img.height*k);cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(u);
      const w=BW();if(w)w.wallPhoto({b64:cv.toDataURL("image/jpeg",.88)}).then(()=>{if(typeof okTick==="function")okTick()}).catch(()=>{})};img.src=u})}
addEventListener("load",()=>{build();glSend();if(typeof openWeather==="function")p1Reg("weather",()=>{openWeather();glRow()});setTimeout(()=>{if(on()&&typeof spOpen==="function"&&!document.querySelector(".sheet.on"))spOpen()},700)});
})();
