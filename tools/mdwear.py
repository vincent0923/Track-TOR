"""The wear on a MiniDisc's paper label (MDFlow's big covers, in the App and on the widget: css/mdflow.css, Covers.kt), drawn from
scratch after how a real old label looks: four-colour printing dots, the paper's white core showing hair-thin and uneven
along the cut edge and more at the corners, chips, fine scratches, dust, and lint caught in the glue around it.
  img/mdwear/dots.webp    one seamless tile of printing dots (C, M, Y, K each at its own angle), .0725 of the disc wide
  img/mdwear/wear-N.webp  three different labels' wear, over the label and .045 of the disc around it
Run: python3 tools/mdwear.py"""
import math, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, distance_transform_edt

OUT = pathlib.Path(__file__).resolve().parent.parent / "img" / "mdwear"; OUT.mkdir(exist_ok=True)

def save(rgb, a, name, q):
    im = np.dstack([np.clip(rgb, 0, 255), np.clip(a, 0, 1) * 255]).round().astype(np.uint8)
    Image.fromarray(im, "RGBA").save(OUT / name, quality=q, alpha_quality=90, method=6)

# ---- the dots: whole waves across the tile, so it repeats without a seam
def dots(n=128):
    y, x = np.mgrid[0:n * 4, 0:n * 4] / (n * 4) * 2 * math.pi
    def wave(p, q): return (np.cos(p * x + q * y) + np.cos(-q * x + p * y)) / 2
    # black ink closes nearly everything: what's left open is a small round speck of paper in every cell, tinted by
    # which of the colour screens happens to cross it; between the specks a faint darker grain
    k = wave(7, 7); hole = np.clip((k - .50) / .34, 0, 1); ring = np.clip((-k - .35) / .5, 0, 1)
    c, m, w = wave(9, 3), wave(-3, 9), wave(9, 0)
    tint = np.dstack([1 - .30 * np.clip(c + .2, 0, 1), 1 - .26 * np.clip(m + .2, 0, 1), 1 - .34 * np.clip(w + .2, 0, 1)])
    rgb = np.where(hole[..., None] > .02, 255 * tint, 10 + 40 * (1 - tint))
    a = .20 * hole * (.72 + .28 * tint.mean(-1)) + .13 * ring * (1 - .35 * np.clip(c * m, 0, 1))
    pm = (rgb * a[..., None]).reshape(n, 4, n, 4, 3).mean((1, 3)); al = a.reshape(n, 4, n, 4).mean((1, 3))
    save(pm / np.maximum(al, 1e-4)[..., None], al, "dots.webp", 92)

# ---- the wear: canvas = label (.503 x .768 of the disc) and .045 around it
S = 1012; M = .045; LW, LH = .503, .768; W, H = round((LW + 2 * M) * S), round((LH + 2 * M) * S); K = 3
CUT, RAD = 10 / 184, 2.5 / 184

def label_mask(k):
    s = S * k; im = Image.new("L", (W * k, H * k)); d = ImageDraw.Draw(im); x0 = y0 = M * s; x1, y1 = x0 + LW * s, y0 + LH * s; r = RAD * s
    d.rounded_rectangle([x0, y0, x1, y1], r, fill=255); c = CUT * s
    d.polygon([(x1 - c, y1 + 2), (x1 + 2, y1 - c), (x1 + 2, y1 + 2)], fill=0); return np.asarray(im) > 127

def noise(rng, shape, s):
    n = gaussian_filter(rng.standard_normal(shape), s, mode="wrap"); return n / n.std()

def wear(i):
    rng = np.random.default_rng(700 + i * 37)
    big = label_mask(K); ins = distance_transform_edt(big) / K; out = distance_transform_edt(~big) / K
    rgb = np.zeros((H * K, W * K, 3)); A = np.zeros((H * K, W * K))
    def over(col, a):
        nonlocal rgb, A
        a = np.clip(a, 0, 1); na = a + A * (1 - a); sa = np.where(na > 1e-6, na, 1)
        rgb = (np.asarray(col) * a[..., None] + rgb * (A * (1 - a))[..., None]) / sa[..., None]; A = na
    yy, xx = np.mgrid[0:H * K, 0:W * K] / K
    x0 = y0 = M * S; x1, y1 = x0 + LW * S, y0 + LH * S
    # the label sits in its pocket: a thin shadow round it, deeper below
    low = np.clip((yy - y0) / (LH * S), 0, 1)
    over((6, 6, 9), np.where(~big, np.exp(-out / 1.7) * (.34 + .22 * low), 0))
    corner = sum(w * np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * 15 ** 2)) for cx, cy, w in
                 ((x0, y0, rng.uniform(.7, 1)), (x1, y0, rng.uniform(.6, 1)), (x0, y1, rng.uniform(.7, 1)), (x1 - CUT * S, y1, .55), (x1, y1 - CUT * S, .6)))
    slow, mid, fine = noise(rng, big.shape, 26 * K), noise(rng, big.shape, 4 * K), noise(rng, big.shape, .7 * K)
    # ink worn thin toward the edge, blotchy
    over((236, 230, 218), np.where(big, np.exp(-ins / 5) * np.clip(.07 + .05 * slow + .28 * corner + .03 * mid, 0, .3), 0))
    # the cut: a hair of white core, its width and strength wandering
    width = np.clip(.95 + .30 * slow + .28 * mid + 1.7 * corner, .25, 3.4)
    core = np.clip((width - ins) / .7 + .5, 0, 1) * np.clip(.50 + .20 * slow + .16 * mid + .10 * fine + .45 * corner, .08, .95)
    over((246, 243, 236), np.where(big, core, 0))
    # chips: small ragged bites where the print came off, close to the edge
    chip = np.clip((mid * .8 + fine * .75 + 2.1 * corner - ins * .42 - 1.55) / .35, 0, 1); over((240, 236, 226), np.where(big, chip * .72, 0))
    # paper grain and rubbed patches, hardly there
    over((255, 252, 244), np.where(big, np.clip((noise(rng, big.shape, 1.0 * K) - 1.1) * .035, 0, .06) * np.clip(1 + slow, 0, 2), 0))
    over((0, 0, 0), np.where(big, np.clip((noise(rng, big.shape, 1.2 * K) - 1.1) * .035, 0, .06), 0))
    # drawn things: scratches, dust, lint; each drawn alone in its colour
    def stroke(pts, w, col, a, soft=.35):
        nonlocal rgb, A
        im = Image.new("L", (W * K, H * K)); d = ImageDraw.Draw(im); P = [(x * K, y * K) for x, y in pts]
        xs = [p[0] for p in P]; ys = [p[1] for p in P]; pad = 8 * K
        bx = (max(0, int(min(xs)) - pad), max(0, int(min(ys)) - pad), min(W * K, int(max(xs)) + pad), min(H * K, int(max(ys)) + pad))
        if bx[2] <= bx[0] or bx[3] <= bx[1]: return
        im = Image.new("L", (bx[2] - bx[0], bx[3] - bx[1])); d = ImageDraw.Draw(im); Q = [(x - bx[0], y - bx[1]) for x, y in P]
        if len(Q) == 1: r = w * K / 2; d.ellipse([Q[0][0] - r, Q[0][1] - r * .8, Q[0][0] + r, Q[0][1] + r * .8], fill=255)
        else: d.line(Q, fill=255, width=max(1, round(w * K)), joint="curve")
        m = np.asarray(im.filter(ImageFilter.GaussianBlur(soft * K)), float) / 255 * a
        sl = np.s_[bx[1]:bx[3], bx[0]:bx[2]]; na = m + A[sl] * (1 - m); sa = np.where(na > 1e-6, na, 1)
        rgb[sl] = (np.asarray(col, float) * m[..., None] + rgb[sl] * (A[sl] * (1 - m))[..., None]) / sa[..., None]; A[sl] = na
    def curl(x, y, n, th, bend, step=1.1):
        pts = [(x, y)]; b = rng.normal(0, bend)
        for _ in range(n): b = b * .86 + rng.normal(0, bend * .55); th += b; x += math.cos(th) * step; y += math.sin(th) * step; pts.append((x, y))
        return pts
    for _ in range(9):   # hairline scratches
        x, y = rng.uniform(x0 + 15, x1 - 15), rng.uniform(y0 + 15, y1 - 15); stroke(curl(x, y, int(rng.integers(12, 60)), rng.uniform(0, 6.3), .006, 1.6), .45, (255, 252, 245), rng.uniform(.10, .24))
    for _ in range(46):  # dust on the print
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1 - CUT * S); stroke([(x, y)], rng.choice([.7, .9, 1.2, 1.7], p=[.4, .35, .18, .07]), rng.choice([(250, 246, 236), (226, 214, 188), (30, 28, 30)], p=[.6, .25, .15]), rng.uniform(.25, .7))
    for _ in range(3):   # a stray fibre or two on it
        stroke(curl(rng.uniform(x0 + 20, x1 - 40), rng.uniform(y0 + 20, y1 - 60), int(rng.integers(8, 20)), rng.uniform(0, 6.3), .16), .5, (244, 238, 224), rng.uniform(.3, .5))
    # lint in the glue: caught against the edge, in clumps, most along the top and left
    LINT = [(214, 200, 166), (236, 230, 214), (178, 152, 108), (150, 132, 104), (246, 243, 236), (196, 120, 92)]
    def along(side, t, d): return {"t": (x0 + t * (x1 - x0), y0 - d), "l": (x0 - d, y0 + t * (y1 - y0)), "b": (x0 + t * (x1 - x0 - CUT * S), y1 + d), "r": (x1 + d, y0 + t * (y1 - y0 - CUT * S))}[side]
    for side, clumps, each in (("t", 9, 15), ("l", 8, 9), ("b", 4, 5), ("r", 4, 5)):
        for _ in range(clumps):
            c = rng.uniform(.02, .98); spread = rng.uniform(.015, .075)
            for _ in range(int(rng.integers(each // 2, each + 1))):
                t = np.clip(c + rng.normal(0, spread), 0, 1); d = abs(rng.normal(0, 4.5)) + .6; x, y = along(side, t, d)
                th = (0 if side in "tb" else math.pi / 2) + rng.normal(0, .9) + (math.pi if rng.random() < .5 else 0)
                stroke(curl(x, y, int(rng.integers(5, 24)), th, .20, .9), rng.choice([.4, .5, .7], p=[.5, .35, .15]), LINT[rng.choice(6, p=[.3, .25, .17, .12, .12, .04])], rng.uniform(.28, .72), .28)
        for _ in range(clumps * 5):
            x, y = along(side, rng.random(), abs(rng.normal(0, 7)) + 1); stroke([(x, y)], rng.choice([.7, 1, 1.5], p=[.5, .35, .15]), LINT[rng.integers(0, 5)], rng.uniform(.3, .75))
    # nothing past the pocket: faded out toward the picture's rim
    rim = np.minimum.reduce([xx, yy, W - xx, H - yy]); A *= np.clip(rim / 12, 0, 1)
    pm = (rgb * A[..., None]).reshape(H, K, W, K, 3).mean((1, 3)); a = A.reshape(H, K, W, K).mean((1, 3))
    save(pm / np.maximum(a, 1e-4)[..., None], a, f"wear-{i}.webp", 86)

if __name__ == "__main__":
    dots()
    for i in (1, 2, 3): wear(i)
