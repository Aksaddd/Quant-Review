'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { LayoutGrid, BookOpen, ListTree, Layers, Search, Settings, Home } from 'lucide-react';
import { clsx } from 'clsx';
import type { Book } from '@/data/library';
import { useLibraryStore } from '@/stores/useLibraryStore';
import { useProgress } from '@/components/providers/ProgressProvider';

interface BookBarProps {
  book: Book;
  onOpenContents: () => void;
}

/**
 * The bar across the top of every book, after Eureka's class bar: a dark
 * pill back to the library, the book's name, then its tools as icons with
 * labels, and Settings at the far right.
 */
export default function BookBar({ book, onOpenContents }: BookBarProps) {
  const pathname = usePathname();
  const markOpened = useLibraryStore((s) => s.markOpened);
  const { reviewDue, newCardsQueue } = useProgress();
  const due = reviewDue.length + newCardsQueue.length;

  // Remember the page so the library's "Continue" lands here next time.
  useEffect(() => {
    markOpened(book.id, pathname);
  }, [book.id, pathname, markOpened]);

  const onHome = pathname === book.href;
  const firstRead =
    book.id === 'zhou' ? '/read/chapter-1'
    : book.id === 'aops' ? '/read/aops-vol1/1'
    : book.id === 'ecpp' ? '/read/effective-cpp/1'
    : '/read/competitive-programmers-handbook/1';
  const readingNow = !onHome;

  return (
    <header className="eu-bookbar">
      <Link href="/dashboard" className="eu-home" aria-label="Back to your library">
        <LayoutGrid size={13} strokeWidth={2.4} /> Library
      </Link>
      <Link href={book.href} className="eu-booktitle" title={book.title}>{book.short}</Link>

      <nav className="eu-booktools" aria-label={`${book.short} tools`}>
        <Link href={book.href} className={clsx('eu-tool opt', onHome && 'on')} aria-current={onHome ? 'page' : undefined}>
          <Home size={22} strokeWidth={1.6} /><span>Overview</span>
        </Link>
        <Link href={readingNow ? pathname : firstRead} className={clsx('eu-tool', readingNow && 'on')}>
          <BookOpen size={22} strokeWidth={1.6} /><span>Read</span>
        </Link>
        <button type="button" className="eu-tool" onClick={onOpenContents}>
          <ListTree size={22} strokeWidth={1.6} /><span>Contents</span>
        </button>
        <Link href="/flashcards" className="eu-tool relative">
          <Layers size={22} strokeWidth={1.6} className={due > 0 ? 'ac' : undefined} />
          <span>Flashcards{due > 0 ? ` · ${due}` : ''}</span>
        </Link>
        <button
          type="button"
          className="eu-tool opt"
          onClick={() => window.dispatchEvent(new Event('eureka:toggle-command-bar'))}
        >
          <Search size={22} strokeWidth={1.6} /><span>Search</span>
        </button>
      </nav>

      <Link href="/settings" className="eu-gear" aria-label="Settings">
        <Settings size={19} strokeWidth={1.7} />
      </Link>
    </header>
  );
}
