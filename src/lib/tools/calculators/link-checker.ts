import type { MadeBlock } from '../../home/blocks.ts';
import type { SectionId } from '../../home/people.ts';
import type { Calculator, Field } from '../calculator.ts';
import type { PageCheck } from '../page-check.ts';

type Check = {
  id: PageCheck;
  /** Said of a page that passes, beside its tick. */
  label: string;
  /** What to do when it doesn't, and what helps on a Levuche page. */
  fix: string;
  helps: string;
  /** The section that does it, on the page the answer becomes. */
  section?: SectionId;
  /** The sample page's answer. */
  start: 'yes' | 'no';
};

/** The most useful to fix first. The form asks in this order as well. */
const CHECKS: readonly Check[] = [
  {
    id: 'name',
    label: 'Your name is at the top',
    fix: 'Put your name or your shop’s in the largest words on the page.',
    helps: 'Profile',
    start: 'yes',
  },
  {
    id: 'about',
    label: 'One line says what you do',
    fix: 'Say what you do and for whom, right under your name.',
    helps: 'Profile',
    start: 'yes',
  },
  {
    id: 'reach',
    label: 'People can write to you, or book',
    fix: 'Add a way to write, call or book. Some people have one question left.',
    helps: 'Message button',
    section: 'booking',
    start: 'yes',
  },
  {
    id: 'price',
    label: 'A price is beside what you sell',
    fix: 'Put the price next to the thing. Without one, people leave to think.',
    helps: 'Featured link',
    section: 'product',
    start: 'no',
  },
  {
    id: 'few',
    label: 'Eight links or fewer, or in groups',
    fix: 'Keep the links people press, and put the others in groups or at the end.',
    helps: 'Links',
    section: 'links',
    start: 'yes',
  },
  {
    id: 'clear',
    label: 'Each button says where it goes',
    fix: 'Change “click here” or a bare address to what someone gets.',
    helps: 'Links',
    section: 'links',
    start: 'yes',
  },
  {
    id: 'share',
    label: 'It has a picture when it’s shared',
    fix: 'Add a share picture and a description, so a message shows more than an address.',
    helps: 'Made for every page',
    start: 'no',
  },
  {
    id: 'phone',
    label: 'It fits a phone',
    fix: 'Set the page up for small screens. Nearly everyone comes from an app.',
    helps: 'Made for every page',
    start: 'yes',
  },
  {
    id: 'pictures',
    label: 'Pictures have words for people who can’t see them',
    fix: 'Write a few words for each picture. Screen readers say them out loud.',
    helps: 'Picture words',
    section: 'gallery',
    start: 'no',
  },
  {
    id: 'safe',
    label: 'The address starts with https',
    fix: 'Turn on a safe address where your page is hosted. Without it, browsers warn people.',
    helps: 'On for every page',
    start: 'yes',
  },
];

const tick = ({ id, label, start }: Check): Field => ({
  id,
  label,
  kind: 'tick',
  start,
});

const MESSAGE: MadeBlock = {
  type: 'message-card',
  props: {
    channel: 'whatsapp',
    to: '',
    name: 'Send me a message',
    detail: 'Ask about an order, a date or a price.',
    message: 'Hi, I have a question.',
    editable: true,
    showTarget: false,
  },
};

/** Ten things about a page of links: read for them, or ticked by hand. */
export const linkChecker: Calculator = {
  form: 'Your page',
  preview: 'A page with what’s missing',
  name: 'Your name or brand',
  currencies: false,
  panel: { ground: '#D6EFE6', ink: '#0B2C24' },
  reads: {
    field: 'address',
    from: '/api/tools/page-check',
    button: 'Check this page',
    note: 'We read this one page once and keep nothing.',
    byHand: 'Tick what’s true below.',
    done: 'Done. Change a tick if we got it wrong.',
  },
  fields: [
    {
      id: 'address',
      label: 'Address of your page',
      kind: 'words',
      keys: 'url',
      longest: 300,
      wide: true,
      start: '',
    },
    ...CHECKS.map(tick),
  ],
  work({ text, chosen, money, currency }) {
    const known = CHECKS.filter(({ id }) => text(id) !== 'unsure');
    const passed = known.filter(({ id }) => text(id) === 'yes');
    const missing = known.filter(({ id }) => text(id) !== 'yes');
    const unsure = CHECKS.filter(({ id }) => text(id) === 'unsure');
    // Nothing is read or ticked yet, so the answer isn't about their page.
    const sample = CHECKS.every(({ id }) => chosen(id) === undefined);
    const todo = [...missing, ...unsure];
    const three = missing.slice(0, 3);
    const sections: SectionId[] = [
      'profile',
      ...new Set(three.flatMap(({ section }) => (section ? [section] : []))),
    ];
    for (const more of ['links', 'gallery'] as const)
      if (sections.length < 4 && !sections.includes(more)) sections.push(more);
    return {
      label: sample ? 'A sample page has' : 'Your page has',
      big: `${passed.length} of ${known.length}`,
      under: !known.length
        ? 'Tick what’s true to get an answer'
        : !missing.length
          ? unsure.length
            ? 'Nothing to fix in those'
            : 'Nothing to fix here'
          : three.length === 1
            ? 'One thing to fix'
            : `${three.length} things to fix first`,
      lists: three.length
        ? [
            {
              title: 'Fix these first',
              items: three.map(({ label, fix }) => ({
                label,
                note: fix,
                value: '',
              })),
            },
          ]
        : [],
      note: unsure.length
        ? `We couldn’t tell ${unsure.length === 1 ? 'one of them' : `${unsure.length} of them`} from outside, since the page draws itself after it opens. Tick what’s true.`
        : 'It looks at how the page is built, not at how good your work is. Change a tick if we got it wrong.',
      copy: [
        `${passed.length} of ${known.length}`,
        ...missing.map(({ fix }) => `Fix: ${fix}`),
      ].join('\n'),
      copyLabel: 'Copy what to fix',
      advice: true,
      steps: todo.length
        ? todo.map(({ label, fix, helps }) => ({
            title: label,
            how: fix,
            value: helps,
          }))
        : [
            {
              title: 'All ten are there',
              how: 'Come back when you change the page, or when you add something to sell.',
            },
          ],
      page: {
        group: null,
        person: 'salon',
        layout: 'classic',
        sections,
        tagline: 'What I do, and how to reach me',
        title: 'What people buy most',
        body: 'Say what they get in one line.',
        made: {
          price: money(currency === 'inr' ? 1500 : 20),
          button: 'Get it',
          links: ['Book a time', 'See my work', 'Latest news'],
          swap: { booking: MESSAGE },
        },
      },
    };
  },
};
