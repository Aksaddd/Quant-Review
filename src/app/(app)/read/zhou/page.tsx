'use client';

import Link from 'next/link';
import { BookOpen, Brain, Layers, Compass } from 'lucide-react';
import { useProgress } from '@/hooks/useProgress';
import { BOOK_BY_ID } from '@/data/library';
import { chapter2Problems } from '@/data/problems';
import { allFlashcards } from '@/data/flashcards';
import BookHomeHead from '@/components/library/BookHomeHead';
import SectionGrid from '@/components/dashboard/SectionGrid';
import ChapterList from '@/components/dashboard/ChapterList';

/** The home of Zhou's guide, laid out like a Eureka class page. */
export default function ZhouHomePage() {
  const book = BOOK_BY_ID.zhou;
  const { sectionStats, reviewDue, newCardsQueue, getProblemStatus } = useProgress();
  const ch2Solved = chapter2Problems.filter((p) => getProblemStatus(p.id) === 'solved').length;
  const due = reviewDue.length + newCardsQueue.length;

  const cards = [
    {
      icon: Compass, title: 'General Principles', href: '/read/chapter-1',
      body: 'Start here. The five principles that separate candidates who get offers from those who don’t.',
      meta: 'Chapter 1 · 5 principles', go: 'Start reading',
    },
    {
      icon: Brain, title: 'Brain Teasers', href: '/read/chapter-2',
      body: 'Every puzzle as an interactive problem: commit to an approach, reveal hints, then the solution.',
      meta: `Chapter 2 · ${ch2Solved} of ${chapter2Problems.length} solved`, go: ch2Solved > 0 ? 'Continue' : 'Start',
    },
    {
      icon: BookOpen, title: 'The Textbook', href: '/read/chapter-3',
      body: 'Calculus and linear algebra, probability, stochastic processes, finance and algorithms.',
      meta: 'Chapters 3–7', go: 'Open',
    },
    {
      icon: Layers, title: 'Flashcards', href: '/flashcards',
      body: 'Every idea as a card. Spaced repetition brings each one back just before you would forget it.',
      meta: due > 0 ? `${due} to review today · ${allFlashcards.length} cards` : `${allFlashcards.length} cards`, go: 'Review',
    },
  ];

  return (
    <div>
      <BookHomeHead book={book} startHref="/read/chapter-2" startLabel="Brain Teasers" />

      <section className="eu-course">
        <div>
          <h2>The course</h2>
          <p className="sub">{book.blurb}</p>
          <div className="eu-cards">
            {cards.map(({ icon: Icon, title, body, meta, href, go }) => (
              <Link key={title} href={href} className="eu-card">
                <Icon size={34} strokeWidth={1.4} />
                <h3>{title}</h3>
                <p>{body}</p>
                <span className="spacer" />
                <span className="meta">{meta}</span>
                <span className="go">{go}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-[940px] mx-auto px-4 sm:px-6 py-12 space-y-12">
        <SectionGrid sections={sectionStats} />
        <ChapterList />
      </div>
    </div>
  );
}
