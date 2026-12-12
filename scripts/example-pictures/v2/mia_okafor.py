"""
Pictures for the Mia Okafor example (a made-up UGC creator in Austin with a
media kit): her filming corner, a ring light, a camera on a tripod, a flat
lay of products, a phone with a short video, a brand-pack box and a drawn
portrait. Shapes only, no words.

    python3 mia_okafor.py   ->  out/mo-*.jpg
"""

from draw import SHADOW_DEF, grain, lin, rad, save, soft_shadow, svg

PEACH, CORAL, PLUM, SAND, SAGE, INK = "#ffd6c2", "#ff7a59", "#5b2a56", "#f6e7d8", "#a8c3a0", "#24151f"
BG1 = rad("bg1", [(0, "#fff6ef"), (0.7, "#ffe1d0"), (1, "#ffc8ad")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#f7f1ff"), (0.7, "#e6d8f5"), (1, "#cdb6ea")], cx=0.5, cy=0.3, r=0.9)
BG3 = rad("bg3", [(0, "#f3faf1"), (0.7, "#dbeed5"), (1, "#bcdcb2")], cx=0.5, cy=0.3, r=0.9)
WALL = lin("wall", [(0, "#ffe9dc"), (1, "#ffd3bd")])
LENS = rad("lens", [(0, "#6a7fa8"), (0.5, "#1c2233"), (1, "#05070c")], cx=0.4, cy=0.35, r=0.7)
DEFS = "".join([SHADOW_DEF, BG1, BG2, BG3, WALL, LENS])
W = 1200


def ring(cx, cy, r):
    return (f'<circle cx="{cx}" cy="{cy}" r="{r * 1.35:.0f}" fill="#fff6d8" opacity="0.35"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#fffdf4" stroke-width="{r * 0.18:.0f}"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#ffffff" stroke-width="{r * 0.06:.0f}"/>'
            f'<rect x="{cx - 8}" y="{cy + r}" width="16" height="{r * 2.2:.0f}" fill="#3b3b3b"/>')


def camera(cx, cy, s):
    b = f'<g transform="translate({cx},{cy}) scale({s})">'
    b += '<path d="M0,170 L-150,520 M0,170 L150,520 M0,170 L0,540" stroke="#3b3b3b" stroke-width="16" stroke-linecap="round"/>'
    b += f'<rect x="-190" y="-60" width="380" height="240" rx="34" fill="{INK}"/><rect x="-130" y="-100" width="120" height="50" rx="14" fill="{INK}"/>'
    b += '<circle cx="20" cy="60" r="100" fill="#2e2e36"/><circle cx="20" cy="60" r="76" fill="url(#lens)"/><circle cx="-6" cy="34" r="16" fill="#ffffff" opacity="0.6"/>'
    b += f'<circle cx="150" cy="-20" r="14" fill="{CORAL}"/></g>'
    return b


def bottle(x, y, w, h, c, cap):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{w * 0.25:.0f}" fill="{c}"/>'
            f'<rect x="{x + w * 0.3:.0f}" y="{y - h * 0.18:.0f}" width="{w * 0.4:.0f}" height="{h * 0.2:.0f}" rx="8" fill="{cap}"/>'
            f'<rect x="{x + w * 0.2:.0f}" y="{y + h * 0.4:.0f}" width="{w * 0.6:.0f}" height="{h * 0.22:.0f}" rx="8" fill="#ffffff" opacity="0.7"/>')


def person(cx, cy, s, skin="#7a4a2e", hair="#1f120c", top=CORAL):
    b = f'<g transform="translate({cx},{cy}) scale({s})">'
    b += f'<path d="M-230,420 q0,-200 230,-215 q230,15 230,215 z" fill="{top}"/>'
    b += f'<path d="M-40,90 h80 v110 q-40,24 -80,0 z" fill="{skin}"/>'
    b += f'<circle cx="0" cy="-200" r="150" fill="{hair}"/>' + "".join(f'<circle cx="{x}" cy="{y}" r="70" fill="{hair}"/>' for x, y in [(-150, -120), (150, -120), (-120, -300), (120, -300), (0, -340), (-170, 0), (170, 0)])
    b += f'<ellipse cx="0" cy="-30" rx="120" ry="150" fill="{skin}"/>'
    b += f'<circle cx="-45" cy="-50" r="11" fill="{INK}"/><circle cx="45" cy="-50" r="11" fill="{INK}"/>'
    b += f'<path d="M-40,40 q40,34 80,0" stroke="#b23a3a" stroke-width="12" fill="none" stroke-linecap="round"/>'
    b += f'<circle cx="-118" cy="-10" r="14" fill="#f4c542"/><circle cx="118" cy="-10" r="14" fill="#f4c542"/>'
    b += '</g>'
    return b


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="url(#wall)"/><rect x="0" y="700" width="{WW}" height="200" fill="#d9a882"/>'
    b += f'<rect x="1050" y="120" width="420" height="300" rx="20" fill="#cfe9f7"/><rect x="1050" y="120" width="420" height="300" rx="20" fill="none" stroke="#ffffff" stroke-width="18"/><line x1="1260" y1="120" x2="1260" y2="420" stroke="#ffffff" stroke-width="12"/>'
    b += f'<path d="M1120,760 q20,-160 70,-260 q20,120 -10,260 z" fill="{SAGE}"/><path d="M1180,760 q60,-140 140,-200 q-20,130 -80,200 z" fill="#7fa577"/><rect x="1110" y="740" width="200" height="120" rx="20" fill="{CORAL}"/>'
    b += ring(380, 300, 150)
    b += person(760, 420, 0.95)
    b += f'<rect x="200" y="660" width="560" height="40" rx="14" fill="#b98663"/>' + bottle(260, 560, 80, 100, PLUM, INK) + bottle(380, 530, 70, 130, PEACH, CORAL) + bottle(480, 580, 110, 80, SAGE, "#ffffff")
    b += camera(1000, 470, 0.55)
    b += grain(1, WW, HH, 2600, "#3b2a10", 0.05)
    out.append(save("mo-studio", svg(WW, HH, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="{PLUM}"/>' + ring(600, 520, 330) + grain(2, W, W, 1600, "#fff", 0.04)
    out.append(save("mo-ringlight", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>' + soft_shadow(600, 1060, 320, 34, 0.35) + camera(600, 420, 1.15)
    out.append(save("mo-camera", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="{SAND}"/>'
    b += f'<circle cx="300" cy="300" r="160" fill="{PEACH}"/><circle cx="900" cy="850" r="200" fill="#ffe1b0"/>'
    items = [(220, 520, 150, 330, PLUM, INK), (450, 400, 130, 420, CORAL, "#ffffff"), (680, 560, 200, 220, SAGE, INK), (930, 360, 120, 300, "#ffffff", CORAL)]
    for x, y, w, h, c, cap in items:
        b += soft_shadow(x + w / 2 + 20, y + h + 10, w * 0.6, 16, 0.25) + bottle(x, y, w, h, c, cap)
    b += f'<path d="M820,160 q60,-60 120,0 q-60,60 -120,0 z" fill="{SAGE}"/><path d="M160,860 q60,-60 120,0 q-60,60 -120,0 z" fill="{SAGE}"/>'
    b += grain(3, W, W, 1800, "#3b2a10", 0.04)
    out.append(save("mo-flatlay", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 1090, 260, 30, 0.4)
    b += f'<rect x="380" y="140" width="440" height="900" rx="60" fill="{INK}"/><rect x="400" y="160" width="400" height="860" rx="46" fill="url(#bg3)"/>'
    b += f'<clipPath id="ph"><rect x="400" y="160" width="400" height="860" rx="46"/></clipPath><g clip-path="url(#ph)">' + person(600, 640, 0.75, top="#6c63ff") + '</g>'
    b += "".join(f'<circle cx="750" cy="{560 + i * 110}" r="34" fill="#ffffff" opacity="0.85"/>' for i in range(3))
    b += f'<path d="M733,555 q17,-20 34,0 q-17,24 -34,0 z" fill="{CORAL}"/><rect x="440" y="960" width="320" height="10" rx="5" fill="#ffffff" opacity="0.5"/><rect x="440" y="960" width="200" height="10" rx="5" fill="{CORAL}"/>'
    out.append(save("mo-phone", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/>' + soft_shadow(600, 1000, 400, 40, 0.35)
    b += f'<path d="M220,500 L600,380 L980,500 L980,940 L600,1000 L220,940 z" fill="#e9b98f"/><path d="M220,500 L600,620 L980,500" stroke="#c8915f" stroke-width="6" fill="none"/><path d="M600,620 V1000" stroke="#c8915f" stroke-width="6"/>'
    b += f'<path d="M220,500 L600,380 L600,260 L220,380 z" fill="#f2cba8"/><path d="M980,500 L600,380 L600,260 L980,380 z" fill="#dca97b"/>'
    b += f'<rect x="560" y="380" width="80" height="620" fill="{CORAL}" opacity="0.85"/>' + bottle(380, 180, 90, 160, PLUM, INK) + bottle(700, 150, 80, 190, PEACH, CORAL)
    out.append(save("mo-box", svg(W, W, b, DEFS)))

    a = f'<rect width="800" height="800" fill="{PEACH}"/><circle cx="400" cy="400" r="330" fill="#ffb59a"/>'
    a += f'<clipPath id="av"><circle cx="400" cy="400" r="330"/></clipPath><g clip-path="url(#av)">' + person(400, 470, 0.95) + '</g>'
    out.append(save("mo-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
