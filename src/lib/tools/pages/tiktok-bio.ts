import type { ToolPage } from './types.ts';

export const tiktokBioPage: ToolPage = {
  slug: 'tiktok-bio-ideas',
  group: 'words',
  name: 'TikTok bio ideas',
  line: 'Six bios, all under 80 characters.',
  sample: 'With a line for your link',
  art: {
    things: 'phone+speech burst',
    scene: 'color',
    paint: {
      bg: '#FFC4D9',
      surface: '#FFFFFF',
      text: '#2B0415',
      accent: '#A3124F',
    },
  },
  title: 'TikTok bio generator, 80 characters or fewer',
  description:
    'Say what you post, what you are and what’s behind your link. Get six TikTok bios that fit in 80 characters, each with its length, ready to copy. Free.',
  lead: 'Say what you post, what you are and what’s behind your link. You get six bios, each short enough for TikTok, with a last line that points to the link.',
  how: {
    title: 'How they fit',
    text: 'TikTok gives you 80 characters. Each bio here is counted as an app counts, so an emoji is one, and any that would be too long is left out. The last line always points down, because that’s where the link is.',
  },
  guide: {
    before: 'Views come and go.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'is about the people who stay.',
  },
  tips: {
    title: 'Eighty characters, well used',
    items: [
      {
        title: 'What, not who',
        text: 'People found you through a video, not through your name. Say what you post.',
      },
      {
        title: 'One thing behind the link',
        text: '“Recipes and dates” is clear. “All my links” is work.',
      },
      {
        title: 'Look at your last nine videos',
        text: 'Does the bio say what they show? If not, change the bio. It’s quicker.',
      },
    ],
  },
  examples: {
    title: 'See where the arrow can lead',
    text: 'Two example pages built with Levuche. One press from the bio, and everything is there.',
    pages: ['digital/reel-recipes', 'beauty/glow-by-zara'],
    all: {
      href: '/examples/beauty',
      label: 'See all beauty and fashion pages',
    },
  },
  questions: {
    title: 'Questions about TikTok bios',
    items: [
      {
        question: 'Why can’t I add a link?',
        answer:
          'TikTok decides that by account. Some need a business account or a certain number of followers. Until then, write a short address as plain words.',
      },
      {
        question: 'Do emojis help?',
        answer:
          'One in place of a word saves room. Six in a row say nothing. You’ll find the useful ones in our list of symbols for bios.',
      },
      {
        question: 'How often should I change it?',
        answer:
          'When the video everyone is watching is about something else. Otherwise leave it.',
      },
      {
        question: 'Can I use the same bio on Instagram?',
        answer:
          'Yes, and there you have 150 characters. Use the rest for your town and how to order.',
      },
    ],
  },
  related: [
    'instagram-bio-generator',
    'video-hook-ideas',
    'symbols-for-bios',
    'link-in-bio-page-maker',
  ],
};
