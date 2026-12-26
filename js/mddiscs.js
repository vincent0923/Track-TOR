/* 薄g · MDFlow's MiniDiscs, and which one goes with a song. The one list for the App's page (js/mdflow.js) and the
   home-screen widget (MdPick.kt reads MD_SHELLS out of this very file), so a disc added here is in both; its picture is
   img/mdflow/<id>.webp, its label colour is in css/mdflow.css.
   The choice below is worked out the same way in MdPick.kt, step for step: change one, change the other. It depends only
   on the song (title|artist) and its cover, never on chance, so a song has the same disc in the App and on the widget.
   MD_SHELLS is plain JSON (one disc a line): pal is the disc's palette, up to five colours as [r, g, b, how much of it in
   hundredths], the biggest first, small print (a red logo, green lettering) last; measured from the picture by
   tools/mdcolor.py, not guessed */
const MD_SHELLS = {
  "mint": {"pal": [[76, 88, 93, 66], [167, 170, 175, 27], [93, 254, 226, 7], [251, 159, 158, 2]]},
  "sony80": {"pal": [[211, 212, 215, 81], [99, 116, 126, 19]]},
  "sonyes": {"pal": [[226, 224, 220, 100]]},
  "victor": {"pal": [[104, 157, 183, 69], [39, 74, 100, 31]]},
  "axia": {"pal": [[54, 57, 64, 68], [157, 162, 166, 32]]},
  "himd": {"pal": [[4, 56, 163, 73], [1, 2, 14, 27]]},
  "crimson": {"pal": [[74, 12, 26, 76], [238, 73, 55, 14], [158, 129, 143, 10]]},
  "sailor": {"pal": [[191, 136, 155, 61], [202, 202, 202, 21], [72, 63, 68, 18]]},
  "emerald": {"pal": [[2, 159, 97, 46], [157, 158, 163, 25], [10, 236, 182, 19], [17, 76, 64, 10]]},
  "bronze": {"pal": [[41, 35, 26, 67], [181, 128, 88, 33], [153, 107, 32, 3]]},
  "obsidian": {"pal": [[28, 28, 32, 100], [170, 43, 36, 3]]},
  "gold": {"pal": [[181, 134, 60, 58], [68, 39, 12, 42]]},
  "violet": {"pal": [[92, 54, 160, 63], [153, 148, 159, 37]]},
  "teal": {"pal": [[9, 61, 59, 57], [38, 148, 141, 25], [160, 151, 127, 17], [1, 212, 253, 2], [1, 231, 150, 2]]},
  "skyline": {"pal": [[1, 184, 232, 54], [181, 195, 200, 46]]},
  "bridge": {"pal": [[7, 77, 80, 43], [203, 211, 90, 24], [180, 179, 175, 19], [1, 82, 160, 13]]},
  "dusk": {"pal": [[47, 20, 50, 50], [179, 179, 179, 18], [239, 168, 58, 17], [123, 78, 39, 15]]},
  "signal": {"pal": [[220, 227, 233, 66], [27, 13, 16, 34], [112, 15, 38, 4]]},
  "tangerine": {"pal": [[236, 166, 7, 81], [252, 66, 22, 19], [254, 235, 40, 2]]},
  "lemon": {"pal": [[252, 201, 2, 87], [218, 217, 206, 13], [255, 248, 17, 1]]},
  "magenta": {"pal": [[239, 59, 140, 84], [205, 198, 200, 16]]},
  "scarlet": {"pal": [[84, 33, 42, 55], [219, 39, 35, 45]]},
  "lime": {"pal": [[86, 178, 3, 59], [192, 200, 196, 23], [17, 108, 3, 18]]},
  "chum-aqua": {"pal": [[134, 236, 236, 100]]},
  "chum-blue": {"pal": [[0, 192, 254, 100]]},
  "chum-lime": {"pal": [[148, 242, 8, 100]]},
  "chum-orange": {"pal": [[254, 160, 1, 100]]},
  "chum-pink": {"pal": [[254, 65, 115, 100]]},
  "myour": {"pal": [[14, 42, 75, 83], [238, 93, 1, 17]]},
  "bianca": {"pal": [[218, 221, 224, 100], [68, 100, 31, 1]]},
  "cutipop-grey": {"pal": [[197, 196, 189, 85], [49, 77, 93, 15]]},
  "cutipop-ivory": {"pal": [[230, 224, 211, 100]]},
  "pocop-blue": {"pal": [[131, 190, 241, 82], [214, 207, 203, 18]]},
  "pocop-pink": {"pal": [[237, 183, 201, 100]]},
  "pocop-yellow": {"pal": [[242, 227, 153, 82], [194, 186, 180, 18]]},
  "sony-plum": {"pal": [[68, 51, 70, 100]]},
  "tdk-runner": {"pal": [[1, 189, 220, 81], [204, 210, 207, 19], [86, 248, 200, 2]]},
  "tdk-xsiv": {"pal": [[70, 97, 136, 53], [70, 63, 65, 47], [233, 79, 96, 3], [239, 91, 183, 2]]},
  "axia-im": {"pal": [[226, 219, 216, 82], [238, 149, 205, 9], [250, 72, 194, 9]]},
  "axia-mds": {"pal": [[42, 60, 100, 82], [199, 174, 105, 18]]},
  "axia-pro": {"pal": [[37, 41, 44, 100]]},
  "couler": {"pal": [[229, 230, 230, 90], [253, 130, 202, 10]]},
  "hello-kitty": {"pal": [[163, 192, 213, 100], [85, 162, 217, 17]]},
  "natural-pink": {"pal": [[200, 165, 174, 48], [214, 210, 214, 40], [217, 130, 135, 12]]},
  "tdk-wa": {"pal": [[28, 28, 32, 76], [244, 102, 173, 24]]},
  "netmd": {"pal": [[68, 54, 126, 43], [173, 119, 242, 35], [65, 72, 79, 21]]},
  "memorex-apricot": {"pal": [[233, 172, 97, 100]]},
  "memorex-sage": {"pal": [[178, 199, 181, 100]]},
  "music-jack": {"pal": [[132, 150, 145, 46], [7, 25, 45, 33], [1, 115, 142, 21]]},
  "tdk-poshe": {"pal": [[238, 240, 232, 55], [234, 181, 69, 31], [92, 188, 240, 13]]},
  "tdk-excellent": {"pal": [[32, 69, 53, 67], [223, 171, 50, 27], [2, 183, 174, 6]]},
  "cobalt": {"pal": [[3, 45, 118, 57], [59, 157, 195, 26], [46, 75, 102, 18]]},
  "smoke": {"pal": [[95, 103, 107, 83], [175, 178, 166, 17]]},
  "amber": {"pal": [[131, 96, 34, 82], [205, 203, 194, 18], [192, 119, 59, 5], [179, 166, 61, 3]]},
  "clear": {"pal": [[185, 194, 195, 67], [100, 107, 112, 33]]},
  "butterfly": {"pal": [[17, 27, 32, 53], [99, 170, 184, 32], [1, 81, 126, 15], [1, 231, 221, 1], [103, 120, 232, 2]]}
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
/* a colour as the eye measures it (OKLab: l light, a and b the colour), with pale and muted colours spread out (MD_PALE):
   a dusty rose is still seen as a rose, not a grey. mdFar is how far apart two are: 0 the same, .1 near, .3 plainly
   different */
const MD_PALE = .65;
function mdLab(r, g, b){
  const f = c => { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }, R = f(r), G = f(g), B = f(b);
  const l = Math.cbrt(.4122214708 * R + .5363325363 * G + .0514459929 * B), m = Math.cbrt(.2119034982 * R + .6806995451 * G + .1073969566 * B), s = Math.cbrt(.0883024619 * R + .2817188376 * G + .6299787005 * B);
  const x = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, y = .0259040371 * l + .7827717662 * m - .808675766 * s, c = Math.sqrt(x * x + y * y);
  const k = c > .002 ? Math.pow(c / .1, MD_PALE - 1) : 1;
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, x * k, y * k];
}
function mdFar(p, q){ const l = (p[0] - q[0]) * .7, a = (p[1] - q[1]) * 2.2, b = (p[2] - q[2]) * 2.2; return Math.sqrt(l * l + a * a + b * b); }
const mdStrong = q => Math.sqrt(q[1] * q[1] + q[2] * q[2]);
/* how much one colour of a palette counts: small ones more than their size (a red logo is seen at once), real colours
   up to three times as much as a black, white or grey */
const mdVivid = q => Math.min(1, mdStrong(q) / .1);
const MD_BIG = .5, MD_COLOUR = 2;
const mdWeigh = (q, share) => Math.pow(Math.max(.05, share), MD_BIG) * (1 + MD_COLOUR * mdVivid(q));
/* a cover's palette, from 128 × 128 pixels (r, g, b, a) in 32 × 32 cells. The label is narrow, so the sides are cut off
   (columns 6 to 25 are left). Up to five colours: the one the most cells are near (MD_SAME), its cells set aside, then
   the next, down to 4% of the cover. { pal: [{ q: the colour, w: how much it counts }], r, g, b and lab: the weighted average
   (colourful cells up to three times, the outer four all round, that meet the disc, four times) } */
const MD_SAME = .11, MD_APART = .16, MD_RIM = 4;
function mdCoverFeat(px){
  const cells = [], heavy = [], rim = [], avg = [0, 0, 0];
  let ws = 0;
  for(let y0 = 0; y0 < 32; y0++) for(let x0 = 6; x0 < 26; x0++){
    let R = 0, G = 0, B = 0;
    for(let y = 0; y < 4; y++) for(let x = 0; x < 4; x++){ const i = ((y0 * 4 + y) * 128 + x0 * 4 + x) * 4; R += px[i]; G += px[i + 1]; B += px[i + 2]; }
    R /= 16; G /= 16; B /= 16;
    const q = mdLab(R, G, B), e = y0 < 4 || y0 > 27 || x0 < 10 || x0 > 21 ? MD_RIM : 1, w = (.5 + (Math.max(R, G, B) - Math.min(R, G, B)) / 255) * e;
    cells.push(q); rim.push(e); heavy.push(1 + 2 * mdVivid(q));
    avg[0] += R * w; avg[1] += G * w; avg[2] += B * w; ws += w;
  }
  /* near[k]: the cells k is near to, itself too, in order */
  const near = cells.map(() => []), left = cells.map(() => true), pal = [];
  for(let k = 0; k < cells.length; k++) for(let i = 0; i <= k; i++){
    const p = cells[k], q = cells[i], l = (p[0] - q[0]) * .7, a = (p[1] - q[1]) * 2.2, b = (p[2] - q[2]) * 2.2;
    if(l * l + a * a + b * b < MD_SAME * MD_SAME){ near[k].push(i); if(i < k) near[i].push(k); }
  }
  const mids = [];
  while(mids.length < 5){
    let best = -1, bs = 0;
    near.forEach((row, k) => {
      if(!left[k]) return;
      let sum = 0;
      for(const i of row) if(left[i]) sum += heavy[i];
      if(sum > bs){ bs = sum; best = k; }
    });
    if(best < 0 || bs / cells.length < .04) break;
    const mid = [0, 0, 0];
    let n = 0;
    for(const i of near[best]) if(left[i]){ n++; for(let j = 0; j < 3; j++) mid[j] += cells[i][j]; }
    const q = mid.map(v => v / n);
    for(const i of near[best]) left[i] = false;
    cells.forEach((c, i) => { if(left[i] && mdFar(q, c) < MD_APART) left[i] = false; });
    mids.push(q);
  }
  const size = mids.map(() => 0);
  let all = 0;
  cells.forEach((c, i) => {
    let best = 0, bd = 9;
    mids.forEach((q, k) => { const d = mdFar(q, c); if(d < bd){ bd = d; best = k; } });
    size[best] += rim[i]; all += rim[i];
  });
  mids.forEach((q, k) => pal.push({ q, w: mdWeigh(q, size[k] / all) }));
  const [r, g, b] = avg.map(v => v / ws);
  return { r, g, b, pal, lab: mdLab(r, g, b) };
}
/* a disc's palette the same way, worked out once */
function mdInks(p){ return p.inks || (p.inks = p.pal.map(c => { const q = mdLab(c[0], c[1], c[2]); return { q, w: mdWeigh(q, c[3] / 100) }; })); }
/* how alike two palettes are (0 to about 1.2): how much of each is found in the other, half and half, and a bit more for every colour
   they share after the first (MD_MORE; a black, white or grey is half a colour), so a disc with three of the cover's
   colours goes before one with two, and that before a plain one */
const MD_REACH = .17, MD_MORE = .1;
function mdAlike(disc, cover){
  let more = 0;
  const found = (P, Q, count) => {
    let sum = 0, all = 0;
    for(const p of P){
      let d = 9;
      for(const q of Q) d = Math.min(d, mdFar(p.q, q.q));
      const hit = Math.exp(-(d * d) / (MD_REACH * MD_REACH));
      all += p.w; sum += p.w * hit;
      if(count) more += hit * (.5 + .5 * mdVivid(p.q));
    }
    return all ? sum / all : 0;
  };
  return (found(disc, cover, true) + found(cover, disc, false)) / 2 + MD_MORE * Math.max(0, Math.min(3, more) - 1);
}
/* the discs a cover may get, all with the same chance; the song picks one: those whose palette is the most like the
   cover's, with any nearly as good (MD_BAND). Where not even the best is much like it (MD_LEAST), the shells nearest
   to the cover's average colour */
const MD_BAND = .1, MD_LEAST = .5;
function mdNearDiscs(ids, f){
  const like = ids.map(id => mdAlike(mdInks(MD_SHELLS[id]), f.pal)), top = Math.max(...like);
  if(top >= MD_LEAST) return ids.filter((id, i) => like[i] >= top - MD_BAND);
  const far = ids.map(id => mdFar(mdInks(MD_SHELLS[id])[0].q, f.lab)), min = Math.min(...far);
  return ids.filter((id, i) => far[i] <= min + MD_BAND);
}
function mdPickDisc(ids, f, seed){ return mdOneOf(mdNearDiscs(ids, f), seed); }
