/* 薄g · MDFlow's MiniDiscs, and which one goes with a song. The one list for the App's page (js/mdflow.js) and the
   home-screen widget (MdPick.kt reads MD_SHELLS out of this very file), so a disc added here is in both; its picture is
   img/mdflow/<id>.webp, its label colour is in css/mdflow.css.
   The choice below is worked out the same way in MdPick.kt, step for step: change one, change the other. It depends only
   on the song (title|artist) and its cover, never on chance, so a song has the same disc in the App and on the widget.
   MD_SHELLS is plain JSON (one disc a line), measured from the pictures by tools/mdcolor.py, not guessed: neu a clear or grey shell, bw the black and white one, h hue, l lightness,
   s how colourful, light 1 pale / 2 white */
const MD_SHELLS = {
  "cobalt": {"neu": 0, "h": 217, "l": 18, "s": 0.92, "light": 0},
  "smoke": {"neu": 1, "h": 207, "l": 36, "s": 0.06, "light": 0},
  "amber": {"neu": 0, "h": 39, "l": 40, "s": 0.57, "light": 0},
  "clear": {"neu": 1, "h": 200, "l": 60, "s": 0.06, "light": 1},
  "mint": {"neu": 1, "h": 200, "l": 35, "s": 0.08, "light": 0},
  "sony80": {"neu": 1, "h": 250, "l": 83, "s": 0.07, "light": 2},
  "sonyes": {"neu": 1, "h": 50, "l": 89, "s": 0.09, "light": 2},
  "victor": {"neu": 0, "h": 198, "l": 45, "s": 0.39, "light": 0},
  "axia": {"neu": 1, "h": 220, "l": 28, "s": 0.06, "light": 0},
  "himd": {"neu": 0, "h": 226, "l": 15, "s": 0.95, "light": 0},
  "crimson": {"neu": 0, "h": 350, "l": 18, "s": 0.67, "light": 0},
  "sailor": {"neu": 0, "h": 342, "l": 50, "s": 0.28, "light": 1},
  "butterfly": {"neu": 0, "h": 194, "l": 20, "s": 0.31, "light": 0},
  "emerald": {"neu": 0, "h": 161, "l": 44, "s": 0.88, "light": 0},
  "bronze": {"neu": 0, "h": 32, "l": 17, "s": 0.2, "light": 0},
  "obsidian": {"neu": 1, "h": 240, "l": 15, "s": 0.05, "light": 0},
  "gold": {"neu": 0, "h": 30, "l": 32, "s": 0.6, "light": 0},
  "violet": {"neu": 0, "h": 262, "l": 33, "s": 0.44, "light": 0},
  "teal": {"neu": 0, "h": 177, "l": 25, "s": 0.58, "light": 0},
  "skyline": {"neu": 0, "h": 193, "l": 52, "s": 0.98, "light": 1},
  "bridge": {"neu": 0, "h": 160, "l": 34, "s": 0.36, "light": 0},
  "dusk": {"neu": 0, "h": 298, "l": 18, "s": 0.28, "light": 0},
  "signal": {"neu": 1, "bw": 1, "h": 207, "l": 89, "s": 0.17, "light": 2},
  "tangerine": {"neu": 0, "h": 40, "l": 64, "s": 0.95, "light": 1},
  "lemon": {"neu": 0, "h": 48, "l": 76, "s": 0.98, "light": 1},
  "magenta": {"neu": 0, "h": 334, "l": 46, "s": 0.85, "light": 0},
  "scarlet": {"neu": 0, "h": 356, "l": 20, "s": 0.58, "light": 0},
  "lime": {"neu": 0, "h": 91, "l": 51, "s": 0.94, "light": 1},
  "chum-aqua": {"neu": 0, "h": 181, "l": 81, "s": 0.73, "light": 1},
  "chum-blue": {"neu": 0, "h": 195, "l": 55, "s": 0.99, "light": 1},
  "chum-lime": {"neu": 0, "h": 85, "l": 74, "s": 0.9, "light": 1},
  "chum-orange": {"neu": 0, "h": 38, "l": 67, "s": 0.99, "light": 1},
  "chum-pink": {"neu": 0, "h": 345, "l": 50, "s": 0.99, "light": 1},
  "myour": {"neu": 0, "h": 213, "l": 14, "s": 0.75, "light": 0}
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
/* a cover's colour from 128 × 128 pixels (r, g, b, a), averaged down to 16 × 16: vivid cells count for
   more, and the outer two cells all round 4 times (MD_RIM): that edge is what meets the disc; { r, g, b, h, covL, chroma, avgS, bw } */
const MD_RIM = 4;
function mdCoverFeat(px){
  let sumL = 0, sumL2 = 0, dark = 0, light = 0, wr = 0, wg = 0, wb = 0, ws = 0, mr = 0, mg = 0, mb = 0, el = 0, es = 0, en = 0;
  for(let row = 0; row < 16; row++) for(let col = 0; col < 16; col++){
    let R = 0, G = 0, B = 0;
    for(let y = 0; y < 8; y++) for(let x = 0; x < 8; x++){ const i = ((row * 8 + y) * 128 + col * 8 + x) * 4; R += px[i]; G += px[i + 1]; B += px[i + 2]; }
    R /= 64; G /= 64; B /= 64;
    const mx = Math.max(R, G, B), mn = Math.min(R, G, B), l = .299 * R + .587 * G + .114 * B, s = mx > 24 ? (mx - mn) / mx : 0;
    sumL += l; sumL2 += l * l; if(l < 65) dark++; if(l > 190) light++;
    const e = row < 2 || row > 13 || col < 2 || col > 13 ? MD_RIM : 1;
    mr += R * e; mg += G * e; mb += B * e; el += l * e; es += s * e; en += e;
    const w = (.5 + s * s) * e;
    wr += R * w; wg += G * w; wb += B * w; ws += w;
  }
  const n = 256, avgL = sumL / n, avgS = es / en, lStd = Math.sqrt(Math.max(0, sumL2 / n - avgL * avgL)), dF = dark / n, lF = light / n;
  const bw = (dF >= .16 && lF >= .16) || (lStd >= 66 && dF >= .10 && lF >= .10), bl = Math.max(0, Math.min(1, (avgS - .10) / .12));
  const r = mr / en * (1 - bl) + wr / ws * bl, g = mg / en * (1 - bl) + wg / ws * bl, b = mb / en * (1 - bl) + wb / ws * bl;
  const a = r / 255, c = g / 255, e = b / 255, mx = Math.max(a, c, e), mn = Math.min(a, c, e), d = mx - mn;
  const h = d > 1e-5 ? (mx === a ? ((c - e) / d + (c < e ? 6 : 0)) : mx === c ? ((e - a) / d + 2) : ((a - c) / d + 4)) * 60 : 0;
  const hs = d > 1e-5 ? d / (1 - Math.abs(mx + mn - 1)) : 0, covL = el / en / 2.55;
  return { r, g, b, h, covL, chroma: covL < 16 && hs < .22 ? Math.min(hs, avgS) : Math.max(hs, avgS * .85), avgS, bw };
}
/* how badly a disc goes with a cover (lower is better) */
function mdScoreDisc(id, f){
  const p = MD_SHELLS[id];
  if(!p || !f) return 1e6;
  const { covL, chroma, avgS } = f;
  /* the black and white shell only with high-contrast black and white covers */
  if(p.bw) return f.bw && chroma < .22 ? 4 + chroma * 40 : 260;
  let sc;
  if(p.neu) sc = Math.abs(covL - p.l) * 1.85 + Math.abs(avgS - p.s) * 95 + (chroma > .16 ? (chroma - .16) * 340 : 0);
  else{
    let dh = Math.abs(f.h - p.h);
    if(dh > 180) dh = 360 - dh;
    sc = dh * 1.45 + Math.abs(covL - p.l) * .85 + Math.abs(chroma - p.s) * 42 + (chroma < .15 ? (.15 - chroma) * 380 : 0);
  }
  /* no white shell on a black cover, or the other way round */
  if(covL < 38 && p.light === 2) sc += 180;
  else if(covL < 28 && p.light === 1) sc += 95;
  else if(covL > 76 && p.l < 26) sc += 130;
  return sc;
}
/* every disc near enough the cover's colour (MD_NEAR) has the same chance, however near; where fewer than three are, the
   nearest three share it (MD_FAR at the most), so covers of one colour don't all get one disc. The song picks */
const MD_NEAR = 42, MD_FAR = 80;
function mdNearDiscs(ids, f){
  const sc = ids.map(id => mdScoreDisc(id, f)), up = sc.slice().sort((a, b) => a - b);
  const max = Math.max(up[0], MD_NEAR, Math.min(MD_FAR, up[Math.min(2, up.length - 1)]));
  return ids.filter((id, i) => sc[i] <= max);
}
function mdPickDisc(ids, f, seed){ return mdOneOf(mdNearDiscs(ids, f), seed); }
