/* 薄g · the archive: everything the app keeps, as one CSV a spreadsheet opens (Excel, Numbers, Google Sheets).
   One row per thing: date, type, item, value, unit, note, then a key. The first six columns are for people: every
   set of every session, each food with its calories, each body number with its unit. The key column is what brings
   it all back: a code (which session and set, which body number…) and, for things with more inside them, the whole
   record as JSON after a space. The archive is the backup too: it turns into the same object as the old progress
   file (pack() in js/backupcore.js) and is read back through unpack(). Simple numbers edited in a spreadsheet (a set,
   a weight, a food's calories) are taken as edited.
   Keys: bg (archive version) · s:<session> {n} (done, date, note) · s:<session>:<move>:<set> · p:<session> [moves,
   feel] · x:<session>:<i> (extra practice item) · dx:<date> · m:<column> · f (a food) · fd (the rest of a food day)
   · g (settings) · su (food table link) · k:<name> (anything newer, kept whole) */
const ARCH_V=1;
const ARCH_METRIC={pullups:["引体向上","Pull-ups","个","reps"],weight:["体重","Weight","kg","kg"],waist:["腰围","Waist","cm","cm"],
  sleep:["睡眠评分","Sleep score","分","pts"],sleepH:["睡眠时长","Sleep","小时","h"],weightC:["体重（同步）","Weight (synced)","kg","kg"],
  hrv:["HRV","HRV","ms","ms"],rhr:["静息心率","Resting HR","次/分","bpm"],active:["活动热量","Active calories","kcal","kcal"],
  steps:["步数","Steps","步","steps"],ex:["运动热量","Workout calories","kcal","kcal"],exP:["功率计骑行热量","Power-meter ride calories","kcal","kcal"],
  exL:["低强度运动热量","Easy workout calories","kcal","kcal"],gm:["主项（手记）","Main lift (logged)","",""],sv:["Strava 运动","Strava workouts","kcal","kcal"]};
const archCell=v=>{const s=v==null?"":String(v);return /[",\r\n]|^\s|\s$/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
const archD6=t=>t?"20"+t.slice(0,2)+"-"+t.slice(2,4)+"-"+t.slice(4,6):"";
const archSid=k=>KEY_KIND[k[0]]+"-"+pad(+k.slice(1));
function archiveCsv(){const j=pack(),rows=[],put=(d,ty,it,v,u,n,k)=>rows.push([d,ty,it,v,u,n,k]);
  const TR=T("训练","Training"),EX=T("加练","Extra"),BD=T("身体","Body"),FD=T("饮食","Food"),ST=T("设定","Settings");
  put(today(),"薄g",T("存档","Archive"),ARCH_V,"","","bg");
  Object.entries(j.s||{}).forEach(([k,v])=>{const sid=archSid(k),p=BYID[sid],pe=j.pe&&j.pe[k],ex=(pe?pe[0]:baseEx(sid))||[],d=archD6(v[1]);
    put(d,TR,p?LAB(p):k,v[0],"",v[2]||"","s:"+k+" "+JSON.stringify({n:(v[3]||[]).length}));
    if(pe)put(d,T("训练计划","Plan"),ex.map(e=>N(e)).join(" · "),"","","","p:"+k+" "+JSON.stringify(pe));
    (v[3]||[]).forEach((a,ei)=>{if(!Array.isArray(a))return;const e=ex[ei]||{};
      a.forEach((n,si)=>put(d,TR,e.name?N(e):"#"+(ei+1),n<0?-n-1:n,e.unit?U(e.unit):"",n<0?"":"✓","s:"+k+":"+ei+":"+si))});
    (v[4]||[]).forEach((it,i)=>put(d,EX,typeof p1XName==="function"?p1XName(it):it.name||it.id,(it.sets||[]).filter(x=>x.d).map(x=>x.v).join("·"),"","","x:"+k+":"+i+" "+JSON.stringify(it)))});
  Object.entries(j.dx||{}).forEach(([d,v])=>{const noted=Array.isArray(v)&&v.length===2&&typeof v[1]==="string"&&Array.isArray(v[0]),xs=noted?v[0]:v;
    put(d,EX,xs.map(it=>typeof p1XName==="function"?p1XName(it):it.name||it.id).join(" · "),"","",noted?v[1]:"","dx:"+d+" "+JSON.stringify(v))});
  (j.m||[]).forEach(r=>{const d=archD6(r[0]);MK.forEach((c,i)=>{const v=r[i+1];if(v==null)return;const L=ARCH_METRIC[c]||[c,c,"",""];
    if(typeof v==="number")put(d,BD,T(L[0],L[1]),v,T(L[2],L[3]),"","m:"+c);
    else put(d,BD,T(L[0],L[1]),c==="sv"&&v&&typeof v==="object"?(+v.k||0):"",T(L[2],L[3]),"","m:"+c+" "+JSON.stringify(v))})});
  Object.entries(j.d||{}).forEach(([d,day])=>{if(!day||typeof day!=="object")return;const rest=Object.assign({},day);delete rest.items;
    (day.items||[]).forEach(f=>put(d,FD,f.name||"",f.kcal,"kcal",[["蛋白质","Protein",f.p],["碳水","Carbs",f.c],["脂肪","Fat",f.f]].filter(x=>x[2]!=null&&x[2]!=="").map(x=>T(x[0],x[1])+" "+x[2]+"g").join(" · "),"f "+JSON.stringify(f)));
    put(d,FD,T("当天","The day"),"","",rest.note||"","fd "+JSON.stringify(rest))});
  put("",ST,T("设定","Settings"),"","","","g "+JSON.stringify(j.g||{}));
  if(j.su)put("",ST,T("饮食表格","Food table"),j.su,"","","su");
  Object.keys(j).forEach(k=>{if(!["v","s","m","g","d","dx","pe","su"].includes(k))put("","",k,"","","","k:"+k+" "+JSON.stringify(j[k]))});
  const head=[T("日期","Date"),T("类别","Type"),T("项目","Item"),T("数值","Value"),T("单位","Unit"),T("备注","Note"),T("键","Key")];
  return "﻿"+[head].concat(rows).map(r=>r.map(archCell).join(",")).join("\r\n")+"\r\n"}
/* RFC 4180: quoted cells may hold commas, quotes ("") and line breaks */
function archRows(text){const out=[];let row=[],cell="",q=false;text=text.replace(/^﻿/,"");
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c;continue}
    if(c==='"')q=true;else if(c===","){row.push(cell);cell=""}else if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;row.push(cell);out.push(row);row=[];cell=""}else cell+=c}
  if(cell||row.length){row.push(cell);out.push(row)}return out}
/* the archive, not some other CSV: its header ends in the key column */
function isArchive(text){const l=text.replace(/^﻿/,"").split(/\r?\n/,1)[0]||"";return /,(键|鍵|Key)\s*$/i.test(l)}
/* a spreadsheet may have rewritten 2026-12-08 as 2026/12/8 */
const archDate=s=>{const m=/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(String(s||"").trim());return m?m[1]+"-"+pad(+m[2])+"-"+pad(+m[3]):""};
const archNum=s=>{const t=String(s==null?"":s).trim();return t!==""&&isFinite(+t)?+t:null};
function csvToPack(text){const j={v:4,s:{},m:[],g:null,d:{},dx:{},pe:{}},M={},S=j.s;let ok=false;
  const row6=d=>d?d.replace(/-/g,"").slice(2):"";
  archRows(text).slice(1).forEach(r=>{const [d0,,it,val,,note,key0]=r,key=String(key0||"").trim();if(!key)return;
    const sp=key.indexOf(" "),code=sp<0?key:key.slice(0,sp),js=sp<0?null:key.slice(sp+1),o=js?JSON.parse(js):null,d=archDate(d0),c=code.split(":");
    if(code==="bg"){ok=true;return}
    if(c[0]==="s"&&c.length===2){const v=S[c[1]]||(S[c[1]]=[0,"","",[]]);v[0]=archNum(val)?1:0;v[1]=row6(d);v[2]=note||"";if(o&&o.n>v[3].length)for(let i=v[3].length;i<o.n;i++)v[3][i]=0;return}
    if(c[0]==="s"&&c.length===4){const v=S[c[1]]||(S[c[1]]=[0,"","",[]]),ei=+c[2],si=+c[3],n=archNum(val)||0;
      for(let i=v[3].length;i<=ei;i++)v[3][i]=0;if(!Array.isArray(v[3][ei]))v[3][ei]=[];v[3][ei][si]=String(note||"").trim()?n:-n-1;return}
    if(c[0]==="p"){j.pe[c[1]]=o;return}
    if(c[0]==="x"){const v=S[c[1]]||(S[c[1]]=[0,"","",[]]);(v[4]||(v[4]=[]))[+c[2]]=o;return}
    if(c[0]==="dx"){j.dx[c.slice(1).join(":")]=o;return}
    if(c[0]==="m"){const k=MK.indexOf(c[1]);if(k<0||!d)return;const v=o!=null?o:archNum(val);if(v==null)return;(M[d]||(M[d]={}))[c[1]]=v;return}
    if(code==="f"&&d){const f=Object.assign({},o);if(it!=null&&it!==f.name)f.name=it;const k=archNum(val);if(k!=null)f.kcal=k;
      const day=j.d[d]||(j.d[d]={});(day.items||(day.items=[])).push(f);return}
    if(code==="fd"&&d){j.d[d]=Object.assign(o||{},j.d[d]||{});return}
    if(code==="g"){j.g=o;return}
    if(code==="su"){j.su=String(val||"");return}
    if(c[0]==="k"){j[c.slice(1).join(":")]=o}});
  if(!ok)throw new Error("bad");
  j.m=Object.keys(M).sort().map(d=>{const r=[row6(d)].concat(MK.map(k=>M[d][k]??null));while(r.length>1&&r[r.length-1]==null)r.pop();return r});
  if(!j.g)delete j.g;if(!j.su)delete j.su;return j}
function archiveName(){const d=new Date();return T("薄g存档","bG-archive")+"-"+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+"-"+pad(d.getHours())+pad(d.getMinutes())+".csv"}
