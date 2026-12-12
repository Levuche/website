"""
Pictures for the Tide & Breath example (a made-up yoga teacher in Byron
Bay): a sunrise beach with mats, a rolled mat and block, a studio, a class
pass, a retreat hut and the mark. Shapes only, no words.

    python3 tide_and_breath.py   ->  out/tb-*.jpg
"""

from draw import SHADOW_DEF, grain, lin, rad, save, soft_shadow, svg

TEAL, SAND, CORAL, DEEP, SAGE, CREAM, SUN = "#1f6f78", "#f2e3c6", "#f08a5d", "#12343b", "#9cc5a1", "#fbf6ec", "#f9c74f"
SKY = lin("sky", [(0, "#f7b78a"), (0.55, "#fbd9b5"), (1, "#fdeedd")])
SEA = lin("sea", [(0, "#3c8d93"), (1, "#1f6f78")])
BG1 = rad("bg1", [(0, "#f4fbf8"), (0.7, "#d8eee6"), (1, "#b7ddd1")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#fff7f0"), (0.7, "#fbe0cf"), (1, "#f4c2a5")], cx=0.5, cy=0.3, r=0.9)
BG3 = rad("bg3", [(0, "#fdfaf2"), (0.7, "#f4ead3"), (1, "#e6d3ac")], cx=0.5, cy=0.3, r=0.9)
DEFS = "".join([SHADOW_DEF, SKY, SEA, BG1, BG2, BG3])
W = 1200


def waves(y, w, colour, amp=14, n=10, sw=8, op=0.6):
    step = w / n
    d = f"M0,{y} " + " ".join(f"q{step / 4:.0f},{-amp} {step / 2:.0f},0 t{step / 2:.0f},0" for _ in range(n))
    return f'<path d="{d}" stroke="{colour}" stroke-width="{sw}" fill="none" opacity="{op}" stroke-linecap="round"/>'


def mat(x, y, w, h, colour, a=0):
    return f'<g transform="rotate({a} {x + w / 2} {y + h / 2})"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h * 0.08:.0f}" fill="{colour}"/><rect x="{x + 12}" y="{y + 12}" width="{w - 24}" height="{h - 24}" rx="{h * 0.06:.0f}" fill="none" stroke="#ffffff" stroke-width="4" opacity="0.35"/></g>'


def rolled(cx, cy, r, l, colour):
    return (
        f'<rect x="{cx - l / 2}" y="{cy - r}" width="{l}" height="{r * 2}" rx="{r}" fill="{colour}"/>'
        f'<circle cx="{cx + l / 2 - r}" cy="{cy}" r="{r}" fill="{colour}"/><circle cx="{cx + l / 2 - r}" cy="{cy}" r="{r * 0.72:.0f}" fill="none" stroke="#ffffff" stroke-width="{r * 0.1:.0f}" opacity="0.45"/>'
        f'<circle cx="{cx + l / 2 - r}" cy="{cy}" r="{r * 0.4:.0f}" fill="none" stroke="#ffffff" stroke-width="{r * 0.1:.0f}" opacity="0.45"/>'
    )


def palm(x, y, s):
    b = f'<path d="M{x},{y} q{-30 * s},{-200 * s} {20 * s},{-380 * s}" stroke="#7a5a3a" stroke-width="{22 * s:.0f}" fill="none" stroke-linecap="round"/>'
    tx, ty = x + 20 * s, y - 380 * s
    for a, l in [(-160, 200), (-120, 180), (-60, 190), (-20, 200), (20, 160), (160, 170)]:
        b += f'<path d="M{tx},{ty} q{l * s * 0.5},{-60 * s} {l * s},{20 * s} q{-l * s * 0.5},{-10 * s} {-l * s},{-20 * s} z" fill="#3f7d4e" transform="rotate({a + 180 if a < -90 else a} {tx} {ty})"/>'
    return b


def mark(cx, cy, r):
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{TEAL}"/><circle cx="{cx}" cy="{cy - r * 0.1}" r="{r * 0.38:.0f}" fill="{SUN}"/>'
    b += f'<path d="M{cx - r * 0.75},{cy + r * 0.25} q{r * 0.19},{-r * 0.16} {r * 0.375},0 t{r * 0.375},0 t{r * 0.375},0 t{r * 0.375},0 V{cy + r} H{cx - r * 0.75} z" fill="{CREAM}"/>'
    b += f'<path d="M{cx - r * 0.6},{cy + r * 0.48} q{r * 0.15},{-r * 0.12} {r * 0.3},0 t{r * 0.3},0 t{r * 0.3},0 t{r * 0.3},0" stroke="{TEAL}" stroke-width="{r * 0.06:.0f}" fill="none" stroke-linecap="round"/>'
    return f'<clipPath id="mc"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath><g clip-path="url(#mc)">{b}</g>'


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="url(#sky)"/><circle cx="1050" cy="430" r="150" fill="{SUN}" opacity="0.95"/><circle cx="1050" cy="430" r="220" fill="{SUN}" opacity="0.2"/>'
    b += f'<rect x="0" y="440" width="{WW}" height="200" fill="url(#sea)"/>' + "".join(waves(470 + i * 40, WW, "#ffffff", 8, 16, 5, 0.35) for i in range(4))
    b += f'<path d="M0,620 q400,-30 800,10 t800,-10 V{HH} H0 z" fill="{SAND}"/><path d="M0,640 q400,-30 800,10 t800,-10" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.7"/>'
    b += palm(180, 640, 1.1) + palm(1460, 650, 0.9)
    for i, c in enumerate([CORAL, TEAL, SAGE, "#c9a7eb"]):
        b += soft_shadow(380 + i * 260, 830, 120, 16, 0.25) + mat(300 + i * 260, 700, 170, 130, c, -8 + i * 5)
    b += grain(1, WW, HH, 2600, "#000", 0.04)
    out.append(save("tb-beach", svg(WW, HH, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + soft_shadow(600, 960, 380, 40, 0.35)
    b += rolled(500, 760, 150, 560, CORAL) + f'<rect x="820" y="730" width="230" height="180" rx="24" fill="{SAGE}"/><rect x="820" y="730" width="230" height="50" rx="24" fill="#b9d8bd"/>'
    b += f'<path d="M240,600 q260,-120 520,0" stroke="{DEEP}" stroke-width="10" fill="none" opacity="0.7"/>'
    out.append(save("tb-mat", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="#f6efe2"/><rect x="0" y="0" width="{W}" height="700" fill="#efe3cd"/>'
    b += "".join(f'<rect x="{140 + i * 340}" y="120" width="240" height="380" rx="120" fill="#cde7ea"/><rect x="{140 + i * 340}" y="120" width="240" height="380" rx="120" fill="none" stroke="#d9c39a" stroke-width="14"/>' for i in range(3))
    b += f'<rect x="0" y="700" width="{W}" height="500" fill="#d8b98c"/>' + "".join(f'<rect x="0" y="{740 + i * 90}" width="{W}" height="5" fill="#c09d6c"/>' for i in range(5))
    b += mat(100, 820, 300, 160, TEAL, -4) + mat(450, 830, 300, 160, CORAL, 2) + mat(800, 820, 300, 160, SAGE, 5)
    b += f'<path d="M1080,700 q-60,-160 0,-260 q60,100 0,260 z" fill="#3f7d4e"/><path d="M1080,700 q-120,-120 -90,-210 q80,80 90,210 z" fill="#5b9a68"/><rect x="1030" y="680" width="100" height="90" rx="14" fill="#b07b4f"/>'
    out.append(save("tb-studio", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 1010, 380, 36, 0.3)
    for i in range(10):
        x, y = 260 + (i % 5) * 170, 380 + (i // 5) * 230
        b += f'<circle cx="{x}" cy="{y}" r="66" fill="{TEAL if i < 7 else "#ffffff"}" stroke="{TEAL}" stroke-width="8"/>'
        if i < 7:
            b += f'<path d="M{x - 26},{y} l18,20 l36,-40" stroke="#ffffff" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    b += f'<rect x="200" y="780" width="800" height="170" rx="30" fill="{CORAL}"/>' + waves(865, 0, "#ffffff")
    b += f'<g transform="translate(240,0)">' + "".join(f'<path d="M{i * 120},865 q30,-24 60,0 t60,0" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.7"/>' for i in range(6)) + "</g>"
    out.append(save("tb-pass", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#sky)"/><circle cx="880" cy="380" r="120" fill="{SUN}"/><rect x="0" y="560" width="{W}" height="200" fill="url(#sea)"/>'
    b += waves(600, W, "#ffffff", 8, 12, 5, 0.35) + f'<path d="M0,720 q600,-60 1200,0 V{W} H0 z" fill="{SAND}"/>'
    b += f'<path d="M330,720 L600,520 L870,720 z" fill="#b07b4f"/><path d="M300,730 L600,500 L900,730" stroke="#8a5c3c" stroke-width="22" fill="none"/><rect x="380" y="720" width="440" height="230" fill="#e9d2a8"/><rect x="540" y="780" width="120" height="170" rx="8" fill="#8a5c3c"/>'
    b += palm(170, 960, 1.0) + palm(1060, 980, 0.85)
    out.append(save("tb-retreat", svg(W, W, b, DEFS)))

    a = f'<rect width="800" height="800" fill="{CREAM}"/>' + mark(400, 400, 300)
    out.append(save("tb-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
