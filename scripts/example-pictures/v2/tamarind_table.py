"""
Pictures for the Tamarind Table example (a made-up home cook sharing South
Indian recipes from Chennai): the kitchen counter, a recipe ebook on a
tablet, a spice tin, a banana-leaf meal, a cooking class stove and the mark.
Shapes only, no words.

    python3 tamarind_table.py   ->  out/tt-*.jpg
"""

import math
import random

from draw import SHADOW_DEF, grain, rad, save, soft_shadow, svg

BROWN, TURMERIC, CURRY, CHILLI, CREAM, LEAF, STEEL, INK = "#5a2e1b", "#e9a825", "#3f6b2a", "#c8372d", "#fbf3e4", "#4f8a3a", "#c9ccd1", "#2b1a12"
SPICES = [TURMERIC, CHILLI, "#7a4a2a", "#e0c48a", "#2d2a26", "#b5651d", "#8fae4a"]
BG1 = rad("bg1", [(0, "#fff8ea"), (0.7, "#f8e3bd"), (1, "#eccb8e")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#f3f8ee"), (0.7, "#dcebcf"), (1, "#bcd6a6")], cx=0.5, cy=0.3, r=0.9)
BG3 = rad("bg3", [(0, "#fff3ee"), (0.7, "#f7d6c9"), (1, "#eab19c")], cx=0.5, cy=0.3, r=0.9)
DEFS = "".join([SHADOW_DEF, BG1, BG2, BG3])
W = 1200


def dabba(cx, cy, r):
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{STEEL}"/><circle cx="{cx}" cy="{cy}" r="{r * 0.94:.0f}" fill="#dfe2e6"/>'
    pts = [(cx, cy)] + [(cx + r * 0.58 * math.cos(math.radians(a)), cy + r * 0.58 * math.sin(math.radians(a))) for a in range(0, 360, 60)]
    for i, (x, y) in enumerate(pts):
        b += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r * 0.27:.0f}" fill="#b8bcc2"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{r * 0.23:.0f}" fill="{SPICES[i]}"/>'
        rnd = random.Random(i)
        for _ in range(6):
            a, d = rnd.uniform(0, 6.28), rnd.uniform(0, r * 0.18)
            b += f'<circle cx="{x + d * math.cos(a):.0f}" cy="{y + d * math.sin(a):.0f}" r="{r * 0.025:.1f}" fill="#ffffff" opacity="0.35"/>'
    return b


def banana_leaf(x, y, w, h, a=0):
    b = f'<g transform="rotate({a} {x + w / 2} {y + h / 2})"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h * 0.45:.0f}" fill="{LEAF}"/>'
    b += f'<path d="M{x + 20},{y + h / 2} H{x + w - 20}" stroke="#7fb35f" stroke-width="{h * 0.03:.0f}"/>'
    b += "".join(f'<path d="M{x + 60 + i * (w - 120) / 9:.0f},{y + h / 2} l{h * 0.18:.0f},{-h * 0.38:.0f} M{x + 60 + i * (w - 120) / 9:.0f},{y + h / 2} l{h * 0.18:.0f},{h * 0.38:.0f}" stroke="#6aa34e" stroke-width="3" opacity="0.7"/>' for i in range(10))
    return b + "</g>"


def katori(cx, cy, r, fill):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{STEEL}"/><circle cx="{cx}" cy="{cy}" r="{r * 0.82:.0f}" fill="{fill}"/><circle cx="{cx - r * 0.3:.0f}" cy="{cy - r * 0.3:.0f}" r="{r * 0.12:.0f}" fill="#ffffff" opacity="0.3"/>'


def curry_leaf(x, y, l, a):
    return f'<path d="M{x},{y} q{l * 0.5},{-l * 0.3} {l},0 q{-l * 0.5},{l * 0.3} {-l},0 z" fill="{CURRY}" transform="rotate({a} {x} {y})"/>'


def pot(cx, cy, s, fill):
    b = f'<path d="M{cx - 150 * s},{cy} q0,{130 * s} {150 * s},{130 * s} q{150 * s},0 {150 * s},{-130 * s} z" fill="#7c8088"/>'
    b += f'<ellipse cx="{cx}" cy="{cy}" rx="{150 * s}" ry="{34 * s}" fill="{fill}"/><ellipse cx="{cx}" cy="{cy}" rx="{150 * s}" ry="{34 * s}" fill="none" stroke="#9aa0a8" stroke-width="{10 * s:.0f}"/>'
    b += f'<rect x="{cx - 200 * s}" y="{cy + 10 * s}" width="{50 * s}" height="{16 * s}" rx="8" fill="#5b5f66"/><rect x="{cx + 150 * s}" y="{cy + 10 * s}" width="{50 * s}" height="{16 * s}" rx="8" fill="#5b5f66"/>'
    return b


def steam(cx, cy, s):
    return "".join(f'<path d="M{cx + dx * s},{cy} c{-30 * s},{-40 * s} {30 * s},{-80 * s} 0,{-130 * s}" stroke="#ffffff" stroke-width="{10 * s:.0f}" fill="none" stroke-linecap="round" opacity="0.65"/>' for dx in (-60, 0, 60))


def mark(cx, cy, r):
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{BROWN}"/>'
    b += pot(cx, cy + r * 0.05, r / 300, TURMERIC) + steam(cx, cy - r * 0.15, r / 400)
    b += curry_leaf(cx + r * 0.25, cy - r * 0.5, r * 0.4, -35) + curry_leaf(cx + r * 0.2, cy - r * 0.42, r * 0.32, 15)
    return b


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="#f4e2c4"/><rect x="0" y="0" width="{WW}" height="520" fill="#e9d2a8"/>'
    b += f'<rect x="980" y="70" width="460" height="330" rx="14" fill="#bfe0e8"/><rect x="980" y="70" width="460" height="330" rx="14" fill="none" stroke="{BROWN}" stroke-width="18"/><path d="M1210,70 V400 M980,235 H1440" stroke="{BROWN}" stroke-width="12"/>'
    b += "".join(curry_leaf(1040 + i * 60, 360 - (i % 2) * 30, 70, -40 + i * 20) for i in range(6))
    b += "".join(f'<rect x="{110 + i * 150}" y="{120 + (i % 2) * 20}" width="110" height="160" rx="14" fill="{c}"/><rect x="{110 + i * 150}" y="{120 + (i % 2) * 20}" width="110" height="40" rx="10" fill="{BROWN}"/>' for i, c in enumerate([TURMERIC, CHILLI, "#e0c48a", CURRY, "#b5651d"]))
    b += f'<rect x="80" y="290" width="760" height="20" rx="6" fill="{BROWN}"/>'
    b += f'<rect x="0" y="520" width="{WW}" height="380" fill="#c98f5a"/>' + "".join(f'<rect x="0" y="{560 + i * 90}" width="{WW}" height="6" fill="#a8703f" opacity="0.6"/>' for i in range(4))
    b += soft_shadow(450, 830, 330, 34, 0.3) + banana_leaf(130, 600, 640, 230, -4)
    b += "".join(f'<ellipse cx="{x}" cy="{y}" rx="64" ry="40" fill="#ffffff"/>' for x, y in [(300, 700), (420, 690), (540, 705)])
    b += katori(660, 720, 60, CHILLI) + katori(240, 770, 46, TURMERIC)
    b += soft_shadow(1050, 840, 220, 26, 0.3) + dabba(1050, 690, 190)
    b += soft_shadow(1400, 830, 120, 20, 0.3) + f'<path d="M1300,760 h200 l-20,80 h-160 z" fill="{BROWN}"/>' + f'<ellipse cx="1400" cy="760" rx="100" ry="22" fill="{TURMERIC}"/>' + steam(1400, 730, 0.6)
    b += grain(1, WW, HH, 2600, "#000", 0.05)
    out.append(save("tt-kitchen", svg(WW, HH, b, DEFS)))

    # recipe ebook on a tablet
    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 1040, 360, 36, 0.35)
    b += f'<rect x="260" y="170" width="680" height="860" rx="50" fill="{INK}"/><rect x="300" y="220" width="600" height="760" rx="20" fill="{CREAM}"/>'
    b += f'<rect x="300" y="220" width="600" height="420" rx="20" fill="{TURMERIC}"/>' + katori(600, 430, 160, "#d9822b") + "".join(curry_leaf(540 + i * 40, 330 + (i % 2) * 20, 50, -30 + i * 25) for i in range(3))
    b += "".join(f'<rect x="350" y="{690 + i * 60}" width="{500 - i * 70}" height="24" rx="12" fill="#e8d6b8"/>' for i in range(4))
    out.append(save("tt-ebook", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/>' + soft_shadow(600, 1000, 420, 40, 0.35) + dabba(600, 580, 400)
    out.append(save("tt-dabba", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="#c98f5a"/>' + soft_shadow(600, 1030, 500, 40, 0.35) + banana_leaf(80, 260, 1040, 700, -6)
    b += f'<ellipse cx="560" cy="640" rx="200" ry="130" fill="#ffffff"/><ellipse cx="560" cy="600" rx="120" ry="60" fill="#f4f1ea"/>'
    b += "".join(katori(x, y, 78, c) for x, y, c in [(300, 430, CHILLI), (480, 380, TURMERIC), (680, 380, "#8fae4a"), (860, 430, "#7a4a2a"), (880, 650, "#e0c48a")])
    b += f'<path d="M820,820 q60,-40 140,-10 q-60,50 -140,10 z" fill="#f3c25a"/>' + grain(3, W, W, 1600, "#000", 0.04)
    out.append(save("tt-thali", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/><rect x="120" y="720" width="960" height="360" rx="20" fill="#3b3f46"/>'
    b += "".join(f'<ellipse cx="{x}" cy="790" rx="150" ry="26" fill="#22252a"/><ellipse cx="{x}" cy="790" rx="120" ry="18" fill="none" stroke="#e67e22" stroke-width="8" opacity="0.8"/>' for x in (370, 830))
    b += pot(370, 620, 1, "#c0662b") + steam(370, 560, 1) + pot(830, 620, 0.9, TURMERIC) + steam(830, 560, 0.8)
    b += f'<g transform="rotate(30 600 420)"><rect x="540" y="200" width="24" height="360" rx="12" fill="#a9744f"/><ellipse cx="552" cy="560" rx="40" ry="28" fill="#a9744f"/></g>'
    out.append(save("tt-class", svg(W, W, b, DEFS)))

    a = f'<rect width="800" height="800" fill="{CREAM}"/>' + mark(400, 400, 300)
    out.append(save("tt-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
