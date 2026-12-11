'use client';

import Link from 'next/link';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { format } from 'date-fns';
import { ChevronDown, LayoutGrid, List, Search, Settings, Star } from 'lucide-react';
import { useProgress } from '@/hooks/useProgress';
import { useStreak } from '@/hooks/useStreak';
import { allFlashcards } from '@/data/flashcards';
import { chapter2Problems } from '@/data/problems';
import { BOOKS, BOOK_BY_ID, SUBJECTS, type Book, type BookId } from '@/data/library';
import { useLibraryStore, lastOpenedBook } from '@/stores/useLibraryStore';
import BookCover from '@/components/library/BookCover';
import RecentActivity from '@/components/dashboard/RecentActivity';
import FlashcardGradeHistory from '@/components/dashboard/FlashcardGradeHistory';
import XPBar from '@/components/gamification/XPBar';
import PageTransition from '@/components/layout/PageTransition';

type Scope = 'all' | 'favorites' | 'reading' | 'new';
type Sort = 'recent' | 'title' | 'author';
type View = 'grid' | 'list';

/**
 * Studying Now — the library, after Eureka (and Apple Books): the date and
 * a large title, the book you opened last, today's review, then every book
 * on shelves grouped by subject, and your progress at the bottom.
 */
export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <StudyingNow />
    </Suspense>
  );
}

function StudyingNow() {
  const {
    totalSolved, totalProblems, masteredCount, reviewDue, newCardsQueue,
    getProblemStatus, problemProgress,
  } = useProgress();
  const { streak } = useStreak();
  const { opened, lastPath, favorites, toggleFavorite } = useLibraryStore();
  const params = useSearchParams();

  const [hydrated, setHydrated] = useState(false);
  const [scope, setScope] = useState<Scope>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('recent');
  const [view, setView] = useState<View>('grid');
  const [today, setToday] = useState('');

  useEffect(() => {
    setHydrated(true);
    setToday(format(new Date(), 'EEEE, MMMM d'));
  }, []);
  useEffect(() => {
    const s = params.get('scope');
    if (s === 'favorites' || s === 'reading' || s === 'new') setScope(s);
  }, [params]);

  const zhouPct = totalProblems > 0 ? Math.round((totalSolved / totalProblems) * 100) : 0;
  const pctOf = (b: Book): number | null => (b.id === 'zhou' ? zhouPct : null);
  const isNew = (id: BookId) => hydrated && !opened[id];

  const currentId: BookId = (hydrated && lastOpenedBook(opened)) || 'zhou';
  const current = BOOK_BY_ID[currentId];
  const currentHref = (hydrated && lastPath[currentId]) || current.href;
  const due = reviewDue.length + newCardsQueue.length;

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = BOOKS.filter((b) => {
      if (scope === 'favorites' && !favorites.includes(b.id)) return false;
      if (scope === 'reading' && !opened[b.id]) return false;
      if (scope === 'new' && opened[b.id]) return false;
      if (q && ![b.title, b.short, b.author, b.subject].some((f) => f.toLowerCase().includes(q))) return false;
      return true;
    });
    list = [...list].sort((a, b) =>
      sort === 'title' ? a.title.localeCompare(b.title)
      : sort === 'author' ? a.author.localeCompare(b.author)
      : (opened[b.id] ?? 0) - (opened[a.id] ?? 0)
    );
    return list;
  }, [query, scope, sort, favorites, opened]);

  const recentItems = useMemo(
    () =>
      chapter2Problems
        .filter((p) => {
          const s = getProblemStatus(p.id);
          return s === 'solved' || s === 'attempted';
        })
        .slice(0, 6)
        .map((p) => ({ problem: p, status: getProblemStatus(p.id) as 'solved' | 'attempted' })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [problemProgress, getProblemStatus]
  );

  const chips: { id: Scope; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'reading', label: `Reading · ${hydrated ? Object.keys(opened).length : 0}` },
    { id: 'favorites', label: `Favorites · ${hydrated ? favorites.length : 0}` },
    { id: 'new', label: 'Not started' },
  ];

  const bookTile = (b: Book) => {
    const pct = pctOf(b);
    const fav = hydrated && favorites.includes(b.id);
    return (
      <div key={b.id} className="eu-book">
        <Link href={b.href} aria-label={`Open ${b.title}`}>
          <BookCover book={b} />
        </Link>
        {fav && <span className="eu-star" aria-label="Favorite"><Star size={13} fill="currentColor" /></span>}
        <div className="under">
          {isNew(b.id) ? <span className="eu-new">NEW</span>
            : pct === 100 ? <span className="eu-done">DONE</span>
            : <span className="pct">{pct !== null ? `${pct}%` : 'Opened'}</span>}
          <button
            type="button"
            className="eu-more"
            onClick={() => toggleFavorite(b.id)}
            aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
            title={fav ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Star size={16} fill={fav ? 'currentColor' : 'none'} />
          </button>
        </div>
        <Link href={b.href} className="ttl">{b.title}</Link>
        <span className="by">{b.author}<br />{b.stats}</span>
      </div>
    );
  };

  const bookRow = (b: Book) => {
    const pct = pctOf(b);
    return (
      <Link key={b.id} href={b.href} className="eu-listrow">
        <BookCover book={b} />
        <span className="min-w-0">
          <b className="truncate">{b.title}</b>
          <small>{b.author} · {b.stats}</small>
        </span>
        <span className="pbar">{pct !== null && <i style={{ width: `${pct}%` }} />}</span>
        {isNew(b.id) ? <span className="eu-new">NEW</span> : <span className="eu-sm tabular-nums">{pct !== null ? `${pct}%` : ''}</span>}
      </Link>
    );
  };

  return (
    <PageTransition>
      <div className="eu-main">
        <Link href="/settings" className="eu-mainset">
          <Settings size={18} strokeWidth={1.7} /> Settings
        </Link>

        <p className="eu-date" suppressHydrationWarning>{today || ' '}</p>
        <h1 className="eu-big">Studying Now</h1>

        {/* Continue */}
        <div className="mt-6">
          <Link href={currentHref} className="eu-cont">
            <BookCover book={current} />
            <div className="min-w-0">
              <span className="k2">{hydrated && opened[currentId] ? 'Continue' : 'Start here'}</span>
              <h4>{current.title}</h4>
              <p>{current.blurb}</p>
              {pctOf(current) !== null && (
                <div className="eu-bar"><i style={{ width: `${pctOf(current)}%` }} /></div>
              )}
              <div className="eu-row">
                <span className="eu-pill">{hydrated && opened[currentId] ? 'Continue' : 'Start reading'}</span>
                <span className="eu-sm">
                  {current.id === 'zhou' ? `${totalSolved} of ${totalProblems} problems solved` : current.stats}
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* Today's review */}
        {due > 0 && (
          <div className="eu-panel mt-4 grid gap-4 sm:grid-cols-[1fr_auto] items-center">
            <div>
              <h4>Today&apos;s review · {due} {due === 1 ? 'card' : 'cards'}</h4>
              <p>
                {reviewDue.length > 0 && `${reviewDue.length} due for review`}
                {reviewDue.length > 0 && newCardsQueue.length > 0 && ' · '}
                {newCardsQueue.length > 0 && `${newCardsQueue.length} new`}
                {streak > 0 && ` · ${streak}-day streak`}
              </p>
            </div>
            <Link href="/flashcards" className="eu-pill justify-self-start sm:justify-self-end">Start review</Link>
          </div>
        )}

        {/* Your Library */}
        <section id="library" className="eu-sec">
          <header>
            <h3>Your Library</h3>
            <span>{shown.length} {shown.length === 1 ? 'book' : 'books'}</span>
          </header>

          <div className="eu-chips" role="group" aria-label="Show">
            {chips.map((c) => (
              <button key={c.id} type="button" className="eu-chip" aria-pressed={scope === c.id} onClick={() => setScope(c.id)}>
                {c.label}
              </button>
            ))}
          </div>

          <div className="eu-tools">
            <label className="eu-search">
              <Search size={16} strokeWidth={2} />
              <span className="sr-only">Search your library</span>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your library" />
            </label>
            <span className="relative inline-flex items-center">
              <select className="eu-select appearance-none" style={{ paddingRight: 22 }} value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort">
                <option value="recent">Sort: Recent</option>
                <option value="title">Sort: Title</option>
                <option value="author">Sort: Author</option>
              </select>
              <ChevronDown size={15} className="absolute right-0 pointer-events-none" style={{ color: 'var(--eu-accent)' }} />
            </span>
            <div className="eu-seg" role="group" aria-label="View">
              <button type="button" aria-pressed={view === 'grid'} onClick={() => setView('grid')} aria-label="Grid"><LayoutGrid size={17} /></button>
              <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')} aria-label="List"><List size={17} /></button>
            </div>
          </div>

          {shown.length === 0 ? (
            <div className="eu-panel text-center">
              <p>
                {scope === 'favorites' ? 'No favorites yet. Tap the star under a book to keep it here.' : 'No books match.'}
              </p>
            </div>
          ) : view === 'list' ? (
            <div className="eu-rows">{shown.map(bookRow)}</div>
          ) : sort === 'recent' && scope === 'all' && !query ? (
            SUBJECTS.map((subj) => {
              const inSubj = shown.filter((b) => b.subject === subj);
              if (inSubj.length === 0) return null;
              return (
                <div key={subj} className="eu-grp">
                  <div className="eu-grph">
                    <b>{subj}</b>
                    <span>{inSubj.length} {inSubj.length === 1 ? 'book' : 'books'}</span>
                  </div>
                  <div className="eu-shelf">{inSubj.map(bookTile)}</div>
                </div>
              );
            })
          ) : (
            <div className="eu-shelf">{shown.map(bookTile)}</div>
          )}
        </section>

        {/* Progress */}
        <section id="progress" className="eu-sec">
          <header>
            <h3>My Progress</h3>
            <span>Quant Interviews</span>
          </header>
          <div className="eu-stats">
            <div className="eu-stat"><small>Problems solved</small><b>{totalSolved}</b><span>of {totalProblems}</span></div>
            <div className="eu-stat"><small>Cards mastered</small><b>{masteredCount}</b><span>of {allFlashcards.length}</span></div>
            <div className="eu-stat"><small>Due today</small><b>{reviewDue.length}</b><span>flashcards</span></div>
            <div className="eu-stat"><small>Day streak</small><b>{streak}</b><span>{streak === 1 ? 'day' : 'days'}</span></div>
          </div>
          <div className="mt-4 space-y-4">
            <XPBar />
            {recentItems.length > 0 && <RecentActivity items={recentItems} />}
            <FlashcardGradeHistory />
          </div>
        </section>

        <footer className="eu-foot">
          Quant Review · Interactive readers, problems and spaced review for quant interviews. Your progress is kept on this
          device, and in your account when you are signed in. <Link href="/#about">What is Quant Review? ›</Link>
          {' '}· <Link href="/settings">Settings ›</Link>
        </footer>
      </div>
    </PageTransition>
  );
}
