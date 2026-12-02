/**
 * Stand-in content for the end-to-end tests ONLY: placeholder legal docs and
 * a placeholder fee schedule in e2e/stand-in/, read from disk when the
 * server runs with `E2E_STAND_IN=1` (the CI e2e job sets it) and no
 * Buildbase API token. They are placeholders, never the real texts or
 * numbers: those are written in Buildbase by counsel and the owner.
 *
 * Never with a token (every deployed site has one), and never in the Worker:
 * the files aren't deployed, so a read there fails and the page shows what
 * it shows when Buildbase has nothing. The CI build is a levuche.com build,
 * so this can't depend on the host.
 */
export function standInOn(): boolean {
  return (
    process.env.E2E_STAND_IN === '1' && !process.env.BUILDBASE_API_TOKEN?.trim()
  );
}

/** A stand-in file's text, or null when stand-ins are off or it's missing. */
export async function readStandIn(path: string): Promise<string | null> {
  if (!standInOn() || !/^[a-z0-9/-]+\.(md|json)$/.test(path)) return null;
  try {
    const { readFile } = await import('node:fs/promises');
    const { join } = await import('node:path');
    return await readFile(join(process.cwd(), 'e2e', 'stand-in', path), 'utf8');
  } catch {
    return null;
  }
}
