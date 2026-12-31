/* Asks COROS what js/corosmap.js says to ask, and reads the reply the way it says. corosAsk(kind, vars) → the rows
   ([{date, …}]; one row without a date for kinds with no days). The App reads the web copy of the map a few seconds after it opens, when it comes
   back after an hour, and when a question fails (then asks once more); it is kept in localStorage (tracktor-p1-cmap)
   and used while its n is higher than the built-in one's. A copy that isn't whole is thrown away. */
(function(){
const KEY="tracktor-p1-cmap",URL_="https://vincent0923.github.io/Track-TOR/js/corosmap.js",AGAIN=36e5;
const native=()=>!!(window.Capacitor&&typeof Capacitor.isNativePlatform==="function"&&Capacitor.isNativePlatform());
const built=window.COROS_BUILT;
function good(m){try{return !!m&&m.schema===built.schema&&m.n>0&&Object.keys(built.q).every(k=>Array.isArray(m.q[k])&&m.q[k].length&&m.q[k].every(w=>
  typeof w.tool==="string"&&w.get&&(!w.need||w.get[w.need])&&[w.cut,w.drop,w.day,...Object.values(w.get).map(g=>g.re)].every(r=>r==null||new RegExp(r))&&Object.values(w.get).every(g=>typeof g.re==="string")))}catch(e){return false}}
let map=built;try{const k=JSON.parse(localStorage.getItem(KEY)||"null");if(k&&k.n>built.n&&good(k))map=k}catch(e){}
let last=0,busy=null;
/* true when a newer map came in */
function check(){if(busy)return busy;if(!native()||navigator.onLine===false)return Promise.resolve(false);last=Date.now();
  return busy=(async()=>{try{const r=await fetch(URL_+"?t="+Date.now(),{cache:"no-store",signal:AbortSignal.timeout(8e3)});if(!r.ok)return false;
    const t=await r.text(),a=t.indexOf("{"),b=t.lastIndexOf("}"),d=JSON.parse(t.slice(a,b+1));
    if(!good(d)||d.n<=map.n)return false;
    map=d;try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}return true}
  catch(e){return false}finally{busy=null}})()}
function value(g,part){const m=new RegExp(g.re,"i").exec(part);if(!m)return null;if(g.as==="text")return m[1];
  const v=g.as==="hm"?+((+(m[1]||0))+(+m[2])/60).toFixed(2):+m[1].replace(/,/g,"");
  if(!Number.isFinite(v)||g.min!=null&&v<g.min||g.max!=null&&v>g.max)return null;return g.as==="int"?Math.round(v):v}
/* the reply may come JSON-encoded, with literal "\n" for line breaks */
function read(w,text){let t=String(text).replace(/\\n/g,"\n");if(w.cut){const i=t.search(new RegExp(w.cut,"i"));if(i>0)t=t.slice(0,i)}
  if(w.drop)t=t.replace(new RegExp(w.drop,"ig"),"");
  const row=(part,date)=>{const r=date?{date}:{};for(const k in w.get)r[k]=value(w.get[k],part);return w.need&&r[w.need]==null?null:r};
  if(!w.day)return [row(t)].filter(Boolean);
  const hits=[],re=new RegExp(w.day,"ig"),seen=new Set(),out=[];let m;while((m=re.exec(t))){if(!m[0]){re.lastIndex++;continue}hits.push({i:m.index,d:m[1]+"-"+m[2]+"-"+m[3]})}
  hits.forEach((h,k)=>{const r=row(t.slice(h.i,k+1<hits.length?hits[k+1].i:t.length),h.d);if(!r||!w.many&&seen.has(h.d))return;seen.add(h.d);out.push(r)});
  return w.many?out:out.sort((a,b)=>a.date<b.date?-1:1)}
/* the last thing that went wrong with each kind (tracktor-p1-cerr), for the mail to the developer: COROS's own words, with anything
   like an address, an account number or a token taken out */
const ERR="tracktor-p1-cerr",errs=()=>{try{return JSON.parse(localStorage.getItem(ERR)||"{}")||{}}catch(e){return {}}};
const scrub=s=>String(s||"").replace(/\S+@\S+/g,"…").replace(/\d{6,}/g,"…").replace(/\S{25,}/g,"…").replace(/\s+/g," ").trim().slice(0,200);
function note(kind,t){const l=errs();if(t?l[kind]===t:!l[kind])return;if(t)l[kind]=t;else delete l[kind];try{localStorage.setItem(ERR,JSON.stringify(l))}catch(e){}}
async function ask(kind,vars){let err=null;
  for(const w of map.q[kind]){const args={};for(const k in w.args){const v=w.args[k];args[k]=typeof v==="string"&&v[0]==="$"?vars[v.slice(1)]:v}
    try{const rows=read(w,toText(await mcp.callTool("COROS",w.tool,args)));err=null;if(rows.length){note(kind,"");return rows}}
    catch(e){if(!e||e.code!=="mcp_error")throw e;err=e}}
  if(err)throw err;return []}
/* backfill reaches back to where nothing was recorded: an empty reply there is no fault */
const wrong=(kind,vars,err)=>{if(err)note(kind,scrub(err.message)||"error");else if(!vars.old)note(kind,"empty")};
window.corosAsk=async(kind,vars)=>{vars=vars||{};
  const go=async()=>{try{return [await ask(kind,vars),null]}catch(e){if(!e||e.code!=="mcp_error")throw e;return [[],e]}};
  let [rows,err]=await go();if(!rows.length&&Date.now()-last>6e5&&await check())[rows,err]=await go();
  if(!rows.length)wrong(kind,vars,err);if(err)throw err;return rows};
window.corosMap={check,good,read,get:()=>map};
setTimeout(check,5e3);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&Date.now()-last>AGAIN)check()});

/* one kind of number stopped coming while the others go on (COROS changed something, or it can't be read any more): a letter,
   once for each stop. Nights not worn stop sleep, HRV and resting HR together, which is no fault, so those three are
   only held against each other. bad: the kinds this sync asked for in vain */
const NM={sleep:["睡眠","Sleep"],hrv:["HRV","HRV"],rhr:["静息心率","Resting HR"],active:["活动热量","Active calories"]},NIGHT=["sleep","hrv","rhr"];
const lastOf=k=>{const s=series(k);return s.length?s[s.length-1]:null};
window.corosStall=bad=>{if(typeof inboxAdd!=="function")return;const t=dnum(today()),ago=k=>{const l=lastOf(k);return l?t-l.x:1e9};
  for(const k in NM){if(k!=="active"&&!syncOn(k))continue;const l=lastOf(k),g=ago(k);if(!l||g>59)continue;
    if(g>=4&&NIGHT.some(p=>p!==k&&ago(p)<=1)||bad&&bad[k]&&g>=2)inboxAdd({id:"cstop:"+k+":"+l.date,k:"cstop",w:k,d:l.date})}};
window.INBOX_KINDS=window.INBOX_KINDS||{};
/* "Tell the developer": the user's own mail app opens with everything written, and they send it. What stopped and since when,
   COROS's error, the App and the phone; no health figures, no account, no token */
const KIND={sleep:"sleep",hrv:"hrv",rhr:"rhr",active:"daily"};
function report(k){const e=errs(),v=($("#ver")||{}).textContent||"",ua=(/\(([^)]*)\)/.exec(navigator.userAgent)||[])[1]||"",L=[];
  if(k)L.push(T(NM[k][0]+"没有同步进来",NM[k][1]+" stopped syncing"),"");
  for(const x of k?[k]:Object.keys(NM)){const l=lastOf(x),er=e[KIND[x]];
    L.push(T(...NM[x])+T("：最后一次 ",": last on ")+(l?l.date:T("没有","none"))+(er?T("；高驰返回 ","; COROS said ")+(er==="empty"?T("读不出数","nothing readable"):er):""))}
  L.push("",v+" · "+T("读法 ","map ")+map.n,ua.replace(/;?\s*wv\b/,"").replace(/^Linux;\s*/,""));
  return {to:map.mail||"",subject:T("薄g 同步问题","bG sync problem")+(k?T("："+NM[k][0],": "+NM[k][1]):""),body:L.join("\n")}}
async function tell(k){const r=report(k),N=IN_APP&&window.Capacitor.Plugins.BgNative;SFX.tap();
  try{if(N)await N.mail(r);else location.href="mailto:"+r.to+"?subject="+encodeURIComponent(r.subject)+"&body="+encodeURIComponent(r.body)}
  catch(e){if(await clipCopy([r.to,r.subject,"",r.body].join("\n").trim()))toast(T("没找到邮件 App，内容已复制","No mail app found; the text is copied"))}}
window.corosTellRow=k=>'<div class="setlist u-mt12"><button class="opt" type="button" data-ctell="'+(k||"")+'">'+INBOX_ICON+'<span class="sp">'+T("告诉开发者","Tell the developer")+'</span>'+ICON.right+'</button></div>';
window.corosReport=report;
const nm=m=>T(...(NM[m.w]||["",""]));
window.INBOX_KINDS.cstop={icon:()=>ICON.sync,title:m=>T(nm(m)+"没有同步进来",nm(m)+" stopped syncing"),preview:m=>T("最后一次是 "+dayLabel(m.d),"Last came in: "+dayLabel(m.d)),
  body:m=>'<p>'+T("最后一次收到"+nm(m)+"是 "+dayLabel(m.d)+"。多半是高驰改了读取的方式，不是你的问题。以前的记录都在；修好以后，同步时会把缺的天补上。",
      "The last "+nm(m)+" came in on "+dayLabel(m.d)+". Most likely COROS changed how it is read; it's nothing you did. Your records are safe, and once it's fixed a sync fills in the missing days.")+'</p>'
    +(IN_APP&&!(typeof hcOn==="function"&&hcOn())?'<div class="setlist"><button class="opt" type="button" data-cstophc>'+BRAND.hc+'<span class="sp">'+T("先用 Health Connect 补上","Fill in from Health Connect")+'</span>'+ICON.right+'</button></div>':'')+corosTellRow(m.w)};
document.addEventListener("click",e=>{const c=e.target.closest&&e.target.closest("[data-ctell]");if(c){tell(c.dataset.ctell);return}
  if(e.target.closest&&e.target.closest("[data-cstophc]"))p1Open("hc")});
})();
