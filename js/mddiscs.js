/* 薄g · MDFlow's MiniDiscs, and which one goes with a song. The one list for the App's page (js/mdflow.js) and the
   home-screen widget (MdPick.kt reads MD_SHELLS out of this very file), so a disc added here is in both; its picture is
   img/mdflow/<id>.webp. New discs reach installed Apps on their own (js/mdota.js).
   The choice below is worked out the same way in MdPick.kt, step for step: change one, change the other. It depends only
   on the song (title|artist) and its cover, never on chance, so a song has the same disc in the App and on the widget.
   MD_SHELLS is plain JSON (one disc a line): at where the label goes, left, top, width and height in thousandths of the disc:
   that disc's own pocket less an even gap (none given: the usual place, in css/mdflow.css and MdPick.AT);
   label the colour under the words on its label (its own deep shade; the ink
   is worked out from it); pal is the disc's palette, up to five colours as [r, g, b, how much of it in
   hundredths], the biggest first, small print (a red logo, green lettering) last; measured from the picture by
   tools/mdcolor.py, not guessed */
const MD_SHELLS = {
  "mint": {"label": "#162426", "at": "50 113 522 799", "pal": [[79, 90, 95, 68], [169, 170, 175, 26], [91, 254, 227, 7], [251, 161, 159, 1]]},
  "sony80": {"label": "#171A21", "at": "71 135 505 771", "pal": [[211, 212, 214, 81], [97, 113, 124, 19]]},
  "sonyes": {"label": "#F3F2EE", "at": "56 130 503 771", "pal": [[226, 224, 220, 100]]},
  "victor": {"label": "#102235", "at": "67 128 494 775", "pal": [[102, 158, 183, 71], [40, 73, 98, 29]]},
  "axia": {"label": "#15161A", "at": "64 101 456 794", "pal": [[52, 56, 63, 65], [155, 159, 162, 35], [111, 102, 204, 1]]},
  "himd": {"label": "#0E1E38", "pal": [[2, 40, 164, 68], [1, 3, 8, 32]]},
  "crimson": {"label": "#241114", "at": "60 122 509 765", "pal": [[75, 13, 26, 84], [236, 73, 54, 16]]},
  "sailor": {"label": "#2A1520", "pal": [[189, 135, 152, 61], [202, 202, 202, 22], [70, 62, 67, 17], [195, 142, 202, 1]]},
  "emerald": {"label": "#0B2618", "at": "73 167 490 737", "pal": [[3, 161, 99, 46], [157, 159, 164, 24], [5, 237, 182, 20], [16, 79, 64, 10]]},
  "bronze": {"label": "#21180E", "at": "67 126 505 784", "pal": [[41, 35, 27, 66], [180, 126, 80, 34], [148, 43, 21, 2]]},
  "obsidian": {"label": "#121216", "at": "58 124 516 788", "pal": [[29, 28, 32, 87], [118, 119, 123, 9], [138, 43, 36, 4]]},
  "gold": {"label": "#281E0E", "at": "54 126 518 784", "pal": [[181, 134, 56, 62], [56, 32, 9, 38]]},
  "violet": {"label": "#1D102C", "at": "71 137 486 773", "pal": [[93, 55, 160, 64], [154, 149, 160, 36]]},
  "teal": {"label": "#0A2220", "at": "75 133 507 780", "pal": [[8, 61, 59, 58], [40, 150, 144, 18], [157, 146, 121, 18], [1, 243, 225, 7], [1, 212, 253, 2]]},
  "skyline": {"label": "#0A2A3A", "at": "67 126 488 777", "pal": [[1, 184, 232, 55], [179, 196, 200, 45]]},
  "bridge": {"label": "#14261A", "at": "67 126 488 777", "pal": [[7, 77, 80, 44], [203, 211, 90, 24], [179, 179, 174, 19], [1, 80, 156, 13]]},
  "dusk": {"label": "#1E1028", "at": "67 126 486 777", "pal": [[47, 20, 50, 49], [240, 168, 56, 19], [179, 179, 179, 18], [129, 82, 40, 14]]},
  "signal": {"label": "#F4F3EE", "at": "67 126 488 777", "pal": [[220, 227, 232, 66], [26, 13, 16, 34], [112, 15, 38, 4]]},
  "tangerine": {"label": "#2A1A08", "at": "67 107 456 794", "pal": [[238, 167, 8, 71], [252, 66, 22, 16], [156, 88, 7, 12], [254, 236, 43, 2]]},
  "lemon": {"label": "#28220A", "at": "73 135 497 760", "pal": [[252, 201, 2, 87], [218, 218, 206, 13], [255, 247, 18, 1]]},
  "magenta": {"label": "#2E0C1F", "at": "64 130 486 782", "pal": [[239, 58, 138, 84], [206, 198, 200, 16]]},
  "scarlet": {"label": "#280C0E", "pal": [[84, 33, 42, 55], [220, 40, 35, 45]]},
  "lime": {"label": "#12260A", "at": "67 126 488 777", "pal": [[87, 179, 3, 57], [194, 201, 198, 24], [7, 104, 1, 19]]},
  "chum-aqua": {"label": "#0A2A2A", "at": "50 177 520 731", "pal": [[134, 236, 236, 100]]},
  "chum-blue": {"label": "#06263A", "at": "50 177 520 731", "pal": [[0, 192, 254, 100]]},
  "chum-lime": {"label": "#1C2A08", "at": "50 177 520 731", "pal": [[149, 242, 8, 100]]},
  "chum-orange": {"label": "#2E1C04", "at": "50 177 520 731", "pal": [[254, 160, 1, 100]]},
  "chum-pink": {"label": "#340E1C", "at": "50 177 520 731", "pal": [[254, 65, 115, 100]]},
  "myour": {"label": "#0A1A30", "at": "71 94 454 814", "pal": [[14, 42, 76, 83], [238, 93, 1, 17]]},
  "bianca": {"label": "#F2F3F4", "at": "50 147 518 767", "pal": [[218, 221, 224, 100], [68, 100, 31, 1]]},
  "cutipop-grey": {"label": "#1C2228", "at": "50 160 522 756", "pal": [[196, 195, 189, 85], [49, 77, 93, 15]]},
  "cutipop-ivory": {"label": "#F2EDE3", "at": "50 160 518 754", "pal": [[230, 224, 211, 100]]},
  "pocop-blue": {"label": "#0A223C", "at": "47 128 522 784", "pal": [[133, 192, 242, 80], [215, 208, 204, 20]]},
  "pocop-pink": {"label": "#30121E", "at": "47 128 522 784", "pal": [[236, 182, 200, 100]]},
  "pocop-yellow": {"label": "#2A220C", "at": "47 128 522 784", "pal": [[241, 227, 153, 82], [192, 183, 179, 18]]},
  "sony-plum": {"label": "#1E1422", "at": "52 122 520 790", "pal": [[68, 51, 70, 100]]},
  "tdk-runner": {"label": "#04262E", "at": "77 130 505 782", "pal": [[1, 189, 220, 81], [204, 210, 206, 19], [86, 248, 200, 2]]},
  "tdk-xsiv": {"label": "#0E1A2E", "at": "77 130 505 788", "pal": [[71, 97, 136, 57], [76, 62, 63, 43], [232, 79, 96, 3], [239, 91, 183, 2]]},
  "axia-im": {"label": "#300C26", "at": "64 99 458 805", "pal": [[226, 220, 216, 76], [250, 74, 194, 13], [227, 142, 195, 11]]},
  "axia-mds": {"label": "#0C162E", "at": "64 99 456 805", "pal": [[43, 60, 99, 82], [199, 174, 106, 18]]},
  "axia-pro": {"label": "#141414", "at": "64 96 458 809", "pal": [[37, 41, 44, 100]]},
  "couler": {"label": "#300E24", "pal": [[229, 230, 230, 91], [253, 130, 202, 9]]},
  "hello-kitty": {"label": "#0C2234", "at": "64 94 456 809", "pal": [[163, 192, 212, 90], [52, 126, 200, 10]]},
  "natural-pink": {"label": "#2A181C", "at": "50 156 520 760", "pal": [[200, 165, 174, 48], [214, 210, 214, 40], [217, 130, 135, 12]]},
  "tdk-wa": {"label": "#141214", "pal": [[28, 28, 32, 77], [244, 102, 173, 23]]},
  "netmd": {"label": "#1A1233", "at": "67 124 505 788", "pal": [[70, 55, 130, 43], [173, 120, 242, 36], [65, 72, 79, 22]]},
  "memorex-apricot": {"label": "#2E1E0A", "at": "47 128 522 784", "pal": [[233, 172, 97, 100]]},
  "memorex-sage": {"label": "#12261E", "at": "47 128 522 784", "pal": [[178, 199, 181, 100]]},
  "music-jack": {"label": "#08222A", "pal": [[132, 152, 146, 47], [7, 24, 44, 32], [1, 114, 138, 21]]},
  "tdk-poshe": {"label": "#2E2206", "at": "77 130 505 767", "pal": [[238, 240, 232, 56], [234, 181, 69, 31], [92, 188, 241, 13]]},
  "tdk-excellent": {"label": "#0A221A", "pal": [[32, 70, 53, 67], [224, 171, 49, 27], [2, 183, 174, 6]]},
  "butterfly": {"label": "#071722", "at": "67 126 499 784", "pal": [[17, 27, 33, 49], [100, 170, 184, 27], [92, 99, 113, 24], [3, 118, 193, 6], [103, 120, 232, 2]]},
  "at-cleanica": {"label": "#411320", "at": "67 99 494 803", "pal": [[49, 59, 68, 77], [192, 173, 168, 16], [218, 43, 93, 7], [231, 201, 22, 3]]},
  "denon-grey": {"label": "#212225", "at": "69 135 503 771", "pal": [[106, 113, 124, 85], [240, 230, 226, 15]]},
  "excel-cleaner": {"label": "#19281E", "at": "73 160 490 743", "pal": [[220, 229, 236, 72], [58, 105, 75, 28]]},
  "floorplan": {"label": "#222221", "at": "67 126 488 777", "pal": [[236, 233, 229, 84], [71, 66, 65, 16]]},
  "happy-blue": {"label": "#092A3B", "pal": [[220, 220, 209, 100], [4, 141, 214, 2]]},
  "iro-coral": {"label": "#311C17", "at": "62 128 482 782", "pal": [[238, 225, 217, 100]]},
  "iro-cream": {"label": "#23221E", "at": "62 128 482 782", "pal": [[232, 228, 194, 100]]},
  "iro-pink": {"label": "#232220", "at": "62 124 482 786", "pal": [[239, 225, 211, 100]]},
  "iro-yellow": {"label": "#23221E", "at": "62 135 480 786", "pal": [[230, 225, 190, 100]]},
  "lapisia-pink": {"label": "#33182A", "at": "71 167 494 748", "pal": [[97, 38, 72, 51], [243, 88, 191, 37], [29, 48, 177, 13]]},
  "lapisia-white": {"label": "#331B17", "at": "71 156 494 758", "pal": [[244, 236, 232, 94], [241, 114, 89, 6]]},
  "meijo": {"label": "#391817", "at": "67 126 492 769", "pal": [[234, 228, 221, 91], [22, 27, 32, 9]]},
  "primedisc": {"label": "#21212A", "at": "67 126 499 784", "pal": [[175, 175, 239, 62], [242, 235, 229, 18], [114, 110, 228, 13], [202, 32, 34, 7]]},
  "pure-gold": {"label": "#272213", "at": "86 128 484 782", "pal": [[85, 83, 81, 50], [239, 204, 96, 40], [189, 190, 178, 10], [5, 83, 156, 1]]},
  "sonata": {"label": "#222222", "pal": [[237, 234, 232, 100]]},
  "sony-yellow": {"label": "#2A2306", "at": "50 128 522 784", "pal": [[255, 209, 1, 80], [34, 32, 27, 20]]},
  "tdk-fine": {"label": "#1F2327", "pal": [[45, 53, 61, 57], [162, 173, 174, 43]]},
  "tsutaya": {"label": "#082D2C", "pal": [[5, 156, 152, 56], [191, 190, 179, 44], [1, 162, 2, 4]]},
  "twinkle": {"label": "#2B1F18", "at": "67 139 490 782", "pal": [[243, 234, 222, 58], [231, 158, 115, 42], [254, 254, 76, 2]]},
  "wind-player": {"label": "#082A3F", "at": "50 158 514 758", "pal": [[235, 230, 219, 100], [1, 153, 247, 2]]},
  "xeus": {"label": "#0E2932", "pal": [[33, 45, 52, 100], [1, 64, 120, 12], [41, 179, 210, 1]]},
  "bit-club-74": {"label": "#5A0808", "at": "67 126 488 777", "pal": [[234, 224, 206, 73], [28, 21, 17, 22], [248, 1, 1, 5]]},
  "bit-triangles": {"label": "#232221", "at": "67 126 488 777", "pal": [[228, 220, 213, 94], [38, 31, 27, 6]]},
  "axia-im-aqua": {"label": "#072D30", "at": "64 99 458 805", "pal": [[2, 200, 217, 82], [86, 13, 157, 18], [22, 63, 170, 3]]},
  "axia-im-lime": {"label": "#062F27", "at": "64 99 458 805", "pal": [[204, 234, 108, 53], [1, 181, 145, 47]]},
  "la80-blue": {"label": "#072B3A", "at": "47 99 522 818", "pal": [[47, 57, 64, 82], [1, 180, 253, 18]]},
  "la80-green": {"label": "#122C18", "at": "47 101 520 816", "pal": [[43, 53, 59, 87], [79, 247, 116, 13]]},
  "la80-yellow": {"label": "#2D2206", "at": "45 101 524 816", "pal": [[45, 53, 60, 79], [254, 184, 1, 13], [243, 241, 238, 8]]},
  "myour-orange": {"label": "#391B06", "at": "64 94 460 814", "pal": [[254, 106, 1, 81], [1, 156, 221, 19]]},
  "sharp-data": {"label": "#361D08", "pal": [[146, 133, 125, 100], [184, 89, 9, 3]]},
  "sharp-mr60": {"label": "#3A1815", "at": "69 135 501 773", "pal": [[122, 129, 138, 94], [30, 30, 35, 6], [239, 80, 66, 1]]},
  "sony-blue": {"label": "#0A2359", "at": "47 124 522 788", "pal": [[3, 60, 182, 79], [18, 23, 27, 21], [210, 187, 64, 1]]},
  "tdk-ho": {"label": "#222222", "pal": [[219, 220, 218, 100]]},
  "tdk-leaf": {"label": "#072F29", "pal": [[206, 210, 207, 85], [6, 179, 154, 15]]},
  "tdk-m-blue": {"label": "#082844", "at": "71 130 492 763", "pal": [[234, 235, 233, 81], [3, 112, 204, 19]]},
  "tdk-space": {"label": "#12253B", "at": "77 130 499 782", "pal": [[52, 62, 86, 43], [34, 101, 175, 34], [141, 171, 194, 23], [39, 149, 85, 2]]},
  "axia-im-cyan": {"label": "#14282A", "at": "62 96 458 805", "pal": [[73, 186, 200, 56], [215, 218, 211, 27], [106, 118, 120, 17], [252, 229, 4, 3], [253, 133, 100, 1]]},
  "axia-jz-green": {"label": "#063315", "at": "64 99 458 805", "pal": [[1, 135, 48, 100]]},
  "hello-kitty-pink": {"label": "#2B1E21", "at": "64 94 456 809", "pal": [[199, 183, 191, 100], [211, 102, 145, 2]]},
  "mj-blue": {"label": "#0D2740", "pal": [[23, 129, 230, 40], [219, 187, 103, 31], [73, 166, 200, 17], [218, 208, 195, 12]]},
  "mj-red": {"label": "#421514", "pal": [[230, 54, 51, 49], [222, 187, 85, 31], [216, 205, 192, 20], [240, 143, 22, 1]]},
  "pearl-blue": {"label": "#12283F", "at": "67 122 503 788", "pal": [[153, 186, 208, 100], [74, 126, 195, 3]]},
  "popbeat-blue": {"label": "#1B242D", "pal": [[93, 133, 179, 52], [178, 184, 182, 43], [37, 51, 145, 6]]},
  "popbeat-orange": {"label": "#2E1F12", "pal": [[249, 151, 72, 53], [214, 210, 200, 42], [33, 50, 167, 5], [214, 110, 92, 1]]},
  "wavy-lime": {"label": "#232707", "at": "71 90 501 811", "pal": [[204, 226, 16, 48], [229, 228, 209, 35], [132, 125, 107, 10], [54, 152, 225, 7], [237, 195, 2, 2]]},
  "himd-red": {"label": "#540D0B", "at": "50 124 520 790", "pal": [[25, 28, 44, 62], [150, 12, 6, 23], [179, 171, 163, 15]]},
  "maxell-gs": {"label": "#222223", "at": "67 126 477 784", "pal": [[227, 231, 235, 100]]},
  "maxell-xl": {"label": "#2A230B", "pal": [[229, 223, 211, 100], [182, 146, 24, 1]]},
  "color-palette": {"label": "#25221A", "pal": [[241, 220, 153, 81], [231, 220, 216, 13], [233, 112, 25, 5]]},
  "pure-platinum": {"label": "#09274B", "at": "86 135 484 775", "pal": [[84, 80, 87, 55], [179, 185, 188, 45], [3, 92, 200, 2]]},
  "royal-shadow": {"label": "#0B283E", "at": "67 126 501 784", "pal": [[127, 172, 179, 81], [218, 204, 197, 13], [15, 132, 218, 6]]},
  "tdk-fine-copper": {"label": "#2F1D1A", "at": "81 128 501 782", "pal": [[120, 67, 58, 51], [214, 177, 168, 49], [149, 67, 87, 1]]},
  "tdk-fine-green": {"label": "#202613", "pal": [[227, 227, 219, 82], [169, 207, 85, 18]]},
  "tdk-lucir": {"label": "#192527", "at": "81 130 503 773", "pal": [[135, 224, 237, 80], [210, 224, 210, 11], [145, 198, 2, 9], [1, 61, 147, 3]]},
  "tdk-wa-moon": {"label": "#2B2306", "pal": [[16, 24, 31, 76], [254, 196, 1, 24], [193, 127, 58, 1]]},
  "tdk-xa-80": {"label": "#282310", "pal": [[50, 44, 41, 67], [176, 144, 50, 17], [211, 192, 174, 16], [213, 122, 21, 3], [166, 178, 50, 2]]},
  "twinkle-lilac": {"label": "#271F26", "at": "67 126 497 784", "pal": [[225, 218, 217, 66], [162, 122, 155, 34], [242, 155, 179, 1]]}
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
