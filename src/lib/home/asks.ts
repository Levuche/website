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
  /** What the assistant answers, once it's done. */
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
    says: 'Put the price up to $35.',
    answer: 'It’s $35 now.',
    does: [{ type: 'price', price: 35 }],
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
