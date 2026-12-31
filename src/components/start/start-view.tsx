'use client';

import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { CreatorPage, usePagesAwake } from '@/components/home/creator-page';
import { useHome } from '@/components/home/home-demo';
import type { Demo } from '@/lib/home/demo';
import { moreOf } from '@/lib/home/everyone';
import { fill } from '@/lib/home/words';
import type { Own } from '@/lib/start/own';
import type { StartWords } from '@/lib/start/words';

/** The list on the page, theirs or the made-up one as examples. */
export const goodsOf = (demo: Demo): NonNullable<Own['goods']> => {
  if (demo.own?.goods) return demo.own.goods;
  const { goods } = moreOf(demo.person);
  return {
    title: goods.title,
    items: goods.items.map(({ title, text, price }) => ({
      title,
      text,
      price,
      sample: true as const,
    })),
  };
};

type Mark = {
  label: string;
  sample: boolean;
  /** Takes what was typed there. */
  put: (text: string) => void;
};

/** What each word on the page that can be typed on is. */
function useMarks(words: StartWords) {
  const { say, demo, change } = useHome();
  return (section: string, mark: string): Mark | null => {
    if (section === 'profile' && (mark === 'name' || mark === 'tagline'))
      return {
        label: mark === 'name' ? say.typeName : say.typeTagline,
        // The work they typed is theirs already.
        sample:
          !demo[mark].trim() && !(mark === 'tagline' && demo.own?.as?.tagline),
        put: (text) => change({ type: 'type', field: mark, text }),
      };
    const [, at, part] =
      /^items\.(\d+)\.(title|price)(?:\.value)?$/.exec(mark) ?? [];
    if ((section !== 'list' && section !== 'shelf') || !part) return null;
    const goods = goodsOf(demo);
    const item = goods.items[Number(at)];
    if (!item) return null;
    return {
      label: fill(part === 'title' ? words.typeItem : words.typePrice, {
        n: String(Number(at) + 1),
      }),
      sample: item.sample === true,
      put: (text) => {
        const items = goods.items.map((one, n) =>
          n === Number(at)
            ? {
                title: one.title,
                text: one.text,
                price: one.price,
                [part]: text,
              }
            : one
        );
        change({ type: 'own', own: { goods: { ...goods, items } } });
      },
    };
  };
}

const sectionOf = (el: Element) =>
  el.closest<HTMLElement>('[data-s]')?.dataset.s ?? '';

/**
 * The visitor's own page, the size of the window. Its words can be typed on
 * where they stand. The browser owns a word while someone types on it: the
 * page is drawn as it was when they began (`held`) and takes the new word
 * when they leave it.
 */
export function StartView({
  words,
  onTouch,
  onPhoto,
  onReach,
}: {
  words: StartWords;
  onTouch: () => void;
  onPhoto: () => void;
  onReach: () => void;
}) {
  const { demo } = useHome();
  const box = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState<Demo | null>(null);
  const awake = usePagesAwake();
  const markAt = useMarks(words);
  const own = useRef<{ nodes: Node[]; text: string } | null>(null);

  // After every draw: another page or layout has its words in new places.
  useEffect(() => {
    if (!awake || !box.current) return;
    for (const el of box.current.querySelectorAll<HTMLElement>('[data-edit]')) {
      const mark = markAt(sectionOf(el), el.dataset.edit ?? '');
      if (!mark) continue;
      if (!el.isContentEditable) {
        el.contentEditable = 'true';
        el.role = 'textbox';
        el.tabIndex = 0;
        el.spellcheck = false;
      }
      el.ariaLabel = mark.label;
      el.toggleAttribute('data-sample', mark.sample);
    }
  });

  const typedOn = (target: EventTarget) => {
    const el = target as HTMLElement;
    return el.isContentEditable && el.dataset.edit
      ? markAt(sectionOf(el), el.dataset.edit)
      : null;
  };

  return (
    <div
      ref={box}
      className="st-page"
      role="group"
      aria-label={words.page}
      onClickCapture={(event: MouseEvent) => {
        onTouch();
        const el = event.target as HTMLElement;
        const section = sectionOf(el);
        if (section === 'tips') onReach();
        else if (
          section === 'profile' &&
          el.closest('[data-edit="avatar"], [data-part="avatar"], img')
        )
          onPhoto();
      }}
      onFocus={({ target }: FocusEvent) => {
        if (!typedOn(target)) return;
        onTouch();
        own.current = {
          nodes: [...target.childNodes],
          text: target.textContent ?? '',
        };
        setHeld(demo);
      }}
      onKeyDown={(event: KeyboardEvent) => {
        if (event.key !== 'Enter' || !typedOn(event.target)) return;
        event.preventDefault();
        (event.target as HTMLElement).blur();
      }}
      onPaste={(event: ClipboardEvent) => {
        if (!typedOn(event.target)) return;
        // Only the words, never the look they were copied with.
        event.preventDefault();
        const text = event.clipboardData.getData('text/plain');
        document.execCommand('insertText', false, text.replace(/\s+/g, ' '));
      }}
      onBlur={({ target }: FocusEvent) => {
        const was = own.current;
        if (!was) return;
        const mark = typedOn(target);
        const text = (target.textContent ?? '').replace(/\s+/g, ' ').trim();
        own.current = null;
        // React's own text goes back, for the page to change from.
        const first = was.nodes.find((node) => node instanceof Text);
        if (first && was.nodes.length === 1) first.nodeValue = was.text;
        target.replaceChildren(...was.nodes);
        setHeld(null);
        if (mark && text && text !== was.text) mark.put(text.slice(0, 80));
      }}
    >
      <CreatorPage
        key={demo.person}
        demo={held ?? demo}
        inHtml
        wide
        parts={{
          over: (section) =>
            section === 'profile' && !demo.own?.photo ? (
              <button type="button" className="st-pic" onClick={onPhoto}>
                {words.addPhoto}
              </button>
            ) : null,
        }}
      />
    </div>
  );
}
