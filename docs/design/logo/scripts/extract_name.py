"""One-off: turn the word GitRemastered (Russo One) into one SVG path. Needs fontTools.
Usage: python -I extract_name.py <fontTools dir> <font.ttf> <out.json>"""
import sys, json
sys.path.insert(0, sys.argv[1])
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

WORD = "GitRemastered"
font = TTFont(sys.argv[2])
cmap, gs, hmtx = font.getBestCmap(), font.getGlyphSet(), font["hmtx"]
names = [cmap[ord(c)] for c in WORD]


def kern_pairs():
    out = {}
    if "GPOS" not in font:
        return out
    for lookup in font["GPOS"].table.LookupList.Lookup:
        for st in lookup.SubTable:
            if lookup.LookupType == 9:
                st = st.ExtSubTable
            if getattr(st, "LookupType", lookup.LookupType) != 2 and st.__class__.__name__ != "PairPos":
                continue
            cov = st.Coverage.glyphs
            if st.Format == 1:
                for g1, ps in zip(cov, st.PairSet):
                    for rec in ps.PairValueRecord:
                        v = rec.Value1.XAdvance if rec.Value1 and hasattr(rec.Value1, "XAdvance") else 0
                        out.setdefault((g1, rec.SecondGlyph), v)
            else:
                c1, c2 = st.ClassDef1.classDefs, st.ClassDef2.classDefs
                for a in set(names):
                    if a not in cov:
                        continue
                    for b in set(names):
                        rec = st.Class1Record[c1.get(a, 0)].Class2Record[c2.get(b, 0)]
                        v = rec.Value1.XAdvance if rec.Value1 and hasattr(rec.Value1, "XAdvance") else 0
                        if v:
                            out.setdefault((a, b), v)
    return out


kern = kern_pairs()
pen, bounds, x, used = SVGPathPen(gs), BoundsPen(gs), 0, {}
for i, n in enumerate(names):
    if i:
        k = kern.get((names[i - 1], n), 0)
        if k:
            used[WORD[i - 1] + WORD[i]] = k
        x += k
    for p in (pen, bounds):
        gs[n].draw(TransformPen(p, (1, 0, 0, -1, x, 0)))
    x += hmtx[n][0]
os2 = font["OS/2"]
json.dump({"word": WORD, "font": "Russo One Regular", "unitsPerEm": font["head"].unitsPerEm, "advance": x,
           "bbox": [round(v, 1) for v in bounds.bounds], "capHeight": getattr(os2, "sCapHeight", None),
           "kerningUsed": used, "d": pen.getCommands()}, open(sys.argv[3], "w"), indent=1)
print("advance", x, "bbox", bounds.bounds, "cap", getattr(os2, "sCapHeight", None), "kern", used)
