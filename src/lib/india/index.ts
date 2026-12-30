import { bn } from './bn.ts';
import { en } from './en.ts';
import { gu } from './gu.ts';
import { hi } from './hi.ts';
import { mr } from './mr.ts';
import type { IndiaPack } from './pack.ts';
import { ta } from './ta.ts';

/** Every language /india speaks, in the order its menu lists them. */
export const PACKS: readonly IndiaPack[] = [en, hi, gu, mr, bn, ta];

/** The pack for the last part of an address: "hi" for /india/hi. */
export const packFor = (language: string) =>
  PACKS.find((pack) => pack.language === language);

/** Where a language's page is. English has the plain address. */
export const indiaPath = (language: string) =>
  language === 'en' ? '/india' : `/india/${language}`;
