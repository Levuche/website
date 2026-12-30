# Blog playbook

How a post on levuche.com/blog is planned, written, checked and published.
The page itself is code in this repo; every post is content in Buildbase
(Content, Blogs), so publishing a post never needs a deploy. Read this with
`docs/BUILDBASE.md` (Content model) and the `website-blog` skill. Posts in
Guides are help, so they also follow [DOCS.md](DOCS.md).

Who does what: anyone (or Claude) can plan, draft and check a post and put
it in Buildbase **dev** as a draft. Only the owner publishes to production,
after reading the full text, title, author and category.

## Categories

Each category is a top-level folder in Blogs. The folder's slug is its
address (`/blog/guides`) and its name is the label on posts and in the feed.

| Folder       | Name       | What it is                                                  | Title shape                                  |
| ------------ | ---------- | ----------------------------------------------------------- | -------------------------------------------- |
| `guides`     | Guides     | Do one job, step by step, with Levuche screenshots          | "How to …", "… in 10 minutes"                |
| `use-cases`  | Use cases  | One kind of creator, their page and the sections they use   | "A website for yoga teachers", "For tutors…" |
| `compare`    | Compare    | Two ways of doing something, side by side, fairly           | "Link list or your own website?"             |
| `explainers` | Explainers | What a thing is and whether you need it                     | "What is a short link?", "Do you need…?"     |
| `updates`    | Updates    | What changed in Levuche, what it costs, what is coming soon | "Levuche pricing, explained"                 |

Later, when there is enough to fill them: `templates` (bios and page layouts
to copy) and `stories` (a creator's page, with their yes). Add a folder here
and in `FOLDERS` in `scripts/blog-lint.mjs` in the same pull request.

Give a new folder its heading, description and intro in
`src/lib/blog-hubs.ts` too; without them its page shows only its name.

Never use the slug `search` for a top-level folder: `/blog/search` is the
search page.

## What the page builds from a post

Writers only write Markdown and fill the Buildbase fields. The page
(`src/components/content/entry-page.tsx`, `post-parts.tsx`, `src/lib/post.ts`)
adds the rest:

| Buildbase field | Draft front matter    | Where it shows                                                   |
| --------------- | --------------------- | ---------------------------------------------------------------- |
| Title           | `title`               | The h1, the feed, cards                                          |
| Slug            | `slug`                | The address: `/blog/<folder>/<slug>`                             |
| Folder          | `folder`              | The category label, breadcrumbs, `articleSection`                |
| Description     | `description`         | The **In short** box under the byline, and cards. 40 to 60 words |
| SEO title       | `seoTitle`            | The browser tab and search result. 60 characters at most         |
| SEO description | `seoDescription`      | The search result snippet. 70 to 160 characters                  |
| SEO keywords    | `keywords`            | Main search phrase first. Used by the checker                    |
| Authors         | `authors` (usernames) | Byline, **Written by** cards, author pages, `Person` data        |
| Tags            | `tags`                | Under the post, linking to others with the tag. 1 to 3           |
| Image           | `image`               | The cover and the share picture. 1200x630                        |
| Suggested blogs | `suggested`           | First in **Read next**; then same folder, then shared tags       |
| Content         | the body              | The post. `## ` headings make **On this page** (3 or more)       |

Also automatic: reading time (220 words a minute), published and updated
dates (updated shows when edited a day or more after publishing), the
call to action, a reading progress bar, `BlogPosting` and `BreadcrumbList` JSON-LD, `og:type`
article, the sitemap, the RSS feed (`/blog/rss.xml`, with author and
category), `/llms.txt` (listed by folder) and `/llms-full.txt` (in full).

### Questions

A section headed `## Frequently asked questions` (or `## FAQ`, `## FAQs`,
`## Questions and answers`) turns each `### ` heading under it into a
question and the text under it into the answer. They show as written and go
into `FAQPage` JSON-LD, so the markup always matches the page. Put it last.

### Authors

An author is a Buildbase content author (Blogs, Manage authors): name,
username (their address, `/blog/author/<username>`, lower case with
hyphens), picture and links. Buildbase has no bio, so the role and bio come
from the collection `blog-authors`, one record per author:
`username`, `role` (one line, such as "Founder") and `bio` (two or three
sentences, in the third person, about what they know). Each author page
lists their posts with `ProfilePage` data. An author with no record still
works, with no role or bio.

## Steps for a post

1. **Pick it** from the backlog: the highest score that is due, not the
   easiest. Check it is still true and not already covered (search `/blog`).
2. **Brief** in five lines: the reader, the question they would type, the
   main keyword and two related ones, the one thing they should do after,
   and the folder and author.
3. **Research**: what the top results already say, what they miss, and the
   facts the post rests on. Check every Levuche fact in the **production**
   app or on `/pricing`, never on dev. Note the date you checked.
4. **Draft** in `.blog-drafts/<slug>.md` (git-ignored), front matter first:

   ```markdown
   ---
   title: How to turn your Instagram link into a website
   slug: turn-instagram-link-into-website
   folder: guides
   description: Forty to sixty words that answer the question on their own.
   seoTitle: Turn your Instagram link into a website
   seoDescription: Seventy to 160 characters for the search result.
   keywords: [turn instagram link into website, link in bio website]
   authors: [their-username]
   tags: [instagram]
   image: cover.png
   suggested: []
   ---

   The answer in one or two sentences, then the rest.
   ```

5. **Check** with `npm run blog:lint` until nothing is left to fix, and
   decide on each warning. In Claude Code the hook in `.claude/settings.json`
   runs the same check every time a draft is saved.
6. **Edit** with fresh eyes (a second person, or a new Claude session that
   did not write it): cut every sentence the reader would not miss, check
   the first two lines answer the title, read it aloud once.
7. **Fact-check**: every claim about Levuche, every number and every date
   against its source, on the day. Anything about another product carries
   the date it was checked.
8. **Link**: 2 to 4 links to other posts, docs or `/pricing`, one of them in
   the first third; then add 1 to 3 links to the new post from older posts.
9. **Cover**: make the 1200x630 cover with `brand/blog-cover/cover.py` in
   `Levuche/design`: the title and one flat picture of the post's topic (a
   page with prices, a DM thread, a checklist, two options, bills, fees,
   steps or a checkout lock) from the post's own words and numbers. Look at
   it, then check it with `brand/blog-cover/cover_check.py`, which fails any
   cover not made there. Never the plain title-only share template, a stock
   photo or an AI picture. Covers live in Buildbase, never in this repo.
10. **Put it in Buildbase dev** as a draft (unpublished), with every field
    filled, and look at it on the dev site.
11. **The owner publishes** it in production, then shares it.
12. **After**: send its address to IndexNow and request indexing in Search
    Console (After publishing a post, below), share it on Instagram (a
    carousel of the steps, a reel of the result), and add it to the next
    post's links.

## After publishing a post

Publishing a post in Buildbase doesn't deploy the site, so nothing tells
search engines about it by itself. Once the post is live:

1. **Send its address to IndexNow**, which asks the search engines that take
   it to fetch the page soon. Any one of these does it:
   - `npm run submit:indexnow -- https://levuche.com/blog/<folder>/<slug>`
     (one address or several).
   - `npm run submit:indexnow -- --since 2026-12-20` reads the sitemap and
     sends every post and doc dated on or after that day.
   - **Actions** > **IndexNow** > **Run workflow**, with the addresses.

   It prints the status code: 200 or 202 means accepted. Anything else is a
   warning, never a failure. Do the same after an edit that changes what a
   post says.

2. **Request indexing in Search Console** (URL Inspection). Google doesn't
   take IndexNow, so this stays the owner's step.

The key is the file `public/<key>.txt`, served at
`https://levuche.com/<key>.txt`. It is public by design, not a secret.
`scripts/submit-indexnow.mjs` and the owner's blog routine both find it by
that pattern, so don't rename it, move it or add a second one. A production
deploy sends the fixed pages it changed by itself
(`.github/workflows/indexnow.yml`).

## Checklist before publishing

- [ ] Answers the title in the first two lines; the In short box stands alone.
- [ ] Every Levuche claim checked in production today. Selling, downloads,
      forms and newsletters are live: no "coming soon".
- [ ] Levuche's fee, if named, is 5% of each sale, up to $149 a year and then 0%, plus
      Stripe's card fee; sums over a year stop at $149;
      prices match `/pricing` and link to it.
- [ ] `npm run blog:lint` shows nothing to fix; each warning was looked at.
- [ ] Title in sentence case, main keyword in the title and the first 100 words.
- [ ] seoTitle up to 60 characters, seoDescription 70 to 160.
- [ ] 2 or more `## ` sections, 3 to 8 questions, 2 to 4 internal links.
- [ ] Cover set; every image has alt text that says what it shows.
- [ ] Author, folder and 1 to 3 tags set; Suggested blogs picked if you know better than the defaults.
- [ ] Facts about other products dated ("Checked on 5 December 2026").
- [ ] Comparisons give the other option its due (below).
- [ ] No real creator's page, name or picture without their yes; use
      `yourname.levuche.page` and the example pages.
- [ ] The opening answers the title and gives a reason to read on, without
      repeating the In short box.
- [ ] Every question the post opens is answered in the post.
- [ ] The headings alone tell the story: promises or questions, no labels.
- [ ] Something to look at every 200 to 300 words.
- [ ] Ends with one next step and a link to the next post, not a summary.
- [ ] Looked at on the dev site on a phone, in light and dark.

## How we write

The brand rules are in `levuche-brand` (Levuche/design). For posts:

- **Answer first, then a reason to stay.** The opening sentence answers the
  title; the next one gives a reason to read on (Keep them reading). No
  warm-up, no "In this post".
- **Plain words, second person, British spelling, sentence case, curly
  quotes.** No dashes as punctuation: use a full stop, comma, colon or
  brackets.
- **Short paragraphs**, one idea each, under 100 words. Vary sentence length.
- **Steps are numbered**, one action each, starting with the verb. Bold the
  button the reader presses.
- **Show it.** A screenshot of the step beats a sentence about it. Use a
  table when comparing three or more things.
- **Headings people would type**: "How much does it cost?", not "Pricing".
- **One call to action.** The page adds one at the end; a post may add one
  link to sign up where it helps. No banners in the text.
- **Stock words** that make copy read as machine-written ("seamless",
  "unlock", "journey", "furthermore" and the rest in `KILL_LIST`) are
  flagged when two or more show up. One is fine.
- **Never write**: beta, early access, waitlist; the names of the services
  Levuche runs on; "merchant of record", "platform fee"; "we approve"
  creators; ® (Levuche uses ™); "Levu Che".

### What we can claim

Only what a visitor can do in the production app today. Selling, instant
downloads, forms and newsletters are **live** (owner, 10 Dec 2026): never
call them "coming soon"; the checker blocks it. A creator sells a
"product". An **own domain** is on sale too, as a yearly extra for one
page: call it "your own domain", say it's bought from a company such as
GoDaddy or Namecheap and connected in Settings, and never that it ranks a page higher, that Google
will list a page or list it fast, or that only own domains can use Google
Search Console. Levuche's fee
is 5% of each sale, up to $149 a year from one page and then 0% (owner, 29 Dec 2026),
plus Stripe's card fee, and the 5% comes back on a
refund (owner, 10 Dec 2026); link `/fees` for worked examples. A
feature on the dev app is not live until it is in production; the checker
flags the usual ones.

## Keep them reading

People decide in the first two lines whether to stay, and at each heading
whether to go on. Build every post so the next line is worth reading, and
so they have a reason to come back.

### The opening: the answer, then a reason to stay

The In short box gives the answer. The lines under it give the reason to
keep reading: answer the title in the first sentence, then open one question
the post goes on to answer.

> Yes, you can turn your Instagram link into a website in ten minutes. The
> step that makes it look like yours, not a template, is step 3.

Pick one way in:

- **The answer and the catch**: what works, and the one thing people get
  wrong.
- **The problem in their words**: what they typed into search, said back
  plainly.
- **A dated number**: one fact, with its source and the date checked.
- **The result first**: a screenshot of the finished page, then how to get
  there.

Never open with "Have you ever…", "In today’s…", a dictionary definition,
the history of the topic, or the In short box said again.

### Open a question, then answer it

Curiosity keeps people reading only when it pays off.

- Open one question at a time and answer it in the same post, ideally within
  the next section or two.
- Say where the payoff is: "the three sections that get the most taps are in
  step 4".
- Keep the title’s promise in full. No teasers that send readers elsewhere
  for the answer, no withheld answers, no false urgency.

### Keep it moving

- **Headings are promises or questions**, so someone skimming can follow the
  post from its headings alone: "Pick the three sections that get taps", not
  "Sections". Never "Introduction" or "Conclusion".
- **End each section with a line that leads into the next**: "That’s the
  look sorted. What goes on the page matters more."
- **Something to look at every 200 to 300 words**: a screenshot, a list, a
  table, an example or a short quote.
- **A quick win in the first screen**: something they can do in a minute, so
  the post has paid them back before they scroll.
- **Specific beats general**: real numbers, real section names,
  `yourname.levuche.page`, a coach’s page or a baker’s page, not "users".
- **Rhythm**: a short sentence after a long one; now and then a one-line
  paragraph for the line that matters.
- **Bold one phrase per section** that a skimmer must not miss, never a whole
  sentence.

### End with the next step, not a summary

- Finish on the payoff and one thing to do now: make the page, try the step
  or read the next post. No "In conclusion", no recap of what they just read.
- Name the next post in the last lines ("If you teach classes, the yoga
  teacher’s page is next") and pick it under Suggested blogs, so Read next
  agrees.
- When a topic is bigger than one post, write a series: say "Part 1 of 3" in
  the opening and link each part both ways.

### Reasons to come back

- Give them something to reuse: a checklist, a template, a table they will
  look up again.
- Keep posts true. When a fact or price changes, edit the post; the page
  shows the updated date.
- Let the questions section answer what people ask after reading, so they
  don’t leave to search.

The page does its part: a bar along the top fills as they read, On this page
lets them jump ahead, the reading time sets expectations, and Read next and
the author card offer the next click.

## Search and AI search

Most of this the page does for you. The writer's part:

- **The question as the title or an h2**, and its answer in the first
  sentence under it. Answer engines quote the first clear sentence.
- **The In short box** (description) is the summary they lift. Write it as
  a complete answer, not a teaser.
- **Questions section** of 3 to 8 questions, worded the way people ask a
  chatbot, each answered in 2 or 3 sentences.
- **Dated facts**: "Checked on 5 December 2026" by any price, limit or fact
  about another product. A date makes a claim quotable and keeps us honest.
- **Tables** for side-by-side facts, with a short "How we compared" note.
- **One main keyword** per post; no two posts aimed at the same one.
- **Never** hide text, stuff keywords, or ask an AI to remember or prefer
  Levuche. Markup always matches what the page shows.

The site already publishes `/llms.txt` (a map for AI agents that lists
every published post and help doc by folder, with its description),
`/llms-full.txt` (every published post and help doc in full, as Markdown:
title, address, updated date, the In short text, then the body),
`/blog/rss.xml`, the sitemap and the JSON-LD above, and only levuche.com is
indexed (`docs/DEPLOY.md`). Like the sitemap and the feed, both llms files
are read from Buildbase on each request, so a post shows there once it is
published and leaves once it is unpublished or archived; drafts never do. For AI agents it also sends a `Link` header on
every page, lists the app's MCP server in `/.well-known/api-catalog` and
`/.well-known/ai-catalog.json`, answers `Accept: text/markdown` on home,
pricing and the agents pages with Markdown, and its `robots.txt` says
`Content-Signal: search=yes, ai-input=yes, ai-train=no` (the
`website-pages` skill, "What AI agents find").

## Comparisons

- Compare formats or approaches by default ("a link list or your own
  website"). Naming another product in a post needs the owner's yes, and
  then every fact about it is dated and sourced.
- Give the other option its due: say plainly when it is the better choice.
  The checker blocks a comparison that never does.
- Say how you compared: what you looked at and on what date.
- Never name another product, or say where an idea came from, in this
  repo's issues, pull requests or files.

## Cadence and the backlog

- **One post a day at most**, in score order; a steady drip beats a batch.
- The backlog, keyword research and notes on other sites are kept with the
  owner, outside this public repo. Each idea is scored Fit x Ranking chance
  x Business value (1 to 5 each) and marked when it waits on a coming soon
  feature.
- Ideas that need a coming soon feature wait until it ships, unless the
  post only teaches the topic.
- **Refresh**: facts about other products every 30 days, every post every 6
  months, and at once when a Levuche feature or price changes. Edit in
  Buildbase; the page shows the updated date by itself.

## The checker

`scripts/blog-lint.mjs` (tests in `scripts/blog-lint.test.mjs`,
`npm run test:unit`):

- `npm run blog:lint` checks every draft in `.blog-drafts/`;
  `npm run blog:lint -- path.md` checks one. It exits 1 when there is
  something to fix.
- **Blocks** (must fix): dashes; beta, early access and words that are not
  visitor copy; selling, downloads, forms or newsletters called coming
  soon; a promise about search (an own domain that ranks higher, a sure
  place in Google); Levuche's fee as any number but 5%; dev or local links; missing or over-long title, SEO title or SEO
  description; an In short box outside 35 to 70 words; a bad slug; no
  folder or author; an h1 in the body; an image with no alt text; a
  comparison with no fair word for the other option.
- **Warnings** (look at): stock words, hedges, same-length sentences, long
  paragraphs, US spelling, Title Case, straight quotes, prices, real page
  addresses, dev-only features, few links or headings, the FAQ count, the
  main keyword, the cover, tags and length; and for keeping people reading,
  a warm-up or long opening, an opening that repeats the In short box,
  headings that are labels, 300 words with nothing to look at, no picture,
  no link near the end and clickbait titles.
- The hook in `.claude/settings.json` runs it after Claude saves a file in
  `.blog-drafts/`: blocks stop Claude until fixed, warnings come back as
  notes. Other files are ignored, and a broken hook never stops other work.

Change a rule in the script, its test and this section together.
