"""
Pictures for the DJ Saffra example (a made-up DJ in Berlin): a club scene,
a record, the decks, a mixer, headphones, a night poster and the mark.

    python3 dj_saffra.py   ->  out/ds-*.jpg
"""

import math
import random

from draw import SHADOW_DEF, grain, lin, rad, save, soft_shadow, svg

NIGHT = lin("night", [(0, "#120a24"), (1, "#2a0f3d")])
NIGHT2 = rad("night2", [(0, "#3a1257"), (0.7, "#1a0b2e"), (1, "#0d0718")], cx=0.5, cy=0.35, r=0.9)
SAFF = lin("saff", [(0, "#ffb547"), (1, "#ff5f3a")])
BEAM1 = lin("beam1", [(0, "#ff8a3d", 0.55), (1, "#ff8a3d", 0)])
BEAM2 = lin("beam2", [(0, "#7c5cff", 0.55), (1, "#7c5cff", 0)])
BEAM3 = lin("beam3", [(0, "#2ee6d6", 0.45), (1, "#2ee6d6", 0)])
METAL = lin("metal", [(0, "#3b3550"), (1, "#1f1a2e")])
GLOW = rad("glow", [(0, "#ff8a3d", 0.6), (1, "#ff8a3d", 0)])
DEFS = "".join([SHADOW_DEF, NIGHT, NIGHT2, SAFF, BEAM1, BEAM2, BEAM3, METAL, GLOW])
W = 1200


def record(cx, cy, r, label="#ff8a3d", spin=0):
    out = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#0b0b10"/>'
    for k in range(8, 46):
        rr = r * k / 48
        out += f'<circle cx="{cx}" cy="{cy}" r="{rr:.1f}" fill="none" stroke="#ffffff" stroke-opacity="{0.03 + (k % 3) * 0.015:.3f}" stroke-width="1.6"/>'
    out += f'<path d="M{cx},{cy} L{cx + r * math.cos(math.radians(spin - 20)):.0f},{cy + r * math.sin(math.radians(spin - 20)):.0f} A{r},{r} 0 0 1 {cx + r * math.cos(math.radians(spin + 15)):.0f},{cy + r * math.sin(math.radians(spin + 15)):.0f} Z" fill="#ffffff" opacity="0.06"/>'
    out += f'<circle cx="{cx}" cy="{cy}" r="{r * 0.33}" fill="{label}"/><circle cx="{cx}" cy="{cy}" r="{r * 0.04}" fill="#0b0b10"/>'
    out += f'<path d="M{cx - r * 0.2},{cy + r * 0.12} q{r * 0.2},{-r * 0.2} {r * 0.4},0" stroke="#0b0b10" stroke-width="{r * 0.025}" fill="none" opacity="0.6"/>'
    return out


def turntable(x, y, w, h, spin=0):
    out = soft_shadow(x + w / 2, y + h + 10, w * 0.55, 30, 0.5)
    out += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="26" fill="url(#metal)"/>'
    out += f'<rect x="{x}" y="{y}" width="{w}" height="12" rx="6" fill="#ffffff" opacity="0.08"/>'
    r = h * 0.42
    cx, cy = x + h * 0.52, y + h / 2
    out += f'<circle cx="{cx}" cy="{cy}" r="{r + 10}" fill="#14111f"/>' + record(cx, cy, r, spin=spin)
    ax, ay = x + w - 70, y + 70
    out += f'<circle cx="{ax}" cy="{ay}" r="26" fill="#55506b"/><path d="M{ax},{ay} L{ax - 30},{y + h - 120} L{cx + r * 0.6},{cy + r * 0.35}" stroke="#c9c4da" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    out += f'<rect x="{cx + r * 0.52}" y="{cy + r * 0.25}" width="34" height="22" rx="4" fill="#ff8a3d" transform="rotate(30 {cx + r * 0.6} {cy + r * 0.35})"/>'
    out += f'<rect x="{x + w - 60}" y="{y + h - 200}" width="18" height="150" rx="9" fill="#14111f"/><rect x="{x + w - 66}" y="{y + h - 140}" width="30" height="20" rx="5" fill="#c9c4da"/>'
    return out


def mixer(x, y, w, h):
    out = soft_shadow(x + w / 2, y + h + 10, w * 0.6, 26, 0.5)
    out += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="22" fill="url(#metal)"/>'
    cols = 4
    for c in range(cols):
        cx = x + w * (c + 0.5) / cols
        for k in range(4):
            kc = ["#ff8a3d", "#c9c4da", "#c9c4da", "#7c5cff"][k]
            out += f'<circle cx="{cx}" cy="{y + 60 + k * 62}" r="22" fill="#14111f"/><circle cx="{cx}" cy="{y + 60 + k * 62}" r="15" fill="{kc}"/><line x1="{cx}" y1="{y + 60 + k * 62}" x2="{cx + 9}" y2="{y + 48 + k * 62}" stroke="#14111f" stroke-width="4"/>'
        out += f'<rect x="{cx - 6}" y="{y + 330}" width="12" height="150" rx="6" fill="#14111f"/><rect x="{cx - 20}" y="{y + 360 + (c * 31) % 80}" width="40" height="22" rx="5" fill="#e8e4f4"/>'
        for m in range(10):
            on = m < 4 + c
            col = "#2ee6d6" if m < 6 else ("#ffb547" if m < 8 else "#ff5f3a")
            out += f'<rect x="{cx + 20}" y="{y + 470 - m * 14}" width="10" height="9" rx="2" fill="{col}" opacity="{1 if on else 0.15}"/>'
    out += f'<rect x="{x + w / 2 - 80}" y="{y + h - 70}" width="160" height="14" rx="7" fill="#14111f"/><rect x="{x + w / 2 - 20}" y="{y + h - 84}" width="40" height="40" rx="8" fill="#e8e4f4"/>'
    return out


def headphones(cx, cy, s):
    out = soft_shadow(cx, cy + 300 * s, 300 * s, 40 * s, 0.5)
    out += f'<path d="M{cx - 250 * s},{cy + 80 * s} C{cx - 260 * s},{cy - 300 * s} {cx + 260 * s},{cy - 300 * s} {cx + 250 * s},{cy + 80 * s}" stroke="#1f1a2e" stroke-width="{56 * s}" fill="none" stroke-linecap="round"/>'
    out += f'<path d="M{cx - 250 * s},{cy + 80 * s} C{cx - 260 * s},{cy - 300 * s} {cx + 260 * s},{cy - 300 * s} {cx + 250 * s},{cy + 80 * s}" stroke="#ffffff" stroke-opacity="0.1" stroke-width="{12 * s}" fill="none"/>'
    for sgn in (-1, 1):
        ex = cx + sgn * 250 * s
        out += f'<rect x="{ex - 95 * s}" y="{cy + 20 * s}" width="{190 * s}" height="{250 * s}" rx="{90 * s}" fill="#1f1a2e"/>'
        out += f'<rect x="{ex - 75 * s}" y="{cy + 40 * s}" width="{150 * s}" height="{210 * s}" rx="{72 * s}" fill="url(#saff)"/>'
        out += f'<circle cx="{ex}" cy="{cy + 145 * s}" r="{34 * s}" fill="#1f1a2e"/>'
    return out


def lights(w, h, seed):
    rnd = random.Random(seed)
    out = ""
    for i, g in enumerate(["beam1", "beam2", "beam3", "beam1", "beam2"]):
        x = w * (0.1 + i * 0.2)
        a = rnd.uniform(-25, 25)
        out += f'<polygon points="{x - 18},0 {x + 18},0 {x + 260},{h} {x - 260},{h}" fill="url(#{g})" transform="rotate({a:.0f} {x} 0)"/>'
    return out


def crowd(w, base, seed, n=40):
    rnd = random.Random(seed)
    out = ""
    for i in range(n):
        x = rnd.uniform(-40, w + 40)
        hh = rnd.uniform(110, 190)
        out += f'<circle cx="{x:.0f}" cy="{base - hh:.0f}" r="{rnd.uniform(28, 36):.0f}" fill="#07050d"/><rect x="{x - 48:.0f}" y="{base - hh + 26:.0f}" width="96" height="{hh + 20:.0f}" rx="40" fill="#07050d"/>'
        if rnd.random() < 0.3:
            side = rnd.choice([-1, 1])
            out += f'<path d="M{x + side * 30:.0f},{base - hh + 40:.0f} L{x + side * 70:.0f},{base - hh - 90:.0f}" stroke="#07050d" stroke-width="22" stroke-linecap="round"/>'
    return out


def flower_mark(cx, cy, r):
    out = ""
    for a in range(0, 360, 45):
        x = cx + r * 0.5 * math.cos(math.radians(a))
        y = cy + r * 0.5 * math.sin(math.radians(a))
        out += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r * 0.5:.1f}" ry="{r * 0.16:.1f}" fill="url(#saff)" transform="rotate({a} {x:.1f} {y:.1f})" opacity="0.9"/>'
    return out + f'<circle cx="{cx}" cy="{cy}" r="{r * 0.18}" fill="#120a24"/>'


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="url(#night2)"/>' + lights(WW, HH, 1)
    b += f'<ellipse cx="800" cy="520" rx="520" ry="200" fill="url(#glow)"/>'
    b += f'<rect x="420" y="470" width="760" height="40" rx="12" fill="#1f1a2e"/><rect x="460" y="510" width="680" height="200" fill="#14111f"/>'
    b += f'<circle cx="800" cy="380" r="46" fill="#07050d"/><path d="M730,470 q70,-70 140,0" fill="#07050d"/><path d="M752,330 q48,-40 96,0" stroke="#ff8a3d" stroke-width="12" fill="none"/>'
    b += crowd(WW, HH + 60, 2)
    b += grain(1, WW, HH, 2600, "#fff", 0.04)
    out.append(save("ds-club", svg(WW, HH, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#night)"/>' + soft_shadow(600, 1010, 420, 50, 0.6) + record(600, 600, 420, spin=30) + grain(2, W, W, 1600, "#fff", 0.04)
    out.append(save("ds-vinyl", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#night2)"/>' + turntable(110, 260, 980, 680, spin=200) + grain(3, W, W, 1600, "#fff", 0.04)
    out.append(save("ds-deck", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#night)"/>' + mixer(310, 200, 580, 800) + grain(4, W, W, 1600, "#fff", 0.04)
    out.append(save("ds-mixer", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="#ffb547"/><circle cx="600" cy="560" r="420" fill="#ff8a3d"/>' + headphones(600, 520, 1.25)
    out.append(save("ds-headphones", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#night2)"/>' + lights(W, W, 5) + flower_mark(600, 520, 330) + grain(6, W, W, 1600, "#fff", 0.04)
    for i in range(7):
        b += f'<rect x="{150 + i * 130}" y="{980 - (i * 53) % 160}" width="70" height="{60 + (i * 53) % 160}" rx="10" fill="#2ee6d6" opacity="0.75"/>'
    out.append(save("ds-poster", svg(W, W, b, DEFS)))

    a = '<rect width="800" height="800" fill="#120a24"/>' + flower_mark(400, 400, 280)
    out.append(save("ds-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
