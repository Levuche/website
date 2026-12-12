"""
Pictures for the Paper Compass example (a made-up writer of budget travel
guides): a backpacker's view over hills, a folded map, a guide cover, a
packed bag, a train ticket stub and stamps, and the mark. Shapes only.

    python3 paper_compass.py   ->  out/pc-*.jpg
"""

from draw import SHADOW_DEF, grain, rad, save, soft_shadow, svg

SKY, SUN, RUST, OLIVE, NAVY, PAPER, SAND = "#9fd3e6", "#ffcf5c", "#d4683a", "#7f9a4b", "#21364d", "#fbf3e2", "#e9d6ad"
BG1 = rad("bg1", [(0, "#fdf9ef"), (0.7, "#f3e6c8"), (1, "#e3c992")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#f1f8fb"), (0.7, "#d4eaf2"), (1, "#a1cfe1")], cx=0.5, cy=0.3, r=0.9)
BG3 = rad("bg3", [(0, "#fbf2ec"), (0.7, "#f2d4c3"), (1, "#e2a485")], cx=0.5, cy=0.3, r=0.9)
DEFS = "".join([SHADOW_DEF, BG1, BG2, BG3])
W = 1200


def compass(cx, cy, r, ring=NAVY, face=PAPER, needle=RUST):
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{ring}"/><circle cx="{cx}" cy="{cy}" r="{r * 0.84:.0f}" fill="{face}"/>'
    b += "".join(f'<path d="M{cx},{cy - r * 0.8} v{r * 0.1}" stroke="{ring}" stroke-width="{max(2, r * 0.03):.0f}" transform="rotate({a} {cx} {cy})"/>' for a in range(0, 360, 30))
    b += f'<path d="M{cx},{cy - r * 0.62} L{cx + r * 0.13},{cy} L{cx},{cy + r * 0.62} L{cx - r * 0.13},{cy} z" fill="{ring}" transform="rotate(35 {cx} {cy})"/>'
    b += f'<path d="M{cx},{cy - r * 0.62} L{cx + r * 0.13},{cy} L{cx - r * 0.13},{cy} z" fill="{needle}" transform="rotate(35 {cx} {cy})"/>'
    return b + f'<circle cx="{cx}" cy="{cy}" r="{r * 0.07:.0f}" fill="{SUN}"/>'


def folded_map(x, y, w, h, panels=4):
    pw = w / panels
    b = soft_shadow(x + w / 2, y + h + 20, w / 2, 24, 0.25)
    for i in range(panels):
        c = PAPER if i % 2 == 0 else "#efe3c8"
        b += f'<path d="M{x + i * pw},{y + (12 if i % 2 else 0)} h{pw} v{h} h{-pw} z" fill="{c}"/>'
    b += f'<path d="M{x + 20},{y + h * 0.7} C{x + w * 0.3},{y + h * 0.2} {x + w * 0.55},{y + h * 0.9} {x + w - 30},{y + h * 0.3}" stroke="{RUST}" stroke-width="8" stroke-dasharray="20 14" fill="none" stroke-linecap="round"/>'
    b += f'<path d="M{x + w * 0.15},{y + h * 0.15} q{w * 0.1},{h * 0.2} 0,{h * 0.35} q{-w * 0.08},{h * 0.15} {w * 0.05},{h * 0.3}" stroke="{SKY}" stroke-width="18" fill="none"/>'
    b += "".join(f'<circle cx="{x + w * px}" cy="{y + h * py}" r="16" fill="{OLIVE}" opacity="0.7"/>' for px, py in [(0.6, 0.2), (0.7, 0.75), (0.35, 0.6)])
    b += f'<path d="M{x + w - 30},{y + h * 0.3 - 60} c-30,0 -30,40 0,60 c30,-20 30,-60 0,-60 z" fill="{RUST}"/><circle cx="{x + w - 30}" cy="{y + h * 0.3 - 38}" r="10" fill="{PAPER}"/>'
    return b


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="{SKY}"/><circle cx="1200" cy="260" r="110" fill="{SUN}"/>'
    b += "".join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="34" fill="#ffffff" opacity="0.8"/>' for x, y, rx in [(300, 150, 120), (420, 130, 80), (900, 200, 110)])
    b += f'<path d="M0,520 L260,330 L480,480 L760,260 L1040,470 L1300,340 L1600,500 V900 H0 z" fill="#8fb3a6"/>'
    b += f'<path d="M0,620 Q400,480 800,600 T1600,580 V900 H0 z" fill="{OLIVE}"/><path d="M0,740 Q500,640 1000,730 T1600,720 V900 H0 z" fill="#5f7a35"/>'
    b += f'<path d="M640,900 Q760,760 1010,650 L1030,652 Q880,770 900,900 z" fill="{SAND}"/>'
    b += soft_shadow(470, 862, 130, 14, 0.3) + f'<path d="M370,860 v-160 q0,-40 40,-40 h120 q40,0 40,40 v160 z" fill="{RUST}"/><rect x="390" y="720" width="160" height="70" rx="14" fill="#b85530"/><path d="M420,660 q50,-60 100,0" stroke="#b85530" stroke-width="16" fill="none"/>'
    b += compass(1380, 780, 90)
    b += grain(1, WW, HH, 2600, "#000", 0.035)
    out.append(save("pc-hills", svg(WW, HH, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + folded_map(140, 300, 920, 600)
    out.append(save("pc-map", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + soft_shadow(600, 1020, 360, 36, 0.3)
    b += f'<rect x="300" y="170" width="600" height="840" rx="16" fill="{NAVY}"/><rect x="300" y="170" width="40" height="840" fill="#172738"/>'
    b += f'<rect x="380" y="260" width="460" height="320" rx="10" fill="{SKY}"/><circle cx="740" cy="340" r="44" fill="{SUN}"/><path d="M380,500 L520,400 L620,470 L720,380 L840,480 V580 H380 z" fill="{OLIVE}"/>'
    b += compass(610, 800, 110, SUN, NAVY, RUST)
    out.append(save("pc-guide", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/>' + soft_shadow(600, 1040, 380, 36, 0.3)
    b += f'<path d="M330,1030 V430 q0,-140 140,-140 h260 q140,0 140,140 V1030 z" fill="{OLIVE}"/><path d="M460,290 q0,-120 140,-120 q140,0 140,120" stroke="#5f7a35" stroke-width="30" fill="none"/>'
    b += f'<rect x="400" y="600" width="400" height="300" rx="40" fill="#6c8840"/><rect x="430" y="640" width="340" height="40" rx="20" fill="#5f7a35"/><rect x="580" y="700" width="40" height="60" rx="8" fill="{SUN}"/>'
    b += f'<rect x="300" y="420" width="600" height="60" rx="20" fill="{RUST}"/><rect x="270" y="980" width="660" height="60" rx="26" fill="#5f7a35"/>'
    b += f'<rect x="870" y="560" width="70" height="300" rx="35" fill="{SKY}"/><rect x="882" y="530" width="46" height="40" rx="10" fill="{NAVY}"/>'
    out.append(save("pc-pack", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="{PAPER}"/>' + soft_shadow(600, 900, 420, 36, 0.2)
    b += f'<g transform="rotate(-8 600 560)"><rect x="160" y="400" width="880" height="320" rx="24" fill="{RUST}"/><rect x="720" y="400" width="320" height="320" fill="#b85530"/>'
    b += "".join(f'<circle cx="720" cy="{420 + i * 28}" r="7" fill="{PAPER}"/>' for i in range(11))
    b += f'<rect x="220" y="460" width="320" height="34" rx="17" fill="{PAPER}"/><rect x="220" y="520" width="220" height="24" rx="12" fill="{PAPER}" opacity="0.6"/>'
    b += f'<path d="M230,630 h360" stroke="{PAPER}" stroke-width="10" stroke-dasharray="20 16"/><circle cx="880" cy="560" r="70" fill="none" stroke="{PAPER}" stroke-width="10"/>'
    b += f'<path d="M850,560 h60 l-20,-20 M910,560 l-20,20" stroke="{PAPER}" stroke-width="10" fill="none" stroke-linecap="round"/></g>'
    for i, (x, y, c, a) in enumerate([(230, 850, SKY, -10), (500, 900, SUN, 6), (780, 860, OLIVE, -4)]):
        b += f'<g transform="rotate({a} {x + 90} {y + 70})"><rect x="{x}" y="{y}" width="180" height="140" fill="#ffffff"/><rect x="{x + 14}" y="{y + 14}" width="152" height="112" fill="{c}"/>'
        b += f'<path d="M{x + 14},{y + 126} l50,-50 l30,30 l40,-50 l32,70 z" fill="{NAVY}" opacity="0.55"/></g>'
    out.append(save("pc-ticket", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + soft_shadow(600, 1010, 380, 36, 0.3) + compass(600, 600, 380)
    out.append(save("pc-compass", svg(W, W, b, DEFS)))

    a = f'<rect width="800" height="800" fill="{RUST}"/><circle cx="400" cy="400" r="300" fill="{PAPER}"/>' + compass(400, 400, 230, NAVY, PAPER, RUST)
    out.append(save("pc-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
