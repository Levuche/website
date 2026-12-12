"""
Pictures for the Rupee Roadmap example (a made-up money-basics teacher in
Mumbai): the sea front at dusk, a piggy bank, budget jars, a road with
milestones, a notebook with a pie chart, a calculator and the mark.
Shapes only, no words, and nothing that promises returns.

    python3 rupee_roadmap.py   ->  out/rr-*.jpg
"""

import math

from draw import SHADOW_DEF, grain, lin, rad, save, soft_shadow, svg

NAVY, GOLD, GREEN, CORAL, CREAM, SKY = "#13315c", "#e9b949", "#2f9e6e", "#ef6f5e", "#fff8ec", "#cfe8ff"
BG1 = rad("bg1", [(0, "#fffaf0"), (0.7, "#fde8c3"), (1, "#f6cf8c")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#eef7ff"), (0.7, "#cfe5fb"), (1, "#a9cdf2")], cx=0.5, cy=0.3, r=0.9)
BG3 = rad("bg3", [(0, "#effaf3"), (0.7, "#cdeedb"), (1, "#a3dcbc")], cx=0.5, cy=0.3, r=0.9)
DUSK = lin("dusk", [(0, "#24305e"), (0.55, "#f08a5d"), (1, "#ffd18b")])
SEA = lin("sea", [(0, "#2b4c7e"), (1, "#162c4f")])
COIN = rad("coin", [(0, "#ffe9a8"), (0.7, GOLD), (1, "#c3922e")], cx=0.4, cy=0.35, r=0.7)
DEFS = "".join([SHADOW_DEF, BG1, BG2, BG3, DUSK, SEA, COIN])
W = 1200


def coin(cx, cy, r):
    return (f'<circle cx="{cx}" cy="{cy + r * 0.12:.0f}" r="{r}" fill="#b07f22"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#coin)"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r * 0.72:.0f}" fill="none" stroke="#c3922e" stroke-width="{max(2, r * 0.06):.0f}"/>')


def stack(cx, base, n, r):
    return "".join(f'<ellipse cx="{cx}" cy="{base - i * r * 0.32:.0f}" rx="{r}" ry="{r * 0.34:.0f}" fill="{GOLD if i % 2 else "#d9a63c"}" stroke="#b07f22" stroke-width="3"/>' for i in range(n))


def piggy(cx, cy, s):
    b = soft_shadow(cx, cy + 250 * s, 300 * s, 40 * s, 0.35)
    b += f'<g transform="translate({cx},{cy}) scale({s})">'
    b += '<rect x="-170" y="120" width="60" height="120" rx="26" fill="#e88aa0"/><rect x="90" y="120" width="60" height="120" rx="26" fill="#e88aa0"/>'
    b += '<ellipse cx="0" cy="40" rx="280" ry="200" fill="#f6a8b8"/>'
    b += '<ellipse cx="270" cy="50" rx="62" ry="54" fill="#e88aa0"/><circle cx="255" cy="45" r="9" fill="#9b4a5c"/><circle cx="285" cy="45" r="9" fill="#9b4a5c"/>'
    b += '<path d="M120,-130 l40,-90 l50,80 z" fill="#e88aa0"/><circle cx="170" cy="-20" r="16" fill="#3a2230"/>'
    b += '<rect x="-60" y="-160" width="120" height="16" rx="8" fill="#9b4a5c"/>'
    b += '<path d="M-280,40 q-60,-20 -40,-70 q30,10 10,40" stroke="#e88aa0" stroke-width="14" fill="none" stroke-linecap="round"/>'
    b += '</g>'
    return b


def jar(x, y, w, h, fill, level):
    b = soft_shadow(x + w / 2, y + h + 14, w * 0.6, 18, 0.3)
    b += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{w * 0.22:.0f}" fill="#ffffff" opacity="0.55" stroke="#ffffff" stroke-width="6"/>'
    lh = h * level
    b += f'<rect x="{x + 10}" y="{y + h - lh}" width="{w - 20}" height="{lh - 10}" rx="{w * 0.16:.0f}" fill="{fill}"/>'
    b += f'<rect x="{x - 10}" y="{y - 40}" width="{w + 20}" height="50" rx="14" fill="{NAVY}"/>'
    b += f'<rect x="{x + w * 0.25:.0f}" y="{y + h * 0.35:.0f}" width="{w * 0.5:.0f}" height="{h * 0.2:.0f}" rx="10" fill="{CREAM}"/>'
    return b


def mark(cx, cy, r):
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{NAVY}"/>'
    b += f'<path d="M{cx - r * 0.55},{cy + r * 0.45} C{cx - r * 0.2},{cy + r * 0.1} {cx - r * 0.1},{cy + r * 0.3} {cx + r * 0.1},{cy - r * 0.05} S{cx + r * 0.4},{cy - r * 0.3} {cx + r * 0.55},{cy - r * 0.45}" stroke="{GOLD}" stroke-width="{r * 0.14:.0f}" fill="none" stroke-linecap="round"/>'
    b += f'<circle cx="{cx + r * 0.55:.0f}" cy="{cy - r * 0.45:.0f}" r="{r * 0.13:.0f}" fill="{CREAM}"/><circle cx="{cx - r * 0.55:.0f}" cy="{cy + r * 0.45:.0f}" r="{r * 0.1:.0f}" fill="{GREEN}"/>'
    return b


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="url(#dusk)"/><circle cx="1180" cy="150" r="90" fill="#ffd18b" opacity="0.9"/>'
    xs = 0
    for i, (w, h) in enumerate([(90, 260), (70, 330), (120, 210), (60, 420), (110, 290), (80, 360), (140, 240), (70, 300), (100, 380), (90, 230), (130, 310), (70, 270), (120, 340), (80, 250), (110, 300)]):
        b += f'<rect x="{xs}" y="{520 - h}" width="{w}" height="{h}" fill="#2b2f5a" opacity="0.92"/>'
        for r in range(int(h / 40)):
            for c in range(int(w / 30)):
                if (i + r + c) % 3 == 0:
                    b += f'<rect x="{xs + 10 + c * 30}" y="{520 - h + 16 + r * 40}" width="12" height="16" fill="#ffd18b" opacity="0.7"/>'
        xs += w + 10
    b += f'<rect x="0" y="520" width="{WW}" height="380" fill="url(#sea)"/>'
    b += f'<path d="M0,600 C400,540 900,560 1600,620 L1600,660 C900,600 400,590 0,640 z" fill="#f6e7c8"/>'
    for i in range(28):
        x = 30 + i * 58
        b += f'<circle cx="{x}" cy="{612 - 40 * math.sin(i / 27 * math.pi) + 18 * (i / 27):.0f}" r="7" fill="#ffe9a8"/>'
    b += "".join(f'<rect x="{80 + i * 140}" y="{720 + (i % 3) * 40}" width="{70 + (i % 2) * 40}" height="5" rx="3" fill="#ffd18b" opacity="0.35"/>' for i in range(11))
    b += grain(1, WW, HH, 2600, "#000", 0.05)
    out.append(save("rr-seafront", svg(WW, HH, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + piggy(560, 560, 1.25) + coin(600, 220, 70) + stack(990, 1000, 6, 90) + grain(2, W, W, 1600, "#3b2a10", 0.04)
    out.append(save("rr-piggy", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/>' + jar(130, 420, 260, 520, GREEN, 0.75) + jar(470, 360, 260, 580, GOLD, 0.5) + jar(810, 460, 260, 480, CORAL, 0.3) + grain(3, W, W, 1600, "#063", 0.04)
    out.append(save("rr-jars", svg(W, W, b, DEFS)))

    # A road with milestone flags.
    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/><rect y="760" width="{W}" height="440" fill="#bfe3c7"/>'
    b += f'<path d="M520,1200 C560,980 180,900 300,760 S760,620 660,470 S860,300 820,180" stroke="#6b7a90" stroke-width="150" fill="none" stroke-linecap="round"/>'
    b += f'<path d="M520,1200 C560,980 180,900 300,760 S760,620 660,470 S860,300 820,180" stroke="#ffffff" stroke-width="10" fill="none" stroke-dasharray="40 40"/>'
    for (x, y, c) in [(420, 930, GREEN), (470, 700, GOLD), (770, 520, CORAL), (880, 250, NAVY)]:
        b += f'<rect x="{x}" y="{y - 160}" width="10" height="170" fill="{NAVY}"/><path d="M{x + 10},{y - 160} h110 l-26,36 l26,36 h-110 z" fill="{c}"/>'
    b += coin(1020, 150, 56)
    out.append(save("rr-road", svg(W, W, b, DEFS)))

    # Notebook with a pie chart and bars.
    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 1040, 440, 40, 0.35)
    b += f'<rect x="170" y="170" width="860" height="860" rx="30" fill="{CREAM}"/>'
    cx, cy, r = 430, 470, 190
    a0 = -90
    for frac, c in [(0.5, GREEN), (0.3, GOLD), (0.2, CORAL)]:
        a1 = a0 + frac * 360
        x0, y0 = cx + r * math.cos(math.radians(a0)), cy + r * math.sin(math.radians(a0))
        x1, y1 = cx + r * math.cos(math.radians(a1)), cy + r * math.sin(math.radians(a1))
        large = 1 if frac > 0.5 else 0
        b += f'<path d="M{cx},{cy} L{x0:.1f},{y0:.1f} A{r},{r} 0 {large} 1 {x1:.1f},{y1:.1f} z" fill="{c}"/>'
        a0 = a1
    b += f'<circle cx="{cx}" cy="{cy}" r="80" fill="{CREAM}"/>'
    for i, (c, w) in enumerate([(GREEN, 220), (GOLD, 140), (CORAL, 90)]):
        b += f'<rect x="700" y="{350 + i * 90}" width="40" height="40" rx="10" fill="{c}"/><rect x="760" y="{362 + i * 90}" width="{w}" height="16" rx="8" fill="{NAVY}" opacity="0.3"/>'
    for i, h in enumerate([120, 170, 150, 220, 260, 240, 300]):
        b += f'<rect x="{250 + i * 100}" y="{940 - h}" width="60" height="{h}" rx="12" fill="{NAVY}" opacity="{0.35 + i * 0.09:.2f}"/>'
    out.append(save("rr-notes", svg(W, W, b, DEFS)))

    # Calculator.
    b = f'<rect width="{W}" height="{W}" fill="{NAVY}"/><circle cx="600" cy="620" r="460" fill="#1d4278"/>' + soft_shadow(600, 1060, 300, 34, 0.5)
    b += f'<rect x="330" y="160" width="540" height="880" rx="60" fill="{CREAM}"/><rect x="380" y="220" width="440" height="160" rx="24" fill="#cfe8d8"/>'
    b += "".join(f'<rect x="{620 + i * 50}" y="270" width="34" height="60" rx="8" fill="{NAVY}" opacity="0.7"/>' for i in range(4))
    for r in range(5):
        for c in range(4):
            col = GOLD if c == 3 else ("#e7dcc6" if r else CORAL)
            b += f'<rect x="{380 + c * 112}" y="{420 + r * 118}" width="92" height="96" rx="22" fill="{col}"/>'
    out.append(save("rr-calculator", svg(W, W, b, DEFS)))

    a = f'<rect width="800" height="800" fill="{CREAM}"/>' + mark(400, 400, 300)
    out.append(save("rr-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
