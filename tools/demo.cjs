/* made-up demo data shared by tools/thumbs.js and tools/check.mjs: a few weeks of body and food numbers ending yesterday */
/* at: the day it counts back from, for the checks that hold the page at one day (tools/page.mjs DAY) */
function demo(at){const ymd=d=>d.toISOString().slice(0,10),day=n=>{const d=at?new Date(at):new Date();d.setDate(d.getDate()-n);return ymd(d)};
  const metrics={},diet={},foods=[["Oats & yoghurt",28,9,52,0,410],["Chicken salad",42,14,18,1,380],["Beef rice bowl",34,22,88,1,690],["Two eggs",13,10,1,0,150],["Salmon & greens",36,20,12,1,400]];
  for(let n=1;n<=42;n++){const d=day(n),k=42-n;metrics[d]={date:d,weight:+(74.6-k*.05+Math.sin(n)*.25).toFixed(1),active:420+((n*37)%260),sleep:70+((n*13)%22),hrv:52+((n*7)%14),rhr:56-((n*3)%5)};
    if(n%3===0)metrics[d].waist=+(84-k*.07).toFixed(1);
    if(n<=21)diet[d]={items:foods.slice(0,3+(n%3)).map(f=>({name:f[0],p:f[1],f:f[2],c:f[3],veg:f[4],kcal:f[5]}))}}
  return {metrics,diet,ago:n=>day(n)}}
module.exports={demo};
