import type { ToolPage } from './types.ts';

export const engagementPage: ToolPage = {
  slug: 'engagement-rate-calculator',
  group: 'fees',
  name: 'Engagement rate calculator',
  line: 'By followers and by views, side by side.',
  sample: '8,200 followers, one usual post',
  art: {
    things: 'heart',
    scene: 'still',
    paint: {
      bg: '#FFC7E3',
      surface: '#FFF0F7',
      text: '#3A0A26',
      accent: '#B0126B',
    },
  },
  title: 'Engagement rate calculator, two ways to count',
  description:
    'Type the likes, comments, shares and saves of one post. You get your engagement rate by followers and by views, ready for a brand. Free, no account.',
  lead: 'Type what one usual post got. You see the rate by followers and by views, and how much of it was more than a quick like.',
  how: {
    title: 'How it’s worked out',
    text: 'Likes, comments, shares and saves, added up. Divided by your followers it says how awake your followers are. Divided by views it says how good the post was. Brands ask for both, and often don’t say which.',
  },
  guide: {
    before:
      'A small audience that does something can earn more than a big one that doesn’t.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience with one page',
    after: 'shows how.',
  },
  tips: {
    title: 'What the number can and can’t tell you',
    items: [
      {
        title: 'Use the middle post, not the best',
        text: 'Take your last ten, leave out the highest and the lowest, and use one from the middle. A brand will look at all ten.',
      },
      {
        title: 'It falls as you grow',
        text: 'A thousand followers are mostly friends. At fifty thousand many follow and forget. A lower rate on a bigger page isn’t a worse one.',
      },
      {
        title: 'Saves say more than likes',
        text: 'A like takes no thought. Someone who saves a post plans to come back, and that’s who buys.',
      },
    ],
  },
  examples: {
    title: 'See a page for work with brands',
    text: 'Two example pages built with Levuche. The numbers are on it, with a way to ask.',
    pages: ['travel/solo-and-safe', 'beauty/glow-by-zara'],
    all: { href: '/examples/travel', label: 'See all travel pages' },
  },
  questions: {
    title: 'Questions about engagement',
    items: [
      {
        question: 'What is a good rate?',
        answer:
          'There’s no single number. It depends on the app, on your size and on how it was counted. Compare it with your own from three months ago, and with pages of your size that post about the same things.',
      },
      {
        question: 'Why do two calculators give me different numbers?',
        answer:
          'They count different things. Some leave out saves and shares, and some divide by views or by reach. That’s why this one shows both and says which is which.',
      },
      {
        question: 'Do views count as engagement?',
        answer:
          'No. Someone can see a post without doing anything. Views go under the line, as the people who could have.',
      },
      {
        question: 'Can you read the numbers from my account?',
        answer:
          'No, and you don’t need to sign in. Copy them from the post. Nothing you type is sent to us.',
      },
    ],
  },
  related: [
    'media-kit-maker',
    'ugc-rate-calculator',
    'youtube-money-calculator',
    'instagram-bio-generator',
  ],
};
