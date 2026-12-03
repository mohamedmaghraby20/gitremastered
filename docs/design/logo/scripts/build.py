"""Builds every GitRemastered logo SVG. No dependencies.

Run:  python scripts/build.py      (from the kit folder; rewrites svg/, app/, web/favicon.svg, social/*.svg)
The name's letter shapes come from scripts/name-outline.json (Russo One, already converted to outlines).
"""
import json
import os

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INK, YEL, LIGHT = "#303055", "#faff69", "#d6d3cb"
MONO = {"ink": INK, "black": "#000000", "white": "#ffffff", "yellow": YEL}

# ------------------------------------------------------------------ symbol geometry (256 grid)
# Capital G as a Git history line; the bar ends in a commit (ring). One outline, hole cut with evenodd.
def g_path(node_r=27.0):
    x = 128 + (node_r ** 2 - 15 ** 2) ** 0.5          # where the bar meets the commit ring
    return ("M186.21 64.13 A61 61 0 0 0 146 49 H110 A61 61 0 0 0 49 110 V146 A61 61 0 0 0 110 207 H146 A61 61 0 0 0 207 146 "
            f"V117 Q207 113 203 113 H{x:.2f} A{node_r:g} {node_r:g} 0 1 0 {x:.2f} 143 H169 Q177.5 143 176.32 152.45 "
            "A31 31 0 0 1 146 177 H110 A31 31 0 0 1 79 146 V110 A31 31 0 0 1 110 79 H146 A31 31 0 0 1 164.92 85.44 "
            "Q167.92 88.08 170.75 85.25 L186.3 69.7 Q189.13 66.87 186.21 64.13 Z")


def hole(r=11.0):
    return f"M{128 - r:g} 128 A{r:g} {r:g} 0 1 0 {128 + r:g} 128 A{r:g} {r:g} 0 1 0 {128 - r:g} 128 Z"


MARK = g_path() + " " + hole()
# small-size cut (32 px and below): G enlarged in the square, bigger commit hole; lands on whole pixels at 16 px
MARK_SMALL = g_path(28) + " " + hole(13)
TILE = "M44 0 H212 A44 44 0 0 1 256 44 V212 A44 44 0 0 1 212 256 H44 A44 44 0 0 1 0 212 V44 A44 44 0 0 1 44 0 Z"
SQUARE = "M0 0 H256 V256 H0 Z"
SMALL = 'transform="translate(128 128) scale(1.22) translate(-128 -128)"'

NAME = json.load(open(os.path.join(KIT, "scripts", "name-outline.json"), encoding="utf-8"))
NX0, NTOP, NX1, NBOT = NAME["bbox"]          # font units, y down, baseline at 0
NW, CAP = NX1 - NX0, NAME["capHeight"]


def write(folder, name, w, h, title, body, vb=None):
    os.makedirs(os.path.join(KIT, folder), exist_ok=True)
    vb = vb or f"0 0 {w:g} {h:g}"
    doc = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{w:g}" height="{h:g}" role="img" '
           f'aria-labelledby="title">\n  <title id="title">{title}</title>\n{body}\n</svg>\n')
    with open(os.path.join(KIT, folder, name), "w", encoding="utf-8") as fh:
        fh.write(doc)


def icon(tile=TILE, small=False, tx=0.0, ty=0.0, s=1.0, outlined=False):
    """Full-colour symbol: yellow square, indigo G. outlined=True adds an indigo edge for light backgrounds."""
    t = f' transform="translate({tx:g} {ty:g}) scale({s:g})"' if (tx or ty or s != 1) else ""
    g = f'<path {SMALL} fill="{INK}" fill-rule="evenodd" d="{MARK_SMALL}"/>' if small else         f'<path fill="{INK}" fill-rule="evenodd" d="{MARK}"/>'
    sq = (f'<rect x="4" y="4" width="248" height="248" rx="40" fill="{YEL}" stroke="{INK}" stroke-width="8"/>'
          if outlined else f'<path fill="{YEL}" d="{tile}"/>')
    return f'  <g id="symbol"{t}>\n    {sq}\n    {g}\n  </g>'


def mark(col, tx=0.0, ty=0.0, s=1.0):
    """One-colour symbol: the G alone, no square."""
    return (f'  <path id="symbol" transform="translate({tx:g} {ty:g}) scale({s:g})" fill="{col}" '
            f'fill-rule="evenodd" d="{MARK}"/>')


def name(col, x, baseline, cap):
    """The word GitRemastered; x = left edge of the G, cap = capital height in px."""
    s = cap / CAP
    return (f'  <path id="name" transform="translate({x - NX0 * s:.2f} {baseline:g}) scale({s:g})" '
            f'fill="{col}" d="{NAME["d"]}"/>'), NW * s


# ------------------------------------------------------------------ symbols
write("svg", "gitremastered-icon.svg", 256, 256, "GitRemastered", icon())
write("svg", "gitremastered-icon-outlined.svg", 256, 256, "GitRemastered", icon(outlined=True))
write("svg", "gitremastered-icon-small.svg", 256, 256, "GitRemastered (small sizes)", icon(small=True))
write("app", "gitremastered-icon-square.svg", 256, 256, "GitRemastered (full square, for platforms that crop)", icon(SQUARE))
for key, col in MONO.items():
    write("svg", f"gitremastered-mark-{key}.svg", 158, 158, "GitRemastered", mark(col), vb="49 49 158 158")
for key in ("black", "white"):
    write("svg", f"gitremastered-badge-{key}.svg", 256, 256, "GitRemastered",
          f'  <path id="symbol" fill="{MONO[key]}" fill-rule="evenodd" d="{TILE} {MARK}"/>')

# ------------------------------------------------------------------ lockups
VERSIONS = [("", "icon", INK), ("-outlined", "icon", INK), ("-dark", "icon", LIGHT)] + [(f"-{k}", "mark", c) for k, c in MONO.items()]
for suffix, kind, col in VERSIONS:
    # horizontal
    if kind == "icon":
        n, nw = name(col, 256 + 56, 128 + 56, 112)
        write("svg", f"gitremastered-horizontal{suffix}.svg", round(312 + nw), 256, "GitRemastered",
              icon(outlined=suffix == "-outlined") + "\n" + n)
    else:
        n, nw = name(col, 158 + 44, 79 + 56, 112)
        write("svg", f"gitremastered-horizontal{suffix}.svg", round(202 + nw), 158, "GitRemastered",
              mark(col, -49, -49) + "\n" + n)
    # stacked
    W, cap = 620, 58
    s = cap / CAP
    if kind == "icon":
        n, nw = name(col, (W - NW * s) / 2, 256 + 40 + cap, cap)
        write("svg", f"gitremastered-stacked{suffix}.svg", W, 356, "GitRemastered",
              icon(tx=(W - 256) / 2, outlined=suffix == "-outlined") + "\n" + n)
    else:
        n, nw = name(col, (W - NW * s) / 2, 158 + 36 + cap, cap)
        write("svg", f"gitremastered-stacked{suffix}.svg", W, 254, "GitRemastered",
              mark(col, (W - 158) / 2 - 49, -49) + "\n" + n)
    # name only
    if suffix not in ("", "-outlined"):
        key = "light" if suffix == "-dark" else suffix[1:]
        n, nw = name(col, 0, 142, 140)
        write("svg", f"gitremastered-name-{key}.svg", round(nw), 144, "GitRemastered", n)

# ------------------------------------------------------------------ app, web, social
write("web", "favicon.svg", 256, 256, "GitRemastered", icon(small=True))
write("app", "gitremastered-icon-macos.svg", 1024, 1024, "GitRemastered (macOS icon grid)",
      icon(tx=100, ty=100, s=824 / 256))


def social(fname, bg, lock):
    body = f'  <rect width="1280" height="640" fill="{bg}"/>\n' + lock
    write("social", fname, 1280, 640, "GitRemastered", body)


def lock_color(col, W=860):
    s = W / (312 + NW * 112 / CAP)
    n, _ = name(col, 312, 184, 112)
    return (f'  <g transform="translate({(1280 - W) / 2:.1f} {(640 - 256 * s) / 2:.1f}) scale({s:.4f})">\n'
            + icon() + "\n" + n + "\n  </g>")


def lock_mono(col, W=860):
    s = W / (202 + NW * 112 / CAP)
    n, _ = name(col, 202, 135, 112)
    return (f'  <g transform="translate({(1280 - W) / 2:.1f} {(640 - 158 * s) / 2:.1f}) scale({s:.4f})">\n'
            + mark(col, -49, -49) + "\n" + n + "\n  </g>")


social("social-preview-light.svg", "#ffffff", lock_color(INK))
social("social-preview-dark.svg", "#141412", lock_color(LIGHT))
social("social-preview-yellow.svg", YEL, lock_mono(INK))
print("built:", ", ".join(f"{d} {len(os.listdir(os.path.join(KIT, d)))}" for d in ("svg", "app", "web", "social")))
