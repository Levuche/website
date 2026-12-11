"""
Pictures for the Forty Strong example (Dana Kell, a made-up strength coach in
Toronto for people over 40): a studio scene, kettlebell, dumbbells, mobility
kit, a coaching clipboard, running shoes for the free warm-up and the mark.

    python3 forty_strong.py   ->  out/fs-*.jpg
"""

import math

from draw import SHADOW_DEF, grain, lin, rad, save, soft_shadow, svg

IRON = rad("iron", [(0, "#5c6670"), (0.55, "#2f363d"), (1, "#15191d")], cx=0.38, cy=0.32, r=0.75)
IRON2 = lin("iron2", [(0, "#4a535c"), (1, "#1b2025")])
GRIP = lin("grip", [(0, "#c9ced3"), (0.5, "#8c949b"), (1, "#5d656c")])
ORANGE = rad("orange", [(0, "#ff9a57"), (0.6, "#e8631f"), (1, "#b0420f")], cx=0.4, cy=0.3, r=0.75)
TEAL = rad("teal", [(0, "#4fa894"), (0.6, "#1f6f5c"), (1, "#124637")], cx=0.4, cy=0.3, r=0.75)
MAT = lin("mat", [(0, "#2f7f6a"), (1, "#1c5546")])
WOOD = lin("wood", [(0, "#d8b48a"), (1, "#b98c5d")])
BG = rad("bg", [(0, "#f6f8f2"), (0.7, "#e7ecdf"), (1, "#d3dbc7")], cx=0.5, cy=0.3, r=0.85)
BGO = rad("bgo", [(0, "#fff3e8"), (0.7, "#fbe0c9"), (1, "#f2c6a2")], cx=0.5, cy=0.3, r=0.85)
BGT = rad("bgt", [(0, "#eef6f3"), (0.7, "#d5e8e1"), (1, "#b6d5ca")], cx=0.5, cy=0.3, r=0.85)
WALL = lin("wall", [(0, "#eef1ea"), (1, "#dfe5d7")])
SKY = lin("sky", [(0, "#cfe3ee"), (1, "#f4f0e2")])
PAPER = lin("paper", [(0, "#ffffff"), (1, "#f1f1ea")])
DEFS = "".join([SHADOW_DEF, IRON, IRON2, GRIP, ORANGE, TEAL, MAT, WOOD, BG, BGO, BGT, WALL, SKY, PAPER])
W = 1200


def kettlebell(cx, cy, s=1.0, body="iron", label=None):
    r = 200 * s
    out = soft_shadow(cx, cy + r * 0.95, r * 1.05, r * 0.18, 0.35)
    # handle
    out += (
        f'<path d="M{cx - r * 0.62},{cy - r * 0.55} C{cx - r * 0.7},{cy - r * 1.55} {cx + r * 0.7},{cy - r * 1.55} {cx + r * 0.62},{cy - r * 0.55}" '
        f'stroke="url(#iron2)" stroke-width="{r * 0.26}" fill="none" stroke-linecap="round"/>'
    )
    out += (
        f'<path d="M{cx - r * 0.5},{cy - r * 0.75} C{cx - r * 0.55},{cy - r * 1.38} {cx + r * 0.55},{cy - r * 1.38} {cx + r * 0.5},{cy - r * 0.75}" '
        f'stroke="#ffffff" stroke-opacity="0.18" stroke-width="{r * 0.05}" fill="none" stroke-linecap="round"/>'
    )
    out += f'<path d="M{cx - r},{cy} A{r},{r * 0.98} 0 1 1 {cx + r},{cy} C{cx + r},{cy + r * 0.62} {cx + r * 0.7},{cy + r * 0.86} {cx},{cy + r * 0.86} C{cx - r * 0.7},{cy + r * 0.86} {cx - r},{cy + r * 0.62} {cx - r},{cy} Z" fill="url(#{body})"/>'
    out += f'<ellipse cx="{cx - r * 0.35}" cy="{cy - r * 0.35}" rx="{r * 0.28}" ry="{r * 0.18}" fill="#ffffff" opacity="0.18" transform="rotate(-30 {cx - r * 0.35} {cy - r * 0.35})"/>'
    if label:
        out += f'<rect x="{cx - r * 0.38}" y="{cy + r * 0.05}" width="{r * 0.76}" height="{r * 0.38}" rx="{r * 0.08}" fill="#ffffff" opacity="0.92"/>'
        out += f'<text x="{cx}" y="{cy + r * 0.34}" font-family="DejaVu Sans" font-weight="bold" font-size="{r * 0.27}" text-anchor="middle" fill="#1b2025">{label}</text>'
    return out


def dumbbell(cx, cy, s=1.0, rot=0, colour="iron"):
    L = 330 * s
    out = soft_shadow(cx, cy + 95 * s, L * 0.95, 34 * s, 0.32)
    g = f'<rect x="{cx - L * 0.55}" y="{cy - 22 * s}" width="{L * 1.1}" height="{44 * s}" rx="{20 * s}" fill="url(#grip)"/>'
    for i in range(14):
        x = cx - L * 0.38 + i * L * 0.76 / 13
        g += f'<line x1="{x:.1f}" y1="{cy - 18 * s:.1f}" x2="{x + 10 * s:.1f}" y2="{cy + 18 * s:.1f}" stroke="#5d656c" stroke-width="{3 * s:.1f}" opacity="0.6"/>'
    for side in (-1, 1):
        for k, (w, h) in enumerate([(70, 230), (55, 190)]):
            x = cx + side * (L * 0.55 + k * 60 * s) - (w * s if side < 0 else 0) * 0 - (w * s / 2)
            x = cx + side * (L * 0.5 + 40 * s + k * 62 * s) - w * s / 2
            g += f'<rect x="{x:.1f}" y="{cy - h * s / 2:.1f}" width="{w * s:.1f}" height="{h * s:.1f}" rx="{18 * s:.1f}" fill="url(#{colour})"/>'
            g += f'<rect x="{x + 8 * s:.1f}" y="{cy - h * s / 2 + 14 * s:.1f}" width="{10 * s:.1f}" height="{h * s - 28 * s:.1f}" rx="{5 * s:.1f}" fill="#ffffff" opacity="0.18"/>'
    return out + f'<g transform="rotate({rot} {cx} {cy})">{g}</g>'


def mat_roll(cx, cy, s=1.0):
    r = 95 * s
    L = 520 * s
    out = soft_shadow(cx, cy + r * 1.05, L * 0.62, r * 0.3, 0.3)
    out += f'<rect x="{cx - L / 2}" y="{cy - r}" width="{L}" height="{2 * r}" rx="{r * 0.2}" fill="url(#mat)"/>'
    out += f'<rect x="{cx - L / 2}" y="{cy - r * 0.75}" width="{L}" height="{r * 0.25}" fill="#ffffff" opacity="0.12"/>'
    out += f'<ellipse cx="{cx + L / 2}" cy="{cy}" rx="{r * 0.42}" ry="{r}" fill="#2f7f6a"/>'
    for i in range(1, 5):
        out += f'<ellipse cx="{cx + L / 2}" cy="{cy}" rx="{r * 0.42 * i / 5}" ry="{r * i / 5}" fill="none" stroke="#155040" stroke-width="{4 * s}"/>'
    for x in (cx - L * 0.28, cx + L * 0.22):
        out += f'<rect x="{x}" y="{cy - r - 6 * s}" width="{34 * s}" height="{2 * r + 12 * s}" rx="{8 * s}" fill="#e8631f"/>'
    return out


def foam_roller(cx, cy, s=1.0):
    r = 110 * s
    L = 480 * s
    out = soft_shadow(cx, cy + r, L * 0.6, r * 0.28, 0.3)
    out += f'<rect x="{cx - L / 2}" y="{cy - r}" width="{L}" height="{2 * r}" rx="{r * 0.3}" fill="url(#orange)"/>'
    for i in range(9):
        x = cx - L / 2 + 30 * s + i * (L - 60 * s) / 8
        out += f'<rect x="{x - 9 * s}" y="{cy - r + 10 * s}" width="{18 * s}" height="{2 * r - 20 * s}" rx="{9 * s}" fill="#b0420f" opacity="0.45"/>'
    out += f'<ellipse cx="{cx + L / 2}" cy="{cy}" rx="{r * 0.4}" ry="{r}" fill="#ff9a57"/><ellipse cx="{cx + L / 2}" cy="{cy}" rx="{r * 0.16}" ry="{r * 0.4}" fill="#b0420f"/>'
    return out


def band(cx, cy, s=1.0, colour="#1f6f5c"):
    return (
        f'<ellipse cx="{cx}" cy="{cy}" rx="{200 * s}" ry="{120 * s}" fill="none" stroke="{colour}" stroke-width="{34 * s}"/>'
        f'<ellipse cx="{cx - 10 * s}" cy="{cy - 8 * s}" rx="{200 * s}" ry="{120 * s}" fill="none" stroke="#ffffff" stroke-opacity="0.15" stroke-width="{8 * s}"/>'
    )


def clipboard(cx, cy, s=1.0):
    w, h = 520 * s, 680 * s
    x, y = cx - w / 2, cy - h / 2
    out = soft_shadow(cx, cy + h / 2 + 10 * s, w * 0.6, 40 * s, 0.3)
    out += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{30 * s}" fill="url(#wood)"/>'
    out += f'<rect x="{x + 34 * s}" y="{y + 60 * s}" width="{w - 68 * s}" height="{h - 94 * s}" rx="{10 * s}" fill="url(#paper)"/>'
    out += f'<rect x="{cx - 90 * s}" y="{y - 20 * s}" width="{180 * s}" height="{80 * s}" rx="{16 * s}" fill="#9aa3ab"/><rect x="{cx - 60 * s}" y="{y - 6 * s}" width="{120 * s}" height="{24 * s}" rx="{10 * s}" fill="#5d656c"/>'
    rows = ["Squat", "Hinge", "Push", "Pull", "Carry"]
    for i, _ in enumerate(rows):
        yy = y + 150 * s + i * 95 * s
        out += f'<rect x="{x + 70 * s}" y="{yy - 22 * s}" width="{44 * s}" height="{44 * s}" rx="{10 * s}" fill="none" stroke="#1f6f5c" stroke-width="{6 * s}"/>'
        if i < 3:
            out += f'<path d="M{x + 78 * s},{yy} l{12 * s},{14 * s} l{22 * s},{-28 * s}" stroke="#e8631f" stroke-width="{8 * s}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
        out += f'<rect x="{x + 140 * s}" y="{yy - 10 * s}" width="{(230 - i * 18) * s}" height="{20 * s}" rx="{10 * s}" fill="#c9d3cc"/>'
        out += f'<rect x="{x + 400 * s}" y="{yy - 10 * s}" width="{50 * s}" height="{20 * s}" rx="{10 * s}" fill="#e6ebe3"/>'
    return out


def stopwatch(cx, cy, s=1.0):
    r = 120 * s
    out = soft_shadow(cx, cy + r * 1.05, r, r * 0.22, 0.3)
    out += f'<rect x="{cx - 26 * s}" y="{cy - r - 48 * s}" width="{52 * s}" height="{40 * s}" rx="{10 * s}" fill="#5d656c"/>'
    out += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#2f363d"/><circle cx="{cx}" cy="{cy}" r="{r * 0.82}" fill="#ffffff"/>'
    for i in range(12):
        a = math.radians(i * 30)
        out += f'<line x1="{cx + r * 0.7 * math.cos(a):.1f}" y1="{cy + r * 0.7 * math.sin(a):.1f}" x2="{cx + r * 0.78 * math.cos(a):.1f}" y2="{cy + r * 0.78 * math.sin(a):.1f}" stroke="#2f363d" stroke-width="{5 * s}"/>'
    out += f'<path d="M{cx},{cy} L{cx},{cy - r * 0.78} A{r * 0.78},{r * 0.78} 0 0 1 {cx + r * 0.78},{cy} Z" fill="#e8631f" opacity="0.35"/>'
    out += f'<line x1="{cx}" y1="{cy}" x2="{cx + r * 0.55}" y2="{cy - r * 0.35}" stroke="#e8631f" stroke-width="{8 * s}" stroke-linecap="round"/><circle cx="{cx}" cy="{cy}" r="{12 * s}" fill="#2f363d"/>'
    return out


def shoe(cx, cy, s=1.0, colour="#1f6f5c", flip=False):
    sx = -1 if flip else 1
    p = (
        f"M-260,60 C-270,20 -250,-30 -200,-40 L-80,-60 C-40,-120 40,-140 90,-110 L150,-60 C200,-50 260,-20 270,30 "
        f"L270,60 Z"
    )
    out = soft_shadow(cx, cy + 90 * s, 290 * s, 30 * s, 0.3)
    g = f'<path d="{p}" fill="{colour}"/>'
    g += '<rect x="-275" y="55" width="555" height="45" rx="20" fill="#f4f1ea"/><rect x="-275" y="88" width="555" height="16" rx="8" fill="#e8631f"/>'
    for i in range(4):
        g += f'<line x1="{-40 + i * 34}" y1="{-80 + i * 8}" x2="{-10 + i * 34}" y2="{-40 + i * 8}" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>'
    g += '<path d="M-200,10 C-100,-10 40,30 200,0" stroke="#ffffff" stroke-width="14" fill="none" opacity="0.6"/>'
    return out + f'<g transform="translate({cx} {cy}) scale({sx * s} {s})">{g}</g>'


def window_light(x, y, w, h):
    out = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="url(#sky)"/>'
    out += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="none" stroke="#c9d1c2" stroke-width="14"/>'
    out += f'<line x1="{x + w / 2}" y1="{y}" x2="{x + w / 2}" y2="{y + h}" stroke="#c9d1c2" stroke-width="10"/><line x1="{x}" y1="{y + h / 2}" x2="{x + w}" y2="{y + h / 2}" stroke="#c9d1c2" stroke-width="10"/>'
    # a city line
    out += f'<path d="M{x},{y + h * 0.72} L{x + w * 0.1},{y + h * 0.72} L{x + w * 0.1},{y + h * 0.55} L{x + w * 0.2},{y + h * 0.55} L{x + w * 0.2},{y + h * 0.66} L{x + w * 0.32},{y + h * 0.66} L{x + w * 0.32},{y + h * 0.4} L{x + w * 0.36},{y + h * 0.4} L{x + w * 0.37},{y + h * 0.12} L{x + w * 0.38},{y + h * 0.4} L{x + w * 0.42},{y + h * 0.4} L{x + w * 0.42},{y + h * 0.6} L{x + w * 0.6},{y + h * 0.6} L{x + w * 0.6},{y + h * 0.5} L{x + w * 0.75},{y + h * 0.5} L{x + w * 0.75},{y + h * 0.68} L{x + w},{y + h * 0.68} L{x + w},{y + h} L{x},{y + h} Z" fill="#9fb4bf" opacity="0.55" />'
    return out


def main():
    out = []

    # Wide studio scene
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="url(#wall)"/>'
    b += window_light(980, 90, 480, 400)
    b += f'<rect x="0" y="600" width="{WW}" height="300" fill="#c8b493"/>'
    b += "".join(f'<line x1="{i * 160}" y1="600" x2="{i * 160 - 120}" y2="900" stroke="#a89474" stroke-width="3" opacity="0.5"/>' for i in range(12))
    b += f'<rect x="120" y="640" width="760" height="180" rx="16" fill="url(#mat)" transform="skewX(-12)"/>'
    b += kettlebell(380, 600, 0.75, "orange", "16") + kettlebell(640, 640, 0.6, "iron", "12")
    b += dumbbell(1150, 760, 0.62, -6, "teal")
    b += foam_roller(1350, 600, 0.5)
    b += grain(11, WW, HH, 2400)
    out.append(save("fs-studio", svg(WW, HH, b, DEFS)))

    # Kettlebell basics
    b = f'<rect width="{W}" height="{W}" fill="url(#bgo)"/>' + kettlebell(600, 660, 1.35, "iron", "12") + grain(12, W, W)
    out.append(save("fs-kettlebell", svg(W, W, b, DEFS)))

    # Strong at 40: dumbbells
    b = f'<rect width="{W}" height="{W}" fill="url(#bgt)"/>' + dumbbell(600, 470, 1.05, -8, "iron") + dumbbell(600, 800, 1.0, 4, "orange") + grain(13, W, W)
    out.append(save("fs-dumbbells", svg(W, W, b, DEFS)))

    # Mobility reset: mat, roller, band
    b = f'<rect width="{W}" height="{W}" fill="url(#bg)"/>' + mat_roll(560, 420, 1.1) + foam_roller(600, 780, 1.0) + band(900, 330, 0.6, "#e8631f") + grain(14, W, W)
    out.append(save("fs-mobility", svg(W, W, b, DEFS)))

    # 1:1 coaching: clipboard and stopwatch
    b = f'<rect width="{W}" height="{W}" fill="url(#bgo)"/>' + clipboard(520, 600, 1.15) + stopwatch(930, 830, 1.0) + grain(15, W, W)
    out.append(save("fs-coaching", svg(W, W, b, DEFS)))

    # Free warm-up: shoes and band
    b = f'<rect width="{W}" height="{W}" fill="url(#bgt)"/>' + band(620, 360, 1.0, "#e8631f") + shoe(470, 760, 0.95) + shoe(800, 860, 0.95, "#2f363d") + grain(16, W, W)
    out.append(save("fs-warmup", svg(W, W, b, DEFS)))

    # Mark
    a = '<rect width="800" height="800" fill="#1f5c4a"/>'
    a += '<circle cx="400" cy="400" r="300" fill="#f4f1ea"/>'
    a += kettlebell(400, 450, 0.95, "orange", "40")
    out.append(save("fs-avatar", svg(800, 800, a, DEFS)))

    for p in out:
        print(p)


if __name__ == "__main__":
    main()
