/* The register of every "i": node tools/info-register.mjs   (tools/check.mjs runs it with --check)
   The texts behind the app's "i" keys are knowledge the user gathered and reviews; they live only in js/infodata.js
   (see js/info.js). This writes docs/INFO.md from that file: a tag index, then each i with where it shows, its tags,
   its Chinese text and, folded, its English, health knowledge (kind sci) apart from how the app works (kind app). --check also fails when an i has no tags, no place or an empty language,
   or when the code asks for an id the file doesn't have; the register is written either way, so it always matches. */
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),"..");
const CHECK=process.argv[2]==="--check";
const src=fs.readFileSync(path.join(ROOT,"js/infodata.js"),"utf8");
const data=JSON.parse(src.slice(src.indexOf("{"),src.lastIndexOf("}")+1)),items=data.items,ids=Object.keys(items);
const bad=[];
for(const id of ids){const it=items[id];
  if(!it.where)bad.push(id+": no where");
  if(!["sci","app","legal"].includes(it.kind))bad.push(id+": kind is sci (health knowledge), app (how the app works) or legal (the disclaimer)");
  if(it.kind==="sci"&&!it.zh.some(b=>b.startsWith("> ")))bad.push(id+": health knowledge needs its sources (a \"> 出处：…\" line)");
  if(!Array.isArray(it.tags)||!it.tags.length)bad.push(id+": no tags");
  for(const L of ["zh","en"])if(!Array.isArray(it[L])||!it[L].length)bad.push(id+": no "+L)}
/* ids the code asks for, written out as infoHtml("…") / infoText("…") / a ternary of them, and "why."+key */
for(const f of fs.readdirSync(path.join(ROOT,"js")).filter(f=>f.endsWith(".js")&&f!=="infodata.js")){
  const s=fs.readFileSync(path.join(ROOT,"js",f),"utf8");
  for(const m of s.matchAll(/info(?:Html|Text|Flow)\(([^)]*)\)/g))for(const q of m[1].matchAll(/(?<!=)"([a-z][\w.]*)"/g))
    if(!q[1].endsWith(".")&&!items[q[1]])bad.push(f+" asks for "+q[1]+", which js/infodata.js doesn't have")}
/* the Markdown of one text; a flow chart (js/info.js infoFlow) is a list of its steps and branches */
const md=bs=>{let n=0;const flow=bs.some(b=>/^[=!+] /.test(b));return bs.map(b=>{
  if(flow&&/^[=!+-] /.test(b)){const k=b.slice(2).replace(/^\*\*(.+?)\*\*/,"**$1**：").split(" | ");return k[1]?"  - "+k[0]+" → "+k[1]:"- "+k[0]}
  if(b.startsWith("- "))return (++n)+". "+b.slice(2);n=0;
  if(b.startsWith("> "))return "> "+b.slice(2);if(b.startsWith("~ "))return "*"+b.slice(2)+"*";
  const m=/^\*\*(.+?)\*\*([\s\S]*)$/.exec(b);return m?"**"+m[1]+"**"+(m[2]?"："+m[2]:""):b}).join("\n\n").replace(/\n\n(?=\d+\. )/g,"\n").replace(/^(\d+\. .*)\n(?!\d)/gm,"$1\n\n")};
const anchor=id=>"i-"+id.replace(/\./g,"-");
const tags={};for(const id of ids)for(const t of items[id].tags||[])(tags[t]=tags[t]||[]).push(id);
const KINDS=[["sci","科普","健康和训练的知识，要谨慎、要有出处，App 改了牵涉到的就跟着改。App 显示时每条最后自动加上 disclaimer.short 那句。"],["app","操作说明","App 怎么用、数据怎么走，以 App 现在的设计为准，App 改了就跟着改。"],["legal","声明","免责声明：合规、说人话，改字先给用户看。"]];
const of=k=>ids.filter(id=>items[id].kind===k);
let out="# i 登记表\n\n薄g 里每个「i」背后的文字。原文只在 `js/infodata.js`，这一页由 `tools/info-register.mjs` 从它生成，不要手改。\n"
  +"改那个文件推到 `main`，App 打开几秒后自己换上新文字，不用出包（`js/info.js`）。`{名字}` 是 App 当场填的数。\n\n"
  +"共 "+ids.length+" 条（"+KINDS.map(([k,n])=>n+" "+of(k).length).join("、")+"），"+Object.keys(tags).length+" 个标签。\n\n## 标签\n\n"
  +Object.keys(tags).sort((a,b)=>tags[b].length-tags[a].length||a.localeCompare(b,"zh")).map(t=>"- **#"+t+"**："+tags[t].map(id=>"["+id+"](#"+anchor(id)+")").join("、")).join("\n")+"\n";
for(const [k,name,about] of KINDS){out+="\n## "+name+"\n\n"+about+"\n";
  for(const id of of(k)){const it=items[id];
    out+="\n<a id=\""+anchor(id)+"\"></a>\n### "+id+"\n\n位置："+it.where+"\n\n标签："+(it.tags||[]).map(t=>"#"+t).join(" ")
+"\n\n"+md(it.zh)
      +"\n\n<details><summary>English</summary>\n\n"+md(it.en)+"\n\n</details>\n"}}
fs.writeFileSync(path.join(ROOT,"docs/INFO.md"),out);
if(bad.length){console.error(bad.join("\n"));process.exit(1)}
console.log(ids.length+" i's, "+Object.keys(tags).length+" tags → docs/INFO.md");
