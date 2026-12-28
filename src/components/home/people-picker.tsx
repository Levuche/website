'use client';

import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { useHome } from '@/components/home/home-demo';
import { GROUPS, type GroupId, type Listed } from '@/lib/home/niches/index';
import { fetchAhead, fetchPage } from '@/lib/home/niches/load';

const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f’']/g, '');

/** "a budgeting coach" on a button: "Budgeting coach". */
const label = (who: string) => {
  const words = who.replace(/^(in )?an? /, '');
  return words[0].toUpperCase() + words.slice(1);
};

/** Each word they typed starts a word of the person's. */
function found(query: string) {
  const typed = plain(query)
    .split(/[^a-z0-9]+/)
    .filter((word) => word && !['a', 'an', 'im', 'i', 'the'].includes(word));
  if (!typed.length) return GROUPS;
  const fits = ({ who, words }: Listed, group: string) => {
    const own = plain(`${who} ${words} ${group}`).split(/[^a-z0-9]+/);
    return typed.every((word) => own.some((one) => one.startsWith(word)));
  };
  return GROUPS.map((group) => ({
    ...group,
    people: group.people.filter((one) => fits(one, group.label)),
  })).filter((group) => group.people.length);
}

/** The search for what a visitor does: everyone they can start from. */
export default function PeoplePicker() {
  const { demo, coming, become, stopFinding } = useHome();
  const dialog = useRef<HTMLDialogElement>(null);
  const box = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const asked = useDeferredValue(query);
  const groups = useMemo(() => found(asked), [asked]);
  const count = groups.reduce((sum, { people }) => sum + people.length, 0);

  useEffect(() => {
    dialog.current?.showModal();
    // Ready to type with a keyboard. On a touch screen its own keyboard would
    // cover the groups, so it waits for a tap on the box.
    if (window.matchMedia('(hover: hover)').matches) box.current?.focus();
    else dialog.current?.focus();
    // What draws their pages, ready by the time one is picked.
    import('@/lib/home/niche').catch(() => {});
    void fetchAhead();
  }, []);

  // The list closes on the press. The phone says the page is on its way.
  const pick = (group: GroupId, { id, who }: Listed) => {
    dialog.current?.close();
    become({ person: id, who, group });
  };

  // The arrow keys go through the people; typing goes back to the box.
  const onKey = (event: KeyboardEvent) => {
    // In a search box with words in it, Escape only empties the box first.
    if (event.key === 'Escape') {
      event.preventDefault();
      dialog.current?.close();
      return;
    }
    const down = event.key === 'ArrowDown';
    if (!down && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const stops = [
      ...(dialog.current?.querySelectorAll<HTMLElement>('input, [data-who]') ??
        []),
    ];
    const at = stops.indexOf(document.activeElement as HTMLElement);
    stops[
      Math.min(stops.length - 1, Math.max(0, at + (down ? 1 : -1)))
    ]?.focus();
  };

  return (
    <dialog
      ref={dialog}
      className="keep find"
      tabIndex={-1}
      aria-labelledby="find-title"
      onClose={stopFinding}
      onKeyDown={onKey}
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current?.close();
      }}
    >
      <form
        className="top"
        onSubmit={(event) => {
          event.preventDefault();
          const [first] = groups;
          if (first && query.trim()) pick(first.id, first.people[0]);
        }}
      >
        <h2 id="find-title">What do you do?</h2>
        <button
          type="button"
          className="x"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
        <input
          ref={box}
          type="search"
          aria-label="Search for what you do"
          placeholder="Try baker, dog, podcast or nails"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <p className="sr-only" role="status">
          {asked.trim() ? `${count} found` : ''}
        </p>
      </form>
      <div className="all">
        {groups.map((group) => (
          <section key={group.id} aria-labelledby={`find-${group.id}`}>
            <h3 id={`find-${group.id}`}>{group.label}</h3>
            <div>
              {group.people.map((one) => (
                <button
                  key={one.id}
                  type="button"
                  className="chip"
                  data-who={one.id}
                  aria-pressed={(coming ?? demo).person === one.id}
                  // Their page is on its way before the press ends.
                  onPointerDown={() =>
                    void fetchPage(group.id, one.id).catch(() => {})
                  }
                  onClick={() => pick(group.id, one)}
                >
                  {label(one.who)}
                </button>
              ))}
            </div>
          </section>
        ))}
        {count ? null : (
          <p>
            We don’t have “{asked.trim()}” yet. Pick the closest one, then type
            your own words on the page.{' '}
            <button type="button" className="more" onClick={() => setQuery('')}>
              Show everyone
            </button>
          </p>
        )}
      </div>
    </dialog>
  );
}
