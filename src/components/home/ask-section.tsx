'use client';

import { useRef, useState } from 'react';
import { CreatorPage, Getting } from '@/components/home/creator-page';
import {
  useGlide,
  useHome,
  useLaterDemo,
  useNear,
} from '@/components/home/home-demo';
import { answerTo, ASKS, type Ask } from '@/lib/home/asks';
import type { Demo } from '@/lib/home/demo';

/**
 * A sample chat with an AI assistant: a press asks for something, and the
 * visitor's own page changes beside it. Nothing here talks to an assistant;
 * the page says it's a sample, and /agents has the real thing.
 */
export function AskSection() {
  const { demo, change } = useHome();
  const later = useLaterDemo();
  const [chat, setChat] = useState<{ ask: Ask; before: Demo }[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const near = useNear(box);
  useGlide(box, later.sections.join());
  const last = chat.at(-1);
  return (
    <div className="ask">
      <div className="talk">
        <div className="log" role="log" aria-label="Sample chat">
          <p className="ai">What should I change on your page?</p>
          {chat.slice(-2).map(({ ask, before }, i, two) => (
            <div key={chat.length - two.length + i}>
              <p className="me">
                <span className="sr-only">You: </span>
                {ask.says}
              </p>
              <p className="ai">
                <span className="sr-only">Assistant: </span>
                {answerTo(before, ask)}
              </p>
            </div>
          ))}
        </div>
        <p className="small">
          A sample chat. On your real page, changes wait in your draft until you
          press Publish.
        </p>
        <div className="say" role="group" aria-label="Things to ask for">
          {ASKS.filter((ask) => ask !== last?.ask).map((ask) => (
            <button
              key={ask.id}
              type="button"
              onClick={() => {
                setChat((was) => [...was, { ask, before: demo }]);
                for (const action of ask.does) change(action);
              }}
            >
              {ask.says}
            </button>
          ))}
          {last ? (
            <button
              type="button"
              className="undo"
              onClick={() => {
                change({ type: 'back', to: last.before });
                setChat((was) => was.slice(0, -1));
              }}
            >
              Undo that
            </button>
          ) : null}
        </div>
      </div>
      <div
        ref={box}
        className="shows"
        role="img"
        aria-label="Your page, as the chat changes it"
        data-layout-ignore="A picture of a page, cut at its frame"
      >
        <div aria-hidden inert>
          {near ? <CreatorPage demo={later} /> : <Getting />}
        </div>
      </div>
    </div>
  );
}
