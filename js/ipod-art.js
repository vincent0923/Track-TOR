/* the photographed iPod bodies (960×1560 WebP in img/ipod, the screen window and the wheel recess at the same place
   on each); the wheel and centre button are drawn over them (css/ipod-hd.css). Loaded only when an iPod focus page
   shows, then kept by the service worker. Classic silver (ipc) and classic black (ipk) each have a light and a dark photo. The classic photos had the ⏮ ⏭ on their wheel
   erased (the app's keys there are − and +). */
window.IP_SHELL={"silver-l":"img/ipod/silver-l.webp","silver-d":"img/ipod/silver-d.webp","black-l":"img/ipod/black-l.webp","black-d":"img/ipod/black-d.webp",
  ipclr:"img/ipod/ipclr.webp",ipsmk:"img/ipod/ipsmk.webp"};
/* a full address: a relative one inside a CSS variable would be read against the stylesheet's folder */
const ipKey=(th,md)=>({ipc:"silver",ipk:"black"}[th]?{ipc:"silver",ipk:"black"}[th]+(md==="dark"?"-d":"-l"):th);
window.ipShellOf=(th,md)=>{const u=IP_SHELL[ipKey(th,md)]||"";
  return u?new URL(u,document.baseURI).href:""};
/* each photo's own measurements, in pixels of its picture (W × H, 960 × 1560 unless given): m the transparent margin
   round the body; c the radius of its corners; k: the photo has its own MENU, ▶II and centre button; w its click wheel
   (centre x, centre y, wheel radius, button radius); s its screen (left, top, right, bottom of the lit part). The picture
   is scaled so the body fills the box edge to edge, and the screen's content and the few things drawn on the wheel
   (css/ipod-hd.css) sit on the photo's. room: the photo the body was cut from, with the body taken out (its shadow
   stays), x y where the body's corner was: the focus page shows it behind the body, lined up (ipRoomFit). The classic
   ones are the user's own photos; their glass is dark, so the screen is lit inside it. A new picture needs its own numbers. */
window.IP_GEO={"silver-l":{W:813,H:1352,c:72,k:1,w:[405.9,958.8,246.2,93.2],s:[77,76,733,577],room:{u:"img/ipod/silver-l-room.webp",W:2336,H:3752,x:762,y:1107}},
  "silver-d":{W:813,H:1352,c:72,k:1,w:[405.9,958.8,246.2,93.2],s:[77,76,733,577],room:{u:"img/ipod/silver-d-room.webp",W:2336,H:3752,x:762,y:1107}},
  "black-l":{W:809,H:1357,c:72,k:1,w:[405.2,961.7,249.6,88.1],s:[75,74,729,576],room:{u:"img/ipod/black-l-room.webp",W:2336,H:3752,x:761,y:1106}},
  "black-d":{W:846,H:1403,c:75,k:1,w:[423,993,259,91],s:[77,76,767,598],room:{u:"img/ipod/black-d-room.webp",W:2336,H:3752,x:745,y:1078}},
  ipclr:{m:3,c:116,w:[480.1,1105,293.5,104.5],s:[100,120,860,686]},ipsmk:{m:3,c:116,w:[480.3,1105.2,293,104.3],s:[100,120,860,686]}};
window.ipGeoOf=(th,md)=>IP_GEO[ipKey(th,md)]||null;
window.ipGeoVars=(el,g)=>{if(!g)return;const W=g.W||960,H=g.H||1560,m=g.m||0,bw=W-2*m,bh=H-2*m,X=x=>(x-m)/bw*100,Y=y=>(y-m)/bh*100,P=v=>v.toFixed(3)+"%",S=(k,v)=>el.style.setProperty(k,v);
  el.classList.toggle("ip-ownk",!!g.k);el.classList.toggle("ip-room",!!g.room);S("--ip-ar",bw+"/"+bh);if(el.parentNode)el.parentNode.style.setProperty("--ip-ar",bw+"/"+bh);S("--ip-bgs",P(W/bw*100)+" "+P(H/bh*100));S("--ip-rad",P(g.c/bw*100)+"/"+P(g.c/bh*100));
  const [cx,cy,r,k]=g.w;S("--pw-l",P(X(cx-r)));S("--pw-t",P(Y(cy-r)));S("--pw-w",P(2*r/bw*100));S("--pw-i",P((r-k)/(2*r)*100));
  const [l,t,rr,b]=g.s;S("--ps-l",P(X(l)));S("--ps-t",P(Y(t)));S("--ps-w",P((rr-l)/bw*100));S("--ps-h",P((b-t)/bh*100))};
/* the room behind a classic body: the focus page's own background, scaled and placed so the body sits where it was
   taken from. Layout boxes (offsets), not the screen ones, so a tilt doesn't move the room. Redone on every draw and
   when the window changes size; only an iPod look with a room shows it (css/ipod-hd.css). */
window.ipRoomFit=()=>{const f=document.getElementById("focus");if(!f)return;const ip=f.querySelector(".ipod.ip-room"),th=document.documentElement.dataset.theme,md=document.documentElement.dataset.mode,g=ip&&ipGeoOf(th,md),R=g&&g.room;
  if(!R){delete f.dataset.room;return}
  let x=0,y=0,e=ip;while(e&&e!==f){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}
  const s=ip.offsetWidth/(g.W-2*(g.m||0));f.dataset.room=1;
  const S=(k,v)=>f.style.setProperty(k,v);S("--room",'url("'+new URL(R.u,document.baseURI).href+'")');
  S("--room-s",(R.W*s).toFixed(1)+"px "+(R.H*s).toFixed(1)+"px");S("--room-p",(x-R.x*s).toFixed(1)+"px "+(y-R.y*s).toFixed(1)+"px")};
addEventListener("resize",()=>{if(window.ipRoomFit)ipRoomFit()});
