/* Liquid glass, only in glass themes (now 暖光玻璃; a theme says so with --lq-theme:1, css/parts/liquid.css): the bar
   and the music bar bend what is behind them like a thick pane of glass. Inside a band along the edge (the bezel) the page
   behind is pulled in from further inside, more the nearer the edge (a quarter-circle profile, like a rounded glass
   rim), so the edge magnifies and curves the picture while the middle stays clear. The slabs (dock, music bar) bend deep
   with a touch of blur first; they don't move, so it costs nothing while the highlight does. The travelling lenses split
   red, green and blue a little (o.spread) and lay that half over the plain bend: a faint, muted fringe at the rim.
   Two ways, the same look where it matters (the travelling lens):
   - Chromium (the app's WebView, Chrome; html.lq): an SVG filter per element (feDisplacementMap driven by a map drawn
     here for its size and corner) used as its backdrop-filter through --lq, so it bends the real page behind it.
   - Safari / iPhone and the rest (html.lqm), where a backdrop-filter can't be an SVG filter: the slabs are plain
     frosted glass, and the travelling lens carries a picture of what it passes over (the dock's or the control's icons
     and words, drawn here as one SVG image at their places), bent by the same filter as an ordinary filter on that
     picture; the real icons under the lens are cut out (clip-path), so only the bent copy shows. (The way tg-music
     does it.)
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
    if(ok){if(d){lens(d,{bezel:22,bend:38,blur:2.2});if(pc)lens(pc,{bezel:14,bend:12,spread:.22})}const m=document.getElementById("mini");if(m)lens(m,{bezel:18,bend:26,blur:2.2});return}
    if(pc&&!pc.querySelector(".lqin")){const i=document.createElement("i");i.className="lqin";i.setAttribute("aria-hidden","true");pc.appendChild(i);lens(i,{bezel:14,bend:12,box:1,spread:.14});
      new MutationObserver(()=>{dk.dirty=true}).observe(d,{attributes:true,subtree:true,attributeFilter:["aria-selected"]})}};
  /* html gets lqt in such a theme. A segmented control's chosen piece (shaped like the dock's highlight there) or a
     switch's knob travels as a lens when pressed; the control's own highlight is hidden while it travels (.lq-mv) */
  let themed=false,fq=0;
  const floats=()=>{fq=0;watch();drop()};
  const gate=()=>{const on=getComputedStyle(root).getPropertyValue("--lq-theme").trim()==="1";if(on!==themed){themed=on;root.classList.toggle("lqt",on)}floats()};
  const still=matchMedia("(prefers-reduced-motion: reduce)");
  /* a lens from rect a to rect b, on the dock highlight's springs (js/p1.js PCS): one spring per edge, the edge in front
     stiff and the one behind soft, so it stretches into a drop on the way and gathers as it lands; a quick lift spring
     grows it while it moves (its real size: the corners, r, never change). Worked out first, three steps a frame,
     then played frame by frame. On Safari it carries the picture of `ctl` (the control it runs over) and cuts the
     control's buttons under it. Returns when it has landed (ms) */
  function fly(a,b,r,ctl){const R=o=>({left:o.left,top:o.top,width:o.width,height:o.height,right:o.left+o.width,bottom:o.top+o.height});a=R(a);b=R(b);
    if(still.matches||a.width<4||b.width<4)return 0;const e=document.createElement("i");e.className="lqfly";e.setAttribute("aria-hidden","true");
    e.style.cssText="left:"+a.left+"px;top:"+a.top+"px;width:"+a.width+"px;height:"+a.height+"px;border-radius:"+r+"px";document.body.appendChild(e);
    let inn=null;if(ok)lens(e,{bezel:Math.min(14,r),bend:14,spread:.22});else if(ctl){inn=document.createElement("i");inn.className="lqin";e.appendChild(inn);lens(inn,{bezel:Math.min(14,r),bend:14,box:1,spread:.14})}
    const LEAD=[460,29],TRAIL=[120,13],dt=1/180,F=[];let x1=a.left,x2=a.right,v1=0,v2=0,y1=a.top,y2=a.bottom,u1=0,u2=0,L=1,lv=0,land=0;
    const sp=(x,v,t,k)=>{v+=(-k[0]*(x-t)-k[1]*v)*dt;return [x+v*dt,v]};
    for(let i=0;i<180;i++){for(let n=0;n<3;n++){const fw=(b.left+b.right)/2>=(x1+x2)/2,fd=(b.top+b.bottom)/2>=(y1+y2)/2;
        [x1,v1]=sp(x1,v1,b.left,fw?TRAIL:LEAD);[x2,v2]=sp(x2,v2,b.right,fw?LEAD:TRAIL);[y1,u1]=sp(y1,u1,b.top,fd?TRAIL:LEAD);[y2,u2]=sp(y2,u2,b.bottom,fd?LEAD:TRAIL);
        const mv=Math.abs(x1-b.left)+Math.abs(x2-b.right)+Math.abs(y1-b.top)+Math.abs(y2-b.bottom)>3;lv+=(-260*(L-(mv?1.1:1))-24*lv)*dt;L+=lv*dt}
      const w=x2-x1,h=y2-y1,rw=b.width,sy=Math.max(.8,Math.min(1.12,1-(w-rw)/rw*.2)),up=(L-1)*1.9,bw=w+up*h,bh=h*(1+up)*sy,cx=(x1+x2)/2,cy=(y1+y2)/2,
        done=Math.abs(x1-b.left)<.5&&Math.abs(x2-b.right)<.5&&Math.abs(v1)+Math.abs(v2)<20;if(done&&!land)land=i;
      F.push([cx-bw/2,cy-bh/2,bw,bh,land?Math.max(0,1-(i-land)/8):1]);if(land&&i-land>=8)break}
    /* Safari: the picture and the buttons to cut, found once the tap has redrawn the control */
    let pic=null,cut=[];const prep=()=>{if(!inn)return;let c=ctl.isConnected?ctl:null;if(!c){const n=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);c=n&&n.closest(".seg,.mode-tabs")}if(!c)return;pic=sheet(c,null);inn.style.backgroundImage=pic.url;inn.style.backgroundSize=pic.W+"px "+pic.H+"px";
      cut=[...c.children].map(el=>({el,r:el.getBoundingClientRect()}))};
    const t0=performance.now();let raf=0;const put=f=>{e.style.left=f[0]+"px";e.style.top=f[1]+"px";e.style.width=f[2]+"px";e.style.height=f[3]+"px";e.style.opacity=f[4];
      if(pic){inn.style.backgroundPosition=(pic.ox-f[0]).toFixed(1)+"px "+(pic.oy-f[1]).toFixed(1)+"px";cut.forEach(c=>clip(c.el,f[4]>0?hole(f[0]-c.r.left,f[1]-c.r.top,f[2],f[3],r):""))}};
    const tick=t=>{const i=Math.max(0,Math.floor((t-t0)/(1000/60)));if(i===1&&inn&&!pic)prep();if(i>=F.length){cut.forEach(c=>clip(c.el,""));e.remove();drop();return}put(F[i]);raf=requestAnimationFrame(tick)};
    raf=requestAnimationFrame(tick);return land*1000/60}
  window.lqFly=fly;
  const rad=(el,h)=>Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius)||h/2,h/2);
  document.addEventListener("click",e=>{if(!themed)return;const t=e.target;
    const sb=t.closest(".seg button,.mode-tabs button");
    if(sb){const g=sb.parentElement;if(g.classList.contains("bdkinds"))return;
      const on=[...g.children].filter(x=>x.getAttribute("aria-pressed")==="true"||x.classList.contains("active"));
      if(on.length===1&&on[0]!==sb){const b=sb.getBoundingClientRect(),ms=fly(on[0].getBoundingClientRect(),b,rad(sb,b.height),g);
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
