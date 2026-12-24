/* The i's: every explanation behind an "i" (or a ✨ / chevron) lives as data in js/infodata.js (window.INFO_BUILT:
   {schema, items:{<id>:{where, tags, zh:[blocks], en:[blocks]}}}), not in the code that shows it. A block is one line:
   plain → a paragraph; "**Head**rest" → a paragraph led by a bold head; "- x" → a numbered list item (neighbours form
   one list); "> x" → a small grey line (sources); "~ x" → a grey line. {name} is filled from vars (live numbers).
   Over the air (the App only): a few seconds after it opens, and when it comes back after an hour, it reads the web
   copy of js/infodata.js; when its schema matches it is kept in localStorage (tracktor-p1-info) and used from then on,
   item by item (an id the kept copy lacks falls back to the built-in one), so wording changes need no new App.
   Every health-knowledge item (kind "sci") gets the short disclaimer (disclaimer.short) as its last line; the full one
   (disclaimer) sits under the version in Settings.
   docs/INFO.md, the register with tags, is made from the same file (tools/info-register.mjs). */
(function(){
const KEY="tracktor-p1-info",URL_="https://vincent0923.github.io/Track-TOR/js/infodata.js",AGAIN=36e5;
const native=()=>!!(window.Capacitor&&typeof Capacitor.isNativePlatform==="function"&&Capacitor.isNativePlatform());
const built=()=>window.INFO_BUILT||{schema:1,items:{}};
let kept=null;try{const k=JSON.parse(localStorage.getItem(KEY)||"null");if(k&&k.schema===built().schema&&k.items)kept=k}catch(e){}
const item=id=>(kept&&kept.items[id])||built().items[id]||null;
const lang=()=>typeof LANG!=="undefined"&&LANG==="en"?"en":"zh";
const blocks=(id,vars)=>{const it=item(id);if(!it)return [];
  /* traditional Chinese is made from zh on the page (js/hant.js) */
  const bs=(it[lang()]||it.zh||[]).map(b=>b.replace(/\{(\w+)\}/g,(m,k)=>vars&&vars[k]!=null?vars[k]:m));
  /* health knowledge always ends with the short disclaimer: whoever reads the advice reads that too */
  return it.kind==="sci"&&id!=="disclaimer.short"?bs.concat(blocks("disclaimer.short").map(b=>"> "+b)):bs};
/* the i as html: paragraphs, bold heads, numbered lists, grey lines */
window.infoHtml=function(id,vars){return html(blocks(id,vars))};
function html(bs){let h="",ol=false;
  for(const b of bs){const li=b.startsWith("- ");
    if(li&&!ol){h+='<ol class="whyl">';ol=true}else if(!li&&ol){h+='</ol>';ol=false}
    if(li)h+='<li>'+b.slice(2)+'</li>';
    else if(b.startsWith("> "))h+='<p class="muted u-f12">'+b.slice(2)+'</p>';
    else if(b.startsWith("~ "))h+='<p class="muted">'+b.slice(2)+'</p>';
    else{const m=/^\*\*(.+?)\*\*([\s\S]*)$/.exec(b);h+=m?'<p><b>'+m[1]+'</b>'+m[2]+'</p>':'<p>'+b+'</p>'}}
  return ol?h+'</ol>':h}
/* an item drawn as a flow chart (the engine): "= " a step, "! " a step that changes something by itself, "x | y" a branch,
   when → what ("+ " more, "- " less, "= " neither); steps are joined by arrows. Its plain blocks (the reasoning, the sources) follow as text */
window.infoFlow=function(id){const all=blocks(id),st=b=>/^[=!+-] /.test(b),bs=all.filter(st),b1=b=>{const m=/^\*\*(.+?)\*\*([\s\S]*)$/.exec(b);return m?'<b>'+m[1]+'</b>'+(m[2]?'<span>'+m[2]+'</span>':''):'<span>'+b+'</span>'},
    AR='<i class="flar" aria-hidden="true">'+ICON.chev+'</i>';
  return '<div class="flow">'+bs.map((b,i)=>{const c={"+":"flup","-":"fldn","!":"fldn"}[b[0]]||"",t=b.slice(2),k=t.split(" | ");
    return (i&&!(k[1]&&bs[i-1].includes(" | "))?AR:'')+(k[1]?'<div class="flbr"><span>'+k[0]+'</span>'+AR+'<span class="flb '+c+'">'+k[1]+'</span></div>':'<div class="flb '+c+'">'+b1(t)+'</div>')}).join("")+'</div><div class="flwhy">'+html(all.filter(b=>!st(b)))+'</div>'};
/* one item's text with no markup, for pieces put into another item's {name} */
window.infoText=function(id,vars){return blocks(id,vars).join(" ")};

let busy=false,last=0;
async function check(){if(busy||!native()||navigator.onLine===false)return;busy=true;last=Date.now();
  try{const r=await fetch(URL_+"?t="+Date.now(),{cache:"no-store"});if(!r.ok)return;
    const t=await r.text(),a=t.indexOf("{"),b=t.lastIndexOf("}");if(a<0||b<a)return;
    const d=JSON.parse(t.slice(a,b+1));if(!d||d.schema!==built().schema||!d.items||typeof d.items!=="object")return;
    kept=d;try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}}
  catch(e){}finally{busy=false}}
setTimeout(check,5e3);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&Date.now()-last>AGAIN)check()});
})();
