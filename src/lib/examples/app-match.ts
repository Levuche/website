import { exampleBySlug } from '@levuche/ui';
import type { Example } from './types';

/*
 * "Get started" on an example sends its address to the app, which finds the
 * example in @levuche/ui (exampleBySlug) and copies it. So every example
 * drawn here must be in ui too, with the same sections and, for a page of
 * tiles, the same places: one that isn't opens an ordinary new page in the
 * app, with no word of warning. That happened with the first 20 pages of
 * tiles, which were added here only.
 */

/**
 * What stops the app copying these examples as levuche.com draws them, as
 * lines naming each example. Empty when every one matches ui's.
 */
export function examplesNotInApp(examples: readonly Example[]): string[] {
  const issues: string[] = [];
  for (const example of examples) {
    const at = `${example.category}/${example.slug}`;
    const known = exampleBySlug(example.category, example.slug);
    if (!known) {
      issues.push(`${at}: not in @levuche/ui's EXAMPLES`);
      continue;
    }
    const types = (blocks: readonly { type: string }[]) =>
      blocks.map((block) => block.type).join(' ');
    if (types(known.blocks) !== types(example.blocks))
      issues.push(`${at}: its sections differ from ui's`);
    if (
      JSON.stringify(known.grid ?? null) !==
      JSON.stringify(example.grid ?? null)
    )
      issues.push(`${at}: its places on the grid differ from ui's`);
  }
  return issues;
}

/**
 * Stops the build when an example here can't be copied in the app: add or
 * change it in @levuche/ui first (src/system/examples), release ui, then
 * move this site and the app to that version.
 */
export function assertExamplesInApp(examples: readonly Example[]): void {
  const issues = examplesNotInApp(examples);
  if (issues.length)
    throw new Error(
      `Examples the app can't copy (add them to @levuche/ui first):\n${issues.join('\n')}`
    );
}
