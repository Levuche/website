/*
 * The words on /india, the page ads in India open. The owner's rules (29 and
 * 30 Dec 2026): simple English, only ₹900 and no other currency, and nothing
 * about selling on Levuche.
 */

/**
 * What the ads say a page costs. The page shows Buildbase's rupee price and
 * says this only when Buildbase has none or doesn't answer.
 */
export const INDIA_PRICE = '₹900';

/** The ad said ₹900, so the first words do too. */
export const indiaHeadline = (price: string) =>
  `Your business on one page. ${price}, once.`;

export const INDIA_LINE =
  'Put your photos, prices, timings and a WhatsApp button on it, and send the link to anyone.';

/** What a page can have, in the order people ask for it. */
export const INDIA_GIVES: readonly (readonly [name: string, about: string])[] =
  [
    [
      'Photos and prices',
      'Your menu, your work or your fees, with a picture and a price on each.',
    ],
    [
      'A WhatsApp button',
      'People press it and your chat opens. No number to save, nothing to type.',
    ],
    [
      'Address and timings',
      'A map, your days and your hours, so nobody comes when you’re closed.',
    ],
    [
      'A QR code to print',
      'Put it on your counter, your board or your card. It opens your page.',
    ],
    [
      'On Google too',
      'Once your page is online, Google can find it and show it when people search.',
    ],
    [
      'Change it any time',
      'New price, new photo, closed for Diwali? Change the page. The link stays the same.',
    ],
  ];

export const INDIA_STEPS = [
  'Pick what you do and type your name',
  'Put in your own photos, prices and number',
  'Put it online and send the link',
];

export const indiaFaqs = (price: string) => [
  {
    question: `Is it really ${price} only once?`,
    answer: `Yes. You pay ${price} one time for one page. There is no monthly or yearly fee for it.`,
  },
  {
    question: 'Can I see my page before I pay?',
    answer:
      'Yes. Make the whole page free, and send friends a private link to look at it. You pay only when you put it online for everyone.',
  },
  {
    question: 'What if I don’t like it?',
    answer:
      'Ask within 14 days and you get all your money back. Your page then goes offline. The [refund page](/refunds) says how.',
  },
  {
    question: 'Can I write in Hindi or my own language?',
    answer:
      'Yes, the words on your page can be in any language. The buttons you use to make the page are in English.',
  },
  {
    question: 'Will my page come on Google?',
    answer:
      'Google can find it once it’s online. It can take some days, and nobody can promise you a place in the list.',
  },
];

/** The terms in short, with a link to all of them under it. */
export const indiaRules = (price: string) => [
  'You need to be at least 18 to use Levuche.',
  'Your photos and words stay yours. Use only what you have the right to use.',
  `One page is ${price}, once. Cancel within 14 days and you get all of it back.`,
  'We can pause a page that breaks the rules.',
  'You can ask us to close your account any time.',
];
