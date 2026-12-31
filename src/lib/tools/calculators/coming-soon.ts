import type { Calculator } from '../calculator.ts';
import { bare, big, small } from '../words.ts';
import { moment } from './calendar-link.ts';

/** A page to put up before there is anything to buy, and three messages. */
export const comingSoon: Calculator = {
  form: 'What’s coming',
  preview: 'Your page until then',
  name: 'Your name or your shop’s',
  nameFirst: true,
  currencies: false,
  sample: 'A page and 3 messages',
  panel: { ground: '#FFF1C9', ink: '#1E2A44' },
  fields: [
    {
      id: 'what',
      label: 'What’s coming',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'a small bakery on Mill Road',
    },
    {
      id: 'day',
      label: 'The day, if you know it',
      kind: 'date',
      wide: true,
      start: '2027-12-01',
    },
    {
      id: 'why',
      label: 'What people get first',
      kind: 'words',
      longest: 100,
      wide: true,
      hint: 'A reason to leave their email.',
      start: 'the first Saturday, an hour before everyone else',
    },
  ],
  work({ text, name }) {
    const what = small(bare(text('what'))) || 'something new';
    const why = small(bare(text('why')));
    const at = moment(text('day'), '12:00', '');
    const day =
      at?.toLocaleDateString('en', {
        day: 'numeric',
        month: 'long',
        timeZone: 'UTC',
      }) ?? '';
    const title = `${big(what)}${day ? `, from ${day}` : ', soon'}`;
    const line = why
      ? `Leave your email and you get ${why}.`
      : 'Leave your email and I’ll tell you the day it opens.';
    const now = `It’s real now: ${what}${day ? `, from ${day}` : ''}. ${why ? `If you’d like ${why}, leave your email. ` : 'If you’d like to know first, leave your email. '}The link is in my bio.`;
    const week = `One more week. ${big(what)} opens${day ? ` on ${day}` : ''}. ${why ? `The people on my list get ${why}. ` : ''}There’s still time to join them.`;
    const open = `We’re open. ${big(what)}, today. Come by, and tell me what you think, also when it’s not nice.`;
    return {
      label: 'At the top of the page',
      words: true,
      big: title,
      under: line,
      lists: [
        {
          title: 'On the page',
          items: [
            { label: title, note: 'The heading', value: '', copy: title },
            { label: line, note: 'Over the box', value: '', copy: line },
          ],
        },
        {
          title: 'Three messages',
          items: [
            { label: now, note: 'Today', value: '', copy: now },
            { label: week, note: 'A week before', value: '', copy: week },
            { label: open, note: 'On the day', value: '', copy: open },
          ],
        },
      ],
      note: day
        ? 'If the day moves, say so on the page before it passes. A date that’s gone by looks like a place that closed.'
        : 'No day yet is fine. Say what has to happen first: “when the oven is in”. People like to follow that.',
      copy: [title, line, '', now, '', week, '', open].join('\n'),
      copyLabel: 'Copy all the words',
      advice: true,
      steps: [
        {
          title: 'Put it up today',
          how: 'With what you know. Someone tells a friend about you this week, and that friend needs somewhere to go.',
        },
        {
          title: 'Ask for one thing',
          how: 'An email address. Not a survey, not a follow, not a share.',
        },
        {
          title: 'Write to them before the day',
          how: 'Once a month, with a photo of the mess. On the day they feel they built it with you.',
        },
        {
          title: 'Then turn it into the real one',
          how: 'Same address, new page. Everyone who saved the link lands in the right place.',
        },
      ],
      page: {
        group: 'fitness',
        person: 'senior-fitness',
        layout: 'classic',
        sections: ['profile', 'note', 'form', 'links'],
        tagline: title,
        made: {
          links: ['Who I am', 'See how it’s going', 'Write to me'],
          swap: {
            note: {
              type: 'text-block',
              props: {
                text: `${title}. ${name ? `This is ${name}, and I’m getting it ready.` : 'I’m getting it ready.'}`,
                tone: 'plain',
                textStyles: { text: { size: 19, lineHeight: 1.45 } },
              },
            },
            form: {
              type: 'newsletter-band',
              props: {
                title: 'Be the first to know',
                detail: line,
                buttonLabel: 'Tell me',
                placeholder: 'Your email',
              },
            },
          },
        },
      },
    };
  },
};
