/* the photographed iPod bodies (960×1560 WebP in img/ipod, the screen window and the wheel recess at the same place
   on each); the wheel and centre button are drawn over them (css/ipod-hd.css). Loaded only when an iPod focus page
   shows, then kept by the service worker. Classic is silver aluminium in light mode and black aluminium in dark;
   U2 is the white plastic body (with its own pale grey wheel) in light mode and its black one with the red wheel in dark. */
window.IP_SHELL={silver:"img/ipod/silver.webp",black:"img/ipod/black.webp",white:"img/ipod/white.webp",ipu2:"img/ipod/ipu2.webp",
  ipclr:"img/ipod/ipclr.webp",ipsmk:"img/ipod/ipsmk.webp",ipylw:"img/ipod/ipylw.webp",ipgrn:"img/ipod/ipgrn.webp"};
/* a full address: a relative one inside a CSS variable would be read against the stylesheet's folder */
window.ipShellOf=(th,md)=>{const dk=md==="dark",u=th==="ipc"?IP_SHELL[dk?"black":"silver"]:th==="ipu2"&&!dk?IP_SHELL.white:IP_SHELL[th]||"";
  return u?new URL(u,document.baseURI).href:""};
