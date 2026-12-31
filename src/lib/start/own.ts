import type { MadeBlock } from '../home/blocks.ts';
import type { Made } from '../home/demo.ts';
import type { SectionId } from '../home/people.ts';

/*
 * What a visitor on /start has put on their page besides its words: a photo,
 * their own list with prices, their number and their links. It is kept in
 * their tab (../home/saved.ts) and on a private link (shared.ts), and both
 * are read back with `readOwn`, which lets through nothing but short words,
 * a small picture and links to the few places named here.
 */

export type Item = {
  title: string;
  text: string;
  price: string;
  /** Still an example, so the page marks it. */
  sample?: true;
};

export type Reach = {
  title: string;
  detail: string;
  button: string;
  /** Empty until they give their number. */
  href: string;
};

export type Own = {
  /** In place of the made-up name and line, for work with no page here. */
  as?: { name: string; tagline: string };
  /** A small picture as a data address. */
  photo?: string;
  goods?: { title: string; items: readonly Item[] };
  reach?: Reach;
  links?: readonly { label: string; href: string }[];
};

export const MOST_ITEMS = 12;
const MOST_LINKS = 4;
/** The longest picture, as text: about 110 KB. */
export const MOST_PHOTO = 150_000;

const PHOTO = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

/** Where a chat or a call goes: a whole number and nothing after it. */
const REACH = /^(?:https:\/\/wa\.me\/[1-9]\d{6,14}|tel:\+?\d{5,15})$/;

/** The places a link can lead besides a website of their own. */
export const isReach = (href: string) => REACH.test(href);

/** Their own page elsewhere: https, a normal name, no sign-in, nothing odd. */
export function isPlainLink(href: string): boolean {
  if (
    href.length > 200 ||
    !/^https:\/\/[a-z0-9.-]+(?:\/[^\s"'<>\\]*)?$/i.test(href)
  )
    return false;
  try {
    const { hostname, username, port } = new URL(href);
    return (
      !username &&
      !port &&
      /^([a-z0-9-]+\.)+(xn--[a-z0-9-]+|[a-z]{2,63})$/.test(hostname)
    );
  } catch {
    return false;
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** One line of plain words. */
export function line(value: unknown, most: number): string {
  if (typeof value !== 'string') return '';
  const text = value.replace(/[\p{Cc}\p{Zl}\p{Zp}\s]+/gu, ' ').trim();
  return [...text].slice(0, most).join('').trim();
}

export function readItems(value: unknown): Item[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, MOST_ITEMS).flatMap((one): Item[] => {
    if (!isRecord(one)) return [];
    const title = line(one.title, 60);
    if (!title) return [];
    return [
      {
        title,
        text: line(one.text, 80),
        price: line(one.price, 20),
        ...(one.sample === true ? { sample: true as const } : {}),
      },
    ];
  });
}

/** What is right in `value`, or undefined when nothing is. */
export function readOwn(value: unknown): Own | undefined {
  if (!isRecord(value)) return undefined;
  const own: Own = {};
  if (isRecord(value.as)) {
    const name = line(value.as.name, 60);
    if (name) own.as = { name, tagline: line(value.as.tagline, 80) };
  }
  if (
    typeof value.photo === 'string' &&
    value.photo.length <= MOST_PHOTO &&
    PHOTO.test(value.photo)
  )
    own.photo = value.photo;
  if (isRecord(value.goods)) {
    const items = readItems(value.goods.items);
    if (items.length) own.goods = { title: line(value.goods.title, 40), items };
  }
  if (isRecord(value.reach)) {
    const { title, detail, button, href } = value.reach;
    if (href === '' || (typeof href === 'string' && isReach(href)))
      own.reach = {
        title: line(title, 60),
        detail: line(detail, 60),
        button: line(button, 30),
        href,
      };
  }
  if (Array.isArray(value.links)) {
    const links = value.links.slice(0, MOST_LINKS).flatMap((one) => {
      if (!isRecord(one) || typeof one.href !== 'string') return [];
      const label = line(one.label, 40);
      return label && isPlainLink(one.href) ? [{ label, href: one.href }] : [];
    });
    if (links.length) own.links = links;
  }
  return Object.keys(own).length ? own : undefined;
}

/** Until they give a number, where the editor says to put a link in. */
const NOWHERE = 'https://example.com/your-link';

/** `made` with theirs in it, as the page's sections (../home/blocks.ts). */
export function withOwn(made: Made | undefined, own: Own | undefined) {
  if (!own) return made;
  const swap: Partial<Record<SectionId, MadeBlock>> = { ...made?.swap };
  // A card with one big button has no other use on these pages than tips,
  // which only a page that sells has: their number takes its place.
  if (own.reach)
    swap.tips = {
      type: 'action-card',
      props: {
        title: own.reach.title,
        detail: own.reach.detail,
        buttonLabel: own.reach.button,
        href: own.reach.href || NOWHERE,
        tone: 'accent',
      },
    };
  if (own.links)
    swap.links = {
      type: 'link-list',
      props: {
        marker: 'arrow',
        links: own.links.map(({ label, href }) => {
          const detail = href
            .replace(/^https:\/\/(www\.)?/, '')
            .replace(/\/$/, '');
          return { label, href, ...(detail === label ? {} : { detail }) };
        }),
      },
    };
  return {
    ...made,
    swap,
    ...(own.goods
      ? {
          goods: {
            title: own.goods.title,
            still: true as const,
            items: own.goods.items.map(({ title, text, price }) => ({
              title,
              text,
              price,
            })),
          },
        }
      : {}),
  } satisfies Made;
}

/**
 * The page's sections with a place for what is theirs: their number right
 * under the name, their list in place of made-up things for sale.
 */
export function placesFor(
  sections: readonly SectionId[],
  own: Own | undefined
): SectionId[] {
  let order = [...sections];
  if (!own) return order;
  // Work with no page of its own has only what holds for anyone.
  if (own.as)
    order = order.filter((id) =>
      ['profile', 'tips', 'list', 'links', 'gallery'].includes(id)
    );
  // Its made-up links would say what isn't so.
  if (own.as && !own.links) order = order.filter((id) => id !== 'links');
  if (own.goods && !own.goods.items.every((item) => item.sample))
    order = order.filter((id) => id !== 'shelf' && id !== 'product');
  if (own.as) order = order.filter((id) => id !== 'shelf' && id !== 'product');
  const at = order.indexOf('profile') === 1 ? 2 : 1;
  const missing = (id: SectionId) => !order.includes(id);
  const put: SectionId[] = [];
  if (own.reach) {
    order = order.filter((id) => id !== 'tips');
    put.push('tips');
  }
  if (own.links && missing('links')) put.push('links');
  if (own.goods && missing('list')) put.push('list');
  order.splice(Math.min(at, order.length), 0, ...put);
  return order;
}
