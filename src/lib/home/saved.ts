import { startDemo, type Demo } from './demo.ts';
import { readOwn } from '../start/own.ts';
import { isKnown } from './everyone.ts';
import { LAYOUTS, type LayoutId } from './layouts.ts';
import { addLooks, HEADINGS, isEditorLook, type Yours } from './looks.ts';
import {
  SWITCHES,
  WANTS,
  type PersonId,
  type SectionId,
  type WantId,
} from './people.ts';

/*
 * The page a visitor made, kept in their own browser tab (session storage),
 * so loading the page again or coming Back from the editor doesn't lose it.
 * It is gone when the tab is closed, no other site can read it, and it is
 * never sent anywhere: what someone typed stays with them (hand-off.ts).
 */

/** Goes up when an older saved page can't be read any more. */
const VERSION = 1;

/**
 * Where it is kept: one for each page that makes one, and for each ad, so an
 * ad for barbers still opens on the barber's page in a tab that has another.
 */
export function savedAs(path: string, search: string): string {
  const asked = new URLSearchParams(search);
  const ad = ['for', 'layout'].map((name) => asked.get(name) ?? '');
  return ['lv-made', path, ...ad].join(' ');
}

export const toSave = (demo: Demo): string =>
  JSON.stringify({ v: VERSION, demo });

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const typed = (value: unknown) =>
  typeof value === 'string' ? value.slice(0, 80) : '';

function yoursOf(value: unknown): Yours | null {
  if (!isObject(value)) return null;
  const { page, button, heading } = value as Partial<Yours>;
  const color = /^#[0-9a-f]{6}$/i;
  return color.test(String(page)) &&
    color.test(String(button)) &&
    Object.hasOwn(HEADINGS, String(heading))
    ? { page: page!, button: button!, heading: heading! }
    : null;
}

/** Makes sure whoever the page began with is here. */
async function meetAgain(id: PersonId): Promise<boolean> {
  if (isKnown(id)) return true;
  const [{ GROUPS }, { fetchPage }] = await Promise.all([
    import('./niches/index.ts'),
    import('./niches/load.ts'),
  ]);
  const group = GROUPS.find(({ people }) => people.some((p) => p.id === id));
  if (group) await fetchPage(group.id, id);
  return isKnown(id);
}

/**
 * The page as it was saved, or null for one this version can't make: a new
 * release may have changed what a page holds since.
 */
export async function fromSaved(text: string): Promise<Demo | null> {
  let read: unknown;
  try {
    read = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isObject(read) || read.v !== VERSION || !isObject(read.demo))
    return null;
  const { person, want, layout, look, price, sections, ...rest } = read.demo;
  const known = new Set<unknown>(['profile', ...SWITCHES.map(({ id }) => id)]);
  if (
    typeof person !== 'string' ||
    !Object.hasOwn(WANTS, String(want)) ||
    !Object.hasOwn(LAYOUTS, String(layout)) ||
    typeof look !== 'string' ||
    typeof price !== 'number' ||
    !(price > 0 && price < 1e6) ||
    !Array.isArray(sections) ||
    !sections.every((id) => known.has(id)) ||
    !(await meetAgain(person))
  )
    return null;
  const yours = yoursOf(rest.yours);
  // The looks that aren't on the page from the start (looks.ts).
  if (look !== 'own' && look !== 'yours' && !isEditorLook(look))
    addLooks((await import('./more-looks.ts')).MORE_LOOKS);
  const own = readOwn(rest.own);
  return {
    ...startDemo(person, want as WantId, typed(rest.name)),
    layout: layout as LayoutId,
    look: look === 'yours' && !yours ? 'own' : look,
    yours,
    tagline: typed(rest.tagline),
    title: typed(rest.title),
    body: typed(rest.body),
    price,
    sections: [...new Set(sections as SectionId[])],
    ...(own ? { own } : {}),
  };
}
