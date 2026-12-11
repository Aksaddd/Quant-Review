'use client';

/**
 * MATH 101 progress: the chapters marked as read and the last chapter
 * opened, so the course home can say "Continue" and the readings can
 * show what is done.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AopsState {
  read: number[];
  last: number | null;
  toggleRead: (n: number) => void;
  markRead: (n: number) => void;
  setLast: (n: number) => void;
}

export const useAopsStore = create<AopsState>()(
  persist(
    (set) => ({
      read: [],
      last: null,
      toggleRead: (n) =>
        set((s) => ({ read: s.read.includes(n) ? s.read.filter((x) => x !== n) : [...s.read, n].sort((a, b) => a - b) })),
      markRead: (n) => set((s) => (s.read.includes(n) ? s : { read: [...s.read, n].sort((a, b) => a - b) })),
      setLast: (n) => set({ last: n }),
    }),
    { name: 'qr:aops-course', version: 1 },
  ),
);
