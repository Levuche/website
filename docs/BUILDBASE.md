# Buildbase

levuche.com runs on Buildbase (`@buildbase/sdk`) for sign-in, buying the
add-on, the contact form and every piece of editable copy. The site builds
and runs with none of it configured: each feature switches itself off
until its settings are in `.env.local` (or the host's secrets).

Use two environments: **development** for local work and previews, and
**production** (no environment key) for levuche.com. Each has its own
users, sign-in client and content, so set everything below up in
development first, check it on `npm run dev`, then repeat it in production.

## Settings

| Variable                             | Where it comes from                                                                                            |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_BUILDBASE_ORG_ID`       | Console, Settings: the Levuche org id (24 hex characters)                                                      |
| `NEXT_PUBLIC_BUILDBASE_ENVIRONMENT`  | The development environment's key. Empty in production                                                         |
| `NEXT_PUBLIC_AFFILIATE_PROGRAM_ID`   | The environment's affiliate program: `/affiliates` reads its terms                                             |
| `NEXT_PUBLIC_BUILDBASE_CLIENT_ID`    | The environment's sign-in client                                                                               |
| `NEXT_PUBLIC_BUILDBASE_REDIRECT_URL` | A redirect URL registered on that client: `http://localhost:3000` locally, `https://levuche.com` in production |
| `NEXT_PUBLIC_BUILDBASE_ANALYTICS`    | `on` to turn on Buildbase web analytics. Off by default                                                        |
| `NEXT_PUBLIC_APP_URL`                | The dashboard: `https://app-dev.levuche.com` for dev, `https://app.levuche.com` (the default) in production    |
| `BUILDBASE_CLIENT_SECRET` (secret)   | The sign-in client's secret                                                                                    |
| `BUILDBASE_API_TOKEN` (secret)       | The environment's one org API key, shared by every Levuche Worker (docs/DEPLOY.md), `<orgId>:<secret>`         |
| `BUILDBASE_WEBHOOK_SECRET` (secret)  | The signing secret of the content webhook below                                                                |
| `BUILDBASE_CONTACT_FORM_ID`          | The Contact form's public id                                                                                   |
| `BUILDBASE_DOCS_FEEDBACK_FORM_ID`    | The Docs feedback form's public id                                                                             |

Secrets go in `.env.local` (git ignores it) and, for Cloudflare, in
`wrangler secret put NAME`. Never in `wrangler.jsonc`, `.env.example` or a
commit.

## What each feature needs

- **Get started** (header and home): org id, client id,
  redirect URL and client secret. The routes are `/api/auth/token`,
  `/api/auth/session` and `/api/auth/signout`; the session lives in an
  httpOnly cookie. It opens Buildbase's hosted page, where new creators
  sign up and others sign in, and comes back to `/dashboard`, which sends them on to the app at
  `NEXT_PUBLIC_APP_URL`. Signed in, the header shows **Dashboard**.
  The sign-in is shared with the app: see
  [Shared sign-in with the app](#shared-sign-in-with-the-app).
- **Affiliate links** (`?ref=`): org id. See
  [Affiliate links](#affiliate-links).
- **Contact form** (`/contact`): org id and `BUILDBASE_CONTACT_FORM_ID`. Make
  a public form named Contact with the fields in
  `content/buildbase/forms/contact.json` (`name`, `email`, `message`).
  Spam protection: in **Forms > Spam protection** choose the **Built-in
  check** (a short calculation in the visitor's browser, no third-party
  script or cookie; the Managed and provider widgets don't render on
  levuche.com). Then on the form's **Protect** dialog turn on **Require a
  captcha**, set a link limit (3 is plenty for a contact message), turn on
  **Block throwaway email addresses**, and keep **Hold for review**. The site
  solves the check through `/api/contact/challenge` and sends the answer with
  the message. Turn the captcha on only once this code is deployed in that
  environment, or the form refuses every message.
- **Docs feedback** ("Was this page helpful?" at the foot of every doc and
  section page): org id and `BUILDBASE_DOCS_FEEDBACK_FORM_ID`. A public form
  named Docs feedback with the fields `page` (text, required), `helpful`
  (true or false, required) and `note` (text). No captcha: the route
  `/api/docs-feedback` only takes posts from this site, at most 10 a minute
  from one address, and drops the hidden `company` field bots fill. Answers
  show under the form's records. Without the id the form says answers
  aren't open yet.
- **Content**: `BUILDBASE_API_TOKEN`. Edits show within about a minute;
  with the webhook they show on the next request.
- **Content webhook**: register `https://levuche.com/api/webhooks/content`
  under Settings, Webhooks, subscribed to the content events, and set
  `BUILDBASE_WEBHOOK_SECRET`. On Cloudflare each worker instance keeps its
  own cache, so an edit can take up to a minute to reach every visitor.

## Shared sign-in with the app

The website and the Levuche app share one sign-in. `/api/auth/token` sets
the session cookie with `Domain=levuche.com` (`src/lib/session-cookie.ts`),
so it reaches levuche.com, app.levuche.com and every other host under it:
sign in on either and the other shows you signed in; sign out in the app's
account menu and both sign out (the header here has no Sign out: one action,
Get started or Dashboard). The
sign-out route also ends the session at Buildbase, so a copy of the cookie
stops working too. `/api/auth/session` drops the per-host cookie this site
set before the cookie was shared, and reads the shared one if both arrive. On any other host (localhost, a preview link) the cookie
stays on that host, as before. Creators' storefronts are on levuche.page
and their own domains, so they never receive it.

For the app to read the same sign-in it must:

- read and write the same cookie, with the helpers from `@levuche/kit/server`
  (v0.2.0 or later) that the website uses: `sessionCookieName()`,
  `sessionCookieOptions()` and `expireHostOnlySessionCookie()`. That gives
  `bb-session-id` in production, `bb-session-id-<environment key>` in
  development, httpOnly, `Path=/`, `SameSite=Lax`, `Domain=levuche.com`;
- use the same Buildbase org and environment as the website (production
  with production, development with development);
- have its own sign-in client with its own redirect URLs
  (`https://app.levuche.com`, `https://app-dev.levuche.com`). Buildbase's
  docs don't say whether a session started through one client is accepted
  by another in the same environment, so check it once both are live: sign
  in on the website, open the app, and it should show you signed in.

## Affiliate links

A link with `?ref=<code>` (any page) is turned into a signed referral by
Buildbase's `captureReferral()` (`src/lib/referral.ts`) and kept in this
browser for the program's window; the Buy button sends it with checkout.
Buildbase keeps it in local storage, which only the site that wrote it can
read, so the app cannot see the website's copy. Links into the app carry
the code along instead: **Dashboard** and **Get started** add
`?ref=<code>`, and `/dashboard` passes it on to the app, which must call
`captureReferral()` on landing too. The parameter, the code check and the
environment id come from `@levuche/kit` (`withReferral()`,
`forwardReferral()`, `buildbaseEnvironmentId()`), which the app uses too.

Nothing is kept until affiliate programs are turned on in the console
(**Billing > Selling > Settings > Affiliates**): an unknown code keeps
nothing. A referral is marketing storage, so before turning programs on,
list `bb_referral:<org id>` on the **Cookies** page. The banner shows its
**Marketing** switch only once an ad pixel is attached (below), so check that
it asks about marketing before affiliates go live.

## Web analytics, goals and the cookie banner

Controlled by `NEXT_PUBLIC_BUILDBASE_ANALYTICS=on`. The dev site and preview
builds always set it (in `deploy.yml` and `preview.yml`); production reads the
GitHub variable `BUILDBASE_ANALYTICS` and stays off until it is `on`. It needs
sign-in set up too, since it runs inside the Buildbase provider. To turn it on
for an environment:

1. Console, **Settings > Analytics**: under **Domains**, **Track**
   `levuche.com` and `app.levuche.com` in production, and `dev.levuche.com`
   and `app-dev.levuche.com` in development, then turn on **Only listed
   domains**. The visitor and consent cookies (`bb_vid`, `bb_sid`,
   `bb_consent`) are written for all of levuche.com, so someone who moves
   from the website to the app is one visitor with one cookie answer.
2. Update the **Cookies** and **Privacy** docs in the `legal` folder (below),
   in the same environment, so they don't say there is no analytics.
3. Set the variable to `on` and deploy. Check visits arrive as Buildbase's
   _Verify and troubleshoot_ page describes.

With it on, the site shows Buildbase's `CookieBanner` (with a link to
`/privacy`) and a **Cookie settings** button in the footer that opens it
again. The banner is Buildbase's component in our look: a small card at the
bottom of the window with Accept all and Reject all alike, styled in
`src/app/globals.css` ("Cookie banner") and rendered by
`src/components/cookie-banner.tsx`. Before an answer, the default for the visitor's region applies (set
on the sign-in client's **Consent** block in the console): in the EEA, the UK
and Switzerland a visit is counted without an ID or cookie until they say yes.
Saying no deletes `bb_vid` and `bb_sid`.

A browser that sends Global Privacy Control is answered with Reject all
(`src/lib/privacy-signal.ts`), unless the visitor has already answered: no ad
or analytics cookies, and no banner. **Cookie settings** still turns them on.
The app shares the `bb_consent` cookie, so the no goes with them, but the app
doesn't look at the signal itself.

The cookies to list on the Cookies page:

| Cookie       | What it does                       | How long            |
| ------------ | ---------------------------------- | ------------------- |
| `bb_vid`     | A random visitor ID                | 395 days            |
| `bb_sid`     | A random visit ID                  | 30 minutes, renewed |
| `bb_consent` | The visitor's answer to the banner | 395 days            |

Goals (`src/lib/goals.ts`), sent only while analytics is on:

| Goal              | When                                               |
| ----------------- | -------------------------------------------------- |
| `get_started`     | A Get started button is pressed                    |
| `pricing_view`    | The pricing page opens                             |
| `buy_add_on`      | A Buy button for the add-on is pressed             |
| `contact_sent`    | The contact form sends a message                   |
| `buildbase_badge` | The footer's Built with BuildBase badge is pressed |
| `tool_used`       | The first number is typed in a free tool           |
| `tool_copied`     | A free tool's answer is copied                     |

Sign-up, login, checkout and payment are counted by Buildbase itself.

A sent contact message also fires the tracking event `lead`
(`src/hooks/use-send-contact-message.ts`), which Tracking & tags passes to
the attached ad tags, for example as Lead to the Meta pixel, only after a yes
to marketing cookies.

## Ad pixels and other tags

The site loads whatever tags are attached to its sign-in client in the
console, through the provider's `tracking` option. Nothing is set in code or
in environment variables. To add one, for example GA4, Google Ads or the
Meta pixel:

1. Console, **Settings > Tracking & tags**: add the tag with its ID. For
   Google Ads, fill in the conversion labels for sign-up and purchase.
2. **User management > Access > Authentication > Settings**, **Edit** on the
   website's client, **Tracking & tags**: attach it. While you are there, set
   the **Consent** default (denied in the EEA, the UK and Switzerland,
   granted elsewhere is Buildbase's suggestion; the choice is ours).
3. Attach the same ad tags (Google's and the Meta pixel) to the app's client
   too, so a visitor who clicks an ad on levuche.com and signs up in the app
   is one conversion. On the Meta Pixel row, turn on **Server-side
   conversions** with the Conversions API token, so Buildbase also sends
   purchases from its servers (Levuche/app, docs/DEPLOY.md "Meta ads"). Since
   `@buildbase/sdk` 1.19 a new sign-up on this site is sent that way too,
   under the browser's event id, so Meta counts it once.
4. Update the **Cookies** and **Privacy** docs: name each vendor, and list
   `bb_attr` (ad click IDs and campaign tags, 90 days, kept only after a yes
   to marketing). **Settings > Tracking & tags** writes the vendor paragraph
   for the Privacy doc.
5. On dev.levuche.com, check the tag loads as Buildbase's _Verify and
   troubleshoot_ page describes, and that the browser console reports no
   refused host. The policy there is report-only, so a missing host shows
   without breaking the page; add it in `next.config.ts` before production,
   where the policy is enforced.

The cookie banner asks only about what is on the page: **Analytics** while
web analytics is on or an analytics tag is attached, and **Marketing** once an
ad pixel is. Google's tags load straight away with cookies off; every other
tag waits for a yes. Until a yes, and after a no, the SDK asks Google's tag to
put the visitor's numbers in our own links instead (`url_passthrough`, seen as
`?_gl=`), and has no setting for it, so `src/lib/tag-links.ts` leaves that ask
out. Look at it again when the SDK changes. With nothing attached and analytics off, there is no
banner and no **Cookie settings** link.

The Content-Security-Policy (`next.config.ts`) takes the tags' script hosts
from the SDK (`TAG_SCRIPT_ORIGINS`), plus the reporting hosts Buildbase lists
for Google and Meta (`www.facebook.com` in `connect-src`; images go anywhere
over https).

## Content model

The slugs are the contract between the console and the code
(`src/lib/content.ts`). A part with nothing in Buildbase is left out of the
page. Seed text from the design boards is in `content/buildbase/`; the home
and pricing pages show it only while `BUILDBASE_API_TOKEN` is unset, so a
preview before setup still matches the boards.

| Where on the site                  | Buildbase      | Slug or path                                 |
| ---------------------------------- | -------------- | -------------------------------------------- |
| `/blog`, `/blog/<folder>/<slug>`   | Content, Blogs | each post's folder and slug                  |
| `/docs`, `/docs/<folder>/<slug>`   | Content, Docs  | each page's folder and slug                  |
| Home, the three steps by the price | Collection     | `home-steps`                                 |
| Home, under the sections to press  | Collection     | `home-features`                              |
| Home, Know what happens            | Collection     | `home-news`, below                           |
| Home, What creators say            | Testimonials   | all published                                |
| Home, Questions                    | FAQ collection | `home-faq`                                   |
| Pricing, Questions                 | FAQ collection | `pricing-faq`                                |
| Blog author role and bio           | Collection     | `blog-authors`                               |
| Legal and trust pages              | Content, Docs  | `legal/<page>`, below                        |
| Docs home cards and Start here     | Collection     | `docs-home`, below                           |
| Table of tools on `/blog/compare`  | Collection     | `compare-tools`, below                       |
| Fees for two free tools            | Collection     | `tool-etsy-fees`, `tool-selling-fees`, below |
| Fees for five more                 | Collection     | `tool-company-fees`, below                   |
| Was this helpful? on docs          | Form           | `docs-feedback`, below                       |
| `/showcases`, `/showcases/<slug>`  | Collection     | `showcases`, below                           |
| `/showcases` intro                 | Rich content   | `showcases-intro`                            |

The blog and docs follow their folder trees in Buildbase, at any depth. A
folder's address is its parents' slugs and its own (`/docs/guides/setup`),
and a post's is its folder's address and its slug
(`/docs/guides/setup/connect-instagram`). Each folder has its own page that
lists its sub-folders and posts, named as in the console. The docs side
navigation nests the same way. Add, rename or move folders and posts in the
console and the site follows on the next request; only published posts are
shown, and folders with nothing published are left out.

`home-news` holds the cards of "Know what happens" on the home page: `kind`
(the drawing: `team`, `apps` or `week`, `src/lib/home/news.ts`), `title`,
`body`, `link` (a page of this site), `link_text` and `order`. It's about the
app's team notices, events to other apps and summary emails, which are
switched on per environment (Levuche/app `docs/DEPLOY.md`, `TEAM_NOTICES`). So
add a record to production only once the live app does what it says; with none,
the whole part is left out.

Search: Buildbase has no content search, so the site searches the
published posts itself, from the same cached list reads. The search box on
`/blog`, every docs page and each folder's page goes to `/blog/search` or
`/docs/search` (`?q=` words, `?tag=` a tag's slug, `?in=` a folder's path).
Every word has to appear in a post's title, tags, folder names, description
or text, and titles count most. Matching folders and tags are listed above
the posts. Tags come from Manage tags in Blogs or Docs; public, unarchived
tags show under each post and link to the others that carry them. Result
pages are not indexed by search engines. A folder with the slug `search` at
the top of the blog or docs would be hidden by the search page, so don't
use that slug.

Blog posts also use their authors, Suggested blogs and SEO fields, and
the `blog-authors` collection (`username`, `role`, `bio`) adds what
Buildbase's authors have no field for. How a post is written and checked:
`docs/BLOG.md`.

Legal pages are docs in a Docs folder with the slug `legal`, one published
page each, with these slugs: `terms`, `privacy`, `cookies`, `seller-terms`,
`fees`, `creator-rules`, `buying-from-a-creator`, `refunds`, `copyright`,
`security`, `subprocessors`, `accessibility`. Each shows at `/<slug>` (for
example `legal/fees` is `/fees`), and the `legal` folder is left out of
`/docs` and the sitemap's docs. Until a page is published, its page says the
text is still being written and gives the contact address. `/pack-terms`
redirects to `/buying-from-a-creator` (the creator is the seller, so the old
`pack-terms` doc is no longer shown).

Drafts of new or rewritten legal texts are reviewed in a pull request in
`content/legal-drafts/`, a folder made for the review (the site never reads
it). Once a draft's doc is published in production, delete the draft in the
same pull request that adds its `legal-versions.json` row, and the folder
with its last draft. The selling pages went this way in website#496 and the
pull request that published them.

A full text that's ready to publish can be listed before its day: put it in
`content/legal-drafts/<slug>.md`, front matter included, and its hash in
`legal-versions.json`. `src/lib/legal-drafts.test.ts` checks that the two
match. Its row may still change until the text is published, never after.

Every legal doc starts with its version and effective date, in a front
matter block at the very top of its Markdown, which the page takes off and
shows as its version line ("Version 1.0, effective December 15, 2026"):

```markdown
---
version: 1.0
effective: 2026-12-15
---

The text of the page...
```

A doc without the block shows "Last updated" instead, and the e2e check
below fails on it. **Any change to a legal text needs a new version**: each
page carries the SHA-256 of its text (without the block) as
`data-legal-hash`, and `e2e/legal-versions.spec.ts` checks every shown
(slug, version) against `content/legal-versions.json`. After publishing a
new version, add its row (slug, version, the hash the page shows or the
failing test prints); never change the hash of a row already there.

- `seller-terms`: one `## <Name>` section per kind of product a creator
  sells; its heading's slug is the anchor the app links to
  (`## Downloads` is `/seller-terms#downloads`, and comes first). The
  anchors are listed in `SELLER_TERMS_ANCHORS` (`src/lib/legal.ts`).
- `cookies`: besides levuche.com's own cookies, it lists the cookies a
  creator's page on levuche.page can set, so the policy covers "Levuche
  sites" as its description says:

  | Cookie                       | What it does                                                                                                                                        | How long |
  | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
  | `page_state`                 | Remembers what a visitor did on that page, as sending its form, so it keeps showing them the right sections ("page states"). Holds only state names | 180 days |
  | `buy_form_0` to `buy_form_3` | Keeps what a buyer typed on a buy page, for the way back from the payment page: name, email and answers, never a card                               | 1 hour   |

  `page_state` is set only when the visitor presses a link or sends a form
  that turns a state on, and `buy_form_*` only when a buyer presses Continue
  to payment, for that one buy page. Both stay on that page's own address,
  and no script can read them. Both are needed for what the visitor asked
  for, so they are essential: no banner asks for them. The app's
  `docs/SITES.md` (Page states, and "The buy form, kept for the way back")
  has the details; when they change, change these rows and the doc.

- `fees`: the fee rule in words. The worked-example table under it is not
  in the doc: the page draws it from the fee schedule (`src/lib/fees.ts`),
  the one fee rule in Buildbase (Billing, Selling, Money), read through the
  app. Levuche's fee is 5% of each sale, plus Stripe's card fee, and the
  5% comes back on a refund (owner, 10 Dec 2026). It's never more than $149
  a year from one page: the sale that reaches $149 pays only what's left,
  and later sales pay nothing until the page's next year starts (owner,
  29 Dec 2026). That one sentence lives
  in `src/lib/seller-fee.ts` and must match the Buildbase fee rule; the
  table's cents still come only from the schedule.

### Docs set-up (website#210)

Made in dev and production on 6 Dec 2026 for the docs plan (website#217):

| What                 | Where in Buildbase     | Slug or name                                                         |
| -------------------- | ---------------------- | -------------------------------------------------------------------- |
| Guides folder        | Content, Docs          | `guides`: the app's help guides, copied in by Levuche/app#469        |
| Components folder    | Content, Docs          | `components`: the written help for each section's page (#206, #211)  |
| Synced tag           | Docs, Manage tags      | `synced`, not public: docs the app's copy writes, never edit by hand |
| Docs home collection | Collections            | `docs-home`: `title`, `text`, `link`, `place`, `order`               |
| Docs feedback        | Collections and a form | `docs-feedback`: `page`, `helpful`, `note`                           |

- `docs-home` records show on `/docs` (#205): `place` is `card` for the main
  cards or `start-here` for the Start here list, in `order`. `link` is a
  site path such as `/docs/guides/publishing`.
- The **Docs feedback** form (no captcha, no links allowed, at most 2,000 a
  day, suspicious ones held for review) stays unpublished until "Was this
  helpful?" ships (#214); publish it then, in dev and production.
- The app's copy step (Levuche/app#469) writes with the environment's one
  org API key, `BUILDBASE_API_TOKEN`. It never deletes a doc; a guide taken
  out of the app is unpublished by hand.
- Blog tags for the how-to posts, one per section id, are made with the
  first post that needs them (#212).

### Table of tools (`compare-tools` collection)

One record per tool in the table on `/blog/compare`, in `order`: `name`,
`price`, `free` (what the free plan gives, or None), `fee` (what it takes from
a sale, before card fees), `domain`, `checked` (the day its prices were read,
such as `25 Dec 2026`), `link` (its post, such as
`https://levuche.com/blog/compare/levuche-vs-carrd`) and `order`. A record with
no name, price or check date isn't shown, and with no records the page has no
table. Other companies' names and prices stay here and in the posts, never in
this repository, and never on the home page or `/pricing` (owner, 26 Dec 2026).
Read a price again before you change its date.

### Fees for two free tools (`tool-etsy-fees`, `tool-selling-fees`)

`/tools/etsy-fee-calculator` and `/tools/selling-fees-compared` name other
companies and what they take (owner, 30 Dec 2026: these two tools may). The
names and numbers are here only, never in this repository
(`src/lib/tools/facts.ts` reads them). Every field is text or a number, and
percentages are written as `6.5`. A record with no `checked` day, or with a fee
that isn't a number, isn't used. When one was read more than 45 days ago the
page says so. With no records both tools still work: they ask for the fee.

`tool-etsy-fees`, one per country, in `order`:

| Field           | Notes                                                               |
| --------------- | ------------------------------------------------------------------- |
| `place`         | `India`: said in the list of countries                              |
| `currency`      | `usd`, `eur`, `gbp`, `inr`, `cad` or `aud`. Amounts below are in it |
| `listing`       | For one listing                                                     |
| `sale`          | Percent of the price and the shipping                               |
| `payment`       | Percent for taking the payment                                      |
| `payment_fixed` | The fixed part of it                                                |
| `operating`     | Percent, or 0 where the country has none                            |
| `ads`           | Percent when an ad on another site brought the buyer                |
| `ads_less`      | The same at the lower rate                                          |
| `ads_most`      | The most an ad costs on one sale                                    |
| `checked`       | The day the fees were read, as `30 December 2026`                   |
| `order`         | The first in each currency is where its visitors start              |

`tool-selling-fees`, one per plan, in US dollars: `name`, `plan` (such as `Free`
or `$12 a month`), `monthly`, `percent`, `fixed`, `cards` (`added` when the
card fee comes on top, `included` when it's inside), `checked` and `order`.
Levuche's own line comes from `src/lib/seller-fee.ts`, and the card fee from the
app's fee schedule. The best is always first, even when it isn't Levuche.

### Fees for the tools named after a company (`tool-company-fees`)

Five more tools are named after other companies and say what each takes (owner,
1 Jan 2027: they may). `src/lib/tools/company-tools.ts` lists them. As above,
the numbers are here only, and with no records the tools ask for the fee. One
record per way to be paid, in `order`:

| Field                        | Notes                                                               |
| ---------------------------- | ------------------------------------------------------------------- |
| `tool`                       | The tool's address, such as `gumroad-fee-calculator`                |
| `name`                       | Whose share it is: the company's name                               |
| `group`                      | Over a few of them in the list: a country or a company, or empty    |
| `label`                      | What someone picks: `A card from the same country`                  |
| `currency`                   | `usd`, `eur`, `gbp`, `inr`, `cad` or `aud`. Amounts below are in it |
| `percent`, `fixed`           | The company's share. `percent` is needed, and can be 0              |
| `card_percent`, `card_fixed` | For taking the payment, where that comes on top                     |
| `tax`                        | Percent of the fees themselves, where tax is added to them          |
| `europe`, `away`             | Percent more for a buyer in Europe, or elsewhere abroad             |
| `convert`                    | Percent more when they pay in another currency                      |
| `monthly`                    | What the plan costs a month                                         |
| `checked`                    | The day the fees were read, as `1 January 2027`                     |

### Showcases (`showcases` collection)

Made in dev and production on 9 Dec 2026, version 1 live, no records.
Each record is one case study on `/showcases` (`src/lib/showcase-data.ts`
reads it; the fields' help text in the console says the same).

| Field          | Type   | Required | Notes                                                                    |
| -------------- | ------ | -------- | ------------------------------------------------------------------------ |
| `title`        | text   | yes      | Page title and card title                                                |
| `slug`         | text   | yes      | `a-z`, `0-9`, single hyphens; unique (the newest record wins)            |
| `summary`      | text   | yes      | 1 to 2 sentences: card text and meta description                         |
| `brand_name`   | text   | yes      |                                                                          |
| `brand_url`    | link   | yes      | Shown as a nofollow link                                                 |
| `relationship` | choice | yes      | `our-product` or `demo-public-info` (demo gets the not-endorsed note)    |
| `cover_image`  | link   | yes      | A public asset URL (storage.googleapis.com/buildbase/...)                |
| `screenshots`  | text   | yes      | JSON list of `{src, alt, caption, device}`; device computer/tablet/phone |
| `tools_used`   | text   | no       | Comma separated                                                          |
| `tags`         | text   | no       | Comma separated; one is the category's title (below)                     |
| `body`         | text   | yes      | MDX, up to 1,000,000 characters                                          |
| `status`       | choice | yes      | `draft` (default) or `published`; only published is shown                |
| `published_at` | date   | no       | Gallery order, newest first                                              |
| `order`        | number | no       | Manual order, lowest first, before entries without one                   |
| `image_sizes`  | text   | no       | JSON: each image's width, height and WebP copies (480, 960, 1440)        |

- Collections have no list-of-objects, free list or unique field, and the
  console API refuses a field `pattern`: hence the JSON and comma-separated
  text fields, and the slug rule checked by the site instead.
- Pictures must be public assets in Buildbase's storage (or, for the e2e
  stand-in, a path on this site): any other address is dropped, so an entry
  can't pull images from other sites.
- **Categories** (website#680): one of a story's tags is its category,
  written as a title in `src/lib/showcase-categories.ts` ("Pets and
  animals"); upper and lower case don't matter. The side list of
  `/showcases` and the pages at `/showcases/category/<id>` come from it. A
  category shows with its first story, and is offered to search engines and
  the sitemap from its third. A story with no such tag shows in the list of
  every showcase only. The other tags are for the search and `?tag=`.
- Drafts: `?preview=<SHOWCASE_PREVIEW_KEY>` (a Worker secret, optional) on
  any showcases page shows drafts, marked, with noindex. On dev, previews and
  local runs `?preview=1` does too.
- **Text is stored encoded** (app#737, app#738): Buildbase's collection API
  sanitises any text value holding a `<` (drops tags it doesn't know, every
  MDX component among them, and escapes `& < >`). So the app's
  `save_showcase_story` writes `&`, `<` and `>` as `&amp;`, `&lt;` and
  `&gt;` in every text field, and `decodeText` reads them back. Typing a
  body with components straight into the console loses them the same way:
  write stories through the Levuche MCP.
- **Story facts** (app#741): `niche`, `use_case`, `style`, `live_url` and
  `made_with` aren't collection fields. They sit on the body's first line as
  one MDX comment, `{/* levuche-story: {"niche":"Bakery",...} */}`, so no new
  collection version is needed. `live_url` must be a permanent showcase's own
  address (`<handle>.levuche.page`); anything else, a share or claim link
  included, is dropped. The live link gets `utm_source=levuche.com`,
  `utm_medium=showcase`, `utm_campaign=<slug>`.

Content blocks (rich content) are for copy the other types don't cover and
that changes often or is shaped per page, such as changelog entries. Use
Blogs, Docs, FAQs, Testimonials or Collections whenever one fits.

Prices are not content: the home pricing card and the pricing page come
from Buildbase Billing, below.

Collections: each record's fields are in `content/buildbase/collections/`.
Records show in their `order`; archived records are hidden. A collection
must have a **published version** before its records can be read.

Rich text, FAQ answers, posts and docs are Markdown, with raw HTML allowed.
The site sanitises it (`src/lib/markdown.ts`): scripts, iframes, styles and
event handlers are removed, and outside links open in a new tab.

## Billing (prices)

Every price on the site comes from Buildbase Billing (`src/lib/billing.ts`),
read from the public routes with only `NEXT_PUBLIC_BUILDBASE_ORG_ID` (and
`NEXT_PUBLIC_BUILDBASE_ENVIRONMENT` outside production). Buildbase caches
them for five minutes. The catalog is changed only by a person in the
console; development is tested against a Stripe sandbox, production uses
live keys.

| Where on the site          | Buildbase Billing                                                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Pricing cards, home card   | Add-ons on sale, in catalog order (the first on home)                                                                                 |
| Pricing cards, after those | Plans in the pricing group `levuche`, when it exists                                                                                  |
| Compare table              | The group's products (features, limits, quotas), shown with two or more plans                                                         |
| Buy button                 | Buys the add-on (Stripe Checkout), signing in first: for the person, or their current workspace when the add-on is sold to workspaces |

Each Levuche page is a workspace, and one person can run several pages, so
the add-on is sold to workspaces: every page buys its own. A signed-in
person with more than one page picks which page on the card; a page
already paid for shows as "already paid" and can't be picked, on the
several-pages card too: it adds pages in the app, where it pays only the
rest (an add-on that grants `pages` without `site`, never shown here). In Setup,
the workspace model has to let one person have several workspaces.

An add-on card shows its name, its USD price ("$9 once per page", or "once
per site" when it grants `pages`), its badge, and
its description one point per line. Selling is live (owner, 10 Dec 2026):
the description says creators can sell their products and that Levuche
takes 5% of each sale, up to $149 a year and then 0% (owner, 29 Dec 2026), plus
Stripe's card fee (owner, 10 Dec 2026).

Console setup, in order (development first, then production):

1. Billing, Credentials: the Stripe secret key (test key in development),
   then "Create the endpoint for me" for the webhook.
2. Settings, General: billing currency USD.
3. Billing, Product categories, then Products: what the offer grants
   (e.g. `site`, "Your site at yourname.levuche.page").
4. Billing, Add-ons: "Levuche" (slug `levuche`), shape lifetime, bought by
   a workspace, $9 USD one-time, granting `site`; publish it.
5. Only for plans that renew: Billing, Plans, then Pricing groups with
   slug `levuche`, published.

Plans and pricing groups move to production with Environments, Changes
(or `npx @buildbase/sdk env diff/push`); check add-ons there too. With no
org set, `content/buildbase/billing.json` is the sample the page shows.

### Prices in another currency

A visitor sees our prices in their country's currency
(`src/lib/currency.ts`, the same table as the app's
`src/lib/place-currency.ts`), once **every** add-on has a price in it. Until
then, and in every other country, they see US dollars. The steps to add a
currency, and why the app's code goes first, are in Levuche/app,
`docs/DEPLOY.md`, "Prices in another currency". It can't be taken back in
Buildbase.

- Copy in this repo never types one of our prices. It names it, and `wordsIn`
  fills it in: `{price}` is one page, `{sitePrice}` a site with several pages,
  `{domainPrice}` a year of an own domain.
- Content (FAQs, home steps) can name them the same way, so a new dollar price
  reaches it too. Written in dollars (`$9`, `$29`) it reads right in every
  currency, but a new dollar price has to be typed there by hand.
- `content/buildbase/billing.json` is the one copy of our prices here, for local
  runs and for while Buildbase can't be asked. Keep it as Buildbase has them.
- What an affiliate earns is the add-on's price in the visitor's currency times
  the program's rate, both from Buildbase (`getAffiliateTerms`). Only the least
  payout is typed (`MIN_PAYOUT_MINOR` in `src/lib/affiliate.ts`): Buildbase's
  public answer leaves it out.
- A page that shows a price reads it from `pricesHere()` and is listed in
  `showsPrices` (`src/lib/currency.ts`), so its kept copy is one per currency.
- The Markdown twins, `llms.txt`, posts and guides stay in dollars. Affiliates
  see prices in their own currency and are paid in the program's.
- On the test site, the cookie `lv-test-country` stands in for the country
  (`IN`). Production never reads it.

## Rendering

Pages that show Buildbase content render on each request
(`dynamic = 'force-dynamic'`), so `npm run build` never calls Buildbase and
an edit never waits for a rebuild. The SDK client caches reads in memory.
