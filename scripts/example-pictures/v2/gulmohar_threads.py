"""
Pictures for the Gulmohar Threads example (a made-up festive wear label in
Jaipur): block-print kurta set, bandhani dupatta, gota lehenga, mirror-work
jacket, kids' kurta, folded sarees, a shop scene and the flower mark.

    python3 gulmohar_threads.py   ->  out/gt-*.jpg
"""

import math
import random

from draw import SHADOW_DEF, grain, lin, rad, save, soft_shadow, svg

BG1 = rad("bg1", [(0, "#fff6ec"), (0.7, "#fbe3cc"), (1, "#f3c9a6")], cx=0.5, cy=0.3, r=0.85)
BG2 = rad("bg2", [(0, "#fdeef2"), (0.7, "#f7d3de"), (1, "#eab0c3")], cx=0.5, cy=0.3, r=0.85)
BG3 = rad("bg3", [(0, "#f3f6ec"), (0.7, "#e3ead2"), (1, "#c9d6b0")], cx=0.5, cy=0.3, r=0.85)
BG4 = rad("bg4", [(0, "#fff8e3"), (0.7, "#fbe8b4"), (1, "#f1cf7f")], cx=0.5, cy=0.3, r=0.85)
FOLD = lin("fold", [(0, "#000000", 0.0), (0.5, "#000000", 0.12), (1, "#000000", 0.0)], x2=1, y2=0)
SHINE = lin("shine", [(0, "#ffffff", 0.25), (1, "#ffffff", 0)])
WALL = lin("wall", [(0, "#f7e6d3"), (1, "#efd2b4")])
DEFS = "".join([SHADOW_DEF, BG1, BG2, BG3, BG4, FOLD, SHINE, WALL])
W = 1200


def motif(x, y, r, c1, c2):
    petals = "".join(
        f'<ellipse cx="{x + r * 0.55 * math.cos(math.radians(a)):.1f}" cy="{y + r * 0.55 * math.sin(math.radians(a)):.1f}" rx="{r * 0.4:.1f}" ry="{r * 0.22:.1f}" fill="{c1}" transform="rotate({a} {x + r * 0.55 * math.cos(math.radians(a)):.1f} {y + r * 0.55 * math.sin(math.radians(a)):.1f})"/>'
        for a in range(0, 360, 60)
    )
    return petals + f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r * 0.22:.1f}" fill="{c2}"/>'


def pattern_fill(id_, box, step, fn):
    x0, y0, x1, y1 = box
    out = []
    row = 0
    y = y0
    while y < y1 + step:
        x = x0 + (step / 2 if row % 2 else 0)
        while x < x1 + step:
            out.append(fn(x, y))
            x += step
        y += step * 0.8
        row += 1
    return f'<g clip-path="url(#{id_})">{"".join(out)}</g>'


def hanger(cx, top):
    return (
        f'<path d="M{cx},{top} q0,-40 26,-46 q26,-6 26,-30 q0,-26 -26,-26 q-22,0 -26,22" stroke="#8a6a3c" stroke-width="10" fill="none" stroke-linecap="round"/>'
        f'<path d="M{cx - 230},{top + 70} L{cx},{top} L{cx + 230},{top + 70}" stroke="#8a6a3c" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    )


def kurta(cx, top, s, base, m1, m2, cid, border="#f2b632", kid=False):
    w = 210 * s
    L = (560 if not kid else 420) * s
    d = (
        f"M{cx - 60 * s},{top} L{cx - w},{top + 40 * s} L{cx - w - 120 * s},{top + 300 * s} L{cx - w - 50 * s},{top + 330 * s} L{cx - w + 10 * s},{top + 160 * s} "
        f"L{cx - w + 20 * s},{top + L} L{cx + w - 20 * s},{top + L} L{cx + w - 10 * s},{top + 160 * s} L{cx + w + 50 * s},{top + 330 * s} "
        f"L{cx + w + 120 * s},{top + 300 * s} L{cx + w},{top + 40 * s} L{cx + 60 * s},{top} Q{cx},{top + 60 * s} {cx - 60 * s},{top} Z"
    )
    out = f'<clipPath id="{cid}"><path d="{d}"/></clipPath>'
    out += soft_shadow(cx, top + L + 20 * s, w * 1.1, 26 * s, 0.25)
    out += f'<path d="{d}" fill="{base}"/>'
    out += pattern_fill(cid, (cx - w - 130 * s, top, cx + w + 130 * s, top + L), 64 * s, lambda x, y: motif(x, y, 22 * s, m1, m2))
    out += f'<rect x="{cx - w + 20 * s}" y="{top + L - 36 * s}" width="{2 * w - 40 * s}" height="{36 * s}" fill="{border}"/>'
    out += f'<path d="M{cx},{top + 40 * s} L{cx},{top + 200 * s}" stroke="{border}" stroke-width="{10 * s}"/>'
    for i in range(4):
        out += f'<circle cx="{cx + 14 * s}" cy="{top + (70 + i * 38) * s}" r="{6 * s}" fill="#fff4dc"/>'
    out += f'<path d="{d}" fill="url(#fold)" opacity="0.8"/>'
    return out


def dupatta(cx, cy, s, base, dot):
    d = (
        f"M{cx - 380 * s},{cy - 300 * s} C{cx - 120 * s},{cy - 380 * s} {cx + 160 * s},{cy - 200 * s} {cx + 380 * s},{cy - 300 * s} "
        f"L{cx + 330 * s},{cy + 320 * s} C{cx + 120 * s},{cy + 220 * s} {cx - 140 * s},{cy + 380 * s} {cx - 340 * s},{cy + 300 * s} Z"
    )
    out = '<clipPath id="dup"><path d="' + d + '"/></clipPath>'
    out += soft_shadow(cx, cy + 360 * s, 380 * s, 40 * s, 0.25)
    out += f'<path d="{d}" fill="{base}"/>'
    rnd = random.Random(4)
    dots = ""
    for i in range(26):
        for j in range(22):
            x = cx - 400 * s + i * 32 * s + (16 * s if j % 2 else 0)
            y = cy - 380 * s + j * 34 * s
            dots += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{5 * s:.1f}" fill="{dot}" opacity="{rnd.uniform(0.75, 1):.2f}"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{2 * s:.1f}" fill="{base}"/>'
    out += f'<g clip-path="url(#dup)">{dots}</g>'
    for k in range(4):
        out += f'<path d="M{cx - 360 * s + k * 200 * s},{cy - 320 * s} C{cx - 300 * s + k * 200 * s},{cy} {cx - 380 * s + k * 200 * s},{cy + 100 * s} {cx - 330 * s + k * 200 * s},{cy + 330 * s}" stroke="#000" stroke-opacity="0.08" stroke-width="{30 * s}" fill="none" clip-path="url(#dup)"/>'
    for k in range(18):
        x = cx - 330 * s + k * 38 * s
        out += f'<line x1="{x:.0f}" y1="{cy + 300 * s + math.sin(k) * 10 * s:.0f}" x2="{x:.0f}" y2="{cy + 350 * s + math.sin(k) * 10 * s:.0f}" stroke="#f2b632" stroke-width="{5 * s}"/>'
    return out


def lehenga(cx, top, s, base, gota="#f2c14e"):
    bw = 150 * s
    d = f"M{cx - bw},{top} L{cx + bw},{top} L{cx + 420 * s},{top + 720 * s} Q{cx},{top + 780 * s} {cx - 420 * s},{top + 720 * s} Z"
    out = '<clipPath id="leh"><path d="' + d + '"/></clipPath>'
    out += soft_shadow(cx, top + 760 * s, 440 * s, 40 * s, 0.28)
    out += f'<path d="{d}" fill="{base}"/>'
    for k in range(-5, 6):
        out += f'<path d="M{cx + k * 28 * s},{top} L{cx + k * 80 * s},{top + 760 * s}" stroke="#000" stroke-opacity="{0.06 if k % 2 else 0.12}" stroke-width="{24 * s}" clip-path="url(#leh)"/>'
    for i, yy in enumerate([620, 680]):
        out += f'<path d="M{cx - 400 * s},{top + yy * s} Q{cx},{top + (yy + 60) * s} {cx + 400 * s},{top + yy * s}" stroke="{gota}" stroke-width="{(22 if i else 12) * s}" fill="none" clip-path="url(#leh)"/>'
    rnd = random.Random(9)
    for _ in range(70):
        x, y = rnd.uniform(cx - 350 * s, cx + 350 * s), rnd.uniform(top + 80 * s, top + 560 * s)
        out += f'<g clip-path="url(#leh)">{motif(x, y, 12 * s, gota, "#ffffff")}</g>'
    out += f'<rect x="{cx - bw - 10 * s}" y="{top - 30 * s}" width="{2 * bw + 20 * s}" height="{50 * s}" rx="{12 * s}" fill="{gota}"/>'
    return out


def jacket(cx, top, s, base):
    d = (
        f"M{cx - 70 * s},{top} L{cx - 240 * s},{top + 40 * s} L{cx - 260 * s},{top + 470 * s} L{cx - 20 * s},{top + 500 * s} L{cx - 20 * s},{top + 150 * s} Z "
        f"M{cx + 70 * s},{top} L{cx + 240 * s},{top + 40 * s} L{cx + 260 * s},{top + 470 * s} L{cx + 20 * s},{top + 500 * s} L{cx + 20 * s},{top + 150 * s} Z"
    )
    out = soft_shadow(cx, top + 520 * s, 280 * s, 30 * s, 0.25)
    out += f'<clipPath id="jk"><path d="{d}"/></clipPath><path d="{d}" fill="{base}"/>'
    m = ""
    for i in range(7):
        for j in range(9):
            x = cx - 250 * s + i * 82 * s
            y = top + 60 * s + j * 52 * s + (26 * s if i % 2 else 0)
            m += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{14 * s:.1f}" fill="none" stroke="#f2b632" stroke-width="{5 * s:.1f}"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{8 * s:.1f}" fill="#e8f0f6"/><circle cx="{x - 3 * s:.0f}" cy="{y - 3 * s:.0f}" r="{3 * s:.1f}" fill="#ffffff"/>'
    out += f'<g clip-path="url(#jk)">{m}</g>'
    out += f'<path d="{d}" fill="none" stroke="#f2b632" stroke-width="{10 * s}"/>'
    return out


def saree_stack(cx, cy, s):
    cols = [("#8c1d4f", "#f2b632"), ("#1f6f6b", "#f6d38a"), ("#e0703a", "#7a1f3d"), ("#f4d9a0", "#8c1d4f")]
    out = soft_shadow(cx, cy + 260 * s, 420 * s, 40 * s, 0.3)
    for i, (c, b) in enumerate(cols):
        y = cy + 160 * s - i * 110 * s
        x = cx + (i % 2) * 20 * s - 10 * s
        out += f'<rect x="{x - 360 * s}" y="{y}" width="{720 * s}" height="{100 * s}" rx="{22 * s}" fill="{c}"/>'
        out += f'<rect x="{x - 360 * s}" y="{y + 68 * s}" width="{720 * s}" height="{20 * s}" fill="{b}"/>'
        for k in range(14):
            out += f'<path d="M{x - 340 * s + k * 50 * s},{y + 78 * s} l{10 * s},{-10 * s} l{10 * s},{10 * s}" stroke="{c}" stroke-width="{4 * s}" fill="none"/>'
        out += f'<rect x="{x - 360 * s}" y="{y}" width="{720 * s}" height="{24 * s}" rx="{12 * s}" fill="#ffffff" opacity="0.15"/>'
    return out


def marigold_string(x0, y0, x1, sag, n, seed=1):
    rnd = random.Random(seed)
    out = f'<path d="M{x0},{y0} Q{(x0 + x1) / 2},{y0 + sag} {x1},{y0}" stroke="#6b8f3a" stroke-width="4" fill="none"/>'
    for i in range(n + 1):
        t = i / n
        x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * (x0 + x1) / 2 + t * t * x1
        y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * (y0 + sag) + t * t * y0
        c = rnd.choice(["#f59e0b", "#f97316", "#fbbf24"])
        out += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="16" fill="{c}"/><circle cx="{x - 4:.0f}" cy="{y - 4:.0f}" r="6" fill="#fde68a" opacity="0.7"/>'
    return out


def flower(cx, cy, r, petal="#e2453c", centre="#f2b632"):
    out = ""
    for a in range(0, 360, 72):
        x = cx + r * 0.55 * math.cos(math.radians(a - 90))
        y = cy + r * 0.55 * math.sin(math.radians(a - 90))
        out += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r * 0.42:.1f}" ry="{r * 0.55:.1f}" fill="{petal}" transform="rotate({a} {x:.1f} {y:.1f})"/>'
    for a in range(0, 360, 30):
        x = cx + r * 0.32 * math.cos(math.radians(a))
        y = cy + r * 0.32 * math.sin(math.radians(a))
        out += f'<line x1="{cx}" y1="{cy}" x2="{x:.1f}" y2="{y:.1f}" stroke="{centre}" stroke-width="{r * 0.04:.1f}"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{r * 0.05:.1f}" fill="{centre}"/>'
    return out + f'<circle cx="{cx}" cy="{cy}" r="{r * 0.12}" fill="{centre}"/>'


def main():
    out = []
    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + hanger(600, 230) + kurta(600, 240, 1.25, "#f7efe2", "#c0392b", "#1f4e79", "k1") + grain(1, W, W)
    out.append(save("gt-kurta", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + dupatta(600, 600, 1.15, "#8c1d4f", "#ffd9e6") + grain(2, W, W)
    out.append(save("gt-dupatta", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg4)"/>' + lehenga(600, 260, 1.05, "#b0123f") + grain(3, W, W)
    out.append(save("gt-lehenga", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/>' + hanger(600, 260) + jacket(600, 300, 1.4, "#1f4e4a") + grain(4, W, W)
    out.append(save("gt-jacket", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg4)"/>' + hanger(600, 300) + kurta(600, 310, 1.2, "#f2b632", "#b0123f", "#ffffff", "k2", border="#b0123f", kid=True) + grain(5, W, W)
    out.append(save("gt-kids", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + saree_stack(600, 560, 1.2) + grain(6, W, W)
    out.append(save("gt-sarees", svg(W, W, b, DEFS)))

    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="url(#wall)"/>'
    b += f'<path d="M560,900 L560,330 Q800,90 1040,330 L1040,900 Z" fill="#b0123f" opacity="0.12"/>'
    b += marigold_string(-20, 40, 1620, 160, 40, 1) + marigold_string(-20, 90, 1620, 120, 36, 2)
    b += '<rect x="120" y="230" width="1360" height="16" rx="8" fill="#8a6a3c"/>'
    for i, (base, m1, m2) in enumerate([("#f7efe2", "#c0392b", "#1f4e79"), ("#1f4e4a", "#f2b632", "#ffffff"), ("#b0123f", "#f2c14e", "#ffffff"), ("#f2b632", "#b0123f", "#ffffff")]):
        x = 300 + i * 330
        b += f'<line x1="{x}" y1="238" x2="{x}" y2="262" stroke="#8a6a3c" stroke-width="8"/>'
        b += f'<g transform="translate({x} 262) scale(0.62) translate({-x} -262)">' + kurta(x, 262, 1.0, base, m1, m2, f"h{i}", border=("#b0123f" if i == 3 else "#f2b632")) + "</g>"
    b += f'<rect x="0" y="740" width="{WW}" height="160" fill="#c9a27a"/>'
    b += '<g transform="translate(1180 640) scale(0.42) translate(-600 -560)">' + saree_stack(600, 560, 1.0) + "</g>"
    b += grain(7, WW, HH, 2400)
    out.append(save("gt-shop", svg(WW, HH, b, DEFS)))

    a = '<rect width="800" height="800" fill="#8c1d4f"/><circle cx="400" cy="400" r="300" fill="#fff6ec"/>' + flower(400, 400, 220)
    out.append(save("gt-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
