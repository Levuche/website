import type { ToolPage } from './types.ts';

export const newsletterNamesPage: ToolPage = {
  slug: 'newsletter-name-ideas',
  group: 'words',
  name: 'Newsletter name ideas',
  line: 'Ten names for a letter people open.',
  sample: 'Plain, warm or odd',
  art: {
    things: 'letter',
    scene: 'pattern',
    paint: {
      bg: '#FBF4E6',
      surface: '#FFFFFF',
      text: '#26201A',
      accent: '#AD3B21',
    },
  },
  title: 'Newsletter name generator: ten for your topic',
  description:
    'Type what your newsletter is about and how it should sound. Get ten names, some with your own name or town in them, each ready to copy. Free, no account.',
  lead: 'Say what your letter is about and how it should sound: plain, warm or a little odd. You get ten names with your topic in them, and two that only you can use.',
  how: {
    title: 'How the names are made',
    text: 'Each mood has its own eight, and your topic goes into every one. The last two use your first name and your town. A name with you in it is the easiest one to have to yourself.',
  },
  guide: {
    before: 'Then you need people to read it.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'starts where you are now.',
  },
  tips: {
    title: 'Before you settle on one',
    items: [
      {
        title: 'Look at your own inbox',
        text: 'Which three letters do you open every time? Say their names out loud. They’re shorter than you remember.',
      },
      {
        title: 'Try it as a sentence',
        text: '“Did you read ___ this week?” If you’d feel silly saying it, your readers will too, and they won’t tell anyone.',
      },
      {
        title: 'Don’t promise a day you can’t keep',
        text: '“Sunday” in the name is lovely until the first Sunday you’re on holiday. “On Sundays, mostly” is a way out.',
      },
    ],
  },
  examples: {
    title: 'See a letter with a page',
    text: 'Two example pages built with Levuche. A name, what’s in it and one box to sign up.',
    pages: ['writers/small-hours-letters', 'writers/startup-field-notes'],
    all: {
      href: '/examples/writers',
      label: 'See all podcast and writing pages',
    },
  },
  questions: {
    title: 'Questions about naming a newsletter',
    items: [
      {
        question: 'Can I use my own name?',
        answer:
          'Yes, and it never runs out. It works best when people know you already. If they don’t, put the topic beside it.',
      },
      {
        question: 'Should “newsletter” be in it?',
        answer:
          'You don’t need it. Everyone can see that it’s an email. Use the room for what it’s about.',
      },
      {
        question: 'Can I change it later?',
        answer:
          'Yes. Say so in one letter, keep the old name in brackets for a month, and keep the same sender so that it still arrives.',
      },
      {
        question: 'How do I know if it’s taken?',
        answer:
          'Search for the name with the word “newsletter”, and look if the web address is free. Two small letters with one name can live together. A big one with yours can’t.',
      },
    ],
  },
  related: [
    'podcast-name-ideas',
    'newsletter-income-calculator',
    'free-download-ideas',
    'email-sign-up-notice',
  ],
};
