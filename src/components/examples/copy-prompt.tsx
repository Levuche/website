'use client';

import { SparklesIcon } from 'lucide-react';
import { CopyText } from '@/components/gallery/copy-link';

/** The example page's button that copies its prompt for an AI agent. */
export function CopyPrompt({ prompt, name }: { prompt: string; name: string }) {
  return (
    <CopyText
      text={prompt}
      name={`a prompt to build a page like ${name}`}
      label="Copy prompt for your AI assistant"
      icon={SparklesIcon}
      copiedTitle="Prompt copied"
      copied="Paste it into an AI app connected to Levuche."
    />
  );
}
