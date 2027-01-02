import type { ToolPage } from './types.ts';

export const hashtagIdeasPage: ToolPage = {
  slug: 'hashtag-ideas',
  group: 'words',
  name: 'Hashtag ideas',
  line: 'Five that fit, with your town in them.',
  sample: 'Small ones, where you can be seen',
  art: {
    things: 'speech burst+magnifier',
    scene: 'still',
    paint: {
      bg: '#BFE3A3',
      surface: '#F6FFEF',
      text: '#17320D',
      accent: '#2E6B14',
    },
  },
  title: 'Hashtag generator for small, local businesses',
  description:
    'Say what’s in your post, your trade and your town. Get five hashtags to use together and more for your town, your topic and your trade. Free to copy.',
  lead: 'Say what’s in your post, what you do and where. You get five hashtags to use together, picked so that people near you can find it, and more to swap in.',
  how: {
    title: 'How the five are picked',
    text: 'Two for your town, one for what’s in the picture, one narrow one for your trade and one wide one. The narrow ones matter most for a small account, because there your post stays in sight for longer.',
  },
  guide: {
    before: 'Tags help people find you. Then they need somewhere to go.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'picks up there.',
  },
  tips: {
    title: 'What works for a small account',
    items: [
      {
        title: 'Press the tag before you use it',
        text: 'Look at the newest posts under it. If a customer of yours would be there, use it. If it’s all adverts for sunglasses, don’t.',
      },
      {
        title: 'Capital letters inside',
        text: '#LeedsBakery is easier to read than #leedsbakery, and a screen reader says it as two words. It finds the same posts.',
      },
      {
        title: 'Change two each time',
        text: 'Keep the town ones and swap the others with what’s in the picture. The same block under every post does less and less.',
      },
    ],
  },
  examples: {
    title: 'See local pages',
    text: 'Two example pages built with Levuche. Someone found a photo, and here’s where they land.',
    pages: ['local/harbour-fish-bar', 'local/little-ink-bookshop'],
    all: { href: '/examples/local', label: 'See all small business pages' },
  },
  questions: {
    title: 'Questions about hashtags',
    items: [
      {
        question: 'Do hashtags still work?',
        answer:
          'They help the app and people see what a post is about, mostly on topics and places. They don’t make a dull post spread. Think of them as a label on a box.',
      },
      {
        question: 'How many should I use?',
        answer:
          'Three to five that fit. More rarely helps, and it makes the caption hard to read.',
      },
      {
        question: 'Do you know which ones are popular?',
        answer:
          'No. This page doesn’t look anything up, so it can’t show you numbers. The app’s own search does: type the tag and it tells you.',
      },
      {
        question: 'In the caption or in the first comment?',
        answer:
          'Either is fine. In the caption they’re there from the first second, and you can’t forget them.',
      },
    ],
  },
  related: [
    'caption-ideas',
    'post-ideas-for-small-businesses',
    'google-review-link-generator',
    'instagram-bio-generator',
  ],
};
