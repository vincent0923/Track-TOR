/* Looks over the air (the App only). Every style file is loaded by a <link> whose ?v= is that file's hash
   (tools/stamp.py): each theme css/themes/<id>.css by a <link data-th="<id>">, each shared style file css/<name>.css
   (and css/parts/) by a <link data-css="<name>">. The web copy on GitHub Pages lists the current hashes, with the page
   version they were made for, in css/themes/manifest.json ({ver, th:{id:hash}, css:{name:hash}}). A few seconds after
   the App opens (and when it comes back after a while), it reads that list; when the version matches its own (#ver)
   and a file's hash differs from the one it was built with, it fetches that one file, checks its hash, and keeps it
   in localStorage (tracktor-p1-thota: {ver, th:{id:{h, css}}, css:{name:{h, css}}}). From then on the kept copy is
   put in as a <style> right after the file's own <link>, which is switched off (the order of the rules stays the
   same); this runs before js/p1.js applies the theme, so there is no flash. Anything wrong (no network, a bad file,
   an App of another version) leaves the built-in files as they are. Only looks travel this way: scripts, a theme's
   name, price, sounds or new keys still come with an App update. */
(function(){
const KEY="tracktor-p1-thota",BASE="https://vincent0923.github.io/Track-TOR/",AGAIN=36e5;
const native=()=>!!(window.Capacitor&&typeof Capacitor.isNativePlatform==="function"&&Capacitor.isNativePlatform());
const ver=()=>{const e=document.getElementById("ver");return e?e.textContent.trim():""};
/* the two kinds of style file: where each lives and how its <link> names it */
const KINDS=[{k:"th",sel:"link[data-th]",id:l=>l.dataset.th,dir:"css/themes/"},{k:"css",sel:"link[data-css]",id:l=>l.dataset.css,dir:"css/"}];
const linksOf=K=>[...document.querySelectorAll(K.sel)];
const built=l=>(/[?&]v=([0-9a-f]+)/.exec(l.getAttribute("href")||"")||[])[1]||"";
const load=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){}
  if(!s||typeof s!=="object"||!s.th)s={ver:"",th:{}};if(!s.css||typeof s.css!=="object")s.css={};return s};
const save=s=>{try{localStorage.setItem(KEY,JSON.stringify(s));return true}catch(e){return false}};

/* put the kept copies in (or take them out again) */
function apply(){const st=load(),ok=st.ver===ver();
  KINDS.forEach(K=>linksOf(K).forEach(l=>{const id=K.id(l),u=ok&&st[K.k][id],h=built(l);let s=l.nextElementSibling;if(!(s&&s.matches("style[data-ota]")))s=null;
    if(u&&u.h!==h&&u.css){if(!s){s=document.createElement("style");s.dataset.ota=K.k+":"+id;l.after(s)}if(s.textContent!==u.css)s.textContent=u.css;l.disabled=true}
    else{if(s)s.remove();l.disabled=false}}))}

async function sha(t){const b=await crypto.subtle.digest("SHA-1",new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("").slice(0,8)}
/* the file's url()s are relative to its folder; once it sits in the page they are made absolute: the App's own copy
   of a picture when it has one, otherwise the web copy (a picture added along with the update) */
const URL_RE=/url\((["']?)([^"')]+)\1\)/g;
async function fixUrls(css,dir){const here=new URL(dir,document.baseURI),web=BASE+dir,map={};
  const us=[...new Set([...css.matchAll(URL_RE)].map(m=>m[2]).filter(u=>!/^(data:|https?:|blob:|#)/.test(u)))];
  await Promise.all(us.map(async u=>{const loc=new URL(u,here).href;let has=false;try{has=(await fetch(loc,{cache:"no-store"})).ok}catch(e){}map[u]=has?loc:new URL(u,web).href}));
  return css.replace(URL_RE,(m,q,u)=>map[u]?'url("'+map[u]+'")':m)}

let busy=false,last=0;
async function check(){if(busy||!native()||navigator.onLine===false)return;busy=true;last=Date.now();
  try{const r=await fetch(BASE+"css/themes/manifest.json?t="+Date.now(),{cache:"no-store"});if(!r.ok)return;
    const m=await r.json(),me=ver();let st=load(),dirty=false;
    if(st.ver!==me){st={ver:me,th:{},css:{}};dirty=true}
    if(m&&m.ver===me)for(const K of KINDS){const want=m[K.k]||{},have=st[K.k];
      for(const l of linksOf(K)){const id=K.id(l),h=want[id];if(!h)continue;
        if(h===built(l)){if(have[id]){delete have[id];dirty=true}continue}
        if(have[id]&&have[id].h===h)continue;
        try{const f=await fetch(BASE+K.dir+id+".css?v="+h,{cache:"no-store"});if(!f.ok)continue;const t=await f.text();
          if(await sha(t)!==h)continue;have[id]={h,css:await fixUrls(t,K.dir)};dirty=true}catch(e){}}}
    if(dirty&&save(st))apply()}
  catch(e){}finally{busy=false}}

apply();
addEventListener("load",()=>setTimeout(check,4000));
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-last>AGAIN)check()});
window.themeOta={check,apply};
})();
