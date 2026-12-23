/* 薄g · AI photo logging: a photo of a meal goes to the user's own AI (their key, their account), which names each food
   and estimates protein, fat, carbs, vegetables and calories; the rows land in the day's food log to check before saving.
   Settings › Advanced › AI (aiPanel) picks the service and holds the key; the key stays on this phone (tracktor-ai,
   never in a progress file). In the app every call goes through BgNative.fetchText (no CORS, a POST with a body); most
   services speak the OpenAI chat format, Claude has its own. Loaded after js/p1music.js, same global scope. */
const AI_K="tracktor-ai";
/* the services: kind "oai" = OpenAI-style chat completions at base + /chat/completions; "claude" = Anthropic Messages.
   model is a vision model to start from; the user can type another (models get renamed) */
const AI_PROV=[
  {id:"qwen",n:["通义千问（阿里）","Qwen (Alibaba)"],kind:"oai",base:"https://dashscope.aliyuncs.com/compatible-mode/v1",key:"https://bailian.console.aliyun.com/?apiKey=1",
    cands:["qwen-vl-max-latest","qwen-vl-max","qwen-vl-plus-latest","qwen-vl-plus"],vis:/qwen.*vl/i},
  {id:"glm",n:["智谱 GLM","Zhipu GLM"],kind:"oai",base:"https://open.bigmodel.cn/api/paas/v4",key:"https://open.bigmodel.cn/usercenter/apikeys",
    cands:["glm-4.5v","glm-4v-plus-0111","glm-4v-plus","glm-4v-flash","glm-4v"],vis:/glm.*v/i},
  {id:"doubao",n:["豆包（火山方舟）","Doubao (Volcengine Ark)"],kind:"oai",base:"https://ark.cn-beijing.volces.com/api/v3",key:"https://console.volcengine.com/ark/region:ark+cn-beijing/apiKey",
    cands:["doubao-seed-1-6-vision-250815","doubao-seed-1-6-250615","doubao-1-5-vision-pro-32k-250115","doubao-1.5-vision-pro-250328","doubao-1-5-thinking-vision-pro-250428"],vis:/doubao.*(vision|seed)/i},
  {id:"kimi",n:["Kimi（月之暗面）","Kimi (Moonshot)"],kind:"oai",base:"https://api.moonshot.cn/v1",key:"https://platform.moonshot.cn/console/api-keys",
    cands:["moonshot-v1-8k-vision-preview","kimi-latest"],vis:/vision|kimi-latest/i},
  {id:"openai",n:["OpenAI","OpenAI"],kind:"oai",base:"https://api.openai.com/v1",key:"https://platform.openai.com/api-keys",
    cands:["gpt-5-mini","gpt-4.1-mini","gpt-4o-mini","gpt-4o"],vis:/^gpt-(5|4\.1|4o)(-mini)?$/i},
  {id:"claude",n:["Claude（Anthropic）","Claude (Anthropic)"],kind:"claude",base:"https://api.anthropic.com/v1",key:"https://platform.claude.com/settings/keys",
    cands:["claude-opus-5-5"],vis:/^claude-/i},
  {id:"gemini",n:["Gemini（谷歌）","Gemini (Google)"],kind:"oai",base:"https://generativelanguage.googleapis.com/v1beta/openai",key:"https://aistudio.google.com/apikey",
    cands:["gemini-3.5-flash","gemini-3-flash-preview","gemini-flash-latest","gemini-2.5-flash"],vis:/^gemini-[\d.]+-flash$/i},
  {id:"custom",n:["其他（兼容 OpenAI 的）","Other (OpenAI-compatible)"],kind:"oai",base:"",cands:[],vis:/vl|vision|4o|gemini|claude|glm-4v/i}];
function aiCfg(){try{const c=JSON.parse(localStorage.getItem(AI_K)||"{}");return {prov:c.prov||"",keys:c.keys||{},models:c.models||{},base:c.base||"",ok:c.ok||{}}}catch(e){return {prov:"",keys:{},models:{},base:"",ok:{}}}}
function aiSave(c){try{localStorage.setItem(AI_K,JSON.stringify(c))}catch(e){}}
/* what a call needs, or null when the AI isn't set up (the model is picked from the ones aiProbeModels found, never typed) */
function aiNow(){const c=aiCfg(),p=AI_PROV.find(x=>x.id===c.prov);if(!p)return null;const key=(c.keys[p.id]||"").trim(),model=(c.models[p.id]||"").trim(),base=(p.id==="custom"?c.base:p.base).replace(/\/+$/,"");
  return key&&model&&base?{p,key,model,base}:null}
const aiReady=()=>!!aiNow();
/* an HTTPS call through the app (no CORS); returns {status, json, raw} */
async function aiHttp(url,headers,body){let status,raw;try{
  if(IN_APP&&window.Capacitor&&window.Capacitor.Plugins.BgNative){const r=await window.Capacitor.Plugins.BgNative.fetchText(body!=null?{url,headers,body:JSON.stringify(body),timeout:90000}:{url,headers});status=r.status;raw=r.text||""}
  else{const r=await fetch(url,body!=null?{method:"POST",headers,body:JSON.stringify(body)}:{headers});status=r.status;raw=await r.text()}
  }catch(e){throw aiFail("net",String(e&&e.message||e))}
  let json=null;try{json=JSON.parse(raw)}catch(e){}return {status,json,raw}}
const aiHeaders=a=>a.p.kind==="claude"?{"content-type":"application/json","x-api-key":a.key,"anthropic-version":"2023-06-01","anthropic-beta":"server-side-fallback-2026-07-01"}:{"content-type":"application/json","authorization":"Bearer "+a.key};
/* every problem gets a kind, so what the user sees is one plain sentence and a picture (aiSay), not the service's
   own message: key (the key was refused), quota (used too much / out of credit), busy (the AI is crowded), net (no
   connection), model (that model is gone), refuse (it won't look at the picture), empty / parse (no usable answer) */
const aiFail=(kind,detail,status)=>{const e=new Error(detail||kind);e.kind=kind;e.status=status;e.model=kind==="model";return e};
const aiErr=(status,j,raw)=>{const m=j&&(j.error&&(j.error.message||j.error.code)||j.message)||String(raw||"").slice(0,160)||("HTTP "+status);
  const kind=status===401||status===403?(/quota|billing|credit|insufficient|余额|欠费/i.test(m)?"quota":"key"):status===429?"quota":status>=500?"busy":status===404||(status===400&&/model/i.test(m))?"model":"other";
  return aiFail(kind,m,status)};
/* one request: text, and optionally a photo (base64 jpeg). a: who to ask (default: the saved one). Returns the reply's text */
async function aiAsk(text,jpeg,maxTok,a){a=a||aiNow();if(!a)throw aiFail("setup");
  let url,body;
  if(a.p.kind==="claude"){url=a.base+"/messages";body={model:a.model,max_tokens:maxTok||4000,fallbacks:"default",messages:[{role:"user",content:(jpeg?[{type:"image",source:{type:"base64",media_type:"image/jpeg",data:jpeg}}]:[]).concat([{type:"text",text}])}]}}
  else{url=a.base+"/chat/completions";body={model:a.model,max_tokens:maxTok||8192,messages:[{role:"user",content:jpeg?[{type:"image_url",image_url:{url:"data:image/jpeg;base64,"+jpeg}},{type:"text",text}]:text}]}}
  /* Gemini's newer models think before answering, and the thinking counts against max_tokens: keep it short */
  if(a.p.id==="gemini")body.reasoning_effort="low";
  const {status,json:j,raw}=await aiHttp(url,aiHeaders(a),body);
  if(status>=400||!j)throw aiErr(status,j,raw);
  if(a.p.kind==="claude"){if(j.stop_reason==="refusal")throw aiFail("refuse");return (j.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("\n")}
  const ch=j.choices&&j.choices[0],msg=ch&&ch.message,c=msg&&msg.content,out=Array.isArray(c)?c.map(x=>x.text||"").join(""):String(c||"");
  if(!out.trim())throw aiFail("empty",ch&&ch.finish_reason);
  return out}
/* the models this key can really use: list what the service offers (where it lists them), keep its picture-reading
   models (newest first, plus the known good ones), and ask each with one word, all at once. Only the ones that answer
   come back, best first; the first is the one recommended */
const aiVer=id=>(String(id).match(/\d+(\.\d+)?/g)||[]).map(Number);
const aiNewer=(x,y)=>{const a=aiVer(y),b=aiVer(x);for(let i=0;i<Math.max(a.length,b.length);i++){const d=(a[i]||0)-(b[i]||0);if(d)return d}return 0};
async function aiProbeModels(prov,key,base){const p=AI_PROV.find(x=>x.id===prov);base=(base||p.base).replace(/\/+$/,"");const a0={p,key,base};
  let listed=[];try{const r=await aiHttp(base+"/models",aiHeaders(a0));if(r.status===401||r.status===403)throw aiErr(r.status,r.json,r.raw);
    if(r.status<400&&r.json)listed=(r.json.data||r.json.models||[]).map(m=>String(m.id||m.name||"").replace(/^models\//,"")).filter(Boolean)}catch(e){if(e.status)throw e}
  const fromList=listed.filter(id=>p.vis.test(id)&&!/embed|audio|tts|image-gen|preview-image/i.test(id)).sort(aiNewer);
  /* the known good ones first (the first that answers is recommended), then whatever else the list offers, newest first;
     a service that lists its models is asked only about those */
  const known=p.cands.filter(c=>!listed.length||listed.includes(c)),order=[...new Set(known.concat(fromList))].slice(0,8);
  const res=await Promise.allSettled(order.map(model=>aiAsk(T("只回答两个字：好的","Reply with one word: OK"),null,1024,Object.assign({model},a0))));
  const ok=order.filter((m,i)=>res[i].status==="fulfilled");
  if(!ok.length){const bad=res.map(r=>r.reason).find(e=>e&&(e.status===401||e.status===403||e.status===429))||res.map(r=>r.reason).find(Boolean);
    throw bad&&bad.status!==404?bad:aiFail("novision")}
  return ok}
/* the photo, made small first (1024 px on the long side, jpeg): quicker, cheaper, and plenty to tell foods apart */
function aiShrink(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{const k=Math.min(1,1024/Math.max(im.naturalWidth,im.naturalHeight)),cv=document.createElement("canvas");cv.width=Math.round(im.naturalWidth*k);cv.height=Math.round(im.naturalHeight*k);
    cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);res(cv.toDataURL("image/jpeg",.82).split(",")[1])};
  im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error(T("读不了这张图","Can't read this picture")))};im.src=u})}
/* the ask. Photos hide oil, butter, sauce and meat under rice, and people tend to under-log: when it can't tell, the
   AI is asked to lean a little high rather than low */
const AI_FOOD_PROMPT=()=>T(`这是一张食物照片。请认出里面的每一样食物，按看得到的分量估算。
照片看不到的东西也要算进去：炒菜、拌饭、煎蛋里的油、黄油、酱汁、糖，埋在饭下面或盖住的肉。看不清分量时，按这道菜常见的做法和偏大一点的份量估，宁可稍微高估（大约多一成），不要低估。
只回一个 JSON 数组，不要别的字，例如：
[{"name":"米饭","g":200,"p":5,"f":1,"c":56,"veg":0,"kcal":260}]
name 用中文写食物名（简短）；g 是估计的重量（克）；p 蛋白质、f 脂肪、c 碳水、veg 蔬菜都是克；kcal 是千卡。数字只写数字。看不出是食物就回 []。`,
`This is a photo of food. Name each food in it and estimate from the portion you can see.
Count what a photo can't show: the oil, butter, sauce and sugar in fried or mixed dishes, meat hidden under rice. When a portion is unclear, go by how the dish is usually made and a slightly generous portion: lean a little high (about 10%) rather than low.
Reply with a JSON array only, nothing else, for example:
[{"name":"Rice","g":200,"p":5,"f":1,"c":56,"veg":0,"kcal":260}]
name: short food name in English; g: estimated weight in grams; p protein, f fat, c carbs, veg vegetables, all in grams; kcal in kcal. Numbers only. If it isn't food, reply [].`);
/* a photo → food rows {name, p, f, c, veg, kcal}; the weight goes into the name ("米饭 200g") */
/* a busy model (503), a hiccup (500) or a short burst limit (429) gets a second try; then the photo goes to the next model
   this key could use (the ones the set-up found), so a crowded model doesn't leave the photo unread. A model that's gone
   (404) makes the set-up look again once */
const aiBusy=e=>e&&(e.kind==="busy"||e.status===429);
async function aiPhotoAsk(jpeg){const c=aiCfg(),cur=c.models[c.prov],others=((c.ok&&c.ok[c.prov])||[]).filter(m=>m!==cur),base=aiNow();if(!base)throw aiFail("setup");
  let last=null;
  for(const model of [cur].concat(others)){for(let k=0;k<2;k++){try{const txt=await aiAsk(AI_FOOD_PROMPT(),jpeg,null,Object.assign({},base,{model}));return {txt,swapped:model!==cur}}
      catch(e){last=e;if(e.model)break;if(!aiBusy(e)&&e.kind!=="empty")throw e;await new Promise(r=>setTimeout(r,1200))}}}
  if(last&&last.model){const m=(await aiProbeModels(c.prov,c.keys[c.prov],c.prov==="custom"?c.base:null))[0];c.models[c.prov]=m;aiSave(c);return {txt:await aiAsk(AI_FOOD_PROMPT(),jpeg,null,Object.assign({},base,{model:m})),swapped:true}}
  throw last}
/* the AI's answer → food rows {src:"ai", name, p, f, c, veg, kcal}; the weight goes into the name ("米饭 200g") */
function aiFoods(txt){const m=txt.match(/\[[\s\S]*\]/);let arr=null;try{arr=JSON.parse(m?m[0]:txt)}catch(e){}
  if(!Array.isArray(arr))throw aiFail("parse",String(txt).slice(0,120));
  const n=v=>{const x=parseFloat(v);return isFinite(x)&&x>0?Math.round(x*10)/10:0};
  return arr.filter(x=>x&&x.name).map(x=>{const it={src:"ai",name:String(x.name).trim()+(n(x.g)?" "+Math.round(n(x.g))+"g":""),p:n(x.p),f:n(x.f),c:n(x.c),veg:n(x.veg),kcal:Math.round(n(x.kcal))};
    if(!it.kcal&&(it.p||it.f||it.c))it.kcal=Math.round(it.p*4+it.f*9+it.c*4);return it})}
async function aiPhotoFoods(file){return aiFoods((await aiPhotoAsk(await aiShrink(file))).txt)}
/* ---------- photos are read in the background ----------
   A photo becomes a job (tracktor-aijobs: the day, the small jpeg, when): the log can be closed straight away. When the
   AI answers, its foods go into that day (src "ai") and a card drops from the top saying what was added (tap it to see
   the day); a failure leaves the job with its reason and a card with retry. Jobs live on the phone, so one cut short by
   the app being closed runs again the next time the app opens or comes back. While any is running, a small pulsing AI
   mark sits at the top right. */
const AI_JOBS="tracktor-aijobs",AI_RUN=new Set();
function aiJobs(){try{const a=JSON.parse(localStorage.getItem(AI_JOBS)||"[]");return Array.isArray(a)?a:[]}catch(e){return []}}
function aiJobsSave(a){try{localStorage.setItem(AI_JOBS,JSON.stringify(a.slice(-6)))}catch(e){try{localStorage.setItem(AI_JOBS,JSON.stringify(a.slice(-2)))}catch(e2){}}}
function aiJobPut(j){const a=aiJobs().filter(x=>x.id!==j.id);if(j.keep!==false)a.push(j);aiJobsSave(a)}
async function aiQueuePhoto(file,date){const jpeg=await aiShrink(file),j={id:Date.now().toString(36),date:date||today(),jpeg,at:Date.now()};aiJobPut(j);aiRunJob(j)}
/* take a photo (cam) or pick one, and send it off to be read for that day; without an AI set up, open its settings */
function aiPick(cam,date,after){if(!aiReady()){toast(T("先设好 AI","Set up the AI first"));aiPanel();return}
  /* the picker's input lives in the page until it answers (a detached one can lose its answer in the app's web view) */
  const inp=document.createElement("input");inp.type="file";inp.accept="image/*";inp.hidden=true;if(cam)inp.capture="environment";
  document.body.appendChild(inp);setTimeout(()=>inp.remove(),600000);
  inp.addEventListener("change",()=>{inp.remove();const f=inp.files&&inp.files[0];if(!f)return;
    aiQueuePhoto(f,date).catch(err=>{toast(err.message||String(err));buzz([20,30,20])});
    if(typeof SFX!=="undefined")SFX.tap();buzz(10);if(after)after()});
  inp.click()}
async function aiRunJob(j){if(AI_RUN.has(j.id))return;AI_RUN.add(j.id);aiMark();delete j.err;delete j.kind;aiJobPut(j);
  try{const r=await aiPhotoAsk(j.jpeg),items=aiFoods(r.txt);
    if(items.length){const d=state.diet[j.date]=state.diet[j.date]||{items:[]};d.items=(d.items||[]).concat(items);lsSave();if(typeof renderAll==="function")renderAll()}
    aiJobPut(Object.assign(j,{keep:false}));document.dispatchEvent(new CustomEvent("aidone",{detail:{date:j.date,items}}));aiCard(j,items,null,r.swapped);
    if(typeof SFX!=="undefined")SFX.tick();buzz(16)}
  catch(e){j.err=e.message||String(e);j.kind=e.kind||"other";aiJobPut(j);
    if((j.kind==="busy"||j.kind==="net")&&(j.auto||0)<2){j.auto=(j.auto||0)+1;aiJobPut(j);setTimeout(()=>aiRunJob(j),60000)}
    aiCard(j,null,e);buzz([20,30,20])}
  finally{AI_RUN.delete(j.id);aiMark()}}
/* what each kind of problem says: a picture, one plain sentence, and what the card offers (retry, or the AI set-up) */
const AI_IC={
  wait:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/></svg>',
  key:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M18 5l2 2"/></svg>',
  coin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/></svg>',
  net:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/><path d="M3 3l18 18"/></svg>',
  plate:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M4 4l16 16"/></svg>',
  ask:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/></svg>',
  swap:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>'};
const aiSay=e=>{const k=e&&e.kind;return k==="busy"?[AI_IC.wait,T("AI 现在太忙，等一下会自动再试","The AI is busy; it will try again by itself shortly"),"retry"]
  :k==="quota"?[AI_IC.coin,T("这把密钥的用量到头了（次数或余额），过会儿再试或换一把","This key has hit its limit (requests or credit); try later or use another key"),"key"]
  :k==="key"||k==="setup"?[AI_IC.key,T("密钥用不了了，去重新贴一个","The key stopped working; paste a new one"),"key"]
  :k==="net"?[AI_IC.net,T("没连上网，有网时会自动再试","No connection; it will try again once you're online"),"retry"]
  :k==="refuse"?[AI_IC.plate,T("AI 不肯看这张照片，换一张试试","The AI won't look at this photo; try another"),""]
  :k==="empty"||k==="parse"?[AI_IC.ask,T("AI 这次没答好，再试一次","The AI didn't answer properly; try once more"),"retry"]
  :k==="novision"?[AI_IC.plate,T("这把密钥没有能看图的模型，换一家试试，或去那家的后台开通","This key has no model that reads pictures; try another service, or turn one on in its console"),"key"]
  :k==="model"?[AI_IC.swap,T("原来的模型不在了，去选一个新的","That model is gone; pick another"),"key"]
  :[AI_IC.ask,T("出了点问题，再试一次","Something went wrong; try once more"),"retry"]};
window.aiSay=aiSay;
/* the pulsing mark while photos are being read */
function aiMark(){let el=document.getElementById("aiRun");if(!AI_RUN.size){if(el)el.remove();return}
  if(!el){el=document.createElement("div");el.id="aiRun";el.setAttribute("role","status");el.setAttribute("aria-label",T("AI 在看照片","The AI is reading a photo"));
    el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9-1.9 5.1-1.9-5.1-5.1-1.9 5.1-1.9z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></svg><b class="n"></b>';document.body.appendChild(el)}
  el.querySelector("b").textContent=AI_RUN.size>1?AI_RUN.size:""}
/* the card that drops from the top: what went in (tap: open that day), or why not (retry, or hold the bin to drop the photo) */
function aiCard(j,items,err,swapped){const old=document.querySelector(".aicard");if(old)old.remove();
  const say=err?aiSay(err):null,c=document.createElement("div");c.className="aicard card"+(err?(say[2]==="retry"?" wait":" bad"):"");c.setAttribute("role","status");
  const kcal=items?items.reduce((t,i)=>t+(+i.kcal||0),0):0,dd=j.date===today()?"":'<small class="muted">'+esc(j.date.slice(5).replace("-","/"))+'</small>';
  c.innerHTML='<i class="ac-i">'+(err?say[0]:items.length?ICON.check:AI_IC.plate)+'</i><div class="ac-t">'
    +(err?'<b>'+say[1]+'</b>':items.length?'<b>'+items.map(i=>esc(i.name.replace(/\s*\d+g$/,""))).join(" · ")+'</b><small class="n">+'+fmt(kcal)+' kcal'+(swapped?' <i class="ac-sw" title="'+T("原来的模型太忙，这次换了一个","The usual model was busy; another one read it")+'">'+AI_IC.swap+'</i>':'')+'</small>':'<b>'+T("这张照片里没看到吃的","No food in this photo")+'</b>')+dd+'</div>'
    +(err?(say[2]==="key"?'<button class="mini" data-ack aria-label="'+T("打开 AI 设置","Open AI settings")+'">'+AI_IC.key+'</button>':'<button class="mini" data-acr aria-label="'+T("现在再试","Try now")+'">'+ICON.reset+'</button>')
      +'<button class="mini" data-acx data-hold aria-label="'+T("不要这张照片了（长按）","Drop this photo (hold)")+'">'+ICON.trash+'</button>':'');
  document.body.appendChild(c);requestAnimationFrame(()=>c.classList.add("on"));
  const bye=()=>{c.classList.remove("on");setTimeout(()=>c.remove(),400)};let tm=!err||say[2]==="retry"?setTimeout(bye,err?6000:7000):0;
  c.addEventListener("click",e=>{const r=e.target.closest("[data-acr]"),x=e.target.closest("[data-acx]"),k=e.target.closest("[data-ack]");clearTimeout(tm);
    if(r){bye();aiRunJob(j);return}if(x){aiJobPut(Object.assign(j,{keep:false}));bye();return}if(k){bye();aiPanel();return}
    bye();if(items&&items.length&&typeof openDietEntryModal==="function"&&!document.querySelector("body>.mask"))openDietEntryModal(j.date)})}
/* jobs left over (the app was closed mid-way, or one failed earlier): run them again, show the failed ones */
function aiResume(){const a=aiJobs();if(!a.length||!aiReady())return;const left=a.filter(j=>!AI_RUN.has(j.id));
  left.filter(j=>!j.err).forEach(j=>aiRunJob(j));const bad=left.find(j=>j.err);if(bad)aiCard(bad,null,aiFail(bad.kind||"other",bad.err))}
setTimeout(aiResume,2500);document.addEventListener("visibilitychange",()=>{if(!document.hidden)setTimeout(aiResume,800)});
/* Settings › Advanced › AI: pick a service, go get a key, paste it. That's all: the key is checked and the model found
   by themselves as soon as it's pasted */
function aiPanel(){const c=aiCfg();let cur=c.prov||"qwen",run=0;
  const S=p1Sheet(T("AI 拍照记账","AI photo logging"),'<p class="calc-msg" style="margin:0">'+T("用你自己的 AI 账号：拍一张饭菜，它估出每样的蛋白质和热量。选一家、拿密钥、粘贴，就好了。密钥只存在这台手机上。","Uses your own AI account: photograph a meal and it estimates each food's protein and calories. Pick one, get a key, paste it: done. The key stays on this phone.")+'</p>'
    +'<label class="flabel">'+T("用哪家","Service")+'<select id="aiProv">'+AI_PROV.map(p=>'<option value="'+p.id+'">'+esc(T(p.n[0],p.n[1]))+'</option>').join("")+'</select></label>'
    +'<button class="btn ghost wide" type="button" data-aikey>'+T("去拿密钥","Get a key")+'</button>'
    +'<label class="flabel" id="aiBaseL">'+T("接口地址","API address")+'<input id="aiBase" type="url" data-sel autocomplete="off" spellcheck="false" placeholder="https://…/v1"></label>'
    +'<label class="flabel">'+T("密钥","API key")+'<span class="pastef"><input id="aiKey" data-sel type="text" autocomplete="off" spellcheck="false" placeholder="'+T("粘贴密钥","Paste the key")+'"><button type="button" class="pastebtn" data-aipaste aria-label="'+T("粘贴","Paste")+'">'+PASTE_ICON+'</button></span></label>'
    +'<p class="calc-msg" id="aiMsg" aria-live="polite"></p><div class="setlist" id="aiModels" role="radiogroup" aria-label="'+T("模型","Model")+'"></div>',
    '<button class="btn ghost recsave" type="button" data-aioff data-hold style="margin-right:auto" aria-label="'+T("断开这家 AI（长按）","Disconnect this AI (hold)")+'">'+ICON.unlink+'</button><button class="btn recsave" type="button" data-ok aria-label="'+T("保存","Save")+'">'+SAVE_ICON+'</button>');
  const q=S.q,msg=q("#aiMsg"),box=q(".pastef"),say=t=>{msg.textContent=t||""},
    state=k=>{box.classList.toggle("ai-busy",k==="busy");box.classList.toggle("ai-ok",k==="ok");q("#aiModels").classList.toggle("ai-wait",k==="busy");
      if(k==="busy")q("#aiModels").innerHTML='<i class="ai-skel"></i><i class="ai-skel"></i><i class="ai-skel"></i>';q("[data-aioff]").hidden=!c.keys[cur]};
  /* the models that answered, as choices: the recommended one in bold, the one in use ticked */
  const list=q("#aiModels"),models=(ids)=>{const sel=c.models[cur];list.innerHTML=(ids||[]).map((id,i)=>'<button class="opt" type="button" role="radio" data-aim="'+esc(id)+'" aria-checked="'+(id===sel)+'"><span class="sp">'+(i?esc(id):'<b>'+esc(id)+'</b> <small class="muted">'+T("推荐","recommended")+'</small>')+'</span>'+(id===sel?ICON.check:'')+'</button>').join("")};
  list.addEventListener("click",e=>{const b=e.target.closest("[data-aim]");if(!b)return;c.models[cur]=b.dataset.aim;c.prov=cur;aiSave(c);buzz(8);models(c.ok&&c.ok[cur])});
  const paint=()=>{const p=AI_PROV.find(x=>x.id===cur);q("#aiProv").value=cur;q("#aiKey").value=c.keys[cur]||"";q("#aiBaseL").hidden=cur!=="custom";q("#aiBase").value=c.base||"";q("[data-aikey]").hidden=!p.key;
    say("");models(c.keys[cur]&&c.ok&&c.ok[cur]);state(c.keys[cur]&&c.models[cur]?"ok":"")};
  /* as soon as there's a key: check it and find the model, then keep both */
  const check=async()=>{const key=q("#aiKey").value.trim().replace(/^bearer\s+/i,"").replace(/\s+/g,""),base=q("#aiBase").value.trim();q("#aiKey").value=key;
    if(key.length<8||(cur==="custom"&&!/^https:\/\//.test(base)))return;const me=++run;say("");state("busy");
    try{const ok=await aiProbeModels(cur,key,cur==="custom"?base:null);if(me!==run)return;c.prov=cur;c.keys[cur]=key;if(!ok.includes(c.models[cur]))c.models[cur]=ok[0];if(cur==="custom")c.base=base;
      c.ok=c.ok||{};c.ok[cur]=ok;aiSave(c);document.dispatchEvent(new Event("aichange"));state("ok");models(ok);buzz(12);if(typeof SFX!=="undefined")SFX.tick()}
    catch(e){if(me!==run)return;state("");q("#aiModels").innerHTML="";say(aiSay(e)[1]);buzz([20,30,20])}};
  paint();q("#aiProv").addEventListener("change",e=>{cur=e.target.value;paint();if(c.keys[cur]&&!c.models[cur])check()});
  q("[data-aikey]").addEventListener("click",()=>{const u=(AI_PROV.find(x=>x.id===cur)||{}).key;if(!u)return;buzz(8);if(IN_APP)window.Capacitor.Plugins.BgNative.open({url:u,browser:true});else window.open(u,"_blank")});
  q("[data-aipaste]").addEventListener("click",async()=>{let t="";try{t=await clipRead()}catch(e){q("#aiKey").focus();toast(T("读不到剪贴板，请长按输入框粘贴","Can't read the clipboard; long-press the box to paste"));return}if(t){q("#aiKey").value=t;buzz(8);check()}});
  let tm=0;q("#aiKey").addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(check,900)});q("#aiBase").addEventListener("change",check);
  /* disconnect: this service's key and models are forgotten */
  q("[data-aioff]").addEventListener("click",()=>{delete c.keys[cur];delete c.models[cur];if(c.ok)delete c.ok[cur];if(c.prov===cur)c.prov="";aiSave(c);run++;paint();q("#aiModels").innerHTML="";buzz([10,30,10]);document.dispatchEvent(new Event("aichange"))});
  q("[data-ok]").addEventListener("click",()=>{if(c.keys[cur]&&c.models[cur]){c.prov=cur;aiSave(c)}S.close()})}
if(window.p1Reg)p1Reg("ai",aiPanel);
window.aiReady=aiReady;window.aiPhotoFoods=aiPhotoFoods;window.aiQueuePhoto=aiQueuePhoto;window.aiPanel=aiPanel;window.aiPick=aiPick;
