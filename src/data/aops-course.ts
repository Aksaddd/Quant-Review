/**
 * MATH 101 — AoPS Vol. 1 presented as a Eureka class, the way QUANT 101
 * presents Zhou's guide: a course code, a line under it, the readings as
 * numbered chapters grouped into parts, and a syllabus.
 *
 * Client-safe: no fs. Section lists are parsed from the chapter markdown
 * on the server (see src/lib/aops-sections.ts).
 */
import { aopsVol1Chapters, type AopsChapter } from '@/data/aops-vol1';

export const AOPS_BASE = '/read/aops-vol1';

export const AOPS_COURSE = {
  code: 'MATH 101',
  title: 'The Basics of Problem Solving',
  line: 'MATH 101 · The Basics of Problem Solving · AoPS Vol. 1',
  book: 'The Art of Problem Solving, Volume 1: The Basics',
  author: 'Sandor Lehoczky & Richard Rusczyk',
};

export const aopsHref = {
  home: AOPS_BASE,
  readings: `${AOPS_BASE}/readings`,
  syllabus: `${AOPS_BASE}/syllabus`,
  chapter: (n: number) => `${AOPS_BASE}/${n}`,
};

/** Eureka's numbered squares, one gradient per part. */
const PART_COLORS: [string, string][] = [
  ['#4aa8ff', '#0a6cf0'],
  ['#ff6a5c', '#e03a2a'],
  ['#c77dff', '#9b3fe0'],
];

export interface AopsPart {
  id: string;
  title: string;
  blurb: string;
  chapters: number[];
  color: [string, string];
}

export const AOPS_PARTS: AopsPart[] = [
  {
    id: 'algebra',
    title: 'Algebra & Number',
    blurb: 'Exponents, complex numbers, equations, proportions, integers, quadratics and factoring.',
    chapters: [1, 2, 3, 4, 5, 6, 7, 8],
    color: PART_COLORS[0],
  },
  {
    id: 'geometry',
    title: 'Geometry',
    blurb: 'Circles, angles, triangles, polygons, areas, coordinates, solids and transformations.',
    chapters: [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
    color: PART_COLORS[1],
  },
  {
    id: 'beyond',
    title: 'Functions, Counting & Proof',
    blurb: 'Functions, inequalities, sequences, counting, probability, sets and writing proofs.',
    chapters: [21, 22, 23, 24, 25, 26, 27, 28, 29],
    color: PART_COLORS[2],
  },
];

export const PART_OF_CHAPTER: Record<number, AopsPart> = Object.fromEntries(
  AOPS_PARTS.flatMap((p) => p.chapters.map((n) => [n, p])),
);

export interface AopsCourseChapter extends AopsChapter {
  href: string;
  color: [string, string];
  part: AopsPart;
  pages: number;
}

export const AOPS_COURSE_CHAPTERS: AopsCourseChapter[] = aopsVol1Chapters.map((c) => ({
  ...c,
  href: aopsHref.chapter(c.number),
  color: PART_OF_CHAPTER[c.number]?.color ?? PART_COLORS[0],
  part: PART_OF_CHAPTER[c.number] ?? AOPS_PARTS[0],
  pages: c.bookPages[1] - c.bookPages[0] + 1,
}));

export const AOPS_TOTAL_PAGES = AOPS_COURSE_CHAPTERS.reduce((n, c) => n + c.pages, 0);

/** Is this pathname inside the MATH 101 course? */
export const isAopsPath = (p: string) => p === AOPS_BASE || p.startsWith(`${AOPS_BASE}/`);
