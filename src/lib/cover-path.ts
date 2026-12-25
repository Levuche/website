/*
 * A post's or doc's cover, served from this site (website#337): Buildbase
 * keeps it at storage.googleapis.com/buildbase/orgs/<org>/assets/<file>, and
 * here it is /og/covers/<file>, so the share picture, the sitemap and image
 * search all name levuche.com. Each upload has a file name of its own, so an
 * address always means the same picture.
 *
 * Keep this file free of `@/` imports, so `node --test` runs it.
 */

const STORAGE = 'https://storage.googleapis.com';

/** Pictures only: a file name Buildbase gives an upload, as it writes it. */
const COVER_FILE = /^file-[0-9a-f]{24}\.(png|jpe?g|webp)$/;

const TYPES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
};

/** A picture's type from its name, or null when it isn't one of ours. */
export function pictureType(name: string): string | null {
  return TYPES[/\.([a-z]+)$/.exec(name)?.[1] ?? ''] ?? null;
}

/** Where the organization's uploads are. */
const folderOf = (orgId: string) =>
  `${STORAGE}/buildbase/orgs/${orgId}/assets/`;

/**
 * This site's address for a picture in the organization's Buildbase uploads.
 * Null for any other address, which is then used as it is.
 */
export function coverPath(image: string, orgId: string): string | null {
  const folder = folderOf(orgId);
  if (!orgId || !image.startsWith(folder)) return null;
  const file = image.slice(folder.length);
  return COVER_FILE.test(file) ? `/og/covers/${file}` : null;
}

/** The upload behind /og/covers/<file>, or null for a name that isn't one. */
export function coverSource(file: string, orgId: string): string | null {
  return orgId && COVER_FILE.test(file) ? `${folderOf(orgId)}${file}` : null;
}
