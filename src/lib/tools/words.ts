/* Small joins that make a sentence of what someone typed. */

/** One line, with nothing at the end of it. */
export const bare = (text: string) =>
  text
    .replace(/\s+/g, ' ')
    .replace(/[.!,\s]+$/, '')
    .trim();
export const big = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);
/** "Soy wax" inside a sentence is "soy wax". "GOTS cotton" stays. */
export const small = (text: string) =>
  /^\p{Lu}(\p{Ll}|\s)/u.test(text)
    ? text.charAt(0).toLowerCase() + text.slice(1)
    : text;
/** Each as a sentence of its own. An empty one leaves no gap. */
export const sentences = (lines: readonly (string | false)[]) =>
  lines
    .flatMap((line) =>
      line ? [`${big(line)}${/[.!?…]$/.test(line) ? '' : '.'}`] : []
    )
    .join(' ');
/** "a baker", "an illustrator". */
export const withArticle = (name: string) =>
  `${/^[aeio]|^u(?!ni|se)/i.test(name) ? 'an' : 'a'} ${name}`;
