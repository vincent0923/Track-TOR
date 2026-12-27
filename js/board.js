/* 薄g · the board: what the records add up to over 30 days, 90 days, a year or everything, drawn as one picture in
   the skin's colours to show friends. Settings › Share › Board. The panel previews the very picture that is shared:
   save it to photos, share it, or share it as a one-page PDF (the same picture inside). Sections with nothing to show
   are left out: training (sessions, days, sets, days a week), the training calendar, the main exercise, weight and
   waist, food (days logged, average intake, the deficit and the fat it's worth), and recovery (sleep, HRV, resting
   heart rate). The kinds switched on (icon toggles) choose the sections. The training calendar is only in the 30-day
   board (a month's page; longer ranges made a grid nobody could read). Days a week is counted the way the stats tile
   counts it (trainCount). The eye in the head is the private board: weight and waist show only how far they moved,
   not where they are. Nothing is stored but the range, the kinds and the eye last picked (tracktor-p1-boardr,
   tracktor-p1-boardk, tracktor-p1-boardp). */
(function(){
const RK=LS+"-p1-boardr",RANGES=[[30,T("30 日","30 days")],[90,T("90 日","90 days")],[365,T("一年","A year")],[0,T("全部","All")]];
const getR=()=>{try{const v=+localStorage.getItem(RK);return RANGES.some(r=>r[0]===v)?v:30}catch(e){return 30}};
const inR=(d,a,b)=>d&&d>=a&&d<=b;
/* the first day anything was recorded */
function firstDay(){let f=today();const see=d=>{if(d&&/^\d{4}-\d\d-\d\d$/.test(d)&&d<f)f=d};
  Object.values(state.sessions||{}).forEach(s=>{if(s&&s.done)see(s.date)});Object.keys(state.metrics||{}).forEach(see);Object.keys(state.diet||{}).forEach(see);
  Object.keys(state.dayx||{}).forEach(see);return f}
const avg=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
/* the numbers for one range */
function boardData(n){const to=today(),from=n?ymdAdd(to,-(n-1)):firstDay(),days=Math.round(dnum(to)-dnum(from))+1;
  let sess=0,sets=0;
  Object.entries(state.sessions||{}).forEach(([sid,s])=>{if(!s||!BYID[sid]||!inR(s.date,from,to))return;
    const tick=a=>(a||[]).forEach(x=>{if(x&&x.d)sets++});if(s.done)sess++;Object.values(s.sets||{}).forEach(tick);(s.xs||[]).forEach(it=>tick(it.sets))});
  Object.values(state.dayx||{}).forEach(x=>{if(x&&inR(x.date,from,to))(x.xs||[]).forEach(it=>(it.sets||[]).forEach(z=>{if(z&&z.d)sets++}))});
  /* training counts from the first day trained inside the range, not from the first record of any kind */
  const marks=dayMarks(),tdays=Object.keys(marks).filter(d=>inR(d,from,to)),tFrom=tdays.length?tdays.reduce((a,b)=>a<b?a:b):from,tSpan=Math.round(dnum(to)-dnum(tFrom))+1;
  /* from the first value inside the range, the way the stats tiles count a change (deltaOf), so the two agree */
  const span=pts=>{const inside=pts.filter(p=>inR(p.date,from,to));
    const all=inside;return all.length?{pts:all,a:all[0].y,b:all[all.length-1].y,n:inside.length}:null};
  const main=span(mainSeries()),wt=span(avg7(wtMerged())),waist=span(series("waist"));
  const last=ymdAdd(to,-1),food=[],gaps=[];for(let d=from;d<=to;d=ymdAdd(d,1)){const a=intakeOf(d);if(a!=null&&a>0)food.push(a);if(d<=last){const g=dietGapOf(d);if(g!=null)gaps.push(g)}}
  const rec=k=>{const v=series(k).filter(p=>inR(p.date,from,to)).map(p=>p.y);return v.length?avg(v):null};
  /* days a week: the stats tile's count (js/p1.js trainCount) over the range, from the first day ever trained when that falls inside it */
  const f0=trainDays()[0],wSpan=f0?Math.round(dnum(to)-dnum(f0>from?f0:from))+1:tSpan,tc=tdays.length?trainCount(wSpan):0;
  return {from,to,days,sess,sets,tdays:tdays.length,perWeek:tc/Math.max(1,wSpan)*7,tFrom,marks,main,wt,waist,
    food:{n:food.length,avg:avg(food),gap:gaps.length?gaps.reduce((s,v)=>s+v,0):null},sleep:rec("sleep"),hrv:rec("hrv"),rhr:rec("rhr")}}
/* ---------- the picture ---------- */
function drawBoard(n,cats,priv){const D=boardData(n),has=k=>!cats||cats.includes(k),K=shColors(),W=1080,P=56,G=24,CW=W-2*P,cv=document.createElement("canvas"),c=cv.getContext("2d");
  const pr=document.createElement("i");pr.style.display="none";document.body.appendChild(pr);const kc=k=>{pr.style.color="var(--"+k+")";return getComputedStyle(pr).color};
  const KC={push:kc("push"),pull:kc("pull"),third:kc("third"),fourth:kc("fourth"),fifth:kc("fifth"),free:kc("free"),sleep:kc("sleep")};pr.remove();
  const F=(getComputedStyle(document.documentElement).getPropertyValue("--disp").trim()||'"Geist"')+',-apple-system,"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
  const tx=(s,x,y,font,col,al)=>{c.font=font;c.fillStyle=col;c.textAlign=al||"left";c.fillText(HANT?s2t(String(s)):String(s),x,y)};
  const wd=(s,font)=>{c.font=font;return c.measureText(HANT?s2t(String(s)):String(s)).width};
  const card=(x,y,w,h)=>{c.save();c.shadowColor="rgba(0,0,0,.12)";c.shadowBlur=24;c.shadowOffsetY=8;c.fillStyle=K.card;c.beginPath();c.roundRect(x,y,w,h,28);c.fill();c.restore()};
  const head=(s,x,y)=>tx(s,x,y,"700 30px "+F,K.muted);
  const dec=v=>Math.abs(v)>=100||Number.isInteger(v)?fmt(v):(Math.round(v*10)/10).toFixed(1);
  const sgn=v=>(v>0?"+":v<0?"−":"±")+dec(Math.abs(v));
  /* a value with its unit after it, the unit smaller */
  const big=(v,u,x,y,size,col)=>{tx(v,x,y,"800 "+size+"px "+F,col||K.ink);if(u)tx(u,x+wd(v,"800 "+size+"px "+F)+10,y,"600 "+Math.round(size*.42)+"px "+F,K.muted)};
  const line=(pts,x,y,w,h,col,avg)=>{if(!pts||pts.length<2)return;const xs=pts.map(p=>p.x||dnum(p.date)),ys=pts.map(p=>p.y),x0=Math.min(...xs),x1=Math.max(...xs),lo=Math.min(...ys),hi=Math.max(...ys),sp=(hi-lo)||1;
    const Q0=pts.map((p,i)=>[x+(x1===x0?w/2:(xs[i]-x0)/(x1-x0)*w),y+6+(1-(ys[i]-lo)/sp)*(h-12)]);
    /* one number a day: steps with rounded turns, changing halfway between two points (like stepPath in js/p1.js); an average (the 7-day
       weight) a smooth curve, sampled from the same monotone cubic as smoothPath */
    let Q;if(avg){Q=[Q0[0]];const n=Q0.length,s=[],t=new Array(n).fill(0);for(let i=0;i<n-1;i++){const d=Q0[i+1][0]-Q0[i][0];s.push(d?(Q0[i+1][1]-Q0[i][1])/d:0)}
      t[0]=s[0];t[n-1]=s[n-2];for(let i=1;i<n-1;i++)t[i]=s[i-1]*s[i]<=0?0:3*(s[i-1]+s[i])/((2*s[i]+s[i-1])/s[i-1]+(s[i]+2*s[i-1])/s[i]);
      for(let i=0;i<n-1;i++){const [x0,y0]=Q0[i],[x1,y1]=Q0[i+1],d=x1-x0;for(let k=1;k<=8;k++){const u=k/8,h00=2*u*u*u-3*u*u+1,h10=u*u*u-2*u*u+u,h01=-2*u*u*u+3*u*u,h11=u*u*u-u*u;
        Q.push([x0+d*u,h00*y0+h10*d*t[i]+h01*y1+h11*d*t[i+1]])}}}
    else{Q=[Q0[0]];for(let i=1;i<Q0.length;i++){const m=(Q0[i-1][0]+Q0[i][0])/2;Q.push([m,Q0[i-1][1]],[m,Q0[i][1]])}Q.push(Q0[Q0.length-1])}
    const gr=c.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,col);gr.addColorStop(1,"rgba(0,0,0,0)");
    /* the steps' turns rounded (radius 14, less where a side is short), like roundPoly in js/p1.js */
    const trace=()=>{for(let i=1;i<Q.length-1;i++){const a=Q[i-1],b=Q[i],d=Q[i+1],k=avg?0:Math.min(14,Math.hypot(b[0]-a[0],b[1]-a[1])/2,Math.hypot(d[0]-b[0],d[1]-b[1])/2);
      if(k<.5)c.lineTo(b[0],b[1]);else c.arcTo(b[0],b[1],d[0],d[1],k)}c.lineTo(Q[Q.length-1][0],Q[Q.length-1][1])};
    c.save();c.globalAlpha=.18;c.fillStyle=gr;c.beginPath();c.moveTo(Q[0][0],y+h);c.lineTo(Q[0][0],Q[0][1]);trace();c.lineTo(Q[Q.length-1][0],y+h);c.closePath();c.fill();c.restore();
    c.strokeStyle=col;c.lineWidth=5;c.lineJoin="round";c.lineCap="round";c.beginPath();c.moveTo(Q[0][0],Q[0][1]);trace();c.stroke();
    const e=Q[Q.length-1];c.fillStyle=K.card;c.beginPath();c.arc(e[0],e[1],9,0,7);c.fill();c.lineWidth=5;c.stroke()};
  const rangeTxt=()=>{const f=d=>{const o=dateObj(d);return o.getFullYear()+"."+(o.getMonth()+1)+"."+o.getDate()};return f(D.from)+" – "+f(D.to)+" · "+D.days+T(" 日"," days")};
  /* the sections, each with its height and how it's drawn */
  const S=[];
  S.push({h:44,draw:y=>tx(rangeTxt(),P,y+30,"600 30px "+F,K.muted)});
  const tw=(CW-G)/2,th=176;
  if(has("train"))S.push({h:th*2+G,draw:y=>{[[T("训练","Sessions"),fmt(D.sess),T("次","")],[T("练了","Training days"),fmt(D.tdays),T("日","days")],
      [T("完成","Sets done"),fmt(D.sets),T("组","sets")],[T("每周","A week"),String(+D.perWeek.toFixed(1)),T("练","sessions")]].forEach(([l,v,u],i)=>{
      const x=P+(i%2)*(tw+G),yy=y+Math.floor(i/2)*(th+G);card(x,yy,tw,th);head(l,x+32,yy+56);big(v,u,x+32,yy+140,76)})}});
  /* the calendar: in a short range a month's page (a row a week, Monday first, the weekdays on top); in a longer one
     weeks as columns, Monday on top. A day in the colour of what was trained (two kinds split corner to corner),
     extra practice only as a ring */
  if(has("train")&&n===30){const mon=d=>{const o=dateObj(d),k=(o.getDay()+6)%7;return ymdAdd(d,-k)};let start=mon(D.tFrom);let wks=Math.round((dnum(mon(D.to))-dnum(start))/7)+1;
    if(wks>104){start=ymdAdd(mon(D.to),-103*7);wks=104}
    const page=wks<=6,cols=page?7:wks,rows=page?wks:7,inner=CW-64,gap=page?12:cols>40?3:cols>20?5:8;
    const cs=Math.min(page?96:72,(inner-(cols-1)*gap)/cols),gw=cols*cs+(cols-1)*gap,gh=rows*cs+(rows-1)*gap,top=page?140:96;
    const kinds=[...new Set(Object.entries(D.marks).filter(([d])=>inR(d,D.tFrom,D.to)).flatMap(([,s])=>[...s]).filter(k=>k!=="x"))].sort((a,b)=>planKinds().indexOf(a)-planKinds().indexOf(b));
    const ch=top+gh+(kinds.length?76:32);
    S.push({h:ch,draw:y=>{card(P,y,CW,ch);head(T("训练日历","Training calendar"),P+32,y+60);
      const x0=P+32+(inner-gw)/2,y0=y+top,r=Math.min(cs*.28,16);
      if(page)(LANG==="en"?["M","T","W","T","F","S","S"]:["一","二","三","四","五","六","日"]).forEach((w,i)=>tx(w,x0+i*(cs+gap)+cs/2,y0-20,"600 26px "+F,K.muted,"center"));
      for(let w=0;w<wks;w++)for(let k=0;k<7;k++){const d=ymdAdd(start,w*7+k);if(d>D.to||!inR(d,D.tFrom,D.to))continue;
        const x=x0+(page?k:w)*(cs+gap),yy=y0+(page?w:k)*(cs+gap),m=D.marks[d],ks=m?[...m].filter(z=>z!=="x"):[];
        c.save();c.beginPath();c.roundRect(x,yy,cs,cs,r);c.clip();
        if(ks.length){c.fillStyle=KC[ks[0]]||K.ac;c.fillRect(x,yy,cs,cs);if(ks[1]){c.fillStyle=KC[ks[1]]||K.ac;c.beginPath();c.moveTo(x+cs,yy);c.lineTo(x+cs,yy+cs);c.lineTo(x,yy+cs);c.fill()}}
        else{c.globalAlpha=.08;c.fillStyle=K.ink;c.fillRect(x,yy,cs,cs)}c.restore();
        if(m&&m.has("x")&&!ks.length){const lw=Math.max(2,cs*.08);c.strokeStyle=K.ac;c.lineWidth=lw;c.beginPath();c.roundRect(x+lw/2,yy+lw/2,cs-lw,cs-lw,r);c.stroke()}}
      let lx=P+32;const ly=y0+gh+56;kinds.forEach(k=>{const nm=dayName(k),s=T(nm.zh,nm.en);c.fillStyle=KC[k]||K.ac;c.beginPath();c.roundRect(lx,ly-22,24,24,6);c.fill();tx(s,lx+36,ly,"600 28px "+F,K.ink);lx+=36+wd(s,"600 28px "+F)+36})}})}
  /* the main exercise: where it stands and how far it came */
  if(has("train")&&D.main&&D.main.n){S.push({h:340,draw:y=>{card(P,y,CW,340);head(mainName(),P+32,y+60);big(dec(D.main.b),mainUnit(),P+32,y+150,84);
    const dv=D.main.b-D.main.a;if(dv)tx(sgn(dv),W-P-32,y+150,"800 44px "+F,dv>0?K.good:K.muted,"right");line(D.main.pts,P+32,y+186,CW-64,124,KC.pull)}})}
  /* body: the 7-day average weight and the waist, start to end; down is good */
  const body=[D.wt&&D.wt.n?[T("体重","Weight"),D.wt,"kg",KC.push]:null,D.waist&&D.waist.n?[T("腰围","Waist"),D.waist,"cm",K.ac]:null].filter(Boolean);
  if(has("body")&&body.length){const bw=body.length>1?(CW-G)/2:CW;S.push({h:320,draw:y=>body.forEach(([l,s,u,col],i)=>{const x=P+i*(bw+G);card(x,y,bw,320);head(l,x+32,y+60);
    const dv=s.b-s.a;
    /* private: the change is the big number, where it stands isn't shown */
    if(priv){big(dv?(dv<0?"↓":"↑")+dec(Math.abs(dv)):T("持平","Flat"),dv?u:"",x+32,y+140,64,dv<0?K.good:dv>0?K.bad:K.muted);line(s.pts,x+32,y+170,bw-64,118,col,s===D.wt);return}
    big(dec(s.b),u,x+32,y+140,64);tx(dv?(dv<0?"↓":"↑")+dec(Math.abs(dv))+" "+u:T("持平","Flat"),x+bw-32,y+60,"800 30px "+F,dv<0?K.good:dv>0?K.bad:K.muted,"right");line(s.pts,x+32,y+170,bw-64,118,col,s===D.wt)})})}
  /* food: what was logged and the deficit it adds up to */
  if(has("food")&&D.food.n){const cells=[[T("记了","Logged"),fmt(D.food.n),T("日","days")],[T("平均摄入","Avg intake"),fmt(D.food.avg),"kcal"]];
    if(D.food.gap!=null)cells.push([D.food.gap>=0?T("总缺口","Total deficit"):T("总盈余","Total surplus"),fmt(Math.abs(D.food.gap)),"kcal"],[D.food.gap>=0?T("约等于减脂","About this much fat"):T("约等于增重","About this much gained"),(Math.abs(D.food.gap)/7700).toFixed(2),"kg"]);
    const rows=Math.ceil(cells.length/2);S.push({h:96+rows*130,draw:y=>{card(P,y,CW,96+rows*130);head(T("饮食","Food"),P+32,y+60);
      cells.forEach(([l,v,u],i)=>{const x=P+32+(i%2)*(CW/2),yy=y+96+Math.floor(i/2)*130;tx(l,x,yy+30,"600 28px "+F,K.muted);big(v,u,x,yy+100,56,i===3&&D.food.gap>=0?K.good:K.ink)})}})}
  /* recovery: averages from the watch */
  const rc=[[T("睡眠","Sleep"),D.sleep,T("分","pts")],["HRV",D.hrv,"ms"],[T("静息心率","Resting HR"),D.rhr,"bpm"]].filter(r=>r[1]!=null);
  if(has("sleep")&&rc.length){S.push({h:226,draw:y=>{card(P,y,CW,226);head(T("恢复 · 平均","Recovery · average"),P+32,y+60);const cw=(CW-64)/rc.length;
    rc.forEach(([l,v,u],i)=>{const x=P+32+i*cw;tx(l,x,y+118,"600 28px "+F,K.muted);big(fmt(v),u,x,y+190,56)})}})}
  S.push({h:70,draw:y=>{const o=new Date();tx(T("薄g · ","bG · ")+o.getFullYear()+"."+(o.getMonth()+1)+"."+o.getDate(),W-P,y+44,"700 26px "+F,K.muted,"right")}});
  const H=P+S.reduce((h,s)=>h+s.h+G,0)+P-G;cv.width=W;cv.height=H;
  if(!wallPaint(c,W,H)){const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,K.bg);bg.addColorStop(1,K.card);c.fillStyle=bg;c.fillRect(0,0,W,H);
  c.save();c.globalAlpha=.2;const gl=c.createRadialGradient(W*.85,0,0,W*.85,0,W*.8);gl.addColorStop(0,K.ac);gl.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=gl;c.fillRect(0,0,W,H);c.restore();}
  let y=P;S.forEach(s=>{s.draw(y);y+=s.h+G});return cv}
/* ---------- a one-page PDF holding the picture (JPEG inside, the page as wide as A4) ---------- */
function pdfOf(cv){const jpg=Uint8Array.from(atob(cv.toDataURL("image/jpeg",.92).split(",")[1]),ch=>ch.charCodeAt(0));
  const pw=595.28,ph=+(pw*cv.height/cv.width).toFixed(2),enc=new TextEncoder(),parts=[],offs=[];let len=0;
  const put=x=>{const b=typeof x==="string"?enc.encode(x):x;parts.push(b);len+=b.length};const obj=(n,body)=>{offs[n]=len;put(n+" 0 obj\n");body();put("\nendobj\n")};
  put("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  obj(1,()=>put("<< /Type /Catalog /Pages 2 0 R >>"));obj(2,()=>put("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"));
  obj(3,()=>put("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+pw+" "+ph+"] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>"));
  obj(4,()=>{put("<< /Type /XObject /Subtype /Image /Width "+cv.width+" /Height "+cv.height+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+jpg.length+" >>\nstream\n");put(jpg);put("\nendstream")});
  const cs="q "+pw+" 0 0 "+ph+" 0 0 cm /Im0 Do Q";obj(5,()=>put("<< /Length "+cs.length+" >>\nstream\n"+cs+"\nendstream"));
  const xr=len;put("xref\n0 6\n0000000000 65535 f \n"+[1,2,3,4,5].map(n=>String(offs[n]).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n"+xr+"\n%%EOF\n");
  return new Blob(parts,{type:"application/pdf"})}
window.drawBoard=drawBoard;
/* ---------- the panel ---------- */
async function send(blob,name,how){const mime=blob.type;
  if(IN_APP){const data=await blobB64(blob);
    try{await nativeShare(data,name,mime)}catch(e){toast(T("分享不了，请再试一次","Couldn't share; try again"))}return}
  const file=new File([blob],name,{type:mime});
  if((how!=="save"||/iP(hone|ad|od)/.test(navigator.userAgent))&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]})}catch(e){}return}
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1e4)}
/* a page with its corner folded and a PDF band: the board as a PDF */
const PDF_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2.5H7a2 2 0 0 0-2 2V9M14 2.5V8h5.5M14 2.5 19.5 8v11.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V18"/><path d="M3 11h18v5H3z" stroke-width="1.6"/><path d="M6 14.6v-2.2h1a.9.9 0 0 1 0 1.8H6M10.5 12.4v3.2h.9a1.6 1.6 0 0 0 0-3.2h-.9zM15.3 15.6v-3.2h1.9M15.3 14h1.5" stroke-width="1.1"/></svg>';
/* the board's kinds (the export's, js/archive.js, without activity: it has no section here); kept in tracktor-p1-boardk */
const BK=LS+"-p1-boardk",KINDS=["train","body","sleep","food"];
const getK=()=>{try{const a=JSON.parse(localStorage.getItem(BK));if(Array.isArray(a)&&a.length)return a.filter(k=>KINDS.includes(k))}catch(e){}return KINDS.slice()};
/* the panel: the picture in a square window that scrolls, then the range, the kinds, a switch each, and the keys */
function openBoard(){let n=getR(),ks=getK(),pv=privGet(),cv=null;
  const nm=k=>{const c=ARCH_CATS.find(x=>x[0]===k);return T(c[1],c[2])};
  openSheet('<div class="sh-h"><h3>'+T('看板','Board')+'</h3>'+SHWALL()+'<button class="mini bdpriv" type="button" data-bdp aria-pressed="'+pv+'" aria-label="'+T('隐私：体重腰围只给变化','Private: weight and waist as changes only')+'">'+EYE_OFF+'</button><button class="mini" type="button" data-bd="pdf" aria-label="PDF">'+PDF_IC+'</button><button class="mini" type="button" data-bd="share" aria-label="'+T('分享','Share')+'">'+ICON.share+'</button></div>'
    +'<div class="bdwrap"><img class="bdimg" alt="'+T('看板','Board')+'"></div>'
    +'<div class="seg bdseg" data-bdr>'+RANGES.map(([k,l])=>'<button type="button" data-n="'+k+'" aria-pressed="'+(k===n)+'">'+l+'</button>').join("")+'</div>'
    +'<div class="card setgrp u-mt12" data-bdk>'+KINDS.map(k=>'<button class="opt" type="button" data-k="'+k+'" role="switch" aria-checked="'+ks.includes(k)+'">'+ARCH_IC[k]()+'<span class="sp">'+nm(k)+'</span><span class="sw" aria-hidden="true"></span></button>').join("")+'</div>',1);
  const im=$("#sheet .bdimg"),paint=()=>{cv=drawBoard(n,ks,pv);im.src=cv.toDataURL("image/jpeg",.85)};paint();shWallBind(paint);
  $("#sheet [data-bdr]").addEventListener("click",e=>{const b=e.target.closest("[data-n]");if(!b)return;n=+b.dataset.n;try{localStorage.setItem(RK,String(n))}catch(err){}
    $("#sheet [data-bdr]").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));SFX.tap();paint()});
  $("#sheet [data-bdp]").addEventListener("click",e=>{pv=!pv;e.currentTarget.setAttribute("aria-pressed",String(pv));privSet(pv);SFX.tap();paint()});
  /* at least one kind stays on */
  $("#sheet [data-bdk]").addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(!b)return;const on=b.getAttribute("aria-checked")!=="true";
    if(!on&&ks.length<2){buzz("no");return}b.setAttribute("aria-checked",String(on));ks=KINDS.filter(k=>$('#sheet [data-k="'+k+'"]').getAttribute("aria-checked")==="true");
    try{localStorage.setItem(BK,JSON.stringify(ks))}catch(err){}SFX.tap();paint()});
  const stamp=()=>{const o=new Date();return o.getFullYear()+pad(o.getMonth()+1)+pad(o.getDate())};
  $("#sheet").querySelectorAll("[data-bd]").forEach(b=>b.addEventListener("click",()=>waitKey(b,async()=>{SFX.tap();const how=b.dataset.bd,nm=T("薄g看板","bG-board")+"-"+stamp();
    if(how==="pdf"){await send(pdfOf(cv),nm+".pdf","share");return}
    const blob=await new Promise(res=>cv.toBlob(res,"image/jpeg",SH_Q));await send(blob,nm+".jpg",how)})))}
window.openBoard=openBoard;
})();
