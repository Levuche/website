"""
Pictures for the Wren Calloway example (a made-up singer-songwriter in
Nashville): a small stage with string lights, a record, an acoustic guitar,
show tickets, a songwriting notebook and the mark. Shapes only, no words.

    python3 wren_calloway.py   ->  out/wc-*.jpg
"""

from draw import SHADOW_DEF, grain, lin, rad, save, soft_shadow, svg

NIGHT, MUSTARD, RUST, DENIM, CREAM, WOOD, INK = "#1e2a44", "#e0a73a", "#b5543a", "#4b6a8f", "#f6efe3", "#c98a4b", "#141b2d"
BG1 = rad("bg1", [(0, "#fbf4e6"), (0.7, "#f2dfb8"), (1, "#e4c283")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#eef2f8"), (0.7, "#cfdaea"), (1, "#a9bdd8")], cx=0.5, cy=0.3, r=0.9)
BG3 = rad("bg3", [(0, "#fbefe9"), (0.7, "#f0cfc2"), (1, "#e0a690")], cx=0.5, cy=0.3, r=0.9)
SPOT = rad("spot", [(0, "#fff2c9", 0.9), (1, "#fff2c9", 0)], cx=0.5, cy=0.5, r=0.5)
GBODY = lin("gbody", [(0, "#e3a865"), (1, "#b9773b")])
DEFS = "".join([SHADOW_DEF, BG1, BG2, BG3, SPOT, GBODY])
W = 1200


def guitar(cx, cy, s, a=0):
    b = f'<g transform="rotate({a} {cx} {cy})">'
    b += f'<rect x="{cx - 22 * s}" y="{cy - 520 * s}" width="{44 * s}" height="{420 * s}" fill="#5a3a22"/>'
    b += f'<rect x="{cx - 34 * s}" y="{cy - 620 * s}" width="{68 * s}" height="{110 * s}" rx="{14 * s}" fill="#3a2414"/>'
    b += "".join(f'<circle cx="{cx + side * 44 * s}" cy="{cy - (600 - i * 34) * s}" r="{9 * s}" fill="#d6d6d6"/>' for side in (-1, 1) for i in range(3))
    b += f'<circle cx="{cx}" cy="{cy}" r="{170 * s}" fill="url(#gbody)"/><circle cx="{cx}" cy="{cy - 170 * s}" r="{130 * s}" fill="url(#gbody)"/>'
    b += f'<circle cx="{cx}" cy="{cy - 130 * s}" r="{50 * s}" fill="{INK}"/><circle cx="{cx}" cy="{cy - 130 * s}" r="{60 * s}" fill="none" stroke="#7a4a22" stroke-width="{8 * s}"/>'
    b += f'<rect x="{cx - 60 * s}" y="{cy + 40 * s}" width="{120 * s}" height="{22 * s}" rx="{6 * s}" fill="#3a2414"/>'
    b += "".join(f'<path d="M{cx + (i - 2.5) * 7 * s:.1f},{cy - 590 * s:.0f} V{cy + 50 * s:.0f}" stroke="#f1f1f1" stroke-width="{1.8 * s:.1f}"/>' for i in range(6))
    return b + "</g>"


def lights(y, w, n, amp=40):
    b = f'<path d="M0,{y} ' + " ".join(f"Q{(i + 0.5) * w / n:.0f},{y + amp} {(i + 1) * w / n:.0f},{y}" for i in range(n)) + '" stroke="#2b2b2b" stroke-width="4" fill="none"/>'
    for i in range(n):
        for t in (0.25, 0.5, 0.75):
            x = (i + t) * w / n
            yy = y + amp * (1 - (2 * t - 1) ** 2) * 0.5
            b += f'<circle cx="{x:.0f}" cy="{yy + 14:.0f}" r="11" fill="#ffd98a"/><circle cx="{x:.0f}" cy="{yy + 14:.0f}" r="26" fill="#ffd98a" opacity="0.25"/>'
    return b


def record(cx, cy, r):
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{INK}"/>'
    b += "".join(f'<circle cx="{cx}" cy="{cy}" r="{r * k:.0f}" fill="none" stroke="#2b354d" stroke-width="3"/>' for k in (0.9, 0.8, 0.7, 0.6, 0.5))
    b += f'<circle cx="{cx}" cy="{cy}" r="{r * 0.34:.0f}" fill="{MUSTARD}"/><circle cx="{cx}" cy="{cy}" r="{r * 0.04:.0f}" fill="{CREAM}"/>'
    b += f'<path d="M{cx - r * 0.7:.0f},{cy - r * 0.5:.0f} q{r * 0.3:.0f},{-r * 0.3:.0f} {r * 0.6:.0f},{-r * 0.36:.0f}" stroke="#ffffff" stroke-width="{r * 0.03:.0f}" fill="none" opacity="0.25"/>'
    return b


def bird(cx, cy, s, colour):
    return (
        f'<path d="M{cx - 90 * s},{cy} q{60 * s},{-90 * s} {150 * s},{-40 * s} l{50 * s},{-10 * s} l{-40 * s},{30 * s} q{-20 * s},{80 * s} {-110 * s},{70 * s} l{-60 * s},{30 * s} z" fill="{colour}"/>'
        f'<circle cx="{cx + 40 * s}" cy="{cy - 40 * s}" r="{7 * s}" fill="{CREAM}"/>'
    )


def mark(cx, cy, r):
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{NIGHT}"/>'
    b += f'<path d="M{cx},{cy + r * 0.62} q{-r * 0.55},{-r * 0.5} {-r * 0.42},{-r * 0.95} q{r * 0.42},{-r * 0.2} {r * 0.84},0 q{r * 0.13},{r * 0.45} {-r * 0.42},{r * 0.95} z" fill="{MUSTARD}"/>'
    b += bird(cx + r * 0.05, cy - r * 0.05, r / 330, NIGHT)
    return b


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="{NIGHT}"/><rect x="0" y="0" width="{WW}" height="640" fill="#24324f"/>'
    b += "".join(f'<rect x="{i * 160}" y="0" width="80" height="640" fill="#21304b"/>' for i in range(10))
    b += lights(60, WW, 5, 70)
    b += f'<ellipse cx="800" cy="520" rx="520" ry="420" fill="url(#spot)"/>'
    b += f'<rect x="0" y="640" width="{WW}" height="260" fill="#6b4226"/>' + "".join(f'<rect x="0" y="{660 + i * 60}" width="{WW}" height="4" fill="#57351e"/>' for i in range(4))
    b += f'<rect x="180" y="560" width="440" height="200" rx="20" fill="#7a2f22"/><rect x="200" y="580" width="400" height="160" rx="14" fill="#9a3e2c"/>'
    b += f'<path d="M760,760 V300" stroke="#c0c4cc" stroke-width="12"/><path d="M700,760 l60,-60 l60,60" stroke="#c0c4cc" stroke-width="12" fill="none"/><rect x="740" y="250" width="40" height="70" rx="20" fill="#2b2b2b"/><path d="M760,300 l90,-40" stroke="#c0c4cc" stroke-width="8"/>'
    b += soft_shadow(1150, 790, 160, 18, 0.35) + guitar(1150, 600, 0.75, 8) + f'<path d="M1080,780 l70,-110 l70,110" stroke="#2b2b2b" stroke-width="12" fill="none"/>'
    b += f'<rect x="340" y="640" width="90" height="150" rx="10" fill="{CREAM}"/><circle cx="385" cy="690" r="16" fill="{RUST}"/>'
    b += grain(1, WW, HH, 2600, "#000", 0.06)
    out.append(save("wc-stage", svg(WW, HH, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 1020, 440, 40, 0.35)
    b += f'<rect x="140" y="220" width="620" height="620" rx="10" fill="{DENIM}"/><circle cx="450" cy="460" r="150" fill="{MUSTARD}"/><path d="M140,640 q160,-80 310,-20 t310,-30 V840 H140 z" fill="{NIGHT}"/>' + bird(470, 610, 0.9, RUST)
    b += record(790, 560, 330)
    out.append(save("wc-vinyl", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + soft_shadow(600, 1060, 260, 30, 0.35) + guitar(600, 860, 1.25, -12)
    out.append(save("wc-guitar", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/>' + soft_shadow(600, 980, 440, 36, 0.3)
    for i, (c, a, y) in enumerate([(MUSTARD, -10, 330), (CREAM, 4, 560), (DENIM, -4, 780)]):
        b += f'<g transform="rotate({a} 600 {y})"><rect x="180" y="{y - 110}" width="840" height="220" rx="20" fill="{c}"/>'
        b += f'<circle cx="760" cy="{y - 110}" r="26" fill="#e9b9a6"/><circle cx="760" cy="{y + 110}" r="26" fill="#e9b9a6"/><path d="M760,{y - 80} V{y + 80}" stroke="{NIGHT}" stroke-width="6" stroke-dasharray="14 12" opacity="0.5"/>'
        b += f'<rect x="240" y="{y - 60}" width="380" height="34" rx="17" fill="{NIGHT}" opacity="0.7"/><rect x="240" y="{y + 4}" width="260" height="24" rx="12" fill="{NIGHT}" opacity="0.35"/>'
        b += f'<circle cx="890" cy="{y}" r="46" fill="{RUST if i != 0 else NIGHT}"/></g>'
    out.append(save("wc-tickets", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="#8a5a33"/>' + "".join(f'<rect x="0" y="{i * 140}" width="{W}" height="5" fill="#734a29"/>' for i in range(9))
    b += soft_shadow(600, 1020, 420, 40, 0.4) + f'<g transform="rotate(-5 600 600)"><rect x="200" y="180" width="800" height="820" rx="16" fill="{CREAM}"/><rect x="200" y="180" width="60" height="820" fill="{RUST}"/>'
    b += "".join(f'<path d="M300,{300 + i * 70} H{940 - (i * 53) % 180}" stroke="#9aa6bd" stroke-width="10" stroke-linecap="round" opacity="0.8"/>' for i in range(9))
    b += f'<path d="M320,300 q40,-40 80,0 t80,0" stroke="{RUST}" stroke-width="8" fill="none"/></g>'
    b += f'<g transform="rotate(35 900 800)"><rect x="880" y="420" width="40" height="560" rx="10" fill="{MUSTARD}"/><path d="M880,980 l20,60 l20,-60 z" fill="#e9c9a0"/><rect x="880" y="420" width="40" height="50" fill="#e48a8a"/></g>'
    b += f'<circle cx="980" cy="260" r="110" fill="#ffffff" opacity="0.85"/><circle cx="980" cy="260" r="80" fill="#6b3b1d"/>'
    out.append(save("wc-notebook", svg(W, W, b, DEFS)))

    a = f'<rect width="800" height="800" fill="{CREAM}"/>' + mark(400, 400, 300)
    out.append(save("wc-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
