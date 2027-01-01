import { starts, type Calculator } from '../calculator.ts';
import { writeNumber } from '../money.ts';
import { shortAddress, webAddress } from '../web-address.ts';
import { bare } from '../words.ts';

/** Answers to the messages a seller gets each day, kind and short. */
export const dmReplies: Calculator = {
  form: 'What you sell',
  preview: 'The page they lead to',
  name: 'Your name',
  currencies: true,
  sample: '7 answers',
  panel: { ground: '#FFCFA8', ink: '#3A1A0B' },
  fields: [
    {
      id: 'thing',
      label: 'What they ask about',
      kind: 'words',
      longest: 40,
      wide: true,
      start: 'the blue blanket',
    },
    {
      id: 'price',
      label: 'Its price',
      kind: 'money',
      start: starts('85', '2200'),
    },
    {
      id: 'days',
      label: 'It takes',
      kind: 'number',
      unit: 'days',
      start: '10',
    },
    {
      id: 'link',
      label: 'Where they can buy it',
      kind: 'words',
      keys: 'url',
      longest: 100,
      wide: true,
      hint: 'Your page, or leave it empty.',
      start: '',
    },
  ],
  work({ text, number, money, name }) {
    const thing = bare(text('thing')) || 'it';
    const price = number('price') ? money(number('price')) : '';
    const days = Math.floor(number('days'));
    const address = webAddress(text('link'));
    const link = address ? shortAddress(address) : '';
    const wait = days
      ? `${writeNumber(days)} ${days === 1 ? 'day' : 'days'}`
      : '';
    const go = link
      ? `You can get it here: ${link}`
      : 'Tell me your town and I’ll send you a link to pay.';
    const Thing = thing.charAt(0).toUpperCase() + thing.slice(1);
    const answers: [string, string][] = [
      [
        'How do I buy?',
        `Hi! So glad you like ${thing}. ${go}${link ? ' Pick your color, pay, and it’s yours.' : ''}`,
      ],
      [
        'How much is it?',
        price
          ? `Hi! ${Thing} is ${price}${wait ? ` and takes about ${wait}` : ''}. ${go}`
          : `Hi! The price depends on the size. Which one were you thinking of?`,
      ],
      [
        'Is it still there?',
        `Hi! Let me look. Yes, I have ${thing}. Shall I keep it for you until tomorrow evening?`,
      ],
      [
        'Can you send it?',
        `Hi! Yes. Which country are you in? Then I can tell you what sending costs before you decide.`,
      ],
      [
        'Can I have it for less?',
        price
          ? `Hi! I can’t go under ${price}, because it’s all made by hand. I do have smaller things, if you’d like to see them.`
          : 'Hi! I can’t lower the price, because it’s all made by hand. I do have smaller things, if you’d like to see them.',
      ],
      [
        'When does it arrive?',
        wait
          ? `Hi! It takes about ${wait} from today. I’ll send you a message on the day it leaves.`
          : 'Hi! It leaves tomorrow. I’ll send you a message with the number to follow it.',
      ],
      [
        'And then silence',
        `Hi! Only checking: do you still want ${thing}? If not, that’s fine, and I’ll let the next person have it.`,
      ],
    ];
    return {
      label: 'When someone asks “how do I buy?”',
      words: true,
      big: answers[0][1],
      under: 'And six more below',
      lists: [
        {
          title: 'Seven answers',
          items: answers.map(([ask, answer]) => ({
            label: answer,
            note: ask,
            value: '',
            copy: answer,
          })),
        },
      ],
      note: `Save the ones you use as quick replies in your app, and change a word each time${name ? '' : ', starting with their name'}. People can tell when nobody read their message.`,
      copy: answers.map(([ask, answer]) => `${ask}\n${answer}`).join('\n\n'),
      copyLabel: 'Copy all seven',
      advice: true,
      steps: [
        {
          title: 'Answer the question first',
          how: 'If they ask what it costs, the number is in the first sentence. “Check my page” alone feels like a closed door.',
        },
        {
          title: 'One link, one step',
          how: 'The next thing to do is a press away. If they have to write three more messages, half of them stop.',
        },
        {
          title: 'Ask once more, then let go',
          how: 'One kind reminder brings many sales. The second one brings none.',
        },
        {
          title: 'Then put it on your page',
          how: 'What you’ve answered five times this week belongs there, where people see it before they ask.',
        },
      ],
      page: {
        group: 'crafts',
        person: 'crochet',
        layout: 'classic',
        sections: ['profile', 'product', 'gallery', 'form'],
        tagline: 'All of it, with prices',
        title: Thing === 'It' ? 'What everyone asks about' : Thing,
        body: wait ? `Made for you in about ${wait}.` : 'Ready to send.',
        made: { price: price || money(85), button: 'Get it' },
      },
    };
  },
};
