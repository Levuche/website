# Legal texts, ready to publish

The site never reads this folder. A legal page's text lives in one place, the
Buildbase doc `legal/<slug>` (docs/BUILDBASE.md). These are the four full texts
for services (Levuche/app#348), goods (Levuche/app#349) and calls
(Levuche/app#344), each made from the text that is live today with only the new
words added. This is draft text, not legal advice.

| File                       | Version | Goes live             | What's new                                                                                                                                                                                                                                            |
| -------------------------- | ------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `seller-terms.md`          | 1.4     | After the app release | All of 1.3 (**Goods**, **Bookings** and **Services**), and where buyers can be, by what is sold                                                                                                                                                       |
| `buying-from-a-creator.md` | 1.4     | After the app release | All of 1.3 (parcels, calls, deposits), where buyers can be, and cancelling a service in the UK                                                                                                                                                        |
| `privacy.md`               | 1.7     | Later: see below      | All of 1.6 (buyers' answers, delivery addresses, booking times, the record of their agreement, and how long they're kept), and what an order keeps: the buyer's country and who sold it. Also what goes and what stays when a buyer's data is deleted |
| `cookies.md`               | 1.7     | When published        | The one-hour cookie that keeps what a buyer typed on a creator's buy page, and the buyer's sign-in cookie                                                                                                                                             |

Their hashes are in `content/legal-versions.json`, and
`src/lib/legal-drafts.test.ts` fails when a text here changes without its
hash. If another change to one of these docs is published first, make its text
here again from the new live text, with the next number.

Affiliate programs of a creator's own aren't in here. Levuche would hold the
affiliates' money before paying it out, and an expert has to say whether that
needs a licence.

## 1.3 or 1.4

1.3 is the text in this folder at commit `c61fc5c`. 1.4 adds where buyers can
be by what is sold, once the app opens tips, free products and UK custom work
(the owner, 26 December 2026). Publish the version that the live app names as
the one in effect (`SELLER_TERMS_VERSIONS` in Levuche/app), or nobody can
agree. Its order:

1. Release this site with the 1.3 texts still in this folder, so they are on
   `main`. The app's code names 1.3 and 1.4, and its deploy keeps a copy of
   each: it finds a text in Buildbase or in this folder on `main` and `dev`,
   and stops without one.
2. Merge 1.4 here into `dev`. Don't release this site again before the app.
3. Release the app.
4. Publish both texts of the version in effect that day: 1.3 on 26 December
   2026, and 1.4 from 27 December (UTC) on. The tax guide goes with 1.4.
5. Then add the new countries to the `tip` and `service` item types in
   Buildbase. Paid tips and custom work stay closed there until this step.

## For the owner to decide

- **The day.** Right after the app release that brings the version. The
  Seller terms promise an email at least 30 days before a change, and nobody
  sells yet, so there is nobody to email. Check that first: if a page other
  than the owner's own has agreed to them, email its account holder.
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
   account holder about all four, with the new words.
2. Release this site, so links to the new sections of the Seller terms work,
   and then the app with the buy page's card box and its Seller terms 1.3 row.
   The row's hash must be the one in `content/legal-versions.json`. Its day is
   26 December 2026, so 1.3 is in effect as soon as the app is live.
3. Publish `cookies.md` once the card box is live. The privacy policy names
   the record that box makes, so 1.6 goes out then too: its text is this
   folder's `privacy.md` as it was before 1.7. Set `effective` to the day you
   publish them. If 1.7 is due the same day, publish 1.7 alone.
4. Right after the app release, publish `seller-terms.md` and
   `buying-from-a-creator.md`, in the version in effect that day ("1.3 or 1.4"
   above), with `effective` set to that day. Don't publish
   the Seller terms before it: the app shows them only when their version is
   the one in effect, so nobody could agree in between. The day in a text
   never changes its hash.
5. For each doc, replace the whole content in Buildbase, front matter
   included, in dev first and then in production.
6. Publish `privacy.md` (1.7) on the day orders start to keep the buyer's
   country and who sold it (Levuche/app#1555), and before that starts. Not
   earlier: until then it would say more than is kept. The other pages don't
   change with it.
7. Delete this folder.

If buyers can sign in on a creator's page by then (Levuche/app#381), that
cookie needs a row of its own in the cookie policy, so its text and hash
change.
