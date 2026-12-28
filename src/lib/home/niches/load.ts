import { isKnown, meet } from '../everyone.ts';
import type { Niche } from '../niche.ts';
import type { GroupId } from './index.ts';

/** Each group's pages, fetched when someone in it is picked. */
const PAGES: Record<GroupId, () => Promise<readonly Niche[]>> = {
  money: () => import('./money.ts').then((m) => m.money),
  online: () => import('./online.ts').then((m) => m.online),
  learning: () => import('./learning.ts').then((m) => m.learning),
  fitness: () => import('./fitness.ts').then((m) => m.fitness),
  food: () => import('./food.ts').then((m) => m.food),
  beauty: () => import('./beauty.ts').then((m) => m.beauty),
  crafts: () => import('./crafts.ts').then((m) => m.crafts),
  art: () => import('./art.ts').then((m) => m.art),
  music: () => import('./music.ts').then((m) => m.music),
  shows: () => import('./shows.ts').then((m) => m.shows),
  family: () => import('./family.ts').then((m) => m.family),
  travel: () => import('./travel.ts').then((m) => m.travel),
  local: () => import('./local.ts').then((m) => m.local),
};

/** Makes sure `id`'s page is here, with the rest of its group. */
export async function fetchPage(group: GroupId, id: string) {
  if (isKnown(id)) return;
  const [niches, { made }] = await Promise.all([
    PAGES[group](),
    import('../niche.ts'),
  ]);
  meet(niches.map(made));
}

/** Every group's file, one after another, before anyone has picked. */
export async function fetchAhead() {
  // The type is not in TypeScript yet, and only some browsers say.
  const { connection } = navigator as { connection?: { saveData?: boolean } };
  if (connection?.saveData) return;
  for (const page of Object.values(PAGES)) await page().catch(() => {});
}

/** Every niche there is: for tests and the pictures each build saves. */
export const everyNiche = async (): Promise<readonly Niche[]> =>
  (await Promise.all(Object.values(PAGES).map((page) => page()))).flat();
