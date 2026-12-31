import { starts, type Calculator } from '../calculator.ts';
import { bare, big, sentences as said, small } from '../words.ts';

const START = {
  item: 'Oat milk candle',
  made: 'soy wax and a cotton wick',
  size: '200 g, burns for about 40 hours',
  who: 'a slow Sunday',
  detail: 'It smells of oats and warm milk, not of perfume',
};

/** A description from five plain facts, in three lengths. */
export const productDescription: Calculator = {
  form: 'One thing you sell',
  preview: 'Your page with these words',
  name: 'Your shop’s name',
  currencies: true,
  sample: '3 lengths',
  panel: { ground: '#33272A', ink: '#FFF3EA' },
  fields: [
    {
      id: 'item',
      label: 'What it is',
      kind: 'words',
      longest: 60,
      wide: true,
      start: START.item,
    },
    {
      id: 'detail',
      label: 'What people notice first',
      kind: 'words',
      longest: 120,
      wide: true,
      hint: 'How it smells, feels, fits or sounds.',
      start: START.detail,
    },
    {
      id: 'made',
      label: 'What it’s made of',
      kind: 'words',
      longest: 80,
      wide: true,
      start: START.made,
    },
    {
      id: 'size',
      label: 'Its size, and how long it lasts',
      kind: 'words',
      longest: 80,
      wide: true,
      start: START.size,
    },
    {
      id: 'who',
      label: 'Good for',
      kind: 'words',
      longest: 60,
      wide: true,
      hint: 'A person, a day or a place: “a small desk”.',
      start: START.who,
    },
    {
      id: 'price',
      label: 'Your price',
      kind: 'money',
      start: starts('22', '650'),
      wide: true,
    },
  ],
  work({ text, number, money }) {
    const [item, detail, made, size, who] = [
      'item',
      'detail',
      'made',
      'size',
      'who',
    ].map((id) => bare(text(id)));
    const name = item || 'What you sell';
    const short = said([detail || name, made && `Made of ${small(made)}`]);
    const middle = said([
      detail || name,
      made && `Made of ${small(made)}`,
      size,
      who && `Good for ${small(who)}`,
    ]);
    const long = [
      big(name),
      ...(detail ? ['', said([detail])] : []),
      '',
      ...(made ? [`Made of: ${small(made)}`] : []),
      ...(size ? [`Size: ${small(size)}`] : []),
      ...(who ? [`Good for: ${small(who)}`] : []),
      ...(number('price') ? [`Price: ${money(number('price'))}`] : []),
    ]
      .join('\n')
      .trim();
    const full = [detail, made, size, who].filter(Boolean).length;
    return {
      label: 'The short one',
      words: true,
      big: short,
      under: full < 4 ? 'Fill in the empty boxes to say more' : 'Two sentences',
      lists: [
        {
          title: 'Three lengths',
          items: [
            { label: short, note: 'On a card', value: '', copy: short },
            { label: middle, note: 'Under a picture', value: '', copy: middle },
            {
              label: long.replace(/\n+/g, ' / '),
              note: 'As a list, a line for each',
              value: '',
              copy: long,
            },
          ],
        },
      ],
      note: 'It only says what you typed, so nothing in it is made up. If a line sounds flat, the fact in it is too general. “Lasts long” is flat, “40 hours” isn’t.',
      copy: middle,
      copyLabel: 'Copy the middle one',
      advice: true,
      steps: [
        {
          title: 'Start with what they’d notice in your hand',
          how: 'The smell, the weight, the sound of the lid. That’s what a picture can’t show them.',
        },
        {
          title: 'Then what they’d ask at a stall',
          how: 'How big is it? What’s in it? How long does it last? Answer in numbers.',
        },
        {
          title: 'Leave out what everyone says',
          how: '“High quality” and “made with love” are on every page, so nobody reads them.',
        },
      ],
      page: {
        group: 'crafts',
        person: 'candles',
        layout: 'classic',
        sections: ['profile', 'product', 'note', 'form'],
        tagline: 'Made in small batches',
        title: name,
        body: short,
        made: {
          ...(number('price') ? { price: money(number('price')) } : {}),
          button: 'Get one',
        },
      },
    };
  },
};
