import type { Calculator } from '../calculator.ts';
import { readWay, withoutFollowers } from '../link-way.ts';

const hostOf = (address: string) => {
  try {
    return new URL(address).hostname.replace(/^www\./, '');
  } catch {
    return address;
  }
};
const SAMPLE = [
  'https://short.example/a1b2',
  'https://count.example/go?id=77',
  'https://bakery.example/menu?utm_source=flyer&utm_medium=print',
];

/** Each stop on a link's way, and what is at the end of it. */
export const linkWay: Calculator = {
  form: 'The link',
  preview: 'A page whose address says it all',
  name: 'Your name or brand',
  currencies: false,
  sample: 'Before you press it',
  panel: { ground: '#0C2B36', ink: '#F4FBFA' },
  reads: {
    field: 'address',
    from: '/api/tools/link-way',
    button: 'See where it goes',
    note: 'We open it once for you and keep nothing.',
    byHand: 'Check the address, and try again.',
    done: 'Done. The way is beside this.',
  },
  fields: [
    {
      id: 'address',
      label: 'The link you got',
      kind: 'words',
      keys: 'url',
      longest: 500,
      wide: true,
      hint: 'From a message, an ad or a code. Copy it, don’t press it.',
      start: '',
    },
    { id: 'way', label: 'The way', kind: 'found', start: '[]' },
    { id: 'end', label: 'The end', kind: 'found', start: '' },
    { id: 'title', label: 'Its title', kind: 'found', start: '' },
  ],
  work({ text }) {
    const found = readWay(text('way'));
    const sample = !found.length;
    const way = sample ? SAMPLE : found;
    const last = way[way.length - 1];
    const end = sample ? 'page' : text('end');
    const title = sample ? 'Menu, Bakery on Mill Road' : text('title');
    const host = hostOf(last);
    const { clean, count } = withoutFollowers(last);
    const looks = [
      host.split('.').some((part) => part.startsWith('xn--')) &&
        'The name has letters from another alphabet in it. That can be honest, or a copy of a name you know.',
      /^http:/i.test(last) &&
        'The last address isn’t a safe one: it starts with http, without the s.',
      host.split('.').length > 4 &&
        'The name has many parts. What counts is the end of it, right before the first slash.',
      way.length > 4 &&
        'It passes through many places. Each of them can see that you came.',
    ].filter((one): one is string => Boolean(one));
    return {
      label: sample ? 'An example: it ends at' : 'It ends at',
      words: true,
      big: host,
      under:
        end === 'page'
          ? title || 'The page has no title'
          : end === 'refused'
            ? 'The page doesn’t let us read it, so look at the name'
            : 'The page didn’t answer in time',
      lists: [
        {
          title:
            way.length === 1
              ? 'It goes straight there'
              : `${way.length - 1} ${way.length === 2 ? 'step' : 'steps'} on the way`,
          items: way.map((one, at) => ({
            label: hostOf(one),
            note: one.length > 160 ? `${one.slice(0, 160)}…` : one,
            value: at === way.length - 1 ? 'End' : String(at + 1),
          })),
        },
        {
          title: 'Look twice',
          items: looks.map((label) => ({ label, value: '' })),
        },
      ],
      rows: count
        ? [{ label: 'Parts that follow who pressed it', value: String(count) }]
        : [],
      note: 'We only follow the link and read the title. We can’t say if a page is honest. If someone is in a hurry for you to sign in or to pay, go to the site yourself instead.',
      copy: sample ? '' : clean,
      copyLabel: count
        ? 'Copy it without those parts'
        : 'Copy the last address',
      advice: true,
      steps: [
        {
          title: 'Read the name from the end',
          how: 'In “bank.example.shop-login.com” the site is shop-login.com. What stands before it can be anything.',
        },
        {
          title: 'Ask who sent it',
          how: 'Not in that chat. Call the person, or write to them where you always do.',
        },
        {
          title: 'For your own links, use your name',
          how: 'People press “yourname.levuche.page” because they can read who it is. Nobody can read a1b2.',
        },
      ],
      page: {
        group: 'local',
        person: 'restaurant',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: 'You know where you are',
        made: { links: ['Today’s menu', 'Book a table', 'How to find us'] },
      },
    };
  },
};
