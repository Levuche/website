import type { IAddOn, IWorkspace } from '@buildbase/sdk';

/**
 * Which of a creator's pages an add-on can still be bought for, for the
 * pricing card's "For which page?" picker (`buy-add-on.tsx`). Pure, so it
 * is tested on its own (`page-choice.test.ts`, `npm run test:unit`).
 */

/** The feature that puts a page live: a page that has it is paid for. */
const SITE_FEATURE = 'site';
/** The feature for several pages on one site. */
const PAGES_FEATURE = 'pages';

/** What a one-time price is per: "$9 once per page", "$29 once per site". */
export function oncePer(offer: {
  payerType: 'user' | 'workspace';
  grants: readonly string[];
}): string {
  if (offer.payerType !== 'workspace') return 'once';
  return offer.grants.includes(PAGES_FEATURE)
    ? 'once per site'
    : 'once per page';
}

/** The features an add-on switches on: its `feature` items' slugs. */
export function addOnFeatures(addOn: Pick<IAddOn, 'items'>): string[] {
  return (addOn.items ?? [])
    .filter((item) => item.itemKind === 'feature')
    .map((item) => item.itemSlug);
}

/**
 * Whether the page can't be bought with this add-on any more, for one of two
 * reasons. It already has everything the add-on gives, so buying it again
 * would charge for nothing (Buildbase sells the page add-on once per page).
 * Or it is paid for, and the add-on would sell the page itself a second
 * time, as the one with several pages does: a page bought at the one-page
 * price adds pages in the app, where it pays only the rest.
 *
 * Read from the workspace's entitlement, which every member can read. Only
 * an explicit yes counts: with no entitlement (an older server) or an add-on
 * that grants no feature, the page stays on offer and Buildbase's own check
 * refuses a second purchase of the same add-on.
 */
export function holdsAddOn(
  workspace: Pick<IWorkspace, 'entitlement'>,
  features: readonly string[]
): boolean {
  const has = (slug: string) =>
    workspace.entitlement?.features?.[slug] === true;
  return (
    features.length > 0 &&
    (features.every(has) ||
      (features.includes(SITE_FEATURE) && has(SITE_FEATURE)))
  );
}

/** One row of the picker. */
export interface PageChoice {
  id: string;
  name: string;
  /** Already bought: shown, but can't be picked. */
  bought: boolean;
}

/** The creator's pages, in Buildbase's order, each marked bought or not. */
export function pageChoices(
  workspaces: readonly Pick<IWorkspace, '_id' | 'name' | 'entitlement'>[],
  features: readonly string[]
): PageChoice[] {
  return workspaces.map((w) => ({
    id: w._id,
    name: w.name,
    bought: holdsAddOn(w, features),
  }));
}

/**
 * The page the purchase is for: the one picked, else the page open in the
 * dashboard, else the first, skipping any already bought. Null when there's
 * none left to buy for (no pages, or every page bought).
 */
export function pageToBuy(
  choices: readonly PageChoice[],
  pickedId: string | null,
  currentId: string | null | undefined
): string | null {
  const open = (id: string | null | undefined) =>
    id ? choices.find((c) => c.id === id && !c.bought)?.id : undefined;
  return (
    open(pickedId) ??
    open(currentId) ??
    choices.find((c) => !c.bought)?.id ??
    null
  );
}

/**
 * The page a purchase started before sign-in carries on for once the
 * creator is back: only when exactly one page is left to buy for, so nobody
 * lands in checkout for a page they didn't choose. With several, they pick.
 */
export function pageToResume(choices: readonly PageChoice[]): string | null {
  const open = choices.filter((c) => !c.bought);
  return open.length === 1 ? open[0].id : null;
}

/** The picker's words for a page: its name, and "already paid" once bought. */
export const choiceLabel = (choice: PageChoice) =>
  choice.bought ? `${choice.name} (already paid)` : choice.name;
