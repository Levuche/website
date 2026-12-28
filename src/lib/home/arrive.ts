import type { DemoAction } from './demo.ts';
import { LAYOUTS, type LayoutId } from './layouts.ts';
import { GROUPS } from './niches/index.ts';
import { fetchPage } from './niches/load.ts';

/*
 * An ad for barbers opens the home page on the barber's page:
 * levuche.com/?for=barber, with &layout=menu for one of the layouts. Only ads
 * use it. The page never links to such an address, its canonical stays "/",
 * and a name nobody here has changes nothing. Loaded only when the address
 * has `for` in it (home-demo.tsx).
 */
export async function arrive(search: string): Promise<DemoAction[]> {
  const asked = new URLSearchParams(search);
  const id = asked.get('for') ?? '';
  const group = GROUPS.find(({ people }) => people.some((p) => p.id === id));
  if (!group) return [];
  await fetchPage(group.id, id);
  const actions: DemoAction[] = [{ type: 'person', person: id }];
  const layout = asked.get('layout') ?? '';
  if (Object.hasOwn(LAYOUTS, layout))
    actions.push({ type: 'layout', layout: layout as LayoutId });
  return actions;
}
