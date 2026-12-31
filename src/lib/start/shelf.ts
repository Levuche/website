import { getCloudflareContext } from '@opennextjs/cloudflare';
import { LINK_DAYS } from './shared.ts';

/*
 * Where private links keep their pages: a Workers KV namespace (START_PAGES
 * in wrangler.jsonc), which forgets each by itself after LINK_DAYS. Off the
 * Worker (`next start`, the end-to-end tests) they are kept in memory.
 */
type Shelf = {
  get(name: string): Promise<string | null>;
  put(
    name: string,
    text: string,
    options: { expirationTtl: number }
  ): Promise<void>;
  delete(name: string): Promise<void>;
};

const DAY = 24 * 60 * 60;

const inMemory = (() => {
  // One for the whole server, however many copies of this file it loads.
  const home = globalThis as { lvStartPages?: Map<string, string> };
  const pages = (home.lvStartPages ??= new Map());
  return {
    get: async (name) => pages.get(name) ?? null,
    put: async (name, text) => void pages.set(name, text),
    delete: async (name) => void pages.delete(name),
  } satisfies Shelf;
})();

/** The Worker's own settings, or null where there are none. */
export function workerEnv(): Record<string, unknown> | null {
  try {
    return getCloudflareContext().env as unknown as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** Null on a Worker with nowhere to keep them: then no link is made. */
function shelf(): Shelf | null {
  const kept = workerEnv()?.START_PAGES as Shelf | undefined;
  if (kept) return kept;
  // One Worker's memory is never the next one's, so it keeps no page.
  return navigator.userAgent === 'Cloudflare-Workers' ? null : inMemory;
}

export const canKeep = () => shelf() !== null;
export const takePage = async (id: string) =>
  (await shelf()?.get(`page:${id}`)) ?? null;
export const keepPage = async (id: string, text: string) =>
  shelf()?.put(`page:${id}`, text, { expirationTtl: LINK_DAYS * DAY });
export const dropPage = async (id: string) => shelf()?.delete(`page:${id}`);

/**
 * Counts one of today's `name` and says whether that is still under `most`.
 * Counts from several places at once can miss a few, so `most` sits well
 * under what it protects.
 */
export async function underToday(name: string, most: number): Promise<boolean> {
  const place = shelf();
  if (!place) return false;
  const today = `count:${name}:${new Date().toISOString().slice(0, 10)}`;
  const so = Number(await place.get(today)) || 0;
  if (so >= most) return false;
  // Two in the same second can't both be written: the next one counts on.
  await place
    .put(today, String(so + 1), { expirationTtl: 2 * DAY })
    .catch(() => {});
  return true;
}
