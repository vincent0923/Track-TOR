/* Settings › Effects › see-through glass (html.glass, off unless the user turns it on), liquid version: the bar and the
   music bar bend what is behind them like a thick pane of glass. Inside a band along the edge (the bezel) the page
   behind is pulled in from further inside, more the nearer the edge (a quarter-circle profile, like a rounded glass
   rim), so the edge magnifies and curves the picture while the middle stays clear; red, green and blue are bent by
   slightly different amounts, a thin rainbow fringe like real glass.
   How: an SVG filter per element (feDisplacementMap driven by a map drawn here for the element's size and corner
   radius) used as its backdrop-filter through --lq (css/parts/dock.css, css/native-polish.css). Only Chromium (the
   app's WebView, Chrome) can use an SVG filter as a backdrop-filter; elsewhere html.lq is never set and the plain
   frosted glass stays. The map is redrawn only when the element's size changes. */
(()=>{
  const ok=/Chrome\//.test(navigator.userAgent)&&!/Firefox\//.test(navigator.userAgent)&&window.CSS&&CSS.supports("backdrop-filter","url(#a)");
  if(!ok)return;
  document.documentElement.classList.add("lq");
  const NS="http://www.w3.org/2000/svg",mk=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
  let defs=null,uid=0;const maps=new Map();
  const host=()=>{if(defs)return defs;const s=mk("svg",{width:0,height:0,"aria-hidden":"true"});s.style.cssText="position:absolute;width:0;height:0;pointer-events:none";
    defs=mk("defs",{});s.appendChild(defs);document.body.appendChild(s);return defs};
  /* the bend map for a w×h rounded rectangle (corner r, bezel b): red is the sideways pull, green the up-down one, 128 none */
  function bendMap(w,h,r,b){const key=w+"x"+h+"r"+r+"b"+b;if(maps.has(key))return maps.get(key);
    const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d"),im=g.createImageData(w,h),d=im.data;
    r=Math.min(r,w/2,h/2);const hx=w/2-r,hy=h/2-r;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const px=x+.5-w/2,py=y+.5-h/2,qx=Math.abs(px)-hx,qy=Math.abs(py)-hy,ox=Math.max(qx,0),oy=Math.max(qy,0),
        o=Math.hypot(ox,oy),depth=r-(o+Math.min(Math.max(qx,qy),0));   /* how far inside the edge */
      let nx=0,ny=0;if(o>0){nx=ox/o*Math.sign(px);ny=oy/o*Math.sign(py)}else if(qx>qy)nx=Math.sign(px)||1;else ny=Math.sign(py)||1;
      let k=0;if(depth>=0&&depth<b){const t=1-depth/b;k=1-Math.sqrt(1-t*t)}
      const i=(y*w+x)*4;d[i]=128-nx*k*127;d[i+1]=128-ny*k*127;d[i+2]=128;d[i+3]=255}
    g.putImageData(im,0,0);const u=c.toDataURL("image/png");if(maps.size>40)maps.clear();maps.set(key,u);return u}
  const ONLY={r:"1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",g:"0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",b:"0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"};
  /* one element: its filter, kept the element's size */
  function lens(el,o){if(el._lq)return;el._lq=1;const id="lq"+(++uid),sp=o.spread;
    const f=mk("filter",{id,filterUnits:"userSpaceOnUse",primitiveUnits:"userSpaceOnUse",x:0,y:0,width:1,height:1,"color-interpolation-filters":"sRGB"}),
      img=mk("feImage",{x:0,y:0,width:1,height:1,preserveAspectRatio:"none",result:"map"});
    f.append(img);[["r",1+sp],["g",1],["b",1-sp]].forEach(([ch,m])=>{
      f.append(mk("feDisplacementMap",{in:"SourceGraphic",in2:"map",scale:o.bend*2*m,xChannelSelector:"R",yChannelSelector:"G",result:"d"+ch}),
        mk("feColorMatrix",{in:"d"+ch,type:"matrix",values:ONLY[ch],result:ch}))});
    f.append(mk("feBlend",{in:"r",in2:"g",mode:"screen",result:"rg"}),mk("feBlend",{in:"rg",in2:"b",mode:"screen"}));host().appendChild(f);
    /* redrawn when the size changes (after it settles) or the corners change (at once: a theme turning the shape into
       a pill for a moment) */
    let lw=0,lh=0,lr=-1,tm=0;const fit=()=>{const w=Math.round(el.offsetWidth),h=Math.round(el.offsetHeight);if(w<4||h<4)return;
      [f,img].forEach(e=>{e.setAttribute("width",w);e.setAttribute("height",h)});
      const r=Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius)||h/2,h/2);if(w===lw&&h===lh&&r===lr)return;
      const draw=()=>{lw=w;lh=h;lr=r;img.setAttribute("href",bendMap(w,h,r,o.bezel))};
      clearTimeout(tm);if(!lw||(w===lw&&h===lh))draw();else tm=setTimeout(draw,120)};
    el._lqFit=fit;new ResizeObserver(fit).observe(el);fit();el.style.setProperty("--lq","url(#"+id+")")}
  /* the dock's highlight, for themes that turn it into a lens while it travels (.dk-lens): a deep rim, strong colour split */
  const watch=()=>{const d=document.querySelector(".dock");if(d){lens(d,{bezel:16,bend:13,spread:.32});const pc=d.querySelector(".pc");if(pc&&!pc._lq){lens(pc,{bezel:15,bend:20,spread:.55});new MutationObserver(()=>pc._lqFit()).observe(d,{attributes:true,attributeFilter:["class"]})}}const m=document.getElementById("mini");if(m)lens(m,{bezel:14,bend:10,spread:.28})};
  watch();new MutationObserver(watch).observe(document.body,{childList:true});
})();
