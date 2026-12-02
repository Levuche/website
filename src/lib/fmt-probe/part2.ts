const pic = (name: string) => `/gallery/${name}.jpg`;

export const PART = [
  {
    id: 'booking-card',
    name: 'Booking',
    group: 'offers',
    sample: {
      title: 'A 30-minute recipe call',
      detail: 'Bring your questions, and I’ll help you plan a week of meals.',
      duration: '30 min',
      price: '$25',
      image: pic('sunrise'),
      href: 'https://example.com/book',
    },
  },
  {
    id: 'membership-card',
    name: 'Membership',
    group: 'offers',
    sample: {
      title: 'Kitchen club',
      price: '$6',
      period: 'a month',
      perks: [
        'A new recipe card every week',
        'Live cook-along once a month',
        'Ask me anything in the members’ chat',
      ],
      href: 'https://example.com/join',
      featured: true,
      featuredLabel: 'Most loved',
    },
  },
  {
    id: 'booking-embed',
    name: 'Booking page',
    group: 'offers',
    sample: {
      src: 'https://example.com/book',
      title: 'Book a cooking lesson',
      detail: 'Pick a time that suits you.',
      duration: '45 min',
    },
  },
  {
    id: 'calendar-embed',
    name: 'Calendar',
    group: 'offers',
    sample: {
      src: 'https://calendar.google.com/calendar/embed?src=c_8f1e2d3c4b5a%40group.calendar.google.com',
      title: 'Upcoming classes',
      detail: 'Every class I teach, in your time zone.',
    },
  },
  {
    id: 'ticket-embed',
    name: 'Tickets',
    group: 'offers',
    sample: {
      src: 'https://www.eventbrite.com/e/summer-workshop-tickets-123456789012',
      title: 'Summer bread workshop',
      detail: 'Saturday mornings in June.',
    },
  },
];
