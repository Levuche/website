"""
Pictures for the Kindred Mornings example (a made-up lifestyle creator in
Singapore): a sunny morning table, an open planner, a coffee and a pastry,
a shelf of plants, a tea and candle set and the mark. Shapes only, no words.

    python3 kindred_mornings.py   ->  out/km-*.jpg
"""

from draw import SHADOW_DEF, grain, rad, save, soft_shadow, svg

SAGE, CLAY, BUTTER, LINEN, TEAL, INK, LEAF = "#a3b18a", "#d98e73", "#f6dfa4", "#f8f3ea", "#2f5d62", "#2b2b2b", "#5d8a5a"
BG1 = rad("bg1", [(0, "#fffaf0"), (0.7, "#f9ebc9"), (1, "#f1d58e")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#f6f8f1"), (0.7, "#e1e8d4"), (1, "#c3d0ad")], cx=0.5, cy=0.3, r=0.9)
BG3 = rad("bg3", [(0, "#fdf4ef"), (0.7, "#f5d9cc"), (1, "#e8b39c")], cx=0.5, cy=0.3, r=0.9)
DEFS = "".join([SHADOW_DEF, BG1, BG2, BG3])
W = 1200


def mug(cx, cy, s, c):
    return (
        f'<rect x="{cx - 90 * s}" y="{cy - 110 * s}" width="{180 * s}" height="{200 * s}" rx="{30 * s}" fill="{c}"/>'
        f'<path d="M{cx + 90 * s},{cy - 60 * s} q{70 * s},0 {70 * s},{50 * s} q0,{50 * s} {-70 * s},{50 * s}" stroke="{c}" stroke-width="{24 * s:.0f}" fill="none"/>'
        f'<ellipse cx="{cx}" cy="{cy - 110 * s}" rx="{90 * s}" ry="{20 * s}" fill="#6b4226"/>'
        + "".join(f'<path d="M{cx + dx * s},{cy - 140 * s} c{-25 * s},{-35 * s} {25 * s},{-70 * s} 0,{-110 * s}" stroke="#ffffff" stroke-width="{10 * s:.0f}" fill="none" stroke-linecap="round" opacity="0.75"/>' for dx in (-30, 30))
    )


def plant(cx, base, s, pot=CLAY, kind=0):
    b = f'<path d="M{cx - 70 * s},{base - 120 * s} h{140 * s} l{-18 * s},{120 * s} h{-104 * s} z" fill="{pot}"/>'
    if kind == 0:
        for a in (-60, -30, 0, 30, 60):
            b += f'<path d="M{cx},{base - 120 * s} q{a * 1.5 * s},{-100 * s} {a * 2.2 * s},{-200 * s} q{-a * 0.2 * s},{100 * s} {-a * 2.2 * s},{200 * s} z" fill="{LEAF}"/>'
    elif kind == 1:
        b += f'<ellipse cx="{cx}" cy="{base - 230 * s}" rx="{90 * s}" ry="{120 * s}" fill="{SAGE}"/><ellipse cx="{cx - 60 * s}" cy="{base - 180 * s}" rx="{60 * s}" ry="{80 * s}" fill="{LEAF}"/>'
    else:
        b += "".join(f'<path d="M{cx},{base - 120 * s} q{(i - 2) * 30 * s},{40 * s} {(i - 2) * 50 * s},{140 * s}" stroke="{LEAF}" stroke-width="{12 * s:.0f}" fill="none"/>' for i in range(5))
        b += "".join(f'<circle cx="{cx + (i - 2) * 50 * s}" cy="{base + 20 * s}" r="{16 * s}" fill="{SAGE}"/>' for i in range(5))
    return b


def sun_window(x, y, w, h):
    b = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{w / 2:.0f}" fill="#fff3d0"/><circle cx="{x + w * 0.5}" cy="{y + h * 0.55}" r="{w * 0.22:.0f}" fill="{BUTTER}"/>'
    return b + f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{w / 2:.0f}" fill="none" stroke="#e6d8c2" stroke-width="16"/><path d="M{x + w / 2},{y} V{y + h}" stroke="#e6d8c2" stroke-width="10"/>'


def mark(cx, cy, r):
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{TEAL}"/><circle cx="{cx}" cy="{cy - r * 0.1}" r="{r * 0.3:.0f}" fill="{BUTTER}"/>'
    b += "".join(f'<path d="M{cx},{cy - r * 0.48} v{-r * 0.14}" stroke="{BUTTER}" stroke-width="{r * 0.05:.0f}" stroke-linecap="round" transform="rotate({a} {cx} {cy - r * 0.1})"/>' for a in range(-90, 91, 30))
    b += f'<rect x="{cx - r * 0.75}" y="{cy + r * 0.1}" width="{r * 1.5}" height="{r}" fill="{LINEN}"/>'
    b += f'<path d="M{cx - r * 0.5},{cy + r * 0.28} q{r * 0.25},{-r * 0.12} {r * 0.5},0 t{r * 0.5},0" stroke="{TEAL}" stroke-width="{r * 0.05:.0f}" fill="none" stroke-linecap="round"/>'
    return f'<clipPath id="mc"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath><g clip-path="url(#mc)">{b}</g>'


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="{LINEN}"/>' + sun_window(1080, 60, 340, 470)
    b += f'<path d="M1100,530 L700,900 H1300 L1420,530 z" fill="#fff1c4" opacity="0.45"/>'
    b += f'<rect x="0" y="600" width="{WW}" height="300" fill="#e7d4bb"/><rect x="0" y="600" width="{WW}" height="14" fill="#d8c2a4"/>'
    b += plant(240, 600, 1.2, CLAY, 0) + plant(1500, 600, 0.9, "#e9dcc8", 1)
    b += soft_shadow(700, 830, 220, 20, 0.25) + f'<g transform="rotate(-6 700 740)"><rect x="520" y="650" width="360" height="200" rx="10" fill="{SAGE}"/><rect x="540" y="665" width="320" height="170" rx="6" fill="#ffffff"/>'
    b += "".join(f'<rect x="570" y="{690 + i * 30}" width="{240 - (i * 47) % 90}" height="10" rx="5" fill="#d9d3c7"/>' for i in range(5)) + "</g>"
    b += soft_shadow(1000, 840, 110, 14, 0.3) + mug(1000, 770, 0.6, TEAL)
    b += f'<ellipse cx="380" cy="800" rx="120" ry="34" fill="#ffffff"/><path d="M300,790 q80,-70 160,0 q-80,30 -160,0 z" fill="#e2a44a"/>'
    b += grain(1, WW, HH, 2600, "#000", 0.035)
    out.append(save("km-morning", svg(WW, HH, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + soft_shadow(600, 1000, 480, 40, 0.3)
    b += f'<rect x="110" y="250" width="980" height="700" rx="26" fill="{TEAL}"/><rect x="140" y="275" width="450" height="650" rx="10" fill="{LINEN}"/><rect x="610" y="275" width="450" height="650" rx="10" fill="#fffdf8"/>'
    for r in range(5):
        for c in range(7):
            b += f'<rect x="{170 + c * 58}" y="{330 + r * 64}" width="44" height="50" rx="8" fill="{[SAGE, BUTTER, CLAY, "#ece5d8"][(r * 7 + c) % 4] if (r * 7 + c) % 3 == 0 else "#ece5d8"}"/>'
    b += "".join(f'<rect x="660" y="{340 + i * 70}" width="44" height="44" rx="10" fill="none" stroke="{TEAL}" stroke-width="6"/><rect x="730" y="{352 + i * 70}" width="{260 - (i * 61) % 110}" height="20" rx="10" fill="#d9d3c7"/>' for i in range(7))
    b += f'<rect x="560" y="200" width="80" height="150" rx="6" fill="{CLAY}"/>'
    out.append(save("km-planner", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 980, 440, 40, 0.3)
    b += f'<ellipse cx="600" cy="900" rx="440" ry="110" fill="#ffffff"/>' + mug(470, 820, 1.4, CLAY)
    b += f'<path d="M700,860 q150,-170 300,0 q-150,60 -300,0 z" fill="#e2a44a"/><path d="M760,830 q90,-90 180,0" stroke="#c98a2e" stroke-width="10" fill="none"/>'
    out.append(save("km-coffee", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="{LINEN}"/>'
    for i, y in enumerate([480, 900]):
        b += f'<rect x="120" y="{y}" width="960" height="24" rx="8" fill="#c8a982"/>'
        for j in range(3):
            b += plant(260 + j * 340, y, 0.9 + (j % 2) * 0.15, [CLAY, "#e9dcc8", TEAL][(i + j) % 3], (i + j) % 3)
    out.append(save("km-plants", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/>' + soft_shadow(600, 1000, 460, 40, 0.3)
    b += f'<rect x="140" y="880" width="920" height="40" rx="20" fill="#c8a982"/>'
    b += f'<rect x="220" y="620" width="200" height="260" rx="20" fill="{LINEN}"/><path d="M320,620 v-50" stroke="{INK}" stroke-width="8"/><path d="M320,570 q-40,-60 0,-130 q40,70 0,130 z" fill="{BUTTER}"/><path d="M320,560 q-18,-30 0,-70 q18,40 0,70 z" fill="#f29e4c"/>'
    b += f'<path d="M520,620 q0,260 210,260 q210,0 210,-260 z" fill="{TEAL}"/><path d="M940,660 q90,0 90,70 q0,70 -100,70" stroke="{TEAL}" stroke-width="24" fill="none"/><path d="M560,620 l-60,-60" stroke="{TEAL}" stroke-width="24" stroke-linecap="round"/><ellipse cx="730" cy="620" rx="210" ry="30" fill="#1f4448"/><rect x="700" y="560" width="60" height="40" rx="12" fill="{TEAL}"/>'
    b += "".join(f'<path d="M{x},520 c-25,-35 25,-70 0,-110" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.7" stroke-linecap="round"/>' for x in (690, 760))
    out.append(save("km-ritual", svg(W, W, b, DEFS)))

    a = f'<rect width="800" height="800" fill="{LINEN}"/>' + mark(400, 400, 300)
    out.append(save("km-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
