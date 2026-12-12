"""
Pictures for the Confetti Lane example (a made-up party planner in Lagos):
a party set up under lights, a balloon arch, a dessert table, a tablescape,
a planning board, gift boxes and the mark. Shapes only, no words.

    python3 confetti_lane.py   ->  out/cl-*.jpg
"""

import random

from draw import SHADOW_DEF, grain, rad, save, soft_shadow, svg

GOLD, CORAL, TEAL, PLUM, CREAM, GREEN, PINK = "#f2b632", "#f26a4b", "#1fa59a", "#5a2a6e", "#fff6e8", "#3f8f4e", "#f7a8c4"
BG1 = rad("bg1", [(0, "#7a3d90"), (0.7, "#4b2160"), (1, "#2c1239")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#fff7ea"), (0.7, "#fde3c4"), (1, "#f7c58e")], cx=0.5, cy=0.3, r=0.9)
BG3 = rad("bg3", [(0, "#eefaf8"), (0.7, "#cdeee9"), (1, "#97d8ce")], cx=0.5, cy=0.3, r=0.9)
DEFS = "".join([SHADOW_DEF, BG1, BG2, BG3])
W = 1200


def confetti(seed, n, w, h, y0=0, y1=None):
    r = random.Random(seed)
    y1 = y1 or h
    b = ""
    for _ in range(n):
        x, y = r.uniform(0, w), r.uniform(y0, y1)
        c = r.choice([GOLD, CORAL, TEAL, PINK, "#ffffff"])
        if r.random() < 0.5:
            b += f'<rect x="{x:.0f}" y="{y:.0f}" width="16" height="7" rx="3" fill="{c}" transform="rotate({r.uniform(0, 180):.0f} {x:.0f} {y:.0f})"/>'
        else:
            b += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r.uniform(4, 8):.0f}" fill="{c}"/>'
    return b


def balloon(cx, cy, r, c):
    return (
        f'<path d="M{cx},{cy + r * 1.15} q{-r * 0.2},{r * 0.5} {r * 0.1},{r * 1.2}" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.6"/>'
        f'<ellipse cx="{cx}" cy="{cy}" rx="{r}" ry="{r * 1.15:.0f}" fill="{c}"/>'
        f'<path d="M{cx - 10},{cy + r * 1.2} h20 l-10,-16 z" fill="{c}"/>'
        f'<ellipse cx="{cx - r * 0.35}" cy="{cy - r * 0.45}" rx="{r * 0.18:.0f}" ry="{r * 0.28:.0f}" fill="#ffffff" opacity="0.45"/>'
    )


def lights(w, y, n, sag):
    b = f'<path d="M0,{y} Q{w / 2},{y + sag} {w},{y}" stroke="#2b1a33" stroke-width="4" fill="none"/>'
    for i in range(1, n):
        t = i / n
        x = w * t
        yy = (1 - t) ** 2 * y + 2 * (1 - t) * t * (y + sag) + t * t * y
        b += f'<circle cx="{x:.0f}" cy="{yy + 18:.0f}" r="22" fill="{GOLD}" opacity="0.35"/><circle cx="{x:.0f}" cy="{yy + 18:.0f}" r="11" fill="#ffe9a8"/>'
    return b


def cake(cx, base, s):
    b = soft_shadow(cx, base + 10, 200 * s, 18 * s, 0.25)
    b += f'<rect x="{cx - 50 * s}" y="{base - 30 * s}" width="{100 * s}" height="{30 * s}" fill="#d6c3a5"/><rect x="{cx - 160 * s}" y="{base - 40 * s}" width="{320 * s}" height="14" rx="7" fill="#ffffff"/>'
    for i, (w, h, c) in enumerate([(280, 120, CREAM), (210, 110, PINK), (140, 100, CREAM)]):
        y = base - 40 * s - sum(hh for _, hh, _ in [(280, 120, 0), (210, 110, 0), (140, 100, 0)][: i + 1]) * s
        b += f'<rect x="{cx - w / 2 * s}" y="{y}" width="{w * s}" height="{h * s}" rx="{14 * s}" fill="{c}"/>'
        b += f'<path d="M{cx - w / 2 * s},{y + 18 * s} ' + "".join(f'q{w / 12 * s},{24 * s} {w / 6 * s},0 ' for _ in range(6)) + f'" stroke="{GOLD}" stroke-width="{7 * s:.0f}" fill="none"/>'
    top = base - 40 * s - 330 * s
    b += f'<rect x="{cx - 5 * s}" y="{top - 60 * s}" width="{10 * s}" height="{60 * s}" fill="{CORAL}"/><path d="M{cx},{top - 60 * s} q{-14 * s},{-24 * s} 0,{-48 * s} q{14 * s},{24 * s} 0,{48 * s} z" fill="{GOLD}"/>'
    return b


def gift(x, base, w, h, c, rib):
    return (
        f'<rect x="{x}" y="{base - h}" width="{w}" height="{h}" rx="8" fill="{c}"/><rect x="{x - 10}" y="{base - h - 30}" width="{w + 20}" height="40" rx="8" fill="{c}"/>'
        f'<rect x="{x + w / 2 - 14}" y="{base - h - 30}" width="28" height="{h + 30}" fill="{rib}"/>'
        f'<path d="M{x + w / 2},{base - h - 30} q-70,-70 -80,-10 q10,30 80,10 z M{x + w / 2},{base - h - 30} q70,-70 80,-10 q-10,30 -80,10 z" fill="{rib}"/>'
    )


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="url(#bg1)"/>' + lights(WW, 70, 14, 120) + lights(WW, 190, 12, 90)
    b += "".join(balloon(x, y, r, c) for x, y, r, c in [(180, 470, 70, GOLD), (290, 400, 60, CORAL), (120, 360, 55, TEAL), (1430, 460, 70, CORAL), (1320, 390, 58, GOLD), (1490, 350, 52, PINK)])
    b += f'<rect x="0" y="690" width="{WW}" height="210" fill="#2c1239"/><path d="M360,640 H1240 L1280,700 H320 z" fill="{CREAM}"/><rect x="330" y="700" width="940" height="200" fill="#f0e2c8"/>'
    b += "".join(f'<path d="M{330 + i * 94},700 q47,60 94,0" fill="{[GOLD, TEAL, CORAL][i % 3]}"/>' for i in range(10))
    b += cake(800, 640, 0.9)
    b += "".join(f'<rect x="{x}" y="560" width="70" height="80" rx="10" fill="#ffffff" opacity="0.9"/><path d="M{x + 5},560 q30,-40 60,0" fill="{PINK}"/>' for x in (450, 1080))
    b += confetti(3, 140, WW, HH, 0, 640) + grain(1, WW, HH, 2600, "#000", 0.04)
    out.append(save("cl-party", svg(WW, HH, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>'
    r = random.Random(7)
    import math
    for i in range(34):
        a = math.pi * (i / 33)
        cx = 600 - 420 * math.cos(a) + r.uniform(-20, 20)
        cy = 1000 - 620 * math.sin(a) + r.uniform(-20, 20)
        b += balloon(cx, cy, r.choice([58, 70, 80]), r.choice([GOLD, CORAL, TEAL, PINK, CREAM]))
    b += f'<rect x="0" y="1060" width="{W}" height="140" fill="#e8c59a"/>'
    out.append(save("cl-arch", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/>' + f'<rect x="80" y="760" width="1040" height="40" rx="14" fill="{PLUM}"/><rect x="110" y="800" width="980" height="300" fill="#e8dcf0"/>'
    b += cake(600, 760, 1.2)
    for x in (220, 980):
        b += f'<rect x="{x - 70}" y="740" width="140" height="20" rx="8" fill="#ffffff"/><rect x="{x - 8}" y="640" width="16" height="100" fill="#ffffff"/>'
        b += "".join(f'<circle cx="{x - 45 + j * 30}" cy="{620 - (j % 2) * 20}" r="20" fill="{[PINK, GOLD, CORAL, TEAL][j]}"/>' for j in range(4))
    b += confetti(11, 60, W, W, 0, 500)
    out.append(save("cl-desserts", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="{CREAM}"/>' + f'<rect x="0" y="0" width="{W}" height="{W}" fill="{TEAL}" opacity="0.12"/>'
    b += f'<rect x="100" y="420" width="1000" height="360" rx="40" fill="#ffffff"/>'
    for i, x in enumerate([250, 600, 950]):
        b += soft_shadow(x, 640, 120, 12, 0.2) + f'<circle cx="{x}" cy="600" r="120" fill="{CREAM}" stroke="{GOLD}" stroke-width="10"/><circle cx="{x}" cy="600" r="80" fill="{[CORAL, TEAL, PINK][i]}" opacity="0.8"/>'
        b += f'<rect x="{x - 150}" y="560" width="10" height="100" rx="5" fill="{GOLD}"/><rect x="{x + 140}" y="560" width="10" height="100" rx="5" fill="{GOLD}"/>'
    b += "".join(f'<path d="M{x},420 q20,-90 0,-180" stroke="{GREEN}" stroke-width="10" fill="none"/><circle cx="{x}" cy="230" r="40" fill="{CORAL}"/><circle cx="{x + 40}" cy="270" r="30" fill="{PINK}"/>' for x in (420, 780))
    out.append(save("cl-table", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + soft_shadow(600, 1020, 450, 40, 0.3)
    b += f'<rect x="130" y="150" width="940" height="860" rx="24" fill="#c99b6a"/><rect x="160" y="180" width="880" height="800" rx="14" fill="#e9cfa9"/>'
    cards = [(220, 230, 280, 200, CORAL), (540, 220, 220, 300, "#ffffff"), (800, 250, 190, 190, TEAL), (220, 480, 240, 240, GOLD), (500, 560, 300, 200, PINK), (840, 480, 160, 300, "#ffffff"), (300, 760, 400, 160, "#ffffff"), (760, 800, 220, 140, PLUM)]
    for i, (x, y, w, h, c) in enumerate(cards):
        b += f'<g transform="rotate({[-4, 3, -2, 5, -3, 2, -1, 4][i]} {x + w / 2} {y + h / 2})"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="{c}"/><circle cx="{x + w / 2}" cy="{y + 14}" r="12" fill="#d94a3c"/></g>'
    out.append(save("cl-board", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 1000, 460, 40, 0.4)
    b += gift(170, 990, 380, 380, CORAL, GOLD) + gift(620, 990, 420, 300, TEAL, CREAM) + gift(470, 600, 260, 240, GOLD, CORAL)
    b += confetti(5, 90, W, W, 0, 360)
    out.append(save("cl-gifts", svg(W, W, b, DEFS)))

    a = f'<rect width="800" height="800" fill="{PLUM}"/><circle cx="400" cy="400" r="300" fill="{CREAM}"/>'
    a += balloon(330, 360, 110, CORAL) + balloon(480, 330, 95, GOLD) + balloon(410, 450, 80, TEAL)
    a += confetti(9, 40, 800, 800, 120, 680).replace('fill="#ffffff"', f'fill="{PINK}"')
    out.append(save("cl-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
