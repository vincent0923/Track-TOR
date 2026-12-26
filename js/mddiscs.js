/* 薄g · MDFlow's MiniDiscs, and which one goes with a song. The one list for the App's page (js/mdflow.js) and the
   home-screen widget (MdPick.kt reads MD_SHELLS out of this very file), so a disc added here is in both; its picture is
   img/mdflow/<id>.webp. New discs reach installed Apps on their own (js/mdota.js).
   The choice below is worked out the same way in MdPick.kt, step for step: change one, change the other. It depends only
   on the song (title|artist) and its cover, never on chance, so a song has the same disc in the App and on the widget.
   MD_SHELLS is plain JSON (one disc a line): label the colour under the words on its label (its own deep shade; the ink
   is worked out from it); pal is the disc's palette, up to five colours as [r, g, b, how much of it in
   hundredths], the biggest first, small print (a red logo, green lettering) last; measured from the picture by
   tools/mdcolor.py, not guessed */
const MD_SHELLS = {
  "mint": {"label": "#162426", "pal": [[76, 88, 93, 66], [170, 170, 175, 27], [93, 254, 226, 7], [251, 160, 158, 2]]},
  "sony80": {"label": "#171A21", "pal": [[211, 212, 214, 81], [98, 115, 125, 19]]},
  "sonyes": {"label": "#F3F2EE", "pal": [[226, 224, 220, 100]]},
  "victor": {"label": "#102235", "pal": [[104, 158, 183, 70], [39, 74, 100, 30]]},
  "axia": {"label": "#15161A", "pal": [[53, 56, 64, 67], [158, 164, 169, 33]]},
  "himd": {"label": "#0E1E38", "pal": [[2, 41, 165, 68], [1, 3, 8, 32]]},
  "crimson": {"label": "#241114", "pal": [[75, 13, 27, 75], [237, 72, 54, 15], [158, 129, 143, 10]]},
  "sailor": {"label": "#2A1520", "pal": [[189, 135, 153, 61], [202, 202, 202, 22], [72, 63, 68, 18], [195, 142, 202, 1]]},
  "emerald": {"label": "#0B2618", "pal": [[2, 160, 97, 45], [157, 158, 163, 25], [9, 236, 181, 20], [14, 78, 64, 10]]},
  "bronze": {"label": "#21180E", "pal": [[41, 34, 26, 66], [181, 128, 72, 34], [148, 43, 21, 2]]},
  "obsidian": {"label": "#121216", "pal": [[29, 29, 32, 100], [170, 43, 36, 3]]},
  "gold": {"label": "#281E0E", "pal": [[181, 133, 59, 58], [68, 39, 12, 42]]},
  "violet": {"label": "#1D102C", "pal": [[94, 56, 163, 64], [153, 148, 159, 36]]},
  "teal": {"label": "#0A2220", "pal": [[9, 61, 59, 57], [37, 148, 141, 25], [160, 151, 127, 17], [1, 212, 253, 2], [1, 231, 150, 2]]},
  "skyline": {"label": "#0A2A3A", "pal": [[1, 184, 232, 54], [181, 196, 200, 46]]},
  "bridge": {"label": "#14261A", "pal": [[7, 78, 81, 43], [203, 211, 90, 24], [180, 179, 175, 19], [1, 82, 160, 13]]},
  "dusk": {"label": "#1E1028", "pal": [[47, 20, 50, 49], [239, 168, 55, 18], [179, 179, 179, 18], [123, 78, 39, 15]]},
  "signal": {"label": "#F4F3EE", "pal": [[220, 227, 233, 66], [26, 13, 17, 34], [112, 15, 38, 4]]},
  "tangerine": {"label": "#2A1A08", "pal": [[238, 168, 7, 81], [252, 66, 22, 19], [254, 235, 40, 2]]},
  "lemon": {"label": "#28220A", "pal": [[252, 201, 2, 87], [218, 217, 206, 13]]},
  "magenta": {"label": "#2E0C1F", "pal": [[239, 59, 139, 84], [205, 198, 200, 16]]},
  "scarlet": {"label": "#280C0E", "pal": [[84, 33, 42, 55], [218, 39, 35, 45]]},
  "lime": {"label": "#12260A", "pal": [[86, 178, 3, 58], [192, 200, 196, 25], [18, 108, 4, 17]]},
  "chum-aqua": {"label": "#0A2A2A", "pal": [[134, 236, 236, 100]]},
  "chum-blue": {"label": "#06263A", "pal": [[0, 192, 254, 100]]},
  "chum-lime": {"label": "#1C2A08", "pal": [[149, 242, 8, 100]]},
  "chum-orange": {"label": "#2E1C04", "pal": [[254, 160, 1, 100]]},
  "chum-pink": {"label": "#340E1C", "pal": [[254, 65, 115, 100]]},
  "myour": {"label": "#0A1A30", "pal": [[14, 42, 75, 83], [238, 93, 1, 17]]},
  "bianca": {"label": "#F2F3F4", "pal": [[218, 221, 224, 100], [68, 100, 31, 1]]},
  "cutipop-grey": {"label": "#1C2228", "pal": [[197, 196, 189, 85], [49, 77, 93, 15]]},
  "cutipop-ivory": {"label": "#F2EDE3", "pal": [[230, 224, 211, 100]]},
  "pocop-blue": {"label": "#0A223C", "pal": [[132, 190, 242, 82], [214, 207, 203, 18]]},
  "pocop-pink": {"label": "#30121E", "pal": [[237, 183, 201, 100]]},
  "pocop-yellow": {"label": "#2A220C", "pal": [[242, 228, 153, 82], [194, 186, 180, 18]]},
  "sony-plum": {"label": "#1E1422", "pal": [[68, 51, 70, 100]]},
  "tdk-runner": {"label": "#04262E", "pal": [[1, 189, 220, 81], [204, 210, 207, 19], [86, 248, 200, 2]]},
  "tdk-xsiv": {"label": "#0E1A2E", "pal": [[70, 97, 136, 43], [70, 63, 65, 40], [141, 147, 154, 18], [231, 80, 96, 3], [239, 91, 183, 2]]},
  "axia-im": {"label": "#300C26", "pal": [[226, 220, 216, 80], [250, 74, 194, 10], [236, 147, 203, 10]]},
  "axia-mds": {"label": "#0C162E", "pal": [[43, 60, 100, 82], [199, 174, 105, 18]]},
  "axia-pro": {"label": "#141414", "pal": [[37, 41, 44, 100]]},
  "couler": {"label": "#300E24", "pal": [[229, 230, 230, 90], [253, 130, 202, 10]]},
  "hello-kitty": {"label": "#0C2234", "pal": [[163, 192, 212, 100], [84, 162, 217, 16]]},
  "natural-pink": {"label": "#2A181C", "pal": [[200, 165, 174, 48], [214, 210, 214, 40], [217, 130, 135, 12]]},
  "tdk-wa": {"label": "#141214", "pal": [[28, 28, 32, 77], [244, 102, 173, 23]]},
  "netmd": {"label": "#1A1233", "pal": [[69, 54, 127, 43], [173, 120, 242, 36], [65, 72, 79, 21]]},
  "memorex-apricot": {"label": "#2E1E0A", "pal": [[233, 172, 97, 100]]},
  "memorex-sage": {"label": "#12261E", "pal": [[178, 199, 181, 100]]},
  "music-jack": {"label": "#08222A", "pal": [[132, 152, 146, 47], [7, 23, 45, 32], [1, 115, 142, 21]]},
  "tdk-poshe": {"label": "#2E2206", "pal": [[238, 240, 232, 55], [234, 181, 69, 31], [92, 188, 240, 13]]},
  "tdk-excellent": {"label": "#0A221A", "pal": [[33, 69, 53, 67], [223, 171, 50, 27], [2, 183, 174, 6]]},
  "butterfly": {"label": "#071722", "pal": [[17, 27, 33, 53], [99, 170, 184, 32], [1, 82, 127, 16], [1, 231, 221, 1], [103, 120, 232, 2]]},
  "at-cleanica": {"label": "#411320", "pal": [[49, 59, 68, 78], [190, 173, 168, 15], [220, 43, 94, 7], [231, 201, 22, 3]]},
  "denon-grey": {"label": "#212225", "pal": [[106, 113, 124, 85], [240, 230, 226, 15]]},
  "excel-cleaner": {"label": "#19281E", "pal": [[220, 229, 236, 73], [58, 105, 75, 27]]},
  "floorplan": {"label": "#222221", "pal": [[236, 233, 229, 86], [72, 66, 65, 14]]},
  "happy-blue": {"label": "#092A3B", "pal": [[220, 220, 209, 100], [5, 145, 218, 1]]},
  "iro-coral": {"label": "#311C17", "pal": [[238, 225, 218, 100]]},
  "iro-cream": {"label": "#23221E", "pal": [[232, 229, 194, 100]]},
  "iro-pink": {"label": "#232220", "pal": [[239, 225, 211, 100]]},
  "iro-yellow": {"label": "#23221E", "pal": [[230, 226, 190, 100], [235, 217, 101, 2]]},
  "lapisia-pink": {"label": "#33182A", "pal": [[96, 38, 72, 51], [244, 89, 190, 36], [29, 48, 177, 13]]},
  "lapisia-white": {"label": "#331B17", "pal": [[244, 236, 232, 95], [242, 113, 88, 5]]},
  "meijo": {"label": "#391817", "pal": [[235, 229, 221, 90], [23, 27, 32, 10]]},
  "primedisc": {"label": "#21212A", "pal": [[175, 175, 239, 62], [242, 234, 228, 18], [115, 111, 230, 13], [202, 32, 35, 7]]},
  "pure-gold": {"label": "#272213", "pal": [[85, 83, 82, 48], [239, 204, 97, 40], [182, 184, 180, 12], [5, 83, 156, 1]]},
  "sonata": {"label": "#222222", "pal": [[237, 234, 232, 100]]},
  "sony-yellow": {"label": "#2A2306", "pal": [[255, 209, 1, 80], [34, 32, 27, 20]]},
  "tdk-fine": {"label": "#1F2327", "pal": [[45, 53, 61, 57], [161, 173, 174, 43]]},
  "tsutaya": {"label": "#082D2C", "pal": [[5, 156, 152, 56], [190, 190, 179, 44], [1, 162, 2, 4]]},
  "twinkle": {"label": "#2B1F18", "pal": [[243, 233, 221, 59], [228, 157, 113, 41], [254, 254, 76, 2]]},
  "wind-player": {"label": "#082A3F", "pal": [[234, 230, 219, 100], [1, 153, 247, 2]]},
  "xeus": {"label": "#0E2932", "pal": [[33, 45, 52, 91], [38, 166, 213, 9]]},
  "bit-club-74": {"label": "#5A0808", "pal": [[234, 224, 206, 74], [28, 22, 17, 21], [247, 1, 1, 6]]},
  "bit-triangles": {"label": "#232221", "pal": [[229, 221, 214, 94], [36, 30, 25, 6]]},
  "axia-im-aqua": {"label": "#072D30", "pal": [[2, 200, 217, 82], [86, 13, 157, 18], [22, 62, 170, 3]]},
  "axia-im-lime": {"label": "#062F27", "pal": [[204, 234, 108, 54], [1, 181, 146, 46]]},
  "la80-blue": {"label": "#072B3A", "pal": [[46, 56, 63, 83], [1, 180, 253, 17]]},
  "la80-green": {"label": "#122C18", "pal": [[44, 53, 60, 88], [80, 247, 116, 12]]},
  "la80-yellow": {"label": "#2D2206", "pal": [[45, 53, 60, 84], [254, 183, 1, 16]]},
  "myour-orange": {"label": "#391B06", "pal": [[254, 106, 1, 81], [1, 156, 221, 19]]},
  "sharp-data": {"label": "#361D08", "pal": [[147, 133, 125, 100], [184, 89, 9, 3]]},
  "sharp-mr60": {"label": "#3A1815", "pal": [[122, 129, 138, 94], [29, 30, 35, 6], [239, 80, 66, 1]]},
  "sony-blue": {"label": "#0A2359", "pal": [[3, 59, 180, 79], [19, 24, 29, 21], [210, 187, 64, 1]]},
  "tdk-ho": {"label": "#222222", "pal": [[219, 220, 218, 100]]},
  "tdk-leaf": {"label": "#072F29", "pal": [[206, 211, 207, 84], [3, 177, 153, 16], [1, 154, 59, 1]]},
  "tdk-m-blue": {"label": "#082844", "pal": [[234, 235, 232, 81], [2, 111, 204, 19]]},
  "tdk-space": {"label": "#12253B", "pal": [[66, 79, 91, 50], [34, 101, 174, 36], [146, 179, 206, 14], [39, 148, 85, 2]]},
  "axia-im-cyan": {"label": "#14282A", "pal": [[73, 186, 200, 58], [215, 219, 210, 26], [100, 114, 116, 15], [251, 230, 2, 2], [253, 133, 100, 1]]},
  "axia-jz-green": {"label": "#063315", "pal": [[1, 135, 48, 100]]},
  "hello-kitty-pink": {"label": "#2B1E21", "pal": [[201, 185, 193, 82], [179, 112, 128, 18]]},
  "mj-blue": {"label": "#0D2740", "pal": [[22, 128, 230, 38], [219, 187, 102, 31], [70, 162, 203, 19], [217, 208, 195, 12]]},
  "mj-red": {"label": "#421514", "pal": [[230, 54, 51, 49], [221, 187, 84, 31], [215, 204, 191, 20], [240, 143, 22, 1]]},
  "pearl-blue": {"label": "#12283F", "pal": [[154, 186, 207, 100], [74, 126, 195, 3]]},
  "popbeat-blue": {"label": "#1B242D", "pal": [[93, 134, 179, 52], [178, 184, 182, 43], [38, 51, 145, 5]]},
  "popbeat-orange": {"label": "#2E1F12", "pal": [[249, 152, 74, 53], [215, 210, 200, 43], [33, 50, 167, 5], [214, 110, 92, 1]]},
  "wavy-lime": {"label": "#232707", "pal": [[203, 225, 14, 48], [229, 227, 209, 45], [54, 152, 225, 7], [237, 195, 2, 2]]},
  "himd-red": {"label": "#540D0B", "pal": [[25, 28, 43, 63], [150, 11, 7, 22], [179, 171, 163, 15]]},
  "maxell-gs": {"label": "#222223", "pal": [[227, 231, 236, 100]]},
  "maxell-xl": {"label": "#2A230B", "pal": [[229, 223, 211, 100], [182, 146, 24, 1]]},
  "color-palette": {"label": "#25221A", "pal": [[241, 220, 154, 82], [231, 220, 217, 13], [233, 112, 25, 5]]},
  "pure-platinum": {"label": "#09274B", "pal": [[86, 82, 89, 53], [182, 186, 188, 47], [3, 92, 200, 2]]},
  "royal-shadow": {"label": "#0B283E", "pal": [[129, 174, 181, 68], [41, 90, 100, 13], [218, 203, 195, 13], [15, 132, 218, 5]]},
  "tdk-fine-copper": {"label": "#2F1D1A", "pal": [[122, 68, 59, 53], [214, 184, 176, 47], [149, 67, 87, 1]]},
  "tdk-fine-green": {"label": "#202613", "pal": [[227, 227, 219, 81], [168, 207, 84, 19]]},
  "tdk-lucir": {"label": "#192527", "pal": [[135, 224, 237, 80], [210, 224, 210, 11], [145, 198, 2, 9], [1, 61, 147, 3]]},
  "tdk-wa-moon": {"label": "#2B2306", "pal": [[16, 24, 31, 76], [254, 196, 1, 24], [194, 127, 58, 1]]},
  "tdk-xa-80": {"label": "#282310", "pal": [[50, 44, 41, 67], [176, 148, 50, 17], [212, 193, 174, 15], [214, 125, 23, 3], [163, 180, 50, 2]]},
  "twinkle-lilac": {"label": "#271F26", "pal": [[224, 218, 217, 66], [163, 122, 158, 34], [242, 155, 179, 1]]}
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
   they share after the first (MD_MORE; a black, white or grey is a quarter of one), so a disc with three of the cover's
   colours goes before one with two, and that before a plain one. A real colour of the disc that the cover doesn't have
   counts against it by how much of the disc it is (MD_STRAY), most on a cover without colour, hardly on a vivid one: greys in
   common don't put a pink shell on a black-and-white cover */
const MD_REACH = .17, MD_MORE = .1, MD_STRAY = .8;
function mdAlike(disc, cover){
  let more = 0, stray = 0;
  const found = (P, Q, count) => {
    let sum = 0, all = 0;
    for(const p of P){
      let d = 9;
      for(const q of Q) d = Math.min(d, mdFar(p.q, q.q));
      const hit = Math.exp(-(d * d) / (MD_REACH * MD_REACH));
      all += p.w; sum += p.w * hit;
      if(count){
        const v = mdVivid(p.q), s = p.w / (1 + MD_COLOUR * v); /* s * s: how much of the disc it is */
        more += hit * (.25 + .75 * v); stray += s * s * v * (1 - hit);
      }
    }
    return all ? sum / all : 0;
  };
  return (found(disc, cover, true) + found(cover, disc, false)) / 2 + MD_MORE * Math.max(0, Math.min(3, more) - 1) - MD_STRAY * (1 - .9 * Math.max(0, ...cover.map(p => mdVivid(p.q)))) * stray;
}
/* the discs a cover may get, all with the same chance; the song picks one: those whose palette is the most like the
   cover's, with any nearly as good (MD_BAND). Where not even the best is much like it (MD_LEAST), the shells nearest
   to the cover's average colour */
const MD_BAND = .14, MD_LEAST = .5;
function mdNearDiscs(ids, f){
  const like = ids.map(id => mdAlike(mdInks(MD_SHELLS[id]), f.pal)), top = Math.max(...like);
  if(top >= MD_LEAST) return ids.filter((id, i) => like[i] >= top - MD_BAND);
  const far = ids.map(id => mdFar(mdInks(MD_SHELLS[id])[0].q, f.lab)), min = Math.min(...far);
  return ids.filter((id, i) => far[i] <= min + MD_BAND);
}
function mdPickDisc(ids, f, seed){ return mdOneOf(mdNearDiscs(ids, f), seed); }
