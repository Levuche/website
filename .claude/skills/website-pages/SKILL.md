---
name: website-pages
description: levuche.com in the website repo - routes and page structure, Buildbase content slugs (home, FAQs, testimonials, blog, docs, legal), seed content, the contact form and captcha, marketing components and shadcn UI, pricing display, SEO (indexing only on levuche.com, metadata, share images, sitemap, JSON-LD), Lighthouse, and the website's traps. Use before changing any page, copy source, component, metadata or SEO on levuche.com.
---

# levuche.com pages

Start with README "Start here", then `docs/BUILDBASE.md`, `docs/DEPLOY.md`,
`docs/BRANCHES.md`, `docs/TESTING.md`. Launch checklist: issue #83.
Brand and look: `levuche-brand`, `levuche-design-system`. Sign-in and
prices: `levuche-sign-in-billing`.

## Routes (`src/app/`)

Home `page.tsx` (hero with `PhoneFrame` showing real `@levuche/ui` blocks,
steps, features, pricing card, testimonials, FAQ, Organization JSON-LD),
`pricing/`, `contact/`, `blog/` and `blog/[...path]` (+ search, RSS),
`docs/` and `docs/[...path]` (+ search), legal pages `(legal)/[slug]`,
`ui/` (component gallery, noindex, not linked), `dashboard/route.ts` (307 to
the app with `?ref=`), `robots.ts`, `sitemap.ts`,
`.well-known/security.txt`, `not-found.tsx`, `error.tsx`. APIs:
`api/auth/*`, `api/contact` (+ `challenge`), `api/csp-report`,
`api/webhooks/content`.

Pages wrap content in `SiteShell` (skip link to `#main-content`, header,
`<main>`, footer). One h1 per page.

The header has one action (`AuthButtons`): **Get started** signed out (it
opens Buildbase's hosted page, which also signs people in) and
**Dashboard** signed in. No separate Sign in or Sign out: the owner wants a
single button, and Sign out lives in the app's account menu (the sign-in
is shared, so it signs out of this site too).

Get started shows once per screen (owner's layout rules, 30 Nov 2026; see
`levuche-design-system`, "Screen layout"). The home page passes
`getStarted={false}` to `SiteShell`, so its header leaves the signed-out
button out because the hero's is right below; signed in, the header still
shows Dashboard. Home's only other Get started is in the pricing card. The
navy closing band ("Say I'll take it") was dropped for the same reason;
don't add a closing call to action back.

## Levuche is live, not a beta

The owner said on 30 Nov 2026: Levuche is a live product. Nothing on the
site says beta or early access, and there's no beta or waitlist sign-up,
beta login or beta terms. Don't add any, in copy, demos, examples or
Buildbase content. (Creators' own waitlist forms, a page feature, are
fine.) `e2e/site.spec.ts` fails if the home page links to a beta.

## Copy comes from Buildbase, not code

`src/lib/content.ts` reads Buildbase content with `BUILDBASE_API_TOKEN`
(content-reader role). Slugs are the contract:

| Where                      | Type                | Slug                                                                                                                 |
| -------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Home "Live in three steps" | Collection          | `home-steps`                                                                                                         |
| Home features              | Collection          | `home-features`                                                                                                      |
| Home testimonials          | Testimonials        | all published                                                                                                        |
| Home / pricing questions   | FAQ                 | `home-faq`, `pricing-faq`                                                                                            |
| Blog, docs                 | Blogs, Docs         | folder tree                                                                                                          |
| Legal pages at `/<slug>`   | Docs folder `legal` | terms, privacy, cookies, pack-terms, refunds, fees, creator-rules, copyright, security, subprocessors, accessibility |

- Without a token, seed content in `content/buildbase/` shows (placeholders
  in `[brackets]`); legal pages have no seed on purpose.
- Collections need a published version; records sort by `order`.
- Content edits need no deploy; the webhook clears the cache, otherwise
  about a minute.
- Failures log a warning and leave the section out; never crash a page.
- Legal text is never written in code; it's a reviewed Buildbase doc.
- Don't make a top-level blog or docs folder named `search`.
- Markdown is sanitised (`src/lib/markdown.ts`); external links open in a
  new tab.

## Contact form

`contact-form.tsx` → `/api/contact`: kit `refuseCrossSitePost`, rate limit
(`CONTACT_LIMITER` 5/min), kit `forwardForm` (name ≤200, email ≤320,
message ≤5000, honeypot `company`), Buildbase Built-in captcha solved via
`/api/contact/challenge`. Turn the console captcha on only after this code
is deployed in that environment.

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
- Cookie banner: Buildbase's `CookieBanner`, mounted by `saas-provider.tsx`
  only while `useConsentCategories()` has something to ask; coloured by the
  `.saas-os-ui` block in `globals.css`. Details in `google-analytics`.

## SEO

- Only `https://levuche.com` is indexable (`isIndexable` in
  `src/lib/site.ts`, mirrored in `next.config.ts` and
  `scripts/write-asset-headers.mjs`). Anything else gets noindex headers
  and meta, a disallow-all robots.txt, no sitemap, and a generated
  `public/_headers` (never commit it). Never build non-production with
  `NEXT_PUBLIC_SITE_URL=https://levuche.com`.
- `pageMetadata({ path, title, description })` for every page (Next doesn't
  deep-merge openGraph/twitter/alternates). Title `%s | Levuche`.
- Share images 1200×630 in `public/og/`, made by
  `python3 scripts/share-images/make.py`; re-run when a title or legal page
  changes. Tests check every page has one.
- Sitemap is dynamic (pages, legal, blog and docs).
- Checks: `npm run check:indexing -- <base> production|private`;
  Lighthouse on previews (performance, accessibility, SEO ≥ 0.9).

## Pitfalls

- The preview build has no Buildbase sign-in values yet (#81): sign-in and
  cookie banner are off there and tests skip.
- No `media-src` in the CSP: outside video in markdown is blocked on
  levuche.com. Buildbase assets are images only, so find the video's real
  host before adding it (`nextjs`).
- Website is on `@levuche/ui#v0.7.1`. To move it, run
  `npm install @levuche/ui@github:Levuche/ui#vX.Y.Z`: editing the tag in
  `package.json` and running `npm install` leaves the old commit in the
  lockfile. Dependabot's ui bumps have left packages out of the lockfile
  (#106: "Missing: ajv ... from lock file"), so move ui by hand instead.
- Manual `cf:deploy` reads `.env.local`; prefer the Deploy workflow.
- `/api/auth/session` must never be rate-limited.
- Kit sets the focus ring (`--lv-focus`, navy on light, amber on dark, 3 px)
  and field edges (`--input` = `--lv-field-border`, 3:1 or better); don't
  set your own. Amber on white is 1.75:1, under the 3:1 a ring needs.
- `tsconfig.json` targets ES2022, as the app does: ui ships TypeScript
  source with the regex `s` flag (ui v0.7), which fails `tsc` below ES2018.
  After changing the target, delete `tsconfig.tsbuildinfo` and `.next`, or
  the old error comes back from the cache.
- `globals.css` imports @levuche/ui's tokens before kit's theme: both set
  `--levuche-control`, and the last one wins. Since ui v0.7.0 they agree;
  keep kit last so the product theme wins if they drift.
- Buttons default to `min-h-control-md` (48 px, 52 on touch): controls
  stand 44 to 56 px.

## When you learn something

Add it here in the same PR (see `levuche-skills`).
