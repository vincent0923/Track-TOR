/* 薄g · MDFlow's MiniDiscs, and which one goes with a song. The one list for the App's page (js/mdflow.js) and the
   home-screen widget (MdPick.kt reads MD_SHELLS out of this very file), so a disc added here is in both; its picture is
   img/mdflow/<id>.webp, its label colour is in css/mdflow.css.
   The choice below is worked out the same way in MdPick.kt, step for step: change one, change the other. It depends only
   on the song (title|artist) and its cover, never on chance, so a song has the same disc in the App and on the widget.
   MD_SHELLS is plain JSON (one disc a line): neu a clear or grey shell, bw the black and white one, h hue, l lightness,
   s how colourful, light 1 pale / 2 white */
const MD_SHELLS = {
  "cobalt": {"neu": 0, "h": 226, "l": 34, "s": 0.68, "light": 0},
  "smoke": {"neu": 1, "h": 220, "l": 36, "s": 0.08, "light": 0},
  "amber": {"neu": 0, "h": 26, "l": 52, "s": 0.7, "light": 0},
  "clear": {"neu": 1, "h": 210, "l": 55, "s": 0.08, "light": 1},
  "mint": {"neu": 0, "h": 165, "l": 64, "s": 0.46, "light": 1},
  "sony80": {"neu": 1, "h": 215, "l": 70, "s": 0.07, "light": 1},
  "sonyes": {"neu": 1, "h": 45, "l": 86, "s": 0.06, "light": 2},
  "victor": {"neu": 0, "h": 206, "l": 58, "s": 0.64, "light": 0},
  "axia": {"neu": 1, "h": 220, "l": 22, "s": 0.08, "light": 0},
  "himd": {"neu": 0, "h": 218, "l": 40, "s": 0.72, "light": 0},
  "crimson": {"neu": 0, "h": 356, "l": 42, "s": 0.7, "light": 0},
  "sailor": {"neu": 0, "h": 335, "l": 70, "s": 0.36, "light": 1},
  "butterfly": {"neu": 0, "h": 198, "l": 44, "s": 0.68, "light": 0},
  "emerald": {"neu": 0, "h": 142, "l": 44, "s": 0.65, "light": 0},
  "bronze": {"neu": 0, "h": 32, "l": 34, "s": 0.42, "light": 0},
  "obsidian": {"neu": 1, "h": 240, "l": 11, "s": 0.06, "light": 0},
  "gold": {"neu": 0, "h": 46, "l": 64, "s": 0.56, "light": 1},
  "violet": {"neu": 0, "h": 274, "l": 46, "s": 0.58, "light": 0},
  "teal": {"neu": 0, "h": 182, "l": 36, "s": 0.56, "light": 0},
  "skyline": {"neu": 0, "h": 196, "l": 55, "s": 0.8, "light": 1},
  "bridge": {"neu": 0, "h": 64, "l": 55, "s": 0.7, "light": 1},
  "dusk": {"neu": 0, "h": 284, "l": 28, "s": 0.5, "light": 0},
  "signal": {"neu": 1, "bw": 1, "h": 0, "l": 55, "s": 0.03, "light": 1},
  "tangerine": {"neu": 0, "h": 36, "l": 50, "s": 0.85, "light": 1},
  "lemon": {"neu": 0, "h": 52, "l": 52, "s": 0.9, "light": 1},
  "magenta": {"neu": 0, "h": 330, "l": 52, "s": 0.85, "light": 1},
  "scarlet": {"neu": 0, "h": 4, "l": 40, "s": 0.75, "light": 0},
  "lime": {"neu": 0, "h": 98, "l": 42, "s": 0.75, "light": 1},
  "chum-aqua": {"neu": 0, "h": 179, "l": 72, "s": 0.64, "light": 1},
  "chum-blue": {"neu": 0, "h": 194, "l": 54, "s": 0.92, "light": 1},
  "chum-lime": {"neu": 0, "h": 83, "l": 64, "s": 0.86, "light": 1},
  "chum-orange": {"neu": 0, "h": 38, "l": 60, "s": 0.92, "light": 1},
  "chum-pink": {"neu": 0, "h": 341, "l": 54, "s": 0.9, "light": 1},
  "myour": {"neu": 0, "h": 213, "l": 22, "s": 0.7, "light": 0}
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
/* a cover's main colour: the one that covers most of it, not a mix of them all. From 128 × 128 pixels (r, g, b, a) in
   32 × 32 cells: each cell is black, grey, white or one of 24 hues; a hue counts with its two neighbours; the biggest
   share wins and its cells' average is the colour. { r, g, b, h, covL (light), chroma, bw (high-contrast, no colour) } */
function mdCoverFeat(px){
  const K = 27, n = Array(K).fill(0), sr = Array(K).fill(0), sg = Array(K).fill(0), sb = Array(K).fill(0);
  let dark = 0, light = 0;
  for(let row = 0; row < 32; row++) for(let col = 0; col < 32; col++){
    let R = 0, G = 0, B = 0;
    for(let y = 0; y < 4; y++) for(let x = 0; x < 4; x++){ const i = ((row * 4 + y) * 128 + col * 4 + x) * 4; R += px[i]; G += px[i + 1]; B += px[i + 2]; }
    R /= 16; G /= 16; B /= 16;
    const mx = Math.max(R, G, B), d = mx - Math.min(R, G, B), l = .299 * R + .587 * G + .114 * B;
    if(l < 65) dark++; if(l > 190) light++;
    let k;
    if(d < 26 || d < mx * .2) k = l < 70 ? 24 : l > 185 ? 26 : 25;
    else{
      const h = mx === R ? ((G - B) / d + (G < B ? 6 : 0)) : mx === G ? ((B - R) / d + 2) : ((R - G) / d + 4);
      k = Math.floor(h * 4) % 24;
    }
    n[k]++; sr[k] += R; sg[k] += G; sb[k] += B;
  }
  let best = 0, bn = -1;
  for(let k = 0; k < K; k++){ const c = k < 24 ? n[k] + n[(k + 1) % 24] + n[(k + 23) % 24] : n[k]; if(c > bn){ bn = c; best = k; } }
  const own = best < 24 ? [best, (best + 1) % 24, (best + 23) % 24] : [best];
  let r = 0, g = 0, b = 0;
  for(const k of own){ r += sr[k]; g += sg[k]; b += sb[k]; }
  r /= bn; g /= bn; b /= bn;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, sum = (mx + mn) / 255;
  const h = d > 1e-5 ? (mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? ((b - r) / d + 2) : ((r - g) / d + 4)) * 60 : 0;
  const hs = d > 1e-5 ? d / 255 / (1 - Math.abs(sum - 1)) : 0;
  return { r, g, b, h, covL: (.299 * r + .587 * g + .114 * b) / 2.55, chroma: best < 24 ? Math.max(hs, .16) : Math.min(hs, .1), bw: best >= 24 && dark >= 164 && light >= 164 };
}
/* how badly a disc goes with a cover (lower is better) */
function mdScoreDisc(id, f){
  const p = MD_SHELLS[id];
  if(!p || !f) return 1e6;
  const { covL, chroma } = f;
  /* the black and white shell only with high-contrast black and white covers */
  if(p.bw) return f.bw ? 4 + chroma * 40 : 260;
  let sc;
  if(p.neu) sc = Math.abs(covL - p.l) * 1.85 + Math.abs(chroma - p.s) * 95 + (chroma > .16 ? (chroma - .16) * 340 : 0);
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
const MD_NEAR = 42, MD_FAR = 62;
function mdNearDiscs(ids, f){
  const sc = ids.map(id => mdScoreDisc(id, f)), up = sc.slice().sort((a, b) => a - b);
  const max = Math.max(up[0], MD_NEAR, Math.min(MD_FAR, up[Math.min(2, up.length - 1)]));
  return ids.filter((id, i) => sc[i] <= max);
}
function mdPickDisc(ids, f, seed){ return mdOneOf(mdNearDiscs(ids, f), seed); }
