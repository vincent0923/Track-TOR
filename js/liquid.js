/* Liquid glass, only in glass themes (now 暖光玻璃; a theme says so with --lq-theme:1, css/parts/liquid.css): the bar
   and the music bar bend what is behind them like a thick pane of glass. Inside a band along the edge (the bezel) the page
   behind is pulled in from further inside, more the nearer the edge (a quarter-circle profile, like a rounded glass
   rim), so the edge magnifies and curves the picture while the middle stays clear. (Red, green and blue
   bent by different amounts, spread > 0, gives a rainbow fringe, but three bends per frame drop a phone to 40-50 fps
   while the highlight moves: every lens uses spread 0, and no blur on top.)
   How: an SVG filter per element (feDisplacementMap driven by a map drawn here for the element's size and corner
   radius) used as its backdrop-filter through --lq (css/parts/liquid.css). Only Chromium (the
   app's WebView, Chrome) can use an SVG filter as a backdrop-filter; elsewhere html.lq is never set and the plain
   frosted glass stays. The map is redrawn only when the element's size changes. */
(()=>{
  const ok=/Chrome\//.test(navigator.userAgent)&&!/Firefox\//.test(navigator.userAgent)&&window.CSS&&CSS.supports("backdrop-filter","url(#a)");
  if(!ok)return;
  document.documentElement.classList.add("lq");
  const NS="http://www.w3.org/2000/svg",mk=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
  let defs=null,uid=0;const maps=new Map(),reg=[];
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
    f.append(img);if(!sp)f.append(mk("feDisplacementMap",{in:"SourceGraphic",in2:"map",scale:o.bend*2,xChannelSelector:"R",yChannelSelector:"G"}));
    else[["r",1+sp],["g",1],["b",1-sp]].forEach(([ch,m])=>{
      f.append(mk("feDisplacementMap",{in:"SourceGraphic",in2:"map",scale:o.bend*2*m,xChannelSelector:"R",yChannelSelector:"G",result:"d"+ch}),
        mk("feColorMatrix",{in:"d"+ch,type:"matrix",values:ONLY[ch],result:ch}))});
    if(sp)f.append(mk("feBlend",{in:"r",in2:"g",mode:"screen",result:"rg"}),mk("feBlend",{in:"rg",in2:"b",mode:"screen"}));host().appendChild(f);
    /* redrawn when the size changes (after it settles) or the corners change (at once: a theme turning the shape into
       a pill for a moment) */
    let lw=0,lh=0,lr=-1,tm=0;const fit=()=>{const w=Math.round(el.offsetWidth),h=Math.round(el.offsetHeight);if(w<4||h<4)return;
      [f,img].forEach(e=>{e.setAttribute("width",w);e.setAttribute("height",h)});
      const r=Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius)||h/2,h/2);if(w===lw&&h===lh&&r===lr)return;
      const draw=()=>{lw=w;lh=h;lr=r;img.setAttribute("href",bendMap(w,h,r,o.bezel))};
      clearTimeout(tm);if(!lw||(w===lw&&h===lh))draw();else tm=setTimeout(draw,120)};
    const ro=new ResizeObserver(fit);el._lqFit=fit;ro.observe(el,{box:"border-box"});fit();el.style.setProperty("--lq","url(#"+id+")");reg.push({el,f,ro})}
  /* filters of elements that left the page go with them */
  function drop(){for(let i=reg.length-1;i>=0;i--){const r=reg[i];if(r.el.isConnected)continue;r.ro.disconnect();r.f.remove();r.el._lq=0;reg.splice(i,1)}}
  /* the dock's highlight, for themes that turn it into a lens while it travels (.dk-lens): a deep rim, strong colour split */
  const watch=()=>{if(!themed)return;const d=document.querySelector(".dock");if(d){lens(d,{bezel:16,bend:13,spread:0});const pc=d.querySelector(".pc");if(pc&&!pc._lq){lens(pc,{bezel:15,bend:20,spread:0});new MutationObserver(()=>pc._lqFit()).observe(d,{attributes:true,attributeFilter:["class"]})}}const m=document.getElementById("mini");if(m)lens(m,{bezel:14,bend:10,spread:0})};
  /* html gets lqt in such a theme. A segmented control's chosen piece (shaped like the dock's highlight there) or a
     switch's knob travels as a lens when pressed; the control's own highlight is hidden while it travels (.lq-mv) */
  const root=document.documentElement;let themed=false,fq=0;
  const floats=()=>{fq=0;watch();drop()};
  const gate=()=>{const on=getComputedStyle(root).getPropertyValue("--lq-theme").trim()==="1";if(on!==themed){themed=on;root.classList.toggle("lqt",on)}floats()};
  const still=matchMedia("(prefers-reduced-motion: reduce)");
  /* a clear lens from rect a to rect b: it swells on the way and settles into b's shape, then fades */
  /* a clear lens from rect a to rect b: it grows on the way and settles into b's size, then fades. Only its size
     changes, never its corners (r, the corner of the frame it runs in) */
  function fly(a,b,r){if(still.matches||a.width<4||b.width<4)return 0;const e=document.createElement("i");e.className="lqfly";e.setAttribute("aria-hidden","true");
    e.style.cssText="left:"+a.left+"px;top:"+a.top+"px;width:"+a.width+"px;height:"+a.height+"px;border-radius:"+r+"px";document.body.appendChild(e);
    lens(e,{bezel:Math.min(14,r),bend:14,spread:0});
    const box=(f,gw,gh)=>{const w=(a.width+(b.width-a.width)*f)*gw,h=(a.height+(b.height-a.height)*f)*gh,
        cx=a.left+a.width/2+(b.left+b.width/2-a.left-a.width/2)*f,cy=a.top+a.height/2+(b.top+b.height/2-a.top-a.height/2)*f;
      return {left:cx-w/2+"px",top:cy-h/2+"px",width:w+"px",height:h+"px"}};
    /* the same springs as the dock's highlight (js/p1.js PCS): the way there overshoots a touch, the swelling is softer
       and wobbles as it lands; sampled every frame into keyframes */
    const K=[],dt=1/60;let p=0,v=0,g=0,vg=0,land=0;for(let i=0;i<150;i++){v+=(190*(1-p)-2*Math.sqrt(190)*.62*v)*dt;p+=v*dt;
      const gt=Math.abs(1-p)>.04||Math.abs(v)>.4?1:0;if(!gt&&!land)land=i;const kg=gt?200:110;vg+=(kg*(gt-g)-2*Math.sqrt(kg)*(gt?.55:.34)*vg)*dt;g+=vg*dt;
      const G=Math.max(-.08,g);K.push({...box(p,1+.14*G,1+.24*G),opacity:Math.min(1,Math.max(0,G)*3)});
      if(i>20&&Math.abs(1-p)<.003&&Math.abs(g)<.02&&Math.abs(vg)<.15)break}
    K.push({...box(1,1,1),opacity:0});const an=e.animate(K,{duration:K.length*1000/60,easing:"linear"});
    an.onfinish=an.oncancel=()=>{e.remove();drop()};return land*1000/60}
  const rad=(el,h)=>Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius)||h/2,h/2);
  document.addEventListener("click",e=>{if(!themed)return;const t=e.target;
    const sb=t.closest(".seg button,.mode-tabs button");
    if(sb){const g=sb.parentElement;if(g.classList.contains("bdkinds"))return;
      const on=[...g.children].filter(x=>x.getAttribute("aria-pressed")==="true"||x.classList.contains("active"));
      if(on.length===1&&on[0]!==sb){const b=sb.getBoundingClientRect(),ms=fly(on[0].getBoundingClientRect(),b,rad(sb,b.height));
        /* the control may be drawn anew by the tap: find it again where it was */
        g.classList.add("lq-mv");requestAnimationFrame(()=>{const n=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2),c=(n&&n.closest(".seg,.mode-tabs"))||g;
          c.classList.add("lq-mv");setTimeout(()=>{c.classList.remove("lq-mv");g.classList.remove("lq-mv")},ms)})}return}
    const sw=t.closest(".opt[role=switch]"),k=sw&&sw.querySelector(".sw");
    if(k){const r=k.getBoundingClientRect(),c=getComputedStyle(k,"::after"),w=parseFloat(c.width),h=parseFloat(c.height),l=parseFloat(c.left)||0,
        knob=x=>({left:x-w*.3,top:r.top+(parseFloat(c.top)||0)-h*.15,width:w*1.6,height:h*1.3}),off=knob(r.left+l),on=knob(r.right-l-w);
      const kr=rad(k,r.height);if(sw.getAttribute("aria-checked")==="true")fly(on,off,kr);else fly(off,on,kr);return}
    const m=t.closest(".modesw"),kn=m&&m.querySelector(".kn");
    if(kn){const r=m.getBoundingClientRect(),q=kn.getBoundingClientRect();const g=x=>({left:x-q.width*.3,top:q.top-q.height*.15,width:q.width*1.6,height:q.height*1.3});fly(g(q.left),g(r.left+r.right-q.right),rad(m,r.height))}},true);
  new MutationObserver(gate).observe(root,{attributes:true,attributeFilter:["data-theme","data-mode"]});
  document.addEventListener("load",e=>{if(e.target.tagName==="LINK")gate()},true);addEventListener("load",gate);
  gate();new MutationObserver(()=>{if(!fq)fq=requestAnimationFrame(floats)}).observe(document.body,{childList:true,subtree:true});
})();
