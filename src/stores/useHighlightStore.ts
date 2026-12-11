'use client';

/** Reader highlights, kept per document as portable text anchors. */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TextAnchor } from '@/lib/anchors';

export interface Highlight {
  id: string;
  anchor: TextAnchor;
  at: number;
}

interface HighlightState {
  byDoc: Record<string, Highlight[]>;
  add: (doc: string, anchor: TextAnchor) => void;
  remove: (doc: string, ids: string[]) => void;
}

export const useHighlightStore = create<HighlightState>()(
  persist(
    (set) => ({
      byDoc: {},
      add: (doc, anchor) =>
        set((s) => ({
          byDoc: {
            ...s.byDoc,
            [doc]: [...(s.byDoc[doc] ?? []), { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, anchor, at: Date.now() }],
          },
        })),
      remove: (doc, ids) =>
        set((s) => ({ byDoc: { ...s.byDoc, [doc]: (s.byDoc[doc] ?? []).filter((h) => !ids.includes(h.id)) } })),
    }),
    { name: 'qr:highlights', version: 1 },
  ),
);
