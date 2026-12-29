/* Merging moves that are one and the same (Settings › Merge moves). A move typed in by hand (its own id, or the old quick 俯卧撑)
   whose name is close to a built-in one is suggested; suggestions, one's own moves and the built-in ones are on the left and
   go into the one bowl on the right by a tap or a drag; the name below it is the built-in one unless something else is typed.
   At most one built-in move is in the bowl: the records go to it (with none, to the one with the most sets).
   The records themselves are rewritten (ids are compared all over the app), and what was there before is kept with the merge
   in settings.mvmerge, so it can be taken apart again, also after a backup was restored:
     [{d: day, k: the id kept, z, e: its names, u: unit, nm: the name shown if another, w: the name it was shown by before,
       f: [[id, zh, en, sets]], p: [patches]}]
   A patch is one place as it was (a session, a day's extras, a day's hand-logged numbers, a part of the settings) with a
   hash of what the merge left there: a place changed since is not put back, it stays merged. */
(function(){
const copy=x=>x===undefined?null:JSON.parse(JSON.stringify(x)),S0=()=>state.settings;
const hash=x=>{const s=JSON.stringify(x===undefined?null:x);let a=5381,b=52711;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=(a*33^c)>>>0;b=(b*31^c)>>>0}return a.toString(36)+b.toString(36)};
const list=()=>{const l=S0().mvmerge;return Array.isArray(l)?l:[]};
/* the ids that were merged away, and the names a move also went by: the picker leaves the first out and finds a move by the second */
window.mvMerged=()=>new Set(list().flatMap(m=>m.f.map(x=>x[0])));
window.mvWas=id=>{const l=list(),out=[],add=(k,n)=>{if(n<20)l.forEach(m=>{if(m.k===k)m.f.forEach(x=>{out.push(T(x[1],x[2]));add(x[0],n+1)})})};add(id,0);return out};

/* ---------- the records ---------- */
const nums=a=>(a||[]).map(x=>x.d?+x.v||0:-(+x.v||0)-1),seeX=xs=>(xs||[]).map(i=>[i.id,nums(i.sets)]);
/* what a session looks like as far as a merge goes: the same before and after a backup */
const seeS=(doc,k)=>[(doc.ex||[]).map(e=>e.id),nums((doc.sets||{})[k]),seeX(doc.xs)];
const mapEx=(ex,F,K,sum)=>{const out=[];let at=-1;ex.forEach(e=>{if(!F.has(e.id)&&e.id!==K.id){out.push(e);return}
    const tempo=engTempo(e),n=F.has(e.id)?Object.assign({},e,{id:K.id,name:K.zh,en:K.en,tempo}):e;if(n!==e)Object.assign(n,engName(n));
    if(at<0){at=out.push(n)-1;return}
    const o=out[at],best=e.id===K.id?n:o;out[at]=sum?Object.assign({},best,{sets:(+o.sets||0)+(+e.sets||0)}):best});return out};
const mapXs=(xs,F,K)=>{const out=[];xs.forEach(i=>{if(!F.has(i.id)&&i.id!==K.id){out.push(i);return}
    const n=F.has(i.id)?Object.assign({},i,{id:K.id,name:K.zh}):i;if(n!==i){delete n.en;if(K.en&&K.en!==K.zh)n.en=K.en}
    const h=out.find(x=>x.id===K.id);if(h)h.sets=(h.sets||[]).concat(i.sets||[]);else out.push(Object.assign({},n,{sets:(n.sets||[]).slice()}))});return out};
function apply(M){const F=new Set(M.f.map(x=>x[0])),K={id:M.k,zh:M.z,en:M.e,unit:M.u},P=[],s=S0(),nx=s.nx||{},hot=ALL_KINDS.filter(k=>nx[k]&&nx[k].sig===engSig(k));
  Object.entries(state.sessions).forEach(([sid,doc])=>{if(!doc)return;const ex=doc.ex||BYID[sid]&&BYID[sid].ex||[],sets=doc.sets||{},inEx=ex.some(e=>F.has(e.id)),inS=Object.keys(sets).some(k=>F.has(k)),inX=(doc.xs||[]).some(i=>F.has(i.id));
    if(!inEx&&!inS&&!inX)return;const p={s:sid},begun=doc.done||engStarted(doc);
    if(inEx||inS){const ids=[...F,K.id];p.o=ex.map(e=>e.id);p.e=copy(ex.filter(e=>ids.includes(e.id)));p.k=Object.keys(sets);p.v={};ids.forEach(i=>{if(sets[i])p.v[i]=copy(sets[i])});if(!doc.ex)p.b=1;
      const order=ex.map(e=>e.id).concat(p.k.filter(i=>!ex.some(e=>e.id===i))).filter(i=>ids.includes(i)&&sets[i]);
      doc.ex=mapEx(ex,F,K,begun);
      const all=begun?order.flatMap(i=>sets[i]):sets[order.includes(K.id)?K.id:order[0]]||[],n={};
      p.k.forEach(i=>{if(!ids.includes(i))n[i]=sets[i];else if(!n[K.id])n[K.id]=all});doc.sets=n;
      if(doc.feel){p.f=copy(doc.feel);const f=[K.id,...F].map(i=>doc.feel[i]).find(x=>x!=null);F.forEach(i=>delete doc.feel[i]);if(f!=null)doc.feel[K.id]=f}}
    if(inX){p.x=copy(doc.xs);doc.xs=mapXs(doc.xs,F,K)}
    p.h=hash(seeS(doc,K.id));P.push(p)});
  Object.entries(state.dayx||{}).forEach(([d,x])=>{if(!x||!(x.xs||[]).some(i=>F.has(i.id)))return;const p={d,x:copy(x.xs)};x.xs=mapXs(x.xs,F,K);p.h=hash(seeX(x.xs));P.push(p)});
  /* numbers logged by hand for the main move: the best of the day */
  Object.entries(state.metrics||{}).forEach(([d,m])=>{if(!m||!m.gm||!Object.keys(m.gm).some(k=>F.has(k)))return;const p={m:d,g:copy(m.gm),q:m.pullups??null},v=[...F].map(k=>+m.gm[k]||0);F.forEach(k=>delete m.gm[k]);
    if(K.id==="pullup")m.pullups=Math.max(+m.pullups||0,...v);else m.gm[K.id]=Math.max(+m.gm[K.id]||0,...v);if(!Object.keys(m.gm).length)delete m.gm;p.h=hash([m.gm,m.pullups??null]);P.push(p)});
  const put=(c,v)=>{const p={c,v:copy(s[c])};if(v==null)delete s[c];else s[c]=v;p.h=hash(s[c]);P.push(p)},has=ex=>(ex||[]).some(e=>F.has(e.id)),day=x=>has(x.ex)?Object.assign({},x,{ex:mapEx(x.ex,F,K)}):x;
  if(s.plan&&s.plan.days&&s.plan.days.some(x=>has(x.ex)))put("plan",Object.assign({},s.plan,{days:s.plan.days.map(day)}));
  if(Array.isArray(s.tpls)&&s.tpls.some(x=>x&&has(x.ex)))put("tpls",s.tpls.map(x=>x&&day(x)));
  if(s.mainEx&&F.has(s.mainEx.id))put("mainEx",K.id==="pullup"?null:{id:K.id,zh:K.zh,en:K.en,unit:K.unit});
  const ring=i=>i==="pullup"?"pullups":"main:"+i,R=new Set([...F].map(ring));
  if((s.gdone||[]).some(g=>R.has(g[0])))put("gdone",s.gdone.map(g=>R.has(g[0])?[ring(K.id)].concat(g.slice(1)):g));
  M.w=(s.mvname||{})[K.id]||"";mvRename(K.id,M.nm||"");M.p=P;s.mvmerge=list().concat([M]);
  /* the next session as the user answered it stands, under the new id */
  resetPlanned(state.sessions);hot.forEach(k=>{nx[k]={sig:engSig(k),ex:mapEx(nx[k].ex,F,K)}})}
/* the newest merge taken apart; gives back how many places had changed since and stay merged */
function revert(M){let left=0;const s=S0(),nx=s.nx||{},hot=ALL_KINDS.filter(k=>nx[k]&&nx[k].sig===engSig(k));
  M.p.forEach(p=>{
    if(p.s){const doc=state.sessions[p.s];if(!doc)return;if(hash(seeS(doc,M.k))!==p.h){if(doc.done||engStarted(doc))left++;return}
      if(p.o){const cur=Object.fromEntries((doc.ex||[]).map(e=>[e.id,e])),old=Object.fromEntries(p.e.map(e=>[e.id,e])),sets={};
        if(p.b){delete doc.ex}else doc.ex=p.o.map(i=>old[i]||cur[i]);
        p.k.forEach(i=>{const a=p.v[i]||doc.sets[i];if(a)sets[i]=a});doc.sets=sets;if(p.f)doc.feel=p.f}
      if(p.x)doc.xs=p.x}
    else if(p.d){const x=state.dayx&&state.dayx[p.d];if(!x)return;if(hash(seeX(x.xs))!==p.h){left++;return}x.xs=p.x}
    else if(p.m){const m=state.metrics[p.m];if(!m)return;if(hash([m.gm,m.pullups??null])!==p.h){left++;return}m.gm=p.g;if(p.q==null)delete m.pullups;else m.pullups=p.q}
    else if(p.c&&hash(s[p.c])===p.h){if(p.v==null)delete s[p.c];else s[p.c]=p.v}});
  if(((s.mvname||{})[M.k]||"")===(M.nm||""))mvRename(M.k,M.w);
  const l=list().filter(x=>x!==M);if(l.length)s.mvmerge=l;else delete s.mvmerge;
  resetPlanned(state.sessions);hot.forEach(k=>delete nx[k]);return left}
function done(){engPlanAll();lsSave();renderAll()}
/* from: [[id, zh, en, sets]]; K: {id, zh, en, unit}; name: what it is to be called, "" for K's own */
window.mvMerge=(from,K,name)=>{apply({d:today(),k:K.id,z:K.zh,e:K.en,u:K.unit,nm:name||"",f:from});done()};
/* any one of them: the later ones come off first and go back on after */
window.mvUnmerge=i=>{const L=list().slice(),later=L.slice(i+1);let left=0;later.slice().reverse().forEach(revert);left=revert(L[i]);later.forEach(m=>apply(m));done();return left};

/* ---------- which moves look the same ---------- */
const bare=s=>{s=String(s||"").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu,"").replace(/\d+$/,"");const t=s.replace(/^(标准|標準|普通|strict|standard|regular)/,"");return t||s};
/* two letters that make it another move, not a slip */
const OPP=/^[上下左右单双單雙前后後内内內外宽寬窄正反高低直屈坐站立跪仰俯大小]$/;
const dist=(a,b)=>{let r=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(r[j]+1,q[j-1]+1,r[j-1]+(a[i-1]===b[j-1]?0:1));r=q}return r[b.length]};
function near(x,y){const a=bare(x),b=bare(y);if(!a||!b)return 0;if(a===b)return 100;const [s,l]=a.length<b.length?[a,b]:[b,a],cn=/[\u3400-\u9fff]/.test(a+b);
  if(s.length>=(cn?2:4)&&s.length/l.length>=(cn?.5:.6)&&l.startsWith(s))return 80;
  if(s.length<(cn?4:5))return 0;const d=dist(a,b);if(d>(!cn&&s.length>=8?2:1))return 0;
  if(a.length===b.length){const i=[...a].findIndex((c,k)=>c!==b[k]);if(OPP.test(a[i])&&OPP.test(b[i]))return 0}return 60-d}
const names=m=>{const n=[m.zh,m.en,m.aka].filter(Boolean);return typeof s2t==="function"?n.concat(n.map(x=>s2t(x))):n};
const like=(a,b)=>a.unit!==b.unit?0:Math.max(...names(a).flatMap(x=>names(b).map(y=>near(x,y))));
window.mvLike=like;
/* the moves in the records, the plan and the templates that aren't built in, with how many sets were done */
const plainN=s=>String(s||"").replace(/（.*）/,"").replace(/\s*\(.*\)/,"");
function ownMoves(){const out=new Map(),gone=new Set(mvGone()),lib=new Set(["stretch"]),see=(id,zh,en,u,n)=>{u=u||"个";if(lib.has(id)||gone.has(id)||u!=="个"&&u!=="秒")return;const o=out.get(id);if(o)o.n+=n;else{zh=plainN(zh);out.set(id,{id,zh,en:plainN(en)||zh,aka:mvAka(id),unit:u,n})}};
  Object.keys(MOVE_OF).forEach(i=>lib.add(i));PRESETS.forEach(p=>p.days.forEach(d=>d.ex.forEach(e=>lib.add(e.id))));ENG_LADDERS.forEach(l=>l.forEach(e=>lib.add(e.id)));
  const ticks=a=>(a||[]).filter(x=>x.d).length,xs=l=>(l||[]).forEach(i=>see(i.id,p1XZh(i),p1XEn(i),i.unit,ticks(i.sets)));
  Object.entries(state.sessions).forEach(([sid,doc])=>{if(!doc)return;if(doc.done||engStarted(doc))(doc.ex||BYID[sid]&&BYID[sid].ex||[]).forEach(e=>see(e.id,e.name,e.en,e.unit,ticks((doc.sets||{})[e.id])));xs(doc.xs)});
  Object.values(state.dayx||{}).forEach(x=>x&&xs(x.xs));
  const pl=S0().plan;(pl&&pl.days||[]).concat(S0().tpls||[]).forEach(d=>d&&(d.ex||[]).forEach(e=>see(e.id,e.name,e.en,e.unit,0)));
  return [...out.values()]}
const libMove=id=>{const m=MOVE_OF[id];return {id,zh:m.name,en:m.en,aka:mvAka(id),unit:m.unit,lib:1}};
function suggest(own){const L=Object.keys(MOVE_OF).map(libMove),G=new Map(),rest=[];
  own.forEach(o=>{let b=null,v=0;L.forEach(m=>{const s=like(o,m);if(s>v){v=s;b=m}});if(b){if(!G.has(b.id))G.set(b.id,[b]);G.get(b.id).push(o)}else rest.push(o)});
  const out=[...G.values()];while(rest.length){const o=rest.shift(),g=[o];for(let i=rest.length-1;i>=0;i--)if(like(o,rest[i]))g.push(rest.splice(i,1)[0]);if(g.length>1)out.push(g.sort((a,b)=>b.n-a.n))}
  return out}

/* ---------- the page ---------- */
const JOIN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3v4a5 5 0 0 0 5 5h9M5 21v-4a5 5 0 0 1 5-5M15 8l4 4-4 4"/></svg>',
  SPLIT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h5a5 5 0 0 0 5-5V4M14 20v-3a5 5 0 0 0-5-5M10.500 7.500 14 4l3.500 3.500M10.500 16.500 14 20l3.500-3.500"/></svg>';
const nm=m=>mvT(m.id,m.zh,m.en),own0=m=>plain(T(m.zh,m.en||m.zh)),cnt=n=>T(n+" 组",n+(n===1?" set":" sets"));
function openMerge(){let own,sug,open="",B=[],name=null,d=null;
  const load=()=>{own=ownMoves().sort((a,b)=>b.n-a.n);sug=suggest(own)};load();open=sug.length?"sug":own.length?"own":"chest";
  const S=p1Sheet(T("合并动作","Merge moves"),'<div class="bwgrid" data-noswipe><div class="bwlib"></div><div class="bwcol bwmg"><section class="bowl sel"><div class="bwl"></div></section><label class="flabel">'+T("合并后的名字","Name after merging")+'<input data-nm enterkeyhint="done" autocomplete="off"></label><div class="bwmgc"></div><button class="btn recsave" type="button" data-hold data-go aria-label="'+T("合并（长按）","Merge (hold)")+'">'+JOIN+'</button></div></div>','<span></span>');
  S.m.classList.add("bwpg");const q=S.q,lib=q(".bwlib"),bowl=q(".bowl"),box=q(".bwl"),inp=q("[data-nm]"),chips=q(".bwmgc"),go=q("[data-go]"),grid=q(".bwgrid"),GRIP='<i class="bwgr" aria-hidden="true">'+ICON.grip+'</i>';
  const fade=l=>{l.classList.toggle("more",l.scrollHeight-l.clientHeight-l.scrollTop>8);l.classList.toggle("less",l.scrollTop>8)};[lib,box].forEach(l=>l.addEventListener("scroll",()=>fade(l),{passive:true}));
  const find=i=>own.find(m=>m.id===i)||MOVE_OF[i]&&libMove(i),inB=i=>B.some(m=>m.id===i),wide=s=>Math.max(12,[...s].reduce((w,c)=>w+(/[\u2e80-\u9fff]/.test(c)?2.4:1),0));
  const parts=()=>[["sug",T("可能重复","Look alike"),sug],["own",T("自定义","Custom"),own],["was",T("合并过的","Merged"),list()]].filter(p=>p[2].length).concat(MOVE_PARTS.map(([p,z,e])=>[p,T(z,e),MOVE_LIB[p].map(([i])=>libMove(i))]));
  const pic=p=>p==="sug"||p==="was"?JOIN:PART_ICON[p],PC={sug:"tpl",was:"done"};
  /* the tick takes the place of the dots, so the words beside it stay as they are */
  const row=m=>'<button class="bwt" type="button" data-t="'+esc(m.id)+'"><span class="sp">'+esc(nm(m))+(m.n?'<small class="n">'+cnt(m.n)+'</small>':'')+'</span>'+(inB(m.id)?'<i class="bwin" role="img" aria-label="'+T("在碗里","In the bowl")+'">'+ICON.check+'</i>':GRIP)+'</button>';
  const rows={sug:(g,i)=>'<div class="bwtr"><button class="bwt" type="button" data-g="'+i+'"><span class="sp"><b>'+esc(nm(g[0]))+'</b><small>'+g.slice(g[0].lib?1:0).map(m=>esc(nm(m))+" "+cnt(m.n)).join("<br>")+'</small></span>'+(g.every(m=>inB(m.id))?'<i class="bwin" role="img" aria-label="'+T("在碗里","In the bowl")+'">'+ICON.check+'</i>':GRIP)+'</button></div>',
    was:(m,i)=>'<div class="bwtr"><span class="bwt"><span class="sp"><b>'+esc(plain(m.nm)||mvT(m.k,m.z,m.e))+'</b><small>'+m.f.map(x=>esc(plain(T(x[1],x[2])))+" "+cnt(x[3])).join("<br>")+'</small></span></span><button class="bwx" type="button" data-hold data-un="'+i+'" aria-label="'+T("拆开（长按）","Take apart (hold)")+'">'+SPLIT+'</button></div>'};
  const paintLib=()=>{lib.innerHTML=parts().map(([p,t,l])=>{const on=open===p;return '<div class="bwg" style="--pc:var(--p'+(PC[p]||p)+')"><button class="bwh" type="button" data-part="'+p+'" aria-expanded="'+on+'"><i class="bwi" aria-hidden="true">'+pic(p)+'</i><span class="sp">'+t+'</span>'+ICON.chev+'</button>'+(on?'<div class="bwts">'+l.map(rows[p]||row).join("")+'</div>':'')+'</div>'}).join("");fade(lib)};
  /* the built-in move the bowl is about: the one in it, else the closest to what's in it */
  const near1=()=>{const b=B.find(m=>m.lib);if(b||!B.length)return b||null;let r=null,v=0;Object.keys(MOVE_OF).forEach(i=>{const m=libMove(i),s=Math.max(...B.map(o=>like(o,m)));if(s>v){v=s;r=m}});return r};
  const lead=()=>near1()||B.slice().sort((a,b)=>(b.n||0)-(a.n||0))[0]||null,val=()=>name!=null?nameCap(name.trim(),wide(name)):"";
  /* where the records go: the built-in move in the bowl, or one of that very name, else the one with the most sets */
  const plan=()=>{if(!B.length)return null;const L=lead(),n=val()||nm(L),K=B.find(m=>m.lib)||Object.keys(MOVE_OF).map(libMove).find(m=>m.unit===B[0].unit&&(nm(m)===n||own0(m)===n))||B.slice().sort((a,b)=>b.n-a.n)[0],from=B.filter(m=>m.id!==K.id);return from.length?{K,n,from}:null};
  const lit=()=>{go.disabled=!plan();chips.querySelectorAll("[data-c]").forEach(c=>c.setAttribute("aria-pressed",c.dataset.c===(val()||(lead()?nm(lead()):""))))};
  const paint=()=>{paintLib();bowl.classList.toggle("mt",!B.length);
    box.innerHTML=B.map(m=>'<div class="bwm" data-m="'+esc(m.id)+'"><div class="bwe"><b>'+esc(nm(m))+'</b><span class="n">'+(m.lib?T("内置","Built-in"):cnt(m.n))+'</span></div><button class="bwx" type="button" data-out aria-label="'+T("拿出来","Take it out")+'">'+ICON.trash+'</button></div>').join("")||'<i class="bwmge" aria-hidden="true">'+JOIN+'</i>';fade(box);
    const L=lead(),n=L?nm(L):"";inp.disabled=!L;inp.placeholder=n;inp.value=name!=null?name:n;
    const cs=[...new Set((L?[L]:[]).concat(B).map(nm))];chips.innerHTML=(cs.length>1?cs:[]).map(t=>'<button class="chip" type="button" data-c="'+esc(t)+'">'+esc(t)+'</button>').join("");lit()};
  const still=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* into the bowl: a copy flies from where it was to its row. One built-in move at a time: another takes its place */
  const put=(ms,from)=>{const u=(B[0]||ms[0]).unit;if(ms.some(m=>m.unit!==u)){toast(T("一个数个数，一个数秒数，合不到一起","One counts reps, the other seconds: they can't be merged"));buzz("no");return}
    if(!ms.some(m=>!inB(m.id))){const r=box.querySelector('[data-m="'+CSS.escape(ms[0].id)+'"]');r.classList.remove("bwland");void r.offsetWidth;r.classList.add("bwland");SFX.land();return}
    ms.forEach(m=>{if(inB(m.id))return;if(m.lib){B=B.filter(x=>!x.lib);B.unshift(m)}else B.push(m)});name=null;paint();
    const rs=ms.map(m=>box.querySelector('[data-m="'+CSS.escape(m.id)+'"]')),hit=()=>{rs.forEach(r=>{r.classList.remove("air");r.classList.add("bwland")});if(S.m.isConnected)SFX.land()};rs[rs.length-1].scrollIntoView({block:"nearest"});
    if(!from||still())return hit();rs.forEach(r=>r.classList.add("air"));const g=from.el,to=rs[0].getBoundingClientRect();g.className="bwghost card";g.style.width=from.r.width+"px";g.style.transformOrigin="0 0";document.body.appendChild(g);
    const at=(x,y,s)=>"translate("+x+"px,"+y+"px) scale("+s+")",fin=()=>{g.remove();hit()};g.animate([{transform:at(from.r.left,from.r.top,1)},{transform:at(to.left,to.top,.96)}],{duration:500,easing:"cubic-bezier(.5,0,.2,1)",fill:"forwards"}).finished.then(fin,fin)};
  const of=t=>t.dataset.g!=null?sug[+t.dataset.g]:[find(t.dataset.t)],out=i=>{B=B.filter(m=>m.id!==i);name=null;paint();SFX.off()},copyOf=el=>({r:el.getBoundingClientRect(),el:el.cloneNode(true)});
  /* dragging, as on the training days' page: sideways, or any way by the six dots; out of the bowl to the left takes it out */
  const stop=()=>{if(!d)return;if(d.g)d.g.remove();d.t.classList.remove("lift");bowl.classList.remove("over");d=null},over=()=>{const r=bowl.getBoundingClientRect();return d.x>r.left&&d.y<r.bottom+40};
  grid.addEventListener("pointerdown",e=>{const t=e.target.closest("[data-t],[data-g],[data-m]");if(!t||e.button||e.target.closest("[data-out]"))return;stop();d={t,gr:!!e.target.closest(".bwgr"),x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,p:e.pointerId}});
  grid.addEventListener("pointermove",e=>{if(!d||e.pointerId!==d.p)return;d.x=e.clientX;d.y=e.clientY;
    if(!d.g){const dx=Math.abs(d.x-d.x0),dy=Math.abs(d.y-d.y0);if(e.pointerType==="mouse"||d.gr?dx+dy<8:dx<8||dx<dy)return;const r=d.t.getBoundingClientRect();d.g=d.t.cloneNode(true);d.g.className="bwghost card";d.g.style.width=r.width+"px";document.body.appendChild(d.g);d.ox=d.x0-r.left;d.oy=d.y0-r.top;if(d.t.dataset.m)d.t.classList.add("lift");buzz("hold");try{d.t.setPointerCapture(d.p)}catch(_){}}
    d.g.style.transform="translate("+(d.x-d.ox)+"px,"+(d.y-d.oy)+"px) scale(1.04)";const o=over();if(o!==bowl.classList.contains("over")){bowl.classList.toggle("over",o);if(o)buzz("step")}});
  grid.addEventListener("touchmove",e=>{if(d&&d.g&&e.cancelable)e.preventDefault()},{passive:false});grid.addEventListener("pointercancel",stop);
  grid.addEventListener("pointerup",()=>{if(!d)return;if(!d.g){d=null;return}const t=d.t,o=over(),from=copyOf(d.g);stop();fsEatClick();if(t.dataset.m){if(!o)out(t.dataset.m)}else if(o)put(of(t),from)});
  const type=e=>{if(e.isComposing)return;const c=nameCap(inp.value,wide(inp.placeholder));if(c!==inp.value)inp.value=c;name=c;lit()};inp.addEventListener("input",type);inp.addEventListener("compositionend",type);inp.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing)inp.blur()});
  S.m.addEventListener("click",e=>{const c=k=>e.target.closest("["+k+"]");let b;
    if((b=c("data-part"))){const p=b.dataset.part,y=b.getBoundingClientRect().top;open=open===p?"":p;paintLib();lib.scrollTop+=lib.querySelector('[data-part="'+p+'"]').getBoundingClientRect().top-y;SFX.tap();return}
    if((b=c("data-out"))){out(b.closest("[data-m]").dataset.m);return}
    if((b=c("data-t")||c("data-g"))){put(of(b),copyOf(b));return}
    if((b=c("data-c"))){name=b.dataset.c;inp.value=name;lit();SFX.tap();return}
    if((b=c("data-un"))){const n=mvUnmerge(+b.dataset.un);B=[];name=null;load();open=list().length?"was":sug.length?"sug":"own";paint();SFX.off();if(n)toast(T("有 "+n+" 天在合并后改过，留在合并后的动作里","Days changed since the merge stay as they are: "+n));return}
    if(c("data-go")){const p=plan();if(!p)return;const {K,n,from}=p,far=own.concat(Object.keys(MOVE_OF).map(libMove)).find(m=>m.id!==K.id&&!inB(m.id)&&nm(m)===n);
      if(far){toast(T("已经有一个「"+n+"」了，把它也放进碗里","There is already a "+n+": put it in the bowl too"));buzz("no");return}
      mvMerge(from.map(m=>[m.id,m.aka||m.zh,m.aka||m.en,m.n||0]),K,n===own0(K)?"":n);B=[];name=null;load();open=sug.length?"sug":"was";paint();okTick()}});
  paint()}
p1Reg("merge",openMerge);
})();
