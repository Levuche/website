"""
Pictures for the Zara Haddad example (a made-up makeup artist in Dubai): a
vanity with a lit mirror, an eyeshadow palette, a cup of brushes, a bridal
kit, a row of lipsticks and the mark. Shapes only, no words.

    python3 zara_haddad.py   ->  out/zh-*.jpg
"""

import random

from draw import SHADOW_DEF, grain, lin, rad, save, soft_shadow, svg

ROSE, NUDE, PLUM, GOLD, CREAM, BLUSH, INK = "#b76e79", "#e8c4b0", "#5b2a4a", "#d4a24c", "#fff6f2", "#f4b6b6", "#2a1620"
SHADES = ["#f3d5c0", "#e2a98a", "#c7826a", "#9c5b4a", "#6e3b3b", "#d9a3b0", "#b76e79", "#7d3e5a", "#d4a24c", "#5b2a4a", "#f0c9a8", "#3a2330"]
BG1 = rad("bg1", [(0, "#fff8f5"), (0.7, "#f8dfd6"), (1, "#eec0b2")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#fbf3f7"), (0.7, "#ecd3e0"), (1, "#d7aec4")], cx=0.5, cy=0.3, r=0.9)
BG3 = rad("bg3", [(0, "#fffaf0"), (0.7, "#f6e6c4"), (1, "#e9cd92")], cx=0.5, cy=0.3, r=0.9)
METAL = lin("metal", [(0, "#f1d9a0"), (0.5, "#d4a24c"), (1, "#a87a2e")], x2=1, y2=0)
DEFS = "".join([SHADOW_DEF, BG1, BG2, BG3, METAL])
W = 1200


def palette(x, y, cols, rows, s, seed=0):
    rnd = random.Random(seed)
    w, h = cols * s + 60, rows * s + 60
    b = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="28" fill="{PLUM}"/><rect x="{x + 14}" y="{y + 14}" width="{w - 28}" height="{h - 28}" rx="18" fill="#3e1c33"/>'
    k = 0
    for r in range(rows):
        for c in range(cols):
            cx, cy = x + 30 + c * s + s / 2, y + 30 + r * s + s / 2
            col = SHADES[k % len(SHADES)]
            k += 1
            b += f'<rect x="{cx - s * 0.42:.0f}" y="{cy - s * 0.42:.0f}" width="{s * 0.84:.0f}" height="{s * 0.84:.0f}" rx="{s * 0.12:.0f}" fill="{col}"/>'
            b += f'<path d="M{cx - s * 0.25:.0f},{cy + s * 0.1:.0f} q{s * 0.25:.0f},{-s * 0.3:.0f} {s * 0.5:.0f},{rnd.uniform(-0.1, 0.1) * s:.0f}" stroke="#ffffff" stroke-width="{s * 0.05:.0f}" fill="none" opacity="0.35"/>'
    return b


def brush(x, y, l, a, tip, fat=1.0):
    return (
        f'<g transform="rotate({a} {x} {y})"><rect x="{x - 9 * fat}" y="{y}" width="{18 * fat}" height="{l}" rx="9" fill="{INK}"/>'
        f'<rect x="{x - 13 * fat}" y="{y - 60}" width="{26 * fat}" height="70" rx="6" fill="url(#metal)"/>'
        f'<path d="M{x - 13 * fat},{y - 58} q{-14 * fat},-70 {13 * fat},-{120 * fat} q{27 * fat},{50 * fat} {13 * fat},{120 * fat} z" fill="{tip}"/></g>'
    )


def lipstick(x, y, colour, h=260):
    return (
        f'<rect x="{x - 50}" y="{y}" width="100" height="{h}" rx="10" fill="{INK}"/><rect x="{x - 42}" y="{y - 70}" width="84" height="80" rx="6" fill="url(#metal)"/>'
        f'<path d="M{x - 34},{y - 70} v-80 l68,-50 v130 z" fill="{colour}"/>'
    )


def bulbs(x, y, w, h):
    b = ""
    n = int(w / 110)
    for i in range(n + 1):
        b += f'<circle cx="{x + i * w / n:.0f}" cy="{y}" r="22" fill="#fff4cf"/><circle cx="{x + i * w / n:.0f}" cy="{y}" r="36" fill="#fff4cf" opacity="0.25"/>'
    for j in range(1, 4):
        for xx in (x, x + w):
            b += f'<circle cx="{xx}" cy="{y + j * h / 4:.0f}" r="22" fill="#fff4cf"/><circle cx="{xx}" cy="{y + j * h / 4:.0f}" r="36" fill="#fff4cf" opacity="0.25"/>'
    return b


def mark(cx, cy, r):
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{PLUM}"/>'
    b += f'<path d="M{cx - r * 0.5},{cy} q{r * 0.25},{-r * 0.3} {r * 0.5},{-r * 0.06} q{r * 0.25},{-r * 0.24} {r * 0.5},{r * 0.06} q{-r * 0.5},{r * 0.5} {-r},0 z" fill="{BLUSH}"/>'
    b += f'<path d="M{cx - r * 0.5},{cy} q{r * 0.5},{r * 0.12} {r},0" stroke="{PLUM}" stroke-width="{r * 0.04:.0f}" fill="none"/>'
    b += "".join(f'<circle cx="{cx + dx * r}" cy="{cy - r * 0.52}" r="{r * 0.05:.0f}" fill="{GOLD}"/>' for dx in (-0.2, 0, 0.2))
    return b


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="#f3dcd2"/><rect x="0" y="0" width="{WW}" height="600" fill="#f8e7df"/>'
    b += f'<rect x="460" y="70" width="680" height="440" rx="20" fill="#e9eef2"/><rect x="460" y="70" width="680" height="440" rx="20" fill="none" stroke="{GOLD}" stroke-width="14"/>' + bulbs(460, 70, 680, 440)
    b += f'<path d="M520,470 L700,140 L760,140 L600,470 z" fill="#ffffff" opacity="0.4"/>'
    b += f'<rect x="0" y="600" width="{WW}" height="300" fill="#efd0c3"/><rect x="0" y="600" width="{WW}" height="22" fill="#e2b9a9"/>'
    b += soft_shadow(560, 820, 200, 22, 0.3) + palette(380, 650, 4, 2, 80, 1)
    b += soft_shadow(990, 820, 80, 16, 0.3) + f'<rect x="920" y="640" width="140" height="180" rx="22" fill="{ROSE}"/>'
    b += "".join(brush(950 + i * 40, 640, 140, -12 + i * 12, t, 0.9) for i, t in enumerate([NUDE, INK, BLUSH]))
    for i, c in enumerate(["#b0303f", ROSE, "#d47a6a"]):
        b += soft_shadow(1180 + i * 110, 840, 50, 10, 0.3) + lipstick(1180 + i * 110, 640, c, 190)
    b += f'<circle cx="200" cy="740" r="90" fill="{NUDE}"/><circle cx="200" cy="740" r="70" fill="#f3d5c0"/><circle cx="180" cy="720" r="14" fill="#ffffff" opacity="0.5"/>'
    b += grain(1, WW, HH, 2600, "#000", 0.04)
    out.append(save("zh-studio", svg(WW, HH, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 1000, 420, 40, 0.35) + palette(160, 260, 4, 3, 220, 4)
    out.append(save("zh-palette", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + soft_shadow(600, 1040, 260, 30, 0.35)
    g = "".join(brush(520 + i * 40, 520, 300, -24 + i * 12, t, 1.4) for i, t in enumerate([NUDE, INK, BLUSH, "#c7826a", "#f3d5c0"]))
    g += f'<path d="M420,620 h360 l-30,420 h-300 z" fill="{ROSE}"/><path d="M420,620 h360" stroke="{GOLD}" stroke-width="16"/>'
    b += f'<g transform="translate(0 40) translate(600 1040) scale(1.3) translate(-600 -1040)">{g}</g>'
    out.append(save("zh-brushes", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/>' + soft_shadow(600, 1020, 420, 40, 0.3)
    b += f'<path d="M300,180 q300,-80 600,0 l120,780 q-420,80 -840,0 z" fill="#ffffff" opacity="0.75"/><path d="M300,180 q300,-80 600,0" stroke="{GOLD}" stroke-width="14" fill="none"/>'
    rnd = random.Random(7)
    b += "".join(f'<circle cx="{rnd.uniform(260, 940):.0f}" cy="{rnd.uniform(260, 900):.0f}" r="{rnd.uniform(5, 10):.0f}" fill="{GOLD}" opacity="0.6"/>' for _ in range(40))
    for i in range(7):
        x = 380 + i * 75
        b += f'<circle cx="{x}" cy="{170 - abs(i - 3) * 10}" r="34" fill="{BLUSH if i % 2 else CREAM}"/><circle cx="{x}" cy="{170 - abs(i - 3) * 10}" r="12" fill="{GOLD}"/>'
    b += palette(420, 760, 3, 1, 120, 9)
    out.append(save("zh-bridal", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 1010, 460, 36, 0.35)
    g = "".join(lipstick(220 + i * 190, 700 - (i % 2) * 40, c, 300 + (i % 2) * 40) for i, c in enumerate(["#e8a0a0", "#c85a6a", "#b0303f", "#8a2a3e", "#5b2a4a"]))
    b += f'<g transform="translate(600 1010) scale(1.3, 1.6) translate(-600 -1010)">{g}</g>'
    out.append(save("zh-lips", svg(W, W, b, DEFS)))

    a = f'<rect width="800" height="800" fill="{CREAM}"/>' + mark(400, 400, 300)
    out.append(save("zh-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
