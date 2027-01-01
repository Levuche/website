import type { Calculator } from '../calculator.ts';

/** Where a clock is, for people who join from somewhere else. */
const ZONES: readonly (readonly [zone: string, label: string])[] = [
  ['', 'We meet in person'],
  ['America/Los_Angeles', 'Online, Los Angeles time'],
  ['America/Denver', 'Online, Denver time'],
  ['America/Chicago', 'Online, Chicago time'],
  ['America/New_York', 'Online, New York time'],
  ['America/Sao_Paulo', 'Online, São Paulo time'],
  ['Europe/London', 'Online, London time'],
  ['Europe/Paris', 'Online, Paris time'],
  ['Africa/Lagos', 'Online, Lagos time'],
  ['Africa/Nairobi', 'Online, Nairobi time'],
  ['Asia/Dubai', 'Online, Dubai time'],
  ['Asia/Kolkata', 'Online, India time'],
  ['Asia/Singapore', 'Online, Singapore time'],
  ['Asia/Tokyo', 'Online, Tokyo time'],
  ['Australia/Sydney', 'Online, Sydney time'],
];

const DAY = /^(\d{4})-(\d\d)-(\d\d)$/;
const CLOCK = /^(\d\d):(\d\d)/;

/** The minute a clock in that place shows this, as the world counts it. */
export function moment(day: string, clock: string, zone: string): Date | null {
  const [date, time] = [DAY.exec(day), CLOCK.exec(clock)];
  if (!date || !time) return null;
  const [year, month, one, hour, minute] = [
    ...date.slice(1),
    ...time.slice(1),
  ].map(Number);
  const asked = Date.UTC(year, month - 1, one, hour, minute);
  const same = new Date(asked);
  if (
    Number.isNaN(asked) ||
    same.getUTCDate() !== one ||
    same.getUTCMonth() !== month - 1
  )
    return null;
  if (!zone) return same;
  /** How far that clock is from the world's at this moment. */
  const ahead = (at: number) => {
    const shown = Object.fromEntries(
      new Intl.DateTimeFormat('en-US', {
        timeZone: zone,
        hourCycle: 'h23',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
      })
        .formatToParts(at)
        .map(({ type, value }) => [type, Number(value)])
    );
    return (
      Date.UTC(
        shown.year,
        shown.month - 1,
        shown.day,
        shown.hour,
        shown.minute
      ) - at
    );
  };
  // Twice, for a day on which the clocks change.
  const first = asked - ahead(asked);
  return new Date(asked - ahead(first));
}

/** "20271211T100000", with a Z when it's the world's own time. */
const stamp = (at: Date, zone: string) =>
  `${at.toISOString().slice(0, 19).replace(/[-:]/g, '')}${zone ? 'Z' : ''}`;

const plain = (text: string) =>
  text
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/[,;]/g, (mark) => `\\${mark}`);
/** No line over 75 bytes: the next one starts with a space. */
const folded = (line: string) => {
  const parts: string[] = [];
  let part = '';
  for (const sign of line) {
    if (
      new TextEncoder().encode(part + sign).length > (parts.length ? 74 : 75)
    ) {
      parts.push(part);
      part = '';
    }
    part += sign;
  }
  return [...parts, part].join('\r\n ');
};

type Event = {
  title: string;
  start: Date;
  end: Date;
  zone: string;
  place: string;
  notes: string;
};

/** A file that every calendar reads. Without a zone it's the clock there. */
export const calendarFile = ({
  title,
  start,
  end,
  zone,
  place,
  notes,
}: Event) =>
  [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Levuche//Add to calendar//EN',
    'BEGIN:VEVENT',
    `UID:${stamp(start, zone)}-${[...title].reduce((sum, sign) => (sum * 31 + sign.codePointAt(0)!) % 1e9, 7)}@levuche.com`,
    `DTSTAMP:${stamp(start, 'Z')}`,
    `DTSTART:${stamp(start, zone)}`,
    `DTEND:${stamp(end, zone)}`,
    `SUMMARY:${plain(title)}`,
    ...(place ? [`LOCATION:${plain(place)}`] : []),
    ...(notes ? [`DESCRIPTION:${plain(notes)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(folded)
    .join('\r\n');

const googleLink = ({ title, start, end, zone, place, notes }: Event) =>
  `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${stamp(start, zone)}/${stamp(end, zone)}`,
    ...(place ? { location: place } : {}),
    ...(notes ? { details: notes } : {}),
  })}`;

/** A link that puts a date in someone's calendar, and a file that does. */
export const calendarLink: Calculator = {
  form: 'Your date',
  preview: 'Your page with this date',
  name: 'Your name or your shop’s',
  currencies: false,
  sample: 'A link and a file',
  panel: { ground: '#FFC300', ink: '#30012E' },
  fields: [
    {
      id: 'title',
      label: 'What it is',
      kind: 'words',
      longest: 80,
      wide: true,
      start: 'Winter market',
    },
    { id: 'day', label: 'Day', kind: 'date', wide: true, start: '2027-12-11' },
    { id: 'from', label: 'Starts at', kind: 'time', start: '10:00' },
    {
      id: 'hours',
      label: 'How long',
      kind: 'number',
      unit: 'hours',
      start: '4',
    },
    {
      id: 'zone',
      label: 'Where people are',
      kind: 'choice',
      wide: true,
      start: '',
      options: ZONES,
    },
    {
      id: 'place',
      label: 'Place or link',
      kind: 'words',
      longest: 160,
      wide: true,
      start: 'The old school, Mill Road',
    },
    {
      id: 'notes',
      label: 'What to bring, or what to know',
      kind: 'long',
      longest: 400,
      wide: true,
      start: 'Bring a bag and small change.',
    },
  ],
  work({ text, number }) {
    const title = text('title') || 'Our date';
    const [zone, place, notes] = [
      ZONES.some(([one]) => one === text('zone')) ? text('zone') : '',
      text('place'),
      text('notes'),
    ];
    const start = moment(text('day'), text('from'), zone);
    const hours = Math.min(24 * 14, number('hours') || 1);
    const event = start && {
      title,
      start,
      end: new Date(start.getTime() + hours * 3_600_000),
      zone,
      place,
      notes,
    };
    // As it was typed: the day where it happens.
    const [shown, clock] = [
      moment(text('day'), text('from'), ''),
      CLOCK.exec(text('from')),
    ];
    const day = shown?.toLocaleDateString('en', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
    const href = event ? googleLink(event) : '';
    return {
      label: event ? 'Ready to share' : 'Not a date yet',
      words: true,
      big: event ? `${day}, ${clock![0]}` : 'Pick a day and a time',
      under: event ? title : 'Then you get the link and the file',
      link: event
        ? {
            href,
            label: 'Try the link',
            name: 'calendar-link',
            file: {
              label: 'Save the file',
              name: 'event.ics',
              type: 'text/calendar',
              text: calendarFile(event),
            },
          }
        : undefined,
      lists: href
        ? [
            {
              title: 'To copy',
              items: [
                {
                  label: 'The link for Google Calendar',
                  note: 'Opens the date there, ready to save',
                  value: '',
                  copy: href,
                },
              ],
            },
          ]
        : [],
      note: zone
        ? 'Everyone sees it at the right hour where they are. Say the time and the city in words as well, because people read before they press.'
        : 'The link is for Google Calendar. The file is for all the others: attach it to an email, and a press adds the date.',
      copy: href,
      copyLabel: 'Copy the link',
      advice: true,
      steps: [
        {
          title: 'Put the address in it',
          how: 'On the day people open their calendar and press the place. That should start the map and not a search through old messages.',
        },
        {
          title: 'Say what to bring',
          how: 'It’s the one note they read on the way out of the door.',
        },
        {
          title: 'Send it with the thank-you',
          how: 'Right after someone books or buys a ticket is when they’d add it. A week later they won’t.',
        },
        {
          title: 'If the day moves, tell them',
          how: 'What’s in their calendar doesn’t change by itself. Send a new link, and say that the old date is off.',
        },
      ],
      page: {
        group: 'family',
        person: 'party-planner',
        layout: 'classic',
        sections: ['profile', 'booking', 'links', 'form'],
        tagline: day ?? 'Our next date',
        made: {
          booking: {
            title,
            body: notes || place || 'Come by.',
            length: `${hours} ${hours === 1 ? 'hour' : 'hours'}`,
            price: clock?.[0] ?? '',
            button: 'Add it to my calendar',
          },
          links: ['Add it to my calendar', 'How to get there', 'Ask me'],
        },
      },
    };
  },
};
