import type { Calculator } from '../calculator.ts';

const TOPIC = 'gardening';

/** Small words that stay small inside a title. */
const LITTLE = new Set(
  'a an and as at but by for from in into nor of on or the to with'.split(' ')
);
export const asTitle = (text: string): string =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .map((word, at) =>
      at && LITTLE.has(word.toLowerCase())
        ? word.toLowerCase()
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(' ');

type Names = readonly ((topic: string) => string)[];

/** Ten for each kind of show. The topic goes in as a title. */
const KINDS: Record<string, { label: string; names: Names }> = {
  clear: {
    label: 'Clear: people know at once',
    names: [
      (t) => `${t}, Explained`,
      (t) => `The ${t} Hour`,
      (t) => `Talking ${t}`,
      (t) => `${t} for Beginners`,
      (t) => `Good Questions About ${t}`,
      (t) => `${t} in Twenty Minutes`,
      (t) => `Everyday ${t}`,
      (t) => `The ${t} Notebook`,
      (t) => `Start With ${t}`,
      (t) => `This Week in ${t}`,
    ],
  },
  playful: {
    label: 'Playful: it makes them smile',
    names: [
      (t) => `Nobody Asked About ${t}`,
      (t) => `Too Much ${t}`,
      (t) => `${t} Before Coffee`,
      (t) => `${t} and Other Problems`,
      (t) => `Mostly ${t}`,
      (t) => `Sorry, More ${t}`,
      (t) => `We Need to Talk About ${t}`,
      (t) => `${t} After Dark`,
      (t) => `Loud About ${t}`,
      (t) => `${t}, but Make It Quick`,
    ],
  },
  story: {
    label: 'Stories: one good one each time',
    names: [
      (t) => `The ${t} Diaries`,
      (t) => `Small ${t} Stories`,
      (t) => `What ${t} Taught Me`,
      (t) => `Letters About ${t}`,
      (t) => `The Year of ${t}`,
      (t) => `A Life in ${t}`,
      (t) => `The First Time: ${t}`,
      (t) => `Lost and Found in ${t}`,
      (t) => `${t}, a Love Story`,
      (t) => `The People of ${t}`,
    ],
  },
};
/** With the host's own name. */
const HOSTED: readonly ((topic: string, host: string) => string)[] = [
  (t, h) => `${t} With ${h}`,
  (t, h) => `Ask ${h} About ${t}`,
  (_, h) => `An Hour With ${h}`,
];

/** Longer than this is cut in the list of an app on a phone. */
const SHORT = 30;

/** Names for a show, from what it's about and how it should feel. */
export const podcastNames: Calculator = {
  form: 'Your show',
  preview: 'A page for your show',
  name: 'The name you pick',
  currencies: false,
  sample: '10 names',
  panel: { ground: '#FFD9A0', ink: '#2C1608' },
  fields: [
    {
      id: 'topic',
      label: 'What it’s about',
      kind: 'words',
      longest: 40,
      wide: true,
      hint: 'One or two words.',
      start: TOPIC,
    },
    {
      id: 'kind',
      label: 'How it should feel',
      kind: 'choice',
      wide: true,
      start: 'playful',
      options: Object.entries(KINDS).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
    {
      id: 'host',
      label: 'Your first name',
      kind: 'words',
      longest: 24,
      wide: true,
      hint: 'For three more names with you in them.',
      start: '',
    },
  ],
  work({ text }) {
    const topic = asTitle(text('topic') || TOPIC);
    const host = asTitle(text('host'));
    const kind = KINDS[text('kind')] ?? KINDS.playful;
    const line = (name: string) => ({
      label: name,
      note:
        name.length > SHORT ? `${name.length} letters, so it’s cut` : undefined,
      value: '',
      copy: name,
    });
    const names = kind.names.map((write) => line(write(topic)));
    const hosted = host ? HOSTED.map((write) => line(write(topic, host))) : [];
    const all = [...names, ...hosted];
    return {
      label: 'Say this one out loud',
      words: true,
      big: all[0].label,
      under: `And ${all.length - 1} more below`,
      lists: [
        { title: 'Names', items: names },
        { title: 'With you in it', items: hosted },
      ],
      note: 'These are ideas, and someone may have one of them already. Look a name up in your podcast app before you draw a cover.',
      copy: all.map(({ label }) => label).join('\n'),
      copyLabel: 'Copy the whole list',
      advice: true,
      steps: [
        {
          title: 'Say it to a friend, once',
          how: 'Ask them to write it down. If they spell it another way, people who hear about your show won’t find it.',
        },
        {
          title: 'Look it up',
          how: 'Search your podcast app and the web. A show with nearly the same name gets your listeners.',
        },
        {
          title: `Keep it under ${SHORT} letters`,
          how: 'A phone cuts the rest. If the topic is long, use the short word people say.',
        },
        {
          title: 'Think of episode 50',
          how: 'A name about one season or one guest gets tight. Leave room for what you’ll want to talk about later.',
        },
      ],
      page: {
        group: 'shows',
        person: 'podcaster',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: `A podcast about ${text('topic') || TOPIC}`,
        made: {
          links: [
            'Hear the first episode',
            'Ask me a question',
            'About the show',
          ],
        },
      },
    };
  },
};
