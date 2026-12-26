/* 薄g · MDFlow's MiniDiscs, and which one goes with a song. The one list for the App's page (js/mdflow.js) and the
   home-screen widget (MdPick.kt reads MD_SHELLS out of this very file), so a disc added here is in both; its picture is
   img/mdflow/<id>.webp, its label colour is in css/mdflow.css.
   The choice below is worked out the same way in MdPick.kt, step for step: change one, change the other. It depends only
   on the song (title|artist) and its cover, never on chance, so a song has the same disc in the App and on the widget.
   MD_SHELLS is plain JSON (one disc a line): r, g, b the shell's colour, measured from the picture by
   tools/mdcolor.py, not guessed; mix how much other colour is
   printed on it; r2 g2 b2 and r3 g3 b3 its accents, the strong other colours on it; bw the black and white one; shy (hundredths)
   keeps back one that would come up too often: the grey one is the only middle grey, so every mixed cover is near it */
const MD_SHELLS = {
  "mint": {"r": 43, "g": 73, "b": 75, "mix": 0.08, "r2": 90, "g2": 254, "b2": 227, "r3": 252, "g3": 166, "b3": 160},
  "sony80": {"r": 209, "g": 208, "b": 214, "mix": 0.03},
  "sonyes": {"r": 227, "g": 226, "b": 221, "mix": 0.01},
  "victor": {"r": 67, "g": 124, "b": 155, "mix": 0.07},
  "axia": {"r": 69, "g": 73, "b": 80, "mix": 0.03},
  "himd": {"r": 7, "g": 43, "b": 151, "mix": 0.14},
  "crimson": {"r": 103, "g": 21, "b": 34, "mix": 0.11},
  "sailor": {"r": 169, "g": 111, "b": 127, "mix": 0.09},
  "emerald": {"r": 11, "g": 165, "b": 107, "mix": 0.13},
  "bronze": {"r": 55, "g": 46, "b": 37, "mix": 0.07, "r2": 174, "g2": 115, "b2": 36},
  "obsidian": {"r": 39, "g": 39, "b": 43, "mix": 0.02, "r2": 162, "g2": 43, "b2": 36},
  "gold": {"r": 128, "g": 83, "b": 38, "mix": 0.08},
  "violet": {"r": 95, "g": 61, "b": 157, "mix": 0.14},
  "teal": {"r": 29, "g": 93, "b": 90, "mix": 0.08},
  "skyline": {"r": 2, "g": 182, "b": 230, "mix": 0.14},
  "bridge": {"r": 177, "g": 190, "b": 98, "mix": 0.26, "r2": 1, "g2": 84, "b2": 165},
  "dusk": {"r": 69, "g": 41, "b": 63, "mix": 0.13, "r2": 242, "g2": 170, "b2": 49},
  "signal": {"r": 221, "g": 227, "b": 232, "mix": 0.04, "r2": 106, "g2": 22, "b2": 42, "bw": 1},
  "tangerine": {"r": 232, "g": 160, "b": 8, "mix": 0.13, "r2": 253, "g2": 64, "b2": 23, "r3": 195, "g3": 214, "b3": 8},
  "lemon": {"r": 250, "g": 203, "b": 5, "mix": 0.08},
  "magenta": {"r": 238, "g": 50, "b": 131, "mix": 0.12},
  "scarlet": {"r": 174, "g": 29, "b": 32, "mix": 0.18},
  "lime": {"r": 86, "g": 177, "b": 10, "mix": 0.15},
  "chum-aqua": {"r": 137, "g": 236, "b": 236, "mix": 0.02},
  "chum-blue": {"r": 2, "g": 191, "b": 254, "mix": 0.04},
  "chum-lime": {"r": 145, "g": 242, "b": 9, "mix": 0.06},
  "chum-orange": {"r": 254, "g": 159, "b": 2, "mix": 0.04},
  "chum-pink": {"r": 253, "g": 65, "b": 111, "mix": 0.07},
  "myour": {"r": 10, "g": 42, "b": 81, "mix": 0.12, "r2": 243, "g2": 97, "b2": 1},
  "bianca": {"r": 218, "g": 220, "b": 224, "mix": 0.02},
  "cutipop-grey": {"r": 196, "g": 195, "b": 190, "mix": 0.02, "shy": 5},
  "cutipop-ivory": {"r": 234, "g": 227, "b": 214, "mix": 0.01},
  "pocop-blue": {"r": 124, "g": 183, "b": 236, "mix": 0.07},
  "pocop-pink": {"r": 240, "g": 189, "b": 204, "mix": 0.05},
  "pocop-yellow": {"r": 240, "g": 224, "b": 147, "mix": 0.05},
  "sony-plum": {"r": 65, "g": 48, "b": 68, "mix": 0.01},
  "tdk-runner": {"r": 0, "g": 188, "b": 220, "mix": 0.08},
  "tdk-xsiv": {"r": 62, "g": 89, "b": 123, "mix": 0.11, "r2": 233, "g2": 80, "b2": 99},
  "axia-im": {"r": 226, "g": 214, "b": 217, "mix": 0.1, "r2": 251, "g2": 68, "b2": 193},
  "axia-mds": {"r": 34, "g": 54, "b": 98, "mix": 0.1, "r2": 197, "g2": 171, "b2": 97},
  "axia-pro": {"r": 37, "g": 41, "b": 44, "mix": 0.02},
  "couler": {"r": 229, "g": 229, "b": 229, "mix": 0.05, "r2": 253, "g2": 126, "b2": 200},
  "hello-kitty": {"r": 129, "g": 181, "b": 216, "mix": 0.09},
  "natural-pink": {"r": 200, "g": 165, "b": 174, "mix": 0.05},
  "tdk-wa": {"r": 23, "g": 24, "b": 27, "mix": 0.1, "r2": 247, "g2": 76, "b2": 169},
  "netmd": {"r": 93, "g": 65, "b": 160, "mix": 0.14},
  "memorex-apricot": {"r": 232, "g": 172, "b": 97, "mix": 0.02},
  "memorex-sage": {"r": 178, "g": 199, "b": 181, "mix": 0.01},
  "music-jack": {"r": 34, "g": 74, "b": 86, "mix": 0.08},
  "tdk-poshe": {"r": 227, "g": 183, "b": 84, "mix": 0.23, "r2": 92, "g2": 188, "b2": 242},
  "tdk-excellent": {"r": 35, "g": 72, "b": 54, "mix": 0.1, "r2": 228, "g2": 170, "b2": 47}
};

function mdHash(s){
  let h = 2166136261;
  const str = String(s || "");
  for(let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}
/* one of a few discs for a song: each gets a number from the song and its own name, the highest wins (so a disc more or
   less in the running doesn't change the others' chances, or a song's disc) */
function mdOneOf(ids, seed){
  let best = ids[0], bh = -1;
  for(const id of ids){
    let h = mdHash(seed + "#" + id); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = (h ^ (h >>> 13)) >>> 0;
    if(h > bh || (h === bh && id < best)){ bh = h; best = id; }
  }
  return best;
}
/* a colour as the eye measures it (OKLab: l light, a and b the colour), and how far apart two are: 0 the same, .1 near,
   .3 plainly different, however light, dark or pale they are */
function mdLab(r, g, b){
  const f = c => { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }, R = f(r), G = f(g), B = f(b);
  const l = Math.cbrt(.4122214708 * R + .5363325363 * G + .0514459929 * B), m = Math.cbrt(.2119034982 * R + .6806995451 * G + .1073969566 * B), s = Math.cbrt(.0883024619 * R + .2817188376 * G + .6299787005 * B);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
function mdFar(p, q){ const l = (p[0] - q[0]) * .7, a = (p[1] - q[1]) * 2.2, b = (p[2] - q[2]) * 2.2; return Math.sqrt(l * l + a * a + b * b); }
/* a cover's colour: the weighted average of what the label shows of it, from 128 × 128 pixels (r, g, b, a) in 16 × 16
   cells. The label is narrow, so the sides are cut off (columns 3 to 12 are left); colourful cells count for up to three
   times, and the outer two all round four times (MD_RIM): that edge is what meets the disc. { r, g, b, lab, bw,
   cells: each cell's colour, for the accents,
   parts: the colours to match, that average or the two halves of a split cover, and
   its one strong colour } */
const MD_RIM = 4;
/* a cover in two plainly unlike halves (a pale sky over a dark town) averages to a grey that is nowhere in it: such a
   cover counts as its two halves, each the weighted average of its own cells, the bigger first. null when it is one */
function mdHalves(cells, wt){
  let a = cells[0], b = cells[0], wa = 0, wb = 0;
  for(const c of cells){ if(c[0] < a[0]) a = c; if(c[0] > b[0]) b = c; }
  for(let n = 0; n < 6; n++){
    const A = [0, 0, 0], B = [0, 0, 0];
    wa = 0; wb = 0;
    cells.forEach((c, i) => {
      const w = wt[i], inA = mdFar(c, a) <= mdFar(c, b), S = inA ? A : B;
      S[0] += c[0] * w; S[1] += c[1] * w; S[2] += c[2] * w;
      if(inA) wa += w; else wb += w;
    });
    if(!wa || !wb) return null;
    a = A.map(v => v / wa); b = B.map(v => v / wb);
  }
  if(Math.min(wa, wb) / (wa + wb) < MD_HALF || mdFar(a, b) < MD_SPLIT) return null;
  return wa >= wb ? [a, b] : [b, a];
}
/* the cover's one strong colour, where it has it: the hue (within 25 degrees) on most of its colourful cells, if that is
   a quarter of the cover or more; their weighted average, in a list of one, or an empty list */
const MD_HUE = .25;
function mdMainHue(cells, wt){
  const ch = cells.map(c => Math.sqrt(c[1] * c[1] + c[2] * c[2]));
  let best = 0, out = [];
  cells.forEach((q, k) => {
    if(ch[k] < .05) return;
    let n = 0, sum = 0;
    const S = [0, 0, 0];
    cells.forEach((c, i) => {
      if(ch[i] < .05 || c[1] * q[1] + c[2] * q[2] < .9 * ch[i] * ch[k]) return;
      n++; sum += wt[i]; S[0] += c[0] * wt[i]; S[1] += c[1] * wt[i]; S[2] += c[2] * wt[i];
    });
    if(n > best){ best = n; out = [S.map(v => v / sum)]; }
  });
  return best / cells.length >= MD_HUE ? out : [];
}
const MD_HALF = .3, MD_SPLIT = .36;
function mdCoverFeat(px){
  const cells = [], wt = [];
  let dark = 0, light = 0, col = 0, r = 0, g = 0, b = 0, ws = 0;
  for(let y0 = 0; y0 < 16; y0++) for(let x0 = 3; x0 < 13; x0++){
    let R = 0, G = 0, B = 0;
    for(let y = 0; y < 8; y++) for(let x = 0; x < 8; x++){ const i = ((y0 * 8 + y) * 128 + x0 * 8 + x) * 4; R += px[i]; G += px[i + 1]; B += px[i + 2]; }
    R /= 64; G /= 64; B /= 64;
    const c = (Math.max(R, G, B) - Math.min(R, G, B)) / 255, l = .299 * R + .587 * G + .114 * B;
    if(l < 65) dark++; if(l > 190) light++; if(c > .16) col++;
    cells.push(mdLab(R, G, B));
    const w = (.5 + c) * (y0 < 2 || y0 > 13 || x0 < 5 || x0 > 10 ? MD_RIM : 1);
    wt.push(w);
    r += R * w; g += G * w; b += B * w; ws += w;
  }
  r /= ws; g /= ws; b /= ws;
  const lab = mdLab(r, g, b);
  return { r, g, b, lab, parts: [...(mdHalves(cells, wt) || [lab]), ...mdMainHue(cells, wt)], bw: dark >= 20 && light >= 20 && col < 10, cells };
}
/* a disc's colours as mdLab gives them, worked out once: the shell's, then its accents */
function mdInks(p){ return p.inks || (p.inks = [mdLab(p.r, p.g, p.b), ...[2, 3].filter(n => p["r" + n] !== undefined).map(n => mdLab(p["r" + n], p["g" + n], p["b" + n]))]); }
/* how much of a disc's accents a cover has too (0 none, 1 plenty): cells of the same hue, 3% to 12% of them */
function mdEcho(p, f){
  let best = 0;
  for(const q of mdInks(p).slice(1)){
    const cq = Math.sqrt(q[1] * q[1] + q[2] * q[2]);
    let n = 0;
    for(const c of f.cells){ const cc = Math.sqrt(c[1] * c[1] + c[2] * c[2]); if(cc > .05 && (c[1] * q[1] + c[2] * q[2]) > .95 * cc * cq) n++; }
    best = Math.max(best, Math.min(1, Math.max(0, (n / f.cells.length - .03) / .09)));
  }
  return best;
}
/* how far a disc is from a cover (lower is better); the black and white one only with black and white covers,
   or with its accent's */
function mdScoreDisc(id, f){
  const p = MD_SHELLS[id];
  if(!p || !f) return 1e6;
  const echo = mdEcho(p, f);
  if(p.bw && (f.bw || echo < .35)) return f.bw ? 0 : 1e3;
  /* the disc's other colours show most beside a cover of little colour (a grey cover gets a quiet disc), unless the
     cover has them too: then it looks made for it. And however near the average, the shell's own colour has to be in
     the cover: greens and reds average to a grey, but a grey disc belongs to covers that are grey */
  const q = mdInks(p)[0], odd = (1 - mdShare(q, f)) * MD_ODD;
  return (p.shy || 0) / 100 + Math.min(...f.parts.map(c => mdFar(q, c) + (odd + p.mix * Math.max(0, 1 - Math.sqrt(c[1] * c[1] + c[2] * c[2]) / .08) * .9 + Math.max(0, p.mix - .15) * .6) * (1 - echo)));
}
/* how much of a cover is the shell's colour (1 from 40% of its cells, a grey one's from 60%): the same hue, or for a grey
   shell grey */
const MD_ODD = .15;
function mdShare(q, f){
  const cq = Math.sqrt(q[1] * q[1] + q[2] * q[2]);
  let n = 0;
  for(const c of f.cells){
    const cc = Math.sqrt(c[1] * c[1] + c[2] * c[2]);
    if(cq < .03 ? cc < .03 : cc >= .025 && (c[1] * q[1] + c[2] * q[2]) > .85 * cc * cq) n++;
  }
  return Math.min(1, n / f.cells.length / (cq < .03 ? .6 : .4));
}
/* the discs a cover may get, all with the same chance; the song picks one. First those made for it: the shell near the
   cover's colour (MD_MADE) and an accent the cover has too, with any as good as the same colour (MD_SAME). Where there
   are none, every disc near enough (MD_NEAR), or the nearest three if that is fewer (MD_FAR at the most) */
const MD_NEAR = .13, MD_FAR = .24, MD_MADE = .12, MD_SAME = .065;
function mdNearDiscs(ids, f){
  const sc = ids.map(id => mdScoreDisc(id, f)), made = ids.map((id, i) => sc[i] <= MD_MADE && mdEcho(MD_SHELLS[id], f) >= .35);
  if(made.includes(true)) return ids.filter((id, i) => made[i] || sc[i] <= MD_SAME);
  const up = sc.slice().sort((a, b) => a - b), max = Math.max(up[0], MD_NEAR, Math.min(MD_FAR, up[Math.min(2, up.length - 1)]));
  return ids.filter((id, i) => sc[i] <= max);
}
function mdPickDisc(ids, f, seed){ return mdOneOf(mdNearDiscs(ids, f), seed); }
