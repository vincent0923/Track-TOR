/* Works out every MiniDisc's luck (MD_SHELLS in js/mddiscs.js: how readily it is drawn) so that all of them turn up about
   equally often, each only with covers it fits. Run it after adding, removing or recolouring discs: node tools/mdluck.mjs
   (about 20 s; then tools/stamp.py). tools/mdcovers.json has the palettes of some 1600 real album covers (pop, rock, jazz,
   classical, electronic; Chinese, Japanese, Korean and Western), as mdCoverFeat reads them: [[l, a, b, weight], …, [l, a, b]],
   the last one the average. */
import fs from "fs";
const R = new URL("../", import.meta.url), P = new URL("js/mddiscs.js", R), src = fs.readFileSync(P, "utf8");
const M = new Function(src + ";return{MD_SHELLS,mdAlike,mdInks,mdFar,MD_BAND,MD_LUCK,MD_FLOOR,MD_LEAST,MD_NEAR}")();
const ids = Object.keys(M.MD_SHELLS), m = ids.length, CAP = 150, inks = ids.map(id => M.mdInks(M.MD_SHELLS[id]));
/* for every cover the discs that could ever be drawn: [disc, how much worse than the best] (fallback covers: no limit) */
const covers = JSON.parse(fs.readFileSync(new URL("tools/mdcovers.json", R), "utf8")).map(c => {
  const pal = c.slice(0, -1).map(v => ({ q: v.slice(0, 3), w: v[3] })), like = inks.map(k => M.mdAlike(k, pal)), top = Math.max(...like), out = [];
  if(top >= M.MD_LEAST) like.forEach((v, i) => { if(v === top) out.push([i, -9]); else if(v >= M.MD_FLOOR && top - v <= M.MD_BAND + M.MD_LUCK * Math.log(CAP)) out.push([i, top - v]); });
  else { const far = inks.map(k => M.mdFar(k[0].q, c[c.length - 1])), min = Math.min(...far); far.forEach((d, i) => { if(d <= min + M.MD_NEAR) out.push([i, -9]); }); }
  return out;
});
const luck = ids.map(() => 1);
function shares(){
  const s = ids.map(() => 0), reach = luck.map(w => M.MD_BAND + M.MD_LUCK * Math.log(w));
  for(const c of covers){ let all = 0; for(const [i, d] of c) if(d <= reach[i]) all += luck[i]; for(const [i, d] of c) if(d <= reach[i]) s[i] += luck[i] / all; }
  return s.map(v => v / covers.length * m);
}
for(let t = 0; t < 900; t++){
  const s = shares(); let mid = 0;
  luck.forEach((w, i) => { luck[i] = w * Math.pow(1 / Math.max(s[i], .02), t < 400 ? .25 : .05); mid += Math.log(luck[i]) / m; });
  luck.forEach((w, i) => { luck[i] = Math.min(CAP, Math.max(1 / CAP, w / Math.exp(mid))); });
}
luck.forEach((w, i) => { luck[i] = +w.toPrecision(3); });
let out = src;
ids.forEach((id, i) => { out = out.replace(new RegExp('("' + id + '": \\{"label": "#\\w+", (?:"at": "[\\d ]+", )?)(?:"luck": [\\d.]+, )?'), (_, a) => a + '"luck": ' + luck[i] + ", "); });
fs.writeFileSync(P, out);
const s = shares().map((v, i) => [ids[i], v]).sort((a, b) => a[1] - b[1]), say = l => l.map(v => v[0] + " " + v[1].toFixed(2)).join("  ");
console.log("1 = an even share\nleast  " + say(s.slice(0, 6)) + "\nmost   " + say(s.slice(-6)));
