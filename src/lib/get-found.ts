/**
 * The words of /get-found, "Be found on Google under your own name", and of
 * the own domain's row on /pricing and in its Markdown twin, so all three
 * say the same.
 *
 * What may be promised here (docs/BLOG.md has the same rule for posts):
 * nothing about a higher place on Google, a sure listing or a date for it.
 * An own domain doesn't rank higher by itself, and Google decides what it
 * lists. The price is Buildbase's (`ownDomainPrice` in billing.ts), so every
 * line with one also reads well without it.
 */

export const GET_FOUND_PATH = '/get-found';

export const GET_FOUND_TITLE = 'Be found on Google under your own name';

export const GET_FOUND_DESCRIPTION =
  'Every Levuche page comes ready for Google. Add your own domain and the address is yours too. See what’s included and what Google decides.';

export const GET_FOUND_LEAD =
  'Every Levuche page is ready for Google. Add your own domain, such as yourname.com, and the address is yours too.';

/** What every page has, with nothing to buy or set up. */
export const READY_FOR_GOOGLE = [
  {
    title: 'Your name on it',
    body: 'Google gets your name, not ours, to show above your page.',
  },
  {
    title: 'Your own title and description',
    body: 'Write what people read before they press.',
  },
  {
    title: 'A list of your pages',
    body: 'Search engines get it by themselves, and it updates when you publish.',
  },
  {
    title: 'Your searches, in Google’s own tool',
    body: 'Copy one line from Google Search Console into Settings, and see what people typed to find you. The tool is free.',
  },
] as const;

/** What an own domain adds. */
export const OWN_DOMAIN_GIVES = [
  {
    title: 'A name people can say',
    body: 'It’s easier to read out, print on a card and remember.',
  },
  {
    title: 'Yours to keep',
    body: 'If you ever leave Levuche, the address goes with you.',
  },
  {
    title: 'Old links keep working',
    body: 'Your levuche.page links and QR codes send people on.',
  },
  {
    title: 'Every address in one place',
    body: 'Add your domain to Google Search Console once, and it covers every address on it.',
  },
] as const;

/** What to know first, said as plainly as what it gives. */
export const BEFORE_YOU_BUY = [
  'You buy the domain itself from a company such as GoDaddy or Namecheap, and pay them each year too.',
  'You copy two settings from Levuche to that company’s site. It often takes minutes and can take a day.',
  'A domain doesn’t put you higher on Google by itself, and nobody can promise you a place there.',
  'When you move to a new address, Google can take a few weeks to follow.',
] as const;

export const SKIP_IT =
  'You can skip it if your visitors all come from Instagram, TikTok or YouTube. Your levuche.page address works just as well there.';

export const GET_FOUND_STEPS = [
  { title: 'Make your page', body: 'Building it is free.' },
  { title: 'Publish it', body: 'Google can find it from then on.' },
  {
    title: 'Add your domain when you want it',
    body: 'Settings shows you the two things to copy.',
  },
] as const;

/** "It costs $12 a year for one page", with or without the price. */
export const ownDomainCost = (price: string) =>
  price
    ? `Your own domain costs ${price} a year for one page. You add it in the app, after you buy your page.`
    : 'Your own domain is a yearly extra for one page. You add it in the app, after you buy your page.';

export const getFoundQuestions = (price: string) => [
  {
    question: 'Do I need my own domain to be on Google?',
    answer: 'No. Pages on levuche.page addresses can be listed too.',
  },
  {
    question: 'How soon will my page show?',
    answer:
      'It can take from a few days to a few weeks. Google decides what it lists and when.',
  },
  {
    question: 'What do I pay for my own domain?',
    answer: `${price ? `${price} a year to Levuche` : 'A yearly price to Levuche, shown before you pay'}, for one page, and what the company you buy the domain from asks each year. You also need a page you’ve [bought](/pricing).`,
  },
  {
    question: 'Can I add a domain later?',
    answer: 'Yes, at any time. Your old links keep working.',
  },
  {
    question: 'What happens if I stop paying for it?',
    answer:
      'Your page goes back to its levuche.page address, and your domain sends visitors there for as long as you keep the domain.',
  },
  {
    question: 'Can I see who searched for me?',
    answer: 'No. Google shows the words and how often, never the person.',
  },
];

/** The own domain's row on /pricing, under the cards, and in its twin. */
export const OWN_DOMAIN_ROW = {
  title: 'Your own domain',
  body: 'Your page at yourname.com. You buy the domain itself from a company such as GoDaddy or Namecheap, and add it in the app after you buy your page.',
  link: 'What your own domain does',
} as const;
