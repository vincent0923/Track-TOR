/* Liquid glass: only the dock, only in glass themes (now 暖光玻璃; a theme says so with --lq-theme:1,
   css/parts/liquid.css). The dock bends what is behind it like a thick pane of glass: inside a band along the edge (the
   bezel) the page behind is pulled in from further inside, more the nearer the edge (a quarter-circle profile, like a
   rounded glass rim), so the edge magnifies and curves the picture while the middle stays clear; deep, with a touch of
   blur first (it doesn't move, so it costs nothing while the highlight does). Its highlight travels as a lens
   (js/p1.js PCS) that splits red, green and blue a little (o.spread) and lays a third of that over the plain bend: a
   faint, muted fringe at the rim. Nothing else uses it.
   Two ways, the same look where it matters (the travelling lens):
   - Chromium (the app's WebView, Chrome; html.lq): an SVG filter per element (feDisplacementMap driven by a map drawn
     here for its size and corner) used as its backdrop-filter through --lq, so it bends the real page behind it.
   - Safari / iPhone and the rest (html.lqm), where a backdrop-filter can't be an SVG filter: the dock is plain frosted
     glass, and the travelling lens carries a picture of the dock's icons and words (drawn here as one SVG image at
     their places), bent by the same filter as an ordinary filter on that picture; the real icons under the lens are
     cut out (clip-path), so only the bent copy shows. (The way tg-music does it.)
   A map is redrawn only when the element's size settles: while it changes the old one is stretched. */
(()=>{
  const root=document.documentElement,
    ok=/Chrome\//.test(navigator.userAgent)&&!/Firefox\//.test(navigator.userAgent)&&window.CSS&&CSS.supports("backdrop-filter","url(#a)"),mirror=!ok;
  root.classList.add(ok?"lq":"lqm");
  const NS="http://www.w3.org/2000/svg",mk=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
  let defs=null,uid=0;const maps=new Map(),reg=[];
  const ONLY={r:"1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",g:"0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",b:"0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"};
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
  /* one element's bend. As a backdrop-filter (Chromium): the filter in the element's pixels, kept its size, in --lq.
     As the element's own filter (o.box, the picture inside a lens on Safari): the filter in the element's box */
  function lens(el,o){if(el._lq)return;el._lq=1;const id="lq"+(++uid),box=!!o.box;
    const f=box?mk("filter",{id,x:0,y:0,width:1,height:1,"color-interpolation-filters":"sRGB"})
        :mk("filter",{id,filterUnits:"userSpaceOnUse",primitiveUnits:"userSpaceOnUse",x:0,y:0,width:1,height:1,"color-interpolation-filters":"sRGB"}),
      img=mk("feImage",box?{preserveAspectRatio:"none",result:"map"}:{x:0,y:0,width:1,height:1,preserveAspectRatio:"none",result:"map"});
    const src=o.blur?"soft":"SourceGraphic";f.append(img);if(o.blur)f.append(mk("feGaussianBlur",{in:"SourceGraphic",stdDeviation:o.blur,result:"soft"}));
    /* o.spread: red, green and blue bent by different amounts (a prism fringe at the rim) */
    if(!o.spread)f.append(mk("feDisplacementMap",{in:src,in2:"map",scale:o.bend*2,xChannelSelector:"R",yChannelSelector:"G"}));
    else{[["r",1+o.spread],["g",1],["b",1-o.spread]].forEach(([c,m])=>f.append(mk("feDisplacementMap",{in:src,in2:"map",scale:o.bend*2*m,xChannelSelector:"R",yChannelSelector:"G",result:"d"+c}),
        mk("feColorMatrix",{in:"d"+c,type:"matrix",values:ONLY[c],result:c})));f.append(mk("feBlend",{in:"r",in2:"g",mode:"screen",result:"rg"}),mk("feBlend",{in:"rg",in2:"b",mode:"screen",result:"rgb"}),
        /* muted: half the split picture over the plain bend, so the fringe is a faint tint, not a rainbow */
        mk("feComposite",{in:"rgb",in2:"dg",operator:"arithmetic",k1:0,k2:.3,k3:.7,k4:0}))}
    host().appendChild(f);
    /* redrawn when the size settles (the stretched old map serves meanwhile) or at once when the corners change */
    let lw=0,lh=0,lr=-1,tm=0;const fit=()=>{const w=Math.round(el.offsetWidth),h=Math.round(el.offsetHeight);if(w<4||h<4)return;
      if(!box)[f,img].forEach(e=>{e.setAttribute("width",w);e.setAttribute("height",h)});
      const r=Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius)||h/2,h/2);if(w===lw&&h===lh&&r===lr)return;
      const draw=()=>{lw=w;lh=h;lr=r;const u=bendMap(w,h,r,o.bezel);img.setAttribute("href",u);img.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",u)};
      clearTimeout(tm);if(!lw||(w===lw&&h===lh))draw();else tm=setTimeout(draw,120)};
    const ro=new ResizeObserver(fit);el._lqFit=fit;ro.observe(el,{box:"border-box"});fit();
    if(box){el.style.filter="url(#"+id+")";el.style.webkitFilter="url(#"+id+")"}else el.style.setProperty("--lq","url(#"+id+")");reg.push({el,f,ro})}
  /* filters of elements that left the page go with them */
  function drop(){for(let i=reg.length-1;i>=0;i--){const r=reg[i];if(r.el.isConnected)continue;r.ro.disconnect();r.f.remove();r.el._lq=0;reg.splice(i,1)}}

  /* ---- the picture a lens carries on Safari: the svgs and words inside `box` (but not inside `skip`), drawn at
     their places in its padding box with their computed colours and fonts, as one SVG image ---- */
  const SVGP=["color","fill","stroke","stroke-width","stroke-linecap","stroke-linejoin","fill-opacity","stroke-opacity","opacity"],
    esc=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  function sheet(box,skip){const R=box.getBoundingClientRect(),ox=R.left+box.clientLeft,oy=R.top+box.clientTop,W=box.clientWidth,H=box.clientHeight,
      out=n=>skip&&skip.contains(n),seen=e=>{const s=getComputedStyle(e);return s.visibility!=="hidden"&&s.display!=="none"&&+s.opacity>0};let b="";
    box.querySelectorAll("svg").forEach(sv=>{if(out(sv)||sv.parentElement.closest("svg")||!seen(sv))return;const r=sv.getBoundingClientRect();if(r.width<1)return;
      const c=sv.cloneNode(true),src=[sv,...sv.querySelectorAll("*")],dst=[c,...c.querySelectorAll("*")];
      src.forEach((e,i)=>{const s=getComputedStyle(e);dst[i].removeAttribute("class");dst[i].setAttribute("style",SVGP.map(p=>p+":"+s.getPropertyValue(p)).join(";"))});
      c.setAttribute("x",(r.left-ox).toFixed(1));c.setAttribute("y",(r.top-oy).toFixed(1));c.setAttribute("width",r.width.toFixed(1));c.setAttribute("height",r.height.toFixed(1));
      b+=new XMLSerializer().serializeToString(c)});
    const tw=document.createTreeWalker(box,NodeFilter.SHOW_TEXT),rg=document.createRange();
    for(let n=tw.nextNode();n;n=tw.nextNode()){const t=n.data.trim(),p=n.parentElement;if(!t||out(n)||p.closest("svg")||!seen(p))continue;
      rg.selectNodeContents(n);const rs=rg.getClientRects();if(!rs.length||rs[0].width<1)continue;const r=rs[0],s=getComputedStyle(p);
      b+='<text x="'+(r.left-ox).toFixed(1)+'" y="'+(r.top-oy+r.height/2).toFixed(1)+'" dominant-baseline="central" style="font-family:'+esc(s.fontFamily)+
        ";font-size:"+s.fontSize+";font-weight:"+s.fontWeight+";letter-spacing:"+s.letterSpacing+";fill:"+s.color+'">'+esc(t)+"</text>"}
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+" "+H+'">'+b+"</svg>";
    return {url:'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")',W,H,ox,oy}}
  /* a clip-path that keeps everything but a rounded hole (x, y, w, h in the element's own pixels) */
  const hole=(x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);const f=v=>v.toFixed(1),a="A"+f(r)+" "+f(r)+" 0 0 1 ";
    return 'path(evenodd,"M-999 -999H9999V9999H-999Z M'+f(x+r)+" "+f(y)+"H"+f(x+w-r)+a+f(x+w)+" "+f(y+r)+"V"+f(y+h-r)+a+f(x+w-r)+" "+f(y+h)+"H"+f(x+r)+a+f(x)+" "+f(y+h-r)+"V"+f(y+r)+a+f(x+r)+" "+f(y)+'Z")'};
  const clip=(e,v)=>{e.style.clipPath=v;e.style.webkitClipPath=v};

  /* ---- the dock on Safari: js/p1.js PCS calls lqDock every frame with the highlight's box (dock pixels) and whether
     it is a lens now. The picture is drawn when it becomes one and again when the chosen tab changes under it ---- */
  let dk={on:false,dirty:true,bs:[]};
  window.lqDock=(on,x,y,w,h)=>{if(!mirror||!themed)return;const d=document.querySelector(".dock"),pc=d&&d.querySelector(".pc"),inn=pc&&pc.querySelector(".lqin");if(!inn)return;
    if(!on){if(dk.on){dk.bs.forEach(b=>clip(b.el,""));dk.on=false}return}
    if(!dk.on||dk.dirty){dk.bs.forEach(b=>clip(b.el,""));const s=sheet(d,pc);inn.style.backgroundImage=s.url;inn.style.backgroundSize=s.W+"px "+s.H+"px";
      dk.bs=[...d.querySelectorAll("[data-v]")].map(el=>({el,x:el.offsetLeft,y:el.offsetTop}));dk.dirty=false;dk.on=true}
    inn.style.backgroundPosition=(-x).toFixed(1)+"px "+(-y).toFixed(1)+"px";
    const r=parseFloat(getComputedStyle(pc).borderTopLeftRadius)||h/2;dk.bs.forEach(b=>clip(b.el,hole(x-b.x,y-b.y,w,h,r)))};

  const watch=()=>{if(!themed)return;const d=document.querySelector(".dock"),pc=d&&d.querySelector(".pc");
    if(ok){if(d){lens(d,{bezel:22,bend:38,blur:2.2});if(pc)lens(pc,{bezel:14,bend:12,spread:.22})}return}
    if(pc&&!pc.querySelector(".lqin")){const i=document.createElement("i");i.className="lqin";i.setAttribute("aria-hidden","true");pc.appendChild(i);lens(i,{bezel:14,bend:12,box:1,spread:.14});
      new MutationObserver(()=>{dk.dirty=true}).observe(d,{attributes:true,subtree:true,attributeFilter:["aria-selected"]})}};
  /* html gets lqt in such a theme */
  let themed=false,fq=0;
  const floats=()=>{fq=0;watch();drop()};
  const gate=()=>{const on=getComputedStyle(root).getPropertyValue("--lq-theme").trim()==="1";if(on!==themed){themed=on;root.classList.toggle("lqt",on)}floats()};
  new MutationObserver(gate).observe(root,{attributes:true,attributeFilter:["data-theme","data-mode"]});
  document.addEventListener("load",e=>{if(e.target.tagName==="LINK")gate()},true);addEventListener("load",gate);
  gate();new MutationObserver(()=>{if(!fq)fq=requestAnimationFrame(floats)}).observe(document.body,{childList:true,subtree:true});
})();
