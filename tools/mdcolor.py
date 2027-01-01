#!/usr/bin/env python3
"""The MiniDiscs' palettes in js/mddiscs.js (MD_SHELLS), measured from their pictures (img/mdflow/<id>.webp): the two to
five colours of what shows round the label, each as [r, g, b, how much of it in hundredths]; and the label's
colour for a new one (a label already there is kept). A song's cover is matched
against them. Run after adding a disc or changing a picture:  python3 tools/mdcolor.py"""
import json, os, re
import numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
JS = os.path.join(ROOT, "js", "mddiscs.js")

# soft colours that run into each other, too near to be told apart by measuring
PAL = {"natural-pink": [[200, 165, 174, 48], [214, 210, 214, 40], [217, 130, 135, 12]]}

def lab(p):                                                           # OKLab, as mdLab
    c = p / 255; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    l = np.cbrt(c @ np.array([[.4122214708, .2119034982, .0883024619], [.5363325363, .6806995451, .2817188376], [.0514459929, .1073969566, .6299787005]]))
    return l @ np.array([[.2104542553, 1.9779984951, .0259040371], [.793617785, -2.428592205, .7827717662], [-.0040720468, .4505937099, -.808675766]])

def measure(i, at):
    a = np.asarray(Image.open(os.path.join(ROOT, "img", "mdflow", i + ".webp")).convert("RGBA").resize((256, 256))).astype(float)
    y, x = (np.mgrid[0:256, 0:256] + .5) / 256
    l, t, w, h = [int(v) / 1000 for v in (at or "67 128 503 782").split()]          # the label (at, or the usual place: css/mdflow.css)
    label = (x > l) & (x < l + w) & (y > t) & (y < t + h)
    return PAL.get(i) or palette(a[(a[..., 3] > 200) & ~label][:, :3])

def palette(every):
    """the disc's colours, the biggest first: up to four that cover 5% or more of what shows (colourful ones count
    double), then the inks printed on it (a red logo, green lettering), from 0.8%, when of another hue; five at most"""
    p = every[:: max(1, len(every) // 3000)]; lb = lab(p); q = lb * [.7, 2.2, 2.2]; w = 1 + np.minimum(np.hypot(lb[:, 1], lb[:, 2]) / .1, 1)
    D = np.sqrt(((q[:, None] - q[None]) ** 2).sum(2)); left = np.ones(len(p), bool); out = []; at = []
    while len(out) < 4:
        k = (((D < .11) * (w * left)[None]).sum(1) * left).argmax(); s = (D[k] < .11) & left
        if (w * s).sum() / w.sum() < .05: break
        c = np.median(p[s], 0); v = lab(c[None])[0] * [.7, 2.2, 2.2]
        if all(np.linalg.norm(v - o) > .17 for o in at): out.append(c); at.append(v)
        left &= D[k] > .15
    n = np.bincount(np.sqrt(((q[:, None] - np.array(at)[None]) ** 2).sum(2)).argmin(1), minlength=len(at))
    out = [[*out[k], 100 * n[k] / len(p)] for k in np.argsort(-n, kind="stable")]
    lb = lab(every); c = np.hypot(lb[:, 1], lb[:, 2]); h = np.degrees(np.arctan2(lb[:, 2], lb[:, 1])) % 360; ok = c > .09
    H = np.histogram(h[ok], 72, (0, 360))[0].astype(float); away = lambda x, y: abs((x - y + 180) % 360 - 180); hues = []
    for v in out:
        v = lab(np.array(v[:3])[None])[0]
        if np.hypot(v[1], v[2]) > .05: hues.append(np.degrees(np.arctan2(v[2], v[1])) % 360)
    for _ in range(6):
        k = int(sum(np.roll(H, j) for j in (-2, -1, 0, 1, 2)).argmax()); t = k * 5 + 2.5; s = ok & (away(h, t) < 12)
        H[[(k + j) % 72 for j in range(-3, 4)]] = 0
        if len(out) > 4 or s.mean() < .008 or any(away(t, v) < 23 for v in hues): continue
        hues.append(t); out.append([*np.median(every[s][np.argsort(-c[s])[:max(20, s.sum() // 2)]], 0), 100 * s.mean()])
    return [[int(round(v)) for v in c] for c in out]

def label(pal):
    """the colour under the words on its label: the disc's most telling colour, taken down to a deep shade"""
    def tell(c): return (max(c[:3]) - min(c[:3])) / 255 * max(.05, c[3] / 100) ** .5
    c = np.array(max(pal, key=tell)[:3], float); c = c.mean() + (c - c.mean()) * .8; return "#%02X%02X%02X" % tuple(int(round(v)) for v in np.clip(c * 34 / max(1, c @ [.299, .587, .114]), 0, 90))

def put(at): return f'"at": "{at}", ' if at else ""
def keep(i, body): had = re.search(rf'"{i}": {{[^}}]*"luck": ([\d.]+)', body); return f'"luck": {had[1]}, ' if had else ""

def main():
    js = open(JS, encoding="utf-8").read()
    head, body = js.split("const MD_SHELLS = {\n"); body, tail = body.split("\n};", 1); rows = []
    for i in re.findall(r'^  "([\w-]+)"', body, re.M):
        at = re.search(rf'"{i}": {{[^}}]*"at": "([\d ]+)"', body); at = at and at[1]; pal = measure(i, at); had = re.search(rf'"{i}": {{"label": "(#\w+)"', body); lb = had[1] if had else label(pal)
        rows.append(f'  "{i}": {{"label": "{lb}", {put(at)}{keep(i, body)}"pal": {json.dumps(pal)}}}'); print(f"{i:16s}{lb} {pal}")
    open(JS, "w", encoding="utf-8").write(head + "const MD_SHELLS = {\n" + ",\n".join(rows) + "\n};" + tail)

main()
