/**
 * The address someone typed, or null when it isn't one a phone opens: http or
 * https, a name with a dot and no sign-in. They may leave out the https.
 * Nothing here is read by Levuche. For that, page-check.ts is stricter.
 */
export function webAddress(typed: string): URL | null {
  const text = typed.trim();
  if (!text || /\s/.test(text)) return null;
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
  return /^https?:$/.test(url.protocol) &&
    !url.username &&
    !url.password &&
    /^([\p{L}\d-]+\.)+(xn--[a-z0-9-]+|[a-z]{2,63})$/iu.test(url.hostname)
    ? url
    : null;
}

/** As people write it: "asha.com/cakes". */
export const shortAddress = (url: URL): string =>
  `${url.host.replace(/^www\./, '')}${url.pathname}${url.search}`.replace(
    /\/$/,
    ''
  );

/** Text that is safe inside HTML and its quotes. */
export const escaped = (text: string): string =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
