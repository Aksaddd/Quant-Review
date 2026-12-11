'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { BookOpen, Brain, Layers, Repeat, Search, User } from 'lucide-react';
import { BOOKS, SUBJECTS } from '@/data/library';
import BookCover from '@/components/library/BookCover';

/**
 * The front page, in Eureka's flow:
 *   1. A night sky with a serif wordmark, one way in and a search.
 *   2. "Find your book." — the library as covers on the same sky.
 *   3. "What is Quant Review?" — four steps, then a glimpse of a problem.
 *   4. A last call to open the library.
 */
export default function EurekaLanding() {
  const [q, setQ] = useState('');
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return null;
    return BOOKS.filter((b) =>
      [b.title, b.short, b.author, b.subject, b.blurb].some((f) => f.toLowerCase().includes(s))
    );
  }, [q]);

  return (
    <div className="eu-night min-h-screen">
      <div className="eu-sky" aria-hidden>
        <div className="eu-stars" />
        <div className="eu-stars2" />
        <div className="eu-stars3" />
        <div className="eu-shoot" />
      </div>

      {/* Top bar */}
      <header className="eu-top">
        <Link href="/" className="brand" aria-label="Quant Review home">Quant Review</Link>
        <nav aria-label="Site">
          <a href="#about">What is Quant Review?</a>
          <a href="#how">How it works</a>
          <a href="#books">Books</a>
          <Link href="/flashcards">Flashcards</Link>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/login" className="eu-acct">
            <User size={18} strokeWidth={1.7} /> Log in
          </Link>
          <Link href="/dashboard" className="eu-toplink hidden sm:inline">QUANT 101</Link>
        </div>
      </header>

      {/* 1. Hero */}
      <section className="eu-hero">
        <h1>Quant Review</h1>
        <p className="tag">A smarter way to prep</p>
        <Link href="/dashboard" className="eu-enter">Open the course</Link>

        <div className="eu-quick">
          <label className="eu-qfield">
            <Search size={17} strokeWidth={1.8} />
            <span className="sr-only">Search books</span>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search books, topics, authors"
              autoComplete="off"
            />
            {results && (
              <div className="eu-qres" role="listbox">
                {results.length === 0 ? (
                  <p>No book matches “{q}”.</p>
                ) : (
                  results.map((b) => (
                    <Link key={b.id} href={b.href}>
                      <b>{b.title}</b>
                      <small>{b.author} · {b.stats}</small>
                    </Link>
                  ))
                )}
              </div>
            )}
          </label>
        </div>
        <a href="#books" className="eu-hint">Scroll to see the books ↓</a>
      </section>

      {/* 2. Catalog */}
      <section id="books" className="eu-catalog scroll-mt-4">
        <p className="eu-eye">Books on Quant Review</p>
        <h2>Find your book.</h2>
        <p className="eu-catsub">Every book opens as an interactive reader, with problems you solve and cards you keep.</p>
        {SUBJECTS.map((subj) => {
          const inSubj = BOOKS.filter((b) => b.subject === subj);
          if (inSubj.length === 0) return null;
          return (
            <div key={subj} className="eu-catgrp">
              <h3>
                {subj}
                <span>{inSubj.length} {inSubj.length === 1 ? 'book' : 'books'}</span>
              </h3>
              <div className="eu-catrow">
                {inSubj.map((b) => (
                  <Link key={b.id} href={b.href}>
                    <BookCover book={b} />
                    <b>{b.short}</b>
                    <small>{b.author}<br />{b.stats}</small>
                    <em>Open ›</em>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      {/* 3. About */}
      <section id="about" className="eu-about scroll-mt-4">
        <p className="eu-eye">Quant Review</p>
        <h2>Every problem,<br />finally in one place.</h2>
        <p className="lede">
          The interview guides, the textbooks and the drills end up scattered across PDFs, notes and tabs.
          Quant Review turns that pile into something you can actually study from.
        </p>

        <div id="how" className="eu-steps scroll-mt-8">
          {[
            { icon: BookOpen, n: 'Step 1', t: 'Read', d: 'Each chapter word for word, with math typeset and figures redrawn.' },
            { icon: Brain, n: 'Step 2', t: 'Solve', d: 'Commit to an approach, then reveal hints one at a time before the solution.' },
            { icon: Layers, n: 'Step 3', t: 'Recall', d: 'Every idea becomes a card, so what you learned is still there next week.' },
            { icon: Repeat, n: 'Step 4', t: 'Review', d: 'Spaced repetition brings each card back just before you would forget it.' },
          ].map(({ icon: Icon, n, t, d }) => (
            <div key={t} className="eu-step">
              <Icon size={24} strokeWidth={1.6} />
              <small>{n}</small>
              <b>{t}</b>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="eu-glimpse">
        <div className="card">
          <div className="meta">
            <span className="ac">2.2 Logic Reasoning</span>
            <span>Easy</span>
            <span>Brain Teasers</span>
          </div>
          <h3>Trailing Zeros</h3>
          <p>How many trailing zeros are there in 100! (the factorial of 100)?</p>
          <div className="opts">
            <div>20</div>
            <div className="ok">24 ✓</div>
            <div>25</div>
            <div>11</div>
          </div>
        </div>
        <p className="cap">Every problem: pick an answer, reveal hints, then make it a card.</p>
      </div>

      {/* 4. Call to action */}
      <section className="eu-cta">
        <h2>One problem at a time.</h2>
        <p>Start with one chapter. Your progress stays on this device, and in your account when you sign in.</p>
        <Link href="/dashboard" className="eu-enter" style={{ marginTop: 36 }}>Open the course</Link>
      </section>

      <footer className="eu-landfoot">
        Content based on <em>A Practical Guide to Quantitative Finance Interviews</em> by Xinfeng Zhou and the other books in the library.
        {' '}· <Link href="/settings">Settings ›</Link> · © {new Date().getFullYear()} Quant Review
      </footer>
    </div>
  );
}
