import { india } from '../home/niches/india.ts';
import { HOME_WORDS } from '../home/words.ts';
import type { IndiaPack } from './pack.ts';

/* /india itself: simple English (the owner, 29 and 30 Dec 2026). */
export const en: IndiaPack = {
  language: 'en',
  own: 'English',
  sky: '#ffb627',
  free: 'Free',
  title: 'Your business on one page',
  /** The ad said ₹900, so the first words do too. */
  headline: 'Your business on one page. {price}, once.',
  line: 'Put your photos, prices, timings and a WhatsApp button on it, and send the link to anyone.',
  small:
    'Making it is free. You pay when you put it online. No monthly fee. The businesses here are made up.',
  gives: {
    title: 'What people see when they open your link.',
    // In the order people ask for it.
    items: [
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
    ],
  },
  price: {
    title: 'Once, for one page.',
    text: 'Make it and send friends a private preview for free. You pay when you put it online, and you can get all your money back within 14 days.',
    refunds: 'How refunds work',
    where: 'This is the price in India.',
  },
  steps: [
    'Pick what you do and type your name',
    'Put in your own photos, prices and number',
    'Put it online and send the link',
  ],
  questions: {
    title: 'Questions',
    items: [
      [
        'Is it really {price} only once?',
        'Yes. You pay {price} one time for one page. There is no monthly or yearly fee for it.',
      ],
      [
        'Can I see my page before I pay?',
        'Yes. Make the whole page free, and send friends a private link to look at it. You pay only when you put it online for everyone.',
      ],
      [
        'What if I don’t like it?',
        'Ask within 14 days and you get all your money back. Your page then goes offline. The [refund page](/refunds) says how.',
      ],
      [
        'Can I write in Hindi or my own language?',
        'Yes, the words on your page can be in any language. The buttons you use to make the page are in English.',
      ],
      [
        'Will my page come on Google?',
        'Google can find it once it’s online. It can take some days, and nobody can promise you a place in the list.',
      ],
    ],
  },
  terms: {
    title: 'The rules, in short',
    items: [
      'You need to be at least 18 to use Levuche.',
      'Your photos and words stay yours. Use only what you have the right to use.',
      'One page is {price}, once. Cancel within 14 days and you get all of it back.',
      'We can pause a page that breaks the rules.',
      'You can ask us to close your account any time.',
    ],
    note: 'This is a short version. The full terms are the ones that count.',
    full: 'Read the full terms',
  },
  header: {
    skip: 'Skip to content',
    menu: 'Menu',
    help: 'Help',
    contact: 'Contact',
    logIn: 'Log in',
    dashboard: 'Dashboard',
    language: 'Language',
  },
  footer: {
    label: 'Footer',
    terms: 'Terms',
    privacy: 'Privacy',
    cookies: 'Cookies',
    refunds: 'Refunds',
    owner: 'Levuche is operated by {owner}.',
  },
  words: HOME_WORDS,
  businesses: india,
};
