#!/usr/bin/env python3
"""Where each part's looks come from: python3 tools/parts.py [part] [--unclaimed] [--json]
The parts and the class names each one owns are listed in docs/catalog/parts.json. Every style rule in css/ is given
to the part whose class is the rule's subject (the last thing the selector points at: `.dock .pc` belongs to the part
that owns `pc`). For each part it prints how many rules it has in which files, and the glue in them (!important,
doubled selectors such as [data-gloss][data-gloss] or .seg.seg.seg). With a part name, the rules themselves.
--unclaimed lists the subject classes no part owns yet, most used first (the parts still to register).
--check (run by tools/check.mjs) fails when a class belongs to no part, or parts.json and the parts library disagree:
every part not marked "screen" (those are covered by tools/shots.mjs) has a .spec in docs/catalog/board.html."""
import json, pathlib, re, sys
from collections import defaultdict

ROOT = pathlib.Path(__file__).resolve().parent.parent
PARTS = json.loads((ROOT / "docs/catalog/parts.json").read_text(encoding="utf8"))
OWNER0 = {c: pid for pid, p in PARTS.items() for c in p["own"] if not c.endswith("*")}
PREFIX = sorted(((c[:-1], pid) for pid, p in PARTS.items() for c in p["own"] if c.endswith("*")), key=lambda x: -len(x[0]))
class Owners(dict):
    """a part owns exact class names, or every class starting with a prefix ("sp-*")"""
    def __contains__(self, c): return self.get(c) is not None
    def __getitem__(self, c): return self.get(c)
    def get(self, c, d=None):
        if c in OWNER0: return OWNER0[c]
        return next((pid for pre, pid in PREFIX if c.startswith(pre)), d)
OWNER = Owners()

def parse(s):
    """flat list of (prelude, body, media) for every style rule, at-rule blocks opened up"""
    out, i, n = [], 0, len(s)
    def scan(s, media):
        i, n = 0, len(s)
        while i < n:
            if s[i].isspace(): i += 1; continue
            if s.startswith("/*", i): i = s.index("*/", i) + 2; continue
            j, q, par = i, None, 0
            while j < n:
                c = s[j]
                if q:
                    if c == "\\": j += 2; continue
                    if c == q: q = None
                elif c in "\"'": q = c
                elif s.startswith("/*", j): j = s.index("*/", j) + 2; continue
                elif c == "(": par += 1
                elif c == ")": par -= 1
                elif par == 0 and c in "{;": break
                j += 1
            if j >= n: return
            pre = s[i:j].strip()
            if s[j] == ";": i = j + 1; continue
            k, d, q = j + 1, 1, None
            while k < n and d:
                c = s[k]
                if q:
                    if c == "\\": k += 2; continue
                    if c == q: q = None
                elif c in "\"'": q = c
                elif s.startswith("/*", k): k = s.index("*/", k) + 2; continue
                elif c == "{": d += 1
                elif c == "}": d -= 1
                k += 1
            body = s[j + 1:k - 1]
            if pre.startswith("@"):
                if re.match(r"@(media|supports|layer|container)", pre): scan(body, pre)
            else: out.append((pre, body, media))
            i = k
    scan(s, None)
    return out

def split_top(s, seps):
    parts, d, cur = [], 0, ""
    for c in s:
        if c in "([": d += 1
        elif c in ")]": d -= 1
        if d == 0 and c in seps: parts.append(cur); cur = ""; continue
        cur += c
    parts.append(cur)
    return parts

def compounds(sel):
    """the selector's compounds, last (the subject) first, each as its class names (inside :is/:where too, not inside
    :not/:has, not in pseudo-elements)"""
    out = []
    for comp in reversed([x for x in split_top(sel.strip(), " >+~") if x.strip()]):
        comp = re.sub(r":(not|has)\((?:[^()]|\([^()]*\))*\)", "", comp)
        out.append(re.findall(r"\.([\w-]+)", comp))
    return out

def owner_of(sel):
    """the part a selector belongs to: the subject's own class if a part owns it, else the nearest compound before it
    that a part owns (`.dock button`, `.f-sets i.dn` go to the dock and the sets). Returns (parts, subject classes)"""
    cs = compounds(sel)
    for cls in cs:
        owned = sorted({OWNER[c] for c in cls if c in OWNER})
        if owned: return owned, cs[0] if cs else []
    return [], next((c for c in cs if c), [])

GLUE = re.compile(r"(\[[\w-]+(?:=[^\]]*)?\])\1|(\.[\w-]+)\2(?![\w-])")
def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    files = sorted((ROOT / "css").glob("*.css")) + sorted((ROOT / "css/parts").glob("*.css")) + sorted((ROOT / "css/themes").glob("*.css"))
    by = defaultdict(list); unclaimed = defaultdict(int)
    for f in files:
        rel = str(f.relative_to(ROOT))
        for pre, body, media in parse(f.read_text(encoding="utf8")):
            for sel in split_top(pre, ","):
                owners, cls = owner_of(sel)
                if not owners:
                    for c in cls: unclaimed[c] += 1
                    if not cls: owners = ["(no class)"]
                    else: owners = ["(unclaimed)"]
                for o in owners:
                    by[o].append((rel, sel.strip(), body, media, body.count("!important"), bool(GLUE.search(sel))))
    if "--check" in sys.argv:
        board = set(re.findall(r'class="spec" data-c="([\w-]+)"', (ROOT / "docs/catalog/board.html").read_text(encoding="utf8")))
        need = {k for k, p in PARTS.items() if not k.startswith("_") and not p.get("screen")}
        bad = []
        if unclaimed: bad.append("classes no part owns (add them to docs/catalog/parts.json): " + " ".join(sorted(unclaimed)[:12]))
        if need - board: bad.append("parts missing from docs/catalog/board.html: " + " ".join(sorted(need - board)))
        if board - set(PARTS): bad.append("board.html parts not in parts.json: " + " ".join(sorted(board - set(PARTS))))
        print("\n".join(bad) if bad else "parts in step: %d parts, %d in the library" % (len(PARTS) - 1, len(board)))
        sys.exit(1 if bad else 0)
    if "--unclaimed" in sys.argv:
        print("\n".join("%d %s" % (k, c) for c, k in sorted(unclaimed.items(), key=lambda x: -x[1])))
        return
    if "--json" in sys.argv:
        print(json.dumps({p: {"rules": len(r), "files": sorted({x[0] for x in r}), "important": sum(x[4] for x in r), "doubled": sum(x[5] for x in r)} for p, r in by.items()}, ensure_ascii=False, indent=1))
        return
    if args:
        for rel, sel, body, media, imp, glue in by.get(args[0], []):
            print(rel + ("  " + media if media else "") + "\n  " + sel + " { " + body.strip()[:160] + (" …" if len(body.strip()) > 160 else "") + " }")
        return
    rows = sorted(by.items(), key=lambda x: -len(x[1]))
    print("%-12s %6s %6s %6s %7s  %s" % ("part", "rules", "files", "!imp", "doubled", "where"))
    for p, r in rows:
        fl = defaultdict(int)
        for x in r: fl[x[0].replace("css/themes/", "th:").replace("css/", "")] += 1
        print("%-12s %6d %6d %6d %7d  %s" % (p, len(r), len(fl), sum(x[4] for x in r), sum(x[5] for x in r), " ".join("%s:%d" % kv for kv in sorted(fl.items(), key=lambda kv: -kv[1]))))
    print("unclaimed subject classes: %d (python3 tools/parts.py --unclaimed)" % len(unclaimed))

main()
