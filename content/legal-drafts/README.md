# Legal drafts: the countries we don't sell to (review copy)

The site never reads this folder. A legal page's text lives in one place, the
Buildbase doc `legal/<slug>` (docs/BUILDBASE.md). These are the word changes
for website#645, for the owner and a lawyer to review before anything is
posted. This is draft text, not legal advice.

Both docs go from version 1.1 to 1.2. The Seller terms promise account
holders an email at least 30 days before a change takes effect, so set
`effective` to a day at least 30 days after that email goes out. Buying from
a creator can use the same day.

## Seller terms (`legal/seller-terms`)

Under **Who can sell**, replace:

> For now, buyers in the EU and the UK can't buy through Levuche. If you live
> there, you can still sell to buyers in other countries.

with:

> For now, buyers in the EU, the UK, India, Brazil and Mexico can't buy
> through Levuche. If you live in the EU or the UK, you can still sell to
> buyers in other countries.
>
> Buyers in Cuba, Iran and North Korea can't buy or claim anything through
> Levuche, because US sanctions cover those countries. We may add a country
> when sanctions change.

Under **Taxes**, replace:

> We don't let buyers in the EU or the UK buy through Levuche at the moment,
> because the law there would make Levuche charge the VAT on those sales.
> When we open sales there, Levuche will charge and pay that VAT itself, and
> we'll tell you before that starts.

with:

> We don't let buyers in the EU, the UK, India, Brazil or Mexico buy through
> Levuche at the moment, because the law there could make Levuche charge the
> tax on those sales. Free downloads still work in India, Brazil and Mexico.
> When we open sales in one of these places, we'll tell you before that
> starts who charges and pays the tax there.

## Buying from a creator (`legal/buying-from-a-creator`)

Under **Who you buy from**, replace:

> For now, you can't buy through Levuche if you're in the EU or the UK. The
> checkout tells you before you pay.

with:

> For now, you can't buy through Levuche if you're in the EU, the UK, India,
> Brazil or Mexico, and you can't buy or claim anything if you're in Cuba,
> Iran or North Korea. The page tells you before you pay.

## After the owner approves

1. Send the email to account holders.
2. On the effective day, make the edits in the two Buildbase docs, with
   `version: 1.2` and the day in the front matter.
3. Add both rows to `content/legal-versions.json` and delete this folder in
   the same pull request.
