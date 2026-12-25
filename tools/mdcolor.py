#!/usr/bin/env python3
"""The MiniDiscs' colours in js/mddiscs.js (MD_SHELLS), measured from their pictures (img/mdflow/<id>.webp): what shows
of the shell round the label, where a song's cover meets it; the middle value, so a two-coloured one counts as the
colour it has most of. Run after adding a disc or changing a picture:  python3 tools/mdcolor.py
h hue, l lightness, s how colourful, neu too little colour to go by hue, light 1 pale / 2 white; bw is set by hand."""
import json, os, re
import numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
JS = os.path.join(ROOT, "js", "mddiscs.js")

def measure(i):
    a = np.asarray(Image.open(os.path.join(ROOT, "img", "mdflow", i + ".webp")).convert("RGBA").resize((256, 256))).astype(float)
    y, x = (np.mgrid[0:256, 0:256] + .5) / 256
    top = .18 if i.startswith("chum-") else .122            # the label, css/mdflow.css .md-sticker
    label = (x > .081) & (x < .584) & (y > top) & (y < .89)
    p = a[(a[..., 3] > 200) & ~label & (x < .584)][:, :3]   # the shell left of, above and under it: no shiny disc
    r, g, b = np.median(p, 0) / 255
    lum = float((.299 * r + .587 * g + .114 * b) * 100)
    hi, lo = max(r, g, b), min(r, g, b); d = hi - lo
    h = 0 if d < 1e-5 else 60 * (((g - b) / d) % 6 if hi == r else (b - r) / d + 2 if hi == g else (r - g) / d + 4)
    hs = 0 if d < 1e-5 else d / (1 - abs(hi + lo - 1))
    return round(h) % 360, round(lum), round(float(min(hs, d * 4)), 2), min(hs, d * 4)

def main():
    js = open(JS, encoding="utf-8").read()
    head, body = js.split("const MD_SHELLS = {\n"); body, tail = body.split("\n};", 1)
    old = json.loads("{" + body + "}"); rows = []
    for i, v in old.items():
        h, l, s, hs = measure(i)
        neu = 1 if v.get("bw") or hs < .12 else 0
        light = 2 if neu and l >= 80 else 1 if l >= 50 else 0
        bw = '"bw": 1, ' if v.get("bw") else ""
        rows.append(f'  "{i}": {{"neu": {neu}, {bw}"h": {h}, "l": {l}, "s": {s}, "light": {light}}}')
        print(f"{i:13s} {v['h']:3d} {v['l']:2d} {v['s']:.2f} {v['neu']}{v['light']}  ->  {h:3d} {l:2d} {s:.2f} {neu}{light}")
    open(JS, "w", encoding="utf-8").write(head + "const MD_SHELLS = {\n" + ",\n".join(rows) + "\n};" + tail)

main()
