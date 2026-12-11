"""
Pictures for the Polyhue Studio example (a made-up 3D artist in Osaka):
soft low-poly scenes, a toy robot, a floating island, a lamp, a shop of
3D files, a studio desk and the mark.

    python3 polyhue_studio.py   ->  out/ph-*.jpg
"""

import math
import random

from draw import SHADOW_DEF, grain, lin, rad, save, soft_shadow, svg

BGA = rad("bga", [(0, "#fdf2ff"), (0.7, "#efdcff"), (1, "#d9c2ff")], cx=0.5, cy=0.3, r=0.85)
BGB = rad("bgb", [(0, "#ecfbff"), (0.7, "#cdeffb"), (1, "#a9dcf2")], cx=0.5, cy=0.3, r=0.85)
BGC = rad("bgc", [(0, "#fff7ea"), (0.7, "#ffe3c4"), (1, "#ffc99a")], cx=0.5, cy=0.3, r=0.85)
BGD = rad("bgd", [(0, "#f0fff4"), (0.7, "#cff5dc"), (1, "#a7e6bf")], cx=0.5, cy=0.3, r=0.85)
DEFS = "".join([SHADOW_DEF, BGA, BGB, BGC, BGD])
W = 1200


def shade(hexc, f):
    h = hexc.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    if f >= 0:
        r, g, b = (int(c + (255 - c) * f) for c in (r, g, b))
    else:
        r, g, b = (int(c * (1 + f)) for c in (r, g, b))
    return f"#{r:02x}{g:02x}{b:02x}"


def cube(cx, cy, s, c):
    """An isometric cube: top light, left mid, right dark."""
    dx, dy = s * 0.866, s * 0.5
    top = f"{cx},{cy - s} {cx + dx},{cy - s + dy} {cx},{cy} {cx - dx},{cy - s + dy}"
    left = f"{cx - dx},{cy - s + dy} {cx},{cy} {cx},{cy + s} {cx - dx},{cy + dy}"
    right = f"{cx + dx},{cy - s + dy} {cx},{cy} {cx},{cy + s} {cx + dx},{cy + dy}"
    return (
        f'<polygon points="{top}" fill="{shade(c, 0.35)}"/>'
        f'<polygon points="{left}" fill="{c}"/>'
        f'<polygon points="{right}" fill="{shade(c, -0.25)}"/>'
    )


def sphere(cx, cy, r, c, id_):
    g = rad(id_, [(0, shade(c, 0.55)), (0.55, c), (1, shade(c, -0.35))], cx=0.35, cy=0.3, r=0.75)
    return f'<defs>{g}</defs><circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#{id_})"/>'


def robot(cx, cy, s):
    out = soft_shadow(cx, cy + 360 * s, 260 * s, 40 * s, 0.35)
    out += cube(cx - 110 * s, cy + 250 * s, 70 * s, "#7c6cf2") + cube(cx + 110 * s, cy + 250 * s, 70 * s, "#7c6cf2")
    out += cube(cx, cy + 120 * s, 170 * s, "#ff8fb1")
    out += f'<polygon points="{cx - 60 * s},{cy + 100 * s} {cx},{cy + 130 * s} {cx},{cy + 190 * s} {cx - 60 * s},{cy + 160 * s}" fill="#ffe08a"/>'
    out += cube(cx, cy - 150 * s, 150 * s, "#5ec8e5")
    for sx in (-1, 1):
        ex, ey = cx + sx * 60 * s, cy - 150 * s + (12 if sx < 0 else -8) * s
        out += f'<ellipse cx="{ex - (10 if sx < 0 else -10) * s:.0f}" cy="{ey + 40 * s:.0f}" rx="{20 * s}" ry="{26 * s}" fill="#1d1640"/><circle cx="{ex - (4 if sx < 0 else -16) * s:.0f}" cy="{ey + 30 * s:.0f}" r="{7 * s}" fill="#ffffff"/>'
    out += f'<line x1="{cx}" y1="{cy - 300 * s}" x2="{cx}" y2="{cy - 380 * s}" stroke="#1d1640" stroke-width="{10 * s}"/>'
    out += sphere(cx, cy - 395 * s, 30 * s, "#ff8fb1", "rb")
    return out


def island(cx, cy, s):
    out = soft_shadow(cx, cy + 420 * s, 260 * s, 30 * s, 0.25)
    out += f'<polygon points="{cx - 330 * s},{cy} {cx + 330 * s},{cy} {cx + 120 * s},{cy + 300 * s} {cx},{cy + 380 * s} {cx - 140 * s},{cy + 280 * s}" fill="#b07a5a"/>'
    out += f'<polygon points="{cx},{cy} {cx + 330 * s},{cy} {cx + 120 * s},{cy + 300 * s} {cx},{cy + 380 * s}" fill="#8c5c42"/>'
    out += f'<ellipse cx="{cx}" cy="{cy}" rx="{330 * s}" ry="{90 * s}" fill="#7fd49a"/><ellipse cx="{cx}" cy="{cy - 10 * s}" rx="{300 * s}" ry="{70 * s}" fill="#9be6b0"/>'
    for (tx, h) in [(-160, 260), (-60, 200), (170, 230)]:
        x = cx + tx * s
        out += f'<rect x="{x - 10 * s}" y="{cy - 60 * s}" width="{20 * s}" height="{70 * s}" fill="#8c5c42"/>'
        out += f'<polygon points="{x},{cy - h * s} {x + 70 * s},{cy - 50 * s} {x - 70 * s},{cy - 50 * s}" fill="#3fae6b"/><polygon points="{x},{cy - h * s} {x + 70 * s},{cy - 50 * s} {x},{cy - 50 * s}" fill="#2e8f55"/>'
    out += cube(cx + 40 * s, cy - 40 * s, 55 * s, "#ffb36b")
    out += f'<polygon points="{cx + 40 * s},{cy - 150 * s} {cx + 100 * s},{cy - 92 * s} {cx - 20 * s},{cy - 92 * s}" fill="#e2574c"/>'
    return out


def lamp(cx, cy, s):
    out = soft_shadow(cx, cy + 330 * s, 200 * s, 30 * s, 0.35)
    out += f'<ellipse cx="{cx}" cy="{cy + 320 * s}" rx="{150 * s}" ry="{40 * s}" fill="#2d2a4a"/>'
    out += f'<path d="M{cx},{cy + 310 * s} L{cx - 90 * s},{cy + 40 * s} L{cx + 60 * s},{cy - 160 * s}" stroke="#2d2a4a" stroke-width="{24 * s}" fill="none" stroke-linejoin="round"/>'
    out += sphere(cx - 90 * s, cy + 40 * s, 28 * s, "#ffb36b", "lj")
    out += f'<polygon points="{cx + 30 * s},{cy - 230 * s} {cx + 220 * s},{cy - 140 * s} {cx + 140 * s},{cy - 10 * s} {cx - 20 * s},{cy - 120 * s}" fill="#ff8fb1"/>'
    out += f'<polygon points="{cx + 140 * s},{cy - 10 * s} {cx - 20 * s},{cy - 120 * s} {cx + 200 * s},{cy + 300 * s}" fill="#fff3b0" opacity="0.5"/>'
    return out


def shapes(seed, w, h):
    rnd = random.Random(seed)
    out = ""
    cols = ["#ff8fb1", "#7c6cf2", "#5ec8e5", "#ffb36b", "#7fd49a"]
    for i in range(14):
        x, y = rnd.uniform(80, w - 80), rnd.uniform(80, h - 80)
        c = rnd.choice(cols)
        if i % 2:
            out += cube(x, y, rnd.uniform(40, 90), c)
        else:
            out += sphere(x, y, rnd.uniform(30, 70), c, f"s{seed}{i}")
    return out


def mark(cx, cy, r):
    return cube(cx, cy, r, "#7c6cf2") + sphere(cx + r * 0.9, cy - r * 0.9, r * 0.45, "#ff8fb1", "mk")


def main():
    out = []
    b = f'<rect width="{W}" height="{W}" fill="url(#bga)"/>' + robot(600, 560, 1.15) + grain(1, W, W)
    out.append(save("ph-robot", svg(W, W, b, DEFS)))
    b = f'<rect width="{W}" height="{W}" fill="url(#bgb)"/>' + island(600, 540, 1.2) + grain(2, W, W)
    out.append(save("ph-island", svg(W, W, b, DEFS)))
    b = f'<rect width="{W}" height="{W}" fill="url(#bgc)"/>' + lamp(560, 560, 1.4) + grain(3, W, W)
    out.append(save("ph-lamp", svg(W, W, b, DEFS)))
    b = f'<rect width="{W}" height="{W}" fill="url(#bgd)"/>' + shapes(4, W, W) + grain(4, W, W)
    out.append(save("ph-shapes", svg(W, W, b, DEFS)))
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="url(#bga)"/>' + shapes(7, WW, 380)
    b += f'<g transform="translate(260 120) scale(0.55)">' + island(600, 540, 1.0) + "</g>"
    b += f'<g transform="translate(900 150) scale(0.55)">' + robot(600, 560, 1.0) + "</g>"
    b += grain(5, WW, HH, 2400)
    out.append(save("ph-studio", svg(WW, HH, b, DEFS)))
    a = '<rect width="800" height="800" fill="#1d1640"/>' + mark(380, 430, 190)
    out.append(save("ph-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
