/* the photographed iPod bodies (960×1560 WebP in img/ipod, the screen window and the wheel recess at the same place
   on each); the wheel and centre button are drawn over them (css/ipod-hd.css). Loaded only when an iPod focus page
   shows, then kept by the service worker. Classic is silver aluminium in light mode and black aluminium in dark. The classic photos had the ⏮ ⏭ on their wheel
   erased (the app's keys there are − and +). */
window.IP_SHELL={silver:"img/ipod/silver.webp",black:"img/ipod/black.webp",
  ipclr:"img/ipod/ipclr.webp",ipsmk:"img/ipod/ipsmk.webp"};
/* a full address: a relative one inside a CSS variable would be read against the stylesheet's folder */
window.ipShellOf=(th,md)=>{const dk=md==="dark",u=th==="ipc"?IP_SHELL[dk?"black":"silver"]:IP_SHELL[th]||"";
  return u?new URL(u,document.baseURI).href:""};
/* each photo's own measurements, in pixels of the 960 × 1560 picture: m the transparent margin round the body; c the radius of its corners; k: the photo has its own MENU, ▶II and centre button; w its
   click wheel (centre x, centre y, wheel radius, button radius, each a little larger so the drawn wheel covers the
   photo's edge); s its screen (left, top, right, bottom of the white glass, a pixel larger). The picture is scaled so
   the body fills the box edge to edge (the shadow and the light then start right at its edge), and the screen's content and
   the few things drawn on the wheel (css/ipod-hd.css) sit on the photo's. A new picture needs its own numbers. */
window.IP_GEO={silver:{m:6,c:120,k:1,w:[479.6,1103.3,301.5,115],s:[98,115,862,692]},black:{m:6,c:120,k:1,w:[480.5,1110.5,310.5,113],s:[98,115,862,692]},
  ipclr:{m:3,c:116,w:[480.1,1105,293.5,104.5],s:[100,120,860,686]},ipsmk:{m:3,c:116,w:[480.3,1105.2,293,104.3],s:[100,120,860,686]}};
window.ipGeoOf=(th,md)=>IP_GEO[th==="ipc"?(md==="dark"?"black":"silver"):th]||null;
window.ipGeoVars=(el,g)=>{if(!g)return;const m=g.m,kx=960/(960-2*m),ky=1560/(1560-2*m),X=x=>((x-m)*kx/9.6),Y=y=>((y-m)*ky/15.6),P=v=>v.toFixed(3)+"%",S=(k,v)=>el.style.setProperty(k,v);
  el.classList.toggle("ip-ownk",!!g.k);S("--ip-bgs",P(kx*100)+" "+P(ky*100));S("--ip-rad",P(g.c*kx/9.6)+"/"+P(g.c*ky/15.6));
  const [cx,cy,r,k]=g.w;S("--pw-l",P(X(cx-r)));S("--pw-t",P(Y(cy-r)));S("--pw-w",P(2*r*kx/9.6));S("--pw-i",P((r-k)/(2*r)*100));
  const [l,t,rr,b]=g.s;S("--ps-l",P(X(l)));S("--ps-t",P(Y(t)));S("--ps-w",P((rr-l)*kx/9.6));S("--ps-h",P((b-t)*ky/15.6))};
