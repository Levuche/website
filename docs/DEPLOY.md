# Deploying to Cloudflare

levuche.com runs on Cloudflare Workers, built with OpenNext and deployed by
GitHub Actions. The repository is public, so Actions minutes are free.

- `.github/workflows/ci.yml` checks and builds every pull request and every
  push to `dev` and `main` (once per change, not twice).
- `.github/workflows/deploy.yml` deploys `dev` to the dev site
  (`dev.levuche.com`) and `main` to production (`levuche.com`), each time
  something is merged into that branch, once `ci.yml` passes on it. A newer
  merge cancels the older one's tests, so merges close together end in one
  deploy, of the newest. A deploy that has begun always finishes.
- `.github/workflows/stop-old-runs.yml` cancels what is still waiting or
  running for a branch when the branch is deleted, or its pull request is
  merged or closed.
- `.github/workflows/preview.yml` gives each pull request into `dev` its own
  preview link, posted on the pull request (section 5).

Work goes feature branch > `dev` > `main` (`docs/BRANCHES.md`).

Nothing secret goes in the repo. The Cloudflare token is a GitHub secret, the
Buildbase secrets live on each Worker, and the public Buildbase ids are GitHub
variables.

Don't also connect the repo to Cloudflare's own Git builds (Workers Builds),
or every push would deploy twice. If it is connected, disconnect it: the
Worker > **Settings** > **Build** > **Git repository** > **Disconnect**. The
Worker itself can stay: GitHub Actions deploys to the same name, `levuche-com`.

## Domain plan

| Address                       | Serves                                                                    | Set up                                                                  |
| ----------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `levuche.com`                 | This site (Worker `levuche-com`), through `levuche-com-near` (section 14) | Custom domain, from `wrangler.jsonc`; route, from `near/wrangler.jsonc` |
| `www.levuche.com`             | 301 to `levuche.com`                                                      | Redirect rule (step 6)                                                  |
| `dev.levuche.com`             | The dev site (Worker `levuche-com-dev`), private, the same way            | Custom domain, from `wrangler.jsonc`                                    |
| `app.levuche.com` (suggested) | The Levuche app, once it exists                                           | Its own Worker with a custom domain (step 9)                            |
| `<name>.levuche.page`         | Creator storefronts, once they exist                                      | Wildcard DNS and a Worker route (step 9)                                |
| A creator's own domain        | Their storefront                                                          | Cloudflare for SaaS custom hostnames (step 9)                           |

Only `levuche.com` is indexed. The dev site and preview links are for the
team only (section 10): Cloudflare Access asks for sign-in, and behind it
every page and file sends `noindex`, `robots.txt` blocks every crawler and
there is no sitemap. The dev site always shows the `dev` branch.

## 1. Put both domains on Cloudflare

1. In the Cloudflare dashboard, add `levuche.com` and `levuche.page` as
   domains (zones) on the account that will own the site.
2. Before you change nameservers, check that Cloudflare copied every existing
   DNS record, above all the mail records (MX, SPF, DKIM, DMARC) for the
   `@levuche.com` mailboxes (see `src/lib/contact.ts`). Mail records stay
   DNS-only (grey cloud).
3. At the registrar, switch each domain to the two nameservers Cloudflare
   shows. Wait until the zone reads **Active**.

Both Workers attach their domain on every deploy, so the `levuche.com` zone
has to be active before the first deploy works.

## 2. Cloudflare API tokens

Each workflow uses settings made for one job in one environment, so there
are three tokens: one for `development`, one for `production` and one for
`preview`. In Cloudflare, choose the Levuche account, then **Manage account**
\> **Account API tokens** > **Create token**, once for each. What each one is
made for is with the team. Copy a token once; Cloudflare doesn't show it
again.

A new Worker is put up once by the owner, from their own terminal. After
that the workflows deploy it.

The account id is on the account's **Workers & Pages** overview page (it isn't
secret).

## 3. GitHub settings

In GitHub, `Levuche/website` > **Settings**:

1. **Secrets and variables** > **Actions**:
   - New repository variable `CLOUDFLARE_ACCOUNT_ID`: the account id.
   - Optional, new repository secret `BUILDBASE_API_TOKEN`: production's
     one Buildbase API key, the same value as the `levuche-com` Worker's
     secret below, for the daily **Docs check** workflow
     (`scripts/docs-check.mjs`, #213). Without it the workflow passes and
     says it didn't check.
2. **Environments**: create `development` (only from `dev`), `production`
   (only from `main`) and `preview` (give it the same variables as
   `development`). In each, add the secret `CLOUDFLARE_API_TOKEN`: its own
   token from step 2. Then add
   these variables (public values, not secrets). Leave any you don't have yet;
   the matching feature stays off until it's set.

   | Variable                | `development`                     | `production`                         |
   | ----------------------- | --------------------------------- | ------------------------------------ |
   | `BUILDBASE_ORG_ID`      | Levuche org id                    | Levuche org id                       |
   | `BUILDBASE_ENVIRONMENT` | the development environment's key | not used (production is the default) |
   | `BUILDBASE_CLIENT_ID`   | development sign-in client id     | production sign-in client id         |
   | `AFFILIATE_PROGRAM_ID`  | development's affiliate program   | production's affiliate program       |
   | `BUILDBASE_ANALYTICS`   | not used (always on)              | `on` when wanted                     |

   `AFFILIATE_PROGRAM_ID` has the same value as in Levuche/app, and Buildbase
   shows it publicly. With it, `/affiliates` says the rate, click window, hold
   and payouts the program has now. Without it the page says the terms in
   `src/lib/affiliate.ts`.

   Web analytics is always on for the dev site and preview builds, behind the
   cookie banner, so `BUILDBASE_ANALYTICS` is read only by production.

   New Relic and Crisp have their own production names
   (`PRODUCTION_NEW_RELIC_*`, `PRODUCTION_CRISP_WEBSITE_ID`, section 12),
   which go in `production` only once #126 is published.

   The site address and sign-in redirect are fixed in the workflow
   (`https://dev.levuche.com` and `https://levuche.com`), so the dev site can
   never present itself as levuche.com.

3. Optional: under **Environments** > `production`, add yourself as a
   required reviewer so production waits for your click.

## 4. Runtime secrets on each Worker

These are read on each request and must never be in the repo. The first
deploy creates both Workers; after that, set each secret from your computer in
the repo folder (Wrangler asks for the value, so it stays out of your shell
history):

```sh
npx wrangler login
npx wrangler secret put BUILDBASE_API_TOKEN --env dev
npx wrangler secret put BUILDBASE_API_TOKEN
```

The first line of each pair is the dev site (Buildbase development values),
the second is production. Or add them in the dashboard: the Worker >
**Settings** > **Variables and Secrets** > **Add** > type **Secret**.

| Secret                            | What it is                                |
| --------------------------------- | ----------------------------------------- |
| `BUILDBASE_API_TOKEN`             | The environment's one org API key (below) |
| `BUILDBASE_CLIENT_SECRET`         | The sign-in client's secret               |
| `BUILDBASE_WEBHOOK_SECRET`        | The content webhook's signing secret      |
| `BUILDBASE_CONTACT_FORM_ID`       | The Contact form's public id              |
| `BUILDBASE_DOCS_FEEDBACK_FORM_ID` | The Docs feedback form's public id        |
| `WEB_BOT_AUTH_PRIVATE_KEY`        | Optional: the bot key (below)             |

`BUILDBASE_API_TOKEN` is the one Buildbase org API key per environment that
every Levuche Worker and workflow shares: the dev key (made in Buildbase's
development environment, `<orgId>-<environment key>:<secret>`) on
`levuche-com-dev`, production's (`<orgId>:<secret>`) on `levuche-com`. There
is no separate content key. Its role is listed in Levuche/app
`docs/DEPLOY.md` ("The Buildbase API key"); here it only reads content,
collections and docs.

Until a value is set, the matching part of the site switches itself off: no
sign-in, sample content from `content/buildbase` on the home and pricing
pages, a contact form that says it isn't open yet, and a "Was this page
helpful?" form that says answers aren't open yet.

### The bot key (Web Bot Auth)

`https://levuche.com/.well-known/http-message-signatures-directory` shows the
public half of a key, so another site can check that a request signed with
the private half came from Levuche. Until the secret is set it answers 404.
The free tools and `/start` sign with it when they read a page someone typed
(`src/lib/tools/page-route.ts`). Without the key they read unsigned, as before.

Make the key and save it in one line, in the repo folder. It goes straight to
the Worker and never shows on screen, and nobody can read it back:

```sh
node -p "JSON.stringify(require('node:crypto').generateKeyPairSync('ed25519').privateKey.export({ format: 'jwk' }))" | npx wrangler secret put WEB_BOT_AUTH_PRIVATE_KEY
```

Only production needs it: the dev site is behind a sign-in, so no other site
can read its file. Then open the address above: it shows one key with an `x`
and no `d`.

- **Another Worker that signs** (the app) gets a key of its own, never a copy
  of this one. Its public half must then be listed in this file too.
- **A key that may have leaked:** run the line again. The old key is gone
  from the file at once, and copies of the file are kept for a minute.
- **Cloudflare's list of known bots** is a form in the Cloudflare dashboard
  that takes the address above. Until it is sent and accepted, sites behind
  Cloudflare treat the signed requests like any other bot's.

## 5. Deploying

Merge a pull request into `dev` and the push deploys `https://dev.levuche.com`.
Check it there, then open a pull request from `dev` into `main`; merging it
deploys `https://levuche.com`. To deploy a branch again without a change, open
**Actions** > **Deploy to Cloudflare** > **Run workflow** and pick `dev` or
`main`. It tests the branch first. To deploy the same commit again at once,
open its last run there and re-run only its deploy job.

After a production deploy, the **IndexNow** workflow
(`.github/workflows/indexnow.yml`) tells the search engines that take
IndexNow which fixed pages the release changed. It needs no secret, and a
refused answer is a warning, never a failed run. Posts and docs live in
Buildbase, so they are sent by hand (`docs/BLOG.md`, After publishing a
post).

### Preview links

Every pull request into `dev` gets a link of its own, posted as a comment on
the pull request and updated on every push:

`https://pr-<number>-levuche-com-dev.<account subdomain>.workers.dev`

It's a version of the dev Worker that's uploaded but not deployed, so
`dev.levuche.com` keeps showing the `dev` branch. It reads the Buildbase
development content, like the dev site.

- **Needs** a workers.dev subdomain on the Cloudflare account (**Workers &
  Pages** > **Settings** > **Subdomain**; set it once) and `preview_urls` on
  the dev Worker, which `wrangler.jsonc` sets and the next deploy of `dev`
  turns on. Until then the preview job passes with a warning and no link.
- **Team only:** once Cloudflare Access is on for the dev Worker's preview
  URLs (section 10), only the team can open it. It also sends noindex,
  blocks crawlers in `robots.txt` and has no sitemap.
- **Sign-in** sends people back to `dev.levuche.com`, so test sign-in there
  after the merge.
- Pull requests from forks and from Dependabot get no preview, since they
  can't read the Cloudflare token.

## 6. levuche.com and www

1. The production deploy attaches `levuche.com` from `wrangler.jsonc` and
   creates its DNS record. If its log says it couldn't, add it by hand: the
   Worker > **Settings** > **Domains & Routes** > **Add** > **Custom Domain**.
2. For `www`, add a DNS record in the `levuche.com` zone: type `AAAA`, name
   `www`, content `100::`, proxied (orange cloud).
3. **Rules** > **Redirect Rules** > create from the template **Redirect from
   WWW to root**, status `301`, keeping the path and query string.
4. Check `https://levuche.com/robots.txt` (with its `Content-Signal`
   line) and `https://levuche.com/sitemap.xml`, then add the site in Google
   Search Console and Bing Webmaster Tools (rollout checklist).

## 7. Buildbase addresses

| Setting in Buildbase        | production                                 | development                                           |
| --------------------------- | ------------------------------------------ | ----------------------------------------------------- |
| Sign-in client redirect URL | `https://levuche.com`                      | `http://localhost:3000` and `https://dev.levuche.com` |
| Content webhook URL         | `https://levuche.com/api/webhooks/content` | `https://dev.levuche.com/api/webhooks/content`        |

## 8. Deploying by hand (optional)

From your own computer, with `.env.local` filled in for the target:

```sh
npx wrangler login
npm run cf:deploy:dev   # dev.levuche.com
npm run cf:deploy       # levuche.com
```

The workflow is the better route: a local build picks up `.env.local`, which
may not match what the workflow builds.

## 9. Later: the app and creator storefronts

These are for when the app and storefronts exist. This repo doesn't serve
them.

- **The app:** give it its own Worker and attach `app.levuche.com` as a custom
  domain, as in step 6. Add `https://app.levuche.com` to the production
  sign-in client's redirect URLs.
- **`<name>.levuche.page`:** in the `levuche.page` zone, add a proxied
  wildcard DNS record (`AAAA`, name `*`, content `100::`), then a Worker route
  `*.levuche.page/*` on the storefront Worker. Custom domains can't take
  wildcards, so this has to be a route. The Worker finds the creator from the
  request's host name, and each storefront's canonical link is its own
  `levuche.page` address (rollout checklist).
- **A creator's own domain:** turn on Cloudflare for SaaS on the
  `levuche.page` zone. Add a fallback origin such as `customers.levuche.page`
  (`AAAA 100::`, proxied), and a Worker route `*/*` on the storefront Worker.
  Each creator points a CNAME at `customers.levuche.page`, and the app adds
  their domain as a custom hostname so Cloudflare issues its certificate. The
  first 100 custom hostnames are included, then $0.10 each a month (November
  2026).

## 10. Keep the dev site private (Cloudflare Access)

The code already keeps the dev site and preview links out of search: every
page and file sends `X-Robots-Tag: noindex, nofollow` and a `noindex` meta
tag, `robots.txt` disallows everything, and `/sitemap.xml` is 404. Only a
`levuche.com` build is open to search engines (`src/lib/site.ts`,
`next.config.ts`, `scripts/write-asset-headers.mjs`). The **Search indexing**
check in CI builds both and checks each (`scripts/check-indexing.mjs`); on
the levuche.com build it also runs the SDK's agent-ready check
(`scripts/check-agent-ready.mjs`).

noindex only asks search engines to stay away; anyone with the address can
still open the site. Cloudflare Access closes it: people sign in with a team
email (a one-time code by email, or Google if you add it) before they see
anything. Access is free for up to 50 users. All of this is in the
Cloudflare dashboard, on the account that holds `levuche.com`.

1. **Team-only sign-in for `dev.levuche.com`.** **Zero Trust** > **Access
   controls** > **Applications** > **Create new application** > **Self-hosted
   and private**. Name it `Levuche dev site`. **Add public hostname**:
   subdomain `dev`, domain `levuche.com`, no path. Under **Access policies**,
   **Create new policy**: name `Levuche team`, action **Allow**, include
   **Emails ending in** your team's domain (for example `@levuche.com`), or
   **Emails** with each person's address. Keep the session at 24 hours and
   save the application.
2. **Let the Buildbase content webhook through.** It is the only thing that
   calls the dev site from outside, and it is signed, so it needs no sign-in.
   **Create new application** > **Self-hosted and private** again, named
   `Levuche dev webhooks`: hostname `dev` / `levuche.com`, path
   `api/webhooks/content`. Policy: action **Bypass**, include **Everyone**.
   The more specific path wins, so only that one address skips sign-in.
   Sign-in and checkout are unaffected: Buildbase and Stripe send people
   back in their own browser, after they have signed in.
3. **Preview links.** **Workers & Pages** > `levuche-com-dev` >
   **Settings** > **Domains & Routes** > **Preview URLs** > **Enable
   Cloudflare Access**.
   Then **Manage Cloudflare Access** and change the shared policy
   **Cloudflare Workers Preview URLs** to the same team emails as step 1.
   Keep the Worker's own `workers.dev` address off (`wrangler.jsonc` sets
   `"workers_dev": false`).
4. **A key for the checks in GitHub Actions.** **Zero Trust** > **Access
   controls** > **Service credentials** > **Service Tokens** > **Create
   Service Token**, named `levuche-github-actions`, duration 1 year. Copy the
   Client ID and Client Secret (the secret is shown once). In both
   applications from steps 1 and 3, add a policy: action **Service Auth**,
   include **Service Token** `levuche-github-actions`. In GitHub,
   `Levuche/website` > **Settings** > **Secrets and variables** > **Actions**,
   add the repository secrets `CF_ACCESS_CLIENT_ID` and
   `CF_ACCESS_CLIENT_SECRET`. Without them the deploy and preview checks only
   confirm that the site asks for sign-in.
5. **Check it.** Open `https://dev.levuche.com` in a private window: it
   should ask for an email. Sign in with a team address and the site shows.
   An address outside the team gets no code.

Search engines have probably not listed the dev site, since it has sent
noindex from the start. If it ever shows up in Google, add `dev.levuche.com`
in Search Console and use **Removals**.

## 11. Security headers

Every page sends a Content-Security-Policy, `Strict-Transport-Security`,
`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` and
`Permissions-Policy` (`next.config.ts`). The policy allows only this site, the
Buildbase API, https images from Buildbase Content, the tags and tools below,
and Cloudflare Web Analytics. Cloudflare adds that beacon
(`static.cloudflareinsights.com/beacon.min.js`, reporting to
`cloudflareinsights.com`) to the levuche.com zone's pages itself; it sets no
cookies. Without the two hosts the browser blocks it with a console error on
every page. To stop it instead, turn off its automatic setup in **Analytics &
Logs** → **Web Analytics** for the zone, which also stops it on the app.

The dev site and preview links send it as
`Content-Security-Policy-Report-Only`: anything it would block shows as a
warning in the browser console and still loads. Before a release to main,
open the dev site's pages, sign in, buy and send the contact form with the
console open. If nothing is reported, the `levuche.com` build enforces the
same policy. When you add a tracking tag in Buildbase (Settings > Tracking &
tags), add its hosts to the policy first; Buildbase's _Providers_ page lists
them.

Browsers also report what the policy blocks, or would block, to
`/api/csp-report` (`report-to` and `report-uri`). Each report is one
`csp-violation` line in the Worker's logs, with the directive, the blocked
host and the page's path: **Workers & Pages** → the Worker → **Observability**
→ search `csp-violation`. On `levuche-com` a line means something was blocked
for a visitor; on `levuche-com-dev` it means the production policy would block
it. Reports from browser extensions are dropped.

## 12. Error pages and error alerts

Unknown addresses get `src/app/not-found.tsx` (404). A page that throws while
rendering gets `src/app/error.tsx`: the header and footer stay, with **Try
again** and a link home. If the root layout itself fails,
`src/app/global-error.tsx` shows a plain page with its own `<html>`. Both log
the error with `console.error`, and show Next.js's error reference so a report
from a visitor can be matched to the log line.

`wrangler.jsonc` already turns on Workers observability and **Issues**, which
groups uncaught exceptions, failed invocations, 5xx responses and
`console.error` calls with an error. Issues has to stay in the file: a deploy
turns it off when the file doesn't ask for it. The logs hold no query strings
and no line of Cloudflare's own for each request (`redact_query_string`,
`invocation_logs`), here and in `near/wrangler.jsonc`, because the link of a
buyer's order has its key in the query. Alerts are set in the Cloudflare
dashboard, once for each Worker (`levuche-com` and `levuche-com-dev`):

1. **Workers & Pages** → the Worker → **Observability** → check that
   **Issues** is on.
2. In **Issues**, add an **automation** that sends new and returning issues to
   your email (or a webhook). An occurrence threshold of `1` alerts on the
   first error.

Source: Cloudflare, Workers Logs, "Alert on application events".

### Errors in visitors' browsers (New Relic)

Errors and page timings from visitors' browsers go to New Relic Browser
(`src/lib/new-relic.ts`), the way Buildbase's own site does it. Both error
pages send the error with where it was caught (`page` or `root`) and its
reference. It is off on a deploy until its variables are set. The dev job
reads the repository variables; the production job reads its own
`PRODUCTION_` ones, so a value set for dev never turns New Relic on at
levuche.com:

| dev (repository variable) | production                         | What                                                 |
| ------------------------- | ---------------------------------- | ---------------------------------------------------- |
| `NEW_RELIC_ACCOUNT_ID`    | `PRODUCTION_NEW_RELIC_ACCOUNT_ID`  | the New Relic account id (a number)                  |
| `NEW_RELIC_BROWSER_KEY`   | `PRODUCTION_NEW_RELIC_BROWSER_KEY` | the browser license key, `NRJS-…` (public by design) |
| `NEW_RELIC_APP_ID`        | `PRODUCTION_NEW_RELIC_APP_ID`      | levuche.com's own browser application id (a number)  |
| `NEW_RELIC_REGION`        | `PRODUCTION_NEW_RELIC_REGION`      | `eu` for an EU account; empty for US                 |

Set the production ones as variables of the `production` environment
(section 3) or as repository variables; they may hold the same values as
dev's. They can't share dev's names: an environment variable that isn't set
falls back to the repository variable of the same name, which would turn
the tool on in production as soon as dev had it. **Leave them empty until
the Cookies and Privacy pages name New Relic and Crisp (#126).** Then set
them and run the production deploy again.

They come from New Relic's browser app setup ("copy/paste" method). The
agent sets no cookies and records no sessions, so it isn't behind the cookie
banner. Its hosts are in the CSP (section 11), with Microsoft Clarity's
(`scripts.clarity.ms`, `*.clarity.ms`), which the SDK's own list misses.

Readable stack traces (#127): with the GitHub secret
`NEW_RELIC_USER_API_KEY` (a New Relic **user** key) set, the dev build
makes browser source maps, `scripts/new-relic-sourcemaps.mjs` sends them to
New Relic, and deletes every `.map` before the deploy, so none is served.
The production build does the same with the same secret, but only once
`PRODUCTION_NEW_RELIC_APP_ID` is set. Without them no maps are built. A
failed upload never stops a deploy.

Sending the Worker's own errors and logs to New Relic as well is a
Cloudflare setting, not code (Levuche/app#204).

### Live chat (Crisp)

"Chat with us" in the footer and on the contact page opens Crisp
(`src/lib/crisp.ts`), as on Buildbase's own site. It shows only when the
repository variable `CRISP_WEBSITE_ID` is set (a public id from Crisp's
website settings) for dev, and `PRODUCTION_CRISP_WEBSITE_ID` (a variable of
the `production` environment or the repository, possibly the same id) for
production. Leave the production one empty until #126 is published.
Crisp loads on the first press, so nobody who never chats gets its cookies.
A signed-in visitor's Buildbase user id goes with the chat, never an email
or a name. Its hosts are in the CSP (`client.crisp.chat`, `*.crisp.chat`
over https and wss).

## 13. Rate limits

Two layers slow down a burst of requests from one address on the routes that
call Buildbase.

**In the Worker (already on).** `wrangler.jsonc` gives each Worker two rate
limiting bindings (three with the docs feedback), and `src/lib/rate-limit.ts` checks them by the visitor's
address:

| Binding                 | Routes                                                                                                  | Limit per address |
| ----------------------- | ------------------------------------------------------------------------------------------------------- | ----------------- |
| `CONTACT_LIMITER`       | `/api/contact` and `/api/contact/challenge`                                                             | 5 a minute each   |
| `AUTH_LIMITER`          | `/api/auth/token` and `/api/auth/signout`                                                               | 20 a minute each  |
| `DOCS_FEEDBACK_LIMITER` | `/api/docs-feedback` ("Was this page helpful?")                                                         | 10 a minute       |
| `PAGE_CHECK_LIMITER`    | `/api/tools/page-check`, `link-preview`, `sales-check`, `link-way` and `link-import`, `/api/start/site` | 10 a minute       |
| `START_LIMITER`         | `/api/start/read` and `/api/start/link`                                                                 | 30 a minute each  |
| `SEARCH_LIMITER`        | `/.well-known/search`, the search for AI agents                                                         | 60 a minute       |

Over the limit, the route answers 429 and the contact form says "Too many
messages just now". The counts are approximate and kept per Cloudflare
location. `/api/auth/session` has no limit: it only reads this site's cookie
and runs on every page load. Nothing needs setting up; the bindings deploy
with the Worker. Each Worker has its own `namespace_id`, and those numbers
must not be used by another Worker in the account.

`/start` has three more bindings, in both places too. `START_PAGES` is a Workers
KV namespace that keeps each private link's page for 30 days
(`src/lib/start/shelf.ts`): `levuche-com-start-pages` for levuche.com and
`levuche-com-dev-start-pages` for the dev site and previews. `AI` is Workers
AI, which reads a photo of a price list (`src/lib/start/ask-ai.ts`). `COUNTS`
is a D1 database that counts those readings one by one
(`src/lib/start/count.ts`): `levuche-com-counts` and `levuche-com-dev-counts`,
each with this one table:

```sql
CREATE TABLE days (day TEXT NOT NULL, name TEXT NOT NULL, so INTEGER NOT NULL,
  PRIMARY KEY (day, name)) WITHOUT ROWID;
```

Each site stops at 10,000 readings a day, the owner's choice of 1 January 2027.
A reading is about 9 to 23 of the account's units (neurons), up to about 46 for
a long list. 10,000 units a day are free and 1,000 more are $0.011, so a full day is
about $2 and at most about $5. Without the three bindings `/start` still works:
no private link is made, and people type their prices. A private link's page
(`/see/<id>`) carries no visit counter and no tag, and New Relic hides its
address, since the address opens the page.

**At the edge (dashboard, once).** A rate limiting rule on the `levuche.com`
zone blocks a flood before the Worker runs, so it costs nothing. It covers
levuche.com and dev.levuche.com, not preview links. In the dashboard: the
`levuche.com` zone, then **Security** > **Security rules** > **Create rule** >
**Rate limiting rules**:

1. Name: `API burst`.
2. **Edit expression**:
   `(http.request.uri.path eq "/api/contact" or starts_with(http.request.uri.path, "/api/auth/")) and http.request.method eq "POST"`
3. **With the same characteristics**: IP.
4. **When rate exceeds**: 10 requests per 10 seconds.
5. **Then take action**: Block, for 10 seconds.
6. **Deploy**.

These are the Free plan's values (one rule, 10-second periods). On Pro or
above, use 1 minute and Managed Challenge instead.

## 14. Page cache

Home, pricing, blog, docs, the legal pages, `/showcases`, `/affiliates`, `/get-found`,
the free tools (`/tools`) and `/agents/tools` render per request, since they read Buildbase or the app. To
save that render, `worker.ts` (the Worker's `main`) keeps the HTML a
signed-out visitor gets in Cloudflare's cache (`caches.default`), and a small
Worker near each visitor (below) keeps a second copy; the rules are in
`src/lib/page-cache.ts`. It needs no setup or bucket, and costs nothing.

- **Fresh for 5 minutes:** served from the copy.
- **Up to a day old:** served from the copy while a new one renders in the
  background, so a content edit or price change shows from the visit after
  the next one, or one visit later where the near copy was old too. It was
  an hour until 17 Dec 2026; with ads bringing a few
  visitors an hour, most of them waited about 1.5 s for a full render. A
  legal page's copy is served this way for an hour only, so nobody reads
  terms that were replaced longer ago than that.
- **Older:** rendered again before answering.
- **Render fails:** when that render errors (a 5xx, such as Buildbase being
  down), a copy up to a week old answers instead, marked `FALLBACK`.
- **Never cached:** a visitor with a session cookie, Markdown asks
  (`Accept: text/markdown`, `/docs/x.md`), Next's client navigations (RSC),
  search pages, a showcase preview (`?preview=`), anything but GET, and any
  page that sets a cookie, isn't a 200 or was drawn without its content
  (`<NotKept />`, such as a legal page while Buildbase is down).
- **Ad and affiliate links:** `utm_*`, `fbclid`, `gclid`, `ref` and the like
  (`TRACKING_PARAMS`) are not part of the copy's key, so every click shares
  one copy. The address keeps them for the page's script. A parameter the
  server reads must never be on that list.

- **Prices by country:** `/`, `/pricing`, `/get-found`, `/affiliates` and `/tools` with every
  tool have a copy for each currency (`src/lib/currency.ts`). `near/` reads the visitor's country, since
  only it runs where they are, and passes the currency on in
  `x-levuche-currency`; it overwrites whatever a visitor sends.

Every answer on those pages carries `X-Page-Cache`: `NEAR-HIT`, `NEAR-STALE`
or `NEAR-FALLBACK` from the copy near the visitor, and `HIT`, `STALE`, `MISS`,
`FALLBACK` or `BYPASS` from the site's own Worker. `Age` says how many seconds
ago a copy was rendered. To check it, signed out:

```sh
curl -s -o /dev/null -D - -H 'Accept: text/html' https://levuche.com/pricing | grep -iE 'x-page-cache|^age'
```

(dev.levuche.com is behind Access, so use a browser signed in to Access and
look at the response headers in the network panel.) The first visit in a
data centre is a `HIT` or a `MISS`; the next ones are `NEAR-HIT`.

To see an edit at once, purge the zone's cache in the dashboard (**Caching** >
**Configuration** > **Purge Everything**), or load the page three times: a
visit after 5 minutes starts the new render, and one of the next two shows it.

### Two Workers

| Worker                                | Runs                                     | Does                                                       |
| ------------------------------------- | ---------------------------------------- | ---------------------------------------------------------- |
| `levuche-com-near` (`near/`)          | In the data centre nearest each visitor  | Static files, a copy of each page, asks the other for rest |
| `levuche-com` (`worker.ts`, the site) | Where Smart Placement puts it, one place | Renders, and keeps the central copy of each page           |

The site's Worker has Smart Placement (`"placement": { "mode": "smart" }` in
`wrangler.jsonc`): Cloudflare runs it near the Buildbase API, which shortens
each render's reads. The page copies used to be only there, so a visitor in India
waited for a trip to Paris even for a copy (0.35 s, against 0.2 s for a file
from nearby; measured 25 Dec 2026). The Worker in front answers those pages
nearby. When it has no copy yet, it gets the central one, so a quiet data
centre doesn't mean a new render.

- **Cost:** nothing extra to run. A call from one Worker to the other over a
  service binding isn't a billed request, the cache is free, and static files
  are free because the front Worker has them too (`assets` in
  `near/wrangler.jsonc`). Each page request adds a little CPU time.
  Cloudflare's own `"cache"` setting for Workers does a similar job, but it
  bills every request it sees, static files included, so it isn't used.
- **Order:** every deploy puts out the site first and then the Worker in
  front, from the same build (`deploy.yml`). The other way round, the front
  one could keep a page of the last deploy, whose script files are gone.
- **Previews:** a pull request's preview link goes to the site's Worker
  directly, so it never says `NEAR-`.
- **Undo:** in the dashboard, remove the route `levuche.com/*` from
  `levuche-com-near` (**Workers & Pages** > the Worker > **Settings** >
  **Domains & Routes**). The site's Worker has the custom domain and answers
  again at once. Then take the step out of `deploy.yml`, or the next deploy
  puts the route back. A roll back of the site needs the same version of both
  Workers: roll back the site, then `levuche-com-near`.

## 15. The order door

`https://levuche.com/order` is the address in every buyer's receipt. A receipt
is kept for years, so the address never changes; where it leads may. It draws
nothing: `src/lib/order-door.ts` answers a link with a 302 to the same path on
`ORDER_PAGE`, with ten known parameters and nothing else of the address.

| Site              | `ORDER_PAGE` (`vars` in `wrangler.jsonc`) |
| ----------------- | ----------------------------------------- |
| `levuche.com`     | `https://levuche.page/order`              |
| `dev.levuche.com` | `https://sites-dev.levuche.com/order`     |

It answers in `worker.ts` before the page cache and before Next.js, so a fault
in a page doesn't stop it. No page of this site may be called `order`; a test
says so. The deploy asks for it and turns red when it doesn't send on.

**To move the order page:**

1. Check that the new page opens a real test order with the same path and
   query.
2. At once: **Workers & Pages** > `levuche-com` > **Settings** > **Variables
   and Secrets** > `ORDER_PAGE`. It has to be an https address ending in
   `/order`, without a port, a name or a query; anything else is ignored and
   `https://levuche.page/order` is used.
3. The same day, in one pull request: `ORDER_PAGE` in `wrangler.jsonc`, the
   address in the step "Check the order door" of `deploy.yml`, and the table
   above. Until then the next deploy puts the old address back.
4. Open an old receipt's link.

**Never roll back to a version without it**: every receipt that names it would
open "not found". Revert the pull request that broke something instead.

**From outside** the uptime check asks
`https://levuche.com/order?order=check&token=check`, follows it, and expects
the order page's 404 for an order that isn't there. The owner sets it in Better
Stack.

**To check that the logs hold no key**: open
`https://dev.levuche.com/order?order=check&token=check`, wait a minute and
search the logs of `levuche-com-dev` and `levuche-com-near-dev` for `token=`.

## Sources

Cloudflare docs, read November 2026:

- [Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) and [Routes](https://developers.cloudflare.com/workers/configuration/routing/routes/)
- [Placement and two Workers](https://developers.cloudflare.com/workers/configuration/placement/) and [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) (read December 2026)
- [Wildcard DNS records](https://developers.cloudflare.com/dns/manage-dns-records/reference/wildcard-dns-records/)
- [Workers as the Cloudflare for SaaS fallback origin](https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/start/advanced-settings/worker-as-origin/) and [Cloudflare for SaaS plans](https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/plans/)
- [OpenNext on Cloudflare: deploying](https://opennext.js.org/cloudflare/howtos/dev-deploy)
- [Version URLs](https://developers.cloudflare.com/workers/versions-and-deployments/version-urls/) and [Cloudflare Access for Workers](https://developers.cloudflare.com/workers/configuration/cloudflare-access/)
- [Workers rate limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) and [rate limiting rules](https://developers.cloudflare.com/waf/rate-limiting-rules/)
- [Self-hosted Access applications](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/), [Access service tokens](https://developers.cloudflare.com/cloudflare-one/access-controls/service-credentials/service-tokens/) and [static asset headers](https://developers.cloudflare.com/workers/static-assets/headers/)
