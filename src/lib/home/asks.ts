import type { Demo, DemoAction } from './demo.ts';
import { changeDemo } from './demo.ts';

/*
 * What a visitor can ask for in the sample chat on the home page. Each one
 * changes their page there, and each is something an AI assistant can do on
 * a real page (the agent tools, /agents/tools): never add one it can't.
 */
export type Ask = {
  id: string;
  says: string;
  /** What the assistant answers, once it's done; {price} is the new one. */
  answer: string;
  does: readonly DemoAction[];
};

export const ASKS: readonly Ask[] = [
  {
    id: 'dark',
    says: 'Make it dark.',
    answer: 'Done. It’s in the Night look now, with the same words.',
    does: [{ type: 'look', look: 'night' }],
  },
  {
    id: 'bookings',
    says: 'I take bookings too. Put them near the top.',
    answer: 'I added a booking section, second from the top.',
    does: [{ type: 'early', section: 'booking' }],
  },
  {
    id: 'price',
    // From what it costs now: a fixed price would put a dearer one down.
    says: 'Put the price up by $5.',
    answer: 'It’s ${price} now.',
    does: [{ type: 'raise', by: 5 }],
  },
  {
    id: 'shop',
    says: 'Set it out like a shop.',
    answer: 'Your main product is in the window, and the rest is under it.',
    does: [{ type: 'layout', layout: 'shop' }],
  },
  {
    id: 'letters',
    says: 'Ask people for their email.',
    answer: 'There’s a sign-up near the top now.',
    does: [{ type: 'early', section: 'form' }],
  },
];

export const askFor = (demo: Demo, ask: Ask) =>
  ask.does.reduce(changeDemo, demo);

/** The answer to `ask` about the page as it was `before` it. */
export const answerTo = (before: Demo, ask: Ask) =>
  ask.answer.replace('{price}', String(askFor(before, ask).price));
