'use client';

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { CreatorPage } from '@/components/home/creator-page';
import { useGlide, useHome } from '@/components/home/home-demo';
import { demoWords } from '@/lib/home/demo';
import { personOf } from '@/lib/home/everyone';
import { sectionLabel, type SectionId } from '@/lib/home/people';

/**
 * Words on the page a visitor can type on. The browser owns the text while
 * they type; a change from elsewhere (the sentence, another person) is put
 * in only when the words here are not being typed.
 */
function Typed({
  label,
  text,
  onType,
}: {
  label: string;
  text: string;
  onType: (text: string) => void;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const [first] = useState(text);
  useEffect(() => {
    const el = box.current;
    if (el && document.activeElement !== el && el.textContent !== text)
      el.textContent = text;
  }, [text]);
  return (
    <span
      ref={box}
      role="textbox"
      aria-label={label}
      tabIndex={0}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      onInput={(event) => onType(event.currentTarget.textContent ?? '')}
      onKeyDown={(event) => {
        if (event.key === 'Enter') event.preventDefault();
      }}
      onPaste={(event) => {
        // Only the words, never the look they were copied with.
        event.preventDefault();
        const words = event.clipboardData.getData('text/plain');
        document.execCommand('insertText', false, words.replace(/\s+/g, ' '));
      }}
      onBlur={(event) => {
        if (!event.currentTarget.textContent?.trim())
          event.currentTarget.textContent = text;
      }}
    >
      {first}
    </span>
  );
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
  const { demo, change } = useHome();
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
        .map((el) => el.closest<HTMLElement>('.home .pg > [data-s]'))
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
    (target as HTMLElement).closest<HTMLElement>('.pg > [data-s]')?.dataset
      .s as SectionId | undefined;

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

  const type =
    (field: 'name' | 'tagline' | 'title' | 'body') => (text: string) =>
      change({ type: 'type', field, text });
  // A new person or an emptied field is a new set of words to type on.
  const key = demo.person;

  return (
    <div
      ref={box}
      className="screen"
      data-picked={picked ?? undefined}
      data-dragging={dragging ?? undefined}
      onPointerDown={press}
    >
      <CreatorPage
        demo={demo}
        parts={{
          name: (
            <Typed
              key={key}
              label="Name on the page"
              text={words.name}
              onType={type('name')}
            />
          ),
          tagline: (
            <Typed
              key={key}
              label="Line under the name"
              text={words.tagline}
              onType={type('tagline')}
            />
          ),
          title: (
            <Typed
              key={key}
              label="What you sell"
              text={words.title}
              onType={type('title')}
            />
          ),
          body: (
            <Typed
              key={key}
              label="About what you sell"
              text={words.body}
              onType={type('body')}
            />
          ),
          buy: (
            <button type="button" className="b" onClick={onBuy}>
              {personOf(demo.person).product.button}
            </button>
          ),
          over: (id) =>
            editable ? (
              <span
                className="mv"
                data-show={picked === id || undefined}
                data-hide={dragging !== null || undefined}
              >
                <button
                  type="button"
                  aria-label={`Move up: ${sectionLabel(id)}`}
                  onClick={() => change({ type: 'move', section: id, by: -1 })}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`Move down: ${sectionLabel(id)}`}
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
