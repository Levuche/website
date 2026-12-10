import { blockParts, PARTS, type PartName } from '@levuche/ui';

/*
 * A section's part names (website#471, ui#305): every meaningful part of a
 * section carries a fixed `data-part` name that a creator's custom style can
 * reach, such as `[data-part='title'] { letter-spacing: -0.02em }`. The list
 * per section is `blockParts` in @levuche/ui, kept in step with the markup
 * by a test there, so the component page, its Markdown twin and
 * /components.json all read it from one place.
 */

/** One part a section draws: its name, what it is, and the selector. */
export type SectionPart = {
  name: PartName;
  what: string;
  selector: string;
};

/** The CSS that reaches a part by name. */
export const partSelector = (name: string) => `[data-part='${name}']`;

/** The example the page shows: its title, or its first part without one. */
export function partExample(parts: readonly SectionPart[]): string {
  const name = parts.some((part) => part.name === 'title')
    ? 'title'
    : (parts[0]?.name ?? 'title');
  return `${partSelector(name)} { letter-spacing: -0.02em }`;
}

/** Every part a section can draw: its own, then the shared look's. */
export function sectionParts(id: string): SectionPart[] {
  return blockParts(id).map((name) => ({
    name,
    what: PARTS[name],
    selector: partSelector(name),
  }));
}
