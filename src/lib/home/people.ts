import type { DrawingName, SocialIcon } from '@/components/home/drawings';
import type { LayoutId } from './layouts.ts';

/*
 * The seven people the home page starts with (155 more are in niches/), the looks a visitor can try and what
 * they can say they want. Every name, product and price here is made up,
 * and the page says so. The six ready-made looks are the ones in the editor
 * (Levuche/ui, looks.ts): change them there first.
 */

/**
 * A drawing (components/home/drawings.ts) and which version of it, or a
 * niche and which of its own pictures (niche.ts).
 */
export type Picture = readonly [name: DrawingName | (string & {}), n?: number];

export type Theme = {
  background: string;
  surface: string;
  surface2: string;
  border: string;
  text: string;
  text2: string;
  accent: string;
  onAccent: string;
  headingFont: string;
  bodyFont: string;
  headingWeight?: number;
  nameSize?: string;
  /** Smaller big numbers, for a very wide typeface. 1 if none. */
  numbers?: number;
  nameCase?: string;
  radius?: string;
  buttonRadius?: string;
  pictureRadius?: string;
};

export type Cards = 'raised' | 'flat' | 'outline';

export type Person = {
  /** On a button: "Baker". */
  label: string;
  /** In the sentence: "I'm a baker". */
  sentence: string;
  /** Before their prices, where that isn't "$": "₹" on /india. */
  money?: string;
  /** The language of their words, where that isn't English. */
  language?: string;
  name: string;
  tagline: string;
  picture: Picture;
  socials: readonly SocialIcon[];
  cards: Cards;
  /** How their page is put together, unlike anyone else's here. */
  layout: LayoutId;
  /** What's on it, when that isn't what their layout starts with. */
  sections?: readonly SectionId[];
  theme: Theme;
  product: {
    title: string;
    body: string;
    price: number;
    button: string;
    picture: Picture;
    /**
     * What a buyer reads right after paying, where they don't get a file: the
     * gym's first month. The end of the sale story goes by it.
     */
    next?: string;
    onPicture?: string;
    onPictureColor?: string;
  };
  booking: {
    title: string;
    body: string;
    length: string;
    price: string;
    button: string;
  };
  links: readonly { title: string; body: string; picture: Picture }[];
  video: { title: string; picture: Picture };
  form: { title: string; body: string };
  faq: { question: string; answer: string };
  gallery: readonly Picture[];
};

/** The seven on the first screen. */
export type StarterId =
  'baker' | 'coach' | 'teacher' | 'music' | 'artist' | 'maker' | 'salon';
/** Any of the people a visitor can start from (everyone.ts). */
export type PersonId = StarterId | (string & {});

/** The ready-made looks the editor knows by name. */
export type EditorLook =
  'clean' | 'soft' | 'bold' | 'night' | 'paper' | 'terminal';
/** Their own, the visitor's own colors, or any look in looks.ts. */
export type LookId = 'own' | 'yours' | EditorLook | (string & {});

export type SectionId =
  | 'profile'
  | 'product'
  | 'tips'
  | 'links'
  | 'booking'
  | 'video'
  | 'form'
  | 'gallery'
  | 'map'
  | 'faq'
  | 'list'
  | 'shelf'
  | 'dates'
  | 'track'
  | 'stats'
  | 'steps'
  | 'compare'
  | 'note';

export type WantId = 'sell' | 'book' | 'show' | 'links' | 'grow';

export const PEOPLE: Record<StarterId, Person> = {
  baker: {
    label: 'Baker',
    sentence: 'a baker',
    name: 'Rise & Crumb',
    tagline: 'Slow bread from a small Portland kitchen.',
    picture: ['jar'],
    socials: ['ig', 'play', 'mail'],
    cards: 'raised',
    layout: 'menu',
    theme: {
      background: '#F9DC8F',
      surface: '#FFF5DC',
      surface2: '#F3CB66',
      border: '#E0B24C',
      text: '#33101F',
      text2: '#6B3F33',
      accent: '#5A1F3D',
      onAccent: '#fff',
      headingFont: 'var(--font-home-fraunces), Georgia, serif',
      bodyFont: 'var(--font-home-dm-sans), system-ui, sans-serif',
      nameSize: '40px',
    },
    product: {
      title: 'Sourdough, week one',
      body: 'A 40-page guide with a photo for every step.',
      price: 20,
      button: 'Get the guide',
      picture: ['loaf'],
      onPicture: 'Sourdough, week one',
    },
    booking: {
      title: 'Bake with me',
      body: 'Two hours on video, your oven.',
      length: '2 hours',
      price: '$60',
      button: 'Pick a Saturday',
    },
    links: [
      {
        title: 'Saturday loaf list',
        body: 'Order by Thursday',
        picture: ['loaf', 1],
      },
      {
        title: 'The flour I use',
        body: 'Three mills, no secrets',
        picture: ['dough'],
      },
    ],
    video: { title: 'Shaping a round loaf', picture: ['dough'] },
    form: { title: 'Bread letters', body: 'One recipe, every other Sunday.' },
    faq: {
      question: 'Do I need a mixer?',
      answer: 'No. A bowl, a towel and your hands.',
    },
    gallery: [['loaf', 2], ['dough']],
  },
  coach: {
    label: 'Coach',
    sentence: 'a personal trainer',
    name: 'Coach Dell',
    tagline: 'Get strong with a garage and 40 minutes.',
    picture: ['bell'],
    socials: ['ig', 'play', 'mail'],
    cards: 'flat',
    layout: 'plan',
    theme: {
      background: '#0E1A14',
      surface: '#1A2C22',
      surface2: '#24392D',
      border: '#2d4a3a',
      text: '#F1F7EE',
      text2: '#AFC4B4',
      accent: '#C8F04A',
      onAccent: '#0E1A14',
      headingFont: 'var(--font-home-anton), Impact, sans-serif',
      bodyFont: 'var(--font-home-dm-sans), system-ui, sans-serif',
      headingWeight: 400,
      nameSize: '46px',
      nameCase: 'uppercase',
      radius: '6px',
      buttonRadius: '6px',
      pictureRadius: '10px',
    },
    product: {
      title: '12-week garage plan',
      body: 'Three days a week. One bar, two plates.',
      price: 29,
      button: 'Start the plan',
      picture: ['plate'],
      onPicture: '12 weeks. One bar.',
      onPictureColor: '#0E1A14',
    },
    booking: {
      title: 'Form check',
      body: 'Send a video, talk it through live.',
      length: '30 min',
      price: '$45',
      button: 'Book a call',
    },
    links: [
      { title: 'Free warm-up', body: 'Six moves, no kit', picture: ['bell'] },
      {
        title: 'What is in my garage',
        body: 'The short list',
        picture: ['plate', 1],
      },
    ],
    video: { title: 'Fix your squat in 5 minutes', picture: ['bell'] },
    form: {
      title: 'Monday session',
      body: 'One workout, every Monday morning.',
    },
    faq: {
      question: 'I have never lifted. Is this for me?',
      answer: 'Yes. Week one starts with an empty bar.',
    },
    gallery: [['plate', 2], ['bell']],
  },
  teacher: {
    label: 'Teacher',
    sentence: 'a teacher',
    name: 'Room Twelve',
    tagline: 'Fractions, minus the tears. Grades 3 to 6.',
    picture: ['board'],
    socials: ['ig', 'play', 'mail'],
    cards: 'flat',
    layout: 'board',
    theme: {
      background: '#DCE7FF',
      surface: '#FFFFFF',
      surface2: '#BFD1FA',
      border: '#1B3FAB',
      text: '#10204F',
      text2: '#3D4E80',
      accent: '#C93A20',
      onAccent: '#fff',
      headingFont: 'var(--font-home-outfit), system-ui, sans-serif',
      bodyFont: 'var(--font-home-dm-sans), system-ui, sans-serif',
      headingWeight: 800,
      nameSize: '42px',
      radius: '18px',
    },
    product: {
      title: 'Fractions, week by week',
      body: '20 worksheets to print, with the answers.',
      price: 8,
      button: 'Get the worksheets',
      picture: ['sheetpaper'],
    },
    booking: {
      title: 'Help before the test',
      body: 'One topic, one student, on video.',
      length: '45 min',
      price: '$35',
      button: 'Pick a time',
    },
    links: [
      {
        title: 'Free: times table chart',
        body: 'One page to print',
        picture: ['board'],
      },
      {
        title: 'Supplies I really use',
        body: 'For a small classroom',
        picture: ['sheetpaper', 1],
      },
    ],
    video: { title: 'Long division, slowly', picture: ['board'] },
    form: {
      title: 'Sunday night note',
      body: 'One activity for the week ahead.',
    },
    faq: {
      question: 'Can my whole team use them?',
      answer: 'One copy per teacher, please.',
    },
    gallery: [['sheetpaper', 1], ['board']],
  },
  music: {
    label: 'Musician',
    sentence: 'a beat maker',
    name: 'Night Tram',
    tagline: 'Slow electronics for the last ride home.',
    picture: ['wave'],
    socials: ['note', 'ig', 'play'],
    cards: 'flat',
    layout: 'poster',
    theme: {
      background: '#160F38',
      surface: '#261B52',
      surface2: '#35286A',
      border: '#4b3b86',
      text: '#FFF3E0',
      text2: '#CBBEE8',
      accent: '#FF7A59',
      onAccent: '#1B0B22',
      headingFont: 'var(--font-home-syne), system-ui, sans-serif',
      bodyFont: 'var(--font-home-dm-sans), system-ui, sans-serif',
      headingWeight: 800,
      nameSize: '42px',
      numbers: 0.45,
      radius: '20px',
    },
    product: {
      title: 'Last Ride sample pack',
      body: '120 loops and one-shots. Yours to use.',
      price: 19,
      button: 'Get the pack',
      picture: ['tram'],
      onPicture: 'Last Ride',
    },
    booking: {
      title: 'Mix feedback',
      body: 'One track, honest notes.',
      length: '45 min',
      price: '$50',
      button: 'Send a track',
    },
    links: [
      { title: 'New single: Terminus', body: 'Out now', picture: ['tram', 1] },
      { title: 'Next show', body: 'Friday, doors at 9', picture: ['wave'] },
    ],
    video: { title: 'Live from an empty depot', picture: ['tram', 2] },
    form: {
      title: 'First to hear it',
      body: 'New music the day before it is out.',
    },
    faq: {
      question: 'Can I use the loops in a release?',
      answer: 'Yes, as part of your own track.',
    },
    gallery: [['wave'], ['tram', 3]],
  },
  artist: {
    label: 'Artist',
    sentence: 'a printmaker',
    name: 'Marlow Press',
    tagline: 'Prints and zines about ordinary birds.',
    picture: ['bird', 1],
    socials: ['ig', 'mail'],
    cards: 'outline',
    layout: 'wall',
    theme: {
      background: '#CFE3F1',
      surface: '#F3F9FD',
      surface2: '#B3D0E4',
      border: '#10283A',
      text: '#10283A',
      text2: '#38566B',
      accent: '#CF3419',
      onAccent: '#fff',
      headingFont: 'var(--font-home-instrument), Georgia, serif',
      bodyFont: 'var(--font-home-dm-sans), system-ui, sans-serif',
      headingWeight: 400,
      nameSize: '50px',
      radius: '4px',
      buttonRadius: '4px',
      pictureRadius: '4px',
    },
    product: {
      title: 'Backyard birds, to print',
      body: 'Eight prints as files. Print them anywhere.',
      price: 12,
      button: 'Get the prints',
      picture: ['bird'],
    },
    booking: {
      title: 'Draw your bird',
      body: 'A short call about a commission.',
      length: '20 min',
      price: 'Free',
      button: 'Pick a time',
    },
    links: [
      {
        title: 'The robin zine',
        body: '24 pages, folded by hand',
        picture: ['zine'],
      },
      {
        title: 'Where to see prints',
        body: 'Two shops and a cafe',
        picture: ['bird', 2],
      },
    ],
    video: { title: 'Cutting a linocut wren', picture: ['bird', 2] },
    form: { title: 'Studio post', body: 'New prints and the odd bird fact.' },
    faq: {
      question: 'Can I sell what I print?',
      answer: 'For your own wall only, please.',
    },
    gallery: [['zine'], ['bird', 1]],
  },
  maker: {
    label: 'Template maker',
    sentence: 'a spreadsheet maker',
    name: 'Plain Sheets',
    tagline: 'Spreadsheets for people who avoid them.',
    picture: ['coins'],
    socials: ['play', 'ig', 'mail'],
    cards: 'flat',
    layout: 'shop',
    theme: {
      background: '#FFFFFF',
      surface: '#EFEFEA',
      surface2: '#E2E2DB',
      border: '#111',
      text: '#111111',
      text2: '#4C4C48',
      accent: '#111111',
      onAccent: '#BDF26D',
      headingFont: 'var(--font-home-grotesk), system-ui, sans-serif',
      bodyFont: 'var(--font-home-grotesk), system-ui, sans-serif',
      nameSize: '40px',
      radius: '14px',
      buttonRadius: '10px',
      pictureRadius: '24px',
    },
    product: {
      title: 'The one-tab budget',
      body: 'Google Sheets. Fill in six boxes, done.',
      price: 15,
      button: 'Get the sheet',
      picture: ['sheet'],
    },
    booking: {
      title: 'Fix my sheet',
      body: 'Share your screen, I untangle it.',
      length: '30 min',
      price: '$40',
      button: 'Book it',
    },
    links: [
      {
        title: 'Free: rent splitter',
        body: 'Copy it and go',
        picture: ['sheet', 1],
      },
      { title: 'All templates', body: 'Nine so far', picture: ['coins'] },
    ],
    video: { title: 'Set it up in 3 minutes', picture: ['sheet', 2] },
    form: { title: 'New sheet alert', body: 'An email when a new one is out.' },
    faq: {
      question: 'Does it work in Excel?',
      answer: 'Yes, there is an Excel copy inside.',
    },
    gallery: [['coins'], ['sheet', 3]],
  },
  salon: {
    label: 'Salon',
    sentence: 'a curly hair stylist',
    name: 'Curl Room',
    tagline: 'Cuts for curls, by appointment, in Tucson.',
    picture: ['curls', 1],
    socials: ['ig', 'mail'],
    cards: 'flat',
    layout: 'visits',
    theme: {
      background: '#FFC9BD',
      surface: '#FFE9E3',
      surface2: '#F7A998',
      border: '#e58e83',
      text: '#3A0714',
      text2: '#6E2B36',
      accent: '#7A1230',
      onAccent: '#fff',
      headingFont: 'var(--font-home-dm-serif), Georgia, serif',
      bodyFont: 'var(--font-home-dm-sans), system-ui, sans-serif',
      headingWeight: 400,
      nameSize: '46px',
      radius: '22px',
    },
    product: {
      title: 'Wash day, made simple',
      body: 'The routine I give every client. PDF.',
      price: 9,
      button: 'Get the routine',
      picture: ['curls'],
    },
    booking: {
      title: 'Curl cut',
      body: 'Wash, cut and a lesson.',
      length: '90 min',
      price: '$95',
      button: 'Book a chair',
    },
    links: [
      { title: 'Prices', body: 'Everything on one list', picture: ['comb'] },
      { title: 'First visit?', body: 'What to bring', picture: ['curls', 2] },
    ],
    video: { title: 'Dry curls without frizz', picture: ['curls', 3] },
    form: { title: 'Waiting for a slot?', body: 'Get a note when one opens.' },
    faq: { question: 'Do you cut dry?', answer: 'Yes, always on dry curls.' },
    gallery: [['comb'], ['curls', 4]],
  },
};

export const PERSON_IDS = Object.keys(PEOPLE) as StarterId[];

export type Look = { label: string; cards: Cards; theme: Theme };

/** The looks in the editor. */
export const LOOKS: Record<EditorLook, Look> = {
  clean: {
    label: 'Clean',
    cards: 'outline',
    theme: {
      background: '#fff',
      surface: '#f8fafc',
      surface2: '#f1f5f9',
      border: '#e2e8f0',
      text: '#0f172a',
      text2: '#475569',
      accent: '#2563eb',
      onAccent: '#fff',
      headingFont: 'system-ui,sans-serif',
      bodyFont: 'system-ui,sans-serif',
      radius: '16px',
      buttonRadius: '99px',
    },
  },
  soft: {
    label: 'Soft',
    cards: 'raised',
    theme: {
      background: '#faf7ff',
      surface: '#fff',
      surface2: '#f1eafe',
      border: '#e4d8fb',
      text: '#2a1f3d',
      text2: '#5b4f70',
      accent: '#7c3aed',
      onAccent: '#fff',
      headingFont: "ui-rounded,'SF Pro Rounded',Nunito,system-ui,sans-serif",
      bodyFont: "ui-rounded,'SF Pro Rounded',Nunito,system-ui,sans-serif",
      radius: '28px',
      buttonRadius: '99px',
    },
  },
  bold: {
    label: 'Bold',
    cards: 'outline',
    theme: {
      background: '#fff',
      surface: '#fff1f2',
      surface2: '#ffe4e6',
      border: '#111',
      text: '#111',
      text2: '#3f3f46',
      accent: '#e11d48',
      onAccent: '#fff',
      headingFont: "'Arial Black',Impact,sans-serif",
      bodyFont: 'system-ui,sans-serif',
      headingWeight: 900,
      radius: '4px',
      buttonRadius: '4px',
    },
  },
  night: {
    label: 'Night',
    cards: 'flat',
    theme: {
      background: '#0b1020',
      surface: '#151b33',
      surface2: '#1f2747',
      border: '#2b3560',
      text: '#f5f7ff',
      text2: '#c3c9e6',
      accent: '#a78bfa',
      onAccent: '#140b2e',
      headingFont: 'system-ui,sans-serif',
      bodyFont: 'system-ui,sans-serif',
      radius: '16px',
      buttonRadius: '99px',
    },
  },
  paper: {
    label: 'Paper',
    cards: 'flat',
    theme: {
      background: '#fbf7ef',
      surface: '#f4ecdc',
      surface2: '#ebdfc7',
      border: '#ddcfb3',
      text: '#2b2118',
      text2: '#5c4d3c',
      accent: '#9a3412',
      onAccent: '#fff',
      headingFont: "'Iowan Old Style','Palatino Linotype',Georgia,serif",
      bodyFont: "'Iowan Old Style','Palatino Linotype',Georgia,serif",
      radius: '4px',
      buttonRadius: '4px',
    },
  },
  terminal: {
    label: 'Terminal',
    cards: 'outline',
    theme: {
      background: '#0a0f0a',
      surface: '#111a12',
      surface2: '#18261a',
      border: '#244a2a',
      text: '#e6f4e8',
      text2: '#a8c4ac',
      accent: '#22c55e',
      onAccent: '#04140a',
      headingFont: 'ui-monospace,monospace',
      bodyFont: 'ui-monospace,monospace',
      radius: '4px',
      buttonRadius: '4px',
    },
  },
};

export const LOOK_IDS = Object.keys(LOOKS) as EditorLook[];

/** "I want to …". layouts.ts says what each brings near the top. */
export const WANTS: Record<WantId, { sentence: string }> = {
  sell: { sentence: 'sell something' },
  book: { sentence: 'take bookings' },
  show: { sentence: 'show my work' },
  links: { sentence: 'share my links' },
  grow: { sentence: 'grow my email list' },
};

export const WANT_IDS = Object.keys(WANTS) as WantId[];

/** The sections a visitor can put on or take off, in the order shown. */
export const SWITCHES: { id: SectionId; label: string }[] = [
  { id: 'product', label: 'Something to sell' },
  { id: 'list', label: 'A price list' },
  { id: 'shelf', label: 'A shelf of things' },
  { id: 'links', label: 'Links' },
  { id: 'booking', label: 'Your booking link' },
  { id: 'dates', label: 'Dates' },
  { id: 'gallery', label: 'Pictures' },
  { id: 'video', label: 'A video' },
  { id: 'track', label: 'A song or podcast' },
  { id: 'compare', label: 'Before and after' },
  { id: 'steps', label: 'Steps' },
  { id: 'stats', label: 'Big numbers' },
  { id: 'note', label: 'A few lines' },
  { id: 'form', label: 'Email sign-up' },
  { id: 'tips', label: 'Tips' },
  { id: 'map', label: 'Where to find you' },
  { id: 'faq', label: 'Questions and answers' },
];

export const sectionLabel = (id: SectionId) =>
  SWITCHES.find((item) => item.id === id)?.label ?? 'Your name and picture';
