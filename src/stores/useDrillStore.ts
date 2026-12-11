'use client';

/**
 * Drill, review list and mock exams — what Eureka keeps per class:
 * the last answer to each question, the questions marked mastered or
 * for review, the exams taken, the exam in progress and a daily count.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { todayKey } from '@/data/course';

export interface DrillAnswer {
  pick: string;
  correct: boolean;
  at: number;
}

export interface MockExam {
  ids: string[];
  picks: Record<string, string>;
  flags: string[];
  startedAt: number;
  timer: boolean;
  instant: boolean;
  /** Set when the exam is submitted; the exam stays until a new one starts, to show its results. */
  done?: { right: number; seconds: number };
}

export interface MockResult {
  at: number;
  size: number;
  right: number;
  seconds: number;
}

interface DrillState {
  answers: Record<string, DrillAnswer>;
  mastered: string[];
  review: string[];
  daily: Record<string, number>;
  exam: MockExam | null;
  results: MockResult[];

  answer: (id: string, pick: string, correct: boolean) => void;
  toggleMastered: (id: string) => void;
  toggleReview: (id: string) => void;
  addReview: (ids: string[]) => void;

  startExam: (ids: string[], timer: boolean, instant: boolean) => void;
  pickExam: (id: string, pick: string) => void;
  flagExam: (id: string) => void;
  finishExam: (right: number) => void;
  abandonExam: () => void;
}

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

export const useDrillStore = create<DrillState>()(
  persist(
    (set) => ({
      answers: {},
      mastered: [],
      review: [],
      daily: {},
      exam: null,
      results: [],

      answer: (id, pick, correct) =>
        set((s) => {
          const day = todayKey();
          return {
            answers: { ...s.answers, [id]: { pick, correct, at: Date.now() } },
            daily: { ...s.daily, [day]: (s.daily[day] ?? 0) + 1 },
          };
        }),
      toggleMastered: (id) => set((s) => ({ mastered: toggle(s.mastered, id) })),
      toggleReview: (id) => set((s) => ({ review: toggle(s.review, id) })),
      addReview: (ids) => set((s) => ({ review: Array.from(new Set([...s.review, ...ids])) })),

      startExam: (ids, timer, instant) =>
        set({ exam: { ids, picks: {}, flags: [], startedAt: Date.now(), timer, instant } }),
      pickExam: (id, pick) =>
        set((s) => (s.exam ? { exam: { ...s.exam, picks: { ...s.exam.picks, [id]: pick } } } : {})),
      flagExam: (id) => set((s) => (s.exam ? { exam: { ...s.exam, flags: toggle(s.exam.flags, id) } } : {})),
      finishExam: (right) =>
        set((s) =>
          s.exam && !s.exam.done
            ? {
                exam: { ...s.exam, done: { right, seconds: Math.round((Date.now() - s.exam.startedAt) / 1000) } },
                results: [
                  ...s.results,
                  {
                    at: Date.now(),
                    size: s.exam.ids.length,
                    right,
                    seconds: Math.round((Date.now() - s.exam.startedAt) / 1000),
                  },
                ],
                review: Array.from(new Set([...s.review, ...s.exam.flags])),
              }
            : {}
        ),
      abandonExam: () => set({ exam: null }),
    }),
    { name: 'qr:drill', version: 1 }
  )
);

/** The number of days in a row, ending today or yesterday, with at least one answer. */
export function drillStreak(daily: Record<string, number>): number {
  let n = 0;
  const d = new Date();
  if (!daily[d.toISOString().slice(0, 10)]) d.setDate(d.getDate() - 1);
  while (daily[d.toISOString().slice(0, 10)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
