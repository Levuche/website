"""
Pictures for the Moth & Marigold example (a made-up illustrator in
Toronto): a drawing desk, a framed print, a sticker sheet, an open
sketchbook, a pet portrait and the mark. Shapes only, no words.

    python3 moth_marigold.py   ->  out/mm-*.jpg
"""

import math
import random

from draw import SHADOW_DEF, grain, rad, save, soft_shadow, svg

TEAL, MARI, LILAC, PAPER, INK, CORAL, LEAF = "#1d4d4f", "#f2a93b", "#b9a6d6", "#f7f1e6", "#232129", "#e46a4e", "#5f8f5a"
BG1 = rad("bg1", [(0, "#fbf7ef"), (0.7, "#efe4cf"), (1, "#dcc8a4")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#f6f3fb"), (0.7, "#e2daf0"), (1, "#c6b8e0")], cx=0.5, cy=0.3, r=0.9)
BG3 = rad("bg3", [(0, "#f1f8f6"), (0.7, "#d3e8e3"), (1, "#a9cfc7")], cx=0.5, cy=0.3, r=0.9)
DEFS = "".join([SHADOW_DEF, BG1, BG2, BG3])
W = 1200


def moth(cx, cy, s, wing=LILAC, body=INK, spot=MARI, outline=0):
    if outline:
        return f'<g fill="none" stroke="{INK}" stroke-width="{outline}">' + moth(cx, cy, s, "none", "none", "none").replace('stroke="none"', "") + "</g>"
    b = ""
    for side in (-1, 1):
        b += f'<path d="M{cx},{cy - 10 * s} q{side * 160 * s},{-150 * s} {side * 230 * s},{-40 * s} q{-side * 20 * s},{110 * s} {-side * 230 * s},{60 * s} z" fill="{wing}"/>'
        b += f'<path d="M{cx},{cy + 10 * s} q{side * 150 * s},{20 * s} {side * 160 * s},{110 * s} q{-side * 90 * s},{40 * s} {-side * 160 * s},{-90 * s} z" fill="{wing}" opacity="0.85"/>'
        b += f'<circle cx="{cx + side * 130 * s}" cy="{cy - 55 * s}" r="{28 * s}" fill="{spot}"/><circle cx="{cx + side * 130 * s}" cy="{cy - 55 * s}" r="{11 * s}" fill="{body}"/>'
    b += f'<ellipse cx="{cx}" cy="{cy + 20 * s}" rx="{20 * s}" ry="{90 * s}" fill="{body}"/>'
    b += "".join(f'<path d="M{cx},{cy - 60 * s} q{side * 30 * s},{-70 * s} {side * 80 * s},{-90 * s}" stroke="{body}" stroke-width="{6 * s:.1f}" fill="none"/>' for side in (-1, 1))
    return b


def marigold(cx, cy, r, c=MARI):
    b = "".join(f'<ellipse cx="{cx}" cy="{cy - r * 0.55:.0f}" rx="{r * 0.28:.0f}" ry="{r * 0.5:.0f}" fill="{c}" transform="rotate({i * 24} {cx} {cy})"/>' for i in range(15))
    b += "".join(f'<ellipse cx="{cx}" cy="{cy - r * 0.32:.0f}" rx="{r * 0.2:.0f}" ry="{r * 0.32:.0f}" fill="#e07f1f" transform="rotate({i * 30 + 12} {cx} {cy})"/>' for i in range(12))
    return b + f'<circle cx="{cx}" cy="{cy}" r="{r * 0.18:.0f}" fill="#a3501a"/>'


def leafy(x, y, l, a):
    return f'<path d="M{x},{y} q{l * 0.5},{-l * 0.32} {l},0 q{-l * 0.5},{l * 0.32} {-l},0 z" fill="{LEAF}" transform="rotate({a} {x} {y})"/>'


def scene(x, y, w, h, seed):
    rnd = random.Random(seed)
    b = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{TEAL}"/>'
    b += "".join(f'<circle cx="{x + rnd.uniform(0, w):.0f}" cy="{y + rnd.uniform(0, h * 0.5):.0f}" r="{rnd.uniform(2, 5):.0f}" fill="{PAPER}" opacity="0.7"/>' for _ in range(18))
    b += f'<circle cx="{x + w * 0.78:.0f}" cy="{y + h * 0.22:.0f}" r="{w * 0.08:.0f}" fill="#f6e7b8"/>'
    for i in range(4):
        fx = x + w * (0.15 + i * 0.23)
        b += f'<path d="M{fx:.0f},{y + h} V{y + h * 0.62:.0f}" stroke="{LEAF}" stroke-width="{w * 0.012:.0f}"/>' + leafy(fx, y + h * 0.85, w * 0.12, -30 + i * 60) + marigold(fx, y + h * 0.6, w * 0.07)
    b += moth(x + w * 0.45, y + h * 0.33, w / 900)
    return b


def mark(cx, cy, r):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{TEAL}"/>' + moth(cx, cy + r * 0.05, r / 380, LILAC, PAPER, MARI)


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="#d9cdb8"/><rect x="0" y="0" width="{WW}" height="420" fill="#e8ddc9"/>'
    b += f'<rect x="1080" y="60" width="300" height="300" fill="{PAPER}" stroke="{INK}" stroke-width="14"/>' + f'<g transform="translate(1094,74) scale(0.302)"><rect width="900" height="900" fill="{TEAL}"/>{scene(0, 0, 900, 900, 3)}</g>'
    b += f'<rect x="0" y="420" width="{WW}" height="480" fill="#b98d62"/><rect x="0" y="420" width="{WW}" height="16" fill="#9d734b"/>'
    b += soft_shadow(720, 840, 420, 26, 0.3) + f'<g transform="rotate(-4 720 640)"><rect x="380" y="470" width="680" height="380" fill="{PAPER}"/>'
    b += moth(640, 620, 0.7, outline=5) + marigold(880, 720, 70) + leafy(820, 790, 90, -20) + "</g>"
    for i, c in enumerate([CORAL, MARI, TEAL, LILAC]):
        b += f'<rect x="{1170 + i * 70}" y="560" width="54" height="90" rx="10" fill="{c}"/><rect x="{1176 + i * 70}" y="530" width="42" height="34" rx="6" fill="{INK}"/>'
    b += f'<path d="M180,780 L320,420 L360,440 L240,790 z" fill="{INK}"/><circle cx="330" cy="420" r="70" fill="{MARI}"/><path d="M300,450 l-120,180" stroke="#ffe8a8" stroke-width="160" opacity="0.15"/>'
    b += f'<g transform="rotate(30 1150 780)"><rect x="1050" y="770" width="300" height="20" rx="10" fill="{CORAL}"/><path d="M1350,770 l40,10 l-40,10 z" fill="{INK}"/></g>'
    b += grain(1, WW, HH, 2600, "#000", 0.05)
    out.append(save("mm-desk", svg(WW, HH, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 1060, 380, 36, 0.35)
    b += f'<rect x="220" y="140" width="760" height="900" fill="{INK}"/><rect x="250" y="170" width="700" height="840" fill="{PAPER}"/>' + scene(310, 230, 580, 720, 5)
    out.append(save("mm-print", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + soft_shadow(600, 1060, 400, 36, 0.3)
    b += f'<rect x="180" y="150" width="840" height="900" rx="30" fill="#ffffff"/>'
    items = [(380, 360, "m"), (800, 330, "f"), (420, 720, "f"), (790, 740, "m"), (600, 540, "l")]
    for x, y, k in items:
        b += f'<circle cx="{x}" cy="{y}" r="150" fill="#ffffff" stroke="#e6e0ee" stroke-width="10"/>'
        if k == "m":
            b += moth(x, y, 0.55, LILAC if x < 600 else CORAL)
        elif k == "f":
            b += marigold(x, y, 110, MARI if y < 500 else CORAL)
        else:
            b += leafy(x - 90, y, 180, -20)
    out.append(save("mm-stickers", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/>' + soft_shadow(600, 980, 500, 40, 0.35)
    b += f'<path d="M90,300 q255,-50 510,0 v620 q-255,-50 -510,0 z" fill="{PAPER}"/><path d="M600,300 q255,-50 510,0 v620 q-255,-50 -510,0 z" fill="#fbf7ef"/><path d="M600,300 v620" stroke="#d8ccb6" stroke-width="8"/>'
    b += moth(340, 560, 0.75, outline=4)
    b += marigold(860, 520, 120) + leafy(780, 720, 150, -30) + leafy(860, 760, 130, 30)
    b += f'<g transform="rotate(-30 900 900)"><rect x="760" y="890" width="320" height="22" rx="11" fill="{TEAL}"/><path d="M1080,890 l36,11 l-36,11 z" fill="{INK}"/></g>'
    out.append(save("mm-sketchbook", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 1060, 360, 34, 0.35)
    b += f'<rect x="240" y="160" width="720" height="880" rx="360" fill="{MARI}"/><rect x="270" y="190" width="660" height="820" rx="330" fill="{PAPER}"/>'
    b += f'<path d="M420,960 q-20,-260 180,-300 q200,40 180,300 z" fill="#8a8a92"/>'
    b += f'<path d="M430,460 l20,-150 l90,110 z M770,460 l-20,-150 l-90,110 z" fill="#6f6f78"/><circle cx="600" cy="520" r="200" fill="#8a8a92"/>'
    b += f'<ellipse cx="530" cy="500" rx="30" ry="40" fill="#e8d36a"/><ellipse cx="670" cy="500" rx="30" ry="40" fill="#e8d36a"/><ellipse cx="530" cy="505" rx="10" ry="30" fill="{INK}"/><ellipse cx="670" cy="505" rx="10" ry="30" fill="{INK}"/>'
    b += f'<path d="M585,585 h30 l-15,18 z" fill="#e7a3a6"/><path d="M600,603 q-20,30 -50,20 M600,603 q20,30 50,20" stroke="{INK}" stroke-width="6" fill="none"/>'
    b += marigold(330, 880, 70) + marigold(870, 880, 70)
    out.append(save("mm-portrait", svg(W, W, b, DEFS)))

    a = f'<rect width="800" height="800" fill="{PAPER}"/>' + mark(400, 400, 300)
    out.append(save("mm-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
