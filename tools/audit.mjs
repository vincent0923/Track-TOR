/* shared by tools/devices.mjs and tools/extreme.mjs: the phone's font size, and the look for text that is cut, out of its
   box, off the screen or over other text. Both functions run in the page */
/* the phone's font size, as the web view applies it: every font size in the styles (and, after each screen is drawn,
   in style attributes) times f; sizes set in em or % follow their parent, which already grew */
export const growFonts=([f,sheets])=>{if(f===1)return;const walk=rules=>{for(const r of rules){if(r.cssRules)walk(r.cssRules);const st=r.style;if(!st)continue;const v=st.getPropertyValue("font-size");
    if(v&&!/^[\d.]+(em|%)$/.test(v.trim())&&!/inherit|initial|unset/.test(v))st.setProperty("font-size","calc(("+v+") * "+f+")",st.getPropertyPriority("font-size"))}};
  if(sheets)for(const s of document.styleSheets){try{walk(s.cssRules)}catch(e){}}
  for(const e of document.querySelectorAll("[style*=font-size]")){if(e.dataset.fz)continue;const v=e.style.fontSize;if(v&&!/em|%/.test(v)){e.style.fontSize="calc(("+v+") * "+f+")";e.dataset.fz=1}}};

/* what breaks: run in the page, returns a list of problems */
export const audit=()=>{const out=[],W=innerWidth,seen=new Set();
  /* only what is on top: the focus page or an open panel, else the page */
  const top=document.querySelector(".focus.on")||[...document.querySelectorAll("body>.mask")].pop()||document.querySelector("#sheet.on")||document.body;
  const vis=e=>{for(let x=e;x&&x.nodeType===1;x=x.parentElement){const c=getComputedStyle(x);if(c.display==="none"||c.visibility==="hidden"||+c.opacity===0)return false}return true};
  const where=e=>{const p=[];for(let x=e;x&&x!==document.body&&p.length<4;x=x.parentElement)p.unshift(x.tagName.toLowerCase()+(x.id?"#"+x.id:"")+(x.classList.length?"."+[...x.classList].slice(0,2).join("."):""));return p.join(" > ")};
  const add=(kind,e,t)=>{const k=kind+where(e)+t;if(seen.has(k))return;seen.add(k);out.push({kind,where:where(e),text:t.slice(0,40)})};
  if(document.scrollingElement.scrollWidth>W+1)add("页面能左右滚（有东西比屏幕宽）",document.body,"scrollWidth "+document.scrollingElement.scrollWidth+" > "+W);
  /* the boxes text has to stay inside: small ones (tiles, keys, bars) on every side, big ones (cards, panels) only left and
     right, since a panel scrolls up and down */
  const SMALL=".cf-card,.tile,.btn,.seg,.pill,.chip,.dock,.mini-pl,.opt,.circ",BIG=".hcard,.mcard,.goalcard,.card,.cal,#sheet .panel,.mask .sheet";
  /* the part of a box no scrolling or clipping parent (below stop) hides, as {l, t, r, b}; null when nothing of it shows */
  const shown=(el,r,stop)=>{let a={l:r.left,t:r.top,r:r.right,b:r.bottom};for(let x=el;x&&x!==document.documentElement&&x!==stop;x=x.parentElement){const c=getComputedStyle(x);
      if(c.overflowX!=="visible"||c.overflowY!=="visible"){const q=x.getBoundingClientRect();a={l:Math.max(a.l,q.left),t:Math.max(a.t,q.top),r:Math.min(a.r,q.right),b:Math.min(a.b,q.bottom)};if(a.r-a.l<1||a.b-a.t<1)return null}}
    return a};
  const lines=[];const tw=document.createTreeWalker(top,NodeFilter.SHOW_TEXT);let n;
  while((n=tw.nextNode())){const t=n.textContent.replace(/\s+/g," ").trim();const el=n.parentElement;if(!t||!el||!vis(el)||el.closest("svg,script,style,.cf-rw,.cf-mini"))continue;
    const rg=document.createRange();rg.selectNodeContents(n);const rs=[...rg.getClientRects()].filter(r=>r.width>1&&r.height>1);if(!rs.length)continue;
    const sm=el.closest(SMALL),bg=el.closest(BIG);
    for(const r0 of rs){if(!shown(el,r0)||r0.bottom<0||r0.top>innerHeight)continue;
      /* clipped by its own element or others inside its box (a name cut with "…"): only what still shows counts; the box
         itself clipping it is the problem */
      const c=shown(el,r0,sm||bg),r={left:c.l,top:c.t,right:c.r,bottom:c.b,width:c.r-c.l,height:c.b-c.t};
      if(r.right>W+1||r.left<-1)add("字超出屏幕",el,t);
      const tol=2;
      if(sm){const b=sm.getBoundingClientRect();if(r.right>b.right+tol||r.left<b.left-tol||r.bottom>b.bottom+tol||r.top<b.top-tol)add("字超出它的框",el,t)}
      else if(bg){const b=bg.getBoundingClientRect();if(r.right>b.right+tol||r.left<b.left-tol)add("字超出它的框",el,t)}
      lines.push({r,el,t,box:sm||bg})}}
  /* text cut short with "…" */
  for(const el of top.querySelectorAll("*")){const c=getComputedStyle(el);if(c.textOverflow!=="ellipsis"||el.scrollWidth<=el.clientWidth+1||!vis(el))continue;
    const r=el.getBoundingClientRect();if(r.width<1||!shown(el,r)||r.bottom<0||r.top>innerHeight)continue;add("字被截成「…」",el,el.textContent.replace(/\s+/g," ").trim())}
  /* two lines of text over each other (inside the same box, from different elements) */
  for(let i=0;i<lines.length;i++)for(let j=i+1;j<lines.length;j++){const a=lines[i],b=lines[j];if(a.el===b.el||a.t===b.t||a.box!==b.box||a.el.contains(b.el)||b.el.contains(a.el))continue;
    const x=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),y=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);
    if(x>2&&y>Math.min(a.r.height,b.r.height)*.5)add("两行字叠在一起",a.el,a.t+" ／ "+b.t)}
  /* keys: off the screen, or one lying over the middle of another (the row of records and what scrolls away left out) */
  const keys=[...top.querySelectorAll("button,[role=button]")].filter(e=>!e.closest(".cflow .cf-rail,svg,.fs-peek")&&vis(e)).map(e=>{const r=e.getBoundingClientRect(),c=r.width&&shown(e,r);return c&&{e,r,c}}).filter(Boolean);
  for(const {e,r,c} of keys){const t=(e.getAttribute("aria-label")||e.textContent).trim();if(r.bottom<0||r.top>innerHeight)continue;
    if(r.left<-1||r.right>W+1){if(!e.closest(".fs-track,[class*=scroll]"))add("键超出屏幕",e,t);continue}
    const x=(c.l+c.r)/2,y=(c.t+c.b)/2;if(y>=innerHeight||y<0)continue;const o=document.elementFromPoint(x,y),k=o&&o.closest("button,[role=button]");
    if(k&&k!==e&&!e.contains(k)&&!k.contains(e)&&!e.closest(".fs-track")&&!k.closest(".dock,.mini-pl")&&!(k.closest(".mask,#sheet")&&!e.closest(".mask,#sheet")))add("键被别的键盖住",e,t+" ／ "+(k.getAttribute("aria-label")||k.textContent).trim())}
  /* a key drawn twice (a disc inside another key's own disc), or a round key whose icon sits off its middle */
  const drawn=e=>{const c=getComputedStyle(e);return c.backgroundImage!=="none"||!/^rgba\(.*, 0\)$|^transparent$/.test(c.backgroundColor)||(parseFloat(c.borderTopWidth)>0&&c.borderTopStyle!=="none")||/inset|0px 0px 0px [1-9]/.test(c.boxShadow)};
  for(const {e,r} of keys){const t=(e.getAttribute("aria-label")||e.textContent).trim(),mx=r.left+r.width/2,my=r.top+r.height/2;
    if(drawn(e))for(const d of e.querySelectorAll(".circ,.hdisc"))if(vis(d)&&drawn(d))add("键叠成两层",e,t);
    if(r.width>60||Math.abs(r.width-r.height)>2||e.textContent.trim())continue;const v=[...e.querySelectorAll("svg")].filter(vis);if(v.length!==1)continue;
    const q=v[0].getBoundingClientRect();if(q.width&&Math.hypot(q.left+q.width/2-mx,q.top+q.height/2-my)>2.5)add("图标不在键的正中",e,t)}
  return out};
