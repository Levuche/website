import {
  attribute,
  EMPTY_WORDS,
  headOf,
  pieces,
  plain,
  PRICE,
  REACH,
  readable,
  without,
  type CheckAnswer,
} from './page-check.ts';

/*
 * What the sales page checker looks for (the route is
 * src/app/api/tools/sales-check), as the link in bio checker does in
 * page-check.ts: the page's HTML goes in, ten answers come out. It finds
 * words, not good ones, so each answer can be changed by hand.
 */

export const SALES_CHECKS = [
  'promise',
  'who',
  'get',
  'price',
  'button',
  'proof',
  'risk',
  'asked',
  'reach',
  'phone',
] as const;
export type SalesCheck = (typeof SALES_CHECKS)[number];

const WHO =
  /\b(for (?:people|anyone|everyone|you|beginners|busy|small|new|those|parents|teachers|students|women|men|makers|creators|owners|\w+ers)\b|is this for|who it.?s for|if you(?:.re| are| have| want| can.?t)\b|perfect for|made for)/i;
const PROOF =
  /(testimonial|reviews?\b|customers? sa(?:y|id)|people sa(?:y|id)|clients? sa(?:y|id)|what others|★|⭐|\b[45](?:\.\d)? (?:out of 5|stars?)\b|kind words|loved by)/i;
const RISK =
  /(refund|money.?back|guarantee|send it back|return (?:it|them|within)|free (?:trial|cancell?ation)|cancel any ?time|no risk)/i;
const ASKED = /\b(faq|questions|asked)\b/i;
const ACT =
  /\b(buy|get|order|book|join|start|enroll?|sign up|add to (?:cart|bag|basket)|download|reserve|shop|subscribe|try|pay|register|apply)\b/i;

export function checkSales(html: string): Record<SalesCheck, CheckAnswer> {
  const page = readable(html);
  const body = without(page, 'head|title');
  const main = without(body, 'nav|footer');
  const said = plain(main);
  const answer = (yes: boolean): CheckAnswer => (yes ? 'yes' : 'no');
  const phone = answer(
    /width\s*=\s*device-width/i.test(headOf(html).meta('viewport'))
  );
  // Drawn by a script: from outside there is nothing to read but its head.
  if (said.length < 200)
    return {
      ...(Object.fromEntries(
        SALES_CHECKS.map((id) => [id, 'unsure'])
      ) as Record<SalesCheck, CheckAnswer>),
      phone,
    };

  const heading = plain(pieces(main, 'h1')[0]?.text ?? '');
  const buttons = [...pieces(main, 'a'), ...pieces(main, 'button')]
    .map(({ tag, text }) => ({
      href: attribute(tag, 'href') ?? '',
      label: attribute(tag, 'aria-label') || plain(text),
    }))
    .filter(({ label }) => label && label.length < 60);
  const quotes = pieces(main, 'blockquote').length;
  const questions = pieces(main, 'h2|h3|h4|summary|dt').filter(({ text }) =>
    /\?\s*$/.test(plain(text))
  ).length;

  return {
    // Three words at least say more than a name does.
    promise: answer(heading.split(/\s+/).length >= 3),
    who: answer(WHO.test(said)),
    get: answer(
      pieces(main, 'li').filter(({ text }) => plain(text).length > 8).length >=
        3
    ),
    price: answer(PRICE.test(said)),
    button: answer(
      buttons.some(({ label }) => ACT.test(label) && !EMPTY_WORDS.test(label))
    ),
    proof: answer(quotes > 0 || PROOF.test(said)),
    risk: answer(RISK.test(said)),
    asked: answer(questions >= 2 || ASKED.test(said)),
    reach: answer(
      /href\s*=\s*["']?(?:mailto|tel|sms|https:\/\/(?:wa\.me|api\.whatsapp\.com))/i.test(
        body
      ) || pieces(body, 'a').some(({ text }) => REACH.test(plain(text)))
    ),
    phone,
  };
}
