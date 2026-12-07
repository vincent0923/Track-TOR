/* 薄g · the focus page's drawn record covers, shared by the page (js/p1focus.js cfArt) and the drawing worker
   (js/cfart-worker.js, which loads this file too): pure canvas drawing on any 2D context, no page or document here,
   so both draw the very same pixels */
/* Apple Music style: two of the skin's colours across the cover at the design's angle, two or three soft clouds of
   the others melted in, a pale wash from the top-left corner (where the words sit, in dark ink) and a deep shadow in
   the bottom-right; two of the eight designs lay a soft grid of round lights over it */
function cfDesign(g,S,h,P,des){let sd=h||1;const rnd=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296};
  const pool=P.cols.slice(),pick=()=>pool.length?pool.splice(Math.floor(rnd()*pool.length),1)[0]:P.cols[Math.floor(rnd()*P.cols.length)];
  const c0=pick(),c1=pick(),c2=pick(),c3=pick(),an=des*Math.PI/4+rnd()*.4,dx=Math.cos(an)*S*.7,dy=Math.sin(an)*S*.7;
  g.filter="saturate(1.35)";const lg=g.createLinearGradient(S/2-dx,S/2-dy,S/2+dx,S/2+dy);lg.addColorStop(0,c0);lg.addColorStop(1,c1);g.fillStyle=lg;g.fillRect(0,0,S,S);
  g.filter="blur("+Math.round(S*.1)+"px) saturate(1.35)";[c2,c3,c0].slice(0,2+(des%2)).forEach(c=>{g.globalAlpha=.85;g.fillStyle=c;g.beginPath();g.ellipse(S*(.15+rnd()*.75),S*(.25+rnd()*.7),S*(.22+rnd()*.2),S*(.18+rnd()*.2),rnd()*3,0,7);g.fill()});
  g.globalAlpha=1;g.filter="none";
  if(des===3||des===6){const n=3,r=S/(n*2),gl=g.createLinearGradient(0,0,S,S);gl.addColorStop(0,c2);gl.addColorStop(1,c3);g.filter="blur(1.5px) saturate(1.35)";g.globalAlpha=.7;
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){g.fillStyle=gl;g.beginPath();g.arc(r+x*2*r,r+y*2*r+S*.04,r*.97,0,7);g.fill()}g.globalAlpha=1;g.filter="none"}}
function cfFinish(g,S){const w=g.createRadialGradient(0,0,0,0,0,S*1.05);w.addColorStop(0,"rgba(255,255,255,.7)");w.addColorStop(.38,"rgba(255,255,255,.22)");w.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=w;g.fillRect(0,0,S,S);
  const d=g.createRadialGradient(S,S,0,S,S,S*.75);d.addColorStop(0,"rgba(12,8,18,.88)");d.addColorStop(.5,"rgba(12,8,18,.35)");d.addColorStop(1,"rgba(12,8,18,0)");g.fillStyle=d;g.fillRect(0,0,S,S)}
