# Legal texts, ready to publish

The site never reads this folder. A legal page's text lives in one place, the
Buildbase doc `legal/<slug>` (docs/BUILDBASE.md). These are the four full texts
for services (Levuche/app#348), goods (Levuche/app#349), calls
(Levuche/app#344) and memberships (Levuche/app#346), each made from the text
before it with only the new words added. This is draft text, not legal advice,
and no lawyer has read it.

| File                       | Version | Goes live                                  | What's new                                                                                                |
| -------------------------- | ------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `seller-terms.md`          | 1.6     | Right after the app release that names 1.6 | All of 1.5 (the **Memberships** section), and the yearly limit on our fee, under Fees and Memberships     |
| `buying-from-a-creator.md` | 1.5     | With it                                    | A **Memberships** section, and members under refunds and data                                             |
| `privacy.md`               | 1.9     | Later: see below                           | All of 1.7, and what is kept about a member                                                               |
| `cookies.md`               | 1.7     | When published                             | The one-hour cookie that keeps what a buyer typed on a creator's buy page, and the buyer's sign-in cookie |

## The yearly limit on our fee: 1.6

Only the Seller terms change: the two lines about our fee say that it stops
for the year once a page has paid the limit on the Fees page. Release the app
with the row for 1.6 (`SELLER_TERMS_VERSIONS` in Levuche/app), then publish
`seller-terms.md` at once: until then nobody can agree to the Seller terms.
Its deploy finds the text here, on `dev`. No page had agreed to 1.5 by 30
December 2026, so nobody waits for the 30 days' email.

## Prices by country: Terms 1.4 and Fees 1.3

`terms.md` and `fees.md` are the live Terms 1.3 and Fees 1.2 with only these
words added: what Levuche's own prices are in India, that a page keeps the
currency it was first paid in, and that yearly extras don't renew by
themselves. Read the live texts again before publishing, set the day in
`effective`, and delete both files here once they are live.

## Memberships: 1.5, and privacy 1.8

1. The app's release brings the rows for 1.5 (`SELLER_TERMS_VERSIONS` in
   Levuche/app) and is in effect at once. Its deploy finds both texts here, on
   `dev`, so merge this folder first.
2. Right after that release, publish `seller-terms.md` and
   `buying-from-a-creator.md`. Until then nobody can agree to the Seller terms.
3. Publish `cookies.md` (1.7) before buyers can sign in on creators' pages: it
   names that cookie. Memberships need that sign-in.
4. Privacy 1.7 was never published, because parts of it aren't true yet. So
   memberships get 1.8: the live 1.5 with only the lines about members and
   sign-in. `privacy.md` here is 1.7 with the same lines, and is 1.9 now.

1.5 is published since 30 December 2026.

Everything under this heading is for memberships. The rest of this page is
about 1.3, 1.4 and privacy 1.9 (called 1.7 there).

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
