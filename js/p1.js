/* 薄g interface: the screens (training, diet, progress), the dock, the settings list and the bottom sheets. */

/* ---------- small helpers ---------- */
const $=s=>document.querySelector(s);
const PK="tracktor-p1-";
/* links in the page: settings sheets (p1:…), sync, goals, the food editor, body records */
const bridge=to=>{
  if(to.startsWith("p1:")){p1Open(to.slice(3));return}
  if(to==="sync"){closeSheet();p1Sync(false);return}
  if(to==="goals"){p1Open("goals");return}
  if(to==="diet"||to.startsWith("diet:")){closeSheet();openDietEntryModal(to.slice(5)||today());return}
  if(to.startsWith("rec:")){closeSheet();openRecord(to.slice(4))}};
/* the shared editors (food in js/diet.js, body records in js/p1data.js) call these after saving: redraw this page */
function renderAll(){if(typeof show==="function"&&typeof cur!=="undefined")show(cur,false,true)}
const WD_ZH=["日","一","二","三","四","五","六"],WD_EN=["Su","Mo","Tu","We","Th","Fr","Sa"],WD=LANG==="en"?WD_EN.slice():WD_ZH.slice();
const MON_EN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
/* thousands separators only in English (1,000); Chinese writes 1000 */
const fmt=v=>v==null||!isFinite(v)?"–":LANG==="en"?Math.round(v).toLocaleString("en-US"):String(Math.round(v));
/* travel mode's mark on the diet title: a small plane taking off, in the line weight of the player's radio sign */
const TRIP_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 3.4c-.9-.9-2.4-.6-3.4.4L13.8 7.2 5.6 4.6 3.8 6.4l6.8 4.2-3.4 3.4-2.9-.6-1.4 1.4 3.6 1.9 1.9 3.6 1.4-1.4-.6-2.9 3.4-3.4 4.2 6.8 1.8-1.8-2.6-8.2 3.4-3.4c1-1 1.3-2.5.4-3.4z"/></svg>';
/* the two filled glyphs (one shape everywhere, coloured by currentColor like the line icons): a dumbbell with two
   plates and an end cap each side, and two beamed notes. g(t) gives the shape, t an optional transform to place a
   smaller one inside another icon */
const GLYPH={db:t=>{const R=[[1.2,10.2,1.6,3.6,.7],[3.1,7,2.7,10,1.3],[6.1,4.5,3.2,15,1.6],[9.5,10.3,1,3.4,.4]],r=([x,y,w,h,k])=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+k+'"/>';
    return '<g fill="currentColor" stroke="none"'+(t?' transform="'+t+'"':'')+'>'+R.map(q=>r(q)+r([+(24-q[0]-q[2]).toFixed(2),q[1],q[2],q[3],q[4]])).join("")+r([10.4,11.1,3.2,1.8,.3])+'</g>'},
  note:t=>'<g fill="currentColor" stroke="none"'+(t?' transform="'+t+'"':'')+'><path d="M7.4 5.4 20.6 1.4v3.5L7.4 8.9z" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/><rect x="7.4" y="6" width="2" height="12.4" rx=".4"/><rect x="18.6" y="2.4" width="2" height="13.8" rx=".4"/>'
    +'<ellipse cx="5.9" cy="18.4" rx="3.6" ry="2.8" transform="rotate(-18 5.9 18.4)"/><ellipse cx="16.8" cy="16.2" rx="3.6" ry="2.8" transform="rotate(-18 16.8 16.2)"/></g>'};
const ICON={info:'<i class="circ hdisc" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><circle cx="12.3" cy="6.2" r="2.3"/><path d="M8.6 10.1h4.9c.4 0 .7.3.7.7v7.6h1.7a1.05 1.05 0 0 1 0 2.1H8.9a1.05 1.05 0 0 1 0-2.1h2.1v-6.2H8.6a1.05 1.05 0 0 1 0-2.1z"/></svg></i>',wand:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20 15 9"/><path d="M13 7l4 4"/><path d="M18 3v3M16.5 4.5h3M7 4v2M6 5h2M20 13v2M19 14h2"/></svg>',template:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6M9 18h3"/></svg>',glassy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="13" height="13" rx="3"/><path d="M8 4h10a3 3 0 0 1 3 3v10"/><path d="M6.5 15.5l4-4"/></svg>',party:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4.5-11 6.5 6.5z"/><path d="M14 4c.5 1.5 0 3-1 4M19 9c1 .5 2 .5 2.5 0M16 3v1M21 6h-1M18.5 12.5l1 1"/></svg>',palette:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H16a5 5 0 0 0 5-5c0-4-4-7.2-9-7.2z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10.5" cy="7.5" r="1.2" fill="currentColor"/><circle cx="15" cy="8" r="1.2" fill="currentColor"/></svg>',music:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+GLYPH.note()+'</svg>',dust:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 3l-8 8"/><path d="M8.5 10.5l5 5"/><path d="M8.5 10.5C6.5 10.5 4 12 3 20c3-.3 6.5-1.3 10.5-4.5"/><path d="M6.5 17.5l2-3M9.8 17.6l1.3-2.3"/></svg>',
  chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  left:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg>',
  right:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
  plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/></svg>',
  sync:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20v-4h-4"/></svg>',
  swatch:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><path d="M13 17h8M17 13v8"/></svg>',
  user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  target:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>',
  pulse:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2.5-6 5 12 2.5-6h4"/></svg>',
  expand:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>',
  unlink:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 6.5 11 5a4.2 4.2 0 0 1 6 6l-1.5 1.5M14.5 17.5 13 19a4.2 4.2 0 0 1-6-6l1.5-1.5M4 4l16 16"/></svg>',
  copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/></svg>',
  cloud:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5a4 4 0 0 1 .5 7.97"/><path d="M12 20v-8M9 15l3-3 3 3"/></svg>',
  table:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/></svg>',
  sliders:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
  ai:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11 4l1.9 5.1L18 11l-5.1 1.9L11 18l-1.9-5.1L4 11l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
  spark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/></svg>',
  share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v6.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V12"/></svg>',
  undo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 5 4 9.5 8.5 14"/><path d="M4 9.5h10a5.5 5.5 0 0 1 0 11h-3"/></svg>',
  reset:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.6 4.1A8 8 0 1 1 4.7 8.6"/><path d="M13.6 1.4 10.6 4.1l3 2.9"/></svg>',
  moon:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1z"/></svg>',
  /* add a move: the dumbbell, with a plus in its bottom-right corner (like a folder-plus), same weight as the keys around it */
  addMove:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+GLYPH.db("translate(0 -1) scale(.8)")+'<path d="M19.5 15.5v7M16 19h7"/></svg>',
  dumbbell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+GLYPH.db()+'</svg>',
  lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  trophy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>'};
/* pictures for choices that used to be words (Settings › Music, Look, Weather, the food log) */
Object.assign(ICON,{/* a notification */bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/></svg>',/* six dots: this can be dragged (one picture for it everywhere) */grip:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',nomusic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="2" width="13" height="20" rx="2.8"/>'+GLYPH.note("translate(7.3 6.6) scale(.4)")+'<path d="M2.5 3.5l19 17" stroke-width="2"/></svg>',phonemusic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="2" width="13" height="20" rx="2.8"/>'+GLYPH.note("translate(7.3 6.6) scale(.4)")+'</svg>',power:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v8"/><path d="M6.4 7.1a8 8 0 1 0 11.2 0"/></svg>',phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',list:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg>',flame:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-4-3-6.5-4-9.5-1.5 2-2 3.5-2 5-1.5-1-2.5-3-2.5-5.5C7 7 5 10.5 5 15a7 7 0 0 0 7 7z"/></svg>'});
function dateObj(s){const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)}
function dayLabel(s){const t=today();if(s===t)return T("今天","Today");if(s===ymdAdd(t,-1))return T("昨天","Yesterday");const d=dateObj(s);return (d.getMonth()+1)+"."+d.getDate()}
function ringSvg(size,stroke,pct,color,track){const r=(size-stroke)/2,c=2*Math.PI*r,off=c*(1-Math.max(0,Math.min(1,pct)));
  return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'"><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" stroke="'+track+'" stroke-width="'+stroke+'"/>'
    +'<circle class="rv" cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" stroke="'+color+'" stroke-width="'+stroke+'" stroke-dasharray="'+c+'" stroke-dashoffset="'+c+'" data-off="'+off+'"/></svg>'}
function animateRings(root){requestAnimationFrame(()=>requestAnimationFrame(()=>root.querySelectorAll("circle.rv").forEach(c=>c.style.strokeDashoffset=c.dataset.off)))}

/* ---------- theme: follow the phone, or fixed light / dark ---------- */
/* themes: each has a light and a dark version. The default (Meadow · Aurora) is free; others are bought with G
   (settings.buys, settings.theme) */
const DEF_THEME="aurora";
/* the list lives in css/themes/registry.json (built in as js/themereg.js, updated over the air by js/themeota.js):
   id, zh/en, price, sw (four swatches), dz/de (description), fix ("light"|"dark" for single-look themes), base (shares
   another theme's build: html[data-base]), ipod:1 (the iPod family: html[data-ipod], the focus page becomes the
   player), gloss:1, lit:1, lamp:1 + lampK, focus:"<kind>", fx (its celebration as data, js/p1fx.js specFx) */
const THEMES=(typeof themeRegNow==="function"?themeRegNow():THEME_REG).themes.slice();
/* ---------- the app icon: the g torn out of a kraft tile, in three finishes, the same as the Android app (tools/gicons.py). It doesn't
   follow the theme; the first is free, the others are bought with G (settings.buys "icon:gN", the ledger the Android
   app also spends from). icons/gN.webp is the tile, -m.webp maskable, -a.png for iPhone, .json its manifest. ICON_V: bump when
   the pictures are remade ---------- */
const ICON_V=7,ICON_G=100,ICONS=[["g1","牛皮纸","Kraft paper"],["g13","拐杖糖","Candy cane"],["g14","敦煌三色","Dunhuang"]];
const iconPrice=id=>id==="g1"?0:ICON_G;
const iconOwned=id=>!iconPrice(id)||(state.settings.buys||[]).some(b=>b.id==="icon:"+id);
function iconCur(){let v="g1";try{v=localStorage.getItem(PK+"icon")||"g1"}catch(e){}return ICONS.some(x=>x[0]===v)&&iconOwned(v)?v:"g1"}
const iconSrc=id=>"icons/"+(id||iconCur())+".webp?v="+ICON_V;
/* point the page at the chosen icon: favicon, iPhone icon and the manifest (js/early.js does the same from
   "tracktor-icon" before anything else loads, so an install picks it up); in the app the launcher icon too */
function iconApply(){const n=iconCur();try{localStorage.setItem("tracktor-icon",n)}catch(e){}
  const set=(sel,href)=>{const l=document.querySelector(sel);if(l&&l.getAttribute("href")!==href)l.setAttribute("href",href)};
  set('link[rel="manifest"]',"icons/"+n+".json?v="+ICON_V);set('link[rel="icon"]',"icons/"+n+".webp?v="+ICON_V);set('link[rel="apple-touch-icon"]',"icons/"+n+"-a.png?v="+ICON_V);
  if(typeof appIcon==="function")appIcon(n)}
function themeOwned(id){const t=THEMES.find(x=>x.id===id);return !!t&&(!t.price||(state.settings.buys||[]).some(b=>b.id===id))}
function applyMode(){let m="auto";try{m=localStorage.getItem(PK+"mode")||"auto"}catch(e){}
  if(state.settings.theme==="ipk")state.settings.theme="ipc";
  const th=themeOwned(state.settings.theme)?state.settings.theme:DEF_THEME,fix=(THEMES.find(x=>x.id===th)||{}).fix,
    dark=fix?fix==="dark":m==="dark"||(m==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches),de=document.documentElement;
  de.dataset.mode=dark?"dark":"light";de.dataset.theme=th;{const b=(THEMES.find(x=>x.id===th)||{}).base;if(b)de.dataset.base=b;else delete de.dataset.base}if((THEMES.find(x=>x.id===th)||{}).gloss)de.dataset.gloss="";else delete de.dataset.gloss;if((THEMES.find(x=>x.id===th)||{}).lamp){de.dataset.lamp="";setTimeout(()=>{if(typeof lampSync==="function")lampSync(true)},0)}else delete de.dataset.lamp;if(fix)de.dataset.fixed="";else delete de.dataset.fixed;if(fix||(THEMES.find(x=>x.id===th)||{}).lit)de.dataset.lit="";else delete de.dataset.lit;if((THEMES.find(x=>x.id===th)||{}).ipod)de.dataset.ipod="";else delete de.dataset.ipod;
  if(typeof dimShotOff==="function"&&de.classList.contains("snap"))dimShotOff();if(typeof wallLoad==="function")setTimeout(wallLoad,0);
  iconApply();const tc=getComputedStyle(document.documentElement).getPropertyValue("--bg").trim()||(dark?"#070A10":"#F1F1EC");document.querySelector('meta[name="theme-color"]').content=tc;appBars(tc,dark)}
/* the theme's blurred wallpaper (css --wall-img, under --wall-veil; themes without one leave it unset), loaded ahead
   so a share picture can lie on it the moment it is drawn. The url is written relative to css/themes/ (or made absolute
   by js/themeota.js); an image from the web copy is asked for with CORS so the canvas can still be saved */
const WALL={u:"",im:null};
function wallLoad(){const raw=getComputedStyle(document.documentElement).getPropertyValue("--wall-img").trim(),m=raw.match(/url\(\s*["']?([^"')]+)["']?\s*\)/);
  let u="";try{u=m?new URL(m[1],new URL("css/themes/",document.baseURI)).href:""}catch(e){}
  if(u===WALL.u)return;WALL.u=u;WALL.im=null;if(!u)return;const im=new Image();im.crossOrigin="anonymous";im.onload=()=>{if(WALL.u===u)WALL.im=im};im.src=u}
/* share pictures lie on the theme's wallpaper, blurred, or on the plain colour (the key on every share panel, SHWALL;
   one switch kept in tracktor-p1-shwall, wallpaper by default) so a busy wallpaper never hides the numbers */
const SHW_K=PK+"shwall",shWallOn=()=>{try{return localStorage.getItem(SHW_K)!=="0"}catch(e){return true}};
const BG_SWAP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="2.5" width="15" height="15" rx="2.5" stroke-dasharray="1.6 3.1"/><path d="M5 6.5h-.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V20M9.5 6.5h6a2 2 0 0 1 2 2v7"/></svg>';
/* the key: only where the theme has a wallpaper; paint() redraws the preview */
const SHWALL=()=>WALL.u?'<button class="mini bdpriv" type="button" data-shw aria-pressed="'+shWallOn()+'" aria-label="'+T('背景：模糊壁纸或底色','Background: blurred wallpaper or plain')+'">'+BG_SWAP+'</button>':'';
function shWallBind(paint){const b=$("#sheet [data-shw]");if(b)b.addEventListener("click",()=>{const on=!shWallOn();try{localStorage.setItem(SHW_K,on?"1":"0")}catch(e){}b.setAttribute("aria-pressed",String(on));SFX.tap();paint()})}
/* lays the wallpaper, blurred, over a share picture's whole canvas; false when the theme has none (or it is not loaded
   yet) or the plain colour was chosen. The blur is a shrink and a stretch back (works where canvas filters don't) */
function wallPaint(c,W,H,on){wallLoad();const im=WALL.im;if(!im||!im.naturalWidth||!(on==null?shWallOn():on))return false;const r=getComputedStyle(document.documentElement);
  c.fillStyle=r.getPropertyValue("--bg").trim()||"#fff";c.fillRect(0,0,W,H);
  const k=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k,cv=(cw,ch)=>{const e=document.createElement("canvas");e.width=Math.max(1,Math.round(cw));e.height=Math.max(1,Math.round(ch));return e};
  const a=cv(W/4,H/4),b=cv(W/12,H/12),ax=a.getContext("2d"),bx=b.getContext("2d");ax.drawImage(im,(W-w)/8,(H-h)/8,w/4,h/4);bx.drawImage(a,0,0,b.width,b.height);
  ax.clearRect(0,0,a.width,a.height);ax.imageSmoothingQuality="high";ax.drawImage(b,0,0,a.width,a.height);c.imageSmoothingQuality="high";c.drawImage(a,0,0,W,H);
  const v=r.getPropertyValue("--wall-veil").trim();if(v){c.fillStyle=v;c.fillRect(0,0,W,H)}return true}
applyMode();matchMedia("(prefers-color-scheme: dark)").addEventListener("change",applyMode);
setTimeout(wallLoad,0);
/* the light on the materials stays where it is (the tilt-following light was dropped); its old setting goes */
try{localStorage.removeItem(PK+"rt")}catch(e){}
/* dust: two days without training or extras and the screen gathers dust, more each day (levels 1–3); training wipes it */
/* music easter egg (js/p1music.js spGroove): bricks, trained days and the start key move with what plays */
function grooveOn(){try{return localStorage.getItem(PK+"groove")!=="0"}catch(e){return true}}
/* translucent glass: the dock and the player float as frosted, see-through bars (Settings › Appearance › Effects; off by default) */
function glassOn(){try{return localStorage.getItem(PK+"glass")==="1"}catch(e){return false}}
/* full screen in the app (Settings › Look): the phone's status and navigation bars hidden (BgNative.fullscreen) */
function fullOn(){try{return localStorage.getItem(PK+"full")==="1"}catch(e){return false}}
function fullApply(){if(IN_APP)try{window.Capacitor.Plugins.BgNative.fullscreen({on:fullOn()})}catch(e){}}
function glassApply(){document.documentElement.classList.toggle("glass",glassOn())}
glassApply();
/* a finger on the screen: html.touching, so the music rhythm pauses and the tilt light holds while scrolling or swiping */
(function(){const de=document.documentElement;let t=0;
  addEventListener("touchstart",()=>{clearTimeout(t);if(!de.classList.contains("touching"))de.classList.add("touching")},{passive:true,capture:true});
  const up=()=>{clearTimeout(t);t=setTimeout(()=>de.classList.remove("touching"),350)};
  addEventListener("touchend",up,{passive:true,capture:true});addEventListener("touchcancel",up,{passive:true,capture:true})})();
function dustOn(){try{return localStorage.getItem(PK+"dust")!=="0"}catch(e){return true}}
function dustDays(){let last="";Object.values(state.sessions).forEach(x=>{if(x&&(x.done||Object.values(x.sets||{}).some(a=>(a||[]).some(z=>z.d)))){const d=x.date||today();if(d>last)last=d}});
  Object.keys(state.dayx||{}).forEach(d=>{const x=state.dayx[d];if(x&&x.xs&&x.xs.length&&d>last)last=d});return last?dnum(today())-dnum(last):0}
function dustApply(){const de=document.documentElement,d=dustOn()?dustDays():0,lv=d<4?0:d<7?1:d<10?2:3,was=+(de.dataset.dust||0);
  let el=document.getElementById("dust");if(!el&&lv){el=document.createElement("div");el.id="dust";el.setAttribute("aria-hidden","true");document.body.appendChild(el)}
  if(!el)return;if(lv){el.classList.remove("wipe");de.dataset.dust=lv}else if(was){el.classList.add("wipe");delete de.dataset.dust}}
/* skins with one look have no light/dark switch: a theme key takes its place */
(function(){const b=$("#themeBtn");if(!b)return;b.innerHTML=ICON.palette;b.addEventListener("click",()=>{SFX.tap();pgOpen(()=>coinSheet(true))})})();
/* the header switch: tap flips light and dark; hold it for the themes */
(function(){const b=$("#modeBtn");if(!b)return;b.setAttribute("aria-label",T("亮 / 暗","Light / dark"));let held=0;
  holdBind(b,()=>{held=Date.now();pgOpen(()=>coinSheet(true))});
  b.addEventListener("click",()=>{if(Date.now()-held<800)return;const dark=document.documentElement.dataset.mode==="dark";
    try{localStorage.setItem(PK+"mode",dark?"light":"dark")}catch(e){}applyMode();SFX.tap()})})();

/* ---------- train view ---------- */
let monthOpen=true,monthOff=0,heroSid=null;
function weekStart(d){const x=new Date(d);const k=(x.getDay()+6)%7;x.setDate(x.getDate()-k);return x}
const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
/* a day: tinted in the colour of the training done that day (only extra practice: a thin ring); tap a trained day to
   see it under the calendar, any other day (today included) opens it for extra practice */
function dayCell(s,marks,out){const t=today(),mk=marks[s],kinds=mk?[...mk].filter(k=>k!=="x").sort():[];
  const cls=(s===t?" today":"")+(s>t?" fut":"")+(out?" out":"")+(kinds.length?" trn":mk?" xo":"")+(kinds.length&&(kinds.length>1||mk.has("x"))?" multi":"")+(s===calSel?" sel":"");
  /* more than one training that day (two or three kinds, or a session plus extra practice): the date is cut on the
     diagonal into one colour per training */
  const segs=kinds.length&&mk.has("x")?kinds.concat("muted"):kinds,multi=segs.length>1;
  const st=kinds.length?' style="--kc:var(--'+kinds[0]+')'+(multi?';--s1:var(--'+segs[0]+');--s2:var(--'+segs[1]+');--s3:var(--'+(segs[2]||segs[1])+');--p1:'+(segs.length>2?'33.4%':'50%')+';--p2:'+(segs.length>2?'66.7%':'100%'):'')+'"':'',inner='<b>'+dateObj(s).getDate()+'</b>'+(typeof cycOn==="function"&&cycOn()&&(cycPeriod(s)||cycPredicted(s))?'<i class="cycm'+(s>t?' fut':'')+'" aria-hidden="true"></i>':'');
  return s>t?'<div class="dd'+cls+'">'+inner+'</div>':'<button class="dd'+cls+'"'+st+' data-act="calsel" data-d="'+s+'" aria-label="'+(LANG==="en"?MON_EN[dateObj(s).getMonth()]+" "+dateObj(s).getDate():(dateObj(s).getMonth()+1)+"月"+dateObj(s).getDate()+"日")+'">'+inner+'</button>'}
/* the line under the calendar appears only for a tapped day: what was trained (in that day's colour), the extra
   practice, or a rest day; the pen opens the day to change it or add practice */
let calSel=null;
function calPill(days){const d=calSel;if(!d||!days.includes(d))return "";const t=today();
  const ss=Object.entries(state.sessions).filter(([sid,x])=>x&&x.done&&x.date===d&&BYID[sid]).map(([sid])=>BYID[sid]);
  const names=[],add=n=>{if(n&&!names.includes(n))names.push(n)};
  ss.forEach(p=>p.ex.forEach(e=>{const a=state.sessions[p.sid].sets[e.id];if(e.unit!=="分钟"&&a&&a.some(x=>x.d))add(NS(e))}));
  const xs=[].concat(...ss.map(p=>state.sessions[p.sid].xs||[]),(state.dayx[d]&&state.dayx[d].xs)||[]);
  xs.forEach(it=>{if(it.sets&&it.sets.some(x=>x.d))add(typeof p1XName==="function"?p1XName(it):it.name)});
  /* the day's kinds of training (push, pull…): --kc is the first, --kc2 the second when there were two, data-k lists them,
     so a theme can tint the pill with them */
  const ks=[...new Set(ss.map(p=>p.kind))];
  const kc=ss.length?'var(--'+ss[0].kind+')':names.length?'var(--muted)':'color-mix(in srgb,var(--muted) 55%,transparent)';
  const txt=names.length?names.join(T("、",", ")):d===t?T("今天还没练","Nothing yet today"):T("休息日","Rest day");
  return '<div class="calpill"'+(ks.length?' data-k="'+ks.join(" ")+'"':'')+' style="--kc:'+kc+(ks[1]?';--kc2:var(--'+ks[1]+')':'')+'"><i class="ci">'+(ss.length||names.length?ICON.dumbbell:ICON.moon)+'</i><span'+(names.length?'':' class="muted"')+'>'+esc(txt)+'</span>'
    +'<button class="fsreset" data-act="cal" data-d="'+d+'" aria-label="'+T('打开这天','Open this day')+'">'+ICON.pen+'</button></div>'}
/* the hero is a deck: one card per training day that's ready, the least recently trained on top. Swipe the top card
   away (or tap the edges peeking below) and the next comes up; tap a card to show its moves; ✨ opens the plan. */
/* a data-hold key's click arrives only after the hold, so its action just runs (the old two-tap arming is gone) */
const holdDone=(b,fn)=>fn();
/* ---------- holds ----------
   Three touches in the app: a tap, a hold of HOLD_MS (0.5 s), and a long hold of HOLD_LONG_MS (1 s) that does one
   thing only: it starts arranging (a page's cards, the dock; arrangeHold). Any hold ends with a sound and a buzz. On a
   key (a button, role=button, a set chip) a glowing accent fills it while it's held (.hfill); on anything else (a
   goal ring, a card) nothing fills. Two uses:
   - hold to confirm: a key marked data-hold doesn't answer a tap (it nudges); held, it fires its own click. For
     anything that throws records away, spends G, switches the plan, leaves a session, or undoes a change
   - hold to open: holdBind(el, fn) on things that also answer a tap (a goal ring, a set chip, the light switch)
   The tick key and the iPod's centre button hold the same 0.5 s with their own fill (the check). */
const HOLD_MS=500,HOLD_LONG_MS=1000;let holdAt=0;   /* when a hold last did its thing */
/* a ring (a goal ring, the food ring) is held like a card, not filled like a key: a fill is a rectangle and cuts across it */
const holdIsKey=el=>el.matches("button,[role=button]")&&!el.matches(".ring");
function holdArm(el,e,fn){if(e.button>0)return;const key=holdIsKey(el)&&!matchMedia("(prefers-reduced-motion: reduce)").matches;let f=null;
  if(key){const cs=getComputedStyle(el);f=document.createElement("i");f.className="hfill";f.setAttribute("aria-hidden","true");f.innerHTML="<i></i>";f.style.borderRadius=cs.borderRadius;if(cs.position==="static")el.style.position="relative";
    el.appendChild(f);void f.offsetWidth;f.classList.add("on")}
  else if(!matchMedia("(prefers-reduced-motion: reduce)").matches){el.classList.remove("hpress");void el.offsetWidth;el.classList.add("hpress")}
  const x=e.clientX,y=e.clientY,drop=()=>{el.classList.remove("hpress");if(f){const g=f;g.classList.remove("on");setTimeout(()=>g.remove(),220)}};
  const off=()=>["pointermove","pointerup","pointercancel"].forEach(k=>removeEventListener(k,cancel,true));
  const cancel=ev=>{if(ev.type!=="pointermove"||Math.hypot(ev.clientX-x,ev.clientY-y)>10){clearTimeout(tm);off();drop()}};
  ["pointermove","pointerup","pointercancel"].forEach(k=>addEventListener(k,cancel,true));
  const tm=setTimeout(()=>{off();el.classList.remove("hpress");if(f){f.classList.add("full");setTimeout(()=>f.remove(),350)}holdAt=Date.now();if(typeof SFX!=="undefined")SFX.tap();buzz("hold");fn()},HOLD_MS)}
function holdBind(el,fn){if(!el||el._hb)return;el._hb=1;el.addEventListener("contextmenu",e=>e.preventDefault());el.addEventListener("pointerdown",e=>holdArm(el,e,fn))}
const holdOpen=holdBind;
/* data-hold keys: the hold fires a click of its own (detail 0, like a keyboard's); a finger's tap only nudges the key */
addEventListener("pointerdown",e=>{const k=e.target.closest&&e.target.closest("[data-hold]");if(!k||k.disabled)return;holdArm(k,e,()=>k.click())},true);
addEventListener("click",e=>{const k=e.target.closest&&e.target.closest("[data-hold]");if(!k||e.detail===0)return;e.stopImmediatePropagation();e.preventDefault();
  k.classList.remove("hnudge");void k.offsetWidth;k.classList.add("hnudge");buzz("key");holdHint(k)},true);
/* a finger resting on a key that only answers a tap is still a tap: the browser drops the click of a long press, so it's
   sent here once the finger lifts where it went down, unless a click came, a hold did its thing, or it's a key that must be
   held (data-hold, the tick and the iPod's wheel, which have holds of their own) */
(function(){let d=null;const no=".tickb,.ip-wheel,[data-hold],input,textarea,select";
  addEventListener("pointerdown",e=>{const t=e.target,k=t.closest&&t.closest('button,a[href],[role="button"],[role="switch"],[role="radio"],[role="tab"],[data-act]');
    d=e.isPrimary&&e.pointerType!=="mouse"&&k&&!k.disabled&&!t.closest(no)?{t,k,x:e.clientX,y:e.clientY,at:Date.now(),id:e.pointerId}:null},true);
  addEventListener("pointermove",e=>{if(d&&e.pointerId===d.id&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>10)d=null},{capture:true,passive:true});
  addEventListener("pointercancel",()=>{d=null},true);
  addEventListener("click",()=>{d=null},true);
  addEventListener("pointerup",e=>{const p=d;if(!p||e.pointerId!==p.id||Date.now()-p.at<300)return;
    setTimeout(()=>{if(d!==p)return;d=null;if(holdAt>=p.at||!p.t.isConnected)return;
      p.t.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,composed:true,view:window,detail:1,clientX:p.x,clientY:p.y}))},60)},true)})();
/* a press whose hold did its thing is over: where the phone takes longer than that to call it a long press, letting go would
   still click whatever is under the finger by then (the done page's key, after the last tick) */
(function(){let at=0;addEventListener("pointerdown",e=>{if(e.isPrimary)at=Date.now()},true);
  addEventListener("pointerup",()=>{if(!at||holdAt<at)return;const stop=e=>{if(!e.isTrusted)return;e.stopImmediatePropagation();e.preventDefault()};
    addEventListener("click",stop,true);setTimeout(()=>removeEventListener("click",stop,true),80)},true)})();
/* today's free training has a set ticked and isn't finished: the Today key's dumbbell lights */
const freeTicked=p=>!!p&&setsOf(p.sid).some(a=>a.some(x=>x.d)),freeBegun=()=>!engFree()&&freeTicked(nextOf("free"));
/* the calendar's Today key, held: free training today (js/bowls.js freeGo); a tap still brings today back */
addEventListener("pointerdown",e=>{const k=e.target.closest&&e.target.closest(".calnow");if(k&&!arrEdit)holdArm(k,e,()=>{fsEatClick();freeGo()})},true);
/* a held key tapped twice in a row: a little note says to hold it */
let hintId=null,hintAt=0;
function holdHint(el){const id=el.dataset.act||el.className,now=Date.now();
  if(id===hintId&&now-hintAt<1500){hintId=null;toast(T("长按","Hold"));return}hintId=id;hintAt=now}
let heroOpen=false;
/* the next session of each kind, least recently trained first; what comes after isn't planned until one is done */
function heroDeck(){const ks=planKinds().map(k=>({k,n:nextOf(k),l:lastDoneOf(k)})).filter(x=>x.n);
  ks.sort((a,b)=>a.l.date<b.l.date?-1:a.l.date>b.l.date?1:a.l.day-b.l.day);
  const out=ks.map(x=>({p:x.n,lock:null}));
  return out}
/* gesture marks beside a head that can be tapped to flip (turn to the next view) or swiped to slide (a stack) */
/* two "follows the song's cover" switches: a dumbbell or a lit bulb, each with a small note */
const ICON_NOTE=GLYPH.note("translate(12.6 11.4) scale(.48)");
ICON.covtrain='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+GLYPH.db("translate(0 .5) scale(.68)")+''+ICON_NOTE+'</svg>';
ICON.covlamp='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5.6 11.4a4.6 4.6 0 1 1 4.8 0c-.5.4-.8 1-.8 1.7H6.4c0-.7-.3-1.3-.8-1.7z"/><path d="M6.4 16h3.2"/><path d="M8 .9v.1M2.2 2.9l.1.1M13.8 2.9l-.1.1M.9 8.3H1M15.1 8.3H15" stroke-width="1.8"/>'+ICON_NOTE+'</svg>';
const ICON_FLIP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M8.3 7.2A8.6 5.3 0 0 0 10.6 17.2"/><path d="M15.7 16.8A8.6 5.3 0 0 0 13.4 6.8"/><path d="M10.3 14.6l3.2 2.7-3.2 2.7z" fill="currentColor" stroke="none"/><path d="M13.7 4.1l-3.2 2.7 3.2 2.7z" fill="currentColor" stroke="none"/></svg>';
/* a card with the flip mark also flips when swiped across: a sideways swipe anywhere on it does what tapping its head
   does (the training deck: finger left for the next day, right for the one before). Not from a button, a field or a
   brick chart (fingers read the bricks there), nor while a page's cards are being arranged */
(function(){let st=null;
  /* a press or a light push leans the card 5° (toward the finger's side, then the push's way) and it settles back
     when let go; only a real swipe (far enough, or a quick flick) turns it over. Whatever happens, a card is never
     left leaning: every way out of the gesture springs it back */
  const RM=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lean=(c,deg)=>{if(RM()||c._flip)return;c.style.transition="transform .2s var(--ease)";c.style.transform="perspective(1100px) rotateY("+deg+"deg)";c._lean=1};
  const back=c=>{if(!c||!c._lean||c._flip)return;c._lean=0;c.style.transition="transform .35s var(--spring)";c.style.transform="";setTimeout(()=>{if(!c._flip&&!c._lean){c.style.transition="";c.style.transform=""}},470)};
  addEventListener("touchstart",e=>{if(st)back(st.card);st=null;if(e.touches.length!==1||arrEdit||tileEdit)return;const t=e.target;
    if(t.closest(".goals4 .ring,input,textarea,select,a,.bricks,.feelbar,.fstack[data-fs]:not([data-fs=hero])")||(t.closest("button")&&!t.closest(".goals4")))return;
    /* only the flip cards themselves: a swipe on any other card (the stats tiles under the goals) turns nothing */
    const card=t.closest(".hcard,.goalcard,.mcard,#gapCard");const fl=card&&card.querySelector(".gflip");if(!fl)return;const act=fl.closest("[data-act]");if(!act||!card.contains(act))return;
    const x=e.touches[0].clientX,r=card.getBoundingClientRect();
    st={x,y:e.touches[0].clientY,t:Date.now(),act,card,lock:null,side:0};
    /* the press: the side under the finger dips */
    st.side=x<r.left+r.width/2?-1:1;lean(card,5*st.side)},{passive:true,capture:true});
  addEventListener("touchmove",e=>{if(!st)return;const dx=e.touches[0].clientX-st.x,dy=e.touches[0].clientY-st.y;
    if(!st.lock&&(Math.abs(dx)>10||Math.abs(dy)>10)){st.lock=Math.abs(dx)>Math.abs(dy)*1.3?"x":"y";if(st.lock==="y")back(st.card)}
    /* sideways, the card turns with the finger (a third of a degree a pixel, up to 75°) */
    if(st.lock==="x"&&!RM()&&!st.card._flip){const d=Math.max(-75,Math.min(75,dx*.3));st.card.style.transition="none";st.card.style.transform="perspective(1100px) rotateY("+d+"deg)";st.card._lean=1}},{passive:true,capture:true});
  addEventListener("touchcancel",()=>{if(st)back(st.card);st=null},{passive:true,capture:true});
  addEventListener("touchend",e=>{const s=st;st=null;if(!s)return;const dx=e.changedTouches[0].clientX-s.x,dt=Math.max(1,Date.now()-s.t);
    const swipe=s.lock==="x"&&(Math.abs(dx)>70||(Math.abs(dx)>30&&Math.abs(dx)/dt>.45));
    if(!swipe||!s.act.isConnected){back(s.card);return}
    /* the turn goes on the way the finger went */
    s.card._lean=0;FLIP_DIR=dx<0?-1:1;
    if(s.act.dataset.act==="hflip")heroFlip(dx<0?undefined:heroI-1);else s.act.click();FLIP_DIR=1;fsEatClick();
    /* if nothing took the turn (busy, or nothing to turn to), the card settles */
    setTimeout(()=>{if(s.card.isConnected&&!s.card._flip&&s.card.style.transform){s.card._lean=1;back(s.card)}},260)},{passive:true,capture:true})})();
/* turn a card over: it swings away to its edge, the new face (built when it's needed, so quick taps show the latest
   state) swings in on the spring curve. Used wherever a head carries the flip mark. */
let FLIP_DIR=1;
function flipSwap(el,html,bind){if(!el||!el.isConnected)return;if(el._flip)return;el._flip=1;const D=FLIP_DIR,calm=Motion.calm();clearTimeout(el._rest);
  const swap=()=>{const k=document.createElement("div");k.innerHTML=html();const n=k.firstElementChild;if(!calm){n.style.transition="none";n.style.transform="perspective(1100px) rotateY("+(-90*D)+"deg)"}
    el.replaceWith(n);if(bind)bind(n);if(calm){Motion.fade(n);return}void n.offsetWidth;n.style.transition="transform .35s var(--spring)";n.style.transform="";n._rest=setTimeout(()=>{n.style.transition="";n.style.transform=""},520)};
  if(calm){swap();return}
  el.style.transition="transform .2s cubic-bezier(.3,.3,.8,.9)";el.style.transform="perspective(1100px) rotateY("+90*D+"deg)";setTimeout(swap,200)}
const ICON_SLIDE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4.5" width="10" height="15" rx=".5"/><path d="M12.5 4.5h3v15h-3" opacity=".6"/><path d="M15.5 4.5h3v15h-3" opacity=".38"/><path d="M18.5 4.5h3v15h-3" opacity=".2"/></svg>';
function gestHtml(f,sl){return (f||sl)?'<span class="gst">'+(f?'<i class="gflip" title="'+T('点一下翻面','Tap to flip')+'">'+ICON_FLIP+'</i>':'')+(sl?'<i title="'+T('左右划','Swipe sideways')+'">'+ICON_SLIDE+'</i>':'')+'</span>':''}
function heroCard(p,lock,cnt,at){const asks=!lock&&typeof engAsks==="function"?engAsks(p.kind).length:0,sets=setsOf(p.sid),tot=sets.reduce((a,x)=>a+x.length,0),dn=sets.reduce((a,x)=>a+x.filter(y=>y.d).length,0);
  return '<section class="dark hero hcard'+(heroOpen?' open':'')+(lock?' locked':'')+'" style="--kc:var(--'+p.kind+')"><i class="glowring"></i>'
    /* top right: suggestions waiting for an answer, and the start key; the i sits bottom right */
    +'<div class="htop">'+(asks&&!dn?'<button class="hwhy hask" data-act="hask" data-k="'+p.kind+'" aria-label="'+T('有 '+asks+' 个建议等你定',asks+' suggestions to decide')+'">'+ICON.ai+'<b class="n">'+asks+'</b></button>':'')+(lock?''
      :(dn?'<button class="mini hreset" data-act="hreset" data-hold data-sid="'+p.sid+'" aria-label="'+T('重置这次训练','Reset this session')+'">'+ICON.reset+'</button>':'')
      +'<button class="hgo" data-act="start" data-hold data-sid="'+p.sid+'" aria-label="'+(dn?T('按住接着练','Hold to carry on'):T('按住开练','Hold to start'))+'">'+ICON.play+(dn?'<span>'+dn+'/'+tot+'</span>':'<i class="hgo-db" aria-hidden="true">'+ICON.dumbbell+'</i>')+'</button>')+'</div>'
    +'<div class="hhead"'+(cnt>1?' data-act="hflip" role="button" tabindex="0" aria-label="'+T('下一天','Next day')+'"':' data-act="hopen"')+'><p class="eyebrow">'+(lock?ICON.lock+T('待解锁','Locked'):engFree()?T('按你最近练的建议','From your recent training'):T('可练','Ready'))
    +(cnt>1?'<span class="hdots">'+Array.from({length:cnt},(_,k)=>'<i'+(k===at?' class="on"':'')+'></i>').join("")+'</span>':'')+gestHtml(cnt>1,0)+'</p>'
    +'<h2><i class="kd" style="background:var(--'+p.kind+')"></i>'+LAB(p)+'</h2>'
    +'<p class="meta">'+T(p.ex.length+' 个动作 · '+tot+' 组 · 约 '+Math.round(tot*1.6)+' 分钟',p.ex.length+' moves · '+tot+' sets · ~'+Math.round(tot*1.6)+' min')+'</p></div>'
    +'<div class="exwrap" data-act="hopen"><div><ul class="exl">'+p.ex.map((e,i)=>'<li class="'+(sets[i].length&&sets[i].every(x=>x.d)?"dn":"")+'"><span>'+NS(e)+(engTempo(e)?' <i class="slow">'+tpLab(engTempo(e))+'</i>':'')+'</span><b>'+e.sets+' × '+e.target+(e.unit==="个"?"":" "+U(e.unit))+kgTxt(e)+'</b></li>').join("")+'</ul>'
    +(lock?'<p class="lockline">'+ICON.lock+T('练完 '+LAB(lock)+' 解锁','Unlocks after '+LAB(lock))+'</p>':'')+'</div></div>'
    /* the fold sits under the card's moves, so the whole top (label, name, counts) is free to flip */
    +'<button class="hchev hbot" type="button" data-act="hopen" aria-expanded="'+heroOpen+'" aria-label="'+(heroOpen?T('收起动作','Fold the moves'):T('展开全部动作','Show all moves'))+'">'+ICON.chev+'</button>'
    +(!asks&&(lock||!dn)?'<button class="hwhy hinfo" data-act="why" data-k="'+p.kind+'" aria-label="'+T('训练引擎','Training engine')+'">'+ICON.info+'</button>':'')+'</section>'}
/* free training that has settled into a pattern: offer, once, to keep it as a plan */
function freeHintHtml(){const f=typeof freePattern==="function"&&freePattern();if(!f)return "";const n=f.groups.length,gn=g=>FREE_GROUP_NAME[g]?T(FREE_GROUP_NAME[g][0],FREE_GROUP_NAME[g][1]):g;
  return '<div class="freehint"><span class="sp">'+T('看起来你在练 '+["","一","二","三"][n]+' 分：','Looks like a '+n+'-day split: ')+'<b>'+f.groups.map(gs=>gs.map(gn).join(T("+","+"))).join(' · ')+'</b></span>'
    +'<button class="pill ac" data-act="freekeep">'+T('存成模板','Keep it')+'</button><button class="fsreset" data-act="freeoff" aria-label="'+T('不用','No thanks')+'">'+ICON.x+'</button></div>'}
/* the hero is one stack: the next session of each kind, least recently trained first. No swiping: a tap on the head (or on the cards peeking
   below) flips the top card over to the next, round and round; dots show where you are. A session started but not
   finished is where the stack rests: flipped away from it, the stack turns back to it after 15 s without a touch. */
let heroI=null,heroD=null;/* the card shown, and the one shown by itself */
function heroCurOf(deck){return deck.findIndex(d=>!d.lock&&setsOf(d.p.sid).some(a=>a.some(x=>x.d)))}
function heroHtml(){const deck=heroDeck(),n=deck.length;
  if(!n)return '<section class="dark hero"><p class="eyebrow">'+T('训练','Training')+'</p><h2>'+T('全部完成','All done')+' 🎉</h2></section>';
  if(heroSid){const k=deck.findIndex(d=>d.p.sid===heroSid);if(k>=0)heroI=k;heroSid=null}
  else if(heroI==null){const c=heroCurOf(deck);heroI=heroD=c>=0?c:0}
  heroI=((heroI%n)+n)%n;const x=deck[heroI];
  return fsWrap("hero",heroCard(x.p,x.lock,n,heroI),0)}
function heroPaint(){const host=fsHost("hero");if(!host)return null;const k=document.createElement("div");k.innerHTML=heroHtml();const nh=k.firstElementChild;host.replaceWith(nh);
  const top=nh.firstElementChild;if(top)top.classList.add("fs-top");return top}
/* a page scrolled down whose content is about to get shorter keeps its length, so nothing on the screen moves; the empty
   room under it goes once it's scrolled out of sight */
function pageHold(v){if(!v||scrollY<=0)return;const y=scrollY,D=document.documentElement,all=D.scrollHeight,h=v.offsetHeight;v.style.minHeight=h+"px";
  /* a height of its own no longer lets the last card's margin through: that goes into it */
  const d=all-D.scrollHeight;if(d>0)v.style.minHeight=h+d+"px";if(scrollY!==y)scrollTo(0,y);if(v._hold)return;v._hold=1;
  const free=()=>{const l=v.lastElementChild,r=l?v.getBoundingClientRect().bottom-l.getBoundingClientRect().bottom:0;
    if(v.offsetHeight&&scrollY>0&&scrollY+innerHeight>document.documentElement.scrollHeight-r)return;v.style.minHeight="";v._hold=0;removeEventListener("scroll",free)};
  addEventListener("scroll",free,{passive:true})}
/* to: the index to turn to (default the next one). Never waits for a turn to end: asked again while the card is turning
   away, it comes back as the one asked for last; while the new one is swinging in, that one turns away from where it is */
function heroFlip(to){const host=fsHost("hero"),sc=host&&host.querySelector(".fs-top"),n=heroDeck().length;if(!sc||n<2)return;const F=heroFlip;
  if(F.out){F.to=to!=null?to:F.to+1;SFX.tap();return}
  const D=FLIP_DIR,calm=Motion.calm();clearTimeout(F.t);F.out=true;F.to=to!=null?to:heroI+1;sc._flip=1;SFX.tap();
  if(!calm){sc.style.transition="transform .2s cubic-bezier(.3,.3,.8,.9)";sc.style.transform="perspective(1100px) rotateY("+90*D+"deg)"}
  const turn=()=>{F.out=false;heroI=F.to;const h0=host.offsetHeight;pageHold($("#v-train"));const nn=heroPaint();if(!nn)return;growFrom(nn.parentNode,h0);animateRings(nn);if(calm){Motion.fade(nn);return}
    nn.style.transition="none";nn.style.transform="perspective(1100px) rotateY("+(-90*D)+"deg)";void nn.offsetWidth;
    nn.style.transition="transform .35s var(--spring)";nn.style.transform="";F.t=setTimeout(()=>{nn.style.transition="";nn.style.transform=""},520)};
  if(calm)turn();else setTimeout(turn,200);
  }
/* a card turned to another view stays there while the page is open; going to another page puts it back
   (the session being done, the usual number of days) */
/* only when something was switched: drawing the pages anew on every change of page would show as a stutter */
function viewsBack(){const c=Object.keys(cycN);if(heroI!=null&&heroI!==heroD||gapR!==GAP_DEF||c.length){gapR=GAP_DEF;c.forEach(k=>delete cycN[k]);VDV++}
  if(VPRE.train!==VDV){heroI=null;heroSid=null}}
/* a session left unfinished past the next 4 am after its first tick (so morning and evening of one day stay one
   session, a late night running past midnight isn't cut, and the next morning starts fresh) was never started:
   the sets done go to the extra practice of the day they were done (that day's finished session, or dayx), and the
   session goes back to how it was planned, untouched, so the engine plans it again. doc.st (ms, this phone only) is
   when the first set was ticked; an older doc.sd (a date) counts from the end of that day */
function staleAt(st){const d=new Date(st);d.setHours(4,0,0,0);if(d.getTime()<=st)d.setDate(d.getDate()+1);return d.getTime()}
/* the sets of a session put away unfinished are kept as that day's extras but marked st:1, so the engine doesn't plan
   from them (a session cut short says little about what the moves can take). Sets put away before the mark existed
   are found once from the inbox's letters about them: that session's moves on that day */
function staleMark(){try{if(localStorage.getItem(PK+"stmark"))return;let hit=0;const l=JSON.parse(localStorage.getItem("tracktor-p1-inbox")||"[]");
  l.forEach(m=>{if(!m||m.k!=="stale"||!m.d)return;const p=PROGRAM.find(q=>q.kind===m.kind&&q.day===m.day);if(!p)return;const ids=new Set(p.ex.map(e=>e.id));
    const hosts=PROGRAM.map(q=>state.sessions[q.sid]).filter(s2=>s2&&s2.done&&s2.date===m.d).concat(state.dayx[m.d]?[state.dayx[m.d]]:[]);
    hosts.forEach(h=>(h.xs||[]).forEach(it=>{if(ids.has(it.id))it.sets.forEach(x=>{if(x.d&&!x.st){x.st=1;hit=1}})}))});
  localStorage.setItem(PK+"stmark","1");lsSave();if(hit&&typeof engPlanAll==="function")engPlanAll()}catch(e){}}
function heroCloseStale(){staleMark();const now=Date.now();let n=0;
  for(const [sid,doc] of Object.entries(state.sessions)){if(!doc||doc.done||!doc.sets||(typeof run!=="undefined"&&run&&run.doc===doc))continue;
    const p=BYID[sid],arr=Object.values(doc.sets);
    /* a lighter session chosen on an earlier day and never begun: back to the full plan */
    if(p&&doc.lite&&doc.lite<today()&&!arr.some(a=>Array.isArray(a)&&a.some(x=>x&&x.d))){delete doc.lite;delete doc.ex;delete doc.edited;doc.sets={};registerPlanned({[sid]:doc});n++;continue}
    if(!p||!arr.some(a=>Array.isArray(a)&&a.some(x=>x&&x.d)))continue;
    if(!doc.st){doc.st=doc.sd?new Date(doc.sd+"T23:59").getTime():now;delete doc.sd;n++;continue}
    if(now<staleAt(doc.st))continue;
    const t0=new Date(doc.st),d=t0.getFullYear()+"-"+pad(t0.getMonth()+1)+"-"+pad(t0.getDate()),xs=[];
    p.ex.forEach(e=>{const done=(doc.sets[e.id]||[]).filter(x=>x&&x.d);if(done.length)xs.push({id:e.id,name:e.name,en:e.en||e.name,unit:e.unit,sets:done.map(x=>({v:+x.v||0,d:true,st:1}))})});
    (doc.xs||[]).forEach(it=>xs.push(it));
    const host=PROGRAM.map(q=>state.sessions[q.sid]).find(s2=>s2&&s2.done&&s2.date===d)||(state.dayx[d]=state.dayx[d]||{date:d,xs:null});
    const nDone=xs.reduce((a,it)=>a+it.sets.length,0);if(typeof inboxAdd==="function"&&nDone)inboxAdd({id:"stale:"+sid+":"+doc.st,k:"stale",kind:p.kind,day:p.day,n:nDone,d,free:typeof engFree==="function"&&engFree()});
    host.xs=host.xs||[];xs.forEach(it=>{const h=host.xs.find(y=>y.id===it.id);if(h)h.sets=h.sets.concat(it.sets);else host.xs.push(it)});
    if(p.kind==="free"){freeDrop(sid);n++;continue}
    delete doc.xs;delete doc.feel;delete doc.edited;delete doc.lite;delete doc.st;delete doc.sd;doc.date=null;doc.sets={};
    p.ex.forEach(e=>{doc.sets[e.id]=Array.from({length:e.sets},()=>({v:e.target,d:false}))});n++}
  if(n){lsSave();if(typeof engPlanAll==="function")engPlanAll()}return n}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!(typeof run!=="undefined"&&run)&&heroCloseStale()&&typeof renderAll==="function")renderAll()});
/* ---------- calendar: weeks (folded) or months, a frosted swipe stack; finger right goes back, "Today" returns ---------- */
let weekOff=0;
function calCard(off){const marks=dayMarks(),now=new Date(),t=today(),head='<div class="days">'+(LANG==="en"?["M","T","W","T","F","S","S"]:["一","二","三","四","五","六","日"]).map(w=>'<span class="dw">'+w+'</span>').join("");
  let body=head,label;const vis=[];
  if(!monthOpen){const ws=weekStart(now);ws.setDate(ws.getDate()+7*off);for(let i=0;i<7;i++){const d=new Date(ws);d.setDate(ws.getDate()+i);vis.push(ymd(d));body+=dayCell(ymd(d),marks)}
    const mid=new Date(ws);mid.setDate(ws.getDate()+3);label=mid}
  else{const first=new Date(now.getFullYear(),now.getMonth()+off,1),ms=weekStart(first);
    for(let i=0;i<42;i++){const d=new Date(ms);d.setDate(ms.getDate()+i);if(i===35&&d.getMonth()!==first.getMonth())break;vis.push(ymd(d));body+=dayCell(ymd(d),marks,d.getMonth()!==first.getMonth())}label=first}
  body+="</div>";
  return '<section class="card cal"><div class="wk-h"><b>'+(LANG==="en"?MON_EN[label.getMonth()]:(label.getMonth()+1)+'月')+(label.getFullYear()!==now.getFullYear()?" "+label.getFullYear():"")+'</b>'+gestHtml(0,1)
    +'<span class="sp"></span>'+'<button class="btn ghost calnow'+(freeBegun()?' on':'')+'" data-act="caltoday" aria-label="'+T('今日；长按开始自由练','Today; hold for free training')+'">'+ICON.dumbbell+T('今日','Today')+'</button>'
    +'</div>'+body+calPill(vis)
    /* fold or unfold the month: the same little arrow as the training card's, at the foot of the card */
    +'<button class="hchev hbot" type="button" data-act="month" aria-expanded="'+monthOpen+'" aria-label="'+(monthOpen?T("收起整月","Collapse the month"):T("展开整月","Show the month"))+'">'+ICON.chev+'</button></section>'}
const calOff=()=>monthOpen?monthOff:weekOff;
function calHtml(){return fsWrap("cal",calCard(calOff()),2)}
const CAL_FS={get:dir=>{const o=calOff()-dir;return o>0?null:calCard(o)},commit:dir=>{if(monthOpen)monthOff-=dir;else weekOff-=dir},render:calHtml,peekDir:1};
function renderTrainView(){heroCloseStale();const v=$("#v-train");v.innerHTML=freeHintHtml()+arrHtml("train",{hero:heroHtml,cal:calHtml});animateRings(v);{const h=$('.fstack[data-fs="hero"]');if(h&&h.firstElementChild)h.firstElementChild.classList.add("fs-top")}if($('.fstack[data-fs="cal"]'))fsBind("cal",CAL_FS);arrBind("train")}
/* what the engine planned: the next session of a kind (or of each kind), each exercise with its reason */
/* ✨ on the card: one line on where the suggestion comes from, and the reasoning behind "i" (the sessions themselves are the deck) */
function planSheet(){
  openSheet('<div class="sh-h"><h3>'+T('训练引擎','Training engine')+'</h3></div>'
    +engFlow())}
/* the note that what lies ahead changed, read in a glance: one big sign and one short line. Done well, the next
   session steps up; struggled, it eases off and holds steady. The reasons stay behind ✨ on the card; tap to close,
   it goes by itself after a few seconds */
const PN_UP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 14l7-7 7 7M5 20l7-7 7 7"/></svg>',
  PN_HOLD='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8-7.5 9.5-4.3-1.5-7.5-4.9-7.5-9.5V6z"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>',
  PN_EVEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h13l-3-3M20 15H7l3 3"/></svg>';
function planNote(lines){const old=$(".plannote");if(old)old.remove();const all=lines.flatMap(L=>L.ch),sc=all.reduce((t,c)=>t+(c.d||0),0),
    up=all.filter(c=>c.d>0).length,dn=all.filter(c=>c.d<0).length,k=sc>0?"up":sc<0?"hold":"even";
  const n=document.createElement("div");n.className="plannote card pn-"+k;n.setAttribute("role","status");
  n.innerHTML='<i class="pn-i">'+(k==="up"?PN_UP:k==="hold"?PN_HOLD:PN_EVEN)+'</i><div class="pn-t"><b>'
    +(k==="up"?T('下次加点强度','Next time: a step up'):k==="hold"?T('下次缓一缓，稳住','Next time: easing off'):T('下次换了练法','Next time: mixed up'))+'</b>'
    +'<small>'+lines.map(L=>L.lab).join(' · ')+'</small></div>'
    +'<span class="pn-c n">'+(up?'<em class="u">↑'+up+'</em>':'')+(dn?'<em class="d">↓'+dn+'</em>':'')+'</span>';
  document.body.appendChild(n);requestAnimationFrame(()=>n.classList.add("on"));const bye=()=>{n.classList.remove("on");setTimeout(()=>n.remove(),400)};n.addEventListener("click",bye);setTimeout(bye,4500)}
/* the day's training as a picture (what people post): drawn on a canvas in the skin's colours, previewed, then saved or shared */
/* a name cut to the width it has on a canvas, with … (a long move name in a share picture) */
function fitTxt(c,s,font,w){c.save();c.font=font;s=HANT?s2t(s):s;if(c.measureText(s).width>w){while(s.length>1&&c.measureText(s+"…").width>w)s=s.slice(0,-1);s+="…"}c.restore();return s}
function drawTrain(t){const {out,xs}=finToday(t),K=shColors(),d=dateObj(t),W=1080,P=72,cv=document.createElement("canvas"),c=cv.getContext("2d");
  const pr=document.createElement("i");pr.style.display="none";document.body.appendChild(pr);const kc=k=>{pr.style.color="var(--"+k+")";return getComputedStyle(pr).color};
  const F=(getComputedStyle(document.documentElement).getPropertyValue("--disp").trim()||'"Geist"')+',-apple-system,"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif',lh=64;
  const blocks=out.map(o=>{const n=dayName(o.kind);return {h:T(n.zh,n.en),col:kc(o.kind),rows:o.rows}});if(xs.length)blocks.push({h:T("加练","Extra practice"),col:K.ac,rows:xs,x:1});pr.remove();
  const H=P+90+60+blocks.reduce((h,b)=>h+90+b.rows.length*lh+30,0)+30;
  cv.width=W;cv.height=H;const wall=wallPaint(c,W,H);if(!wall){const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,K.card);bg.addColorStop(1,K.bg);c.fillStyle=bg;c.fillRect(0,0,W,H)}
  if(!wall){c.save();c.globalAlpha=.22;const gl=c.createRadialGradient(W*.85,0,0,W*.85,0,W*.7);gl.addColorStop(0,K.ac);gl.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=gl;c.fillRect(0,0,W,H);c.restore();}
  const tx=(s,x,y,font,col,al,op)=>{c.save();c.globalAlpha=op||1;c.font=font;c.fillStyle=col;c.textAlign=al||"left";c.fillText(HANT?s2t(s):s,x,y);c.restore()};
  let y=P+60;tx((d.getMonth()+1)+"."+d.getDate(),P,y,"800 64px "+F,K.ink);y+=60;
  blocks.forEach(b=>{y+=80;if(b.x){c.fillStyle=b.col;c.beginPath();c.roundRect(P,y-34,8,40,4);c.fill();tx(b.h,P+26,y,"800 40px "+F,K.ink)}
    else{c.fillStyle=b.col;c.beginPath();c.arc(P+12,y-13,12,0,7);c.fill();tx(b.h,P+40,y,"800 40px "+F,K.ink)}
    tx(T("组","Sets"),W-P,y,"600 28px "+F,K.muted,"right");
    y+=12;b.rows.forEach(r=>{c.save();c.globalAlpha=.14;c.fillStyle=K.ink;c.fillRect(P,y,W-2*P,2);c.restore();y+=lh;
      c.font="700 38px "+F;const vw=c.measureText(r.v).width,nw=W-2*P-vw-40-(r.pr?140:0);tx(fitTxt(c,r.n,"500 36px "+F,nw),P,y-18,"500 36px "+F,K.ink);tx(r.v,W-P,y-18,"700 38px "+F,K.ink,"right");if(r.pr){c.font="500 36px "+F;const w=c.measureText(fitTxt(c,r.n,"500 36px "+F,nw)).width;tx(T("新纪录","Best"),P+w+20,y-20,"800 26px "+F,K.ac)}});y+=30});
  if(typeof wxPaint==="function")wxPaint(c,W,H,t);
  return cv}
function finShare(t){t=t||today();const back=$("#sheet").classList.contains("on")&&$("#sheetBody").dataset.day===t;
  let cv=null;const name=T("训练","training")+"-"+t+".jpg",blobOf=()=>new Promise(res=>(cv||(cv=drawTrain(t))).toBlob(res,"image/jpeg",SH_Q));
  openSheet('<div class="sh-h"><h3>'+T('分享图片','Share picture')+'</h3>'+SHWALL()+SHGO()+'</div><img class="shimg" alt="">');
  if(back)SHEET_UP=()=>p1OpenDay(t);
  const paint=()=>{cv=drawTrain(t);$("#sheet .shimg").src=cv.toDataURL("image/jpeg",.85)};paint();shWallBind(paint);shareImgBind(blobOf,name)}

/* ---------- diet view ---------- */
/* food records, seven days to a card, older ones stacked underneath (finger right goes back) */
let dietGrp=0;
function dietDays(){const t=today();return Object.keys(state.diet).filter(d=>d<t).sort().reverse()}
function dietCard(g){const all=dietDays(),keys=all.slice(g*7,g*7+7);
  if(!keys.length)return '<section class="card"><p class="u-mb4 eyebrow">'+T('归档','Archive')+'</p><p class="empty">'+T('还没有以前的饮食记录','No earlier food logs yet')+'</p></section>';
  const md=d=>(dateObj(d).getMonth()+1)+'.'+dateObj(d).getDate();
  return '<section class="card"><div class="u-mb4 u-mh34 row"><p class="eyebrow sp">'+T('归档','Archive')+'</p><span class="u-f12 u-w6 muted">'+md(keys[keys.length-1])+' – '+md(keys[0])+'</span>'+(g?'<button class="u-ml8 fsreset" data-act="dietnow" aria-label="'+T('回到最近','Back to the latest')+'">'+ICON.reset+'</button>':'')+'</div><div class="dl"><p class="dh"><span class="dt"></span><span class="di">'+T('摄入','Intake')+'</span><span>'+T('盈缺','Balance')+'</span></p>'+keys.map(d=>{const a=intakeOf(d),g=dietGapOf(d);
      return '<button data-pshow data-act="day" data-d="'+d+'"><span class="dt">'+dayLabel(d)+'</span><span class="di n">'+(a!=null?fmt(a)+' kcal':'–')+'</span>'+(g!=null?'<span class="pill '+(g>=0?"good":"bad")+'">'+(g>=0?"":"+")+fmt(Math.abs(g))+'</span>':'')+'<svg class="go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg></button>'}).join("")
    /* a card with fewer than seven days keeps the height of a full one (blank rows), so the panel doesn't jump */
    +'<span class="dlpad" aria-hidden="true">x</span>'.repeat(Math.max(0,7-keys.length))+'</div></section>'}
/* the archive on the page is a small card: the three latest days at a glance; a tap opens the whole stack in a
   panel, seven days to a card, swiped through as before, each day opening its record (and closing back here) */
function archCardHtml(){const keys=dietDays().slice(0,3),md=d=>(dateObj(d).getMonth()+1)+'.'+dateObj(d).getDate();
  if(!keys.length)return dietCard(0);
  return '<section class="card archc" data-act="archopen" role="button" tabindex="0" aria-label="'+T('打开归档','Open the archive')+'"><div class="row"><p class="eyebrow sp">'+T('归档','Archive')+'</p><svg class="go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg></div><div class="dl"><p class="dh"><span class="dt"></span><span class="di">'+T('摄入','Intake')+'</span><span>'+T('盈缺','Balance')+'</span></p>'
    +keys.map(d=>{const a=intakeOf(d),g=dietGapOf(d);return '<div class="dr"><span class="dt">'+dayLabel(d)+'</span><span class="di n">'+(a!=null?fmt(a)+' kcal':'–')+'</span>'+(g!=null?'<span class="pill '+(g>=0?"good":"bad")+'">'+(g>=0?"":"+")+fmt(Math.abs(g))+'</span>':'')+'</div>'}).join("")+'</div></section>'}
function archSheet(){panelBack=archSheet;openSheet('<div class="sh-h"><h3>'+T('归档','Archive')+gestHtml(0,dietDays().length>7)+'</h3>'+(dietDays().length?PSHARE():'')+'</div><div class="archsh">'+dietListHtml()+'</div>');
  if($('#sheet .fstack[data-fs="diet"]'))fsBind("diet",DIET_FS)}
function dietListHtml(){const n=Math.ceil(dietDays().length/7);if(dietGrp>=n)dietGrp=Math.max(0,n-1);return fsWrap("diet",dietCard(dietGrp),n-1)}
const DIET_FS={get:dir=>{const n=Math.ceil(dietDays().length/7),g=dietGrp+dir;return g<0||g>=n?null:dietCard(g)},commit:dir=>{dietGrp+=dir},render:dietListHtml,peekDir:1};
/* the protein target: blank follows the daily recommendation (shown grey), a number is the user's own */
function openProtein(){const t=today(),rec=proteinRec(t),w=weightAtDate(t),own=+state.settings.pg>0?+state.settings.pg:"";
  const kg=v=>(v/w).toFixed(1);
  const S=p1Sheet(T("蛋白质目标","Protein target"),'<div class="u-ai-e u-g8 row"><label class="flabel sp">'+T("每天（g）","Per day (g)")+'<input id="pg" type="number" inputmode="numeric" step="1" min="0" value="'+own+'" placeholder="'+rec+'"></label></div>'+INFO_FOOT("",T("推荐范围","Recommended range"))
    +'<div class="theory" hidden>'+infoHtml("protein",{w:w.toFixed(1),lo:Math.round(1.6*w),hi:Math.round(2.2*w),rec,kg:kg(rec)})+'</div>');
  const ib=S.q(".info"),th=S.q(".theory");ib.addEventListener("click",()=>infoFlip(ib,th));
  S.q("[data-ok]").addEventListener("click",()=>{const v=Math.round(+S.q("#pg").value);if(v>0)state.settings.pg=v;else delete state.settings.pg;lsSave();S.close();renderAll();okTick()})}
/* the ring on the Today card: a short tap steps protein → carbs → fat → veg → calories (remembered), a hold sets that
   one's daily target (settings.pg for protein, settings.dg[k] for the rest; blank follows the default where there is one).
   The last one is the day's calorie gap (burn less intake) against a daily deficit goal (settings.gd, kcal): a fixed
   intake makes no sense when the burn moves with each day's exercise; a surplus shows with a + in red */
const RING=[{k:"p",zh:"蛋白质",en:"Protein",u:"g",c:"var(--sleep)"},{k:"c",zh:"碳水",en:"Carbs",u:"g",c:"var(--third)"},{k:"f",zh:"脂肪",en:"Fat",u:"g",c:"var(--pull)"},{k:"veg",zh:"蔬菜",en:"Veg",u:"g",c:"var(--good)"},{k:"kcal",zh:"缺口",en:"Gap",u:"kcal",c:"#FFB020"}];
let ringHeld=0;
function ringK(){let k="p";try{k=localStorage.getItem(PK+"ring")||"p"}catch(e){}return RING.some(r=>r.k===k)?k:"p"}
function ringDef(k,t){if(k==="p")return proteinRec(t);if(k==="veg")return 400;return null}
function ringGoal(k,t){if(k==="p")return proteinNeed(t);if(k==="kcal")return +state.settings.gd>0?+state.settings.gd:null;const v=+((state.settings.dg||{})[k]);return v>0?v:ringDef(k,t)}
function ringVal(k,t){if(k==="p")return proteinOf(t);if(k==="kcal"){const i=intakeOf(t),b=burnOfDate(t);return i!=null&&b!=null?b-i:null}const d=state.diet[t];if(!d||!d.items||!d.items.length||!d.items.some(it=>numVal(it[k])!=null))return null;return dietTotals(d)[k]}
function ringHtml(t){const m=RING.find(r=>r.k===ringK()),v=ringVal(m.k,t),g=ringGoal(m.k,t),pp=v!=null&&g?Math.max(0,v)/g:0,sur=m.k==="kcal"&&v!=null&&v<0;
  return '<div class="ring dring" id="protRing" data-act="ringnext" role="button" tabindex="0" aria-label="'+T(m.zh,m.en)+'">'+ringSvg(76,8,pp,m.c,"var(--sub)")+'<span class="rl"><span class="rk">'+T(m.zh,m.en)+'</span><b class="'+(m.k==="kcal"?'u-f15':'u-f17')+' u-w8 n'+(sur?' sur':'')+'">'+(v!=null?fmt(Math.abs(Math.round(v))):"–")+'</b><br><span class="u-f12 u-w6 muted">/ '+(g?fmt(Math.round(g)):"–")+(m.k==="kcal"?'':' '+m.u)+'</span></span></div>'}
/* only the ring (and its word in the legend) changes; the rest of the page, the gap card's bricks among it, stays put */
function ringSwap(){const r=$("#protRing");if(!r)return;const t=document.createElement("div");t.innerHTML=ringHtml(today());const n=t.firstElementChild;r.replaceWith(n);
  animateRings(n.parentNode);holdOpen(n,()=>{ringHeld=Date.now();openTarget(ringK())})}
function openTarget(k){if(k==="p"){openProtein();return}if(k==="kcal"){openGapGoal();return}const m=RING.find(r=>r.k===k),t=today(),def=ringDef(k,t),own=+((state.settings.dg||{})[k])>0?+state.settings.dg[k]:"";
  const S=p1Sheet(T(m.zh+"目标",m.en+" target"),'<label class="flabel">'+T("每天（"+m.u+"）","Per day ("+m.u+")")+'<input id="dgv" type="number" inputmode="numeric" step="1" min="0" value="'+own+'" placeholder="'+(def!=null?def:"")+'"></label>'
    +(def!=null?'<p class="u-f12 u-mt8 muted">'+(k==="kcal"?T("留空就用当天的消耗。","Leave blank to use the day's burn."):T("留空就用推荐值。","Leave blank to follow the recommendation."))+'</p>':''));
  S.q("[data-ok]").addEventListener("click",()=>{const v=Math.round(+S.q("#dgv").value),dg=Object.assign({},state.settings.dg||{});if(v>0)dg[k]=v;else delete dg[k];state.settings.dg=dg;lsSave();S.close();ringSwap();okTick()})}
function openGapGoal(){const own=+state.settings.gd>0?+state.settings.gd:"";
  const S=p1Sheet(T("每日缺口目标","Daily deficit goal"),'<label class="flabel">'+T("每天（kcal）","Per day (kcal)")+'<input id="dgv" type="number" inputmode="numeric" step="10" min="0" value="'+own+'" placeholder="0"></label>');
  S.q("[data-ok]").addEventListener("click",()=>{const v=Math.round(+S.q("#dgv").value);if(v>0)state.settings.gd=v;else delete state.settings.gd;lsSave();S.close();ringSwap();okTick()})}
/* arranging a page's cards, as on Stats: a hold puts the page into editing (cards wiggle): drag one up or down to move
   it, − closes it (nothing is deleted), + brings a closed one back, ✓ ends. Each page keeps {order, hidden} in settings (dtiles for Diet,
   ttiles for Training) */
const ARR={diet:{key:"dtiles",view:"#v-diet",cards:[{k:"today",zh:"今天",en:"Today"},{k:"gap",zh:"热量缺口",en:"Calorie gap"},{k:"arch",zh:"归档",en:"Archive"}],render:()=>renderDietView()},
  train:{key:"ttiles",view:"#v-train",cards:[{k:"hero",zh:"训练",en:"Training"},{k:"cal",zh:"日历",en:"Calendar"}],render:()=>renderTrainView()}};
let arrEdit=null,arrSnap=null;
function arrCfg(id){const t=state.settings[ARR[id].key]||{};return {order:t.order||[],hidden:t.hidden||[]}}
function arrList(id){const c=arrCfg(id),D=ARR[id].cards,pos=k=>{const i=c.order.indexOf(k);return i<0?100+D.findIndex(m=>m.k===k):i},all=D.slice().sort((a,b)=>pos(a.k)-pos(b.k));
  return {shown:all.filter(m=>!c.hidden.includes(m.k)),hidden:all.filter(m=>c.hidden.includes(m.k))}}
function arrHtml(id,html){const ed=arrEdit===id,{shown,hidden}=arrList(id);
  return '<div class="dtiles'+(ed?' editing':'')+'" data-arr="'+id+'">'+shown.map(m=>'<div class="dtile" data-k="'+m.k+'">'+html[m.k]()+(ed?GRIP+'<span class="tx" data-act="arrhide" data-arr="'+id+'" data-k="'+m.k+'" role="button" aria-label="'+T('关掉','Close')+'">'+DOCK_MINUS+'</span>':'')+'</div>').join("")+'</div>'
    +(ed?'<div class="tilebar">'+(hidden.length?arrAddKey(id):'')+'<button class="fsreset" data-act="arrdone" data-arr="'+id+'" aria-label="'+T('完成','Done')+'">'+SAVE_ICON+'</button></div>':'')}
function arrSave(id,c){state.settings[ARR[id].key]=c;lsSave()}
/* dragging a card to a new place while arranging (Stats tiles, a page's cards): the card follows the finger in a
   frame loop; the cards it passes slide aside (FLIP) instead of jumping; held near the top or bottom edge the page
   scrolls along, faster the closer the finger, so a card can go anywhere on a long page */
function scrollerOf(el){for(let n=el.parentElement;n&&n!==document.body;n=n.parentElement){const o=getComputedStyle(n).overflowY;if((o==="auto"||o==="scroll")&&n.scrollHeight>n.clientHeight+2)return n}return document.scrollingElement}
function dragSort(box,sel,o){let d=null,raf=0;const sc=()=>d.sc;
  const put=()=>{d.t.style.transform=(o.y?"translateY("+(d.py-d.y)+"px)":"translate("+(d.px-d.x)+"px,"+(d.py-d.y)+"px)")+" scale("+(o.y?1.02:1.04)+")"};
  const swap=()=>{d.t.style.pointerEvents="none";const h=document.elementFromPoint(d.px,d.py),ot=h&&h.closest(sel);d.t.style.pointerEvents="";
    if(!ot||ot===d.t||!box.contains(ot))return;const before=o.before(ot,d.px,d.py),ref=before?ot:ot.nextSibling;if(ref===d.t||ref===d.t.nextSibling&&!before)return;
    const sib=[...box.querySelectorAll(sel)].filter(x=>x!==d.t),r0=new Map(sib.map(x=>[x,x.getBoundingClientRect()])),a=d.t.getBoundingClientRect();
    box.insertBefore(d.t,ref);const b=d.t.getBoundingClientRect();d.x+=b.left-a.left;d.y+=b.top-a.top;put();buzz("step");
    sib.forEach(x=>{const p=r0.get(x),q=x.getBoundingClientRect(),dx=p.left-q.left,dy=p.top-q.top;if(dx||dy)x.animate([{transform:"translate("+dx+"px,"+dy+"px)"},{transform:"none"}],{duration:350,easing:Motion.CURVE})})};
  const loop=()=>{raf=0;if(!d)return;const s=sc(),win=s===document.scrollingElement,R=win?{top:0,bottom:innerHeight}:s.getBoundingClientRect(),dock=$(".dock"),bot=Math.min(R.bottom,dock?dock.getBoundingClientRect().top:R.bottom),E=80;
    let v=0;if(d.py<R.top+E)v=-Math.min(1,(R.top+E-d.py)/E);else if(d.py>bot-E)v=Math.min(1,(d.py-(bot-E))/E);
    if(v){const b0=s.scrollTop;s.scrollTop+=v*v*Math.sign(v)*18;const dd=s.scrollTop-b0;if(dd){d.y-=dd;d.dirty=1}}
    if(d.dirty){d.dirty=0;put();swap()}raf=requestAnimationFrame(loop)};
  /* the page scrolls from anywhere; a card moves only by its grip (six dots, top right, touch-action none), at once */
  box.addEventListener("touchmove",e=>{if(d)e.preventDefault()},{passive:false});
  box.addEventListener("pointermove",e=>{if(!d)return;d.px=e.clientX;d.py=e.clientY;if(Math.hypot(d.px-d.x0,d.py-d.y0)>6)d.moved=true;d.dirty=1});
  const end=()=>{if(!d)return;const t=d.t,moved=d.moved;d=null;cancelAnimationFrame(raf);raf=0;t.classList.remove("drag");t.style.transform="";if(moved){fsEatClick();o.done()}};
  box.addEventListener("pointerup",end);box.addEventListener("pointercancel",end);
  return e=>{if(!e.target.closest(".grip"))return;const t=e.target.closest(sel);e.preventDefault();const x=e.clientX,y=e.clientY;
    d={t,x,y,x0:x,y0:y,px:x,py:y,moved:false,dirty:0,sc:scrollerOf(box)};try{t.setPointerCapture(e.pointerId)}catch(_){}t.classList.add("drag");buzz("hold");raf=requestAnimationFrame(loop)}}
/* the drag grip on every card while arranging */
const GRIP='<span class="grip" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg></span>';
/* closing, adding back and starting or ending the arranging: nothing jumps. Where every card is gets noted, the page changes, and each
   card slides from its old place to its new one; a card that wasn't there grows in once they made room (o.wait: a panel is still on its
   way down). translate and scale are used on their own, so the wiggle goes on underneath. Goal rings stay filled */
const CARDS=".goalcard,.bento .tile,.dtiles .dtile";
function cardsMove(v,change,o){o=o||{};const calm=matchMedia("(prefers-reduced-motion: reduce)").matches,list=()=>[...v.querySelectorAll(CARDS)].filter(e=>!e.classList.contains("goner")),
    mid=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},key=e=>e.dataset.k||"goals",was=new Map(list().map(e=>[key(e),mid(e)])),ed=!!v.querySelector(".tx"),wait=o.wait||0;
  change();v.querySelectorAll("circle.rv").forEach(c=>{c.style.transition="none";c.style.strokeDashoffset=c.dataset.off});let fresh=null;
  list().forEach(e=>{const a=was.get(key(e));
    if(!a){fresh=fresh||e;e.animate([Object.assign({opacity:0},calm?{}:{scale:".8"}),Object.assign({opacity:1},calm?{}:{scale:"1"})],{duration:350,delay:wait+(calm?0:160),easing:Motion.CURVE,fill:"backwards"});return}
    const b=mid(e),dx=a[0]-b[0],dy=a[1]-b[1];if(!calm&&(Math.abs(dx)>1||Math.abs(dy)>1))e.animate([{translate:dx+"px "+dy+"px"},{translate:"0px 0px"}],{duration:350,delay:wait,easing:Motion.CURVE,fill:"backwards"})});
  if(!ed&&!calm)v.querySelectorAll(".tx,.grip,.tilebar button").forEach(e=>e.animate([{scale:"0"},{scale:"1"}],{duration:350,easing:"cubic-bezier(.22,1,.36,1)"}));
  if(fresh&&o.see){const q=fresh.getBoundingClientRect(),dk=$(".dock");if(q.top<60||q.bottom>(dk?dk.getBoundingClientRect().top:innerHeight))fresh.scrollIntoView({block:"center",behavior:calm?"auto":"smooth"})}}
/* a card closed: it shrinks away towards its − key while the others close up; add: the + key's html, put in the bar when it's the first */
function cardOff(el,save,add){const v=el.closest(".view")||el.parentElement.parentElement,box=el.parentElement,calm=matchMedia("(prefers-reduced-motion: reduce)").matches,w=el.offsetWidth,h=el.offsetHeight,
    r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;save();
  cardsMove(v,()=>{el.classList.add("goner");el.removeAttribute("data-k");box.style.position="relative";Object.assign(el.style,{position:"absolute",gridArea:"auto",margin:"0",left:"0",top:"0",width:w+"px",height:h+"px",pointerEvents:"none",transformOrigin:"0 0"})});
  const q=box.getBoundingClientRect();el.style.left=x-w/2-q.left-box.clientLeft+"px";el.style.top=y-h/2-q.top-box.clientTop+"px";
  const a=el.animate([Object.assign({opacity:1},calm?{}:{scale:"1"}),Object.assign({opacity:0},calm?{}:{scale:".7"})],{duration:350,easing:"ease-out",fill:"forwards"});a.onfinish=a.oncancel=()=>el.remove();
  const bar=v.querySelector(".tilebar");if(bar&&!bar.querySelector("[data-act=tadd],[data-act=arradd]")){bar.insertAdjacentHTML("afterbegin",add);if(!calm)bar.firstElementChild.animate([{scale:"0"},{scale:"1"}],{duration:350,easing:"cubic-bezier(.22,1,.36,1)"})}}
const arrAddKey=id=>'<button class="fsreset" data-act="arradd" data-arr="'+id+'" aria-label="'+T('加回卡片','Add a card back')+'">'+ICON.plus+'</button>',tileAddKey=()=>'<button class="fsreset" data-act="tadd" aria-label="'+T('加回图表','Add a chart back')+'">'+ICON.plus+'</button>';
const arrDraw=(id,o)=>cardsMove($(ARR[id].view),ARR[id].render,o),progDraw=o=>cardsMove($("#v-prog"),renderProgView,o);
function arrBind(id){const box=$(ARR[id].view+" .dtiles");if(!box)return;box.addEventListener("contextmenu",e=>e.preventDefault());
  box.addEventListener("pointerdown",e=>{const t=e.target.closest(".dtile");if(e.target.closest(".tx"))return;
    if(arrEdit!==id){if(cardHold(e,box))arrangeHold(e,()=>{arrEdit=id;arrSnap=JSON.stringify(state.settings[ARR[id].key]||null);arrDraw(id)},t);return}
    if(!t)return;
    go(e)});
  /* one column on a phone; two side by side on a wide screen (css/wide.css), where a card can move sideways too */
  const two=()=>getComputedStyle(box).display==="grid";
  const go=dragSort(box,".dtiles .dtile",{get y(){return !two()},before:(ot,x,y)=>{const rb=ot.getBoundingClientRect();return two()?y<rb.top+rb.height/3||y<rb.bottom&&x<rb.left+rb.width/2:y<rb.top+rb.height/2},
    done:()=>{const c=arrCfg(id),keys=[...box.querySelectorAll(".dtile")].map(x=>x.dataset.k);c.order=keys.concat(c.order.filter(k=>!keys.includes(k)));arrSave(id,c)}})}
function renderDietView(){const v=$("#v-diet"),t=today();
  const tin=intakeOf(t),tb=burnOfDate(t),gap=tin!=null&&tb!=null?tb-tin:null;
  const y=ymdAdd(t,-1),yg=dietGapOf(y);
  let hero='<section class="card"><div class="u-ai-s row"><div class="sp dtoday" data-act="day" data-d="'+t+'" role="button" tabindex="0" aria-label="'+T('今天的饮食','Today\'s food')+'">';
  if(gap!=null)hero+='<p class="eyebrow">'+T('今天 · ','Today · ')+(gap>=0?T("缺口","deficit"):T("盈余","surplus"))+'</p><div class="big" style="color:'+(gap>=0?"var(--good)":"var(--bad)")+'">'+fmt(Math.abs(gap))+'<small>kcal</small></div><p class="u-f12 u-mt4 muted">'+T('摄入 ','In ')+fmt(tin)+T(' · 消耗 ',' · burn ')+fmt(tb)+'</p>';
  else if(tin!=null)hero+='<p class="eyebrow">'+T('今天 · 摄入','Today · intake')+'</p><div class="big">'+fmt(tin)+'<small>kcal</small></div><p class="u-f12 u-mt4 muted">'+T('消耗等手表同步','Burn waits for the watch')+(yg!=null?T(yg>=0?' · 昨天缺口 ':' · 昨天盈余 ',yg>=0?' · yesterday\'s deficit ':' · yesterday\'s surplus ')+fmt(Math.abs(yg)):'')+'</p>';
  else hero+='<p class="eyebrow">'+T('今天','Today')+'</p><div class="u-f28 big">'+T('还没记','Nothing yet')+'</div><p class="u-f12 u-mt4 muted">'+(yg!=null?T('昨天'+(yg>=0?'缺口 ':'盈余 '),'Yesterday '+(yg>=0?'deficit ':'surplus '))+fmt(Math.abs(yg))+' kcal':T('点这里记一笔','Tap here to log'))+'</p>';
  hero+='</div>'+ringHtml(t)+'</div>';
  /* today's food under it: the first clear, then fading out from the second (CSS .tfood.long) */
  const its=((state.diet[t]||{}).items||[]).filter(it=>it&&(it.name||it.kcal));
  if(its.length&&!(its.length===1&&String(its[0].name||"").includes("当日合计")))hero+='<div class="tfood" data-act="day" data-d="'+t+'" role="button" tabindex="0" aria-label="'+T('今天的饮食','Today\'s food')+'">'
    +its.map(it=>'<div class="tf"><span>'+escHtml(it.name||"")+'</span>'+(numVal(it.p)!=null?'<small>'+Math.round(numVal(it.p))+' g</small>':'')+'<b class="n">'+(numVal(it.kcal)!=null?fmt(Math.round(numVal(it.kcal))):'–')+'</b></div>').join("")+'</div>';
  hero+='</section>';
  v.innerHTML='<div class="ptr" id="ptr" aria-hidden="true"><i></i></div>'+arrHtml("diet",{today:()=>hero,gap:gapCardHtml,arch:archCardHtml});
  const tf=v.querySelector(".tfood");if(tf)tf.classList.toggle("long",tf.children.length>1);
  animateRings(v);if($('#v-diet .fstack[data-fs="diet"]'))fsBind("diet",DIET_FS);holdOpen($("#protRing"),()=>{ringHeld=Date.now();openTarget(ringK())});arrBind("diet")}
/* the gap card: swipe it sideways (or tap a dot) to step through 7, 14, 30 days and since the first log; the
   big figure turns over like a split-flap board. Only finished days count (the window ends yesterday). */
const GAP_RANGES=[3,7,14,30,60,90,0];
/* the range starts at 14 days; one picked by tapping holds while you look, and 20 seconds after the last tap it
   goes back to 14 by itself */
const GAP_DEF=14;let gapR=GAP_DEF;
function gapData(){const t=today(),to=ymdAdd(t,-1),first=Object.keys(state.diet).sort()[0];
  const from=gapR?ymdAdd(to,-(gapR-1)):(first&&first<=to?first:to),days=[];for(let d=from;d<=to;d=ymdAdd(d,1))days.push(d);
  const gaps=days.map(dietGapOf),known=gaps.filter(g=>g!=null),sum=known.reduce((a,g)=>a+g,0);return {from,to,days,gaps,known,sum}}
/* bricks: a bar chart built from stacked bricks (cols: [{n bricks, c colour, l label}]). The bricks drop in when drawn;
   a finger run across lifts each column it passes in a ripple, with a light buzz. A still chart (inside a swipe stack,
   where a sideways finger turns the card) doesn't react. */
/* a screen reader hears the columns as one line (label · value per column) instead of the bricks (Apple HIG: every
   chart gets an accessibility label) */
function bricksSay(cols){return cols.map(c=>{const l=String(c.l||"").replace(/<[^>]*>|&nbsp;/g,"").trim(),t=String(c.t||"").trim();return (t||l)+(t?"":" "+(c.n||0))}).filter(x=>x.trim()).join(", ")}
/* a value in bricks of a unit, to the nearest half brick (never less than half for anything above 0): the last brick
   of a column is then a half one (c.h), so 9 and 10 at two a brick don't stand the same height. c.bare: a column of 0
   shows nothing (no grey stand-in brick) */
function brickN(v,unit){if(!(v>0))return {n:0,h:0};const q=Math.max(.5,Math.round(v/unit*2)/2),f=Math.floor(q);return {n:f+(q>f?1:0),h:q>f?1:0}}
/* --w: how many steps ahead of the beat a column goes (0–3), the wave of the music groove (css html.groove) */
function bricksHtml(cols,still){return '<div class="bricks'+(still?' still':'')+'" role="img" aria-label="'+esc(bricksSay(cols))+'" style="--cols:'+cols.length+'">'+cols.map((c,i)=>'<div class="bk" aria-hidden="true" data-i="'+i+'"'+(c.t?' data-t="'+esc(c.t)+'"':'')+' style="--i:'+i+';--w:'+Math.round(i/Math.max(1,cols.length-1)*3)+';--c:'+(c.c||'var(--ac)')+'"><div class="bks">'
  +(c.n?Array.from({length:c.n},(_,j)=>'<i'+(c.h&&j===c.n-1?' class="half"':'')+' style="--j:'+j+';--d:'+(i*16+j*26)+'ms"></i>').join(""):c.bare?'':'<i class="ghost"></i>')+'</div><span class="bl">'+(c.l||'&nbsp;')+'</span></div>').join("")+'</div>'}
(function(){let box=null,last=null,hits=0,tm=0;
  const hit=e=>{const el=document.elementFromPoint(e.clientX,e.clientY),col=el&&el.closest(".bk");if(!col||col===last||!box||!box.contains(col))return;last=col;hits++;
    col.classList.remove("hot");void col.offsetWidth;col.classList.add("hot");const n=col.querySelectorAll("i:not(.ghost)").length;
    const card=box.closest(".card,.tile"),r=card&&card.querySelector(".bkread");if(r&&col.dataset.t){clearTimeout(tm);r.textContent=col.dataset.t;r.classList.add("on")}
    if(n)buzz("step")};
  addEventListener("pointerdown",e=>{box=e.target.closest&&e.target.closest(".bricks:not(.still)");last=null;hits=0;if(box)hit(e)},{passive:true});
  addEventListener("pointermove",e=>{if(box)hit(e)},{passive:true});
  ["pointerup","pointercancel"].forEach(k=>addEventListener(k,()=>{if(!box)return;const card=box.closest(".card,.tile"),r=card&&card.querySelector(".bkread");
    if(hits>1)fsEatClick();if(r){clearTimeout(tm);tm=setTimeout(()=>r.classList.remove("on"),1600)}box=null}));
  /* inside a swipe stack the bricks are for reading: a finger there doesn't turn the card */
  ["touchstart","touchmove","touchend"].forEach(k=>addEventListener(k,e=>{if(e.target.closest&&e.target.closest(".fstack .bricks:not(.still)"))e.stopPropagation()},{capture:true,passive:true}))})();
/* the main exercise as a swipe stack of two brick cards: its best set day by day, and its weekly total (every ticked
   rep: any training day, extras added to a session, extras on days without one). One brick is a round number of reps
   so the tallest column stays within about 9; run a finger across the bricks to read a column. */
/* the main move's tile: tap its head to step through 7, 14, 30, 60 days and all time (remembered). It shows the three
   things that matter: the most done in one go in that time (the figure), how many in all, and how many days it takes on
   average to add one rep (from the trend of the best set per session); the bricks are each day's best set */
const MAIN_VIEWS=[7,14,30,60,0];
let mainView=2;try{const v=localStorage.getItem(PK+"mainr");if(v!==null&&+v>=0&&+v<MAIN_VIEWS.length)mainView=+v}catch(e){}
/* a stretch of days as words: N days, or past 999 days years to one decimal. Every "all time" in the app reads as the
   days it really covers (from the first record to today), never as "all time" */
function spanOf(n){n=Math.max(1,Math.round(n));const y=+(n/365.25).toFixed(1);return n>999?{zh:y+' 年',en:y+' years'}:{zh:n+' 日',en:n+' days'}}
function lastLab(n){const p=spanOf(n);return T('过去 '+p.zh,'Last '+p.en)}
function daysSince(d){return d?dnum(today())-dnum(d)+1:1}
function mainStats(R){const m=mainEx(),t=today(),sets=m.custom?[]:setsOfMove(m.id),man={};
  Object.values(state.metrics).forEach(r=>{const v=r.date&&mainManualOf(r);if(v!=null)man[r.date]=+v});
  const dates=sets.map(x=>x[0]).concat(Object.keys(man)).sort(),first=dates[0]||t,from=R?ymdAdd(t,-(R-1)):first;
  const best={};let total=0;sets.forEach(([d,v])=>{if(d<from||d>t)return;total+=v;best[d]=Math.max(best[d]||0,v)});
  Object.entries(man).forEach(([d,v])=>{if(d>=from&&d<=t)best[d]=Math.max(best[d]||0,v)});
  const days=Object.keys(best).sort(),top=days.length?Math.max(...days.map(d=>best[d])):null;
  /* days per extra rep: least squares through each session's best (the smoothed series), over this window */
  const pts=mainSeries().filter(p=>p.date>=from&&p.date<=t);let per=null,dir=0;
  if(pts.length>=3&&pts[pts.length-1].x-pts[0].x>=3){const n=pts.length,mx=pts.reduce((a,p)=>a+p.x,0)/n,my=pts.reduce((a,p)=>a+p.y,0)/n;
    const sxx=pts.reduce((a,p)=>a+(p.x-mx)**2,0),sl=sxx?pts.reduce((a,p)=>a+(p.x-mx)*(p.y-my),0)/sxx:0;dir=sl>.005?1:sl<-.005?-1:0;if(dir>0)per=1/sl}
  return {from,days,best,top,total:m.custom?null:total,per,dir}}
function wkMon(d){return ymdAdd(d,-((dateObj(d).getDay()+6)%7))}
/* one brick is a round amount (1, 2, 2.5, 5 × a power of ten) so no column passes 9 bricks, however big the number */
function brickUnit(mx){for(let e=1;e<1e12;e*=10)for(const s of [1,2,2.5,5]){const u=s*e;if(!(mx/u>9))return u}return 1e12}
function mainCardHtml(){const R=MAIN_VIEWS[mainView],u=mainUnit(),M=METRICS[0],dec=M.dec,S=mainStats(R);
    const lab=lastLab(R||daysSince(S.from)),f=v=>(+v).toFixed(dec);
  const rate=S.per!=null?(S.per<1.5?T('每天 +'+f(1/S.per)+' '+u,'+'+f(1/S.per)+' '+u+' a day'):T('平均 '+Math.round(S.per)+' 日 +1','+1 every '+Math.round(S.per)+' days')):S.dir<0?T('在下降','Going down'):S.days.length>=3?T('持平','Holding'):'';
  const head='<span class="tl">'+mIco("freq","var(--pull)")+mainName()+' · '+lab+gestHtml(1)+'</span>'
    +'<span class="tv">'+(S.top!=null?f(S.top)+'<small>'+u+'</small>':'–')+'</span>'
    +'<span class="td'+(S.dir>0?' u-c-good"':S.dir<0?' u-c-bad"':' muted"')+'>'+[S.total!=null&&S.days.length?T('共 '+fmt(S.total)+' '+u,fmt(S.total)+' '+u+' in all'):'',rate].filter(Boolean).join(' · ')+(S.days.length?'':T('这段时间还没有记录','Nothing logged in this time'))+'</span>';
  let body='';const foot=(a,unit,b)=>'<div class="row muted bkf"><span>'+a+'</span><span class="u-tc sp"><i class="u-bg-pull kd"></i>= '+unit+' '+u+'</span><span>'+b+'</span></div>';
  if(S.days.length){let cols=S.days.map(d=>({d,v:S.best[d]}));
    /* many days: one column per week, its best */
    if(cols.length>30){const w={};cols.forEach(c=>{const k=wkMon(c.d);if(!w[k]||c.v>w[k].v)w[k]={d:k,v:c.v}});cols=Object.values(w).sort((a,b)=>a.d<b.d?-1:1)}
    const mx=Math.max(...cols.map(c=>c.v)),unit=brickUnit(mx),bi=cols.map(c=>c.v).lastIndexOf(mx);
    body='<div class="mbody" data-act="metric" data-k="pull" role="button" tabindex="0" aria-label="'+T('打开图表','Open the chart')+'">'+bricksHtml(cols.map((c,k)=>({...brickN(c.v,unit),bare:1,c:k===bi?"var(--push)":"var(--pull)",t:dayLabel(c.d)+' · '+f(c.v)+' '+u})))+'</div>'+foot(dayLabel(cols[0].d),unit,dayLabel(cols[cols.length-1].d))}
/* only two places answer a finger: the head (title, figure, line under it) switches the view, the bricks open
   the chart; the card's padding, the gap between them and the dates under the bricks do nothing */
  return '<section class="card mcard"><span class="bkread n" aria-live="polite"></span><div class="mview" data-act="mainv" role="button" tabindex="0" aria-label="'+T('换视图','Change the view')+'">'+head+'</div>'+body+'</section>'}
function flapHtml(txt){return '<span class="flap">'+[...txt].map((c,i)=>'<span style="--i:'+i+'">'+c+'</span>').join("")+'</span>'}
function gapCardHtml(){const {from,to,days,gaps}=gapData();
  /* long windows draw one bar per week so the bars stay readable */
  let cols=days.map((d,i)=>({g:gaps[i],l:days.length<=14?WD[dateObj(d).getDay()]:"",pm:typeof cycPremen==="function"&&cycPremen(d)}));
  if(days.length>31){cols=[];for(let i=0;i<days.length;i+=7){const ch=gaps.slice(i,i+7).filter(g=>g!=null);cols.push({g:ch.length?ch.reduce((a,b)=>a+b,0)/ch.length:null,l:""})}}
  const cm=Math.max(300,...cols.filter(c=>c.g!=null).map(c=>Math.abs(c.g)));
  return '<section class="card gapcard" id="gapCard">'+gapHeadHtml()
    +'<div class="gchart" data-act="metric" data-k="dgap" data-r="'+(gapR&&gapR<7?7:gapR)+'" role="button" tabindex="0" aria-label="'+T('热量盈缺','Calorie balance')+'">'+bricksHtml(cols.map(c=>({n:c.g==null?0:Math.max(1,Math.round(Math.abs(c.g)/cm*8)),c:c.g==null?"":(x=>c.pm?"color-mix(in srgb,"+x+" 50%,var(--card))":x)(c.g>=0?"var(--good)":"var(--bad)"),l:c.l})),true)+'</div>'
    +(days.length?'<div class="u-f12 u-w6 u-mt4 row muted"><span>'+dayLabel(from)+'</span><span class="sp"></span><span>'+dayLabel(to)+'</span></div>':'')
    +'</section>'}
/* the head of the gap card: the period, the total and its fat (7700 kcal a kg, from the
   calories alone: the scale moves with water and food too, so it doesn't grade the estimate); tap it for the next period */
function gapHeadHtml(){const {from,to,days,known,sum}=gapData(),R=gapR;
  const label=(R?T('过去 '+R+' 日','Last '+R+' days'):T('有记录以来 '+days.length+' 日','Since the first log · '+days.length+' days'))+(known.length?(sum>=0?T(' · 总缺口',' · deficit'):T(' · 总盈余',' · surplus')):'');
  return '<div class="row gaphead" data-act="gapr" role="button" tabindex="0" aria-label="'+T('换时间范围','Change the period')+'"><div class="sp"><p class="eyebrow">'+label+(known.length<days.length?T(' · 记了 '+known.length+' 日',' · '+known.length+' logged'):'')+gestHtml(1)+'</p>'
    +'<div class="big'+(known.length&&sum<0?' sur':'')+'" style="color:'+(known.length&&sum<0?"var(--bad)":"var(--good)")+'" aria-label="'+(sum>=0?T("缺口","deficit"):T("盈余","surplus"))+'">'+flapHtml(known.length?(sum>=0?"":"+")+fmt(Math.abs(sum)):"–")+'<small>kcal</small></div></div>'
    +(known.length?'<span class="pill gpill '+(sum>=0?"good":"bad")+'">'+(Math.abs(sum)/7700).toFixed(2)+T(' kg 脂肪',' kg fat')+'</span>':'')+'</div>'}
/* tap the head of the gap card to step through 7, 14, 30 days and since the first log (the figure turns over like a
   split-flap board); the bricks open the calorie balance panel over the same period */
function gapSet(r){gapR=r}
/* a window longer than the log goes back is skipped: 60 and 90 days only come once the first log is that old
   (the default 14 and all time are always there) */
function gapOk(r){if(!r||r<=GAP_DEF)return true;const first=Object.keys(state.diet).sort()[0];return !!first&&dnum(today())-dnum(first)>=r}
function gapNext(){let i=GAP_RANGES.indexOf(gapR);do i=(i+1)%GAP_RANGES.length;while(!gapOk(GAP_RANGES[i]));gapSet(GAP_RANGES[i]);flipSwap($("#gapCard"),gapCardHtml,gapBind);SFX.tap()}
function gapBind(){}
/* every sync key (the header's, a panel's) turns while a sync the person asked for runs */
function syncSpin(on){document.querySelectorAll("#syncBtn,.msyncb").forEach(b=>{b.classList.toggle("spin",on);b.setAttribute("aria-busy",String(!!on))})}
/* a little give at both ends of anything that scrolls up and down, as a phone's own lists have: the page, a panel,
   a list in a panel. Pulled past its top or bottom it follows the finger a short way (with resistance) and springs
   back quickly on letting go. The nearest scrolling box under the finger is the one that gives; in a panel that
   doesn't scroll, the panel gives; on the page, the whole page (header too). The food page's top is pull-to-refresh,
   so only its bottom gives. Styles are written only while it's actually stretching */
/* rubber band (1 - 1/(x*0.55/D + 1)) * D, D a third of the screen: follows the finger at about half speed, then
   smoothly harder. Back: ease-out cubic over .6s, which matches the measured return of vivo's own lists (no overshoot) */
const rubber=x=>{const D=innerHeight/3;return(1-1/(x*.55/D+1))*D},BOUNCE_BACK="cubic-bezier(.33,1,.68,1)";
(function(){let el=null,y0=null,x0=0,dir=0,act=false,win=false;
  const still=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scroller=t=>{for(let n=t;n&&n!==document.body;n=n.parentElement){const o=getComputedStyle(n).overflowY;if((o==="auto"||o==="scroll")&&n.scrollHeight>n.clientHeight+1)return n}return null};
  document.addEventListener("touchstart",e=>{y0=null;const t=e.target;if(e.touches.length>1||still()||(typeof run!=="undefined"&&run)||!t.closest||t.closest(".cf-scroll,input,textarea,select,.mini-pl,.dock,#lysub,.focus,.aicard,.lampk,.grip"))return;
    const sc=scroller(t),pg=t.closest(".pg"),pane=pg?t.closest("#sheetBody,.form-body"):t.closest("#sheet.on .panel,body>.mask .sheet");
    if(pg&&!pane)return;if(sc){el=sc;win=false}else if(pane){el=pane;win=false}else if(t.closest(".wrap")){el=document.querySelector(".wrap");win=true}else return;
    y0=e.touches[0].clientY;x0=e.touches[0].clientX;dir=0;act=false},{passive:true});
  document.addEventListener("touchmove",e=>{if(y0==null)return;const t=e.touches[0],dy=t.clientY-y0;
    if(!act){if(Math.abs(t.clientX-x0)>Math.abs(dy)+4&&Math.abs(t.clientX-x0)>8){y0=null;return}
      const se=document.scrollingElement,st=win?se.scrollTop:el.scrollTop,h=win?innerHeight:el.clientHeight,sh=win?se.scrollHeight:el.scrollHeight,top=st<=0,bot=st+h>=sh-1;
      if(dy>5&&top&&el._pull&&!el.closest(".pg"))return;/* a panel being pulled down follows the finger itself (pullClose) */
      if(dy>5&&top&&!(win&&cur==="diet"))dir=1;else if(dy<-5&&bot)dir=-1;else{if(!top&&!bot)y0=t.clientY;return}
      act=true;y0=t.clientY;el.style.transition="none";el.style.willChange="translate"}
    const d=(t.clientY-y0)*dir;el.style.translate=d>0?"0 "+(dir*rubber(d)).toFixed(1)+"px":""},{passive:true});
  const end=()=>{y0=null;if(!act)return;act=false;const n=el;n.style.transition="translate .6s "+BOUNCE_BACK;n.style.translate="";setTimeout(()=>{n.style.transition="";n.style.willChange=""},620)};
  document.addEventListener("touchend",end);document.addEventListener("touchcancel",end)})();
/* the same give when a fling (the system's own momentum, left untouched) runs into an end: the faster it was going,
   the bigger the little bump (same rubber curve), then back. Only numbers are kept while scrolling; a style is written only at the end */
(function(){const still=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  const last=new WeakMap();let down=false;
  addEventListener("touchstart",()=>{down=true},{passive:true,capture:true});addEventListener("touchend",()=>{down=false},{passive:true,capture:true});
  const busy=new WeakSet();
  /* one smooth arc: coasts out in .12s (decelerating), then the same .6s ease-out back as a released pull */
  const bump=(n,dir,v)=>{if(busy.has(n)||!n.animate)return;busy.add(n);const px=dir*Math.min(innerHeight*.12,v*22);
    const a=n.animate([{translate:"0 0",easing:BOUNCE_BACK},{translate:"0 "+px.toFixed(1)+"px",offset:.17,easing:BOUNCE_BACK},{translate:"0 0"}],{duration:720});
    a.onfinish=a.oncancel=()=>busy.delete(n)};
  document.addEventListener("scroll",e=>{if(still())return;const win=e.target===document,sc=win?document.scrollingElement:e.target;if(!sc||sc.nodeType!==1)return;
    const now=performance.now(),st=sc.scrollTop,p=last.get(sc);last.set(sc,{st,t:now});if(down||!p||now-p.t>80)return;
    const v=Math.abs(st-p.st)/Math.max(1,now-p.t);if(v<.6)return;
    const h=win?innerHeight:sc.clientHeight,top=st<=0&&p.st>0,bot=st+h>=sc.scrollHeight-1&&p.st+h<sc.scrollHeight-1;
    if(!top&&!bot)return;const n=win?document.querySelector(".wrap"):sc;
    if(n&&!n.style.translate)bump(n,top?1:-1,v)},{passive:true,capture:true})})();
const pageTop=()=>scrollY;
(function(){let y0=null,dy=0;const lim=70;
  document.addEventListener("touchstart",e=>{if(cur!=="diet"||run||pageTop()>0||(e.target.closest&&e.target.closest(".grip"))||$("#sheet").classList.contains("on")||document.querySelector("body>.mask"))return;y0=e.touches[0].clientY;dy=0},{passive:true});
  /* only while actually pulling down at the top: a normal scroll must not touch styles on every move (that made
     every frame restyle the whole page) */
  let lastH=-1;
  document.addEventListener("touchmove",e=>{if(y0==null)return;if(pageTop()>0){y0=null;return}dy=Math.max(0,e.touches[0].clientY-y0);const h=Math.round(Math.min(lim,dy*.5));if(h===lastH)return;lastH=h;
    const p=$("#ptr");if(p){p.style.height=h?h+"px":"";p.classList.toggle("ready",dy*.5>=lim-4)}},{passive:true});
  document.addEventListener("touchend",()=>{lastH=-1;if(y0==null)return;const p=$("#ptr"),go=dy*.5>=lim-4;y0=null;if(p){p.style.height="";p.classList.remove("ready")}if(go&&anyLinked()){buzz("hold");p1Sync(false)}});
  document.addEventListener("touchcancel",()=>{lastH=-1;y0=null;const p=$("#ptr");if(p){p.style.height="";p.classList.remove("ready")}})})();
/* the day's sync key, once anything is linked: what was burned (COROS, Strava, Health Connect) and what was eaten (the
   food table) both come in, then the day is drawn again */
const DSYNC=d=>anyLinked()?'<button class="mini msyncb'+(p1SyncOn()?' spin':'')+'" data-act="daysync" data-d="'+d+'" aria-label="'+T('同步消耗和饮食表格','Sync the burn and the food table')+'">'+ICON.sync+'</button>':'';
function daySheet(d){const day=state.diet[d]||{},items=day.items||[],tt=dietTotals(day),a=intakeOf(d),b=burnOfDate(d),g=dietGapOf(d);
  const f1=x=>x==null||x===""?"–":(+x).toFixed(0);
  openSheet('<div class="sh-h"><h3>'+dayLabel(d)+(/^\d/.test(dayLabel(d))?"":' · '+(dateObj(d).getMonth()+1)+'.'+dateObj(d).getDate())+'</h3>'+DSYNC(d)+(items.length?'<button class="mini" data-act="dshare" data-d="'+d+'" aria-label="'+T('分享成图片','Share as a picture')+'">'+ICON.share+'</button>':'')+'</div>'
    +'<div class="u-mb16 row"><div class="sp"><p class="eyebrow">'+T('摄入','Intake')+'</p><b class="u-f24 u-w8 n">'+fmt(a)+'</b></div><div class="sp"><p class="eyebrow">'+T('消耗','Burn')+'</p><b class="u-f24 u-w8 n">'+fmt(b)+'</b></div>'
    +'<div class="sp"><p class="eyebrow">'+(g==null||g>=0?T("缺口","Deficit"):T("盈余","Surplus"))+'</p><b class="n" style="font-size:24px;font-weight:800;color:'+(g==null?"inherit":g>=0?"var(--good)":"var(--bad)")+'">'+(g==null?"–":fmt(Math.abs(g)))+'</b></div></div>'
    +(!items.length&&d===today()&&intakeOf(d)==null?'<p class="empty">'+T('今天还没记','Nothing logged today')+'</p>':items.length?'<table class="tbl"><tr><th>'+T('食物','Food')+'</th><th>'+T('蛋白','Prot.')+'</th><th>'+T('脂肪','Fat')+'</th><th>'+T('碳水','Carbs')+'</th><th>'+T('蔬菜','Veg')+'</th><th>kcal</th></tr>'+items.map(it=>'<tr><td>'+escHtml(it.name||"")+'</td><td>'+f1(it.p)+'</td><td>'+f1(it.f)+'</td><td>'+f1(it.c)+'</td><td>'+f1(it.veg)+'</td><td>'+f1(it.kcal)+'</td></tr>').join("")
      +(items.length>1?'<tr class="tot"><td>'+T('合计','Total')+'</td><td>'+f1(tt.p)+'</td><td>'+f1(tt.f)+'</td><td>'+f1(tt.c)+'</td><td>'+f1(tt.veg)+'</td><td>'+f1(tt.kcal)+'</td></tr>':'')+'</table>':'<p class="empty">'+T('这天只记了总数','Only a total that day')+'</p>')
    +(day.note?'<p class="u-f12 u-mt12 muted">'+escHtml(day.note)+'</p>':'')
    +dayKeys(d))}

/* the day's keys, one row of the same key: the AI's settings, a photo taken or picked for the AI (read in the
   background, the rows land in that day), and writing it in by hand. Until an AI that reads photos is set up, the three
   AI keys' marks are grey */
const AI_SPARK='<path d="M19.2 1.8l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z" fill="currentColor" stroke="none"/>';
const DK_CAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 10h2.8l1.5-2.2h6.4L14.7 10h2.8v10.5h-15z"/><circle cx="10" cy="15" r="3.2"/>'+AI_SPARK+'</svg>',
  DK_PIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="7.5" width="15.5" height="13.5" rx="2.3"/><circle cx="7.5" cy="12.3" r="1.6"/><path d="M18 17.2l-4-4-7.6 7.6"/>'+AI_SPARK+'</svg>';
function dayKeys(d){const on=typeof aiReady==="function"&&aiReady();
  const k='btn ghost'+(on?'':' off');
  return '<div class="dkeys"><button class="'+k+'" data-act="aiset" aria-label="'+T('AI 看图设置','AI photo settings')+'">'+AI_BADGE+'</button>'
    +'<button class="'+k+'" data-act="aishot" data-cam="1" data-d="'+d+'" aria-label="'+T('拍照让 AI 记','Photograph it for the AI')+'">'+DK_CAM+'</button>'
    +'<button class="'+k+'" data-act="aishot" data-cam="0" data-d="'+d+'" aria-label="'+T('从相册选照片让 AI 记','Pick a photo for the AI')+'">'+DK_PIC+'</button>'
    +'<button class="btn ghost" data-act="go" data-to="diet:'+d+'" aria-label="'+T('手写','Write it in')+'">'+ICON.pen+'</button></div>'}

/* a day's food as a picture to send to friends: the table drawn on a canvas in the current skin's colours. A panel
   shows it first, with a switch for whether burn and deficit go in (remembered), then save it or share it */
const SHB_K=PK+"shb";
function shColors(){const pr=document.createElement("i"),rd=v=>{pr.style.color="var("+v+")";return getComputedStyle(pr).color};pr.style.display="none";document.body.appendChild(pr);
  const o={bg:rd("--bg"),card:rd("--card"),ink:rd("--ink"),muted:rd("--muted"),ac:rd("--ac"),bad:rd("--bad"),good:rd("--good")};pr.remove();return o}
function drawShare(d,burn){const day=state.diet[d]||{},items=day.items||[],tt=dietTotals(day),a=intakeOf(d),b=burnOfDate(d),g=dietGapOf(d),K=shColors();
  const W=1080,P=64,cv=document.createElement("canvas"),c=cv.getContext("2d"),F=(getComputedStyle(document.documentElement).getPropertyValue("--disp").trim()||'"Geist"')+',-apple-system,"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
  const n0=x=>x==null||x===""?"–":String(Math.round(+x)),cols=[T("蛋白","Prot."),T("脂肪","Fat"),T("碳水","Carbs"),T("蔬菜","Veg"),"kcal"],cw=110,nameW=W-2*P-cw*cols.length-16;
  const wrap=(t,w,font)=>{c.font=font;const out=[];let line="";for(const ch of (String(t).match(/[⺀-鿿　-〿＀-￯]|[^\s⺀-鿿　-〿＀-￯]+|\s+/g)||[])){if(c.measureText(line+ch).width>w&&line.trim()){out.push(line.trimEnd());line=ch.trimStart()}else line+=ch}if(line)out.push(line);return out.length?out:[""]};
  const rowFont='500 32px '+F,lh=42;
  const rows=items.map(it=>({name:wrap(HANT?s2t(it.name||""):(it.name||""),nameW,rowFont),v:[it.p,it.f,it.c,it.veg,it.kcal].map(n0)}));
  if(items.length>1)rows.push({name:[T("合计","Total")],v:[tt.p,tt.f,tt.c,tt.veg,tt.kcal].map(n0),tot:1});
  const H=P+70+40+90+60+66+rows.reduce((h,r)=>h+r.name.length*lh+28,0)+90;
  cv.width=W;cv.height=H;const wall=wallPaint(c,W,H);if(!wall){const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,K.card);bg.addColorStop(1,K.bg);c.fillStyle=bg;c.fillRect(0,0,W,H)}
  if(!wall){c.save();c.globalAlpha=.22;const gl=c.createRadialGradient(W*.85,0,0,W*.85,0,W*.7);gl.addColorStop(0,K.ac);gl.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=gl;c.fillRect(0,0,W,H);c.restore();}
  const tx=(t,x,y,font,col,al,op)=>{c.save();c.globalAlpha=op||1;c.font=font;c.fillStyle=col;c.textAlign=al||"left";c.fillText(HANT?s2t(t):t,x,y);c.restore()};
  let y=P+56;tx((dateObj(d).getMonth()+1)+"."+dateObj(d).getDate()+(LANG==="en"?"":" "+T("吃了什么","what I ate")),P,y,"800 60px "+F,K.ink);
  const stats=[[T("摄入","Intake"),fmt(a),K.ink]];if(burn)stats.push([T("消耗","Burn"),fmt(b),K.ink],[g==null||g>=0?T("缺口","Deficit"):T("盈余","Surplus"),g==null?"–":fmt(Math.abs(g)),g==null?K.ink:g>=0?K.good:K.bad]);
  y+=130;stats.forEach(([l,v,col],i)=>{const x=P+i*300;tx(l,x,y-44,"600 26px "+F,K.muted);tx(v,x,y+6,"800 52px "+F,col)});
  y+=96;tx(T("食物","Food"),P,y,"600 26px "+F,K.muted);cols.forEach((h,i)=>tx(h,W-P-(cols.length-1-i)*cw,y,"600 26px "+F,K.muted,"right"));
  y+=18;rows.forEach(r=>{c.save();c.globalAlpha=.14;c.fillStyle=K.ink;c.fillRect(P,y,W-2*P,2);c.restore();y+=lh;const f=r.tot?'800 32px '+F:rowFont;
    r.name.forEach((ln,k)=>tx(ln,P,y+k*lh-4,f,K.ink));r.v.forEach((v,i)=>tx(v,W-P-(cols.length-1-i)*cw,y-4,(r.tot?"800 ":"600 ")+"32px "+F,K.ink,"right"));y+=(r.name.length-1)*lh+28});
  tx(T("薄g","bG"),W-P,H-44,"700 26px "+F,K.muted,"right",.8);return cv}
async function shareDay(d){let burn=true;try{burn=localStorage.getItem(SHB_K)!=="0"}catch(e){}
  let cv=null;const name=T("饮食","food")+"-"+d+".jpg",blobOf=()=>new Promise(res=>(cv||(cv=drawShare(d,burn))).toBlob(res,"image/jpeg",SH_Q));
  openSheet('<div class="sh-h"><h3>'+T('分享图片','Share picture')+'</h3>'+SHWALL()+SHGO()+'</div>'
    +'<img class="shimg" alt="">'
    +'<div class="u-mt12 setlist"><button class="opt" type="button" data-shb role="switch" aria-checked="'+burn+'"><span class="sp">'+T('带上消耗和缺口','Include burn and deficit')+'</span><span class="sw" aria-hidden="true"></span></button></div>');
  SHEET_UP=()=>daySheet(d);
  const im=$("#sheet .shimg"),paint=()=>{cv=drawShare(d,burn);im.src=cv.toDataURL("image/jpeg",.85)};paint();shWallBind(paint);
  $("#sheet [data-shb]").addEventListener("click",e=>{burn=!burn;e.currentTarget.setAttribute("aria-checked",burn);try{localStorage.setItem(SHB_K,burn?"1":"0")}catch(err){}SFX.tap();paint()});
  /* saving: a download, which phones put where the gallery finds it; where the browser can't download (iOS), the share sheet's "Save image" */
  shareImgBind(blobOf,name)}
/* any data panel as a picture: what the panel shows, drawn as laid out (texts in their own colours and sizes, the
   charts' SVG with the theme's colours filled in, the dots and pills), on the panel's own colour; keys are left out */
let panelBack=null;
/* shared pictures can be private: weight and waist only as how far they moved (the eye on the share panel and on the
   board, one switch kept in tracktor-p1-boardp) */
const PRIV_BODY=["wt","waist"],PRIV_K=PK+"boardp",privGet=()=>{try{return localStorage.getItem(PRIV_K)==="1"}catch(e){return false}},privSet=v=>{try{localStorage.setItem(PRIV_K,v?"1":"0")}catch(e){}};
const PSHARE=()=>'<button class="mini" data-act="pshare" aria-label="'+T('分享成图片','Share as a picture')+'">'+ICON.share+'</button>';
/* root: what to draw (the open panel, or a card on the page); a button marked data-pshow (a goal, a day in the archive)
   is drawn with what it holds, other buttons are left out */
async function panelCanvas(root,priv){const body=root||$("#sheetBody"),panel=root||body.closest(".panel")||body,O=body.getBoundingClientRect(),W=1080,pad=72,k=(W-2*pad)/O.width;
  const rcs=getComputedStyle(document.documentElement),cv=v=>rcs.getPropertyValue(v).trim();
  const skip=el=>{if(!el)return true;if(priv&&el.closest&&el.closest("[data-priv]"))return true;const b=el.closest('button,.mini,.hwhy,[hidden],.mcur,.mdot,.tip:not(.on)');return b&&!(b.matches("button[data-pshow]")&&!b.closest(".mini,.hwhy,[hidden]"))||!el.getClientRects().length||getComputedStyle(el).visibility==="hidden"};
  const X=x=>pad+(x-O.left)*k,Y=y=>pad+(y-O.top)*k;let bottom=0;const ops=[];
  body.querySelectorAll(".pill,.cycband,i.kd").forEach(e=>{if(skip(e))return;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);ops.push(c=>{c.fillStyle=cs.backgroundColor;c.beginPath();c.roundRect(X(r.left),Y(r.top),r.width*k,r.height*k,(parseFloat(cs.borderTopLeftRadius)||0)*k);c.fill()});bottom=Math.max(bottom,Y(r.bottom))});
  const imgs=[...body.querySelectorAll(".chart svg,.mchart svg,.tchart svg,.ring>svg")].filter(e=>!skip(e)).map(svg=>{const r=svg.getBoundingClientRect(),cl=svg.cloneNode(true);
    cl.setAttribute("width",r.width);cl.setAttribute("height",r.height);const sc=getComputedStyle(svg),col=sc.color,cv=v=>sc.getPropertyValue(v).trim();
    /* what the styles paint (fills and strokes set in css, not in the svg) goes into the copy, which has no stylesheet */
    const os=[svg,...svg.querySelectorAll("*")],cs=[cl,...cl.querySelectorAll("*")];os.forEach((o,i)=>{const q=getComputedStyle(o),c=cs[i];if(!c||!c.style)return;["fill","stroke","stroke-width","stroke-dasharray","stroke-dashoffset","stroke-linecap","opacity","fill-opacity","stroke-opacity"].forEach(k=>{const v=q.getPropertyValue(k);if(v)c.style.setProperty(k,v)})});
    cl.style.transform="none";
    const xml=new XMLSerializer().serializeToString(cl).replace(/var\((--[\w-]+)(?:,([^)]*))?\)/g,(m,a,f)=>cv(a)||(f||"").trim()||"#888").replace(/currentColor/g,col);
    const tf=sc.transform&&sc.transform!=="none"?new DOMMatrix(sc.transform):null,rr=tf?{left:r.left+r.width/2-svg.clientWidth/2,top:r.top+r.height/2-svg.clientHeight/2,width:svg.clientWidth||r.width,height:svg.clientHeight||r.height}:r;
    return new Promise(ok=>{const im=new Image();im.onload=()=>ok({im,r:rr,tf});im.onerror=()=>ok(null);im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(xml)})});
  const got=(await Promise.all(imgs)).filter(Boolean);got.forEach(({im,r,tf})=>{ops.push(c=>{if(tf){const cx=X(r.left+r.width/2),cy=Y(r.top+r.height/2);c.save();c.translate(cx,cy);c.transform(tf.a,tf.b,tf.c,tf.d,0,0);c.drawImage(im,-r.width*k/2,-r.height*k/2,r.width*k,r.height*k);c.restore()}else c.drawImage(im,X(r.left),Y(r.top),r.width*k,r.height*k)});bottom=Math.max(bottom,Y(r.top+r.height))});
  body.querySelectorAll(".mraw").forEach(e=>{if(skip(e))return;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);const bw=parseFloat(cs.borderTopWidth)||0,bc=cs.borderTopColor;ops.push(c=>{c.globalAlpha=+cs.opacity||1;c.fillStyle=cs.backgroundColor;c.beginPath();c.arc(X(r.left+r.width/2),Y(r.top+r.height/2),(r.width/2-bw/2)*k,0,7);c.fill();if(bw){c.lineWidth=bw*k;c.strokeStyle=bc;c.stroke()}c.globalAlpha=1})});
  /* private: what a data-priv element holds is left out and its text (if any) drawn in its place, in its own style */
  if(priv)body.querySelectorAll("[data-priv]").forEach(e=>{const t=e.dataset.priv;if(!t||!e.getClientRects().length)return;const r=e.getBoundingClientRect(),cs=getComputedStyle(e),fs=parseFloat(cs.fontSize)*k;
    ops.push(c=>{c.font=cs.fontStyle+" "+cs.fontWeight+" "+fs+"px "+cs.fontFamily;c.fillStyle=cs.color;c.textBaseline="middle";c.textAlign=cs.textAlign==="center"?"center":"left";c.fillText(t,cs.textAlign==="center"?X(r.left+r.width/2):X(r.left),Y(r.top+r.height/2))});bottom=Math.max(bottom,Y(r.bottom))});
  const tw=document.createTreeWalker(body,NodeFilter.SHOW_TEXT);let n;
  while((n=tw.nextNode())){const t=n.textContent.replace(/\s+/g," ").trim();if(!t||skip(n.parentElement))continue;const rg=document.createRange();rg.selectNodeContents(n);const r=rg.getBoundingClientRect();if(!r.width)continue;
    const cs=getComputedStyle(n.parentElement),fs=parseFloat(cs.fontSize)*k;
    /* the canvas knows neither tabular figures nor (everywhere) letter spacing: the text is spaced out or in to the width it has on the page */
    const ls=parseFloat(cs.letterSpacing)||0,tw0=r.width*k;ops.push(c=>{c.font=cs.fontStyle+" "+cs.fontWeight+" "+fs+"px "+cs.fontFamily;c.fillStyle=cs.color;c.textBaseline="middle";c.textAlign="left";
      const L="letterSpacing" in c,n=[...t].length;if(L){c.letterSpacing=(ls*k)+"px";const w=c.measureText(t).width;if(n>1&&Math.abs(w-tw0)>tw0*.02)c.letterSpacing=(ls*k+(tw0-w)/n)+"px"}
      c.fillText(t,X(r.left),Y(r.top+r.height/2));if(L)c.letterSpacing="0px"});bottom=Math.max(bottom,Y(r.bottom))}
  /* both backgrounds are painted now (the styles read here are gone once the panel is): .alt is the other one */
  const make=on=>{const H=Math.ceil(bottom+pad+40),c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");
  const pcs=getComputedStyle(panel);let bg=pcs.backgroundColor;if(!bg||/rgba\(.*,\s*0\)$/.test(bg)||bg==="transparent")bg=(pcs.backgroundImage.match(/(?:rgba?|color)\([^)]*\)|#[0-9a-f]{3,8}\b/i)||[])[0]||cv("--card")||cv("--bg")||"#fff";
  if(!wallPaint(g,W,H,on)){g.fillStyle=cv("--bg")||"#fff";g.fillRect(0,0,W,H);g.fillStyle=bg;g.fillRect(0,0,W,H)}ops.forEach(f=>f(g));
  g.font="700 26px "+getComputedStyle(document.body).fontFamily;g.fillStyle=root?pcs.color:cv("--muted")||"#888";if(root)g.globalAlpha=.6;g.textAlign="right";g.textBaseline="alphabetic";g.fillText(T("薄g","bG"),W-pad,H-40);g.globalAlpha=1;return c};
  const c=make(shWallOn());if(WALL.u){c.alt=make(!shWallOn());c.alt.alt=c}return c}
async function sharePanel(root,title){const back=root?null:panelBack,src=root||$("#sheetBody"),hasPv=!!src.querySelector("[data-priv]"),
    CVS=[await panelCanvas(root,false),hasPv?await panelCanvas(root,true):null],h=$("#sheet h3"),name=((title||(h&&h.textContent))||"bG").replace(/[\s·/\\]+/g,"-")+"-"+today()+".jpg";
  let cvs=CVS,pv=hasPv&&privGet();const cur=()=>cvs[pv?1:0],blobOf=()=>new Promise(res=>cur().toBlob(res,"image/jpeg",SH_Q));
  openSheet('<div class="sh-h"><h3>'+T('分享图片','Share picture')+'</h3>'+SHWALL()+(hasPv?'<button class="mini bdpriv" type="button" data-shp aria-pressed="'+pv+'" aria-label="'+T('隐私：体重腰围只给变化','Private: weight and waist as changes only')+'">'+EYE_OFF+'</button>':'')+SHGO()+'</div><img class="shimg" alt="">');
  const im=$("#sheet .shimg"),paint=()=>{im.src=cur().toDataURL("image/jpeg",.88)};
  if(hasPv)$("#sheet [data-shp]").addEventListener("click",e=>{pv=!pv;privSet(pv);e.currentTarget.setAttribute("aria-pressed",String(pv));SFX.tap();paint()});
  shWallBind(()=>{cvs=cvs.map(c=>c&&c.alt||c);paint()});
  if(back)SHEET_UP=back;paint();shareImgBind(blobOf,name)}
function blobB64(blob){return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(",")[1]||"");r.onerror=no;r.readAsDataURL(blob)})}
/* the one share key (top right of every share panel, like the panels' own share key): the system share sheet. In the app
   that sheet also offers "Save to photos" (BgNative.share's save entry, which reports back with shareSaved: the tick);
   on iPhone the sheet has its own "Save image"; where a browser can't share files, the picture is downloaded */
/* shared pictures are jpeg: a png of a long picture took seconds to encode on a phone; at this quality the text stays sharp */
const SH_Q=.92;
const SHGO=()=>'<button class="mini" type="button" data-shgo aria-label="'+T('分享','Share')+'">'+ICON.share+'</button>';
let shSavedOn=false;
function nativeShare(data,name,mime){const B=window.Capacitor.Plugins.BgNative;
  if(!shSavedOn){shSavedOn=true;try{B.addListener("shareSaved",e=>{if(e&&e.ok)okTick();else toast(T("存不了，请再试一次","Couldn't save; try again"))})}catch(e){}}
  return B.share({data,name,mime,save:/^image\//.test(mime)?T("存到相册","Save to photos"):""})}
/* the picture to share is made ahead, while the panel sits idle (and again whenever the preview changes), from the
   very canvas the preview was drawn from, so the tap itself only hands it over; a tap before it's ready waits on it
   with a ring of dots turning round the key, and the key takes no more taps until the share sheet is up */
function shareImgBind(blobOf,name){const btn=$("#sheet [data-shgo]"),im=$("#sheet .shimg");let job=null;
  const prep=()=>{const p=(async()=>{const blob=await blobOf();return {blob,b64:IN_APP?await blobB64(blob):null}})();p.catch(()=>{});return p};
  const later=()=>{job=null;(window.requestIdleCallback||(f=>setTimeout(f,300)))(()=>{if(!job&&btn.isConnected)job=prep()},{timeout:1500})};
  if(im)new MutationObserver(later).observe(im,{attributes:true,attributeFilter:["src"]});later();
  btn.addEventListener("click",()=>waitKey(btn,async()=>{SFX.tap();const off=()=>{};
    let r;try{r=await(job||(job=prep()))}catch(e){r=null}
    if(!r||!r.blob){off();toast(T("分享不了，请再试一次","Couldn't share; try again"));return}const blob=r.blob;
    if(IN_APP){try{await nativeShare(r.b64,name,"image/jpeg")}catch(e){toast(T("分享不了，请再试一次","Couldn't share; try again"))}off();return}
    off();const file=new File([blob],name,{type:"image/jpeg"});
    if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]})}catch(e){}return}
    const url=URL.createObjectURL(blob),el=document.createElement("a");el.href=url;el.download=name;document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),1e4);okTick()}))}

/* ---------- progress view ---------- */
const METRICS=[
  {k:"pull",get name(){return mainName()},get unit(){return mainUnit()},c:"var(--pull)",up:1,wide:1,pts:()=>mainSeries(),get dec(){return /km|kg/.test(mainEx().unit)?1:0},rec:"rec:pullups",
    /* the figure is the best single set or effort of the period, and says so */
    head(p){if(!p.length)return null;const m=METRICS[0],b=Math.max(...p.map(q=>q.y)),all=m.pts();return {big:(+b).toFixed(m.dec)+'<small>'+m.unit+'</small><small>'+T('（单组最高）',' (best set)')+'</small>',delta:mainDelta(m,all)}}},
  {k:"wt",why:"wt",name:T("体重","Weight"),unit:"kg",c:"var(--push)",up:0,pts:()=>avg7(wtMerged()),raw:()=>wtMerged(),dec:1,sub:T("7 日均","7-day avg"),per:1,rec:"rec:weight",sync:1},
  {k:"waist",why:"waist",name:T("腰围","Waist"),sub:T("最近","latest"),per:1,unit:"cm",c:"var(--ac-text)",up:0,pts:()=>series("waist"),dec:1,rec:"rec:waist"},
  {k:"sleep",ma:1,flat:3,note:[T("睡得越来越好了","sleeping better and better"),T("请注意提高睡眠质量","look after your sleep")],why:"sleep",sub:T("上次","last night"),name:T("睡眠","Sleep"),unit:T("分","pts"),head:()=>noisyHead("sleep",T("上次","Last")),c:"var(--sleep)",up:1,pts:()=>series("sleep"),dec:0,rec:"sync"},
  {k:"hrv",ma:1,flat:3,note:[T("恢复能力在提升","recovering better"),T("请多休息恢复","rest and recover")],why:"hrv",sub:T("最近","latest"),name:"HRV",unit:"ms",head:()=>noisyHead("hrv"),c:"#38BDF8",up:1,pts:()=>series("hrv"),dec:0,rec:"sync"},
  {k:"rhr",ma:1,flat:2,note:[T("请多休息恢复","rest and recover"),T("心肺体能在加强","heart and fitness improving")],why:"rhr",sub:T("最近","latest"),name:T("静息心率","Resting HR"),unit:"bpm",head:()=>noisyHead("rhr"),c:"var(--bad)",up:0,pts:()=>series("rhr"),dec:0,rec:"sync"},
  /* worked out from the food log and the weight, not logged: each day's deficit (a surplus below zero), drawn as its
     7-day average over the days as dots; the days to the
     weight goal and to the body-fat goal at the last 7 days' average deficit; the body-fat change from that fat loss over the real weight (a change only) */
  {k:"dgap",name:T("热量盈缺","Calorie balance"),unit:"kcal",c:"#FFB020",zero:1,up:1,pts:()=>avg7(gapSeries()),raw:()=>gapSeries(),dec:0,val:l=>gapV(l.y),head:p=>{if(!p.length)return null;const d=gapSeries().filter(q=>q.x>=p[0].x);if(!d.length)return null;const t=d.reduce((a,q)=>a+q.y,0),av=Math.round(t/d.length),pc=Math.round(d.filter(q=>q.y>0).length/d.length*100);return {side:'<div class="big'+(pc>=50?' good':'')+'">'+pc+'<small>%</small></div><span>'+T('的日子在减脂','of days in a deficit')+'</span>',big:gapV(av)+'<small>'+T('kcal/日','kcal/day')+'</small>',delta:'',foot:gapStat(t>=0?T('日均减脂','Fat a day'):T('日均增脂','Fat a day'),arrV(-av/7.7,0,'g'))+gapStat(t>=0?T('总缺口','Total deficit'):T('总盈余','Total surplus'),fmt(Math.abs(Math.round(t)))+'<small>kcal</small>')+gapStat(t>=0?T('总减脂','Total fat'):T('总增脂','Total fat'),arrV(-t/7700,2,'kg'))}},
   /* a finger on a day: its fat, and what was eaten and burned */
   at:(p,a)=>({lab:dayLabel(p.date)+(a?T(' · 7 日均 ',' · 7-day avg ')+fmt(Math.round(a.y)):''),foot:gapStat(p.y>=0?T('减脂','Fat'):T('增脂','Fat'),arrV(-p.y/7.7,0,'g'))+gapStat(T('摄入','Intake'),fmt(Math.round(intakeOf(p.date)||0))+'<small>kcal</small>')+gapStat(T('消耗','Burn'),fmt(Math.round(burnOfDate(p.date)||0))+'<small>kcal</small>')}),delta:()=>{const a=gapAvg7();return a==null?"":'<span class="td" style="color:'+(a>=0?"var(--good)":"var(--bad)")+'">'+T("7 日均 ","7-day avg ")+signK(a)+' '+T('kcal/日','kcal/day')+'</span>'}},
  {k:"prot",why:"prot",name:T("蛋白质","Protein"),unit:"g",c:"var(--sleep)",up:1,pts:()=>protSeries(),dec:0,goal:()=>proteinNeed(today()),goalAt:d=>proteinNeed(d),head:p=>{if(!p.length)return null;const av=Math.round(p.reduce((a,q)=>a+q.y,0)/p.length),g=Math.round(proteinNeed(today())||0),
    /* the share of logged days that reached that day's target (the target follows the weight of the day, or the user's own) */
    ok=p.filter(q=>q.y>=Math.round(proteinNeed(q.date)||0)).length,pc=Math.round(ok/p.length*100);return {side:'<div class="big'+(pc>=50?' good':'')+'">'+pc+'<small>%</small></div><span>'+T('日子里摄入达标','of days on target')+'</span>',big:fmt(av)+'<small>'+T('g/日','g/day')+'</small>',delta:g?'<span class="td">'+T('目标 ','Goal ')+fmt(g)+' g/'+T('日','day')+'</span>':''}}},
  {k:"freq",name:T("训练频率","Training"),unit:"",c:"var(--pull)",plain:1,pts:()=>[]},
  {k:"eta",name:T("到目标体重","To goal weight"),unit:T("日","days"),c:"var(--sleep)",plain:1,pts:()=>[]},
  {k:"bf",name:T("体脂率变化 · 估算","Body-fat change · est."),unit:"%",c:"var(--push)",up:0,pts:()=>bfSeries(),dec:2,all:1,val:l=>arrV(l.y,2)}];
/* one figure of the row under the calorie balance: its name over it */
function gapStat(l,v){return '<div><span>'+l+'</span><b>'+v+'</b></div>'}
/* a change in weight or body fat: an arrow and the size, green going down, red going up (never + or −); unit after */
function arrV(v,dec,u){if(v==null)return '–';const r=+Math.abs(v).toFixed(dec),c=r===0?"":v<0?"var(--good)":"var(--bad)";
  return '<span'+(c?' style="color:'+c+'"':'')+'>'+(r===0?'':'<i class="arw">'+(v<0?'↓':'↑')+'</i>')+r.toFixed(dec)+(u?'<small>'+u+'</small>':'')+'</span>'}
/* a deficit or surplus with no sign: green for a deficit, red for a surplus */
function gapV(v){return '<span style="color:'+(v>=0?'var(--good)':'var(--bad)')+'">'+fmt(Math.abs(Math.round(v)))+'</span>'}
/* a deficit as the gap card writes it: less is −, more (a surplus) is + */
/* day-to-day noisy numbers (sleep, HRV, resting HR): what matters is the trend, so they are drawn as faint dots under a
   moving average over a third of the period shown (MA(range/3), drawn only from the day its window is full), and the change is the average's. From 14 days up the
   change gets a short reading (note[0] when it rises, note[1] when it falls; less than m.flat is flat) */
/* behind the i after a trend's reading: what the number means and what helps, with where it comes from */
/* the i of a panel: always its bottom right corner, away from what a tap does something on */
function INFO_KEY(attr,label){return '<button class="hwhy info" type="button" '+attr+' aria-expanded="false" aria-label="'+label+'">'+ICON.info+'</button>'}
function INFO_FOOT(attr,label){return '<div class="row mfoot"><span class="sp"></span>'+INFO_KEY(attr,label)+'</div>'}
function whyHtml(k){return '<div class="theory" hidden>'+infoHtml("why."+k)+'</div>'}
function maOf(src,w){if(!src.length)return [];const x0=src[0].x;return src.filter(p=>p.x-x0>=w-1).map(p=>{let s=0,n=0;for(const q of src)if(q.x>p.x-w&&q.x<=p.x){s+=q.y;n++}return {date:p.date,x:p.x,y:s/n}})}
function maW(m,days){const src=m.pts();return src.length?Math.max(2,Math.round((days||(dnum(today())-src[0].x+1))/4)):2}
/* the head of their charts: the latest record and its day on the left, the plain average of the period on the right */
function noisyHead(k,lead){const m=METRICS.find(x=>x.k===k),src=m.pts();if(!src.length)return null;const r=recent(src,chartRange);if(!r.length)return null;
  const sp=spanOf(chartRange||dnum(today())-src[0].x+1),l=src[src.length-1],u='<small>'+m.unit+'</small>';
  return {big:'<small class="lead">'+(lead||dayLabel(l.date))+'</small>'+fmt(Math.round(l.y))+u,side:'<div class="big">'+fmt(Math.round(r.reduce((a,q)=>a+q.y,0)/r.length))+u+'</div><span>'+T(sp.zh+'平均',sp.en+' average')+'</span>',delta:maTrend(m,chartRange,1)}}
/* the change is the average line's: its two ends, as they are drawn (it starts later than the days do, so no period is given) */
function maTrend(m,days,note){const src=m.pts();if(src.length<2)return "";const all=maOf(src,maW(m,days)),win=recent(all,days),a=win[0],b=all[all.length-1];if(!a||a===b)return "";
  const nd=days||(dnum(today())-src[0].x+1),d=b.y-a.y,nm=(note?'<i class="kd" style="background:'+m.c+'"></i>':'')+T('均线','Average');
  if(Math.abs(d)<m.flat)return '<span class="td muted">'+nm+T('持平',' flat')+'</span>';
  const good=(d>0)===!!m.up;return '<span class="td" style="color:'+(good?"var(--good)":"var(--bad)")+'">'+nm+' '+Math.round(a.y)+' → '+Math.round(b.y)+' '+m.unit+(note&&nd>=14?'<span class="tdn">'+m.note[d>0?0:1]+'</span>':'')+'</span>'}
function signK(v){return (v>=0?"−":"+")+fmt(Math.abs(Math.round(v)))}
/* every day with a food log: its deficit */
/* one-number tiles (calorie balance, protein, training frequency): the number for the last n days; a tap on it steps
   through the periods the data reaches, and 15 seconds untouched it comes back to the default. A tap elsewhere on the
   tile opens its chart sheet, where there is one */
function avgDays(n,f){const to=ymdAdd(today(),-1),k=[];for(let i=n-1;i>=0;i--){const v=f(ymdAdd(to,-i));if(v!=null)k.push(v)}return k.length?k.reduce((a,b)=>a+b,0)/k.length:null}
/* the share of the logged days in the period (all of them for 0) that ran a deficit, in % */
function gapPctN(n){if(!n){const f=Object.keys(state.diet).sort()[0];n=f?dnum(today())-dnum(f):0;if(n<1)return null}const to=ymdAdd(today(),-1);let a=0,c=0;
  for(let i=0;i<n;i++){const v=dietGapOf(ymdAdd(to,-i));if(v!=null){c++;if(v>0)a++}}return c?Math.round(a/c*100):null}
function gapAvgN(n){if(!n){const f=Object.keys(state.diet).sort()[0];n=f?dnum(today())-dnum(f):0;if(n<1)return null}const a=avgDays(n,dietGapOf);return a==null?null:Math.round(a)}
/* training sessions in the last n days (today included): every finished training day counts one, two in a day two; a
   day's extra practice (on its own, in free practice or added to a session) counts one more when it has over 10 sets done */
function trainDays(){const d=new Set();Object.values(state.sessions).forEach(s=>{if(s&&s.date&&(s.done||s.xs))d.add(s.date)});Object.values(state.dayx||{}).forEach(x=>{if(x&&x.date)d.add(x.date)});return [...d].sort()}
function trainCount(n){const from=ymdAdd(today(),-(n-1)),t=today(),xs={};let c=0;const inR=d=>d&&d>=from&&d<=t,sets=a=>(a||[]).reduce((k,it)=>k+(it.sets||[]).filter(x=>x.d).length,0);
  Object.values(state.sessions).forEach(s=>{if(!s||!inR(s.date))return;if(s.done)c++;if(s.xs)xs[s.date]=(xs[s.date]||0)+sets(s.xs)});
  Object.values(state.dayx||{}).forEach(x=>{if(x&&inR(x.date))xs[x.date]=(xs[x.date]||0)+sets(x.xs)});
  return c+Object.values(xs).filter(v=>v>10).length}
const CYC={
  dgap:{ns:[3,7,14,30,60,90,0],def:7,pct:1,first:()=>Object.keys(state.diet).sort()[0],lab:n=>lastLab(n||daysSince(CYC.dgap.first())),
    /* the period on a line of its own under the name; the daily average, the fat it comes to and (cycChart) the share of
       days in a deficit, all three figures the same size */
    per:1,val:n=>{const a=gapAvgN(n);return a==null?'–':'<small class="lead">'+T('日均','Daily')+'</small><span style="color:'+(a>=0?'var(--good)':'var(--bad)')+'">'+fmt(Math.abs(a))+'</span><small>kcal</small>'},
    sub:n=>{const a=gapAvgN(n);return a==null?'':'<span class="tv">'+arrV(-a/7.7,0,T('g 脂肪/日','g fat/day'))+'</span>'}},
  prot:{ns:[3,7,14,30,60,90],def:7,spark:1,first:()=>Object.keys(state.diet).sort().find(d=>proteinOf(d)!=null),lab:n=>T('过去 '+n+' 日','Last '+n+' days'),
    per:1,val:n=>{const a=avgDays(n,proteinOf);return a==null?'–':'<small class="lead">'+T('日均','Daily')+'</small>'+fmt(Math.round(a))+'<small>g</small>'}},
  freq:{ns:[7,14,30,60,90],def:30,first:()=>trainDays()[0],lab:n=>T('过去 '+n+' 日','Last '+n+' days'),
    per:1,val:n=>{const w=trainCount(n)/n*7;return '<small class="lead">'+T('每周','Weekly')+'</small>'+(+w.toFixed(1))+'<small>'+T('练','sessions')+'</small>'}}};
const cycN={};
/* "all" (0) when the data goes back further than the longest period it fills (53 days of data: 3, 7, 14, 30 and all) */
function cycOk(k,n){const c=CYC[k];if(n===c.ns[0])return true;const f=c.first();if(!f)return false;const span=dnum(today())-dnum(f)+1;return n?span>=n:span>Math.max(...c.ns.filter(x=>x&&x<=span))}
function cycDef(k){const c=CYC[k];let n=c.def;while(n!==c.ns[0]&&!cycOk(k,n))n=c.ns[c.ns.indexOf(n)-1];return n}
function cycCur(k){return k in cycN?cycN[k]:cycDef(k)}
/* a one-number tile's chart: protein each day of the period shown with the target as a dashed rule; the calorie balance
   as its 7-day average */
function cycChart(m,n){const c=CYC[m.k];
  /* the calorie balance: instead of a line, how much of the period was spent in a deficit */
  if(c.pct){const p=gapPctN(n);return p==null?'':'<span class="tchart tpct" data-act="metric" data-k="'+m.k+'" role="button" tabindex="0" aria-label="'+T('打开图表','Open the chart')+'"><span class="tv'+(p>=50?' good':'')+'">'+p+'<small>'+T('% 时间在减脂','% of days in a deficit')+'</small></span></span>'}
  if(!c.spark)return '';const t=dnum(today()),pts=m.pts().filter(p=>!n||p.x>=t-n);if(pts.length<2)return '';
  const g=m.goal?m.goal():null,ys=pts.map(p=>p.y).concat(g>0?[g]:[]),lo=Math.min(...ys),hi=Math.max(...ys),W=150,H=44,pad=4,gy=g>0?pad+(1-(g-lo)/((hi-lo)||1))*(H-2*pad):null;
  let svg=lineSvg(pts,W,H,m.c,"spark",pad,[lo,hi],0,!!m.raw);if(gy!=null)svg=svg.replace('</svg>','<path d="M0 '+gy.toFixed(1)+'H'+W+'" stroke="var(--muted)" stroke-width="1.2" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/></svg>');
  return '<span class="tchart" data-act="metric" data-k="'+m.k+'" role="button" tabindex="0" aria-label="'+T('打开图表','Open the chart')+'">'+svg+'</span>'}
/* each number's icon in front of its label, in the label's grey (line icons like the rest of the app; no colour code) */
const MI_P={pull:'<path d="M3 4h18"/><path d="M8 4v3l2.5 3M16 4v3l-2.5 3"/><circle cx="12" cy="9.5" r="1.8"/><path d="M12 11.5v5M9.5 21l2.5-4.5 2.5 4.5"/>',
  wt:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 10.5a5 5 0 0 1 7 0"/><path d="M12 10.5l1.3-1.8"/>',
  waist:'<circle cx="10" cy="12" r="6"/><circle cx="10" cy="12" r="1.6"/><path d="M10 18h10v-3"/>',
  sleep:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  hrv:'<path d="M3 12h4l2.5-6 5 12 2.5-6h4"/>',
  rhr:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
  dgap:'<path d="M12 22a7 7 0 0 0 7-7c0-4-3-6.5-4-9.5-1.5 2-2 3.5-2 5-1.5-1-2.5-3-2.5-5.5C7 7 5 10.5 5 15a7 7 0 0 0 7 7z"/>',
  prot:'<path d="M12 3c3.6 0 6.5 5.6 6.5 10.2a6.5 6.5 0 0 1-13 0C5.5 8.6 8.4 3 12 3z"/>',
  freq:GLYPH.db(),
  fat:'<path d="M12 3s6.5 6.8 6.5 11.3a6.5 6.5 0 0 1-13 0C5.5 9.8 12 3 12 3z"/><path d="M9 14.5a3 3 0 0 0 3 3"/>',
  pct:'<path d="M18 6L6 18"/><circle cx="7.5" cy="7.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/>',
  fatpct:'<path d="M12 2.5s7 7.2 7 12a7 7 0 0 1-14 0c0-4.8 7-12 7-12z"/><path d="M14.4 11.6l-4.8 6.3"/><circle cx="9.9" cy="12.4" r="1"/><circle cx="14.1" cy="17.1" r="1"/>',
  wtfat:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8.5 9a5 5 0 0 1 7 0"/><path d="M12 11.8s2.3 2.4 2.3 4a2.3 2.3 0 0 1-4.6 0c0-1.6 2.3-4 2.3-4z"/>'};
function mIco(k,c){const p=MI_P[k];return p?'<i class="mi" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg></i>':'<i style="background:'+c+'"></i>'}
function cycHead(m){const c=CYC[m.k],n=cycCur(m.k);return '<span class="tl">'+mIco(m.k,m.c)+m.name+(c.per?'</span><span class="tper">'+c.lab(n):' · '+c.lab(n))+'</span><span class="tv">'+c.val(n)+'</span>'+(c.sub?c.sub(n):'')}
function cycStep(k){const c=CYC[k];let i=c.ns.indexOf(cycCur(k));do i=(i+1)%c.ns.length;while(!cycOk(k,c.ns[i]));cycN[k]=c.ns[i];
  const put=()=>{const m=METRICS.find(x=>x.k===k),h=$('.tile[data-k="'+k+'"] .dgh');if(!h)return;h.innerHTML=cycHead(m);const ch=h.parentNode.querySelector('.tchart'),nw=cycChart(m,cycCur(k));if(ch)ch.outerHTML=nw||'';else if(nw)h.insertAdjacentHTML('afterend',nw)};put();
  if(cycN[k]===cycDef(k))delete cycN[k]}
function protSeries(){return Object.keys(state.diet).sort().filter(d=>d<today()).map(d=>{const v=proteinOf(d);return v==null?null:{date:d,x:dnum(d),y:Math.round(v)}}).filter(Boolean)}
function gapSeries(){return Object.keys(state.diet).sort().filter(d=>d<today()).map(d=>{const g=dietGapOf(d);return g==null?null:{date:d,x:dnum(d),y:Math.round(g)}}).filter(Boolean)}
/* the countdown tile, two estimates on two grounds: days to the goal weight from the weight's own trend (a straight line
   fitted to the 7-day average weight of the last etaN days, 14 by default, 3/7/14/28/60/90 or all (0) in the sheet; the scale also carries water, glycogen and muscle, so the calorie
   gap can't stand in for it), and days to the fat-loss goal (settings.fat, kg) from the average calorie deficit of the same
   days to yesterday (7700 kcal a kg; the fat lost so far is the all-time calorie gap, as on the goal ring). A tap opens
   both as charts with a short why */
let etaN=14;const ETA_NS=[3,7,14,28,60,90,0];
/* how far back the data goes (weight or food, whichever is longer): 60/90 only when it reaches them, "all" when it goes
   back further than the longest period it fills; 0 stands for all of it */
function etaSpan(){const t=dnum(today()),w=wtMerged(),f=Object.keys(state.diet).sort()[0];return Math.max(w.length?t-w[0].x+1:0,f?t-dnum(f):0)}
const etaDaysOf=n=>n||Math.max(1,etaSpan());
function etaOk(n){const sp=etaSpan();if(n<=14)return true;return n?sp>=n:sp>Math.max(...ETA_NS.filter(x=>x&&x<=sp))}
function etaStep(){let i=ETA_NS.indexOf(etaN);do i=(i+1)%ETA_NS.length;while(!etaOk(ETA_NS[i]));etaN=ETA_NS[i]}
function gap7(n){n=n||7;const d=ymdAdd(today(),-1),k=[];for(let i=0;i<n;i++){const g=dietGapOf(ymdAdd(d,-i));if(g!=null)k.push(g)}return k.length?k.reduce((a,b)=>a+b,0)/k.length:null}
function wtTrend(nd){const t=dnum(today()),pts=avg7(wtMerged()).filter(q=>q.x>t-nd);if(pts.length<2||pts[pts.length-1].x-pts[0].x<Math.max(1,Math.floor(nd/2)))return null;
  const n=pts.length,mx=pts.reduce((a,q)=>a+q.x,0)/n,my=pts.reduce((a,q)=>a+q.y,0)/n;let sxy=0,sxx=0;for(const q of pts){sxy+=(q.x-mx)*(q.y-my);sxx+=(q.x-mx)**2}
  const k=sxx?sxy/sxx:0;return {pts,k,at:x=>my+k*(x-mx)}}
function etaNow(n){const w=+state.settings.w;if(!(w>0))return null;const tr=wtTrend(n);if(!tr)return null;const now=tr.at(tr.pts[tr.pts.length-1].x);
  if(now<=w)return 0;return tr.k<0?Math.ceil((now-w)/-tr.k):null}
function fatLost(){const g=gapAllTime();return g?g.s/7700:0}
function etaFat(n){const t=+state.settings.fat;if(!(t>0))return null;const left=t-fatLost();if(left<=0)return 0;const g=gap7(n);return g>0?Math.ceil(left*7700/g):null}
/* a countdown longer than a year says only that: past it the line it's drawn on means nothing */
const etaDays=n=>n>365?'365+':fmt(n);
function etaHtml(m){const row=(n,c,lab)=>'<span class="etar"><b class="tv">'+(n==null?'–':etaDays(n)+'<small>'+T('日','d')+'</small>')+'</b><small>'+lab+'</small></span>';
  return '<span class="tl">'+mIco("wtfat")+T('估算','Estimate')+'</span>'+row(etaNow(14),m.c,T('后达成体重目标','to the weight goal'))+row(etaFat(14),"var(--push)",T('后达成减脂目标','to the fat-loss goal'))}
/* a chart of the estimates: one line, or two on one time axis with a y axis each (the first on the left, the second on the
   right, a dot in the line's colour beside its name). a line: {p points, c colour, avg smooth, fm its figures, name, priv}.
   The days left stand beside the big figure; nothing is drawn past yesterday */
function estChart(L){const W=340,H=150,pad=14,all=[].concat(...L.map(l=>l.p)),x0=Math.min(...all.map(q=>q.x)),x1=Math.max(...all.map(q=>q.x)),at=x=>all.find(q=>q.x===x).date;
  const Y=(l,v)=>{const y=l.p.map(q=>q.y),lo=Math.min(...y),hi=Math.max(...y);return hi===lo?H/2:pad+(1-(v-lo)/(hi-lo))*(H-2*pad)};
  const tick=(l,k)=>{const y=l.p.map(q=>q.y);return [...new Set([Math.max(...y),Math.min(...y)])].map(v=>'<span class="mtick'+(k?' r':'')+'"'+(l.priv?' data-priv=""':'')+' style="top:'+(Y(l,v)/H*100).toFixed(2)+'%"><b>'+l.fm(v)+'</b></span>').join("")};
  return (L.length>1?'<div class="axn">'+L.map(l=>'<span><i style="background:'+l.c+'"></i>'+l.name+'</span>').join("")+'</div>':'')
    +'<div class="chart mchart bare est'+(L.length>1?' two':'')+'" role="img" aria-label="'+T('走势','Trend')+'">'+L.map(tick).join("")+'<svg aria-hidden="true" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none">'
    +L.map(l=>'<path d="'+(l.avg?smoothPath:stepPath)(l.p.map(q=>[(q.x-x0)/((x1-x0)||1)*W,Y(l,q.y)]))+'" fill="none" style="stroke:'+l.c+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>').join("")+'</svg></div>'
    +'<div class="u-f12 u-w6 u-mt4 row muted"><span>'+dayLabel(at(x0))+'</span><span class="sp"></span><span>'+dayLabel(at(x1))+'</span></div>'}
/* the estimates in one panel, opened from both tiles and from the fat-loss ring: weight, then fat and body fat in one
   chart, with how far each has moved over the period and, where there is a goal, the days left to it at that period's pace.
   It fits the screen without scrolling (the charts' height follows the screen's, css .est). Body fat is a change only. etaN is the one period for all of it; each head steps it */
function etaSheet(){const s=state.settings,w=+s.w,ft=+s.fat,nd=etaDaysOf(etaN),t0=dnum(today())-nd,tr=wtTrend(nd),g=gap7(nd),A=fatSeries(),B=bfSeries(),since=(P,p)=>{const i=P.indexOf(p[0]);return p[p.length-1].y-(i>0?P[i-1].y:P===A?0:p[0].y)};
  const a=A.filter(q=>q.x>=t0),b=B.filter(q=>q.x>=t0),none='<p class="empty">'+T('这段时间的记录还不够','Not enough records in this period')+'</p>';
  const per=lastLab(etaN||nd),head=(name,big,sub,goal,n)=>'<div class="mhead'+(goal?' hasside':'')+'" data-act="etan" role="button" tabindex="0" aria-label="'+T('换估算用的天数','Change the period')+'">'
    +(goal?'<div class="mside"><div class="big">'+(n==null?'–':etaDays(n))+'<small>'+T(' 日',' days')+'</small></div><span>'+T('后达成目标','to the goal')+'</span></div>':'')
    +'<p class="eyebrow">'+name+' · '+per+'</p><div class="big">'+big+'</div>'+(sub?'<span class="td muted">'+sub+'</span>':'')+'</div>';
  const P=tr&&tr.pts,sg=v=>arrV(v,2),L=[];
  const s1=head(T('体重','Weight'),P?arrV(P[P.length-1].y-P[0].y,1,'kg'):'–',tr?arrV(tr.k*7,2)+T(' kg/周',' kg/week'):'',w>0,etaNow(nd))
    +(P?estChart([{p:P,c:"var(--sleep)",avg:1,fm:v=>v.toFixed(1),priv:1}]):none);
  if(a.length>1)L.push({p:a,c:"var(--good)",fm:sg,name:T('脂肪 kg','Fat kg')});
  if(b.length>1)L.push({p:b,c:"var(--pull)",avg:1,fm:sg,name:T('体脂率 ','Body fat ')+arrV(since(B,b),2,'%')});
  const s2=head(T('脂肪','Fat'),a.length>1?arrV(since(A,a),2,'kg'):'–',g==null?'':T('日均缺口 ','Average deficit ')+gapV(g)+' kcal',ft>0,etaFat(nd))+(L.length?estChart(L):none);
  panelBack=etaSheet;openSheet('<div class="sh-h"><h3>'+T('估算','Estimate')+'</h3>'+PSHARE()+'</div>'+s1+'<div class="msec"></div>'+s2
    +'<div class="row mfoot"><span class="sp"></span>'+GSET()+INFO_KEY('data-act="theory"',T('依据','The reasoning'))+'</div>'
    +'<div class="theory" hidden>'+infoHtml("eta")+'</div>')}
/* the fat-loss tile, both estimates: fat lost from the all-time calorie gap (7700 kcal a kg, as on the goal ring) and the
   body-fat change from the weight */
/* the fat lost since the first food log, in kg below zero */
function fatSeries(){const ks=Object.keys(state.diet).sort(),out=[];if(!ks.length)return out;let c=0;for(let d=ks[0];d<today();d=ymdAdd(d,1)){const g=dietGapOf(d);if(g!=null)c+=g;out.push({date:d,x:dnum(d),y:-c/7700})}return out}
function bfHtml(m){const row=(v,c,u,lab)=>'<span class="etar"><b class="tv">'+arrV(v,2,u)+'<small>'+lab+'</small></b></span>';
  const gap=gapAllTime(),bf=bfSeries();
  return '<span class="tl">'+mIco("fatpct")+T('减脂 · 估算','Fat loss · est.')+'</span>'+row(gap?-gap.s/7700:null,"var(--good)","kg",T('脂肪','fat'))+row(bf.length>1?bf[bf.length-1].y:null,m.c,"%",T('体脂率','Body fat'))}
/* body fat: only its change, never a level (nobody knows theirs). From the first food log: fat then (a Deurenberg guess,
   only to scale the change) less the fat lost since (the calorie gap, 7700 kcal a kg), over the real 7-day weight that day */
/* the fat-loss goal in kilograms of fat or in points of body fat, one into the other: from the same starting point as
   bfSeries (the 7-day weight on the first food log, its fat a Deurenberg guess), losing x kg of fat takes weight and fat
   down together. null when there's no weight to start from */
function bfBase(){const ks=Object.keys(state.diet).sort(),wt=avg7(wtMerged());if(!wt.length)return null;const x0=ks.length?dnum(ks[0]):Infinity,f=wt.find(q=>q.x>=x0)||wt[wt.length-1];
  const p=profile(),h=(p.h||H_FALLBACK)/100,sx=p.sex==="m"?1:p.sex==="f"?0:.5;return {w:f.y,fat:f.y*Math.min(45,Math.max(5,1.2*f.y/(h*h)+.23*ageAtDate(f.date)-10.8*sx-5.4))/100}}
function fatPctOf(kg){const b=bfBase();if(!b||!(kg>0)||kg>=b.fat)return null;return (b.fat/b.w-(b.fat-kg)/(b.w-kg))*100}
function fatKgOf(pct){const b=bfBase();if(!b||!(pct>0))return null;const r=b.fat/b.w-pct/100;if(r<=0)return null;return (b.fat-r*b.w)/(1-r)}
function bfSeries(){const ks=Object.keys(state.diet).sort();if(!ks.length)return [];const x0=dnum(ks[0]),wt=avg7(wtMerged()).filter(q=>q.x>=x0);if(!wt.length)return [];
  const p=profile(),h=(p.h||H_FALLBACK)/100,sx=p.sex==="m"?1:p.sex==="f"?0:.5,f=wt[0];
  const fat0=f.y*Math.min(45,Math.max(5,1.2*f.y/(h*h)+.23*ageAtDate(f.date)-10.8*sx-5.4))/100,last=ymdAdd(today(),-1);
  let d=ks[0],cum=0;return wt.map(q=>{while(d<q.date&&d<=last){const g=dietGapOf(d);if(g!=null)cum+=g;d=ymdAdd(d,1)}
    return {date:q.date,x:q.x,y:((fat0-cum/7700)/q.y-fat0/f.y)*100}})}
/* a raw daily series (one number a day) is drawn as steps: flat across each point's day, changing halfway to the next
   point; a moving average (7-day weight, MA of sleep/HRV/resting HR, what is computed from them) is a smooth curve
   (monotone cubic, never overshooting) */
function smoothPath(P){if(!P.length)return "";let d="M"+P[0][0].toFixed(1)+" "+P[0][1].toFixed(1);if(P.length<2)return d;
  const n=P.length,s=[],t=new Array(n).fill(0);for(let i=0;i<n-1;i++){const h=P[i+1][0]-P[i][0];s.push(h?(P[i+1][1]-P[i][1])/h:0)}
  t[0]=s[0];t[n-1]=s[n-2];for(let i=1;i<n-1;i++)t[i]=s[i-1]*s[i]<=0?0:3*(s[i-1]+s[i])/((2*s[i]+s[i-1])/s[i-1]+(s[i]+2*s[i-1])/s[i]);
  for(let i=0;i<n-1;i++){const h=(P[i+1][0]-P[i][0])/3;d+="C"+(P[i][0]+h).toFixed(1)+" "+(P[i][1]+t[i]*h).toFixed(1)+" "+(P[i+1][0]-h).toFixed(1)+" "+(P[i+1][1]-t[i+1]*h).toFixed(1)+" "+P[i+1][0].toFixed(1)+" "+P[i+1][1].toFixed(1)}
  return d}
/* a polyline with its corners rounded (radius r, less where a side is short: a small step becomes a soft S) */
function roundPoly(Q,r){const f=v=>v.toFixed(1);if(!Q.length)return "";let d="M"+f(Q[0][0])+" "+f(Q[0][1]);
  for(let i=1;i<Q.length-1;i++){const [ax,ay]=Q[i-1],[bx,by]=Q[i],[cx,cy]=Q[i+1],l1=Math.hypot(bx-ax,by-ay),l2=Math.hypot(cx-bx,cy-by),k=Math.min(r,l1/2,l2/2);
    if(k<.3){d+="L"+f(bx)+" "+f(by);continue}d+="L"+f(bx+(ax-bx)/l1*k)+" "+f(by+(ay-by)/l1*k)+"Q"+f(bx)+" "+f(by)+" "+f(bx+(cx-bx)/l2*k)+" "+f(by+(cy-by)/l2*k)}
  if(Q.length>1)d+="L"+f(Q[Q.length-1][0])+" "+f(Q[Q.length-1][1]);return d}
/* one number a day: flat across each day, changing halfway to the next, the turns rounded */
function stepPath(P){if(!P.length)return "";const Q=[P[0]];for(let i=1;i<P.length;i++){const m=(P[i-1][0]+P[i][0])/2;Q.push([m,P[i-1][1]],[m,P[i][1]])}Q.push(P[P.length-1]);return roundPoly(Q,6)}
let GID=0;
/* zero: a balance around 0 (the calorie balance): green above the dashed zero line, red below, and the area between the
   line and zero shading from green at the top through nothing at zero to red at the bottom */
/* the dashed target line drawn into a chart's svg, in the same coordinates as its line */
function goalOn(svg,gl,W,H,pad,lo,hi,x0,x1){if(gl.length<2)return svg;const sp=(hi-lo)||1,P=gl.map(([x,v])=>[(x1===x0?W/2:(x-x0)/(x1-x0)*W),pad+(1-(v-lo)/sp)*(H-2*pad)]);
  return svg.replace(/<\/svg>$/,'<path d="'+stepPath(P)+'" fill="none" stroke="var(--muted)" stroke-width="1.2" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/></svg>')}
function lineSvg(pts,W,H,col,cls,pad,rng,xr,avg,zero){pad=pad||4;if(pts.length<2)return '<svg class="'+cls+'" aria-hidden="true" viewBox="0 0 '+W+' '+H+'"></svg>';
  /* a tile's small line takes --spark (one ink for every tile), else the metric's colour; no dot at the end of any line */
  if(cls==="spark")col="var(--spark,"+col+")";
  const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y),x0=xr?xr[0]:Math.min(...xs),x1=xr?xr[1]:Math.max(...xs),lo=rng?rng[0]:Math.min(...ys),hi=rng?rng[1]:Math.max(...ys),sp=(hi-lo)||1;
  const P=pts.map(p=>[(x1===x0?W/2:(p.x-x0)/(x1-x0)*W),hi===lo?H/2:pad+(1-(p.y-lo)/sp)*(H-2*pad)]);const id="g"+(++GID),line=(avg?smoothPath:stepPath)(P),last=P[P.length-1];
  if(zero){const zy=pad+(1-(0-lo)/sp)*(H-2*pad),t=pad,b=H-pad,o=Math.max(0,Math.min(1,(zy-t)/((b-t)||1))).toFixed(4),f=v=>v.toFixed(1),G="var(--good)",R="var(--bad)";
    /* the shading is strongest at the zero line and fades out toward where the line reaches furthest (up in green, down in red) */
    const ly=P.map(q=>q[1]),gt=Math.min(zy-1,...ly),gb=Math.max(zy+1,...ly),go=((zy-gt)/(gb-gt)).toFixed(4);
    return '<svg class="'+cls+'" aria-hidden="true" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none"><defs>'
            +'<linearGradient id="'+id+'f" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="'+f(gt)+'" y2="'+f(gb)+'"><stop offset="0" style="stop-color:'+G+';stop-opacity:0"/><stop offset="'+go+'" style="stop-color:'+G+';stop-opacity:.51"/><stop offset="'+go+'" style="stop-color:'+R+';stop-opacity:.51"/><stop offset="1" style="stop-color:'+R+';stop-opacity:0"/></linearGradient></defs>'
      +'<path d="M0 '+f(zy)+'H'+W+'" stroke="var(--muted)" stroke-width="1.2" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>'
      +'<path d="'+line+'L'+f(last[0])+' '+f(zy)+'L'+f(P[0][0])+' '+f(zy)+'Z" fill="url(#'+id+'f)"/><path d="'+line+'" fill="none" stroke="'+col+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>'
      +'</svg>'}
  return '<svg class="'+cls+'" aria-hidden="true" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none"><defs><linearGradient id="'+id+'" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:'+col+';stop-opacity:.28"/><stop offset="1" style="stop-color:'+col+';stop-opacity:0"/></linearGradient></defs>'
    +'<path d="'+line+'L'+last[0].toFixed(1)+' '+H+'L'+P[0][0].toFixed(1)+' '+H+'Z" fill="url(#'+id+')"/><path d="'+line+'" fill="none" stroke="'+col+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>'
    +'</svg>'}
function recent(pts,days){const t=dnum(today());return days?pts.filter(p=>p.x>t-days):pts}
/* the change over the period shown: the latest value against the first one inside the same window the chart draws
   (recent()), so the arrow always agrees with the line */
/* bare: the period is said elsewhere (a tile's "last 30 days" line), so only the change */
/* under the main move's best set: where the period's line starts and where it is now, then all the reps in it, the same as on the card */
function mainDelta(m,all){const w=recent(all,chartRange),a=w[0],b=w[w.length-1],S=mainStats(chartRange),d=a&&a!==b?b.y-a.y:0,f=v=>(+v).toFixed(m.dec),up=d>=(m.dec?.05:.5),dn=-d>=(m.dec?.05:.5);
  const way=up||dn?(up?'↑ ':'↓ ')+T(f(a.y)+' 到 '+f(b.y)+' ',f(a.y)+' to '+f(b.y)+' ')+m.unit:'',tot=S.total?T('共 '+fmt(S.total)+' '+m.unit,fmt(S.total)+' '+m.unit+' in all'):'';
  return '<span class="td '+(up?'u-c-good':dn?'u-c-bad':'muted')+'">'+[way,tot].filter(Boolean).join(' · ')+'</span>'}
function deltaOf(m,pts,days,bare){days=days==null?30:days;if(pts.length<2)return "";const win=recent(pts,days),last=pts[pts.length-1],ref=win.length?win[0]:null;
  if(!ref||ref===last)return "";
  const sp=spanOf(days||dnum(today())-pts[0].x+1),span=T(sp.zh,sp.en);
  const d=last.y-ref.y;if(Math.abs(d)<(m.dec?.05:.5))return '<span class="td muted">'+(bare?T('持平','Flat'):span+T(' 持平',' flat'))+'</span>';
  const good=(d>0)===!!m.up;return '<span class="td" style="color:'+(good?"var(--good)":"var(--bad)")+'">'+(d>0?"↑ ":"↓ ")+Math.abs(d).toFixed(m.dec)+' '+m.unit+(bare?'':' · '+span)+'</span>'}
/* the words under a ring: a tap steps through what they show (waist: now, change, waist-to-height; weight: now,
   change, BMI; fat: kilograms lost, points of body fat), remembered per goal in PK+"gview"; sharing draws what shows */
/* an eye shut: the board's privacy switch (js/board.js) */
const EYE_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c5 0 9 4.5 10 7a12.6 12.6 0 0 1-3.2 4.2M6.6 6.6C4.4 8 2.8 10.2 2 12c1 2.5 5 7 10 7a9.6 9.6 0 0 0 4.6-1.2"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
let goalView={};try{goalView=JSON.parse(localStorage.getItem(PK+"gview")||"{}")||{}}catch(e){}
function goalStep(b){let vs;try{vs=JSON.parse(b.dataset.gvs||"[]")}catch(e){return}if(vs.length<2)return;const k=b.dataset.gk,i=((goalView[k]||0)+1)%vs.length;
  goalView[k]=i;try{localStorage.setItem(PK+"gview",JSON.stringify(goalView))}catch(e){}SFX.tap();
  const w=b.querySelector(".gtx");if(!w)return;w.querySelector(".gn").textContent=vs[i][0];w.querySelector(".gv").innerHTML=vs[i][1];
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches)w.animate([{opacity:0,transform:"translateY(4px)"},{opacity:1,transform:"none"}],{duration:200,easing:"cubic-bezier(.22,1,.36,1)"})}
/* the average daily deficit over the last 7 days with a food log (yesterday back; null with none logged) */
function gapAvg7(){const to=ymdAdd(today(),-1),k=[];for(let i=6;i>=0;i--){const g=dietGapOf(ymdAdd(to,-i));if(g!=null)k.push(g)}
  return k.length?Math.round(k.reduce((a,b)=>a+b,0)/k.length):null}
function goalsHtml(){const st=state.settings,gap=gapAllTime();
  const pu=pullSeries(),wt=avg7(wtMerged()),wz=series("waist");
  const G=[{k:mainEx().id==="pullup"?"pullups":"main:"+mainEx().id,rec:"pullups",n:mainName().replace(/^标准/,"").replace(/^Strict /,""),c:"var(--pull)",cur:pu.length?pu[pu.length-1].y:null,start:0,tg:+st.p||null,u:mainUnit()},
    {k:"waist",rec:"waist",n:T("腰围","Waist"),c:"var(--ac)",cur:wz.length?wz[wz.length-1].y:null,start:wz.length?wz[0].y:null,tg:+st.z||null,u:"cm"},
    {k:"weight",rec:"weight",n:T("体重","Weight"),c:"var(--sleep)",cur:wt.length?+wt[wt.length-1].y.toFixed(1):null,start:wt.length?wt[0].y:null,tg:+st.w||null,u:"kg"},
    /* the fat goal shows as kilograms of fat or as points of body fat (settings.fatv, picked with the goal) */
    st.fatv==="pct"?(()=>{const b=bfSeries(),tp=+st.fat?fatPctOf(+st.fat):null;return {k:"fat",n:T("体脂率","Body fat"),c:"#FFB020",cur:b.length>1?+(-b[b.length-1].y).toFixed(2):null,start:0,tg:tp?+tp.toFixed(2):null,u:"%",show:b.length>1?arrV(b[b.length-1].y,2,"%"):"–"}})()
    :{k:"fat",n:T("减脂","Fat loss"),c:"#FFB020",cur:gap?+(gap.s/7700).toFixed(2):null,start:0,tg:+st.fat||null,u:"kg",show:gap?arrV(-gap.s/7700,2,"kg"):"–"}];
  const hm=(+st.h||0)/100;
  /* a goal with no target isn't a goal: its ring is left out */
  const GS=G.filter(g=>g.tg);[st.p,st.z,st.w,(st.fatv||"")+st.fat].forEach((v,i)=>G[i].raw=String(v));
  /* what each ring's words can show, in tap order: [name, value] */
  const chg=g=>g.cur!=null&&g.start!=null?(Math.abs(g.cur-g.start)<.05?T('持平','Flat'):(g.cur<g.start?'↓':'↑')+Math.abs(g.cur-g.start).toFixed(1)+' '+g.u):"–",
    now=g=>g.cur==null?"–":g.cur+" "+g.u;
  const b=bfSeries(),fkg=gap?arrV(-gap.s/7700,2,"kg"):"–",fpc=b.length>1?arrV(b[b.length-1].y,2,"%"):"–";
  G[0].vs=[[G[0].n,now(G[0])]];
  G[1].vs=[[G[1].n,now(G[1])],[G[1].n,chg(G[1])]].concat(hm&&G[1].cur!=null?[[T("腰高比","WHtR"),(G[1].cur/(hm*100)).toFixed(2)]]:[]);
  G[2].vs=[[G[2].n,now(G[2])],[G[2].n,chg(G[2])]].concat(hm&&G[2].cur!=null?[["BMI",(G[2].cur/hm/hm).toFixed(1)]]:[]);
  G[3].vs=st.fatv==="pct"?[[T("体脂率","Body fat"),fpc],[T("减脂","Fat loss"),fkg]]:[[T("减脂","Fat loss"),fkg],[T("体脂率","Body fat"),fpc]];
  return '<section class="'+(GS.length?'dark ':'card ')+'goalcard"><div class="row ghead"><p class="eyebrow sp">'+T('目标','Goals')+'</p>'+(GS.length?'<button class="gshare" type="button" data-act="cshare" aria-label="'+T('分享成图片','Share as a picture')+'">'+ICON.share+'</button>':'')+'</div>'+(GS.length?'<div class="goals4" style="grid-template-columns:repeat('+GS.length+',minmax(0,1fr))">':'<div class="u-gc1 goals4"><button data-act="goal" class="mini gnone" type="button" aria-label="'+T('设目标','Set goals')+'">'+ICON.plus+'</button>')+GS.map(g=>{
    const pct=g.tg&&g.cur!=null&&g.start!=null&&g.start!==g.tg?Math.max(0,Math.min(9.99,(g.cur-g.start)/(g.tg-g.start))):0;
    /* past the goal the figure goes on (110%, 200%; 999% at most, three digits fit the ring), the ring itself stays full */
    if(g.tg&&g.cur!=null){milestone(g.k,pct*100,g.n,{cur:g.cur,start:g.start,tg:g.tg,u:g.u,raw:g.raw});if(typeof goalSeen==="function")goalSeen(g,pct>=1)}
    const vi=Math.min(goalView[g.k]||0,g.vs.length-1),v=g.vs[vi];
    return '<button data-pshow data-act="goal" data-gk="'+g.k+'" data-gvs="'+esc(JSON.stringify(g.vs))+'"'+(g.rec?' data-rec="'+g.rec+'"':'')+'><span class="ring">'+ringSvg(66,7,pct,g.c,"var(--track)")+'<span class="rl"><b class="u-f15 u-w8 n">'+(g.tg?Math.round(pct*100)+"%":"–")+'</b></span></span>'
      +'<span class="gtx"><span class="gn">'+v[0]+'</span><br><span class="gv n">'+v[1]+'</span></span></button>'}).join("")+'</div></section>'}
/* tiles: long-press one to edit (drag to reorder, − to close; the floating + brings closed ones back, ✓ finishes).
   settings.tiles = {order:[k…], hidden:[k…]}; a COROS item switched off in sync settings stays hidden too. */
let tileEdit=false,tileSnap=null;
/* Android's back while arranging (here or a page's cards): put back what was there when arranging began and stop */
function editCancel(){if(tileEdit){state.settings.tiles=JSON.parse(tileSnap);if(!state.settings.tiles)delete state.settings.tiles;lsSave();tileEdit=false;SFX.tap();progDraw();return true}
  if(arrEdit){const id=arrEdit,c=JSON.parse(arrSnap);if(c)state.settings[ARR[id].key]=c;else delete state.settings[ARR[id].key];lsSave();arrEdit=null;SFX.tap();arrDraw(id);return true}return false}
function tileCfg(){const t=state.settings.tiles||{};return {order:t.order||[],hidden:t.hidden||[]}}
function tileList(){const c=tileCfg(),off=k=>{const s=state.settings.sync;return s&&s[{sleep:"sleep",hrv:"hrv",rhr:"rhr"}[k]]===false};
  const pos=k=>{const i=c.order.indexOf(k);return i<0?100+METRICS.findIndex(m=>m.k===k):i};
  const all=METRICS.filter(m=>!off(m.k)).slice().sort((a,b)=>pos(a.k)-pos(b.k));
  return {shown:all.filter(m=>!c.hidden.includes(m.k)),hidden:all.filter(m=>c.hidden.includes(m.k))}}
function renderProgView(){const v=$("#v-prog"),{shown,hidden}=tileList();
  const tiles=shown.map(m=>{if(m.k==="pull")return '<div class="tile wide tstack" data-k="pull">'+mainCardHtml()+(tileEdit?GRIP+'<span class="tx" data-act="thide" data-k="pull" role="button" aria-label="'+T('关掉','Close')+'">'+DOCK_MINUS+'</span>':'')+'</div>';if(m.k==="bf")return '<button class="tile plain eta" data-act="bfs" data-k="bf">'+bfHtml(m)+(tileEdit?GRIP+'<span class="tx" data-act="thide" data-k="bf" role="button" aria-label="'+T('关掉','Close')+'">'+DOCK_MINUS+'</span>':'')+'</button>';if(m.k==="eta")return '<button class="tile plain eta" data-act="eta" data-k="eta">'+etaHtml(m)+(tileEdit?GRIP+'<span class="tx" data-act="thide" data-k="eta" role="button" aria-label="'+T('关掉','Close')+'">'+DOCK_MINUS+'</span>':'')+'</button>';const all=m.pts(),pts=m.all?all:recent(m.ma?maOf(all,maW(m,30)):all,30),last=all[all.length-1];
    /* only the chart opens the full chart; a tile with no chart yet opens on a tap anywhere */
    const ch=pts.length>1,tag=ch||m.plain?'div':'button';
    if(CYC[m.k]){const op=!m.plain;return '<'+(op?'button':'div')+' class="tile cyc"'+(op?' data-act="metric"':'')+' data-k="'+m.k+'"><span class="dgh" data-act="cyc" data-k="'+m.k+'" role="button" tabindex="0" aria-label="'+T('换天数','Change the period')+'">'+cycHead(m)+'</span>'+cycChart(m,cycCur(m.k))
      +(tileEdit?GRIP+'<span class="tx" data-act="thide" data-k="'+m.k+'" role="button" aria-label="'+T('关掉','Close')+'">'+DOCK_MINUS+'</span>':'')+'</'+(op?'button':'div')+'>'}
    return '<'+tag+' class="tile'+(m.wide?" wide":"")+(m.plain?" plain":"")+'"'+(ch||m.plain?'':' data-act="metric"')+' data-k="'+m.k+'">'+(m.per
        /* weight and waist: the name, the period on its own line, what the figure is in small type before it, then the change */
        ?'<span class="tl">'+mIco(m.k,m.c)+m.name+'</span><span class="tper">'+T('过去 30 日','Last 30 days')+'</span><span class="tv">'+(last?'<small class="lead">'+m.sub+'</small>'+(m.val?m.val(last):last.y.toFixed(m.dec))+'<small>'+m.unit+'</small>':'–')+'</span>'
          +(last?deltaOf(m,all,30,1):'<span class="td muted">'+T('还没有数据','No data yet')+'</span>')
        :'<span class="tl">'+mIco(m.k,m.c)+m.name+(m.sub?' · '+m.sub:'')+'</span>'
      +'<span class="tv'+(m.k==="dgap"&&last&&last.y<0?' sur':'')+'">'+(last?(m.val?m.val(last):last.y.toFixed(m.dec))+'<small>'+m.unit+'</small>':'–')+'</span>'
      +(m.plain?'':m.ma?maTrend(m,30,0):m.delta?m.delta(all):last?deltaOf(m,all):'<span class="td muted">'+T('还没有数据','No data yet')+'</span>'))
      +(ch?'<span class="tchart" data-act="metric" data-k="'+m.k+'" role="button" tabindex="0" aria-label="'+T('打开图表','Open the chart')+'">'+lineSvg(pts,m.wide?320:150,m.wide?64:44,m.c,"spark",0,0,0,m.ma||m.raw)+'</span>':'')
      +(tileEdit?GRIP+'<span class="tx" data-act="thide" data-k="'+m.k+'" role="button" aria-label="'+T('关掉','Close')+'">'+DOCK_MINUS+'</span>':'')+'</'+tag+'>'}).join("");
  v.innerHTML=goalsHtml()+'<div class="bento'+(tileEdit?' editing':'')+'">'+tiles+'</div>'
    +(tileEdit?'<div class="tilebar">'+(hidden.length?tileAddKey():'')+'<button class="fsreset" data-act="tdone" aria-label="'+T('完成','Done')+'">'+SAVE_ICON+'</button></div>':'');
  animateRings(v);tileBind()}
/* a long hold anywhere on a page's cards puts them into arranging: on the title, the big figure, the bricks, a chart, a key that only
   answers a tap (which then isn't tapped), or between two cards. Only what a hold does something else on is left out: a hold key, what
   holdBind bound (the diet ring), the calendar's Today key, a field */
function cardHold(e,box){for(let n=e.target;n&&n!==box;n=n.parentElement)if(n._hb||n.matches("[data-hold],.calnow,input,select,textarea,.tx,.tilebar"))return false;return true}
/* the hold itself: HOLD_LONG_MS, a second, still, so a short hold never starts it by accident. From a quarter of a second on the card
   (el) sinks slowly, so the finger knows it's heard; let go or moved, it comes back up. The browser's own long press (text selection, its
   menu) is kept off the cards, and a cancel it sends when it takes the touch for a scroll doesn't count: only a finger that moved or
   lifted. The listeners are on the way down (capture), where the bricks can't keep a move from them */
function arrangeHold(e,fire,el){if(e.button>0)return;const x=e.clientX,y=e.clientY;let press=null;
  const up=()=>{if(!press)return;const s=getComputedStyle(el).scale;press.cancel();press=null;if(s!=="none"&&s!=="1")el.animate([{scale:s},{scale:"1"}],{duration:200,easing:"ease-out"})};
  if(el&&!matchMedia("(prefers-reduced-motion: reduce)").matches)press=el.animate([{scale:"1"},{scale:".95"}],{delay:250,duration:HOLD_LONG_MS-250,easing:"ease-in-out",fill:"forwards"});
  let tm=setTimeout(()=>{tm=0;off();holdAt=Date.now();buzz("hold");SFX.tap();fsEatClick();up();fire()},HOLD_LONG_MS);
  const far=(cx,cy)=>Math.hypot(cx-x,cy-y)>14;
  const pm=ev=>{if(far(ev.clientX,ev.clientY))stop()},tm2=ev=>{const t=ev.touches[0];if(ev.touches.length>1||t&&far(t.clientX,t.clientY))stop()},stop=()=>{clearTimeout(tm);off();up()};
  const L=[["pointermove",pm],["touchmove",tm2],["pointerup",stop],["touchend",stop]];
  const off=()=>L.forEach(([k,f])=>removeEventListener(k,f,true));L.forEach(([k,f])=>addEventListener(k,f,{passive:true,capture:true}))}
/* while arranging everything on the page is locked (css takes the touches off it): only the − keys, the grips and the two round keys answer */
addEventListener("click",e=>{if(!tileEdit&&!arrEdit)return;const v=e.target.closest&&e.target.closest(".view");
  if(v&&v.querySelector(".editing")&&!e.target.closest(".tx,.tilebar")){e.stopImmediatePropagation();e.preventDefault()}},true);
function tileSave(cfg){state.settings.tiles=cfg;lsSave()}
function tileBind(){const box=$("#v-prog .bento");if(!box)return;box.addEventListener("contextmenu",e=>e.preventDefault());
  /* long-press to edit */
  const start=(e,b,t)=>{if(!tileEdit&&cardHold(e,b))arrangeHold(e,()=>{tileEdit=true;tileSnap=JSON.stringify(state.settings.tiles||null);progDraw()},t)},goals=$("#v-prog .goalcard");
  if(goals)goals.addEventListener("pointerdown",e=>start(e,goals,goals));
  box.addEventListener("pointerdown",e=>{const t=e.target.closest(".tile");if(e.target.closest(".tx"))return;
    if(!tileEdit){start(e,box,t);return}
    if(!t)return;
    /* editing: drag a tile to a new place */
    go(e)});
  const go=dragSort(box,".bento .tile",{before:(ot,x,y)=>{const rb=ot.getBoundingClientRect();return y<rb.top+rb.height/2&&(ot.classList.contains("wide")||x<rb.left+rb.width/2||y<rb.top+rb.height/3)},
    done:()=>{const c=tileCfg(),keys=[...box.querySelectorAll(".tile")].map(x=>x.dataset.k);c.order=keys.concat(c.order.filter(k=>!keys.includes(k)));tileSave(c)}})}
function tileAddSheet(){const {hidden}=tileList();
  openSheet('<div class="sh-h"><h3>'+T('加回图表','Add a chart back')+'</h3></div><div class="setlist">'
    +hidden.map(m=>'<button class="opt" data-act="tshow" data-k="'+m.k+'"><i class="kd" style="background:'+m.c+'"></i><span class="sp">'+m.name+'</span>'+ICON.plus+'</button>').join("")+'</div>')}
let chartRange=30;
/* a metric's panel: the period over the figure (tap there for the next period), the chart with its scale at the left;
   a finger along the chart reads each day into the figure, a line and a dot marking it. Logging or syncing is an icon
   beside the title */
const M_RANGES=[7,14,30,60,90,0];
/* a period longer than the data goes back isn't offered (the shortest always is; "all" always is) */
/* a period is offered only where the records reach it and at least two fall in it */
function mRangeOk(m,r){if(!r)return true;const p=m&&m.pts();return !!(p&&p.length)&&dnum(today())-p[0].x>=r&&recent(p,r).length>1}
function mVal(m,p){return m.val?m.val(p):p.y.toFixed(m.dec)}
/* the figures the goals card's rings stand for: their panels carry a key that sets the goals, beside the one that logs */
const GOAL_M={pull:1,waist:1,wt:1},GSET=()=>'<button class="mini" type="button" data-act="gset" aria-label="'+T('设目标','Set goals')+'">'+ICON.target+'</button>';
function metricSheet(k){const m=METRICS.find(x=>x.k===k);if(!mRangeOk(m,chartRange))chartRange=M_RANGES.find(r=>r>chartRange&&mRangeOk(m,r))||0;
  const draw=()=>{const src=m.pts(),all=m.ma?maOf(src,m._w=maW(m,chartRange)):src,pts=recent(all,chartRange),last=m.ma?src[src.length-1]:all[all.length-1],W=340,H=200,pad=14;
    const raw=m.ma?recent(src,chartRange):m.raw?recent(m.raw(),chartRange):null,ax=m.ma?raw:pts;
    const hf=m.head?m.head(chartRange?all.filter(p=>p.x>=dnum(today())-chartRange):all):null,nd=ax.length?dnum(today())-ax[0].x+1:0,lab=lastLab(chartRange||nd);
    /* a target that changes by the day (protein: it follows the weight then) is drawn as a dashed line under the data */
    const gl=m.goalAt&&ax.length>1?Array.from({length:ax[ax.length-1].x-ax[0].x+1},(_,i)=>[ax[0].x+i,m.goalAt(ymdAdd(ax[0].date,i))]).filter(q=>q[1]>0):[];
    const gv=m.goal?m.goal():null,ys=pts.map(p=>p.y).concat(gl.map(q=>q[1])).concat(raw?raw.map(p=>p.y):[]).concat(gv>0?[gv]:[]).concat(m.zero?[0]:[]),lo=ys.length?Math.min(...ys):0,hi=ys.length?Math.max(...ys):0,yOf=v=>(pad+(1-(v-lo)/((hi-lo)||1))*(H-2*pad))/H*100;
    /* the lowest and highest record: lo and hi above are the chart's edges, which take in 0 and the goal */
    const rs=(raw||pts).map(p=>p.y),rlo=rs.length?Math.min(...rs):0,rhi=rs.length?Math.max(...rs):0;
    const px0=ax.length?ax[0].x:0,px1=ax.length?ax[ax.length-1].x:1,xOf=x=>(x-px0)/((px1-px0)||1)*100,dots=raw?raw.filter(p=>p.x>=px0&&p.x<=px1).map(p=>'<i class="mraw'+(m.ma?' faint':'')+'" style="left:'+xOf(p.x).toFixed(2)+'%;top:'+yOf(p.y).toFixed(2)+'%;--c:'+(m.zero?(p.y>=0?'var(--good)':'var(--bad)'):m.c)+'"></i>').join(""):'';
    const ticks=ax.length>1?[hi,m.zero?0:+((hi+lo)/2).toFixed(m.dec),lo].filter(v=>!(gv>0&&Math.abs(yOf(v)-yOf(gv))<11)).map(v=>'<span class="mtick"'+(PRIV_BODY.includes(k)?' data-priv=""':'')+' style="top:'+yOf(v).toFixed(2)+'%"><b>'+(m.k==='bf'?mVal(m,{y:v}):(+v).toFixed(m.dec))+'</b></span>').join("")+(gv>0?'<span class="mtick"'+(PRIV_BODY.includes(k)?' data-priv=""':'')+' style="top:'+yOf(gv).toFixed(2)+'%"><b>'+T('目标 ','Goal ')+fmt(Math.round(gv))+'</b></span>':''):'';
    const syncB='<button class="mini msyncb" data-act="msync" aria-label="'+T('同步'+m.name,'Sync '+m.name)+'">'+ICON.sync+'</button>',headB=(m.sync||m.rec==="sync"?syncB:'')+PSHARE(),recBtn=(GOAL_M[k]?GSET():'')+(m.rec&&m.rec!=="sync"?'<button class="mini" data-act="go" data-to="'+m.rec+'" aria-label="'+T('记一笔','Log')+'">'+ICON.plus+'</button>':'');
    /* what the figure is stands before it: a 7-day average, or the day it was logged */
    const bigOf=l=>(l?(m.sub?'<small class="lead">'+(m.k==="wt"?m.sub:dayLabel(l.date))+'</small>':'')+mVal(m,l):"–")+'<small>'+m.unit+'</small>';
    const iBtn=m.why?INFO_KEY('data-act="theory"',T('说明','About')):'';
    /* weight and waist: a private picture shows only the change over the period (data-priv, panelCanvas) */
    const body=PRIV_BODY.includes(k),pv=v=>body?' data-priv="'+v+'"':'',chg=ax.length>1?ax[ax.length-1].y-ax[0].y:null,
      chgTxt=chg==null?'–':Math.abs(chg)<.05?T('持平','Flat'):(chg<0?'↓':'↑')+Math.abs(chg).toFixed(m.dec)+' '+m.unit;
    panelBack=()=>metricSheet(k);$("#sheetBody").innerHTML='<div class="sh-h"><h3>'+m.name+'</h3>'+headB+'</div>'
      +'<div class="mhead'+(hf&&hf.side?' hasside':'')+'" data-act="mrange" role="button" tabindex="0" aria-label="'+T('换时间范围','Change the period')+'">'+(hf&&hf.side?'<div class="mside" id="mSide">'+hf.side+'</div>':'')+'<p class="eyebrow" id="mLab">'+lab+'</p><div class="big" id="mBig"'+pv(esc(chgTxt))+'>'+(hf?hf.big:bigOf(last))+'</div><div class="row u-ai-c"><div id="mDelta">'+(hf?hf.delta:m.ma?maTrend(m,chartRange,1):m.delta?m.delta(all):last?deltaOf(m,all,chartRange,1):'')+'</div>'+'</div>'+(hf&&hf.foot?'<div class="mftl" id="mFoot">'+hf.foot+'</div>':'')+'</div>'
      +(ax.length>1?'<div class="chart mchart'+(m.zero?' bare':'')+'" id="chart" role="img" aria-label="'+esc(m.name+": "+(+ax[0].y).toFixed(m.dec)+" → "+(+ax[ax.length-1].y).toFixed(m.dec)+" "+m.unit+" · "+T("最低","low")+" "+(+rlo).toFixed(m.dec)+" · "+T("最高","high")+" "+(+rhi).toFixed(m.dec))+'">'+((k==="wt"||k==="hrv"||k==="rhr")&&typeof cycWindows==="function"?cycWindows().map(([a,b])=>[Math.max(px0,dnum(a)),Math.min(px1,dnum(b)+1)]).filter(([a,b])=>b>a).map(([a,b])=>'<i class="cycband" aria-hidden="true" style="left:'+xOf(a).toFixed(2)+'%;width:'+(xOf(b)-xOf(a)).toFixed(2)+'%"></i>').join(""):'')+ticks+goalOn(lineSvg(pts,W,H,m.c,"",pad,[lo,hi],[px0,px1],m.ma||m.raw,m.zero),gl,W,H,pad,lo,hi,px0,px1)+dots+'<i class="mcur" aria-hidden="true"></i><i class="mdot" aria-hidden="true" style="--c:'+m.c+'"></i></div>'
        +'<div class="u-f12 u-w6 u-mt4 row muted"><span>'+dayLabel(ax[0].date)+'</span><span class="sp"></span><span>'+dayLabel(ax[ax.length-1].date)+'</span></div>'
        +'<div class="row mfoot"><span class="pill"'+pv("")+'>'+T('最低 ','Low ')+(m.k==='bf'?mVal(m,{y:rlo}):rlo.toFixed(m.dec))+'</span><span class="pill"'+pv("")+'>'+T('最高 ','High ')+(m.k==='bf'?mVal(m,{y:rhi}):rhi.toFixed(m.dec))+'</span><span class="pill">'+ax.length+T(' 个记录',' records')+'</span><span class="sp"></span>'+recBtn+iBtn+'</div>'+(m.why?whyHtml(m.why):'')
        :'<p class="empty">'+T('这段时间不够两个记录','Fewer than two records in this period')+'</p><div class="row mfoot"><span class="sp"></span>'+recBtn+iBtn+'</div>'+(m.why?whyHtml(m.why):''));
    p1SyncUI();const ch=$("#chart");if(ch)scrubber(ch,pts,m,{lab,last,hf,bigOf,yOf,xr:[px0,px1],raw:raw&&raw.filter(p=>p.x>=px0&&p.x<=px1)})};
  openSheet("");draw();metricSheet.redraw=draw;metricSheet.m=m}
function scrubber(el,pts,m,o){const xs=pts.map(p=>p.x),x0=o.xr?o.xr[0]:Math.min(...xs),x1=o.xr?o.xr[1]:Math.max(...xs),cur=el.querySelector(".mcur"),dot=el.querySelector(".mdot"),L=$("#mLab"),B=$("#mBig"),D=$("#mDelta"),F=$("#mFoot");let tm=0,hold=0,shown=null,sx=0,sy=0;
  const raw=o.raw&&o.raw.length?o.raw:null,rec=m.rec&&m.rec.startsWith("rec:")?m.rec.slice(4):null;
  const near=(arr,fx)=>{let best=arr[0];arr.forEach(p=>{if(Math.abs(p.x-fx)<Math.abs(best.x-fx))best=p});return best};
  const show=e=>{const r=el.getBoundingClientRect(),cx=(e.touches?e.touches[0].clientX:e.clientX)-r.left,fx=x0+(cx/r.width)*(x1-x0);
    const best=near(raw||pts,fx);if(best===shown)return;shown=best;clearTimeout(tm);
    const px=(best.x-x0)/((x1-x0)||1)*100;cur.style.left=dot.style.left=px+"%";dot.style.top=o.yOf(best.y)+"%";el.classList.add("on");
    L.textContent=dayLabel(best.date);B.innerHTML=mVal(m,best)+'<small>'+m.unit+'</small>';
    const a=raw&&pts.find(p=>p.x===best.x);if(m.at){const t=m.at(best,a);L.textContent=t.lab;if(F)F.innerHTML=t.foot}else if(a){D.innerHTML='<span class="td muted">'+T((m.ma?m._w:7)+' 日均 ',(m.ma?m._w:7)+'-day avg ')+a.y.toFixed(m.dec)+' '+m.unit+'</span>';D.style.visibility=""}else D.style.visibility="hidden";buzz("step")};
  const back=()=>{clearTimeout(tm);clearTimeout(hold);tm=setTimeout(()=>{shown=null;el.classList.remove("on");L.textContent=o.lab;B.innerHTML=o.hf?o.hf.big:o.bigOf(o.last);D.innerHTML=o.hf?o.hf.delta:m.ma?maTrend(m,chartRange,1):m.delta?m.delta(m.pts()):o.last?deltaOf(m,m.pts(),chartRange,1):'';D.style.visibility="";if(F)F.innerHTML=o.hf.foot},1500)};
  el.addEventListener("pointerdown",e=>{try{el.setPointerCapture(e.pointerId)}catch(err){}sx=e.clientX;sy=e.clientY;show(e);
    /* a hold on a day opens that day's record to change it (manual metrics only) */
    clearTimeout(hold);if(rec)hold=setTimeout(()=>{const d=shown&&shown.date;if(!d)return;buzz("hold");SFX.tap();openRecord(rec,d,()=>{if(metricSheet.redraw&&$("#chart"))metricSheet.redraw()})},HOLD_MS)});
  el.addEventListener("pointermove",e=>{if(Math.hypot(e.clientX-sx,e.clientY-sy)>10)clearTimeout(hold);if(e.buttons||e.pointerType==="touch")show(e)});
  el.addEventListener("pointerup",back);el.addEventListener("pointercancel",back)}

/* ---------- G (Grind): badges and the theme shop ---------- */
/* the G coin is the theme's own round button with a G on it, breathing a gold glow */
const COIN='<span class="coin" aria-hidden="true"><img src="img/gcoin.webp" alt=""></span>';
const BADGE_IC={dumbbell:GLYPH.db(),flame:'<path d="M12 3c1 4-3 5-3 9a3 3 0 0 0 6 0c0-1-.5-2-1-3 3 1 5 4 5 7a7 7 0 0 1-14 0c0-6 6-8 7-13z"/>',
  pullup:'<path d="M3 4h18M7 4v3M17 4v3"/><circle cx="12" cy="10" r="2.2"/><path d="M7 7l3 5h4l3-5M12 12.5V17M10 21l2-4 2 4"/>',drop:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  tape:'<rect x="3" y="8" width="18" height="8" rx="2"/><path d="M7 8v3M11 8v4M15 8v3M19 8v4"/>',flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'};
/* a theme shown by its own pages: img/th/<id>-<light|dark>.webp holds training, food and progress side by side
   (made by tools/thumbs.js). A small stack of them stands for the theme; two-look themes carry a sun-and-moon mark */
/* the lamp themes' mark in the theme list: a lit bulb */
const BULB='<svg class="bulb" viewBox="0 0 24 24" aria-label="'+T('灯光','Light')+'"><circle cx="12" cy="9.5" r="7" fill="#FFD36B" opacity=".35"/><path d="M8.6 14.2A5.6 5.6 0 1 1 15.4 14.2c-.8.7-1.2 1.6-1.2 2.6h-4.4c0-1-.4-1.9-1.2-2.6z" fill="#FFE08A" stroke="#E2A21A" stroke-width="1.4" stroke-linejoin="round"/><path d="M9.8 19h4.4M10.4 21.4h3.2" stroke="#8A8F98" stroke-width="1.6" stroke-linecap="round"/></svg>';
const SUNMOON='<svg class="sunmoon" viewBox="0 0 34 18" aria-label="'+T('亮暗两版','Light and dark')+'"><g stroke="#F6B312" stroke-width="1.6" stroke-linecap="round"><path d="M8 1.2v2M8 14.8v2M.8 9h2M13.2 9h2M2.9 3.9l1.4 1.4M11.7 12.7l1.4 1.4M2.9 14.1l1.4-1.4M11.7 5.3l1.4-1.4"/></g><circle cx="8" cy="9" r="3.6" fill="#F6B312"/><path d="M17 2.5v13" stroke="#9A9AA2" stroke-width="1.2" stroke-linecap="round"/><path d="M30.5 13.6A6.4 6.4 0 0 1 24.6 3a6.6 6.6 0 1 0 5.9 10.6z" fill="#4A3F8F"/></svg>';
const thModes=th=>th.fix?[th.fix]:["light","dark"];
function thPages(th,mode){return [].concat(...(mode?[mode]:thModes(th)).map(m=>[0,1,2].map(i=>({m,i}))))}
/* the pictures' version is thv in the registry: bump it when tools/thumbs.js remakes them (the service worker keeps
   images until their address changes). A theme this App wasn't built with, or newer pictures, come from the web copy */
let TH_V=(typeof themeRegNow==="function"?themeRegNow():THEME_REG).thv;
const thSrc=(id,m)=>(TH_V===THEME_REG.thv&&THEME_REG.themes.some(t=>t.id===id)?"":"https://vincent0923.github.io/Track-TOR/")+'img/th/'+id+'-'+m+'.webp?v='+TH_V;
const thPage=(th,p)=>'background-image:url('+thSrc(th.id,p.m)+');background-position:'+["0%","50%","100%"][p.i]+' 0';
/* the stack: the first page on top, the rest stepped right and down behind it */
function thStack(th,big,mode){const ps=thPages(th,mode);
  return '<span class="thstk'+(big?' big':'')+'" style="--n:'+ps.length+'"'+(big?' role="button" tabindex="0" data-thv="'+th.id+'" aria-label="'+T('看看这个主题','Look at this theme')+'"':' aria-hidden="true"')+'>'
    +ps.map((p,k)=>'<i style="--k:'+k+';'+thPage(th,p)+'"></i>').reverse().join("")+'</span>'}
/* looking through a theme's pages: a panel no taller than half the screen, a stack you swipe or tap through */
function thView(id){const th=THEMES.find(t=>t.id===id);if(!th)return;const ps=thPages(th);let k=0;
  const m=document.createElement("div");m.className="thv";m.innerHTML='<div class="thv-p" role="dialog" aria-label="'+T(th.zh,th.en)+'"><div class="thv-s"></div><div class="thv-d">'+ps.map(()=>'<i></i>').join("")+'</div></div>';
  document.body.appendChild(m);requestAnimationFrame(()=>m.classList.add("on"));const box=m.querySelector(".thv-s");
  const paint=()=>{box.innerHTML=ps.map((p,j)=>{const d=(j-k+ps.length)%ps.length;return d>3?'':'<i style="--d:'+d+';'+thPage(th,p)+'"></i>'}).join("");
    m.querySelectorAll(".thv-d i").forEach((x,j)=>x.classList.toggle("on",j===k));const sm=ps[k].m;m.querySelector(".thv-p").dataset.m=sm};
  const go=dir=>{const top=box.querySelector('i[style*="--d:0"]');if(top){top.classList.add("fly");top.style.transition=top.style.transform="";top.style.setProperty("--fx",dir)}SFX.tap();setTimeout(()=>{k=(k+(dir<0?1:-1)+ps.length)%ps.length;paint()},180)};
  /* the top page follows the finger; let go far enough (or flicked) it flies off that way, a tap turns to the next */
  let x0=null,t0=0,top=null;box.addEventListener("pointerdown",e=>{x0=e.clientX;t0=Date.now();top=box.querySelector('i[style*="--d:0"]');box.setPointerCapture(e.pointerId)});
  box.addEventListener("pointermove",e=>{if(x0==null||!top)return;const dx=e.clientX-x0;if(Math.abs(dx)<4)return;top.style.transition="none";top.style.transform="translateX("+dx+"px) rotate("+dx/20+"deg)"});
  const up=e=>{if(x0==null)return;const dx=e.clientX-x0,fast=Math.abs(dx)/Math.max(1,Date.now()-t0)>.5;x0=null;const t=top;top=null;
    const rest=()=>{if(t){t.style.transition="";t.style.transform=""}};
    if(Math.abs(dx)<=6){rest();if(e.type==="pointerup")go(-1);return}
    if(Math.abs(dx)>60||(fast&&Math.abs(dx)>20))go(dx<0?-1:1);else rest()};
  box.addEventListener("pointerup",up);box.addEventListener("pointercancel",up);
  const close=()=>{m.classList.remove("on");setTimeout(()=>m.remove(),350)};m.addEventListener("click",e=>{if(e.target===m)close()});paint()}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-thv]");if(b){e.stopPropagation();thView(b.dataset.thv)}},true);
/* the blind box: 100 G for something you don't have yet (a theme, or a cover style for the music player and Cover
   Flow), picked at random, shown on a scratch card. The cover styles can only be had this way */
const BOX_G=100;
const BOX_FX=[{id:"fx:mdflow",name:"MD Flow",img:"img/mdflow/bronze.webp"},{id:"fx:vinylflow",name:"Vinyl Flow",img:"img/vinylflow/vinyl-black.webp"},{id:"fx:cdflow",name:"CD Flow",img:"img/cdflow/jewel-clear.webp"}];
const fxOwned=id=>(state.settings.buys||[]).some(b=>b&&b.id===id);
function boxLeft(){return THEMES.filter(t=>!themeOwned(t.id)).map(th=>({th})).concat(BOX_FX.filter(f=>!fxOwned(f.id)).map(fx=>({fx})))}
function iconSheet(){const cur=iconCur(),bal=coinTotal();
  openSheet('<div class="sh-h"><h3>'+T('App 图标','App icon')+'</h3><span class="coinchip">'+COIN+'<b class="n">'+fmt(bal)+'</b></span></div>'
    +'<div class="icgrid">'+ICONS.map(([k,zh,en])=>{const own=iconOwned(k);return '<button class="icopt'+(own?'':' locked')+'" data-act="iconpick"'+(own?'':' data-hold')+' data-k="'+k+'" aria-pressed="'+(k===cur)+'" aria-label="'+T(zh,en)+'"><img src="'+iconSrc(k)+'" alt="">'
      +(own?'':'<span class="pill pprice'+(bal>=iconPrice(k)?' ac':'')+'">'+COIN+' '+iconPrice(k)+'</span>')+'</button>'}).join("")+'</div>'+INFO_FOOT('data-act="theory"',T('说明','About'))+'<div class="theory" hidden>'+infoHtml("icons")+'</div>',1)}
/* one gift box for every skin; the number on its corner is how many things are left to win, shown while there is G
   enough to open it */
const GIFT_SVG='<svg class="gift" viewBox="0 0 64 64" aria-hidden="true"><path d="M10 23.5a3 3 0 0 1 3-3h16v11H10zM35 20.5h16a3 3 0 0 1 3 3v8H35zM13 35h16v22H16a3 3 0 0 1-3-3zM35 35h16v19a3 3 0 0 1-3 3H35z"/><path class="g-bow" d="M32 19c-4-7-13-9-14-4s8 5 14 4c6 1 15 1 14-4s-10-3-14 4z"/></svg>';
function boxBtnHtml(){const n=boxLeft().length,can=n&&coinTotal()>=BOX_G;return '<button class="boxbtn'+(can?' can':'')+'" type="button" data-act="box" aria-label="'+T('盲盒','Blind box')+'">'+GIFT_SVG+(can?'<i class="boxn n">'+(n>99?"99+":n)+'</i>':'')+'</button>'}
/* a tap opens the card at once; taps after it do nothing until the card is up */
let boxBusy=0;
function openBox(btn){btn=btn||$(".boxbtn");if(boxBusy)return;if(window.themeOta)themeOta.check(true);const left=boxLeft();
  if(!left.length||coinTotal()<BOX_G){if(btn){btn.classList.remove("no");void btn.offsetWidth;btn.classList.add("no")}buzz("no");return}
  boxBusy=1;SFX.land();if(btn){btn.classList.remove("pop");void btn.offsetWidth;btn.classList.add("pop")}
  setTimeout(boxReveal,matchMedia("(prefers-reduced-motion: reduce)").matches?0:160)}
function boxReveal(){const now=boxLeft();if(!now.length||coinTotal()<BOX_G){boxBusy=0;return}
  /* nothing is spent until the card is scratched past half: close it before that and the box stays shut */
  const pick=now[Math.random()*now.length|0],th=pick.th,fx=pick.fx;
  const S=p1Sheet("",'<div class="scrhost"></div>','<button class="btn ghost wide" type="button" data-boxok hidden>'+T('收下','Keep it')+'</button><button class="btn wide" type="button" data-boxuse hidden>'+T('使用','Use')+'</button>');
  setTimeout(()=>{boxBusy=0},400);
  /* the gift is wrapped in the app icon's kraft paper, torn off from left to right (js/scratch.js SCR.tear) */
  S.q(".sheet").setAttribute("aria-label",T("盲盒","Blind box"));
  const host=S.q(".scrhost"),act=S.q("[data-boxok]").parentNode;
  act.querySelector("[data-boxok]").addEventListener("click",()=>{const pn=shPane(),y=pn?pn.scrollTop:0;S.close();coinSheet(false);if(pn)pn.scrollTop=y});
  act.querySelector("[data-boxuse]").addEventListener("click",()=>{const pn=shPane(),y=pn?pn.scrollTop:0;SFX.tap();S.close();
    if(fx){if(typeof flowUse==="function")flowUse(fx.id);coinSheet(false);if(pn)pn.scrollTop=y;setTimeout(()=>celebrate(1,0,T("换上了「"+fx.name+"」","Now using "+fx.name)),300);return}
    themeFade(()=>{state.settings.theme=th.id;lsSave();applyMode();coinSheet(false);if(pn)pn.scrollTop=y});setTimeout(()=>celebrate(1,0,T("换上了「"+th.zh+"」","Now wearing "+th.en)),300)});
  const id=th?th.id:fx.id,owned=()=>th?themeOwned(th.id):fxOwned(fx.id);
  let bz=0;sndLoad("tear");SCR.tear(host,{label:T("盲盒","Blind box"),hint:T("撕开","Tear open"),arrow:ICON.right,
    content:th?thStack(th,1)+'<b>'+T(th.zh,th.en)+(th.fix?'':SUNMOON)+'</b>':'<span class="boxfx"><img src="'+fx.img+'" alt=""></span><b>'+fx.name+'</b>',
    /* real paper tearing (snd/): one rip a swipe, louder for a bigger bite, loudest when it all comes off */
    onProgress(){const t=performance.now();if(t-bz>45){bz=t;buzz("step")}},
    onRip(b){sndPlay("tear",b>=1?1:.5+b*1.6,1);buzz(b>=1?"land":"step")},
    onReveal(){if(owned()||coinTotal()<BOX_G){S.close();return}
      state.settings.buys=(state.settings.buys||[]).concat([{id,g:BOX_G,d:today(),box:1}]);lsSave();celebrate(8,1,{t:T("盲盒开出了「"+(th?th.zh:fx.name)+"」","The blind box gave you "+(th?th.en:fx.name)),s:"−"+BOX_G+" G"});buzz("done");act.querySelectorAll("[hidden]").forEach(x=>x.hidden=false)}})}
/* a new skin fades in over the old one, so the eye has a moment (the browser's view transition, only a fade; a plain
   swap where there is none) */
function themeFade(fn){if(!document.startViewTransition){fn();return}try{document.startViewTransition(fn)}catch(e){fn()}}
/* a balance past what fits on screen shows as ∞, until it is spent back down to 999,999 */
const gShow=n=>n>999999?"∞":fmt(n);
/* hold the big G coin for a six-digit code; only its SHA-256 fingerprint lives here */
const G_CODE="c7b82c9175b5a8710a4e34474035a9a40b0b584e264eec68ef6df9237f0c87cd";
/* a second code locks everything bought again (themes, plans), for testing the blind box; G spent on them comes back */
const G_LOCK="d63f63f2418c6201d722fdd5f56eea4aa726231fe7bcc2341e92c1007106164c";
async function gCodeHash(v){try{const d=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("bG:"+v));return [...new Uint8Array(d)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch(e){return ""}}
function openCheat(){const S=p1Sheet("G",'<input id="gcode" class="gcode" type="tel" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="••••••">','<span></span>');const inp=S.q("#gcode");setTimeout(()=>inp.focus(),80);
  inp.addEventListener("input",async()=>{inp.value=inp.value.replace(/\D/g,"").slice(0,6);if(inp.value.length<6)return;
    const h=await gCodeHash(inp.value);
    if(h===G_LOCK){const keep=b=>String(b.id).startsWith("code:")||(+b.g<0);state.settings.buys=(state.settings.buys||[]).filter(keep);lsSave();S.close();
      themeFade(()=>{applyMode();coinSheet(false)});SFX.land();toast(T("已全部锁上","All locked"));return}
    if(h===G_CODE){state.settings.buys=(state.settings.buys||[]).concat([{id:"code:"+Date.now(),g:-50000,d:today()}]);lsSave();S.close();celebrate(10,1,{t:"+50,000 G",s:T("兑换码","Code redeemed")});SFX.done();coinSheet(false)}
    else{inp.classList.remove("no");void inp.offsetWidth;inp.classList.add("no");buzz("no");setTimeout(()=>{inp.value=""},350)}})}
function coinSheet(shopFirst){if(window.themeOta)themeOta.check(true);const bs=coinBadges(),tot=coinTotal();
  const nextOf=b=>{if(b.tiers){const n=b.tiers.find(t=>t>b.have);return n==null?null:n}const n=(Math.floor(b.have/b.step+1e-9)+1)*b.step;return +n.toFixed(2)};
  const rows=bs.map(b=>{const n=nextOf(b),prev=b.tiers?([0].concat(b.tiers).filter(t=>t<=b.have).pop()):Math.floor(b.have/b.step+1e-9)*b.step,pct=n==null?1:Math.max(0,Math.min(1,(b.have-prev)/(n-prev)));
    return '<div class="badge'+(b.pts?" got":"")+'"><span class="bi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+BADGE_IC[b.ic]+'</svg></span>'
      +'<div class="sp"><div class="row"><b class="sp">'+b.name+'</b><span class="n bp">'+(b.pts?'+'+fmt(b.pts):'0')+'</span></div><p class="muted">'+b.what+'</p>'
      +'<div class="bar" style="--c:'+(b.pts?'var(--ac)':'var(--muted)')+';height:6px;margin-top:6px"><i style="width:'+(pct*100)+'%"></i></div>'
      +'<p class="u-f12 u-mt4 muted n">'+(n==null?T('全部拿到','All earned'):T('现在 ','Now ')+b.have+' '+b.unit+T(' · 下一档 ',' · next at ')+n+' '+b.unit)+'</p></div></div>'}).join("");
  openSheet('<div class="sh-h"><h3>G</h3></div>'
    +'<div class="u-mb16 u-ai-c row"><span class="coinbig">'+COIN+'</span><div class="sp"><div class="big">'+gShow(tot)+'</div></div>'
    +boxBtnHtml()+'</div>'
    +'<p class="u-mb8 eyebrow" id="shop">'+T('主题','Themes')+'</p><div class="setlist">'+THEMES.filter(th=>themeOwned(th.id)).map(th=>{const own=themeOwned(th.id),on=(themeOwned(state.settings.theme)?state.settings.theme:DEF_THEME)===th.id;
      const look=th.fix||document.documentElement.dataset.mode||"light";
      return '<button class="thc'+(on?' on':'')+'" data-act="theme"'+(themeOwned(th.id)?'':' data-hold')+' data-id="'+th.id+'" aria-pressed="'+on+'">'+thStack(th,0,look)+'<b class="sp">'+T(th.zh,th.en)+'</b>'+(th.lamp?BULB:'')+(th.fix?'':SUNMOON)
        +(on?'<span class="thok on" aria-label="'+T('使用中','In use')+'">'+ICON.check+'</span>':own?'<span class="thok" aria-hidden="true"></span>':'<span class="pill'+(tot>=th.price?' ac':'')+'">'+COIN+' '+th.price+'</span>')+'</button>'}).join("")+'</div><div class="u-h18"></div>'
    +'<p class="u-mb8 eyebrow">'+T('怎么拿','How to earn')+'</p><div class="setlist">'+rows+'</div>',1);
  holdOpen($("#sheet .coinbig"),openCheat);
  if(shopFirst)setTimeout(()=>{const el=document.getElementById("shop");if(el)el.scrollIntoView({block:"start"})},50)}
/* a new theme list arrived over the air (js/themeota.js): swap it in, put the theme back on, and redraw the shop if
   it is open (a theme that was taken away falls back to the default, its G handed back by coinSpent) */
window.themeRegLive=reg=>{THEMES.splice(0,THEMES.length,...reg.themes);TH_V=reg.thv;
  if(typeof GONE_THEMES!=="undefined"){GONE_THEMES.clear();(reg.gone||[]).forEach(id=>GONE_THEMES.add(id))}
  applyMode();const sh=$("#sheet");if(sh.classList.contains("on")&&document.getElementById("shop")){const pnl=shPane(),y=pnl.scrollTop;coinSheet();pnl.scrollTop=y}};
/* ---------- sheet ---------- */
/* html.dim while a panel is open (the page behind goes out of focus), html.dim2 when a panel sits on the bottom sheet,
   .under on a panel with another on top: kept here instead of body:has(…) in the styles */
function sheetDim(){const sh=document.getElementById("sheet"),M=[...document.body.children].filter(e=>e.classList.contains("mask")),on=!!(sh&&sh.classList.contains("on")),de=document.documentElement;
  /* a full page (js/pages.js) covers what's behind it, so that needs no blur; a drawer over a page blurs the page */
  pgHeal();const pg=e=>e&&e.classList.contains("pg"),dr=i=>M.slice(i).some(m=>!pg(m));
  const was=de.classList.contains("dim"),now=on?!pg(sh):M.length>0&&!pg(M[0]);
  de.classList.toggle("dim",now);de.classList.toggle("dim2",on&&dr(0));M.forEach((m,i)=>m.classList.toggle("under",dr(i+1)));
  if(now&&!was)dimShot();else if(!now&&was)dimShotOff()}
/* in the app the page behind a panel is one still blurred picture (BgNative.backdrop), not a live CSS blur: a phone redoes
   a full-screen blur on every frame anything moves (the panel scrolling, the rain), which drops it to 40–50 fps. The
   picture is taken as the panel starts to rise (it only covers what the panel will cover anyway); until it arrives, and
   in the PWA, the CSS blur stands in */
let DIM_N=0;
function dimShot(){const P=IN_APP&&window.Capacitor&&window.Capacitor.Plugins.BgNative;if(!P||!P.backdrop)return;const n=++DIM_N,de=document.documentElement,bad=()=>{if(n===DIM_N)de.classList.remove("shot")};de.classList.add("shot");de.classList.remove("unsnap");
  /* the picture keeps the size the page had when it was taken: when the keyboard makes the page shorter, its bottom is cut off instead of the picture being squashed */
  const W0=innerWidth,H0=innerHeight;
  P.backdrop({r:3}).then(r=>{if(n!==DIM_N||!de.classList.contains("dim"))return;if(!r||!r.data){bad();return}
    const url="data:image/jpeg;base64,"+r.data,im=new Image();
    im.onerror=bad;im.onload=()=>{if(n!==DIM_N||!de.classList.contains("dim"))return;
      let el=document.getElementById("dimShot");if(!el){el=document.createElement("div");el.id="dimShot";el.setAttribute("aria-hidden","true");document.body.appendChild(el)}
      el.style.backgroundImage="url("+url+")";el.style.backgroundSize=W0+"px "+H0+"px";
      /* it fades in over the sharp page, and only then is the page itself put away */
      de.classList.add("presnap");const a=el.animate([{opacity:0},{opacity:1}],{duration:Motion.calm()?1:200,easing:"ease-out"});a.onfinish=()=>{if(n!==DIM_N)return;de.classList.remove("presnap");de.classList.add("snap")}};im.src=url}).catch(bad)}
/* closing: the page is there again at once, sharp, and the blurred picture over it fades away */
function dimShotOff(){const n=++DIM_N,de=document.documentElement,el=document.getElementById("dimShot"),on=el&&(de.classList.contains("snap")||de.classList.contains("presnap"));
  const o=on?+getComputedStyle(el).opacity:0,end=()=>{if(n!==DIM_N)return;de.classList.remove("unsnap","shot");if(el)el.style.backgroundImage=""};
  if(on)de.classList.add("unsnap");de.classList.remove("snap","presnap");if(!on||Motion.calm()||!el.animate){end();return}
  el.getAnimations().forEach(a=>a.cancel());const a=el.animate([{opacity:o},{opacity:0}],{duration:200,easing:"ease-out",fill:"both"});a.onfinish=()=>{end();a.cancel()}}
if(typeof MutationObserver==="function"){const mo=new MutationObserver(sheetDim);const go=()=>{mo.observe(document.body,{childList:true});const sh=document.getElementById("sheet");if(sh)mo.observe(sh,{attributes:true,attributeFilter:["class"]});sheetDim()};if(document.body)go();else document.addEventListener("DOMContentLoaded",go)}
/* a panel opening rises with a soft note; going one level in (a different title) slides in from the right, going back
   (SHEET_BACK, set by closeSheet) from the left, with the letter-box notes; a panel redrawn in place doesn't move */
let SHEET_BACK=0;
function sheetSlide(dir){const b=$("#sheetBody");SFX[dir>0?"open":"back"]();
  if(Motion.calm())Motion.fade(b);else b.animate([{transform:"translateX("+dir*32+"px)",opacity:0},{transform:"none",opacity:1}],{duration:350,easing:"cubic-bezier(.22,1,.36,1)"})}
/* page: a full page of Settings (js/pages.js) instead of a drawer; drawn again while it shows, it stays where it was scrolled to */
function openSheet(html,page){if(!page&&PG.on)pgReset();const sh=$("#sheet"),b=$("#sheetBody");
  if(page){const y=!PG.next&&pgEl()===sh?b.scrollTop:0;SHEET_UP=null;sh.classList.add("pg");b.innerHTML=html;pgHead(true);sh.classList.add("on");document.body.style.overflow="hidden";CUR_SHEET=null;b.scrollTop=y;pgShow(sh);return}
  if(sh.classList.contains("pg")){pgHead(false);sh.classList.remove("pg");void sh.offsetWidth}
  const was=sh.classList.contains("on"),h0=b.querySelector(".sh-h h3"),t0=was&&h0?h0.textContent:null,dir=SHEET_BACK?-1:1;SHEET_BACK=0;
  b.innerHTML=html;sh.classList.add("on");if(!was)Motion.sheetIn(sh,sh.querySelector(".panel"));document.body.style.overflow="hidden";CUR_SHEET=null;
  if(!was){SFX.up();return}const h1=b.querySelector(".sh-h h3");if(t0!=null&&h1&&h1.textContent!==t0)sheetSlide(dir)}
/* closing goes back up a level when the panel came from a menu; hard=true just closes (opening a separate panel) */
function closeSheet(hard){const sh=$("#sheet");if(PG.on){if(hard)pgReset();else if(pgEl()===sh){pgBack();return}}
  if(!hard&&SHEET_UP&&sh.classList.contains("on")){const f=SHEET_UP;SHEET_UP=null;SHEET_BACK=1;f();SHEET_BACK=0;return}SHEET_UP=null;
  const was=sh.classList.contains("on");sh.classList.remove("on");if(was)Motion.sheetOut(sh,sh.querySelector(".panel"));if(!run)document.body.style.overflow="";
  /* settling away: a soft note, unless another panel took its place at once */
  if(was)setTimeout(()=>{if(!sh.classList.contains("on"))SFX.down()},0)}
/* one level in, a swipe to the right follows the finger and, let go far enough, goes back (like the back key) */
(function(){let sw=null;const RM=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.addEventListener("pointerdown",e=>{const b=document.getElementById("sheetBody");sw=null;if(!SHEET_UP||!b||!b.contains(e.target)||!$("#sheet").classList.contains("on"))return;
    if(e.target.closest("input,textarea,select,.bricks,.fstack,.tchart,.chart,.ovs-pad,.knob,[data-noswipe]"))return;
    for(let n=e.target;n&&n!==b;n=n.parentElement)if(n.scrollWidth>n.clientWidth+2&&/(auto|scroll)/.test(getComputedStyle(n).overflowX))return;sw={x:e.clientX,y:e.clientY,b,on:0,d:0}},{passive:true});
  document.addEventListener("pointermove",e=>{if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;
    if(!sw.on){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){sw=null;return}if(dx>10&&dx>Math.abs(dy)*1.3)sw.on=1;else return}
    sw.d=Math.max(0,dx);sw.b.style.transform="translateX("+sw.d+"px)";sw.b.style.opacity=String(1-Math.min(sw.d/400,.5))},{passive:true});
  const end=()=>{if(!sw)return;const s=sw;sw=null;if(!s.on)return;s.b.style.transform=s.b.style.opacity="";fsEatClick();
    if(s.d>80&&SHEET_UP){closeSheet();return}
    if(!RM())s.b.animate([{transform:"translateX("+s.d+"px)"},{transform:"none"}],{duration:200,easing:"cubic-bezier(.22,1,.36,1)"})};
  document.addEventListener("pointerup",end);document.addEventListener("pointercancel",end)})();
/* an i (or "the grounds") opens its words: they grow in, never jump, with a light click */
function infoFlip(btn,box){if(!btn||!box)return;const o=box.hidden;growBox(box,()=>{box.hidden=!o});btn.setAttribute("aria-expanded",String(o));SFX.tap();
  /* it opens under its key, at the end of the panel: bring it into sight */
  if(o)setTimeout(()=>box.isConnected&&box.scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}),360)}
/* the separate panels (.mask) rise and settle away with the same soft notes as the main one */
if(typeof MutationObserver==="function"){const mk=n=>n.nodeType===1&&n.classList.contains("mask")&&!n.classList.contains("pg");
  const mo=new MutationObserver(rs=>{let up=0,dn=0;rs.forEach(r=>{r.addedNodes.forEach(n=>{if(mk(n))up=1});r.removedNodes.forEach(n=>{if(mk(n))dn=1})});
    if(up)SFX.up();else if(dn)SFX.down()});
  const go=()=>mo.observe(document.body,{childList:true});if(document.body)go();else document.addEventListener("DOMContentLoaded",go)}
/* change what a box holds (or whether it shows) and let its height follow in 0.35 s instead of jumping */
function growBox(box,fn){const P=box.closest(".mask .sheet,#sheet .panel");
  /* in a panel the panel itself follows (smoothPanel): the box only fades in */
  if(P&&P._smooth&&!P.closest(".pg")){const was=box.hidden;fn();if(was&&!box.hidden&&!matchMedia("(prefers-reduced-motion: reduce)").matches)box.animate([{opacity:0},{opacity:1}],{duration:350,easing:"ease-out"});return}
  const h0=box.hidden?0:box.offsetHeight;fn();const shut=box.hidden;box.hidden=false;const h1=shut?0:box.offsetHeight;
  if(Math.abs(h1-h0)<2||matchMedia("(prefers-reduced-motion: reduce)").matches){box.hidden=shut;return}
  const mt=parseFloat(getComputedStyle(box).marginTop)||0;
  box.style.overflow="hidden";const a=box.animate([{height:h0+"px",marginTop:(h0?mt:0)+"px",opacity:h0?1:0},{height:h1+"px",marginTop:(h1?mt:0)+"px",opacity:h1?1:0}],{duration:350,easing:Motion.CURVE});
  a.onfinish=a.oncancel=()=>{box.style.overflow="";box.hidden=shut}}
/* a box whose content was just replaced (h0: its height before): its height follows from there in 0.35 s, and what's under it moves along */
function growFrom(el,h0){const h1=el.offsetHeight;if(!h0||Math.abs(h1-h0)<2||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  /* clipped at the bottom only, so a card stack's peeking cards and shadows at the sides stay */
  el.style.clipPath="inset(-60px -60px -8px -60px)";const a=el.animate([{height:h0+"px"},{height:h1+"px"}],{duration:350,easing:Motion.CURVE});a.onfinish=a.oncancel=()=>{el.style.clipPath=""}}
/* panels never jump: whenever what's in one changes its height (a row opens, a list arrives, another panel takes its
   place), its height follows in 0.35 s; panels sit on the bottom, so everything in them moves together. Both kinds: the
   app's sheet (#sheet .panel, not while it slides in) and every settings panel (.mask .sheet, js/p1settings.js) */
function smoothPanel(P,live){if(!P||P._smooth||typeof MutationObserver!=="function")return;P._smooth=1;
  const rm=matchMedia("(prefers-reduced-motion: reduce)");let last=P._h=P.getBoundingClientRect().height,anim=null;
  const h=()=>P.getBoundingClientRect().height;
  new MutationObserver(()=>{const from=anim?h():last;if(anim){anim.cancel();anim=null}const to=h();last=P._h=to;
    if(!live()||rm.matches||!from||Math.abs(to-from)<2)return;
    const a=anim=P.animate([{height:from+"px"},{height:to+"px"}],{duration:350,easing:Motion.CURVE});a.onfinish=()=>{if(anim===a)anim=null}})
    .observe(P,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["hidden","class","open"]});
  if(typeof ResizeObserver==="function")new ResizeObserver(()=>{if(!anim)last=P._h=h()}).observe(P)}
(function(){const P=document.querySelector("#sheet .panel");if(!P)return;const SH=P.parentNode;let upAt=0;
  new MutationObserver(()=>{if(SH.classList.contains("on")){if(!upAt)upAt=Date.now()}else upAt=0}).observe(SH,{attributes:true,attributeFilter:["class"]});
  smoothPanel(P,()=>SH.classList.contains("on")&&upAt&&Date.now()-upAt>300);
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.classList&&n.classList.contains("mask")){const t=Date.now(),sh=n.querySelector(".sheet");if(sh)smoothPanel(sh,()=>n.isConnected&&Date.now()-t>450)}})))
    .observe(document.body,{childList:true})})();
$("#sheet").addEventListener("click",e=>{if(e.target.id==="sheet")closeSheet()});
/* pulling a panel down from its top closes it: the main panel (#sheet) and every pop-up panel with nothing to save
   (sheetPull: a handle on top, no ×; a panel that saves keeps × for leaving without saving) */
function pullClose(pnl,close){let y0=null,dy=0;const sp=Motion.speed(),host=pnl.parentNode;pnl._pull=1;
  /* a drag that starts inside a list that scrolls on its own (the playlist grid) only scrolls it and never pulls the
     panel down; on the panel itself the pull starts only once it is scrolled to the top */
  const inner=t=>{for(let n=t;n&&n!==pnl;n=n.parentElement){if(n.scrollHeight>n.clientHeight+2&&/(auto|scroll)/.test(getComputedStyle(n).overflowY))return true}return false};
  pnl.addEventListener("touchstart",e=>{if(dy)rest(0);y0=null;dy=0;if(e.touches.length>1||pnl.closest(".pg")||inner(e.target))return;y0=pnl.scrollTop>0?-1:e.touches[0].clientY;sp.start(e.touches[0].clientY,e.timeStamp)},{passive:true});
  /* the panel is under the finger, the shade behind it clears as it goes */
  pnl.addEventListener("touchmove",e=>{if(y0==null)return;const y=e.touches[0].clientY;if(pnl.scrollTop>0||y0<0){y0=pnl.scrollTop>0?-1:y;sp.start(y,e.timeStamp);return}
    sp.move(y,e.timeStamp);const was=dy;dy=Math.max(0,y-y0);if(!dy&&!was)return;if(!was)pnl.getAnimations().forEach(a=>{if(a.effect.getKeyframes().some(k=>k.transform))a.cancel()});
    pnl.style.transition=pnl.style.animation="none";pnl.style.transform="translateY("+dy+"px)";Motion.shade(host,dy/(pnl.offsetHeight+40))},{passive:true});
  const rest=v=>{const y=dy;dy=0;pnl.style.transform="";Motion.rise(host,pnl,y,v);void pnl.offsetWidth;pnl.style.transition=""};
  /* let go: far enough or thrown down, it leaves at the finger's speed; otherwise (or when closing only went back a level) back up */
  pnl.addEventListener("touchend",e=>{const s=y0;y0=null;if(s==null||s<0||!dy)return;const v=sp.end(e.timeStamp);
    if(dy>90&&v>-.2||dy>24&&v>.5){pnl._go={y:dy,v};close();const up=host.isConnected&&(host.id!=="sheet"||host.classList.contains("on"));if(!up){dy=0;return}pnl._go=null;rest(0);return}rest(v)});
  pnl.addEventListener("touchcancel",()=>{y0=null;if(dy)rest(0)})}
pullClose($("#sheet .panel"),()=>closeSheet());
function sheetPull(m,close){const s=m.querySelector(".sheet");if(!s)return;if(pgWant()){pgMask(m);return}const x=s.querySelector(":scope > h3 [data-x],:scope > h3 [data-close],:scope > div > [data-close]");if(x)x.remove();
  s.classList.add("pull");s.insertAdjacentHTML("afterbegin",'<div class="grab"></div>');m._close=close;pullClose(s,close)}
/* going back: a settings panel closes to the menu it was opened from (SHEET_UP for sheets in the main panel,
   P1_BACK for the separate panels from js/p1settings.js); CUR_SHEET is the menu showing now */
let SHEET_UP=null,CUR_SHEET=null,P1_BACK=null;
/* the services' own app icons, as images so no skin can recolour them */
const BRAND={hc:'<img class="brand" alt="" src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Crect%20width%3D%2224%22%20height%3D%2224%22%20rx%3D%226%22%20fill%3D%22%233E86F5%22%2F%3E%3Cpath%20d%3D%22M12%2018.5s-6-3.8-6-8.6A3.4%203.4%200%200%201%2012%207.7a3.4%203.4%200%200%201%206%202.2c0%204.8-6%208.6-6%208.6z%22%20fill%3D%22%23fff%22%2F%3E%3C%2Fsvg%3E">',strava:'<img class="brand" alt="Strava" src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Crect%20width%3D%2224%22%20height%3D%2224%22%20rx%3D%226%22%20fill%3D%22%23FC4C02%22%2F%3E%3Cpath%20d%3D%22M10.2%204%205.6%2013h2.8l1.8-3.5L12%2013h2.8z%22%20fill%3D%22%23fff%22%2F%3E%3Cpath%20d%3D%22M14.8%2013l-1.4%202.8L12%2013h-2.1l3.5%207%203.5-7z%22%20fill%3D%22%23fff%22%20fill-opacity%3D%22.7%22%2F%3E%3C%2Fsvg%3E">',sp:'<img class="brand" alt="Spotify" src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%2212%22%20fill%3D%22%231ED760%22%2F%3E%3Cpath%20d%3D%22M6.2%209.2c4-1.2%208.3-.9%2011.6%201.1M6.9%2012.4c3.3-.9%206.9-.6%209.6%201M7.6%2015.4c2.6-.6%205.2-.4%207.4.8%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.8%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E">',co:'<img class="brand" alt="COROS" src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Crect%20width%3D%2224%22%20height%3D%2224%22%20rx%3D%225.5%22%20fill%3D%22%23000%22%2F%3E%3Cpath%20d%3D%22M12%204.6%2018.4%208.3v7.4L12%2019.4%205.6%2015.7V8.3z%22%20fill%3D%22none%22%20stroke%3D%22%23F0202E%22%20stroke-width%3D%222.3%22%20stroke-linejoin%3D%22round%22%2F%3E%3Cpath%20d%3D%22M12%208.6%2015%2010.3v3.4L12%2015.4%209%2013.7v-3.4z%22%20fill%3D%22none%22%20stroke%3D%22%23F0202E%22%20stroke-width%3D%221.6%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E">'};
/* the corners of every card on the pages: four steps (CR_STEPS, px), kept in tracktor-p1-cr on this phone; never set,
   each theme keeps its own (html[data-cr] in css/p1.css overrides the themes) */
const CR_STEPS=[4,8,16,24],CR_K=PK+"cr";
function crGet(){try{const v=localStorage.getItem(CR_K);return v==null||v===""?null:Math.max(0,Math.min(3,+v))}catch(e){return null}}
function crApply(){const v=crGet(),de=document.documentElement;if(v==null)delete de.dataset.cr;else de.dataset.cr=v}
crApply();
/* the step nearest to what the cards have now (a theme's own corners when none was picked) */
function crNow(){const v=crGet();if(v!=null)return v;const c=document.querySelector(".view.on .card,.view.on .dark,.view.on .tile");const r=c?parseFloat(getComputedStyle(c).borderTopLeftRadius)||24:24;
  let b=0;CR_STEPS.forEach((x,i)=>{if(Math.abs(x-r)<Math.abs(CR_STEPS[b]-r))b=i});return b}
/* the corner as a line, to true scale: each key shows exactly the curve it gives */
const crLine=r=>'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M4 30V'+(4+r)+(r?'A'+r+' '+r+' 0 0 1 '+(4+r)+' 4':'')+'H30"/></svg>';
/* the four corners, a row each; the cards of this very page bend as one is picked */
function crHtml(){const v=crNow();return CR_STEPS.map((q,i)=>setPick('data-cr="'+i+'"',i===v,q+" px",crLine(q))).join("")}
function crBind(){const t=document.querySelector("#sheet [data-crs]");if(!t)return;
  t.addEventListener("click",e=>{const b=e.target.closest("[data-cr]");if(!b||b.getAttribute("aria-checked")==="true")return;try{localStorage.setItem(CR_K,b.dataset.cr)}catch(err){}
    setPicked(b);crApply();SFX.tap()})}
/* Settings › Sound effects and › Haptics: all on or off, how loud or strong, then kind by kind; what's just been picked is
   heard or felt at once, as itself */
const FEEL_UI={
  snd:{t:()=>T('音效','Sound effects'),lv:()=>[T('音量','Volume'),T('小','Low'),T('中','Medium'),T('大','High')],
    k:()=>[["key",T('按键','Keys')],["sw",T('开关和拨数字','Switches and number dials')],["page",T('翻页','Pages')],["done",T('打勾和练完','Sets and sessions done')],["party",T('庆祝和拆礼物','Celebrations and gifts')]],
    go:k=>({key:()=>SFX.tap(),sw:()=>SFX.sw(),page:()=>SFX.open(),done:()=>SFX.tick(),party:()=>sndPlay("fx-conf",.8)})[k]()},
  hap:{t:()=>T('触感','Haptics'),lv:()=>[T('力度','Strength'),T('轻','Low'),T('中','Medium'),T('强','High')],
    k:()=>[["key",T('按键','Keys')],["step",T('拨动和滑动','Dials and swipes')],["hold",T('长按','Long press')],["done",T('打勾和练完','Sets and sessions done')]],
    go:k=>buzz(k)}};
/* three bars, one to three of them full */
const lvIcon=n=>'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'+[[4,13,7],[10,8.5,11.5],[16,4,16]].map(([x,y,h],i)=>'<rect x="'+x+'" y="'+y+'" width="4" height="'+h+'" rx="1.5"'+(i>n?' opacity=".28"':'')+'/>').join("")+'</svg>';
function feelSheet(w){const U=FEEL_UI[w],F=FEEL.get(w),L=U.lv();
  openSheet('<div class="sh-h"><h3>'+U.t()+'</h3></div>'
    +setGrp("",setSw('data-own="1" data-feel=""',F.on,U.t()))
    +'<div data-feelbox'+(F.on?'':' hidden')+'>'+setGrp(L[0],[2,1,0].map(i=>setPick('data-lv="'+i+'"',F.v===i,L[i+1],lvIcon(i))).join(""))
    +setGrp(T('哪些时候','When'),U.k().map(([k,t])=>setSw('data-own="1" data-feel="'+k+'"',!F.off.includes(k),t)).join(""))+'</div>',1);
  CUR_SHEET=()=>feelSheet(w);const box=$("#sheetBody");
  box.onclick=e=>{const b=e.target.closest("[data-feel],[data-lv]");if(!b||!box.contains(b))return;const F=FEEL.get(w);
    if(b.dataset.lv){F.v=+b.dataset.lv;FEEL.set(w,F);setPicked(b);SFX.tap();if(w==="hap")buzz("hold");return}
    const k=b.dataset.feel,on=b.getAttribute("aria-checked")!=="true",say=()=>SFX.sw();
    if(!on)say();if(k)F.off=on?F.off.filter(x=>x!==k):F.off.concat(k);else F.on=on;FEEL.set(w,F);b.setAttribute("aria-checked",on);
    if(on){if(k)U.go(k);else say();if(k&&w==="hap")sndPlay("detent",.55,1)}
    if(!k)box.querySelector("[data-feelbox]").hidden=!on}}
const sndSheet=()=>feelSheet("snd"),hapSheet=()=>feelSheet("hap");
/* Appearance: the cards' corners, the light (a knob), weather, dust after days off, celebrations */
function fxSheet(){const sw=(act,on,t)=>setSw('data-act="'+act+'"',on,t);
  openSheet('<div class="sh-h"><h3>'+T('圆角与特效','Corners & effects')+'</h3></div>'
    +'<h4 class="sthead">'+T('卡片圆角','Card corners')+'</h4><div class="card setgrp" data-crs role="radiogroup" aria-label="'+T('卡片圆角','Card corners')+'">'+crHtml()+'</div>'
    +'<h4 class="sthead">'+T('特效','Effects')+'</h4><div class="card setgrp" data-fxs>'
    +'<button class="opt" data-act="go" data-to="p1:weather"><span class="sp">'+T('天气','Weather')+'</span>'+ICON.right+'</button>'
    +sw("glass",glassOn(),T('半透明玻璃','Translucent glass'))+sw("dust",dustOn(),T('四天没练就落灰','Dust after four days off'))
    +sw("fx",fxOn(),T('庆祝效果','Celebrations'))+'</div>'
    /* the light of the lamp themes: its colour temperature, or the colour of the song's cover; greyed out on other themes */
    +'<h4 class="sthead">'+T('灯光','Light')+'</h4><div class="card setgrp"><div class="opt lamprow" aria-disabled="'+!lampTheme()+'"><span class="sp">'+T('色温','Colour temperature')+'</span>'
    +'<span class="lampk" role="radiogroup">'+LAMP_STOPS.map(([k,c])=>'<button type="button" class="lk" data-k="'+k+'" role="radio" aria-checked="'+(lampK()===k)+'" style="--c:rgb('+c+')" aria-label="'+k+'"'+(lampTheme()?'':' disabled')+'></button>').join("")+'</span></div>'
+sw("lampcov",lampCov(),T('灯光跟随歌曲封面','Light follows the song cover'))+'</div>',1);CUR_SHEET=fxSheet;crBind();
  const r=document.querySelector("#sheet .lampk");if(r)r.addEventListener("click",e=>{const b=e.target.closest(".lk");if(!b||!lampTheme())return;try{localStorage.setItem(PK+"lampk:"+lampTh(),b.dataset.k)}catch(err){}
    r.querySelectorAll(".lk").forEach(x=>x.setAttribute("aria-checked",x===b));SFX.tap();lampSync(true)})}
/* ---------- the lamp (THEMES lamp:1): --lamp on the root is the colour every glow is drawn in. A slider sets its
   colour temperature (amber → daylight → sky, the stops of the slider's track); "follow the cover" takes the colour
   of the playing song's cover instead, and when nothing plays it's the slider's colour again. --lamp is a registered
   colour with a 5 s transition (css), so it fades between them ---------- */
const LAMP={last:null,url:"",col:null,busy:"",cur:null,fade:0,raf:0};
const lampTheme=()=>"lamp" in document.documentElement.dataset;
/* each lamp theme keeps its own temperature (its THEMES lampK by default: warm glass amber, cobalt sky blue) */
const lampTh=()=>document.documentElement.dataset.theme,lampDef=()=>(THEMES.find(x=>x.id===lampTh())||{}).lampK??30;
const lampK=()=>{let v=null;try{v=localStorage.getItem(PK+"lampk:"+lampTh());if(v==null&&lampTh()==="halo")v=localStorage.getItem(PK+"lampk")}catch(e){}v=v==null?lampDef():+v;if(!isFinite(v))v=lampDef();return LAMP_STOPS.reduce((b,[k])=>Math.abs(k-v)<Math.abs(b-v)?k:b,0)};
const lampCov=()=>{try{return localStorage.getItem(PK+"lampcov")==="1"}catch(e){return false}};
const LAMP_STOPS=[[0,[255,201,77]],[35,[255,243,209]],[58,[255,255,255]],[75,[216,238,255]],[100,[125,205,242]]];
function lampTemp(k){let i=1;while(i<LAMP_STOPS.length-1&&k>LAMP_STOPS[i][0])i++;const [a,ca]=LAMP_STOPS[i-1],[b,cb]=LAMP_STOPS[i],t=Math.min(1,Math.max(0,(k-a)/(b-a)));
  return "rgb("+ca.map((v,j)=>Math.round(v+(cb[j]-v)*t)).join(",")+")"}
/* a cover's light: the average of its colourful pixels, pushed to a bright lamp of the same hue */
function lampFromImage(url){return new Promise(res=>{const im=new Image();im.crossOrigin="anonymous";im.onload=()=>{try{const c=document.createElement("canvas");c.width=c.height=16;const x=c.getContext("2d");x.drawImage(im,0,0,16,16);
  const d=x.getImageData(0,0,16,16).data;let r=0,g=0,b=0,w=0;for(let i=0;i<d.length;i+=4){const mx=Math.max(d[i],d[i+1],d[i+2]),mn=Math.min(d[i],d[i+1],d[i+2]),s=mx?(mx-mn)/mx:0,k=.05+s*s;r+=d[i]*k;g+=d[i+1]*k;b+=d[i+2]*k;w+=k}
  r/=w;g/=w;b/=w;const mx=Math.max(r,g,b)||1,f=255/mx;res("rgb("+[r,g,b].map(v=>Math.round(Math.min(255,v*f*.85+255*.15))).join(",")+")")}catch(e){res(null)}};im.onerror=()=>res(null);im.src=url})}
function lampSync(now){if(!lampTheme())return;const s=typeof SP!=="undefined"&&SP.st,url=lampCov()&&s&&s.playing&&s.art?s.art:"";
  if(url&&url!==LAMP.url){if(LAMP.busy===url)return;LAMP.busy=url;lampFromImage(url).then(c=>{LAMP.busy="";LAMP.url=url;LAMP.col=c;lampSync()});return}
  const col=url&&LAMP.col?LAMP.col:lampTemp(lampK());lampTo(col,now||LAMP.last==null)}
/* to a new light: at once (the slider, the first light of a visit), or a fade over 1 s in 3 steps. A colour close to
   the one already aimed at is left alone, so a cover that comes back as a fresh picture doesn't restart the fade */
const lampRGB=c=>(String(c).match(/\d+/g)||[255,180,92]).slice(0,3).map(Number);
function lampTo(col,now){const de=document.documentElement,to=lampRGB(col);
  if(LAMP.last&&!now&&lampRGB(LAMP.last).reduce((a,v,k)=>a+Math.abs(v-to[k]),0)<24)return;LAMP.last=col;clearInterval(LAMP.fade);
  const set=c=>de.style.setProperty("--lamp","rgb("+c.map(Math.round).join(",")+")");
  if(now||!LAMP.cur){LAMP.cur=to;if(!LAMP.raf)LAMP.raf=requestAnimationFrame(()=>{LAMP.raf=0;set(LAMP.cur)});return}
  const from=LAMP.cur.slice();let n=0;LAMP.fade=setInterval(()=>{n++;const t=n/3;LAMP.cur=from.map((v,k)=>v+(to[k]-v)*t);set(LAMP.cur);if(n>=3)clearInterval(LAMP.fade)},333)}
/* Settings, grouped by what things are for: appearance, training, body & goals, food log, health data, music, backup */
/* the current value at the right of a Settings row, seen without going in */
const optVal=t=>t?'<b class="optv n">'+esc(t)+'</b>':'';
function setVals(){const s=state.settings||{},pl=s.plan,on=(k,v)=>{try{return localStorage.getItem(k)===v}catch(e){return false}},g=[];
  const ds=engFree()?[]:planKinds().map(k=>{const d=dayName(k);return T(d.zh,d.en||d.zh)}),plan=!ds.length?T("自由练","Free"):ds.length<3?ds.join(" · "):T(ds.length+" 天",ds.length+" days");
  if(s.w)g.push(s.w+" kg");if(s.z)g.push(s.z+" cm");if(!g.length&&s.fat)g.push("−"+s.fat+" kg");if(!g.length&&s.p)g.push(fmt(+s.p));
  const src=[[typeof readCorosToken==="function"&&readCorosToken(),BRAND.co],[typeof stravaOn==="function"&&stravaOn(),BRAND.strava],[IN_APP&&on("tracktor-hc","1"),BRAND.hc]].filter(x=>x[0]).map(x=>x[1]);
  const mu={sys:ICON.phonemusic,free:typeof SRC_I!=="undefined"&&SRC_I.radio,on:BRAND.sp}[typeof spMode==="function"?spMode():""];
  const bk=typeof lastBackupTs==="function"&&lastBackupTs();
  return {plan:optVal(plan),profile:optVal(s.h?s.h+" cm":""),goals:optVal(g.join(" · ")),diet:optVal(+s.gd>0?"−"+fmt(+s.gd)+" kcal":""),
    sources:src.length?'<span class="optb">'+src.join("")+'</span>':"",music:mu?'<span class="optb muted">'+mu+'</span>':"",backup:optVal(bk?dayLabel(today(new Date(bk))):"")}}
/* one group of rows (after Gentler Streak): a small grey heading, one flat card, a row per setting: its name, what it's set to in bold, an arrow */
const setGrp=(t,h)=>(t?'<h4 class="sthead">'+t+'</h4>':'')+'<div class="card setgrp">'+h+'</div>';
const setSw=(at,on,t,off)=>'<button class="opt" type="button" '+at+' role="switch" aria-checked="'+on+'"'+(off?' aria-disabled="true" disabled':'')+'><span class="sp">'+t+'</span><span class="sw" aria-hidden="true"></span></button>';
/* one of a few: a row each, a tick on the one chosen */
const setPick=(at,on,t,ic)=>'<button class="opt" type="button" '+at+' role="radio" aria-checked="'+on+'">'+(ic||'')+'<span class="sp">'+t+'</span><i class="stick" aria-hidden="true">'+ICON.check+'</i></button>';
const setPicked=b=>b.parentNode.querySelectorAll('[role="radio"]').forEach(x=>x.setAttribute("aria-checked",x===b));
/* the same as a small menu from the bottom, for a row of Settings: list [key, words], go(key) once picked */
function pickMenu(t,list,cur,go){const S=p1Sheet(t,'<div class="card setgrp" role="radiogroup" translate="no">'+list.map(([k,l])=>setPick('data-k="'+k+'"',k===cur,l)).join("")+'</div>',' ');
  S.m.classList.add("pick");S.m.querySelectorAll("[data-k]").forEach(b=>b.addEventListener("click",()=>{SFX.tap();const k=b.dataset.k;S.close();if(k!==cur)go(k)}))}
const MODES=()=>[["auto",T("跟随手机","Follow the phone")],["light",T("亮","Light")],["dark",T("暗","Dark")]],LANGS=[["zh","简体中文"],["zht","繁體中文"],["en","English"]];
const langNow=()=>HANT?"zht":LANG,modeNow=()=>{try{return localStorage.getItem(PK+"mode")||"auto"}catch(e){return "auto"}};
function meSheet(){
  const menu=(act,t,x)=>'<button class="opt" data-act="'+act+'"><span class="sp">'+t+'</span>'+(x||"")+ICON.right+'</button>',row=(to,t,x)=>menu('go" data-to="p1:'+to,t,x),V=setVals(),
    de=document.documentElement.dataset,fixed="fixed" in de,th=THEMES.find(x=>x.id===de.theme)||THEMES[0],ic=ICONS.find(x=>x[0]===iconCur())||[],LV=[T("轻","Low"),T("中","Medium"),T("强","High")],SV=[T("小","Low"),T("中","Medium"),T("大","High")],
    lv=(k,L)=>{const F=FEEL.get(k);return optVal(F.on?L[F.v]:T("关","Off"))};
  openSheet('<div class="sh-h"><h3>'+T('设定','Settings')+'</h3></div>'
    +(typeof inboxCount==="function"&&inboxCount()?setGrp("",menu("inbox",T('信箱','Inbox'),inboxUnread()?'<b class="ibadge in">'+inboxUnread()+'</b>':'')):'')
    +setGrp(T('训练','Training'),row("plan",T("训练日","Training days"),V.plan)+row("merge",T("合并动作","Merge moves"))+row("goals",T("目标","Goals"),V.goals)+row("profile",T("个人资料","Profile"),V.profile))
    +setGrp(T('外观','Appearance'),
      (fixed?'':menu("modemenu",T('明暗','Light and dark'),optVal(MODES().find(x=>x[0]===modeNow())[1])))
      +menu("langmenu",T('语言','Language'),'<span translate="no">'+optVal(LANGS.find(x=>x[0]===langNow())[1])+'</span>')
      +menu("shop",T('主题','Themes'),optVal(T(th.zh,th.en)))+menu("iconmenu",T('App 图标','App icon'),optVal(ic[1]?T(ic[1],ic[2]):""))
      +'<button class="opt" data-act="arrgo"><span class="sp">'+T('整理卡片','Arrange cards')+'</span>'+ICON.right+'</button>'
      +menu("fxmenu",T('圆角与特效','Corners & effects'))+(IN_APP?setSw('data-act="full"',fullOn(),T('全屏','Full screen')):''))
    +setGrp(T('声音与触感','Sound & touch'),menu("sndmenu",T('音效','Sound effects'),lv("snd",SV))+menu("hapmenu",T('触感','Haptics'),lv("hap",LV)))
    +setGrp(T('数据','Data'),menu("dietmenu",T("饮食记账","Food log"),V.diet)+row("sources",T("数据来源","Data sources"),V.sources)+row("music",T("音乐","Music"),V.music))
    +setGrp(T('分享与备份','Share & back up'),menu("board",T("看板","Board"))+row("report",T("给 AI 的报告","Report for your AI"))+row("backup",T("备份进度","Backup"),V.backup))
    +(ap=>'<'+ap+' class="verrow muted" data-fpsver>'+T('薄g ','bG ')+($("#ver")?$("#ver").textContent:"")+'<span data-build>'+(APP_BUILD?' · '+APP_BUILD:'')+'</span>'+(IN_APP?'<b class="pill ac" data-upver hidden></b>':'')+'</'+ap.split(" ")[0]+'>')(IN_APP?'button type="button"':'p')
    +'<div class="u-f12 u-mt8 u-tc muted">'+infoHtml("disclaimer")+'</div>',1);CUR_SHEET=meSheet;if(window.appUpdate)appUpdate.paint();
  if(!APP_BUILD)appBuild().then(b=>{const e=document.querySelector("#sheet [data-build]");if(b&&e)e.textContent=" · "+b;if(window.appUpdate)appUpdate.paint()})}
/* the installed package's build number (757, 767…) after the version, in the App only: which package is on the phone */
let APP_BUILD="";
function appBuild(){const A=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.App;if(!A||!A.getInfo)return Promise.resolve("");
  return A.getInfo().then(i=>APP_BUILD=String(i&&i.build||"")).catch(()=>"")}
addEventListener("load",()=>appBuild())
/* Settings › Food log: everything about the food diary in one place */
function dietSheet(){const row=(to,ic,t,x)=>'<button class="opt" data-act="go" data-to="'+to+'">'+(ic||'')+'<span class="sp">'+t+'</span>'+(x||"")+ICON.right+'</button>',t=today();
  const ai=typeof aiReady==="function"&&aiReady(),trip=!!(state.settings.trip&&state.settings.trip.on);
  openSheet('<div class="sh-h"><h3>'+T('饮食记账','Food log')+'</h3></div>'
    +'<div class="card setgrp">'+row("p1:ai","",T("AI 拍照记账","AI photo logging"),ai?'<i class="dot-on" aria-label="'+T("已开启","On")+'"></i>':'')
    +row("p1:table","",T("饮食表格","Food table"),sheetOK()?SRC_ON():"")+row("p1:aifmt","",T("给 AI 的记账格式","Format for your food-logging AI"))+'</div>'
    +'<h4 class="sthead">'+T('每日目标','Daily targets')+'</h4><div class="card setgrp">'
    +RING.map(r=>r.k==="kcal"?row("p1:dg_kcal",'<i class="kd" style="background:'+r.c+'"></i>',T("每日缺口","Daily deficit"),'<b class="optv n">'+(+state.settings.gd>0?fmt(+state.settings.gd)+' kcal':'–')+'</b>'):row("p1:dg_"+r.k,'<i class="kd" style="background:'+r.c+'"></i>',T(r.zh,r.en),'<b class="optv n">'+(ringGoal(r.k,t)>0?fmt(Math.round(ringGoal(r.k,t)))+' '+r.u:'–')+'</b>')).join("")+'</div>'
    +'<h4 class="sthead">'+T('消耗','Burn')+'</h4><div class="card setgrp">'+row("p1:watch","",T("手表热量","Watch calories"),'<b class="optv">'+(state.settings.watchFull?T("全算","In full"):T("打折","Discounted"))+'</b>')
    +row("p1:trip","",T("旅行模式","Travel mode"),trip?'<i class="dot-on" aria-label="'+T("开着","On")+'"></i>':'')+'</div>',1);CUR_SHEET=dietSheet}
/* ---------- header, dock, routing ---------- */
/* the page title shrinks to fit beside the header buttons (wide theme fonts, long English words) */
function paintHeader(v){const d=new Date();$("#today").textContent=LANG==="en"?["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][d.getDay()]+", "+MON_EN[d.getMonth()]+" "+d.getDate():(d.getMonth()+1)+"月"+d.getDate()+"日 周"+WD[d.getDay()];
  /* the page's title is its icon from the dock, drawn large; the name stays for screen readers */
  const t=$("#title"),ic=document.querySelector('.dock [data-v="'+v+'"] svg');t.innerHTML=ic?ic.outerHTML:"";t.setAttribute("aria-label",{train:T("训练","Train"),diet:T("饮食","Diet"),prog:T("统计","Stats")}[v]);
  const trip=(state.settings||{}).trip;if(v==="diet"&&trip&&trip.on)t.insertAdjacentHTML("beforeend",'<i class="tripb" aria-label="'+T("旅行模式","Travel mode")+'">'+TRIP_SVG+'</i>');
  /* held on the diet page: travel mode goes on and its panel opens */
  holdBind(t,()=>{if(cur!=="diet")return;const g=state.settings=state.settings||{};if(!(g.trip&&g.trip.on)){g.trip={on:1,kcal:(g.trip&&+g.trip.kcal)||tripDefault(),from:today()};lsSave();paintHeader("diet")}
    if(typeof p1Open==="function")p1Open("trip")});}
/* a tab switched: the new page takes a short step in from the side it lies on (dir) as it appears, at once and once; no
   page slides across the screen. main moves, on the phone's compositor */
const pageMain=document.querySelector("main");
function pageStep(dir){if(!dir||!pageMain.animate)return;pageMain.getAnimations().forEach(a=>a.cancel());if(Motion.calm()){Motion.fade(pageMain);return}
  pageMain.animate([{transform:"translate3d("+dir*40+"px,0,0)",opacity:0},{transform:"translate3d(0,0,0)",opacity:1}],{duration:200,easing:"cubic-bezier(.22,1,.36,1)"})}
/* the dock's highlight runs on springs, one for each of its two edges (like tg-music's liquid pill): the edge in front
   is stiff and arrives first, the one behind is soft and catches up, so on the move the highlight stretches into a drop
   and gathers back as it lands (taller when squeezed, flatter when stretched). In the liquid-glass theme (html.lqt,
   css/parts/liquid.css) a third, quick spring lifts it while it moves or is held: it grows into a lens (--la its
   opacity, --lp the resting pane's) by its real width and height, so its corners never change. Each frame is worked
   out in three small steps, so a slow frame doesn't change the feel. Only transform, width, height and two numbers
   change per frame. */
const PCS=(()=>{const d=document.querySelector(".dock"),pc=d.querySelector(".pc"),still=matchMedia("(prefers-reduced-motion: reduce)");
  const LEAD={k:460,c:29},TRAIL={k:120,c:13},HOLD={k:700,c:40},PLAIN={k:220,c:27};
  let x1=0,x2=0,v1=0,v2=0,t1=0,t2=0,L=1,lv=0,drag=false,raf=0,lt=0,init=false,rnd=0,H=48;pc.style.transition="none";pc.style.left="6px";
  const put={},set=(k,v)=>{if(put[k]!==v){put[k]=v;if(k[0]==="-")pc.style.setProperty(k,v);else pc.style[k]=v}};
  const lq=()=>document.documentElement.classList.contains("lqt");
  const paint=()=>{const w=Math.max(10,x2-x1),c=(x1+x2)/2;
    if(lq()){const rest=Math.max(10,t2-t1),sy=Math.max(.8,Math.min(1.12,1-(w-rest)/rest*.2)),up=(L-1)*1.9,G=Math.min(1,Math.max(0,(L-1)/.1)),
        bw=w+up*H,bh=H*(1+up)*sy;set("width",bw.toFixed(1)+"px");set("height",bh.toFixed(1)+"px");
      set("transform","translate("+(c-bw/2).toFixed(1)+"px,"+((H-bh)/2).toFixed(1)+"px)");
      d.classList.toggle("dk-lens",G>.15);if(window.lqDock)lqDock(G>.15,6+c-bw/2,6+(H-bh)/2,bw,bh);set("--la",Math.min(1,G*1.6).toFixed(2));set("--lp",Math.max(0,1-G*1.4).toFixed(2))}
    else{set("width",w.toFixed(1)+"px");set("height","");set("transform","translateX("+(c-w/2).toFixed(1)+"px)");d.classList.remove("dk-lens");if(window.lqDock)lqDock(false)}};
  const step=t=>{raf=0;const all=lt?Math.min(.034,(t-lt)/1000):.016;lt=t;const glass=lq();
    for(let n=0;n<3;n++){const dt=all/3,right=(t1+t2)/2>=(x1+x2)/2,a=drag?HOLD:!glass?PLAIN:right?TRAIL:LEAD,b=drag?HOLD:!glass?PLAIN:right?LEAD:TRAIL;
      v1+=(-a.k*(x1-t1)-a.c*v1)*dt;x1+=v1*dt;v2+=(-b.k*(x2-t2)-b.c*v2)*dt;x2+=v2*dt;
      const mv=drag||Math.abs(x1-t1)+Math.abs(x2-t2)>3,goal=glass?(drag?1.2:mv?1.1:1):1;lv+=(-260*(L-goal)-24*lv)*dt;L+=lv*dt}
    const done=!drag&&Math.abs(x1-t1)<.2&&Math.abs(x2-t2)<.2&&Math.abs(v1)+Math.abs(v2)<3&&Math.abs(L-1)<.003&&Math.abs(lv)<.02;
    if(done){x1=t1;x2=t2;v1=v2=lv=0;L=1;lt=0}paint();if(!done)raf=requestAnimationFrame(step)};
  const go=()=>{if(!raf){lt=0;raf=requestAnimationFrame(step)}};
  return {to(nx,nw,snap){t1=nx;t2=nx+nw;H=pc.offsetHeight&&!lq()?pc.offsetHeight:H;if(snap||!init||still.matches){x1=t1;x2=t2;v1=v2=lv=0;L=1;init=true;rnd=0;paint();return}
    if(rnd){/* round the end: it grows out of the other edge of the dock */const w=nw*.3;x1=rnd>0?t1:t2-w;x2=x1+w;v1=v2=0;rnd=0;paint()}go()},round(d){rnd=d},
    drag(nx){const w=t2-t1;drag=true;t1=nx;t2=nx+w;go()},release(){drag=false;go()},get x(){return (x1+x2)/2-(t2-t1)/2},get w(){return t2-t1}}})();
function placePc(anim){if(dockDrag.on)return;const b=document.querySelector('.dock [aria-selected="true"]');if(b)PCS.to(b.offsetLeft-6,b.offsetWidth,!anim)}
let cur="train";
/* with the calendar folded on the training page there is room: the mini player grows into a big card */
/* a keyboard, a switch or a screen reader on something that acts as a key without being a <button>: Enter and space tap it */
document.addEventListener("keydown",e=>{const t=e.target;if(e.defaultPrevented||(e.key!=="Enter"&&e.key!==" ")||!t.matches||!t.matches("[role=button][tabindex]:not(button)"))return;e.preventDefault();t.click()});
function miniSize(){document.body.classList.toggle("mini-big",cur==="train"&&!monthOpen)}
function show(v,anim,keep){if(!(dockEd&&dockEd.on)){dockApply();if(!dockOk(v))v=dockFirst()}if(v!==cur)viewsBack();const at=k=>dockTabs().findIndex(b=>b.dataset.v===k),dir=anim===true?Math.sign(at(v)-at(cur)):anim||0;cur=v;dustApply();miniSize();document.querySelectorAll(".view").forEach(x=>{const on=x.id==="v-"+v;x.classList.toggle("on",on);x.style.animation=anim?"none":""});/* anim: it steps in from its side (pageStep; ±1 says which), so it has no rise of its own */
  document.querySelectorAll(".dock button").forEach(b=>b.setAttribute("aria-selected",b.dataset.v===v));
  if(!(VPRE[v]===VDV&&VPRE.cur!==v))VIEWS[v]();VPRE[v]=VDV;VPRE.cur=v;paintHeader(v);pageStep(dir);requestAnimationFrame(()=>placePc(anim));
  try{localStorage.setItem(PK+"tab",v)}catch(e){}if(!keep)scrollTo({top:0});viewsAhead()}
/* the tabs beside the open one are drawn ahead while the phone is idle, so going to one (a swipe, a tap on the dock)
   only shows it; anything saved (lsSave) or redrawn (renderAll) makes them stale and they are drawn again */
const VIEWS={train:()=>renderTrainView(),diet:()=>renderDietView(),prog:()=>renderProgView()},VPRE={};let VDV=0,VAT=0;
(function(){const ls=window.lsSave;if(typeof ls==="function")window.lsSave=function(){VDV++;return ls.apply(this,arguments)};
  const ra=window.renderAll;window.renderAll=function(){VDV++;return ra.apply(this,arguments)}})();
/* one tab per quiet moment, never while a finger is down or just after (a swipe, a scroll), nor while a panel or
   the focus page is up; a busy moment tries again a little later */
let VTOUCH=0;const VFAIL={};addEventListener("touchstart",()=>{VTOUCH=Date.now()},{passive:true,capture:true});addEventListener("touchend",()=>{VTOUCH=Date.now()},{passive:true,capture:true});
function viewsAhead(){clearTimeout(VAT);VAT=setTimeout(()=>{const go=d=>{const quiet=Date.now()-VTOUCH>900&&!(typeof run!=="undefined"&&run)&&!$("#sheet").classList.contains("on")&&!document.querySelector("body>.mask");
    if(!quiet||(d&&d.timeRemaining&&d.timeRemaining()<8)){viewsAhead();return}
    const b=dockTabs().find(b=>{const v=b.dataset.v;return v!==cur&&VPRE[v]!==VDV&&VFAIL[v]!==VDV&&VIEWS[v]});if(!b)return;const v=b.dataset.v;
    try{VIEWS[v]();VPRE[v]=VDV;const el=$("#v-"+v);if(el){el.classList.add("warm");void el.offsetHeight;/* its entrance is over before it is seen */el.getAnimations({subtree:true}).forEach(a=>{if(a.effect&&isFinite(a.effect.getComputedTiming().endTime))a.finish()});el.classList.remove("warm")}}catch(e){VFAIL[v]=VDV}viewsAhead()};
  if(window.requestIdleCallback)requestIdleCallback(go);else go()},900)}
document.querySelector(".dock").addEventListener("click",e=>{if(dockEd.on){dockEdClick(e);return}if(dockDrag.done){dockDrag.done=false;return}const b=e.target.closest("[data-v]");if(b&&b.getAttribute("aria-selected")!=="true"){SFX.tap();show(b.dataset.v,true)}});
/* a sideways swipe on a page goes to the tab beside it (left: the next one). The page follows the finger a little
   (a third, rubber-banded at the ends; transform only); it changes only past a third of the screen, or a quick flick past 64 px, and
   only when the swipe is clearly sideways (twice as far across as down). Not from anything that swipes or drags
   itself: the top card of a stack (training cards, calendar; its peeks and the gaps between cards do swipe), flip cards, bricks, charts, knobs, the music bar, the dock, fields, sideways
   scrollers; not with a panel open, in the focus page or while arranging cards. Whether the finger is on a sideways
   scroller is asked only once a swipe turns out sideways (reading styles at every touch cost frames) */
(function(){let st=null;const NO=".fstack>.fs-top,.bricks,.chart,.tchart,.mchart,.knob,.dock,#mini,.goals4,input,textarea,select,[data-noswipe],.feelbar";
  const flipCard=t=>{const c=t.closest(".hcard,.goalcard,.mcard,#gapCard");return c&&c.querySelector(".gflip")};
  const scroller=t=>{for(let e=t;e&&e!==document.body;e=e.parentElement){const o=getComputedStyle(e).overflowX;if((o==="auto"||o==="scroll")&&e.scrollWidth>e.clientWidth+2)return true}return false};
  const view=()=>document.querySelector(".view.on");
  /* the empty page around the cards: below the last one, beside and between the music bar and the dock */
  const bare=t=>t===document.body||t===document.documentElement||t.matches("main,.wrap");
  const busy=()=>(typeof run!=="undefined"&&run)||$("#sheet").classList.contains("on")||document.querySelector("body>.mask")||(typeof arrEdit!=="undefined"&&(arrEdit||tileEdit))||(dockEd&&dockEd.on);
  const sp=Motion.speed(),at=x=>"translate3d("+x+"px,0,0)";
  const reset=(v,anim,vx)=>{if(!v)return;const x=v.style.transform?new DOMMatrixReadOnly(getComputedStyle(v).transform).m41:0,clr=()=>{v.style.willChange=""};v.style.transition=v.style.transform="";if(anim)Motion.run(v,x,0,{at,v:vx,done:clr});else clr()};
  /* whatever ends the swipe other than a lift (a second finger, as in a three-finger screenshot; the system taking the
     touch; the card under the finger redrawn away) puts the page back: it must never stay off to one side */
  const drop=()=>{const s=st;st=null;if(s&&s.v)reset(s.v,true)};
  addEventListener("touchstart",e=>{drop();if(e.touches.length!==1||busy())return;const t=e.target;const y=e.touches[0].clientY,top=t.closest&&t.closest(".fstack>.fs-top"),edge=top&&typeof fsEdge==="function"&&fsEdge(top,y);
    if(!t.closest||!(t.closest(".view.on")||t.closest(".hdr,header")||bare(t))||(t.closest(NO)&&!edge)||flipCard(t))return;
    st={x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now(),lock:null,dx:0,el:t};sp.start(st.x,e.timeStamp);
    /* a node taken out of the page still gets its touch events, but they no longer reach the window */
    const gone=()=>{if(!t.isConnected)drop()};t.addEventListener("touchend",gone,{once:true,passive:true});t.addEventListener("touchcancel",gone,{once:true,passive:true})},{passive:true});
  addEventListener("touchmove",e=>{if(!st)return;const dx=e.touches[0].clientX-st.x,dy=e.touches[0].clientY-st.y;
    if(!st.lock){if(Math.abs(dx)<12&&Math.abs(dy)<12)return;st.lock=Math.abs(dx)>Math.abs(dy)*2?"x":"y";if(st.lock==="y"||scroller(st.el)){st=null;return}}
    sp.move(e.touches[0].clientX,e.timeStamp);st.dx=dx;const tabs=dockTabs(),i=tabs.findIndex(b=>b.dataset.v===cur),end=(dx<0&&i>=tabs.length-1)||(dx>0&&i<=0),v=view();
    if(v){st.v=v;if(!v.style.willChange)v.style.willChange="transform";v.style.transition="none";v.style.transform="translate3d("+(end?dx/8:dx/3).toFixed(1)+"px,0,0)"}},{passive:true});
  addEventListener("touchend",e=>{if(!st||st.lock!=="x"){st=null;return}const vx=sp.end(e.timeStamp)/3,dx=st.dx,ms=Date.now()-st.t,v=view();st=null;
    const tabs=dockTabs(),i=tabs.findIndex(b=>b.dataset.v===cur),j=i+(dx<0?1:-1),far=Math.abs(dx)>innerWidth/3,flick=Math.abs(dx)>64&&Math.abs(dx)/ms>.5;
    if(!(far||flick)||j<0||j>=tabs.length){reset(v,true,vx);return}
    if(typeof fsEatClick==="function")fsEatClick();reset(v,false);SFX.flip();
    show(tabs[j].dataset.v,true)},{passive:true});
  addEventListener("touchcancel",drop,{passive:true})})();
/* sliding a finger along the dock drags the highlight with it. A flick goes one tab over, never two, however fast: until
   the finger slows down (FLICK_V px/s, and half a second has passed) the highlight stays within a tab of where it began, and
   speed only gives the direction. Past either end it comes round to the other one (PCS.round). A slow drag goes as far as it is taken */
const dockDrag={x0:0,on:false,done:false,base:0};
(()=>{const d=document.querySelector(".dock"),bs=dockTabs,FLICK_MS=300,FLICK_V=300;let id=null,last=null,lx=0,lt=0,v=0,x=0,raw=0,v0="",t0=0,tf=0,quick=true;
  const near=c=>{let best=null,bd=1e9;bs().forEach(b=>{const m=b.offsetLeft+b.offsetWidth/2,k=Math.abs(m-c);if(k<bd){bd=k;best=b}});return best};
  const lim=()=>{const L=bs();return [L[0].offsetLeft-6,L[L.length-1].offsetLeft+L[L.length-1].offsetWidth-PCS.w-6]};
  const at=()=>Math.max(0,bs().findIndex(b=>b.dataset.v===v0)),mid=b=>b.offsetLeft+b.offsetWidth/2-6-PCS.w/2;
  d.addEventListener("pointerdown",e=>{if(dockEd.on)return;id=e.pointerId;dockDrag.x0=e.clientX;dockDrag.on=false;dockDrag.base=PCS.x;v0=cur});
  d.addEventListener("pointermove",e=>{if(e.pointerId!==id)return;const dx=e.clientX-dockDrag.x0;
    if(!dockDrag.on){if(Math.abs(dx)<8)return;dockDrag.on=true;d.setPointerCapture(id);last=null;lx=e.clientX;lt=t0=tf=e.timeStamp;v=0;quick=true}
    const dt=(e.timeStamp-lt)/1000;if(dt>0){v=.65*(e.clientX-lx)/dt+.35*v;lx=e.clientX;lt=e.timeStamp}
    if(Math.abs(v)>=FLICK_V)tf=e.timeStamp;if(e.timeStamp-t0>500&&e.timeStamp-tf>120)quick=false;
    const [lo,hi]=lim();raw=dockDrag.base+dx;x=raw<lo?lo-(lo-raw)*.3:raw>hi?hi+(raw-hi)*.3:raw;
    if(quick){const L=bs(),i=at();if(i>0)x=Math.max(x,mid(L[i-1]));if(i<L.length-1)x=Math.min(x,mid(L[i+1]))}
    PCS.drag(x);
    const b=near(Math.max(lo,Math.min(hi,x))+6+PCS.w/2);if(b!==last){if(last)SFX.detent();last=b;if(b.getAttribute("aria-selected")!=="true")show(b.dataset.v,true)}});
  const end=e=>{if(e.pointerId!==id)return;id=null;if(!dockDrag.on)return;dockDrag.on=false;dockDrag.done=true;setTimeout(()=>{dockDrag.done=false},350);
    if(e.timeStamp-lt>90||e.type==="pointercancel")v=0;
    const L=bs(),n=L.length,i=at(),[lo,hi]=lim(),dir=Math.sign(raw-dockDrag.base),fast=e.type!=="pointercancel"&&(Math.abs(v)>FLICK_V&&Math.sign(v)===dir||(quick&&e.timeStamp-t0<FLICK_MS&&Math.abs(raw-dockDrag.base)>=24));let b=near(Math.max(lo,Math.min(hi,x))+6+PCS.w/2),round=0;
    const j=L.indexOf(b),over=dir>0?raw-hi:lo-raw,out=n>1&&(dir>0?i===n-1:i===0);
    if(out){if(fast||(e.type!=="pointercancel"&&over>L[i].offsetWidth/2)){round=dir;b=L[dir>0?0:n-1]}}
    else if(fast&&Math.abs(j-i)<2&&(j-i)*dir>=0)b=L[i+dir];
    PCS.release();if(!b)return;
    if(b.getAttribute("aria-selected")!=="true"){if(round)PCS.round(round);SFX.flip();show(b.dataset.v,round||true)}else placePc(true)};
  d.addEventListener("pointerup",end);d.addEventListener("pointercancel",end)})();
/* arranging the dock: a long hold (HOLD_LONG_MS) on it starts editing: the tabs wiggle and show only their icons, a
   drag sideways moves one (the others slide aside). Above each tab, clear of it so a drag never hits it, a small key:
   − closes the tab, + brings a closed one back (shown faded); the tab itself only drags. One tab always stays. The disk key or a tap anywhere outside ends; if the page on screen lost its
   tab, the first tab's page comes up; the back key undoes it all. Kept in settings.dock {order, off} (so it travels in backups) */
const DOCK_V=["diet","train","prog"];var dockEd={on:false,moved:false};
function dockCfg(){const c=(state.settings||{}).dock||{},order=(Array.isArray(c.order)?c.order:[]).filter(v=>DOCK_V.includes(v));
  DOCK_V.forEach(v=>{if(!order.includes(v))order.push(v)});return {order,off:(Array.isArray(c.off)?c.off:[]).filter(v=>DOCK_V.includes(v)).slice(0,2)}}
function dockTabs(){return [...document.querySelectorAll(".dock [data-v]:not([hidden])")]}
function dockOk(v){return !dockCfg().off.includes(v)}
function dockFirst(){return dockCfg().order.find(dockOk)||"train"}
function dockName(v){return {diet:T("饮食","Diet"),train:T("训练","Train"),prog:T("统计","Stats")}[v]}
function dockApply(){const d=document.querySelector(".dock"),c=dockCfg(),ed=dockEd.on,now=[...d.querySelectorAll("[data-v]")].map(b=>b.dataset.v);
  if(now.join()!==c.order.join())c.order.forEach(v=>d.insertBefore(d.querySelector('[data-v="'+v+'"]'),d.querySelector(".dk-done")));
  d.classList.toggle("dk-max",c.off.length>=2);
  d.querySelectorAll("[data-v]").forEach(b=>{const o=c.off.includes(b.dataset.v),n=dockName(b.dataset.v);b.hidden=o&&!ed;b.classList.toggle("dk-off",o&&ed);
    b.setAttribute("aria-label",n);const k=b.querySelector(".dk-b");if(k)k.setAttribute("aria-label",o?T("加回","Add back: ")+n:T("关掉","Close: ")+n)})}
const DOCK_MINUS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 12h12"/></svg>';
function dockSave(c){state.settings.dock={order:c.order,off:c.off};lsSave()}
function dockEdit(on){const d=document.querySelector(".dock");if(dockEd.on===on)return;dockEd.on=on;d.classList.toggle("editing",on);
  if(on){dockEd.snap=JSON.stringify(state.settings.dock||null);d.querySelectorAll("[data-v]").forEach(b=>{b.setAttribute("aria-selected","false");b.insertAdjacentHTML("beforeend",'<i class="dk-b" role="button">'+DOCK_MINUS+ICON.plus+'</i>')});
    d.insertAdjacentHTML("beforeend",'<button class="dk-done" aria-label="'+T("完成","Done")+'">'+SAVE_ICON+'</button>')}
  else{d.querySelectorAll(".dk-b,.dk-done").forEach(x=>x.remove());d.querySelectorAll("[data-v]").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.v===cur)))}
  dockApply();if(!on){if(!dockOk(cur))show(dockFirst(),true);else requestAnimationFrame(()=>placePc(false))}}
/* the back key while arranging: everything goes back to how it was before the hold */
function dockCancel(){const o=JSON.parse(dockEd.snap||"null");if(o)state.settings.dock=o;else delete state.settings.dock;lsSave();dockEdit(false)}
function dockEdClick(e){if(dockEd.moved){dockEd.moved=false;return}
  if(e.target.closest(".dk-done")){SFX.tap();dockEdit(false);return}
  const k=e.target.closest(".dk-b"),b=k&&k.closest("[data-v]");if(!b)return;const c=dockCfg(),v=b.dataset.v,i=c.off.indexOf(v);
  if(i>=0)c.off.splice(i,1);else if(c.off.length>=2){buzz("no");b.animate([{transform:"translateX(0)"},{transform:"translateX(-4px)"},{transform:"translateX(4px)"},{transform:"translateX(0)"}],{duration:200});return}
  else c.off.push(v);SFX.tap();dockSave(c);dockApply()}
(()=>{const d=document.querySelector(".dock");let g=null;
  d.addEventListener("contextmenu",e=>e.preventDefault());
  d.addEventListener("pointerdown",e=>{if(!dockEd.on){if(e.button>0)return;arrangeHold(e,()=>dockEdit(true));return}
    const b=e.target.closest("[data-v]");if(!b||e.target.closest(".dk-b"))return;g={b,id:e.pointerId,x0:e.clientX,on:false}});
  d.addEventListener("pointermove",e=>{if(!g||e.pointerId!==g.id)return;let dx=e.clientX-g.x0;
    if(!g.on){if(Math.abs(dx)<6)return;g.on=true;try{d.setPointerCapture(g.id)}catch(_){}g.b.classList.add("drag");buzz("hold")}
    const all=[...d.querySelectorAll("[data-v]")],i=all.indexOf(g.b),mid=g.b.offsetLeft+g.b.offsetWidth/2+dx,
      nb=dx>0?all[i+1]:all[i-1];
    if(nb){const c=nb.offsetLeft+nb.offsetWidth/2;if(dx>0?mid>c:mid<c){const r0=new Map(all.map(x=>[x,x.getBoundingClientRect()]));
      d.insertBefore(g.b,dx>0?nb.nextSibling:nb);const a=r0.get(g.b),nr=g.b.getBoundingClientRect();g.x0+=nr.left-a.left;dx=e.clientX-g.x0;buzz("step");
      all.forEach(x=>{if(x===g.b)return;const p=r0.get(x),k=p.left-x.getBoundingClientRect().left;if(k)x.animate([{transform:"translateX("+k+"px)"},{transform:"none"}],{duration:350,easing:Motion.CURVE})})}}
    g.b.style.transform="translateX("+dx+"px) scale(1.08)"});
  const end=e=>{if(!g||e.pointerId!==g.id)return;const o=g;g=null;if(!o.on)return;o.b.classList.remove("drag");o.b.style.transform="";dockEd.moved=true;setTimeout(()=>{dockEd.moved=false},350);
    const c=dockCfg();c.order=[...d.querySelectorAll("[data-v]")].map(x=>x.dataset.v);dockSave(c)};
  d.addEventListener("pointerup",end);d.addEventListener("pointercancel",end);
  /* a touch anywhere outside the dock ends editing (and does nothing else) */
  addEventListener("pointerdown",e=>{if(dockEd.on&&!e.target.closest(".dock")){fsEatClick();dockEdit(false)}},true)})();
addEventListener("resize",()=>placePc(false));
/* the highlight follows its tab whenever a tab changes size (the font arriving, a theme or language switch), not only on a tap */
if(window.ResizeObserver){const ro=new ResizeObserver(()=>{if(!dockDrag.on)placePc(true)}),d=document.querySelector(".dock");ro.observe(d);d.querySelectorAll("[data-v]").forEach(b=>ro.observe(b))}
if(document.fonts)document.fonts.ready.then(()=>placePc(false));
$("#meBtn").addEventListener("click",()=>pgOpen(meSheet));
/* Sync, one thing everywhere (the header's key, a panel's, pulling Diet down): what was eaten (the food table) comes in
   first, then what was burned (COROS, Strava, in the app Health Connect). It runs when the person asks for it; left
   alone, at most once an hour while the app is open (autoSync), quietly, the key staying still. Nothing else may start
   one: no tap that does something else, no page opening. SYNCAT: when the last one ended, whoever started it. */
let p1Syncing=false;const SYNCAT=PK+"syncat";
function burnSource(){return typeof mcp!=="undefined"&&!!mcp||typeof stravaOn==="function"&&stravaOn()||typeof hcOn==="function"&&hcOn()}
function sheetLinked(){try{return !!extractUrl(localStorage.getItem(SHEET_URL_K)||"")}catch(e){return false}}
const anyLinked=()=>burnSource()||sheetLinked();
function p1SyncUI(){syncSpin(p1SyncOn())}
const p1SyncOn=()=>(typeof syncing!=="undefined"&&syncing||p1Syncing)&&!window.P1Quiet;
/* the food table first: it's what people wait to see, so it lands on the page and in the open day, and says so, before
   the burn is asked for */
async function syncFood(){if(!sheetLinked())return;const r=await pullSheetQuiet({silent:true});if(r.note==="busy")return;
  if(r.ok){renderAll();if(!window.P1Quiet)dayRedraw();syncMsg(T("饮食账本已同步","Food log synced"))}else syncMsg(r.note)}
let p1SyncP=null;
function p1Sync(quiet){
  /* asked for while one runs by itself: that one is now theirs, and shows; the food is read again at once unless it is being read */
  if(p1Syncing||typeof syncing!=="undefined"&&syncing){
    if(!quiet&&window.P1Quiet){window.P1Quiet=false;p1SyncUI();const was=p1SyncP;p1SyncP=Promise.all([was,syncFood()])}
    return p1SyncP||Promise.resolve()}
  if(!anyLinked()){if(!quiet)promptCorosToken();return Promise.resolve()}
  return p1SyncP=p1SyncRun(quiet)}
async function p1SyncRun(quiet){
  window.P1Quiet=!!quiet;p1Syncing=true;p1SyncUI();
  try{await syncFood();
    if(mcp)await doSync();
    if(typeof stravaOn==="function"&&stravaOn()){const m=await stravaSync();if(m&&/没同步成|didn't sync/.test(m))syncMsg(m)}
    if(typeof hcOn==="function"&&hcOn()){const m=await hcFill();if(m)syncMsg(m)}
    if(mcp)corosStall(syncBad)}
  finally{try{localStorage.setItem(SYNCAT,String(Date.now()))}catch(e){}p1Syncing=false;window.P1Quiet=false;p1SyncUI();renderAll()}}
/* the open day drawn again with what came in, where it was */
function dayRedraw(){const b=$("#sheet").classList.contains("on")&&$('#sheetBody [data-act="daysync"]');if(!b)return;
  const up=SHEET_UP,y=shPane()?shPane().scrollTop:0;daySheet(b.dataset.d);SHEET_UP=up;if(shPane())shPane().scrollTop=y}
function autoSync(){let t=0;try{t=+localStorage.getItem(SYNCAT)||0}catch(e){}
  if(!document.hidden&&navigator.onLine!==false&&anyLinked()&&Math.abs(Date.now()-t)>=36e5)p1Sync(true)}
window.p1Sync=p1Sync;
$("#syncBtn").addEventListener("click",()=>p1Sync(false));
holdBind($("#syncBtn"),()=>p1Open("sources"));

document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;if(arrEdit&&b.closest(".dtiles")&&a!=="arrhide")return;
  if(a==="month"){monthOpen=!monthOpen;monthOff=0;weekOff=0;fsRender("cal");miniSize()}
  /* Today: back to this week or month and pick today, as if its day were tapped: its strip of what was done shows */
  else if(a==="caltoday"){if(Date.now()-holdAt<800)return;const away=monthOff||weekOff;monthOff=0;weekOff=0;calSel=today();if(away)fsReset("cal");else{SFX.tap();fsRender("cal")}SFX.tap();
    /* today swells, dips and settles so the eye finds it */
    setTimeout(()=>{const t=document.querySelector('.fstack[data-fs="cal"] .fs-top .dd.today b')||document.querySelector('.cal .dd.today b');
      if(t){t.classList.remove("tpop");void t.offsetWidth;t.classList.add("tpop")}},away?280:0)}
  else if(a==="dietnow"){dietGrp=0;fsReset("diet")}
  else if(a==="calsel"){calSel=calSel===b.dataset.d?null:b.dataset.d;SFX.tap();fsRender("cal")}
  else if(a==="start"){const sid=b.dataset.sid,go=()=>(typeof readyStart==="function"?readyStart:startRun)(sid);if(engStarted(state.sessions[sid]))go();else askDay(BYID[sid].kind,go)}
  else if(a==="hask"){SFX.tap();askDay(b.dataset.k)}
  else if(a==="hreset"){const sid=b.dataset.sid,p=BYID[sid];holdDone(b,()=>{const d0=state.sessions[sid]&&state.sessions[sid].date||today();undoable(LAB(p)+T(' 回到没练的样子',' is back to not done'),[[state.sessions,sid],[state.dayx,d0]],()=>{p1ResetSession(sid);lsSave()},()=>{const doc=state.sessions[sid];if(doc.ex)registerPlanned({[sid]:doc});engPlanAll();lsSave();renderAll()});SFX.tap();renderTrainView()},T('再点一次，重置「'+LAB(p)+'」','Tap again to reset '+LAB(p)))}
  else if(a==="fsnext"){if(b.dataset.fs==="hero"){heroFlip();return}const o=FS[b.dataset.fs];if(o)fsGo(b.dataset.fs,o.peekDir||1)}
  else if(a==="hflip"){heroFlip()}
  else if(a==="hopen"){const c=b.closest(".hcard");if(!c)return;heroOpen=!heroOpen;const w=c.querySelector(".exwrap>div"),h0=w?w.offsetHeight:0;c.classList.toggle("open",heroOpen);if(w&&!Motion.calm()){const h1=w.offsetHeight;if(h1!==h0)w.animate([{minHeight:"0px",maxHeight:h0+"px"},{minHeight:"0px",maxHeight:h1+"px"}],{duration:350,easing:Motion.CURVE})}const m=c.querySelector(".hbot");if(m)m.setAttribute("aria-expanded",heroOpen);SFX.tap()}
  else if(a==="pshare"){SFX.tap();waitKey(b,()=>sharePanel())}
  else if(a==="cshare"){SFX.tap();const c=b.closest(".goalcard");if(c)waitKey(b,()=>sharePanel(c,T("目标","Goals")))}
  else if(a==="theory"){infoFlip(b,document.querySelector("#sheet .theory"))}
  else if(a==="why")planSheet();
  else if(a==="dshare")waitKey(b,()=>shareDay(b.dataset.d));
  else if(a==="freekeep"){const f=freePattern();if(f)pgOpen(()=>openBowls(false,f.groups))}
  else if(a==="freeoff"){const f=freePattern();if(f){state.settings.freeHintOff=f.id;lsSave();renderTrainView()}}
  else if(a==="box")openBox(b);
  else if(a==="theme"){const th=THEMES.find(x=>x.id===b.dataset.id);if(!th)return;
    if(!themeOwned(th.id)){const bal=coinTotal();if(bal<th.price){toast(T('还差 '+(th.price-bal)+' G','You need '+(th.price-bal)+' more G'));return}
      state.settings.buys=(state.settings.buys||[]).concat([{id:th.id,g:th.price,d:today()}]);celebrate(6,1,{t:T("换到了「"+th.zh+"」","You got "+th.en),s:"−"+th.price+" G"})}
    /* redraw the list where it was: the panel keeps its scroll, so the row under your finger stays put */
    const pn=shPane(),y=pn?pn.scrollTop:0;SFX.tap();themeFade(()=>{state.settings.theme=th.id;lsSave();applyMode();coinSheet(false);if(pn)pn.scrollTop=y});setTimeout(()=>celebrate(1,0,T("换上了「"+th.zh+"」","Now wearing "+th.en)),300)}
  else if(a==="thide"){e.stopPropagation();SFX.tap();cardOff(b.closest(".tile"),()=>{const c=tileCfg();if(!c.hidden.includes(b.dataset.k))c.hidden.push(b.dataset.k);tileSave(c)},tileAddKey())}
  else if(a==="tadd")tileAddSheet();
  else if(a==="tshow"){const c=tileCfg();c.hidden=c.hidden.filter(k=>k!==b.dataset.k);tileSave(c);closeSheet();progDraw({wait:160,see:1})}
  else if(a==="tdone"){tileEdit=false;SFX.tap();progDraw()}
  else if(a==="close")closeSheet();
  else if(a==="dietmenu")pgOpen(dietSheet);
  else if(a==="day"){const inArch=!!b.closest("#sheet .archsh");daySheet(b.dataset.d);if(inArch)SHEET_UP=archSheet}
  else if(a==="archopen"){if(arrEdit)return;SFX.tap();archSheet()}
  else if(a==="inbox")pgOpen(inboxOpen);
  else if(a==="cyc"){if(tileEdit)return;SFX.tap();cycStep(b.dataset.k)}
  else if(a==="bfs"){if(tileEdit)return;etaN=0;etaSheet()}
  else if(a==="eta"){if(tileEdit)return;etaN=14;etaSheet()}
  else if(a==="etan"){etaStep();SFX.tap();etaSheet()}
  else if(a==="metric"){if(tileEdit)return;const mk=METRICS.find(x=>x.k===b.dataset.k);chartRange=b.dataset.r!=null?+b.dataset.r:mk&&mk.all?0:30;if(!mRangeOk(mk,chartRange))chartRange=0;metricSheet(b.dataset.k)}
  else if(a==="range"){chartRange=+b.dataset.r;metricSheet.redraw()}
  else if(a==="daysync"){if(p1SyncOn())return;SFX.tap();p1Sync(false).finally(dayRedraw)}
  else if(a==="msync"){/* sync in place: the icon turns while it runs, the chart redraws with what came in */
    if(p1SyncOn())return;const k=metricSheet.m.k,hc=typeof hcOn==="function"&&hcOn(),co=typeof mcp!=="undefined"&&mcp;if(!co&&!hc){promptCorosToken();return}SFX.tap();
    /* only what this chart shows: COROS first, Health Connect for the days it left empty */
    (async()=>{p1Syncing=true;p1SyncUI();try{if(co)await syncOne(k);if(hc)await hcFill({wt:["weightC"],sleep:["sleepH"],hrv:["hrv"],rhr:["rhr"]}[k])}finally{p1Syncing=false;p1SyncUI();renderAll()}})().finally(()=>{if($("#sheet").classList.contains("on")&&$("#chart,.mhead")&&metricSheet.redraw)metricSheet.redraw()})}
  else if(a==="aiset"){if(typeof aiPanel==="function"){SFX.tap();p1Open("ai")}}
  else if(a==="aishot"){if(typeof aiPick==="function")aiPick(b.dataset.cam==="1",b.dataset.d,()=>closeSheet())}
  else if(a==="mainv"){if(tileEdit)return;mainView=(mainView+1)%MAIN_VIEWS.length;try{localStorage.setItem(PK+"mainr",String(mainView))}catch(err){}SFX.tap();const t=$('.tile[data-k="pull"]');if(t)flipSwap(t.querySelector(".mcard"),mainCardHtml)}
  else if(a==="mrange"){let i=M_RANGES.indexOf(chartRange);do i=(i+1)%M_RANGES.length;while(!mRangeOk(metricSheet.m,M_RANGES[i]));chartRange=M_RANGES[i];SFX.tap();metricSheet.redraw()}
  else if(a==="gapr"){gapNext()}
  else if(a==="ringnext"){if(Date.now()-ringHeld<800)return;const i=RING.findIndex(r=>r.k===ringK());try{localStorage.setItem(PK+"ring",RING[(i+1)%RING.length].k)}catch(err){}SFX.tap();ringSwap()}
  else if(a==="arrhide"){e.stopPropagation();const id=b.dataset.arr;SFX.tap();cardOff(b.closest(".dtile"),()=>{const c=arrCfg(id);if(!c.hidden.includes(b.dataset.k))c.hidden.push(b.dataset.k);arrSave(id,c)},arrAddKey(id))}
  else if(a==="arradd"){const id=b.dataset.arr,{hidden}=arrList(id);openSheet('<div class="sh-h"><h3>'+T('加回卡片','Add a card back')+'</h3></div><div class="setlist">'+hidden.map(m=>'<button class="opt" data-act="arrshow" data-arr="'+id+'" data-k="'+m.k+'"><span class="sp">'+T(m.zh,m.en)+'</span>'+ICON.plus+'</button>').join("")+'</div>')}
  else if(a==="arrshow"){const id=b.dataset.arr,c=arrCfg(id);c.hidden=c.hidden.filter(k=>k!==b.dataset.k);arrSave(id,c);closeSheet();arrDraw(id,{wait:160,see:1})}
  else if(a==="arrgo"){closeSheet(true);SFX.tap();scrollTo({top:0});if(cur==="prog"){tileEdit=true;tileSnap=JSON.stringify(state.settings.tiles||null);progDraw()}
    else{arrEdit=cur;arrSnap=JSON.stringify(state.settings[ARR[cur].key]||null);arrDraw(cur)}}
  else if(a==="arrdone"){const id=arrEdit;arrEdit=null;SFX.tap();if(id)arrDraw(id)}
  /* only the ring itself (circle and inside) opens anything; a tap on the words under it steps what they show */
  else if(a==="goal"){/* a ring opens the very panel its figure's card opens (logging and setting the goals are keys in there) */if(b.querySelector(".ring")&&!e.target.closest(".ring")){if(e.target.closest(".gtx"))goalStep(b);return}const mk={pullups:"pull",waist:"waist",weight:"wt"}[b.dataset.rec];if(!b.dataset.gk){bridge("goals");return}if(tileEdit)return;SFX.tap();
    if(mk){chartRange=30;if(!mRangeOk(METRICS.find(x=>x.k===mk),30))chartRange=0;metricSheet(mk)}else{etaN=0;etaSheet()}}
  else if(a==="gset"){SFX.tap();p1Open("goals")}
  else if(a==="coins")pgOpen(()=>coinSheet(false));
  else if(a==="shop")pgOpen(()=>coinSheet(true));
  else if(a==="go"){/* a drawer over the page: once it closes, the page's row shows the new value */
    if(b.closest("#sheet.pg"))P1_BACK=pgRedraw;bridge(b.dataset.to)}
  else if(a==="langmenu")pickMenu(T("语言","Language"),LANGS,langNow(),setLang);
  else if(a==="fxmenu")pgOpen(fxSheet);
  else if(a==="sndmenu")pgOpen(sndSheet);
  else if(a==="hapmenu")pgOpen(hapSheet);
  else if(a==="board"&&typeof openBoard==="function")pgOpen(openBoard);
  else if(a==="iconmenu")pgOpen(iconSheet);
  else if(a==="iconpick"){const k=b.dataset.k,ic=ICONS.find(x=>x[0]===k);if(!ic)return;const name=T(ic[1],ic[2]),use=()=>{try{localStorage.setItem(PK+"icon",k)}catch(err){}iconApply();SFX.tap();iconSheet()};
    if(iconOwned(k)){use();return}
    const bal=coinTotal(),p=iconPrice(k);if(bal<p){toast(T('「'+name+'」要 '+p+' G，还差 '+(p-bal)+' G',name+' costs '+p+' G; you need '+(p-bal)+' more'));buzz("no");return}
    holdDone(b,()=>{state.settings.buys=(state.settings.buys||[]).concat([{id:"icon:"+k,g:p,d:today()}]);lsSave();use();if(typeof celebrate==="function")celebrate(6,1,{t:T('换到了「'+name+'」','Now '+name),s:'−'+p+' G'})},T('再点一下，用 '+p+' G 换「'+name+'」','Tap again to get '+name+' for '+p+' G'))}
  else if(a==="lampcov"){if(!lampTheme())return;const on=!lampCov();try{localStorage.setItem(PK+"lampcov",on?"1":"0")}catch(err){}b.setAttribute("aria-checked",on);SFX.tap();lampSync()}
  else if(a==="groove"){const on=!grooveOn();try{localStorage.setItem(PK+"groove",on?"1":"0")}catch(err){}b.setAttribute("aria-checked",on);SFX.tap();if(typeof spGroove==="function")spGroove()}
  else if(a==="cfart"){const on=!cfMusicOn();try{localStorage.setItem(PK+"cfart",on?"1":"0")}catch(err){}b.setAttribute("aria-checked",on);SFX.tap()}
  else if(a==="full"){const on=!fullOn();try{localStorage.setItem(PK+"full",on?"1":"0")}catch(err){}b.setAttribute("aria-checked",on);fullApply();SFX.tap()}
  else if(a==="glass"){const on=!glassOn();try{localStorage.setItem(PK+"glass",on?"1":"0")}catch(err){}b.setAttribute("aria-checked",on);glassApply();SFX.tap()}
  else if(a==="dust"){const on=!dustOn();try{localStorage.setItem(PK+"dust",on?"1":"0")}catch(err){}b.setAttribute("aria-checked",on);dustApply()}
  else if(a==="fx"){const on=!fxOn();try{localStorage.setItem("tracktor-p1-fx",on?"1":"0")}catch(err){}b.setAttribute("aria-checked",on);if(on){SFX.tap();celebrate(2,0,T("庆祝效果打开了","Celebrations on"))}}
  else if(a==="modemenu")pickMenu(T("明暗","Light and dark"),MODES(),modeNow(),k=>{try{localStorage.setItem(PK+"mode",k)}catch(err){}applyMode();meSheet()});
  /* everything on the focus page: js/p1focus.js, and the page kind's own keys there */
  else if(run)focusAct(a,b,e);
});

/* the app (Capacitor) already has every file on the phone; a service worker there would only serve stale ones */
if("serviceWorker" in navigator&&!IN_APP)addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
engPlanAll();
handleCorosCallback();
/* a few seconds in, once the page is drawn; then each minute asks whether the hour is up */
connectMcp().catch(()=>{}).then(()=>{p1SyncUI();setTimeout(autoSync,4000);setInterval(autoSync,60000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)autoSync()})});
/* words fixed outside the views: the dock, the header buttons, the page language */
function paintLang(){document.documentElement.lang=LANG==="en"?"en":HANT?"zh-Hant":"zh-CN";
  WD.splice(0,7,...(LANG==="en"?WD_EN:WD_ZH));
  document.querySelectorAll(".dock [data-v]").forEach(b=>{const l={diet:T("饮食","Diet"),train:T("训练","Train"),prog:T("统计","Stats")}[b.dataset.v];b.querySelector("span").textContent=l;b.setAttribute("aria-label",l)});
  $("#meBtn").setAttribute("aria-label",T("设定","Settings"));$("#syncBtn").setAttribute("aria-label",T("同步","Sync"))}
paintLang();
/* switching language keeps you where you are: the page and the open settings sheet redraw in the new language */
function setLang(l){try{localStorage.setItem("tracktor-lang",l)}catch(e){}
  LANG=l==="en"?"en":"zh";HANT=l==="zht";if(HANT)hantOn();
  paintLang();renderAll();paintHeader(cur);meSheet();SFX.tap()}
let start="train";try{start=localStorage.getItem(PK+"tab")||"train"}catch(e){}
if(!["train","diet","prog"].includes(start))start="train";dockApply();if(!dockOk(start))start=dockFirst();
show(start,false);
/* travel mode: fill the empty days when the app opens, comes back, and each minute while it's open (for 22:30) */
const tripTick=()=>{if(typeof tripFill==="function"&&tripFill())renderAll()};
tripTick();setInterval(tripTick,60000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)tripTick()});

/* every save may have been a tick: re-check the dust */
{const save0=lsSave;lsSave=function(){const r=save0.apply(this,arguments);try{dustApply()}catch(e){}return r}}



function sleepM(){return METRICS.find(x=>x.k==="sleep")}
