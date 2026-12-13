'use client';

import { useState } from 'react';
import type { ExampleCardData } from '@/lib/examples/cards';
import { goal } from '@/lib/goals';
import { cn } from '@/lib/utils';
import { ExampleScreen, ScreenSwitch, type Screen } from './example-screen';

export { ExampleDrawn } from './example-drawn';

/**
 * An example in a frame shaped like a phone, a tablet or a desktop, with
 * buttons to switch. Used on the example's own page.
 */
export function ExamplePage({
  example,
  screen: initial = 'phone',
  className,
}: {
  example: ExampleCardData;
  screen?: Screen;
  className?: string;
}) {
  const [screen, setScreen] = useState<Screen>(initial);
  return (
    <div
      data-testid="example-page"
      className={cn('flex flex-col items-center gap-4', className)}
    >
      <ScreenSwitch
        screen={screen}
        onChange={(next) => {
          setScreen(next);
          goal('example_screen', {
            example: `${example.category}/${example.slug}`,
            screen: next,
            from: 'page',
          });
        }}
        className="self-center"
      />
      <ExampleScreen
        example={example}
        screen={screen}
        className="h-[min(760px,75dvh)]"
      />
    </div>
  );
}
