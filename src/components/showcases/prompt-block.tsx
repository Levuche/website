import { CopyText } from '@/components/gallery/copy-link';

/**
 * A prompt the reader can copy: a "Prompt" label, the prompt as written
 * (line breaks kept) and a Copy button. The text is in the page, so it can
 * be selected and copied with no script too.
 */
export function PromptBlock({ text = '' }: { text?: string }) {
  if (!text.trim()) return null;
  return (
    <figure
      data-testid="showcase-prompt"
      className="lv-prompt border-lv-border bg-lv-surface rounded-card m-0 my-6 flex flex-col gap-3 border p-4 sm:p-5"
    >
      <figcaption className="flex flex-wrap items-center justify-between gap-2">
        <span className="bg-lv-accent-soft text-lv-on-accent-soft text-caption rounded-full px-3 py-1 font-bold">
          Prompt
        </span>
        <CopyText
          text={text}
          name="the prompt"
          label="Copy"
          copiedTitle="Prompt copied"
          copied="Paste it into an AI app connected to Levuche."
        />
      </figcaption>
      <p className="text-lv-text text-body m-0 max-w-none break-words whitespace-pre-wrap">
        {text}
      </p>
    </figure>
  );
}
