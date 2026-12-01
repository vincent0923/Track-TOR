/* 薄g · AI photo logging: a photo of a meal goes to the user's own AI (their key, their account), which names each food
   and estimates protein, fat, carbs, vegetables and calories; the rows land in the day's food log to check before saving.
   Settings › Advanced › AI (aiPanel) picks the service and holds the key; the key stays on this phone (tracktor-ai,
   never in a progress file). In the app every call goes through BgNative.fetchText (no CORS, a POST with a body); most
   services speak the OpenAI chat format, Claude has its own. Loaded after js/p1music.js, same global scope. */
const AI_K="tracktor-ai";
/* the services: kind "oai" = OpenAI-style chat completions at base + /chat/completions; "claude" = Anthropic Messages.
   model is a vision model to start from; the user can type another (models get renamed) */
const AI_PROV=[
  {id:"qwen",n:["通义千问（阿里）","Qwen (Alibaba)"],kind:"oai",base:"https://dashscope.aliyuncs.com/compatible-mode/v1",model:"qwen-vl-max",key:"https://bailian.console.aliyun.com/?apiKey=1"},
  {id:"glm",n:["智谱 GLM","Zhipu GLM"],kind:"oai",base:"https://open.bigmodel.cn/api/paas/v4",model:"glm-4v-flash",key:"https://open.bigmodel.cn/usercenter/apikeys"},
  {id:"doubao",n:["豆包（火山方舟）","Doubao (Volcengine Ark)"],kind:"oai",base:"https://ark.cn-beijing.volces.com/api/v3",model:"",key:"https://console.volcengine.com/ark/region:ark+cn-beijing/apiKey"},
  {id:"kimi",n:["Kimi（月之暗面）","Kimi (Moonshot)"],kind:"oai",base:"https://api.moonshot.cn/v1",model:"moonshot-v1-8k-vision-preview",key:"https://platform.moonshot.cn/console/api-keys"},
  {id:"openai",n:["OpenAI","OpenAI"],kind:"oai",base:"https://api.openai.com/v1",model:"gpt-4o-mini",key:"https://platform.openai.com/api-keys"},
  {id:"claude",n:["Claude（Anthropic）","Claude (Anthropic)"],kind:"claude",base:"https://api.anthropic.com/v1",model:"claude-opus-5-5",key:"https://platform.claude.com/settings/keys"},
  {id:"gemini",n:["Gemini（谷歌）","Gemini (Google)"],kind:"oai",base:"https://generativelanguage.googleapis.com/v1beta/openai",model:"gemini-2.5-flash",key:"https://aistudio.google.com/apikey"},
  {id:"custom",n:["其他（兼容 OpenAI 的）","Other (OpenAI-compatible)"],kind:"oai",base:"",model:""}];
function aiCfg(){try{const c=JSON.parse(localStorage.getItem(AI_K)||"{}");return {prov:c.prov||"",keys:c.keys||{},models:c.models||{},base:c.base||""}}catch(e){return {prov:"",keys:{},models:{},base:""}}}
function aiSave(c){try{localStorage.setItem(AI_K,JSON.stringify(c))}catch(e){}}
/* what a call needs, or null when the AI isn't set up */
function aiNow(){const c=aiCfg(),p=AI_PROV.find(x=>x.id===c.prov);if(!p)return null;const key=(c.keys[p.id]||"").trim(),model=(c.models[p.id]||p.model||"").trim(),base=(p.id==="custom"?c.base:p.base).replace(/\/+$/,"");
  return key&&model&&base?{p,key,model,base}:null}
const aiReady=()=>!!aiNow();
/* one request: text, and optionally a photo (base64 jpeg). Returns the reply's text, or throws with a readable reason */
async function aiAsk(text,jpeg,maxTok){const a=aiNow();if(!a)throw new Error(T("还没设置 AI","AI isn't set up"));
  let url,headers,body;
  if(a.p.kind==="claude"){url=a.base+"/messages";
    headers={"content-type":"application/json","x-api-key":a.key,"anthropic-version":"2023-06-01","anthropic-beta":"server-side-fallback-2026-07-01"};
    body={model:a.model,max_tokens:maxTok||4000,fallbacks:"default",messages:[{role:"user",content:(jpeg?[{type:"image",source:{type:"base64",media_type:"image/jpeg",data:jpeg}}]:[]).concat([{type:"text",text}])}]}}
  else{url=a.base+"/chat/completions";headers={"content-type":"application/json","authorization":"Bearer "+a.key};
    body={model:a.model,max_tokens:maxTok||2000,messages:[{role:"user",content:jpeg?[{type:"image_url",image_url:{url:"data:image/jpeg;base64,"+jpeg}},{type:"text",text}]:text}]}}
  let status,raw;
  if(IN_APP&&window.Capacitor&&window.Capacitor.Plugins.BgNative){const r=await window.Capacitor.Plugins.BgNative.fetchText({url,headers,body:JSON.stringify(body),timeout:90000});status=r.status;raw=r.text||""}
  else{const r=await fetch(url,{method:"POST",headers,body:JSON.stringify(body)});status=r.status;raw=await r.text()}
  let j=null;try{j=JSON.parse(raw)}catch(e){}
  if(status>=400||!j){const m=j&&(j.error&&(j.error.message||j.error.code)||j.message)||raw.slice(0,160)||("HTTP "+status);
    throw new Error((status===401||status===403?T("密钥不对或没有权限：","Key rejected: "):status===404?T("找不到这个模型：","Model not found: "):status===429?T("用得太快或余额不足：","Too many requests or no credit: "):"")+m)}
  if(a.p.kind==="claude"){if(j.stop_reason==="refusal")throw new Error(T("AI 拒绝了这次请求","The AI declined this request"));return (j.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("\n")}
  const msg=j.choices&&j.choices[0]&&j.choices[0].message;const c=msg&&msg.content;return Array.isArray(c)?c.map(x=>x.text||"").join(""):String(c||"")}
/* the photo, made small first (1024 px on the long side, jpeg): quicker, cheaper, and plenty to tell foods apart */
function aiShrink(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{const k=Math.min(1,1024/Math.max(im.naturalWidth,im.naturalHeight)),cv=document.createElement("canvas");cv.width=Math.round(im.naturalWidth*k);cv.height=Math.round(im.naturalHeight*k);
    cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);res(cv.toDataURL("image/jpeg",.82).split(",")[1])};
  im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error(T("读不了这张图","Can't read this picture")))};im.src=u})}
const AI_FOOD_PROMPT=()=>T(`这是一张食物照片。请认出里面的每一样食物，按看得到的分量估算。
只回一个 JSON 数组，不要别的字，例如：
[{"name":"米饭","g":200,"p":5,"f":1,"c":56,"veg":0,"kcal":260}]
name 用中文写食物名（简短）；g 是估计的重量（克）；p 蛋白质、f 脂肪、c 碳水、veg 蔬菜都是克；kcal 是千卡。数字只写数字。看不出是食物就回 []。`,
`This is a photo of food. Name each food in it and estimate from the portion you can see.
Reply with a JSON array only, nothing else, for example:
[{"name":"Rice","g":200,"p":5,"f":1,"c":56,"veg":0,"kcal":260}]
name: short food name in English; g: estimated weight in grams; p protein, f fat, c carbs, veg vegetables, all in grams; kcal in kcal. Numbers only. If it isn't food, reply [].`);
/* a photo → food rows {name, p, f, c, veg, kcal}; the weight goes into the name ("米饭 200g") */
async function aiPhotoFoods(file){const jpeg=await aiShrink(file),txt=await aiAsk(AI_FOOD_PROMPT(),jpeg);
  const m=txt.match(/\[[\s\S]*\]/);let arr=null;try{arr=JSON.parse(m?m[0]:txt)}catch(e){}
  if(!Array.isArray(arr))throw new Error(T("AI 的回答看不懂","Couldn't read the AI's answer"));
  const n=v=>{const x=parseFloat(v);return isFinite(x)&&x>0?Math.round(x*10)/10:0};
  return arr.filter(x=>x&&x.name).map(x=>{const it={name:String(x.name).trim()+(n(x.g)?" "+Math.round(n(x.g))+"g":""),p:n(x.p),f:n(x.f),c:n(x.c),veg:n(x.veg),kcal:Math.round(n(x.kcal))};
    if(!it.kcal&&(it.p||it.f||it.c))it.kcal=Math.round(it.p*4+it.f*9+it.c*4);return it})}
/* Settings › Advanced › AI: pick a service, paste its key (a key to go get it), check it, keep it */
function aiPanel(){const c=aiCfg();let cur=c.prov||"qwen";
  const S=p1Sheet(T("AI 拍照记账","AI photo logging"),'<p class="calc-msg" style="margin:0">'+T("用你自己的 AI 账号：拍一张饭菜，它估出每样的蛋白质和热量，记进那天的饮食。密钥只存在这台手机上。","Uses your own AI account: photograph a meal and it estimates each food's protein and calories into that day's log. The key stays on this phone.")+'</p>'
    +'<label class="flabel">'+T("用哪家","Service")+'<select id="aiProv">'+AI_PROV.map(p=>'<option value="'+p.id+'">'+esc(T(p.n[0],p.n[1]))+'</option>').join("")+'</select></label>'
    +'<button class="btn ghost wide" type="button" data-aikey>'+T("去拿密钥","Get a key")+'</button>'
    +'<label class="flabel">'+T("密钥","API key")+'<span class="pastef"><input id="aiKey" data-sel type="text" autocomplete="off" spellcheck="false"><button type="button" class="pastebtn" data-aipaste aria-label="'+T("粘贴","Paste")+'">'+PASTE_ICON+'</button></span></label>'
    +'<label class="flabel">'+T("模型","Model")+'<input id="aiModel" type="text" autocomplete="off" spellcheck="false"></label>'
    +'<label class="flabel" id="aiBaseL">'+T("接口地址","API address")+'<input id="aiBase" type="url" autocomplete="off" spellcheck="false" placeholder="https://…/v1"></label>'
    +'<button class="btn ghost wide" type="button" data-aitest>'+T("试一下","Test it")+'</button><p class="calc-msg" id="aiMsg" aria-live="polite"></p>');
  const q=S.q,paint=()=>{const p=AI_PROV.find(x=>x.id===cur);q("#aiProv").value=cur;q("#aiKey").value=c.keys[cur]||"";q("#aiModel").value=c.models[cur]||"";q("#aiModel").placeholder=p.model||T("填视觉模型的名字","a vision model's name");
    q("#aiBaseL").hidden=cur!=="custom";q("#aiBase").value=c.base||"";q("[data-aikey]").hidden=!p.key;q("#aiMsg").textContent=""};
  const keep=()=>{c.keys[cur]=q("#aiKey").value.replace(/\s+/g,"");c.models[cur]=q("#aiModel").value.trim();if(cur==="custom")c.base=q("#aiBase").value.trim();c.prov=cur};
  paint();q("#aiProv").addEventListener("change",e=>{keep();cur=e.target.value;paint()});
  q("[data-aikey]").addEventListener("click",()=>{const u=(AI_PROV.find(x=>x.id===cur)||{}).key;if(!u)return;buzz(8);if(IN_APP)window.Capacitor.Plugins.BgNative.open({url:u,browser:true});else window.open(u,"_blank")});
  q("[data-aipaste]").addEventListener("click",async()=>{const t=await clipRead();if(t){q("#aiKey").value=t.trim().replace(/^bearer\s+/i,"").replace(/\s+/g,"");buzz(8)}});
  q("[data-aitest]").addEventListener("click",async e=>{keep();aiSave(c);const b=e.currentTarget,msg=q("#aiMsg");b.disabled=true;msg.textContent=T("在问…","Asking…");
    try{const r=await aiAsk(T("只回答两个字：好的","Reply with one word: OK"),null,400);msg.textContent=T("能用了 ✓ AI 回答：","Works ✓ The AI said: ")+r.trim().slice(0,40);buzz(12)}
    catch(err){msg.textContent=err.message;buzz([20,30,20])}b.disabled=false});
  q("[data-ok]").addEventListener("click",()=>{keep();aiSave(c);S.close();toast(T("已保存","Saved"))})}
if(window.p1Reg)p1Reg("ai",aiPanel);
window.aiReady=aiReady;window.aiPhotoFoods=aiPhotoFoods;window.aiPanel=aiPanel;
