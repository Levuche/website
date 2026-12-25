# Legal texts for services, ready to publish

The site never reads this folder. A legal page's text lives in one place, the
Buildbase doc `legal/<slug>` (docs/BUILDBASE.md). These are the four full texts
for services (Levuche/app#348), each made from the text that is live today with
only the services words added. This is draft text, not legal advice.

| File                       | Version | Goes live       | What's new                                                                    |
| -------------------------- | ------- | --------------- | ----------------------------------------------------------------------------- |
| `seller-terms.md`          | 1.3     | 28 January 2027 | A **Services** section at the end                                             |
| `buying-from-a-creator.md` | 1.3     | 28 January 2027 | Deposits, refunds for services, and what the buyer may do with the work       |
| `privacy.md`               | 1.6     | When published  | Buyers' answers, the record of their agreement, and how long answers are kept |
| `cookies.md`               | 1.6     | When published  | The one-hour cookie that keeps what a buyer typed on a creator's buy page     |

Their hashes are in `content/legal-versions.json`, and
`src/lib/legal-drafts.test.ts` fails when a text here changes without its
hash. If another change to one of these docs is published first, make its text
here again from the new live text, with the next number.

## For the owner to decide

- **The day.** The Seller terms promise an email at least 30 days before a
  change. 28 January 2027 works if that email goes out by 29 December 2026. If
  no page but the owner's own has agreed to the Seller terms, the owner may
  choose an earlier day.
- **Late work:** a full refund when the buyer asks before it's delivered. The
  app never refunds late work by itself.
- **Work that isn't as described:** 14 days to ask, as for downloads.
- **Who owns the work:** the creator keeps the copyright and the buyer may use
  it. US law moves a copyright only with a signed document, so a sale can't
  promise ownership by itself.

## How to publish

1. Email the account holders about all four, with the new words. The page
   at `/seller-terms` shows the old text until the day.
2. Release the app with the buy page's card box and its Seller terms 1.3 row.
   The day in that row must be the day in `seller-terms.md` here. Changing the
   day never changes a hash.
3. Publish `privacy.md` and `cookies.md` once the card box is live, because
   the privacy policy names the record it makes. Set `effective` to the day you
   publish them.
4. On the day, from 00:00 UTC (5:30 AM in India), publish `seller-terms.md` and
   `buying-from-a-creator.md`. Don't publish the Seller terms earlier: the app
   shows them only when their version is the one in effect, so nobody could
   agree in between.
5. For each doc, replace the whole content in Buildbase, front matter
   included, in dev first and then in production.
6. Delete this folder.

If buyers can sign in on a creator's page by then (Levuche/app#381), that
cookie needs a row of its own in the cookie policy, so its text and hash
change.
