import { headOf } from '../tools/page-check.ts';
import { line, MOST_ITEMS, type Item } from './own.ts';

/*
 * What a business says about itself on its own website: its name, its line,
 * its number and a list with prices, from the parts a site writes for search
 * engines (JSON-LD) and its own links. Pure code: the HTML goes in, words
 * come out, and nothing is guessed.
 */

export type Site = {
  name: string;
  tagline: string;
  phone: string;
  /** A wa.me number, which says more than any phone number there. */
  chat: string;
  items: Item[];
  links: string[];
};

type Data = Record<string, unknown>;
const isData = (value: unknown): value is Data =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const listOf = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : value === undefined ? [] : [value];

/** Every object in a page's JSON-LD, however deep. */
function dataOf(html: string): Data[] {
  const found: Data[] = [];
  const walk = (value: unknown, depth: number) => {
    if (depth > 9 || found.length > 600) return;
    if (Array.isArray(value)) value.forEach((one) => walk(one, depth + 1));
    else if (isData(value)) {
      found.push(value);
      Object.values(value).forEach((one) => walk(one, depth + 1));
    }
  };
  // Step by step, so a page of tags that never end takes no longer.
  const opens = /<script[^<>]{0,300}application\/ld\+json[^<>]{0,300}>/gi;
  const lower = html.toLowerCase();
  for (let open = opens.exec(html); open; open = opens.exec(html)) {
    const from = open.index + open[0].length;
    const end = lower.indexOf('</script', from);
    if (end < 0) break;
    opens.lastIndex = end;
    try {
      walk(JSON.parse(html.slice(from, end).trim()), 0);
    } catch {
      // One broken piece says nothing about the others.
    }
  }
  return found;
}

const SIGNS: Record<string, string> = {
  INR: '₹',
  USD: '$',
  GBP: '£',
  EUR: '€',
  AUD: 'A$',
  CAD: 'CA$',
};

function priceIn(data: Data): string {
  for (const offer of listOf(data.offers)) {
    if (!isData(offer)) continue;
    const spec = listOf(offer.priceSpecification).find(isData);
    const amount = offer.price ?? offer.lowPrice ?? spec?.price;
    const money = offer.priceCurrency ?? spec?.priceCurrency;
    if (typeof amount !== 'string' && typeof amount !== 'number') continue;
    const number = String(amount).trim().replace(/\.00$/, '');
    if (!/^\d[\d,]*(\.\d+)?$/.test(number)) continue;
    const sign = SIGNS[String(money)] ?? (money ? `${String(money)} ` : '');
    return line(`${sign}${number}`, 20);
  }
  return '';
}

const SELLS = /^(Product|MenuItem|Service|Course|Offer)$/;
const WHO =
  /(Business|Organization|Restaurant|Store|Shop|Salon|Bakery|Cafe|CafeOrCoffeeShop|Person|Service|School|Gym|Studio|Clinic|Dentist)$/;
const typeOf = (data: Data) => listOf(data['@type']).map(String);

/** "Home | Asha Tiffin" is Asha Tiffin. */
const nameIn = (title: string) =>
  title
    .split(/\s+[|·•–—-]\s+/)
    .map((part) => part.trim())
    .filter((part) => part && !/^(home|homepage|welcome)$/i.test(part))[0] ??
  '';

export function siteOf(html: string): Site {
  const { title, meta } = headOf(html);
  const data = dataOf(html);
  const who = data.find(
    (one) =>
      typeof one.name === 'string' && typeOf(one).some((t) => WHO.test(t))
  );
  const items: Item[] = [];
  for (const one of data) {
    if (!typeOf(one).some((type) => SELLS.test(type))) continue;
    const name = line(one.name, 60);
    if (!name || items.some((item) => item.title === name)) continue;
    const price = priceIn(one);
    if (!price && typeOf(one).includes('Offer')) continue;
    items.push({
      title: name,
      text: line(String(one.description ?? '').replace(/<[^>]*>/g, ' '), 60),
      price,
    });
    if (items.length === MOST_ITEMS) break;
  }
  const body = html.slice(0, 600_000);
  const chat =
    /https:\/\/(?:wa\.me\/|api\.whatsapp\.com\/send\/?\?phone=)\+?(\d{7,15})/i.exec(
      body
    )?.[1] ?? '';
  const call = /href\s*=\s*["']tel:([+\d\s().-]{7,24})["']/i.exec(body)?.[1];
  const links = [
    ...new Set(
      [
        ...body.matchAll(
          /href\s*=\s*["'](https:\/\/(?:www\.)?(?:instagram|facebook)\.com\/[A-Za-z0-9_.]{2,40})\/?["'?]/gi
        ),
      ].map(([, href]) => href)
    ),
  ]
    .filter((href) => !/\/(sharer|share|tr|plugins|p|reel)$/i.test(href))
    .slice(0, 2);
  return {
    name:
      line(String(who?.name ?? '').replace(/&amp;/g, '&'), 60) ||
      line(meta('og:site_name'), 60) ||
      line(nameIn(title), 60),
    tagline: line(
      (typeof who?.description === 'string' ? who.description : '') ||
        meta('og:description') ||
        meta('description'),
      80
    ),
    phone: line(typeof who?.telephone === 'string' ? who.telephone : call, 24),
    chat,
    items,
    links,
  };
}
