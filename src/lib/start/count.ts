/*
 * How many times something happened today, for what costs money past a free
 * amount (./ask-ai.ts). One statement adds one and says whether there was
 * room, so a thousand at the same moment are still counted one by one. It
 * lives in a small D1 database (COUNTS in wrangler.jsonc; its one table is in
 * docs/DEPLOY.md). Only a number is kept: never who, or what they sent.
 */
export type Counts = {
  prepare(sql: string): {
    bind(...values: unknown[]): {
      first(column: string): Promise<unknown>;
    };
  };
};

/** Gives the new count back, or no row once the day's amount is reached. */
export const ONE_MORE = `INSERT INTO days (day, name, so) VALUES (?1, ?2, 1)
ON CONFLICT (day, name) DO UPDATE SET so = so + 1 WHERE so < ?3
RETURNING so`;

/** Whether today still had room for one more `name`. Not sure means no. */
export async function roomToday(
  counts: Counts | undefined,
  name: string,
  most: number,
  now = new Date()
): Promise<boolean> {
  if (!counts) return false;
  try {
    const so = await counts
      .prepare(ONE_MORE)
      .bind(now.toISOString().slice(0, 10), name, most)
      .first('so');
    return typeof so === 'number';
  } catch {
    console.error('start: the day could not be counted');
    return false;
  }
}
