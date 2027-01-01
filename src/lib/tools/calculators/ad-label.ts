import type { Calculator } from '../calculator.ts';
import { bare } from '../words.ts';

type Kind = {
  label: string;
  tag: string;
  first: (brand: string) => string;
  said: (brand: string) => string;
  why: string;
};

const KINDS: Record<string, Kind> = {
  paid: {
    label: 'A brand pays me for it',
    tag: 'Ad',
    first: (b) => `Ad for ${b}.`,
    said: (b) => `This is an ad. ${b} pays me for it.`,
    why: 'They paid you, so it’s an ad, also when you love the thing.',
  },
  gift: {
    label: 'I got it for free',
    tag: 'Gifted',
    first: (b) => `Gifted by ${b}.`,
    said: (b) =>
      `${b} sent me this for free. I didn’t have to say anything about it, and what I think is my own.`,
    why: 'A free thing counts too, even if nobody asked you to post.',
  },
  links: {
    label: 'I earn from the link',
    tag: 'Affiliate link',
    first: (b) => `Affiliate link: I earn a little if you buy from ${b}.`,
    said: (b) =>
      `If you buy it from ${b} through my link, I earn a little. You pay the same.`,
    why: 'You earn when someone buys, so they should know before they press.',
  },
  mine: {
    label: 'It’s my own thing',
    tag: 'My own shop',
    first: () => 'From my own shop.',
    said: () => 'I make and sell this myself, so of course I like it.',
    why: 'If people can’t see that it’s yours, say it.',
  },
};

/** The words that say money is involved, for a post, a video and a page. */
export const adLabel: Calculator = {
  form: 'The post',
  preview: 'Your page with a label on it',
  name: 'Your name',
  currencies: false,
  sample: 'For a post, a video, a link',
  panel: { ground: '#EDEBE4', ink: '#191919' },
  fields: [
    {
      id: 'kind',
      label: 'What’s behind it',
      kind: 'choice',
      wide: true,
      start: 'paid',
      options: Object.entries(KINDS).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
    {
      id: 'brand',
      label: 'The brand or shop',
      kind: 'words',
      longest: 40,
      wide: true,
      start: 'Maple Mugs',
    },
  ],
  work({ text }) {
    const kind = KINDS[text('kind')] ?? KINDS.paid;
    const brand = bare(text('brand')) || 'the brand';
    const Brand = brand.charAt(0).toUpperCase() + brand.slice(1);
    const items = [
      {
        label: kind.first(kind === KINDS.gift ? Brand : brand),
        note: 'First words of a post, before “more”',
      },
      { label: kind.tag, note: 'On the picture, for all of the video' },
      { label: kind.said(Brand), note: 'Out loud, in the first seconds' },
      { label: `(${kind.tag.toLowerCase()})`, note: 'Right beside a link' },
    ];
    return {
      label: 'Start the post with',
      words: true,
      big: items[0].label,
      under: kind.why,
      lists: [
        {
          title: 'Four places',
          items: items.map((one) => ({ ...one, value: '', copy: one.label })),
        },
      ],
      note: 'Rules differ from country to country, and an app can have its own switch for paid posts. Use the switch as well as the words. This isn’t legal advice.',
      copy: items.map(({ label, note }) => `${note}: ${label}`).join('\n'),
      copyLabel: 'Copy all four',
      advice: true,
      steps: [
        {
          title: 'Before they decide, not after',
          how: 'At the top of the post and at the start of the video. At the end, or under thirty hashtags, it’s as good as hidden.',
        },
        {
          title: 'In words a child would get',
          how: '“Ad” is clear. “Collab”, “partner” and “thanks to” leave people guessing.',
        },
        {
          title: 'In the language of the post',
          how: 'If the post is in Hindi or Spanish, so is the label.',
        },
        {
          title: 'Each time',
          how: 'Someone who sees today’s post hasn’t seen the one from March.',
        },
      ],
      page: {
        group: 'online',
        person: 'web-designer',
        layout: 'classic',
        sections: ['profile', 'links', 'note', 'form'],
        tagline: 'What I use, and who pays me for it',
        made: {
          links: [
            `${Brand} (${kind.tag.toLowerCase()})`,
            'What I use every day',
            'Work with me',
          ],
          swap: {
            note: {
              type: 'text-block',
              props: {
                text: kind.said(Brand),
                tone: 'plain',
                textStyles: { text: { size: 19, lineHeight: 1.45 } },
              },
            },
          },
        },
      },
    };
  },
};
