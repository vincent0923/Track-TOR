#!/usr/bin/env python3
"""App icons: the g torn out of a kraft-paper tile, in three finishes (g1 kraft over blue, g13 candy cane, g14 the
Dunhuang mineral colours), the same pictures in the web app and the Android app.

The masters are tools/icon-src/g/gN.webp: the whole tile cut out of its photo, thick edge and shadow included, on a
transparent square (the tile is 90 % of it). Written:
  icons/gN.webp     the tile alone on transparency (favicon, the picker, manifest "any")
  icons/gN-m.webp   maskable: on the photo's white, the tile inside the middle 80 % a launcher mask always shows
  icons/gN-a.png    180 px on white, for the iPhone home screen
  icons/gN.json     the web app manifest for that choice
  android .../drawable-xxxhdpi/ic_gN_bg.webp   the adaptive icon's whole layer (432 px): a launcher shows its middle
                    72/108, so the tile sits inside that, on white
and, from g1 (the free one), the default set at the repo root (icon-192.png, icon-512.png, icon-maskable-512.png,
apple-touch-icon.png). Run from the repo root:  python3 tools/gicons.py   (needs Pillow)
"""
import os, json
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
WHITE = (254, 254, 254, 255)   # the photo's own background
IDS = ["g1", "g13", "g14"]
ADPT = os.path.join(ROOT, "android", "app", "src", "main", "res", "drawable-xxxhdpi")

def on_white(cut, size, frac):
    """the cut-out tile scaled to frac of a size×size white square, centred"""
    s = round(size * frac); c = Image.new("RGBA", (size, size), WHITE)
    c.alpha_composite(cut.resize((s, s), Image.LANCZOS), ((size - s) // 2, (size - s) // 2))
    return c.convert("RGB")

def manifest(n):
    base = json.load(open(os.path.join(ROOT, "manifest.json"), encoding="utf8"))
    base.update({"start_url": "../index.html", "scope": "../", "id": "index.html",
                 "icons": [{"src": n + ".webp", "sizes": "512x512", "type": "image/webp", "purpose": "any"},
                           {"src": n + "-m.webp", "sizes": "512x512", "type": "image/webp", "purpose": "maskable"}]})
    return base

out = os.path.join(ROOT, "icons")
for n in IDS:
    cut = Image.open(os.path.join(ROOT, "tools", "icon-src", "g", n + ".webp")).convert("RGBA")
    tile = cut.resize((512, 512), Image.LANCZOS); tile.save(os.path.join(out, n + ".webp"), quality=86, method=6)
    m = on_white(cut, 512, .86); m.save(os.path.join(out, n + "-m.webp"), quality=86, method=6)
    a = on_white(cut, 180, .94); a.save(os.path.join(out, n + "-a.png"), optimize=True)
    on_white(cut, 432, .67).save(os.path.join(ADPT, "ic_" + n + "_bg.webp"), quality=88, method=6)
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
