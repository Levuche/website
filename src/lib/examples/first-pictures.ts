/** A picture of this site's own examples, in either format. */
const OWN_PICTURE = /^\/examples\/[a-z]+-(?:\d|avatar)\.(?:webp|jpg)$/;

/**
 * The pictures at the top of an example's page, in order: what its first
 * `sections` sections show, at most `most`. The page's preview draws only
 * once its scripts run, so the page asks for these ahead of it and they are
 * there when it does (website#355).
 */
export function firstPictures(
  blocks: readonly { props: Record<string, unknown> }[],
  { sections = 3, most = 3 }: { sections?: number; most?: number } = {}
): string[] {
  const found = new Set<string>();
  const look = (value: unknown): void => {
    if (typeof value === 'string') {
      if (OWN_PICTURE.test(value)) found.add(value);
    } else if (Array.isArray(value)) value.forEach(look);
    else if (typeof value === 'object' && value !== null)
      Object.values(value).forEach(look);
  };
  blocks.slice(0, sections).forEach((block) => look(block.props));
  return [...found].slice(0, most);
}
