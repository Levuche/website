import type { Calculator } from '../calculator.ts';
import { cents, writeNumber } from '../money.ts';

/** "4.3%", and "0.04%" for a small one. */
export const percent = (part: number, whole: number): string => {
  const rate = whole ? (part / whole) * 100 : 0;
  const shown = rate >= 1 ? Math.round(rate * 10) / 10 : cents(rate);
  return `${writeNumber(shown)}%`;
};

/** How many of the people who follow or watch do something about a post. */
export const engagement: Calculator = {
  form: 'A usual post',
  preview: 'Your page with these numbers',
  name: 'Your name',
  currencies: false,
  panel: { ground: '#FFC7E3', ink: '#3A0A26' },
  fields: [
    {
      id: 'followers',
      label: 'Followers',
      kind: 'number',
      hint: 'In the app the post is on.',
      start: '8200',
    },
    {
      id: 'views',
      label: 'Views on that post',
      kind: 'number',
      hint: 'Leave it empty if you can’t see them.',
      start: '3100',
    },
    { id: 'likes', label: 'Likes', kind: 'number', start: '290' },
    { id: 'comments', label: 'Comments', kind: 'number', start: '24' },
    { id: 'shares', label: 'Shares', kind: 'number', start: '16' },
    { id: 'saves', label: 'Saves', kind: 'number', start: '22' },
  ],
  work({ number }) {
    const count = (id: string) => Math.floor(number(id));
    const [followers, views] = [count('followers'), count('views')];
    const did = [
      { label: 'Likes', amount: count('likes') },
      { label: 'Comments', amount: count('comments') },
      { label: 'Shares', amount: count('shares') },
      { label: 'Saves', amount: count('saves') },
    ];
    const all = did.reduce((sum, { amount }) => sum + amount, 0);
    const rate = percent(all, followers);
    const seen = percent(all, views);
    // More than likes: it took them a moment, or someone else saw it.
    const strong = all - did[0].amount;
    return {
      label: 'Engagement rate',
      big: followers ? rate : views ? seen : '0%',
      under: followers
        ? `${writeNumber(all)} of ${writeNumber(followers)} followers did something`
        : views
          ? `${writeNumber(all)} of ${writeNumber(views)} views led to something`
          : 'Add your followers or your views',
      parts: did.map(({ label, amount }) => ({
        label,
        amount,
        value: writeNumber(amount),
        yours: label === 'Saves',
      })),
      rows: [
        ...(views && followers
          ? [{ label: 'Counted by views', value: seen }]
          : []),
        {
          label: 'More than a like',
          value: percent(strong, all),
        },
      ],
      note:
        followers && all > followers
          ? 'More people did something than follow you, so the post went well past them. Say the rate by views for this one.'
          : 'There are two ways to count it, and they give very different numbers. When you tell a brand yours, say which one it is.',
      copy: [
        followers && `Engagement rate by followers: ${rate}`,
        views && `Engagement rate by views: ${seen}`,
      ]
        .filter(Boolean)
        .join('\n'),
      copyLabel: 'Copy the rate',
      steps: [
        {
          title: 'What people did',
          how: 'Likes, comments, shares and saves on one usual post.',
          value: writeNumber(all),
        },
        {
          title: 'By followers',
          how: `Divided by ${writeNumber(followers)} followers.`,
          value: followers ? rate : 'No followers yet',
        },
        {
          title: 'By views',
          how: `The same, divided by ${writeNumber(views)} views. It’s fairer when most people who see you don’t follow you.`,
          value: views ? seen : 'No views yet',
        },
      ],
      advice: true,
      page: {
        group: 'beauty',
        person: 'skincare',
        layout: 'classic',
        sections: ['profile', 'stats', 'gallery', 'form'],
        tagline: 'Posts people save, and how to work with me',
        made: {
          swap: {
            stats: {
              type: 'media-kit',
              props: {
                title: 'Work with me',
                numbers: [
                  ...(followers
                    ? [
                        { value: writeNumber(followers), label: 'Followers' },
                        { value: rate, label: 'Engagement by followers' },
                      ]
                    : []),
                  ...(views
                    ? [
                        {
                          value: writeNumber(views),
                          label: 'Views on a usual post',
                        },
                      ]
                    : []),
                ],
                rates: [],
                href: 'https://example.com/your-link',
                buttonLabel: 'Ask about a post',
              },
            },
          },
        },
      },
    };
  },
};
