"""
Makes the share images (Open Graph and X cards) for levuche.com's fixed pages:
public/og/<name>.png, 1200x630, in the style of the brand share image
(brand kit social/levuche-og-1200x630.png, which stays the home page's image).

Blog posts and docs pages use the thumbnail set on them in Buildbase (always
1200x630) and fall back to the blog's or the docs' image here, so only the
fixed pages are listed. Run it again after changing a page's title or
description below, or adding a legal page in src/lib/legal.ts:

    python3 scripts/share-images/make.py
    python3 scripts/share-images/make.py fees refunds   # only these

It needs Pillow (pip install pillow). The images are committed, so the build
doesn't need Python.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "og"
FONTS = ROOT / "src" / "fonts"
LOGO = Path(__file__).with_name("levuche-logo-on-dark.png")

WIDTH, HEIGHT = 1200, 630
LEFT = 90
NAVY = (36, 37, 122)  # #24257A
WHITE = (255, 255, 255)
YELLOW = (255, 182, 39)  # #FFB627
LAVENDER = (201, 203, 242)

# name, eyebrow, title, description: the page's heading and description, so
# keep them in step with the page.
PAGES = [
    ("pricing", "Pricing", "Pay once. No monthly fee.", "Build your link in bio page for free, and pay when you publish it."),
    ("blog", "Blog", "News, guides and stories from Levuche.", ""),
    ("docs", "Docs", "How to set up and run your Levuche site.", ""),
    ("components", "Sections", "Link in bio sections for your page", "See every section you can add to a Levuche page, in every look and colour."),
    ("examples", "Examples", "Link in bio examples", "Example pages in 10 categories, built from the sections and themes in the Levuche editor."),
    ("examples-food", "Example pages", "Food blogger and baker link in bio templates", "For food creators, home cooks and bakers. Recipe packs, cooking classes and supper clubs."),
    ("examples-fitness", "Example pages", "Fitness and yoga link in bio templates", "For personal trainers, yoga teachers and wellness coaches. Training plans, classes and coaching clients."),
    ("examples-music", "Example pages", "Musician and DJ link in bio templates", "For musicians, DJs, producers and bands. New releases, tour dates, merch and fan clubs."),
    ("examples-art", "Example pages", "Photographer and artist link in bio templates", "For photographers, illustrators and artists. Portfolios, prints, commissions and shoots."),
    ("examples-beauty", "Example pages", "Makeup artist and stylist link in bio templates", "For makeup artists, stylists, nail artists and fashion creators. Bookings, favourite products, lookbooks and shops."),
    ("examples-coaching", "Example pages", "Coach and tutor link in bio templates", "For coaches, tutors, consultants and course creators. Calls, courses, cohorts and free guides."),
    ("examples-digital", "Example pages", "Digital product link in bio templates", "For creators who sell packs, prompts, templates and guides. Prompt packs, templates, presets and guides."),
    ("examples-writers", "Example pages", "Podcaster and writer link in bio templates", "For podcasters, newsletter writers and authors. Episodes, newsletters, books and supporters."),
    ("examples-local", "Example pages", "Small business link in bio templates", "For cafés, salons, studios, shops and small venues. Menus, bookings, opening hours and directions."),
    ("examples-travel", "Example pages", "Travel creator link in bio templates", "For travel creators, guides, vloggers and lifestyle creators. Guides, itineraries, tours and gear lists."),
    ("agents", "AI agents", "Build your page with Claude or ChatGPT", "Your AI edits the draft. You approve anything that goes live."),
    ("tools", "Free tools", "Free tools for people who sell from one link", "Price calculators, a price list maker, a WhatsApp link maker and more. No account."),
    ("tools/cake-price-calculator", "Free tool", "Cake price calculator", "Ingredients, your hours, then profit. Get a price, and a page to take orders on."),
    ("tools/tattoo-price-calculator", "Free tool", "Tattoo price calculator", "The price, the deposit, and what you keep after the shop's share."),
    ("tools/art-commission-price-calculator", "Free tool", "Art commission price calculator", "Three prices from your hours: a sketch, flat color and a finished piece."),
    ("tools/handmade-price-calculator", "Free tool", "Handmade price calculator", "Materials, your hours, profit and selling fees, all in one price."),
    ("tools/price-list-maker", "Free tool", "Price list maker", "Type what you do and what it costs. Print it, send it or put it on a page."),
    ("tools/whatsapp-link-maker", "Free tool", "WhatsApp link maker", "A link that opens a chat with you, with the first message written."),
    ("tools/link-in-bio-page-maker", "Free tool", "Link in bio page maker", "Your name, what you do and your links. See the page before any account."),
    ("tools/media-kit-maker", "Free tool", "Media kit maker", "Followers, views and what a brand can book, on one page to print or send."),
    ("tools/link-in-bio-checker", "Free tool", "Link in bio checker", "Ten checks on the page you have, and the three things to fix first."),
    ("tools/etsy-fee-calculator", "Free tool", "Etsy fee calculator", "One sale, each fee on its own line, and what you keep."),
    ("tools/selling-fees-compared", "Free tool", "Selling fees compared", "What a month leaves you at each place to sell, the best first."),
    ("tools/monthly-or-pay-once", "Free tool", "Monthly tool or pay once", "What a monthly page adds up to in a year, beside paying once."),
    ("get-found", "Your own domain", "Be found on Google under your own name", "Every Levuche page is ready for Google. Add your own domain and the address is yours too."),
    ("affiliates", "Affiliate program", "Earn 30% of every purchase by the people you bring", "Join free, share your link, and earn on every Levuche purchase your customers make."),
    ("contact", "Contact", "Questions about Levuche, your site or your data?", "Write to us."),
    ("terms", "Legal", "Terms of service", "The terms for using Levuche, operated by Jagodana LLC."),
    ("privacy", "Legal", "Privacy policy", "How Levuche, operated by Jagodana LLC, collects and uses personal data."),
    ("cookies", "Legal", "Cookie policy", "The cookies levuche.com and Levuche sites use."),
    ("seller-terms", "Legal", "Seller terms", "The terms for creators who sell from their Levuche page, with a section for each kind of product."),
    ("fees", "Legal", "Fees", "What Levuche charges creators, and what Stripe charges."),
    ("creator-rules", "Legal", "Creator rules", "What creators may and may not sell or publish on Levuche."),
    ("buying-from-a-creator", "Legal", "Buying from a creator", "What to expect when you buy from a creator’s Levuche page, and how to report a page."),
    ("affiliate-terms", "Legal", "Affiliate terms", "The terms of the Levuche affiliate program: what you earn, how you are paid and how you may promote Levuche."),
    ("refunds", "Legal", "Refund policy", "When you can get your money back for what you buy from Levuche: the page add-on and section packs."),
    ("copyright", "Legal", "Copyright and takedowns", "How to report content that infringes your copyright."),
    ("security", "Trust", "Security", "How Levuche protects accounts and data, and how to report a security issue."),
    ("subprocessors", "Trust", "Subprocessors", "The third-party services that process data for Levuche."),
    ("accessibility", "Trust", "Accessibility statement", "How Levuche works to be usable by everyone, and how to report a barrier."),
]


def font(weight: int, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONTS / f"Sora-{weight}.ttf"), size)


def wrap(draw: ImageDraw.ImageDraw, text: str, face, width: int) -> list[str]:
    lines: list[str] = []
    line = ""
    for word in text.split():
        trial = f"{line} {word}".strip()
        if draw.textlength(trial, font=face) <= width or not line:
            line = trial
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def fit_title(draw, text: str):
    """The largest title size, down to 52px, that fits in two lines."""
    for size in range(76, 50, -4):
        face = font(700, size)
        lines = wrap(draw, text, face, WIDTH - 2 * LEFT)
        if len(lines) <= 2:
            return face, lines, size
    return face, lines[:2], size


def make(name: str, eyebrow: str, title: str, description: str) -> None:
    image = Image.new("RGB", (WIDTH, HEIGHT), NAVY)
    draw = ImageDraw.Draw(image)

    logo = Image.open(LOGO).convert("RGBA")
    logo_width = 300
    logo = logo.resize(
        (logo_width, round(logo.height * logo_width / logo.width)), Image.LANCZOS
    )
    image.paste(logo, (LEFT + 4, 70), logo)

    y = 196
    draw.text((LEFT, y), eyebrow.upper(), font=font(600, 26), fill=YELLOW)
    y += 48

    face, lines, size = fit_title(draw, title)
    for line in lines:
        draw.text((LEFT, y), line, font=face, fill=WHITE)
        y += round(size * 1.18)

    y += 14
    body = font(400, 30)
    for line in wrap(draw, description, body, WIDTH - 2 * LEFT)[:2]:
        draw.text((LEFT, y), line, font=body, fill=LAVENDER)
        y += 42

    draw.text((LEFT, 556), "levuche.com", font=font(600, 28), fill=LAVENDER)

    path = OUT / f"{name}.png"
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, optimize=True)


if __name__ == "__main__":
    import sys

    names = set(sys.argv[1:])
    unknown = names - {page[0] for page in PAGES}
    if unknown:
        sys.exit(f"Not in PAGES: {', '.join(sorted(unknown))}")
    chosen = [page for page in PAGES if not names or page[0] in names]
    for page in chosen:
        make(*page)
    print(f"Wrote {len(chosen)} images to {OUT.relative_to(ROOT)}")
