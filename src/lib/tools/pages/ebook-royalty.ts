import type { ToolPage } from './types.ts';

export const ebookRoyaltyPage: ToolPage = {
  slug: 'ebook-royalty-calculator',
  group: 'fees',
  name: 'Ebook royalty calculator',
  line: 'What Kindle pays you, and your own page.',
  sample: 'A $6.99 ebook',
  art: {
    things: 'open book+piggy bank',
    scene: 'color',
    paint: {
      bg: '#C9D6E8',
      surface: '#FFFFFF',
      text: '#1D3557',
      accent: '#A23B2A',
    },
  },
  title: 'KDP royalty calculator for Kindle ebooks',
  description:
    'Type your ebook’s price and file size and see what Amazon pays you at 70% and 35%, the delivery cost, and what the same book leaves you on your own page.',
  lead: 'Type the price and the size of your file. You see what Amazon pays for each Kindle book, and what’s left if the same reader buys it from you.',
  how: {
    title: 'How Amazon works it out',
    text: 'Between $2.99 and $12.99 you can choose 70% of the price, less 15 cents for each megabyte. At any other price it’s 35%, with nothing taken for delivery. That’s from Amazon’s own help pages, read in October 2026.',
  },
  guide: {
    before: 'Amazon brings readers you don’t know. For the ones you do,',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'is worth a read.',
  },
  tips: {
    title: 'A price for a book',
    items: [
      {
        title: 'Stay inside the 70%',
        text: 'At $13.99 you’d earn less than at $12.99. The tool shows it: try both.',
      },
      {
        title: 'Make the file small',
        text: 'Photos are heavy. At 10 MB you give away $1.50 for each copy.',
      },
      {
        title: 'Do both',
        text: 'Kindle for strangers, your own page for people from your newsletter. Look first if you’ve joined KDP Select, because that means the ebook is sold only at Amazon.',
      },
    ],
  },
  examples: {
    title: 'See pages that sell a book',
    text: 'Two example pages built with Levuche. The cover, the first pages and one button.',
    pages: ['writers/lantern-letters', 'coaching/write-your-book'],
    all: {
      href: '/examples/writers',
      label: 'See all writing and podcast pages',
    },
  },
  questions: {
    title: 'Questions about ebook royalties',
    items: [
      {
        question: 'Which countries pay 70%?',
        answer:
          'Amazon has a list. The United States, Canada, the United Kingdom, most of Europe, Australia and New Zealand are on it. For Japan, India, Brazil and Mexico the book has to be in KDP Select.',
      },
      {
        question: 'What changed in 2026?',
        answer:
          'Since July 7, 2026 the 70% goes up to $12.99. Before that it ended at $9.99. Many calculators still have the old number.',
      },
      {
        question: 'Are paperbacks the same?',
        answer:
          'No. There the printing is taken off first, and the share is another one. This tool is for ebooks.',
      },
      {
        question: 'Can I sell the same ebook on my page?',
        answer:
          'Yes, unless you’ve joined KDP Select, which asks for the digital book to be only on Amazon for 90 days at a time.',
      },
    ],
  },
  related: [
    'digital-product-price-finder',
    'selling-fees-compared',
    'course-price-calculator',
    'newsletter-income-calculator',
  ],
};
