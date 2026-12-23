/* ---------- backup: the pieces of the progress object (pack / unpack) that the archive CSV (js/archive.js) is made from; older progress files ("PP2z:" + base64(deflate(json))) are still read ---------- */
/* metric columns in a backup row, in this order; new columns are only ever appended */
const MK=["pullups","weight","waist","sleep","sleepH","weightC","hrv","rhr","active","steps","ex","exP","exL","gm","sv"];   /* gm (v1.46a): hand-logged main exercise other than pull-ups, {id: value}; sv (v1.91a): Strava workouts {k, p, l} */
/* session keys in S: u = push, l = pull, t = the third training day (added in v1.41a), v and w the fourth and fifth, f free training
   (added in v2.26a). New letters are only ever added */
const KIND_KEY={push:"u",pull:"l",third:"t",fourth:"v",fifth:"w",free:"f"},KEY_KIND=Object.fromEntries(Object.entries(KIND_KEY).map(([k,v])=>[v,k]));
function pristine(p,doc){if(doc.done||doc.note||doc.date||(doc.xs&&doc.xs.length))return false;return p.ex.every(e=>{const a=doc.sets&&doc.sets[e.id];return !a||(a.length===e.sets&&a.every(x=>!x.d&&+x.v===e.target))})}
function pack(){
  const S={};
  Object.entries(state.sessions).forEach(([sid,doc])=>{const p=BYID[sid];if(!p||!doc||pristine(p,doc))return;
    S[KIND_KEY[p.kind]+p.day]=[doc.done?1:0,doc.date?doc.date.replace(/-/g,"").slice(2):"",doc.note||"",
      (doc.ex||baseEx(sid)||p.ex).map(e=>{const a=doc.sets&&doc.sets[e.id];return a?a.map(x=>x.d?(+x.v||0):-(+x.v||0)-1):0})].concat(doc.xs&&doc.xs.length?[doc.xs]:[])});
  const M=Object.values(state.metrics).filter(m=>m.date).sort((x,y)=>x.date<y.date?-1:1).map(m=>{
    const r=[m.date.replace(/-/g,"").slice(2)].concat(MK.map(k=>m[k]??null));while(r.length>1&&r[r.length-1]==null)r.pop();return r});
  /* the food table's link comes along (added in v1.44a); the COROS sign-in no longer does (files before v1.44a carried it as tk) */
  let su = ""; try{ su = localStorage.getItem(SHEET_URL_K) || ""; }catch(e){}
  /* extra practice on days without a session: {date: [items]} */
  /* {date: items} or, when the day has a note, {date: [items, note]} */
  const DX={};Object.entries(state.dayx||{}).forEach(([d,doc])=>{if(!doc)return;
    const xs=doc.xs&&doc.xs.some(it=>it.sets.some(x=>x.d))?doc.xs:null, n=(doc.note||"").trim()?doc.note:"";
    if(n)DX[d]=[xs||[],n];else if(xs)DX[d]=xs});
  /* engine-planned sessions: their own exercises and how each felt, keyed like S (added in v1.37a; older files have none) */
  const PE={};Object.entries(state.sessions).forEach(([sid,doc])=>{const p=BYID[sid];if(!p||!doc||!doc.ex)return;const k=KIND_KEY[p.kind]+p.day;if(S[k])PE[k]=[doc.ex,doc.feel||null].concat(doc.lite?[doc.lite]:[])});   /* pe[2] (v2.21a): the day a lighter session was chosen (doc.lite) */
  const out={v:4,s:S,m:M,g:state.settings,d:state.diet,dx:DX,pe:PE};if(su)out.su=su;return out;
}
function unpack(j){
  const sessions={},metrics={};const d6=t=>t?"20"+t.slice(0,2)+"-"+t.slice(2,4)+"-"+t.slice(4,6):null;
  const kid=k=>KEY_KIND[k[0]]+"-"+pad(+k.slice(1));
  /* each session's numbers are in the order of the exercises it was done with: its own (pe) if the engine planned it,
     otherwise the fixed programme's day. Never what this phone has planned for that day, which can differ. */
  Object.entries(j.s||{}).forEach(([k,v])=>{const sid=kid(k);const pe0=j.pe&&j.pe[k],ex=pe0?pe0[0]:baseEx(sid);if(!ex)return;
    const doc={sid,done:!!v[0],date:d6(v[1]),note:v[2]||"",sets:{}};
    ex.forEach((e,i)=>{const a=v[3]&&v[3][i];doc.sets[e.id]=Array.isArray(a)?a.map(n=>n<0?{v:-n-1,d:false}:{v:n,d:true}):Array.from({length:e.sets},()=>({v:e.target,d:false}))});
    if(!doc.note)delete doc.note;if(v[4])doc.xs=v[4];
    const pe=j.pe&&j.pe[k];if(pe){doc.ex=pe[0];if(pe[1])doc.feel=pe[1];if(pe[2])doc.lite=pe[2]}
    sessions[sid]=doc});
  (j.m||[]).forEach(r=>{const date=d6(r[0]);const m={date};MK.forEach((k,i)=>{if(r[i+1]!=null)m[k]=r[i+1]});metrics[date]=m});
  /* v4 keeps diet days directly; v3 had a separate ledger {days, coros, weights} */
  let diet=null;
  if((j.v||0)>=4)diet=j.d||{};else if(j.d){diet={};mergeLegacyDiet(metrics,diet,j.d)}
  const dayx=j.dx?Object.fromEntries(Object.entries(j.dx).map(([d,v])=>{
    const noted=Array.isArray(v)&&v.length===2&&typeof v[1]==="string"&&Array.isArray(v[0]);
    const doc={date:d,xs:noted?(v[0].length?v[0]:null):v};if(noted)doc.note=v[1];return [d,doc]})):null;
  return {sessions,metrics,diet,settings:j.g?Object.assign({},GDEF,j.g):null,extras:j.x||null,dayx,su:typeof j.su==="string"?j.su:"",part:Array.isArray(j.part)?j.part:null};
}
const b64d=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
/* the archive CSV (js/archive.js) or an older progress file ("PP2z:"/"PP2:"; still read, no longer written) */
async function decodeBackup(text){
  if(typeof archFromMd==="function"){const c=archFromMd(text);if(c)text=c}
  if(typeof isArchive==="function"&&isArchive(text))return unpack(csvToPack(text));
  text=text.trim().replace(/\s+/g,"");
  if(text.startsWith("PP2z:")){const st=new Blob([b64d(text.slice(5))]).stream().pipeThrough(new DecompressionStream("deflate-raw"));return unpack(JSON.parse(await new Response(st).text()))}
  if(text.startsWith("PP2:"))return unpack(JSON.parse(text.slice(4)));
  const j=JSON.parse(text); if(j&&j.app==="pushpull")return {sessions:j.sessions||{},metrics:j.metrics||{}};
  throw new Error("bad");
}

/* ---------- 每 5 日自动提醒备份进度（防浏览器清缓存丢数据） ---------- */
const BK_REMIND_K = LS + "-lastbackup";
function lastBackupTs(){ try{ return parseInt(localStorage.getItem(BK_REMIND_K)||"0",10)||0; }catch(e){ return 0; } }
function markBackedUp(){ try{ localStorage.setItem(BK_REMIND_K, String(Date.now())); }catch(e){} }
function backupRemindDue(){
  const t = lastBackupTs();
  if(!t){ markBackedUp(); return false; }   /* 第一次打开：从现在起算 5 日，不一上来就提醒 */
  const days = (Date.now() - t) / 864e5;
  return days >= 5;
}
