# Legal texts for services, goods and calls, ready to publish

The site never reads this folder. A legal page's text lives in one place, the
Buildbase doc `legal/<slug>` (docs/BUILDBASE.md). These are the four full texts
for services (Levuche/app#348), goods (Levuche/app#349) and calls
(Levuche/app#344), each made from the text that is live today with only the new
words added. This is draft text, not legal advice.

| File                       | Version | Goes live      | What's new                                                                                                   |
| -------------------------- | ------- | -------------- | ------------------------------------------------------------------------------------------------------------ |
| `seller-terms.md`          | 1.3     | 4 January 2027 | Sections for **Goods**, **Bookings** and **Services**, and three lines that only fitted downloads            |
| `buying-from-a-creator.md` | 1.3     | 4 January 2027 | Parcels, calls, deposits, their refunds, and what the buyer may do with a service's work                     |
| `privacy.md`               | 1.6     | When published | Buyers' answers, delivery addresses, booking times, the record of their agreement, and how long they're kept |
| `cookies.md`               | 1.6     | When published | The one-hour cookie that keeps what a buyer typed on a creator's buy page                                    |

Their hashes are in `content/legal-versions.json`, and
`src/lib/legal-drafts.test.ts` fails when a text here changes without its
hash. If another change to one of these docs is published first, make its text
here again from the new live text, with the next number.

Affiliate programs of a creator's own aren't in here. Levuche would hold the
affiliates' money before paying it out, and an expert has to say whether that
needs a licence.

## For the owner to decide

- **The day.** 4 January 2027, soon after the app release that brings version
  1.3. The Seller terms promise an email at least 30 days before a change, so
  first check that no page but the owner's own has agreed to them. If another
  has, email its account holder and choose a day at least 30 days later. If the
  app release is later than this day, choose a new day.
- **Late work on a service:** a full refund when the buyer asks before it's
  delivered. The app never refunds late work by itself.
- **Work that isn't as described:** 14 days to ask, as for downloads.
- **Who owns the work:** the creator keeps the copyright and the buyer may use
  it. US law moves a copyright only with a signed document, so a sale can't
  promise ownership by itself.
- **Goods:** 30 days to send when the page gives no time, 14 days to report
  damage, 30 days to report a missing parcel and 7 days to refund.
- **Calls:** a new time or a full refund when the creator is more than 15
  minutes late, and a wait of 15 minutes for a late buyer.

## Before goods go on sale

The US INFORM Consumers Act covers online marketplaces for new goods. For a
seller with 200 or more sales worth $5,000 or more in 12 months, the
marketplace has to collect and check bank, tax and contact details, and show
buyers a phone number and an online way to report the seller on each product.
The Goods section tells creators about it. Levuche has no screen or steps for
it yet, so settle those before the `physical` type is published in production.
A tax adviser should also say whether Levuche must collect sales tax on goods.

## How to publish

1. If any page but the owner's own has agreed to the Seller terms, email its
   account holder about all four, with the new words. The page at
   `/seller-terms` shows the old text until the day.
2. Release this site, so links to the new sections of the Seller terms work,
   and then the app with the buy page's card box and its Seller terms 1.3 row.
   The row's hash must be the one in `content/legal-versions.json`, and its day
   the day in `seller-terms.md` here. Changing the day never changes a hash.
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
