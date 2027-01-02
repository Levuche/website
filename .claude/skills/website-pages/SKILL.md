---
name: website-pages
description: levuche.com in the website repo - routes and page structure, Buildbase content slugs (home, FAQs, testimonials, blog, docs, legal), seed content, the contact form and captcha, marketing components and shadcn UI, pricing display, SEO (indexing only on levuche.com, metadata, share images, sitemap, JSON-LD), what AI agents find (robots.txt and Content Signals, the Link header, the /.well-known catalogs, Markdown twins, the agent-ready check), Lighthouse, and the website's traps. Use before changing any page, copy source, component, metadata or SEO on levuche.com.
---

# levuche.com pages

Start with README "Start here", then `docs/BUILDBASE.md`, `docs/DEPLOY.md`,
`docs/BRANCHES.md`, `docs/TESTING.md`. Launch checklist: issue #83.
Brand and look: `levuche-brand`, `levuche-design-system`. Sign-in and
prices: `levuche-sign-in-billing`.

## Routes (`src/app/`)

Home `page.tsx` ("Make it, watch it sell", its own section below: the phone
a visitor makes a page on, one sale as they scroll, sections to press,
compare, showcases, testimonials, price, FAQ, From the blog,
Organization, WebSite and FAQPage JSON-LD),
`pricing/`, `contact/`, `blog/` and `blog/[...path]` (+ search, RSS,
`blog/author/` and `blog/author/[username]`; posts: `website-blog`),
`docs/` and `docs/[...path]` (+ search), legal pages `(legal)/[slug]`,
`showcases/`, `showcases/[slug]` and `showcases/category/[category]`
(below), `ui/` (the website's own shadcn components, noindex, not linked),
`components/` and `components/[id]` (the public gallery of creator page
sections, below), `agents/` (the public guide to connecting an AI agent,
below), `agents/tools/` (every agent tool, read from the app, below),
`get-found/` (being found on Google and own domains, below),
`share/components/[id]` (the noindex 1200x630 frames section
share images are photographed from, below), `dashboard/route.ts` (307 to
the app with `?ref=`, to `/new?example=` for an example, to
`/new?showcase=example-…&quick=1` for a copy of one of Levuche's own pages), `robots.txt/route.ts`, `sitemap.ts`,
`.well-known/security.txt`, `.well-known/api-catalog`,
`.well-known/ai-catalog.json`, `.well-known/search`, `.well-known/poppy.json`, `auth.md/`, the Markdown twins `index.md/`, `pricing.md/`,
`agents.md/` and `agents/tools.md/` (all four: "What AI agents find",
below), `not-found.tsx`, `error.tsx`. APIs:
`api/auth/*`, `api/contact` (+ `challenge`), `api/csp-report`,
`api/webhooks/content`.

Pages wrap content in `SiteShell` (skip link to `#main-content`, header,
`<main>`, footer). One h1 per page.

The header's links (`LINKS` in site-header.tsx), in order: Examples, Free
tools (`/tools`), What you can add (`/components`), AI assistants, Showcases
and Pricing on the row, then How it sells (`/#how`), Docs, Blog, Your own
domain, Affiliates and Contact in its menu. Each link's `row` is the width it joins
the row at; below that it is in the menu, which reads Menu on narrow screens
and More from `lg`. The owner asked for this on 28 Dec 2026: nobody should
look for a page in the header, AI assistants above all, and not find it. So
never take a page out of the header, only off the row. `/components` is
"Sections" wherever else a visitor reads its name, as in the editor; its address,
and `/components.json` for agents, keep the old word (website#369). A page marks
its own with `SiteShell current=` (every /docs page passes `docs`,
website#209; every /blog page passes `blog`). The footer is one nav with three named groups: Levuche, Help and
Rules and policies (website#327), then every free tool by name across the
whole width (owner, 31 Dec 2026); a new page in `src/lib/legal.ts` gets a
line in `LEGAL_LINKS` in `site-footer.tsx`. `SiteShell nightFooter` draws it
in the dark colors, on home only. A new link must keep the header one row at
every width.
The header's actions (`AuthButtons`): signed out, **Log in** (a link, for
someone who has an account) and **Get started** (the button); signed in,
**Dashboard** only. Both signed-out actions open Buildbase's hosted page,
which signs people in and new people up: Buildbase's SDK 1.14 `signIn()`
has no option to open it on sign-in or sign-up, so Log in can't land
anywhere else. The owner first wanted a single button (Nov 2026); the
outside audit (website#376) asked for Log in for returning visitors, as
most link-in-bio sites have. No Sign out: it lives in the app's account
menu (the sign-in is shared, so it signs out of this site too). Below `sm`
Log in is the last item in Menu (`LogInMenuItem`, gone when signed in),
so the header stays one row on phones.

That button never moves the header. While the browser asks whether someone
is signed in, the header shows **Get started**, a real link to `/dashboard`
in the server HTML on every page, static ones (/components, examples, docs,
blog, the 404) included, and swaps it for Dashboard if the answer is signed
in. Both labels are as wide as the longest (`ActionLabel`: they share one
grid cell, the other invisible and drawn by CSS, not text), so the swap moves nothing. Log in is a real
link the same way; signed in, an invisible, `aria-hidden` "Log in"
(`LogInPlace`) keeps its place, so Dashboard appearing moves nothing. The nav has
`min-h-control-md`, so the header is a button tall even with no button.
Pressed before the check answers, Get started simply follows its link.
On home (no header Get started), the page reads whether the request carried
the session cookie (`maybeSignedIn`, a layout hint only, never access): no
cookie, nothing; with one, an invisible, `aria-hidden` space of the
button's size (`ActionSpace`) keeps Dashboard's place, so the links don't
jump left when it appears. There is no spinner placeholder any more: the
owner set one on 2 Dec 2026 and asked on 13 Dec 2026 for the real link
instead (website#366; #529 did it first for pages with no cookie).
`e2e/site.spec.ts` checks the link with scripts off.

Extras for a page already bought (an add-on that doesn't grant `site`,
such as the yearly own domain or no badge, a `one_time` add-on of 365 days,
app#590) are `Offer.extra` and are **not shown on levuche.com** (owner,
8 Dec 2026: extras and their prices on the public page made visitors
curious and could put them off the $9 page). **The own domain is the one
exception** (owner, 26 Dec 2026: "Show $12 a year"): `ownDomainPrice()` in
`billing.ts` reads its price from Buildbase for a quiet row under the cards
on /pricing (`OwnDomainRow`, not a card), the same part of the Markdown twin
and `/get-found` (below). With none on sale, the row goes and the old line
comes back. Ask the owner before any other extra's price shows. `publicOffers()` in
`src/lib/billing.ts` drops them for /pricing, home and the Markdown twins,
so a new extra stays off by default; each is sold with its price on its own
screen in the app. While any extra is on sale, the $9 card ends with one
quiet line, "Optional extras are added in the app after you buy." (no names
of other extras, no prices). The pricing card
must hold any Buildbase title or line, however long (8 Dec 2026 break: a
one-word column, an address past the card, a label past its button): cards
are `min-w-0`, feature lines are not flex and use `overflow-wrap:
anywhere`, card buttons wrap (`CARD_BUTTON`), several cards use an auto-fit
grid. Write an example domain without `www.` (`yourname.com`): GFM turns
`www.…` into a link to someone's real site. `e2e/pricing.spec.ts` checks
one card at 320 to 1440px, the own domain's row, and that the seed's other extras stay off. The pricing
add-on card (`buy-add-on.tsx`) holds still the same way. For an
add-on bought per page, a signed-in creator sees **For which page?** with
every page, one page included (it says which page the purchase is for).
A page that already has every feature the add-on grants (`Offer.grants`,
from the add-on's `feature` items, read against the workspace list's
`entitlement.features`) stays in the list as "<name> (already paid)",
disabled, and is never the default. So does a page that has `site` on an
add-on that grants `site` with more, such as several pages (`pages`, app#6):
it was sold once, and the rest is a cheaper add-on in the app, so buying it
here would charge twice (24 Dec 2026) (`src/lib/page-choice.ts`, tested in
`page-choice.test.ts`). With every page paid, "All your pages are paid
for." takes the picker's place and the button is "Open your dashboard".
The buy button ("Get <offer>") can be pressed while sign-in is still
checked (website#366): pressed then, it reads "Opening…" (disabled,
`aria-busy`) until sign-in answers and, signed in, the pages load, then
does what the press would have: sign-in, or checkout when the add-on is
for the person or exactly one page is left to buy for; with several the
creator picks first. A waiting press can't start twice, and a `?buy=` on
the way back from sign-in is left to its own effect.
A `?buy=` coming back from sign-in goes on to checkout by itself only when
exactly one page is left to buy for (`pageToResume`); with several the
creator picks, and with none it is dropped. Before this, a paid page was
listed and even picked by default, its second checkout failed with
"Checkout didn't open", and a buy started while signed out went to
checkout for whichever page was current (owner, 5 Dec 2026).
While sign-in and the pages load (`useSaaSWorkspaces().loading`), a
disabled picker reading "Loading your pages…" holds its place; with no
page yet, the "Create your page first" note takes the picker's place at the
picker's height and the button is "Open your dashboard" too. /pricing passes the same cookie hint (`maybeSignedIn`), so
a visitor without the cookie gets no held place. Before this, the picker
appeared late and pushed the card down (website #124).

Get started shows once per screen (owner's layout rules, 30 Nov 2026; see
`levuche-design-system`, "Screen layout"). The home page passes
`getStarted={false}` to `SiteShell`, so its header leaves the signed-out
button out because Keep this page is right below; signed in, the header still
shows Dashboard. Home shows one Keep this page at a time (see "The home
page"). The
navy closing band ("Say I'll take it") was dropped for the same reason;
don't add a closing call to action back.

Below `lg` only Pricing and Log in stay on the row and the rest go in
`HeaderMenu` (a Menu button, More from `lg`, with a panel; Escape, a click outside or a link
closes it). Below `sm` Pricing and Log in move into the Menu too and the
Menu button shows only its icon (its name stays "Menu"), so the header is
one row on phones from 360px.

The header is sticky (`sticky top-0 z-30`, page background, hairline under
it; owner asked, Dec 2026). `--lv-header-h` (globals.css, 77px with no
script; `HeaderMenu` keeps it exact with a ResizeObserver) is its height:
`html` has `scroll-padding-top: var(--lv-header-h)`, so every anchor lands
below it on top of its own `scroll-mt-4`. Anything else sticky on a page
must sit under it: `top-(--lv-header-h)` or
`top-[calc(var(--lv-header-h)+1rem)]`, never `top-0`, and a z-index below 30. The Menu has no Get started. Pass `current` to `SiteShell`
(`'components'`, `'examples'`, `'tools'`, `'blog'`, `'docs'`, `'pricing'`) to mark the open page.

A `data-testid` starting `gallery-` marks a section card: the gallery e2e
counts `[data-testid^="gallery-"]`, so name any other test id differently.

## A side list, not filter buttons, wherever choices grow (owner, 26 Dec 2026)

The owner wants one way to do this on every page (website#682). Choices
that grow with the content (categories, topics, layouts, kinds of section) go in
`SideList` (`src/components/side-list.tsx`), never in a row of buttons:
`/showcases`, `/examples` with its category and layout pages, `/components`
and `/blog` with its topics. The search sits on top, the list beside the
content from `lg`, and one button opens it as a full screen on narrower
ones. A short fixed set beside a search (a goal, light or dark) is a small
menu (`NativeSelect`). Rows of buttons stay only for two to five choices
that never grow, such as a tab or a theme.

### Showcases

`/showcases` once drew a button for every niche, use case and tag; with 19
stories they filled the first screen, and about 1,000 are coming. The owner
picked a side list (website#680): `ShowcaseGallery` draws both `/showcases`
and `/showcases/category/[category]`, 24 cards to a page with the `Pager`,
and `SideList` holds the categories, the open one's niches and a find
box; below `lg` a Categories button opens it as a full-screen dialog. Never
draw one control per niche or tag: words are found by the search. The
categories are a fixed list in `src/lib/showcase-categories.ts`, and a
story's is one of its tags. A niche with one story links straight to it.
Categories are pages for search engines from three stories (`MIN_INDEXED`);
filtered lists (`?niche=`, `?use=`, `?tag=`, `?q=`) stay noindex. The server
still reads every story with its text for each uncached render, since the
records API can't ask for some fields only: that has to change before there
are several hundred.

## The home page: "Make it, watch it sell" (owner, 28 Dec 2026)

The owner picked this design from six. A visitor fills in one sentence, sees
their page in a phone, types on it and moves its sections; then the same
phone shows one evening as they scroll: the tap, the page, the card payment,
the file, the money. After it: sections to press, a sample chat with an AI
assistant, a list of buttons against
the page, showcases, price, questions, blog (he asked to keep showcases and
blog on home).

- **Words:** the headline and the line under it live only in
  `src/lib/hero-copy.ts`, read by `page.tsx`, `/index.md`,
  `site.description` and the e2e tests. Keep "link in bio" in the line and
  the title, since people search for it, and never frame Levuche as only for
  Instagram. The headline is one fixed `h1`. In India (prices in rupees) the
  headline and line are `/india`'s own (`src/lib/india/en.ts`).
- **Who can sell** (website#736): sellers can be in 38 countries, and India
  isn't one. The end of the sale story and `/index.md` say so with a link to
  /pricing, and in India the story says selling isn't open there yet
  (`src/lib/seller-countries.ts`). The list itself is the pricing question
  "Where can I sell from?" in Buildbase: change the number with it. Wherever a
  page says that people can sell, say who can.
- **Every press answers at once** (owner, 28 Dec 2026: "as soon as user
  clicks something, the output should be there", or a loader that says so).
  A pop-up closes on the press and not when its result has come; what was
  picked shows in its button straight away; and where the result will be, the
  page says what is on its way (`Getting`, `OnItsWay`, `.wt` and `.sh` in
  `home.css`). A script that is fetched on a press always has three states:
  on its way, here, and "didn't load" with Try again. Never use
  `next/dynamic` for something a press opens: it shows nothing meanwhile, and
  takes the page down if it fails. Fetch ahead (`fetchPicker`, `fetchAhead`)
  so most people never see the wait. Long drawing starts after the press has
  been painted (`painted` in `home-demo.tsx`), and pictures of the page
  further down are drawn later (`useLaterDemo`). Check on a phone, a tablet
  and a computer, with a slow connection and with none ("a press answers at
  once" in `e2e/home.spec.ts`). This goes for every page, not only this one.
- **The first screen** (owner, 28 Dec 2026: "the user had to scroll to get
  an idea what is there"; he picked "One sentence" and kept the right side).
  Every choice is in one sentence (`make-it.tsx`): what you do, your name,
  what you want, the look and the layout. Its rules, each tested at 1440,
  1280x650, 920x640, 390x664 and 320x568: the page being made and Keep this page stay
  in view; a closed choice says what is picked, in words and a picture; what
  opens lies on top and pushes nothing down; every choice is one press away.
  A new choice goes into the sentence or its lists, never under them. On a
  phone the order is headline, phone, sentence, buttons, and the stage is
  drawn smaller so the whole phone shows (`.shot` and `--k`, all the way
  down the story); a list opens as a sheet at the bottom.
- **Search and AI assistants** (owner, 28 Dec 2026: "nothing gets broken on
  the search console"): what a visitor picks lives in the page, never in an
  address, so 163 kinds of work with every look and layout stay one page to
  index. Never put a pick in a query or make a link of it. The one way in is
  from an ad: `/?for=<id>`, with `&layout=<layout>`, opens on that business
  (`src/lib/home/arrive.ts`). It is only read, the canonical stays `/`, and
  no page links to it. An ad may be using any id, so never rename one. Home
  links to every examples category and to the main sections in its HTML, "link in
  bio" is in its title and first line, and the title, description, canonical
  and JSON-LD stay as they were. `/index.md` says the same in plain text
  (`page-markdown.ts`): change both together. Tested in `home.spec.ts`.
- **`/start`** and **`/start/en`, `hi`, `gu`, `mr`, `bn`, `ta`** (owner,
  31 Dec 2026) are the page maker itself as the page an ad opens: a finished
  page fills the window and four questions on a card make it theirs (work,
  name, prices, number). On the dev site only until the owner says so; no page
  links to them, and they are `noindex`. They take `/india`'s packs and the
  home page's niches, and `?for=` as those do. The words are in
  `src/lib/start/words.ts` and `words-india.ts`. What someone puts on it is
  `Own` (`own.ts`): it is read back strictly from the tab and from a private
  link (`/see/<id>`, kept 30 days in Workers KV, `shelf.ts`), so a new thing on
  the page needs a line in `readOwn`. Work with no page of its own finds the
  nearest one in `trades.ts` and keeps only its colors and pictures: add the
  words people type there. A photo is read by Workers AI (`ask-ai.ts`) up to a
  number a day, and never an Instagram or Facebook page, whose owner bars it.
  Tested in `e2e/start.spec.ts` and `src/lib/start/start.test.ts`.
- **`/india`** and its languages, **`/india/hi`, `gu`, `mr`, `bn`, `ta`**
  (owner, 29 and 30 Dec 2026), are the pages ads in India open: the home page's first screen with twelve Indian
  businesses, then what a page has, the price, a few questions and the terms
  in short. One page (`src/app/india/india-page.tsx`), and one pack of words,
  businesses and colors for each language (`src/lib/india/pack.ts`). To add
  a language, write its pack beside `hi.ts`, put it in `index.ts`, and give
  its script typefaces in `src/app/india/fonts.ts` that the app's catalogue
  has too; `packs.test.ts` says what is missing or too long. Add its address
  to the lists in `e2e/layout.spec.ts` and `e2e/site.spec.ts`. Someone who
  speaks it reads it before an ad opens it. Everything on it is in that
  language, in the words people use: only ₹900 and no other currency, and
  nothing about selling. The price is Buildbase's in rupees for
  everyone who opens it, and the one in `content/buildbase/billing.json` when
  Buildbase has none (`pageOnceOrSample`). `?for=tuition` opens on that business, drawn by the server;
  never rename one, since an ad may use it. They are `noindex`, no other page
  links to them, and they aren't in the sitemap. The full terms stay in
  English, and the page says those count. Tested in `e2e/india.spec.ts`.
  At 900px and narrower the cookie question is a strip along the bottom edge
  there (`home.css`): as a card it lay over the choices and Keep this page on
  every phone. The phone picture gives up the room (`--ask`), and Reject all
  and Accept all stay the same. CI has no Buildbase, so the test puts the
  banner from `/ui` on the page; a longer question or one more button needs
  that test run again.
- **The free tools** (`/tools`, `/tools/[slug]`) have a section of their own,
  "The free tools", below.
- **State:** `HomeDemo` (`src/components/home/home-demo.tsx`) holds the
  visitor's page for the whole home page; `changeDemo` in
  `src/lib/home/demo.ts` is the only way to change it, with its unit tests
  beside it. What a visitor made is kept in their own tab (session storage,
  `src/lib/home/saved.ts`), so a reload or a Back from the editor doesn't lose
  it; each ad address has a place of its own, and nothing in it is sent
  anywhere. A new field on `Demo` goes into `fromSaved` too, and up goes
  `VERSION` when an old saved page would be wrong. The seven made-up people the page starts with, their looks and
  sections are in `src/lib/home/people.ts`, what fills the rest of their
  sections in `more.ts`. Everyone there is made up, and the page says so.
- **Everyone else** (owner, 28 Dec 2026: "Add all 162", and a gym owner since):
  156 more kinds of work are in `src/lib/home/niches/`, one short entry each, and the search
  (`people-picker.tsx`) lists all 163 with other words for them
  (`niches/index.ts`). Someone who sells no file (a month at the gym, a gift
  card, a book by post) has `next`, what the buyer reads after paying, and the
  end of the sale story says that and never "Download". `niche.ts` makes an entry into a whole person;
  `everyone.ts` knows the ones a visitor has met. Their pages, drawings
  (`objects.ts`, `scene.ts`) and search load only when someone opens it, so
  the first screen stays as fast as with seven: import none of them from a
  file the page loads at once. `niches.test.ts` keeps each page different: no
  two in a group open on the same layout, and no two anywhere have the same
  layout and sections. Leave out betting and trading, and sell guides and
  plans, never medical, tax or money advice.
- **Looks:** the editor's six are in `people.ts`, 19 more in `more-looks.ts`
  (the example pages' themes, copied; the test says when one has changed),
  and `yourLook` in `looks.ts` makes one from any two colors, keeping every
  word readable.
- **Layouts** (`src/lib/home/layouts.ts`): the owner saw that every page was
  the same one with other pictures, and asked for a different page for each
  kind of person, which visitors can switch. A layout is what comes first,
  which sections follow, the settings of each (`styled` in `blocks.ts`) and
  where they sit on a computer. No two people start from the same one while
  there are layouts left (20 now), and a new one must open on sections no
  other opens on (both tested). On a computer the owner saw big empty places
  beside tall sections, so `placesOf` stands the next short ones under one
  another there. It goes by `tallOf` in `blocks.ts`, about how tall each
  section is: a new kind of section, or one that got much taller, needs its
  height there.
- **Every page here is the editor's own sections** (`blocks.ts` says which,
  with their settings; `real-page.tsx` draws them with `@levuche/ui`), and a
  kept page is those very sections. The owner found a kept page that looked
  like another one: pages here were drawings then. So never draw or style a
  section in `home.css`, and never show what the editor can't make. Their
  script is big, so it waits until the page has loaded or someone scrolls or
  presses (`creator-page.tsx`); the first phone is in the HTML until then.
  Import `real-page.tsx` nowhere else, and never the registry: it holds every
  section's settings and all the free fonts. Everything someone would change
  is a stand-in the app knows as one: pictures under `/home/pages/`, a sample
  clip and song, `https://example.com/your-link`, accounts named `example`.
- **The sample chat** (`ask-section.tsx`, `src/lib/home/asks.ts`): a press
  asks for something and the page changes, marked as a sample. Each one must
  be something the agent tools can do. One that changes a number goes from the
  number that's there (`raise`): "up to $35" put an $89 price down. The first
  screen links to it.
- **Know what happens** (`news.tsx`, `src/lib/home/news.ts`; owner, 29 Dec
  2026: show the notification features on home): a notice, a sign-up in a
  spreadsheet and the weekly email, about the page they are making. Its words
  are the records of `home-news`, and with none it isn't there. That is the
  switch: a website release may go live before the app's notices do, so never
  put its words in code or its records in production before they work there.
  The notice and the email use the app's own words (`noticeWords` and
  `reportMessage` in Levuche/app): change them together.
- **What the server draws:** the first phone and all the words. The other
  phone screens, the rows of pages beside it, the wide page and the
  comparison draw in the browser, once the page has loaded and the browser
  has time (`useDrawn`, one part at a time so nothing holds up a press) or they are about a screen away (`useNear`): drawing many pages on each request made the Worker
  fail (error 1102). Every link and heading is in the HTML (website#330).
- **Scrolling:** `[data-n]` on `.lv-home` is the step on screen (0 to 6) and
  `home.css` does the rest. The pages beside the phone go by on
  their own (the owner asked for that back), so they have a stop button
  (WCAG 2.2.2) and wait while someone points at one or tabs to one. With
  reduced motion they stay still, and every step still shows its screen.
  Only the ones in sight are fetched and drawn (`useSeen`), so a phone
  draws a few of the twelve.
- **Styles** are nested under `.lv-home` in `home.css`, so they reach no
  other page. The phone's fonts are woff2 files in `src/fonts/home`
  (`font-src 'self'`), loaded with `next/font/local`, not preloaded.
- **Their address** (`handleFor` in `demo.ts`) is spelled as the app does
  (`handleFrom` in its `src/lib/handle.ts`), with ø as o and ß as ss: change
  the two together.
- **Money:** `saleOf` uses the same 5% and card fee as `/fees`; "you get
  about" is for a US card.
- **Keep this page** (`data-keep`) opens a window that says what comes next,
  then opens the app with the page they made, as the editor's own sections,
  a design and a computer arrangement (`src/lib/home/hand-off.ts`, read by
  the app's `src/lib/home-start.ts`, which checks each section as any save).
  A new layout or person needs nothing in the app; a change to the shape of
  it needs both, the app released first. It goes after the link's `#`, so
  what they typed reaches no server in an address: never put it in a query
  or an event. A new person needs a font the app has (`APP_FONTS`), and their
  drawings as pictures: run `node scripts/home-pictures.mjs`, which writes
  `public/home/pages/`. Draw letters and numbers in them as shapes, never as
  `<text>`: the picture maker has no fonts of ours. A page made from them keeps those addresses, so never
  rename or remove one. The other 156 people's are WebP files too, about
  1,200, drawn by every build (`scripts/niche-pictures.mjs`, `n-*.webp`) and
  never committed; the app takes no SVG. Their names go by the order of a
  niche's `art`, so add to its end. A
  picture's address is on this site's own host (`SITE`), so dev shows dev's. `KeepBar` shows only while no other Keep this page does. Wide
  windows show it in the header, where Dashboard is, and narrow ones at the
  bottom, as one small button: a bar over the page hid words and buttons.
- The pictures are drawings (`drawings.ts`, drawn into WebP files) until
  there are photos.
- Tests: `e2e/home.spec.ts`.

## The free tools (`/tools`, owner, 30 Dec 2026)

People search for "cake price calculator" before they search for a page. Each
tool answers one such question with no account, then shows the answer on a
page they can keep. The plan is about ten new ones a week, so a tool is data
plus a sum, never a page of its own.

- **To add a tool:** a sum in `src/lib/tools/calculators/<name>.ts`, its
  words in `src/lib/tools/pages/<name>.ts`, a line for each in the `index.ts`
  beside them, its test numbers in `src/lib/tools/tools.test.ts` and
  `e2e/tools.spec.ts`, and a share picture
  (`node scripts/share-images/tools.mjs <slug>`, which draws it from the
  tool's own name, line and art, and needs no running site). Its title,
  structured data, sitemap entry and line in `/llms.txt` come from
  `src/lib/tools/seo.ts`; add it to a category in `FOR_CATEGORY`
  (`pages/index.ts`) when one of the example categories suits it. It is live once it is in `TOOLS`: the hub,
  the footer (every one) and the sitemap read that list. `related` may
  name a tool that isn't there yet; it is left out until it is.
- **The sum** (`work`) is pure and runs on the server too, so the first answer
  is in the HTML. Every field starts with a number, one per currency for
  money. Odd input (empty, letters, less than zero, huge) counts as 0 and
  never says NaN: `tools.test.ts` tries that on every tool by itself.
- **The page** an answer becomes is a `Recipe`: someone from the home page
  (`home/niches`), the sections to show, and `Demo.made`, the prices as
  finished words in the visitor's currency. `piecesOf` puts `made` in place of
  the made-up person's own, so the preview, and the page the app opens, are
  the same. Show no section that still has the made-up person's dollars: the
  test fails on one. No address can go along (the app takes none).
- **Currency:** the sum starts in the visitor's own (`toolsHere`), on sale or
  not, since it is what they sell. Levuche's price beside it is `pricesHere`'s.
  So `/tools` and every tool are in `showsPrices` and have a kept copy per
  currency.
- **One action:** Keep this page, so a tool's page passes `getStarted={false}`
  and has no closing band. `/tools` keeps Get started.
- **Nothing typed leaves the browser:** not in the address, a goal
  (`tool_used`, `tool_copied` say only which tool) or a log. On Keep it goes
  after the `#`.
- **Words:** for that trade, never one text with the trade's name swapped. A
  price is a place to start: no promise of income, no tax advice. No other
  company is named, in the words or the code, but for Etsy, WhatsApp,
  YouTube, Instagram and Google, each in its own tool (owner, 31 Dec 2026). Their fees, and every other company's name, are Buildbase
  records (docs/BUILDBASE.md, owner, 30 Dec 2026).
- **A tool can need facts** from there: `factsFor` reads them, `given` changes
  the form once they're known, and with none it asks. `reads` fills a form in
  by asking this site, only on a press: the link in bio checker
  (`page-check.ts`) and the link preview checker (`link-preview.ts`) read one
  page (`page-route.ts`, `read-page.ts`) and keep nothing. /privacy has to say
  so for both.
- **More than a price** (31 Dec 2026): a form can also hold a list someone adds
  to (`rows`, with its columns), a long text with ready words (`long`,
  `ideas`) and a grouped choice (`groups`). An answer can be words (`words`),
  lists (`lists`), a link with its QR code (`link`) and a sheet to print
  (`print`: only `.tool-sheet` goes on paper, with a QR code when it has a
  `code`). `link` with no `label` is only to scan, and its `file` is saved, as
  the business card's contact is. `signature` shows an email signature, and
  `copyHtml` copies it with its looks. An address someone types goes through
  `webAddress` (`web-address.ts`) before it is a link or a code. `advice` marks steps that are
  no sum. A list grows, so the answer and the page stay in view beside it.
  On the page, `Made.links` names the links, and `Made.swap` puts a finished
  section, such as a media kit or a quote (`testimonials`), in place of one
  of the person's own. A new kind goes into `SECTIONS` in `real-page.tsx`.
- **What a page leaves out is said** where someone types it: an email for
  brands stays in the tool, because the app takes no real address.
- **The hub** has a grid for each of `TOOL_GROUPS` beside the `SideList`
  (31 Dec 2026), which leads to each group and finds a tool by its name.

## Levuche is live, not a beta

The owner said on 30 Nov 2026: Levuche is a live product. Nothing on the
site says beta or early access, and there's no beta or waitlist sign-up,
beta login or beta terms. Don't add any, in copy, demos, examples or
Buildbase content. (Creators' own waitlist forms, a page feature, are
fine.) `e2e/site.spec.ts` fails if the home page links to a beta.

## Copy comes from Buildbase, not code

`src/lib/content.ts` reads Buildbase content with `BUILDBASE_API_TOKEN`
(the environment's one org key, shared with the app; no separate content
key). Slugs are the contract:

| Where                      | Type                | Slug                                                                                                                                          |
| -------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Home "Live in three steps" | Collection          | `home-steps`                                                                                                                                  |
| Home features              | Collection          | `home-features`                                                                                                                               |
| Home "Know what happens"   | Collection          | `home-news`                                                                                                                                   |
| Home testimonials          | Testimonials        | all published                                                                                                                                 |
| Home / pricing questions   | FAQ                 | `home-faq`, `pricing-faq`                                                                                                                     |
| Blog, docs                 | Blogs, Docs         | folder tree                                                                                                                                   |
| Blog author role and bio   | Collection          | `blog-authors` (username, role, bio)                                                                                                          |
| Legal pages at `/<slug>`   | Docs folder `legal` | terms, privacy, cookies, seller-terms, fees, creator-rules, buying-from-a-creator, refunds, copyright, security, subprocessors, accessibility |

- Without a token, seed content in `content/buildbase/` shows (placeholders
  in `[brackets]`); legal pages have no seed on purpose.
- The `cookies` doc also covers creator pages on levuche.page: their one
  cookie, `page_state`, is listed under Legal pages in `docs/BUILDBASE.md`.
  A new cookie on either site means a new row there and a new version of
  the doc.
- Collections need a published version; records sort by `order`.
- Content edits need no deploy. Signed-in visitors see them at once (the
  webhook clears the in-memory cache, otherwise about a minute). Signed-out
  visitors get home, pricing, blog, docs, legal pages, showcases, affiliates
  and `/agents/tools` from the edge copies, which show an edit from the second
  or third visit after 5 minutes (`src/lib/page-cache.ts`); a legal page is never more
  than an hour behind.
- Failures log a warning and leave the section out; never crash a page.
- Lists of docs, posts, tags and authors read every page with `readAllPages`
  (`src/lib/read-all.ts`, 100 a page while `hasNextPage`). Never read one
  page with a `limit`: past 100 entries the nav, search and sitemap silently
  lost the rest (website#202).
- Legal text is never written in code; it's a reviewed Buildbase doc.
  Drafts under review sit in `content/legal-drafts/` (never read by the
  site) and are deleted once their doc is published.
- **Every outside service that loads in production** (analytics, error
  reports, chat, session recording) must be named on `/privacy`, `/cookies`
  and `/subprocessors` before it's switched on there, and the Subprocessors
  page promises account holders 30 days' email notice first. New Relic and
  Crisp went on in production (8 Dec 2026) before the pages named them; with
  no account holders yet no notice was owed (owner, 12 Dec 2026). The pages
  naming New Relic, Google Analytics, Clarity and Crisp were published on 13
  Dec 2026 (website#533). Once there are account holders, the 30-day email
  comes first. Check the
  production variables and Tracking & tags against these pages whenever a
  tool is added.
- **Counting on levuche.page** (visits, link pings, the GPC and DNT
  opt-out, three months raw and 25 months of daily totals) is described in
  Privacy 1.2, Cookies 1.3, Terms 1.1 and Creator rules 1.1, published in
  dev and production on 14 Dec 2026 with the wording the owner approved in
  website#199. Terms 1.1 and Creator rules 1.1 also bar creators from using
  tags or links to find out whether a particular person visited. When what
  the sites Worker counts or keeps changes, change these pages first.
- **What the app reads from other sites** goes in Privacy too, though such
  a site isn't a subprocessor: Privacy 1.4 (in dev and production 15 Dec
  2026, approved by the owner) names the public GitHub profile a GitHub
  profile section reads (Levuche/app#1014), under What we collect.
- **Publishing a new legal doc in production** through the Buildbase org
  API: `POST /api/docs` takes only a title and makes an unpublished doc with
  a random slug, so `PATCH /api/docs/<id>` its slug, the production `legal`
  folder, description, seo and content, then `published: true` last. Read
  one doc with `GET /api/docs/path?path=legal/<slug>` (the full list is too
  big to read). Copy the text exactly from the dev doc so the hash matches
  dev, then add the `legal-versions.json` rows from the production pages.
  A link from a legal page to an app help guide (`/docs/guides/...`) shows a
  404 on levuche.com until the app release syncs that guide.
- **Dev and production content drift.** A collection record edited in dev
  isn't copied to production. On 17 Dec 2026 production's `home-features`
  record 4 still read "Forms and newsletter, coming soon" while dev had read
  "Forms and newsletter sign-ups" since 10 Dec, so levuche.com promised
  forms later while the docs and the app had them live. After changing a
  record in dev, list what the owner must publish in production, and read
  both with `GET /api/collections/data/<slug>?latest=true` (Buildbase MCP,
  `console_get`) to compare. `e2e/site.spec.ts` fails a home page that says
  "coming soon" anywhere, so a preview run against real content catches it.
- **Claims that rest on the app.** Copy may only promise what live pages
  do. "Clicks by source" and "where visitors come from" (home feature
  "Short links that count", seed in `home-features.json`, and any pricing
  line) rest on app#458 (sources on short links and views), app#457 (link
  presses) and app#461 (the Stats tab), under app#455. website#199 took
  the claim out of Buildbase while only totals were counted; website#200
  puts it back once those are live on app.levuche.com. Before publishing
  such a line in Buildbase, open a live page's Stats and check it shows
  what the line says. If the app takes a feature away, take the line out
  of Buildbase first.
- **Docs front matter** (#204): `src/lib/front-matter.ts` reads the block
  at the top of a doc for legal docs (`legal-doc.ts`) and help docs
  (`docMeta`: order, kind, reviewed, owner, components, appVersion, as in
  `docs/DOCS.md`). The block is taken off before a doc is drawn, counted,
  searched or put in `/llms-full.txt`. `getContentTree('docs')` sorts each
  folder by `order`, then title (`byOrder`; no `order` goes last); the blog
  stays newest first. A doc gets On this page (3 or more `##`), previous
  and next within its folder (`pageTurn`) and FAQPage data from
  `## Questions`. e2e stand-in docs: `e2e/stand-in/docs.json`
  (`e2e/docs.spec.ts`).

## Found on Google, and own domains (/get-found)

- `/get-found` (`src/app/get-found/page.tsx`, website#683) says what every
  page has for Google, what an own domain adds, what to know before buying one
  and who can skip it. Every word, and the row on /pricing, is in
  `src/lib/get-found.ts`: change them there.
- It never promises a higher place on Google, a sure listing or a date for
  one, and says a domain doesn't rank higher by itself. `npm run blog:lint`
  holds posts to the same.
- It describes what the app does (the name in results, the list of pages,
  Your searches on Google in Settings, the two settings to copy): read it
  against the app when one of these changes, and never release it before the
  app has them live.
- The two results in the hero are drawn in our own look at `yourname`
  addresses, labelled Example. Never copy Google's page or logo, and never use
  a real-looking handle or domain: someone may own it.
- It's linked from the row on /pricing and the footer ("Your own domain"),
  not the header, which has no room.

## Affiliate program page (/affiliates)

- `/affiliates` (`src/app/affiliates/page.tsx`) is the public page of the Levuche affiliate program: anyone with an account joins free (no page needed), earns the program's rate (30%) of everything a referred customer pays Levuche, for the customer's lifetime. Its table is built from Buildbase Billing's add-ons (`commissionRows` in `src/lib/affiliate.ts`), so a new add-on appears with what it earns and no price lives in code; a last row covers add-ons launched later.
- The rate, click window, hold, payout methods and payout currency are read from the Buildbase affiliate program on each request (`getAffiliateTerms` in `src/lib/billing.ts`, by `NEXT_PUBLIC_AFFILIATE_PROGRAM_ID`), and what an add-on earns is its price in the visitor's currency times that rate. `AFFILIATE` in `src/lib/affiliate.ts` only stands in when the program can't be read, and `MIN_PAYOUT_MINOR` (US$25) is typed because Buildbase's public answer leaves it out. The terms doc `legal/affiliate-terms` (`/affiliate-terms`) and the share picture (`scripts/share-images/make.py`) are still changed by hand, and the terms promise 30 days' notice of a new rate. `src/lib/affiliate.ts` keeps no `@/` imports so its unit test loads it.
- Never type one of our prices in copy: write `{price}`, `{sitePrice}` or `{domainPrice}` and pass it through `words` from `pricesHere()` (docs/BUILDBASE.md, "Prices in another currency").
- "Join free" goes to the app's `/affiliates` (`appUrl`, sign in or up first), which shipped in app#825. Payouts have no fixed day: the program pays a balance once it reaches the minimum, after each commission's hold, so the page says "once your balance reaches $25", never "monthly", unless the owner sets a payout schedule.
- The owner's answers of 26 Dec 2026, said in the page's questions: Levuche's 5% fee on a creator's sales earns no commission (website#303), and the cookie banner doesn't ask about marketing only for referrals, so sales from the EEA, the UK and Switzerland often don't count (website#572).

## Legal pages, versions and fees (website#139)

- Every legal doc starts with a front matter block (`version:` and
  `effective: YYYY-MM-DD`), read by `src/lib/legal-doc.ts` and shown as the
  version line. No block: "Last updated" shows, and the e2e check fails once
  that slug has a row in `content/legal-versions.json`.
- Any change to a legal text needs a new version. The body carries
  `data-legal-hash` (SHA-256 of the doc's Markdown without the block, line
  ends `\n`, trimmed); `e2e/legal-versions.spec.ts` checks each shown
  (slug, version) against `content/legal-versions.json`. Add a row per new
  version; never change a listed row's hash. Before you pick the next
  number, read the doc in production and the list on `dev`: dev Buildbase
  can lag production (privacy 1.3 went to production first, so the GitHub
  line became 1.4, built on production's 1.3 text). Against real content (the
  preview run) a page is checked only once its slug is listed, so the
  existing docs opt in one by one and an empty list never turns previews
  red; the placeholders check every page. The app's consent records use the
  same version.
- `seller-terms` has one `## <Name>` section per selling type; ids in
  `SELLER_TERMS_ANCHORS` (`src/lib/legal.ts`) lose the `md-` prefix content
  ids get (`renderMarkdown(..., { bareIds })`), so `/seller-terms#downloads`
  works. Downloads first; add a type there with its section.
- `/fees` adds a worked-example table (`FeeExamples`) under the doc, from
  the fee schedule (`src/lib/fees.ts`): read from the app at
  `/api/selling/fee-schedule`. When that read fails, /fees shows one $20
  example from `src/lib/fee-fallback.ts` (Levuche $1.00, Stripe $0.88,
  creator $18.12, with a line that Stripe's part is for a US card) in place
  of an error (owner, 17 Dec 2026, after the app answered 503 on every
  load). The fallback is the stand-in rule; `fee-fallback.test.ts` ties it
  to `SELLER_FEE` and the golden rows, so change them together. The app's
  route answers 503 when its Buildbase token can't read the fee rule
  (`marketplace_settings:read`, app docs/DEPLOY.md). Above the table, /fees
  says the fee in words from `src/lib/seller-fee.ts`: 5% of each sale,
  up to $149 a year from one page and then 0%, plus Stripe's card fee, with
  Levuche's part given back on a refund (owner, 10 and 29 Dec 2026). Name
  the $149 wherever the 5% is described; a worked split of one sale can
  show the 5% alone. The home pricing section, /pricing (its description, and a
  line under "Pay once. No monthly fee." shown whatever the plans, website#501)
  and their Markdown twins use `SELLER_FEE_LINE` from the same file, and
  /llms.txt lists Fees with `SELLER_FEE_WITH_REFUND`; no other
  fee number in code, and the cents come only from the schedule.
  Each row is kit's `feeSplit` with kit's `FEE_SPLIT_LABELS` as headings;
  `e2e/stand-in/fee-golden.json` holds the expected rows for the stand-in
  schedule (5%, with a US-card Stripe estimate), worked out with kit's
  `feeSplit`, so change it whenever `fee-schedule.json` changes.
- Building and previewing are free and the $9 is paid at publish: say it
  wherever the price is (website#301, #393). The words are in
  `src/lib/hero-copy.ts`: `HERO_PRICE_LINE` (home hero),
  `FREE_TO_BUILD_LINE` (/pricing) and `CHECKOUT_LINE` ("Secure checkout by
  Stripe.", under the first card's button, website#397) with `REFUND_LINE`
  and a link to /refunds after it (website#392; change it whenever the Refund
  policy's 14 days change), each also in the page's Markdown twin. `PAGE_INCLUDES` there is five lines the price covers,
  on the first card under Buildbase's own lines (website#302). It promises
  every section "today" and nothing about later ones (website#291, owner,
  26 Dec 2026).
- Every published showcase is for a made-up creator, so the home band is
  "How we built these sample pages", never "real pages" (website#390). Change
  it only when a real creator's page is published there, with their yes.
- Selling is live (owner, 10 Dec 2026). The legal pages no longer carry a
  "coming soon" banner, and no page, seed, Markdown twin or llms text says
  selling, downloads, forms or newsletters are coming soon;
  `npm run blog:lint` blocks it in posts. Before this, the home page, the
  pricing meta and the selling legal pages all said selling was coming
  soon while the app sold.
- `pack-terms` is retired: `/pack-terms` redirects (308) to
  `/buying-from-a-creator` (`next.config.ts`). `refunds` covers only what
  people buy from Levuche (the page add-on, section packs). Never "pack" for a
  creator's product.
- Guessed legal addresses redirect (308) to the real page
  (`GUESSED_LEGAL_ADDRESSES` in `next.config.ts`): `/refund-policy` and
  `/refund` to `/refunds`, `/privacy-policy`, `/cookie-policy`,
  `/terms-of-service` and `/terms-and-conditions` (17 Dec 2026, after a typed
  /refund-policy gave a 404). Add a guess there and in `e2e/legal.spec.ts`
  together. `e2e/legal.spec.ts` also loads every link in the legal menu, as
  `e2e/site.spec.ts` does for the footer.
- Where buyers can be depends on what is sold (owner, 10, 24 and 26 Dec
  2026; the list is `src/lib/selling/buyer-countries.ts` in Levuche/app, in
  words in its docs/SITES.md "Where buyers can be"). Tips and free products:
  everywhere but Cuba, Iran, North Korea, Syria, Russia, Belarus, Crimea,
  Donetsk and Luhansk. Custom work: not the EU, India, Brazil or Mexico.
  Downloads, paid calls and goods: not there or the UK, where Levuche would
  be the VAT seller. Don't promise a sale that isn't open.
- e2e stand-ins: with `E2E_STAND_IN=1` and no token (the CI e2e job),
  `getLegalDoc` and the fee schedule read the placeholders in
  `e2e/stand-in/` (`src/lib/stand-in.ts`, Node only). Placeholders only;
  their hashes are in `e2e/stand-in/legal-versions.json`, and Prettier skips
  them so a reformat can't change a hash.
- Don't make a top-level blog or docs folder named `search`.
- `e2e/stand-in/docs.json` is read by unit tests too (`scripts/docs-check.test.mjs`),
  not only e2e. When you add a stand-in folder, run `npm run check` on top of
  current dev: two PRs that were each green can break dev together.
- Long lists come 20 a page (#203): docs and blog folders, `/blog` and both
  searches read `?page=N` through `src/lib/paging.ts` (pure, unit tested) and
  `paging-route.ts` (`askedPage`, `pageOrNotFound`, `metadataPage`), and draw
  `<Pager>` on the server, so it works with no scripts. `?page=1` redirects to
  the bare address; past the end or not a whole number is a 404. Page 2 and on
  get "· Page N" in the title and a canonical with `?page=N`; sub-folders,
  search folders and tags show on page 1 only. The stand-in has 22 docs in
  Reference and 22 posts in Archive for `e2e/paging.spec.ts`; keep stand-in
  posts newest first, as the API sorts them.
- The docs home `/docs` (#205): cards and Start here come from the
  `docs-home` collection (`title`, `text`, `link`, `place` = `card` or
  `start-here`, `order`), read through `homeLinks` in `src/lib/docs-home.ts`.
  The console's Link field takes only full addresses, so `sitePath` keeps the
  path of an https address on levuche.com, dev.levuche.com or the running
  site, and drops anything else (app.levuche.com included). With no cards the seed's three
  (content/buildbase/collections/docs-home.json) show, and with no Start here
  the first three guides do, so the page is never bare. It has the same side
  navigation as every doc, then each folder's guides with their one-line
  `description` (website#385); the section help folder is one link, not a
  list. Folded under each guide are the problems its "If something goes
  wrong" `##` section answers: the bold words opening each list item, each
  linked to the doc's `#md-if-something-goes-wrong`, never the fix itself. Write a doc's fixes in
  that shape (`- **Problem**: what to do`) and the index picks them up.
  A card or Start here link under `/docs/` shows only when that doc or folder
  is in Buildbase (`liveLinks`); the guides arrive only when the app's help
  copy writes them (app `HELP_DOCS_SYNC=write` and its `BUILDBASE_API_TOKEN`),
  and until then a guide link would be Page not found, since empty folders
  are hidden. The section pages' link to the editing guide is static and
  still shows.
- One search (#207): what a section is found by lives only in
  `src/lib/gallery-search.ts` (name, id, group, summary, good for, tip,
  keywords, goals); `/components` and `/docs/search` both read it. Add a
  section's new written help to `sectionHaystack` and both find it.
  `src/lib/site-search.ts` builds the results: a plain docs search lists
  sections, then docs, then blog posts, paged as one list with a heading per
  kind; a search in a tag or folder lists docs only, and `/blog/search` posts
  only. A search that finds nothing logs one `search_no_results` JSON line
  with the words only (no cookies, nothing about who searched).
  `e2e/search.spec.ts` finds every section by its name and each keyword,
  through `/components.json`, so a new keyword is tested without a change.
- Blog posts, authors and the draft checker: the `website-blog` skill and
  `docs/BLOG.md`.
- Markdown is sanitised (`src/lib/markdown.ts`); external links open in a
  new tab.

## Component gallery and agents guide

- `/components` shows every section the app's editor offers (the list and
  samples are `src/lib/gallery.ts`; keep it in step with `EDITOR_BLOCKS`
  and `LINK_BLOCKS` in the app's `src/lib/blocks.ts`, with the editor's
  names). Each is drawn by `src/components/gallery/draw-block.tsx` (as the
  app's `page-blocks.tsx` does; a new one needs its component in `PLAIN`
  there too, or its preview and share picture are an empty box and no test
  fails, as Contact form, Newsletter sign-up, Form, Collection and Local
  time first were) inside `CreatorTheme` and `PreviewMode`, so
  links don't open and players show a still picture. Previews draw only in the
  browser (`useInBrowser`): drawn on the server, a section's page with
  dozens of them made the preview Worker fail with Cloudflare error 1102. The index's 68
  links don't prefetch, for the same reason.
- **A preview draws once it comes near the screen** (`useNear`,
  `src/components/use-near.ts`; website#351): a section's page holds close to
  a hundred. Until then its figure is an empty card with its name, as tall as
  the first one drawn in the same `<ul>` (`--lv-preview-h`). `eager` skips the
  wait: the page's one main preview, the pop-up, the share frame. The
  hundred under "Every variation" are `EveryVersion`, memoised and a moment
  behind the main preview (`useDeferredValue`), so typing stays quick: keep
  what it's given stable. In e2e, `drawPreviews(page)` (`e2e/previews.ts`)
  draws them all; call it before a layout or axe check of the whole page, or
  scroll to the one you read.
- The theme bar (look, light or dark, colour, cards, corners, buttons,
  hover, font) is kept in localStorage through `useSyncExternalStore`, so
  it carries from the gallery to a section's page. A custom colour goes
  through ui's `fixContrast`. Its panel is folded away until opened (the
  "Try it in your style" heading is a button with `aria-expanded`), on the
  gallery and on a section's page, so the sections come first; the colour
  picker shows only once "Your own colour" is chosen (website#383: an
  always-open panel pushed every section below the fold, and the picker
  showed blue with the look's own colour picked). e2e opens it first.
- What each section is for lives in `src/lib/gallery-guide.ts` (`GUIDES`:
  goals, good for, a tip, related sections, search keywords), one entry per
  `GALLERY` block; the catalog e2e fails if one is missing. Write it for a
  creator. A player (`PLAYER_SECTIONS` in `link-sections.ts`) plays on a live
  page once a visitor presses its cover (ui 0.30.0, website#608), so say
  that; for the rest of `LINK_SECTIONS` (calendars, tickets, booking pages)
  never promise booking or showing inside the page: live pages show a link
  out, and a visitor opens the other site (website#434).
  The first "good for" line also goes into the section page's meta
  description (`sectionMeta`). The summary before it is ui's
  (`BLOCKS[].summary`), changed in the ui repo, not here. The index searches it (`/` focuses the search) and filters by
  goal, with counts, and offers "Ask Claude which section fits" when nothing
  fits. The search bar is sticky from `lg` only (it's tall on a phone), under
  the site header (`lg:top-(--lv-header-h)`).
- `/components/<id>` (built at build time from `GALLERY`) opens with its
  title beside the live preview of "Your version" (with Copy link,
  **Copy prompt** and Open in Claude or ChatGPT, claude.ai/new?q= and
  chatgpt.com/?q=); under the title, the theme bar and "Change it", the
  settings, with the preview staying beside them from `lg` (sticky). Phones
  get the title, the preview, then the settings. Then "What it's for"
  (`SectionGuide`, with the block's privacy and accessibility notes from
  ui's `BLOCKS`) and "Add it to your page" (`SectionUse`), the settings
  table and the `add_section` call to copy, then every value of each choice
  and on/off setting plus the shared look (`variations()`), every look
  light and dark, and every accent, then "Style its parts"
  (`SectionParts`). The page passes its title block and the guide to
  `ComponentStudio` as `intro` and `about` (drawn on the server), since the
  studio holds the settings the one preview shows (website#436: the preview
  sat below the fold, after the guide, with the title's right side empty).
  Keep one live preview: two would each load the section.
- Part names (website#471) come from ui's `blockParts(id)` and `PARTS`
  through `src/lib/section-parts.ts`, for the page, its Markdown twin and
  `parts` in `/components.json`. Never type a part name by hand: ui keeps
  the list in step with the markup. A Node unit test can't import
  `@levuche/ui` (type stripping is off under node_modules), so test what
  reads ui in e2e.
- AI facts are built in `src/lib/gallery-ai.ts` from ui, never typed by hand:
  the settings an agent may send are the app's (`blockPanel` in the app's
  `src/lib/blocks.ts`: editable types, no `forApp`, plus the look settings
  in `PANEL_LOOK`, a copy of the app's `LOOK_NAMES`), and `sectionSchema` is
  what `get_section_schema` gives
  (ui's `settingsToJsonSchema`, same picture note). Keep `PANEL_TYPES`,
  `PANEL_LOOK` and `PICTURE_NOTE` in step with the app. The example call
  drops any setting the schema doesn't take, so it's never refused.
- A group's row lists each field with what it takes (`fieldsOf` in
  `gallery-ai.ts`), so a new group's limits show with no change here; the
  page and its Markdown twin show the shared look as a second table
  (website#472 to #481). When the app adds a name to `LOOK_NAMES`, add it to
  `PANEL_LOOK` in the same release.
- `/components.json` (catalog: goals, the look, each section's guide,
  settings rows, `schema`, example and link) is a static route handler
  (`src/app/components.json/route.ts`); `/llms.txt` (llmstxt.org map,
  `src/app/llms.txt/route.ts`) is dynamic since it lists the blog and docs
  ("What AI agents find"). Both are linked from `/agents/tools` "For
  developers", with `/llms-full.txt`.
- **Copy link** writes a component link with ui's `componentLink(siteUrl,
id, settings)`: `/components/<id>?settings=<base64url JSON>`. The editor's
  Paste a link reads it with `readComponentLink` (app `src/lib/paste-link.ts`,
  levuche.com, www and dev.levuche.com only); a section's page opened from
  one shows its settings. Pictures never travel in a link.
- Sample pictures are `public/gallery/*.jpg`, made by
  `python3 scripts/gallery-pictures/make.py`; sample links use example.com.
- `/agents` is the public guide to the app's MCP server (`appUrl` + `/mcp`).
  Its facts come from the app's `docs/AGENTS.md` and
  `docs/help/ai-agents.md`: change it when a tool, limit or step changes
  there. Production needs the app's agent client and secrets set up (the
  owner's) before this page goes to main.
- `/agents/tools` lists every agent tool from the app's own list,
  `${appUrl}/api/agent/tools` (the app's `src/lib/agent/catalog.ts`), read on
  each visit (`src/lib/agent-tools.ts`, 4 s timeout). Never hand-write a
  tool there. When the app can't be reached it shows
  `src/lib/agent-tools.json`, a saved copy: refresh it with
  `curl -s https://app.levuche.com/api/agent/tools > src/lib/agent-tools.json`
  (then `npx prettier --write` it) when the app's tools change. Where
  app.levuche.com or app-dev can't be reached (a cloud session's proxy
  refuses them), make the same answer from the app's own code instead: in
  the app repo, a throwaway `src/lib/agent/dump.mts` that imports
  `../../test/load-ui.ts`, then `./catalog.ts`, and prints
  `JSON.stringify(agentToolCatalog('https://app.levuche.com/mcp'))`; run it
  with `node`, then delete it. Keep the production address in it, as the
  saved copy always names app.levuche.com. The app needs no install for
  this: a link from its `node_modules` to this repo's is enough.
- What `/agents/tools` shows of a tool goes through
  `src/lib/agent-tool-words.ts` (website#386): the tools only Levuche's team
  can use are left out, titles are in sentence case, the two sentences
  twenty tools repeat become an "Asks first" mark and one note above the
  list, a sentence only the agent needs is dropped (`TO_THE_AGENT`), and
  `set_design` and `set_sharing` have plainer words. Since Levuche/app#2007
  the app writes each tool's words for people first and the AI app's after
  "Details:": `toolWords` shows the two apart, and `REPEATED` takes out the
  app's sentences about asking (`waitingWords` in its `held.ts`) by their
  words, so change both repos together. An argument
  the app doesn't describe gets its text from `ARGUMENTS` there;
  `agent-tool-words.test.ts` fails when a tool in the saved copy has an
  argument with no text, so add a line when you refresh the copy. The app's
  own words win once it has them.
- `/agents` is for creators first (website#381): build your page by
  chatting, four steps, what to ask, what it can do (`CAN_DO` in
  `src/lib/agents-guide.ts`) and what stays with them, then the steps for
  each app. No tool names, scopes or error codes there: tools, permissions,
  checks and limits are on `/agents/tools`, whose permissions come from the
  app's list. `agents-guide.ts` also holds the apps, the setup snippets and
  "What to ask", so the page and its Markdown twin share them. When you
  refresh the saved copy, read `CAN_DO` against its new tools: the live
  list updates itself, that text doesn't. The Cursor and VS Code parts have
  one-click **Add to Cursor** and **Add to VS Code** links from the SDK's
  `buildMcpInstallLinks` (`mcpInstallLinks()`), above the JSON to paste.
  The link to Levuche's Glama listing (`GLAMA_URL`) stays on `/agents`, with
  no `nofollow`: punkpeye/awesome-remote-mcp-servers on GitHub only lists a
  server whose own site links back to its Glama listing.
- A section whose editor name isn't what people search has a `title` in
  `src/lib/gallery.ts` ("FAQ (questions and answers)"): the H1 and search
  title of its page, its card and its Markdown twin, with a line saying what
  the editor calls it (website#440). Buttons, links and `add_section` keep
  the editor's name, and the address never changes.
- `beside` in `gallery.ts` draws more of the same section on its card (four
  link chips, #387). `CORNER_TAKEN` in `draw-block.tsx` makes room above a
  section whose own mark sits where Open larger does.
- A section's summary is ui's own (`galleryInfo`): when one says less than a
  visitor needs, fix it in `@levuche/ui`, not here.
- ui's words on privacy and keyboards describe all its component can do. Where
  a page does less, `ON_A_PAGE` in `gallery.ts` has the true words: Live
  status has no player on a page, only the button to the channel, since the
  app doesn't pass `parents`.
- A choice left alone reads "Default" (`DEFAULT_LABEL`) in both the theme bar
  and the settings form (website#442).
- Every preview (`BlockPreview`) has an **Open larger** button in its corner
  that opens a native modal `<dialog>` (Phone or Wide width; Escape, Close
  or a click outside closes it). Pass `zoom={false}` where a preview is
  itself the big view (the dialog, share frames). The dialog is only
  rendered while open, so `[data-gallery-preview]` counts stay one per card.
- Actions say how they went in a **toast** (`useToast()` from
  `src/components/ui/toaster.tsx`, mounted once in the root layout):
  `success` (copied), `info` (a variation, look or colour kept) or `error`
  (the browser wouldn't copy), read out politely or, for errors, at once.
  `CopyText`/`CopyLink` take `copiedTitle` (the toast's heading) and
  `copied` (what to do next); there's no inline status line any more.
  The toast lists are live regions by `aria-live` only, never
  `role="status"` or `role="alert"`: the toaster is on every page, and a
  role there breaks every test that uses `getByRole('status')` for the
  page's own message (contact form, search). Find a toast by `data-toast`.
- Tests: `e2e/gallery.spec.ts`. Playwright can't import `@levuche/ui` (it's
  TypeScript in node_modules), so the tests read links by hand.

- **Section pages' generated help (#206)**: `SectionUse`
  (`src/components/gallery/section-use.tsx`) says how a section is added
  (**Add a section**, or a pasted link for `LINK_SECTIONS` in
  `src/lib/link-sections.ts`, which must match the app's `LINK_BLOCKS`; its
  card says "Added by pasting a link"), where a form's answers go
  (`answersNote`), what
  a link-only section does on the live page (a player plays there once its
  cover is pressed, `LIVE_PAGE_PLAYS`; a calendar, tickets or booking page
  is a link out, `LIVE_PAGE_LINKS_OUT`; one sentence each, shared with the
  Markdown twin and `/components.json`) and
  "Used in N of our 223 example pages" from the examples' `blocks`. The
  settings table says "Up to N characters" from `maxLength` and "Default:
  …" from a field's `default` ("1 row", not "1 rows"). Section pages stay static (OpenNext cache):
  don't read Buildbase on them.

## Example pages (milestone "Example pages gallery", plan #137)

- The example pages come from `@levuche/ui`, the one copy the app also
  copies from (website#614, ui 0.30.0): `src/lib/examples/index.ts`,
  `recipes.ts`, `types.ts` and `themes.ts` only re-export ui's `EXAMPLES`,
  `EXAMPLE_CATEGORIES`, `EXAMPLE_LAYOUTS`, `EXAMPLE_THEMES` and helpers
  under this site's old names (235 pages: 20 a category, 2 pages of tiles
  a category, and the Christmas pages). Change an example, its words, its
  pictures' descriptions or a theme in ui (`src/system/examples`), release
  it and bump `@levuche/ui` here. Until 0.30.0 this site kept its own copy
  of the 220 non-Christmas pages, which drifted from ui's: its picture
  grids passed `columns` after ui stopped reading it, so they drew 3
  across (app#1242), and ui's data fixes (app#1239, #1240) never showed
  here. Before the switch, ui's 235 matched this copy exactly: addresses,
  names, themes, sections, grid places and order.
- What stays this site's own: `cards.ts` (`exampleCard`, the data a card
  or preview draws from), `catalog.ts`, `prompt.ts`, `seo.ts`.
  ui names each picture `/examples/<name>.jpg`; `exampleCard` runs
  `lighterPictures`, which draws the `.webp` copy beside it (about 440 KB
  for all 50 where the JPEGs are 1.1 MB). Keep both files for a new
  picture.
- Christmas pages (Dec 2026): Hollyberry Café (local, with a Christmas menu
  made from Collection), Clove and Crumb Kitchen (food) and For Sam, with
  love (travel) are made by hand and live only in @levuche/ui
  (`SEASONAL_EXAMPLES`). `index.ts` adds them last in their category, after
  the pages of tiles. Don't copy them here: change them in ui, release it
  and bump `@levuche/ui`. Their pictures are ui's `.jpg` names, which
  `public/examples` also serves.
- Pages of tiles (ui 0.18.0): the ninth layout, `tiles`, is not in any
  category's `recipes` rotation. `tiles.ts` (`TILE_BRANDS`) has two more
  brands per category, built by `buildTiles` after the category's own 20,
  so the first 200 keep their addresses, layouts and themes (220 built,
  22 a category). A tiles example carries `grid`: a place for each of its
  sections, in order, on a phone, a tablet and a computer. `ExampleDrawn`
  then draws ui's `SiteGrid rows="even"` in place of `SitePage`, with each
  section's `blockGridSize` and a wrapper that grows (`flex grow flex-col
*:grow`, not `contents`, or nothing fills its cell). The grid picks its
  screen from its own width, so `ExampleScreen` draws the page at the
  screen's real width (390, 820 or 1280 px) and shrinks it with a CSS
  scale to fit: the "Desktop" frame then shows the desktop places even in
  the example page's narrower column. Check new places
  with ui's `fitLayout`: it must give them back unchanged (a profile is at
  least 3 rows, a card 2).
- On an example's own page, picking Tablet or Desktop on a wide screen
  makes the frame take the whole row and puts the facts under it
  (`lg:has-[[data-width=…]]:grid-cols-1` on the page's grid). Beside the
  440 px facts column a 1280 px desktop drew at 54% (body text about 9 px)
  at 1440 px and 37% at 1024 px (app#1242); across the row it's 92% and
  74%. Phones still shrink a desktop to about a quarter: the preview
  window and full-screen view are the way to read one there.
- **An example is added in ui first, never here alone.** "Get started"
  sends `?example=<category>/<slug>` to the app, which finds the example in
  `@levuche/ui` (`exampleBySlug`) and copies it; one that is only here
  opens an ordinary new page. That happened with the first 20 pages of
  tiles, back when this site kept its own copy; now it draws ui's, so the
  two can't differ. The order for a new or changed example: ui
  (`src/system/examples`, its story on all examples, release and tag),
  then the app (bump; a copy keeps a grid's places), then this site
  (bump, pictures in `public/examples` as `.jpg` and `.webp`, counts in
  `e2e/examples.spec.ts`). The shared skill
  `levuche-new-section` lists it under "Example pages".
- Everything is made up: no real names, handles or photos, links to
  example.com, phone `+1 202 555 0143` (a range kept for fiction). Never show
  a `<handle>.levuche.page` address on an example: a creator may claim it.
- Say so wherever examples show (website#390): `/examples` and each
  category page say the people and shops are made up, each example page
  says "A made-up creator, built to show what you can make.", and home says
  its buyer, pages and prices are made up. Home's phone shows no reviews and
  no monthly prices: beside the price a review reads as a real customer's,
  and a "$12 / month" card reads as Levuche's own price (website#368).
- Only sections in `GALLERY`, with settings the block takes. A layout and
  theme pair is never repeated within a category (`themeFor` moves the
  theme on each time the layouts come round). To add a brand, append it to
  its category: inserting one moves every later brand's layout and theme.
- Check a change with a bundled node script (esbuild, as Playwright can't
  import `@levuche/ui`): counts, unique slugs, every prop in the block's
  settings or `LOOK_SETTINGS`, every choice a real option, every theme
  through `contrastIssues` and `pageBackgroundIssues`. The catalog is about
  23 KB gzipped without ui.
- Pages hand the browser `exampleCard(example)` (`cards.ts`): plain data
  with the theme already a `SiteTheme` and the names worked out, so no
  page ships the catalog. `src/components/examples/`: `ExampleDrawn` (the
  sections in the theme, browser only, in `example-drawn.tsx`),
  `ExampleScreen` and `ScreenSwitch` (`example-screen.tsx`: Phone, Tablet
  and Desktop at 390, 820 and 1280 px, drawn at that width and scaled to
  fit, scrolling on its own; `data-width` and `data-scale` on the figure),
  `ExamplePage` (the switch and the frame on an example's page) and
  `ExampleCard` (a 390px
  page scaled into a phone shape, drawn only once near the screen, `inert`
  and `aria-hidden` so its links aren't reachable; the name is the one link,
  stretched over the card). A block's own `<a>` inside a link card would be
  a link in a link, so never wrap a drawn page in `<a>`.
- Home's step 6 (`#examples`) lets a visitor start again as one of seven
  made-up people and links to `/examples`; it doesn't draw this catalog.
- Text in a flex row (folder, filter and goal counts, card date, title and
  summary) keeps a `{' '}` between its parts: it draws nothing but stops
  "Everything39" when read as text; a post's byline has " · " between its
  parts (website#356).
- `/examples` (`src/app/examples/page.tsx`) is static. Its grid,
  `ExamplesBrowser`, reads the filters from the address
  (`?category=&goal=&style=&q=`) with `useSearchParams`, so it sits in
  `<Suspense>` and isn't in the HTML; pill clicks push (Back undoes them),
  typing replaces after a pause. The page's own HTML lists every example
  as a link, by category, for search engines and AI tools. Search covers
  name, tagline, category, layout, theme and section names
  (`exampleCard().sections`).
- **The newest examples come first** in that grid (with any filter), in the
  page's list of links and on category pages (`newestFirst` in
  `src/lib/examples/newest.ts`). `added.ts` has each group of pages added
  after the gallery opened, with its date. A page in no group counts as the
  newest, so new pages lead with nothing to change; when you add pages, put
  the ones added before them in a group there, or the two mix. `EXAMPLES`
  and `examplesIn` keep the catalog's order (new pages last), which the home
  page's picks, `relatedExamples` and `/examples.json` read.
- **The preview window** (`example-preview.tsx`, website#522): inside
  `<ExamplePreviews from="gallery|category">` (the `/examples` grid and a
  category page), a plain click on a card's link opens the example in a
  modal `<dialog>` with Phone, Tablet and Desktop at the top right
  (desktop first on a window 1024 px and wider), a QR code of the
  example's page (ui's `qrEncode` and `qrSvg`), Full screen, Close, Make a
  page like this and How it's made. With a modifier key or the middle
  button the link opens the page as before; outside `ExamplePreviews`
  (home row, More like this) a card is a plain link. Opening pushes the
  example's own address (`history.pushState`, which Next's router keeps in
  step), Back or Close goes back, and the links inside replace that entry.
  While the address is the example's, `ExamplesBrowser` keeps the filters
  it had (its `pathname` is no longer its own), or the grid behind would
  reset and focus couldn't return to the card.
- An example's page and its full-screen view `preload` the pictures of its
  first three sections (`firstPictures` in `src/lib/examples/first-pictures.ts`,
  website#355), since the script that draws them comes later. A picture still
  loading shows its shape in the theme's quiet colour.
- **The full-screen view** `/examples/[category]/[slug]/view`: only the
  example, a small "Example" label with Make one like this and Leave full
  screen. `robots: noindex, follow` and the example page as canonical; not
  in the sitemap. No header or footer (no `SiteShell`).
- **Goals** (`src/lib/goals.ts`): `example_open` (from gallery or
  category), `example_screen` (screen, from page or preview),
  `example_full_screen` and `example_qr`, each with `example:
<category>/<slug>`; `get_started` also carries `example` when the button
  starts from one. The plan to keep the example with the account and
  sale is Levuche/app#826, the whole plan website#521.
- `/examples/[category]` is built for the 10 categories only
  (`dynamicParams = false`, so anything else is 404). Its words and
  structured data (CollectionPage with an ItemList of its 20, and a
  BreadcrumbList) come from `categoryMeta` and `categoryJsonLd` in
  `src/lib/examples/seo.ts`; the layouts section lists each layout the
  category uses with its `why`. The rest is this site's own copy in
  `src/lib/examples/category-words.ts` (website#447): the H1 with the words
  people search ("Fitness and yoga link in bio templates"), five things to
  put on the page, three examples to open first, five questions (also
  `FAQPage` JSON-LD) and one blog guide. No prices, counts or other
  companies there, and no two categories share an answer
  (`category-words.test.ts`). A new category in ui needs an entry.
- `/examples/layouts/[layout]` (website#453): a page per layout with every
  example that uses it, by category, its sections, why it works and when
  another layout is better. Its address and words are in `layout-words.ts`,
  keyed by ui's layout id; a new layout in ui needs an entry. `/examples`
  lists them (`#layouts`, where `/examples/layouts` redirects), and each
  category and example links to its layouts.
- `/examples/[category]/[slug]` (223 pages, static) shows the example in
  `ExamplePage`, then how it's designed (layout and why, theme with
  swatches from the drawn `SiteTheme` and `themeFacts`, sections in order
  linking to `/components/<id>`), who it suits and 6 `relatedExamples`.
  Its labels are in plain words (`labels.ts`, website#456). Its header has no
  Get started (`getStarted={false}`): the page's own button says "Start from
  <name>, free", in "Make a page like this" and again at the end
  (website#452), beside **Copy prompt for your AI agent**, with the prompt
  itself folded under it in the page's HTML
  (`examplePrompt` in `prompt.ts`: a `set_design` call mapped to the app's
  own choices in its `src/lib/design.ts`, fonts plain, rounded, book, code
  and backgrounds plain, glow, fade, gradient, dots, grid; then one
  `add_section` per section with `sendable()` settings). That button
  is `<GetStarted example="<category>/<slug>">`, a link to
  `/dashboard?example=…`, and `dashboard/route.ts` sends a well-formed
  `example` on to the app's `/new?example=` (Levuche/app#171), which opens
  a new page with the example's sections, empty, and its theme; anything
  else in `example` is dropped. Signing in through Buildbase comes back to
  that same `/dashboard?example=…`.
- Found by: share images `public/og/examples.png` and
  `examples-<category>.png` (in `scripts/share-images/make.py`), each
  example's own `public/og/examples/<category>/<slug>.png` (website#450;
  `exampleImage`, also its page's picture without scripts), the sitemap
  (`/examples`, 10 categories, the layouts and every example), `/llms.txt` (`examplesLlms` appended after the sections),
  `/examples.json` (`examplesCatalog`: categories, layouts, themes with
  their `set_design` call, and every example's design and sections), the
  header's Examples link (`current="examples"`) and the footer.
- A server page can't hand a client component a function, an icon
  included (`icon={SparklesIcon}` to `CopyText` failed the build with
  "Functions cannot be passed directly to Client Components"). Wrap it in a
  small client component instead, as `copy-prompt.tsx` does.
- To add a theme: in ui, a new entry in its `THEMES` with all its colours
  through `colors()`, then its id in a category's `themes`; ui's story runs
  the contrast and background checks. To add a category: its content in ui (20 brands, its pools,
  pictures named `<id>-1..4`), then here its palette and draw function in
  `scripts/example-pictures/make.py`, and its share image line in
  `scripts/share-images/make.py`; run both scripts. Pages, sitemap,
  `/examples.json` and llms.txt follow by themselves.
- Tests: `e2e/examples.spec.ts` (gallery filters and address,
  category, example page and prompt, JSON and llms.txt, header link, axe on
  each page with its previews drawn). Lighthouse (`lighthouserc.cjs`) runs
  on `/examples`, `/examples/food` and `/examples/food/crumb-theory` too, and
  on `/components` and two sections' pages.
  Card test ids start `example-`, never `gallery-` (the gallery e2e counts
  those).

## Docs health check (#213)

- `scripts/docs-check.mjs` reads the help docs from Buildbase (a read-only
  content key) and checks them against a running site's `/components.json`
  and pages. Errors: a **bold** name in a section's doc (front matter
  `components:`) that isn't a section name, a setting label or choice, a
  look setting or one of `EDITOR_WORDS`; a site link that answers 404; a
  picture with no alt text; a section no doc's `components:` covers.
  Warning: `reviewed:` over six months old. `--stand-in e2e/stand-in/docs.json`
  runs it without Buildbase. Rules are exported and unit-tested
  (`docs-check.test.mjs`).
- `.github/workflows/docs-check.yml` runs it daily and by hand against
  levuche.com with the repository secret `BUILDBASE_API_TOKEN` (production's key); with
  no secret it passes with a warning. A new editor button that docs bold
  goes in `EDITOR_WORDS`. Buildbase's docs folder tree route
  (`docs.tree()`, `/api/docs/folders/tree`) answered 500 in December 2026,
  for blogs too and in both environments; `folderTree()` carries on without
  it, since each listed doc already carries its folder's slug and url.
- The "Same @levuche/ui as the app" step in CI (`scripts/ui-pin-check.mjs`)
  fails when this site's `@levuche/ui` tag differs from the app's on `main`
  (read from GitHub; the app repo is public). Move both to the same tag.
  So a ui bump here stays red in CI until the app's own bump is released
  to its `main`: the app goes first, however early this site's pull
  request is written (ui 0.30.0, website#608). For a new section that
  leaves a gap the other way round: the app's "Help with this section"
  link for it is a 404 from the app's release until this site's. Keep the
  two releases close, and write the section's Buildbase doc before both.
- A new section's pull request needs three things a cloud session can't
  all make: its share picture (`scripts/share-images/sections.mjs`, a
  browser; `e2e/gallery.spec.ts` fails without the file), its component
  doc in Buildbase Docs (a write to Buildbase dev, the owner's yes) and
  the app on `main` at the same ui. Say in the pull request which of the
  three is still owed.
- Node runs these `.mjs` files with `.ts` imports (`front-matter.ts`) by
  its type stripping; keep such imports free of `@/` paths and JSX.

## Contact form

`contact-form.tsx` → `/api/contact`: kit `refuseCrossSitePost`, rate limit
(`CONTACT_LIMITER` 5/min), kit `forwardForm` (name ≤200, email ≤320,
message ≤5000, honeypot `company`), Buildbase Built-in captcha solved via
`/api/contact/challenge`. Turn the console captcha on only after this code
is deployed in that environment.

## Docs feedback

"Was this page helpful?" (`doc-feedback.tsx`, #214) sits at the foot of every
doc (`EntryPage` when `base === '/docs'`) and every section page
(`/components/<id>`). It is a plain `<form method="post">` to
`/api/docs-feedback`, so it works with no scripts: the route answers a 303
to `/docs/feedback?result=…&from=…`, a noindex thanks page. With scripts it
posts with `Accept: application/json` and shows the thanks in place.
The `role="status"` line sits outside the form and stays in the page from
the start; the form goes away on thanks. A live region that only appears
with the thanks isn't announced, and a test that looks for the status
inside the form finds nothing once the form is gone.

- The route checks the post itself: Origin must be this host and
  Sec-Fetch-Site same-origin when sent (kit's `refuseCrossSitePost` only
  takes JSON, and this form posts urlencoded). Then `DOCS_FEEDBACK_LIMITER`
  (10/min), honeypot `company`, and `readFeedback` (page must be
  `/docs/...` or `/components/<id>`, helpful `yes`/`no`, note ≤1000).
- It sends JSON `{page, helpful (boolean), note?}` to the Buildbase form
  `BUILDBASE_DOCS_FEEDBACK_FORM_ID`; unset means 503 "answers aren't open
  yet". The form has no captcha.
- Don't make a docs folder or page named `feedback`: `/docs/feedback` is the
  thanks page and wins over the catch-all.
- Rate-limit `namespace_id`s are unique across the Cloudflare account; the
  app's Worker uses 47103-47105 and 47203-47205, this one 47101-47102,
  47121, 47122 and 47201-47202, 47221, 47222.

## Contact addresses

Never one address for everything. `src/lib/contact.ts` has one per
purpose: `general` support@ (contact card, any other legal page),
`privacy` privacy@ (privacy, cookies, subprocessors), `security` security@
(Security page, legal sidebar, security.txt), `legal` legal@ (terms, seller
terms, buying from a creator, creator rules), `billing` billing@ (fees, refunds), `copyright`
copyright@ (takedowns). `contactForLegalPage(slug)` picks a legal page's
address; a new legal page gets a line in its map. Each can be overridden
by its `NEXT_PUBLIC_*_EMAIL` variable (levuche.com addresses only), so an
old value set on a Worker wins over the default: check it there. /contact
lists all six (website#293), so a new purpose gets a card there too.

## Components

- `src/components/marketing.tsx`: `Container`, `Section` (tone plain,
  surface, brand), `SectionHeading`, `StepList`, `FeatureList`,
  `QuoteCard`, `QuoteGrid`; plus `phone-frame`, `logo`, `faq-list`,
  `testimonials`, `json-ld`.
- shadcn in `src/components/ui/` (`npx shadcn@latest add <name>`, then
  pill buttons, 12 px fields, `min-h-control`). `cn` from `@levuche/kit`.
- Use kit's one scale (look A, `levuche-design-system`): `text-display`
  for the home hero only, `text-title` for page and section heads,
  `text-lead` (bold for card titles), `text-body`, `text-small`; plus
  `py-section`, `max-w-layout`, `rounded-tile` and `rounded-card`. No
  Tailwind `text-sm`/`text-base`/`text-lg` or `rounded-xl`/`2xl`.
- No page scrolls sideways on phone, tablet or desktop; no lone card on a
  row; on phones the article comes before its menu.
- Header must not shift when the scrollbar appears (`scrollbar-gutter:
stable`).
- Footer **Status** links to the public status page (`statusUrl` in
  `src/lib/site.ts`, https://levuche.betteruptime.com, Better Stack; its checks
  are in the app's docs/DEPLOY.md). It is in the Footer nav, so the nav
  test fetches it: it must answer 200. Link it only through `statusUrl`:
  it is the page's own Better Stack address, which doesn't go through our
  DNS, so it can be read when levuche.com's DNS fails (Levuche/app#1537; the
  app's `STATUS_URL` holds the same).
- Footer **YouTube** links to the channel (`youtubeUrl` in
  `src/lib/site.ts`, https://www.youtube.com/@levuche), which is also the
  home page Organization JSON-LD `sameAs`. Add other official profiles
  there and to `sameAs` together.
- Footer badge: `buildbase-badge.tsx`, BuildBase's hosted Built with
  BuildBase image under the ownership line, outside the Footer nav (the nav
  test fetches every nav link). Its link carries the three tags in
  `BUILDBASE_BADGE_TAGS` (`utm_source=badge` and `utm_medium=built-with`
  are BuildBase's own badge convention, plus the campaign) and no more
  (website#377), `rel="noopener"` only so the
  referrer reaches BuildBase, and counts the `buildbase_badge` goal. The
  e2e test pins the tags: change both together. buildbase.app ignores the
  image's `?theme=` today (2 Dec 2026), so the one file follows the
  device's light or dark setting, as this site does (it has no toggle).
- The footer, /contact and the legal pages all say Levuche is "operated by"
  Jagodana LLC, with the one address in `site.owner.address` (website#295).
- The cookie banner's link is "Cookie policy" and opens `/cookies`
  (website#317); its words are set in `saas-provider.tsx` (`ui.messages`).
- Cookie banner: Buildbase's `CookieBanner`, mounted by `saas-provider.tsx`
  only while `useConsentCategories()` has something to ask; coloured by the
  `.saas-os-ui` block in `globals.css`. Details in `google-analytics`.
- `e2e/cookies.spec.ts` plays what the Cookies policy promises on the
  preview: no analytics cookie before a yes, none after a no, a yes taken
  back, and a cleared answer (website#516). The SDK counts nothing in an
  automated browser, so those tests hide `navigator.webdriver` and answer
  its address themselves; nothing reaches Buildbase.

## SEO

- Only `https://levuche.com` is indexable (`isIndexable` in
  `src/lib/site.ts`, mirrored in `next.config.ts` and
  `scripts/write-asset-headers.mjs`). Anything else gets noindex headers
  and meta, a disallow-all robots.txt, no sitemap, and a noindex rule in
  the generated `public/_headers` (never commit it). Never build non-production with
  `NEXT_PUBLIC_SITE_URL=https://levuche.com`.
- `pageMetadata({ path, title, description, keywords?, types? })` for
  every page (Next doesn't deep-merge openGraph/twitter/alternates). Title
  `%s | Levuche`, but a title too long for the suffix (over 60 with it)
  goes without it, and a description over 160 keeps its first whole
  sentences up to 155 (`src/lib/seo-fit.ts`, website#519 and #520). So a
  Buildbase blog post or docs guide whose title or opening paragraph runs
  long still fits search; a short description (under about 70) is yours
  to lengthen where it's written (legal pages in `src/lib/legal.ts`, the
  docs' `DESCRIPTION`, author pages' `describe`). `types` adds alternates, as
  `{ 'application/json': '/components.json' }` on the gallery and agents
  pages so AI crawlers find the catalog.
- The gallery's SEO is built in `src/lib/gallery-seo.ts` from the gallery
  and its guide, so a new section needs nothing there: each section page's
  title (`<Name> section for your link in bio`), description (whole
  sentences only, `fitSentences`, at most 155 characters: summary, its
  first "good for", "Add it to your Levuche page." as far as they fit,
  never cut with "…", website#339; so write each "good for" as a noun
  phrase that follows "Good for"), keywords
  (name, group, guide keywords, goals) and share image, and the JSON-LD:
  `CollectionPage` + `ItemList` on `/components`, `WebPage` +
  `BreadcrumbList` on each section page, `TechArticle` on `/agents`.
- Example pages (`src/lib/examples/seo.ts`): the whole title, with
  " | Levuche", stays within 60 characters (`TITLE_MAX`, `fitTitle`: the
  category drops out first, then "link in bio example"), and every
  description is whole sentences up to 155 characters (`fitSentences`),
  the gallery's and each category's too (website#508).
- A 404 thrown by `notFound()` in a dynamic (`ƒ`) route (docs, blog,
  legal `[slug]`, so any unknown top-level address) reaches the browser as
  Next's empty `<html id="__next_error__">` shell with status 404 and
  noindex; the not-found page, its `lang` and its `<h1>` appear only once
  scripts run. That's Next 16.4 and 16.5 itself (a bare page reproduces
  it; `dynamicParams = false` and `global-not-found` don't change it). A
  static route's 404 (`/components/<x>`, `/examples/...`) is full HTML
  (website#509).
- Share images 1200×630 in `public/og/`, made by
  `python3 scripts/share-images/make.py`; re-run when a title or legal page
  changes. Each example page has its own, a drawing of the top of its page on
  a phone made from its settings, with no browser:
  `python3 scripts/share-images/examples.py <running site>` after ui's
  examples change (`exampleImageAlt` says what it shows). Each section page has its own, `public/og/components/<id>.png`,
  showing the section itself. `scripts/share-images/sections.mjs` makes them
  by photographing `/share/components/<id>` on a running site, given as its
  one argument (a preview link works; the remote browser at 1200x630 does
  too, cropped to the `[data-share-frame]`). Re-run it after adding a
  section or changing its sample or summary. `/share/` is noindex and
  disallowed in robots.txt. Tests check every page has one, so a new
  section's pull request can't go green without its pictures. In a cloud
  session `/usr/bin/chromium-browser` is a stub that wants a snap and
  `npx playwright install` can't download, but Chrome for Testing can
  (Dec 2026): `npx -y @puppeteer/browsers install
chrome-headless-shell@131.0.6778.85` (a pinned version: `@stable` looks
  it up on a host the proxy refuses), then run the script against
  `npm run dev` with `CHROME=<the path it prints>`, naming just the new
  sections after the address. The script hides the Next and React Query dev
  buttons that `npm run dev` draws in a corner. PR preview links sit behind Cloudflare
  Access, which the remote browser can't pass alone. It passes when the
  owner signs in there with it: ask which address may open the preview,
  enter it, and the owner types the emailed code (in the app's form, or by
  taking control of the browser). The frame is fixed at the window's top
  left, so save a screenshot of the window and crop it to 1200x630 from
  (0, 0) with PIL; the window can come back larger after a hand-back. A
  pull request's preview still answers after its merge. Shrink a new
  picture losslessly before committing (PIL `save(optimize=True)` takes a
  raw 380 KB screenshot to about 80 KB).
  If a section's pull request is merged without its picture, CI fails on
  `dev` on the same test and `Deploy the dev site` is skipped for every
  later merge too, until the picture is on `dev` (website#623, Dec 2026).
- Sitemap is dynamic (pages, legal, blog and docs), with each page's own
  share image as its image: fixed pages, legal pages, free tools, sections,
  categories and examples. A page that shares another's image has none. No priority or change frequency, and a
  date only where the content has a real one (website#343).
- A post's or doc's own cover is its image in the sitemap, and its `alt` on
  the page is "Cover picture for “<title>”"; on a card it stays empty, since
  the card's link already has the title (website#337). A cover uploaded to
  Buildbase is served from this site at `/og/covers/<file>`
  (`src/lib/cover-path.ts`, `coverImage`), on the page, its cards, the share
  picture, the structured data and the sitemap; only our own uploads'
  pictures are read, and any other https image keeps its address.
- A section's help, `/docs/components/<id>`, gets its title ("How to add
  the <Name> section to your link in bio"), description and share image
  from the section. Buildbase's SEO title wins only when it says more than
  the section's name (`sectionHelpTitle`), and its description unless it is
  the "Ways to set up …" sentence every section shares (website#340).
  `/docs/components` lists all of it on one page under the gallery's
  headings, not 20 a page.
- The blog's own page and its folders have their title, description and
  words in `src/lib/blog-hubs.ts`, by folder path (website#336, #384).
  `/blog/compare` also has a table of tools from the Buildbase collection
  `compare-tools` (`src/lib/compare-tools.ts`), the one place outside posts
  where other tools and their prices are named. A
  folder with none there, and page 2 and on, get a description made of the
  titles listed. Write a hub's words when you add a folder.
- `/` and `/pricing` end with the three newest posts (`FromTheBlog`), and
  their Markdown twins list the same ones. A section's page and its help
  link example pages from different categories (`variedExamples`), so not
  all of them are food (website#335).
- `src/lib/site-seo.ts` has the JSON-LD of `/` (`WebSite`, `FAQPage`) and
  `/pricing` (`SoftwareApplication` with an `Offer` for each price sold
  once, `FAQPage`). It says only what the page shows: never pass it extras
  (website#331).
- `/examples` and `/components` say "link in bio" in their title and H1
  (`GALLERY_TITLE` for the second), since those are the words people search
  (website#333). Home's headline is the owner's choice: leave it.
- Words are British (docs/BLOG.md, docs/DOCS.md), so `og:locale` is `en_GB`
  and dates are written "26 November 2026" (`en-GB`), on posts and legal
  pages alike (website#348, #389).
- `/examples` and its category pages draw their search and cards with
  scripts. The Suspense fallback is what the page's HTML holds: the side
  list, and on a category's page every card too. Both draw `ExamplesFrame`,
  so nothing jumps when they swap (website#341, #682).
- What scripts draw has a picture without them: an example's page and a
  section's page hold their own share picture in a `<noscript>`
  (website#450, #341).
- Example pages have no keywords tag (website#457). An example's title is
  `<Name>: <Category> link in bio example`, the category's own capitals
  kept (website#451); "More like this" stays in its category (#454).
- The 404 page (`not-found.tsx`) is titled "Page not found", sits on the
  page grid and offers a docs search and links to the main pages (#358).
  `security.txt` has a fixed Expires date: move it on a year before it
  passes (#360).
- Checks: `npm run check:indexing -- <base> production|private`;
  Lighthouse on previews (performance, accessibility, SEO ≥ 0.9; its log and
  summary show each page's scores, LCP, CLS and TBT). Until 25 Dec 2026 it
  measured the home page only: the preview's address was in `LHCI_URL`, which
  Lighthouse CI reads as its own `--url`, over the config's list
  (website#354). Never name a variable `LHCI_…` there; the
  agent-ready check (below).

## What AI agents find (website#173)

Built in `src/lib/agent-discovery.ts` with `@buildbase/sdk`'s discovery
builders (`robotsTxt`, `siteDiscoveryLinks`, `formatLinkHeader`,
`apiCatalogJson`, `aiCatalogJson`, `markdownTwinPath`). Its only import is
the SDK's root, and every address is passed in, so `next.config.ts` and
`scripts/agent-discovery.test.mjs` load it as it is: no `@/` imports there.

- **robots.txt** is a route handler (`src/app/robots.txt/route.ts`) that
  sends the SDK's `robotsTxt` text, with its `Content-Signal` line, in
  place of the old metadata `robots.ts`. On levuche.com: `User-agent: *`,
  `Allow: /`, `Disallow: /share/`,
  `Content-Signal: search=yes, ai-input=yes, ai-train=no`, the sitemap, and
  llms.txt and llms-full.txt in a comment, then a group naming the SDK's `AI_BOT_USER_AGENTS`
  with the same rules (Buildbase's agent doctor warns `site.robots` without
  a group that names an AI crawler; the `*` group alone isn't enough for
  it, though isitagentready.com accepts it). `CONTENT_SIGNALS`
  is the one place to change the signals; `ai-train=no` is the owner's call
  to make. The dev site and previews: disallow all, no sitemap, no signals.
- **Link header** on every page (`headers()` in `next.config.ts`):
  `/llms.txt` (`service-doc` and `llms-txt`), `/sitemap.xml` (levuche.com
  only), `/llms-full.txt` (`llms-full-txt`),
  `/.well-known/api-catalog` (`api-catalog`), the app's server card
  (`appUrl` + `/mcp/server-card`, `mcp-server`), the app's sign-in metadata
  (`oauth-protected-resource`) and `/auth.md` (`describedby`). The rule skips paths
  ending in `.md`, so a twin keeps its own `rel="canonical"` Link.
- **llms.txt and llms-full.txt** (llmstxt.org), both `force-dynamic`
  like the sitemap and sent with `Cache-Control: public, max-age=600` like
  the feed. `/llms.txt` (`src/app/llms.txt/route.ts`): the intro
  (`llmsIntro()` in `gallery-ai.ts`), the guides (with a line to
  `/llms-full.txt`), every section, the example pages, then `## Blog` and
  `## Help docs`: every published post and docs page as
  `- [Title](absolute URL): description`, loose ones first, then each folder
  under `### Folder` (`### Parent / Child` for a sub-folder).
  `/llms-full.txt` (`src/app/llms-full.txt/route.ts`): the same intro, a
  line back to `/llms.txt`, then each post and docs page in full under
  `## Blog` / `## Help docs`: `### Title`, `URL:`, `Updated:` (YYYY-MM-DD),
  the description, then the body with its headings moved two levels down
  (code fences left alone) and its `](/path)` links made absolute. The
  lists come from `getContentTree` (published, not archived, no legal
  folder), bodies from `getEntryBodies` (one list read, same filter), with
  `getEntry` as a fallback when the list gave an empty body. The text is
  built in `src/lib/llms-content.ts` (type imports only, so
  `llms-content.test.ts` loads it as it is). With no posts or no Buildbase
  both still answer 200: the blog and docs parts are just left out. e2e:
  `e2e/blog.spec.ts` (stand-in draft and archived post never listed) and
  `e2e/site.spec.ts`.
- **Catalogs**: `/.well-known/api-catalog` (RFC 9727,
  `application/linkset+json`) and `/.well-known/ai-catalog.json`
  (`application/ai-catalog+json`) name the app's MCP server (`appUrl` +
  `/mcp`) and its server card. The AI catalog's sample asks are /agents'
  "What to ask" (`ASK_EXAMPLES`). The MCP server and its OAuth metadata
  are the app's; this site only points at them.
- **auth.md** (`authMd()`, `src/app/auth.md/route.ts`): how an agent signs
  in to the app's `/mcp`, with Buildbase's own registration steps
  (`authMdRegistrationSteps`) and a **Guests** part. Agents and
  isitagentready.com look for it on the site they were given. It passes the
  scanner on its own, by naming a `POST` registration address and the access
  token. The steps come from Buildbase's live metadata (`signInMetadata()`),
  so the page follows the console's Authentication > Agent readiness by
  itself: **never copy those switches here.** With no answer from Buildbase
  it points at the metadata's address, uncached. Permissions and disconnecting
  stay in the app's own `/auth.md`, which this one links.
- **Guests and agents**: a person can use Levuche as a guest, but the app
  gives no agent a token for a guest (app#1108, `isGuestGrant`), and
  Buildbase has no anonymous registration (`anonymous_not_enabled`). So
  auth.md says so and never lists `anonymous`. If the app starts to allow
  it, change the Guests part here.
- **Personal Agent Protocol** (`personalAgentManifest()`,
  `/.well-known/poppy.json`): website-only (`web: {}`), version 1.0
  written over Buildbase's draft number 0.1.
- **No OAuth metadata on levuche.com, on purpose**:
  `/.well-known/oauth-protected-resource`, `oauth-authorization-server` and
  `openid-configuration` answer 404 (an e2e checks it). RFC 9728 metadata
  at a host names that host's API, and levuche.com takes no agent's token;
  a copy naming the app's address must be refused by clients, one naming
  levuche.com would hand out tokens that open nothing. It would also fail
  the Personal Agent Protocol check, which wants a 404 there until
  Buildbase's metadata lists levuche.com in `protected_resources`. Both
  checks pass on app.levuche.com, where the API is.
- **Server card copy**: `/.well-known/mcp/server-card.json` serves a copy
  of the app's card (`mcpServerCard()`, endpoint still the app's `/mcp`).
  Cloudflare's isitagentready.com scores the card only on the host it
  scans, so a Link header to the app's card is not enough. `MCP_SERVER` in
  `agent-discovery.ts` mirrors the app's `MCP_SERVER`
  (`src/lib/agent/catalog.ts`): **change the version in both**. The card's
  icon is `public/levuche-icon-512.png`, which the app's MCP Registry entry
  also points at on levuche.com: don't move or rename it.
- **Bot key file** (Web Bot Auth, website#775):
  `/.well-known/http-message-signatures-directory`, built per request in
  `src/lib/bot-keys.ts` with the SDK's `signWebBotAuthDirectory` from the
  Worker secret `WEB_BOT_AUTH_PRIVATE_KEY` (`docs/DEPLOY.md`, section 4).
  404 until the secret is set, 500 when it can't be used; the log never
  quotes it, since JSON.parse's own error does. The free tools and `/start` that read a
  page sign with it: `signedFetch` in `page-route.ts`, one signature per
  redirect hop, since each names the host; no key or a broken one reads
  unsigned. **A new reader of other sites passes `signedFetch` too.** The
  app's readers aren't signed. Scanners call a missing file informational:
  it never lowers the score.
- **Agent Skill**: `/.well-known/agent-skills/index.json` (Agent Skills
  Discovery RFC v0.2.0, `$schema` and `skills[]` with `name`, `type` (`skill-md`), `description`, `url`, `digest: sha256:<hex>`) lists one skill,
  `levuche-connect`, served at
  `/.well-known/agent-skills/levuche-connect/SKILL.md`. The digest is taken
  from the same `agentSkillMd()` text at build time, so edit only that
  function; a test and the e2e check that the digest matches.
- **WebMCP**: `src/components/web-mcp-tools.tsx`, in the root layout,
  registers three read-only tools with `document.modelContext.registerTool`
  through the SDK's `WebMcpTools` (`@buildbase/sdk/react`):
  `get_levuche_mcp_server`, `read_levuche_page` (a Markdown twin) and
  `open_levuche_page`. Checkers load the page in a browser to see them; the
  e2e stubs `document.modelContext` and checks the names.
- **Markdown twins** of `/`, `/pricing`, `/agents` and `/agents/tools`
  (`MARKDOWN_PAGES`). A request whose `Accept` names `text/markdown` is
  rewritten (`rewrites().beforeFiles`, a `has` header match on
  `MARKDOWN_ACCEPT`) to the twin's route handler, also open at its own
  address: `/index.md`, `/pricing.md`, `/agents.md`, `/agents/tools.md`.
  Browsers keep getting HTML, and the four pages send `Vary: Accept`. The
  twins are written in `src/lib/page-markdown.ts` from the same data as the
  page (Buildbase content and prices, `agents-guide.ts`, the tool catalog),
  but each page's fixed copy (h1, h2s, hero line) is written twice: **change
  a heading on one of these pages, change its twin too.** The e2e "what AI
  agents find" (`e2e/site.spec.ts`) compares the h1, and on /agents and
  /pricing every h2, with the twin.
- **Docs and section twins** (#208): every doc and docs folder
  (`/docs/<path>`) and every section page (`/components/<id>`) has a twin
  at `<page>.md`, and answers `Accept: text/markdown` with it. Both are
  rewritten in `next.config.ts` (`DOC_PAGES`, `SECTION_PAGES`) to route
  handlers under `src/app/markdown/` (a `.md` folder can't sit beside a
  `[...path]` or `[id]` page). `/docs/search` and `/docs/feedback` are left
  out of the Accept rewrite: **a new non-doc page under /docs needs adding
  to that lookahead.** `next.config.ts` headers match the address asked
  for, not the rewrite, so the site-wide discovery `Link` skips requests
  whose Accept names Markdown (`missing`); without that it replaced every
  twin's `rel="canonical"` Link. The builders are `docMarkdown` (Buildbase body, links
  made absolute, front matter dropped) and `sectionMarkdown` (gallery
  guide, `howToAdd` from `section-use.ts`, settings table, the add_section
  call) in `page-markdown.ts`. Each page links its twin in its head
  (`types: { 'text/markdown': … }`). `/components.json` gives each section
  `help` (its twin, how to add it, the editing guide, example pages).
  `howToAdd` and `SectionUse` say the same thing twice: change both.
  Tests: `e2e/twins.spec.ts`.
- **Search for Agents** (website#774): `/.well-known/search?q=…` answers
  the ten best matching public pages as `text/markdown`, its first line
  `# Search results` (isitagentready.com tells it from a page by that: never
  reword it). Ranking and the answer are in `src/lib/agent-search.ts` (no
  imports; BM25, so a whole question works, where the docs search needs every
  word), and what can be found in `src/lib/agent-search-pages.ts`. **A new
  kind of public page needs a line there**, as in the sitemap; nothing that
  isn't in the sitemap may be there, which `check:indexing` checks on the
  levuche.com build. The index is kept five minutes on each server, finished
  ones only. `SEARCH_LIMITER`: 60 a minute per address. An empty search is a
  400 with how to ask. The answer never repeats the query: a link could then
  put its words on levuche.com for an agent to read. It's advertised by the
  four `agent:` meta tags of the root layout's `metadata.other` (a page that
  sets `other` replaces them), a front matter block that `markdownResponse`
  puts on every twin, so a twin's title isn't its first line
  (`e2e/without-search-block.ts`), and a line in `llmsIntro()`. No
  `Accept-Query` header: it would promise the QUERY method, which Next.js
  route handlers can't take. `@buildbase/sdk` 1.26 and Buildbase Content have
  no search to use here. Cloudflare's own Search for Agents (a zone setting,
  billed as AI Search since Dec 2026) does the same: never have both on.
  Tests: `agent-search.test.ts`, `e2e/agent-search.spec.ts`.
- **CI gate**: the levuche.com build in **Search indexing** runs
  `npx @buildbase/sdk agent-ready check http://localhost:3200 --json` and
  `node scripts/check-agent-ready.mjs` on its report. A scored check that
  fails fails the job, except `EXPECTED_FAILURES` (OAuth discovery and OAuth
  protected resource are the app's; auth.md needs the Buildbase org id and
  WebMCP a browser, which the CI run doesn't have), each with its reason. When one of those
  starts to pass, the script prints a `note`: take it off the list.

## Showcases (/showcases)

- Case studies of Levuche pages the team built with the Levuche MCP. Data:
  the Buildbase collection `showcases` (fields in `docs/BUILDBASE.md`,
  read by `src/lib/showcase-data.ts`, pure and unit tested, and
  `src/lib/showcases.ts`); intro: rich content `showcases-intro`, else
  `DEFAULT_INTRO`. Only `status: published` is listed, opened or put in the
  sitemap; `/showcases` itself joins the sitemap once one is published.
  Drafts show with `?preview=<SHOWCASE_PREVIEW_KEY>` (Worker secret), or
  `?preview=1` on a host that isn't indexed; previews send noindex.
- A story page shows the cover, the facts (niche and use case link to the
  gallery filtered), a "See the live page" button with UTM tags, the MDX
  body, the saved screenshots (`StoryScreenshots`) and "Made with"
  (website#466, #468). The gallery filters by niche (`?niche=`), use case
  (`?use=`), tag and words (`?q=`, a GET form), all noindex (#467).
- **Stored text is encoded** and story facts ride on the body as an MDX
  comment (`decodeText`, `splitBody` in `showcase-data.ts`; why:
  `docs/BUILDBASE.md`). Keep them in step with the app's
  `src/lib/showcase-stories.ts`.
- Home shows the three newest published showcases (`#showcases`, before
  the price) with "See every showcase", only once one is published.
- Only the team writes entries (owner, 9 Dec 2026): through Buildbase or the
  Levuche MCP's staff tools, never a public form. Visitors only read.
- The body is MDX drawn **without running code** (`src/lib/mdx.ts`;
  Workers can't eval): imports and `{expressions}` are dropped, `{...}`
  attribute values are read as plain data only, a tag not in
  `MDX_COMPONENTS` is unwrapped (script, style, iframe, form dropped with
  their inside), fenced code becomes `<CodeBlock>`, `#` becomes `##`. The
  inside of a multi-line `<CodeBlock>` or `<PromptBlock>` is fenced first
  (`fenceVerbatim`), since MDX reads `{` in JSON or a prompt as an
  expression and the whole entry would fail to parse (it then falls back to
  plain Markdown and logs a warning).
- `hast-util-to-jsx-runtime` asks the evaluator for each tag's component
  (`<Steps>` is an identifier), so `literalEvaluater(components)` must
  return the component for a known name; returning only literals gave
  "Element type is invalid ... got: undefined".
- Components live in `src/components/showcases/`. They sit in `.lv-prose`,
  which is unlayered CSS and beats Tailwind utilities on `p`, `ol`, `table`
  and `pre`: undo those in globals.css (`.lv-steps`, `.lv-callout`,
  `.lv-prompt`, `.lv-settings`, `pre.lv-code`), not with utility classes.
- Pictures: only Buildbase storage URLs (or a site path, for the stand-in)
  are drawn (`allowedImage`); WebP copies come from `image_sizes`, since
  Buildbase assets are never resized. Links to share or showcase links
  (`expiringLevucheLink`) are drawn as plain text.
- The screenshot lightbox's `<dialog>` closes from its effect's cleanup, and
  React runs effects twice in dev; the `close` event arrives after it opened
  again, so `onClose` checks `open` first.
- Tests: `e2e/showcases.spec.ts` against `e2e/stand-in/showcases.json`
  (every component, a demo, a draft), unit tests `showcase-data.test.ts`
  and `mdx.test.ts`.

## Pitfalls

- Tailwind 4's `outline-none` sets `outline-style: none` through the
  `--tw-outline-style` variable, so `focus-visible:outline-3` and a colour
  after it draw nothing: the button gets a width and a colour, no ring
  (app#1241, on Get started and Copy prompt). Add
  `focus-visible:outline-solid` with them, as the shadcn controls in
  `src/components/ui/` now do. `e2e/site.spec.ts` "keyboard and touch"
  checks with real Tab presses; a script's `el.focus()` can hide it.

- Every link or button is a target at least 24 px tall (WCAG 2.5.8): a
  link in a row of small words (footer, breadcrumbs) takes
  `inline-flex min-h-6 items-center`, and an icon-only button
  `min-w-control-md` beside its `min-h-control-md`. A button set among
  links takes their size (`font-[inherit]` without `text-body`).

- `/_next/static` files are served by Workers Static Assets, which sends
  `max-age=0, must-revalidate` unless `public/_headers` says otherwise.
  `scripts/write-asset-headers.mjs` writes the year-long immutable rule on
  every build, production too; never drop it, or every repeat visit
  re-checks each JS and CSS file. The pictures in `public/` are kept for a day
  (`PICTURES` in `scripts/asset-headers.mjs`), never for good, since a picture
  drawn again keeps its name; a picture in a new folder fails
  `scripts/asset-headers.test.mjs` until the folder has a line there. `headers()` in `next.config.ts` can't
  reach these files.

- A link inside a sentence needs `underline` (with `underline-offset-2`),
  not only `text-lv-link`: axe's `link-in-text-block` is serious, so the
  page's e2e accessibility test fails on a colour-only link (#206's section
  pages hit this).

- Prerendered pages are served from the Worker's static assets by OpenNext's
  read-only `staticAssetsIncrementalCache` with cache interception
  (`open-next.config.ts`). OpenNext's default cache keeps nothing, so every
  request re-rendered a "static" page: the e2e burst over the 34 section
  pages ran the preview Worker out of its limits and it answered every route
  with error 1102 (503). The preview workflow uploads with wrangler's
  `versions upload`, so it runs `opennextjs-cloudflare populateCache remote`
  first; `opennextjs-cloudflare deploy` does that itself.

- Reads from Buildbase that don't need each other's answer go in one
  `Promise.all`; a page's tree and the page itself go through `readTogether`
  (`src/lib/read-all.ts`). A `loading.tsx` is not the cure for a slow page
  here: it sends the page as a 200 before `notFound()` or `redirect()` can
  answer, and with no script the visitor is left with the loading picture.

- Never use Next's fetch cache (`next: { revalidate }`, `cache:
'force-cache'`) on the website: on Workers it writes to the read-only
  static-assets cache above, and each write logged "StaticAssetsIncrementalCache:
  Failed to set to read-only cache ... type=fetch" (about 800 a day from the
  billing reads, 7 Dec 2026). Use `cache: 'no-store'` and, if the answer is
  worth keeping, an in-memory map of finished answers (`src/lib/billing.ts`).
  Never keep a pending promise between requests: on Workers another request
  can't await it ("This promise was created by a request that has since
  ended"). That's also why `src/lib/content.ts` builds its Buildbase client
  once per request around one shared `memoryCache()`.

- The pages that render per request (home, pricing, blog, docs, legal pages,
  showcases, affiliates, `/agents/tools`) have an edge copy instead:
  `worker.ts` (wrangler's `main`) wraps OpenNext's Worker and keeps the HTML a
  signed-out visitor gets in `caches.default`, fresh for 5 minutes, then
  served stale while a new one renders, up to a day (an hour left most ad
  visitors waiting for a full render, 17 Dec 2026). A session cookie, Markdown
  asks, RSC requests, search and non-GET skip it, and a page that sets a
  cookie isn't kept. A new dynamic page that should share the copy goes in
  `isCachedPath`; one that differs per visitor (beyond the session cookie)
  must stay out of it. Ad and affiliate parameters (`TRACKING_PARAMS`:
  `utm_*`, `fbclid`, `gclid`, `ref` ...) are left out of the key, since every
  ad click was a full render with them in it (23 Dec 2026): only the page's
  script may read them, so a parameter a page starts to read on the server
  comes off that list. A page that answers without its content draws
  `<NotKept />`, so the gap isn't kept. A copy is kept a week so that a failed render
  (5xx) answers with it instead (`FALLBACK`). `X-Page-Cache` shows HIT, STALE,
  MISS, FALLBACK or BYPASS (docs/DEPLOY.md, "Page cache").

- In front of the site's Worker runs a small one, `levuche-com-near`
  (`near/worker.ts`, `near/wrangler.jsonc`), in the data centre nearest each
  visitor: the site's own runs in one place (Smart Placement), so its copies
  were far from most visitors. It holds the static files and a second copy of
  each page by the same rules (`src/lib/page-cache.ts`, put to work by
  `src/lib/serve-page.ts` in both), and asks the site's over a service
  binding for the rest. Never give it `placement`, keep its `assets` the same
  as the site's (without them every file is a billed request), and deploy it
  after the site. `X-Page-Cache` says NEAR-HIT, NEAR-STALE or NEAR-FALLBACK
  when it answered. A binding, secret or route the site needs still goes in
  the root `wrangler.jsonc`.

- Plain http is sent to https by the Worker itself (`src/lib/https-redirect.ts`,
  called first in `worker.ts`): 301 for GET and HEAD, 308 for other methods,
  local addresses left on http for `wrangler dev`. Don't rely on Cloudflare's
  Always Use HTTPS or on checking in a browser: the HSTS header makes a
  browser that has been here upgrade on its own, while Googlebot got 200 on
  http and Search Console filled with http copies (#585). Check it with
  Search Console's live test of an http address, or `curl -sI http://…`.

- `/order` isn't a page: it is the address in every buyer's receipt, and
  `src/lib/order-door.ts` (called in `worker.ts` right after https) sends it on
  to `ORDER_PAGE`. Never make a page called `order`, never add a parameter to
  it without its test, and keep query strings out of the logs in both wrangler
  files, since the link holds the order's key (docs/DEPLOY.md, "The order
  door").

- A page address typed with capitals (`/PRICING`) goes to the lower-case
  one with a 308, in the Worker too (`src/lib/lowercase-redirect.ts`,
  website#349). Files, `/api`, `/_next` and the query keep their case, so a
  page or folder slug must be lower case.

- The preview build has no Buildbase sign-in values yet (#81): sign-in and
  cookie banner are off there and tests skip.
- Cloudflare Web Analytics is added by Cloudflare on the levuche.com zone,
  not by the site, so a grep finds no code for it. Its two hosts
  (`static.cloudflareinsights.com`, `cloudflareinsights.com`) are in the CSP,
  as in the app; removing them brings back a blocked `beacon.min.js` console
  error on every page (docs/DEPLOY.md section 11).
- No `media-src` in the CSP: outside video in markdown is blocked on
  levuche.com. Buildbase assets are images only, so find the video's real
  host before adding it (`nextjs`).
- Website is on ui `v0.27.0` (tag; app the same). To move
  it, run `npm install @levuche/ui@github:Levuche/ui#<tag or sha>` (with
  `--package-lock-only --ignore-scripts` to change only the lockfile):
  editing the tag in
  `package.json` and running `npm install` leaves the old commit in the
  lockfile. Dependabot's ui bumps have left packages out of the lockfile
  (#106: "Missing: ajv ... from lock file"), so move ui by hand instead.
- Security alerts on a package another package pins (terser via
  `@node-minify/terser`, `ws` via `@buildbase/sdk` > socket.io-client >
  engine.io-client, and miniflare) fail Dependabot's own run, since it
  can't raise a pinned version. Fix with an `overrides` entry in
  `package.json` and `npm install --package-lock-only --ignore-scripts`,
  then check `npm ci` still installs. `ws` runs only on a server: the
  browser build of engine.io-client uses the browser's own WebSocket.
  minimatch 11 sits nested under both `glob` and
  `@typescript-eslint/typescript-estree` (the root minimatch is 3.x for
  eslint), so a minimatch alert needs both nested overrides raised; a
  Dependabot minimatch PR whose `npm ci` says "Missing: ajv ... from lock
  file" is fixed this way and then closed (#171).
- Manual `cf:deploy` reads `.env.local`; prefer the Deploy workflow.
- The production deploy reads New Relic and Crisp from
  `PRODUCTION_NEW_RELIC_ACCOUNT_ID`, `_BROWSER_KEY`, `_APP_ID`, `_REGION`
  and `PRODUCTION_CRISP_WEBSITE_ID`, never the `NEW_RELIC_*` and
  `CRISP_WEBSITE_ID` the dev job reads: a variable missing from the
  `production` environment falls back to the repository one, so shared
  names would switch tools on in production with dev. They stay empty until
  the Cookies and Privacy pages name the tools (#126); the source-map key
  reaches the production build only once `PRODUCTION_NEW_RELIC_APP_ID` is
  set (docs/DEPLOY.md section 12).
- `/api/auth/session` must never be rate-limited.
- A `has` value in `next.config.ts` (the Markdown rewrites) is a regular
  expression Next.js matches against the whole header, so `MARKDOWN_ACCEPT`
  starts and ends with `.*`; without them, `text/markdown, text/html` gets
  HTML.
- Kit sets the focus ring (`--lv-focus`, navy on light, amber on dark, 3 px)
  and field edges (`--input`, `border-lv-line-strong`, 3:1 or better);
  don't set your own. Amber on white is 1.75:1, under the 3:1 a ring needs.
- Colours are kit's tokens v2.0 (kit 0.5.0), as in the app: the page is
  `bg-lv-canvas`, cards, menus, dialogs and the header are `bg-lv-surface`,
  tinted panels (code, callouts, a quiet aside) are `bg-lv-surface-2`, lines
  are `border-lv-line`, field edges `border-lv-line-strong`, a success fill
  `bg-lv-success-soft` and a danger outline `border-lv-danger/30`. A
  `Section tone="surface"` band is white on the canvas page. Don't use the
  v1 names (`lv-bg`, `lv-card`, `lv-border`, `lv-field-border`,
  `lv-success-bg`, `lv-danger-border`, `lv-shadow`): kit drops them (kit #39).
  Kit's `app.css` scale is for the app only, so the site keeps its own type.
- `tsconfig.json` targets ES2022, as the app does: ui ships TypeScript
  source with the regex `s` flag (ui v0.7), which fails `tsc` below ES2018.
  After changing the target, delete `tsconfig.tsbuildinfo` and `.next`, or
  the old error comes back from the cache.
- `globals.css` imports @levuche/ui's tokens before kit's theme: both set
  `--levuche-control`, and the last one wins. Since ui v0.7.0 they agree;
  keep kit last so the product theme wins if they drift.
- Buttons default to `min-h-control-md` (48 px, 52 on touch): controls
  stand 44 to 56 px.

- Prettier sorts classes with `prettier-plugin-tailwindcss`, which doesn't
  know kit's theme: kit's classes (`text-lv-*`, `bg-lv-*`, `text-title`,
  `text-lead`, `max-w-form`, `rounded-card`, `min-h-control-md` and the
  like) go first in the order written, then Tailwind's own in its order.
  `npm run format` fixes it; without the plugin, write them in that order.

- CI formats with the Prettier in the lockfile (3.10 now). An older
  Prettier lays some code out differently: a long union of string types
  (`type A =\n  | 'a'\n  | 'b'`) passed 3.8 and failed 3.10. Format with
  `npm run format` after `npm ci`, or derive such a type from a list
  (`(typeof LIST)[number]['id']`).

- The example pages' pictures (`public/examples/<category>-1..4.jpg`,
  1200x800, and `<category>-avatar.jpg`, 400x400) are flat illustrations
  drawn by `scripts/example-pictures/make.py` (Pillow, same output every
  run). Never swap in photos of real people or another site's images. To
  add a category, add its palette and a draw function there and run it;
  keep each picture under 80 KB (all 50 come to about 1.1 MB). The script
  also writes a WebP copy of each (the avatar's at 280x280), and
  `lighterPictures` in `src/lib/examples/cards.ts` draws those: about 440 KB for all 50, which
  took most of Lighthouse's image savings off the home page (17 Dec 2026).
  The JPEGs stay for anything that links them (the e2e stand-in showcases).
- The root layout preconnects to the Buildbase API (`anonymous`, since the
  SDK's tracking fetch sends no cookies), connect.facebook.net and
  www.googletagmanager.com, so the Meta pixel's PageView goes out sooner.
  Keep them if tags move; a new tag host that loads on every page earns one.

- **A row to swipe and the layout check** (ui 0.19.0, #279): a list
  section laid out to swipe (`itemLayout: 'carousel'`) shows part of the
  next item, cut off by its scroll box. `e2e/layout.ts` trims every text
  box to what its clipping parents let through before it looks for words
  on top of each other; without that, the cut-off card read as overlapping
  the next one. Gallery samples no longer take `columns`: give
  `itemLayout` with `perPhone`, `perTablet` and `perComputer`.

## When you learn something

Add it here in the same PR (see `levuche-skills`).
