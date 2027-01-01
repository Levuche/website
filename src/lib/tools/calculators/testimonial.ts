import type { Calculator } from '../calculator.ts';

const START = {
  quote:
    'The cake was gone in ten minutes, and three people asked who made it.',
  who: 'Priya S.',
  what: 'Birthday cake, March',
};
/** Longer than this, few people read it to the end. */
const LONG = 220;

const bare = (text: string) =>
  text
    .replace(/\s+/g, ' ')
    .replace(/^["“”'‘]+|["“”]+$/g, '')
    .trim();

/** The first words of it, up to the end of a sentence where there is one. */
function firstOf(quote: string): string {
  const [sentence] = /^.+?[.!?…](?=\s|$)/.exec(quote) ?? [quote];
  if (sentence.length <= 90) return sentence;
  return `${sentence.slice(0, 88).replace(/\s+\S*$/, '')}…`;
}

/** Kind words, tidy enough to show, and two messages to ask for them. */
export const testimonial: Calculator = {
  form: 'Kind words',
  preview: 'Your page with their words',
  name: 'Your name or your shop’s',
  currencies: false,
  sample: 'Ready to show',
  panel: { ground: '#CDEFE0', ink: '#0E2E22' },
  fields: [
    {
      id: 'quote',
      label: 'Their words',
      kind: 'long',
      longest: 600,
      wide: true,
      hint: 'From a message, an email or a review. Never your own.',
      start: START.quote,
    },
    {
      id: 'who',
      label: 'Who said it',
      kind: 'words',
      longest: 40,
      hint: 'As they’d like to be named.',
      start: START.who,
    },
    {
      id: 'what',
      label: 'What they bought',
      kind: 'words',
      longest: 50,
      start: START.what,
    },
  ],
  work({ text, chosen, name }) {
    const quote = bare(text('quote'));
    const [who, what] = [text('who'), text('what')];
    const sample = chosen('quote') === undefined;
    const signed = [who, what].filter(Boolean).join(', ');
    const whole = quote ? `“${quote}”${signed ? `\n${signed}` : ''}` : '';
    const hi = `Hi${who && !sample ? ` ${who.split(/\s+/)[0]}` : ''}!`;
    const thing = what && !sample ? 'the last thing you got from me' : 'it';
    const ask = `${hi} I hope you’re still happy with ${thing}. Would you write me two lines about it? What was the problem before, and what’s different now? It helps people who don’t know me yet.`;
    const may = `${hi} What you wrote made my day. May I show it on my page${name ? `, ${name},` : ''} with your first name? Tell me if you’d like a word changed, or no name at all.`;
    return {
      label: sample ? 'A sample' : 'Lead with this',
      words: true,
      big: quote ? `“${firstOf(quote)}”` : 'Paste what they said',
      under: quote
        ? signed || 'Add who said it'
        : 'One or two lines are enough',
      lists: [
        ...(quote
          ? [
              {
                title: 'To show',
                items: [
                  {
                    label: `“${quote}”`,
                    note: signed || undefined,
                    value: '',
                    copy: whole,
                  },
                ],
              },
            ]
          : []),
        {
          title: 'To send',
          items: [
            {
              label: ask,
              note: 'To ask for a few words',
              value: '',
              copy: ask,
            },
            {
              label: may,
              note: 'To ask if you may show them',
              value: '',
              copy: may,
            },
          ],
        },
      ],
      note:
        quote.length > LONG
          ? 'It’s long, so show the best part and leave the rest out. Cut whole sentences, and never change a word in the ones you keep.'
          : 'Ask before you put someone’s name on your page. Many people are glad to be asked.',
      copy: whole,
      copyLabel: 'Copy their words',
      advice: true,
      steps: [
        {
          title: 'Ask while they’re happy',
          how: 'The day after the party, not a month later. A thank-you message is the moment to ask.',
        },
        {
          title: 'Ask a question, not for praise',
          how: '“What was different after?” gets you a story. “Can you leave a review?” gets you “Great service”.',
        },
        {
          title: 'Keep the small, odd detail',
          how: '“Three people asked who made it” is believed. “Amazing quality” could be about anything.',
        },
        {
          title: 'Put it beside the price',
          how: 'That’s where people hesitate. At the bottom of the page nobody needs it any more.',
        },
      ],
      page: {
        group: 'food',
        person: 'cake-maker',
        layout: 'classic',
        sections: ['profile', 'note', 'links', 'form'],
        tagline: 'What people say, and how to order',
        made: {
          links: ['Prices and dates', 'See my work', 'Order one'],
          ...(quote
            ? {
                swap: {
                  note: {
                    type: 'testimonials',
                    props: {
                      items: [
                        {
                          quote,
                          name: who || 'A customer',
                          ...(what ? { detail: what } : {}),
                        },
                      ],
                    },
                  },
                },
              }
            : {}),
        },
      },
    };
  },
};
