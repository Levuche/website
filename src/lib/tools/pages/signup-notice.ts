import type { ToolPage } from './types.ts';

export const signupNoticePage: ToolPage = {
  slug: 'email-sign-up-notice',
  group: 'words',
  name: 'Email sign-up notice',
  line: 'What to say beside the box.',
  sample: 'A line, a tick box and a page',
  art: {
    things: 'shield+envelope',
    scene: 'still',
    paint: {
      bg: '#E1F5EE',
      surface: '#FFFFFF',
      text: '#0C2D25',
      accent: '#087F5B',
    },
  },
  title: 'Privacy notice for an email sign-up form',
  description:
    'Say what you send, how often and with which tool. Get one line for beside the box, words for a tick box and a short privacy notice to link to. Free.',
  lead: 'Say what you’ll send, how often and with which tool. You get one line to put under the box, words for a box to tick, and a short notice in plain language to link to.',
  how: {
    title: 'What’s in it',
    text: 'Who keeps the list, what for, with which tool, what the tool counts, how to leave, and what people can ask of you. It’s a start for a small list and not legal advice.',
  },
  guide: {
    before: 'People sign up when they know what they get.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'to see where the box belongs.',
  },
  tips: {
    title: 'A list people stay on',
    items: [
      {
        title: 'Send the first one at once',
        text: 'Say hello, say what comes and when. If the first letter comes three weeks later, they’ve forgotten you and press “junk”.',
      },
      {
        title: 'Ask for less',
        text: 'You don’t need a birthday to send a recipe. What you never asked for, you can’t lose and don’t have to explain.',
      },
      {
        title: 'Make leaving easy',
        text: 'One press, no questions, no “are you sure?”. People who can leave easily come back. The others mark you as junk.',
      },
    ],
  },
  examples: {
    title: 'See the line in place',
    text: 'Two example pages built with Levuche. A box, a reason to fill it in and what happens next.',
    pages: ['writers/quiet-science', 'food/the-lentil-diaries'],
    all: {
      href: '/examples/writers',
      label: 'See all podcast and writing pages',
    },
  },
  questions: {
    title: 'Questions about sign-up forms',
    items: [
      {
        question: 'Do I need this for a small list?',
        answer:
          'In many countries, yes, as soon as you keep people’s addresses for more than your own friends. A short, honest text is most of the work.',
      },
      {
        question: 'Do I need a box to tick?',
        answer:
          'If the form is only for the letter, typing the address and pressing the button can be enough in many places. If the form is for something else, such as an order, use a box, and leave it empty.',
      },
      {
        question: 'May I add people who bought from me?',
        answer:
          'Rules differ a lot on that. The safe way is to ask when they buy: “May I write to you when there’s something new?”',
      },
      {
        question: 'Is this enough by law?',
        answer:
          'I can’t promise that. It covers what a small list usually has to say. Look at your own country’s data protection office, which often has a page for small businesses.',
      },
    ],
  },
  related: [
    'refund-policy-maker',
    'newsletter-name-ideas',
    'free-download-ideas',
    'faq-writer',
  ],
};
