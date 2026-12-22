#!/usr/bin/env python3
"""App icons: the g torn out of a kraft-paper tile, in three finishes (g1 kraft over blue, g13 candy cane, g14 the
Dunhuang mineral colours), the same pictures in the web app and the Android app.

The masters are tools/icon-src/g/gN.webp, 1380 px: flat paper to every edge, no border, rounding or shadow of its own
(whoever shows the icon cuts the shape). They are the whole Android layer; the middle 2/3 is the icon itself. Written:
  icons/gN.webp     the icon with rounded corners on transparency (favicon, the picker, manifest "any")
  icons/gN-m.webp   maskable: more paper around, so the g and the curl sit inside the middle 80 % a mask always shows
  icons/gN-a.png    180 px, square, for the iPhone home screen (iOS rounds it)
  icons/gN.json     the web app manifest for that choice
  android .../drawable-xxxhdpi/ic_gN_bg.webp   the adaptive icon's whole layer (432 px); a launcher shows its middle 72/108
and, from g1 (the free one), the default set at the repo root (icon-192.png, icon-512.png, icon-maskable-512.png,
apple-touch-icon.png). Run from the repo root:  python3 tools/gicons.py   (needs Pillow)
"""
import os, json
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
IDS = ["g1", "g13", "g14"]
ADPT = os.path.join(ROOT, "android", "app", "src", "main", "res", "drawable-xxxhdpi")

def crop(src, size, part):
    """the middle part (0-1) of the master, size px square"""
    n = src.width; e = round(n * (1 - part) / 2)
    return src.crop((e, e, n - e, n - e)).resize((size, size), Image.LANCZOS)

def rounded(img):
    n = img.width; m = Image.new("L", (n * 4, n * 4), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, n * 4 - 1, n * 4 - 1), n * 4 * .22, fill=255)
    img = img.convert("RGBA"); img.putalpha(m.resize((n, n), Image.LANCZOS)); return img

def manifest(n):
    base = json.load(open(os.path.join(ROOT, "manifest.json"), encoding="utf8"))
    base.update({"start_url": "../index.html", "scope": "../", "id": "index.html",
                 "icons": [{"src": n + ".webp", "sizes": "512x512", "type": "image/webp", "purpose": "any"},
                           {"src": n + "-m.webp", "sizes": "512x512", "type": "image/webp", "purpose": "maskable"}]})
    return base

out = os.path.join(ROOT, "icons")
for n in IDS:
    src = Image.open(os.path.join(ROOT, "tools", "icon-src", "g", n + ".webp")).convert("RGB")
    tile = rounded(crop(src, 512, 2 / 3)); tile.save(os.path.join(out, n + ".webp"), quality=86, method=6)
    m = crop(src, 512, .8); m.save(os.path.join(out, n + "-m.webp"), quality=86, method=6)
    a = crop(src, 180, 2 / 3); a.save(os.path.join(out, n + "-a.png"), optimize=True)
    crop(src, 432, 1).save(os.path.join(ADPT, "ic_" + n + "_bg.webp"), quality=90, method=6)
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
