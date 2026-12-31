import type { Picture, StarterId } from './people.ts';

/*
 * What the seven made-up people put in the sections only some layouts use:
 * a price list, a shelf, dates, a song, numbers, steps, before and after, a
 * few lines of their own and opening hours. The numbers describe what they
 * offer, never how many people follow or bought, and all of it is made up.
 */

export type More = {
  /** Three or four things with their prices: a list, or a shelf of pictures. */
  goods: {
    title: string;
    button?: string;
    /** Only a list: no row leads anywhere. */
    still?: true;
    items: readonly {
      title: string;
      text: string;
      price: string;
      picture: Picture;
    }[];
  };
  dates: readonly { day: string; month: string; title: string; text: string }[];
  track: { title: string; text: string; picture: Picture };
  stats: readonly { value: string; label: string }[];
  steps: {
    title: string;
    items: readonly { when: string; title: string }[];
  };
  compare: { before: Picture; after: Picture; text: string };
  note: string;
  place: {
    title: string;
    text: string;
    hours: readonly { days: string; time: string }[];
  };
};

export const MORE: Record<StarterId, More> = {
  baker: {
    goods: {
      title: 'This Saturday',
      items: [
        {
          title: 'Country loaf',
          text: 'Rye and wheat',
          price: '$9',
          picture: ['loaf', 1],
        },
        {
          title: 'Seeded rolls',
          text: 'Bag of six',
          price: '$7',
          picture: ['dough'],
        },
        {
          title: 'Olive focaccia',
          text: 'Half a tray',
          price: '$12',
          picture: ['loaf', 2],
        },
        {
          title: 'Starter in a jar',
          text: 'Alive and fed',
          price: '$6',
          picture: ['jar'],
        },
      ],
    },
    dates: [
      {
        day: '9',
        month: 'Jan',
        title: 'Shaping class',
        text: 'My kitchen, 10 AM',
      },
      {
        day: '16',
        month: 'Jan',
        title: 'Rye day',
        text: 'Saturday market',
      },
      { day: '30', month: 'Jan', title: 'Pizza dough', text: 'On video, 6 PM' },
    ],
    track: {
      title: 'What a good crust sounds like',
      text: '40 seconds',
      picture: ['loaf'],
    },
    stats: [
      { value: '3', label: 'local mills' },
      { value: '36 h', label: 'per loaf' },
      { value: '4', label: 'things in it' },
    ],
    steps: {
      title: 'How it goes',
      items: [
        { when: 'Thu', title: 'Order by noon' },
        { when: 'Fri', title: 'I mix and shape' },
        { when: 'Sat', title: 'Warm at the market' },
      ],
    },
    compare: {
      before: ['dough'],
      after: ['loaf'],
      text: 'Friday night, Saturday morning',
    },
    note: 'I bake forty loaves a week in a kitchen the size of a van. When they’re gone, they’re gone.',
    place: {
      title: 'Saturday market',
      text: 'The stall by the fountain',
      hours: [{ days: 'Saturday', time: '8 AM to noon' }],
    },
  },
  coach: {
    goods: {
      title: 'Train with me',
      items: [
        {
          title: 'Garage plan',
          text: '12 weeks',
          price: '$29',
          picture: ['plate'],
        },
        {
          title: 'Hotel room plan',
          text: 'No kit, 4 weeks',
          price: '$15',
          picture: ['bell'],
        },
        {
          title: 'Form check',
          text: '30 min on video',
          price: '$45',
          picture: ['plate', 1],
        },
        {
          title: 'Warm-up cards',
          text: '12 to print',
          price: '$6',
          picture: ['plate', 2],
        },
      ],
    },
    dates: [
      { day: '4', month: 'Jan', title: 'Week one starts', text: 'Together' },
      { day: '18', month: 'Jan', title: 'Live Q&A', text: 'On video, 7 PM' },
      { day: '1', month: 'Feb', title: 'Test day', text: 'Your garage' },
    ],
    track: {
      title: 'The warm-up, talked through',
      text: '8 minutes',
      picture: ['bell'],
    },
    stats: [
      { value: '12', label: 'weeks' },
      { value: '3', label: 'days a week' },
      { value: '40', label: 'minutes' },
    ],
    steps: {
      title: 'What you do',
      items: [
        { when: 'Weeks 1 to 4', title: 'Learn five lifts' },
        { when: 'Weeks 5 to 8', title: 'Add weight slowly' },
        { when: 'Weeks 9 to 12', title: 'Go heavy, then test' },
      ],
    },
    compare: {
      before: ['plate', 2],
      after: ['plate', 1],
      text: 'Week 1, week 12',
    },
    note: 'You don’t need a gym. You need a bar, a plan and somewhere to put it down.',
    place: {
      title: 'The garage',
      text: 'Bring water and flat shoes',
      hours: [
        { days: 'Mon to Fri', time: '6 to 9 AM' },
        { days: 'Saturday', time: '8 to 11 AM' },
      ],
    },
  },
  teacher: {
    goods: {
      title: 'To print',
      items: [
        {
          title: 'Fractions pack',
          text: '20 sheets',
          price: '$8',
          picture: ['sheetpaper'],
        },
        {
          title: 'Division, slowly',
          text: '12 sheets',
          price: '$6',
          picture: ['sheetpaper', 1],
        },
        {
          title: 'Wall charts',
          text: 'Set of four',
          price: '$5',
          picture: ['board'],
        },
        {
          title: 'Times tables',
          text: 'One page to print',
          price: 'Free',
          picture: ['board'],
        },
      ],
    },
    dates: [
      { day: '12', month: 'Jan', title: 'Homework help', text: 'Live, 4 PM' },
      { day: '19', month: 'Jan', title: 'For parents', text: 'Live, 7 PM' },
      { day: '26', month: 'Jan', title: 'Test week', text: 'Live, 4 PM' },
    ],
    track: {
      title: 'Times tables you can hum',
      text: '2 minutes',
      picture: ['board'],
    },
    stats: [
      { value: '20', label: 'worksheets' },
      { value: '4', label: 'grades' },
      { value: '1', label: 'page a day' },
    ],
    steps: {
      title: 'A week with it',
      items: [
        { when: 'Mon', title: 'Cut the pizza' },
        { when: 'Wed', title: 'Halves and quarters' },
        { when: 'Fri', title: 'A quiz with no grade' },
      ],
    },
    compare: {
      before: ['sheetpaper', 1],
      after: ['sheetpaper'],
      text: 'Monday, Friday',
    },
    note: 'Every sheet here has been in front of a real class first. If it made someone cry, I rewrote it.',
    place: {
      title: 'Room Twelve',
      text: 'Second floor, by the library',
      hours: [{ days: 'Mon to Thu', time: '3 to 4 PM' }],
    },
  },
  music: {
    goods: {
      title: 'Music and merch',
      items: [
        {
          title: 'Last Ride pack',
          text: '120 sounds',
          price: '$19',
          picture: ['tram'],
        },
        {
          title: 'Terminus, the single',
          text: 'Download',
          price: '$3',
          picture: ['tram', 1],
        },
        {
          title: 'Night map poster',
          text: 'To print',
          price: '$8',
          picture: ['wave'],
        },
        {
          title: 'Depot, live',
          text: 'Eight songs, one take',
          price: '$7',
          picture: ['tram', 2],
        },
      ],
    },
    dates: [
      { day: '15', month: 'Jan', title: 'The Depot', text: 'Chicago, 9 PM' },
      { day: '22', month: 'Jan', title: 'Low Room', text: 'Detroit, 10 PM' },
      { day: '6', month: 'Feb', title: 'Night Bus', text: 'Cleveland, 9 PM' },
    ],
    track: { title: 'Terminus', text: 'New single', picture: ['tram', 1] },
    stats: [
      { value: '120', label: 'sounds' },
      { value: '88', label: 'BPM' },
      { value: '2 GB', label: 'to download' },
    ],
    steps: {
      title: 'One song, one night',
      items: [
        { when: '11 PM', title: 'Record the last tram' },
        { when: '1 AM', title: 'Cut it into drums' },
        { when: '4 AM', title: 'Send it to you' },
      ],
    },
    compare: {
      before: ['tram', 2],
      after: ['tram', 3],
      text: 'The first stop, the last stop',
    },
    note: 'Everything here was recorded between midnight and five, on trams, in depots and once in a lift.',
    place: {
      title: 'The Depot',
      text: 'Doors on the canal side',
      hours: [{ days: 'Friday', time: '9 PM till late' }],
    },
  },
  artist: {
    goods: {
      title: 'Prints',
      items: [
        {
          title: 'Backyard birds',
          text: 'Set of eight',
          price: '$12',
          picture: ['bird'],
        },
        {
          title: 'The robin zine',
          text: '24 pages',
          price: '$7',
          picture: ['zine'],
        },
        {
          title: 'Wren, alone',
          text: 'One print',
          price: '$4',
          picture: ['bird', 2],
        },
        {
          title: 'Finch on a wire',
          text: 'One print',
          price: '$4',
          picture: ['bird', 1],
        },
      ],
    },
    dates: [
      { day: '10', month: 'Jan', title: 'Zine fair', text: 'Table 14' },
      { day: '24', month: 'Jan', title: 'Linocut class', text: '10 AM' },
      { day: '7', month: 'Feb', title: 'Open studio', text: 'All day' },
    ],
    track: { title: 'Dawn, by the window', text: '3 min', picture: ['bird'] },
    stats: [
      { value: '8', label: 'birds' },
      { value: '1', label: 'knife' },
      { value: 'A4', label: 'to print' },
    ],
    steps: {
      title: 'How a print is made',
      items: [
        { when: 'First', title: 'Watch the bird' },
        { when: 'Then', title: 'Cut the block' },
        { when: 'Last', title: 'Ink it and press' },
      ],
    },
    compare: {
      before: ['bird', 2],
      after: ['bird', 1],
      text: 'The block, the print',
    },
    note: 'I draw birds nobody travels to see. Sparrows, pigeons, the wren behind the bins.',
    place: {
      title: 'The studio',
      text: 'Up the back stairs',
      hours: [{ days: 'First Saturday', time: '11 AM to 4 PM' }],
    },
  },
  maker: {
    goods: {
      title: 'All sheets',
      items: [
        {
          title: 'Rent splitter',
          text: 'For housemates',
          price: 'Free',
          picture: ['sheet', 1],
        },
        {
          title: 'Trip budget',
          text: 'One tab',
          price: '$6',
          picture: ['coins'],
        },
        {
          title: 'Wedding list',
          text: 'Guests and costs',
          price: '$12',
          picture: ['sheet', 2],
        },
        {
          title: 'Invoice log',
          text: 'For freelancers',
          price: '$9',
          picture: ['sheet', 3],
        },
      ],
    },
    dates: [
      { day: '5', month: 'Jan', title: 'New year setup', text: 'Live, noon' },
      { day: '20', month: 'Jan', title: 'Tax sheet out', text: 'Noon' },
      { day: '3', month: 'Feb', title: 'Ask me anything', text: 'Live, noon' },
    ],
    track: {
      title: 'Budgets, out loud',
      text: '6 minutes',
      picture: ['coins'],
    },
    stats: [
      { value: '6', label: 'boxes to fill' },
      { value: '1', label: 'tab' },
      { value: '0', label: 'formulas' },
    ],
    steps: {
      title: 'Three minutes',
      items: [
        { when: '1', title: 'Make a copy' },
        { when: '2', title: 'Fill in six boxes' },
        { when: '3', title: 'See what’s left' },
      ],
    },
    compare: {
      before: ['sheet', 3],
      after: ['sheet'],
      text: 'Eleven tabs, one tab',
    },
    note: 'I make sheets for people who close the window when they see a formula.',
    place: {
      title: 'Online only',
      text: 'I answer within a day',
      hours: [{ days: 'Mon to Fri', time: '9 AM to 5 PM' }],
    },
  },
  salon: {
    goods: {
      title: 'Book a chair',
      button: 'Book',
      items: [
        {
          title: 'Curl cut',
          text: '90 min',
          price: '$95',
          picture: ['curls'],
        },
        {
          title: 'Wash and style',
          text: '45 min',
          price: '$50',
          picture: ['comb'],
        },
        {
          title: 'First visit talk',
          text: '15 min',
          price: 'Free',
          picture: ['curls', 1],
        },
        {
          title: 'Bang trim',
          text: '15 min',
          price: '$20',
          picture: ['curls', 4],
        },
      ],
    },
    dates: [
      { day: '11', month: 'Jan', title: 'Curl class', text: '5 PM' },
      { day: '25', month: 'Jan', title: 'Late opening', text: 'Till 9 PM' },
      { day: '8', month: 'Feb', title: 'Kids’ day', text: 'From 9 AM' },
    ],
    track: {
      title: 'Wash day, step by step',
      text: '9 minutes',
      picture: ['comb'],
    },
    stats: [
      { value: '1', label: 'chair' },
      { value: '90', label: 'minutes' },
      { value: '0', label: 'rushed cuts' },
    ],
    steps: {
      title: 'Your visit',
      items: [
        { when: 'First', title: 'We talk, dry' },
        { when: 'Then', title: 'Wash, cut, shape' },
        { when: 'Last', title: 'You learn to do it' },
      ],
    },
    compare: {
      before: ['curls', 2],
      after: ['curls', 1],
      text: 'Before, after',
    },
    note: 'One chair, one person at a time. Bring a picture of a bad cut too. It helps.',
    place: {
      title: 'Curl Room, Tucson',
      text: 'Ring the bell at the green door',
      hours: [
        { days: 'Tue to Fri', time: '10 AM to 6 PM' },
        { days: 'Saturday', time: '9 AM to 2 PM' },
      ],
    },
  },
};
