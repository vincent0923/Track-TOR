/* the photographed iPod bodies (960×1560 WebP in img/ipod, the screen window and the wheel recess at the same place
   on each); the wheel and centre button are drawn over them (css/ipod-hd.css). Loaded only when an iPod focus page
   shows, then kept by the service worker. Classic is silver aluminium in light mode and black aluminium in dark. */
window.IP_SHELL={silver:"img/ipod/silver.webp",black:"img/ipod/black.webp",
  ipclr:"img/ipod/ipclr.webp",ipsmk:"img/ipod/ipsmk.webp"};
/* a full address: a relative one inside a CSS variable would be read against the stylesheet's folder */
window.ipShellOf=(th,md)=>{const dk=md==="dark",u=th==="ipc"?IP_SHELL[dk?"black":"silver"]:IP_SHELL[th]||"";
  return u?new URL(u,document.baseURI).href:""};
