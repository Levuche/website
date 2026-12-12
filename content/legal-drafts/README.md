# Legal drafts: the monitoring tools (review copy)

The site never reads this folder. A legal page's text lives in one place, the
Buildbase doc `legal/<slug>` (docs/BUILDBASE.md). These are the new versions
of three pages, so the owner can review them in a pull request before
anything is posted (website#126, website#199's privacy point, website#513's
subprocessors finding).

This is draft text, not legal advice.

## Why now

New Relic (error reports) and Crisp (live chat) have run in production on
levuche.com and app.levuche.com since 8 December 2026, and Google Analytics
runs through the production Tracking & tags. The live Privacy, Cookies and
Subprocessors pages name none of them. Microsoft Clarity is on in
development only; these drafts cover it so it can be switched on in
production once they are published.

## Files

| File               | Becomes               | Change                                                                                    |
| ------------------ | --------------------- | ----------------------------------------------------------------------------------------- |
| `privacy.md`       | `legal/privacy`       | Version 1.1: chats, error reports, Google Analytics, Clarity and Cloudflare's page counts |
| `cookies.md`       | `legal/cookies`       | First version (1.0): Google Analytics and Clarity cookies, live chat, error reports       |
| `subprocessors.md` | `legal/subprocessors` | First version (1.0): New Relic, Google Analytics, Microsoft Clarity and Crisp added       |

Each is the live text read from production on 12 December 2026, with only
these changes. Vendor facts: Microsoft's Clarity cookie list, Crisp's cookie
policy and Google's "[GA4] Cookie usage on websites", read on 2 December 2026.

## Decisions for the owner

- **The 30-day notice.** The live Subprocessors page promises to "email
  account holders at least 30 days ahead, before we add a service that
  handles personal data". New Relic and Crisp are already on in production,
  so that notice wasn't sent. Either email account holders now with the new
  list (and wait 30 days before turning Clarity on in production), or turn
  New Relic and Crisp off in production until 30 days after the email
  (remove the `PRODUCTION_NEW_RELIC_*` and `PRODUCTION_CRISP_WEBSITE_ID`
  variables and release).
- **Clarity masking.** The text says all text is masked. That holds only with
  masking set to Strict in each Clarity project.
- **Better Stack.** It hosts status.levuche.com. If its email subscriptions
  are turned on there, it handles email addresses and needs a row too.
- **New Relic for server errors** (app#204). Not on yet. When it is, add
  "and errors from our servers" to New Relic's row and to the privacy
  policy's error reports item, as a new version.

Text in `[Review: ...]` is a question or a check. None may be left when a
page is published.

## Publishing a page

1. Settle every review note, then set `effective:` to the day it takes
   effect.
2. Paste the text (front matter included) into the Buildbase doc
   `legal/<slug>`, in development first, check it on dev.levuche.com, then
   in production. The owner publishes.
3. Add the row to `content/legal-versions.json` with the hash the page shows
   (`data-legal-hash`, or the failing e2e test prints it).
4. Delete the draft file here in the same pull request, and this folder with
   the last one, so Buildbase stays the only copy of the text.
