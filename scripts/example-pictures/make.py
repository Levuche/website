"""
Makes the pictures the example pages (/examples) show: public/examples/
<category>-1..4.jpg (1200x800) and <category>-avatar.jpg (400x400), each
with a WebP copy (the avatar's at 280x280) that the pages draw. Flat
illustrations of each category's subject (a bowl of food, a dumbbell, a
record), drawn from shapes, so the examples have pictures without anyone's
photos or another site's images.

    python3 scripts/example-pictures/make.py

It needs Pillow (pip install pillow). The pictures are committed, so the
build doesn't need Python. The same run always draws the same pictures.
"""

import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "examples"
S = 2  # drawn at twice the size, then shrunk, for smooth edges


def hexrgb(value):
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


# Each category: background top and bottom, then three inks (main, second,
# light) for the shapes.
PALETTES = {
    "food": ("#ffe8c7", "#f6b27a", "#c2410c", "#7c2d12", "#fff7ea"),
    "fitness": ("#d9f6ea", "#7fd6b4", "#047857", "#0f2e24", "#f0fdf8"),
    "music": ("#2a1b5c", "#0c0a1d", "#e879f9", "#a78bfa", "#f3f0ff"),
    "art": ("#f3efe6", "#d9cdb6", "#1c1a17", "#b45309", "#ffffff"),
    "beauty": ("#ffe1ea", "#f4a7bd", "#be123c", "#3a1219", "#fff5f8"),
    "coaching": ("#dcecf7", "#93c1e3", "#0a5f96", "#0c2a3e", "#f6fbff"),
    "digital": ("#1e1e3b", "#0a0a14", "#a78bfa", "#22d3ee", "#f4f2ff"),
    "writers": ("#f6f1ea", "#d8c9b4", "#7a5523", "#2e261d", "#fffdf9"),
    "local": ("#fbe3d4", "#e9a884", "#a8481f", "#3a1f14", "#fffaf6"),
    "travel": ("#ffe0c2", "#7cc3e8", "#0a6aa6", "#c2410c", "#fff8ef"),
}


def gradient(size, top, bottom):
    width, height = size
    img = Image.new("RGB", size)
    draw = ImageDraw.Draw(img)
    for y in range(height):
        t = y / max(1, height - 1)
        draw.line(
            [(0, y), (width, y)],
            fill=tuple(round(a + (b - a) * t) for a, b in zip(top, bottom)),
        )
    return img


def backdrop(size, pal, seed):
    """The background: a gradient with a few soft, blurred circles."""
    top, bottom, main, second, light = (hexrgb(c) for c in pal)
    img = gradient(size, top, bottom).convert("RGBA")
    blobs = Image.new("RGBA", size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(blobs)
    rnd = random.Random(seed)
    width, height = size
    for colour in (light, main, second):
        r = rnd.randint(height // 4, height // 2)
        x, y = rnd.randint(0, width), rnd.randint(0, height)
        draw.ellipse([x - r, y - r, x + r, y + r], fill=colour + (70,))
    blobs = blobs.filter(ImageFilter.GaussianBlur(60 * S))
    return Image.alpha_composite(img, blobs)


class Pen:
    """Shapes on a layer, with sizes given for a 1200x800 picture."""

    def __init__(self, size, pal):
        self.layer = Image.new("RGBA", size, (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.layer)
        _, _, main, second, light = (hexrgb(c) for c in pal)
        self.main, self.second, self.light = main, second, light
        self.k = size[0] / 1200

    def p(self, *xy):
        return [v * self.k for v in xy]

    def ellipse(self, box, fill, alpha=255):
        self.d.ellipse(self.p(*box), fill=fill + (alpha,))

    def rect(self, box, fill, r=0, alpha=255):
        self.d.rounded_rectangle(self.p(*box), radius=r * self.k, fill=fill + (alpha,))

    def poly(self, pts, fill, alpha=255):
        self.d.polygon([(x * self.k, y * self.k) for x, y in pts], fill=fill + (alpha,))

    def line(self, pts, fill, w, alpha=255):
        self.d.line([(x * self.k, y * self.k) for x, y in pts], fill=fill + (alpha,), width=round(w * self.k), joint="curve")

    def arc(self, box, start, end, fill, w, alpha=255):
        self.d.arc(self.p(*box), start, end, fill=fill + (alpha,), width=round(w * self.k))

    def steam(self, x, y, h=120):
        for dx in (-40, 0, 40):
            pts = [(x + dx + 14 * math.sin(t / 12), y - t) for t in range(0, h, 4)]
            self.line(pts, self.light, 12, 200)


def shadow(pen, cx, cy, w):
    pen.ellipse((cx - w, cy - 22, cx + w, cy + 22), (0, 0, 0), 40)


# One function per picture: (category, number) -> draws on the pen.
def food(pen, n):
    m, s, l = pen.main, pen.second, pen.light
    if n == 1:  # a bowl with steam
        shadow(pen, 600, 620, 300)
        pen.d.chord(pen.p(300, 280, 900, 760), 0, 180, fill=m + (255,))
        pen.rect((290, 500, 910, 530), s, 15)
        for x, c in ((470, l), (600, s), (720, l)):
            pen.ellipse((x - 60, 440, x + 60, 520), c)
        pen.steam(600, 400)
    elif n == 2:  # a loaf of bread
        shadow(pen, 600, 610, 330)
        pen.rect((290, 330, 910, 600), m, 140)
        for x in (420, 540, 660, 780):
            pen.line([(x - 40, 380), (x + 30, 520)], l, 18, 220)
    elif n == 3:  # a cup on a saucer
        shadow(pen, 600, 640, 300)
        pen.ellipse((330, 560, 870, 650), l)
        pen.rect((440, 360, 760, 600), m, 50)
        pen.arc((700, 400, 860, 540), 270, 90, m, 34)
        pen.steam(600, 330, 110)
    else:  # spices on a plate
        shadow(pen, 600, 640, 340)
        pen.ellipse((280, 220, 920, 620), l)
        rnd = random.Random(4)
        for _ in range(9):
            x, y = rnd.randint(380, 820), rnd.randint(300, 540)
            r = rnd.randint(36, 60)
            pen.ellipse((x - r, y - r * 0.7, x + r, y + r * 0.7), rnd.choice([m, s, (234, 179, 8)]))


def fitness(pen, n):
    m, s, l = pen.main, pen.second, pen.light
    if n == 1:  # a dumbbell
        shadow(pen, 600, 600, 340)
        pen.rect((360, 470, 840, 520), s, 20)
        for x in (300, 780):
            pen.rect((x, 360, x + 60, 630), m, 24)
            pen.rect((x + (70 if x < 600 else -50), 390, x + (120 if x < 600 else 0), 600), m, 20)
    elif n == 2:  # a rolled mat
        shadow(pen, 600, 620, 360)
        pen.rect((260, 470, 860, 600), m, 20)
        pen.ellipse((780, 400, 960, 600), s)
        pen.ellipse((830, 450, 910, 550), l)
    elif n == 3:  # a running track
        for i, c in enumerate((m, l, s, l)):
            inset = i * 50
            pen.d.rounded_rectangle(pen.p(200 + inset, 180 + inset, 1000 - inset, 640 - inset), radius=(230 - inset) * pen.k, outline=c + (255,), width=round(26 * pen.k))
    else:  # a water bottle
        shadow(pen, 600, 680, 180)
        pen.rect((500, 250, 700, 680), m, 50)
        pen.rect((540, 190, 660, 260), s, 16)
        pen.rect((500, 400, 700, 520), l, 0, 220)


def music(pen, n):
    m, s, l = pen.main, pen.second, pen.light
    if n == 1:  # a record
        pen.ellipse((330, 130, 870, 670), (20, 16, 40))
        for r in (230, 190, 150):
            pen.d.ellipse(pen.p(600 - r, 400 - r, 600 + r, 400 + r), outline=s + (120,), width=round(4 * pen.k))
        pen.ellipse((520, 320, 680, 480), m)
        pen.ellipse((588, 388, 612, 412), l)
    elif n == 2:  # sound waves
        rnd = random.Random(2)
        for i in range(24):
            h = 60 + 260 * abs(math.sin(i / 3.2)) * rnd.uniform(0.6, 1)
            x = 190 + i * 35
            pen.rect((x, 400 - h, x + 20, 400 + h), m if i % 2 else s, 10)
    elif n == 3:  # a microphone
        pen.rect((520, 160, 680, 450), m, 80)
        for y in (220, 270, 320, 370):
            pen.line([(540, y), (660, y)], l, 6, 160)
        pen.arc((460, 300, 740, 540), 0, 180, s, 22)
        pen.rect((588, 540, 612, 640), s)
        pen.rect((500, 630, 700, 660), s, 12)
    else:  # notes and a speaker
        pen.rect((240, 220, 520, 640), (20, 16, 40), 30)
        pen.ellipse((300, 280, 460, 440), m)
        pen.ellipse((330, 480, 430, 580), s)
        for x, y in ((680, 460), (860, 400)):
            pen.ellipse((x - 50, y, x + 50, y + 70), l)
            pen.rect((x + 38, y - 230, x + 52, y + 35), l)
        pen.poly([(732, 230), (912, 170), (912, 220), (732, 280)], l)


def art(pen, n):
    m, s, l = pen.main, pen.second, pen.light
    if n == 1:  # a framed landscape
        pen.rect((300, 160, 900, 640), m, 6)
        pen.rect((340, 200, 860, 600), l)
        pen.poly([(340, 600), (520, 380), (660, 600)], s)
        pen.poly([(540, 600), (720, 330), (860, 600)], m, 200)
        pen.ellipse((730, 230, 810, 310), s)
    elif n == 2:  # a brush and a splash
        pen.ellipse((300, 300, 720, 620), s, 220)
        pen.ellipse((620, 480, 760, 600), s, 220)
        pen.line([(420, 640), (880, 180)], m, 36)
        pen.poly([(380, 660), (430, 590), (470, 630)], s)
    elif n == 3:  # a camera
        pen.rect((300, 270, 900, 640), m, 40)
        pen.rect((380, 220, 520, 290), m, 16)
        pen.ellipse((470, 330, 730, 590), l)
        pen.ellipse((520, 380, 680, 540), s)
        pen.ellipse((570, 420, 610, 460), l)
    else:  # a vase
        shadow(pen, 600, 670, 190)
        pen.ellipse((430, 330, 770, 670), s)
        pen.rect((520, 190, 680, 360), s, 30)
        pen.line([(440, 480), (760, 480)], l, 18, 220)


def beauty(pen, n):
    m, s, l = pen.main, pen.second, pen.light
    if n == 1:  # a lipstick
        pen.rect((520, 420, 680, 680), s, 16)
        pen.rect((540, 330, 660, 430), (212, 167, 44), 8)
        pen.poly([(555, 330), (555, 200), (645, 250), (645, 330)], m)
    elif n == 2:  # a hand mirror
        pen.rect((575, 470, 625, 720), s, 24)
        pen.ellipse((420, 120, 780, 520), s)
        pen.ellipse((450, 150, 750, 490), l)
        pen.line([(520, 260), (600, 200)], (255, 255, 255), 20, 200)
    elif n == 3:  # nail polish
        for x, c in ((420, m), (640, s)):
            pen.rect((x, 380, x + 160, 640), c, 40)
            pen.rect((x + 50, 220, x + 110, 390), (30, 20, 25), 12)
    else:  # a dress on a hanger
        pen.arc((560, 120, 640, 200), 180, 90, s, 12)
        pen.poly([(600, 210), (420, 300), (780, 300)], s)
        pen.poly([(500, 300), (700, 300), (820, 700), (380, 700)], m)
        pen.rect((490, 380, 710, 410), l, 10)


def coaching(pen, n):
    m, s, l = pen.main, pen.second, pen.light
    if n == 1:  # a stack of books
        for i, c in enumerate((m, s, l, m)):
            y = 560 - i * 90
            pen.rect((360 + i * 20, y, 840 - i * 30, y + 80), c, 12)
        pen.ellipse((560, 120, 680, 240), (234, 179, 8))
    elif n == 2:  # a light bulb
        pen.ellipse((420, 120, 780, 480), (250, 204, 21))
        pen.rect((520, 440, 680, 560), l, 20)
        pen.rect((540, 570, 660, 620), s, 16)
        for a in range(0, 360, 45):
            x, y = 600 + 260 * math.cos(math.radians(a)), 300 + 260 * math.sin(math.radians(a))
            pen.line([(x, y), (600 + 220 * math.cos(math.radians(a)), 300 + 220 * math.sin(math.radians(a)))], m, 14)
    elif n == 3:  # a rising chart
        for i, h in enumerate((140, 220, 300, 400)):
            pen.rect((300 + i * 160, 640 - h, 400 + i * 160, 640), m if i == 3 else s, 14)
        pen.line([(280, 500), (520, 380), (680, 400), (900, 180)], l, 18)
    else:  # chat bubbles
        pen.rect((240, 200, 720, 470), m, 60)
        pen.poly([(330, 460), (330, 560), (430, 460)], m)
        pen.rect((520, 400, 960, 640), l, 60)
        pen.poly([(860, 630), (880, 720), (800, 630)], l)
        for x in (420, 500, 580):
            pen.ellipse((x - 22, 312, x + 22, 356), l)


def digital(pen, n):
    m, s, l = pen.main, pen.second, pen.light
    if n == 1:  # a phone with cards
        pen.rect((440, 100, 760, 700), (30, 30, 60), 48)
        pen.rect((470, 150, 730, 650), l, 24)
        for i, c in enumerate((m, s, m)):
            pen.rect((495, 180 + i * 150, 705, 300 + i * 150), c, 18, 230)
    elif n == 2:  # a cursor with sparkles
        pen.poly([(480, 200), (720, 440), (610, 450), (680, 600), (630, 620), (560, 470), (480, 540)], l)
        for x, y, r in ((780, 220, 50), (340, 520, 36), (820, 560, 28)):
            pen.poly([(x, y - r), (x + r / 4, y - r / 4), (x + r, y), (x + r / 4, y + r / 4), (x, y + r), (x - r / 4, y + r / 4), (x - r, y), (x - r / 4, y - r / 4)], m if r > 40 else s)
    elif n == 3:  # a folder of files
        pen.rect((340, 260, 860, 640), m, 30)
        pen.rect((340, 220, 540, 300), m, 20)
        pen.rect((380, 300, 820, 440), l, 16)
        pen.rect((360, 360, 880, 650), s, 30, 240)
    else:  # a grid of tiles
        for r in range(3):
            for c in range(4):
                pen.rect((250 + c * 180, 160 + r * 170, 400 + c * 180, 300 + r * 170), (m, s, l)[(r + c) % 3], 24, 230)


def writers(pen, n):
    m, s, l = pen.main, pen.second, pen.light
    if n == 1:  # a podcast microphone
        pen.arc((380, 140, 820, 560), 180, 360, s, 30)
        pen.rect((520, 200, 680, 480), m, 80)
        pen.rect((588, 470, 612, 620), s)
        pen.rect((480, 610, 720, 650), s, 14)
    elif n == 2:  # an open book
        pen.poly([(600, 260), (280, 220), (280, 620), (600, 660)], l)
        pen.poly([(600, 260), (920, 220), (920, 620), (600, 660)], (255, 255, 255))
        for y in range(300, 600, 50):
            pen.line([(330, y), (550, y + 20)], s, 8, 120)
            pen.line([(650, y + 20), (870, y)], s, 8, 120)
        pen.line([(600, 260), (600, 660)], m, 10)
    elif n == 3:  # an envelope
        pen.rect((300, 240, 900, 620), l, 20)
        pen.poly([(300, 250), (600, 470), (900, 250)], m)
        pen.ellipse((560, 430, 640, 510), s)
    else:  # headphones
        pen.arc((360, 160, 840, 620), 180, 360, s, 36)
        for x in (330, 770):
            pen.rect((x, 380, x + 100, 600), m, 40)


def local(pen, n):
    m, s, l = pen.main, pen.second, pen.light
    if n == 1:  # a shop front with an awning
        pen.rect((300, 300, 900, 680), l)
        for i in range(6):
            pen.poly([(300 + i * 100, 220), (400 + i * 100, 220), (400 + i * 100, 330), (300 + i * 100, 330)], m if i % 2 else (255, 255, 255))
        for i in range(6):
            pen.ellipse((300 + i * 100, 290, 400 + i * 100, 370), m if i % 2 else (255, 255, 255))
        pen.rect((360, 420, 560, 680), s, 8)
        pen.rect((620, 420, 840, 580), (186, 230, 253), 8)
    elif n == 2:  # a coffee to go
        pen.poly([(470, 260), (730, 260), (700, 680), (500, 680)], l)
        pen.rect((450, 220, 750, 280), m, 20)
        pen.rect((482, 400, 718, 520), m, 4)
        pen.steam(600, 200, 100)
    elif n == 3:  # a map pin
        pen.rect((260, 200, 940, 660), l, 20, 200)
        pen.line([(260, 420), (940, 360)], s, 14, 120)
        pen.line([(520, 200), (600, 660)], s, 14, 120)
        pen.ellipse((480, 180, 720, 420), m)
        pen.poly([(492, 340), (708, 340), (600, 560)], m)
        pen.ellipse((560, 260, 640, 340), l)
    else:  # a bicycle
        for x in (400, 800):
            pen.d.ellipse(pen.p(x - 140, 380, x + 140, 660), outline=s + (255,), width=round(26 * pen.k))
        pen.line([(400, 520), (560, 380), (800, 520), (640, 520), (560, 380)], m, 22)
        pen.line([(640, 520), (700, 320), (760, 320)], m, 22)
        pen.line([(530, 340), (600, 340)], s, 22)


def travel(pen, n):
    m, s, l = pen.main, pen.second, pen.light
    if n == 1:  # mountains and the sun
        pen.ellipse((720, 140, 900, 320), s)
        pen.poly([(160, 700), (460, 260), (760, 700)], m)
        pen.poly([(460, 700), (780, 330), (1060, 700)], (12, 74, 110))
        pen.poly([(410, 330), (460, 260), (510, 330), (480, 320), (460, 345), (440, 320)], l)
    elif n == 2:  # a plane
        pen.rect((300, 370, 900, 450), l, 40)
        pen.poly([(560, 400), (720, 400), (600, 180), (540, 180)], l)
        pen.poly([(560, 420), (720, 420), (600, 640), (540, 640)], l)
        pen.poly([(330, 400), (400, 400), (330, 300), (300, 300)], l)
        pen.line([(160, 520), (280, 470)], (255, 255, 255), 10, 160)
    elif n == 3:  # a suitcase
        pen.rect((360, 280, 840, 660), s, 40)
        pen.rect((520, 200, 680, 290), m, 20)
        pen.rect((550, 225, 650, 290), (255, 255, 255), 10, 0)
        for x in (460, 740):
            pen.rect((x - 12, 280, x + 12, 660), m)
        pen.ellipse((420, 640, 470, 690), m)
        pen.ellipse((730, 640, 780, 690), m)
    else:  # the sun over the sea
        pen.ellipse((450, 200, 750, 500), s)
        pen.rect((0, 440, 1200, 800), m)
        for i in range(5):
            y = 480 + i * 60
            pen.line([(380 - i * 40, y), (820 + i * 40, y)], l, 10, 160 - i * 20)


DRAW = {
    "food": food,
    "fitness": fitness,
    "music": music,
    "art": art,
    "beauty": beauty,
    "coaching": coaching,
    "digital": digital,
    "writers": writers,
    "local": local,
    "travel": travel,
}


def picture(category, number):
    size = (1200 * S, 800 * S)
    pal = PALETTES[category]
    img = backdrop(size, pal, f"{category}-{number}")
    pen = Pen(size, pal)
    DRAW[category](pen, number)
    img = Image.alpha_composite(img, pen.layer)
    return img.convert("RGB").resize((1200, 800), Image.LANCZOS)


def avatar(category):
    """A friendly face shape in the category's colours, with a small badge."""
    size = (400 * S, 400 * S)
    pal = PALETTES[category]
    img = backdrop(size, pal, f"{category}-avatar")
    pen = Pen(size, pal)
    k = 1200 / 400  # the pen works in 1200-wide units
    pen.ellipse((140 * k, 70 * k, 260 * k, 190 * k), pen.light)
    pen.ellipse((80 * k, 210 * k, 320 * k, 460 * k), pen.light)
    pen.ellipse((270 * k, 270 * k, 370 * k, 370 * k), pen.main)
    img = Image.alpha_composite(img, pen.layer)
    return img.convert("RGB").resize((400, 400), Image.LANCZOS)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    count = 0
    for category in PALETTES:
        for number in range(1, 5):
            img = picture(category, number)
            img.save(OUT / f"{category}-{number}.jpg", quality=80, optimize=True, progressive=True)
            # The pages draw the WebP copy: about a third of the JPEG's size.
            img.save(OUT / f"{category}-{number}.webp", quality=78, method=6)
            count += 1
        face = avatar(category)
        face.save(OUT / f"{category}-avatar.jpg", quality=82, optimize=True, progressive=True)
        # Drawn at about 133 px, so 280 px is enough for a sharp 2x screen.
        face.resize((280, 280), Image.LANCZOS).save(OUT / f"{category}-avatar.webp", quality=80, method=6)
        count += 1
    print(f"Wrote {count} pictures to {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
