"""
Pictures for The Slow Commute example (a made-up newsletter about slow
travel, written in Lisbon): a yellow tram on a hill street, a coffee and
notebook, a letter, a blue tile pattern, a train window view and the mark.
Shapes only, no words.

    python3 slow_commute.py   ->  out/sc-*.jpg
"""

import math

from draw import SHADOW_DEF, grain, lin, rad, save, soft_shadow, svg

TRAM, BLUE, TERRA, CREAM, INK, SAGE = "#f4b400", "#1f4e9c", "#d9734e", "#fbf3e4", "#1f2a3a", "#9cb59a"
SKY = lin("sky", [(0, "#bfe1f5"), (1, "#fbe9cf")])
BG1 = rad("bg1", [(0, "#fffaf1"), (0.7, "#f6e6cd"), (1, "#ecd3ad")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#eef4ff"), (0.7, "#d3e1f7"), (1, "#b2c9ee")], cx=0.5, cy=0.3, r=0.9)
FIELD = lin("field", [(0, "#c9d9a6"), (1, "#8fae74")])
DEFS = "".join([SHADOW_DEF, SKY, BG1, BG2, FIELD])
W = 1200


def tile(x, y, s, c=BLUE, bg="#f7f3ea"):
    h = s / 2
    return (f'<rect x="{x}" y="{y}" width="{s}" height="{s}" fill="{bg}"/>'
            f'<circle cx="{x + h}" cy="{y + h}" r="{s * 0.28:.1f}" fill="none" stroke="{c}" stroke-width="{s * 0.06:.1f}"/>'
            f'<path d="M{x + h},{y} L{x + s},{y + h} L{x + h},{y + s} L{x},{y + h} z" fill="none" stroke="{c}" stroke-width="{s * 0.05:.1f}"/>'
            f'<circle cx="{x + h}" cy="{y + h}" r="{s * 0.09:.1f}" fill="{c}"/>'
            + "".join(f'<circle cx="{x + cx}" cy="{y + cy}" r="{s * 0.12:.1f}" fill="{c}" opacity="0.85"/>' for cx, cy in [(0, 0), (s, 0), (0, s), (s, s)]))


def tram(x, y, s):
    b = f'<g transform="translate({x},{y}) scale({s})">'
    b += '<line x1="200" y1="-140" x2="280" y2="0" stroke="#333" stroke-width="6"/><rect x="0" y="0" width="520" height="40" rx="12" fill="#e8e2d4"/>'
    b += f'<rect x="-10" y="30" width="540" height="250" rx="34" fill="{TRAM}"/><rect x="-10" y="190" width="540" height="90" rx="10" fill="#e2a300"/>'
    b += "".join(f'<rect x="{20 + i * 100}" y="60" width="78" height="100" rx="12" fill="#cfe7f5"/>' for i in range(5))
    b += f'<rect x="-10" y="270" width="540" height="14" fill="{INK}"/>'
    b += "".join(f'<circle cx="{cx}" cy="300" r="34" fill="{INK}"/><circle cx="{cx}" cy="300" r="12" fill="#9aa3ad"/>' for cx in (90, 430))
    b += '<circle cx="-4" cy="220" r="14" fill="#fff4c2"/></g>'
    return b


def houses(x0, base, seed):
    cols = ["#f3c6b0", "#f6e1a6", "#bcd3ea", "#f2d3dc", "#d8e6c8", "#f0b78f"]
    b, x, i = "", x0, 0
    while x < 1700:
        w, h = 150 + (i * 37) % 90, 260 + (i * 61) % 180
        c = cols[(i + seed) % len(cols)]
        b += f'<rect x="{x}" y="{base - h}" width="{w}" height="{h}" fill="{c}"/><path d="M{x - 8},{base - h} h{w + 16} l-20,-34 h{-(w - 24)} z" fill="{TERRA}"/>'
        for r in range(int(h / 90)):
            for c2 in range(int(w / 60)):
                b += f'<rect x="{x + 22 + c2 * 60}" y="{base - h + 30 + r * 90}" width="30" height="48" rx="4" fill="{INK}" opacity="0.65"/><rect x="{x + 18 + c2 * 60}" y="{base - h + 80 + r * 90}" width="38" height="6" fill="#ffffff" opacity="0.8"/>'
        x += w + 4
        i += 1
    return b


def cup(cx, cy, s):
    b = soft_shadow(cx, cy + 150 * s, 220 * s, 30 * s, 0.35)
    b += f'<g transform="translate({cx},{cy}) scale({s})">'
    b += '<ellipse cx="0" cy="140" rx="220" ry="46" fill="#ffffff"/><ellipse cx="0" cy="134" rx="180" ry="32" fill="#e8e2d4"/>'
    b += f'<path d="M-130,-40 h260 l-24,170 q-106,40 -212,0 z" fill="{BLUE}"/><path d="M130,-10 q90,10 60,80 q-20,40 -76,30" stroke="{BLUE}" stroke-width="24" fill="none"/>'
    b += '<ellipse cx="0" cy="-40" rx="130" ry="30" fill="#6b3f22"/><ellipse cx="-20" cy="-44" rx="50" ry="10" fill="#c79a6b" opacity="0.6"/>'
    b += '<path d="M-40,-90 q-30,-50 0,-90 M20,-90 q-30,-50 0,-90" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.7" stroke-linecap="round"/>'
    b += '</g>'
    return b


def mark(cx, cy, r):
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{BLUE}"/>'
    b += f'<path d="M{cx - r * 0.6},{cy + r * 0.25} q{r * 0.3},{-r * 0.35} {r * 0.6},0 t{r * 0.6},0" stroke="{TRAM}" stroke-width="{r * 0.12:.0f}" fill="none" stroke-linecap="round"/>'
    b += f'<circle cx="{cx}" cy="{cy - r * 0.25:.0f}" r="{r * 0.2:.0f}" fill="{CREAM}"/>'
    return b


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="url(#sky)"/><circle cx="1350" cy="140" r="70" fill="#fff1c9"/>'
    b += f'<g transform="rotate(-8 800 700)">' + houses(-200, 640, 0) + f'<rect x="-200" y="640" width="2000" height="400" fill="#cbbfa8"/>'
    b += "".join(f'<rect x="{-200 + i * 60}" y="{660 + (i % 2) * 30}" width="50" height="24" rx="6" fill="#b8ab92"/>' for i in range(34))
    b += f'<line x1="-200" y1="760" x2="1800" y2="760" stroke="#6b6b6b" stroke-width="8"/><line x1="-200" y1="830" x2="1800" y2="830" stroke="#6b6b6b" stroke-width="8"/>'
    b += f'<line x1="-200" y1="330" x2="1800" y2="330" stroke="#333" stroke-width="4"/>' + tram(520, 470, 1.0) + '</g>'
    b += grain(1, WW, HH, 2600, "#3b2a10", 0.05)
    out.append(save("sc-tram", svg(WW, HH, b, DEFS)))

    # Coffee and a notebook.
    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>'
    b += f'<g transform="rotate(-8 400 700)">' + soft_shadow(400, 980, 300, 30, 0.3) + f'<rect x="120" y="420" width="560" height="560" rx="18" fill="{CREAM}"/><rect x="120" y="420" width="40" height="560" fill="{TERRA}"/>'
    b += "".join(f'<rect x="210" y="{500 + i * 60}" width="{400 - (i % 3) * 80}" height="12" rx="6" fill="{INK}" opacity="0.25"/>' for i in range(7)) + '</g>'
    b += cup(840, 520, 1.15) + f'<rect x="540" y="980" width="420" height="12" rx="6" fill="{INK}" transform="rotate(-20 750 986)"/>'
    out.append(save("sc-coffee", svg(W, W, b, DEFS)))

    # A letter with a stamp.
    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + soft_shadow(600, 960, 440, 36, 0.35)
    b += f'<rect x="170" y="330" width="860" height="580" rx="22" fill="{CREAM}"/><path d="M170,350 L600,660 L1030,350" stroke="#d8ccb4" stroke-width="10" fill="none"/>'
    b += f'<rect x="830" y="380" width="150" height="180" rx="8" fill="#ffffff" stroke="{TERRA}" stroke-width="6" stroke-dasharray="12 8"/>' + tile(855, 420, 100)
    b += "".join(f'<rect x="250" y="{700 + i * 50}" width="{360 - i * 60}" height="14" rx="7" fill="{INK}" opacity="0.3"/>' for i in range(3))
    b += f'<circle cx="760" cy="470" r="60" fill="none" stroke="{BLUE}" stroke-width="6" opacity="0.6"/>'
    out.append(save("sc-letter", svg(W, W, b, DEFS)))

    b = "".join(tile(x * 200, y * 200, 200) for x in range(6) for y in range(6)) + grain(2, W, W, 1800, "#000", 0.05)
    out.append(save("sc-tiles", svg(W, W, b, DEFS)))

    # A train window looking at fields.
    b = f'<rect width="{W}" height="{W}" fill="#5b4636"/>'
    b += f'<rect x="160" y="180" width="880" height="660" rx="80" fill="url(#sky)"/>'
    b += f'<clipPath id="win"><rect x="160" y="180" width="880" height="660" rx="80"/></clipPath>'
    b += '<g clip-path="url(#win)">'
    b += f'<path d="M160,560 C400,480 700,600 1040,520 V840 H160 z" fill="url(#field)"/><path d="M160,640 C450,600 750,700 1040,620 V840 H160 z" fill="{SAGE}"/>'
    b += "".join(f'<circle cx="{220 + i * 130}" cy="{560 - (i % 3) * 14}" r="{28 + (i % 2) * 10}" fill="#5f8a55"/>' for i in range(7))
    b += f'<circle cx="860" cy="300" r="60" fill="#fff1c9"/></g>'
    b += f'<rect x="160" y="180" width="880" height="660" rx="80" fill="none" stroke="#8a6d55" stroke-width="30"/>'
    b += f'<rect x="100" y="880" width="1000" height="60" rx="20" fill="#8a6d55"/>' + cup(820, 820, 0.45)
    out.append(save("sc-window", svg(W, W, b, DEFS)))

    a = f'<rect width="800" height="800" fill="{CREAM}"/>' + mark(400, 400, 300)
    out.append(save("sc-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
