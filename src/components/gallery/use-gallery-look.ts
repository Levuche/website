'use client';

import { useSyncExternalStore } from 'react';
import { DEFAULT_LOOK, readLook, type GalleryLook } from './theme';

/*
 * The look the gallery shows blocks in, kept in this browser so it carries
 * from the gallery to a block's page and back. The server and the browser's
 * first render show the default look; the browser then shows the saved one.
 * Where storage is blocked, the look still changes, for this visit.
 */

const KEY = 'levuche-gallery-look';
const listeners = new Set<() => void>();
let memory: string | null = null;
let last: { raw: string | null; look: GalleryLook } = {
  raw: null,
  look: DEFAULT_LOOK,
};

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}

function snapshot(): GalleryLook {
  const raw = readRaw();
  if (raw === last.raw) return last.look;
  let look = DEFAULT_LOOK;
  try {
    look = raw ? readLook(JSON.parse(raw)) : DEFAULT_LOOK;
  } catch {
    look = DEFAULT_LOOK;
  }
  last = { raw, look };
  return look;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function save(look: GalleryLook) {
  const raw = JSON.stringify(look);
  memory = raw;
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // Kept in memory for this visit.
  }
  for (const listener of listeners) listener();
}

/** The gallery's look, a way to change part of it, and a way to start over. */
export function useGalleryLook(): [
  GalleryLook,
  (change: Partial<GalleryLook>) => void,
  () => void,
] {
  const look = useSyncExternalStore(subscribe, snapshot, () => DEFAULT_LOOK);
  return [look, changeLook, resetLook];
}

const changeLook = (change: Partial<GalleryLook>) =>
  save({ ...snapshot(), ...change });
const resetLook = () => save(DEFAULT_LOOK);
