/* 薄g · scratch to reveal, ported from Ovio's ScratchToReveal (MIT, © 2026 Jana Sundar,
   github.com/JanaSundar/ovio — licence in docs/OVIO-LICENSE.txt). The logic and the four worlds' coatings are Ovio's:
   the coating is measured on a grid of cells, past the threshold the rest clears by itself, Enter or Space reveals it.
   Ovio's React and Motion are swapped for plain DOM and CSS transitions; each skin picks the world that suits it.
   SCR.mount(host,{world,label,hint,content,threshold,onReveal})
   SCR.tear(host,{label,hint,content,onProgress,onReveal}): not Ovio's — the gift is wrapped in kraft paper (the app icon's),
   torn off from left to right: the strip rolls up at the finger, past half it tears off by itself. */
const SCR=(function(){
  const gridFor=(w,h,cell)=>({cols:Math.max(1,Math.round(w/cell)),rows:Math.max(1,Math.round(h/cell))});
  function distanceToSegment(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/l)):0;return Math.hypot(p.x-(a.x+t*dx),p.y-(a.y+t*dy))}
  function cellsUnder(a,b,radius,grid,w,h){const cw=w/grid.cols,ch=h/grid.rows,span=(lo,hi,size,count)=>[Math.max(0,Math.floor((lo-radius)/size)),Math.min(count-1,Math.floor((hi+radius)/size))];
    const [c0,c1]=span(Math.min(a.x,b.x),Math.max(a.x,b.x),cw,grid.cols),[r0,r1]=span(Math.min(a.y,b.y),Math.max(a.y,b.y),ch,grid.rows),cells=[];
    for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(distanceToSegment({x:(c+.5)*cw,y:(r+.5)*ch},a,b)<=radius)cells.push(r*grid.cols+c);return cells}
  function cellBox(i,grid,w,h){const c=i%grid.cols,r=Math.floor(i/grid.cols),x=Math.floor(c*w/grid.cols),y=Math.floor(r*h/grid.rows);return {x,y,w:Math.ceil((c+1)*w/grid.cols)-x,h:Math.ceil((r+1)*h/grid.rows)-y}}
  const percentOf=s=>Math.round(Math.max(0,Math.min(1,s))*100);
  const shareMeter=s=>{const lit=Math.round(percentOf(s)/10);return "▓".repeat(lit)+"░".repeat(10-lit)};
  function seeded(seed){return ()=>{seed=(seed+0x6d2b79f5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296}}
  function burst(count,seed=7){const rnd=seeded(seed);return Array.from({length:count},(_,i)=>{const angle=i/count*Math.PI*2+rnd()*.4,reach=22+rnd()*16;return {x:Math.cos(angle)*reach,y:Math.sin(angle)*reach,rotate:Math.round(rnd()*360),tone:i%3}})}
  function sparkle(g,x,y,r){g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x,y,x+r,y);g.quadraticCurveTo(x,y,x,y+r);g.quadraticCurveTo(x,y,x-r,y);g.quadraticCurveTo(x,y,x,y-r);g.fill()}
  const SPRINKLES=["#f4b52a","#ffffff","#ef4f2b","#9fe8ff"],NOISE=["#06260f","#0d4a22","#2fa650"];
  /* the worlds' coatings and brushes, as Ovio paints them */
  /* the app's own world: the coating is the skin you're in, its card and well colours with the accent glinting through */
  const cssVar=(el,v)=>{const i=document.createElement("i");i.style.cssText="display:none;color:var("+v+")";el.appendChild(i);const c=getComputedStyle(i).color;i.remove();return c};
  const FEEL={
    skin:{brush:18,cell:6,paint(g,w,h,el){const a=cssVar(el,"--card"),b=cssVar(el,"--sub"),ac=cssVar(el,"--ac"),ink=cssVar(el,"--ink");
      const f=g.createLinearGradient(0,0,w,h);f.addColorStop(0,b);f.addColorStop(.45,a);f.addColorStop(.55,a);f.addColorStop(1,b);g.fillStyle=f;g.fillRect(0,0,w,h);
      g.save();g.globalAlpha=.16;g.strokeStyle=ac;g.lineWidth=1;for(let x=-h;x<w;x+=9){g.beginPath();g.moveTo(x,h);g.lineTo(x+h,0);g.stroke()}g.restore();
      const rnd=seeded(3);g.fillStyle=ink;for(let i=0;i<w*h/14;i++){g.globalAlpha=rnd()*.09;g.fillRect(rnd()*w,rnd()*h,1,1)}g.globalAlpha=1;
      g.fillStyle=ac;for(let i=0;i<w*h/900;i++){g.globalAlpha=.25+rnd()*.35;sparkle(g,rnd()*w,rnd()*h,1.5+rnd()*2.5)}g.globalAlpha=1}},
    minimal:{brush:18,cell:6,paint(g,w,h){const f=g.createLinearGradient(0,0,w,h);f.addColorStop(0,"#dcdad4");f.addColorStop(.5,"#eae9e4");f.addColorStop(1,"#d3d1ca");g.fillStyle=f;g.fillRect(0,0,w,h);
      const rnd=seeded(3);for(let i=0;i<w*h/10;i++){g.fillStyle=rnd()<.5?"rgba(0,0,0,"+rnd()*.08+")":"rgba(255,255,255,"+rnd()*.12+")";g.fillRect(rnd()*w,rnd()*h,1,1)}}},
    retro:{brush:14,cell:10,blocky:true,paint(g,w,h){const grid=gridFor(w,h,10),rnd=seeded(5);for(let i=0;i<grid.cols*grid.rows;i++){const v=rnd(),b=cellBox(i,grid,w,h);g.fillStyle=NOISE[v>.72?2:v>.38?1:0];g.fillRect(b.x,b.y,b.w,b.h)}}},
    toy:{brush:24,cell:8,paint(g,w,h){const f=g.createLinearGradient(0,0,w,h);f.addColorStop(0,"#4470f2");f.addColorStop(1,"#2244c4");g.fillStyle=f;g.fillRect(0,0,w,h);
      const rnd=seeded(11);for(let i=0;i<w*h/700;i++){g.save();g.translate(rnd()*w,rnd()*h);g.rotate(rnd()*Math.PI);g.fillStyle=SPRINKLES[i%SPRINKLES.length];g.beginPath();g.roundRect(-5,-1.75,10,3.5,1.75);g.fill();g.restore()}}},
    craft:{brush:14,cell:6,rough:true,paint(g,w,h){const f=g.createLinearGradient(0,0,w,h);f.addColorStop(0,"#a8a8a2");f.addColorStop(.35,"#e6e6df");f.addColorStop(.5,"#c2c2bb");f.addColorStop(.7,"#ecece5");f.addColorStop(1,"#9d9d97");g.fillStyle=f;g.fillRect(0,0,w,h);
      const rnd=seeded(8);for(let y=0;y<h;y+=1.5){g.fillStyle="rgba(255,255,255,"+rnd()*.14+")";g.fillRect(0,y,w,.75)}
      for(let y=14,row=0;y<h+10;y+=26,row++)for(let x=row%2?6:26;x<w+10;x+=40){g.fillStyle="rgba(60,60,55,.3)";sparkle(g,x+.7,y+.7,5);g.fillStyle="rgba(255,255,255,.6)";sparkle(g,x,y,5)}}}};
  function mount(host,o){const world=FEEL[o.world]?o.world:"minimal",feel=FEEL[world],threshold=Math.max(.05,Math.min(1,o.threshold||.5)),hint=o.hint||"Scratch to reveal";
    const pad='<div class="ovs-pad" role="button" tabindex="0" aria-label="'+hint+': '+o.label+'"><div class="ovs-content" inert aria-hidden="true">'+o.content+'</div><canvas aria-hidden="true"></canvas><div class="ovs-hint" aria-hidden="true"><span>'+hint+'</span></div>'+(world==="retro"?'<div class="ovs-scan" aria-hidden="true"></div>':'')+'</div>';
    const pct='<span class="ovs-pct">0%</span>';
    host.innerHTML={
      skin:'<div class="ovs ovs-skin" data-ovio-world="skin">'+pad+'<div class="ovs-track"><i></i></div></div>',
      minimal:'<div class="ovs ovs-minimal" data-ovio-world="minimal"><div class="ovs-head"><span>'+o.label+'</span>'+pct+'</div>'+pad+'<div class="ovs-track"><i></i></div></div>',
      retro:'<div class="ovs ovs-retro" data-ovio-world="retro"><div class="ovs-head"><span>'+o.label+'</span><span class="ovs-state"><i></i><b>SEALED</b></span></div>'+pad+'<div class="ovs-foot"><span>DECODE <b class="ovs-meter">'+shareMeter(0)+'</b></span>'+pct.replace("0%","000%")+'</div></div>',
      toy:'<div class="ovs ovs-toy" data-ovio-world="toy"><span class="ovs-title">'+o.label+'</span>'+pad+'<div class="ovs-bar"><i></i></div></div>',
      craft:'<div class="ovs ovs-craft" data-ovio-world="craft"><i class="ovs-dash" aria-hidden="true"></i><b class="ovs-title">'+o.label+'</b>'+pad+'<div class="ovs-foot"><span class="ovs-hand">'+(o.coin||"scratch with a coin")+'</span>'+pct+'</div></div>'}[world];
    const root=host.firstElementChild,el=root.querySelector(".ovs-pad"),cv=el.querySelector("canvas"),content=el.querySelector(".ovs-content");
    let coating=null,last=null,done=false;
    const show=s=>{const p=percentOf(s);root.style.setProperty("--ovs-p",s);root.querySelectorAll(".ovs-pct").forEach(x=>x.textContent=world==="retro"?String(p).padStart(3,"0")+"%":p+"%");const m=root.querySelector(".ovs-meter");if(m)m.textContent=shareMeter(s)};
    const draw=()=>{const w=el.clientWidth,h=el.clientHeight,g=cv.getContext("2d");if(!w||!h||!g||done)return;const dpr=Math.min(2,devicePixelRatio||1);
      cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);g.setTransform(dpr,0,0,dpr,0,0);feel.paint(g,w,h,root);
      if(coating){coating.w=w;coating.h=h;coating.cleared.forEach((on,i)=>{if(!on)return;const b=cellBox(i,coating.grid,w,h);g.clearRect(b.x,b.y,b.w,b.h)})}
      else{const grid=gridFor(w,h,feel.cell);coating={grid,cleared:new Uint8Array(grid.cols*grid.rows),count:0,w,h}}};
    draw();const ro=new ResizeObserver(draw);ro.observe(el);
    const reveal=()=>{if(done)return;done=true;last=null;ro.disconnect();show(1);root.classList.add("open");content.removeAttribute("inert");content.removeAttribute("aria-hidden");el.setAttribute("role","group");el.tabIndex=-1;
      const st=root.querySelector(".ovs-state b");if(st)st.textContent="OPEN";const hd=root.querySelector(".ovs-hand");if(hd)hd.textContent=o.there||"there it is ✿";
      if(world==="toy"&&!matchMedia("(prefers-reduced-motion: reduce)").matches)burst(14).forEach((p,i)=>{const s=document.createElement("span");s.className="ovs-bit t"+p.tone;s.style.cssText="--x:"+p.x+"%;--y:"+p.y+"%;--r:"+p.rotate+"deg;animation-delay:"+i*12+"ms";el.appendChild(s)});
      o.onReveal&&o.onReveal()};
    const scratch=(a,b)=>{const c=coating,g=cv.getContext("2d");if(!c||!g)return;const cells=cellsUnder(a,b,feel.brush,c.grid,c.w,c.h);
      if(feel.blocky)for(const i of cells){const x=cellBox(i,c.grid,c.w,c.h);g.clearRect(x.x,x.y,x.w,x.h)}
      else{g.save();g.globalCompositeOperation="destination-out";g.lineCap="round";g.lineJoin="round";g.lineWidth=feel.brush*2;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
        g.beginPath();g.arc(b.x,b.y,feel.brush,0,Math.PI*2);if(feel.rough)for(let k=0;k<4;k++){const an=Math.random()*Math.PI*2,re=feel.brush*(.9+Math.random()*.3),x=b.x+Math.cos(an)*re,y=b.y+Math.sin(an)*re;g.moveTo(x,y);g.arc(x,y,1+Math.random()*2.5,0,Math.PI*2)}g.fill();g.restore()}
      for(const i of cells)if(!c.cleared[i]){c.cleared[i]=1;c.count++}
      const share=Math.min(1,c.count/(c.grid.cols*c.grid.rows));show(share);o.onProgress&&o.onProgress(share);if(share>=threshold)reveal()};
    const at=e=>{const r=el.getBoundingClientRect(),w=coating?coating.w:r.width,h=coating?coating.h:r.height;return {x:r.width?(e.clientX-r.left)/r.width*w:0,y:r.height?(e.clientY-r.top)/r.height*h:0}};
    el.addEventListener("pointerdown",e=>{if(done||!e.isPrimary||e.button!==0)return;el.setPointerCapture(e.pointerId);root.classList.add("touched");const p=at(e);last=p;scratch(p,p)});
    el.addEventListener("pointermove",e=>{const f=last;if(!f||done)return;const p=at(e);last=p;scratch(f,p)});
    const rel=()=>{last=null};el.addEventListener("pointerup",rel);el.addEventListener("pointercancel",rel);
    ["touchstart","touchmove","touchend"].forEach(k=>root.addEventListener(k,e=>{if(!done)e.stopPropagation()},{passive:true}));
    el.addEventListener("keydown",e=>{if(done||(e.key!=="Enter"&&e.key!==" "))return;e.preventDefault();reveal()});
    return {reveal}}
  /* ---- kraft paper torn off from left to right (the app icon's paper): the torn strip rolls up where the finger is ---- */
  function tear(host,o){const hint=o.hint||"Tear",TH=.5,R0=5;
    host.innerHTML='<div class="ovs ovs-skin ovs-tear"><div class="ovs-pad" role="button" tabindex="0" aria-label="'+hint+': '+o.label+'"><div class="ovs-content" inert aria-hidden="true">'+o.content+'</div><canvas aria-hidden="true"></canvas><div class="ovs-hint" aria-hidden="true"><span>'+hint+(o.arrow||'')+'</span></div></div></div>';
    const root=host.firstElementChild,el=root.querySelector(".ovs-pad"),cv=el.querySelector("canvas"),content=el.querySelector(".ovs-content");
    const rnd=seeded(19),N=96,J=[];let v=0,u=0;for(let i=0;i<=N;i++){u=u*.8+(rnd()-.5)*3;v=v*.85+u;J.push(v)}
    {const m=Math.max(...J.map(Math.abs))||1;for(let i=0;i<=N;i++)J[i]=J[i]/m*7+(rnd()-.5)*1.4}
    const FIB=Array.from({length:140},()=>({y:rnd(),l:2+rnd()*6,a:(rnd()-.5)*1.4}));
    const paper=new Image();paper.src="img/kraft.webp";
    let p=0,target=0,done=false,ending=false,raf=0,w=0,h=0,dpr=1,lastP=0;
    const R=()=>R0+9*Math.sqrt(Math.min(1,p));
    const X=()=>2*R0+p*(w-2*R0+4*R()+12);   /* where the paper starts; past the right side the roll leaves the card */
    const jag=y=>{const t=y/h*N,i=Math.min(N-1,Math.floor(t)),f=t-i;return J[i]*(1-f)+J[i+1]*f};
    function draw(){const g=cv.getContext("2d");if(!g||!w)return;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
      const x0=X(),r=R(),edge=y=>x0+jag(y),ST=3;
      /* the roll's shadow on the gift */
      const sx=x0-2*r-7,sh=g.createLinearGradient(sx-14,0,sx,0);sh.addColorStop(0,"rgba(0,0,0,0)");sh.addColorStop(1,"rgba(0,0,0,.28)");g.fillStyle=sh;g.fillRect(sx-14,0,14,h);
      /* the paper still on */
      g.save();g.beginPath();g.moveTo(w+2,-2);g.lineTo(edge(0),-2);for(let y=0;y<=h;y+=ST)g.lineTo(edge(y),y);g.lineTo(edge(h),h+2);g.lineTo(w+2,h+2);g.closePath();g.clip();
      if(paper.complete&&paper.naturalWidth){const pw=h*paper.naturalWidth/paper.naturalHeight;for(let x=0;x<w;x+=pw)g.drawImage(paper,x,0,pw,h)}else{g.fillStyle="#CBA882";g.fillRect(0,0,w,h)}
      const lg=g.createLinearGradient(0,0,w,h);lg.addColorStop(0,"rgba(255,250,240,.14)");lg.addColorStop(1,"rgba(60,35,10,.16)");g.fillStyle=lg;g.fillRect(0,0,w,h);
      g.setLineDash([6,5]);g.lineWidth=1.2;g.strokeStyle="rgba(84,58,32,.55)";g.beginPath();g.roundRect(12,12,w-24,h-24,10);g.stroke();g.setLineDash([]);
      g.restore();
      /* the torn rim: the paper's pale core, with fibres */
      g.lineWidth=2.5;g.strokeStyle="#E4D0B2";g.beginPath();for(let y=0;y<=h;y+=ST){const x=edge(y)+1;y?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
      g.lineWidth=.7;g.strokeStyle="rgba(250,244,232,.85)";g.beginPath();FIB.forEach(f=>{const y=f.y*h,x=edge(y);g.moveTo(x,y);g.lineTo(x-f.l,y+f.a*f.l)});g.stroke();
      /* the roll: a cylinder of the same paper, light from the top left */
      g.save();g.beginPath();g.moveTo(edge(0)-2*r,-2);for(let y=0;y<=h;y+=ST)g.lineTo(x0-2*r-7+jag(h-y)*.25,y);for(let y=h;y>=0;y-=ST)g.lineTo(edge(y)+1,y);g.closePath();g.clip();
      if(paper.complete&&paper.naturalWidth)g.drawImage(paper,x0-2*r-10,0,2*r+20,h);else{g.fillStyle="#CBA882";g.fillRect(x0-2*r-10,0,2*r+20,h)}
      const cg=g.createLinearGradient(x0-2*r,0,x0,0);cg.addColorStop(0,"rgba(40,22,6,.5)");cg.addColorStop(.28,"rgba(255,248,235,.34)");cg.addColorStop(.5,"rgba(0,0,0,0)");cg.addColorStop(.82,"rgba(40,22,6,.16)");cg.addColorStop(1,"rgba(40,22,6,.45)");g.fillStyle=cg;g.fillRect(x0-2*r-10,0,2*r+20,h);
      g.restore()}
    const size=()=>{w=el.clientWidth;h=el.clientHeight;dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);draw()};
    paper.onload=draw;size();const ro=new ResizeObserver(size);ro.observe(el);
    const reveal=()=>{if(done)return;done=true;ro.disconnect();root.classList.add("open");content.removeAttribute("inert");content.removeAttribute("aria-hidden");el.setAttribute("role","group");el.tabIndex=-1;o.onReveal&&o.onReveal()};
    const step=()=>{raf=0;const d=target-p;p+=ending?Math.max(.03,d*.18):d*.35;if(Math.abs(target-p)<.002)p=target;
      if(p>lastP+.01||ending){o.onProgress&&o.onProgress(Math.min(1,p),p-lastP);lastP=p}
      draw();if(ending&&p>=1){reveal();return}if(p!==target)raf=requestAnimationFrame(step)};
    const go=()=>{if(!raf)raf=requestAnimationFrame(step)};
    const finish=()=>{if(ending)return;ending=true;target=1;root.classList.add("touched");o.onRip&&o.onRip();go()};
    let down=false;
    const at=e=>{const r=el.getBoundingClientRect();return (e.clientX-r.left)/(r.width||1)*w};
    const pull=e=>{const x=at(e),t=Math.max(0,Math.min(1,(x-2*R0)/(w-2*R0)));if(t>target){target=t;go()}if(target>=TH)finish()};
    el.addEventListener("pointerdown",e=>{if(ending||!e.isPrimary||e.button!==0)return;el.setPointerCapture(e.pointerId);down=true;root.classList.add("touched")});
    el.addEventListener("pointermove",e=>{if(down&&!ending)pull(e)});
    const rel=()=>{down=false};el.addEventListener("pointerup",rel);el.addEventListener("pointercancel",rel);
    ["touchstart","touchmove","touchend"].forEach(k=>root.addEventListener(k,e=>{if(!done)e.stopPropagation()},{passive:true}));
    el.addEventListener("keydown",e=>{if(ending||(e.key!=="Enter"&&e.key!==" "))return;e.preventDefault();finish()});
    return {reveal:finish}}
  return {mount,tear}})();
