import type { Calculator } from '../calculator.ts';
import { WORK, WORK_OPTIONS, workOf, type WorkId } from './trades.ts';

/** Words people do put after a # in that trade. Broad ones first. */
const TAGS: Record<WorkId, { broad: string; own: string }> = {
  baker: {
    broad: 'homebaker cakedecorating bakersofinstagram customcakes',
    own: 'cakeorder bakedfromscratch smallbatchbaking caketasting',
  },
  cook: {
    broad: 'homecooking foodphotography eatlocal streetfood',
    own: 'todaysmenu smallkitchen localcafe cookedfresh',
  },
  beauty: {
    broad: 'hairstylist nailart haircolor beautytips',
    own: 'behindthechair healthyhair gelnails bookyourappointment',
  },
  fitness: {
    broad: 'yogaeveryday strengthtraining homeworkout mobility',
    own: 'beginneryoga smallgrouptraining movewell morningclass',
  },
  maker: {
    broad: 'handmade makersgonnamake shopsmall handcrafted',
    own: 'madetoorder smallbatch slowmade makersofinstagram',
  },
  teach: {
    broad: 'studytips learnonline tutoring lifecoach',
    own: 'onlinelessons smallgroups firstlesson adultlearners',
  },
  photo: {
    broad: 'portraitphotography weddingphotographer naturallight familyphotos',
    own: 'bookasession behindthelens goldenhourlight printyourphotos',
  },
  repair: {
    broad: 'homerepair cleaningtips gardenersofinstagram diyhome',
    own: 'localhandyman beforeandafter smalljobs tidyhome',
  },
};

/** One tag: letters and digits of any alphabet, and nothing else. */
export const asTag = (text: string) => {
  const tag = text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '');
  return tag && !/^\p{N}+$/u.test(tag) ? `#${tag}` : '';
};

/** Three short sets of tags: for the thing, for the place, for the trade. */
export const hashtagIdeas: Calculator = {
  form: 'Your post',
  preview: 'The page people land on',
  name: 'Your name or your shop’s',
  currencies: false,
  sample: '3 small sets',
  panel: { ground: '#BFE3A3', ink: '#17320D' },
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
      id: 'thing',
      label: 'What’s in this post',
      kind: 'words',
      longest: 40,
      wide: true,
      hint: 'As someone would search for it.',
      start: 'lemon cake',
    },
    {
      id: 'town',
      label: 'Your town',
      kind: 'words',
      longest: 30,
      start: 'Leeds',
    },
    {
      id: 'area',
      label: 'Your part of town',
      kind: 'words',
      longest: 30,
      start: '',
    },
  ],
  work({ text }) {
    const id = workOf(text('work'));
    const [thing, town, area] = [text('thing'), text('town'), text('area')];
    const trade = {
      baker: 'bakery',
      cook: 'food',
      beauty: 'beauty',
      fitness: 'yoga',
      maker: 'handmade',
      teach: 'tutor',
      photo: 'photographer',
      repair: 'handyman',
    }[id];
    const clean = (tags: string[]) => [
      ...new Set(tags.map(asTag).filter(Boolean)),
    ];
    const about = clean([
      thing,
      thing && `homemade ${thing}`,
      thing && `${thing} love`,
      thing && `best ${thing}`,
    ]);
    const here = clean([
      town && `${town} ${trade}`,
      town && thing && `${thing} ${town}`,
      town && `${town} small business`,
      area && `${area} ${town}`,
      area,
      town,
    ]);
    const [broad, own] = [
      TAGS[id].broad.split(' '),
      TAGS[id].own.split(' '),
    ].map(clean);
    // The nearest first: small tags are where someone new can be seen.
    const best = [
      ...new Set([
        ...here.slice(0, 2),
        ...about.slice(0, 1),
        ...own.slice(0, 1),
        ...broad.slice(0, 1),
      ]),
    ].slice(0, 5);
    const set = (title: string, tags: string[]) =>
      tags.length
        ? [
            {
              title,
              items: tags.map((tag) => ({ label: tag, value: '', copy: tag })),
            },
          ]
        : [];
    return {
      label: 'Use these five',
      words: true,
      big: best.slice(0, 2).join(' '),
      under: best.slice(2).join(' ') || 'Add what’s in the post',
      lists: [
        {
          title: 'The five, together',
          items: [{ label: best.join(' '), value: '', copy: best.join(' ') }],
        },
        ...set('For your town', here),
        ...set('For this post', about),
        ...set('For your trade', [...own, ...broad]),
      ],
      note: 'These are made from your words and a list for your trade, so look each one up in the app once. If the posts under it aren’t like yours, leave it out.',
      copy: best.join(' '),
      copyLabel: 'Copy the five',
      advice: true,
      steps: [
        {
          title: 'Three to five are enough',
          how: 'A wall of thirty looks like someone who doesn’t know what the post is about, and the app can’t tell either.',
        },
        {
          title: 'Small beats big',
          how: 'Under #food your cake is gone in a second. Under #leedsbakery it’s there for a week, and those people can come to the shop.',
        },
        {
          title: 'Write the words in the caption, too',
          how: 'Search reads the sentence as well. “Lemon cake in Leeds” does more than either tag.',
        },
        {
          title: 'Make one of your own',
          how: 'Your name, on every parcel. When buyers use it, you find their photos.',
        },
      ],
      page: {
        group: WORK[id].group,
        person: WORK[id].person,
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline:
          [thing && thing.charAt(0).toUpperCase() + thing.slice(1), town]
            .filter(Boolean)
            .join(' · ') || WORK[id].label,
        made: { links: ['What there is today', 'Prices', 'Where to find me'] },
      },
    };
  },
};
