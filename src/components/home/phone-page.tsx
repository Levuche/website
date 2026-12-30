'use client';

import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { CreatorPage, usePagesAwake } from '@/components/home/creator-page';
import { useGlide, useHome } from '@/components/home/home-demo';
import { demoWords } from '@/lib/home/demo';
import type { SectionId } from '@/lib/home/people';
import { fill, type HomeWords } from '@/lib/home/words';

/** The words a visitor can type on: where the editor marks each, and its name in HomeWords. */
const TYPED = [
  ['name', 'profile', 'name', 'typeName'],
  ['tagline', 'profile', 'tagline', 'typeTagline'],
  ['title', 'product', 'title', 'typeTitle'],
  ['body', 'product', 'detail', 'typeBody'],
] as const;
type Field = (typeof TYPED)[number][0];

const place = (section: string, mark: string) =>
  `[data-s='${section}'] [data-edit='${mark}']`;

/**
 * Lets a visitor type on the page's own words. The browser owns the words
 * while they type: the page keeps drawing them as they were when they began
 * (`held`), and takes what they typed once they leave.
 */
function useTyping(
  box: RefObject<HTMLDivElement | null>,
  editable: boolean,
  words: ReturnType<typeof demoWords>,
  say: HomeWords,
  onType: (field: Field, text: string) => void
) {
  const [held, setHeld] = useState<Partial<Record<Field, string>>>({});
  const ready = usePagesAwake();
  // React's own pieces of the text: typing can put others in their place.
  const own = useRef<Node[]>([]);
  // After every draw: a new layout draws the words in new places. Once the
  // evening has begun the page is what a buyer sees, and only that.
  useEffect(() => {
    if (!ready) return;
    for (const [, section, mark, label] of TYPED) {
      const el = box.current?.querySelector<HTMLElement>(place(section, mark));
      if (!el || el.isContentEditable === editable) continue;
      if (editable) {
        el.contentEditable = 'true';
        el.role = 'textbox';
        el.ariaLabel = say[label];
        el.tabIndex = 0;
        el.spellcheck = false;
      } else
        for (const name of [
          'contenteditable',
          'role',
          'aria-label',
          'tabindex',
        ])
          el.removeAttribute(name);
    }
  });
  const fieldAt = (target: EventTarget) =>
    TYPED.find(([, section, mark]) =>
      (target as HTMLElement).matches(place(section, mark))
    )?.[0];
  return {
    held,
    on: {
      onFocus: ({ target }: FocusEvent) => {
        const field = fieldAt(target);
        if (!field) return;
        own.current = [...target.childNodes];
        setHeld({ [field]: words[field] });
      },
      onInput: ({ target }: FormEvent) => {
        const field = fieldAt(target);
        if (field) onType(field, (target as HTMLElement).textContent ?? '');
      },
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key === 'Enter' && fieldAt(event.target))
          event.preventDefault();
      },
      onPaste: (event: ClipboardEvent) => {
        if (!fieldAt(event.target)) return;
        // Only the words, never the look they were copied with.
        event.preventDefault();
        const text = event.clipboardData.getData('text/plain');
        document.execCommand('insertText', false, text.replace(/\s+/g, ' '));
      },
      onBlur: ({ target }: FocusEvent) => {
        const field = fieldAt(target);
        if (!field) return;
        // The page's own text comes back, for the page to change from.
        const text = own.current.find((node) => node instanceof Text);
        if (text) text.nodeValue = held[field] ?? words[field];
        target.replaceChildren(...own.current);
        setHeld({});
      },
    },
  };
}

/**
 * The visitor's own page inside the phone. On the first screen they can
 * type on it, and move its sections: the arrows for everyone, dragging with
 * a mouse (a finger has to scroll).
 */
export function PhonePage({
  editable,
  onBuy,
  onTouch,
}: {
  /** False once the evening has begun. */
  editable: boolean;
  onBuy: () => void;
  onTouch: () => void;
}) {
  const { say, demo, change } = useHome();
  const box = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<SectionId | null>(null);
  const [dragging, setDragging] = useState<SectionId | null>(null);
  const waiting = useRef(false);
  const words = demoWords(demo);
  useGlide(box, demo.sections.join());

  useEffect(() => {
    if (!dragging) return;
    const move = (event: PointerEvent) => {
      if (waiting.current) return;
      const over = document
        .elementsFromPoint(event.clientX, event.clientY)
        .map((el) => el.closest<HTMLElement>('.home .pg [data-s]'))
        .find((el) => el && el.dataset.s !== dragging);
      if (!over) return;
      change({
        type: 'place',
        section: dragging,
        beside: over.dataset.s as SectionId,
      });
      // Let it land before the next one, or two sections swap for ever.
      waiting.current = true;
      setTimeout(() => (waiting.current = false), 300);
    };
    const drop = () => setDragging(null);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', drop);
    window.addEventListener('pointercancel', drop);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', drop);
      window.removeEventListener('pointercancel', drop);
    };
  }, [dragging, change]);

  const sectionAt = (target: EventTarget) =>
    (target as HTMLElement).closest<HTMLElement>('.pg [data-s]')?.dataset.s as
      SectionId | undefined;

  const press = (event: ReactPointerEvent) => {
    onTouch();
    if (!editable) return;
    const section = sectionAt(event.target);
    setPicked(section ?? null);
    const onControl = (event.target as HTMLElement).closest(
      'button, [contenteditable]'
    );
    if (event.pointerType !== 'mouse' || onControl || !section) return;
    event.preventDefault();
    setDragging(section);
  };

  const { held, on } = useTyping(box, editable, words, say, (field, text) =>
    change({ type: 'type', field, text })
  );

  return (
    <div
      ref={box}
      className="screen"
      data-picked={picked ?? undefined}
      data-dragging={dragging ?? undefined}
      onPointerDown={press}
      onClick={(event) => {
        const button = (event.target as HTMLElement).closest(
          "[data-s='product'] :is(a, button)"
        );
        // Its words are for typing on; its button sells.
        if (
          button &&
          !(event.target as HTMLElement).closest('[contenteditable], .mv')
        )
          onBuy();
      }}
      {...on}
    >
      <CreatorPage
        // Another person's words are in new places to type on.
        key={demo.person}
        demo={demo}
        inHtml
        parts={{
          words: held,
          over: (id) =>
            editable ? (
              <span
                className="mv"
                data-show={picked === id || undefined}
                data-hide={dragging !== null || undefined}
              >
                <button
                  type="button"
                  aria-label={fill(say.moveUp, { what: say.sections[id] })}
                  onClick={() => change({ type: 'move', section: id, by: -1 })}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={fill(say.moveDown, { what: say.sections[id] })}
                  onClick={() => change({ type: 'move', section: id, by: 1 })}
                >
                  ↓
                </button>
              </span>
            ) : null,
        }}
      />
    </div>
  );
}
