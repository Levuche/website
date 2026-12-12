"""
Pictures for the Fluff & Fold Grooming example (a made-up dog groomer in
Austin): the grooming room, a fluffy dog after a bath, shampoo bottles,
brushes, a bath tub with bubbles, a bandana and the mark. Shapes only.

    python3 fluff_and_fold.py   ->  out/ff-*.jpg
"""

from draw import SHADOW_DEF, grain, rad, save, soft_shadow, svg

MINT, PINK, CREAM, SKY, NAVY, TAN, FUR = "#9ed9c5", "#f4a6b8", "#fff7ec", "#bfe3f5", "#24365c", "#d9a066", "#f3e2c7"
BG1 = rad("bg1", [(0, "#f2fbf7"), (0.7, "#d6f0e6"), (1, "#a9dcc8")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#fff4f6"), (0.7, "#fbdbe2"), (1, "#f2b2c1")], cx=0.5, cy=0.3, r=0.9)
BG3 = rad("bg3", [(0, "#f3faff"), (0.7, "#d7ecf7"), (1, "#a7d2ea")], cx=0.5, cy=0.3, r=0.9)
DEFS = "".join([SHADOW_DEF, BG1, BG2, BG3])
W = 1200


def dog(cx, cy, s, fur=FUR, ear=TAN, bow=PINK):
    b = soft_shadow(cx, cy + 260 * s, 220 * s, 26 * s, 0.25)
    b += f'<ellipse cx="{cx}" cy="{cy + 140 * s}" rx="{210 * s}" ry="{140 * s}" fill="{fur}"/>'
    b += "".join(f'<circle cx="{cx + dx * s}" cy="{cy + dy * s}" r="{r * s}" fill="{fur}"/>' for dx, dy, r in [(-170, 70, 70), (170, 70, 70), (-120, 220, 60), (120, 220, 60), (0, 250, 70)])
    b += f'<circle cx="{cx}" cy="{cy - 40 * s}" r="{150 * s}" fill="{fur}"/>'
    b += "".join(f'<circle cx="{cx + dx * s}" cy="{cy - 170 * s + abs(dx) * 0.2 * s}" r="{50 * s}" fill="{fur}"/>' for dx in (-90, -30, 30, 90))
    b += f'<ellipse cx="{cx - 150 * s}" cy="{cy}" rx="{55 * s}" ry="{110 * s}" fill="{ear}"/><ellipse cx="{cx + 150 * s}" cy="{cy}" rx="{55 * s}" ry="{110 * s}" fill="{ear}"/>'
    b += f'<circle cx="{cx - 55 * s}" cy="{cy - 40 * s}" r="{16 * s}" fill="{NAVY}"/><circle cx="{cx + 55 * s}" cy="{cy - 40 * s}" r="{16 * s}" fill="{NAVY}"/>'
    b += f'<ellipse cx="{cx}" cy="{cy + 30 * s}" rx="{70 * s}" ry="{55 * s}" fill="#ffffff"/><ellipse cx="{cx}" cy="{cy + 10 * s}" rx="{26 * s}" ry="{18 * s}" fill="{NAVY}"/>'
    b += f'<path d="M{cx - 25 * s},{cy + 45 * s} q{25 * s},{25 * s} {50 * s},0" stroke="{NAVY}" stroke-width="{6 * s:.0f}" fill="none" stroke-linecap="round"/>'
    b += f'<path d="M{cx},{cy - 190 * s} l{-60 * s},{-35 * s} v{70 * s} z M{cx},{cy - 190 * s} l{60 * s},{-35 * s} v{70 * s} z" fill="{bow}"/><circle cx="{cx}" cy="{cy - 190 * s}" r="{16 * s}" fill="{bow}"/>'
    return b


def bottle(x, base, w, h, c, cap):
    return (
        f'<rect x="{x}" y="{base - h}" width="{w}" height="{h}" rx="{w * 0.2:.0f}" fill="{c}"/>'
        f'<rect x="{x + w * 0.3}" y="{base - h - h * 0.15}" width="{w * 0.4}" height="{h * 0.16}" rx="6" fill="{cap}"/>'
        f'<rect x="{x + w * 0.15}" y="{base - h * 0.65}" width="{w * 0.7}" height="{h * 0.35}" rx="10" fill="#ffffff" opacity="0.85"/>'
        f'<circle cx="{x + w * 0.5}" cy="{base - h * 0.48}" r="{w * 0.12:.0f}" fill="{cap}"/>'
    )


def bubbles(pts):
    return "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" opacity="0.9"/><circle cx="{x - r * 0.3}" cy="{y - r * 0.3}" r="{r * 0.2:.0f}" fill="{SKY}"/>' for x, y, r in pts)


def paw(cx, cy, s, c):
    b = f'<ellipse cx="{cx}" cy="{cy + 30 * s}" rx="{70 * s}" ry="{58 * s}" fill="{c}"/>'
    return b + "".join(f'<ellipse cx="{cx + dx * s}" cy="{cy + dy * s}" rx="{26 * s}" ry="{32 * s}" fill="{c}"/>' for dx, dy in [(-75, -35), (-28, -80), (28, -80), (75, -35)])


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="{CREAM}"/>'
    b += "".join(f'<rect x="{i * 100}" y="0" width="50" height="560" fill="{MINT}" opacity="0.25"/>' for i in range(16))
    b += f'<rect x="0" y="560" width="{WW}" height="340" fill="#e9dcc8"/>'
    b += f'<rect x="1120" y="240" width="360" height="14" rx="7" fill="{TAN}"/>' + "".join(bottle(1140 + i * 85, 240, 64, 110 + (i % 2) * 30, [MINT, PINK, SKY, "#fbe08b"][i], NAVY) for i in range(4))
    b += f'<rect x="110" y="120" width="300" height="300" rx="150" fill="{SKY}"/><rect x="110" y="120" width="300" height="300" rx="150" fill="none" stroke="#ffffff" stroke-width="18"/>'
    b += f'<rect x="460" y="610" width="680" height="40" rx="16" fill="{NAVY}"/><rect x="520" y="650" width="26" height="230" fill="{NAVY}"/><rect x="1054" y="650" width="26" height="230" fill="{NAVY}"/>'
    b += dog(800, 340, 0.95)
    b += bubbles([(320, 520, 30), (380, 470, 18), (1280, 470, 26), (1340, 520, 16), (260, 600, 14)])
    b += grain(1, WW, HH, 2600, "#000", 0.035)
    out.append(save("ff-salon", svg(WW, HH, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + dog(600, 520, 1.35, "#ffffff", "#e7c9a4", MINT)
    b += bubbles([(220, 260, 40), (300, 180, 22), (960, 240, 34), (1020, 340, 18)])
    out.append(save("ff-dog", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 990, 440, 40, 0.3)
    b += bottle(200, 960, 220, 520, PINK, NAVY) + bottle(490, 960, 220, 600, SKY, NAVY) + bottle(780, 960, 220, 460, "#fbe08b", NAVY)
    b += bubbles([(260, 340, 30), (600, 270, 24), (930, 410, 34)])
    out.append(save("ff-shampoo", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="{CREAM}"/>' + soft_shadow(600, 960, 420, 40, 0.25)
    b += f'<g transform="rotate(-20 600 600)"><rect x="300" y="440" width="300" height="200" rx="60" fill="{NAVY}"/><rect x="590" y="510" width="360" height="60" rx="30" fill="{TAN}"/>'
    b += "".join(f'<rect x="{320 + c * 28}" y="{400 + (r % 2) * 10}" width="8" height="50" rx="4" fill="#c9cfd8"/>' for c in range(10) for r in range(1)) + "</g>"
    b += f'<g transform="rotate(12 600 800)"><rect x="300" y="760" width="560" height="56" rx="12" fill="#c9cfd8"/>' + "".join(f'<rect x="{318 + i * 22}" y="816" width="10" height="{70 if i < 13 else 50}" rx="4" fill="#c9cfd8"/>' for i in range(24)) + "</g>"
    out.append(save("ff-brushes", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/>' + soft_shadow(600, 1010, 460, 36, 0.3)
    b += dog(600, 470, 0.95, FUR, TAN, PINK)
    b += f'<path d="M150,640 H1050 L990,960 H210 z" fill="#ffffff"/><rect x="130" y="620" width="940" height="44" rx="22" fill="#e5eef5"/>'
    b += f'<rect x="230" y="960" width="40" height="60" rx="10" fill="{NAVY}"/><rect x="930" y="960" width="40" height="60" rx="10" fill="{NAVY}"/>'
    b += bubbles([(230 + i * 70, 620 - (i % 3) * 24, 34 + (i % 2) * 14) for i in range(12)]) + bubbles([(220, 380, 26), (1000, 300, 30)])
    out.append(save("ff-bath", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + soft_shadow(600, 980, 400, 36, 0.25)
    b += f'<path d="M180,300 H1020 L600,960 z" fill="{NAVY}"/>'
    b += "".join(paw(x, y, 0.55, PINK) for x, y in [(420, 420), (640, 400), (820, 470), (520, 590), (720, 640), (600, 800)])
    b += f'<rect x="150" y="270" width="900" height="70" rx="35" fill="{MINT}"/>'
    out.append(save("ff-bandana", svg(W, W, b, DEFS)))

    a = f'<rect width="800" height="800" fill="{MINT}"/><circle cx="400" cy="400" r="310" fill="{CREAM}"/>' + paw(400, 430, 2.0, NAVY)
    a += f'<path d="M400,200 l-55,-32 v64 z M400,200 l55,-32 v64 z" fill="{PINK}"/><circle cx="400" cy="200" r="15" fill="{PINK}"/>'
    out.append(save("ff-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
