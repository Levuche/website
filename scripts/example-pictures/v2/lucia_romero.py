"""
Pictures for the Lucía Romero example (a made-up Spanish teacher in Mexico
City): a desk set for an online class under paper flags, flashcards, two
speech bubbles, a workbook, coffee for a conversation club and the mark.
Shapes only, no words.

    python3 lucia_romero.py   ->  out/lr-*.jpg
"""

from draw import SHADOW_DEF, grain, rad, save, soft_shadow, svg

MAG, TURQ, YEL, GRN, TERRA, CREAM, INK = "#d6336c", "#17a2b8", "#f4c430", "#2e8b57", "#c65d3b", "#fdf6ec", "#23324a"
FLAGS = [MAG, TURQ, YEL, GRN, TERRA]
BG1 = rad("bg1", [(0, "#fff8ef"), (0.7, "#fbe3c8"), (1, "#f2c494")], cx=0.5, cy=0.3, r=0.9)
BG2 = rad("bg2", [(0, "#effaf9"), (0.7, "#cdecea"), (1, "#9fd8d4")], cx=0.5, cy=0.3, r=0.9)
BG3 = rad("bg3", [(0, "#fff3f7"), (0.7, "#f7d3e0"), (1, "#eba7c0")], cx=0.5, cy=0.3, r=0.9)
DEFS = "".join([SHADOW_DEF, BG1, BG2, BG3])
W = 1200


def picado(y, w, n, size=110):
    b = f'<path d="M0,{y} H{w}" stroke="{INK}" stroke-width="4"/>'
    step = w / n
    for i in range(n):
        x = i * step + (step - size) / 2
        c = FLAGS[i % len(FLAGS)]
        b += f'<path d="M{x:.0f},{y} h{size} v{size * 1.1:.0f} l{-size / 4:.0f},{-size * 0.18:.0f} l{-size / 4:.0f},{size * 0.18:.0f} l{-size / 4:.0f},{-size * 0.18:.0f} l{-size / 4:.0f},{size * 0.18:.0f} z" fill="{c}"/>'
        cx, cy = x + size / 2, y + size * 0.5
        b += f'<circle cx="{cx:.0f}" cy="{cy:.0f}" r="{size * 0.16:.0f}" fill="{CREAM}"/>'
        b += "".join(f'<path d="M{cx:.0f},{cy:.0f} m0,{-size * 0.34:.0f} l{size * 0.06:.0f},{size * 0.1:.0f} h{-size * 0.12:.0f} z" fill="{CREAM}" transform="rotate({k * 60} {cx:.0f} {cy:.0f})"/>' for k in range(6))
    return b


def bubble(x, y, w, h, c, tail="left"):
    tx = x + w * 0.2 if tail == "left" else x + w * 0.8
    d = 1 if tail == "left" else -1
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h * 0.3:.0f}" fill="{c}"/><path d="M{tx:.0f},{y + h - 2} l{-d * 40},{70} l{d * 100},{-70} z" fill="{c}"/>'


def lines(x, y, w, n, c, gap=46, sw=18):
    return "".join(f'<rect x="{x}" y="{y + i * gap}" width="{w - (i * 97) % (w * 0.4):.0f}" height="{sw}" rx="{sw / 2}" fill="{c}"/>' for i in range(n))


def cactus(x, y, s):
    return (
        f'<rect x="{x - 40 * s}" y="{y - 260 * s}" width="{80 * s}" height="{260 * s}" rx="{40 * s}" fill="{GRN}"/>'
        f'<path d="M{x - 40 * s},{y - 150 * s} h{-50 * s} v{-80 * s}" stroke="{GRN}" stroke-width="{44 * s}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
        f'<path d="M{x + 40 * s},{y - 120 * s} h{50 * s} v{-60 * s}" stroke="{GRN}" stroke-width="{44 * s}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
        f'<path d="M{x - 80 * s},{y - 10 * s} h{160 * s} l{-20 * s},{110 * s} h{-120 * s} z" fill="{TERRA}"/>'
        f'<circle cx="{x}" cy="{y - 270 * s}" r="{16 * s}" fill="{MAG}"/>'
    )


def mark(cx, cy, r):
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{MAG}"/>'
    b += bubble(cx - r * 0.55, cy - r * 0.45, r * 1.1, r * 0.75, CREAM)
    b += f'<path d="M{cx - r * 0.3},{cy - r * 0.1} q{r * 0.15},{-r * 0.15} {r * 0.3},0 t{r * 0.3},0" stroke="{MAG}" stroke-width="{r * 0.09:.0f}" fill="none" stroke-linecap="round"/>'
    return b


def main():
    out = []
    WW, HH = 1600, 900
    b = f'<rect width="{WW}" height="{HH}" fill="#f6dcc0"/><rect x="0" y="0" width="{WW}" height="560" fill="#fbe9d4"/>' + picado(40, WW, 11, 100)
    b += f'<rect x="1100" y="200" width="320" height="280" rx="12" fill="{TURQ}" opacity="0.35"/><rect x="1100" y="200" width="320" height="280" rx="12" fill="none" stroke="{TERRA}" stroke-width="14"/>'
    b += f'<rect x="0" y="560" width="{WW}" height="340" fill="#b8784b"/><rect x="0" y="560" width="{WW}" height="18" fill="#9a603a"/>'
    b += soft_shadow(760, 800, 340, 26, 0.35) + f'<rect x="480" y="260" width="560" height="360" rx="22" fill="{INK}"/><rect x="505" y="285" width="510" height="310" rx="10" fill="#e9eef5"/>'
    for i, c in enumerate([MAG, TURQ, YEL, GRN]):
        x, y = 520 + (i % 2) * 250, 300 + (i // 2) * 150
        b += f'<rect x="{x}" y="{y}" width="230" height="135" rx="10" fill="{c}" opacity="0.85"/><circle cx="{x + 115}" cy="{y + 60}" r="34" fill="{CREAM}"/><path d="M{x + 65},{y + 135} q50,-60 100,0 z" fill="{CREAM}"/>'
    b += f'<path d="M420,620 h680 l50,50 h-780 z" fill="#c9ced8"/>'
    b += cactus(260, 690, 1.0) + soft_shadow(1300, 790, 110, 16, 0.3) + f'<rect x="1230" y="640" width="140" height="140" rx="20" fill="{YEL}"/><path d="M1370,670 q50,0 50,40 q0,40 -50,40" stroke="{YEL}" stroke-width="20" fill="none"/>'
    b += grain(1, WW, HH, 2600, "#000", 0.05)
    out.append(save("lr-classroom", svg(WW, HH, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg1)"/>' + soft_shadow(600, 1020, 420, 36, 0.35)
    for i, (c, a) in enumerate([(TURQ, -14), (YEL, 8), (CREAM, -3)]):
        b += f'<g transform="rotate({a} 600 600)"><rect x="250" y="320" width="700" height="480" rx="30" fill="{c}" stroke="{INK}" stroke-width="{0 if i < 2 else 6}"/></g>'
    b += f'<circle cx="460" cy="560" r="110" fill="{MAG}"/><path d="M620,640 l110,-200 l110,200 z" fill="{GRN}"/><rect x="420" y="700" width="360" height="30" rx="15" fill="{INK}" opacity="0.6"/>'
    out.append(save("lr-flashcards", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg2)"/>'
    b += bubble(140, 220, 620, 320, MAG) + lines(210, 310, 480, 3, CREAM, 60, 26)
    b += bubble(440, 640, 620, 300, YEL, "right") + lines(510, 720, 480, 3, INK, 60, 26).replace('fill="#23324a"', 'fill="#23324a" opacity="0.55"')
    out.append(save("lr-speech", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="url(#bg3)"/>' + soft_shadow(600, 1060, 360, 34, 0.35)
    b += f'<rect x="270" y="170" width="660" height="880" rx="20" fill="{TURQ}"/><rect x="270" y="170" width="70" height="880" rx="10" fill="#118092"/>'
    b += f'<g transform="translate(350,0)">{picado(260, 560, 4, 100)}</g>'
    b += f'<rect x="420" y="560" width="400" height="50" rx="25" fill="{CREAM}"/><rect x="460" y="640" width="320" height="30" rx="15" fill="{CREAM}" opacity="0.7"/>' + bubble(470, 760, 300, 160, YEL)
    out.append(save("lr-workbook", svg(W, W, b, DEFS)))

    b = f'<rect width="{W}" height="{W}" fill="#c98a5a"/>' + "".join(f'<rect x="0" y="{i * 150}" width="{W}" height="6" fill="#ad7245"/>' for i in range(9))
    for x, c in [(380, MAG), (820, TURQ)]:
        b += soft_shadow(x, 900, 200, 26, 0.35) + f'<ellipse cx="{x}" cy="840" rx="210" ry="60" fill="{CREAM}"/><path d="M{x - 130},600 h260 l-30,230 q-100,30 -200,0 z" fill="{c}"/><ellipse cx="{x}" cy="600" rx="130" ry="34" fill="#5a3320"/>'
        b += f'<path d="M{x + 130},650 q80,0 80,70 q0,70 -90,70" stroke="{c}" stroke-width="28" fill="none"/>'
        b += f'<path d="M{x - 30},560 c-30,-40 30,-80 0,-140 M{x + 30},560 c-30,-40 30,-80 0,-140" stroke="#ffffff" stroke-width="12" fill="none" stroke-linecap="round" opacity="0.7"/>'
    b += bubble(380, 160, 440, 200, CREAM) + f'<circle cx="490" cy="260" r="22" fill="{INK}"/><circle cx="600" cy="260" r="22" fill="{INK}"/><circle cx="710" cy="260" r="22" fill="{INK}"/>'
    out.append(save("lr-club", svg(W, W, b, DEFS)))

    a = f'<rect width="800" height="800" fill="{CREAM}"/>' + mark(400, 400, 300)
    out.append(save("lr-avatar", svg(800, 800, a, DEFS)))
    for p in out:
        print(p)


if __name__ == "__main__":
    main()
