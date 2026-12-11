'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, Settings, type LucideIcon } from 'lucide-react';
import { clsx } from 'clsx';
import { COURSE } from '@/data/course';
import { AOPS_COURSE, aopsHref, isAopsPath } from '@/data/aops-course';
import { useProgress } from '@/components/providers/ProgressProvider';
import { useDrillStore } from '@/stores/useDrillStore';
import {
  ReadingsIcon, MasteryIcon, DrillIcon, CardsIcon, MockIcon, SyllabusIcon, LibraryIcon, ReviewIcon,
} from '@/components/course/CourseIcons';

interface Tool {
  href: string;
  label: string;
  icon: LucideIcon | ((p: { size?: number }) => React.ReactElement);
  match: (p: string) => boolean;
  badge?: 'cards' | 'review';
}

const LIBRARY_PREFIXES = ['/library', '/read/effective-cpp', '/read/competitive-programmers-handbook'];

export const COURSE_TOOLS: Tool[] = [
  { href: '/read', label: 'Readings', icon: ReadingsIcon, match: (p) => p === '/read' || p.startsWith('/read/chapter-') },
  { href: '/mastery', label: 'Mastery', icon: MasteryIcon, match: (p) => p.startsWith('/mastery') },
  { href: '/drill', label: 'Drill', icon: DrillIcon, match: (p) => p.startsWith('/drill') },
  { href: '/flashcards', label: 'Flashcards', icon: CardsIcon, match: (p) => p.startsWith('/flashcards'), badge: 'cards' },
  { href: '/mock', label: 'Mock Exam', icon: MockIcon, match: (p) => p.startsWith('/mock') },
  { href: '/syllabus', label: 'Syllabus', icon: SyllabusIcon, match: (p) => p.startsWith('/syllabus') },
  { href: '/library', label: 'Library', icon: LibraryIcon, match: (p) => LIBRARY_PREFIXES.some((x) => p.startsWith(x)) },
  { href: '/review', label: 'Review List', icon: ReviewIcon, match: (p) => p.startsWith('/review'), badge: 'review' },
];

/** MATH 101 (AoPS Vol. 1): readings and a syllabus; the drill tools belong to QUANT 101. */
export const AOPS_TOOLS: Tool[] = [
  {
    href: aopsHref.readings, label: 'Readings', icon: ReadingsIcon,
    match: (p) => p.startsWith(aopsHref.readings) || /^\/read\/aops-vol1\/\d+/.test(p),
  },
  { href: aopsHref.syllabus, label: 'Syllabus', icon: SyllabusIcon, match: (p) => p.startsWith(aopsHref.syllabus) },
  { href: '/library', label: 'Library', icon: LibraryIcon, match: (p) => p.startsWith('/library') },
];

/**
 * The bar across the top of the course, as in a Eureka class: a dark pill
 * back to the front page, the course code, every tool as an icon with its
 * name under it, and Settings at the far right.
 */
export default function CourseBar() {
  const pathname = usePathname() ?? '';
  const { reviewDue, newCardsQueue } = useProgress();
  const marked = useDrillStore((s) => s.review.length);
  const due = reviewDue.length + newCardsQueue.length;
  const aops = isAopsPath(pathname);
  const code = aops ? AOPS_COURSE.code : COURSE.code;
  const codeHref = aops ? aopsHref.home : '/dashboard';
  const tools = aops ? AOPS_TOOLS : COURSE_TOOLS;

  return (
    <header className="eu-classbar">
      <div className="eu-classbar-in">
        <Link href="/" className="eu-home" aria-label="Quant Review front page">
          <LayoutGrid size={12} strokeWidth={2.6} /> <span className="lbl">Quant Review</span>
        </Link>
        <Link href={codeHref} className="eu-code" aria-current={pathname === codeHref ? 'page' : undefined}>
          {code}
        </Link>

        <nav className="eu-tools-row" aria-label="Course tools">
          {tools.map((t) => {
            const on = t.match(pathname);
            const Icon = t.icon;
            const count = t.badge === 'cards' ? due : t.badge === 'review' ? marked : 0;
            return (
              <Link key={t.href} href={t.href} className={clsx('eu-ctool', on && 'on')} aria-current={on ? 'page' : undefined}>
                <span className="ic">
                  <Icon size={24} />
                  {count > 0 && <i className="dot">{count > 99 ? '99+' : count}</i>}
                </span>
                <span className="nm">{t.label}</span>
              </Link>
            );
          })}
        </nav>

        <Link href="/settings" className={clsx('eu-gear', pathname.startsWith('/settings') && 'on')} aria-label="Settings">
          <Settings size={19} strokeWidth={1.6} />
        </Link>
      </div>
    </header>
  );
}
