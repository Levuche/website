const pic = (name: string) => `/gallery/${name}.jpg`;

export const PART = [
  {
    id: 'section-heading',
    name: 'Heading',
    group: 'words',
    sample: {
      title: 'Recipes',
      detail: 'Everything I cooked this month, newest first.',
    },
  },
  {
    id: 'text-block',
    name: 'Text',
    group: 'words',
    sample: {
      text: 'I write about **simple food** for busy weeks.\n\n- One-pan dinners\n- Bread without a mixer\n- Lunches that travel\n\nNew here? Start with the *Sunday dal*.',
    },
  },
  {
    id: 'quote-block',
    name: 'Quote',
    group: 'words',
    sample: {
      quote: 'Cook what you love, and share it while it’s warm.',
      name: 'My grandmother',
      detail: 'Who taught me everything',
    },
  },
  {
    id: 'testimonials',
    name: 'Testimonials',
    group: 'words',
    sample: {
      items: [
        {
          quote: 'The workshop was the best Saturday I’ve had in months.',
          name: 'Meera',
          detail: 'Bread workshop',
          rating: 5,
        },
        {
          quote: 'Every recipe works the first time. That never happens!',
          name: 'Jonas',
          detail: 'Kitchen club member',
          rating: 5,
        },
      ],
      columns: 2,
    },
  },
  {
    id: 'faq-list',
    name: 'Questions and answers',
    group: 'words',
    sample: {
      items: [
        {
          question: 'Do I need any special tools?',
          answer: 'No. A pot, a pan and a sharp knife are enough.',
        },
        {
          question: 'Are the recipes vegetarian?',
          answer: 'Most are, and each one says so at the top.',
        },
        {
          question: 'Can I cancel the club?',
          answer: 'Yes, any time, in one tap.',
        },
      ],
      defaultOpen: 1,
    },
  },
];
