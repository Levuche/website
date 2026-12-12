"""
Pictures for the Ivory & Ash example (a made-up wedding planner in Cape
Town): an outdoor ceremony by the mountain, a long table, rings, a
planning flat lay, an invitation suite, a cake and the mark. Shapes only,
no words.

    python3 ivory_ash.py   ->  out/ia-*.jpg
"""

import math
import random

from draw import SHADOW_DEF, grain, lin, rad, save, soft_shadow, svg

IVORY, ASH, CHAR, SAGE, GOLD, BLUSH, LINEN = "#f6f0e6", "#8a8580", "#2e2c2a", "#9fb09a", "#c9a45c", "#ead2c8", "#e7ddcc"
SKY = lin("sky", [(0, "#f3d9c4"), (0.6, "#f7e9dc"), (1, "#fbf4ec")])
BG1 = rad("bg1", [(0, "#fdfaf4"), (0.7, "#f2eadc"), (1, "#e4d7c2")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#f5f6f1"), (0.7, "#e4e9df"), (1, "#cfd8c8")], cx=0.5, cy=0.3, r=0.9)
BG3 = rad("bg3", [(0, "#fbf3ef"), (0.7, "#f1ddd5"), (1, "#e2c3b7")], cx=0.5, cy=0.3, r=0.9)
DEFS = "".join([SHADOW_DEF, SKY, BG1, BG2, BG3])
W = 1200


def flower(cx, cy, r, c):
    b = "".join(f'<circle cx="{cx + r * 0.55 * math.cos(i * 1.2566):.0f}" cy="{cy + r * 0.55 * math.sin(i * 1.2566):.0f}" r="{r * 0.55:.0f}" fill="{c}"/>' for i in range(5))
    return b + f'<circle cx="{cx}" cy="{cy}" r="{r * 0.3:.0f}" fill="{GOLD}" opacity="0.8"/>'


def sprig(x, y, l, a):
    b = f'<g transform="rotate({a} {x} {y})"><path d="M{x},{y} v{-l}" stroke="{SAGE}" stroke-width="5"/>'
    for i in range(1, 6):
        yy = y - l * i / 6
        b += f'<ellipse cx="{x - 14}" cy="{yy:.0f}" rx="16" ry="7" fill="{SAGE}" transform="rotate(-30 {x - 14} {yy:.0f})"/><ellipse cx="{x + 14}" cy="{yy - 10:.0f}" rx="16" ry="7" fill="{SAGE}" transform="rotate(30 {x + 14} {yy - 10:.0f})"/>'
    return b + "</g>"


def ring(cx, cy, r, w, stone=False):
    b = f'<ellipse cx="{cx}" cy="{cy}" rx="{r}" ry="{r * 0.92:.0f}" fill="none" stroke="{GOLD}" stroke-width="{w}"/>'
    b += f'<path d="M{cx - r * 0.7:.0f},{cy - r * 0.6:.0f} a{r},{r} 0 0 1 {r * 0.9:.0f},-{r * 0.3:.0f}" stroke="#f5e3b6" stroke-width="{w * 0.3:.0f}" fill="none"/>'
    if stone:
        b += f'<path d="M{cx - 26},{cy - r - 4} l26,-34 l26,34 l-26,26 z" fill="#ffffff" stroke="#d9dde3" stroke-width="3"/>'
    return b


def mark(cx, cy, r):
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{CHAR}"/><circle cx="{cx}" cy="{cy}" r="{r * 0.86:.0f}" fill="none" stroke="{GOLD}" stroke-width="4"/>'
    b += ring(cx - r * 0.18, cy + r * 0.05, r * 0.3, r * 0.06) + ring(cx + r * 0.18, cy + r * 0.05, r * 0.3, r * 0.06)
    b += f'<path d="M{cx - r * 0.35:.0f},{cy + r * 0.5:.0f} h{r * 0.7:.0f}" stroke="{GOLD}" stroke-width="{r * 0.025:.0f}"/><circle cx="{cx}" cy="{cy + r * 0.5:.0f}" r="{r * 0.04:.0f}" fill="{GOLD}"/>'
    return b


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="url(#sky)"/>'
    b += f'<path d="M0,430 L120,400 L260,300 L1150,290 L1300,330 L1450,380 L1600,370 V560 H0 z" fill="#8f9aa0"/>'
    b += f'<path d="M260,300 L1150,290" stroke="#a7b2b7" stroke-width="10"/>'
    b += f'<rect x="0" y="540" width="{WW}" height="40" fill="#b8c9d0"/><rect x="0" y="575" width="{WW}" height="325" fill="#a9bf8f"/>'
    # aisle and chairs
    b += f'<path d="M760,900 L790,600 L810,600 L840,900 z" fill="{IVORY}"/>'
    for row in range(5):
        y = 640 + row * 52
        for side in (-1, 1):
            for k in range(4):
                x = 800 + side * (60 + k * 70 + row * 18)
                b += f'<rect x="{x - 22}" y="{y}" width="44" height="40" rx="6" fill="{IVORY}" stroke="#d8cdb9" stroke-width="2"/>'
    # arch
    b += f'<path d="M680,610 V430 a120,120 0 0 1 240,0 V610" fill="none" stroke="#c9b48c" stroke-width="16"/>'
    rnd = random.Random(4)
    for i in range(22):
        a = math.pi + i * math.pi / 21
        x, y = 800 + 120 * math.cos(a), 430 + 120 * math.sin(a)
        b += flower(x, y, rnd.uniform(16, 24), rnd.choice([IVORY, BLUSH, "#ffffff"]))
    b += sprig(690, 610, 120, -20) + sprig(910, 610, 120, 20)
    b += grain(1, WW, HH, 2400, "#000", 0.05)
    out.append(save("ia-ceremony", svg(WW, HH, b, DEFS)))

    # long table, from above
    b = f'<rect width="{W}" height="{W}" fill="#b9a68c"/>' + f'<rect x="300" y="0" width="600" height="{W}" fill="{LINEN}"/>'
    b += f'<path d="M600,0 V{W}" stroke="{SAGE}" stroke-width="40" opacity="0.5"/>'
    for i in range(4):
        y = 150 + i * 280
        for side in (-1, 1):
            x = 600 + side * 200
            b += f'<circle cx="{x}" cy="{y}" r="80" fill="#ffffff" stroke="#e7dfd2" stroke-width="6"/><circle cx="{x}" cy="{y}" r="50" fill="none" stroke="#efe7da" stroke-width="3"/>'
            b += f'<rect x="{x - side * 110 - 6}" y="{y - 60}" width="12" height="120" rx="6" fill="#c0c7cc"/>'
            b += f'<circle cx="{x + side * 90}" cy="{y - 90}" r="26" fill="#ffffff" opacity="0.7" stroke="#dfe3e6" stroke-width="3"/>'
        b += sprig(600, y + 80, 140, 0) + flower(600, y - 40, 26, BLUSH)
        b += f'<circle cx="600" cy="{y + 120}" r="16" fill="{GOLD}"/><circle cx="600" cy="{y + 120}" r="7" fill="#fff3c4"/>'
    b += grain(2, W, W, 1400, "#000", 0.04)
    out.append(save("ia-table", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 820, 380, 40, 0.3)
    b += f'<path d="M260,820 q340,-160 680,0 q-340,120 -680,0 z" fill="{BLUSH}"/><path d="M260,820 q340,-60 680,0" stroke="#d9b7aa" stroke-width="6" fill="none"/>'
    b += ring(500, 600, 160, 30, True) + ring(720, 640, 140, 26)
    out.append(save("ia-rings", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>'
    b += f'<rect x="140" y="160" width="520" height="680" rx="14" fill="#ffffff"/>' + soft_shadow(400, 860, 260, 20, 0.25)
    for r in range(6):
        for c in range(7):
            b += f'<rect x="{170 + c * 68}" y="{250 + r * 92}" width="58" height="80" rx="6" fill="{IVORY if (r * 7 + c) % 9 else BLUSH}"/>'
    b += f'<rect x="170" y="190" width="460" height="34" rx="8" fill="{SAGE}"/>'
    b += "".join(f'<rect x="{740 + i * 80}" y="200" width="60" height="60" rx="8" fill="{c}"/>' for i, c in enumerate([IVORY, BLUSH, SAGE, GOLD]))
    b += f'<g transform="rotate(8 880 600)"><rect x="740" y="420" width="300" height="380" rx="10" fill="{IVORY}"/><rect x="770" y="470" width="240" height="18" rx="9" fill="{ASH}"/><rect x="770" y="510" width="180" height="14" rx="7" fill="#c8c2ba"/><rect x="770" y="545" width="210" height="14" rx="7" fill="#c8c2ba"/></g>'
    b += f'<g transform="rotate(-30 900 950)"><rect x="760" y="930" width="300" height="26" rx="12" fill="{CHAR}"/><path d="M1060,930 l30,13 l-30,13 z" fill="{GOLD}"/></g>'
    b += sprig(1080, 380, 150, 20)
    out.append(save("ia-planning", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/>' + soft_shadow(620, 980, 360, 30, 0.3)
    b += f'<g transform="rotate(-6 500 560)"><rect x="300" y="220" width="420" height="600" rx="8" fill="#fffdf8"/><rect x="330" y="250" width="360" height="540" rx="4" fill="none" stroke="{GOLD}" stroke-width="3"/>'
    b += ring(480, 420, 40, 8) + ring(540, 420, 40, 8)
    b += "".join(f'<rect x="{390 + (i % 2) * 20}" y="{540 + i * 40}" width="{240 - (i % 2) * 40}" height="12" rx="6" fill="#c8c2ba"/>' for i in range(5)) + "</g>"
    b += f'<g transform="rotate(5 830 760)"><rect x="660" y="540" width="380" height="440" rx="8" fill="{SAGE}"/><path d="M660,540 L850,720 L1040,540" fill="#8fa189" stroke="#7d8f78" stroke-width="3"/><circle cx="850" cy="720" r="40" fill="#a43b3b"/><circle cx="850" cy="720" r="22" fill="none" stroke="#c75a5a" stroke-width="5"/></g>'
    b += sprig(280, 1000, 180, 40) + flower(330, 860, 34, IVORY) + flower(250, 900, 28, BLUSH)
    out.append(save("ia-invite", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 1020, 380, 30, 0.32)
    b += f'<ellipse cx="600" cy="1000" rx="360" ry="40" fill="#e9e2d6"/><rect x="580" y="900" width="40" height="100" fill="#e9e2d6"/><ellipse cx="600" cy="900" rx="300" ry="30" fill="#f4efe6"/>'
    for i, (w, h) in enumerate([(500, 200), (380, 180), (260, 160)]):
        y = 900 - sum(hh for _, hh in [(500, 200), (380, 180), (260, 160)][: i + 1])
        b += f'<rect x="{600 - w / 2:.0f}" y="{y}" width="{w}" height="{h}" rx="10" fill="#fffdf8"/><rect x="{600 - w / 2:.0f}" y="{y + h - 22}" width="{w}" height="10" fill="{GOLD}" opacity="0.5"/>'
        b += "".join(f'<circle cx="{600 - w / 2 + 20 + k * 28:.0f}" cy="{y + 20}" r="5" fill="#efe5d4"/>' for k in range(int((w - 20) / 28)))
    b += flower(560, 360, 40, BLUSH) + flower(640, 380, 34, IVORY) + sprig(700, 400, 90, 50) + flower(400, 560, 30, BLUSH) + sprig(380, 760, 100, -40)
    out.append(save("ia-cake", svg(W, W, b, DEFS)))

    out.append(save("ia-avatar", svg(800, 800, f'<rect width="800" height="800" fill="{IVORY}"/>' + mark(400, 400, 300), DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
