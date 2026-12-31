/*
 * Every word /start says itself. {name} in one is filled in by fill()
 * (../home/words.ts). Plain data: the server sends it to the browser. The
 * languages of India are in words-india.ts.
 */
export type StartWords = {
  /** Under the headline. */
  sub: string;
  step: string;
  skip: string;
  back: string;
  next: string;
  done: string;
  close: string;
  /** 1: what they do. */
  work: string;
  workOther: string;
  workType: string;
  workFor: string;
  workHint: string;
  working: string;
  /** 2: its name. */
  name: string;
  nameLabel: string;
  nameFirst: string;
  /** 3: prices, from a photo, a link or a line. */
  prices: string;
  pricesText: string;
  byPhoto: string;
  byLink: string;
  byLine: string;
  photo: string;
  photoText: string;
  photoPick: string;
  link: string;
  linkLabel: string;
  linkAdd: string;
  linkBad: string;
  linkOn: string;
  linkOnText: string;
  shotPick: string;
  site: string;
  siteText: string;
  siteYes: string;
  siteNo: string;
  line: string;
  lineLabel: string;
  lineHint: string;
  lineGo: string;
  readingPhoto: string;
  readingSite: string;
  readingLine: string;
  right: string;
  rightText: string;
  keep: string;
  undo: string;
  noPrices: string;
  noSite: string;
  busy: string;
  badPhoto: string;
  /** 4: their number. */
  number: string;
  numberLabel: string;
  numberHint: string;
  numberBad: string;
  reachTitle: string;
  reachEmpty: string;
  reachButton: string;
  /** The end. */
  ready: string;
  readyText: string;
  readyAll: string;
  online: string;
  private: string;
  colors: string;
  color: string;
  linkTitle: string;
  linkText: string;
  linkGo: string;
  /** Says yes to {terms} and {privacy}, which are links. */
  fine: string;
  terms: string;
  privacy: string;
  linkMaking: string;
  linkReady: string;
  linkReadyText: string;
  linkFailed: string;
  linkUpdate: string;
  linkUpdated: string;
  copy: string;
  copied: string;
  open: string;
  takeDown: string;
  taking: string;
  takenDown: string;
  onlineTitle: string;
  onlineText: string;
  onlinePays: string;
  onlinePhoto: string;
  onlineGo: string;
  opening: string;
  keepEditing: string;
  /** On the page itself. */
  addPhoto: string;
  page: string;
  typeItem: string;
  typePrice: string;
  /** For work with no page of its own. */
  ownName: string;
  ownList: string;
  ownItems: readonly [string, string, string];
};

export const START_WORDS: StartWords = {
  sub: 'Free to make. No sign-up. Pay only to put it online.',
  step: 'Question {n} of {of}',
  skip: 'Skip',
  back: 'Back',
  next: 'Next',
  done: 'Done',
  close: 'Close',
  work: 'What do you do?',
  workOther: 'Something else',
  workType: 'Type your work',
  workFor: 'Make my page',
  workHint: 'Plumber, tattoo artist, tutor',
  working: 'Getting your page…',
  name: 'What’s it called?',
  nameLabel: 'Your name or your business',
  nameFirst: 'Name it first, then it can go online.',
  prices: 'Got prices to copy from?',
  pricesText: 'We’ll fill in the page. You check it.',
  byPhoto: 'Photo of a menu or card',
  byLink: 'Instagram or website link',
  byLine: 'Type them in one go',
  photo: 'Add the photo',
  photoText:
    'A menu, a price list, a visiting card, your shop board or a screenshot of your Instagram page.',
  photoPick: 'Choose a photo',
  link: 'Paste your link',
  linkLabel: 'Your link',
  linkAdd: 'Add',
  linkBad: 'That doesn’t look like a link. Try instagram.com/yourname.',
  linkOn: '{site} is on your page',
  linkOnText:
    '{site} doesn’t let us read your page there. Add a screenshot of it and we’ll fill in the prices.',
  shotPick: 'Add a screenshot',
  site: 'Is {site} yours?',
  siteText: 'We’ll read it once and copy the name, prices and number.',
  siteYes: 'Yes, it’s mine',
  siteNo: 'No, only link to it',
  line: 'What do you sell, and for how much?',
  lineLabel: 'What you sell and the prices',
  lineHint: 'Haircut 55, color 150, blowout 45',
  lineGo: 'Fill my page',
  readingPhoto: 'Reading your photo…',
  readingSite: 'Reading {site}…',
  readingLine: 'Writing your page…',
  right: 'Did we get these right?',
  rightText: 'Tap any word or price on the page to fix it.',
  keep: 'Yes, keep them',
  undo: 'Undo',
  noPrices: 'We couldn’t find prices there. Type them here, it’s quick.',
  noSite: 'We couldn’t read that website. Type your prices here, it’s quick.',
  busy: 'Too many people are doing this right now. Type your prices here, it’s quick.',
  badPhoto: 'That file didn’t open. Pick a photo or a screenshot.',
  number: 'What number should people call?',
  numberLabel: 'Phone number',
  numberHint: '555 010 0142',
  numberBad: 'That number looks too short or too long.',
  reachTitle: 'Call me',
  reachEmpty: 'Your number goes here',
  reachButton: 'Call',
  ready: 'Your page is ready.',
  readyText: 'Dotted words are still examples. Tap them to change them.',
  readyAll: 'Tap any word on the page to change it.',
  online: 'Put it online',
  private: 'Private link',
  colors: 'Colors',
  color: 'Color {n}',
  linkTitle: 'Get a private link',
  linkText:
    'Open your page in any browser, or show a friend. Only people with the link can see it. It works for 30 days, and it’s free.',
  linkGo: 'Make my private link',
  fine: 'By pressing this you say you’re 18 or older and agree to the {terms} and {privacy}.',
  terms: 'terms',
  privacy: 'privacy policy',
  linkMaking: 'Making your link…',
  linkReady: 'Here’s your private link',
  linkReadyText: 'It works for 30 days.',
  linkFailed: 'The link didn’t work out. Check your connection and try again.',
  linkUpdate: 'Update it with my changes',
  linkUpdated: 'Your link shows the new page.',
  copy: 'Copy it',
  copied: 'Copied',
  open: 'Open it',
  takeDown: 'Take the link down',
  taking: 'Taking it down…',
  takenDown: 'The link is gone. Nobody can open it now.',
  onlineTitle: 'Put {name} online',
  onlineText:
    'The editor opens with this page as you left it. Check it there, then press Publish.',
  onlinePays:
    'You pay {price} once, when it goes online. You need an email for that, and nothing before it.',
  onlinePhoto:
    'Add your photo again there. It stays on this phone or computer.',
  onlineGo: 'Open the editor',
  opening: 'Opening the editor…',
  keepEditing: 'Keep editing here',
  addPhoto: 'Add your photo',
  page: 'Your page',
  typeItem: 'Item {n}',
  typePrice: 'Price {n}',
  ownName: 'Your business',
  ownList: 'What I do',
  ownItems: ['The first thing you do', 'The second thing', 'The third thing'],
};
