/* 薄g · MDFlow's MiniDiscs, and which one goes with a song. The one list for the App's page (js/mdflow.js) and the
   home-screen widget (MdPick.kt reads MD_SHELLS out of this very file), so a disc added here is in both; its picture is
   img/mdflow/<id>.webp. New discs reach installed Apps on their own (js/mdota.js).
   The choice below is worked out the same way in MdPick.kt, step for step: change one, change the other. It depends only
   on the song (title|artist) and its cover, never on chance, so a song has the same disc in the App and on the widget.
   MD_SHELLS is plain JSON (one disc a line): at where the label goes, left, top, width and height in thousandths of the disc:
   that disc's own pocket less an even gap (none given: the usual place, in css/mdflow.css and MdPick.AT);
   luck how readily it is drawn (see mdNearDiscs; measured by tools/mdluck.mjs, not guessed);
   label the colour under the words on its label (its own deep shade; the ink
   is worked out from it); pal is the disc's palette, up to five colours as [r, g, b, how much of it in
   hundredths], the biggest first, small print (a red logo, green lettering) last; measured from the picture by
   tools/mdcolor.py, not guessed */
const MD_SHELLS = {
  "mint": {"label": "#162426", "luck": 0.374, "pal": [[74, 89, 94, 68], [172, 170, 175, 25], [92, 254, 227, 7], [250, 160, 157, 1]]},
  "sony80": {"label": "#171A21", "luck": 0.068, "pal": [[211, 213, 215, 81], [105, 118, 127, 19]]},
  "sonyes": {"label": "#F3F2EE", "luck": 0.0808, "pal": [[225, 224, 219, 100]]},
  "victor": {"label": "#102235", "luck": 0.582, "pal": [[77, 132, 159, 59], [171, 204, 216, 31], [40, 50, 60, 10]]},
  "axia": {"label": "#15161A", "at": "67 99 455 811", "luck": 0.035, "pal": [[51, 55, 63, 69], [157, 163, 166, 31], [110, 102, 203, 1]]},
  "himd": {"label": "#0E1E38", "luck": 41.8, "pal": [[2, 40, 164, 68], [1, 3, 8, 32]]},
  "crimson": {"label": "#241114", "luck": 0.0848, "pal": [[77, 15, 29, 84], [240, 76, 54, 16]]},
  "sailor": {"label": "#2A1520", "luck": 0.696, "pal": [[189, 133, 151, 75], [202, 202, 202, 25], [214, 145, 204, 1]]},
  "emerald": {"label": "#0B2618", "at": "67 160 503 750", "luck": 20.2, "pal": [[3, 164, 101, 72], [157, 158, 163, 15], [12, 87, 66, 12]]},
  "bronze": {"label": "#21180E", "luck": 0.00667, "pal": [[41, 35, 27, 68], [187, 160, 118, 32], [148, 48, 25, 3]]},
  "obsidian": {"label": "#121216", "luck": 0.0106, "pal": [[29, 28, 32, 100], [168, 44, 38, 3]]},
  "gold": {"label": "#281E0E", "luck": 0.00667, "pal": [[181, 133, 55, 58], [69, 39, 13, 42]]},
  "violet": {"label": "#1D102C", "luck": 19.2, "pal": [[93, 54, 162, 68], [153, 148, 158, 32]]},
  "teal": {"label": "#0A2220", "luck": 1.33, "pal": [[8, 60, 58, 57], [43, 147, 141, 19], [160, 150, 124, 16], [1, 242, 228, 8], [1, 212, 252, 2]]},
  "skyline": {"label": "#0A2A3A", "luck": 11.5, "pal": [[1, 183, 232, 57], [176, 193, 198, 43]]},
  "bridge": {"label": "#14261A", "luck": 5.29, "pal": [[7, 79, 80, 43], [203, 211, 90, 26], [180, 179, 175, 17], [1, 79, 153, 14]]},
  "dusk": {"label": "#1E1028", "luck": 0.113, "pal": [[48, 21, 51, 51], [239, 169, 57, 19], [179, 179, 179, 17], [127, 76, 30, 13]]},
  "signal": {"label": "#F4F3EE", "at": "67 99 503 811", "luck": 0.0466, "pal": [[210, 219, 225, 59], [24, 13, 16, 31], [108, 26, 45, 9]]},
  "tangerine": {"label": "#2A1A08", "at": "67 99 455 811", "luck": 3.97, "pal": [[238, 167, 10, 82], [252, 65, 22, 18], [253, 234, 42, 2]]},
  "lemon": {"label": "#28220A", "luck": 8.95, "pal": [[251, 201, 2, 86], [218, 218, 206, 14]]},
  "magenta": {"label": "#2E0C1F", "luck": 28.1, "pal": [[239, 59, 139, 85], [205, 200, 201, 15]]},
  "scarlet": {"label": "#280C0E", "luck": 0.0863, "pal": [[84, 33, 42, 55], [220, 40, 35, 45]]},
  "lime": {"label": "#12260A", "luck": 54.8, "pal": [[89, 179, 4, 55], [194, 202, 197, 24], [43, 120, 26, 22]]},
  "chum-aqua": {"label": "#0A2A2A", "at": "67 177 503 733", "luck": 138, "pal": [[134, 236, 236, 100]]},
  "chum-blue": {"label": "#06263A", "at": "67 177 503 733", "luck": 111, "pal": [[0, 192, 254, 100], [19, 222, 244, 1]]},
  "chum-lime": {"label": "#1C2A08", "at": "67 177 503 733", "luck": 150, "pal": [[148, 242, 8, 100]]},
  "chum-orange": {"label": "#2E1C04", "at": "67 177 503 733", "luck": 0.504, "pal": [[254, 160, 1, 100], [151, 74, 34, 1]]},
  "chum-pink": {"label": "#340E1C", "at": "67 177 503 733", "luck": 19.1, "pal": [[254, 65, 115, 100]]},
  "myour": {"label": "#0A1A30", "at": "67 99 455 811", "luck": 2.87, "pal": [[14, 42, 76, 83], [237, 93, 1, 17]]},
  "bianca": {"label": "#F2F3F4", "at": "67 160 503 750", "luck": 0.499, "pal": [[218, 222, 224, 100], [73, 103, 32, 1]]},
  "cutipop-grey": {"label": "#1C2228", "at": "67 160 503 750", "luck": 0.0751, "pal": [[197, 196, 189, 85], [49, 77, 93, 15]]},
  "cutipop-ivory": {"label": "#F2EDE3", "at": "67 160 503 750", "luck": 0.214, "pal": [[230, 224, 211, 100]]},
  "pocop-blue": {"label": "#0A223C", "luck": 4.54, "pal": [[131, 190, 241, 82], [214, 208, 203, 18]]},
  "pocop-pink": {"label": "#30121E", "luck": 2.03, "pal": [[237, 183, 201, 100]]},
  "pocop-yellow": {"label": "#2A220C", "luck": 2.52, "pal": [[242, 227, 153, 82], [193, 185, 180, 18]]},
  "sony-plum": {"label": "#1E1422", "luck": 0.238, "pal": [[68, 51, 70, 100]]},
  "tdk-runner": {"label": "#04262E", "luck": 32.9, "pal": [[1, 189, 220, 80], [204, 210, 206, 20], [84, 246, 201, 2]]},
  "tdk-xsiv": {"label": "#0E1A2E", "luck": 0.72, "pal": [[71, 99, 137, 54], [68, 61, 63, 46], [233, 80, 96, 3], [238, 91, 183, 2]]},
  "axia-im": {"label": "#300C26", "at": "67 99 455 811", "luck": 6.24, "pal": [[226, 220, 216, 76], [250, 73, 194, 13], [226, 144, 194, 11]]},
  "axia-mds": {"label": "#0C162E", "at": "67 99 455 811", "luck": 1.58, "pal": [[43, 60, 99, 82], [198, 174, 107, 18]]},
  "axia-pro": {"label": "#141414", "at": "67 99 455 811", "luck": 0.00667, "pal": [[38, 41, 44, 100]]},
  "couler": {"label": "#300E24", "luck": 3.33, "pal": [[229, 230, 230, 90], [253, 131, 202, 10]]},
  "hello-kitty": {"label": "#0C2234", "at": "67 99 455 811", "luck": 1.91, "pal": [[166, 192, 212, 87], [59, 131, 200, 13]]},
  "natural-pink": {"label": "#2A181C", "at": "67 160 503 750", "luck": 0.274, "pal": [[200, 165, 174, 48], [214, 210, 214, 40], [217, 130, 135, 12]]},
  "tdk-wa": {"label": "#141214", "luck": 1.68, "pal": [[28, 28, 32, 77], [244, 102, 173, 23]]},
  "netmd": {"label": "#1A1233", "luck": 13.7, "pal": [[69, 55, 129, 43], [173, 120, 241, 35], [65, 72, 79, 21]]},
  "memorex-apricot": {"label": "#2E1E0A", "luck": 0.862, "pal": [[233, 172, 97, 100]]},
  "memorex-sage": {"label": "#12261E", "luck": 0.748, "pal": [[178, 199, 181, 100]]},
  "music-jack": {"label": "#08222A", "luck": 0.535, "pal": [[132, 152, 146, 46], [7, 22, 40, 31], [1, 114, 139, 22]]},
  "tdk-poshe": {"label": "#2E2206", "luck": 5.24, "pal": [[238, 240, 232, 54], [234, 181, 69, 32], [93, 188, 240, 14]]},
  "tdk-excellent": {"label": "#0A221A", "luck": 3.07, "pal": [[32, 70, 53, 67], [224, 171, 49, 27], [2, 183, 174, 6]]},
  "butterfly": {"label": "#071722", "luck": 0.402, "pal": [[18, 28, 33, 47], [100, 170, 184, 23], [1, 82, 130, 15], [105, 112, 119, 15], [103, 120, 232, 2]]},
  "at-cleanica": {"label": "#411320", "at": "67 99 503 811", "luck": 0.341, "pal": [[49, 59, 67, 77], [193, 173, 169, 16], [217, 44, 93, 7], [229, 201, 29, 3]]},
  "denon-grey": {"label": "#212225", "luck": 0.0694, "pal": [[106, 114, 124, 84], [239, 229, 224, 16]]},
  "excel-cleaner": {"label": "#19281E", "at": "67 160 503 750", "luck": 1.35, "pal": [[220, 230, 235, 71], [58, 105, 75, 29]]},
  "floorplan": {"label": "#222221", "luck": 0.0215, "pal": [[236, 232, 228, 84], [67, 63, 61, 16]]},
  "happy-blue": {"label": "#092A3B", "luck": 1.24, "pal": [[220, 220, 209, 100], [6, 141, 211, 1]]},
  "iro-coral": {"label": "#311C17", "luck": 0.212, "pal": [[238, 225, 217, 100]]},
  "iro-cream": {"label": "#23221E", "luck": 1.38, "pal": [[232, 229, 194, 100]]},
  "iro-pink": {"label": "#232220", "luck": 0.305, "pal": [[239, 225, 211, 100]]},
  "iro-yellow": {"label": "#23221E", "luck": 1.4, "pal": [[230, 226, 189, 100]]},
  "lapisia-pink": {"label": "#33182A", "at": "67 160 503 750", "luck": 17.8, "pal": [[96, 38, 70, 50], [243, 88, 190, 37], [29, 48, 176, 13]]},
  "lapisia-white": {"label": "#331B17", "at": "67 160 503 750", "luck": 0.45, "pal": [[244, 236, 232, 94], [240, 115, 90, 6]]},
  "meijo": {"label": "#391817", "luck": 0.041, "pal": [[233, 228, 220, 90], [22, 27, 32, 10], [165, 60, 55, 1]]},
  "primedisc": {"label": "#21212A", "luck": 4.79, "pal": [[175, 176, 239, 62], [242, 235, 229, 17], [114, 109, 224, 14], [201, 32, 35, 7]]},
  "pure-gold": {"label": "#272213", "luck": 2.35, "pal": [[86, 85, 83, 56], [239, 205, 96, 44], [6, 83, 153, 1]]},
  "sonata": {"label": "#222222", "luck": 0.0669, "pal": [[237, 234, 232, 100]]},
  "sony-yellow": {"label": "#2A2306", "luck": 5.33, "pal": [[255, 209, 1, 80], [34, 33, 27, 20]]},
  "tdk-fine": {"label": "#1F2327", "luck": 0.0223, "pal": [[45, 53, 61, 57], [162, 173, 174, 43]]},
  "tsutaya": {"label": "#082D2C", "luck": 11.5, "pal": [[5, 156, 152, 56], [191, 190, 179, 44], [1, 162, 2, 4]]},
  "twinkle": {"label": "#2B1F18", "luck": 0.871, "pal": [[243, 234, 222, 58], [230, 159, 115, 42], [254, 254, 77, 2]]},
  "wind-player": {"label": "#082A3F", "at": "67 160 503 750", "luck": 1.83, "pal": [[235, 230, 219, 100], [1, 152, 247, 2]]},
  "xeus": {"label": "#0E2932", "luck": 0.986, "pal": [[33, 44, 52, 90], [38, 162, 195, 10], [1, 64, 119, 11]]},
  "bit-club-74": {"label": "#5A0808", "luck": 0.0969, "pal": [[234, 224, 205, 73], [27, 21, 16, 22], [248, 1, 1, 5]]},
  "bit-triangles": {"label": "#232221", "luck": 0.0196, "pal": [[228, 220, 213, 94], [37, 30, 26, 6]]},
  "axia-im-aqua": {"label": "#072D30", "at": "67 99 455 811", "luck": 150, "pal": [[2, 200, 217, 82], [86, 13, 157, 18], [18, 78, 177, 3]]},
  "axia-im-lime": {"label": "#062F27", "at": "67 99 455 811", "luck": 89.8, "pal": [[204, 234, 108, 53], [1, 181, 145, 47]]},
  "la80-blue": {"label": "#072B3A", "at": "67 99 503 811", "luck": 2.08, "pal": [[46, 56, 63, 83], [1, 179, 253, 17]]},
  "la80-green": {"label": "#122C18", "at": "67 99 503 811", "luck": 1.92, "pal": [[44, 54, 60, 88], [80, 247, 116, 12]]},
  "la80-yellow": {"label": "#2D2206", "at": "67 99 503 811", "luck": 1.55, "pal": [[45, 53, 60, 83], [254, 183, 2, 17]]},
  "myour-orange": {"label": "#391B06", "at": "67 99 455 811", "luck": 21, "pal": [[254, 106, 1, 81], [1, 156, 221, 19]]},
  "sharp-data": {"label": "#361D08", "luck": 0.02, "pal": [[146, 133, 125, 100], [184, 89, 9, 3]]},
  "sharp-mr60": {"label": "#3A1815", "luck": 0.0214, "pal": [[122, 129, 138, 94], [30, 30, 34, 6], [236, 81, 68, 1]]},
  "sony-blue": {"label": "#0A2359", "luck": 39.8, "pal": [[3, 59, 182, 79], [19, 24, 28, 21]]},
  "tdk-ho": {"label": "#222222", "luck": 0.063, "pal": [[219, 220, 218, 100]]},
  "tdk-leaf": {"label": "#072F29", "luck": 3.89, "pal": [[206, 210, 207, 85], [6, 179, 154, 15]]},
  "tdk-m-blue": {"label": "#082844", "luck": 9.12, "pal": [[234, 235, 232, 80], [2, 112, 204, 20]]},
  "tdk-space": {"label": "#12253B", "luck": 1.31, "pal": [[62, 75, 90, 49], [34, 102, 174, 36], [144, 177, 207, 15], [39, 148, 85, 2]]},
  "axia-im-cyan": {"label": "#14282A", "at": "67 99 455 811", "luck": 2.83, "pal": [[73, 186, 200, 56], [214, 218, 212, 27], [102, 112, 116, 17], [252, 229, 4, 3], [252, 133, 101, 1]]},
  "axia-jz-green": {"label": "#063315", "at": "67 99 455 811", "luck": 74.1, "pal": [[1, 134, 48, 100]]},
  "hello-kitty-pink": {"label": "#2B1E21", "at": "67 99 455 811", "luck": 0.345, "pal": [[200, 186, 193, 82], [179, 112, 131, 18]]},
  "mj-blue": {"label": "#0D2740", "luck": 5.68, "pal": [[23, 129, 230, 40], [219, 187, 103, 31], [73, 166, 200, 17], [218, 208, 195, 12]]},
  "mj-red": {"label": "#421514", "luck": 0.72, "pal": [[230, 54, 51, 49], [222, 187, 85, 31], [216, 205, 192, 20], [240, 143, 22, 1]]},
  "pearl-blue": {"label": "#12283F", "luck": 1.62, "pal": [[154, 186, 208, 100], [75, 126, 194, 3]]},
  "popbeat-blue": {"label": "#1B242D", "luck": 1.73, "pal": [[93, 133, 179, 52], [178, 184, 182, 43], [37, 51, 145, 6]]},
  "popbeat-orange": {"label": "#2E1F12", "luck": 0.776, "pal": [[249, 151, 72, 53], [214, 210, 200, 42], [33, 50, 167, 5], [214, 110, 92, 1]]},
  "wavy-lime": {"label": "#232707", "at": "67 99 503 811", "luck": 3.74, "pal": [[203, 226, 17, 49], [229, 228, 209, 34], [134, 128, 108, 10], [55, 152, 224, 6], [237, 194, 2, 2]]},
  "himd-red": {"label": "#540D0B", "luck": 0.0411, "pal": [[25, 28, 44, 61], [144, 13, 9, 25], [179, 171, 163, 15]]},
  "maxell-gs": {"label": "#222223", "luck": 0.0947, "pal": [[227, 231, 235, 100]]},
  "maxell-xl": {"label": "#2A230B", "luck": 0.487, "pal": [[229, 223, 211, 100], [182, 146, 24, 1]]},
  "color-palette": {"label": "#25221A", "luck": 1.41, "pal": [[241, 220, 153, 81], [231, 220, 216, 13], [233, 112, 25, 5]]},
  "pure-platinum": {"label": "#09274B", "luck": 0.0775, "pal": [[86, 81, 88, 52], [180, 186, 188, 48], [4, 92, 199, 2]]},
  "royal-shadow": {"label": "#0B283E", "luck": 1.84, "pal": [[128, 173, 180, 81], [218, 204, 196, 13], [15, 132, 218, 6]]},
  "tdk-fine-copper": {"label": "#2F1D1A", "luck": 0.00667, "pal": [[124, 68, 59, 55], [215, 192, 186, 45], [150, 67, 85, 1]]},
  "tdk-fine-green": {"label": "#202613", "luck": 5.39, "pal": [[227, 227, 219, 82], [169, 207, 85, 18]]},
  "tdk-lucir": {"label": "#192527", "luck": 30.2, "pal": [[136, 224, 236, 79], [212, 224, 210, 11], [145, 198, 2, 9], [1, 62, 147, 3]]},
  "tdk-wa-moon": {"label": "#2B2306", "luck": 1.54, "pal": [[16, 24, 31, 76], [254, 196, 1, 24]]},
  "tdk-xa-80": {"label": "#282310", "luck": 0.00667, "pal": [[50, 44, 41, 67], [176, 144, 50, 17], [211, 192, 174, 16], [213, 122, 21, 3], [166, 178, 50, 2]]},
  "twinkle-lilac": {"label": "#271F26", "luck": 0.744, "pal": [[224, 218, 216, 66], [161, 120, 154, 34], [240, 155, 181, 1]]}
};

function mdHash(s){
  let h = 2166136261;
  const str = String(s || "");
  for(let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}
/* one of a few discs for a song: each gets a number from the song and its own name, the best one wins (so a disc more or
   less in the running doesn't change the others' chances, or a song's disc). luck: a disc with twice as much wins twice
   as often; without it all the same */
function mdOneOf(ids, seed, luck){
  let best = ids[0], bh = -Infinity;
  for(const id of ids){
    let h = mdHash(seed + "#" + id); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = (h ^ (h >>> 13)) >>> 0;
    h = Math.log((h + 1) / 4294967296) / (luck ? luck(id) : 1);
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
/* the discs a cover may get; the song picks one. Every disc is to turn up about as often as any other, but most covers are
   dark or grey and hardly any are lime: so each disc has its luck (in the list; 1 when not given), worked out by
   tools/mdluck.mjs from some 1600 real covers. A disc seldom called for has more of it: it wins more often where it fits,
   and may fit a little less well (MD_LUCK); one that fits everywhere has less. In the running: the best, and those not
   much worse (MD_BAND) that are somewhat like the cover at all (MD_FLOOR). Where not even the best is much like it
   (MD_LEAST), the shells nearest to the cover's average colour (MD_NEAR) */
const MD_BAND = .25, MD_LUCK = .03, MD_FLOOR = .3, MD_LEAST = .5, MD_NEAR = .14;
const mdLuck = id => MD_SHELLS[id].luck || 1;
function mdNearDiscs(ids, f){
  const like = ids.map(id => mdAlike(mdInks(MD_SHELLS[id]), f.pal)), top = Math.max(...like);
  if(top >= MD_LEAST) return ids.filter((id, i) => like[i] === top || (like[i] >= MD_FLOOR && like[i] >= top - MD_BAND - MD_LUCK * Math.log(mdLuck(id))));
  const far = ids.map(id => mdFar(mdInks(MD_SHELLS[id])[0].q, f.lab)), min = Math.min(...far);
  return ids.filter((id, i) => far[i] <= min + MD_NEAR);
}
function mdPickDisc(ids, f, seed){ return mdOneOf(mdNearDiscs(ids, f), seed, mdLuck); }
