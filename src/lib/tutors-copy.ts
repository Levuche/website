import {
  SELLER_FEE,
  SELLER_FEE_LIMIT,
  SELLER_FEE_LIMIT_SALES,
} from './seller-fee.ts';

/*
 * The words on /tutors and /tutors/made-for-you, for teachers, tutors and
 * coaches. The teachers in the pictures are made up, and both pages say so.
 * Never add a made-up customer, review or earning here.
 *
 * `price` is what one page costs, from Buildbase. The price of a page we make
 * is ours to set, in dollars alone, so its words never go through `words()`
 * (prices-here.ts), which would read "$99" as another add-on's price.
 */

export const TUTORS_PATH = '/tutors';
export const MADE_FOR_YOU_PATH = '/tutors/made-for-you';

/** What we charge to make a page for someone, the page itself included. */
export const MADE_FOR_YOU_PRICE = '$99';

/** How long it takes, from their answers to a private link. */
export const MADE_FOR_YOU_TIME = '3 working days';

export const TUTORS_TITLE = 'A website for tutors and teachers';

export const TUTORS_LINE =
  'Put your lessons, prices and free times on one page. Then send one link to every parent who asks.';

export const tutorsHeadline = (price: string) =>
  price ? `Your tutoring website. ${price}, once.` : 'Your tutoring website.';

/** What parents ask, and what the page says before they do. */
export const PARENTS_ASK = [
  {
    title: '“How much is a lesson?”',
    body: 'Show each lesson with its length, its price and who it suits.',
  },
  {
    title: '“When are you free?”',
    body: 'List the times you have left, or link the calendar you already use.',
  },
  {
    title: '“Do other parents like you?”',
    body: 'Add the kind words families have sent you, once they say you may.',
  },
  {
    title: '“How do we start?”',
    body: 'Give them one button: book a call, message you on WhatsApp or send an email.',
  },
];

/** A sample page: its picture, its address and the plain list it replaced. */
export const SAMPLE_PAGES = [
  {
    id: 'piano',
    title: 'Piano teacher',
    name: 'Leopold, piano teacher',
    href: 'https://eight-keys-piano.levuche.page',
    link: 'Open the piano page',
    alt: 'Sample page of a piano teacher on a phone: dark green, with piano keys, a portrait and a list of free lesson times',
    about: 'Free times, three lesson lengths and the rule for missed lessons.',
    before: [
      'Instagram',
      'Lesson sign-up form',
      'Price list (old PDF)',
      'Message me',
    ],
    change:
      'Before, a parent opened four links to find a price. Now the free times and prices are on the page.',
  },
  {
    id: 'chess',
    title: 'Chess coach',
    name: 'Casimir, chess coach',
    href: 'https://queen-hangs-twice.levuche.page',
    link: 'Open the chess page',
    alt: 'Sample page of a chess coach on a phone: dark brown, with a portrait and a chess puzzle',
    about: 'A puzzle first, then lessons sorted by where people get stuck.',
    before: ['My chess profile', 'Calendar', 'Course on another site', 'Email'],
    change:
      'Before, a stranger saw a rating and a calendar. Now they try a puzzle and see what a lesson feels like.',
  },
  {
    id: 'science',
    title: 'Science teacher',
    name: 'Mr. Bax, science',
    href: 'https://bench-seven-science.levuche.page',
    link: 'Open the science page',
    alt: 'Sample page of a science teacher on a phone: pale green squared paper, with an orange lab bench and a safety list',
    about: 'Four labs with free sheets, and answer keys for teachers only.',
    before: ['Lab sheets folder', 'Shopping list', 'Class photos', 'Contact'],
    change:
      'Before, everything sat in one shared folder. Now each lab says how long it takes and what goes wrong.',
  },
];

export const TUTORS_GIVES = [
  'One page with your lessons, prices, times and links',
  'Made for phones, tablets and computers',
  'A QR code for your card or the library board',
  'Change it any time, and the link stays the same',
  'All your money back within 14 days, for any reason',
];

/** The whole fee, with what happens once a page has reached the limit. */
export const TUTORS_FEE = `If parents pay you your usual way, Levuche takes nothing. If you sell through your page, Levuche takes ${SELLER_FEE} of each sale, up to ${SELLER_FEE_LIMIT} a year (US dollars) from one page. After that it’s 0% until the page’s next year starts. Stripe’s card fee is on top.`;

export const tutorsFaqs = (price: string, domainPrice: string) => [
  {
    question: price ? `Is it really ${price} only once?` : 'Do I pay once?',
    answer: `Yes, for one page at a levuche.page address. Your own web address is an optional extra${domainPrice ? ` at ${domainPrice} a year` : ''}.`,
  },
  {
    question: 'Can I see my page before I pay?',
    answer:
      'Yes. Make the whole page and send a friend a private link to look at it. You pay only when you put it online for everyone.',
  },
  {
    question: 'I teach through a tutoring site. Can I have a page too?',
    answer:
      'Yes, for the students you find yourself. Read your site’s rules first, because some don’t let you move their students anywhere else.',
  },
  {
    question: 'Can parents pay me on the page?',
    answer: `You can sell paid calls and downloads once your page is set up to sell. Buyers in the EU, the UK, India, Brazil and Mexico can’t buy them yet. Levuche’s ${SELLER_FEE} reaches its limit at ${SELLER_FEE_LIMIT_SALES} of sales in a year. The [fees page](/fees) has examples.`,
  },
  {
    question: 'Will parents find me on Google?',
    answer:
      'Google can find your page once it’s online. It can take some days, and nobody can promise you a place in the list.',
  },
];

export const MADE_FOR_YOU_TITLE = 'We make your tutoring website';

export const MADE_FOR_YOU_HEADLINE = `We make your tutoring website. ${MADE_FOR_YOU_PRICE}, once.`;

export const MADE_FOR_YOU_LINE =
  'Tell us what you teach. We write and design your page, and you pay only after you’ve seen it and want it online.';

export const MADE_FOR_YOU_GIVES = [
  'One page, written and designed for you',
  'Your lessons, prices, free times and links put in',
  'A look that suits what you teach',
  'Two rounds of changes before you pay',
  'The price of the page itself, so there’s nothing more to pay',
  'All your money back within 14 days',
];

export const MADE_FOR_YOU_LEAVES_OUT = [
  'Your own web address, an optional extra you pay for by the year',
  'Finding students for you, or running ads',
  'Photos of you. Send us yours, or we’ll draw a simple picture',
];

export const MADE_FOR_YOU_STEPS = [
  { title: 'You answer six questions', body: 'Short answers are fine.' },
  {
    title: 'We make your page',
    body: `You get a private link within ${MADE_FOR_YOU_TIME}. It works for a week.`,
  },
  {
    title: 'You decide',
    body: 'Ask for up to two rounds of changes. Pay when you want it online. If you don’t want it, you pay nothing.',
  },
];

/** What the page's main button could do, in the form's list. */
export const MAIN_BUTTONS = [
  'Book a first lesson',
  'Message me',
  'Email me',
  'I’m not sure',
];

export type MadeForYouAnswers = {
  teach: string;
  lessons: string;
  now: string;
  button: string;
};

/**
 * The answers as one message for the Contact form in Buildbase, which has
 * only a name, an email and a message. The first line tells it from others.
 */
export function madeForYouMessage(answers: MadeForYouAnswers): string {
  const said = (text: string) => text.trim() || 'No answer';
  return [
    `Please make my page (${MADE_FOR_YOU_PRICE}, from ${MADE_FOR_YOU_PATH})`,
    `What I teach, and to whom: ${said(answers.teach)}`,
    `Lessons, prices and free times: ${said(answers.lessons)}`,
    `Where parents find me now: ${said(answers.now)}`,
    `What the main button should do: ${said(answers.button)}`,
  ].join('\n\n');
}
