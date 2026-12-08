#!/usr/bin/env python3
"""Compare two runs of tools/shots.mjs: python3 tools/shotdiff.py <before> <after> [out]
Lists every photo that changed (with how many pixels), photos only in one run, and, when [out] is given, writes a
side-by-side for each change there (before | after | changed pixels in red). Exit code 0 = nothing changed."""
import os, sys
from PIL import Image, ImageChops

A, B = sys.argv[1], sys.argv[2]
OUT = sys.argv[3] if len(sys.argv) > 3 else None
NOISE, MIN = 24, 30  # a pixel counts when a channel moves more than NOISE; a photo when more than MIN pixels do
fa, fb = set(os.listdir(A)), set(os.listdir(B))
changed = []
for f in sorted(fa & fb):
    if not f.endswith(".png"): continue
    a = Image.open(os.path.join(A, f)).convert("RGB"); b = Image.open(os.path.join(B, f)).convert("RGB")
    if a.size != b.size:
        changed.append((10**9, f, "size %dx%d -> %dx%d" % (a.size + b.size))); continue
    d = ImageChops.difference(a, b).convert("L").point(lambda x: 255 if x > NOISE else 0)
    n = d.histogram()[255]
    if n > MIN:
        changed.append((n, f, "%d px" % n))
        if OUT:
            os.makedirs(OUT, exist_ok=True)
            w, h = a.size; s = Image.new("RGB", (w * 3 + 16, h), "white")
            s.paste(a, (0, 0)); s.paste(b, (w + 8, 0))
            red = Image.new("RGB", a.size, (255, 0, 0)); s.paste(Image.composite(red, a.point(lambda x: x // 3), d), (2 * w + 16, 0))
            s.save(os.path.join(OUT, f))
for n, f, why in sorted(changed, reverse=True): print("changed  ", f, why)
for f in sorted(fa - fb): print("only before", f)
for f in sorted(fb - fa): print("only after ", f)
print("%d changed, %d same, %d only before, %d only after" % (len(changed), len(fa & fb) - len(changed), len(fa - fb), len(fb - fa)))
sys.exit(1 if changed or fa != fb else 0)
