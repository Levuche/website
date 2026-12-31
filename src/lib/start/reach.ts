import { plainDigits } from './prices.ts';
import { isPlainLink } from './own.ts';

/* A number or a link someone types, as what a button opens. */

/**
 * The number as people read it and as a link has it, or null when it can't be
 * one. In India ten digits are enough.
 */
export function readNumber(
  typed: string,
  india: boolean
): { shown: string; digits: string } | null {
  const text = plainDigits(typed).trim().slice(0, 40);
  if (/[^\d\s()+.\-/]/.test(text)) return null;
  const whole = /^(?:\+|00)/.test(text);
  let digits = text.replace(/\D/g, '');
  if (text.startsWith('00')) digits = digits.slice(2);
  if (india && !whole) {
    digits = digits.replace(/^0+/, '');
    if (digits.length === 10) digits = `91${digits}`;
    if (!/^91[6-9]\d{9}$/.test(digits)) return null;
  }
  if (digits.length < 7 || digits.length > 15 || (/^0/.test(digits) && whole))
    return null;
  const shown =
    digits.length === 12 && digits.startsWith('91') && india
      ? `${digits.slice(2, 7)} ${digits.slice(7)}`
      : text.replace(/\s+/g, ' ');
  return { shown, digits: whole && !india ? `+${digits}` : digits };
}

export const chatHref = (digits: string) =>
  `https://wa.me/${digits.replace(/^\+/, '')}`;
export const callHref = (digits: string) => `tel:${digits}`;

const PLACES: readonly (readonly [host: RegExp, name: string])[] = [
  [/(^|\.)instagram\.com$/, 'Instagram'],
  [/(^|\.)(facebook|fb)\.(com|me)$/, 'Facebook'],
  [/(^|\.)threads\.(net|com)$/, 'Threads'],
  [/(^|\.)tiktok\.com$/, 'TikTok'],
  [/(^|\.)(x|twitter)\.com$/, 'X'],
  [/(^|\.)linkedin\.com$/, 'LinkedIn'],
  [/(^|\.)pinterest\.[a-z.]+$/, 'Pinterest'],
  [/(^|\.)youtu(be\.com|\.be)$/, 'YouTube'],
  [/^maps\.app\.goo\.gl$/, 'Google Maps'],
  [/(^|\.)(maps\.)?google\.[a-z.]+$/, 'Google Maps'],
  [/(^|\.)linktr\.ee$/, 'Linktree'],
];

export type Link = {
  href: string;
  label: string;
  /** Their own website, which can be read when they say it's theirs. */
  site: boolean;
};

/**
 * What they pasted. "@name" and "name" alone are Instagram: that is what the
 * question shows. Social pages are never read, since their owners bar it.
 */
export function readLink(typed: string): Link | null {
  const text = typed.trim();
  if (!text || text.length > 300 || /\s/.test(text)) return null;
  if (
    /^@?[a-z0-9_][a-z0-9_.]{1,29}$/i.test(text) &&
    (text.startsWith('@') || !text.includes('.'))
  )
    return {
      href: `https://www.instagram.com/${text.replace(/^@/, '')}`,
      label: 'Instagram',
      site: false,
    };
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
  url.protocol = 'https:';
  url.hash = '';
  // What an app adds to a link it shares says who shared it.
  for (const name of [...url.searchParams.keys()])
    if (/^(utm_|igs|fbclid|gclid|mibextid|rdid|share)/i.test(name))
      url.searchParams.delete(name);
  const href = url.href;
  if (!isPlainLink(href)) return null;
  const place = PLACES.find(([host]) => host.test(url.hostname));
  return place
    ? { href, label: place[1], site: false }
    : { href, label: url.hostname.replace(/^www\./, ''), site: true };
}
