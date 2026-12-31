import { addressFor } from '../../home/demo.ts';
import { GROUPS } from '../../home/niches/index.ts';
import { LOOKS, LOOK_IDS } from '../../home/people.ts';
import { writeRows, type Calculator } from '../calculator.ts';

const MOST = 6;

/** "a cake maker" as a choice: "Cake maker". */
const kind = (who: string) => {
  const bare = who.replace(/^(an?|in an?) /, '');
  return bare[0].toUpperCase() + bare.slice(1);
};

/** A whole page from a name and a few links, before any account. */
export const pageMaker: Calculator = {
  form: 'Your page',
  preview: 'It looks like this',
  name: 'Your name or brand',
  nameFirst: true,
  currencies: false,
  sample: 'yourname.levuche.page',
  panel: { ground: '#D6D8FA', ink: '#14154A' },
  fields: [
    {
      id: 'line',
      label: 'One line about you',
      kind: 'words',
      longest: 80,
      wide: true,
      start: '',
    },
    {
      id: 'work',
      label: 'What you do',
      kind: 'choice',
      wide: true,
      start: 'baker',
      groups: GROUPS.map(({ label, people }) => ({
        label,
        options: people.map(({ id, who }) => [id, kind(who)] as const),
      })),
    },
    {
      id: 'look',
      label: 'Look',
      kind: 'choice',
      wide: true,
      start: 'own',
      options: [
        ['own', 'Made for what you do'],
        ...LOOK_IDS.map((id) => [id, LOOKS[id].label] as const),
      ],
    },
    {
      id: 'links',
      label: 'Your links',
      kind: 'rows',
      wide: true,
      max: MOST,
      add: 'Add a link',
      start: writeRows([
        { name: 'My shop' },
        { name: 'Book a time' },
        { name: 'Latest video' },
      ]),
      columns: [
        { id: 'name', label: 'Words on it', kind: 'words', longest: 60 },
      ],
    },
  ],
  work({ text, rows, name }) {
    const links = rows('links')
      .slice(0, MOST)
      .map((row) => (row.name ?? '').trim())
      .filter(Boolean);
    const work = text('work');
    const group = GROUPS.find(({ people }) =>
      people.some(({ id }) => id === work)
    );
    const look = LOOK_IDS.find((id) => id === text('look'));
    const line = text('line');
    return {
      label: 'Your page’s address',
      words: true,
      big: addressFor(name),
      under: name
        ? 'Yours if nobody has it yet'
        : 'Type your name to see yours',
      lists: [
        {
          title: links.length === 1 ? '1 link' : `${links.length} links`,
          items: links.map((label) => ({ label, value: '' })),
        },
      ],
      note: 'You add where each link goes in the editor, along with your own picture. Everything else is on the page already.',
      copy: name ? `https://${addressFor(name)}` : '',
      copyLabel: 'Copy the address',
      advice: true,
      steps: [
        {
          title: 'Make it here',
          how: 'Your name, what you do and your links. The page changes as you type.',
        },
        {
          title: 'Keep it',
          how: 'It opens in the editor just as you see it. You can try it there without an email.',
        },
        {
          title: 'Finish it',
          how: 'Add the addresses, your picture and anything you sell. There’s no clock on it.',
        },
        {
          title: 'Publish it',
          how: 'You pay once, when it goes live. Then put the address in your bio.',
        },
      ],
      page: {
        group: group?.id ?? 'food',
        person: group ? work : 'baker',
        look,
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: line,
        made: links.length ? { links } : {},
      },
    };
  },
};
