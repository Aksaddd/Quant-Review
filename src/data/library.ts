/**
 * The library — every book on Quant Review, described once.
 *
 * Drives the Eureka-style surfaces: the landing page catalog, the
 * "Studying Now" library shelf, the sidebar's book list and the book
 * toolbar shown on every /read route. Cover colors and art follow the
 * Eureka cover recipe (a two-stop gradient, a spine highlight and a line
 * illustration drawn in a 200 × 200 box).
 */
import { textbookProblems } from '@/data/chapters';
import { chapter2Problems } from '@/data/problems';
import { aopsVol1Chapters, AOPS_VOL1_TOTAL_CHAPTERS } from '@/data/aops-vol1';
import { effectiveCppItems, effectiveCppChapters } from '@/data/effective-cpp';
import { cpHandbookChapters, cpHandbookParts } from '@/data/competitive-programmers-handbook';

export type BookId = 'zhou' | 'aops' | 'ecpp' | 'cph';

export interface Book {
  id: BookId;
  /** Short label used in toolbars and the cover's kicker line. */
  short: string;
  title: string;
  author: string;
  subject: 'Quant Interviews' | 'Mathematics' | 'Programming';
  /** The book's home page. */
  href: string;
  /** Every route prefix that belongs to the book (for the toolbar + "Continue"). */
  prefixes: string[];
  blurb: string;
  stats: string;
  /** Cover gradient: [top-left, bottom-right]. */
  cover: [string, string];
  /** Inline SVG markup drawn in a 200 × 200 viewBox. */
  art: string;
}

const zhouProblemCount = chapter2Problems.length + textbookProblems.length;

export const BOOKS: Book[] = [
  {
    id: 'zhou',
    short: 'Quant Interviews',
    title: 'A Practical Guide to Quantitative Finance Interviews',
    author: 'Xinfeng Zhou',
    subject: 'Quant Interviews',
    href: '/read/zhou',
    prefixes: ['/read/zhou', '/read/chapter-'],
    blurb:
      'Brain teasers, calculus, probability, stochastic processes, finance and algorithms: every problem interactive, tracked and spaced.',
    stats: `7 chapters · ${zhouProblemCount} problems`,
    cover: ['#1e5a6e', '#0b1f2c'],
    art: `<g fill="none" stroke="#f3e3b5" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 158 C 58 158, 66 52, 100 52 C 134 52, 142 158, 182 158"/>
      <path d="M100 52 V158" stroke-dasharray="4 7" opacity=".6"/>
      <path d="M18 168 H182" opacity=".55"/>
    </g>
    <rect x="128" y="62" width="40" height="40" rx="8" fill="#f3e3b5" transform="rotate(14 148 82)"/>
    <g fill="#0b1f2c"><circle cx="140" cy="74" r="4"/><circle cx="156" cy="90" r="4"/><circle cx="148" cy="82" r="4"/></g>
    <circle cx="100" cy="52" r="6" fill="#ffd27a"/>`,
  },
  {
    id: 'aops',
    short: 'AoPS Vol. 1',
    title: 'The Art of Problem Solving: The Basics',
    author: 'Sandor Lehoczky & Richard Rusczyk',
    subject: 'Mathematics',
    href: '/read/aops-vol1',
    prefixes: ['/read/aops-vol1'],
    blurb:
      'Algebra, number theory, geometry, counting and probability: the classic contest-math foundation, chapter by chapter with every figure redrawn.',
    stats:
      aopsVol1Chapters.length >= AOPS_VOL1_TOTAL_CHAPTERS
        ? `${AOPS_VOL1_TOTAL_CHAPTERS} chapters`
        : `${aopsVol1Chapters.length} of ${AOPS_VOL1_TOTAL_CHAPTERS} chapters`,
    cover: ['#8a4220', '#3a160a'],
    art: `<g fill="none" stroke="#f6d9b8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M40 160 L100 46 L160 160 Z"/>
      <circle cx="100" cy="122" r="38" opacity=".85"/>
      <path d="M100 46 V160" stroke-dasharray="4 7" opacity=".6"/>
    </g>
    <g fill="#ffd27a"><circle cx="40" cy="160" r="6"/><circle cx="100" cy="46" r="6"/><circle cx="160" cy="160" r="6"/></g>`,
  },
  {
    id: 'ecpp',
    short: 'Effective C++',
    title: 'Effective C++',
    author: 'Scott Meyers',
    subject: 'Programming',
    href: '/read/effective-cpp',
    prefixes: ['/read/effective-cpp'],
    blurb:
      '55 specific ways to improve your programs and designs, each item with code, a checklist and the rules of thumb to keep.',
    stats: `${effectiveCppItems.length} items · ${effectiveCppChapters.length} chapters`,
    cover: ['#3b3f9a', '#15173f'],
    art: `<g fill="none" stroke="#d9dcff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M62 50 C 44 50, 50 92, 34 100 C 50 108, 44 150, 62 150"/>
      <path d="M138 50 C 156 50, 150 92, 166 100 C 150 108, 156 150, 138 150"/>
    </g>
    <g stroke="#ffd27a" stroke-width="5" stroke-linecap="round">
      <path d="M78 100 H102 M90 88 V112"/><path d="M110 100 H134 M122 88 V112"/>
    </g>`,
  },
  {
    id: 'cph',
    short: 'CP Handbook',
    title: "Competitive Programmer's Handbook",
    author: 'Antti Laaksonen',
    subject: 'Programming',
    href: '/read/competitive-programmers-handbook',
    prefixes: ['/read/competitive-programmers-handbook'],
    blurb:
      'Sorting, dynamic programming, graphs, trees and the algorithm design techniques interviewers reach for, with worked code.',
    stats: `${cpHandbookChapters.length} chapters · ${cpHandbookParts.length} parts`,
    cover: ['#2c6a44', '#0f2a1a'],
    art: `<g stroke="#cdeccf" stroke-width="3" stroke-linecap="round" opacity=".9">
      <path d="M100 44 L58 96 M100 44 L142 96 M58 96 L36 150 M58 96 L80 150 M142 96 L164 150"/>
    </g>
    <g fill="#0f2a1a" stroke="#cdeccf" stroke-width="3">
      <circle cx="58" cy="96" r="12"/><circle cx="142" cy="96" r="12"/>
      <circle cx="36" cy="150" r="10"/><circle cx="80" cy="150" r="10"/><circle cx="164" cy="150" r="10"/>
    </g>
    <circle cx="100" cy="44" r="14" fill="#ffd27a"/>`,
  },
];

export const BOOK_BY_ID: Record<BookId, Book> = Object.fromEntries(BOOKS.map((b) => [b.id, b])) as Record<
  BookId,
  Book
>;

export const SUBJECTS: Book['subject'][] = ['Quant Interviews', 'Mathematics', 'Programming'];

/** The book a pathname belongs to, if any. */
export function bookForPath(pathname: string | null | undefined): Book | null {
  if (!pathname) return null;
  return BOOKS.find((b) => b.prefixes.some((p) => pathname.startsWith(p))) ?? null;
}
