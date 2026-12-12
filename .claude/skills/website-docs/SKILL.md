---
name: website-docs
description: Writing and checking help on levuche.com - the app guides copied into Buildbase Docs, the written parts of each /components/<id> page and how-to posts; the one-home rule, voice, editor names, front matter (order, kind, reviewed, owner, components, appVersion), page shapes, screenshots with the pressed part ringed, alt text, who reviews and the 6-month review. Use before writing or changing any doc, guide picture or how-to post, or the docs pages' code.
---

# levuche.com docs

The rules are `docs/DOCS.md`: read it first. This skill is what a session
needs on top of it. Plan and issues: parent #217.

## Where each part lives

- App guides: `Levuche/app` `docs/help/<slug>.md`, read by
  `src/lib/help.ts` there and shown on the app's Help screen. Copied into
  Buildbase Docs, folder `guides`, tag `synced` (app#469). Never edit a
  synced doc in the console. A guide's description is its first
  paragraph, so the docs page drops a body that opens with the same words
  (`src/lib/repeated-lead.ts`, website#526); keep that when changing the
  docs page.
- Component docs: Buildbase Docs, folder `components`, one doc per
  offered section, slug = the section id. Only the four written parts
  (`DOCS.md`, Page shapes). Shown live at `/docs/components/<id>`
  (`src/lib/section-help.ts`); the section page links to it and it links
  back. Until a doc is published, `/docs/components/<id>` for a known
  section sends to `/docs/guides/editing` (`SECTION_HELP_FALLBACK`,
  website#505) rather than a 404; still publish them all before a
  website release, since the fallback only says how to add a section.
- Live pages run no scripts: before writing what a setting does, check
  the block in `@levuche/ui` for what a page with no script shows (a
  player or map is a cover and a link; an editable message box never
  shows; a map's style never applies). Say that plainly in the doc.
- How-to posts: Buildbase Blogs, folder `guides` (`BLOG.md`,
  `website-blog`).
- Docs home words: collection `docs-home`; feedback: collection
  `docs-feedback` and its form (`docs/BUILDBASE.md`, Docs set-up).

## Screenshots for guides

- Never mock a screen. App guide pictures come from
  `e2e/help-pictures.spec.ts` in the app (1280 × 800, stand-in data).
- A Claude Duet cloud session can't install Playwright's browser or
  download CI artifacts. Push the guide on an app `docs/` branch; the CI
  job **Guide pictures branch** pushes the pictures to
  `guide-pictures/<branch>`. Fetch that branch and copy only the names the
  guide uses into `public/guide-pictures/` (app skill
  `app-editor-dashboard`).
- Ring the part a step names with the spec's `mark(page, selector,
badge)`; one ring per picture, badge = the step number.
- Alt text describes what the picture shows, in a sentence.

## Checking before you hand over

- Every label is checked in the app (or `blockPanel()` in `@levuche/ui`)
  and written in **bold** exactly as shown.
- No "coming soon"; nothing only on dev.
- Front matter has `kind`, `reviewed`, `owner`, `appVersion` (the short
  app `main` commit, since the app has no version tags), plus `order` in a
  folder and `components` where it covers sections.
- Read it at 320 px and on a computer. The owner publishes in production.

## When you learn something

Add it here (or to `DOCS.md` if it's a rule for people too), in the same
pull request.
