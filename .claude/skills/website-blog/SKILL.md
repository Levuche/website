---
name: website-blog
description: levuche.com blog posts - planning, writing, checking and publishing a post in Buildbase Blogs; categories and folders; the post page (In short, contents, questions, authors, Read next, JSON-LD); author pages and the blog-authors collection; the draft checker and its Claude Code hook; SEO and AI search for posts; comparisons; what a post may claim. Use before writing, editing or publishing a post, adding a category or author, or changing the blog's pages or checker.
---

# levuche.com blog

The playbook is `docs/BLOG.md`: read it first. This skill is what a
session needs on top of it. A how-to post in Guides is help too: it also
follows `docs/DOCS.md` and the `website-docs` skill (one home per fact,
screen names, pictures).

## Where things are

- Posts, folders, authors and tags: Buildbase, Content, Blogs. Posts never
  live in this repo.
- Drafts: `.blog-drafts/<slug>.md`, git-ignored. Front matter maps to the
  Buildbase fields (`docs/BLOG.md`, What the page builds).
- Post page: `src/app/blog/[...path]/page.tsx` renders
  `src/components/content/entry-page.tsx`; the post's parts (byline, In
  short, On this page, Written by, call to action, Read next) are in
  `src/components/content/post-parts.tsx`; questions, Read next and the
  updated date come from `src/lib/post.ts`.
- Post cards (`EntryList` in `src/components/content/entry-list.tsx`) on
  the blog index, folder pages and author pages show the cover (not the
  placehold.co stand-in, via `coverImage`), the post's tags and every
  credited author. Pass the page's `getTags('blogs')` and `getAuthors()`.
  Each card is one link, so tags and names on it are plain text. Read next
  (one column) has no cover.
- The blog's page and its folders: their heading, search title and
  description, intro and the "About these posts" words are in
  `src/lib/blog-hubs.ts`, not Buildbase. No counts, prices or other
  companies' names there, since they go out of date.
- Co-authors: a post may credit several authors in Buildbase; the byline
  and the cards name them all, in the post's order.
- Author pages: `src/app/blog/author/` (everyone with a published post) and
  `src/app/blog/author/[username]/` (their posts, `ProfilePage` data).
- Authors and reading time: `getAuthors`, `authorsOf`, `readingMinutes` in
  `src/lib/content.ts`. Role and bio come from the collection
  `blog-authors` (`username`, `role`, `bio`), matched by username.
- Feed: `src/app/blog/rss.xml/route.ts` (author as `dc:creator`, folder as
  `category`). Sitemap: author pages are listed once they have a post.
- For AI agents: `/llms.txt` lists every published post by folder (title,
  address, description) and `/llms-full.txt` gives each one in full
  (title, address, updated date, description, body). Both are read on each
  request with the same published and archived filter as the sitemap
  (`website-pages`, "What AI agents find"). So the description is what an
  agent sees first: another reason to write it as a complete answer.
- Checker: `scripts/blog-lint.mjs`, tests `scripts/blog-lint.test.mjs`,
  hook in `.claude/settings.json`.
- IndexNow: `scripts/submit-indexnow.mjs` (`npm run submit:indexnow`),
  tests `scripts/submit-indexnow.test.mjs`, workflow
  `.github/workflows/indexnow.yml`. Publishing a post never deploys, so
  the ping after a post is run by hand or by the owner's blog routine
  (`docs/BLOG.md`, After publishing a post). The workflow only sends the
  fixed pages a production deploy changed.
- Tests: `e2e/blog.spec.ts` against `e2e/stand-in/blog.json` (placeholders
  only, read when `E2E_STAND_IN=1` and there is no token). It holds two
  published posts, a draft and an archived post; the last two must never
  show on a page, in the feed or in either llms file.

## How to do a post

1. Follow the steps in `docs/BLOG.md`. Write the draft file, then
   `npm run blog:lint -- .blog-drafts/<slug>.md`. In a session opened in
   this repo the hook runs it on every save: fix every block before going
   on; answer each warning by fixing it or keeping it on purpose.
2. Shape it to keep people reading (`docs/BLOG.md`, Keep them reading):
   the answer, then a reason to stay; one open question, answered in the
   post; headings as promises or questions; something to look at every 200
   to 300 words; an ending that names the next post. Never clickbait.
3. Check each Levuche claim in the production app or on `/pricing`. The dev
   app has features production hides; never claim those.
4. Put it in Buildbase **dev** with the Buildbase MCP tools (console_write),
   unpublished, every field filled: SEO title, SEO description, keywords,
   folder, authors, tags. Say the organisation and environment back first.
5. Stop there. Publishing to production is the owner's, after they have
   read the full text, title, author and category.

## Traps

- The SEO title must not end in ` | Levuche`: the site's title template adds
  it, so it showed twice on 10 posts until fixed (Dec 2026).
- Suggested blogs only read back once their target posts are published.
  Ids saved on drafts are kept and appear on publish; don't send them again.
- Covers can go through the Buildbase MCP: `POST /api/assets/uploads`
  (name, size, `contentType`, `public: true`), PUT the bytes to the signed
  URL with exactly the headers it returns, then
  `POST /api/assets/uploads/<uploadId>/complete` (a 409 "being finalized"
  means try again). Set it with `PATCH /api/blogs/<id>` and
  `{"assetFile": "<assetId>"}`: the field `image` is refused. The size you
  declare must match the file exactly, so upload from a copy that won't
  change; files in a synced folder can grow after writing and the PUT
  then fails with 403. A post left with the placehold.co stand-in shows
  `/og/blog.png` instead.
- `description` is the In short box, not the search snippet: write a
  complete 40 to 60 word answer. The snippet is `seo.description`, and the
  page falls back to `description` when it is empty, which is too long for
  a search result.
- The questions need the exact heading (`## Frequently asked questions`,
  `## FAQ`, `## FAQs` or `## Questions and answers`) with `### ` questions
  under it, or there is no `FAQPage` data.
- On this page shows only with 3 or more `## ` headings; `###` headings
  nest under them. It is open from `lg` and folded below (website#357):
  `Contents` draws both, a plain nav and a `<details>`, and CSS shows one.
  Don't set `open` from a script or a media query in React: the server
  can't know the width, so it would mismatch or jump.
- The breadcrumb trail (`Breadcrumbs`) ends with the page itself
  (`current`), not a link, with `aria-current="page"`; the `/` separators
  are `aria-hidden`. Posts, docs, folders and author pages pass it.
- Under a post, `WrittenBy` is one "Written by" region for all its
  authors (two authors used to make two regions with the same name).
- Tables: `.lv-prose` sets `overflow-wrap: anywhere`, which let a wide
  table squeeze a column until "Tool" broke letter by letter (Dec 2026).
  Cells now use `overflow-wrap: break-word` and a `min-width`, so a wide
  table scrolls sideways on a phone instead. Keep both if you restyle
  prose, and keep `e2e/blog.spec.ts`'s "a table keeps its words whole".
- An author needs a username of lower-case letters, digits, `-` or `_`, or
  they are left out (no author page, no byline link).
- The reading progress bar is CSS only (`.lv-reading-progress` in
  `src/app/globals.css`, a scroll-driven animation). Keep it script-free;
  browsers without scroll timelines just don't show it.
- Folder names show as category labels: name them as in `docs/BLOG.md`.
- The sample post in the dev environment sits in archived folders and must
  never be published: it calls Levuche a beta.
- The repo is public: no backlog, keyword research or notes on other
  products here. Never name another product, or say where an idea came
  from, in issues, pull requests or files.
- Covers are made with `brand/blog-cover/cover.py` in `Levuche/design`, a
  picture of the post's topic, and must pass `brand/blog-cover/cover_check.py`
  before the post is published; then uploaded to Buildbase, never committed.
  The plain title-only share template (`brand/social/template`) is not a
  post cover (owner, 21 Dec 2026: covers must be related to the topic,
  beautiful and not AI-looking).
- The hook only fires in Claude Code sessions whose project is this repo;
  if it doesn't, open `/hooks` once or restart. Pipe-test it with
  `echo '{"tool_name":"Edit","tool_input":{"file_path":".blog-drafts/x.md"}}' | node scripts/blog-lint.mjs --hook`.
- The IndexNow key is the one file `public/<key>.txt` whose only content
  is its own name. It is public by design. The script here and the owner's
  blog routine find it by that pattern: never rename or move it, add a
  second file that fits, or copy the key into code. To change the key,
  replace the file.
- Change a checker rule, its test and the list in `docs/BLOG.md` together.
