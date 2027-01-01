import { startDemo, type Demo } from '../home/demo.ts';
import type { Recipe } from './calculator.ts';

/**
 * The page an answer becomes, as the home page's own are kept: so it is
 * drawn, and handed to the app, the same way (home/hand-off.ts). Its person
 * has to be here first (home/everyone.ts).
 */
export function demoOf(recipe: Recipe, name: string): Demo {
  const { person, sections, tagline, title = '', body = '', made } = recipe;
  const start = startDemo(person, 'sell', name.slice(0, 60));
  return {
    ...start,
    layout: recipe.layout ?? start.layout,
    look: recipe.yours ? 'yours' : (recipe.look ?? start.look),
    yours: recipe.yours ?? null,
    sections: [...sections],
    tagline,
    title: title.slice(0, 80),
    body: body.slice(0, 80),
    made,
  };
}
