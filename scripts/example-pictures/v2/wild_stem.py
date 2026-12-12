"""
Pictures for the Wild Stem example (a made-up florist in Melbourne): the
shop front, a wrapped bouquet, a vase arrangement, a flower crate, a
workshop table and the mark. Shapes only, no words.

    python3 wild_stem.py   ->  out/ws-*.jpg
"""

import math
import random

from draw import SHADOW_DEF, grain, lin, rad, save, soft_shadow, svg

GREEN, LEAF, BLUSH, ROSE, BUTTER, CREAM, INK = "#2f5d43", "#6f9d6a", "#f7c6c0", "#e0566f", "#f6d36b", "#fbf5ec", "#1d2b22"
BG1 = rad("bg1", [(0, "#fffaf5"), (0.7, "#fbe6df"), (1, "#f4cdc2")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#f6fbf2"), (0.7, "#e0efd6"), (1, "#c3deb4")], cx=0.5, cy=0.3, r=0.9)
BG3 = rad("bg3", [(0, "#fffbea"), (0.7, "#fbefc0"), (1, "#f2dc8c")], cx=0.5, cy=0.3, r=0.9)
DEFS = "".join([SHADOW_DEF, BG1, BG2, BG3])
W = 1200


def bloom(cx, cy, r, c, kind=0):
    if kind == 0:  # rose-like
        b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{c}"/>'
        for i in range(3):
            rr = r * (0.75 - i * 0.22)
            b += f'<path d="M{cx - rr:.0f},{cy:.0f} a{rr:.0f},{rr:.0f} 0 0 1 {rr * 2:.0f},0" stroke="#ffffff" stroke-width="{max(2, r * 0.08):.0f}" fill="none" opacity="0.45" transform="rotate({i * 70} {cx} {cy})"/>'
        return b
    if kind == 1:  # daisy
        b = "".join(f'<ellipse cx="{cx}" cy="{cy - r * 0.6:.0f}" rx="{r * 0.22:.0f}" ry="{r * 0.5:.0f}" fill="{c}" transform="rotate({i * 30} {cx} {cy})"/>' for i in range(12))
        return b + f'<circle cx="{cx}" cy="{cy}" r="{r * 0.3:.0f}" fill="{BUTTER}"/>'
    # round cluster
    rnd = random.Random(cx * 7 + cy)
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{c}"/>'
    for _ in range(14):
        a, d = rnd.uniform(0, 6.28), rnd.uniform(0, r * 0.8)
        b += f'<circle cx="{cx + d * math.cos(a):.0f}" cy="{cy + d * math.sin(a):.0f}" r="{r * 0.14:.0f}" fill="#ffffff" opacity="0.35"/>'
    return b


def leaf(x, y, l, a, c=LEAF):
    return f'<path d="M{x},{y} q{l * 0.5},{-l * 0.35} {l},0 q{-l * 0.5},{l * 0.35} {-l},0 z" fill="{c}" transform="rotate({a} {x} {y})"/>'


def bunch(cx, cy, s, seed):
    rnd = random.Random(seed)
    b = ""
    for i in range(9):
        a = math.radians(-160 + i * 17.5)
        x, y = cx + 220 * s * math.cos(a), cy + 200 * s * math.sin(a) - 40 * s
        b += f'<path d="M{cx},{cy + 160 * s:.0f} Q{(cx + x) / 2:.0f},{cy:.0f} {x:.0f},{y:.0f}" stroke="{GREEN}" stroke-width="{8 * s:.0f}" fill="none"/>'
        b += leaf(x - 30 * s, y + 70 * s, 90 * s, rnd.choice([-40, 20, 200]))
    for i in range(9):
        a = math.radians(-160 + i * 17.5)
        x, y = cx + 220 * s * math.cos(a), cy + 200 * s * math.sin(a) - 40 * s
        b += bloom(x, y, rnd.uniform(48, 70) * s, rnd.choice([ROSE, BLUSH, "#ffffff", BUTTER, "#c084fc"]), rnd.choice([0, 1, 2]))
    return b


def mark(cx, cy, r):
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{GREEN}"/>'
    b += f'<path d="M{cx},{cy + r * 0.6} C{cx - r * 0.05},{cy + r * 0.1} {cx + r * 0.1},{cy - r * 0.2} {cx},{cy - r * 0.35}" stroke="{CREAM}" stroke-width="{r * 0.07:.0f}" fill="none"/>'
    b += leaf(cx, cy + r * 0.2, r * 0.4, -30, LEAF) + leaf(cx, cy + r * 0.05, r * 0.35, 200, LEAF)
    b += bloom(cx, cy - r * 0.4, r * 0.26, BLUSH, 1)
    return b


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="#dbe9e4"/><rect x="200" y="120" width="1200" height="620" fill="{GREEN}"/>'
    b += f'<rect x="200" y="120" width="1200" height="110" fill="{INK}"/>'
    b += "".join(f'<path d="M{200 + i * 100},230 h100 v60 q-50,30 -100,0 z" fill="{CREAM if i % 2 else BLUSH}"/>' for i in range(12))
    b += f'<rect x="270" y="340" width="520" height="360" rx="10" fill="#cfe5dc"/><rect x="900" y="340" width="190" height="400" rx="10" fill="#cfe5dc"/><circle cx="1060" cy="540" r="10" fill="{BUTTER}"/>'
    b += bunch(530, 520, 0.9, 1) + f'<path d="M440,640 h180 l-30,70 h-120 z" fill="{BLUSH}"/>'
    b += f'<rect x="0" y="740" width="{WW}" height="160" fill="#b9b2a6"/>'
    for i, x in enumerate([1150, 1290]):
        b += f'<rect x="{x - 70}" y="660" width="140" height="100" rx="12" fill="#a9744f"/>' + bunch(x, 600, 0.5, i + 3)
    b += f'<rect x="220" y="700" width="560" height="60" rx="10" fill="#a9744f"/>'
    for i in range(5):
        b += f'<rect x="{240 + i * 108}" y="640" width="70" height="70" rx="10" fill="#d9c5ad"/>' + bloom(275 + i * 108, 630, 34, [ROSE, BUTTER, BLUSH, "#ffffff", "#c084fc"][i], i % 3)
    b += grain(1, WW, HH, 2600, "#000", 0.05)
    out.append(save("ws-shop", svg(WW, HH, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 1080, 240, 30, 0.3)
    b += bunch(600, 470, 1.6, 2)
    b += f'<path d="M380,620 L820,620 L660,1080 L540,1080 z" fill="#e9dcc6"/><path d="M380,620 L600,700 L820,620 L700,1080 L500,1080 z" fill="#d8c6a8" opacity="0.6"/>'
    b += f'<path d="M520,830 q80,40 160,0 l-20,40 q-60,30 -120,0 z" fill="{ROSE}"/>'
    out.append(save("ws-bouquet", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + soft_shadow(600, 1060, 260, 30, 0.35)
    b += bunch(600, 420, 1.45, 5) + f'<path d="M440,640 q-40,200 20,410 h280 q60,-210 20,-410 z" fill="#ffffff" opacity="0.92"/><path d="M460,700 q140,40 280,0" stroke="#d6e6dd" stroke-width="10" fill="none"/>'
    out.append(save("ws-vase", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/>' + soft_shadow(600, 1020, 460, 40, 0.35)
    rnd = random.Random(9)
    for r in range(3):
        for c in range(4):
            b += bloom(260 + c * 230 + rnd.uniform(-20, 20), 400 + r * 170 + rnd.uniform(-15, 15), rnd.uniform(80, 105), rnd.choice([ROSE, BLUSH, "#ffffff", BUTTER, "#c084fc"]), rnd.choice([0, 1, 2]))
    b += f'<rect x="130" y="700" width="940" height="300" rx="16" fill="#b98457"/>' + "".join(f'<rect x="130" y="{730 + i * 90}" width="940" height="18" fill="#9b6c45"/>' for i in range(3))
    out.append(save("ws-crate", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="#a9744f"/>' + "".join(f'<rect x="0" y="{i * 150}" width="{W}" height="6" fill="#8a5c3c" opacity="0.6"/>' for i in range(9))
    b += f'<path d="M140,250 L520,150" stroke="{GREEN}" stroke-width="12"/>' + bloom(540, 140, 70, ROSE) + leaf(260, 220, 120, -60) + leaf(380, 190, 110, 120)
    b += f'<path d="M700,920 L1060,700" stroke="{GREEN}" stroke-width="12"/>' + bloom(1080, 690, 80, "#ffffff", 1)
    b += f'<g transform="rotate(-25 400 760)"><rect x="300" y="700" width="220" height="30" rx="12" fill="#c0c7cc"/><rect x="200" y="690" width="120" height="50" rx="18" fill="{ROSE}"/></g>'
    b += f'<circle cx="860" cy="330" r="130" fill="none" stroke="{BUTTER}" stroke-width="22"/>' + "".join(leaf(180 + i * 70, 820 + (i % 2) * 40, 70, i * 40) for i in range(6))
    b += grain(2, W, W, 1600, "#000", 0.05)
    out.append(save("ws-table", svg(W, W, b, DEFS)))

    a = f'<rect width="800" height="800" fill="{CREAM}"/>' + mark(400, 400, 300)
    out.append(save("ws-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
