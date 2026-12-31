import { priceGuide, type ToolPage } from './types.ts';

export const priceListPage: ToolPage = {
  slug: 'price-list-maker',
  group: 'prices',
  name: 'Price list maker',
  line: 'One list to print, send and put on a page.',
  sample: 'A salon’s list',
  art: {
    things: 'checklist+price tag',
    scene: 'still',
    paint: {
      bg: '#FFC9BD',
      surface: '#FFE9E3',
      text: '#3A0714',
      accent: '#7A1230',
    },
  },
  title: 'Price list maker: free, to print or share',
  description:
    'Type what you do and what it costs, then print the list, copy it for WhatsApp or keep it as a page. Free, with no account.',
  lead: 'Type what you do and what it costs once. Then print it, send it in a chat, or keep it on a page you can change any time.',
  how: {
    title: 'What makes a list easy to read',
    text: 'People look for one line, read its price and decide. These four things help them find it.',
  },
  guide: priceGuide('A list only helps if people find it before they ask.'),
  tips: {
    title: 'Before you send your list',
    items: [
      {
        title: 'Name things the way customers do',
        text: 'People ask for “a trim”, not “precision dry sectioning”. Use the words you hear at the door, and put the trade name in the note if you want it there.',
      },
      {
        title: 'Say when prices changed',
        text: 'An old photo of your prices can go around for years. Keep one page with today’s list, and send its address in place of a picture.',
      },
      {
        title: 'Keep extras under the main thing',
        text: 'Put nail art right after the manicure and toner right after color. Then nobody is surprised at the till.',
      },
    ],
  },
  examples: {
    title: 'See it on a real-looking page',
    text: 'Two example pages built with Levuche. Every service has its price beside it, and a way to book under it.',
    pages: ['local/mehendi-corner-salon', 'beauty/nail-theory'],
    all: { href: '/examples/beauty', label: 'See all beauty pages' },
  },
  questions: {
    title: 'Questions about price lists',
    items: [
      {
        question: 'Can I print it?',
        answer:
          'Yes. Press Print, and your browser prints the list alone, in black on white. Pick “Save as PDF” there if you want a file to send.',
      },
      {
        question: 'What if my price depends on the job?',
        answer:
          'Tick “From” and type the lowest price you’d do it for. Say in the note what makes it go up. If there’s no sensible lowest price, type “Ask me”.',
      },
      {
        question: 'Will bold show on WhatsApp?',
        answer:
          'Yes. The copy puts a star on each side of your name, and WhatsApp shows that as bold. In another app you’ll see the stars, so take them out there.',
      },
      {
        question: 'Does Levuche keep my list?',
        answer:
          'No. It stays in your browser, and it’s gone when you close the tab. It’s saved only if you keep the page.',
      },
    ],
  },
  related: [
    'whatsapp-link-maker',
    'cake-price-calculator',
    'media-kit-maker',
    'link-in-bio-page-maker',
  ],
};
