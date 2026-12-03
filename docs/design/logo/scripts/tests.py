"""Contrast and small-size tests. Writes tests/contrast.md, tests/contrast-sheet.html, tests/small-size-sheet.html.

Contrast is the WCAG 2 ratio (1 to 21). Thresholds used here:
  7.0+  excellent    4.5+  good    3.0+  minimum (large logo only)    below 3  do not use
"""
import os

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INK, YEL, LIGHT = "#303055", "#faff69", "#d6d3cb"
BGS = [("White", "#ffffff"), ("Paper", "#f3f1ea"), ("GitHub light", "#f6f8fa"), ("Light grey UI", "#dee1e6"),
       ("Highlighter yellow", YEL), ("Indigo", INK), ("Dark grey UI", "#35363a"), ("GitHub dark", "#0d1117"),
       ("Terminal", "#141412"), ("Black", "#000000")]
# version -> (file suffix, colour of the name, colour of the symbol's outer shape)
VERSIONS = [("Colour", "", INK, YEL), ("Colour, outlined", "-outlined", INK, INK), ("Colour, dark", "-dark", LIGHT, YEL), ("Indigo", "-ink", INK, INK),
            ("Black", "-black", "#000000", "#000000"), ("White", "-white", "#ffffff", "#ffffff"),
            ("Yellow", "-yellow", YEL, YEL)]


def lum(hexcol):
    def ch(v):
        v /= 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = (int(hexcol[i:i + 2], 16) for i in (1, 3, 5))
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)


def ratio(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def grade(r):
    return "excellent" if r >= 7 else "good" if r >= 4.5 else "minimum" if r >= 3 else "fail"


def judge(version, bg):
    """Returns (ratio that decides, grade, note)."""
    label, _, name_col, sym_col = version
    r_name = ratio(name_col, bg)
    if label in ("Colour", "Colour, dark"):
        # the G always sits on its own yellow square (ink on yellow), so the name decides;
        # but if the square is the same colour as the background the square itself disappears
        note = "square edge faint" if ratio(YEL, bg) < 1.3 else ""
        return r_name, grade(r_name), note
    return r_name, grade(r_name), ""


rows, md = [], ["# Contrast test", "",
                f"Fixed pair inside the colour symbol: indigo G on yellow square = **{ratio(INK, YEL):.1f} : 1** (excellent).", "",
                "Ratios are WCAG 2 contrast (1 to 21) between the logo and the background. "
                "7+ excellent, 4.5+ good, 3+ minimum for a large logo, below 3 do not use.", "",
                "| Background | " + " | ".join(v[0] for v in VERSIONS) + " | Use |", "|---|" + "---|" * (len(VERSIONS) + 1)]
for bname, bg in BGS:
    cells, ok, html_cells = [], [], []
    for v in VERSIONS:
        r, g, note = judge(v, bg)
        usable = g in ("excellent", "good") and not (note and bg == YEL)
        if usable:
            ok.append((r, v[0]))
        mark = {"excellent": "✔✔", "good": "✔", "minimum": "~", "fail": "✘"}[g]
        cells.append(f"{mark} {r:.1f}" + (f" ({note})" if note else ""))
        html_cells.append((v, r, g, note, usable))
    best = [n for _, n in sorted(ok, reverse=True)]
    # prefer the colour versions when they pass
    best.sort(key=lambda n: 0 if n.startswith("Colour") else 1)
    md.append(f"| {bname} `{bg}` | " + " | ".join(cells) + f" | {', '.join(best[:3])} |")
    rows.append((bname, bg, html_cells))
os.makedirs(os.path.join(KIT, "tests"), exist_ok=True)
open(os.path.join(KIT, "tests", "contrast.md"), "w", encoding="utf-8").write("\n".join(md) + "\n")

CSS = """body{margin:0;padding:30px 34px;background:#fff;font-family:"Segoe UI",Arial,sans-serif;color:#222;width:1700px;box-sizing:border-box}
h1{font-size:24px;margin:0 0 4px}.sub{color:#555;margin:0 0 16px;font-size:14px}
table{border-collapse:collapse;width:100%;table-layout:fixed}th{font-size:13px;text-align:left;padding:4px 6px;color:#444}
td{padding:3px}td.bg{font-size:13px;line-height:1.3}th:first-child{width:130px}td.bg small{color:#777}
.cell{height:74px;border-radius:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;border:1px solid #d0d0d0;position:relative}
.cell img{max-height:28px;max-width:88%}.tag{font:600 11px "Segoe UI";padding:1px 7px;border-radius:9px;background:#fff;color:#222;border:1px solid #bbb}
.tag.fail{background:#c62828;color:#fff;border-color:#c62828}.tag.minimum{background:#f6c343;border-color:#f6c343}
.tag.excellent,.tag.good{background:#1b7f3b;color:#fff;border-color:#1b7f3b}.cell.no img{opacity:.55}"""
trs = ""
for bname, bg, cells in rows:
    tds = ""
    for v, r, g, note, usable in cells:
        tag = "fail" if (g == "fail" or (note and bg == YEL)) else g
        text = f"{r:.1f} · {g}" + (f" · {note}" if note else "")
        tds += (f'<td><div class="cell{"" if usable else " no"}" style="background:{bg}">'
                f'<img src="../svg/gitremastered-horizontal{v[1]}.svg"><span class="tag {tag}">{text}</span></div></td>')
    trs += f'<tr><td class="bg"><b>{bname}</b><br><small>{bg}</small></td>{tds}</tr>'
html = (f'<!doctype html><meta charset="utf-8"><title>Contrast test</title><style>{CSS}</style>'
        f'<h1>GitRemastered: contrast on every background</h1>'
        f'<p class="sub">Number = contrast between the name and the background (1 to 21). Green = use it. Amber = large sizes only. Red = do not use.</p>'
        f'<table><tr><th>Background</th>{"".join(f"<th>{v[0]}</th>" for v in VERSIONS)}</tr>{trs}</table>')
open(os.path.join(KIT, "tests", "contrast-sheet.html"), "w", encoding="utf-8").write(html)

# ------------------------------------------------------------------ small sizes
TABS = [("White", "#ffffff", "#222"), ("Light tab", "#dee1e6", "#222"), ("Dark tab", "#35363a", "#eee"), ("Black", "#000000", "#eee")]
blocks = ""
for tname, bg, fg in TABS:
    real = "".join(f'<img src="../app/icon-{s}.png" width="{s}" height="{s}">' for s in (16, 24, 32, 48, 64))
    zoom = "".join(f'<figure><img class="px" src="../web/favicon-{s}.png" width="{s * z}" height="{s * z}"><figcaption>{s} px, enlarged {z}x</figcaption></figure>'
                   for s, z in ((16, 8), (32, 4)))
    mono = "white" if fg == "#eee" else "ink"
    marks = "".join(f'<img src="../svg/gitremastered-mark-{mono}.svg" width="{s}" height="{s}">' for s in (16, 24, 32, 48))
    blocks += (f'<section style="background:{bg};color:{fg}"><h3>{tname}</h3><div class="r">{real}</div>'
               f'<div class="r z">{zoom}</div><div class="r">{marks}<span>one-colour G: {mono}</span></div></section>')
html = f"""<!doctype html><meta charset="utf-8"><title>Small-size test</title><style>
body{{margin:0;padding:30px 34px;background:#fff;font-family:"Segoe UI",Arial,sans-serif;color:#222;width:1700px;box-sizing:border-box}}
h1{{font-size:24px;margin:0 0 4px}}.sub{{color:#555;margin:0 0 16px;font-size:14px}}
.grid{{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}}section{{border-radius:10px;padding:16px;border:1px solid #ccc}}
h3{{margin:0 0 12px;font-size:15px}}.r{{display:flex;align-items:flex-end;gap:14px;margin-bottom:16px}}.r span{{font-size:12px;opacity:.8}}
figure{{margin:0}}figcaption{{font-size:11px;opacity:.8;margin-top:4px}}.px{{image-rendering:pixelated;display:block}}
</style><h1>GitRemastered: small sizes</h1>
<p class="sub">Top row: the real icon files at 16, 24, 32, 48 and 64 px. Middle: the 16 and 32 px favicons enlarged so every pixel is visible. Bottom: the one-colour G.</p>
<div class="grid">{blocks}</div>"""
open(os.path.join(KIT, "tests", "small-size-sheet.html"), "w", encoding="utf-8").write(html)
print("tests written")
