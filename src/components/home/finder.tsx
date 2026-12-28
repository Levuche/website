'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from 'react';
import { Getting } from '@/components/home/creator-page';
import { useHome } from '@/components/home/home-demo';

let Picker: ComponentType | null = null;

/** Gets the list of everyone (people-picker.tsx). False if it didn't come. */
export const fetchPicker = () =>
  import('@/components/home/people-picker').then(
    (loaded) => {
      Picker = loaded.default;
      return true;
    },
    () => false
  );

/**
 * "What do you do?": opens on the press itself. If the list isn't here yet,
 * it opens empty and says so.
 */
export function Finder() {
  const { stopFinding } = useHome();
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<'getting' | 'here' | 'failed'>(
    Picker ? 'here' : 'getting'
  );
  const get = useCallback(
    () =>
      fetchPicker().then((came) => {
        if (!came) return setState('failed');
        // It opens in this one's place, so this one goes first. The button
        // that opened it gets the focus back, for the list to return to.
        dialog.current?.close();
        setState('here');
      }),
    []
  );
  useEffect(() => {
    if (Picker) return;
    dialog.current?.showModal();
    void get();
  }, [get]);
  if (state === 'here' && Picker) return <Picker />;
  return (
    <dialog
      ref={dialog}
      className="keep find"
      aria-labelledby="find-title"
      onCancel={stopFinding}
      onClick={(event) => {
        if (event.target === dialog.current) stopFinding();
      }}
    >
      <div className="top">
        <h2 id="find-title">What do you do?</h2>
        <button
          type="button"
          className="x"
          aria-label="Close"
          onClick={() => {
            dialog.current?.close();
            stopFinding();
          }}
        >
          ×
        </button>
      </div>
      <div className="wt" role="status">
        {state === 'failed' ? (
          <>
            <p>The list didn’t load. Check your connection.</p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setState('getting');
                void get();
              }}
            >
              Try again
            </button>
          </>
        ) : (
          <>
            <Getting />
            <p>Getting the list…</p>
          </>
        )}
      </div>
    </dialog>
  );
}
