import type { Calculator } from '../calculator.ts';
import { bare, big, small } from '../words.ts';

const ENDS: Record<string, { label: string; line: (thing: string) => string }> =
  {
    link: {
      label: 'Go to my link',
      line: (t) =>
        t
          ? `You’ll find ${t} at the link in my bio.`
          : 'More at the link in my bio.',
    },
    ask: {
      label: 'Write a comment',
      line: (t) =>
        t
          ? `Would you try ${t}? Tell me below.`
          : 'What would you pick? Tell me below.',
    },
    save: {
      label: 'Save it for later',
      line: () => 'Save this for the day you need it.',
    },
    send: {
      label: 'Send it to someone',
      line: () => 'Send it to the person you thought of just now.',
    },
  };

/** Six captions for one picture. Each ends by saying what to do. */
export const captionIdeas: Calculator = {
  form: 'Your picture',
  preview: 'The page behind the link',
  name: 'Your name or your shop’s',
  currencies: false,
  sample: '6 captions',
  panel: { ground: '#F4B6C2', ink: '#2D0F1C' },
  fields: [
    {
      id: 'see',
      label: 'What’s in the picture',
      kind: 'words',
      longest: 80,
      wide: true,
      start: 'forty tulips in an old bucket',
    },
    {
      id: 'know',
      label: 'Something the picture can’t show',
      kind: 'words',
      longest: 120,
      wide: true,
      hint: 'A smell, a price, how long it took, what went wrong.',
      start: 'they were still closed at five this morning',
    },
    {
      id: 'thing',
      label: 'What you sell',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'this week’s bouquets',
    },
    {
      id: 'end',
      label: 'People should',
      kind: 'choice',
      wide: true,
      start: 'link',
      options: Object.entries(ENDS).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
  ],
  work({ text }) {
    const [see, know, thing] = ['see', 'know', 'thing'].map((id) =>
      small(bare(text(id)))
    );
    const end = (ENDS[text('end')] ?? ENDS.link).line(thing);
    const what = see || 'this one';
    const lines: (string | false)[] = [
      `${big(what)}.${know ? ` And ${know}.` : ''}`,
      know
        ? `What you can’t see here: ${know}.`
        : `There’s a story behind ${what}.`,
      `Nobody asked for ${what}. Here you go anyway.`,
      `Today in one picture: ${what}.`,
      know ? `${big(know)}. Worth it? Look.` : `Worth getting up for: ${what}.`,
      `If you need a reason to smile today: ${what}.`,
    ];
    const captions = lines
      .filter((one): one is string => Boolean(one))
      .map((one) => `${one}\n\n${end}`);
    return {
      label: 'The first one',
      words: true,
      big: captions[0].split('\n')[0],
      under: end,
      lists: [
        {
          title: 'Six captions',
          items: captions.map((caption, at) => ({
            label: caption.replace(/\n+/g, ' '),
            note: [
              'Plain',
              'A secret',
              'With a wink',
              'Like a note',
              'Proud',
              'Warm',
            ][at],
            value: '',
            copy: caption,
          })),
        },
      ],
      note: 'About 125 letters show before “more” on Instagram, so the first sentence has to be able to stand alone. Put hashtags last, where nobody has to read through them.',
      copy: captions.join('\n\n---\n\n'),
      copyLabel: 'Copy all six',
      advice: true,
      steps: [
        {
          title: 'Don’t describe the picture',
          how: 'They can see it’s tulips. Say what they can’t see: the hour, the price, the thorn.',
        },
        {
          title: 'One thought',
          how: 'Two sentences and an ending. If it needs three paragraphs, it’s a good page and a bad caption.',
        },
        {
          title: 'Ask for one thing',
          how: '“Like, share, save, comment and follow” gets none of the five. Pick the one that helps you this week.',
        },
      ],
      page: {
        group: 'local',
        person: 'florist',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: thing ? big(thing) : 'What’s fresh this week',
        made: {
          links: [
            thing ? big(thing) : 'What there is today',
            'Prices',
            'Order for a day',
          ],
        },
      },
    };
  },
};
