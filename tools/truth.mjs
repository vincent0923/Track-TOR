/* Are the answers right? node tools/truth.mjs [word]        (part of the acceptance, docs/runbooks/acceptance.md)
   Three parts: "numbers" — made-up records whose answers were worked out by hand, and the same figure read everywhere it is
   shown; "bugs" — every bug the user reported that a browser can see, one check each, never taken out; "journey" — a finger
   goes from starting a session to the backup and back. With a word, only the checks whose name has it. APP=<folder>: another copy of the app (an old
   version with the bug still in: its check must fail there).
   A new bug: write its check first, see it fail, then fix it. An expected value here is changed only when the rule itself
   was changed on purpose, never to make a failing check pass. Exit code 1 when anything is wrong. */
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {launch,serve,open} from "./page.mjs";
const ROOT=process.env.APP||path.join(path.dirname(fileURLToPath(import.meta.url)),".."),ONLY=process.argv[2]||"";
const srv=await serve(ROOT),b=await launch(),T=[];const t=(part,name,fn)=>T.push({part,name,fn});
const eq=(got,want,what="")=>{const a=JSON.stringify(got),w=JSON.stringify(want);if(a!==w)throw new Error((what?what+"：":"")+"应该是 "+w+"，现在是 "+a)};
const yes=(v,what)=>{if(!v)throw new Error(what)};

/* ---------- records with known answers ---------- */
const E=(id,name,sets,target,x)=>Object.assign({id,name,en:name,unit:"个",sets,target,note:null,noteEn:null,tempo:null,kg:null},x);
const done=(sid,date,ex,sets)=>({sid,done:true,date,ex,sets:Object.fromEntries(ex.map((e,i)=>[e.id,sets[i].map(v=>({v,d:true}))]))});
const PU=E("pullup","引体向上",3,8),SQ=E("squat","深蹲",3,15),DAY=(ex,kind="push")=>({kind,zh:"综合",en:"All",ai:true,ex,at:1,n:0});
/* four sessions: Mon 14, Wed 16, Fri 18 December (a week of three) and Mon 21. Best pull-ups 8, 9, 9, 10 */
const HIST={sessions:{"push-01":done("push-01","2026-12-14",[PU,SQ],[[8,7,6],[15,15,15]]),"push-02":done("push-02","2026-12-16",[PU,SQ],[[9,7,6],[15,15,15]]),
    "push-03":done("push-03","2026-12-18",[PU,SQ],[[9,8,7],[15,15,15]]),"push-04":done("push-04","2026-12-21",[PU,SQ],[[10,8,7],[20,15,15]])},
  settings:{plan:{id:"custom",from:null,days:[DAY([PU,SQ])]},sex:"m",h:178,b:"1990-05",p:12,fat:3,w:68,buys:[]},
  metrics:Object.fromEntries(["2026-12-20","2026-12-21","2026-12-22","2026-12-23","2026-12-24","2026-12-25","2026-12-26"].map(d=>[d,{date:d,weight:70,active:400}])),
  /* a week of 2000 in and 2550 out: 550 a day, 3850 in all, half a kilo of fat at 7700 kcal a kilo */
  diet:Object.fromEntries(["2026-12-20","2026-12-21","2026-12-22","2026-12-23","2026-12-24","2026-12-25","2026-12-26"].map(d=>[d,{expendOverride:2550,items:[{name:"饭",p:100,c:200,f:50,veg:0,kcal:1200},{name:"面",p:20,c:100,f:10,veg:0,kcal:800}]}]))};
const hist=()=>JSON.parse(JSON.stringify(HIST));
const text=(pg,sel)=>pg.evaluate(s=>{const e=document.querySelector(s);return e?e.innerText.replace(/\s+/g," ").trim():null},sel);

/* ---------- numbers ---------- */
t("数字","主项最好成绩 10，圆环 83%",async()=>{const o=await open(b,srv.url,hist());await o.pg.evaluate(()=>show("prog"));await o.wait(400);
  eq(await o.pg.evaluate(()=>mainSeries().map(p=>p.y)),[8,9,9,10],"每次的最好");
  const r=await text(o.pg,'[data-gk="pullups"]');yes(/83%/.test(r)&&/\b10 个/.test(r),"圆环应该写 83% 和 10 个，现在写："+r)});
t("数字","热量：7 日共缺 3850，合 0.5 公斤脂肪",async()=>{const o=await open(b,srv.url,hist());
  eq(await o.pg.evaluate(()=>[intakeOf("2026-12-22"),burnOfDate("2026-12-22"),dietGapOf("2026-12-22"),gapAllTime()]),[2000,2550,550,{s:3850,c:7}]);
  await o.pg.evaluate(()=>show("prog"));await o.wait(400);const r=await text(o.pg,'[data-gk="fat"]');yes(/0\.50? ?kg/.test(r)&&/17%/.test(r),"减脂圆环应该是 0.5 kg、17%，现在写："+r)});
t("数字","基础代谢 1638（70 公斤、178、36 岁、男），消化 173",async()=>{const o=await open(b,srv.url,hist());
  /* 10×70 + 6.25×178 − 5×36 + 5 = 1637.5; 100×4×.25 + 200×4×.08 + 50×9×.02 = 173 */
  eq(await o.pg.evaluate(()=>[bmrOfDate("2026-12-26"),Math.round(tefFor([{p:100,c:200,f:50}],1650))]),[1637.5,173])});
t("数字","G：4 次训练、一周 3 日、最好 10 个",async()=>{const o=await open(b,srv.url,hist());
  /* 4×10; one week of three days 30; 10 reps ×50; no fat, waist or goal yet */
  eq(await o.pg.evaluate(()=>{const m={};coinBadges().forEach(x=>m[x.k]=x.pts);return [m.train,m.week,m.pr,m.plan,m.goal,coinTotal()-m.fat]}),[40,30,500,0,0,570])});
t("数字","上周小结和记录一致",async()=>{const d=hist();const o=await open(b,srv.url,d);
  await o.wait(1500);const w=await o.pg.evaluate(()=>(JSON.parse(localStorage.getItem("tracktor-p1-inbox")||"[]")).find(m=>m.k==="week"));yes(w,"没有写上周小结");
  eq([w.from,w.n,w.days,w.sets,w.main.v],["2026-12-14",3,3,18,9])});
/* the same set done in each place it can be done: every place that shows the best agrees */
for(const [k,n] of [["push","训练日"],["free","自由练"],["x","加练"]])t("数字","在「"+n+"」做到 11 个，每个地方都是 11",async()=>{const d=hist();
  if(k==="x")d.dayx={"2026-12-27":{date:"2026-12-27",xs:[{id:"pullup",name:"引体向上",unit:"个",sets:[{v:11,d:true}]}]}};
  else d.sessions[k==="free"?"free-01":"push-05"]=done(k==="free"?"free-01":"push-05","2026-12-27",[PU],[[11]]);
  const o=await open(b,srv.url,d);await o.pg.evaluate(()=>show("prog"));await o.wait(400);
  const ring=await text(o.pg,'[data-gk="pullups"]'),card=await text(o.pg,'.tile[data-k="pull"]');
  eq(await o.pg.evaluate(()=>[mainSeries().slice(-1)[0].y,coinBadges().find(x=>x.k==="pr").have]),[11,11],"最好成绩、G");
  yes(/\b11 个/.test(ring)&&/92%/.test(ring),"圆环写："+ring);yes(/\b11\b/.test(card),"主项卡写："+card)});

/* ---------- bugs reported before ---------- */
/* what the engine plans and asks after the sessions given (3 days apart, the last today) */
const engine=async(plan,sess)=>{const o=await open(b,srv.url,{sessions:Object.fromEntries(sess.map((s,i)=>{const sid="push-0"+(i+1),dd=27-3*(sess.length-1-i);return [sid,done(sid,"2026-12-"+dd,plan,plan.map((e,k)=>s[k]||[]))]})),settings:{plan:{id:"custom",from:null,days:[DAY(plan)]}}});
  return o.pg.evaluate(()=>({next:nextOf("push").ex.map(e=>e.sets+"×"+e.target),asks:Object.fromEntries(engAsks("push").map(a=>[a.id,a.opts.map(x=>x.k+(x.to&&x.to.target||""))]))}))};
t("旧错","排 7 组只做 1 组 11 个：不许建议 7×12",async()=>{const r=await engine([E("pullup","引体向上",7,11)],[[[11]]]);eq(r.next,["1×11"]);yes(!r.asks.pullup||!r.asks.pullup.some(x=>x==="rep12")||r.asks.pullup.length===0,"还在建议 "+r.asks.pullup)});
t("旧错","12 月 27 日那次：做了 5、4、5、5，不许再排 10",async()=>{const S={tempo:"3-1-1"},P=[E("diamond","钻石俯卧撑",3,12,S),E("chinup","反手引体",1,10),E("widepull","宽握引体",1,10),E("closepull","窄握引体",1,10),E("neutpull","对握引体",1,10),E("plank","平板支撑",2,60,{unit:"秒"}),E("kneeraise","悬垂举膝",3,10),E("pullup","引体向上",7,11),E("situp","仰卧起坐",3,15,S),E("squat","深蹲",3,15),E("std","标准俯卧撑",3,20,S)];
  const r=await engine(P,[[[12],[5],[4],[5],[5],[60],[9],[11],[15],[15],[20]]]);eq(r.next,["1×12","1×5","1×4","1×5","1×5","1×60","1×9","1×11","1×15","1×15","1×20"]);
  eq(r.asks,{chinup:["rep6"],widepull:["rep5"],closepull:["rep6"],neutpull:["rep6"]},"建议")});
t("旧错","真的每组都做到了，照样会建议往上加",async()=>{const r=await engine([E("pullup","引体向上",7,6)],[[[6,6,6,6,6,6,6]],[[6,6,6,6,6,6,6]]]);eq(r.next,["7×6"]);yes((r.asks.pullup||[]).includes("rep7"),"没有建议加到 7")});
t("旧错","没练过的握法不许随手排 10 个",async()=>{const o=await open(b,srv.url,hist());const v=await o.pg.evaluate(()=>moveEntry({id:"chinup",name:"反手引体",en:"Chin-ups",unit:"个"}).target);yes(v<=8,"最好 10 个，反手却排了 "+v)});
t("旧错","自己加的动作一直在练过的列表里",async()=>{const d=hist();d.dayx={"2026-12-10":{date:"2026-12-10",xs:[{id:"cm1",name:"标准引体",unit:"个",sets:[{v:6,d:true}]}]}};
  const o=await open(b,srv.url,d);yes(await o.pg.evaluate(()=>knownMoves().some(m=>m.id==="cm1")),"标准引体不见了")});
t("旧错","合并动作：记录一组不少，拆开后和原来一样",async()=>{const d=hist();d.dayx={"2026-12-10":{date:"2026-12-10",xs:[{id:"cm1",name:"标准引体",unit:"个",sets:[{v:6,d:true},{v:5,d:true}]}]}};
  const o=await open(b,srv.url,d);const r=await o.pg.evaluate(()=>{const sum=()=>Object.values(moveSetCounts()).reduce((a,x)=>a+x,0),rec=()=>JSON.stringify([setsOfMove("pullup"),setsOfMove("cm1"),setsOfMove("squat")]),a=sum(),r0=rec();
    mvMerge([["cm1","标准引体","标准引体",2]],{id:"pullup",zh:"引体向上",en:"Pull-ups",unit:"个"},"");const m=sum(),n=setsOfMove("pullup").length;mvUnmerge(0);return {a,m,n,back:sum(),same:rec()===r0}});
  eq(r,{a:26,m:26,n:14,back:26,same:true})});
t("旧错","目标有进步：信箱里有一封信",async()=>{const o=await open(b,srv.url,hist(),{"tracktor-milestones":JSON.stringify({})});
  await o.pg.evaluate(()=>show("prog"));await o.wait(5000);await o.pg.evaluate(()=>{state.dayx["2026-12-27"]={date:"2026-12-27",xs:[{id:"pullup",name:"引体向上",unit:"个",sets:[{v:11,d:true}]}]};lsSave();renderAll()});await o.wait(3500);
  yes(await o.pg.evaluate(()=>JSON.parse(localStorage.getItem("tracktor-p1-inbox")||"[]").some(m=>m.k==="goal")),"没有写信")});
t("旧错","目标超过了，圆环写 125%、200%，不停在 100%",async()=>{const d=hist();d.settings.p=8;const o=await open(b,srv.url,d,{"tracktor-milestones":JSON.stringify({pullups:100,"@pullups":"8"})});
  const r=await o.pg.evaluate(async()=>{const out=[],rd=()=>{const e=document.querySelector('[data-gk="pullups"] .ring');return [e.querySelector("b").textContent,+e.querySelector(".rv").dataset.off]};show("prog");out.push(rd());await new Promise(r=>setTimeout(r,4600));
    const box=()=>JSON.parse(localStorage.getItem("tracktor-p1-inbox")||"[]");out.push(box().filter(m=>m.k==="goal"&&m.gk==="pullups").length);
    state.dayx["2026-12-27"]={date:"2026-12-27",xs:[{id:"pullup",name:"引体向上",unit:"个",sets:[{v:11,d:true}]}]};lsSave();renderAll();out.push(rd()[0]);out.push(box().filter(m=>m.k==="goal"&&m.gk==="pullups").map(m=>[m.from,m.to]));
    const K="tracktor-p1-goalnext";out.push(!!(JSON.parse(localStorage.getItem(K)||"{}").pullups));
    for(const p of [5.5,.1]){state.settings.p=p;renderAll();out.push(rd()[0])}return out});
  eq(r,[["125%",0],0,"138%",[[124,136]],true,"200%","999%"],"超过后照实写、环是满的、以前就超过的不补庆祝、再进步写信、仍会请人换目标")});
t("旧错","引体大图：↑ 从几到几、共几个，总数和小卡一样",async()=>{const o=await open(b,srv.url,hist());eq(await o.pg.evaluate(async()=>{const bad=[];show("prog");
    for(const [r,v] of [[7,0],[14,1],[30,2],[60,3],[0,4]]){mainView=v;const d=document.createElement("div");d.innerHTML=mainCardHtml();const card=(d.querySelector(".td").textContent.match(/共 [\d,]+ 个/)||[""])[0];
      chartRange=r;metricSheet("pull");if(chartRange!==r)continue;const t=document.querySelector("#mDelta").textContent.trim(),p=recent(mainSeries(),r),a=p[0].y,z=p[p.length-1].y,want=(z>a?"↑ "+a+" 到 "+z+" 个 · ":z<a?"↓ "+a+" 到 "+z+" 个 · ":"")+card;if(!card||t!==want)bad.push(r+"："+t+" / 应该是 "+want)}return bad}),[],"每个时间范围")});
t("旧错","大图里时间范围只写一次",async()=>{const o=await open(b,srv.url,hist());eq(await o.pg.evaluate(()=>{const bad=[];let n=0;for(const m of METRICS.filter(m=>!m.plain&&m.pts().length>1))for(const r of [30,0]){chartRange=r;try{metricSheet(m.k)}catch(e){continue}const h=document.querySelector("#sheet .mhead"),L=document.querySelector("#mLab");if(!h||!L)continue;n++;
    const d=(L.textContent.match(/\d+/)||[""])[0],rest=[...h.children].filter(x=>x!==L&&x.id!=="mSide").map(x=>x.textContent).join(" ");if(d&&new RegExp("(^|\\D)"+d+" ?日").test(rest))bad.push(m.k+"："+rest)}return [bad,n>3]}),[[],true])});
t("旧错","只能单击的键按久了，照样算单击",async()=>{const o=await open(b,srv.url,hist());await o.hold('[data-act="hopen"].hchev',800);await o.wait(500);eq(await o.pg.evaluate(()=>document.querySelector(".hchev").getAttribute("aria-expanded")),"true","训练卡展开")});
/* half a second for all that moves by itself: read from the style sheets as the browser has them, and caught as panels, pages and cards move.
   Left out: a touch's own reaction (up to .13s), loops, and the parts of something longer (the dust wiped off, .4s after 1.1s) */
t("旧错","动画只有两档：0.2 秒和 0.35 秒",async()=>{const o=await open(b,srv.url,hist());const bad=await o.pg.evaluate(async()=>{const out=new Set(),sec=v=>v.split(",").map(x=>parseFloat(x)*(/ms$/.test(x.trim())?.001:1)),short=x=>x>.13&&x<.499&&x!==.2&&x!==.35;
    const walk=rs=>{for(const r of rs){if(r.style&&r.selectorText&&!/#dust/.test(r.selectorText)){sec(r.style.transitionDuration||"0s").forEach(x=>short(x)&&out.add(r.selectorText+" "+x+"s"));
      if(!/infinite/.test(r.style.animationIterationCount))sec(r.style.animationDuration||"0s").forEach(x=>short(x)&&out.add(r.selectorText+" "+x+"s"))}if(r.cssRules)walk(r.cssRules)}};
    for(const s of document.styleSheets)walk(s.cssRules);
    const an=Element.prototype.animate;Element.prototype.animate=function(k,o){const d=typeof o==="number"?o:o&&o.duration;if(d>130&&d<499&&d!==200&&d!==350)out.add("js "+(this.className||this.tagName)+" "+d+"ms");return an.call(this,k,o)};
    const z=ms=>new Promise(f=>setTimeout(f,ms));for(const v of ["prog","diet","train","prog"]){show(v);await z(250)}
    document.querySelector('.tile[data-k=wt] .tchart').click();await z(700);closeSheet();await z(700);document.querySelector('[data-act=mainv]').click();await z(700);
    pgOpen(()=>coinSheet(true));await z(700);pgBack();await z(700);tileEdit=true;renderProgView();await z(600);document.querySelector(".tile .tx").click();await z(700);editCancel();await z(700);return [...out]});eq(bad,[],"不在两档里的")});
/* the day before had 2550 out and 2371 in: 179 is the smallest of the week, though the chart starts at 0 */
t("旧错","大图的最低、最高是真的记录，不是坐标轴和目标",async()=>{const d=hist();d.diet["2026-12-23"].items[0].kcal=1571;d.metrics["2026-12-20"].waist=84;d.metrics["2026-12-26"].waist=83;d.settings.z=78;const o=await open(b,srv.url,d),g=k=>o.pg.evaluate(k=>{metricSheet(k);return [...document.querySelectorAll("#sheet .mfoot .pill")].slice(0,2).map(e=>e.innerText.replace(/[^\d.]/g,""))},k);
  eq(await g("dgap"),["179","550"],"热量盈缺");eq(await g("waist"),["83.0","84.0"],"腰围");eq(await g("wt"),["70.0","70.0"],"体重")});
t("旧错","缺口到处写法一样：缺的不带负号，超的带加号",async()=>{const d=hist();d.diet["2026-12-25"].items[0].kcal=2000;const o=await open(b,srv.url,d);await o.pg.evaluate(()=>show("diet"));
  eq(await o.pg.evaluate(()=>[...document.querySelectorAll(".archc .dr .pill")].map(e=>e.innerText.trim())),["550","+250","550"])});
t("旧错","每种记账目标的颜色都不一样",async()=>{const o=await open(b,srv.url,hist());eq(await o.pg.evaluate(()=>{dietSheet();const c=[...document.querySelectorAll("#sheet .kd")].map(e=>getComputedStyle(e).backgroundColor);return [c.length,new Set(c).size]}),[5,5])});
t("旧错","删掉的都能撤销，撤销后和原来一模一样",async()=>{const d=hist();d.settings.tpls=[];d.dayx={"2026-12-23":{date:"2026-12-23",xs:[{id:"cm1",name:"俯卧撑。",unit:"个",sets:[{v:8,d:true},{v:7,d:true}]}]}};const o=await open(b,srv.url,d),pg=o.pg;
  const rec=()=>pg.evaluate(()=>{const c=o=>JSON.stringify(o,(k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(a=>[a,v[a]])):v),p=pack();return c([p.s,p.m,p.d,p.dx,p.g])});
  const undo=async(what,go)=>{const was=await rec();await go();await o.wait(120);yes(await rec()!==was,what+"：没删掉");yes(await pg.evaluate(()=>{const b=document.querySelector("#toast.on button");if(b)b.click();return !!b}),what+"：没有撤销键");await o.wait(120);eq(await rec(),was,what)};
  await undo("训练里的一组",async()=>{await pg.evaluate(()=>{p1OpenDay("2026-12-21");document.querySelector("[data-act=dedit]").click();document.querySelector("[data-act=ddel]").click()})});
  await undo("整次训练",async()=>{await pg.evaluate(()=>{p1OpenDay("2026-12-21");document.querySelector("[data-act=dedit]").click();document.querySelector("[data-act=dreset]").click()})});
  await undo("加练的一组",async()=>{await pg.evaluate(()=>p1OpenDay("2026-12-23"));await o.wait(300);await o.hold(".xchip",700);await o.wait(300);await pg.evaluate(()=>document.querySelector("[data-sm=drop]").click())});
  await undo("一天的饮食",async()=>{await pg.evaluate(()=>{closeSheet(true);openDietEntryModal("2026-12-24");document.querySelector("#ddelDayBtn").click()})});
  await undo("体重",async()=>{await pg.evaluate(()=>openRecord("weight","2026-12-24"));await o.wait(400);await o.hold("[data-recdel]",700)});
  /* a template: the days that follow it follow it again */
  await pg.evaluate(()=>{state.settings.plan.days[0].tpl="T1";state.settings.tpls=[{id:"T1",d:0,zh:"甲",en:"A",ex:[{id:"pullup",name:"引体向上",en:"引体向上",unit:"个",sets:3,target:8}]}];lsSave()});
  await undo("模板",async()=>{await pg.evaluate(()=>TPL.edit(state.settings.tpls[0]));await o.wait(400);await pg.evaluate(()=>document.querySelector("[data-tdel]").click())});
  /* in a session: a set, then a whole move; what was done stays done */
  await pg.evaluate(()=>{const d=heroDeck()[0];startRun(d.sid||d.p.sid);tickSet()});await o.wait(300);
  await undo("专注页的一组",()=>pg.evaluate(()=>dropRunSet(0)));await undo("专注页的动作",()=>pg.evaluate(()=>runUndo("x",()=>dropRunMove(0))));
  eq(await pg.evaluate(()=>[run.doc===state.sessions[run.sid],run.sets.every((a,i)=>a===run.doc.sets[run.p.ex[i].id])]),[true,true],"撤销以后接着练，记得进去");
  /* something else done meanwhile: the key goes, so nothing newer is lost */
  await pg.evaluate(()=>{dropRunSet(1);tickSet()});await o.wait(500);eq(await pg.evaluate(()=>!!document.querySelector("#toast.on button")),false,"又打了勾以后，撤销键该收起来")});
t("旧错","提示条按字数留，长的看得完",async()=>{const o=await open(b,srv.url,hist());eq(await o.pg.evaluate(()=>[toastMs("好了"),toastMs("一二三四五六七八九十一二三四五六七八九十")]),[3000,5500])});
t("旧错","写在代码和零件变量里的动画也是那两档",async()=>{const bad=[],D=process.env.APP||new URL("..",import.meta.url).pathname,fs=await import("node:fs");for(const d of ["js","css/parts"])for(const n of fs.readdirSync(D+"/"+d)){const s=fs.readFileSync(D+"/"+d+"/"+n,"utf8");
  for(const m of s.matchAll(d==="js"?/style\.transition="([^"]+)"/g:/--[a-z-]+-move:([^;}]+)/g))for(const x of m[1].matchAll(/(\d*\.\d+)s/g))if(+x[1]>.13&&+x[1]<.5&&+x[1]!==.2&&+x[1]!==.35)bad.push(n+" "+m[1])}eq(bad,[])});
t("旧错","换了天数的卡不会自己变回去，换页回来才变回",async()=>{const o=await open(b,srv.url,hist());await o.pg.evaluate(()=>{const s=setTimeout;window.setTimeout=(f,ms,...a)=>s(f,ms>=15000?50:ms,...a);show("diet");gapNext()});const r=()=>o.pg.evaluate(()=>gapR);const n=await r();yes(n!==14,"没换");await o.wait(400);eq(await r(),n,"过一会儿");await o.pg.evaluate(()=>{show("prog");show("diet")});eq(await r(),14,"换页回来")});
t("旧错","翻过的训练卡换页回来才翻回，没动过就不重画",async()=>{const d=hist();d.settings.plan="cyclist";const o=await open(b,srv.url,d);eq(await o.pg.evaluate(()=>{show("train");const a=heroI,n=VDV;show("diet");show("train");const same=VDV===n&&heroI===a;heroI=a+1;renderTrainView();const moved=heroI!==a;show("diet");show("train");return [same,moved,heroI===a]}),[true,true,true])});
/* 224 days of resting heart rate, falling: the figure says which day it is, the average says of how long, the change is the drawn line's own two ends */
t("旧错","大图的大数字都说清是什么，涨跌是均线的头和尾",async()=>{const d=hist();for(let i=0;i<224;i++){const x=new Date(Date.UTC(2026,11,17-i)).toISOString().slice(0,10);d.metrics[x]=Object.assign(d.metrics[x]||{date:x},{rhr:50+Math.floor(i/20),hrv:70-Math.floor(i/20),waist:80})}
  const o=await open(b,srv.url,d);const g=(k,r)=>o.pg.evaluate(([k,r])=>{chartRange=r;metricSheet(k);const q=s=>{const e=document.querySelector("#sheet "+s);return e?e.innerText.replace(/\s+/g," ").trim():""},m=METRICS.find(x=>x.k===k),src=m.pts();let ends=[];if(m.ma){const L=recent(maOf(src,maW(m,r)),r);ends=[Math.round(L[0].y),Math.round(L[L.length-1].y)]}
    const v=recent(src,r).map(p=>p.y);return {lead:q("#mBig .lead"),side:q("#mSide"),delta:q("#mDelta"),ends,av:Math.round(v.reduce((a,c)=>a+c,0)/v.length)}},[k,r]);
  for(const k of ["rhr","hrv"])for(const r of [0,90]){const x=await g(k,r),n=await o.pg.evaluate(r=>r||dnum(today())-dnum("2026-05-08")+1,r);eq(x.lead,"12.17",k+" 是哪天的数");yes(x.side.startsWith(String(x.av))&&x.side.includes(n+" 日平均"),k+" 平均："+x.side);yes(x.delta.includes("均线")&&x.delta.includes(x.ends.join(" → ")),k+" "+r+" 均线 "+x.ends+"："+x.delta)}
  eq((await g("wt",30)).lead,"7 日均","体重");eq((await g("waist",30)).lead,"12.17","腰围")});
/* replies in COROS's own layout, made-up numbers; which tools a sync asks for is written down */
const COROS_FAKE=()=>{window.asked=[];const day=n=>{const d=new Date(Date.UTC(2026,11,27-n)).toISOString().slice(0,10);return d},esc=s=>JSON.stringify(s);
  mcpReady=true;mcp={callTool:async(_,tool,a)=>{asked.push(tool);const say=t=>({content:[{type:"text",text:esc(t)}]});
    if(tool==="queryDailyHealthData"&&a.metrics==="heartRate")return say("Daily Health Data — "+a.startDate+" to "+a.endDate+"\n\n"+[0,1,2,3].map(n=>"--- "+day(n).replace(/-/g,"")+" ---\nHeart Rate: Avg 7"+n+" bpm | Min 44 bpm | Max 111 bpm\nTest RHR: "+(n===2?"No data":(51+n)+" bpm")).join("\n\n"));
    if(tool==="querySleepHrv")return say("Sleep HRV — 2026-10-29 to 2026-12-27\n===\nNote: dates are wake-up days (each value comes from the night that ended that morning).\n\nHRV Assessment — Last 60 days\n===\n\n2026-12-27:\n  HRV Avg: 71 ms — Above normal\n  Normal Range: 49 - 63 ms\n\nSleep HRV Time Series — Last 60 days\n===\n\n2026-12-26:\n  timestamp=1, timezone=44, hrv=28 ms, status=4");
    if(tool==="queryUserInfo")return say("Weight: 70.5 kg");
    const e=new Error("Unknown tool: "+tool);e.code="mcp_error";throw e}};
  for(const f of ["-hrvbf","-sleepbf","-rhrbf"])localStorage.setItem(LS+f,"done")};
t("旧错","大图的同步键只同步那一项，静息心率读得进来",async()=>{const o=await open(b,srv.url,hist());await o.pg.evaluate(COROS_FAKE);
  const go=k=>o.pg.evaluate(async k=>{asked.length=0;chartRange=0;metricSheet(k);document.querySelector("#sheet .msyncb").click();await new Promise(r=>setTimeout(r,700));return [...new Set(asked)]},k);
  eq(await go("rhr"),["queryDailyHealthData"],"静息心率问了什么");
  eq(await o.pg.evaluate(()=>["27","26","25","24"].map(d=>{const m=state.metrics["2026-12-"+d];return m&&m.rhr!=null?m.rhr:null})),[51,52,null,54],"没有静息心率的那天不拿平均心率顶替");
  eq(await go("hrv"),["querySleepHrv"],"HRV 问了什么");eq(await o.pg.evaluate(()=>[state.metrics["2026-12-27"].hrv,(state.metrics["2026-12-26"]||{}).hrv==null]),[71,true],"「Last 60 days」不是 HRV");
  eq(await go("wt"),["queryUserInfo"],"体重问了什么")});
t("旧错","高驰改了查询名：读到新写法就恢复，不用装新包；坏的写法不收",async()=>{const o=await open(b,srv.url,hist());await o.pg.evaluate(COROS_FAKE);
  const src=fs.readFileSync(new URL("../js/corosmap.js",import.meta.url),"utf8"),cur=JSON.parse(src.slice(src.indexOf("{"),src.lastIndexOf("}")+1)),next=JSON.parse(JSON.stringify(cur));next.n=99;next.q.rhr=[{tool:"gone",args:{},get:{rhr:{re:"x(1)"}}},{tool:"restingNew",args:{a:"$from"},day:"(\\d{4})/(\\d{2})/(\\d{2})",need:"rhr",get:{rhr:{re:"= (\\d+)"}}}];
  let serve=next;await o.pg.route("**/Track-TOR/js/corosmap.js*",r=>r.fulfill({body:"/* x */ window.COROS_BUILT="+JSON.stringify(serve)+";",headers:{"access-control-allow-origin":"*"}}));
  const run=()=>o.pg.evaluate(async()=>{const C=window.Capacitor,was=mcp.callTool;window.Capacitor={isNativePlatform:()=>true};mcp.callTool=async(s,t,a)=>{if(t==="restingNew")return {content:[{type:"text",text:"2026/12/27 = 49\n2026/12/26 = 48"}]};const e=new Error("x");e.code="mcp_error";throw e};
    const ok=await syncOne("rhr");mcp.callTool=was;window.Capacitor=C;return [ok,(state.metrics["2026-12-27"]||{}).rhr||null,corosMap.get().n]});
  eq(await run(),[true,49,99]);
  eq(await o.pg.evaluate(async t=>{const B=JSON.parse(t),x=JSON.parse(t);x.q.hrv[0].day="(";const y=JSON.parse(t);delete y.q.sleep;return [B,x,y].map(corosMap.good)},JSON.stringify(cur)),[true,false,false],"写法文件")});
t("旧错","一项读不到，别的照样进来；停了几天写一封信，没戴表睡觉不写",async()=>{const d=hist();const put=(n,v)=>{const x=new Date(Date.UTC(2026,11,27-n)).toISOString().slice(0,10);d.metrics[x]=Object.assign(d.metrics[x]||{date:x},v)};
  for(let i=0;i<30;i++)put(i,{active:300,steps:5000,sleep:80,sleepH:7,hrv:50,...(i>=9?{rhr:52}:{})});
  const o=await open(b,srv.url,d);const L=()=>o.pg.evaluate(()=>JSON.parse(localStorage.getItem("tracktor-p1-inbox")||"[]").filter(m=>m.k==="cstop").map(m=>m.w+m.d));
  await o.pg.evaluate(()=>{corosStall({});corosStall({})});eq(await L(),["rhr2026-12-18"],"静息心率停了九天");
  await o.pg.evaluate(async()=>{const id=JSON.parse(localStorage.getItem("tracktor-p1-inbox")).find(m=>m.k==="cstop").id;inboxOpen();document.querySelector('[data-letter="'+id+'"]').click();await new Promise(r=>setTimeout(r,500))});yes(/静息心率/.test(await text(o.pg,"#sheet .lbody")),"信打不开");
  await o.pg.evaluate(()=>{localStorage.removeItem("tracktor-p1-inbox");Object.values(state.metrics).forEach(m=>{if(m.date>"2026-12-18"){delete m.sleep;delete m.sleepH;delete m.hrv;delete m.rhr}});corosStall({})});eq(await L(),[],"几晚没戴表");
  await o.pg.evaluate(COROS_FAKE);const r=await o.pg.evaluate(async()=>{await doSync();return [Object.keys(syncBad).sort(),state.metrics["2026-12-27"].rhr,state.metrics["2026-12-27"].hrv]});eq(r,[["active","sleep"],51,71],"睡眠读不到时")});
t("旧错","「告诉开发者」写清哪一项停了，不带健康数据、账号和令牌",async()=>{const d=hist();for(let i=9;i<20;i++){const x=new Date(Date.UTC(2026,11,27-i)).toISOString().slice(0,10);d.metrics[x]=Object.assign(d.metrics[x]||{date:x},{rhr:57,hrv:63,sleep:83})}
  const o=await open(b,srv.url,d);const r=await o.pg.evaluate(async()=>{mcpReady=true;mcp={callTool:async()=>{const e=new Error("Unknown tool for me@example.com id 482629395062 tokenabcdefghijklmnopqrstuvwxyz0123");e.code="mcp_error";throw e}};await syncOne("rhr");
    const one=corosReport("rhr"),all=corosReport();inboxAdd({id:"cstop:t",k:"cstop",w:"rhr",d:"2026-12-18"});inboxOpen();document.querySelector('[data-letter="cstop:t"]').click();await new Promise(r=>setTimeout(r,500));return {one,all,key:!!document.querySelector('#sheet [data-ctell="rhr"]')}});
  yes(r.key,"信里没有键");yes(/静息心率/.test(r.one.subject)&&/最后一次 2026-12-18/.test(r.one.body)&&/Unknown tool/.test(r.one.body)&&/v\d/.test(r.one.body),"内容："+r.one.body);
  for(const x of [r.one.body,r.all.body])yes(!/example|482629|tokenabc|\b57\b|\b63\b|\b83\b/.test(x),"带了不该带的："+x);yes(/睡眠/.test(r.all.body)&&/HRV/.test(r.all.body),"全部："+r.all.body)});
t("旧错","MD 碟四角没有照片的白底，贴纸位只有五种",async()=>{const o=await open(b,srv.url,{metrics:{}});
  const r=await o.pg.evaluate(async()=>{const bad=[],ids=Object.keys(MD_SHELLS),c=document.createElement("canvas");c.width=c.height=768;const g=c.getContext("2d",{willReadFrequently:true});
    for(const id of ids){const im=new Image();im.src="img/mdflow/"+id+".webp";await im.decode();g.clearRect(0,0,768,768);g.drawImage(im,0,0);const d=g.getImageData(0,0,768,768).data;let n=0;
      /* down each corner's diagonal: white right at the edge, and clearly darker a little further in */
      for(const [u,v] of [[0,0],[1,0],[0,1],[1,1]]){const px=k=>{const i=((v?767-k:k)*768+(u?767-k:k))*4;return d[i+3]<250?-1:Math.min(d[i],d[i+1],d[i+2])};let k=0;while(k<60&&px(k)<0)k++;
        if(px(k+1)>244&&Math.min(...[4,6,8,10,12,14,16,18].map(j=>px(k+j)))<232)n++}
      if(n>1)bad.push(id)}
    return {bad,n:ids.length,at:[...new Set(Object.values(MD_SHELLS).map(x=>x.at||""))]}});
  yes(r.n>100,"碟数："+r.n);yes(!r.bad.length,"有白底："+r.bad.join("、"));yes(r.at.length<=5,"贴纸位有 "+r.at.length+" 种")});
t("旧错","换时间范围不会停在不够两个记录的一段",async()=>{const d=hist();for(let i=0;i<60;i++){const x=new Date(Date.UTC(2026,11,10-i)).toISOString().slice(0,10);d.metrics[x]=Object.assign(d.metrics[x]||{date:x},{rhr:50+i%5})}
  const o=await open(b,srv.url,d);eq(await o.pg.evaluate(()=>{const bad=[];chartRange=7;metricSheet("rhr");for(let i=0;i<M_RANGES.length+1;i++){if(!document.querySelector("#sheet #chart"))bad.push(chartRange);document.querySelector("#sheet .mhead").click()}return bad}),[])});
t("旧错","i 都在面板或卡片的右下角",async()=>{const o=await open(b,srv.url,hist()),bad=[];
  const at=(n,box,open)=>o.pg.evaluate(async([n,box,src])=>{(0,eval)("("+src+")")();await new Promise(r=>setTimeout(r,700));const B=[...document.querySelectorAll(box)].pop(),i=B&&[...B.querySelectorAll(".hwhy:not(.hask)")].filter(e=>e.offsetParent)[0];if(!i)return n+" 没有 i";
    const r=i.getBoundingClientRect(),c=B.getBoundingClientRect(),low=[...B.querySelectorAll("button,input")].filter(e=>e!==i&&e.offsetParent&&!e.matches("[data-ok]")&&e.getBoundingClientRect().top>r.bottom);return c.right-r.right>32||low.length||r.top<c.top+40?n+" "+Math.round(c.right-r.right)+" "+low.length:""},[n,box,String(open)]);
  bad.push(await at("静息心率","#sheet",()=>{state.metrics["2026-12-26"]=Object.assign(state.metrics["2026-12-26"]||{date:"2026-12-26"},{rhr:50});state.metrics["2026-12-27"]=Object.assign(state.metrics["2026-12-27"]||{date:"2026-12-27"},{rhr:51});chartRange=0;metricSheet("rhr")}));
  bad.push(await at("App 图标","#sheet",()=>{iconSheet()}));bad.push(await at("训练卡",".hcard",()=>{pgReset();closeSheet();engAsks=()=>[];show("train");renderAll()}));
  bad.push(await at("蛋白质","body>.mask .form-body",()=>{openProtein()}));await o.pg.evaluate(()=>{document.querySelectorAll("body>.mask").forEach(m=>m.remove());localStorage.setItem("tracktor-coros-token",JSON.stringify({access_token:"x",expires_at_epoch:4e9}))});
  bad.push(await at("高驰","body>.mask .form-body",()=>{p1Open("coros")}));eq(await o.pg.evaluate(async()=>{const t=document.querySelector("[data-srcabout]"),a=[t.offsetHeight>0,t.innerText.length>20||t.textContent.length>20];document.querySelector("[data-srci]").click();await new Promise(r=>setTimeout(r,600));return [...a,t.offsetHeight>20]}),[false,true,true],"高驰的说明先收着，点 i 才展开");
  eq(bad.filter(Boolean),[])});
t("旧错","设定里能进整理卡片",async()=>{const o=await open(b,srv.url,hist());for(const v of ["prog","diet","train"]){await o.pg.evaluate(v=>{show(v);meSheet()},v);await o.wait(400);await o.pg.evaluate(()=>document.querySelector("[data-act=arrgo]").click());await o.wait(500);eq(await o.pg.evaluate(()=>{const r=[!!(tileEdit||arrEdit),!!document.querySelector(".view.on .editing,.view:not([hidden]) .editing"),!!document.querySelector("#sheet.on")];editCancel();return r}),[true,true,false],v);await o.wait(300)}});
t("旧错","像键的都选得到，回车能按",async()=>{const o=await open(b,srv.url,hist());eq(await o.pg.evaluate(()=>{const L=[];for(const v of ["prog","diet","train"]){show(v);L.push(...[...document.querySelectorAll("#v-"+v+" [role=button]:not(button)")].filter(e=>e.tabIndex<0).map(e=>e.className))}return L}),[]);
  await o.pg.evaluate(()=>{show("diet");document.querySelector(".gchart").focus()});await o.pg.keyboard.press("Enter");await o.wait(300);yes(await o.pg.evaluate(()=>!!document.querySelector("#sheet.on")),"回车没打开图表")});
/* a finger rests a second on each part of a card in turn: every one starts the arranging, and nothing in the cards answers after */
t("旧错","长按卡片哪里都能进入整理，进去后里面点不了",async()=>{const o=await open(b,srv.url,hist()),bad=[];
  const spots={prog:['.goalcard .eyebrow','.tile[data-k=pull] .tl','.tile[data-k=pull] .tv','.tile[data-k=pull] .bkf','.tile[data-k=pull] .bricks','.tile[data-k=wt] .tl','.tile[data-k=wt] .tv','.tile[data-k=wt] .tchart'],diet:['.dtoday','.dtile[data-k=gap] .bricks','.dtile[data-k=gap] .big','.dtile[data-k=arch]'],train:['.dtile[data-k=hero] .big,.dtile[data-k=hero] h2','.dtile[data-k=cal] .dd']};
  for(const v in spots)for(const s of spots[v]){const n=await o.pg.evaluate(([v,s])=>{show(v);const e=document.querySelector("#v-"+v).querySelector(s);if(e)e.scrollIntoView({block:"center"});return !!e},[v,s]);if(!n){bad.push(v+" 没有 "+s);continue}
    await o.wait(350);const q="#v-"+v+" "+s.split(",").join(",#v-"+v+" ");await o.hold(q,1150);await o.wait(150);
    if(!await o.pg.evaluate(()=>{const on=!!(tileEdit||arrEdit)&&!document.querySelector("#sheet.on");editCancel();return on}))bad.push(v+" "+s);await o.pg.evaluate(()=>closeSheet(true));await o.wait(100)}
  eq(bad,[],"按了没进整理的地方");
  await o.pg.evaluate(()=>{show("prog");tileEdit=true;renderProgView();document.querySelector(".tile[data-k=pull] .bk").scrollIntoView({block:"center"})});await o.wait(300);
  /* by place: a card that wiggles never holds still for tap() */
  const at=q=>o.pg.evaluate(q=>{const e=document.querySelector(q);e.scrollIntoView({block:"center"});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},q);
  for(const q of ['.tile[data-k=pull] .bk:last-child i:last-child','.goalcard .ring']){const [x,y]=await at(q);await o.drag(x,y,x,y,2);await o.wait(400)}
  eq(await o.pg.evaluate(()=>[document.querySelectorAll(".bkread.on,.bk.hot").length,!!document.querySelector("#sheet.on"),tileEdit]),[0,false,true],"整理时的读数、面板");
  /* the grip still drags, and a finger that scrolls from the bricks starts nothing */
  const ks=()=>o.pg.evaluate(()=>[...document.querySelectorAll(".bento .tile")].map(e=>e.dataset.k)),k0=await ks(),p=await o.pg.evaluate(()=>{const c=[...document.querySelectorAll(".bento .tile")].slice(1,3);c[0].scrollIntoView({block:"center"});const g=c[0].querySelector(".grip").getBoundingClientRect(),t=c[1].getBoundingClientRect();return [g.left+12,g.top+12,t.right-20,t.bottom-20]});
  await o.drag(...p);await o.wait(400);yes((await ks()).join()!==k0.join(),"握把拖不动了");await o.pg.evaluate(()=>editCancel());await o.wait(600);
  const y=await o.pg.evaluate(()=>{const e=document.querySelector(".tile[data-k=pull] .bricks");e.scrollIntoView({block:"center"});const r=e.getBoundingClientRect();return [r.left+60,r.top+r.height/2]});
  await o.drag(y[0],y[1],y[0],y[1]-80,70);await o.wait(1100);yes(!await o.pg.evaluate(()=>tileEdit),"滚页面时进了整理")});
/* frame by frame: the card closed is still there fading, the ones after it slide over, none jumps */
for(const [v,box,sel,add,show] of [["prog",".bento",".tile","tadd","tshow"],["diet",".dtiles",".dtile","arradd","arrshow"]])t("旧错","整理时关掉、加回卡片：是减号，会慢慢变，不跳（"+(v==="prog"?"统计":"饮食")+"）",async()=>{const o=await open(b,srv.url,hist());
  const r=await o.pg.evaluate(async([v,box,sel,add,show])=>{window.show(v);const z=ms=>new Promise(f=>setTimeout(f,ms)),fr=()=>new Promise(requestAnimationFrame);await z(500);
    if(v==="prog"){tileEdit=true;renderProgView()}else{arrEdit="diet";renderDietView()}await z(500);
    const root=document.querySelector("#v-"+v),cards=()=>[...root.querySelectorAll(box+" "+sel)],mid=e=>{const r=e.getBoundingClientRect();return r.top+r.height/2},c=cards()[0],k=c.dataset.k,next=cards()[1].dataset.k,q=()=>root.querySelector(sel+'[data-k="'+next+'"]'),y0=mid(q());
    const out={line:(c.querySelector(".tx svg").innerHTML.match(/<path/g)||[]).length+c.querySelector(".tx path").getAttribute("d")};
    c.querySelector(".tx").click();await fr();await fr();out.stays=c.isConnected&&+getComputedStyle(c).opacity>.3;out.first=Math.abs(mid(q())-y0);await z(700);out.moved=Math.abs(mid(q())-y0);out.gone=!root.querySelector(sel+'[data-k="'+k+'"]')&&!c.isConnected;
    root.querySelector('[data-act='+add+']').click();await z(500);document.querySelector('#sheet [data-act='+show+']').click();await fr();await fr();
    const n=root.querySelector(sel+'[data-k="'+k+'"]');out.grows=+getComputedStyle(n).opacity<.5;await z(1000);out.back=+getComputedStyle(n).opacity;return out},[v,box,sel,add,show]);
  eq(r.line,"1M6 12h12","关掉键的图标");yes(r.stays,"关掉的卡当场消失");yes(r.moved>20&&r.first<r.moved/2,"后面的卡跳过去了："+r.first+" / "+r.moved);yes(r.gone,"关掉的卡还在");yes(r.grows&&r.back===1,"加回的卡是突然出现的")});
t("旧错","在底栏上左右划会换页",async()=>{const o=await open(b,srv.url,hist()),r=await o.pg.locator(".dock").boundingBox(),y=r.y+r.height/2;await o.pg.evaluate(()=>show("train"));await o.wait(400);
  const was=await o.pg.evaluate(()=>cur);await o.drag(r.x+r.width/2,y,r.x+r.width-12,y);await o.wait(600);yes(await o.pg.evaluate(()=>cur)!==was,"划了没反应")});
t("旧错","按住打完最后一个勾，松手不会误点到练完页的键",async()=>{const d=hist();d.settings.plan.days=[DAY([E("squat","深蹲",1,15)])];const o=await open(b,srv.url,d);await o.pg.evaluate(()=>{delete state.settings.nx;startRun(heroDeck()[0].p.sid);run.sets.forEach((a,i)=>a.forEach((x,j)=>{x.d=!(i===0&&j===0)}));renderFocus()});await o.wait(600);
  await o.hold(".tickb[data-tick]",900);await o.wait(1500);yes(await o.pg.evaluate(()=>!!run&&!!run.finished&&document.querySelector("#focus").classList.contains("on")),"练完页一出来就关掉了")});
t("旧错","同一首歌每次配到同一张碟",async()=>{const o=await open(b,srv.url,hist());eq(await o.pg.evaluate(()=>{const k=mdInks(MD_SHELLS.mint),f={pal:k,lab:k[0].q},ids=Object.keys(MD_SHELLS);const a=[ids,ids.slice().reverse()].map(l=>mdPickDisc(l,f,"歌|人"));return a[0]===a[1]&&ids.includes(a[0])}),true)});
t("旧错","每张 MD 碟都抽得到，没有一张老出现",async()=>{const o=await open(b,srv.url,hist()),C=JSON.parse(fs.readFileSync(new URL("mdcovers.json",import.meta.url),"utf8"));
  const r=await o.pg.evaluate(C=>{const ids=Object.keys(MD_SHELLS),n=Object.fromEntries(ids.map(i=>[i,0]));let all=0;C.forEach((c,k)=>{const f={pal:c.slice(0,-1).map(v=>({q:v.slice(0,3),w:v[3]})),lab:c[c.length-1]};for(let s=0;s<8;s++){n[mdPickDisc(ids,f,"歌"+k+"|"+s)]++;all++}});
    const l=ids.map(i=>[i,n[i]/all*ids.length]).sort((a,b)=>a[1]-b[1]);return {never:l.filter(x=>x[1]<.1).map(x=>x[0]),low:l.filter(x=>x[1]<.5).length,top:l[l.length-1]}},C);
  yes(!r.never.length,"几乎抽不到："+r.never.join("、"));yes(r.low<=3,r.low+" 张的机会不到平均的一半");yes(r.top[1]<4,r.top[0]+" 出现太多："+r.top[1].toFixed(1)+" 倍")});
t("旧错","设定里的每一页都打得开、退得回",async()=>{const o=await open(b,srv.url,hist());for(const k of ["plan","profile","goals","sources","coros","table","aifmt","backup","report","merge"]){await o.pg.evaluate(()=>{meSheet()});await o.pg.evaluate(k=>p1Open(k),k);await o.wait(250);
    yes(await o.pg.evaluate(()=>PG.on),k+" 没打开");await o.pg.evaluate(()=>pgReset());await o.wait(80)}});

t("旧错","训练卡翻到一半再点，不会没反应",async()=>{const d=hist();d.settings.plan.days=[DAY([PU]),DAY([SQ],"pull"),DAY([E("std","标准俯卧撑",3,10)],"third")];const o=await open(b,srv.url,d);
  eq(await o.pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),top=()=>document.querySelector('.fstack[data-fs="hero"] .fs-top h2').innerText,want=i=>LAB(heroDeck()[i%heroDeck().length].p),out=[];heroI=0;renderAll();
    heroFlip();await w(60);heroFlip();await w(900);out.push(top().trim()===want(2));heroI=0;renderAll();heroFlip();await w(300);heroFlip();await w(900);out.push(top().trim()===want(2));
    const c=document.querySelector('.fstack[data-fs="hero"] .fs-top');out.push(/none|matrix\(1, 0, 0, 1, 0, 0\)/.test(getComputedStyle(c).transform));return out}),[true,true,true],"翻走时点、转进来时点、停正")});
t("旧错","每套主题的数字一样宽，跳动时不晃",async()=>{const o=await open(b,srv.url,hist());eq(await o.pg.evaluate(async()=>{const bad=[],m=document.createElement("span");m.style.cssText="position:absolute;white-space:pre";document.body.appendChild(m);
    for(const t of THEMES){document.documentElement.dataset.theme=t.id;for(const c of ["n","big"]){m.className=c;m.textContent="0123456789";await new Promise(r=>setTimeout(r,60));await document.fonts.ready;const w=[..."0123456789"].map(x=>{m.textContent=x.repeat(10);return m.getBoundingClientRect().width});if(Math.max(...w)-Math.min(...w)>1)bad.push(t.id+"."+c)}}return bad}),[])});
t("旧错","减少动态效果：没有东西移动，只淡入淡出",async()=>{const o=await open(b,srv.url,hist());await o.pg.emulateMedia({reducedMotion:"reduce"});await o.pg.reload();await o.wait(900);
  const r=await o.pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),move=new Set();let fades=0;const look=()=>document.getAnimations().forEach(a=>{const k=a.effect.getKeyframes(),v=p=>new Set(k.map(x=>x[p]).filter(x=>x!=null&&x!=="auto")).size>1;["transform","translate","scale","filter","height"].forEach(p=>{if(v(p))move.add(p+" "+(a.effect.target&&a.effect.target.className))});if(v("opacity"))fades++});
    for(const f of [()=>show("prog",true),()=>show("train",true),()=>heroFlip(),()=>meSheet(),()=>p1Open("goals"),()=>pgBack(),()=>pgReset(),()=>daySheet(today()),()=>closeSheet()]){const n=fades;f();await w(20);look();await w(60);look();if(n===fades&&!/heroFlip|pgReset/.test(f))move.add("没有淡入淡出 "+f);await w(260)}
    return [[...move],getComputedStyle(document.querySelector("#sheet .panel")).transform!==""]});eq(r,[[],true])});
t("旧错","播放变暂停、修改变保存：图标淡入，不硬切",async()=>{const o=await open(b,srv.url,hist());eq(await o.pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),on=e=>!!e&&e.getAnimations().length>0;SP.demo=false;SP.free=true;SP.st={title:"S",artist:"A",dur:2e5,pos:1e3,playing:true,vol:50};SP.at=Date.now();spPaint();await w(400);SP.st.playing=false;spPaint();const a=on(document.querySelector('#mini [data-sp="toggle"] svg'));
    p1OpenDay("2026-12-21");await w(400);document.querySelector('[data-act="dedit"]').click();return [a,on(document.querySelector('[data-act="dedit"] svg'))]}),[true,true])});

t("旧错","手选歌词的列表里，每一条都有歌词、都选得上",async()=>{const o=await open(b,srv.url,hist());eq(await o.pg.evaluate(async()=>{
    /* You're In My Sight by kuroki., 2:25, on 2027-01-01: NetEase lists it, its words are empty; the others don't have it */
    const c=(id,get)=>({id,name:"You're In My Sight",artists:[{name:"kuroki."}],duration:145573,get});
    LY_SRC.length=0;LY_SRC.push({id:"netease",cov:"zh",s:async()=>[c(3330279844,async()=>lyrLrc("")),c(2,async()=>{throw new Error("x")}),c(3,async()=>lyrLrc("[00:01.00]a\n[00:02.00]b\n[00:03.00]c"))]});
    const l=await lyrCands({title:"You're In My Sight",artist:"kuroki.",dur:145573});return [l.map(x=>x.id),(await l[l.length-1].get()).lines.length]}),[[3],3],"空歌词和连不上的不列出来")});
t("旧错","歌名带「温柔版」这类字，也找得到那一版的歌词",async()=>{const o=await open(b,srv.url,hist());eq(await o.pg.evaluate(async()=>{
    /* what the servers really answered on 2026-12-28 for 情非得已 - 温柔版 by 赵乃吉, 2:55 */
    const L=t=>({sync:1,lines:[1,2,3].map(i=>({t:i*1000,w:t+i}))}),c=(id,name,d,r)=>({id,name,artists:[{name:"赵乃吉"}],duration:d,get:async()=>r}),plain={sync:0,lines:[{t:0,w:"x"}]},asked=[];
    LY_SRC.length=0;LY_SRC.push({id:"lrclib",cov:"en",s:async()=>[c(1,"情非得已 (温柔版)",175000,plain)]},{id:"kugou",cov:"zh",s:async t=>{asked.push(t);return [...(/\(温柔版\)/.test(t)?[c(9,"情非得已(温柔版)",175333,L("对"))]:[]),c(2,"情非得已",160679,L("短"))]}});
    localStorage.setItem(LY_SRC_K,'["lrclib","kugou"]');const r=await lyrFetch("情非得已 - 温柔版","赵乃吉",175000),list=await lyrCands({title:"情非得已 - 温柔版",artist:"赵乃吉",dur:175000});
    LY_SRC.length=0;LY_SRC.push({id:"qq",cov:"zh",s:async()=>[c(3,"歌",200000,null),c(4,"歌",201000,L("二"))]});localStorage.setItem(LY_SRC_K,'["qq"]');const r2=await lyrFetch("歌","赵乃吉",200000);
    return [r&&r.sync,r&&r.cid,list.some(x=>x.id===9),r2&&r2.cid,...(typeof lyrFull==="function"?["Song - Remastered 2011","歌 (feat. 某人)","Song - Live"].map(lyrFull):[])]}),[1,"9",true,"4","","","Song (Live)"],"找到带时间的、是温柔版那条、手选列表里有、第一条没歌词就试第二条、重制和合唱不多问")});

/* ---------- the journey, with a finger ---------- */
const PLAN=[E("pullup","引体向上",2,8),E("squat","深蹲",1,15)];
t("全程","开练 → 打勾 → 练完 → 统计 → 备份 → 清空 → 恢复",async()=>{const d=hist();d.settings.plan.days=[DAY(PLAN)];const o=await open(b,srv.url,d),{pg}=o;
  await pg.evaluate(()=>show("train"));await o.wait(300);const g0=await pg.evaluate(()=>coinTotal());
  /* a tap must not start it; a hold does */
  await o.tap('[data-act="start"]');await o.wait(400);yes(!await pg.evaluate(()=>!!run),"点一下就开练了，应该按住");
  await o.hold('[data-act="start"]');await o.wait(900);
  if(!await pg.evaluate(()=>!!run)){yes(await pg.locator("body>.mask,#sheet.on").count(),"按住开练没反应");
    await pg.evaluate(()=>{const m=document.querySelector(".pg.on,body>.mask:last-of-type,#sheet.on");const k=[...document.querySelectorAll("[data-top],[data-go],[data-ok]")].filter(x=>x.offsetParent).pop();if(k)k.click()});await o.wait(900)}
  yes(await pg.evaluate(()=>!!run),"进不了专注页");
  const plan=await pg.evaluate(()=>run.sets.map(a=>a.map(x=>+x.v)));
  /* one more than planned on the first set, then every set held to a tick */
  await o.tap('[data-act="inc"]');await o.wait(150);const n=plan.flat().length;
  for(let i=0;i<n;i++){await o.hold('.tickb[data-tick]',900);await o.wait(1100);eq(await pg.evaluate(()=>run.sets.flat().filter(x=>x.d).length),i+1,"打了第 "+(i+1)+" 个勾")}
  await pg.waitForFunction(()=>run&&run.finished,null,{timeout:6000});await o.wait(500);
  const fin=await pg.evaluate(()=>document.querySelector("#focus").innerText.replace(/\s+/g," "));yes(fin.includes([plan[0][0]+1].concat(plan[0].slice(1)).join("·")),"练完页的个数不对："+fin);
  await o.tap('.btn[data-act="fclose"]');await o.wait(900);
  eq(await pg.evaluate(()=>{const s=Object.values(state.sessions).filter(x=>x&&x.done&&x.date==="2026-12-27");return [s.length,(s[0].sets.pullup||[]).map(x=>+x.v),(s[0].sets.squat||[]).map(x=>+x.v)]}),[1,[plan[0][0]+1].concat(plan[0].slice(1)),plan[1]],"记下来的训练");
  eq(await pg.evaluate(()=>coinTotal())-g0>=10,true,"G 应该多了");
  yes(await pg.evaluate(()=>!!document.querySelector('.dd.today.trn,.dd.today[class*=trn]')||[...dayMarks()["2026-12-27"]||[]].length>0),"日历上今天没有记号");
  /* closing the app and opening it again keeps it */
  await pg.reload();await o.wait(1200);const rec=()=>pg.evaluate(()=>{const c=o=>JSON.stringify(o,(k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(a=>[a,v[a]])):v),p=pack();return c([p.s,p.m,p.d,p.dx,p.g])}),full=await rec();
  yes(await pg.evaluate(()=>Object.values(state.sessions).some(x=>x&&x.done&&x.date==="2026-12-27")),"重开以后今天的训练没了");
  /* out as a backup, everything wiped, back in from the text alone */
  const csv=await pg.evaluate(()=>archiveCsv({}));await pg.evaluate(()=>{localStorage.removeItem("tracktor-data")});await pg.reload();await o.wait(1000);
  eq(await pg.evaluate(()=>Object.values(state.sessions).filter(x=>x&&x.done).length),0,"清空以后");
  await pg.evaluate(async c=>{p1Import(await decodeBackup(c))},csv);await o.wait(500);yes(await rec()===full,"恢复以后和备份前不一样");
  await pg.reload();await o.wait(900);yes(await rec()===full,"恢复以后重开，又不一样了")});
t("全程","旧版进度文件还读得进来",async()=>{const o=await open(b,srv.url,{});
  /* a file as v1 wrote it: one push day done, two sets of 12 and one of 10 left undone (a negative number is an unticked set) */
  const r=await o.pg.evaluate(async()=>{const j={v:4,s:{u1:[1,"261201","",[[12,12,-11]]]},m:[["261201",9,70.5,82]],g:{sex:"m"},d:{"2026-12-01":{items:[{name:"饭",kcal:500}]}},pe:{u1:[[{id:"std",name:"标准俯卧撑",en:"Push-ups",unit:"个",sets:3,target:12}],null]}};
    const z=await new Response(new Blob([JSON.stringify(j)]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer();let s="";new Uint8Array(z).forEach(c=>s+=String.fromCharCode(c));
    p1Import(await decodeBackup("PP2z:"+btoa(s)));const d=state.sessions["push-01"];return [d.done,d.date,d.sets.std.map(x=>[+x.v,!!x.d]),state.metrics["2026-12-01"].pullups,state.metrics["2026-12-01"].weight,state.metrics["2026-12-01"].waist,intakeOf("2026-12-01")]});
  eq(r,[true,"2026-12-01",[[12,true],[12,true],[10,false]],9,70.5,82,500])});
t("全程","记一顿饭，饮食页和统计页都跟着变",async()=>{const o=await open(b,srv.url,hist());await o.pg.evaluate(()=>{state.diet["2026-12-27"]={items:[{name:"鸡胸",p:40,c:0,f:5,veg:0,kcal:205}]};lsSave();renderAll();show("diet")});await o.wait(400);
  const r=await text(o.pg,".dtoday")+" "+await text(o.pg,"#protRing");yes(/40/.test(r),"蛋白质 40 没显示："+r);eq(await o.pg.evaluate(()=>[intakeOf("2026-12-27"),gapAllTime().s]),[205,3850],"今天还没过完，不算进累计")});

/* inside the App (a stand-in for the phone's side), with a newer package on the web */
const inApp=async(build,job)=>{const o=await open(b,srv.url,hist());let up={code:11090,ver:"v2.40a",size:20300000,sha:"ab".repeat(32),url:"https://example.com/a.apk",zh:["加了<b>新东西</b>"],en:["Something new"]};
  await o.ctx.route(/\/app\.json/,r=>r.fulfill({json:up,headers:{"Access-Control-Allow-Origin":"*"}}));
  await o.pg.addInitScript(n=>{const no=new Proxy({},{get:(t,k)=>k==="then"?undefined:()=>Promise.reject(new Error("none"))});window.asked=[];window.hear=null;
    window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>"android",Plugins:new Proxy({App:{getInfo:async()=>({build:String(n),version:"v"}),addListener:()=>Promise.resolve({remove(){}})},
      AppUpdate:{addListener:(k,f)=>{window.hear=f},install:a=>{window.asked.push(a);return new Promise((y,n)=>{window.fin=y;window.bad=n})}}},{get:(t,k)=>t[k]||no})}},build);
  await o.pg.reload();await o.wait(1200);await o.pg.evaluate(()=>appUpdate.check());await job(o,x=>up=x);return o};
const upLetters=pg=>pg.evaluate(()=>JSON.parse(localStorage.getItem("tracktor-p1-inbox")||"[]").filter(m=>m.k==="upd").map(m=>[m.code,+!!m.r]));
t("全程","有新版本：来一封信，点版本号就下载安装，装好后不再提醒",()=>inApp(11080,async(o,set)=>{const {pg}=o;
  await pg.evaluate(()=>appUpdate.check());eq(await upLetters(pg),[[11090,0]],"只来一封没读的信");
  await pg.evaluate(()=>pgOpen(meSheet));await o.wait(700);yes(/可更新/.test(await text(pg,".verrow")),"版本号旁没有「可更新」："+await text(pg,".verrow"));
  await o.tap(".verrow");await o.wait(300);eq(await pg.evaluate(()=>asked),[{url:"https://example.com/a.apk",sha:"ab".repeat(32),code:11090}],"点版本号要下载这一个包");
  await pg.evaluate(()=>hear({pct:43}));yes(/43%/.test(await text(pg,".verrow")),"看不到下载到哪了");await o.tap(".verrow");await o.wait(200);eq(await pg.evaluate(()=>asked.length),1,"下载时再点，不许重来");
  await pg.evaluate(()=>bad(new Error("net")));await o.wait(200);yes(/没下载成/.test(await text(pg,"#toast"))&&/可更新/.test(await text(pg,".verrow")),"没下载成，要说出来、能再点");
  await pg.evaluate(()=>document.querySelector('[data-act="inbox"]').click());await o.wait(600);await pg.evaluate(()=>document.querySelector('[data-letter^="upd"]').click());await o.wait(600);
  const l=await text(pg,".lbody");yes(l.includes("加了<b>新东西</b>")&&l.includes("20.3 MB"),"信里写的："+l);await pg.evaluate(()=>document.querySelector("[data-upgo]").click());eq(await pg.evaluate(()=>asked.length),2,"信里的键也能下载");
  /* a newer one still: the letter about the older counts as read; a broken list changes nothing */
  await pg.evaluate(()=>fin());set({code:11095,ver:"v2.41a",size:1,sha:"cd".repeat(32),url:"https://example.com/b.apk"});await pg.evaluate(()=>appUpdate.check());eq((await upLetters(pg)).sort((a,b)=>a[0]-b[0]),[[11090,1],[11095,0]],"更新的又来了");
  set({code:"99999",ver:"x",url:"http://x",sha:""});eq(await pg.evaluate(()=>appUpdate.check()),false,"写坏的不认")}));
t("全程","已经是最新版本：不来信，点版本号告诉你",()=>inApp(11090,async o=>{eq(await upLetters(o.pg),[]);await o.pg.evaluate(()=>pgOpen(meSheet));await o.wait(700);yes(!/更新/.test(await text(o.pg,".verrow")),"不该写可更新");
  await o.tap(".verrow");await o.wait(900);yes(/已经是最新版本/.test(await text(o.pg,"#toast")),"点版本号没有回答");eq(await o.pg.evaluate(()=>asked.length),0)}));

const res=[];let next=0;const list=T.filter(x=>(x.part+x.name).includes(ONLY));
await Promise.all([0,1,2,3].map(async()=>{while(next<list.length){const i=next++,x=list[i];let e="";try{await x.fn()}catch(er){e=er.message.split("\n")[0]}res[i]=e}}));
await b.close();srv.close();let bad=0;list.forEach((x,i)=>{if(res[i])bad++;console.log((res[i]?"✗ ":"✓ ")+x.part+" · "+x.name+(res[i]?"\n    "+res[i]:""))});
console.log(bad?bad+" 项不对":list.length+" 项全对");process.exit(bad?1:0);
