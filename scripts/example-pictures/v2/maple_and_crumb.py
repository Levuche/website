"""
Pictures for the Maple & Crumb example (a made-up home baker in Bristol):
a country loaf, cinnamon buns, croissants, cookies, focaccia, a weekend box,
a sourdough starter jar, the profile mark and a wide table scene.

    python3 scripts/example-pictures/v2/maple_and_crumb.py

writes public/examples/v2/mc-*.jpg.
"""

import math
import random

from draw import SHADOW_DEF, grain, lin, rad, save, soft_shadow, speckles, svg

CRUST = rad("crust", [(0, "#f0b46c"), (0.45, "#d0843f"), (0.8, "#9c5221"), (1, "#6a3010")], cx=0.45, cy=0.35, r=0.65)
CRUST2 = rad("crust2", [(0, "#f6c27a"), (0.5, "#d98f45"), (1, "#8f4719")], cx=0.4, cy=0.3, r=0.7)
EAR = lin("ear", [(0, "#f7e2b8"), (1, "#e2b77a")])
BOARD = rad("board", [(0, "#d9a46a"), (0.7, "#c08048"), (1, "#9a5f30")], cx=0.45, cy=0.4, r=0.6)
PLATE = rad("plate", [(0, "#fffaf2"), (0.85, "#f3e8d6"), (1, "#e2d2b8")])
ICING = lin("icing", [(0, "#fffdf7"), (1, "#f1e6d2")])
DOUGH = rad("dough", [(0, "#f9d58e"), (0.6, "#e8ad5a"), (1, "#c7792f")], cx=0.45, cy=0.4, r=0.7)
CHOC = lin("choc", [(0, "#5a2d14"), (1, "#2e140a")])
GLASS = lin("glass", [(0, "#ffffff", 0.55), (0.5, "#ffffff", 0.2), (1, "#ffffff", 0.5)], x2=1, y2=0)
STARTER = lin("starter", [(0, "#f4e6c9"), (1, "#e3c999")])
KRAFT = lin("kraft", [(0, "#d6ab77"), (1, "#b98a55")])
BG = rad("bg", [(0, "#fbf3e6"), (0.7, "#f3e2c8"), (1, "#e7cda7")], cx=0.5, cy=0.35, r=0.85)
BGSAGE = rad("bgsage", [(0, "#eef0e2"), (0.7, "#dfe3cc"), (1, "#c9cfb0")], cx=0.5, cy=0.35, r=0.85)
BGROSE = rad("bgrose", [(0, "#fbeee6"), (0.7, "#f2d8c9"), (1, "#e4bba5")], cx=0.5, cy=0.35, r=0.85)
DEFS = "".join([SHADOW_DEF, CRUST, CRUST2, EAR, BOARD, PLATE, ICING, DOUGH, CHOC, GLASS, STARTER, KRAFT, BG, BGSAGE, BGROSE])

W = 1200


def bg(fill="bg", w=W, h=W):
    return f'<rect width="{w}" height="{h}" fill="url(#{fill})"/>'


def linen(y, w=W, h=W, colour="#ffffff", opacity=0.55):
    """A linen cloth along the bottom with a few stripes."""
    stripes = "".join(
        f'<rect x="0" y="{y + 40 + i * 26}" width="{w}" height="6" fill="#c8a27a" opacity="0.25"/>' for i in range(2)
    )
    return f'<rect x="0" y="{y}" width="{w}" height="{h - y}" fill="{colour}" opacity="{opacity}"/>{stripes}'


def loaf(cx, cy, s=1.0, seed=1):
    """A round country loaf with a curved ear and flour."""
    w, h = 300 * s, 210 * s
    body = (
        f'<path d="M{cx - w},{cy + h * 0.25} C{cx - w},{cy - h * 1.05} {cx + w},{cy - h * 1.05} {cx + w},{cy + h * 0.25} '
        f'C{cx + w * 0.95},{cy + h * 0.75} {cx - w * 0.95},{cy + h * 0.75} {cx - w},{cy + h * 0.25} Z" fill="url(#crust)"/>'
    )
    ear = (
        f'<path d="M{cx - w * 0.62},{cy - h * 0.1} C{cx - w * 0.3},{cy - h * 0.75} {cx + w * 0.35},{cy - h * 0.72} {cx + w * 0.66},{cy - h * 0.05} '
        f'C{cx + w * 0.35},{cy - h * 0.48} {cx - w * 0.3},{cy - h * 0.5} {cx - w * 0.62},{cy - h * 0.1} Z" fill="url(#ear)"/>'
        f'<path d="M{cx - w * 0.6},{cy - h * 0.12} C{cx - w * 0.3},{cy - h * 0.5} {cx + w * 0.35},{cy - h * 0.48} {cx + w * 0.64},{cy - h * 0.07}" '
        f'stroke="#7a3a12" stroke-width="{7 * s}" fill="none" stroke-linecap="round" opacity="0.75"/>'
    )
    flour = speckles(seed, int(90 * s), (cx - w * 0.7, cy - h * 0.8, cx + w * 0.7, cy + h * 0.1), ["#fff8ec", "#ffffff"], 1.5 * s, 4.5 * s, 0.75)
    dust = (
        f'<ellipse cx="{cx - w * 0.2}" cy="{cy - h * 0.45}" rx="{w * 0.45}" ry="{h * 0.25}" fill="#fff6e6" opacity="0.18"/>'
    )
    return soft_shadow(cx, cy + h * 0.62, w * 1.08, h * 0.22) + body + dust + ear + flour


def bun(cx, cy, r, seed=1, iced=True):
    rnd = random.Random(seed)
    pts = []
    turns = 2.6
    for i in range(0, 140):
        t = i / 139
        a = t * turns * 2 * math.pi + rnd.uniform(-0.02, 0.02)
        rr = r * 0.12 + r * 0.78 * t
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    out = soft_shadow(cx + r * 0.05, cy + r * 0.25, r * 1.08, r * 0.9, 0.22)
    out += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#crust2)"/>'
    out += f'<path d="{d}" stroke="#7a3d14" stroke-width="{r * 0.09:.1f}" fill="none" stroke-linecap="round" opacity="0.8"/>'
    out += f'<path d="{d}" stroke="#f3c07c" stroke-width="{r * 0.035:.1f}" fill="none" stroke-linecap="round" opacity="0.6" transform="translate({-r * 0.04:.1f},{-r * 0.04:.1f})"/>'
    if iced:
        zz = []
        for i in range(7):
            y = cy - r * 0.7 + i * r * 0.23
            x0 = cx - r * 0.75 + rnd.uniform(-8, 8)
            x1 = cx + r * 0.75 + rnd.uniform(-8, 8)
            zz.append(f"M{x0:.0f},{y:.0f} Q{cx:.0f},{y + rnd.uniform(-20, 20):.0f} {x1:.0f},{y + r * 0.12:.0f}")
        out += f'<g clip-path="url(#none)"><path d="{" ".join(zz)}" stroke="url(#icing)" stroke-width="{r * 0.07:.1f}" fill="none" stroke-linecap="round" opacity="0.95"/></g>'
    return out


def croissant(cx, cy, s=1.0, rot=0):
    """A crescent with rolled ridges: a solid body, then the layers on top."""
    n = 7
    out = soft_shadow(cx, cy + 95 * s, 270 * s, 45 * s, 0.25)
    g = ""
    # the body, a fat crescent
    g += (
        f'<path d="M{cx - 250 * s},{cy + 70 * s} C{cx - 200 * s},{cy - 150 * s} {cx + 200 * s},{cy - 150 * s} {cx + 250 * s},{cy + 70 * s} '
        f'C{cx + 160 * s},{cy + 10 * s} {cx + 90 * s},{cy + 80 * s} {cx},{cy + 85 * s} C{cx - 90 * s},{cy + 80 * s} {cx - 160 * s},{cy + 10 * s} {cx - 250 * s},{cy + 70 * s} Z" fill="url(#crust2)"/>'
    )
    for i in range(n):
        t = (i - (n - 1) / 2) / ((n - 1) / 2)  # -1..1
        x = cx + t * 175 * s
        y = cy - 15 * s + (t * t) * 55 * s
        size = (1 - 0.55 * abs(t)) * 100 * s
        rx = size * 0.78
        tr = f'rotate({t * 32:.1f} {x:.1f} {y:.1f})'
        g += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx:.1f}" ry="{size:.1f}" fill="url(#crust2)" transform="{tr}"/>'
        g += f'<path d="M{x - rx * 0.95:.1f},{y:.1f} Q{x:.1f},{y + size * 0.25:.1f} {x + rx * 0.95:.1f},{y:.1f}" stroke="#7d3c13" stroke-width="{5 * s:.1f}" fill="none" opacity="0.5" transform="{tr}"/>'
        g += f'<ellipse cx="{x - rx * 0.2:.1f}" cy="{y - size * 0.45:.1f}" rx="{rx * 0.35:.1f}" ry="{size * 0.25:.1f}" fill="#fff1d6" opacity="0.35" transform="{tr}"/>'
    return out + f'<g transform="rotate({rot} {cx} {cy})">{g}</g>'


def cookie(cx, cy, r, seed=1):
    rnd = random.Random(seed)
    pts = []
    for i in range(36):
        a = i / 36 * 2 * math.pi
        rr = r * rnd.uniform(0.93, 1.04)
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts) + " Z"
    out = soft_shadow(cx + 6, cy + r * 0.2, r * 1.1, r * 0.95, 0.22)
    out += f'<path d="{d}" fill="url(#dough)"/>'
    for _ in range(4):  # cracks
        a = rnd.uniform(0, 6.28)
        x0, y0 = cx + r * 0.2 * math.cos(a), cy + r * 0.2 * math.sin(a)
        x1, y1 = cx + r * 0.75 * math.cos(a + 0.3), cy + r * 0.75 * math.sin(a + 0.3)
        out += f'<path d="M{x0:.0f},{y0:.0f} Q{(x0 + x1) / 2 + 10:.0f},{(y0 + y1) / 2 - 10:.0f} {x1:.0f},{y1:.0f}" stroke="#b9702c" stroke-width="{r * 0.03:.1f}" fill="none" opacity="0.6"/>'
    for _ in range(9):  # chocolate chunks
        a = rnd.uniform(0, 6.28)
        rr = rnd.uniform(0, r * 0.75)
        x, y = cx + rr * math.cos(a), cy + rr * math.sin(a)
        k = r * rnd.uniform(0.09, 0.15)
        poly = " ".join(f"{x + k * math.cos(b) * rnd.uniform(0.7, 1.2):.0f},{y + k * math.sin(b) * rnd.uniform(0.7, 1.2):.0f}" for b in [0, 1.3, 2.4, 3.6, 4.9])
        out += f'<polygon points="{poly}" fill="url(#choc)"/>'
    out += speckles(seed + 9, 14, (cx - r * 0.6, cy - r * 0.6, cx + r * 0.6, cy + r * 0.6), ["#ffffff"], 2, 4, 0.8)
    return out


def focaccia(x, y, w, h, seed=3):
    rnd = random.Random(seed)
    out = soft_shadow(x + w / 2, y + h + 10, w * 0.6, 40, 0.3)
    out += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="34" fill="url(#dough)"/>'
    out += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="34" fill="none" stroke="#b0682a" stroke-width="10" opacity="0.6"/>'
    for i in range(7):
        for j in range(5):
            px = x + 60 + i * (w - 120) / 6 + rnd.uniform(-14, 14)
            py = y + 55 + j * (h - 110) / 4 + rnd.uniform(-14, 14)
            out += f'<ellipse cx="{px:.0f}" cy="{py:.0f}" rx="16" ry="12" fill="#c27a33" opacity="0.7"/><ellipse cx="{px - 3:.0f}" cy="{py - 4:.0f}" rx="9" ry="6" fill="#ffe7a6" opacity="0.7"/>'
    for _ in range(9):  # tomatoes
        px, py = rnd.uniform(x + 70, x + w - 70), rnd.uniform(y + 60, y + h - 60)
        out += f'<circle cx="{px:.0f}" cy="{py:.0f}" r="26" fill="#c8361f"/><circle cx="{px:.0f}" cy="{py:.0f}" r="17" fill="#e8583a"/><circle cx="{px - 6:.0f}" cy="{py - 7:.0f}" r="6" fill="#ffd0b8" opacity="0.8"/>'
    for _ in range(6):  # rosemary
        px, py = rnd.uniform(x + 80, x + w - 120), rnd.uniform(y + 60, y + h - 60)
        a = rnd.uniform(-0.6, 0.6)
        ex, ey = px + 90 * math.cos(a), py + 90 * math.sin(a)
        out += f'<line x1="{px:.0f}" y1="{py:.0f}" x2="{ex:.0f}" y2="{ey:.0f}" stroke="#4d6b2e" stroke-width="4"/>'
        for k in range(6):
            t = k / 5
            lx, ly = px + (ex - px) * t, py + (ey - py) * t
            for side in (-1, 1):
                out += f'<line x1="{lx:.0f}" y1="{ly:.0f}" x2="{lx + 14 * math.cos(a + side * 1.1):.0f}" y2="{ly + 14 * math.sin(a + side * 1.1):.0f}" stroke="#5f8a3a" stroke-width="5" stroke-linecap="round"/>'
    out += speckles(seed, 70, (x + 20, y + 20, x + w - 20, y + h - 20), ["#ffffff", "#fff6e0"], 2, 4.5, 0.85)
    return out


def jar(cx, cy, s=1.0, seed=5):
    w, h = 170 * s, 300 * s
    x, y = cx - w, cy - h
    out = soft_shadow(cx, cy + h + 8 * s, w * 1.2, 30 * s, 0.3)
    out += f'<rect x="{x}" y="{y}" width="{2 * w}" height="{2 * h}" rx="{46 * s}" fill="#f8efe0" opacity="0.5"/>'
    level = y + h * 0.75
    out += f'<rect x="{x + 10 * s}" y="{level}" width="{2 * w - 20 * s}" height="{y + 2 * h - level - 10 * s}" rx="{38 * s}" fill="url(#starter)"/>'
    rnd = random.Random(seed)
    for _ in range(40):
        bx, by = rnd.uniform(x + 30 * s, x + 2 * w - 30 * s), rnd.uniform(level + 30 * s, y + 2 * h - 30 * s)
        br = rnd.uniform(4, 13) * s
        out += f'<circle cx="{bx:.0f}" cy="{by:.0f}" r="{br:.1f}" fill="#fffaf0" stroke="#c9a46b" stroke-width="{1.5 * s:.1f}" opacity="0.85"/>'
    out += f'<path d="M{x + 10 * s},{level} Q{cx},{level - 26 * s} {x + 2 * w - 10 * s},{level}" fill="url(#starter)"/>'
    out += f'<rect x="{x}" y="{y}" width="{2 * w}" height="{2 * h}" rx="{46 * s}" fill="url(#glass)" stroke="#ffffff" stroke-width="{5 * s}" stroke-opacity="0.8"/>'
    out += f'<rect x="{x + 26 * s}" y="{y + 40 * s}" width="{18 * s}" height="{2 * h - 90 * s}" rx="{9 * s}" fill="#ffffff" opacity="0.55"/>'
    out += f'<rect x="{x - 14 * s}" y="{y - 34 * s}" width="{2 * w + 28 * s}" height="{60 * s}" rx="{20 * s}" fill="#b8432f"/>'
    for i in range(6):
        out += f'<rect x="{x - 14 * s + i * (2 * w + 28 * s) / 6}" y="{y - 34 * s}" width="{(2 * w + 28 * s) / 12}" height="{60 * s}" fill="#f6e9da" opacity="0.6"/>'
    out += f'<rect x="{x - 4 * s}" y="{y + 20 * s}" width="{2 * w + 8 * s}" height="{12 * s}" rx="{6 * s}" fill="#7a5a3a"/>'
    out += f'<rect x="{x + 40 * s}" y="{y + 2 * h * 0.62}" width="{2 * w - 80 * s}" height="{8 * s}" rx="{4 * s}" fill="#b8432f" opacity="0.85"/>'
    return out


def maple_leaf(cx, cy, s, fill):
    pts = [(0, -100), (14, -62), (48, -78), (38, -30), (92, -46), (78, -14), (100, 0), (54, 24), (62, 48), (14, 34), (8, 62), (-8, 62), (-14, 34), (-62, 48), (-54, 24), (-100, 0), (-78, -14), (-92, -46), (-38, -30), (-48, -78), (-14, -62)]
    p = " ".join(f"{cx + x * s:.1f},{cy + y * s:.1f}" for x, y in pts)
    return f'<polygon points="{p}" fill="{fill}"/>'


def main():
    out = []

    # 1. Country loaf on a board
    b = bg() + linen(860)
    b += soft_shadow(600, 760, 470, 90, 0.35)
    b += '<ellipse cx="600" cy="700" rx="470" ry="200" fill="url(#board)"/>'
    b += "".join(f'<ellipse cx="600" cy="700" rx="{470 - i * 70}" ry="{200 - i * 30}" fill="none" stroke="#8f5a2c" stroke-width="2" opacity="0.25"/>' for i in range(1, 5))
    b += loaf(600, 600, 1.15, seed=11)
    b += grain(1, W, W)
    out.append(save("mc-loaf", svg(W, W, b, DEFS)))

    # 2. Cinnamon buns in a tin
    b = bg("bgrose")
    b += soft_shadow(600, 1000, 520, 60, 0.35)
    b += '<rect x="130" y="210" width="940" height="780" rx="60" fill="#5b5f66"/><rect x="160" y="240" width="880" height="720" rx="44" fill="#3f434a"/>'
    for i, (x, y) in enumerate([(320, 420), (600, 420), (880, 420), (320, 760), (600, 760), (880, 760)]):
        b += bun(x, y, 140, seed=20 + i)
    b += grain(2, W, W)
    out.append(save("mc-buns", svg(W, W, b, DEFS)))

    # 3. Croissants on a plate
    b = bg("bgsage")
    b += soft_shadow(600, 700, 470, 110, 0.3)
    b += '<ellipse cx="600" cy="640" rx="470" ry="300" fill="url(#plate)"/><ellipse cx="600" cy="640" rx="380" ry="235" fill="none" stroke="#e2d2b8" stroke-width="4"/>'
    b += croissant(560, 520, 1.0, -8) + croissant(660, 740, 0.92, 6)
    b += grain(3, W, W)
    out.append(save("mc-croissants", svg(W, W, b, DEFS)))

    # 4. Cookies on parchment
    b = bg()
    b += '<rect x="120" y="140" width="960" height="920" rx="18" fill="#fbf4e7" transform="rotate(-4 600 600)"/>'
    for i, (x, y, r) in enumerate([(380, 400, 170), (790, 360, 150), (560, 760, 190), (900, 780, 130)]):
        b += cookie(x, y, r, seed=40 + i)
    b += grain(4, W, W)
    out.append(save("mc-cookies", svg(W, W, b, DEFS)))

    # 5. Focaccia
    b = bg("bgsage")
    b += '<rect x="110" y="170" width="980" height="860" rx="70" fill="#2f3237"/>'
    b += focaccia(160, 220, 880, 760)
    b += grain(5, W, W)
    out.append(save("mc-focaccia", svg(W, W, b, DEFS)))

    # 6. The weekend box, from above
    b = bg("bgrose")
    b += soft_shadow(600, 1040, 520, 50, 0.35)
    b += '<rect x="110" y="140" width="980" height="900" rx="26" fill="url(#kraft)"/><rect x="150" y="180" width="900" height="820" rx="14" fill="#f7ecda"/>'
    b += '<line x1="600" y1="180" x2="600" y2="1000" stroke="#d9c3a2" stroke-width="10"/><line x1="150" y1="590" x2="1050" y2="590" stroke="#d9c3a2" stroke-width="10"/>'
    b += loaf(375, 400, 0.62, seed=61) + croissant(825, 380, 0.7, -10) + bun(375, 800, 140, seed=62) + cookie(780, 760, 105, seed=63) + cookie(900, 860, 85, seed=64)
    b += '<rect x="560" y="120" width="80" height="940" fill="#b8432f" opacity="0.0"/>'
    b += grain(6, W, W)
    out.append(save("mc-box", svg(W, W, b, DEFS)))

    # 7. Sourdough starter jar (the free guide)
    b = bg()
    b += linen(900)
    b += jar(600, 560, 1.15)
    b += loaf(990, 980, 0.55, seed=71)
    b += grain(7, W, W)
    out.append(save("mc-starter", svg(W, W, b, DEFS)))

    # 8. Profile mark
    a = '<rect width="800" height="800" fill="#b8432f"/>'
    a += '<circle cx="400" cy="400" r="300" fill="#f6e9da"/>'
    a += maple_leaf(400, 330, 1.25, "#b8432f")
    a += '<path d="M220,560 C220,430 580,430 580,560 C560,600 240,600 220,560 Z" fill="#c9793a"/>'
    a += '<path d="M280,520 C330,470 470,470 520,520" stroke="#f6e9da" stroke-width="16" fill="none" stroke-linecap="round"/>'
    out.append(save("mc-avatar", svg(800, 800, a, DEFS)))

    # 9. Wide table scene for the top of the page
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="url(#bg)"/>'
    b += f'<rect x="0" y="560" width="{WW}" height="340" fill="#c08048"/><rect x="0" y="560" width="{WW}" height="20" fill="#9a5f30" opacity="0.6"/>'
    b += "".join(f'<line x1="0" y1="{620 + i * 70}" x2="{WW}" y2="{625 + i * 70}" stroke="#8f5a2c" stroke-width="3" opacity="0.25"/>' for i in range(4))
    b += jar(280, 470, 0.72, seed=91)
    b += loaf(720, 640, 1.0, seed=92)
    b += '<ellipse cx="1240" cy="720" rx="300" ry="120" fill="url(#plate)"/>'
    b += bun(1150, 690, 95, seed=93) + bun(1340, 700, 90, seed=94)
    b += grain(9, WW, HH, 2400)
    out.append(save("mc-table", svg(WW, HH, b, DEFS)))

    for p in out:
        print(p)


if __name__ == "__main__":
    main()
