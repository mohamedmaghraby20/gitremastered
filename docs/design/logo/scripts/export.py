"""Renders the PNG and ICO files from the SVGs. Needs Chrome and the logo-design skill's render_png.py.

Run:  python scripts/export.py [path/to/render_png.py]
"""
import glob
import os
import re
import subprocess
import sys

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RENDER = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/.claude/skills/logo-design/scripts/render_png.py")


def run(*args):
    r = subprocess.run([sys.executable, RENDER, *map(str, args)], cwd=KIT, stdin=subprocess.DEVNULL,
                       capture_output=True, text=True)
    if r.returncode:
        print("FAILED", args, r.stderr[-300:])


def png(src, out, w, h=None):
    os.makedirs(os.path.dirname(os.path.join(KIT, out)), exist_ok=True)
    run(src, "-o", out, "--width", w, "--height", h or w)


# every master, as a large transparent PNG
for path in sorted(glob.glob(os.path.join(KIT, "svg", "*.svg"))):
    head = open(path, encoding="utf-8").read(300)
    vw, vh = map(float, re.search(r'viewBox="[\d.]+ [\d.]+ ([\d.]+) ([\d.]+)"', head).groups())
    base = os.path.basename(path)[:-4]
    w = 1024 if vw == vh else (1240 if "stacked" in base else 2000)
    png(f"svg/{base}.svg", f"png/{base}.png", w, round(w * vh / vw))

# web
for s in (16, 32, 48):
    png("web/favicon.svg", f"web/favicon-{s}.png", s)
run("web/favicon.svg", "--ico", "web/favicon.ico", "--ico-sizes", 16, 32, 48)
png("app/gitremastered-icon-square.svg", "web/apple-touch-icon.png", 180)
for s in (192, 512):
    png("svg/gitremastered-icon.svg", f"web/icon-{s}.png", s)
    png("app/gitremastered-icon-square.svg", f"web/maskable-{s}.png", s)

# desktop app
for s in (16, 24, 32):
    png("svg/gitremastered-icon-small.svg", f"app/icon-{s}.png", s)
for s in (48, 64, 128, 256, 512, 1024):
    png("svg/gitremastered-icon.svg", f"app/icon-{s}.png", s)
run("svg/gitremastered-icon.svg", "--ico", "app/gitremastered.ico", "--ico-sizes", 16, 24, 32, 48, 64, 128, 256)
png("app/gitremastered-icon-macos.svg", "app/icon-macos-1024.png", 1024)

# social
png("app/gitremastered-icon-square.svg", "social/avatar-512.png", 512)
for name in ("light", "dark", "yellow"):
    png(f"social/social-preview-{name}.svg", f"social/social-preview-{name}.png", 1280, 640)
print("exported")
