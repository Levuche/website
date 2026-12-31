import { starts, type Calculator, type Line } from '../calculator.ts';
import { upTo, writeNumber } from '../money.ts';

const STEP = 5;
/** Added for the time a brand may run the videos as ads. */
const ADS: Record<string, number> = {
  none: 0,
  month: 0.25,
  quarter: 0.5,
  year: 1,
};
/** Said on their page and in what they copy. */
const ADS_WORDS: Record<string, string> = {
  none: 'For the brand’s own page',
  month: 'With 30 days of ads',
  quarter: 'With 90 days of ads',
  year: 'With a year of ads',
};
const RAW = 0.3;
const RUSH = 0.25;

/** What to ask for videos a brand posts as its own. */
export const ugcRate: Calculator = {
  form: 'What they asked for',
  preview: 'Your page with these rates',
  name: 'Your name',
  currencies: true,
  panel: { ground: '#D9EAF9', ink: '#10283A' },
  fields: [
    {
      id: 'videos',
      label: 'Videos',
      kind: 'number',
      start: '3',
    },
    {
      id: 'hours',
      label: 'One video takes',
      kind: 'number',
      unit: 'hours',
      hint: 'Script, filming, editing.',
      start: '3',
    },
    {
      id: 'pay',
      label: 'Your pay an hour',
      kind: 'money',
      start: starts('40', '500', { gbp: '30', eur: '35' }),
      wide: true,
    },
    {
      id: 'ads',
      label: 'They’ll also run it as an ad',
      kind: 'choice',
      wide: true,
      start: 'month',
      options: [
        ['none', 'No, only on their own page'],
        ['month', 'For 30 days'],
        ['quarter', 'For 90 days'],
        ['year', 'For a year'],
      ],
    },
    {
      id: 'raw',
      label: 'They want the uncut clips too',
      kind: 'tick',
      start: 'no',
      wide: true,
    },
    {
      id: 'rush',
      label: 'They need it this week',
      kind: 'tick',
      start: 'no',
      wide: true,
    },
  ],
  work({ text, number, on, money }) {
    const videos = Math.floor(number('videos'));
    const one = number('hours') * number('pay');
    const base = videos * one;
    const share = ADS[text('ads')] ?? 0;
    const words = ADS_WORDS[text('ads')] ?? ADS_WORDS.none;
    const ads = base * share;
    const raw = on('raw') ? base * RAW : 0;
    const rush = on('rush') ? base * RUSH : 0;
    const price = upTo(base + ads + raw + rush, STEP);
    /** `many` videos on the same terms. */
    const set = (many: number) =>
      money(videos ? upTo((price / videos) * many, STEP) : 0);
    const line = (label: string, amount: number): Line => ({
      label,
      amount,
      value: money(amount),
    });
    return {
      label: 'Ask for',
      big: money(price),
      under:
        videos > 1
          ? `${money(price / videos)} a video`
          : videos
            ? 'For one video'
            : 'Add how many videos they want',
      parts: [
        { ...line('Making the videos', base), yours: true },
        line('Running them as ads', ads),
        line('Uncut clips', raw),
        line('This week', rush),
      ].filter(({ amount }, at) => at === 0 || amount > 0),
      note: share
        ? 'Write the end date of the ads in your message. If they want longer, they pay again.'
        : 'Say in writing that the videos are for their own page. Ads cost more, because the video then sells for them every day.',
      copy: [
        `${writeNumber(videos)} ${videos === 1 ? 'video' : 'videos'}: ${money(price)}`,
        words,
        ...(raw ? ['With the uncut clips'] : []),
        ...(rush ? ['Ready this week'] : []),
      ].join('\n'),
      copyLabel: 'Copy it for the brand',
      steps: [
        {
          title: 'Making the videos',
          how: `${writeNumber(videos)} at ${writeNumber(number('hours'))} hours each, ${money(number('pay'))} an hour.`,
          value: money(base),
        },
        {
          title: 'Running them as ads',
          how: 'A quarter more for 30 days, half for 90, and as much again for a year.',
          value: money(ads),
        },
        {
          title: 'Uncut clips and rush',
          how: 'Uncut clips add 30%, since they can cut new videos from them. This week adds 25%.',
          value: money(raw + rush),
        },
        {
          title: 'What to ask for',
          how: `Everything above, up to the next ${STEP}.`,
          value: money(price),
        },
      ],
      page: {
        group: 'beauty',
        person: 'skincare',
        sections: ['profile', 'list', 'gallery', 'form'],
        tagline: 'Videos that look like a friend made them',
        made: {
          goods: {
            title: 'For brands',
            button: 'Ask me',
            items: [1, 3, 5].map((many) => ({
              title: many === 1 ? 'One video' : `${many} videos`,
              text: words,
              price: set(many),
            })),
          },
        },
      },
    };
  },
};
