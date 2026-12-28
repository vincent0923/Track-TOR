/* The size scale (docs/modules/ui.md「尺寸阶梯」): font sizes, corner radii and spacing in css/p1.css use only these
   values. node tools/scale.mjs        → lists off-scale values (tools/check.mjs runs this and fails on any)
        node tools/scale.mjs --snap → rewrites off-scale values to the nearest step
   Values ≥ 40px (display numbers, layout sizes), %, em, var() and calc() are left alone. Focus-page hardware
   replicas (css/focus-*.css, mdflow, discflow) keep their measured sizes and aren't checked. */
import fs from "node:fs";import path from "node:path";import {fileURLToPath} from "node:url";
export const SCALE={
  font:[12,13,15,17,20,24,28,34],
  radius:[2,4,8,12,16,24,999],
  space:[0,1,2,4,8,12,16,20,24,32,40]};
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),"..");
const FILE=path.join(ROOT,"css/p1.css");
const PROPS={font:/^font-size$/,radius:/^border(-(top|bottom)-(left|right))?-radius$/,space:/^(padding|margin|gap|row-gap|column-gap)(-(top|right|bottom|left|inline|block)(-(start|end))?)?$/};
/* nearest step; a tie goes up (bigger text, rounder corners, room to tap), except gaps and margins, which tighten;
   spacing 18 → 16 (the card margin) */
function near(kind,v,prop){const s=SCALE[kind];if(s.includes(v))return v;
  if(kind==="space"&&v===18)return 16;
  let best=s[0];for(const x of s){const d=Math.abs(x-v),bd=Math.abs(best-v);if(d<bd||(d===bd&&(kind!=="space"||prop.startsWith("padding"))&&x>best))best=x}return best}
export function scan(css,fix){const bad=[];
  const out=css.replace(/([a-z-]+)\s*:\s*([^;{}]+)/g,(all,prop,val)=>{const kind=Object.keys(PROPS).find(k=>PROPS[k].test(prop));if(!kind||/var\(|calc\(|clamp\(|min\(|max\(/.test(val))return all;
    const nv=val.replace(/(-?)(\d*\.?\d+)px/g,(m,sg,n)=>{const v=+n;if(v>=40)return m;const t=near(kind,v,prop);if(t===v)return m;bad.push(prop+":"+val.trim());return sg+t+"px"});
    return prop+":"+nv});
  return {bad:[...new Set(bad)],out}}
if(process.argv[1]===fileURLToPath(import.meta.url)){const css=fs.readFileSync(FILE,"utf8");const r=scan(css);
  if(process.argv.includes("--snap")){fs.writeFileSync(FILE,r.out);console.log("snapped "+r.bad.length+" kinds of value")}
  else{r.bad.slice(0,40).forEach(x=>console.log("off scale: "+x));console.log(r.bad.length+" off-scale value(s)");process.exit(r.bad.length?1:0)}}
