#!/usr/bin/env python3
"""The MiniDiscs' colours in js/mddiscs.js (MD_SHELLS), measured from their pictures (img/mdflow/<id>.webp): what shows
of the shell round the label, where a song's cover meets it; the one real colour closest to all the others (vivid
parts count for more), so a two-coloured one counts as what it has most of, not a mix. Run after adding a disc or changing a picture:  python3 tools/mdcolor.py
r, g, b the shell's colour; r2 g2 b2 and r3 g3 b3 its accents; mix how much of it is other colours; bw (black and white, for black and white covers only) and shy are set by hand."""
import json, os, re
import numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
JS = os.path.join(ROOT, "js", "mddiscs.js")

# half green shell, half salmon disc showing through: only the green is its colour; a pale one with a pink rim: the pink;
# grey corners round a teal field: the teal
TINT = {"mint": (1, 0, 1.25), "natural-pink": (0, 1, 1.13), "music-jack": (2, 0, 1.12)}
# stripes at the left, white on the rest: measured over all that shows
WHOLE = {"couler"}

def lab(p):                                                           # OKLab, as mdLab
    c = p / 255; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    l = np.cbrt(c @ np.array([[.4122214708, .2119034982, .0883024619], [.5363325363, .6806995451, .2817188376], [.0514459929, .1073969566, .6299787005]]))
    return l @ np.array([[.2104542553, 1.9779984951, .0259040371], [.793617785, -2.428592205, .7827717662], [-.0040720468, .4505937099, -.808675766]])

def measure(i):
    a = np.asarray(Image.open(os.path.join(ROOT, "img", "mdflow", i + ".webp")).convert("RGBA").resize((256, 256))).astype(float)
    y, x = (np.mgrid[0:256, 0:256] + .5) / 256
    top = .18 if i.startswith("chum-") else .122            # the label, css/mdflow.css .md-sticker
    label = (x > .081) & (x < .584) & (y > top) & (y < .89)
    seen = (a[..., 3] > 200) & ~label
    near = a[seen & (x < (1 if i in WHOLE else .584))][:, :3]; near = near[:: max(1, len(near) // 2500)]    # the shell left of, above and under it
    if i in TINT: c, d, k = TINT[i]; near = near[near[:, c] > near[:, d] * k]
    q = lab(near) * [.7, 2.2, 2.2]; w = .5 + 2 * (near.max(1) - near.min(1)) / 255
    k = np.argmin([(np.sqrt(((q - v) ** 2).sum(1)) * w).sum() for v in q]); m = near[k]
    every = lab(a[seen][:, :3]) * [0, 2.2, 2.2]                                      # colour only, not light and shade
    mix = np.sqrt(((every - q[k] * [0, 1, 1]) ** 2).sum(1)).mean()
    return [int(round(v)) for v in m], round(float(mix), 2), accents(a[seen][:, :3], lab(m[None])[0])

def accents(p, m):
    """up to two strong colours plainly unlike the shell's: at least 2.5% of what shows, 30 degrees of hue away"""
    q = lab(p); c = np.hypot(q[:, 1], q[:, 2]); h = np.degrees(np.arctan2(q[:, 2], q[:, 1])) % 360
    mh = np.degrees(np.arctan2(m[2], m[1])) % 360; mc = np.hypot(m[1], m[2])
    ok = (c > .08) & (np.hypot(q[:, 1] - m[1], q[:, 2] - m[2]) > .07); out = []; hues = []
    H = np.histogram(h[ok], 36, (0, 360), weights=c[ok])[0]
    away = lambda x, y: abs((x - y + 180) % 360 - 180)
    for _ in range(3):
        k = int((H + np.roll(H, 1) + np.roll(H, -1)).argmax()); at = k * 10 + 5; sel = ok & (away(h, at) < 20)
        H[[(k + j) % 36 for j in range(-3, 4)]] = 0
        if sel.mean() < .025 or (mc > .05 and away(at, mh) < 30) or any(away(at, v) < 40 for v in hues) or len(out) > 1: continue
        w = p[sel]; hues.append(at); out.append([int(v) for v in np.median(w[np.argsort(-c[sel])[:max(20, len(w) // 2)]], 0)])
    return out

def main():
    js = open(JS, encoding="utf-8").read()
    head, body = js.split("const MD_SHELLS = {\n"); body, tail = body.split("\n};", 1)
    old = json.loads("{" + body + "}"); rows = []
    for i, v in old.items():
        (r, g, b), mix, acc = measure(i)
        rows.append(f'  "{i}": {{"r": {r}, "g": {g}, "b": {b}, "mix": {mix}' + "".join(f', "r{n}": {v[0]}, "g{n}": {v[1]}, "b{n}": {v[2]}' for n, v in enumerate(acc, 2)) + "".join(f', "{k}": {old[i][k]}' for k in ("bw", "shy") if old[i].get(k)) + "}")
        print(f"{i:13s} {v.get('r')} {v.get('g')} {v.get('b')}  ->  {r} {g} {b}  mix {mix}  {acc}")
    open(JS, "w", encoding="utf-8").write(head + "const MD_SHELLS = {\n" + ",\n".join(rows) + "\n};" + tail)

main()
