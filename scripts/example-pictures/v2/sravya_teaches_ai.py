"""
Pictures for the Sravya Teaches AI example (a made-up AI teacher in
Hyderabad who teaches in Telugu): a workshop room, a laptop with a chat,
prompt cards, a node network, a notebook mind map, a phone lesson and the
mark. Shapes only, no words.

    python3 sravya_teaches_ai.py   ->  out/sa-*.jpg
"""

import math
import random

from draw import SHADOW_DEF, grain, lin, rad, save, soft_shadow, svg

TEAL, DEEP, SAFF, CREAM, PINK, MINT = "#0f766e", "#0b3b3a", "#f59e0b", "#fff7e8", "#f472b6", "#99f6e4"
BG1 = rad("bg1", [(0, "#fffaf0"), (0.7, "#fdebc8"), (1, "#f8d79a")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#e8fffb"), (0.7, "#bff3ea"), (1, "#8fe3d6")], cx=0.5, cy=0.3, r=0.9)
BG3 = lin("bg3", [(0, "#0e4d4b"), (1, "#062a29")])
SCR = lin("scr", [(0, "#123f3d"), (1, "#0a2625")])
DEFS = "".join([SHADOW_DEF, BG1, BG2, BG3, SCR])
W = 1200


def bubble(x, y, w, h, c, lines=2, tail="left", lc="#ffffff", la=0.85):
    t = (f'<path d="M{x + 30},{y + h} l-10,26 l34,-26 z" fill="{c}"/>' if tail == "left"
         else f'<path d="M{x + w - 30},{y + h} l10,26 l-34,-26 z" fill="{c}"/>')
    b = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{min(28, h / 2)}" fill="{c}"/>' + t
    for i in range(lines):
        lw = w - 60 - (i == lines - 1) * w * 0.3
        b += f'<rect x="{x + 30}" y="{y + 24 + i * 30}" width="{lw:.0f}" height="12" rx="6" fill="{lc}" opacity="{la}"/>'
    return b


def laptop(x, y, w, chat=True):
    h = w * 0.62
    b = soft_shadow(x + w / 2, y + h + 40, w * 0.6, 30, 0.35)
    b += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="22" fill="#1f2937"/>'
    b += f'<rect x="{x + 18}" y="{y + 18}" width="{w - 36}" height="{h - 36}" rx="10" fill="url(#scr)"/>'
    b += f'<path d="M{x - 60},{y + h} h{w + 120} l-30,34 h{-(w + 60)} z" fill="#d1d5db"/>'
    b += f'<rect x="{x + w / 2 - 70}" y="{y + h}" width="140" height="10" rx="5" fill="#9ca3af"/>'
    if chat:
        s = w / 900
        b += f'<g transform="translate({x + 40},{y + 50}) scale({s})">'
        b += bubble(0, 0, 420, 90, TEAL, 2)
        b += bubble(380, 150, 400, 90, SAFF, 2, "right", DEEP, 0.55)
        b += bubble(0, 300, 520, 120, TEAL, 3)
        b += '</g>'
    return b


def nodes(cx, cy, r, seed, n=14):
    rnd = random.Random(seed)
    pts = []
    for layer, count in enumerate([3, 5, 4, 2]):
        for i in range(count):
            px = cx - r + layer * (2 * r / 3)
            py = cy - r * 0.8 + (i + 0.5) * (1.6 * r / count)
            pts.append((layer, px, py))
    b = ""
    for l1, x1, y1 in pts:
        for l2, x2, y2 in pts:
            if l2 == l1 + 1:
                b += f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="{MINT}" stroke-width="3" opacity="{rnd.uniform(0.25, 0.8):.2f}"/>'
    for l, x, y in pts:
        c = [SAFF, MINT, PINK, "#ffffff"][l]
        b += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r * 0.07:.0f}" fill="{c}"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{r * 0.13:.0f}" fill="{c}" opacity="0.18"/>'
    return b


def card(x, y, w, h, c, rot, accent):
    return (
        f'<g transform="rotate({rot} {x + w / 2} {y + h / 2})">'
        + soft_shadow(x + w / 2, y + h + 18, w * 0.5, 18, 0.3)
        + f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="26" fill="{c}"/>'
        + f'<circle cx="{x + 60}" cy="{y + 60}" r="26" fill="{accent}"/>'
        + "".join(f'<rect x="{x + 40}" y="{y + 120 + i * 42}" width="{w - 80 - (i % 2) * 90}" height="16" rx="8" fill="{DEEP}" opacity="0.25"/>' for i in range(4))
        + '</g>'
    )


def spark(cx, cy, r, c):
    p = []
    for i in range(8):
        a = math.radians(i * 45 - 90)
        rr = r if i % 2 == 0 else r * 0.38
        p.append(f"{cx + rr * math.cos(a):.1f},{cy + rr * math.sin(a):.1f}")
    return f'<polygon points="{" ".join(p)}" fill="{c}"/>'


def mark(cx, cy, r):
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{TEAL}"/>'
    for i in range(6):
        a = i * 60
        b += f'<ellipse cx="{cx}" cy="{cy - r * 0.42}" rx="{r * 0.17}" ry="{r * 0.38}" fill="{SAFF}" opacity="0.9" transform="rotate({a} {cx} {cy})"/>'
    b += f'<circle cx="{cx}" cy="{cy}" r="{r * 0.22}" fill="{CREAM}"/>' + spark(cx, cy, r * 0.16, TEAL)
    return b


def main():
    out = []
    WW, HH = 1600, 900
    # Workshop room: a big screen with a network, rows of learners with laptops.
    b = f'<rect width="{WW}" height="{HH}" fill="url(#bg1)"/>'
    b += f'<rect x="0" y="600" width="{WW}" height="300" fill="#f1c27d" opacity="0.55"/>'
    b += f'<rect x="380" y="70" width="840" height="440" rx="24" fill="url(#bg3)"/>' + nodes(800, 290, 230, 3)
    b += f'<rect x="780" y="510" width="40" height="90" fill="#9a6b2f"/>'
    b += f'<circle cx="1320" cy="430" r="44" fill="#7c4a2d"/><path d="M1260,620 q60,-150 120,0 z" fill="{PINK}"/><path d="M1318,380 q30,-40 70,10 q-40,-10 -70,-10 z" fill="#1f130c"/>'
    rnd = random.Random(7)
    for row, (yy, sc) in enumerate([(700, 0.9), (800, 1.05)]):
        for i in range(7):
            x = 120 + i * 210 + row * 60
            if x > WW - 120:
                continue
            skin = rnd.choice(["#7c4a2d", "#a0673e", "#5b3620", "#c68a5a"])
            shirt = rnd.choice([TEAL, SAFF, PINK, "#6366f1", "#22c55e"])
            b += f'<g transform="translate({x},{yy}) scale({sc})"><path d="M-60,120 q60,-130 120,0 z" fill="{shirt}"/><circle cx="0" cy="-10" r="40" fill="{skin}"/><path d="M-42,-20 q42,-60 84,0 q-42,-26 -84,0 z" fill="#1f130c"/><rect x="-55" y="60" width="110" height="60" rx="8" fill="#1f2937"/></g>'
    b += grain(1, WW, HH, 2600, "#3b2a10", 0.05)
    out.append(save("sa-class", svg(WW, HH, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + laptop(210, 300, 780) + spark(1010, 240, 60, SAFF) + spark(170, 250, 34, PINK) + grain(2, W, W, 1600, "#063", 0.04)
    out.append(save("sa-laptop", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>'
    b += card(170, 300, 420, 560, "#ffffff", -10, TEAL) + card(420, 260, 420, 560, "#fff1d6", 4, PINK) + card(640, 330, 420, 560, "#e6fbf7", 12, SAFF)
    b += grain(3, W, W, 1600, "#3b2a10", 0.04)
    out.append(save("sa-prompts", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/>' + nodes(600, 600, 420, 9) + grain(4, W, W, 1600, "#fff", 0.04)
    out.append(save("sa-network", svg(W, W, b, DEFS)))

    # Notebook with a mind map.
    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + soft_shadow(600, 1030, 440, 40, 0.35)
    b += f'<rect x="170" y="170" width="860" height="860" rx="30" fill="{CREAM}"/>'
    b += "".join(f'<line x1="230" y1="{260 + i * 56}" x2="970" y2="{260 + i * 56}" stroke="#93c5fd" stroke-width="2" opacity="0.5"/>' for i in range(13))
    b += "".join(f'<circle cx="170" cy="{240 + i * 80}" r="16" fill="#cbd5e1"/>' for i in range(10))
    hub = (600, 600)
    for i, c in enumerate([TEAL, SAFF, PINK, "#6366f1", "#22c55e"]):
        a = math.radians(i * 72 - 90)
        x, y = hub[0] + 260 * math.cos(a), hub[1] + 260 * math.sin(a)
        b += f'<path d="M{hub[0]},{hub[1]} Q{(hub[0] + x) / 2 + 40},{(hub[1] + y) / 2 - 30} {x:.0f},{y:.0f}" stroke="{c}" stroke-width="8" fill="none" stroke-linecap="round"/>'
        b += f'<rect x="{x - 80:.0f}" y="{y - 34:.0f}" width="160" height="68" rx="34" fill="{c}"/>'
    b += f'<circle cx="{hub[0]}" cy="{hub[1]}" r="90" fill="{DEEP}"/>' + spark(hub[0], hub[1], 50, SAFF)
    out.append(save("sa-notes", svg(W, W, b, DEFS)))

    # Phone with a video lesson.
    b = f'<rect width="{W}" height="{W}" fill="{SAFF}"/><circle cx="600" cy="620" r="460" fill="#fbbf24"/>'
    b += soft_shadow(600, 1090, 260, 30, 0.4)
    b += f'<rect x="380" y="140" width="440" height="900" rx="60" fill="#111827"/><rect x="400" y="160" width="400" height="860" rx="46" fill="url(#bg3)"/>'
    b += nodes(600, 420, 150, 5) + f'<circle cx="600" cy="420" r="70" fill="#ffffff" opacity="0.9"/><polygon points="580,380 580,460 640,420" fill="{TEAL}"/>'
    b += "".join(f'<rect x="440" y="{660 + i * 70}" width="{320 - (i % 2) * 90}" height="40" rx="20" fill="#ffffff" opacity="0.18"/>' for i in range(4))
    b += f'<rect x="440" y="640" width="320" height="10" rx="5" fill="#ffffff" opacity="0.25"/><rect x="440" y="640" width="190" height="10" rx="5" fill="{SAFF}"/>'
    out.append(save("sa-phone", svg(W, W, b, DEFS)))

    a = f'<rect width="800" height="800" fill="{CREAM}"/>' + mark(400, 400, 300)
    out.append(save("sa-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
