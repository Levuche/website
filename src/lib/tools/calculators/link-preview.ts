import type { Answer, Calculator } from '../calculator.ts';
import { pageAddress } from '../page-check.ts';

/** About what a message shows before it cuts the rest. */
const TITLE = 60;
const WORDS = 110;

const SAMPLE = {
  title: 'Sugar & Saffron: sweets for every festival',
  text: 'Indian sweets, made to order. See the boxes and pick a day.',
  picture: '/og/examples/food/sugar-and-saffron.png',
};

const escaped = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

/** A picture's address that a preview can use, or nothing. */
function pictureFrom(typed: string): string {
  try {
    const url = new URL(typed);
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

/** What a link looks like in a message, and what to change about it. */
export const linkPreview: Calculator = {
  form: 'Your link',
  preview: 'A page that shares well',
  name: 'Your name or your shop’s',
  currencies: false,
  sample: 'See it as others do',
  panel: { ground: '#DCE4FA', ink: '#141C3A' },
  reads: {
    field: 'address',
    from: '/api/tools/link-preview',
    button: 'Show its preview',
    note: 'We read this one page once and keep nothing. Your browser gets the picture from that site.',
    byHand: 'Type the title and the words below.',
    done: 'Done. Change the words to see how they’d look.',
  },
  fields: [
    {
      id: 'address',
      label: 'Address of the page',
      kind: 'words',
      keys: 'url',
      longest: 300,
      wide: true,
      start: '',
    },
    {
      id: 'title',
      label: 'Title',
      kind: 'words',
      longest: 300,
      wide: true,
      start: SAMPLE.title,
    },
    {
      id: 'text',
      label: 'Words under it',
      kind: 'long',
      longest: 500,
      wide: true,
      start: SAMPLE.text,
    },
    {
      id: 'picture',
      label: 'Address of its picture',
      kind: 'words',
      keys: 'url',
      longest: 1000,
      wide: true,
      start: '',
    },
  ],
  work({ text, chosen }) {
    const title = text('title');
    const words = text('text');
    const sample = ['title', 'text', 'picture'].every(
      (id) => chosen(id) === undefined
    );
    const picture = sample ? SAMPLE.picture : pictureFrom(text('picture'));
    const host = pageAddress(text('address'))?.hostname.replace(/^www\./, '');
    const fixes = [
      !title && {
        label: 'It has no title',
        note: 'People see a bare address. Say what the page is, in a few words.',
      },
      title.length > TITLE && {
        label: 'The title is long',
        note: `It has ${title.length} letters, and many phones cut it at about ${TITLE}. Put what matters first.`,
      },
      !words && {
        label: 'There are no words under it',
        note: 'Add a description: what someone gets, and why now.',
      },
      words.length > WORDS && {
        label: 'The words under it are cut',
        note: `Only about the first ${WORDS} of ${words.length} letters show in a message.`,
      },
      !picture && {
        label: 'It has no picture',
        note: 'A link with a picture is far larger in a chat. Make one 1200 by 630 pixels.',
      },
    ].filter((one) => one !== false);
    const tags = [
      title && `<meta property="og:title" content="${escaped(title)}">`,
      words && `<meta property="og:description" content="${escaped(words)}">`,
      picture &&
        !sample &&
        `<meta property="og:image" content="${escaped(picture)}">`,
    ].filter(Boolean);
    const card: Answer['card'] = {
      host: host || 'your-page.com',
      title,
      text: words,
      picture,
    };
    return {
      label: sample ? 'A sample link' : 'Your link',
      words: true,
      big: !fixes.length
        ? 'Ready to share'
        : fixes.length === 1
          ? 'One thing to fix'
          : `${fixes.length} things to fix`,
      under: 'This is what people see in a chat',
      card,
      lists: [
        {
          title: fixes.length ? 'What to change' : undefined,
          items: fixes.map((one) => ({ ...one, value: '' })),
        },
      ],
      note: 'Each app draws it a little differently, and some leave out the words. What you see here is what they all start from.',
      copy: tags.join('\n'),
      copyLabel: 'Copy the tags for your page',
      advice: true,
      steps: [
        {
          title: 'Title',
          how: 'What the page is, then whose. The name of your site alone tells nobody why to press.',
          value: `${title.length} letters`,
        },
        {
          title: 'Words under it',
          how: 'One sentence with a price, a place or a day in it.',
          value: `${words.length} letters`,
        },
        {
          title: 'Picture',
          how: 'Wide, 1200 by 630 pixels, with few or no words on it. It’s small on a phone.',
          value: picture ? 'There' : 'None',
        },
        {
          title: 'Send it to yourself',
          how: 'Apps keep the old preview for a while. After a change, add ?new to the end of the address and send that once.',
        },
      ],
      page: {
        group: 'online',
        person: 'web-designer',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: 'What I make, and how to get it',
        made: { links: ['See my work', 'Prices and dates', 'Ask me'] },
      },
    };
  },
};
