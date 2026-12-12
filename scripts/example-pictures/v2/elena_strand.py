"""
Pictures for the Elena Strand example (a made-up novelist in Seattle): a
writing desk by a rainy window, a new hardcover, a stack of her books, a
signed copy with a pen, a reading chair and the mark. Shapes only, no words.

    python3 elena_strand.py   ->  out/es-*.jpg
"""

import random

from draw import SHADOW_DEF, grain, lin, rad, save, soft_shadow, svg

SLATE, RAIN, MOSS, CREAM, WINE, GOLD, INK = "#2f3e4e", "#8fa9bf", "#6b8f71", "#f5efe4", "#7a2e3a", "#c9a45c", "#1c2530"
BG1 = rad("bg1", [(0, "#f6f3ee"), (0.7, "#e4dccd"), (1, "#c9bba1")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#eef2f6"), (0.7, "#d1dce6"), (1, "#a8bccd")], cx=0.5, cy=0.3, r=0.9)
BG3 = rad("bg3", [(0, "#f8eff0"), (0.7, "#ead2d6"), (1, "#d3a8af")], cx=0.5, cy=0.3, r=0.9)
SKY = lin("sky", [(0, "#7d93a8"), (1, "#b9c8d4")])
DEFS = "".join([SHADOW_DEF, BG1, BG2, BG3, SKY])
W = 1200


def pines(x0, y, w, n, c, h=160, seed=1):
    rnd = random.Random(seed)
    b = ""
    for i in range(n):
        x = x0 + i * w / n + rnd.uniform(-10, 10)
        hh = h * rnd.uniform(0.7, 1.2)
        b += f'<path d="M{x:.0f},{y - hh:.0f} l{hh * 0.3:.0f},{hh:.0f} h{-hh * 0.6:.0f} z" fill="{c}"/>'
    return b


def cover(x, y, w, h, base, seed=2):
    b = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{w * 0.02:.0f}" fill="{base}"/>'
    b += f'<circle cx="{x + w * 0.68:.0f}" cy="{y + h * 0.3:.0f}" r="{w * 0.13:.0f}" fill="{GOLD}" opacity="0.9"/>'
    b += f'<path d="M{x},{y + h * 0.7:.0f} q{w * 0.25:.0f},{-h * 0.08:.0f} {w * 0.5:.0f},0 t{w * 0.5:.0f},0 V{y + h} H{x} z" fill="{SLATE}" opacity="0.6"/>'
    b += f'<g clip-path="none">{pines(x + w * 0.05, y + h * 0.74, w * 0.9, 7, INK, h * 0.18, seed)}</g>'
    b += f'<rect x="{x + w * 0.15:.0f}" y="{y + h * 0.08:.0f}" width="{w * 0.5:.0f}" height="{h * 0.035:.0f}" rx="{h * 0.017:.0f}" fill="{CREAM}"/><rect x="{x + w * 0.15:.0f}" y="{y + h * 0.88:.0f}" width="{w * 0.35:.0f}" height="{h * 0.025:.0f}" rx="{h * 0.012:.0f}" fill="{CREAM}" opacity="0.8"/>'
    return b


def spine(x, y, w, h, c):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="{c}"/><rect x="{x + w * 0.15:.0f}" y="{y + h * 0.2:.0f}" width="{w * 0.7:.0f}" height="10" rx="5" fill="{GOLD}"/><rect x="{x + w * 0.15:.0f}" y="{y + h * 0.75:.0f}" width="{w * 0.7:.0f}" height="10" rx="5" fill="{GOLD}"/>'


def rain(box, n, seed):
    rnd = random.Random(seed)
    x0, y0, x1, y1 = box
    return "".join(f'<path d="M{rnd.uniform(x0, x1):.0f},{rnd.uniform(y0, y1):.0f} l-6,26" stroke="#ffffff" stroke-width="3" opacity="0.5" stroke-linecap="round"/>' for _ in range(n))


def quill(cx, cy, s, c=CREAM):
    return (
        f'<path d="M{cx + 120 * s},{cy - 170 * s} q{-200 * s},{60 * s} {-230 * s},{330 * s} q{120 * s},{-60 * s} {230 * s},{-330 * s} z" fill="{c}"/>'
        f'<path d="M{cx + 110 * s},{cy - 160 * s} q{-140 * s},{110 * s} {-215 * s},{310 * s}" stroke="{GOLD}" stroke-width="{6 * s:.1f}" fill="none"/>'
    )


def mark(cx, cy, r):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{WINE}"/>' + quill(cx, cy, r / 280)


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="#d9d1c3"/><rect x="360" y="60" width="880" height="460" fill="url(#sky)"/>'
    b += '<clipPath id="win"><rect x="360" y="60" width="880" height="460"/></clipPath><g clip-path="url(#win)">' + pines(380, 470, 860, 14, "#4d6a5e", 170, 3) + pines(380, 520, 860, 18, "#3a5249", 130, 4) + rain((370, 70, 1230, 500), 90, 5) + "</g>"
    b += f'<rect x="360" y="60" width="880" height="460" fill="none" stroke="#5a4636" stroke-width="22"/><path d="M800,60 V520 M360,290 H1240" stroke="#5a4636" stroke-width="14"/>'
    b += f'<rect x="0" y="560" width="{WW}" height="340" fill="#6e4e37"/><rect x="0" y="560" width="{WW}" height="20" fill="#5a3e2b"/>'
    b += soft_shadow(780, 820, 280, 22, 0.35) + f'<rect x="560" y="610" width="440" height="200" rx="10" fill="{CREAM}"/><path d="M780,610 V810" stroke="#d6ccb9" stroke-width="6"/>'
    b += "".join(f'<rect x="{590 + (i // 6) * 220}" y="{640 + (i % 6) * 26}" width="{160 - (i * 31) % 50}" height="10" rx="5" fill="#b9ad98"/>' for i in range(12))
    b += f'<g transform="rotate(-20 1080 760)"><rect x="1000" y="750" width="220" height="16" rx="8" fill="{INK}"/><rect x="1200" y="750" width="40" height="16" rx="4" fill="{GOLD}"/></g>'
    for i, (c, h) in enumerate([(WINE, 70), (MOSS, 60), (SLATE, 80), (GOLD, 50)]):
        y = 830 - sum(hh for _, hh in [(WINE, 70), (MOSS, 60), (SLATE, 80), (GOLD, 50)][: i + 1])
        b += f'<rect x="{180 + i * 8}" y="{y}" width="280" height="{h - 6}" rx="6" fill="{c}"/>'
    b += soft_shadow(1340, 830, 90, 14, 0.35) + f'<rect x="1270" y="700" width="140" height="130" rx="18" fill="{RAIN}"/><path d="M1410,730 q50,0 50,35 q0,35 -50,35" stroke="{RAIN}" stroke-width="18" fill="none"/>'
    b += f'<path d="M1310,680 c-20,-30 20,-60 0,-100 M1360,680 c-20,-30 20,-60 0,-100" stroke="#ffffff" stroke-width="9" fill="none" opacity="0.7" stroke-linecap="round"/>'
    b += grain(1, WW, HH, 2600, "#000", 0.05)
    out.append(save("es-desk", svg(WW, HH, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + soft_shadow(600, 1050, 330, 34, 0.4)
    b += f'<rect x="290" y="150" width="40" height="890" rx="6" fill="#203142"/>' + cover(320, 150, 600, 890, SLATE, 6)
    out.append(save("es-novel", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 1040, 420, 36, 0.35)
    y = 1030
    for i, (c, h) in enumerate([(SLATE, 120), (WINE, 100), (MOSS, 130), (GOLD, 90), (RAIN, 110), (WINE, 95)]):
        y -= h
        off = [-20, 30, -10, 25, -30, 10][i]
        b += f'<rect x="{260 + off}" y="{y}" width="680" height="{h - 8}" rx="10" fill="{c}"/><rect x="{260 + off}" y="{y + 12}" width="680" height="{h - 32}" fill="#ffffff" opacity="0.08"/>'
        b += f'<rect x="{330 + off}" y="{y + h / 2 - 12:.0f}" width="{260 - i * 20}" height="16" rx="8" fill="{CREAM}" opacity="0.85"/>'
    out.append(save("es-stack", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="#6e4e37"/>' + soft_shadow(600, 1020, 460, 40, 0.4)
    b += f'<path d="M110,330 q245,-40 490,0 v600 q-245,-40 -490,0 z" fill="{CREAM}"/><path d="M600,330 q245,-40 490,0 v600 q-245,-40 -490,0 z" fill="#fbf7ef"/><path d="M600,330 v600" stroke="#d6ccb9" stroke-width="8"/>'
    b += f'<path d="M720,640 c40,-80 90,-40 60,20 s60,40 100,-30 s50,10 70,-10" stroke="{INK}" stroke-width="8" fill="none" stroke-linecap="round"/>'
    b += "".join(f'<rect x="180" y="{430 + i * 50}" width="{330 - (i * 47) % 100}" height="14" rx="7" fill="#c8bda8"/>' for i in range(8))
    b += f'<g transform="rotate(-35 880 830)"><rect x="700" y="810" width="360" height="40" rx="20" fill="{INK}"/><rect x="1000" y="810" width="60" height="40" fill="{GOLD}"/><path d="M700,810 l-70,20 l70,20 z" fill="{GOLD}"/></g>'
    out.append(save("es-signed", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/><rect x="0" y="880" width="{W}" height="320" fill="#a2786a"/>' + soft_shadow(560, 1000, 360, 34, 0.35)
    b += f'<rect x="260" y="420" width="600" height="520" rx="80" fill="{WINE}"/><rect x="200" y="620" width="140" height="320" rx="60" fill="#8f3a47"/><rect x="780" y="620" width="140" height="320" rx="60" fill="#8f3a47"/><rect x="330" y="700" width="460" height="140" rx="40" fill="#933d4a"/>'
    b += f'<rect x="300" y="940" width="40" height="70" fill="#4a3428"/><rect x="780" y="940" width="40" height="70" fill="#4a3428"/>'
    b += f'<path d="M1000,1010 V420" stroke="{INK}" stroke-width="14"/><path d="M900,420 h200 l-40,-130 h-120 z" fill="{GOLD}"/><path d="M910,430 l-120,520 h420 l-120,-520 z" fill="#fff2c9" opacity="0.3"/><ellipse cx="1000" cy="1010" rx="90" ry="20" fill="{INK}"/>'
    b += f'<g transform="rotate(-10 520 690)"><rect x="440" y="640" width="180" height="110" rx="6" fill="{SLATE}"/></g>'
    out.append(save("es-chair", svg(W, W, b, DEFS)))

    a = f'<rect width="800" height="800" fill="{CREAM}"/>' + mark(400, 400, 300)
    out.append(save("es-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
