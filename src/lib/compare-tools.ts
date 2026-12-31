/*
 * The table at the top of /blog/compare (website#336): one row per tool,
 * from the Buildbase collection `compare-tools` (docs/BUILDBASE.md). Other
 * companies' names and prices live only there, never in this repository,
 * and the owner wants them on that page alone, not on the home page or
 * /pricing (26 Dec 2026). Two free tools have records of their own, by the
 * same rule (tools/facts.ts, 30 Dec 2026).
 *
 * Keep this file free of `@/` imports and Node-only APIs, so `node --test`
 * runs it (compare-tools.test.ts).
 */
import { sitePath, SITE_HOSTS } from './docs-home.ts';

export interface CompareTool {
  name: string;
  /** What it costs, such as "$9 once per page". */
  price: string;
  /** What the free plan gives, or "None". */
  free: string;
  /** What the tool takes from a sale, before card fees. */
  fee: string;
  /** Your own domain: whether, and what it costs. */
  domain: string;
  /** The day its prices were read, as "25 Dec 2026". */
  checked: string;
  /** The post that compares it, on this site, or null. */
  href: string | null;
}

const text = (value: unknown) => String(value ?? '').trim();

/**
 * The records as rows, in the order they come. One with no name, price or
 * check date is left out: a price with no date can't be trusted later.
 */
export function compareTools(
  records: readonly Record<string, unknown>[],
  hosts: readonly string[] = SITE_HOSTS
): CompareTool[] {
  return records
    .map((record) => ({
      name: text(record.name),
      price: text(record.price),
      free: text(record.free),
      fee: text(record.fee),
      domain: text(record.domain),
      checked: text(record.checked),
      href: text(record.link) ? sitePath(text(record.link), hosts) : null,
    }))
    .filter((tool) => tool.name && tool.price && tool.checked);
}
