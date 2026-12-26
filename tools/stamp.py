#!/usr/bin/env python3
"""Cache-busting stamp: run before every commit that touches css/ or js/.

Hashes every css/js file and writes the first 8 hex digits into the ?v= part of the
<link>/<script> URLs in index.html, so a new page can never load old scripts or styles
from a browser, phone or CDN cache.

Style files get their own hash instead: each theme (css/themes/<id>.css, <link data-th>) and each shared
style file (css/*.css, css/parts/*.css, <link data-css>). css/themes/manifest.json lists them with the page's
version (#ver): the app compares these to update its looks over the air (js/themeota.js). The theme registry
(css/themes/registry.json) is copied into js/themereg.js and into the manifest. Scripts keep the one shared stamp
and change only with the App."""
import hashlib, json, pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
tdir = root / "css" / "themes"
# the theme registry (css/themes/registry.json: every theme's name, price, swatches, flags and celebration, the
# removed ids, the thumbnail version) goes into the page as js/themereg.js and into the manifest, so the App can
# take a new list over the air
reg = json.loads((tdir / "registry.json").read_text(encoding="utf-8"))
regjs = root / "js" / "themereg.js"
regtxt = ("/* made by tools/stamp.py from css/themes/registry.json: do not edit */\nconst THEME_REG="
          + json.dumps(reg, ensure_ascii=False, separators=(",", ":")) + ";\n")
if not regjs.exists() or regjs.read_text(encoding="utf-8") != regtxt:
    regjs.write_text(regtxt, encoding="utf-8"); print("js/themereg.js updated")
files = sorted(list((root / "css").glob("*.css")) + list((root / "css" / "parts").glob("*.css")) + list((root / "js").glob("*.js")))
h = hashlib.sha1()
for f in files:
    h.update(f.name.encode()); h.update(f.read_bytes())
stamp = h.hexdigest()[:8]

th = {f.stem: hashlib.sha1(f.read_bytes()).hexdigest()[:8] for f in sorted(tdir.glob("*.css"))}
cdir = root / "css"
cs = {f.relative_to(cdir).with_suffix("").as_posix(): hashlib.sha1(f.read_bytes()).hexdigest()[:8]
      for f in sorted(list(cdir.glob("*.css")) + list((cdir / "parts").glob("*.css")))}

changed = False
for name in ("index.html",):
    page = root / name
    html = page.read_text(encoding="utf-8")
    new = re.sub(r'((?:href|src)="js/[\w.-]+\.js)(?:\?v=[0-9a-f]+)?"', r'\1?v=' + stamp + '"', html)
    new = re.sub(r'(href="css/((?:parts/)?[\w.-]+)\.css)(?:\?v=[0-9a-f]+)?"', lambda m: m.group(1) + '?v=' + cs[m.group(2)] + '"', new)
    new = re.sub(r'(href="css/themes/([\w-]+)\.css)(?:\?v=[0-9a-f]+)?"', lambda m: m.group(1) + '?v=' + th[m.group(2)] + '"', new)
    if new != html:
        page.write_text(new, encoding="utf-8"); changed = True
print("stamp", stamp, "(updated)" if changed else "(unchanged)")
ver = re.search(r'<span id="ver"[^>]*>([^<]+)<', (root / "index.html").read_text(encoding="utf-8")).group(1).strip()
man = tdir / "manifest.json"
# the MiniDiscs: the list (the lines of MD_SHELLS) and every picture (js/mdota.js)
dl = (root / "js" / "mddiscs.js").read_text(encoding="utf-8").split("const MD_SHELLS = {", 1)[1].split("\n};", 1)[0]
sha = lambda b: hashlib.sha1(b).hexdigest()[:8]
md = {"list": sha(dl.encode()), "img": {f.stem: sha(f.read_bytes()) for f in sorted((root / "img" / "mdflow").glob("*.webp"))}}
txt = json.dumps({"ver": ver, "th": th, "css": cs, "reg": reg, "md": md}, ensure_ascii=False, separators=(",", ":"), sort_keys=True) + "\n"
if not man.exists() or man.read_text(encoding="utf-8") != txt:
    man.write_text(txt, encoding="utf-8"); print("themes manifest updated")
