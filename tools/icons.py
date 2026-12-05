#!/usr/bin/env python3
"""The blind box's envelope: the paper envelope with a scratch card, in every theme look's own colour.

(The app icon itself is the thin g, tools/gicons.py.) The master is tools/icon-src/heart.webp (512 px, sage green: the
first light theme's own colour). For each look in LOOKS the green paper is re-dyed to that look's colour, keeping the
paper's light, shade, grain and embossing; the pale rim of the master is cut away and the corners re-rounded. Written
to icons/<look>-heart.webp. Run from the repo root after adding a theme (add its colour to LOOKS):
python3 tools/icons.py   (needs Pillow, numpy; --only=<theme> for just that theme's looks)
"""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SYMBOLS = ["heart"]
# the envelope's paper colour for each look; None keeps the master's own green
LOOKS = {
    "aurora-light": None, "aurora-dark": "#1E8C7E",
    "sysbo-light": "#F4513A",
    "sysbo-dark": "#F4513A",
    "lidk-light": "#F4513A",
    "lidk-dark": "#F4513A",
    "halo-light": "#B98A5E", "halo-dark": "#E9A35C",
    "sunoc-light": "#C8402C",
    "sunoc-dark": "#4FA8F2",
    "blobe-light": "#C556B6",
    "blobe-dark": "#8F87F0",
    "bwby-light": "#0A5BA8",
    "bwby-dark": "#FFE000",
    "rwbr-light": "#DC143C",
    "rwbr-dark": "#E8146E",
    "hicon-light": "#D40000",
    "hicon-dark": "#FF4433",
    "forest-dark": "#2E9068",
    "toy-light": "#EB3B24", "toy-dark": "#6B3FA0", "ipod-light": "#E9EBEE", "ipod-dark": "#2F7BEA",
    "tm4-dark": "#2D76C6", "skeuo-light": "#8E9197", "braun-light": "#EC6A2C", "dyson-light": "#D8A49B", "dyson-dark": "#33457F",
    "eink-light": "#CFCEC8", "eink-dark": "#3A3A3A", "aqua-light": "#5C9FEA", "aqua-dark": "#6A7079",
    "ipc-light": "#E6E6E4", "ipc-dark": "#3D3D41", "ipu2-dark": "#C42A22", "ipclr-light": "#2C58A8", "ipclr-dark": "#183468", "ipsmk-light": "#55585D", "ipsmk-dark": "#2C2E32", "ipylw-dark": "#8C6A14", "ipgrn-dark": "#2E4A2B", "ipylw-light": "#EECE5C", "ipgrn-light": "#78A874", "ipice-light": "#A8D0EB", "ipice-dark": "#1E354E",
}
REF = .6            # the paper's mid tone in the masters
GREEN = "#8FA98F"   # the master's paper colour

def hsv(rgb):
    mx, mn = rgb.max(-1), rgb.min(-1); d = mx - mn; r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    m = d > 1e-6; dd = np.where(m, d, 1)
    h = np.where(mx == r, ((g - b) / dd) % 6, np.where(mx == g, (b - r) / dd + 2, (r - g) / dd + 4)) / 6
    return np.where(m, h, 0), np.where(mx > 0, d / np.where(mx > 0, mx, 1), 0), mx

def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def rgbf(hexc): return np.array([int(hexc[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255

def recolor(a, hexc):
    rgb = a[..., :3]; h, s, _ = hsv(rgb)
    m = smooth(h, .2, .26) * (1 - smooth(h, .42, .5)) * smooth(s, .055, .11)
    # close the mask over the paper's thin dark creases and edge shadows, so no grey-green fringe is left
    mb = np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2))).astype(np.float32) / 255
    w = np.maximum(m, smooth(mb, .42, .62))[..., None]
    t = rgbf(hexc); k = (rgb * np.array([.299, .587, .114])).sum(-1, keepdims=True) / REF
    out = np.where(k <= 1, t * k ** 1.15, t + (1 - t) * np.clip((k - 1) * .45, 0, 1))
    res = a.copy(); res[..., :3] = rgb * (1 - w) + out * w; return res

def rounded(n, rad):
    m = Image.new("L", (n * 4, n * 4), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, n * 4 - 1, n * 4 - 1], rad * 4, fill=255)
    return m.resize((n, n), Image.LANCZOS)

def art(sym, hexc):
    """the square, full-bleed picture: the master cut inside its pale rim and scaled back to 512"""
    a = np.array(Image.open(os.path.join(ROOT, "tools", "icon-src", sym + ".webp")).convert("RGBA")).astype(np.float32) / 255
    if hexc: a = recolor(a, hexc)
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); c = 9
    # the masters' corners are transparent: fill them from the picture's own edge colour before cropping
    bg = Image.new("RGBA", im.size, tuple(int(v) for v in np.array(im)[256, 14][:3]) + (255,)); bg.alpha_composite(im)
    return bg.crop((c, c, 512 - c, 512 - c)).resize((512, 512), Image.LANCZOS).convert("RGB")

def build(only=None):
    out = os.path.join(ROOT, "icons"); os.makedirs(out, exist_ok=True); mask = rounded(512, 112)
    for look, hexc in LOOKS.items():
        if only and not look.startswith(only): continue
        tile = art("heart", hexc).convert("RGBA"); tile.putalpha(mask); tile.save(os.path.join(out, look + "-heart.webp"), quality=82, method=6)
    print(len(LOOKS), "envelopes in icons/")

if __name__ == "__main__":
    import sys
    only = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--only=")), None)   # --only=<theme>: just that theme's looks
    build(only)
