import type { MadeBlock } from '../../home/blocks.ts';
import { isPlainLink } from '../../start/own.ts';
import { writeRows, type Calculator } from '../calculator.ts';
import { MOST_LINKS } from '../link-import.ts';
import { webAddress } from '../web-address.ts';

const START = writeRows([
  { label: 'Order a cake', url: 'example.com/order' },
  { label: 'My prices', url: 'example.com/prices' },
  { label: 'Recipes on YouTube', url: 'youtube.com/@example' },
]);
/** More than this, and people read none of them. */
const ENOUGH = 8;

/** Links from an old page, on a new one, with their names and addresses. */
export const linkImport: Calculator = {
  form: 'Your old page',
  preview: 'Your links on a new page',
  name: 'Your name or brand',
  currencies: false,
  sample: 'All your links in one go',
  panel: { ground: '#FFD9E3', ink: '#3A0D1E' },
  reads: {
    field: 'address',
    from: '/api/tools/link-import',
    button: 'Bring my links',
    note: 'We read this one page once and keep nothing. Use it for a page that’s yours.',
    byHand: 'Type or paste your links below.',
    done: 'Done. Take out what you don’t need.',
  },
  fields: [
    {
      id: 'address',
      label: 'Address of the page you have',
      kind: 'words',
      keys: 'url',
      longest: 300,
      wide: true,
      start: '',
    },
    { id: 'about', label: 'Its line', kind: 'found', start: '' },
    {
      id: 'links',
      label: 'Your links',
      kind: 'rows',
      max: MOST_LINKS,
      add: 'Add a link',
      columns: [
        {
          id: 'label',
          label: 'What people read',
          kind: 'words',
          longest: 80,
          wide: true,
        },
        {
          id: 'url',
          label: 'Where it goes',
          kind: 'words',
          longest: 200,
          wide: true,
        },
      ],
      start: START,
    },
  ],
  work({ rows, text, chosen }) {
    const sample = chosen('links') === undefined;
    const links = rows('links').flatMap(({ label = '', url = '' }) => {
      const href = webAddress(url)?.href ?? '';
      return label.trim() && href && isPlainLink(href)
        ? [{ label: label.trim(), href }]
        : [];
    });
    const block: MadeBlock = {
      type: 'link-list',
      props: {
        marker: 'arrow',
        links: links
          .slice(0, 12)
          .map(({ label, href }) => ({ label, href, detail: '' })),
      },
    };
    const host = (href: string) => new URL(href).hostname.replace(/^www\./, '');
    return {
      label: sample ? 'An example' : 'Ready to move',
      big: `${links.length} ${links.length === 1 ? 'link' : 'links'}`,
      under: links.length
        ? 'With their names and addresses'
        : 'Type a name and an address for each',
      lists: links.length
        ? [
            {
              title: 'In this order',
              items: links.map(({ label, href }) => ({
                label,
                note: host(href),
                value: '',
                copy: href,
              })),
            },
          ]
        : [],
      note:
        links.length > ENOUGH
          ? `That’s a lot for one page. Keep the ${ENOUGH} people press most, and leave the others behind. Moving is the best day for it.`
          : 'Check each one before you publish. An old page often has a link on it that stopped working long ago.',
      copy: links.map(({ label, href }) => `${label}: ${href}`).join('\n'),
      copyLabel: 'Copy all the links',
      advice: true,
      steps: [
        {
          title: 'Bring them over',
          how: 'Press “Keep this page”. Your links are on it, with their addresses, and you can change the rest.',
        },
        {
          title: 'Put a price on the first one',
          how: 'Moving the same list changes nothing. A thing to buy or a time to book at the top does.',
        },
        {
          title: 'Change the link in each bio',
          how: 'Instagram, TikTok, YouTube, your email signature. Write them down first, because one is always forgotten.',
        },
        {
          title: 'Leave the old page up for a month',
          how: 'With one link on it, to the new one. Printed cards and old posts still lead there.',
        },
      ],
      page: {
        group: 'crafts',
        person: 'handmade-seller',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: text('about') || 'All my links, in a new place',
        made: links.length
          ? { swap: { links: block } }
          : { links: ['Your first link'] },
      },
    };
  },
};
