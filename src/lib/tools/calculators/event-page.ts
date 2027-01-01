import { starts, type Calculator } from '../calculator.ts';
import { writeNumber } from '../money.ts';
import { bare, big } from '../words.ts';
import { moment } from './calendar-link.ts';

/** One evening, one page: when, where, what it costs, and the invitation. */
export const eventPage: Calculator = {
  form: 'Your event',
  preview: 'Your event on a page',
  name: 'Who’s inviting',
  currencies: true,
  sample: 'A page and an invitation',
  panel: { ground: '#1F2D3D', ink: '#FBF3E4' },
  fields: [
    {
      id: 'title',
      label: 'What it is',
      kind: 'words',
      longest: 70,
      wide: true,
      start: 'An evening of short stories',
    },
    { id: 'day', label: 'Day', kind: 'date', wide: true, start: '2027-11-18' },
    { id: 'from', label: 'Starts at', kind: 'time', start: '19:30' },
    {
      id: 'hours',
      label: 'How long',
      kind: 'number',
      unit: 'hours',
      start: '2',
    },
    {
      id: 'place',
      label: 'Where',
      kind: 'words',
      longest: 120,
      wide: true,
      start: 'The bookshop, 4 Mill Road',
    },
    {
      id: 'price',
      label: 'A ticket',
      kind: 'money',
      hint: '0 if it’s free.',
      start: starts('8', '250'),
    },
    { id: 'seats', label: 'Seats', kind: 'number', start: '40' },
    {
      id: 'know',
      label: 'What to know',
      kind: 'long',
      longest: 300,
      wide: true,
      start:
        'Tea and cake are included. Bring a story if you like, five minutes at most.',
    },
  ],
  work({ text, number, money, name }) {
    const title = bare(text('title')) || 'Our evening';
    const [place, know] = [bare(text('place')), text('know')];
    const start = moment(text('day'), text('from'), '');
    const hours = Math.min(24 * 14, number('hours') || 1);
    const seats = Math.floor(number('seats'));
    const price = number('price') ? money(number('price')) : 'Free';
    const day =
      start?.toLocaleDateString('en', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        timeZone: 'UTC',
      }) ?? '';
    const clock = start ? text('from').slice(0, 5) : '';
    const when = day ? `${day}, ${clock}` : '';
    const long = `${writeNumber(hours)} ${hours === 1 ? 'hour' : 'hours'}`;
    const many = seats
      ? `${writeNumber(seats)} ${seats === 1 ? 'seat' : 'seats'}`
      : '';
    const invite = [
      `${title}${name ? `, with ${name}` : ''}`,
      when,
      place,
      `${price === 'Free' ? 'Free' : `${price} a ticket`}${many ? `, ${many}` : ''}`,
      know && `\n${know}`,
    ]
      .filter(Boolean)
      .join('\n');
    const remind = `Tomorrow: ${title.charAt(0).toLowerCase() + title.slice(1)}${clock ? `, ${clock}` : ''}${place ? `, ${place}` : ''}. If you can’t come, tell me today and someone else gets your seat.`;
    return {
      label: 'On the page',
      words: true,
      big: when || 'Pick a day and a time',
      under: [title, place].filter(Boolean).join(', '),
      rows: [
        { label: 'A ticket', value: price },
        ...(many ? [{ label: 'Seats', value: writeNumber(seats) }] : []),
        ...(seats && number('price')
          ? [
              {
                label: 'If all of them are sold',
                value: money(number('price') * seats),
              },
            ]
          : []),
      ],
      lists: [
        {
          title: 'To send',
          items: [
            {
              label: invite.replace(/\n+/g, ', ').replace(/([.!?]),/g, '$1'),
              note: 'The invitation, on lines of their own',
              value: '',
              copy: invite,
            },
            { label: remind, note: 'The day before', value: '', copy: remind },
          ],
        },
      ],
      note: 'Put the page up before you make the poster. Then the poster needs only a title, a day and the code to scan.',
      copy: `${invite}\n`,
      copyLabel: 'Copy the invitation',
      advice: true,
      steps: [
        {
          title: 'Answer the five things first',
          how: 'What, when, where, how much, how do I get in. People leave a page that hides one of them.',
        },
        {
          title: 'Say who it’s for',
          how: '“If you’ve never read out loud, this is the one” fills more chairs than “everyone welcome”.',
        },
        {
          title: 'Let them save the date',
          how: 'Offer a calendar link right after they book. The add to calendar link maker makes one.',
        },
        {
          title: 'Write the day before',
          how: 'It brings people who forgot, and frees the seats of those who can’t come.',
        },
      ],
      page: {
        group: 'local',
        person: 'bookstore',
        layout: 'classic',
        sections: ['profile', 'booking', 'note', 'form'],
        tagline: when || 'Soon',
        made: {
          booking: {
            title,
            body:
              [place, many].filter(Boolean).join('. ') ||
              'Come early, it’s small.',
            length: long,
            price,
            button: price === 'Free' ? 'I’ll come' : 'Get a ticket',
          },
          ...(know
            ? {
                swap: {
                  note: {
                    type: 'text-block',
                    props: {
                      text: big(know),
                      tone: 'plain',
                      textStyles: { text: { size: 19, lineHeight: 1.45 } },
                    },
                  },
                },
              }
            : {}),
        },
      },
    };
  },
};
