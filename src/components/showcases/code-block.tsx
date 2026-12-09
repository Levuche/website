import { toJsxRuntime } from 'hast-util-to-jsx-runtime';
import { common, createLowlight } from 'lowlight';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { CopyText } from '@/components/gallery/copy-link';

const lowlight = createLowlight(common);

/**
 * Code in a monospace box with syntax colours (highlight.js's common
 * languages through lowlight, on the server; colours in globals.css,
 * `.lv-code`) and a Copy button. An unknown or missing `lang` is drawn
 * plain. Scrolls sideways inside its box on a small screen.
 */
export function CodeBlock({
  lang,
  text = '',
}: {
  lang?: unknown;
  text?: string;
}) {
  if (!text) return null;
  const language =
    typeof lang === 'string' && lang && lowlight.registered(lang) ? lang : '';
  const code = language
    ? toJsxRuntime(lowlight.highlight(language, text), { Fragment, jsx, jsxs })
    : text;
  return (
    <figure
      data-testid="showcase-code"
      className="border-lv-border bg-lv-surface rounded-card m-0 my-6 overflow-hidden border"
    >
      <figcaption className="border-lv-border flex items-center justify-between gap-2 border-b py-1.5 pr-2 pl-4">
        <span className="text-caption text-lv-text-2 font-semibold uppercase">
          {typeof lang === 'string' && lang ? lang : 'Code'}
        </span>
        <CopyText
          text={text}
          name="the code"
          label="Copy"
          copiedTitle="Code copied"
          variant="ghost"
        />
      </figcaption>
      <pre
        tabIndex={0}
        className="lv-code focus-visible:outline-lv-focus m-0 max-w-full overflow-x-auto p-4 text-[0.875rem] leading-relaxed focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        <code className={language ? `hljs language-${language}` : undefined}>
          {code}
        </code>
      </pre>
    </figure>
  );
}
