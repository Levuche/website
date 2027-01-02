import type { ToolPage } from './types.ts';

export const adLabelPage: ToolPage = {
  slug: 'ad-and-affiliate-label-maker',
  group: 'words',
  name: 'Ad and affiliate label maker',
  line: 'How to say that you’re paid for it.',
  sample: 'For a post, a video and a link',
  art: {
    things: 'price tag',
    scene: 'still',
    paint: {
      bg: '#EDEBE4',
      surface: '#FAF9F5',
      text: '#191919',
      accent: '#3D5A2A',
    },
  },
  title: 'Affiliate disclosure generator, and ad labels',
  description:
    'Pick if you’re paid, got it for free or earn from the link. Get clear words for the start of a post, for the video, to say out loud and beside a link. Free.',
  lead: 'Pick what’s behind the post: a payment, a gift, a link you earn from or your own shop. You get the words for four places, clear enough that nobody has to ask.',
  how: {
    title: 'What clear means',
    text: 'People should know before they decide, not after. So the words come first, in plain language, where nobody can miss them. A tag at the end of a long text doesn’t do that.',
  },
  guide: {
    before: 'Honest links can earn well.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'has more ways to do it.',
  },
  tips: {
    title: 'Easier than it feels',
    items: [
      {
        title: 'Say it with a smile',
        text: '“This is an ad, and I said yes because I’ve had one for two years” is a better start than most ads have.',
      },
      {
        title: 'Keep it on the picture',
        text: 'People share the video without your text. If “Ad” is on the picture, it travels with it.',
      },
      {
        title: 'Ask the brand to put it in writing',
        text: '“I label my ads, at the start.” A brand that says no to that is one you can say no to.',
      },
    ],
  },
  examples: {
    title: 'See links with a label',
    text: 'Two example pages built with Levuche. Things people recommend, on one page, and who pays for what.',
    pages: ['beauty/skin-notes', 'travel/cabin-crew-clara'],
    all: {
      href: '/examples/beauty',
      label: 'See all beauty and fashion pages',
    },
  },
  questions: {
    title: 'Questions about ad labels',
    items: [
      {
        question: 'Do I have to label a gift?',
        answer:
          'In many countries, yes, if the brand hoped you’d show it. Saying “gifted” takes one word and answers the question before someone asks it.',
      },
      {
        question: 'Isn’t the app’s own label enough?',
        answer:
          'Use it, and say it yourself too. The app’s label can be small, and it’s gone when someone shares the video somewhere else.',
      },
      {
        question: 'I bought it myself and love it. What do I write?',
        answer:
          'Nothing, if you get nothing for it. You can say “I paid for this myself”, and people will notice.',
      },
      {
        question: 'What happens if I don’t?',
        answer:
          'It can cost money, for you and for the brand, and posts can be taken down. What people remember longer is that you hid it.',
      },
    ],
  },
  related: [
    'affiliate-income-calculator',
    'sponsored-post-rate-calculator',
    'brand-pitch-email',
    'media-kit-maker',
  ],
};
