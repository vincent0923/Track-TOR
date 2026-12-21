/* 薄g · celebrations: fireworks (with a bang), confetti poppers and cannons, and a show for each new 2% step on a
   goal. Settings › Appearance › Celebrations turns them off (tracktor-p1-fx = "0"); "reduce motion" also stops them.
   celebrate(n, big, why): n small rockets, then `big` large ones, and the words saying why. Calls stack, so quick ticks add to the same show. */
const FX_K="tracktor-p1-fx";
function fxOn(){try{return localStorage.getItem(FX_K)!=="0"}catch(e){return true}}
const fxCalm=()=>!fxOn()||matchMedia("(prefers-reduced-motion: reduce)").matches;
const FW=(function(){
  const COLS=["#FFD34E","#FF9A1F","#F2541B","#43C08A","#7393F2","#A58CF0","#FF6FA8","#2BB3E0"];
  let cv=null,c=null,W=0,H=0,dpr=1,rockets=[],sparks=[],running=false,nextAt=0;
  const pick=()=>COLS[Math.floor(Math.random()*COLS.length)];
  function ensure(){dpr=Math.min(2,devicePixelRatio||1);
    if(!cv){cv=document.createElement("canvas");cv.className="fw";cv.setAttribute("aria-hidden","true");document.body.appendChild(cv);c=cv.getContext("2d");W=0}
    if(W!==innerWidth||H!==innerHeight){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;c.setTransform(dpr,0,0,dpr,0,0)}}
  function mk(at,big){return {at,big,x:W*(big?.3+Math.random()*.4:.12+Math.random()*.76),y:H,ty:H*(big?.14+Math.random()*.1:.18+Math.random()*.3),vy:0,fired:false,done:false,col:pick()}}
  function add(n,big){ensure();const now=performance.now(),gap=n>=6?150:230;let t=Math.max(now,nextAt);
    for(let i=0;i<n;i++){rockets.push(mk(t+Math.random()*90,false));t+=gap}
    if(big){t+=n?380:0;for(let i=0;i<big;i++){rockets.push(mk(t,true));t+=700}}
    nextAt=t;if(!running){running=true;requestAnimationFrame(frame)}}
  function burst(r){const n=r.big?230:60+Math.floor(Math.random()*30),col2=pick(),col3=pick();
    for(let k=0;k<n;k++){const a=Math.PI*2*k/n+Math.random()*.2,s=r.big?(k%2?2.6+Math.random()*2.2:4.6+Math.random()*2.6):2+Math.random()*3.2;
      sparks.push({x:r.x,y:r.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,decay:r.big?.007+Math.random()*.006:.012+Math.random()*.012,
        sz:r.big?2.2:1.6,col:r.big?(k%3===0?col2:k%3===1?col3:r.col):(k%3?r.col:col2),tw:r.big&&Math.random()<.35})}
    fxBang(r.big)}
  function frame(now){
    c.globalCompositeOperation="destination-out";c.fillStyle="rgba(0,0,0,.22)";c.fillRect(0,0,W,H);c.globalCompositeOperation="source-over";
    rockets.forEach(r=>{if(r.done||now<r.at)return;if(!r.fired){r.fired=true;r.vy=-Math.sqrt(2*.16*(H-r.ty))}
      r.y+=r.vy;r.vy+=.16;c.fillStyle=r.col;c.beginPath();c.arc(r.x,r.y,r.big?3.4:2.2,0,7);c.fill();if(r.vy>=0){r.done=true;burst(r)}});
    rockets=rockets.filter(r=>!r.done);
    for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.x+=p.vx;p.y+=p.vy;p.vx*=.985;p.vy=p.vy*.985+.05;p.life-=p.decay;
      if(p.life<=0){sparks.splice(i,1);continue}
      const a=p.tw?p.life*(.5+.5*Math.sin(now*.03+i)):p.life;c.globalAlpha=Math.max(0,a);c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.sz+p.life*1.6,0,7);c.fill();c.globalAlpha=1}
    if(rockets.length||sparks.length)requestAnimationFrame(frame);else{running=false;nextAt=0;cv.remove();cv=null}}
  return {add};
})();
/* the bang: filtered noise for the blast, a low sine thump under it, a few crackles as the sparks fall.
   Rockets often burst together, so they share a compressor instead of clipping. */
let fxNoise=null,fxBus=null;
function fxBang(big){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const c=AC;
  if(!fxNoise){fxNoise=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=fxNoise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  if(!fxBus){fxBus=c.createDynamicsCompressor();fxBus.threshold.value=-12;fxBus.ratio.value=6;fxBus.connect(c.destination)}
  const hit=(at,len,f1,f2,vol,type)=>{const t=c.currentTime+at,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
    s.buffer=fxNoise;f.type=type||"lowpass";f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+len);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);
    s.connect(f).connect(g).connect(fxBus);s.start(t,Math.random(),len+.02)};
  hit(0,big?.9:.5,big?2200:3000,120,big?.55:.32);
  tone(big?70:100,0,big?.8:.35,"sine",big?.3:.18,big?28:40);
  const n=big?12:5;for(let k=0;k<n;k++)hit((big?.3:.2)+Math.random()*(big?.9:.5),.04,6500,3500,.06+Math.random()*.05,"highpass")}catch(e){}}
/* every celebration says what it's for (docs/DESIGN.md): `why` is a line, or {t, s, big} — a bold line, a small line
   under it, and big ones (a goal step) stay longer and aren't cut short by the next small one. The words show even
   with the effects turned off. */
const CHEER=(function(){let el=null,cur=null,tm=0;const q=[];
  function show(w){cur=w;if(!el){el=document.createElement("div");el.className="cheer";el.setAttribute("role","status");document.body.appendChild(el)}
    const ic=typeof ICON==="undefined"?"":w.big?ICON.trophy:ICON.check||"";
    el.innerHTML=(ic?'<i aria-hidden="true">'+ic+'</i>':'')+'<span><b>'+esc(w.t)+'</b>'+(w.s?'<small>'+esc(w.s)+'</small>':'')+'</span>';
    el.classList.remove("on");void el.offsetWidth;el.classList.add("on");clearTimeout(tm);
    tm=setTimeout(()=>{el.classList.remove("on");cur=null;if(q.length)setTimeout(()=>{if(!cur&&q.length)show(q.shift())},380)},w.big?4500:2600)}
  return w=>{if(!w)return;if(typeof w==="string")w={t:w};if(cur&&cur.big){const l=q[q.length-1];if(!w.big&&l&&!l.big)q[q.length-1]=w;else q.push(w);return}show(w)}})();
function cheer(why){CHEER(why)}
const fxEx=e=>T(String(e.name||"").replace(/（.*）/,""),String(e.en||e.name||"").replace(/\s*\(.*\)/,""));
function celebrate(n,big,why){if(why)CHEER(why);if(fxCalm())return;const t=typeof themeFx==="function"&&themeFx();if(t){themedCelebrate(t,n||0,big||0);return}FW.add(n||0,big||0)}
const fxAc=()=>getComputedStyle(document.documentElement).getPropertyValue("--ac").trim()||"#22C55E";
const fxCols=()=>[fxAc(),"#ffffff","#FFD24D"];
const fxShape=()=>({});
/* one exercise done: a popper from the bottom; the whole session done: cannons from both sides */
function popper(){if(fxCalm())return;const t=themeFx();if(t){themedPopper(t);return}if(!window.confetti)return;confetti(Object.assign({particleCount:40,spread:60,startVelocity:32,origin:{y:.75},colors:fxCols(),zIndex:60,disableForReducedMotion:true},fxShape()))}
function cannons(){if(fxCalm())return;const t=themeFx();if(t){themedCannons(t);return}if(!window.confetti)return;const c=fxAc();
  [0,250,500].forEach(t=>setTimeout(()=>{confetti(Object.assign({particleCount:70,angle:60,spread:60,origin:{x:0,y:.8},colors:fxCols(),zIndex:60},fxShape()));confetti(Object.assign({particleCount:70,angle:120,spread:60,origin:{x:1,y:.8},colors:fxCols(),zIndex:60},fxShape()))},t))}
/* every new 2% step on a goal ring: a big show. The highest step is remembered in this browser, so weight going up
   and down never celebrates the same step twice; the first time a goal is seen, and the first seconds after opening
   (synced data can still be arriving), it is recorded quietly. */
const MS_KEY="tracktor-milestones";
let MS={};try{MS=JSON.parse(localStorage.getItem(MS_KEY)||"{}")||{}}catch(e){MS={}}
let msQueue=0,msArmT=0,msPend={};const msArmAt=performance.now()+4000;
const msSave=()=>{try{localStorage.setItem(MS_KEY,JSON.stringify(MS))}catch(e){}};
/* o: {cur, start, tg, u} — the figures the letter and the words quote */
function milestone(k,pct,name,o){const step=Math.floor(pct/2)*2;o=o||{};
  if(MS[k]==null){MS[k]=step;msSave();return}
  /* the first seconds after opening: synced figures may still be moving, so the newest one waits and is shown then */
  if(performance.now()<msArmAt){if(step>MS[k])msPend[k]=[pct,name,o];else delete msPend[k];
    if(!msArmT)msArmT=setTimeout(()=>{const p=msPend;msPend={};Object.keys(p).forEach(x=>milestone(x,p[x][0],p[x][1],p[x][2]))},msArmAt-performance.now()+50);return}
  if(step<=MS[k])return;const from=MS[k];MS[k]=step;msSave();
  const m={id:"goal:"+k+":"+step+":"+Date.now(),k:"goal",gk:k,n:name,from,to:step,cur:o.cur,start:o.start,tg:o.tg,u:o.u};
  if(typeof inboxAdd==="function")inboxAdd(m);
  const delay=msQueue*1400;msQueue++;
  setTimeout(()=>{msQueue=Math.max(0,msQueue-1);celebrate(30,0,{t:goalName(m)+T(" 进度 "," progress ")+from+"% → "+step+"%",s:goalNow(m),big:1})},600+delay)}
/* the goal's name in today's language (the main move keeps the name it had) */
const goalName=m=>m.gk==="waist"?T("腰围","Waist"):m.gk==="weight"?T("体重","Weight"):m.gk==="fat"?(m.u==="%"?T("体脂率","Body fat"):T("减脂","Fat loss")):m.n;
const goalNow=m=>m.cur==null?"":T("现在 ","Now ")+m.cur+" "+m.u+(m.tg!=null?T(" · 目标 "," · goal ")+m.tg+" "+m.u:"");
/* the letter: which goal moved, from what to what, and where it stands — for whoever missed the show */
window.INBOX_KINDS=window.INBOX_KINDS||{};
window.INBOX_KINDS.goal={icon:()=>ICON.trophy,
  title:m=>goalName(m)+T(" 进度到了 "," progress reached ")+m.to+"%",
  preview:m=>m.from+"% → "+m.to+"%"+(m.cur!=null?" · "+m.cur+" "+m.u:""),
  body:m=>{const row=(a,b)=>'<div class="row"><span class="sp">'+a+'</span><b class="n">'+b+'</b></div>';
    return '<p>'+T("你的"+goalName(m)+"目标又前进了一步，所以放了烟花。","Your "+goalName(m).toLowerCase()+" goal moved forward, so there were fireworks.")+'</p><div class="setlist">'
      +row(T("进度","Progress"),m.from+"% → "+m.to+"%")
      +(m.start!=null&&m.start!==0?row(T("起点","Start"),m.start+" "+m.u):"")
      +(m.cur!=null?row(T("现在","Now"),m.cur+" "+m.u):"")
      +(m.tg!=null?row(T("目标","Goal"),m.tg+" "+m.u):"")+'</div>'
      +'<p class="muted">'+T("进度每多 2% 庆祝一次；同一格只庆祝一次，数字回落再回来也不会重复。","Every 2% more is celebrated once; the same step never twice, even if the figure dips and comes back.")+'</p>'}};

/* ---------- themed celebrations: each skin throws its own stuff and sounds like itself ----------
   PX is a small particle stage on the same canvas class as the fireworks. A theme in THEME_FX replaces the fireworks
   (celebrate), the popper (one exercise) and the cannons (the whole session). */
const PX=(function(){let cv=null,c=null,W=0,H=0,ps=[],run=false,led=null,flash=0;
  function ensure(){const dpr=Math.min(2,devicePixelRatio||1);if(!cv){cv=document.createElement("canvas");cv.className="fw";cv.setAttribute("aria-hidden","true");document.body.appendChild(cv);c=cv.getContext("2d");W=0}
    if(W!==innerWidth||H!==innerHeight){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;c.setTransform(dpr,0,0,dpr,0,0)}}
  function go(){if(!run){run=true;requestAnimationFrame(frame)}}
  function add(list){ensure();list.forEach(p=>ps.push(p));if(ps.length>340)ps.splice(0,ps.length-340);go()}
  function wave(x,y,big){ensure();led=led||{waves:[],spark:0};led.waves.push({x,y,r:0,v:big?8:6,w:big?50:30,life:1});led.spark=Math.max(led.spark,big?1:.45);if(big)flash=1;go()}
  function drawLed(){const g=12,cols=Math.ceil(W/g),rows=Math.ceil(H/g);
    led.waves.forEach(w=>{w.r+=w.v;w.life-=.011});led.waves=led.waves.filter(w=>w.life>0);led.spark*=.965;if(led.spark<.02)led.spark=0;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const x=i*g+g/2,y=j*g+g/2;let b=0;
      for(const w of led.waves){const d=Math.abs(Math.hypot(x-w.x,y-w.y)-w.r);if(d<w.w)b=Math.max(b,(1-d/w.w)*w.life)}
      if(led.spark&&Math.random()<led.spark*.02)b=Math.max(b,.55+Math.random()*.45);
      if(b<.1)continue;b=Math.ceil(b*4)/4;
      c.fillStyle="rgba(107,184,255,"+(b*.28)+")";c.beginPath();c.arc(x,y,5.5,0,7);c.fill();
      c.fillStyle="rgba(235,246,255,"+b+")";c.beginPath();c.arc(x,y,2.3,0,7);c.fill()}}
  function frame(){c.clearRect(0,0,W,H);
    if(flash>0){c.fillStyle="rgba("+("200,230,255")+","+(flash*.4)+")";c.fillRect(0,0,W,H);flash-=.09}
    if(led)drawLed();
    for(let i=ps.length-1;i>=0;i--){const p=ps[i];p.vy+=p.g||0;if(p.drag){p.vx*=p.drag;p.vy*=p.drag}if(p.sway)p.vx+=Math.sin((p.t=(p.t||0)+.08))*p.sway;
      p.x+=p.vx;p.y+=p.vy;p.a=(p.a||0)+(p.va||0);if(p.sq)p.sq*=.86;
      const floor=H-(p.fh||6);if(p.bounce!=null&&p.y>floor){p.y=floor;if(p.vy>1.6){p.vy*=-p.bounce;p.vx*=.72;p.va=(p.va||0)*.5;if(p.land)p.land(p)}else{p.vy=0;p.vx*=.86;p.va=(p.va||0)*.8}}
      p.life=(p.life==null?1:p.life)-(p.decay||.006);if(p.life<=0||p.y>H+80||p.x<-90||p.x>W+90){ps.splice(i,1);continue}
      c.save();c.globalAlpha=Math.min(1,p.life*3);p.draw(c,p);c.restore()}
    if(ps.length||(led&&(led.waves.length||led.spark>0))||flash>0)requestAnimationFrame(frame);else{run=false;led=null;cv.remove();cv=null}}
  return {add,wave,flash:v=>{ensure();flash=Math.max(flash,v);go()},size:()=>{ensure();return [W,H]}}})();
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
let fxLandAt=0;const landSnd=f=>{const n=performance.now();if(n-fxLandAt<45)return;fxLandAt=n;try{f()}catch(e){}};
/* noise hit for clatter and hats */
function fxHit(at,len,f,q,vol,type){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const c=AC;
  if(!fxNoise){fxNoise=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=fxNoise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const t=c.currentTime+at,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=fxNoise;fl.type=type||"bandpass";fl.frequency.value=f;fl.Q.value=q||1;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(fl).connect(g).connect(c.destination);s.start(t,Math.random(),len+.02)}catch(e){}}
const ding=(f,at,v)=>{v=v||.13;tone(f,at,.9,"sine",v);tone(f*2,at,.25,"sine",v*.25);tone(f*3,at,.08,"sine",v*.12)};
const chip=(f,at,d,v)=>{tone(f,at,d||.07,"square",v||.045)};
/* the pieces */
function discP(x,y,ang,sp){const r=rnd(5,9),col=pick(["#FFAA6E","#FFAA6E","#F6F5EF","#4E6142","#282622"]);return {x,y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,g:.16,drag:.985,sway:.12,decay:.0045,va:rnd(.08,.2),
  draw:(c,p)=>{const sx=Math.abs(Math.cos(p.a));c.translate(p.x,p.y);c.scale(Math.max(.12,sx),1);c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,7);c.fill();
    c.fillStyle="rgba(255,255,255,"+(.15+.35*sx)+")";c.beginPath();c.arc(-r*.25,-r*.3,r*.45,0,7);c.fill()}}}

/* aqua: gel drops, blue, graphite and the three traffic-light colours, each with the glossy top highlight */
function gelP(x,y,ang,sp){const r=rnd(5,10),col=pick(["#2F7DE0","#2F7DE0","#6CB0F7","#EC4C3C","#F5B731","#56C93F","#C3C8CF"]);return {x,y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,g:.2,drag:.985,decay:.005,
  draw:(c,p)=>{c.translate(p.x,p.y);c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.strokeStyle="rgba(0,0,0,.18)";c.lineWidth=1;c.stroke();
    c.fillStyle="rgba(255,255,255,.35)";c.beginPath();c.arc(0,r*.35,r*.6,0,7);c.fill();c.fillStyle="rgba(255,255,255,.85)";c.beginPath();c.ellipse(0,-r*.45,r*.62,r*.36,0,0,7);c.fill()}}}
/* how each theme celebrates: make = one piece; snd = burst sound (big or not) */
/* the quieter skins: petals, leaf, glints, LCD bits and a shutter, each with a soft sound */
const bell=(f,at,v)=>{v=v||.07;tone(f,at,1.2,"sine",v);tone(f*2.01,at,.5,"sine",v*.3);tone(f*3.02,at,.18,"sine",v*.12)};
const whoosh=(at,v)=>{fxHit(at,.5,900,.6,v||.05,"bandpass");fxHit(at+.08,.35,2400,.7,(v||.05)*.6,"bandpass")};
const fxTone=()=>getComputedStyle(document.documentElement).getPropertyValue("--ac").trim()||"#4FAF6A";
function petalP(x,y,ang,sp,cols){const col=pick(cols||[fxTone(),fxTone(),"#FFFFFF","#FFE3EC","#F3F0FF"]),w=rnd(5,8),h=w*rnd(1.6,2.1);
  return {x,y,vx:Math.cos(ang)*sp*.8,vy:Math.sin(ang)*sp*.8,g:.06,drag:.985,sway:.05,decay:.0055,va:rnd(-.08,.08),fl:rnd(0,6),
    draw:(c,p)=>{p.fl+=.09;c.translate(p.x,p.y);c.rotate(p.a);c.scale(Math.max(.2,Math.abs(Math.cos(p.fl))),1);c.fillStyle=col;c.beginPath();c.ellipse(0,0,w,h,0,0,7);c.fill();
      c.fillStyle="rgba(255,255,255,.35)";c.beginPath();c.ellipse(-w*.25,-h*.2,w*.35,h*.5,0,0,7);c.fill()}}}
function foilP(x,y,ang,sp,cols){const col=pick(cols),s=rnd(5,10),k=[rnd(.6,1),rnd(.6,1),rnd(.6,1),rnd(.6,1)];
  return {x,y,vx:Math.cos(ang)*sp*.8,vy:Math.sin(ang)*sp*.8,g:.07,drag:.984,sway:.035,decay:.006,va:rnd(-.12,.12),fl:rnd(0,6),
    draw:(c,p)=>{p.fl+=.13;const sh=Math.cos(p.fl);c.translate(p.x,p.y);c.rotate(p.a);c.scale(Math.max(.15,Math.abs(sh)),1);
      const g=c.createLinearGradient(-s,-s,s,s);g.addColorStop(0,"#FFFFFF");g.addColorStop(.35,col);g.addColorStop(1,"rgba(0,0,0,.35)");c.fillStyle=sh>0?g:col;
      c.beginPath();c.moveTo(-s*k[0],-s*.5);c.lineTo(s*k[1],-s*.6);c.lineTo(s*k[2],s*.55);c.lineTo(-s*k[3],s*.5);c.closePath();c.fill()}}}
function glintP(x,y,ang,sp){const r=rnd(4,11),col=pick(["#FFFFFF","#FFFFFF",fxTone()]),px=x+Math.cos(ang)*sp*rnd(4,16),py=y+Math.sin(ang)*sp*rnd(6,26);
  return {x:px,y:py,vx:rnd(-.2,.2),vy:rnd(-.6,-.2),decay:rnd(.012,.02),tw:rnd(0,6),
    draw:(c,p)=>{p.tw+=.25;const k=r*(.55+.45*Math.abs(Math.sin(p.tw)));c.translate(p.x,p.y);c.fillStyle=col;c.shadowColor=col;c.shadowBlur=8;
      c.beginPath();c.moveTo(0,-k);c.quadraticCurveTo(0,0,k*.32,0);c.quadraticCurveTo(0,0,0,k);c.quadraticCurveTo(0,0,-k*.32,0);c.quadraticCurveTo(0,0,0,-k);c.fill();
      c.beginPath();c.moveTo(-k*.7,0);c.quadraticCurveTo(0,0,0,-k*.12);c.quadraticCurveTo(0,0,k*.7,0);c.quadraticCurveTo(0,0,0,k*.12);c.quadraticCurveTo(0,0,-k*.7,0);c.fill()}}}
function lcdP(x,y,ang,sp){const s=pick([5,5,8]),col=pick(["#FF6A13","#FF6A13","#2F5FA8","#FFFFFF"]);
  return {x,y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,g:.3,drag:.99,decay:.008,
    draw:(c,p)=>{const q=4,X=Math.round(p.x/q)*q,Y=Math.round(p.y/q)*q;if(p.life<.35&&(Math.floor(p.life*40)%2))return;c.fillStyle=col;c.fillRect(X,Y,s,s/2.4|0||2)}}}
function shutterP(x,y,big){return {x,y,vx:0,vy:0,r:10,decay:big?.016:.026,rot:0,
  draw:(c,p)=>{p.r+=big?11:7;p.rot+=.04;c.translate(p.x,p.y);c.rotate(p.rot);c.strokeStyle="rgba(255,255,255,.9)";c.lineWidth=(big?5:3)*p.life;c.shadowColor="#E8302A";c.shadowBlur=10;
    c.beginPath();for(let i=0;i<=6;i++){const a=i/6*Math.PI*2;i?c.lineTo(Math.cos(a)*p.r,Math.sin(a)*p.r):c.moveTo(Math.cos(a)*p.r,Math.sin(a)*p.r)}c.stroke()}}}
function silverP(x,y,ang,sp){const r=rnd(1.5,3.2);return {x,y,vx:Math.cos(ang)*sp*.6,vy:Math.sin(ang)*sp*.6,g:.12,drag:.98,decay:.012,draw:(c,p)=>{c.fillStyle=pick(["#F1F1F0","#9EA3AA","#E8302A"]);c.beginPath();c.arc(p.x,p.y,r,0,7);c.fill()}}}
/* leaves by season: fresh greens from March to August, autumn colours from September to February */
const LEAF_SPRING=["#4FAF6A","#7CC36A","#2E8B57","#A8D86E","#5FB389","#C3E28A"],LEAF_FALL=["#D9542B","#E8892B","#F2B33D","#B8432F","#8C5A2E","#C9A227"];
function leafP(x,y,ang,sp){const m=new Date().getMonth()+1,cols=m>=3&&m<=8?LEAF_SPRING:LEAF_FALL,col=pick(cols),l=rnd(9,15),w=l*rnd(.42,.55);
  return {x,y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,g:.07,drag:.985,sway:.05,decay:.005,va:rnd(-.09,.09),fl:rnd(0,6),
    draw:(c,p)=>{p.fl+=.08;c.translate(p.x,p.y);c.rotate(p.a);c.scale(Math.max(.2,Math.abs(Math.cos(p.fl))),1);c.fillStyle=col;
      c.beginPath();c.moveTo(0,-l);c.bezierCurveTo(w,-l*.5,w,l*.45,0,l);c.bezierCurveTo(-w,l*.45,-w,-l*.5,0,-l);c.fill();
      c.strokeStyle="rgba(255,255,255,.35)";c.lineWidth=.9;c.beginPath();c.moveTo(0,-l*.85);c.lineTo(0,l*1.25);c.stroke()}}}
/* flowers for the rose and copper skin: little five-petal blossoms among loose petals */
function flowerP(x,y,ang,sp){const dark=document.documentElement.dataset.mode==="dark",cols=dark?["#F1C894","#E9B57D","#F4E3D0","#9FB6F2","#F7DCC0"]:["#F4C7C2","#E7A6A0","#FFFFFF","#F9E0E6","#D58783"],
    col=pick(cols),r=rnd(6,10),mid=dark?"#FFF3DA":"#F7D78A";
  if(Math.random()<.45)return petalP(x,y,ang,sp,cols);
  return {x,y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,g:.07,drag:.985,sway:.04,decay:.0055,va:rnd(-.06,.06),
    draw:(c,p)=>{c.translate(p.x,p.y);c.rotate(p.a);c.fillStyle=col;for(let k=0;k<5;k++){c.save();c.rotate(k*Math.PI*2/5);c.beginPath();c.ellipse(0,-r*.62,r*.42,r*.62,0,0,7);c.fill();c.restore()}
      c.fillStyle=mid;c.beginPath();c.arc(0,0,r*.28,0,7);c.fill()}}}
/* MiniDiscs, for the MiniDisc skin: a translucent coloured shell, the disc showing through, a sliding shutter, and on
   the label the cover of a song you played lately (MD_COVERS, filled by js/p1music.js; a plain label without Spotify) */
const MD_SHELL=["rgba(40,120,235,.82)","rgba(232,62,48,.8)","rgba(245,150,30,.82)","rgba(240,200,40,.8)","rgba(232,80,150,.8)","rgba(30,170,190,.8)","rgba(60,60,70,.82)"];
let MD_COVERS=[];
function mdP(x,y,ang,sp){const w=rnd(34,46),sh=pick(MD_SHELL),im=MD_COVERS.length?pick(MD_COVERS):null;
  return {x,y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,g:.3,bounce:.38,fh:w*.5,va:rnd(-.08,.08),decay:.0045,fl:rnd(-.6,.6),fs:rnd(.035,.09)*(Math.random()<.5?-1:1),tilt:rnd(.15,.45),
    land:()=>landSnd(()=>{fxHit(0,.025,rnd(1800,3000),1.6,.08);tone(rnd(300,420),0,.03,"triangle",.06,200)}),
    /* it tumbles end over end: the face turns away (narrowing to its edge), the back comes round, and back again */
    draw:(c,p)=>{if(p.y<(PX.size()[1]-w)||Math.abs(p.vy)>1)p.fl+=p.fs;const h=w*1.06,sx=Math.cos(p.fl),back=sx<0;c.translate(p.x,p.y);c.rotate(p.a);
      c.transform(sx,Math.sin(p.fl)*p.tilt*.35,0,1,0,0);c.translate(-w/2,-h/2);
      /* shell with the cut corner */
      c.beginPath();c.moveTo(3,0);c.lineTo(w-6,0);c.lineTo(w,6);c.lineTo(w,h-3);c.quadraticCurveTo(w,h,w-3,h);c.lineTo(3,h);c.quadraticCurveTo(0,h,0,h-3);c.lineTo(0,3);c.quadraticCurveTo(0,0,3,0);c.closePath();
      c.fillStyle=sh;c.fill();c.save();c.clip();
      /* the disc inside */
      const dx=w*.58,dy=h*.52,dr=w*.4,dg=c.createRadialGradient(dx,dy,dr*.15,dx,dy,dr);dg.addColorStop(0,"rgba(255,255,255,.9)");dg.addColorStop(.3,"rgba(200,220,255,.55)");dg.addColorStop(.65,"rgba(255,200,240,.45)");dg.addColorStop(1,"rgba(255,255,255,.2)");
      c.fillStyle=dg;c.beginPath();c.arc(dx,dy,dr,0,7);c.fill();c.fillStyle="rgba(0,0,0,.25)";c.beginPath();c.arc(dx,dy,dr*.16,0,7);c.fill();
      /* the shutter */
      c.fillStyle="#C9CDD3";c.fillRect(w*.08,h*.8,w*.62,h*.16);c.fillStyle="rgba(0,0,0,.18)";for(let k=1;k<6;k++)c.fillRect(w*.08+k*w*.1,h*.82,1,h*.12);
      /* the label: the cover of something you played; the back shows the hub and the write-protect tab instead */
      const lw=w*.5,lh=w*.5;
      if(!back){c.fillStyle="#fff";c.fillRect(w*.06,h*.07,lw,lh);
        if(im&&im.complete&&im.naturalWidth)try{c.drawImage(im,w*.06+1.5,h*.07+1.5,lw-3,lh-3)}catch(e){}else{c.fillStyle="#111";c.fillRect(w*.06+3,h*.07+lh*.55,lw-6,lh*.2)}}
      else{c.fillStyle="rgba(0,0,0,.28)";c.fillRect(0,0,w,h);c.fillStyle="#2a2a2e";c.fillRect(w*.08,h*.08,w*.12,h*.06);c.fillStyle="rgba(255,255,255,.7)";c.beginPath();c.arc(w*.58,h*.52,w*.08,0,7);c.fill()}
      /* turned edge-on, the plastic darkens */
      c.fillStyle="rgba(0,0,0,"+(.35*(1-Math.abs(sx)))+")";c.fillRect(0,0,w,h);
      /* gloss */
      const gl=c.createLinearGradient(0,0,w,h);gl.addColorStop(0,"rgba(255,255,255,.4)");gl.addColorStop(.4,"rgba(255,255,255,0)");c.fillStyle=gl;c.fillRect(0,0,w,h);c.restore();
      c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=1;c.stroke()}}}
const THEME_FX={
  aurora:{make:leafP,snd:big=>{(big?[784,988,1175,1568]:[988,1319]).forEach((f,i)=>bell(f,i*.09,.05))}},
  dyson:{make:flowerP,snd:big=>{whoosh(0,big?.07:.045);(big?[880,1109,1319]:[1109]).forEach((f,i)=>bell(f,.12+i*.1,.045))}},
  aqua:{make:gelP,snd:big=>{(big?[784,1047,1319,1568]:[1047,1568]).forEach((f,i)=>bell(f,i*.08,.05));tone(2400,0,.01,"sine",.03)}},
  ipc:{make:glintP,snd:big=>{tone(2600,0,.006,"square",.02);bell(big?1319:1568,.02,.06);if(big)bell(1976,.14,.04)}},
  ipclr:{make:glintP,snd:big=>{tone(2600,0,.006,"square",.02);(big?[784,1047,1568]:[1047]).forEach((f,i)=>bell(f,.02+i*.1,.05))}},
  ipsmk:{make:glintP,snd:big=>{tone(2600,0,.006,"square",.02);(big?[784,1047,1568]:[1047]).forEach((f,i)=>bell(f,.02+i*.1,.05))}},
  tm4:{led:true,snd:big=>{(big?[523,659,784,1047,1319,1568,2093]:[784,1047,1568]).forEach((f,i)=>{chip(f,i*.045,.08,.05);tone(f/2,i*.045,.1,"sawtooth",.025)});if(big)tone(220,0,1,"sawtooth",.03,1760)}},
  braun:{make:discP,snd:big=>{ding(big?1047:1319,0);if(big)ding(784,.22);tone(3000,0,.01,"square",.03)}}};
/* a celebration written as data: the theme's fx in css/themes/registry.json, so a theme can bring its own (or change
   it) over the air. fx.p: the pieces {shapes: "circle" | "rect" | "leaf" | "star" | "heart" | an SVG path in a box
   about -1..1, cols: [..] or {light:[..], dark:[..]} ("ac" is the accent), size: [min, max] px, g, drag, sway, decay,
   spin: [min, max], flip (tumbles like card), edge (a cut edge just below), shine (0..1, a soft highlight)};
   fx.use: borrow a built-in theme's pieces instead (THEME_FX id); fx.snd: {burst, big}; fx.sfx: {tick, ex, rest,
   done, tap, detent, land}. A sound is a list of notes [name, ...arguments] played by one of FX_SND */
const FX_SND={tone:(...a)=>tone(...a),bell:(...a)=>bell(...a),ding:(...a)=>ding(...a),chip:(...a)=>chip(...a),click:(...a)=>click(...a),whoosh:(...a)=>whoosh(...a)};
const sndOf=list=>Array.isArray(list)&&list.length?()=>list.forEach(n=>{const f=Array.isArray(n)&&FX_SND[n[0]];if(f)try{f(...n.slice(1).map(Number))}catch(e){}}):null;
const FX_SHAPE={circle:"M1 0A1 1 0 1 1-1 0A1 1 0 1 1 1 0Z",rect:"M-1-.6H1V.6H-1Z",leaf:"M0-1C.6-.4 .5 .5 0 1C-.5 .5-.6-.4 0-1Z",
  star:"M0-1L.24-.32L.95-.31L.38 .12L.59 .81L0 .4L-.59 .81L-.38 .12L-.95-.31L-.24-.32Z",heart:"M0 .9C-1.2 0-1.1-.9-.5-.95C-.2-.97 0-.75 0-.55C0-.75 .2-.97 .5-.95C1.1-.9 1.2 0 0 .9Z"};
const fxPaths={};const fxPath=d=>{d=FX_SHAPE[d]||d;if(!(d in fxPaths)){try{fxPaths[d]=new Path2D(d)}catch(e){fxPaths[d]=null}}return fxPaths[d]};
const num=(v,d)=>typeof v==="number"&&isFinite(v)?v:d,span=(v,a,b)=>Array.isArray(v)?rnd(num(v[0],a),num(v[1],b)):rnd(a,b);
function specP(P){const shapes=(Array.isArray(P.shapes)&&P.shapes.length?P.shapes:["circle"]).map(fxPath).filter(Boolean);if(!shapes.length)shapes.push(fxPath("circle"));
  return (x,y,ang,sp)=>{const dark=document.documentElement.dataset.mode==="dark";let cs=P.cols;if(cs&&!Array.isArray(cs))cs=cs[dark?"dark":"light"]||cs.light||cs.dark;
    const col=String(pick(Array.isArray(cs)&&cs.length?cs:["ac"])).replace(/^ac$/,fxTone()),sh=pick(shapes),s=span(P.size,6,11),shine=num(P.shine,0);
    return {x,y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,g:num(P.g,.15),drag:num(P.drag,.985),sway:num(P.sway,0),decay:num(P.decay,.005),va:span(P.spin,-.1,.1),fl:rnd(0,6),
      draw:(c,p)=>{c.translate(p.x,p.y);c.rotate(p.a||0);if(P.flip){p.fl+=.07;c.scale(Math.max(.2,Math.abs(Math.cos(p.fl))),1)}c.scale(s,s);
        if(P.edge){c.save();c.translate(0,1.2/s);c.fillStyle=P.edge;c.fill(sh);c.restore()}c.fillStyle=col;c.fill(sh);
        if(shine){c.fillStyle="rgba(255,255,255,"+shine+")";c.beginPath();c.ellipse(-.25,-.35,.45,.25,-.5,0,7);c.fill()}}}}}
const fxSpecs=new WeakMap();
function specFx(th){const f=th&&th.fx;if(!f||typeof f!=="object")return null;if(fxSpecs.has(f))return fxSpecs.get(f);let t=null;
  try{const b=f.use&&THEME_FX[f.use],burst=f.snd&&sndOf(f.snd.burst),big=f.snd&&sndOf(f.snd.big);
    if(b||f.p){t=Object.assign({},b||{},{snd:burst||big?(x=>((x&&big)||burst||big)()):(b?b.snd:()=>{})});if(!b)t.make=specP(f.p)}}catch(e){t=null}
  fxSpecs.set(f,t);return t}
const thEntry=id=>typeof THEMES!=="undefined"?THEMES.find(t=>t.id===id):null;
const themeFx=()=>{const de=document.documentElement;return specFx(thEntry(de.dataset.theme))||THEME_FX[de.dataset.theme]||specFx(thEntry(de.dataset.base))||THEME_FX[de.dataset.base]};
/* the theme's own sounds written as data (fx.sfx), looked up by SFX in js/p1data.js before SFX_TH */
const sfxSpecs=new WeakMap();
function specSfx(id){const th=thEntry(id),f=th&&th.fx&&th.fx.sfx;if(!f||typeof f!=="object")return null;
  if(!sfxSpecs.has(f)){const o={};Object.keys(f).forEach(k=>{const g=sndOf(f[k]);if(g)o[k]=g});sfxSpecs.set(f,o)}return sfxSpecs.get(f)}
/* one burst: pieces fly from (x,y) in a cone around ang */
function pxBurst(t,x,y,n,ang,spread,s0,s1,big){if(t.led){PX.wave(x,y,big);return}
  if(t.shutter){PX.flash(big?.55:.3);PX.add([shutterP(x,Math.min(y,PX.size()[1]*.55),big)])}
  const H=PX.size()[1];
  PX.add(Array.from({length:n},()=>{const p=t.make(x,y,ang+rnd(-spread,spread),rnd(s0,s1));if(p.bounce!=null)p.y=Math.min(p.y,H-(p.fh||6)-1);if(y>H*.55)pxAim(p,rnd(.08,.33)*H);return p}))}
/* light things and heavy things alike reach the top third: find the throw that peaks at topY for this piece's gravity
   and drag (a few quick trial flights), keeping its sideways share */
function pxAim(p,topY){if(p.g>0){const peak=k=>{let y=p.y,vy=p.vy*k,vx=0;for(let i=0;i<600;i++){vy+=p.g;if(p.drag)vy*=p.drag;y+=vy;if(vy>=0)break}return y};
    if(peak(1)<=topY)return;let lo=1,hi=6;for(let i=0;i<14;i++){const m=(lo+hi)/2;if(peak(m)>topY)lo=m;else hi=m}p.vy*=hi;p.vx*=Math.min(hi,1.6);return}
  if(p.y>topY+40&&!p.g&&p.vy<=0)p.y=rnd(topY,p.y)}
function themedCelebrate(t,n,big){const [W,H]=PX.size();let at=0;
  for(let i=0;i<n;i++){setTimeout(()=>{const x=rnd(.15,.85)*W;try{t.snd(false)}catch(e){}
    if(t.led)PX.wave(x,rnd(.25,.6)*H,false);else pxBurst(t,x,H+10,12,-Math.PI/2,.5,9,15,false)},at);at+=n>=6?160:230}
  for(let i=0;i<big;i++){setTimeout(()=>{try{t.snd(true)}catch(e){}if(t.led){PX.wave(W/2,H*.4,true);setTimeout(()=>PX.wave(W*.25,H*.6,false),120);setTimeout(()=>PX.wave(W*.75,H*.3,false),240)}
    else pxBurst(t,W/2,H+10,60,-Math.PI/2,.7,11,19,true)},at+(n?380:0));at+=700}}
function themedPopper(t){const [W,H]=PX.size();try{t.snd(false)}catch(e){}if(t.led){PX.wave(W/2,H*.8,false);return}pxBurst(t,W/2,H+10,26,-Math.PI/2,.45,10,16,false)}
function themedCannons(t){const [W,H]=PX.size();[0,250,500].forEach(d=>setTimeout(()=>{try{t.snd(d===0)}catch(e){}
  if(t.led){PX.wave(0,H,d===0);PX.wave(W,H,false);return}pxBurst(t,-10,H*.8,26,-Math.PI/3,.3,12,19,false);pxBurst(t,W+10,H*.8,26,-Math.PI*2/3,.3,12,19,false)},d))}
/* themed sounds for ticks, a finished exercise, the end of a rest, the finished session and taps */
/* the iPod skins: the wheel's own tiny click as it turns */
const IP_SFX={detent:()=>click(3400,1.6,.05),tap:()=>tone(3000,0,.006,"square",.025)};
const SFX_TH={ipc:IP_SFX,ipclr:IP_SFX,ipsmk:IP_SFX,
  tm4:{tick:()=>{chip(1047,0,.05,.05);chip(2093,.05,.07,.045)},ex:()=>[523,659,784,1047,1568].forEach((f,i)=>chip(f,i*.05,.07,.05)),
    rest:()=>{chip(1568,0,.06);chip(1568,.12,.06)},done:()=>{[523,659,784,1047,1319,1568,2093].forEach((f,i)=>{chip(f,i*.06,.1,.05);tone(f/2,i*.06,.12,"sawtooth",.02)})},tap:()=>chip(2400,0,.012,.03),detent:()=>click(1700,1,.07,190),land:()=>{click(1200,.9,.09,140);chip(523,.02,.05,.03)}},
  aqua:{tick:()=>{bell(1568,0,.05);tone(3200,0,.008,"sine",.03)},ex:()=>[1047,1319,1568].forEach((f,i)=>bell(f,i*.08,.05)),rest:()=>{bell(1319,0,.05);bell(1319,.22,.05)},
    done:()=>[784,1047,1319,1568,2093].forEach((f,i)=>bell(f,i*.09,.05)),tap:()=>tone(3000,0,.008,"sine",.035)},
  braun:{tick:()=>{tone(2600,0,.008,"square",.04);ding(1319,.01,.1)},ex:()=>{ding(1319,0);ding(1047,.18)},rest:()=>{ding(1047,0);ding(1047,.3)},
    done:()=>{ding(1047,0);ding(1319,.2);ding(1568,.4);ding(2093,.65,.1)},tap:()=>tone(2600,0,.008,"square",.04)}};
