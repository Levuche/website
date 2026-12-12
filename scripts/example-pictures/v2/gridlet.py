"""
Pictures for the Gridlet example (a made-up seller of planner and
spreadsheet templates in Singapore): a desk with a laptop by the window,
a template on a tablet, a stack of layouts, a dashboard, a phone with a
habit tracker and the mark. Shapes only, no words.

    python3 gridlet.py   ->  out/gr-*.jpg
"""

import random

from draw import SHADOW_DEF, grain, lin, rad, save, soft_shadow, svg

INK, TEAL, MINT, CORAL, SUN, PAPER, LILAC = "#1f2440", "#1f8a83", "#bfe8de", "#ff7a6b", "#ffcf5a", "#f7f8fb", "#b9b4f2"
SKY = lin("sky", [(0, "#9fd4e6"), (1, "#e9f5f7")])
BG1 = rad("bg1", [(0, "#f6fbfb"), (0.7, "#dcefee"), (1, "#bfe0de")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#fff9ef"), (0.7, "#fdebcc"), (1, "#f7d79c")], cx=0.5, cy=0.3, r=0.9)
BG3 = rad("bg3", [(0, "#f6f5ff"), (0.7, "#e4e1fb"), (1, "#cbc6f3")], cx=0.5, cy=0.3, r=0.9)
DEFS = "".join([SHADOW_DEF, SKY, BG1, BG2, BG3])
W = 1200
COLS = [TEAL, CORAL, SUN, LILAC, MINT]


def grid_sheet(x, y, w, h, seed, rows=8, cols=5):
    rnd = random.Random(seed)
    b = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="#ffffff"/>'
    b += f'<rect x="{x}" y="{y}" width="{w}" height="{h * 0.1:.0f}" rx="10" fill="{INK}"/>'
    cw, ch = (w - 20) / cols, (h * 0.86) / rows
    for r in range(rows):
        for c in range(cols):
            cx, cy = x + 10 + c * cw, y + h * 0.12 + r * ch
            fill = rnd.choice(COLS) if rnd.random() < 0.22 else "#eef0f5"
            b += f'<rect x="{cx + 3:.0f}" y="{cy + 3:.0f}" width="{cw - 6:.0f}" height="{ch - 6:.0f}" rx="4" fill="{fill}"/>'
    return b


def bars(x, y, w, h, vals, cols):
    bw = w / len(vals)
    return "".join(f'<rect x="{x + i * bw + bw * 0.15:.0f}" y="{y + h - v * h:.0f}" width="{bw * 0.7:.0f}" height="{v * h:.0f}" rx="6" fill="{cols[i % len(cols)]}"/>' for i, v in enumerate(vals))


def mark(cx, cy, r):
    b = f'<rect x="{cx - r}" y="{cy - r}" width="{2 * r}" height="{2 * r}" rx="{r * 0.35:.0f}" fill="{INK}"/>'
    s = r * 0.42
    for i, c in enumerate([TEAL, CORAL, SUN, MINT]):
        x, y = cx - s - 6 + (i % 2) * (s + 12), cy - s - 6 + (i // 2) * (s + 12)
        b += f'<rect x="{x:.0f}" y="{y:.0f}" width="{s:.0f}" height="{s:.0f}" rx="{s * 0.2:.0f}" fill="{c}"/>'
    return b


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="#eef1f4"/><rect x="900" y="80" width="560" height="460" rx="12" fill="url(#sky)"/>'
    b += "".join(f'<rect x="{930 + i * 85}" y="{540 - h}" width="70" height="{h}" fill="{c}"/>' for i, (h, c) in enumerate([(220, "#c9dde4"), (330, "#b5ccd6"), (180, "#d3e3e8"), (380, "#a9c2ce"), (260, "#c1d6de"), (300, "#b9cfd8")]))
    b += f'<path d="M1180,540 q20,-140 60,-160 q40,20 60,160 z" fill="#c4d9de"/>'
    b += f'<rect x="900" y="300" width="560" height="10" fill="#ffffff"/><rect x="1175" y="80" width="10" height="460" fill="#ffffff"/>'
    b += f'<rect x="0" y="640" width="{WW}" height="260" fill="#d8b892"/><rect x="0" y="640" width="{WW}" height="16" fill="#c49f75"/>'
    b += soft_shadow(620, 650, 360, 20, 0.3)
    b += f'<rect x="300" y="250" width="640" height="400" rx="20" fill="#2b2f45"/><rect x="320" y="270" width="600" height="360" rx="8" fill="{PAPER}"/>'
    b += grid_sheet(340, 290, 360, 320, 3, 9, 6) + bars(720, 330, 180, 200, [0.4, 0.7, 0.55, 0.9], [TEAL, CORAL])
    b += f'<path d="M260,650 h720 l-40,30 h-640 z" fill="#3a3f5c"/>'
    b += f'<rect x="1060" y="600" width="120" height="70" rx="10" fill="#ffffff"/><path d="M1180,620 q40,0 40,25 q0,25 -40,25" stroke="#ffffff" stroke-width="12" fill="none"/><ellipse cx="1120" cy="610" rx="50" ry="10" fill="#7a4a2c"/>'
    b += f'<path d="M140,640 q-20,-140 30,-240 q50,100 30,240 z" fill="{TEAL}"/><path d="M160,640 q-60,-100 -40,-180 q60,60 60,180 z" fill="#2aa79e"/><rect x="110" y="600" width="100" height="70" rx="12" fill="{CORAL}"/>'
    b += f'<g transform="rotate(-8 520 780)"><rect x="380" y="730" width="280" height="110" rx="8" fill="#ffffff"/><rect x="400" y="750" width="120" height="14" rx="7" fill="{TEAL}"/><rect x="400" y="780" width="220" height="10" rx="5" fill="#dfe3ea"/><rect x="400" y="805" width="180" height="10" rx="5" fill="#dfe3ea"/></g>'
    b += grain(1, WW, HH, 2400, "#000", 0.04)
    out.append(save("gr-desk", svg(WW, HH, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 1040, 360, 30, 0.3)
    b += f'<g transform="rotate(-6 600 600)"><rect x="250" y="180" width="700" height="860" rx="44" fill="{INK}"/><rect x="280" y="210" width="640" height="800" rx="20" fill="{PAPER}"/>'
    for d in range(7):
        b += f'<rect x="{305 + d * 88}" y="250" width="76" height="40" rx="8" fill="{COLS[d % 5]}"/>'
    for r in range(5):
        for d in range(7):
            on = random.Random(r * 7 + d).random() < 0.55
            b += f'<rect x="{305 + d * 88}" y="{320 + r * 130}" width="76" height="112" rx="10" fill="{"#ffffff" if not on else MINT}" stroke="#e1e4ec" stroke-width="2"/>'
            if on:
                b += f'<path d="M{325 + d * 88},{376 + r * 130} l14,14 l26,-30" stroke="{TEAL}" stroke-width="8" fill="none" stroke-linecap="round"/>'
    b += "</g>"
    b += f'<g transform="rotate(35 960 900)"><rect x="840" y="880" width="260" height="22" rx="11" fill="{CORAL}"/><path d="M1100,880 l30,11 l-30,11 z" fill="#ffffff"/></g>'
    out.append(save("gr-tablet", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + soft_shadow(600, 1000, 380, 30, 0.3)
    for i in range(4):
        b += f'<g transform="rotate({-12 + i * 8} 600 620)">' + grid_sheet(320 + i * 14, 260 + i * 30, 560, 700, i + 10, 9, 5) + "</g>"
    out.append(save("gr-stack", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="{INK}"/>'
    b += f'<rect x="100" y="100" width="1000" height="1000" rx="30" fill="#2a3052"/>'
    for i, c in enumerate([TEAL, CORAL, SUN]):
        b += f'<rect x="{140 + i * 320}" y="140" width="280" height="160" rx="18" fill="#353c66"/><rect x="{170 + i * 320}" y="180" width="120" height="16" rx="8" fill="#6d75a6"/><rect x="{170 + i * 320}" y="225" width="180" height="40" rx="10" fill="{c}"/>'
    b += f'<rect x="140" y="340" width="600" height="420" rx="18" fill="#353c66"/>' + bars(170, 400, 540, 320, [0.3, 0.45, 0.4, 0.6, 0.55, 0.75, 0.7, 0.9], [TEAL, MINT])
    b += f'<rect x="780" y="340" width="280" height="420" rx="18" fill="#353c66"/><circle cx="920" cy="550" r="100" fill="none" stroke="#4a5288" stroke-width="40"/>'
    b += f'<circle cx="920" cy="550" r="100" fill="none" stroke="{CORAL}" stroke-width="40" stroke-dasharray="420 1000" transform="rotate(-90 920 550)"/><circle cx="920" cy="550" r="100" fill="none" stroke="{SUN}" stroke-width="40" stroke-dasharray="0 420 140 1000" transform="rotate(-90 920 550)"/>'
    b += f'<rect x="140" y="800" width="920" height="260" rx="18" fill="#353c66"/>'
    b += "".join(f'<rect x="170" y="{830 + i * 55}" width="{860 - (i % 3) * 120}" height="30" rx="8" fill="{"#424a7c" if i % 2 else "#3d4472"}"/>' for i in range(4))
    out.append(save("gr-dashboard", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/>' + soft_shadow(600, 1080, 240, 26, 0.3)
    b += f'<rect x="380" y="120" width="440" height="940" rx="60" fill="{INK}"/><rect x="404" y="150" width="392" height="880" rx="42" fill="{PAPER}"/><rect x="540" y="164" width="120" height="24" rx="12" fill="{INK}"/>'
    for r, c in enumerate([TEAL, CORAL, SUN, LILAC, TEAL, CORAL]):
        y = 230 + r * 128
        b += f'<rect x="430" y="{y}" width="340" height="108" rx="18" fill="#ffffff"/><circle cx="480" cy="{y + 54}" r="26" fill="{c}"/><rect x="525" y="{y + 30}" width="140" height="14" rx="7" fill="#c9cddb"/>'
        b += "".join(f'<circle cx="{545 + k * 30}" cy="{y + 74}" r="9" fill="{c if (k + r) % 3 else "#e4e6ee"}"/>' for k in range(7))
    out.append(save("gr-phone", svg(W, W, b, DEFS)))

    out.append(save("gr-avatar", svg(800, 800, f'<rect width="800" height="800" fill="{MINT}"/>' + mark(400, 400, 260), DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
