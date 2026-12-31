import type { ToolPage } from './types.ts';

export const postIdeasPage: ToolPage = {
  slug: 'post-ideas-for-small-businesses',
  group: 'words',
  name: 'Post ideas for small businesses',
  line: 'A week of things to show, by trade.',
  sample: 'For bakers, salons, tutors and more',
  art: {
    things: 'calendar+camera',
    scene: 'still',
    paint: {
      bg: '#FFD6E8',
      surface: '#FFF5FA',
      text: '#4A0E2E',
      accent: '#B3125F',
    },
  },
  title: 'Post ideas for small businesses, by trade',
  description:
    'Pick your trade and get seven things to post this week, each one leading to a part of your page: a price, a date or an answer. Free to copy, no account.',
  lead: 'Pick your kind of work and say what you’d like to sell this week. You get seven things to show, one for each day, and where on your page each one should lead.',
  how: {
    title: 'Why each trade has its own',
    text: 'A baker can cut a cake on camera and a tutor can’t. So these are things that happen in your day anyway: the mess, the question, the one that went wrong. You only have to point the phone at them.',
  },
  guide: {
    before: 'You don’t need many followers for this.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'explains why.',
  },
  tips: {
    title: 'When you have no time to post',
    items: [
      {
        title: 'One morning, three videos',
        text: 'Same light, same apron, three sentences. Nobody notices, and you’re done until next week.',
      },
      {
        title: 'Prop the phone against the flour',
        text: 'You don’t need someone to film you. A phone that stands still and hands that move are enough.',
      },
      {
        title: 'Keep a note called “asked”',
        text: 'Each time a customer asks something, write it down. That’s Thursday’s post, and you know somebody wants it.',
      },
    ],
  },
  examples: {
    title: 'See pages worth leading to',
    text: 'Two example pages built with Levuche. Prices, dates and answers in one place, so a post can be short.',
    pages: ['local/corner-crumb-bakery', 'beauty/curl-club'],
    all: { href: '/examples/local', label: 'See all small business pages' },
  },
  questions: {
    title: 'Questions about posting',
    items: [
      {
        question: 'How often do I have to post?',
        answer:
          'As often as you can keep up for a year. Twice a week every week does more than daily for a month and then nothing.',
      },
      {
        question: 'Do I have to show my face?',
        answer:
          'No. Hands, a voice and a finished thing work well. People do like to see who’s behind it now and then, so try it once.',
      },
      {
        question: 'My trade isn’t in the list. What do I pick?',
        answer:
          'The one with the nearest day. A florist can use “Bakery and cakes”, a tailor “Handmade things”. Change the words and keep the idea.',
      },
      {
        question: 'What if a post does nothing?',
        answer:
          'Most do little. Look at which one people saved or sent on, and make that one again with something else in it.',
      },
    ],
  },
  related: [
    'caption-ideas',
    'video-hook-ideas',
    'hashtag-ideas',
    'link-in-bio-page-maker',
  ],
};
