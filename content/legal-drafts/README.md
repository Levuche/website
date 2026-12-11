# Legal drafts for selling (review copy)

The site never reads this folder. A legal page's text lives in one place, the
Buildbase doc `legal/<slug>` (docs/BUILDBASE.md). These files are the drafts
for the selling pages, kept here so the owner and a lawyer can review them in
a pull request before anything is posted.

This is draft text, not legal advice. Every file needs a lawyer's review
(and the tax guide a tax adviser's) before it is published.

## Launch decisions the drafts follow

- Each creator is the seller, on their own Stripe account (direct charges).
  Jagodana LLC runs Levuche and is the party in every contract; no person is.
- Buyers in the EU and the UK can't buy at launch (owner, 10 Dec 2026),
  because Levuche would be the VAT seller there as built. The checkout block
  for this is being built in the app; the pages must not be published to
  production before it is live.
- The checkout and receipt name the seller and show how to reach them. That
  is being built in the app too; the drafts describe it.
- Fee numbers stay on the Fees page only. The drafts link to it.

## Files

| File                       | Becomes                                               | Change                                                          |
| -------------------------- | ----------------------------------------------------- | --------------------------------------------------------------- |
| `seller-terms.md`          | `legal/seller-terms`                                  | New                                                             |
| `buying-from-a-creator.md` | `legal/buying-from-a-creator`                         | New; replaces the retired pack terms                            |
| `creator-rules.md`         | `legal/creator-rules`                                 | Rewritten                                                       |
| `refunds.md`               | `legal/refunds`                                       | Rewritten: only what Levuche sells                              |
| `selling-tax-guide.md`     | Levuche/app `docs/help/selling-tax.md` (a help guide) | New; shows at `/docs/guides/selling-tax` once the app copies it |

Three more pages change only a few words. Make these edits in their Buildbase
docs, in the same release, and give each version 1.0:

- `legal/terms`: the intro's "If you buy a pack, see the pack terms." becomes
  "If you sell, the [Seller terms](/seller-terms) apply too. If you buy from a
  creator, see [Buying from a creator](/buying-from-a-creator)." Under
  Selling, "you are the seller of every pack" becomes "you are the seller of
  everything you sell", and the section ends "The Seller terms set out the
  rest."
- `legal/fees`: under "How a sale is split", "pack" becomes "product".
- `legal/privacy`: "If you buy a pack" becomes "If you buy from a creator",
  and "deliver your pack" becomes "deliver your order". Its two
  hello@levuche.com links become privacy@levuche.com, the address the site
  gives privacy pages (`src/lib/contact.ts`). The lawyer checks the
  page again once the buyer-data role in the Seller terms is settled.

## Review notes

Text in `[Review: ...]` is a question for the owner or the lawyer. None may
be left when a page is published. The main ones:

- Seller terms, Taxes: the wording on EU and UK VAT.
- Seller terms, buyers' data: is Levuche the creator's processor or a
  separate controller, and is a data processing addendum needed?
- Seller terms, Law: arbitration with a class-action waiver, or courts.
- Downloads and Buying from a creator: the EU and UK 14-day right to cancel
  stays in the text while those buyers are blocked (app#199 collects the
  waiver at checkout).
- Refund policy: the page payment rule (website#299, website#312) and a rule
  for section packs.

## Publishing a page

1. Settle every review note, then set `effective:` to the day it takes
   effect.
2. Paste the text (front matter included) into the Buildbase doc
   `legal/<slug>`, in development first, check it on dev.levuche.com, then
   in production. The owner publishes.
3. Add the row to `content/legal-versions.json` with the hash the page shows
   (`data-legal-hash`, or the failing e2e test prints it).
4. Delete the draft file here in the same pull request, so Buildbase stays
   the only copy of the text.
