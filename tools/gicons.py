#!/usr/bin/env python3
"""App icons: the thin g in seven finishes and four solo (g8…g11: the g cut out, on a plain graphite plate), the same pictures as the Android app (Tone-G res/drawable-xxxhdpi/ic_gN_bg).

The masters are tools/icon-src/g/gN.webp: 432 px adaptive-icon layers, of which a phone shows about the middle two
thirds. Written to icons/:
  gN.webp     the rounded tile (favicon, the picker, manifest "any"): the middle 80 %, corners rounded
  gN-m.webp   maskable: the middle 92 %, full bleed (a launcher mask shows at least its middle 80 %)
  gN-a.png    180 px, square and full-bleed, for the iPhone home screen
  gN.json     the web app manifest for that choice
and, from g1 (the free one), the default set at the repo root (icon-192.png, icon-512.png, icon-maskable-512.png,
apple-touch-icon.png). Run from the repo root:  python3 tools/gicons.py   (needs Pillow)
"""
import os, json
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
PLATE = (0x2B, 0x2D, 0x31)   # the solo g's plate, as Android res/values/ic_plate.xml
IDS = ["g1", "g2", "g3", "g4", "g5", "g6", "g7", "g8", "g9", "g10", "g11", "g12", "g13"]

def crop(im, frac, size):
    s = im.size[0]; c = round(s * frac); o = (s - c) // 2
    return im.crop((o, o, o + c, o + c)).resize((size, size), Image.LANCZOS)

def rounded(size, r):
    m = Image.new("L", (size * 4, size * 4), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, size * 4 - 1, size * 4 - 1), r * 4, fill=255)
    return m.resize((size, size), Image.LANCZOS)

def manifest(n):
    base = json.load(open(os.path.join(ROOT, "manifest.json"), encoding="utf8"))
    base.update({"start_url": "../index.html", "scope": "../", "id": "index.html",
                 "icons": [{"src": n + ".webp", "sizes": "512x512", "type": "image/webp", "purpose": "any"},
                           {"src": n + "-m.webp", "sizes": "512x512", "type": "image/webp", "purpose": "maskable"}]})
    return base

out = os.path.join(ROOT, "icons"); mask = rounded(512, 112)
for n in IDS:
    im = Image.open(os.path.join(ROOT, "tools", "icon-src", "g", n + ".webp"))
    if im.mode == "RGBA":   # g8…g11: the g alone (the Android foreground layer), on the plain plate
        plate = Image.new("RGBA", im.size, PLATE + (255,)); plate.alpha_composite(im); im = plate
    im = im.convert("RGB")
    tile = crop(im, .80, 512).convert("RGBA"); tile.putalpha(mask)
    tile.save(os.path.join(out, n + ".webp"), quality=86, method=6)
    m = crop(im, .92, 512); m.save(os.path.join(out, n + "-m.webp"), quality=86, method=6)
    a = crop(im, .80, 180); a.save(os.path.join(out, n + "-a.png"), optimize=True)
    json.dump(manifest(n), open(os.path.join(out, n + ".json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    if n == "g1":
        tile.resize((192, 192), Image.LANCZOS).save(os.path.join(ROOT, "icon-192.png"), optimize=True)
        def q(img):   # 256 colours, dithered: a fifth of the size
            p = img.convert("RGB").quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
            if img.mode == "RGBA": p = p.convert("RGBA"); p.putalpha(img.getchannel("A"))
            return p
        q(tile).save(os.path.join(ROOT, "icon-512.png"), optimize=True)
        q(m).save(os.path.join(ROOT, "icon-maskable-512.png"), optimize=True)
        a.save(os.path.join(ROOT, "apple-touch-icon.png"), optimize=True)
print("g icons written")
