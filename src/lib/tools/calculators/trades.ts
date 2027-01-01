import type { GroupId } from '../../home/niches/index.ts';

/** The kinds of work several of the word tools ask for, and whose page fits. */
export const WORK = {
  baker: { label: 'Bakery and cakes', group: 'food', person: 'cake-maker' },
  cook: { label: 'Cafe or home kitchen', group: 'local', person: 'cafe' },
  beauty: {
    label: 'Hair, nails and beauty',
    group: 'beauty',
    person: 'hair-stylist',
  },
  fitness: { label: 'Fitness and yoga', group: 'fitness', person: 'yoga' },
  maker: { label: 'Handmade things', group: 'crafts', person: 'crochet' },
  teach: {
    label: 'Lessons and coaching',
    group: 'learning',
    person: 'math-tutor',
  },
  photo: { label: 'Photos and video', group: 'art', person: 'photographer' },
  repair: {
    label: 'Repairs, cleaning, garden',
    group: 'local',
    person: 'house-cleaner',
  },
} as const satisfies Record<
  string,
  { label: string; group: GroupId; person: string }
>;
export type WorkId = keyof typeof WORK;

export const workOf = (id: string): WorkId =>
  Object.hasOwn(WORK, id) ? (id as WorkId) : 'baker';
export const WORK_OPTIONS = Object.entries(WORK).map(
  ([id, { label }]) => [id, label] as const
);
