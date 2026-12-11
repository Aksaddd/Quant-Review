'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Book } from '@/data/library';
import { useLibraryStore } from '@/stores/useLibraryStore';

interface BookHomeHeadProps {
  book: Book;
  /** Where "Start" goes the first time. */
  startHref: string;
  /** What "Start" names the first time, e.g. "Chapter 1". */
  startLabel: string;
  /** The small line above the title. Defaults to author · stats. */
  line?: string;
}

/**
 * The top of a book's home, after Eureka's class page: a quiet line naming
 * the book, its title, and one large dark pill to start (or continue).
 */
export default function BookHomeHead({ book, startHref, startLabel, line }: BookHomeHeadProps) {
  const lastPath = useLibraryStore((s) => s.lastPath[book.id]);
  const [resume, setResume] = useState<string | null>(null);
  useEffect(() => {
    if (lastPath && lastPath !== book.href) setResume(lastPath);
  }, [lastPath, book.href]);

  return (
    <section className="eu-classhead">
      <p className="line">{line ?? `${book.author} · ${book.stats}`}</p>
      <h1>{book.title}</h1>
      {resume ? (
        <Link href={resume} className="eu-start">Continue: <b>where you left off</b></Link>
      ) : (
        <Link href={startHref} className="eu-start">Start: <b>{startLabel}</b></Link>
      )}
    </section>
  );
}
