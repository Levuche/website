# Legal drafts: services (review copy)

The site never reads this folder. A legal page's text lives in one place, the
Buildbase doc `legal/<slug>` (docs/BUILDBASE.md). These are the word changes
for services (Levuche/app#348), for the owner to review before anything is
posted. This is draft text, not legal advice.

Four docs change. Each needs a new version, because a listed text never
changes under its version: `seller-terms` 1.3, `buying-from-a-creator` 1.3,
`privacy` 1.5 and `cookies` 1.5. If another change to one of them is
published first, take the next number.

## Seller terms (`legal/seller-terms`)

Add this section after **Downloads**. Keep the heading exactly as it is,
because the app's sale card links to `/seller-terms#services`.

> ## Services
>
> This section covers work you do for one buyer after they order, such as a portrait, a review or a custom design.
>
> **What you offer**
>
> - Say in your product what the buyer gets, how many rounds of changes are included and how long it takes. Do the work with reasonable care and skill, and as you described it.
> - Don't offer legal, medical, tax or financial advice, or any other work that needs a licence, unless you hold that licence where your buyer lives.
> - Don't sell schoolwork for a buyer to hand in as their own, fake reviews or documents, or work that shows a real person in a false or sexual way.
> - You work for yourself. Selling a service here doesn't make you an employee, agent or partner of Levuche.
>
> **Delivery**
>
> - Your delivery time starts when the buyer pays, or pays the deposit.
> - Deliver through Levuche, so the buyer has the work on their order page. If you deliver a link, keep it working for at least 30 days.
> - If you need more time, ask the buyer and agree on a new date in writing before the first one passes.
>
> **Payment**
>
> - If you take a deposit, charge the rest only when the work is ready, and only the amount the buyer saw before they paid. Never use a buyer's card for anything else.
>
> **Refunds**
>
> - If you can't take a request, turn it down as soon as you can. The buyer gets back everything they paid.
> - If you're late and the buyer hasn't agreed to a new date, refund them in full when they ask before you deliver. Levuche doesn't refund late work for you.
> - If the work is missing, can't be opened or clearly isn't what you described, fix it or refund the buyer when they ask within 14 days of delivery.
> - These rules apply even if your own refund policy gives less. They don't replace rights the buyer's local law gives them.
>
> **Who owns the work**
>
> - Unless your product says otherwise, you keep the copyright in the finished work. Once the buyer has paid in full, they may use, copy and show it, for themselves or their business, anywhere and for as long as they like. They may not sell it on by itself or say that they made it.
> - If you promise to hand over the copyright, give the buyer a written transfer that you've signed. A sale alone doesn't move it.
> - If you refund an order in full, the buyer's right to use the work ends.
> - What a buyer sends you stays theirs. Use it only for their order. Ask them in writing before you show work that has their photo, name or private details in it.
>
> **Buyers' answers**
>
> - Ask only for what you need to do the work. Don't ask for passwords, card or bank details, ID numbers or health details.
> - We delete buyers' answers from Levuche 180 days after you deliver or refund. Delete your own copies when you no longer need them.

**For the owner to decide**

- Late work: a full refund when the buyer asks before it's delivered. The app
  never refunds late work by itself.
- 14 days to ask about work that isn't as described, as for downloads.
- Who owns the work: the creator keeps the copyright and the buyer may use
  it. US law moves a copyright only with a signed document, so a sale can't
  promise ownership by itself. The other choice is to have every creator sign
  a transfer.

## Buying from a creator (`legal/buying-from-a-creator`)

Under **After you pay**, add:

> - For a service, your order page shows when the work is due, and gives you the finished work. If you paid a deposit, you agreed on the buy page that your card is kept and charged the rest, once, when the creator says your order is ready. The buy page shows both amounts before you pay.

Under **Refunds**, replace:

> We can't refund for the creator, but we'll look into it and may pause their selling.

with this, because the Seller terms say that Levuche may refund a buyer:

> We don't usually refund for the creator, but we'll look into it and may pause their selling.

and add:

> - For a service, you get a full refund if the creator turns your request down. You can also get one if the work is late, you haven't agreed to a new date and you ask before it's delivered. If the finished work is missing, can't be opened or clearly isn't what the page described, ask within 14 days of delivery. The creator must fix it or refund you.

After **Refunds**, add a section:

> ## What you can do with a service
>
> - Unless the page says otherwise, the creator keeps the copyright. Once you've paid in full, you may use, copy and show the work, for yourself or your business. You may not sell it on by itself or say that you made it.
> - Don't put passwords, card or bank details, ID numbers or health details in your answers. Send other people's photos or details only if they agree.

## Privacy policy (`legal/privacy`)

Under **What we collect**, add:

> - **If you order a service:** your answers to the creator's questions, any link you send, and the file or link the creator delivers. Only the page's owner and admins see your answers. We also keep a record that you agreed to your card being charged the rest of a deposit. Stripe keeps the card itself.

Under **How long we keep it**, add:

> - Your answers to a creator's questions: 180 days after the work is delivered or refunded.

## Cookie policy (`legal/cookies`)

In the first paragraph, replace:

> set only the page_state cookie below, and no analytics cookies

with:

> set only the page_state and buy_form cookies below, and no analytics cookies

Under **Cookies the site needs**, add a row:

> | buy_form_0 to buy_form_3 | Keeps what you typed on a creator's buy page, so it's still there if you come back from the payment page. It includes your name, your email and your answers, never your card, and is set only for that buy page | 1 hour |

If buyers can sign in on a creator's page by then (Levuche/app#381), its
cookie needs a row of its own and a mention in the first paragraph.

## After the owner approves

1. Email the account holders. The Seller terms promise at least 30 days, so
   set `effective` to a day after that. If no page but the owner's own has
   agreed to the Seller terms, the owner may choose an earlier day.
2. Add `services` to `SELLER_TERMS_ANCHORS` (`src/lib/legal.ts`), and list
   the new rows in `content/legal-versions.json`. The hash leaves out the
   front matter, so it can be worked out before the day is set.
3. In Levuche/app, add 1.3 to `SELLER_TERMS_VERSIONS` with the same hash and
   day, and release it. The app offers only terms it knows.
4. On the day, publish the four docs, in dev first, with the version and the
   day in the front matter.
5. Delete this folder in the pull request that lists the versions.
