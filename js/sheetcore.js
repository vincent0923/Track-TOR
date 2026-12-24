/* ---------- diet data source: an online table (shared by both pages) ----------
   The user pastes the table's ordinary share link (shared so anyone with the link can view).
   Columns date,item,p,f,c,veg,kcal, one food per row.
   Days found in the sheet replace the local diet for those dates; other dates, and every
   non-diet record (weight, waist, heart rate, training), are left alone. */
const SHEET_URL_K = "dietSheetUrl", SHEET_STATUS_K = LS + "-sheet-status";

/* RFC 4180: quoted fields may hold the delimiter, line breaks and doubled quotes ("").
   The delimiter is guessed from the first line: comma, tab or semicolon. */
function parseCsv(text){
  const rows = []; let row = [], field = "", q = false, i = 0;
  text = String(text).replace(/^\uFEFF/, "");
  const first = text.split(/\r?\n/, 1)[0];
  const D = first.includes("\t") ? "\t" : /^\s*\|/.test(first) || /\|.*\|/.test(first) ? "|" : /｜/.test(first) ? "｜" : (first.split(";").length > first.split(",").length ? ";" : ",");
  while(i < text.length){
    const ch = text[i];
    if(q){
      if(ch === '"'){ if(text[i+1] === '"'){ field += '"'; i += 2; continue; } q = false; i++; continue; }
      field += ch; i++; continue;
    }
    if(ch === '"' && field === ""){ q = true; i++; continue; }
    if(ch === D){ row.push(field); field = ""; i++; continue; }
    if(ch === "\r" || ch === "\n"){
      row.push(field); rows.push(row); row = []; field = "";
      i += (ch === "\r" && text[i+1] === "\n") ? 2 : 1; continue;
    }
    field += ch; i++;
  }
  if(field !== "" || row.length){ row.push(field); rows.push(row); }
  return rows;
}

/* ---------- tolerant reading: the sheet is written by people and AIs, so accept their variations ---------- */
/* full-width digits and punctuation → ASCII */
function halfWidth(s){ return String(s==null?"":s).replace(/[！-～]/g, c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/　/g," "); }
/* any common way of writing a date → YYYY-MM-DD; a missing year means the most recent such date */
function sheetDate(s){
  s = halfWidth(s).trim(); let m;
  const ymd = (y,mo,d)=>(mo>=1&&mo<=12&&d>=1&&d<=31) ? y+"-"+pad(mo)+"-"+pad(d) : null;
  if((m = /^(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})/.exec(s))) return ymd(+m[1],+m[2],+m[3]);
  if((m = /^(\d{1,2})[/.](\d{1,2})[/.](\d{4})/.exec(s))){            /* D/M/YYYY, or M/D/YYYY when the 2nd part can't be a month */
    const a = +m[1], b = +m[2], [d, mo] = b > 12 ? [b, a] : [a, b];
    return ymd(+m[3], mo, d);
  }
  if((m = /^(\d{1,2})\s*[月/.-]\s*(\d{1,2})\s*日?$/.exec(s))){       /* 11月3日, 11/3 */
    const t = new Date(), y = t.getFullYear(), d = ymd(y, +m[1], +m[2]);
    return d && d > ymdAdd(today(), 1) ? ymd(y-1, +m[1], +m[2]) : d;
  }
  if(/^\d{5}(\.\d+)?$/.test(s) && +s > 36000 && +s < 73000){          /* spreadsheet day number (days since 1899-12-30) */
    const t = new Date(Date.UTC(1899, 11, 30) + Math.floor(+s) * 864e5);
    return t.getUTCFullYear()+"-"+pad(t.getUTCMonth()+1)+"-"+pad(t.getUTCDate());
  }
  return null;
}
/* the first number in the cell: "80g", "约 80", "1,234 kcal", "８０" all work; nothing → 0 */
function sheetNum(s){
  s = halfWidth(s).replace(/(\d),(?=\d{3}(\D|$))/g, "$1");
  const m = /-?\d+(\.\d+)?/.exec(s); return m ? parseFloat(m[0]) : 0;
}
/* header names in Chinese or English, any order, with or without units */
const SHEET_ALIASES = {
  date: ["date","day","日期","日子","时间"],
  item: ["item","food","name","食物","食品","名称","内容","吃了什么","餐食"],
  p:    ["p","protein","蛋白质","蛋白"],
  f:    ["f","fat","脂肪"],
  c:    ["c","carb","carbs","carbohydrate","carbohydrates","碳水","碳水化合物"],
  veg:  ["veg","veggie","veggies","vegetable","vegetables","蔬菜"],
  kcal: ["kcal","cal","calorie","calories","energy","热量","卡路里","千卡","能量"]
};
function headKey(cell){
  const s = halfWidth(cell).toLowerCase().replace(/[(（\[【].*?[)）\]】]/g, "").replace(/[\s:：_\-*#|]/g, "");
  if(!s) return null;
  const bare = s.replace(/(克|千卡|大卡|kcal|g)$/, "");         /* "蛋白质g", "热量kcal"; "kcal" and "veg" stay themselves */
  for(const t of [s, bare]) for(const [k, list] of Object.entries(SHEET_ALIASES)) if(t && list.includes(t)) return k;
  for(const [k, list] of Object.entries(SHEET_ALIASES)) if(list.some(a=>/[^\x00-\x7f]/.test(a) && s.startsWith(a))) return k;
  return null;
}
/* a header row needs a date column and either a food or a calorie column */
function headerMap(row){
  const idx = {};
  (row||[]).forEach((c,i)=>{ const k = headKey(c); if(k && idx[k] == null) idx[k] = i; });
  return idx.date != null && (idx.item != null || idx.kcal != null) ? idx : null;
}
const TOTAL_ROW = /^(当日合计|今日合计|合计|总计|小计|共计|汇总|total|subtotal|sum)(?=$|[\s:：(（,，])/i;
const NOTE_ROW = /^(备注|说明|注|notes?|remarks?)\s*[:：]\s*/i;
/* rows → { days: {date: [items]}, notes: {date: text}, rows: n }
   A total row is skipped when the day also has itemised rows (it would count the day twice); when it is the only
   food row of its day (a day filled in afterwards as one total) it is that day's record. A row that starts with
   "备注：" / "Note:" and carries no numbers is the day's note, not a food. */
function sheetDays(rows){
  rows = (rows||[]).map(r=>(r||[]).map(x=>x==null?"":String(x)));
  let idx = null, start = 0;
  for(let r = 0; r < Math.min(rows.length, 30); r++){ const h = headerMap(rows[r]); if(h){ idx = h; start = r + 1; break; } }
  if(!idx){
    /* no header: the default column order, if the rows clearly look like it */
    const full = rows.filter(r=>r.length >= 3 && r.some(x=>x.trim()));
    if(!full.length || full.filter(r=>sheetDate(r[0])).length < full.length * 0.6) return { days:{}, rows:0 };
    idx = {date:0,item:1,p:2,f:3,c:4,veg:5,kcal:6};
  }
  const days = {}, totals = {}, notes = {}; let n = 0, lastDate = null;
  for(let r = start; r < rows.length; r++){
    const row = rows[r], get = k => idx[k] != null ? (row[idx[k]] || "") : "";
    const rawDate = get("date").trim(), name = get("item").trim();
    const date = rawDate ? sheetDate(rawDate) : lastDate;     /* a blank date continues the day above */
    if(!date){ if(rawDate) lastDate = null; continue; }
    lastDate = date;
    const it = { name, p: sheetNum(get("p")), f: sheetNum(get("f")), c: sheetNum(get("c")), veg: sheetNum(get("veg")), kcal: sheetNum(get("kcal")) };
    if(!it.kcal && (it.p || it.f || it.c)) it.kcal = Math.round(it.p*4 + it.f*9 + it.c*4);
    if(NOTE_ROW.test(name) && !it.kcal && !it.veg){ const t = name.replace(NOTE_ROW, "").trim(); if(t) notes[date] = notes[date] ? notes[date] + " " + t : t; continue; }
    if(TOTAL_ROW.test(name)){ if(it.kcal) (totals[date] = totals[date] || []).push(it); continue; }
    if(!name && !it.kcal && !it.veg) continue;
    (days[date] = days[date] || []).push(it);
    n++;
  }
  for(const [date, list] of Object.entries(totals)){
    if((days[date] || []).some(it=>it.kcal)) continue;          /* itemised: the total would double it */
    days[date] = (days[date] || []).concat(list[list.length - 1]); n++;
  }
  for(const date of Object.keys(notes)) if(!days[date]) delete notes[date];
  return { days, notes, rows: n };
}

/* three ways food gets in, one day's list: the table (src "sheet"), an AI photo (src "ai") and typing (no src). A pull
   replaces only the table's own rows of the pulled dates; what was typed or photographed in the app stays. Priority:
   the user's own edits > what was added in the app > the table:
   - a table row the user changed in the app becomes theirs (src dropped, its table signature kept in sk), and that
     row is not brought in again; a table row deleted in the app goes into the day's skip list, and stays out
   - a table row that is already in the day (same food, about the same calories, typed or photographed) isn't added
     twice
   A manual burn override and a note written in the app stay too (the table's own note is used when there is none).
   Days saved before this (the whole day marked src "sheet") count all their rows as the table's. */
const foodKey=n=>String(n||"").toLowerCase().replace(/\s*\d+(\.\d+)?\s*(g|克|ml|毫升)\s*$/i,"").replace(/[\s()（）·,，.。]/g,"");
const sheetSig=it=>foodKey(it.name)+"|"+Math.round(+it.kcal||0);
function sameFood(a,b){if(foodKey(a.name)!==foodKey(b.name))return false;const x=+a.kcal||0,y=+b.kcal||0;return Math.abs(x-y)<=Math.max(10,.05*Math.max(x,y))}
function applySheetDays(days, notes){
  for(const [date, items] of Object.entries(days)){
    const local = state.diet[date] || {}, legacy = local.src === "sheet";
    const mine = legacy ? [] : (local.items || []).filter(it=>it && it.src !== "sheet");
    const skip = new Set((local.skip || []).concat(mine.filter(it=>it.sk).map(it=>it.sk)));
    const fromSheet = items.map(it=>Object.assign({}, it, { src: "sheet", sk: sheetSig(it) }))
      .filter(it=>!skip.has(it.sk) && !mine.some(m=>sameFood(m, it)));
    const doc = { items: fromSheet.concat(mine) };
    if(local.skip && local.skip.length) doc.skip = local.skip;
    const tn = notes && notes[date];
    if(local.note && local.noteSrc !== "sheet") doc.note = local.note;
    else if(tn){ doc.note = tn; doc.noteSrc = "sheet"; }
    if(numVal(local.expendOverride) !== null) doc.expendOverride = local.expendOverride;
    state.diet[date] = doc;
  }
}

/* ---------- reading any table, wherever it is hosted ----------
   The app doesn't care whose cloud the table lives in. It tries the link as given, plus the data
   exports that common services offer for the same table, and takes the first reply in which it
   finds the header date,item,p,f,c,veg,kcal followed by rows: delimited text, an HTML table,
   JSON, JSONP, or compressed blobs inside JSON. */
function sheetCandidates(u){
  const out = [];
  let m;
  if((m = /docs\.google\.com\/spreadsheets\/d\/([A-Za-z0-9_-]{20,})/i.exec(u)) && m[1] !== "e"){
    const g = /[#&?]gid=(\d+)/.exec(u);
    out.push({ how:"gviz", url:"https://docs.google.com/spreadsheets/d/" + m[1] + "/gviz/tq?tqx=out:csv&headers=1" + (g ? "&gid=" + g[1] : "") });
  }
  if((m = /docs\.qq\.com\/sheet\/([A-Za-z0-9_-]+)/i.exec(u))){
    const tab = /[?&]tab=([A-Za-z0-9_-]+)/.exec(u);
    const base = "https://docs.qq.com/dop-api/opendoc?id=" + m[1] + "&outformat=1&normal=1&startrow=0&endrow=3000&wb=1&nowb=0" + (tab ? "&tab=" + tab[1] : "");
    /* the data API answers 401 unless the request comes from the sheet's own page (Referer) */
    out.push({ how:"opendoc", url: base, ref: "https://docs.qq.com/sheet/" + m[1] });
    out.push({ how:"opendoc-jsonp", url: base, jsonp: true });
  }
  out.push({ how:"direct", url: u });
  return out;
}
/* a flat list of cell texts (e.g. from compressed data) → rows: find a header run, then cut rows to its width */
function tokensToRows(tokens){
  const t = tokens.map(x=>String(x).trim());
  for(let k = 0; k < t.length; k++){
    if(headKey(t[k]) !== "date") continue;
    let w = 1; const seen = new Set(["date"]);
    while(k + w < t.length){ const h = headKey(t[k+w]); if(!h || seen.has(h)) break; seen.add(h); w++; }
    if(!headerMap(t.slice(k, k + w))) continue;
    const rows = [t.slice(k, k + w)];
    for(let r = k + w; r + w <= t.length; r += w){
      if(!sheetDate(t[r])) break;
      rows.push(t.slice(r, r + w));
    }
    if(rows.length > 1) return rows;
  }
  return null;
}
function jsonStrings(v, out){
  if(v == null) return out;
  if(typeof v === "string" || typeof v === "number") out.push(String(v));
  else if(Array.isArray(v)) v.forEach(x=>jsonStrings(x, out));
  else if(typeof v === "object") Object.values(v).forEach(x=>jsonStrings(x, out));
  return out;
}
/* arrays of rows ([["日期",...],[...]]) or arrays of objects ({date, item, ...}) anywhere in the JSON */
function jsonTable(v){
  if(Array.isArray(v)){
    if(v.length && Array.isArray(v[0]) && sheetDays(v).rows) return v;
    if(v.length && v[0] && typeof v[0] === "object" && !Array.isArray(v[0])){
      const keys = Object.keys(v[0]);
      if(headerMap(keys)) return [keys].concat(v.map(o=>keys.map(k=>o && o[k]!=null ? String(o[k]) : "")));
    }
    for(const x of v){ const t = jsonTable(x); if(t) return t; }
  }else if(v && typeof v === "object"){ for(const x of Object.values(v)){ const t = jsonTable(x); if(t) return t; } }
  return null;
}
async function inflateB64(b64){
  let bytes; try{ bytes = Uint8Array.from(atob(b64.replace(/-/g,"+").replace(/_/g,"/")), c=>c.charCodeAt(0)); }catch(e){ return []; }
  const outs = [];
  if(typeof DecompressionStream === "function"){
    for(const fmt of ["deflate","deflate-raw","gzip"]){
      try{ outs.push(new TextDecoder().decode(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream(fmt))).arrayBuffer())); break; }catch(e){}
    }
  }
  outs.push(new TextDecoder().decode(bytes));
  return outs;
}
/* Tencent Docs: the sheet comes as base64 zlib protobuf in clientVars…related_sheet. Inside: a sheet block (field 18)
   holds the size, a value pool (strings; numbers) and one cell per grid slot {row, col, {type, {value}}}; a string
   cell (type 4) points into the strings, a number cell (type 2) is the number itself up to 128, else numbers[v-129]. */
function pbRead(b){
  const out = []; let i = 0;
  const vi = ()=>{ let r = 0, m = 1, c; do{ c = b[i++]; r += (c & 127) * m; m *= 128; }while(c & 128 && i < b.length); return r; };
  while(i < b.length){
    const k = vi(), f = Math.floor(k / 8), t = k & 7;
    if(t === 0) out.push([f, vi()]);
    else if(t === 2){ const n = vi(); out.push([f, b.subarray(i, i + n)]); i += n; }
    else if(t === 1){ out.push([f, b.subarray(i, i + 8)]); i += 8; }
    else if(t === 5){ out.push([f, b.subarray(i, i + 4)]); i += 4; }
    else throw new Error("pb");
  }
  if(i !== b.length) throw new Error("pb");
  return out;
}
const pbGet = (fs, f)=>{ const x = fs.find(e=>e[0] === f); return x ? x[1] : undefined; };
async function qqSheetRows(js, tab){
  let blobs = [];
  try{ blobs = js.clientVars.collab_client_vars.initialAttributedText.text[0].block_datas.map(x=>x.related_sheet).filter(Boolean); }catch(e){ return null; }
  const dec = new TextDecoder();
  for(const b64 of blobs){
    let bytes;
    try{
      const raw = Uint8Array.from(atob(b64), c=>c.charCodeAt(0));
      bytes = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer());
    }catch(e){ continue; }
    let top; try{ top = pbRead(pbGet(pbRead(bytes), 1)); }catch(e){ continue; }
    const sheets = [];
    for(const [f, v] of top){
      if(f !== 5 || !(v instanceof Uint8Array)) continue;
      try{ const x = pbRead(v); if(pbGet(x, 1) === 18 && pbGet(x, 19)) sheets.push(pbRead(pbGet(x, 19))); }catch(e){}
    }
    sheets.sort((a, b)=>{ const id = s=>{ try{ return dec.decode(pbGet(pbRead(pbGet(s, 3)), 1)); }catch(e){ return ""; } };
      return (id(b) === tab) - (id(a) === tab); });
    for(const sh of sheets){
      const S = [], N = [];
      try{
        for(const [f, v] of pbRead(pbGet(sh, 5) || new Uint8Array())){
          const p = pbRead(v), x = pbGet(p, 1);
          if(f === 1) S.push(x ? dec.decode(x) : "");
          else if(f === 3) N.push(x && x.length === 8 ? new DataView(x.buffer, x.byteOffset, 8).getFloat64(0, true) : 0);
        }
      }catch(e){ continue; }
      const grid = [];
      for(const [f, v] of sh){
        if(f !== 6) continue;
        try{
          const c = pbRead(v), r = pbGet(c, 1) || 0, col = pbGet(c, 2) || 0, d = pbRead(pbGet(c, 3) || new Uint8Array());
          const ty = pbGet(d, 1), val = pbGet(d, 2); if(!val) continue;
          const k = pbGet(pbRead(val), 1) || 0;
          const x = ty === 4 ? S[k] : ty === 2 ? (k <= 128 ? k : N[k - 129]) : undefined;
          if(x == null || x === "") continue;
          (grid[r] = grid[r] || [])[col] = String(x);
        }catch(e){}
      }
      const rows = []; for(let r = 0; r < grid.length; r++) rows.push(Array.from(grid[r] || [], x=>x == null ? "" : x));
      if(sheetDays(rows).rows) return rows;
    }
  }
  return null;
}
/* any reply text → rows (with header) or null */
async function rowsFromText(text, depth, tabHint){
  depth = depth || 0;
  text = String(text||"");
  const trimmed = text.trim();
  /* 1. delimited text (title rows above the header are skipped) */
  if(!/^[<{\[]/.test(trimmed) && !/^[\w$.]+\s*\(/.test(trimmed)){
    const rows = parseCsv(text);
    if(sheetDays(rows).rows) return rows;
  }
  /* 2. JSON or JSONP */
  let js = null;
  const jp = /^[\w$.]+\s*\(([\s\S]*)\)\s*;?\s*$/.exec(trimmed);
  try{ js = JSON.parse(jp ? jp[1] : trimmed); }catch(e){}
  if(js != null){
    if(js.clientVars && typeof DecompressionStream === "function"){ const q = await qqSheetRows(js, tabHint).catch(()=>null); if(q) return q; }
    const tbl = jsonTable(js); if(tbl) return tbl;
    const strs = jsonStrings(js, []);
    let t = tokensToRows(strs); if(t) return t;
    /* compressed blobs: inflate, then read either a nested reply or cell texts between control bytes */
    if(depth < 2) for(const s of strs.filter(x=>x.length > 80 && /^[A-Za-z0-9+/_=-]+$/.test(x))){
      for(const dec of await inflateB64(s)){
        const inner = await rowsFromText(dec, depth + 1).catch(()=>null);
        if(inner) return inner;
        t = tokensToRows(dec.split(/[\u0000-\u001f\u007f�]+/)); if(t) return t;
      }
    }
  }
  /* 3. HTML: a real <table>, or cell texts sitting in the page's script data */
  if(/<\w+[\s>]/.test(trimmed.slice(0, 2000))){
    try{
      const doc = new DOMParser().parseFromString(text, "text/html");
      for(const tb of doc.querySelectorAll("table")){
        const rows = [...tb.querySelectorAll("tr")].map(tr=>[...tr.querySelectorAll("td,th")].map(td=>td.textContent.trim()));
        const t = tokensToRows(rows.flat()); if(t) return t;
      }
    }catch(e){}
    const lits = []; text.replace(/"((?:[^"\\]|\\.){0,400})"/g, (_, x)=>{ try{ lits.push(JSON.parse('"' + x + '"')); }catch(e){ lits.push(x); } return ""; });
    const t = tokensToRows(lits); if(t) return t;
  }
  return null;
}
/* JSONP: a script tag, which a site may allow even when it blocks cross-site reads */
function loadJsonp(url){
  return new Promise((ok, no)=>{
    const cb = "__tt_cb" + Date.now() + Math.floor(Math.random()*1e4), sc = document.createElement("script");
    const done = ()=>{ try{ delete window[cb]; }catch(e){ window[cb] = undefined; } sc.remove(); clearTimeout(tm); };
    const tm = setTimeout(()=>{ done(); no(new Error("timeout")); }, 15000);
    window[cb] = data=>{ done(); ok(JSON.stringify(data)); };
    sc.onerror = ()=>{ done(); no(new Error("script")); };
    sc.src = url + (url.includes("?") ? "&" : "?") + "callback=" + cb;
    document.head.appendChild(sc);
  });
}
/* try each way in turn; notes say how each one failed, for the status line */
async function readSheetRows(u){
  const notes = [];
  for(const c of sheetCandidates(u)){
    let text;
    try{
      /* in the app the table is fetched natively, free of cross-origin rules (the JSONP variant isn't needed there) */
      if(typeof IN_APP!=="undefined"&&IN_APP){
        if(c.jsonp) continue;
        const r = await window.Capacitor.Plugins.BgNative.fetchText(c.ref ? { url: c.url, headers: { Referer: c.ref } } : { url: c.url });
        if(r.status >= 400){ notes.push(c.how + " " + r.status); continue; }
        text = r.text || "";
      }
      else if(c.jsonp) text = await loadJsonp(c.url);
      else{
        const r = await fetch(c.url, { cache: "no-store" });
        if(!r.ok){ notes.push(c.how + " " + r.status); continue; }
        text = await r.text();
      }
    }catch(e){ notes.push(c.how + " ✕"); continue; }
    const tab = /[?&]tab=([A-Za-z0-9_-]+)/.exec(u);
    const rows = await rowsFromText(text, 0, tab && tab[1]).catch(()=>null);
    if(rows) return { rows, how: c.how };
    notes.push(c.how + " ∅" + text.length);
  }
  return { rows: null, notes };
}

function setSheetStatus(patch){
  let s = {}; try{ s = JSON.parse(localStorage.getItem(SHEET_STATUS_K) || "{}") || {}; }catch(e){}
  s = Object.assign(s, patch);
  try{ localStorage.setItem(SHEET_STATUS_K, JSON.stringify(s)); }catch(e){}
}

/* share buttons add words around the link ("【腾讯文档】饮食记录 https://…"); keep just the link */
function extractUrl(text){
  const t = String(text||"").trim();
  const m = /https?:\/\/[^\s<>"'，。；、【】「」（）《》]+/i.exec(t)
         || /(?:^|\s)((?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?\/[^\s<>"'，。；、【】「」（）《》]*)/i.exec(t);
  return m ? (m[1] || m[0]).replace(/[.,;:!?)\]]+$/, "") : t;
}
/* the food table is linked: the saved link has been read, and is still readable (being offline or a passing failure doesn't count against it) */
function sheetOK(){try{const u=extractUrl(localStorage.getItem(SHEET_URL_K)||""),s=JSON.parse(localStorage.getItem(SHEET_STATUS_K)||"{}")||{};
  return !!u&&(s.good!=null?s.good===u:!!s.ok)}catch(e){return false}}
/* pull the saved link without any page controls (the new interface); opts.silent = no toast.
   Returns { ok, rows, days, note } like the classic page's pull. */
let sheetBusy=false;
async function pullSheetQuiet(opts){
  opts=opts||{};
  let url="";try{url=extractUrl(localStorage.getItem(SHEET_URL_K)||"")}catch(e){}
  const fail=msg=>{setSheetStatus({ok:false,msg});if(!opts.silent)toast(msg);return {ok:false,note:msg}};
  if(!url)return fail(T("还没填饮食表格链接","No food table link yet"));
  const link=url;if(!/^https?:\/\//i.test(url))url="https://"+url;
  if(navigator.onLine===false)return fail(T("没有网络，连上后再拉取","You're offline; pull again once connected"));
  if(sheetBusy)return {ok:false,note:"busy"};
  sheetBusy=true;
  try{
    const res=await readSheetRows(url);
    if(!res.rows){setSheetStatus({good:""});return fail(T("读不到表格数据，请到设定 › 更多 › 饮食表格检查链接","Couldn't read the table; check the link in Settings"))}
    const {days,notes,rows}=sheetDays(res.rows),nDays=Object.keys(days).length;
    applySheetDays(days,notes);lsSave();
    const d=new Date();
    setSheetStatus({ok:true,good:link,msg:"",ts:Date.now(),at:pad(d.getMonth()+1)+"-"+pad(d.getDate())+" "+pad(d.getHours())+":"+pad(d.getMinutes()),rows,days:nDays});
    const note=T("已拉取 "+rows+" 条 / "+nDays+" 日","Pulled "+rows+" rows / "+nDays+" days");
    if(!opts.silent)toast(note);
    if(typeof advDone==="function")advDone("sheet");
    return {ok:true,rows,days:nDays,note};
  }catch(e){return fail(T("拉取失败，稍后再试","Pull failed; try again later"))}
  finally{sheetBusy=false}
}
