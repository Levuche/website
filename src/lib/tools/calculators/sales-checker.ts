import type { MadeBlock } from '../../home/blocks.ts';
import type { SectionId } from '../../home/people.ts';
import type { Calculator } from '../calculator.ts';
import type { SalesCheck } from '../sales-check.ts';

/** The most useful to fix first. The form asks in this order as well. */
const CHECKS: readonly {
  id: SalesCheck;
  label: string;
  fix: string;
  helps: string;
  section?: SectionId;
  start: 'yes' | 'no';
}[] = [
  {
    id: 'promise',
    label: 'The first line says what people get',
    fix: 'Say what’s different for them afterwards, in the largest words on the page. The product’s name can come second.',
    helps: 'Heading',
    start: 'yes',
  },
  {
    id: 'price',
    label: 'The price is on the page',
    fix: 'Put it there. People who have to ask for it leave, and think it’s high.',
    helps: 'Featured link',
    section: 'product',
    start: 'yes',
  },
  {
    id: 'button',
    label: 'A button says what happens',
    fix: 'Write “Get the course” or “Book a spot”, not “Submit” or “Click here”. Put it near the top and again at the end.',
    helps: 'Featured link',
    section: 'product',
    start: 'yes',
  },
  {
    id: 'who',
    label: 'It says who it’s for',
    fix: 'One line: “For people who bake at home and want to sell.” The right ones stay, and the others don’t ask for their money back.',
    helps: 'Text',
    section: 'note',
    start: 'no',
  },
  {
    id: 'get',
    label: 'There’s a list of what’s in it',
    fix: 'Three to seven short lines with what they get: how many lessons, how long, in which form.',
    helps: 'List',
    section: 'links',
    start: 'yes',
  },
  {
    id: 'proof',
    label: 'Someone else says it’s good',
    fix: 'Ask three customers for one sentence each. With a first name and what they do, if they agree.',
    helps: 'Kind words',
    section: 'note',
    start: 'no',
  },
  {
    id: 'risk',
    label: 'It says what happens if they don’t like it',
    fix: 'Say if they can have their money back, and until when. If they can’t, say that before they pay.',
    helps: 'Questions',
    section: 'faq',
    start: 'no',
  },
  {
    id: 'asked',
    label: 'Usual questions are answered',
    fix: 'Take the last five messages before a sale. Those are your questions.',
    helps: 'Questions',
    section: 'faq',
    start: 'yes',
  },
  {
    id: 'reach',
    label: 'People can ask you something',
    fix: 'Add an email or a message button. A person who answers is why many buy from someone small.',
    helps: 'Message button',
    start: 'yes',
  },
  {
    id: 'phone',
    label: 'It fits a phone',
    fix: 'Open it on yours and try to buy with one thumb. Most people come from an app.',
    helps: 'Made for every page',
    start: 'yes',
  },
];

const KIND_WORDS: MadeBlock = {
  type: 'testimonials',
  props: {
    items: [
      {
        quote: 'One sentence from a customer goes here.',
        name: 'Their first name',
      },
    ],
  },
};

/** Ten things about a page that sells one thing: read, or ticked by hand. */
export const salesChecker: Calculator = {
  form: 'Your sales page',
  preview: 'A page with what’s missing',
  name: 'Your name or brand',
  currencies: false,
  panel: { ground: '#FFE3D1', ink: '#2B1B33' },
  reads: {
    field: 'address',
    from: '/api/tools/sales-check',
    button: 'Check this page',
    note: 'We read this one page once and keep nothing.',
    byHand: 'Tick what’s true below.',
    done: 'Done. Change a tick if we got it wrong.',
  },
  fields: [
    {
      id: 'address',
      label: 'Address of your sales page',
      kind: 'words',
      keys: 'url',
      longest: 300,
      wide: true,
      start: '',
    },
    ...CHECKS.map(({ id, label, start }) => ({
      id,
      label,
      kind: 'tick' as const,
      start,
    })),
  ],
  work({ text, chosen, money, currency }) {
    const known = CHECKS.filter(({ id }) => text(id) !== 'unsure');
    const missing = known.filter(({ id }) => text(id) !== 'yes');
    const unsure = CHECKS.length - known.length;
    const passed = known.length - missing.length;
    // Nothing is read or ticked yet, so the answer isn't about their page.
    const sample = CHECKS.every(({ id }) => chosen(id) === undefined);
    const three = missing.slice(0, 3);
    const wanted = new Set<SectionId>([
      'profile',
      'product',
      ...three.flatMap(({ section }) => (section ? [section] : [])),
    ]);
    for (const more of ['note', 'faq'] as const)
      if (wanted.size < 4) wanted.add(more);
    return {
      label: sample ? 'A sample page has' : 'Your page has',
      big: `${passed} of ${known.length}`,
      under: !known.length
        ? 'Tick what’s true to get an answer'
        : !missing.length
          ? 'Nothing to fix in those'
          : missing.length === 1
            ? 'One thing to fix'
            : `${missing.length} things to fix, these first`,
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
      note: unsure
        ? `We couldn’t tell ${unsure === 1 ? 'one of them' : `${unsure} of them`} from outside, since the page draws itself after it opens. Tick what’s true.`
        : 'It finds words, and can’t tell if they’re good. It reads English best. Change a tick if we got it wrong.',
      copy: [
        `${passed} of ${known.length}`,
        ...missing.map(({ fix }) => `Fix: ${fix}`),
      ].join('\n'),
      copyLabel: 'Copy what to fix',
      advice: true,
      steps: missing.length
        ? missing.map(({ label, fix, helps }) => ({
            title: label,
            how: fix,
            value: helps,
          }))
        : [
            {
              title: 'Nothing is missing',
              how: 'Now it’s about people. Send ten of them there, and watch where they stop.',
            },
          ],
      page: {
        group: 'money',
        person: 'career-coach',
        layout: 'classic',
        sections: [...wanted],
        tagline: 'One thing, explained well',
        title: 'What they’ll have in the end',
        body: 'Say it in one line, then what’s in it.',
        made: {
          price: money(currency === 'inr' ? 1999 : 49),
          button: 'Get it now',
          links: ['What’s in it', 'Who it’s for', 'Ask me first'],
          swap: { note: KIND_WORDS },
        },
      },
    };
  },
};
