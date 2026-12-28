import { MORE, type More } from './more.ts';
import { PEOPLE, type Person, type Picture, type StarterId } from './people.ts';

/*
 * Everyone a visitor can start from. The seven on the first screen are here
 * from the start (people.ts, more.ts); the others join when a visitor looks
 * for what they do (niches/index.ts), so they never slow the page down.
 */

export type Known = {
  person: Person;
  more: More;
  /** One of their own pictures, as SVG, and what it shows. */
  draw?: (picture: number) => string;
  shows?: (picture: number) => string;
};

const others = new Map<string, Known>();

/** Adds people who weren't on the page yet. */
export function meet(people: Iterable<readonly [id: string, Known]>) {
  for (const [id, known] of people) others.set(id, known);
}

export const isKnown = (id: string) =>
  Object.hasOwn(PEOPLE, id) || others.has(id);

function known(id: string): Known {
  if (Object.hasOwn(PEOPLE, id))
    return { person: PEOPLE[id as StarterId], more: MORE[id as StarterId] };
  const found = others.get(id);
  if (!found) throw new Error(`Nobody called ${id} is on the page yet`);
  return found;
}

export const personOf = (id: string): Person => known(id).person;
export const moreOf = (id: string): More => known(id).more;

/** Whether a picture is one of a niche's own. */
export const isOwn = ([name]: Picture) => others.has(name);

/** The drawing for a niche's picture, or undefined for one in drawings.ts. */
export const ownDrawing = ([name, n = 0]: Picture) =>
  others.get(name)?.draw?.(n);
export const ownAlt = ([name, n = 0]: Picture) => others.get(name)?.shows?.(n);
