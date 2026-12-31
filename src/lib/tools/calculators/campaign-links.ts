import { writeRows, type Calculator } from '../calculator.ts';
import { webAddress } from '../web-address.ts';

const MOST = 8;
const EXAMPLE = 'example.com/spring';

/** As a visit counter reads it: small letters and no spaces. */
const tag = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\p{L}\p{N}._~-]/gu, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '');

/** One link for each place, so you can see which one brought people. */
export const campaignLinks: Calculator = {
  form: 'What you’re sharing',
  preview: 'A page to send them to',
  name: 'Your name or brand',
  currencies: false,
  sample: 'One link for each',
  panel: { ground: '#FFD0B8', ink: '#3A1405' },
  fields: [
    {
      id: 'link',
      label: 'Address people should end up at',
      kind: 'words',
      keys: 'url',
      longest: 600,
      wide: true,
      start: '',
    },
    {
      id: 'campaign',
      label: 'What it’s for',
      kind: 'words',
      longest: 60,
      wide: true,
      hint: 'The same words on every link: “spring sale”.',
      start: 'spring sale',
    },
    {
      id: 'places',
      label: 'Where you’ll put it',
      kind: 'rows',
      wide: true,
      max: MOST,
      add: 'Add a place',
      start: writeRows([
        { where: 'newsletter', kind: 'email' },
        { where: 'bio', kind: 'social' },
        { where: 'flyer', kind: 'print' },
      ]),
      columns: [
        { id: 'where', label: 'Place', kind: 'words', longest: 40 },
        { id: 'kind', label: 'Kind', kind: 'words', longest: 40 },
      ],
    },
  ],
  work({ text, rows }) {
    const typed = text('link');
    const url = webAddress(typed || EXAMPLE);
    const campaign = tag(text('campaign'));
    const places = rows('places')
      .slice(0, MOST)
      .map((row) => ({
        where: tag(row.where ?? ''),
        kind: tag(row.kind ?? ''),
      }))
      .filter(({ where }) => where);
    const links = url
      ? places.map(({ where, kind }) => {
          const link = new URL(url);
          link.searchParams.set('utm_source', where);
          if (kind) link.searchParams.set('utm_medium', kind);
          if (campaign) link.searchParams.set('utm_campaign', campaign);
          return { where, href: link.href };
        })
      : [];
    const twice = new Set(links.map(({ href }) => href)).size < links.length;
    const real = Boolean(typed);
    return {
      label: real || !links.length ? 'Your links' : 'Sample links',
      big: `${links.length} ${links.length === 1 ? 'link' : 'links'}`,
      under: !url
        ? 'That address isn’t whole yet'
        : !links.length
          ? 'Add a place you’ll share it'
          : real
            ? 'Copy each one for its own place'
            : 'Type your address to get your own',
      lists: links.length
        ? [
            {
              items: links.map(({ where, href }) => ({
                label: href,
                note: `For: ${where}`,
                value: '',
                ...(real ? { copy: href } : {}),
              })),
            },
          ]
        : [],
      note: twice
        ? 'Two places have the same name, so their visits are counted as one. Give each its own.'
        : 'The words after the question mark change nothing on the page. A visit counter reads them and tells you which link brought someone.',
      copy: real
        ? links.map(({ where, href }) => `${where}: ${href}`).join('\n')
        : '',
      copyLabel: 'Copy all of them',
      advice: true,
      steps: [
        {
          title: 'Name the place',
          // words-ok: utm_source. The name people look for in their visit counter.
          how: 'It becomes utm_source. Use a word you’ll know in a month: “flyer”, not “f1”.',
        },
        {
          title: 'Name the kind',
          // words-ok: utm_medium. The name people look for in their visit counter.
          how: 'It becomes utm_medium: email, social, print. It puts places of one kind together.',
        },
        {
          title: 'Use the same small letters every time',
          how: '“Bio” and “bio” are counted as two places. Here everything is made small, with a dash for a space.',
        },
        {
          title: 'Look after a week',
          how: 'Open your visit counter and sort by source. Do more of the first one and drop the last.',
        },
      ],
      page: {
        group: 'crafts',
        person: 'candles',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: 'What’s new, and how to get it',
        made: { links: ['See what’s new', 'Order yours', 'Ask me'] },
      },
    };
  },
};
