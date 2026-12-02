"""
Makes the sample pictures the component gallery (/components) shows in its
blocks: public/gallery/<name>.jpg, soft abstract gradients and shapes, so the
gallery has pictures without anyone's photos or another site's images.

    python3 scripts/gallery-pictures/make.py

It needs Pillow (pip install pillow). The pictures are committed, so the
build doesn't need Python. Pictures never travel in a component link: the
creator adds their own in the editor.
"""

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "gallery"

# name, size, two gradient colours, shape colour, shape
PICTURES = [
    ("avatar", (400, 400), (255, 182, 39), (232, 93, 117), (255, 241, 214), "face"),
    ("sunrise", (1200, 800), (255, 196, 120), (240, 98, 146), (255, 236, 200), "sun"),
    ("ocean", (1200, 800), (64, 156, 255), (36, 37, 122), (180, 220, 255), "waves"),
    ("forest", (1200, 800), (58, 160, 110), (16, 70, 60), (190, 235, 200), "hills"),
    ("studio", (1200, 800), (201, 203, 242), (110, 80, 200), (255, 255, 255), "circles"),
    ("desk", (1200, 800), (250, 230, 205), (200, 140, 90), (120, 70, 40), "blocks"),
    ("night", (1200, 800), (30, 30, 60), (90, 40, 120), (255, 220, 140), "stars"),
]


def gradient(size, top, bottom):
    width, height = size
    img = Image.new("RGB", size)
    draw = ImageDraw.Draw(img)
    for y in range(height):
        t = y / max(1, height - 1)
        colour = tuple(round(a + (b - a) * t) for a, b in zip(top, bottom))
        draw.line([(0, y), (width, y)], fill=colour)
    return img


def make(name, size, top, bottom, ink, shape):
    img = gradient(size, top, bottom)
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    width, height = size
    if shape == "face":
        draw.ellipse([120, 70, 280, 230], fill=ink + (235,))
        draw.ellipse([60, 250, 340, 520], fill=ink + (235,))
    elif shape == "sun":
        draw.ellipse([450, 300, 750, 600], fill=ink + (230,))
        draw.rectangle([0, 560, width, height], fill=bottom + (255,))
    elif shape == "waves":
        for i in range(5):
            y = 360 + i * 80
            points = [(x, y + 26 * math.sin(x / 90 + i)) for x in range(0, width + 20, 20)]
            draw.line(points, fill=ink + (150 - i * 20,), width=14)
    elif shape == "hills":
        for i, colour in enumerate([(120, 200, 150), (70, 150, 110), (30, 100, 80)]):
            y = 420 + i * 110
            draw.ellipse([-300 + i * 300, y, 900 + i * 300, y + 700], fill=colour + (255,))
    elif shape == "circles":
        for x, y, r in [(300, 300, 180), (760, 420, 240), (980, 220, 110)]:
            draw.ellipse([x - r, y - r, x + r, y + r], fill=ink + (90,))
    elif shape == "blocks":
        draw.rounded_rectangle([200, 360, 1000, 420], 18, fill=ink + (255,))
        draw.rounded_rectangle([320, 220, 560, 360], 14, fill=(255, 255, 255, 230))
        draw.ellipse([700, 260, 800, 360], fill=(255, 182, 39, 255))
    elif shape == "stars":
        for i in range(80):
            x = (i * 151) % width
            y = (i * 97) % (height - 200)
            r = 2 + i % 3
            draw.ellipse([x - r, y - r, x + r, y + r], fill=ink + (220,))
        draw.ellipse([850, 120, 990, 260], fill=ink + (255,))
    layer = layer.filter(ImageFilter.GaussianBlur(1.2))
    img = Image.alpha_composite(img.convert("RGBA"), layer).convert("RGB")
    OUT.mkdir(parents=True, exist_ok=True)
    img.save(OUT / f"{name}.jpg", quality=78, optimize=True, progressive=True)


if __name__ == "__main__":
    for picture in PICTURES:
        make(*picture)
    print(f"Wrote {len(PICTURES)} pictures to {OUT.relative_to(ROOT)}")
