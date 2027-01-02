import type { ToolPage } from './types.ts';

export const buttonTextPage: ToolPage = {
  slug: 'button-text-ideas',
  group: 'words',
  name: 'Button text ideas',
  line: 'Better words than “Submit”.',
  sample: 'To buy, book, join or write',
  art: {
    things: 'cursor',
    scene: 'rays',
    paint: {
      bg: '#FF8FB1',
      surface: '#FFF0F4',
      text: '#3D0016',
      accent: '#8E0036',
    },
  },
  title: 'Call to action generator: words for your button',
  description:
    'Pick what should happen when someone presses it. Get up to eight button texts with your own words and price in them, and a line to put under it. Free.',
  lead: 'Pick what should happen when someone presses the button, and say what it’s about. You get up to eight texts to choose from, and one on your own page to look at.',
  how: {
    title: 'What makes a good one',
    text: 'It says what happens next, in words the visitor would use. All of these finish the sentence “I want to …”, because that’s what someone thinks just before they press.',
  },
  guide: {
    before: 'A button works when the page above it has done its job.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'for the rest.',
  },
  tips: {
    title: 'Small changes, more presses',
    items: [
      {
        title: 'Take the button to the thumb',
        text: 'Hold your phone in one hand and open your page. If you can’t reach the button without changing your grip, it’s too high up.',
      },
      {
        title: 'The price can be in it',
        text: '“Get it for $18” sends away the ones who’d leave anyway, and the others press with no surprise ahead.',
      },
      {
        title: 'Never “Click here”',
        text: 'Someone who can’t see hears a list of the page’s links. Five times “click here” tells them nothing.',
      },
    ],
  },
  examples: {
    title: 'See buttons at work',
    text: 'Two example pages built with Levuche. One thing to do, and a button that says so.',
    pages: ['local/sweet-tooth-ice-cream', 'coaching/speak-up-studio'],
    all: { href: '/examples/local', label: 'See all small business pages' },
  },
  questions: {
    title: 'Questions about buttons',
    items: [
      {
        question: 'What is a call to action?',
        answer:
          'The words that ask someone to do something: buy, book, write. On a page it’s mostly a button. In a video it’s the last thing you say.',
      },
      {
        question: '“Get my copy” or “Get your copy”?',
        answer:
          'Both work. Pick one and use it on the whole page, so that it sounds like one person wrote it.',
      },
      {
        question: 'Should I test two of them?',
        answer:
          'With a few hundred visitors a month the numbers won’t tell you much. Ask three people which one they’d press, and why. That’s faster.',
      },
      {
        question: 'What color should it be?',
        answer:
          'One that nothing else on the page has. The word matters more than the color, and being easy to see matters more than both.',
      },
    ],
  },
  related: [
    'slogan-ideas',
    'product-description-writer',
    'link-in-bio-checker',
    'free-download-ideas',
  ],
};
