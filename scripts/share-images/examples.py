"""
Makes each example page's own share image (website#450):
public/og/examples/<category>/<slug>.png, 1200x630. It shows the page's name
and line beside a drawing of the top of the page on a phone, in the example's
own colours and with its own words.

It is a drawing made from the example's settings, not a photo of the page, so
it needs no browser: only Pillow (pip install pillow) and a running site to
read the examples from. Run it after the examples change (a new @levuche/ui):

    python3 scripts/share-images/examples.py http://localhost:3000
    python3 scripts/share-images/examples.py http://localhost:3000 food/tamarind-table

The images are committed, so the build doesn't need Python.
scripts/example-images.test.mjs checks that every picture is 1200x630 and
small enough to share.
"""

import json
import sys
from pathlib import Path
from urllib.request import urlopen

from PIL import Image, ImageDraw, ImageFilter, ImageOps

from make import FONTS, LAVENDER, LOGO, NAVY, ROOT, WHITE, YELLOW
from make import HEIGHT, WIDTH, font as sora, wrap

OUT = ROOT / "public" / "og" / "examples"
PICTURES = ROOT / "public" / "examples"

# Everything on the phone is drawn at twice its size, then made smaller, so
# its edges are smooth.
S = 2
PHONE_W, PHONE_X, PHONE_Y = 344, 790, 62
PAD = 18
GAP = 12


def rgb(value: str) -> tuple[int, int, int]:
    value = value.lstrip("#")
    if len(value) == 3:
        value = "".join(c * 2 for c in value)
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def clean(text) -> str:
    """Words as a reader sees them: no Markdown marks, lists or line breaks."""
    text = str(text or "").split("\n- ")[0].split("\n1. ")[0]
    for mark in ("**", "*", "##", "#"):
        text = text.replace(mark, "")
    return " ".join(text.split())


def platform(p: dict) -> str:
    """A social card's platform as it writes its own name."""
    name = str(p.get("platform") or "")
    own = {"youtube": "YouTube", "tiktok": "TikTok", "soundcloud": "SoundCloud"}
    return own.get(name, name.title())


def shorten(draw, text: str, face, width: float) -> str:
    text = clean(text)
    if draw.textlength(text, font=face) <= width:
        return text
    while text and draw.textlength(text + "…", font=face) > width:
        text = text[:-1]
    return text.rstrip(" ,.") + "…"


class Phone:
    """The top of one example's page, drawn section by section."""

    def __init__(self, example: dict, theme: dict):
        self.example = example
        self.category = example["category"]
        self.colors = {k: rgb(v) for k, v in theme["colors"].items()}
        self.cards = theme.get("cards", "raised")
        self.radius = {"square": 2, "soft": 12, "round": 20}[
            theme.get("corners", "soft")
        ]
        self.button = {"square": 2, "rounded": 10, "pill": 99}[
            theme.get("buttonShape", "pill")
        ]
        self.width = PHONE_W - 2 * 8
        self.height = HEIGHT - PHONE_Y + 40
        self.image = Image.new(
            "RGB", (self.width * S, self.height * S), self.colors["bg"]
        )
        self.draw = ImageDraw.Draw(self.image)
        self.paint_background(theme.get("background") or {})
        self.y = 40
        self.picture = 0

    # ---- small tools -------------------------------------------------

    def paint_background(self, background: dict) -> None:
        kind = background.get("type")
        if kind == "glow":
            glow = Image.new("L", self.image.size, 0)
            x = {"top-left": 0, "top": 0.5}.get(background.get("corner"), 1)
            cx, r = x * self.width * S, 260 * S
            ImageDraw.Draw(glow).ellipse((cx - r, -r, cx + r, r), fill=60)
            glow = glow.filter(ImageFilter.GaussianBlur(60 * S))
            self.image.paste(self.colors["accent"], (0, 0), glow)
        elif kind == "gradient":
            fade = Image.linear_gradient("L").resize(self.image.size)
            to = Image.new("RGB", self.image.size, self.colors["surface2"])
            self.image.paste(to, (0, 0), fade)

    def text(self, x, y, words, face, fill, anchor="la") -> None:
        self.draw.text((x * S, y * S), words, font=face, fill=fill, anchor=anchor)

    def face(self, weight: int, size: float):
        return sora(weight, round(size * S))

    def box(self, x, y, w, h, fill=None, outline=None, radius=None) -> None:
        r = self.radius if radius is None else radius
        self.draw.rounded_rectangle(
            (x * S, y * S, (x + w) * S, (y + h) * S),
            radius=min(r, h / 2, w / 2) * S,
            fill=fill,
            outline=outline,
            width=S,
        )

    def card(self, x, y, w, h) -> None:
        plain = self.cards == "outline"
        self.box(
            x,
            y,
            w,
            h,
            fill=self.colors["bg"] if plain else self.colors["surface"],
            outline=self.colors["border"],
        )

    def photo(self, x, y, w, h, radius=None, name=None) -> None:
        if name is None:
            name = f"{self.category}-{self.picture % 4 + 1}"
            self.picture += 1
        size = (round(w * S), round(h * S))
        with Image.open(PICTURES / f"{name}.jpg") as source:
            picture = ImageOps.fit(source.convert("RGB"), size, Image.LANCZOS)
        mask = Image.new("L", size, 0)
        r = self.radius if radius is None else radius
        ImageDraw.Draw(mask).rounded_rectangle(
            (0, 0, size[0] - 1, size[1] - 1), radius=min(r, w / 2, h / 2) * S, fill=255
        )
        self.image.paste(picture, (round(x * S), round(y * S)), mask)

    def pill(self, x, y, w, words, h=30, filled=True) -> None:
        face = self.face(600, 11)
        self.box(
            x,
            y,
            w,
            h,
            fill=self.colors["accent"] if filled else None,
            outline=self.colors["accent"],
            radius=self.button,
        )
        self.text(
            x + w / 2,
            y + h / 2,
            shorten(self.draw, words, face, (w - 16) * S),
            face,
            self.colors["onAccent"] if filled else self.colors["link"],
            "mm",
        )

    def lines(self, x, y, words, face, fill, width, most, step, anchor="la"):
        """Words over up to `most` lines; gives the y under them."""
        found = wrap(self.draw, clean(words), face, width * S)
        shown = found[:most]
        if len(found) > most and shown:
            shown[-1] = shorten(self.draw, shown[-1] + " …", face, width * S)
        for line in shown:
            self.text(x, y, line, face, fill, anchor)
            y += step
        return y

    @property
    def inner(self) -> float:
        return self.width - 2 * PAD

    # ---- sections ----------------------------------------------------

    def header(self, p: dict) -> None:
        c = self.colors
        size = 68
        row = p.get("layout") == "row"
        x = PAD if row else (self.width - size) / 2
        radius = {"circle": 99, "rounded": 18, "square": 4}[
            p.get("avatarShape", "circle")
        ]
        if p.get("avatarRing"):
            self.box(x - 4, self.y - 4, size + 8, size + 8, None, c["accent"], radius + 4)
        if p.get("initialsFont"):
            self.box(x, self.y, size, size, c["accent"], None, radius)
            initials = "".join(w[0] for w in clean(p["name"]).split() if w[0].isalnum())
            self.text(
                x + size / 2,
                self.y + size / 2,
                initials[:2].upper(),
                self.face(700, 24),
                c["onAccent"],
                "mm",
            )
        else:
            self.photo(x, self.y, size, size, radius, f"{self.category}-avatar")
        name_face = self.face(700, 19)
        name_fill = c["link"] if p.get("nameColor") == "accent" else c["text"]
        if row:
            left, room = PAD + size + 14, self.inner - size - 14
            y = self.lines(left, self.y + 2, p["name"], name_face, name_fill, room, 2, 23)
            end = self.lines(
                left, y + 3, p.get("tagline"), self.face(400, 11), c["text2"], room, 3, 15
            )
            self.y = max(self.y + size, end) + GAP + 4
            return
        mid = self.width / 2
        y = self.lines(
            mid, self.y + size + 12, p["name"], name_face, name_fill, self.inner, 2, 24, "ma"
        )
        self.y = (
            self.lines(
                mid, y + 3, p.get("tagline"), self.face(400, 12), c["text2"], self.inner - 20, 2, 17, "ma"
            )
            + GAP
        )

    def icons(self, p: dict) -> None:
        links = p.get("links") or [{}] * 4
        n = min(len(links), 6)
        size, gap = 30, 10
        x = (self.width - n * size - (n - 1) * gap) / 2
        for link in links[:n]:
            self.box(x, self.y, size, size, self.colors["surface2"], None, 99)
            self.text(
                x + size / 2,
                self.y + size / 2,
                clean(link.get("label"))[:1].upper() or "•",
                self.face(700, 12),
                self.colors["text"],
                "mm",
            )
            x += size + gap
        self.y += size + GAP + 2

    def feature(self, p: dict, button: str | None = None) -> None:
        """A card with a wide picture, a title and a line."""
        c = self.colors
        high = 128
        words = clean(p.get("detail") or "")
        tall = high + 34 + (18 if words else 0) + (40 if button else 0) + 6
        self.card(PAD, self.y, self.inner, tall)
        self.photo(PAD + 6, self.y + 6, self.inner - 12, high - 6, max(self.radius - 4, 2))
        y = self.y + high + 9
        face = self.face(600, 13)
        self.text(PAD + 14, y, shorten(self.draw, p.get("title"), face, (self.inner - 28) * S), face, c["text"])
        if words:
            small = self.face(400, 11)
            self.text(PAD + 14, y + 20, shorten(self.draw, words, small, (self.inner - 28) * S), small, c["text2"])
        if button:
            self.pill(PAD + 14, y + 42, self.inner - 28, button)
        self.y += tall + GAP

    def small_card(self, p: dict) -> None:
        c = self.colors
        self.card(PAD, self.y, self.inner, 62)
        self.photo(PAD + 7, self.y + 7, 48, 48, max(self.radius - 4, 2))
        room = (self.inner - 78) * S
        face, small = self.face(600, 12), self.face(400, 10.5)
        self.text(PAD + 67, self.y + 14, shorten(self.draw, p.get("title"), face, room), face, c["text"])
        self.text(PAD + 67, self.y + 33, shorten(self.draw, p.get("detail"), small, room), small, c["text2"])
        self.y += 62 + GAP

    def link_list(self, p: dict) -> None:
        for link in (p.get("links") or p.get("items") or [])[:5]:
            face = self.face(600, 12)
            self.box(PAD, self.y, self.inner, 40, self.colors["surface"], self.colors["border"], self.button)
            words = shorten(self.draw, link.get("label") or link.get("title"), face, (self.inner - 40) * S)
            self.text(self.width / 2, self.y + 20, words, face, self.colors["text"], "mm")
            self.y += 40 + 8
        self.y += GAP - 8

    def quote(self, words: str, name: str, stars: bool) -> None:
        c = self.colors
        face = self.face(400, 11.5)
        n = min(3, len(wrap(self.draw, clean(words), face, (self.inner - 28) * S)))
        tall = 14 + (18 if stars else 0) + n * 17 + 26
        self.card(PAD, self.y, self.inner, tall)
        y = self.y + 13
        if stars:
            for i in range(5):
                self.box(PAD + 14 + i * 13, y + 1, 9, 9, c["accent"], None, 99)
            y += 18
        y = self.lines(PAD + 14, y, words, face, c["text"], self.inner - 28, 3, 17)
        self.text(PAD + 14, y + 4, clean(name), self.face(600, 10.5), c["text2"])
        self.y += tall + GAP

    def grid(self, count: int, across: int) -> None:
        gap = 6
        size = (self.inner - (across - 1) * gap) / across
        for i in range(count):
            self.photo(PAD + (i % across) * (size + gap), self.y + (i // across) * (size + gap), size, size, min(self.radius, 12))
        rows = -(-count // across)
        self.y += rows * (size + gap) - gap + GAP

    def video(self) -> None:
        high = self.inner * 9 / 16
        self.photo(PAD, self.y, self.inner, high)
        mx, my = self.width / 2, self.y + high / 2
        self.box(mx - 21, my - 21, 42, 42, self.colors["accent"], None, 99)
        self.draw.polygon(
            [(round((mx + dx) * S), round((my + dy) * S)) for dx, dy in ((-6, -9), (-6, 9), (10, 0))],
            fill=self.colors["onAccent"],
        )
        self.y += high + GAP

    def words(self, title: str, text: str, most=4) -> None:
        c = self.colors
        if title:
            self.y = self.lines(PAD, self.y, title, self.face(700, 15), c["text"], self.inner, 2, 20) + 3
        if text:
            self.y = self.lines(PAD, self.y, text, self.face(400, 11.5), c["text2"], self.inner, most, 17)
        self.y += GAP

    def place(self, p: dict) -> None:
        c = self.colors
        high = 104
        hours = (p.get("hours") or [])[:2]
        tall = high + 48 + 17 * len(hours)
        self.card(PAD, self.y, self.inner, tall)
        self.box(PAD + 6, self.y + 6, self.inner - 12, high - 6, c["surface2"], None, max(self.radius - 4, 2))
        top = self.y + 6
        for x1, y1, x2, y2 in ((0.05, 0.75, 0.95, 0.3), (0.3, 0.06, 0.45, 0.94), (0.68, 0.06, 0.8, 0.94)):
            w, h = self.inner - 12, high - 6
            self.draw.line(
                [((PAD + 6 + x * w) * S, (top + y * h) * S) for x, y in ((x1, y1), (x2, y2))],
                fill=c["surface"],
                width=7 * S,
            )
        self.box(self.width / 2 - 9, self.y + high / 2 - 9, 18, 18, c["accent"], c["onAccent"], 99)
        y = self.y + high + 8
        self.text(PAD + 14, y, shorten(self.draw, p.get("place"), self.face(600, 12.5), (self.inner - 28) * S), self.face(600, 12.5), c["text"])
        small = self.face(400, 10.5)
        self.text(PAD + 14, y + 18, shorten(self.draw, ", ".join(str(p.get("address") or "").split("\n")), small, (self.inner - 28) * S), small, c["text2"])
        for i, row in enumerate(hours):
            line = y + 35 + i * 17
            self.text(PAD + 14, line, clean(row.get("days")), small, c["text2"])
            self.text(PAD + self.inner - 14, line, clean(row.get("time")), small, c["text"], "ra")
        self.y += tall + GAP

    def offer(self, p: dict) -> None:
        """A booking or a membership: a title, its price and a button."""
        c = self.colors
        perks = [clean(x if isinstance(x, str) else x.get("label")) for x in (p.get("perks") or [])][:3]
        about = p.get("duration") or p.get("period") or ""
        tall = 92 + 17 * max(len(perks), 1)
        self.card(PAD, self.y, self.inner, tall)
        room = (self.inner - 28) * S
        face, small = self.face(600, 13), self.face(400, 11)
        price = clean(p.get("price"))
        self.text(PAD + 14, self.y + 13, shorten(self.draw, p.get("title"), face, room * 0.68), face, c["text"])
        self.text(PAD + self.inner - 14, self.y + 11, price, self.face(700, 15), c["link"], "ra")
        self.text(PAD + self.inner - 14, self.y + 32, clean(about), self.face(400, 9.5), c["text2"], "ra")
        y = self.y + 36
        for line in perks or [clean(p.get("detail"))]:
            self.text(PAD + 14, y, shorten(self.draw, line, small, room * 0.78), small, c["text2"])
            y += 17
        self.pill(PAD + 14, y + 8, self.inner - 28, p.get("buttonLabel") or "Book")
        self.y += tall + GAP

    def questions(self, p: dict) -> None:
        for item in (p.get("items") or [])[:3]:
            face = self.face(600, 11.5)
            self.card(PAD, self.y, self.inner, 38)
            self.text(PAD + 14, self.y + 19, shorten(self.draw, item.get("question"), face, (self.inner - 48) * S), face, self.colors["text"], "lm")
            self.text(PAD + self.inner - 14, self.y + 19, "+", self.face(600, 14), self.colors["link"], "rm")
            self.y += 38 + 6
        self.y += GAP - 6

    def tiles(self, blocks: list) -> None:
        """Tiles two across, wide ones on a row of their own."""
        c = self.colors
        gap, left = 10, True
        half = (self.inner - gap) / 2
        small = ("logo-tile", "social-card")

        def is_wide(kind: str, p: dict) -> bool:
            return kind not in small or p.get("tile") == "2x1" or p.get("shape") == "wide"

        waiting = list(enumerate(blocks))
        while waiting and self.y < self.height:
            # Beside a lone tile, the next small one comes up to fill the row.
            at = 0
            if not left:
                at = next((n for n, (_, b) in enumerate(waiting) if not is_wide(*b)), 0)
            i, (kind, p) = waiting.pop(at)
            tile, wide = kind in small, is_wide(kind, p)
            if wide and not left:
                self.y += half + gap
                left = True
            if not tile:
                self.section(kind, p)
                continue
            w = self.inner if wide else half
            h = 64 if wide else half
            x = PAD if left else PAD + half + gap
            title = clean(p.get("title") or platform(p))
            if kind == "logo-tile" and i % 2 == 0:
                self.photo(x, self.y, w, h)
                band = 34
                self.box(x + 6, self.y + h - band - 6, w - 12, band, c["surface"], None, max(self.radius - 5, 2))
                face = self.face(600, 10)
                self.text(x + 13, self.y + h - band / 2 - 6, shorten(self.draw, title, face, (w - 26) * S), face, c["text"], "lm")
            else:
                self.card(x, self.y, w, h)
                if wide:
                    face = self.face(600, 12.5)
                    self.text(x + 14, self.y + h / 2, shorten(self.draw, title, face, (w - 28) * S), face, c["text"], "lm")
                else:
                    self.lines(x + 13, self.y + 13, title, self.face(600, 12.5), c["text"], w - 26, 4, 17)
            if wide or not left:
                self.y += h + gap
                left = True
            else:
                left = False

    def section(self, kind: str, p: dict) -> None:
        if kind == "creator-header":
            self.header(p)
        elif kind == "social-icons":
            self.icons(p)
        elif kind == "featured-link":
            self.feature(p)
        elif kind in ("link-card", "logo-tile", "social-card"):
            self.small_card({**p, "title": p.get("title") or platform(p)})
        elif kind == "link-list":
            self.link_list(p)
        elif kind == "testimonials":
            for item in (p.get("items") or [])[:2]:
                self.quote(item.get("quote"), item.get("name"), True)
        elif kind == "quote-block":
            self.quote(p.get("quote") or p.get("text"), p.get("name"), False)
        elif kind == "image-grid":
            across = min(int(p.get("perPhone") or 2), 3)
            self.grid(6 if across == 3 else 4, across)
        elif kind in ("site-image", "image-carousel"):
            self.photo(PAD, self.y, self.inner, 170)
            self.y += 170 + GAP
        elif kind == "tile-gallery":
            self.grid(4, 2)
        elif kind in ("youtube-video", "video-tile"):
            self.video()
        elif kind == "map-card":
            self.place(p)
        elif kind in ("booking-card", "membership-card"):
            self.offer(p)
        elif kind == "faq-list":
            self.questions(p)
        elif kind == "message-card":
            self.words("", p.get("detail"), 2)
            self.pill(PAD, self.y - 4, self.inner, "Send a message", 36)
            self.y += 36 + GAP
        elif kind == "collection":
            self.words(p.get("title"), p.get("detail"), 2)
            for item in (p.get("items") or [])[:3]:
                price = item.get("price")
                price = price.get("value") if isinstance(price, dict) else price
                face = self.face(600, 11.5)
                self.card(PAD, self.y, self.inner, 38)
                self.text(PAD + 14, self.y + 19, shorten(self.draw, item.get("title"), face, (self.inner - 90) * S), face, self.colors["text"], "lm")
                self.text(PAD + self.inner - 14, self.y + 19, clean(price), face, self.colors["link"], "rm")
                self.y += 38 + 6
            self.y += GAP - 6
        else:
            self.words(p.get("title") or p.get("heading"), p.get("detail") or p.get("text") or p.get("body"))

    def drawn(self) -> Image.Image:
        blocks = [(s["type"], s.get("settings") or {}) for s in self.example["sections"]]
        tiled = self.example["layout"] == "tiles"
        for i, (kind, props) in enumerate(blocks):
            if self.y > self.height:
                break
            if tiled and i == 1:
                self.tiles(blocks[1:])
                break
            self.section(kind, props)
        return self.image.resize((self.width, self.height), Image.LANCZOS)


def make(example: dict, theme: dict, category: str, layout: str) -> Path:
    image = Image.new("RGB", (WIDTH, HEIGHT), NAVY)
    draw = ImageDraw.Draw(image)
    left, room = 72, PHONE_X - 72 - 56

    logo = Image.open(LOGO).convert("RGBA")
    logo = logo.resize((230, round(logo.height * 230 / logo.width)), Image.LANCZOS)
    image.paste(logo, (left + 3, 62), logo)

    y = 176
    draw.text((left, y), "LINK IN BIO EXAMPLE", font=sora(600, 22), fill=YELLOW)
    y += 42
    for size in range(68, 40, -4):
        lines = wrap(draw, example["name"], sora(700, size), room)
        fits = all(draw.textlength(line, font=sora(700, size)) <= room for line in lines)
        if len(lines) <= 2 and fits:
            break
    for line in lines[:2]:
        draw.text((left, y), line, font=sora(700, size), fill=WHITE)
        y += round(size * 1.16)
    y += 12
    for line in wrap(draw, clean(example["tagline"]), sora(400, 27), room)[:3]:
        draw.text((left, y), line, font=sora(400, 27), fill=LAVENDER)
        y += 38
    draw.text((left, 520), f"{category} · {layout}", font=sora(600, 21), fill=WHITE)
    draw.text((left, 556), "levuche.com", font=sora(600, 24), fill=LAVENDER)

    screen = Phone(example, theme).drawn()
    frame = Image.new("L", (PHONE_W * 2, 800 * 2), 0)
    ImageDraw.Draw(frame).rounded_rectangle((0, 0, PHONE_W * 2 - 1, 1599), 44 * 2, fill=255)
    frame = frame.resize((PHONE_W, 800), Image.LANCZOS)
    image.paste((12, 12, 34), (PHONE_X, PHONE_Y), frame)
    mask = Image.new("L", (screen.width * 2, screen.height * 2), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, screen.width * 2 - 1, screen.height * 2 + 200), 36 * 2, fill=255
    )
    image.paste(screen, (PHONE_X + 8, PHONE_Y + 8), mask.resize(screen.size, Image.LANCZOS))

    path = OUT / example["category"] / f"{example['slug']}.png"
    path.parent.mkdir(parents=True, exist_ok=True)
    # 128 colours look the same at this size and weigh a third as much.
    small = image.quantize(128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    small.save(path, optimize=True)
    return path


if __name__ == "__main__":
    if len(sys.argv) < 2 or not sys.argv[1].startswith("http"):
        sys.exit("Give the address of a running site, as http://localhost:3000")
    with urlopen(f"{sys.argv[1].rstrip('/')}/examples.json") as answer:
        catalog = json.load(answer)
    themes = {theme["id"]: theme["siteTheme"] for theme in catalog["themes"]}
    categories = {item["id"]: item["title"] for item in catalog["categories"]}
    layouts = {item["id"]: item["name"] for item in catalog["layouts"]}
    asked = set(sys.argv[2:])
    made = 0
    for example in catalog["examples"]:
        if asked and f"{example['category']}/{example['slug']}" not in asked:
            continue
        make(
            example,
            themes[example["theme"]],
            categories[example["category"]],
            layouts[example["layout"]],
        )
        made += 1
    print(f"Wrote {made} images to {OUT.relative_to(ROOT)}")
