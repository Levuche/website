import type { Calculator } from '../calculator.ts';
import { bare, big, small } from '../words.ts';

/** First lines for a short video, and a last one that leads to the page. */
export const videoHooks: Calculator = {
  form: 'Your video',
  preview: 'The page your last line leads to',
  name: 'Your name',
  currencies: false,
  sample: '10 first lines',
  panel: { ground: '#FFC7E3', ink: '#3A0A26' },
  fields: [
    {
      id: 'topic',
      label: 'What it’s about',
      kind: 'words',
      longest: 40,
      wide: true,
      start: 'baking bread',
    },
    {
      id: 'who',
      label: 'Who it’s for',
      kind: 'words',
      longest: 40,
      wide: true,
      start: 'people with no time',
    },
    {
      id: 'wrong',
      label: 'What people get wrong',
      kind: 'words',
      longest: 80,
      wide: true,
      hint: 'So that it reads on from “They …”.',
      start: 'stop kneading too early',
    },
    {
      id: 'offer',
      label: 'What’s behind your link',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'the recipe on one page',
    },
  ],
  work({ text }) {
    const [topic, who, wrong, offer] = ['topic', 'who', 'wrong', 'offer'].map(
      (id) => small(bare(text(id)))
    );
    const about = topic || 'this';
    const lines = [
      wrong && {
        label: `Most people ${wrong}. Here’s how you can tell.`,
        note: 'A mistake',
      },
      who && { label: `This is for ${who}.`, note: 'A name for them' },
      {
        label: `I got ${about} wrong for years. This is what changed.`,
        note: 'Your own story',
      },
      {
        label: `Three things about ${about} I’d tell a friend.`,
        note: 'A list',
      },
      {
        label: `Watch this before you start with ${about}.`,
        note: 'A warning',
      },
      { label: `Nobody told me this about ${about}.`, note: 'A secret' },
      wrong && {
        label: `Do you ${wrong}? Then stay for twenty seconds.`,
        note: 'A question',
      },
      {
        label: `${big(about)}, in the time it takes to boil water.`,
        note: 'A clock',
      },
      {
        label: `I tried the cheap way and the good way. Look.`,
        note: 'A test',
      },
      { label: `Here’s the part of ${about} everyone skips.`, note: 'A gap' },
      {
        label: `I was asked about ${about} again today. So, once and for all.`,
        note: 'An answer',
      },
      {
        label: `Don’t buy anything for ${about} until you’ve seen this.`,
        note: 'A saving',
      },
      {
        label: `Save this for the next time you try ${about}.`,
        note: 'A reminder',
      },
    ]
      .filter((one) => one !== '')
      .slice(0, 10);
    const ends = [
      offer
        ? `You’ll find ${offer} at the link in my bio.`
        : 'There’s more at the link in my bio.',
      offer
        ? `Want ${offer}? It’s in my bio, and it’s free to look.`
        : 'Want to try it? Start at the link in my bio.',
    ];
    return {
      label: 'Say this first',
      words: true,
      big: lines[0].label,
      under: 'In the first two seconds, before your name',
      lists: [
        {
          title: 'Ten first lines',
          items: lines.map((one) => ({ ...one, value: '', copy: one.label })),
        },
        {
          title: 'To end on',
          items: ends.map((label) => ({ label, value: '', copy: label })),
        },
      ],
      note: 'Say only what the video keeps. If the first line promises a secret and there is none, people leave, and they remember who it was.',
      copy: [...lines.map(({ label }) => label), '', ...ends].join('\n'),
      copyLabel: 'Copy all of them',
      advice: true,
      steps: [
        {
          title: 'Start in the middle',
          how: 'The bread is already cut, the paint is already wet. Nobody needs to see you sit down.',
        },
        {
          title: 'Say it and show it',
          how: 'Put the same words on the screen. Many people watch with the sound off, on a train.',
        },
        {
          title: 'Film three first lines',
          how: 'The rest of the video stays the same. Post the one your friend didn’t scroll past.',
        },
        {
          title: 'Tell them where to go',
          how: 'One place, said out loud at the end. “Link in my bio” works if the thing is the first one there.',
        },
      ],
      page: {
        group: 'online',
        person: 'social-media',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: `Everything about ${about}`,
        made: {
          links: [
            offer ? big(offer) : 'From today’s video',
            'Watch the others',
            'Ask me something',
          ],
        },
      },
    };
  },
};
