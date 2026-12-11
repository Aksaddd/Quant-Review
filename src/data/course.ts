/**
 * The course — Quant Review presented the way Eureka presents a class:
 * a course code, a short line under it, readings as numbered chapters,
 * and a drill built from every multiple-choice problem in the guide.
 */
import type { Problem } from '@/lib/types';
import { chapter2Problems, SECTIONS } from '@/data/problems';
import { textbookChapters, chaptersByNumber } from '@/data/chapters';

export const COURSE = {
  code: 'QUANT 101',
  title: 'Quant Interview Prep',
  line: 'QUANT 101 · Quant Interview Prep · Xinfeng Zhou’s guide',
  book: 'A Practical Guide to Quantitative Finance Interviews',
  author: 'Xinfeng Zhou',
};

export interface CourseUnit {
  /** The guide's own section id, e.g. "2.4". */
  id: string;
  title: string;
  problems: Problem[];
}

export interface CourseChapter {
  number: number;
  title: string;
  short: string;
  href: string;
  blurb: string;
  units: CourseUnit[];
  problems: Problem[];
  /** Eureka's numbered square: a two-stop gradient. */
  color: [string, string];
}

const COLORS: [string, string][] = [
  ['#4aa8ff', '#0a6cf0'],
  ['#7d7bff', '#4b49d6'],
  ['#c77dff', '#9b3fe0'],
  ['#ff6b8b', '#e6284f'],
  ['#ff6a5c', '#e03a2a'],
  ['#ffb340', '#f08a00'],
  ['#ffe066', '#f2c500'],
];

const SHORT: Record<number, string> = {
  1: 'General Principles',
  2: 'Brain Teasers',
  3: 'Calculus & Linear Algebra',
  4: 'Probability',
  5: 'Stochastic Processes',
  6: 'Finance',
  7: 'Algorithms',
};

export const COURSE_CHAPTERS: CourseChapter[] = [
  {
    number: 1,
    title: 'General Principles',
    short: SHORT[1],
    href: '/read/chapter-1',
    blurb: 'The five principles that separate candidates who get offers from those who don’t.',
    units: [],
    problems: [],
    color: COLORS[0],
  },
  {
    number: 2,
    title: 'Brain Teasers',
    short: SHORT[2],
    href: '/read/chapter-2',
    blurb: 'Simplification, symmetry, pigeonholes, induction: nine ways into a puzzle.',
    units: SECTIONS.map((s) => ({
      id: s.id,
      title: s.title,
      problems: chapter2Problems.filter((p) => p.section === s.id),
    })),
    problems: chapter2Problems,
    color: COLORS[1],
  },
  ...textbookChapters.map((c, i) => {
    const units = c.sections.map((s) => ({
      id: s.id,
      title: s.title,
      problems: s.blocks.filter((b) => b.kind === 'problem').map((b) => (b as { problem: Problem }).problem),
    }));
    return {
      number: c.number,
      title: c.title,
      short: SHORT[c.number] ?? c.title,
      href: `/read/chapter-${c.number}`,
      blurb: chaptersByNumber[c.number]?.overview?.split('. ')[0]?.replace(/\*|`/g, '') + '.',
      units,
      problems: units.flatMap((u) => u.problems),
      color: COLORS[(i + 2) % COLORS.length],
    } satisfies CourseChapter;
  }),
];

export const CHAPTER_BY_NUMBER: Record<number, CourseChapter> = Object.fromEntries(
  COURSE_CHAPTERS.map((c) => [c.number, c])
);

/** Every problem with multiple-choice answers: the drill and mock-exam pool. */
export const DRILL_POOL: Problem[] = COURSE_CHAPTERS.flatMap((c) => c.problems).filter(
  (p) => (p.choices?.length ?? 0) >= 2
);

export const DRILL_BY_ID: Record<string, Problem> = Object.fromEntries(DRILL_POOL.map((p) => [p.id, p]));

/** Drill subjects: one per chapter that has questions. */
export const DRILL_SUBJECTS = COURSE_CHAPTERS.filter((c) => c.problems.some((p) => DRILL_BY_ID[p.id])).map((c) => ({
  id: String(c.number),
  title: c.short,
  chapter: c.number,
  ids: c.problems.filter((p) => DRILL_BY_ID[p.id]).map((p) => p.id),
}));

/** A small deterministic PRNG, so anything "random" renders the same on server and client. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(list: T[], seed: number): T[] {
  const rnd = mulberry32(seed);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const todayKey = () => new Date().toISOString().slice(0, 10);
