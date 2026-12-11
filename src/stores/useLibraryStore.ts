'use client';

/**
 * Library state — what Eureka keeps per class, kept here per book:
 * when each book was last opened (drives "Continue" and the NEW badge),
 * the last page read inside it (so Continue lands where you left off),
 * and the books marked as favorites.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { BookId } from '@/data/library';

interface LibraryState {
  opened: Partial<Record<BookId, number>>;
  lastPath: Partial<Record<BookId, string>>;
  favorites: BookId[];
  markOpened: (id: BookId, path: string) => void;
  toggleFavorite: (id: BookId) => void;
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set) => ({
      opened: {},
      lastPath: {},
      favorites: [],
      markOpened: (id, path) =>
        set((s) => ({
          opened: { ...s.opened, [id]: Date.now() },
          lastPath: { ...s.lastPath, [id]: path },
        })),
      toggleFavorite: (id) =>
        set((s) => ({
          favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id],
        })),
    }),
    { name: 'qr:library', version: 1 }
  )
);

/** The book opened most recently, if any. */
export function lastOpenedBook(opened: LibraryState['opened']): BookId | null {
  let best: BookId | null = null;
  let at = 0;
  for (const [id, t] of Object.entries(opened) as [BookId, number][]) {
    if (t > at) { at = t; best = id; }
  }
  return best;
}
