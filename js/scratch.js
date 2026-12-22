/* 薄g · scratch to reveal, ported from Ovio's ScratchToReveal (MIT, © 2026 Jana Sundar,
   github.com/JanaSundar/ovio — licence in docs/OVIO-LICENSE.txt). The logic and the four worlds' coatings are Ovio's:
   the coating is measured on a grid of cells, past the threshold the rest clears by itself, Enter or Space reveals it.
   Ovio's React and Motion are swapped for plain DOM and CSS transitions; each skin picks the world that suits it.
   SCR.mount(host,{world,label,hint,content,threshold,onReveal})
   SCR.tear(host,{label,hint,content,onProgress,onReveal}): not Ovio's — the gift is wrapped in kraft paper (the app icon's),
   torn off along its dashed perforation from left to right (the frame outside the dashes stays): each swipe tears a random 10–25 % and the paper rolls up; past 75 % the rest comes off and
   only then is the gift opened (and paid for). */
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
  function tear(host,o){const hint=o.hint||"Tear",DONE=.75,R0=9;
    host.innerHTML='<div class="ovs ovs-skin ovs-tear"><div class="ovs-pad" role="button" tabindex="0" aria-label="'+hint+': '+o.label+'"><div class="ovs-content" inert aria-hidden="true">'+o.content+'</div><canvas aria-hidden="true"></canvas><div class="ovs-hint" aria-hidden="true"><span>'+hint+(o.arrow||'')+'</span></div></div></div>';
    const root=host.firstElementChild,el=root.querySelector(".ovs-pad"),cv=el.querySelector("canvas"),content=el.querySelector(".ovs-content");
    /* the roll's free edge (the first torn edge, wrapped round the outside) is ragged: a smooth wander plus fine teeth */
    const rnd=seeded(19),N=96,J=[];let v=0,u=0;for(let i=0;i<=N;i++){u=u*.8+(rnd()-.5)*3;v=v*.85+u;J.push(v)}
    {const m=Math.max(...J.map(Math.abs))||1;for(let i=0;i<=N;i++)J[i]=J[i]/m*4+(rnd()-.5)*1.6}
    const FIB=Array.from({length:46},()=>({y:rnd(),l:1+rnd()*3,a:(rnd()-.5)*1.2}));
    const paper=new Image();paper.src="img/kraft.webp";
    let p=0,target=0,done=false,ending=false,raf=0,w=0,h=0,dpr=1,lastP=0,tilt=0,tiltTo=0;
    const MAXT=5*Math.PI/180;
    const R=()=>R0+15*Math.sqrt(Math.min(1,p));            /* more paper rolled up, a fatter roll */
    const C=()=>{const r=R();return 12+r+p*(w-24+r+8)};  /* the roll's centre: from the left perforation to past the right one */
    const jag=y=>{const t=Math.max(0,Math.min(N-.001,y/h*N)),i=Math.floor(t),f=t-i;return J[i]*(1-f)+J[i+1]*f};
    const tex=(g,x,wd,y0,ht)=>{y0=y0||0;ht=ht||h;if(paper.complete&&paper.naturalWidth){const pw=ht*paper.naturalWidth/paper.naturalHeight;for(let s=x-((x%pw)+pw)%pw;s<x+wd;s+=pw)g.drawImage(paper,s,y0,pw,ht)}else{g.fillStyle="#CBA882";g.fillRect(x,y0,wd,ht)}};
    const grad=(g,x0,x1,stops)=>{const l=g.createLinearGradient(x0,0,x1,0);stops.forEach(s=>l.addColorStop(s[0],s[1]));return l};
    /* the perforation: a dashed rounded rectangle; the paper inside it is what tears off, the frame outside stays */
    const I=12,RR=10,PJ=[];{let a=0;for(let i=0;i<600;i++){a=a*.7+(rnd()-.5)*1.4;PJ.push(a+(rnd()-.5)*1.2)}}
    function perim(){const pts=[],x0=I,y0=I,x1=w-I,y1=h-I,seg=[];let s=0;
      const line=(ax,ay,bx,by,nx,ny)=>{const n=Math.max(1,Math.round(Math.hypot(bx-ax,by-ay)/2));for(let k=0;k<n;k++){const t=k/n;pts.push([ax+(bx-ax)*t,ay+(by-ay)*t,nx,ny])}};
      const arc=(cx,cy,a0)=>{for(let k=0;k<8;k++){const a=a0+k/8*Math.PI/2,nx=Math.cos(a),ny=Math.sin(a);pts.push([cx+nx*RR,cy+ny*RR,nx,ny])}};
      /* clockwise from the top left: top, right, bottom, left; normals point out of the hole */
      line(x0+RR,y0,x1-RR,y0,0,-1);arc(x1-RR,y0+RR,-Math.PI/2);line(x1,y0+RR,x1,y1-RR,1,0);arc(x1-RR,y1-RR,0);
      line(x1-RR,y1,x0+RR,y1,0,1);arc(x0+RR,y1-RR,Math.PI/2);line(x0,y1-RR,x0,y0+RR,-1,0);arc(x0+RR,y0+RR,Math.PI);
      return pts.map((q,i)=>{const j=PJ[i%PJ.length];return [q[0]+q[2]*j,q[1]+q[3]*j,q[2],q[3]]})}
    let PER=null,PW=0;
    function draw(){const g=cv.getContext("2d");if(!g||!w)return;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
      if(PW!==w+"x"+h){PER=perim();PW=w+"x"+h}
      /* the roll lies square to the pull, so its axis leans against the swipe's slope (up to 5°): pulled down-right, the
         top tears further than the bottom, and up-right the other way round */
      const r=R(),c=C(),top=I,bot=h-I,mid=(top+bot)/2,t=Math.tan(tilt),ax=y=>c+(y-mid)*t,len=(bot-top)/Math.cos(tilt)+4*r*Math.abs(t)+4;
      const inRoll=(fn)=>{g.save();g.translate(c,mid);g.rotate(-tilt);fn();g.restore()};
      /* the torn hole: the perforation's ragged line behind the roll's axis, closed along the axis */
      let start=PER.findIndex((q,i)=>{const z=PER[(i-1+PER.length)%PER.length];return q[0]<ax(q[1])&&z[0]>=ax(z[1])});if(start<0)start=0;
      const arcPts=[];for(let k=0;k<PER.length;k++){const q=PER[(start+k)%PER.length];if(q[0]<ax(q[1]))arcPts.push(q);else if(arcPts.length)break}
      /* the paper: frame and the inner piece still flat, light from the top left */
      tex(g,0,w);g.fillStyle="rgba(255,250,240,.06)";g.fillRect(0,0,w,h);
      const lg=g.createLinearGradient(0,0,w,h);lg.addColorStop(0,"rgba(255,250,240,.12)");lg.addColorStop(1,"rgba(60,35,10,.16)");g.fillStyle=lg;g.fillRect(0,0,w,h);
      g.setLineDash([6,5]);g.lineWidth=1.2;g.strokeStyle="rgba(84,58,32,.55)";g.beginPath();g.roundRect(I,I,w-2*I,h-2*I,RR);g.stroke();g.setLineDash([]);
      /* the roll's shadow falls to its right, onto the inner piece */
      g.save();g.beginPath();g.roundRect(I,I,w-2*I,h-2*I,RR);g.clip();inRoll(()=>{g.fillStyle=grad(g,r-2,r+6+r*.9,[[0,"rgba(40,22,6,.6)"],[.3,"rgba(40,22,6,.26)"],[1,"rgba(40,22,6,0)"]]);g.fillRect(r-2,-len/2,8+r*.9,len)});g.restore();
      if(arcPts.length>2){
        const hole=()=>{g.beginPath();arcPts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));const y1=arcPts[arcPts.length-1][1],y0=arcPts[0][1];g.lineTo(ax(y1),y1);g.lineTo(ax(y0),y0);g.closePath()};
        g.save();g.globalCompositeOperation="destination-out";g.fillStyle="#000";hole();g.fill();g.restore();
        /* the frame's edge casts a hair of shade into the hole; its torn rim shows the paper's pale core and fibres */
        g.save();hole();g.clip();g.lineWidth=5;g.strokeStyle="rgba(40,22,6,.2)";g.beginPath();arcPts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke();g.restore();
        g.lineWidth=1.6;g.strokeStyle="rgba(236,220,194,.95)";g.beginPath();arcPts.forEach((q,i)=>{const x=q[0]+q[2]*.6,y=q[1]+q[3]*.6;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke();
        g.lineWidth=.5;g.strokeStyle="rgba(244,230,206,.55)";g.beginPath();arcPts.forEach((q,i)=>{if(i%5)return;const l=1+((i*7)%5)*.6;g.moveTo(q[0],q[1]);g.lineTo(q[0]-q[2]*l+q[3]*.4,q[1]-q[3]*l-q[2]*.4)});g.stroke();
        /* where the roll lies on the gift: a thin contact shadow */
        g.save();hole();g.clip();inRoll(()=>{g.fillStyle=grad(g,-r-8,-r+1,[[0,"rgba(0,0,0,0)"],[1,"rgba(0,0,0,.3)"]]);g.fillRect(-r-8,-len/2,9,len)});g.restore()}
      /* the roll, cut off by the top and bottom perforations, its ends ragged where they tore along the dashes */
      const rag=(y0,k)=>x=>y0+PJ[(Math.round(Math.abs(x))+k)%PJ.length]*1.2;const rt=rag(top+3,37),rb=rag(bot-3,211),xa=ax(top)-r-2,xb=ax(bot)+r+2,xl=Math.min(xa,ax(bot)-r-2),xr=Math.max(xb,ax(top)+r+2);
      g.save();g.beginPath();g.moveTo(xl,rt(xl));for(let x=xl;x<=xr;x+=2)g.lineTo(x,rt(x));for(let x=xr;x>=xl;x-=2)g.lineTo(x,rb(x));g.closePath();g.clip();
      inRoll(()=>{const L=-r,Y=-len/2;g.beginPath();g.rect(L,Y,2*r,len);g.clip();
        tex(g,L-3,2*r+6,Y,len);g.fillStyle="rgba(246,232,208,.18)";g.fillRect(L,Y,2*r,len);
        g.fillStyle=grad(g,L,r,[[0,"rgba(50,30,10,.55)"],[.07,"rgba(90,58,24,.22)"],[.2,"rgba(255,250,236,.38)"],[.27,"rgba(255,252,242,.62)"],[.36,"rgba(255,248,232,.22)"],[.52,"rgba(60,36,12,.06)"],[.7,"rgba(50,28,8,.32)"],[.86,"rgba(36,20,6,.6)"],[.95,"rgba(40,22,6,.5)"],[1,"rgba(110,76,36,.3)"]]);g.fillRect(L,Y,2*r,len);
        g.lineWidth=.6;for(let k=1;k<3;k++){const x=L+2*r*(.55+k*.12);g.strokeStyle="rgba(60,36,12,"+(.08+k*.03)+")";g.beginPath();for(let y=Y;y<=-Y;y+=4)g.lineTo(x+jag(y-Y)*.25,y);g.stroke()}
        /* the outer turn's free edge: a ragged lip lying on the turn below, catching the light, a hair of shade past it */
        const lip=y=>r*.12+jag(y-Y)*.9;
        g.fillStyle="rgba(50,28,8,.28)";g.beginPath();g.moveTo(lip(Y),Y);for(let y=Y;y<=-Y;y+=2)g.lineTo(lip(y)+2.2,y);for(let y=-Y;y>=Y;y-=2)g.lineTo(lip(y),y);g.closePath();g.fill();
        g.lineWidth=1;g.strokeStyle="rgba(244,228,200,.75)";g.beginPath();for(let y=Y;y<=-Y;y+=2){const x=lip(y);y>Y?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
        g.lineWidth=.5;g.strokeStyle="rgba(244,230,206,.5)";g.beginPath();FIB.forEach(f=>{const y=Y+f.y*len,x=lip(y);g.moveTo(x,y);g.lineTo(x+f.l,y+f.a*f.l)});g.stroke()});
      /* the ends curl away from the light a little (along the perforations) */
      {const hw=r/Math.cos(tilt);g.beginPath();g.moveTo(ax(top-4)-hw,top-4);g.lineTo(ax(top-4)+hw,top-4);g.lineTo(ax(bot+4)+hw,bot+4);g.lineTo(ax(bot+4)-hw,bot+4);g.closePath();g.clip()}
      let vg=g.createLinearGradient(0,top+2,0,top+10);vg.addColorStop(0,"rgba(40,22,6,.35)");vg.addColorStop(1,"rgba(40,22,6,0)");g.fillStyle=vg;g.fillRect(xl,top-2,xr-xl,10);
      vg=g.createLinearGradient(0,bot-2,0,bot-10);vg.addColorStop(0,"rgba(40,22,6,.4)");vg.addColorStop(1,"rgba(40,22,6,0)");g.fillStyle=vg;g.fillRect(xl,bot-8,xr-xl,10);
      g.restore()}
    const size=()=>{w=el.clientWidth;h=el.clientHeight;dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);draw()};
    paper.onload=draw;size();const ro=new ResizeObserver(size);ro.observe(el);
    const reveal=()=>{if(done)return;done=true;ro.disconnect();root.classList.add("open");content.removeAttribute("inert");content.removeAttribute("aria-hidden");el.setAttribute("role","group");el.tabIndex=-1;o.onReveal&&o.onReveal()};
    const finish=()=>{if(ending)return;ending=true;target=1;root.classList.add("touched");o.onRip&&o.onRip(1);go()};
    /* each swipe tears a strip and lets go: it runs fast, then slows as the paper holds */
    const step=()=>{raf=0;tilt+=(tiltTo-tilt)*.18;const d=target-p;p+=ending?Math.max(.025,d*.16):Math.max(.004,d*.14);if(p>target)p=target;
      if(p>lastP+.01){o.onProgress&&o.onProgress(Math.min(1,p),p-lastP);lastP=p}
      draw();if(p>=target&&Math.abs(tiltTo-tilt)<.002){if(ending){reveal();return}if(target>=DONE){finish();return}return}raf=requestAnimationFrame(step)};
    const go=()=>{if(!raf)raf=requestAnimationFrame(step)};
    let sx=null,sy=0,used=false,wob=0;   /* wob: a little of the paper's own unevenness, new for each swipe */
    el.addEventListener("pointerdown",e=>{if(ending||!e.isPrimary||e.button!==0)return;el.setPointerCapture(e.pointerId);sx=e.clientX;sy=e.clientY;used=false;wob=(Math.random()-.5)*.02;root.classList.add("touched")});
    el.addEventListener("pointermove",e=>{if(sx==null||ending)return;const dx=e.clientX-sx;if(dx<14)return;
      /* the swipe's angle sets the lean (within 5°) and goes on steering it until the finger lifts */
      tiltTo=Math.max(-MAXT,Math.min(MAXT,-Math.atan2(e.clientY-sy,dx)+wob));go();if(used)return;used=true;
      const bite=.10+Math.random()*.15;target=Math.min(1,target+bite);o.onRip&&o.onRip(bite);go()});
    const rel=()=>{sx=null};el.addEventListener("pointerup",rel);el.addEventListener("pointercancel",rel);
    ["touchstart","touchmove","touchend"].forEach(k=>root.addEventListener(k,e=>{if(!done)e.stopPropagation()},{passive:true}));
    el.addEventListener("keydown",e=>{if(ending||(e.key!=="Enter"&&e.key!==" "))return;e.preventDefault();finish()});
    return {reveal:finish}}
  return {mount,tear}})();
