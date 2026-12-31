import type { Calculator } from '../calculator.ts';
import { bare, big, small } from '../words.ts';
import { signs } from './character-count.ts';

/** TikTok takes this many in a bio. */
export const TIKTOK_MOST = 80;

/** Six bios that fit in TikTok's 80 characters. */
export const tiktokBio: Calculator = {
  form: 'About you',
  preview: 'The page under your bio',
  name: 'Your name',
  currencies: false,
  sample: 'All under 80',
  panel: { ground: '#FF7AA8', ink: '#2B0415' },
  fields: [
    {
      id: 'what',
      label: 'What you post',
      kind: 'words',
      longest: 40,
      wide: true,
      start: 'cakes that go wrong',
    },
    {
      id: 'who',
      label: 'What you are',
      kind: 'words',
      longest: 30,
      start: 'home baker',
    },
    { id: 'place', label: 'Where', kind: 'words', longest: 20, start: 'Leeds' },
    {
      id: 'offer',
      label: 'What’s behind your link',
      kind: 'words',
      longest: 30,
      wide: true,
      start: 'recipes and dates',
    },
  ],
  work({ text }) {
    const [what, who, place, offer] = ['what', 'who', 'place', 'offer'].map(
      (id) => small(bare(text(id)))
    );
    const Place = bare(text('place'));
    const town = place ? Place : '';
    const down = offer ? `${big(offer)} ↓` : 'More ↓';
    const post = what || 'small things';
    const tries: (string | false)[] = [
      `${big(post)}\n${down}`,
      who && `${big(who)}${town ? ` in ${town}` : ''}\n${big(post)}\n${down}`,
      `Here for ${post}\n${down}`,
      who && `Just a ${who}, no filter.\n${down}`,
      `${big(post)}, twice a week\n${down}`,
      town
        ? `${big(post)} from ${town}\n${down}`
        : `${big(post)}, start to finish\n${down}`,
      `You came for ${post}. Stay.\n${down}`,
      `${big(post)}. That’s it.\n${down}`,
      down,
    ];
    const bios = [
      ...new Set(tries.filter((one): one is string => Boolean(one))),
    ]
      .filter((one) => signs(one) <= TIKTOK_MOST)
      .slice(0, 6);
    const first = bios[0] ?? down;
    return {
      label: 'The first one',
      words: true,
      big: first.split('\n')[0],
      under: `${signs(first)} of ${TIKTOK_MOST} characters, with your link line`,
      lists: [
        {
          title: 'All of them fit',
          items: bios.map((bio) => ({
            label: bio.replace(/\n/g, ' / '),
            note: `${signs(bio)} characters`,
            value: '',
            copy: bio,
          })),
        },
      ],
      note: 'TikTok doesn’t let every account put a link in the bio. If yours can’t yet, write your page’s address as words, short enough to type.',
      copy: bios.join('\n\n'),
      copyLabel: 'Copy all of them',
      advice: true,
      steps: [
        {
          title: 'They’ve seen one video',
          how: 'The bio answers a single question: is there more like that? Say yes, in four words.',
        },
        {
          title: 'Eighty is less than it sounds',
          how: 'No “welcome”, no hashtags, no list of hobbies. What you post, and where to go next.',
        },
        {
          title: 'Change it when something takes off',
          how: 'If the video about the blue cake has a million views, the bio should lead to the blue cake tonight.',
        },
      ],
      page: {
        group: 'fitness',
        person: 'dance',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: big(post),
        made: {
          links: [
            offer ? big(offer) : 'From the last video',
            'Watch the others',
            'Work with me',
          ],
        },
      },
    };
  },
};
