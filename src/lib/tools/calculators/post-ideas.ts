import type { Calculator } from '../calculator.ts';
import { bare, small } from '../words.ts';
import { WORK, WORK_OPTIONS, workOf, type WorkId } from './trades.ts';

/** A week each: what to show, and the part of a page it leads to. */
const IDEAS: Record<
  WorkId,
  readonly (readonly [idea: string, leads: string])[]
> = {
  baker: [
    ['Cut a cake from the side, slowly. Say only the flavor.', 'Your prices'],
    ['Three cakes, three budgets. What each one gets you.', 'Your price list'],
    ['The mess at four in the afternoon.', 'About you'],
    ['How many does this feed? Let people guess, then cut it.', 'Sizes'],
    ['A cake that went wrong, and what you did.', 'What people say'],
    ['Next month’s free dates, on a calendar you write by hand.', 'Your dates'],
    ['Read out the kindest message of the week.', 'How to order'],
  ],
  cook: [
    ['One dish, from the pan to the plate, no words.', 'The menu'],
    ['What you eat yourself when the kitchen closes.', 'About you'],
    ['The person who grows the tomatoes.', 'Where it comes from'],
    ['Today’s menu, read out like the news.', 'Today’s menu'],
    ['A dish that’s leaving on Sunday.', 'Opening hours'],
    ['How to order when you’re in a hurry.', 'Order ahead'],
    ['The table by the window, at eleven in the morning.', 'Book a table'],
  ],
  beauty: [
    [
      'Before and after, in the same light and the same chair.',
      'Your services',
    ],
    ['What to bring to a first visit.', 'Book a time'],
    ['The color you talked someone out of, and why.', 'Color, with prices'],
    ['How it looks after four weeks.', 'How to look after it'],
    [
      'One tool, what it does, and the cheap one that’s as good.',
      'Things you like',
    ],
    ['A quiet slot on Tuesday that nobody has taken.', 'Free times'],
    ['Answer “does it hurt?” on camera.', 'What people ask'],
  ],
  fitness: [
    ['One move, done wrong, then right.', 'Your classes'],
    ['A session for a day with ten minutes.', 'A free one to try'],
    ['Someone over sixty, doing it better than you.', 'What people say'],
    ['What you do when you don’t feel like it.', 'About you'],
    ['The room before anyone comes in.', 'Your timetable'],
    ['Three things you don’t need to buy.', 'What to bring'],
    ['The question everyone asks after class.', 'What people ask'],
  ],
  maker: [
    ['Your hands, close up, for thirty seconds.', 'What you sell'],
    [
      'Something half done, and the choice you’re stuck on. Ask.',
      'Made to order',
    ],
    ['How you pack it, down to the string.', 'How it’s sent'],
    ['The first one you ever made beside today’s.', 'About you'],
    ['Why it costs what it costs. Hours, thread, fees.', 'Your prices'],
    ['One thing in five homes, photos from buyers.', 'What people say'],
    [
      'The colors for next season, still on the shelf.',
      'Tell me when it’s out',
    ],
  ],
  teach: [
    ['A mistake everyone makes, fixed in one minute.', 'A first lesson'],
    [
      'What a student can do now that they couldn’t in March.',
      'What people say',
    ],
    ['The question you got three times this week.', 'What people ask'],
    ['How you prepare for one hour.', 'What a lesson costs'],
    ['One page from your notes, to keep.', 'Get the notes'],
    ['What you were bad at yourself.', 'About you'],
    ['Two free hours on Thursday.', 'Pick a time'],
  ],
  photo: [
    ['The photo, then you, standing in a hedge to take it.', 'Your work'],
    ['What to wear, on real people.', 'Before the day'],
    ['The one they didn’t pick, and why you love it.', 'Prints'],
    ['Straight from the camera, then done.', 'Your packages'],
    ['Where to stand in this town at six in the evening.', 'Book a session'],
    ['How you get a child to look at you.', 'Family sessions'],
    ['Your next three free Saturdays.', 'Your dates'],
  ],
  repair: [
    ['What was behind the wall.', 'What you fix'],
    ['A tap that drips, and the part that costs almost nothing.', 'Small jobs'],
    ['Before and after, from the same spot.', 'Your work'],
    ['What people should turn off before they call you.', 'Call me'],
    ['Three jobs, three prices, no “it depends”.', 'Your prices'],
    ['The tool you’d save from a fire.', 'About you'],
    ['How to tell if it can wait until Monday.', 'What people ask'],
  ],
};
const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

/** Seven things to post, for one kind of work, and where each one leads. */
export const postIdeas: Calculator = {
  form: 'Your week',
  preview: 'The page these lead to',
  name: 'Your name or your shop’s',
  currencies: false,
  sample: 'One for each day',
  panel: { ground: '#FFD6E8', ink: '#4A0E2E' },
  fields: [
    {
      id: 'work',
      label: 'Your kind of work',
      kind: 'choice',
      wide: true,
      start: 'baker',
      options: WORK_OPTIONS,
    },
    {
      id: 'push',
      label: 'What you’d like to sell this week',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'spring cakes',
    },
  ],
  work({ text }) {
    const id = workOf(text('work'));
    const push = small(bare(text('push')));
    const week = IDEAS[id].map(([idea, leads], at) => ({
      label: idea,
      note: `${DAYS[at]}. It leads to: ${leads.toLowerCase()}`,
      value: '',
      copy: idea,
    }));
    const end = push
      ? `The ${push.replace(/^the\s+/i, '')} are on my page, with prices. Link in my bio.`
      : 'All of it is on my page, with prices. Link in my bio.';
    return {
      label: 'Post this first',
      words: true,
      big: IDEAS[id][0][0],
      under: 'And six more for the week',
      lists: [
        { title: 'Seven days', items: week },
        {
          title: 'To end each one with',
          items: [{ label: end, value: '', copy: end }],
        },
      ],
      note: 'Three good ones a week are better than seven tired ones. Film two or three on one morning, while the light is good and the place is already a mess.',
      copy: [
        ...week.map(({ label }, at) => `${DAYS[at]}: ${label}`),
        '',
        end,
      ].join('\n'),
      copyLabel: 'Copy the week',
      advice: true,
      steps: [
        {
          title: 'Show it before you explain it',
          how: 'The knife goes into the cake in the first second. Who you are can wait.',
        },
        {
          title: 'Say one thing in each',
          how: 'If you have two things to say, you have two posts, and one of them is for next week.',
        },
        {
          title: 'Let each one lead somewhere',
          how: 'The page has the price, the date or the answer. If the post is about sizes, sizes should be on it.',
        },
        {
          title: 'Do the good one again',
          how: 'In six weeks, with other words. Most of the people who follow you didn’t see it.',
        },
      ],
      page: {
        group: WORK[id].group,
        person: WORK[id].person,
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: push ? `This week: ${push}` : 'What’s new this week',
        made: { links: IDEAS[id].slice(0, 3).map(([, leads]) => leads) },
      },
    };
  },
};
