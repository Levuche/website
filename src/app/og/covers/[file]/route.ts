import { environmentId } from '@buildbase/sdk';
import { buildbase } from '@/lib/buildbase-config';
import { coverSource, pictureType } from '@/lib/cover-path';

type Props = { params: Promise<{ file: string }> };

/** Kept like the site's own pictures (scripts/asset-headers.mjs). */
const KEEP = 'public,max-age=86400,stale-while-revalidate=604800';

/** Not kept, so a cover shows again as soon as it can be read. */
const missing = (status: number) =>
  new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * /og/covers/<file>: a post's or doc's cover from Buildbase's storage, on
 * this site's own address (website#337, src/lib/cover-path.ts). Only
 * pictures among our own uploads, which are public there already.
 */
export async function GET(_request: Request, { params }: Props) {
  const { file } = await params;
  const source = coverSource(
    file,
    environmentId(buildbase.orgId, buildbase.environment)
  );
  const type = pictureType(file);
  if (!source || !type) return missing(404);
  const picture = await fetch(source, {
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
  if (!picture?.ok || !picture.body) {
    await picture?.body?.cancel();
    return missing(picture && picture.status < 500 ? 404 : 502);
  }
  return new Response(picture.body, {
    headers: { 'Content-Type': type, 'Cache-Control': KEEP },
  });
}
