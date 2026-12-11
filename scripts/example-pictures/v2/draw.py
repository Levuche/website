"""
Shared helpers for drawing example pictures as SVG and saving them as JPEG.

Each example has its own script (for instance maple_and_crumb.py) that builds
SVG strings with these helpers and calls save(). The pictures are made-up flat
illustrations: no photos and nothing from another site.

Needs cairosvg (python3 -m pip install cairosvg) and Pillow.
"""

import io
import math
import random
from pathlib import Path

import cairosvg
from PIL import Image

OUT = Path(__file__).resolve().parents[3] / "public" / "examples" / "v2"


def svg(w, h, body, defs=""):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
        f'viewBox="0 0 {w} {h}"><defs>{defs}</defs>{body}</svg>'
    )


def lin(id_, stops, x1=0, y1=0, x2=0, y2=1):
    s = "".join(
        f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>'
        for o, c, a in [(t if len(t) == 3 else (*t, 1)) for t in stops]
    )
    return f'<linearGradient id="{id_}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{s}</linearGradient>'


def rad(id_, stops, cx=0.5, cy=0.5, r=0.5, fx=None, fy=None):
    s = "".join(
        f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>'
        for o, c, a in [(t if len(t) == 3 else (*t, 1)) for t in stops]
    )
    f = f' fx="{fx}" fy="{fy}"' if fx is not None else ""
    return f'<radialGradient id="{id_}" cx="{cx}" cy="{cy}" r="{r}"{f}>{s}</radialGradient>'


def soft_shadow(cx, cy, rx, ry, opacity=0.28, id_="shadow"):
    """A blurred-looking shadow: an ellipse filled with a radial fade."""
    return (
        f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="url(#{id_})" opacity="{opacity}"/>'
    )


SHADOW_DEF = rad("shadow", [(0, "#2a1608", 1), (0.6, "#2a1608", 0.45), (1, "#2a1608", 0)])


def speckles(seed, n, box, colours, rmin=1.5, rmax=4, opacity=0.7, clip=None):
    rnd = random.Random(seed)
    x0, y0, x1, y1 = box
    out = []
    for _ in range(n):
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        r = rnd.uniform(rmin, rmax)
        c = rnd.choice(colours)
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{c}" opacity="{opacity}"/>')
    g = "".join(out)
    if clip:
        return f'<g clip-path="url(#{clip})">{g}</g>'
    return g


def grain(seed, w, h, n=1800, colour="#000", opacity=0.05):
    """Fine paper grain over the whole picture."""
    rnd = random.Random(seed)
    dots = "".join(
        f'<rect x="{rnd.uniform(0, w):.0f}" y="{rnd.uniform(0, h):.0f}" width="2" height="2"/>'
        for _ in range(n)
    )
    return f'<g fill="{colour}" opacity="{opacity}">{dots}</g>'


def save(name, svg_text, size=None, quality=86):
    """Renders the SVG and saves out/<name>.jpg; returns the path."""
    OUT.mkdir(parents=True, exist_ok=True)
    png = cairosvg.svg2png(bytestring=svg_text.encode())
    img = Image.open(io.BytesIO(png)).convert("RGB")
    if size:
        img = img.resize(size, Image.LANCZOS)
    path = OUT / f"{name}.jpg"
    img.save(path, "JPEG", quality=quality, optimize=True, progressive=True)
    return path


def arc_points(cx, cy, r, a0, a1, n=24):
    return [
        (cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n)))
        for i in range(n + 1)
    ]
