import { starts, type Calculator } from '../calculator.ts';
import { cents, upTo, writeNumber } from '../money.ts';

const STEP = 5;
/** A group is more work in all: more to mark, and more to keep quiet. */
const GROUP = 1.25;

/** What one lesson has to cost, with the time around it. */
export const tutoringRate: Calculator = {
  form: 'One lesson',
  preview: 'Your page with these prices',
  name: 'Your name',
  currencies: true,
  panel: { ground: '#FFE98A', ink: '#1B2340' },
  fields: [
    {
      id: 'subject',
      label: 'What you teach',
      kind: 'words',
      longest: 40,
      wide: true,
      start: 'Math, up to grade 10',
    },
    {
      id: 'lesson',
      label: 'The lesson',
      kind: 'number',
      unit: 'min',
      start: '60',
    },
    {
      id: 'prepare',
      label: 'Preparing and marking',
      kind: 'number',
      unit: 'min',
      start: '20',
    },
    {
      id: 'travel',
      label: 'Getting there and back',
      kind: 'number',
      unit: 'min',
      hint: '0 if you teach online or at home.',
      start: '20',
    },
    {
      id: 'pay',
      label: 'Your pay an hour',
      kind: 'money',
      start: starts('25', '400', { gbp: '20' }),
    },
    {
      id: 'costs',
      label: 'Books and copies',
      kind: 'money',
      hint: 'For one lesson.',
      start: starts('2', '30'),
    },
    {
      id: 'missed',
      label: 'Canceled lessons',
      kind: 'number',
      unit: '%',
      hint: 'Exams, colds, holidays.',
      start: '10',
    },
    {
      id: 'group',
      label: 'Students in a small group',
      kind: 'number',
      start: '3',
      wide: true,
    },
  ],
  work({ text, number, money }) {
    const [lesson, prepare, travel, pay, costs] = [
      'lesson',
      'prepare',
      'travel',
      'pay',
      'costs',
    ].map(number);
    const missed = Math.min(90, number('missed')) / 100;
    /** A lesson of so many minutes, with all that goes around it. */
    const priced = (minutes: number) =>
      upTo(
        (((minutes + prepare + travel) / 60) * pay + costs) / (1 - missed),
        STEP
      );
    const price = priced(lesson);
    const half = priced(lesson / 2);
    const minutes = lesson + prepare + travel;
    const time = cents((minutes / 60) * pay);
    const students = Math.floor(number('group'));
    const each = students > 1 ? upTo((price * GROUP) / students, STEP) : 0;
    const subject = text('subject') || 'Lessons';
    const length = `${writeNumber(lesson)} min`;
    const shorter = `${writeNumber(lesson / 2)} min`;
    return {
      label: 'Charge a lesson',
      big: money(price),
      under: lesson
        ? `For ${length}, and ${writeNumber(minutes)} min of your day`
        : 'Add how long the lesson is',
      parts: [
        { label: 'Your time', amount: time, value: money(time), yours: true },
        { label: 'Books and copies', amount: costs, value: money(costs) },
        {
          label: 'For canceled lessons',
          amount: Math.max(0, cents(price - time - costs)),
          value: money(Math.max(0, price - time - costs)),
        },
      ],
      rows: [
        { label: `Half as long, ${shorter}`, value: money(half) },
        ...(each
          ? [
              {
                label: `Each of ${writeNumber(students)} in a group`,
                value: money(each),
              },
            ]
          : []),
      ],
      note:
        prepare + travel > lesson
          ? 'More of your time goes around the lesson than into it. Two students in one street, or one of them online, changes that at once.'
          : 'A lesson half as long costs more than half. You prepare and travel just as much for it, so say that when a parent asks.',
      copy: [
        subject,
        `${length}: ${money(price)}`,
        `${shorter}: ${money(half)}`,
        ...(each
          ? [`In a group of ${writeNumber(students)}: ${money(each)} each`]
          : []),
      ].join('\n'),
      copyLabel: 'Copy the prices',
      steps: [
        {
          title: 'Your time, all of it',
          how: `${writeNumber(lesson)} min of lesson, ${writeNumber(prepare)} of preparing and ${writeNumber(travel)} on the way, at ${money(pay)} an hour.`,
          value: money(time),
        },
        {
          title: 'With books and copies',
          how: 'What one lesson uses up.',
          value: money(time + costs),
        },
        {
          title: 'With canceled lessons in it',
          how: `${writeNumber(missed * 100)}% of them, so the others pay for those. Then up to the next ${STEP}.`,
          value: money(price),
        },
      ],
      page: {
        group: 'learning',
        person: 'math-tutor',
        layout: 'classic',
        sections: ['profile', 'list', 'gallery', 'form'],
        tagline: subject,
        made: {
          goods: {
            title: 'Lessons',
            button: 'Ask',
            items: [
              { title: 'One lesson', text: length, price: money(price) },
              { title: 'A short one', text: shorter, price: money(half) },
              ...(each
                ? [
                    {
                      title: 'In a small group',
                      text: `${writeNumber(students)} students, for each`,
                      price: money(each),
                    },
                  ]
                : []),
            ],
          },
        },
      },
    };
  },
};
