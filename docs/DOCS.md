# Docs style guide

How help on levuche.com is written, checked and kept true. It covers every
page someone reads for help: the guides under `/docs/guides`, the written
parts of each `/components/<id>` page and the how-to posts in Blog > Guides.
Read it before you write or change any of them. The blog's own rules
(titles, In short, SEO, the draft checker) are in [BLOG.md](BLOG.md); this
file adds what is the same for all help.

Parent issue: #217. Session notes: the `website-docs` skill.

## One home for every fact

Each fact is written once. Everywhere else links to it.

| What it's about                              | Its one home                                                        | Written in                       |
| -------------------------------------------- | ------------------------------------------------------------------- | -------------------------------- |
| Using a screen of the app (steps, buttons)   | An app help guide, `Levuche/app` `docs/help/<slug>.md`              | The app repo, never in Buildbase |
| One section (Links, Video, Shop …)           | Its page, `/components/<id>`, and its help, `/docs/components/<id>` | Code, plus one Buildbase doc     |
| A goal someone searches for ("sell a guide") | A how-to post in Blog > Guides                                      | Buildbase Blogs (`BLOG.md`)      |
| What Levuche is, what it costs               | The home page and `/pricing`                                        | Buildbase copy (`BUILDBASE.md`)  |
| Agents, tools and developer files            | `/agents`, `/agents/tools`, `/components.json`, `/llms.txt`         | Code                             |

- **Guides are copied, not written.** The app's guides are copied into
  Buildbase Docs (`guides` folder, tagged `synced`) on every app deploy
  (Levuche/app#469). Change a guide in the app, in the same pull request
  as the screen it describes. Never edit a synced doc in the console: the
  next copy overwrites it.
- **A component page's facts come from code.** Settings, choices, limits,
  defaults, goals, privacy, accessibility, related sections and the agent
  schema are generated from `@levuche/ui` and the gallery files. Buildbase
  holds only the written parts (below). Never type a setting into a list
  there.
- **A post links, it doesn't retell.** A how-to's steps link the guide
  and the component page for the details. If a post would only retell one
  guide, don't write it.
- **Four kinds of page, never mixed.** The first guides (`sites`,
  `editing`, `publishing`) are the tutorial. Other guides and the Blog
  Guides are how-tos. The settings tables are reference. "What it's for"
  is explanation. A how-to doesn't stop to explain; a reference table
  doesn't give steps.

## Voice

The brand voice (`levuche-brand`) holds everywhere. For help in particular:

- Second person, plain and short: "Choose **Publish**. Your page is live at
  once." One idea per sentence; most sentences under 20 words.
- Sentence case for every heading. British spelling (colour, centre,
  licence). Contractions are fine.
- Say what the reader does and what they then see, in that order. Lead with
  the goal: "To hide a section on phones, …".
- **Choose** for buttons and links, **pick** for a choice in a list,
  **type** for a field, **turn on** and **turn off** for switches. Not
  "click", "tap", "hit", "toggle" or "simply".
- Say what visitors see. A player (video, music, TikTok, Instagram) shows
  its cover with a play button on the live page and plays right there once
  a visitor presses it; a calendar, tickets and a booking page show as a
  link out there and appear inside the page only in the editor. Each one's
  doc says so in its first lines.
- No promises: never "coming soon", "soon" or "will". Describe what a
  creator can use today in production. A setting that is only on dev
  waits until it ships.
- No made-up numbers or claims. Every limit and price is checked in the
  app or in code first.

## The editor's names

Write each screen label exactly as the screen shows it, in **bold**:
**Add a section**, **Colours**, **Corners**, **Line up**, **Hide on**,
**Questions and answers**, **Make the page**. Check the label in the app
(or in `blockPanel()` and the look settings in `@levuche/ui`) before you
write it. Bold is only for labels on screen; the docs check (#213) fails a
component doc whose bold words aren't a setting, choice or section label.

Tabs and screens are named as their headings: the **Page** tab, the
**Brand** tab, **Settings**, **Make a page**. Menus are a path with "then":
"Choose your name at the top right, then **Make another page**."

## Front matter

Every doc in Buildbase starts with a front matter block. The site reads it
and takes it off before drawing the page (#204).

```yaml
---
order: 2
kind: how-to
reviewed: 2026-12-06
owner: docs
components: [links, video]
appVersion: 3f2c9a1
---
```

| Line         | What it is                                                                          | Needed on               |
| ------------ | ----------------------------------------------------------------------------------- | ----------------------- |
| `order`      | Place in its folder: 1, 2, 3 … Folder pages, the docs nav and previous/next use it. | Every doc in a folder   |
| `kind`       | `tutorial`, `how-to`, `reference` or `explanation`                                  | Every doc               |
| `reviewed`   | The day someone last checked every fact against the app (YYYY-MM-DD)                | Every doc               |
| `owner`      | Who keeps it true: a team name, never a person's email                              | Every doc               |
| `components` | The section ids it covers, as in `/components/<id>`                                 | Component docs, how-tos |
| `appVersion` | The short commit of app `main` it was checked against (the app has no version tags) | Every doc               |

Synced guides get their front matter from the copy job; don't add it in the
app's `docs/help/*.md`. Blog posts keep their own fields (`BLOG.md`) and add
`components` as tags, so each component page lists the post.

## Page shapes

### A guide (app `docs/help/<slug>.md`)

- `#` the guide's title, then one or two sentences on what it covers.
- One `##` per job, named as the job: "Make your first page", "Change your
  page's address".
- Numbered steps, one action each. A step that leads to a new screen says
  what the reader then sees.
- A picture after the step it shows (below), not before.
- `## If something goes wrong` last, when there is something to say: the
  problem as the reader would put it, then the fix.

### A component doc (Buildbase `components/<id>`)

It's read live at `/docs/components/<id>` (an edit shows once it's
published), and the section's page links to it as "How to set up <name>";
the doc links back to the section's page. Section pages are built ahead and
can't read Buildbase, so the help has its own page (#211).

Only the parts code can't make, under these headings, in this order:

1. `## Customise it`: combinations that work, beyond the tip the page
   already shows.
2. `## On phones, tablets and computers`: how it lays out at each size.
3. `## If something goes wrong`: common problems and their fixes.
4. `## Questions`: 3 to 6 questions people search for, each a `###` with a
   short answer. They become FAQ data on the help page.

Everything else on `/components/<id>` (summary, preview, looks, settings,
privacy, accessibility, related sections, agent schema) is generated. Don't
write it again.

### A how-to post (Blog > Guides)

`BLOG.md` holds. On top: the goal in the title ("How to …"), what the
reader needs first, then steps that link the guide or component page for
each part instead of copying them, and a picture of the finished result.

## Pictures

Real screens only, never mock-ups or stock pictures.

- **App guides**: taken by `e2e/help-pictures.spec.ts` in the app at
  1280 × 800, light, against stand-in data (no real person's details). On a
  `docs/` branch, CI puts them on the branch `guide-pictures/<branch>` to
  copy into `public/guide-pictures/` (app skill `app-editor-dashboard`).
- **Show where to look.** Ring the one button, field or card the step
  names in the brand colour, with the step's number in a badge when the
  guide's steps refer to it (the spec's `mark()` helper). One ring per
  picture. Don't ring the whole screen.
- **Component docs and posts**: a picture of a live page or the editor,
  uploaded as a Buildbase asset (images only). Covers and diagrams may be
  made with Imejis; keep them in the brand (`levuche-brand`), with no text
  that the page doesn't also say.
- **Alt text says what the picture shows**, in a sentence: "The Make a
  page screen, with the first example card ringed." Not "screenshot" or
  "image of". Every picture has it; the docs check (#213) fails one
  without.
- Cover or crop anything personal: names, emails, addresses, payout
  details. Stand-in pages use made-up names.

## Links

- Link the one home, never copy from it: a guide as
  `/docs/guides/<slug>` (or `other-guide.md` inside the app's guides), a
  section as `/components/<id>`.
- Link words say where they go: "the **Brand** guide", not "here".
- Internal links are checked; one that 404s fails the docs check (#213).

## Who reviews

- Anyone, Claude included, may write a doc and put it in Buildbase
  **development** as a draft, or open the app pull request for a guide.
- Before it's published, check every answer in the app itself, then the
  page at 320 px wide and on a computer.
- **The owner reads and publishes** every new doc and post in production.
  App guides go live with the app release that carries them.
- A doc changes in the same pull request as the screen or section it
  describes. A pull request that changes a screen and leaves its guide
  out of date isn't done.

## The 6-month review

- Every doc's `reviewed` date is checked by the docs check (#213). A doc
  older than 6 months is listed as a warning, and a person rechecks every
  fact in the app, then sets `reviewed` to that day and `appVersion` to the
  app `main` commit they checked.
- "Was this helpful?" answers (#214) and searches with no result are read
  once a month. A page with many "No" answers is reviewed first.
- A section or screen that's removed takes its doc with it, in the same
  pull request, with a redirect to the nearest page that still exists.
