import { exampleBySlug } from './index';
import type { CategoryId, Example } from './types';

/*
 * The five examples the home page's hero turns through: one shop that sells
 * prompts first (what the hero's words promise), then a food shop, a music
 * page, a coach's bookings and an artist's portfolio. Five layouts, light
 * and dark themes in turn, each from a different category.
 */
export const HERO_EXAMPLES: readonly (readonly [CategoryId, string])[] = [
  ['digital', 'prompt-smith'],
  ['food', 'tamarind-table'],
  ['music', 'velvet-static'],
  ['fitness', 'strong-at-home'],
  ['art', 'ochre-and-ink'],
];

export function heroExamples(): Example[] {
  return HERO_EXAMPLES.map(([category, slug]) => exampleBySlug(category, slug))
    .filter((example): example is Example => example !== undefined)
    .map(forTheHero);
}

/**
 * The hero leaves out the examples' made-up reviews: beside Get started they
 * read as real customers' (website#390). It leaves out membership cards too:
 * a "$12 / month" price beside "Pay once" reads as Levuche's own price
 * (website#368). A page of tiles keeps its sections, since its grid places
 * them by their order.
 */
const LEFT_OUT_OF_THE_HERO = new Set(['testimonials', 'membership-card']);

function forTheHero(example: Example): Example {
  if (example.grid) return example;
  return {
    ...example,
    blocks: example.blocks.filter(
      (block) => !LEFT_OUT_OF_THE_HERO.has(block.type)
    ),
  };
}
