"""
Pictures for the Ledgerleaf Tax Desk example (a made-up accountant in
Pune): a tidy office desk, a stack of files, a calendar with a date ringed,
a checklist on a clipboard, a calculator and receipts, and the mark. Shapes
only, no words or numbers.

    python3 ledgerleaf.py   ->  out/ll-*.jpg
"""

from draw import SHADOW_DEF, grain, rad, save, soft_shadow, svg

FOREST, MINT, SAFFRON, NAVY, PAPER, RED, LEAF = "#1f4e3d", "#cfe8dc", "#f2a541", "#1b2a41", "#faf7f0", "#d1495b", "#4f9a6f"
BG1 = rad("bg1", [(0, "#f4fbf7"), (0.7, "#d6ece1"), (1, "#a9d4bf")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#fffaf0"), (0.7, "#f9e6c2"), (1, "#efc884")], cx=0.5, cy=0.3, r=0.9)
BG3 = rad("bg3", [(0, "#f3f5fa"), (0.7, "#d8dfec"), (1, "#b3c1d9")], cx=0.5, cy=0.3, r=0.9)
DEFS = "".join([SHADOW_DEF, BG1, BG2, BG3])
W = 1200


def leaf(x, y, l, a, c=LEAF):
    return f'<path d="M{x},{y} q{l * 0.5},{-l * 0.35} {l},0 q{-l * 0.5},{l * 0.35} {-l},0 z" fill="{c}" transform="rotate({a} {x} {y})"/><path d="M{x},{y} h{l * 0.9:.0f}" stroke="#ffffff" stroke-width="{max(2, l * 0.03):.0f}" opacity="0.5" transform="rotate({a} {x} {y})"/>'


def calculator(x, y, s):
    b = f'<rect x="{x}" y="{y}" width="{300 * s}" height="{420 * s}" rx="{30 * s}" fill="{NAVY}"/><rect x="{x + 30 * s}" y="{y + 30 * s}" width="{240 * s}" height="{90 * s}" rx="{10 * s}" fill="{MINT}"/>'
    for r in range(4):
        for c in range(3):
            col = SAFFRON if (r, c) == (3, 2) else "#3a4a66"
            b += f'<rect x="{x + (30 + c * 82) * s}" y="{y + (150 + r * 64) * s}" width="{68 * s}" height="{50 * s}" rx="{10 * s}" fill="{col}"/>'
    return b


def folder(x, y, w, h, c, tab=0.3):
    return f'<path d="M{x},{y} h{w * tab} l{w * 0.06},{-h * 0.1} h{w * (0.94 - tab)} v{h * 1.1} h{-w} z" fill="{c}"/><rect x="{x}" y="{y + h * 0.08}" width="{w}" height="{h * 0.92}" rx="8" fill="{c}" opacity="0.85"/>'


def check(x, y, s, c="#ffffff"):
    return f'<path d="M{x - 22 * s},{y} l{16 * s},{18 * s} l{30 * s},{-36 * s}" stroke="{c}" stroke-width="{9 * s}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'


def mark(cx, cy, r):
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{FOREST}"/>'
    b += "".join(f'<rect x="{cx - r * 0.5}" y="{cy + r * (0.1 + i * 0.16):.0f}" width="{r}" height="{r * 0.06:.0f}" rx="{r * 0.03:.0f}" fill="{MINT}" opacity="{0.9 - i * 0.25}"/>' for i in range(3))
    b += leaf(cx - r * 0.35, cy - r * 0.05, r * 0.7, -40, SAFFRON)
    return b


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="#e7efe9"/><rect x="0" y="0" width="{WW}" height="560" fill="#eef4f0"/>'
    b += f'<rect x="120" y="80" width="420" height="320" rx="10" fill="#cfe3f0"/><rect x="120" y="80" width="420" height="320" rx="10" fill="none" stroke="{FOREST}" stroke-width="14"/><path d="M330,80 V400" stroke="{FOREST}" stroke-width="10"/>'
    b += "".join(f'<rect x="{1000 + i * 70}" y="{140 + (i % 3) * 8}" width="56" height="{230 - (i % 3) * 8}" rx="6" fill="{c}"/>' for i, c in enumerate([FOREST, SAFFRON, NAVY, RED, LEAF, FOREST]))
    b += f'<rect x="980" y="370" width="460" height="18" rx="6" fill="#9aa8a0"/>'
    b += f'<rect x="0" y="560" width="{WW}" height="340" fill="#a77a52"/><rect x="0" y="560" width="{WW}" height="18" fill="#8c623f"/>'
    b += soft_shadow(760, 820, 300, 24, 0.3) + f'<rect x="520" y="300" width="520" height="330" rx="20" fill="{NAVY}"/><rect x="545" y="325" width="470" height="280" rx="10" fill="{PAPER}"/>'
    b += "".join(f'<rect x="{590 + i * 90}" y="{560 - hh}" width="56" height="{hh}" rx="6" fill="{c}"/>' for i, (hh, c) in enumerate([(90, MINT), (140, LEAF), (110, MINT), (190, FOREST), (160, SAFFRON)]))
    b += f'<path d="M470,630 h620 l40,40 h-700 z" fill="#c4cbd4"/>'
    b += soft_shadow(1280, 820, 120, 16, 0.3) + f'<g transform="rotate(-8 1280 700)">{calculator(1180, 600, 0.5)}</g>'
    b += folder(150, 690, 260, 150, SAFFRON) + folder(170, 720, 260, 150, FOREST)
    b += f'<rect x="1400" y="470" width="110" height="100" rx="14" fill="#d9a77a"/>' + leaf(1455, 470, 110, -70) + leaf(1455, 470, 100, -120) + leaf(1455, 470, 90, -20)
    b += grain(1, WW, HH, 2600, "#000", 0.04)
    out.append(save("ll-office", svg(WW, HH, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 1030, 420, 36, 0.35)
    for i, c in enumerate([NAVY, RED, SAFFRON, FOREST]):
        b += folder(220 + i * 18, 360 + i * 120, 760, 420 - i * 30, c)
    b += f'<rect x="300" y="820" width="560" height="40" rx="20" fill="{PAPER}" opacity="0.7"/>'
    out.append(save("ll-files", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + soft_shadow(600, 1040, 400, 36, 0.35)
    b += f'<rect x="200" y="200" width="800" height="820" rx="30" fill="{PAPER}"/><rect x="200" y="200" width="800" height="170" rx="30" fill="{FOREST}"/><rect x="200" y="300" width="800" height="70" fill="{FOREST}"/>'
    b += "".join(f'<rect x="{300 + i * 600}" y="150" width="30" height="110" rx="15" fill="{NAVY}"/>' for i in range(2))
    for r in range(5):
        for c in range(7):
            x, y = 245 + c * 104, 410 + r * 116
            b += f'<rect x="{x}" y="{y}" width="86" height="96" rx="12" fill="{MINT if (r * 7 + c) % 9 else "#e7efe9"}"/>'
    b += f'<circle cx="{245 + 4 * 104 + 43}" cy="{410 + 3 * 116 + 48}" r="70" fill="none" stroke="{RED}" stroke-width="14"/>'
    out.append(save("ll-calendar", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/>' + soft_shadow(600, 1060, 360, 34, 0.35)
    b += f'<rect x="270" y="170" width="660" height="880" rx="30" fill="#b98a5c"/><rect x="310" y="230" width="580" height="790" rx="10" fill="{PAPER}"/><rect x="470" y="140" width="260" height="110" rx="24" fill="#9aa3ad"/>'
    for i in range(6):
        y = 330 + i * 115
        done = i < 4
        b += f'<rect x="360" y="{y - 36}" width="72" height="72" rx="14" fill="{FOREST if done else "#ffffff"}" stroke="{FOREST}" stroke-width="6"/>'
        b += check(396, y, 1.0) if done else ""
        b += f'<rect x="470" y="{y - 14}" width="{340 - (i * 53) % 120}" height="28" rx="14" fill="{NAVY}" opacity="{0.35 if done else 0.7}"/>'
    out.append(save("ll-checklist", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 1040, 440, 36, 0.35)
    for i, a in enumerate([-12, 6, -3]):
        b += f'<g transform="rotate({a} 420 620)"><path d="M230,280 h360 v600 l-30,20 l-30,-20 l-30,20 l-30,-20 l-30,20 l-30,-20 l-30,20 l-30,-20 l-30,20 l-30,-20 l-30,20 l-30,-20 z" fill="{PAPER}" stroke="#e2dccd" stroke-width="4"/>'
        b += "".join(f'<rect x="270" y="{340 + k * 70}" width="{280 - (k * 41 + i * 30) % 120}" height="22" rx="11" fill="#c8cfc9"/>' for k in range(7)) + "</g>"
    b += f'<g transform="rotate(10 830 640)">{calculator(680, 400, 1.0)}</g>'
    out.append(save("ll-receipts", svg(W, W, b, DEFS)))

    a = f'<rect width="800" height="800" fill="{PAPER}"/>' + mark(400, 400, 300)
    out.append(save("ll-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
