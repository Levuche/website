import type { GroupId } from '../../home/niches/index.ts';
import type { Calculator } from '../calculator.ts';
import { bare, big, small } from '../words.ts';

type Trade = {
  label: string;
  ideas: readonly (readonly [name: string, what: string])[];
  group: GroupId;
  person: string;
};

const TRADES: Record<string, Trade> = {
  food: {
    label: 'Food and baking',
    ideas: [
      [
        'The five-dinner list',
        'One page: five dinners, one shopping list, nothing left over.',
      ],
      [
        'Cake sizes for a party',
        'A table to print: how many people, which tin, how many eggs.',
      ],
      [
        'What to do with half a jar',
        'Twelve things left in every fridge, and a meal for each.',
      ],
      [
        'Bread, hour by hour',
        'A plan for one weekend loaf, with the times written in.',
      ],
      [
        'The swap card',
        'No eggs? No butter? What to use instead, on a card for the fridge.',
      ],
    ],
    group: 'food',
    person: 'home-cook',
  },
  beauty: {
    label: 'Hair, nails and beauty',
    ideas: [
      [
        'The week after',
        'What to do each day so that the color or the set lasts.',
      ],
      [
        'Before you sit down',
        'Six questions to answer before a new cut, with room to write.',
      ],
      [
        'Ten-minute morning',
        'The order to do it in when you have ten minutes.',
      ],
      [
        'What’s in my bag',
        'Seven things, what each is for, and a cheap one that works.',
      ],
      [
        'The wedding countdown',
        'Twelve weeks on one page: what to book, and when.',
      ],
    ],
    group: 'beauty',
    person: 'hair-stylist',
  },
  fitness: {
    label: 'Fitness and calm',
    ideas: [
      [
        'Seven days, ten minutes',
        'One short session a day, with a drawing of each move.',
      ],
      ['The desk break', 'Four stretches to stick beside a screen.'],
      ['Start again plan', 'Two easy weeks for people who stopped.'],
      [
        'Sleep page',
        'What to do in the last hour of the day, as a list to tick.',
      ],
      ['Log for the wall', 'Twelve empty weeks to fill in with a pen.'],
    ],
    group: 'fitness',
    person: 'yoga',
  },
  teach: {
    label: 'Teaching and coaching',
    ideas: [
      [
        'The first five questions',
        'What you’d ask in a first hour, so people can ask themselves.',
      ],
      ['One small test', 'Ten questions, and what to do next for each result.'],
      [
        'The mistake list',
        'Five mistakes nearly everyone makes at the start, and the fix.',
      ],
      [
        'A plan for the first week',
        'What to do on Monday, Tuesday and so on. Twenty minutes each.',
      ],
      ['Words to say', 'Three sentences for a hard talk, ready to use.'],
    ],
    group: 'learning',
    person: 'speaking-coach',
  },
  craft: {
    label: 'Craft and art',
    ideas: [
      [
        'One small pattern',
        'Something people finish in an evening and show to someone.',
      ],
      [
        'The size chart',
        'Every size you get asked about, on one page to print.',
      ],
      [
        'What to buy first',
        'The five tools that are enough, and the ten that can wait.',
      ],
      ['A page to color in', 'One of your drawings, only the lines.'],
      ['Care card', 'How to wash, oil or hang it, so that it lasts.'],
    ],
    group: 'crafts',
    person: 'crochet',
  },
  photo: {
    label: 'Photos and video',
    ideas: [
      [
        'What to wear',
        'Colors that work together, for two people and for five.',
      ],
      ['The shot list', 'Twenty pictures nobody should forget at a wedding.'],
      [
        'Better with your phone',
        'Six things to change before you buy a camera.',
      ],
      [
        'One free preset',
        'Your look for one kind of light, with how to put it in.',
      ],
      ['Best light this month', 'The good hour for each week, where you live.'],
    ],
    group: 'art',
    person: 'photographer',
  },
  music: {
    label: 'Music',
    ideas: [
      [
        'The song before it’s out',
        'One track for the people on your list, a week early.',
      ],
      ['Words and chords', 'One song on one page, for people who play.'],
      [
        'How it was made',
        'Three minutes of you talking over the first recording.',
      ],
      ['A practice plan', 'Fifteen minutes a day for one month.'],
      [
        'The backing track',
        'Your song without the voice, to sing or play over.',
      ],
    ],
    group: 'music',
    person: 'singer',
  },
  work: {
    label: 'Freelance and files',
    ideas: [
      [
        'The email that got a yes',
        'One message you really sent, with the names taken out.',
      ],
      [
        'Price sheet',
        'A table that adds up a quote, with your own numbers in it.',
      ],
      [
        'The checklist you use',
        'What you go through before you hand something over.',
      ],
      [
        'One page of the big one',
        'The best page of what you sell, whole and not cut off.',
      ],
      [
        'Before and after',
        'One job, both pictures, and the three things that changed.',
      ],
    ],
    group: 'money',
    person: 'freelancer',
  },
};

/** Something small to give for an email address, by what someone does. */
export const freebieIdeas: Calculator = {
  form: 'What you do',
  preview: 'A page to give it away on',
  name: 'Your name or your shop’s',
  currencies: false,
  sample: '5 for your trade',
  panel: { ground: '#C8E6C9', ink: '#1F2A14' },
  fields: [
    {
      id: 'trade',
      label: 'Your kind of work',
      kind: 'choice',
      wide: true,
      start: 'food',
      options: Object.entries(TRADES).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
    {
      id: 'sell',
      label: 'What you sell',
      kind: 'words',
      longest: 60,
      wide: true,
      hint: '“My cookbook”, “my classes”.',
      start: 'my cookbook',
    },
    {
      id: 'who',
      label: 'Who it’s for',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'people who cook after work',
    },
  ],
  work({ text }) {
    const id = Object.hasOwn(TRADES, text('trade')) ? text('trade') : 'food';
    const { ideas, group, person } = TRADES[id];
    const [sell, who] = [small(bare(text('sell'))), small(bare(text('who')))];
    const [first, what] = ideas[0];
    const invite = [
      `${first}, free.`,
      `${what}${who ? ` For ${who}.` : ''}`,
      'Leave your email and I’ll send it right away.',
    ].join(' ');
    const after = `Did you try it? ${sell ? `If you liked it, there’s more like it in ${sell}.` : 'If you liked it, there’s more where it came from.'} Write back and tell me how it went.`;
    return {
      label: 'Start with this one',
      words: true,
      big: first,
      under: what,
      lists: [
        {
          title: 'Five for your trade',
          items: ideas.map(([label, note]) => ({
            label,
            note,
            value: '',
            copy: `${label}: ${note}`,
          })),
        },
        {
          title: 'Words to use',
          items: [
            { label: invite, note: 'On the page', value: '', copy: invite },
            {
              label: after,
              note: 'In a message three days later',
              value: '',
              copy: after,
            },
          ],
        },
      ],
      note: 'Send only what you said you’d send. If you’ll write again after that, say it beside the box, because in many countries people have to agree to it.',
      copy: ideas.map(([label, note]) => `${label}: ${note}`).join('\n'),
      copyLabel: 'Copy all five',
      advice: true,
      steps: [
        {
          title: 'One page beats forty',
          how: 'People use a list tonight. A free book waits in a folder with the other free books.',
        },
        {
          title: 'Make it the first step',
          how: sell
            ? `It should lead to what comes next: ${sell}. If it’s about something else, you collect the wrong people.`
            : 'Someone who liked it should want what you sell next.',
        },
        {
          title: 'Finish it in an afternoon',
          how: 'You’ve explained this fifty times already. Write it down the way you said it last.',
        },
        {
          title: 'Send it in the same minute',
          how: 'They’re still curious. An hour later they’ve forgotten who you are.',
        },
      ],
      page: {
        group,
        person,
        layout: 'classic',
        sections: ['profile', 'form', 'gallery', 'links'],
        tagline: who ? `For ${who}` : big(what),
        made: {
          links: [sell ? big(sell) : 'What I sell', 'About me', 'Write to me'],
          swap: {
            form: {
              type: 'newsletter-band',
              props: {
                title: first,
                detail: what,
                buttonLabel: 'Send it to me',
                placeholder: 'Your email',
              },
            },
          },
        },
      },
    };
  },
};
