'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { COURSE, COURSE_CHAPTERS, DRILL_POOL, mulberry32 } from '@/data/course';
import { BOOKS } from '@/data/library';
import { allFlashcards } from '@/data/flashcards';
import { useProgress } from '@/hooks/useProgress';
import { useDrillStore } from '@/stores/useDrillStore';
import {
  ReadingsIcon, MasteryIcon, DrillIcon, CardsIcon, MockIcon, LibraryIcon, ReviewIcon,
} from '@/components/course/CourseIcons';

/**
 * The course home, laid out like a Eureka class page: the course line, one
 * large Start pill, a band of simulated price paths, then "The course" as a
 * grid of cards (one per tool), two questions people ask, and a footnote.
 */
export default function CourseHomePage() {
  const { totalSolved, totalProblems, reviewDue, newCardsQueue, getProblemStatus } = useProgress();
  const answers = useDrillStore((s) => s.answers);
  const review = useDrillStore((s) => s.review);
  const results = useDrillStore((s) => s.results);
  const [open, setOpen] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const answered = ready ? Object.keys(answers).length : 0;
  const right = ready ? Object.values(answers).filter((a) => a.correct).length : 0;
  const due = reviewDue.length + newCardsQueue.length;
  const readStarted = COURSE_CHAPTERS.find((c) => c.problems.some((p) => getProblemStatus(p.id) !== 'unseen'));

  const start =
    answered === 0
      ? { href: '/drill', label: 'the Brain Teasers drill' }
      : due > 0
        ? { href: '/flashcards', label: `today’s ${due} cards` }
        : { href: '/drill', label: 'the drill' };

  const cards = [
    {
      icon: MasteryIcon, title: 'Mastery', href: '/mastery',
      body: 'Every idea in the course as a star. Stars brighten as you solve the problems that teach them.',
      meta: totalSolved > 0 ? `${totalSolved} of ${totalProblems} problems solved` : 'See what you already know, and what is still dark.',
      go: 'Open the sky',
    },
    {
      icon: ReadingsIcon, title: 'Read & Learn', href: '/read',
      body: 'Start here. The guide chapter by chapter, each problem with hints you reveal one at a time.',
      meta: readStarted ? `Continue with ${readStarted.short}` : 'Not started',
      go: readStarted ? 'Continue reading' : 'Start reading',
    },
    {
      icon: DrillIcon, title: 'Multiple-Choice Drill', href: '/drill',
      body: 'Every question, sorted by chapter. Your weakest come first, and each answer is explained.',
      meta: `${DRILL_POOL.length} questions · ${answered ? `${right} right of ${answered}` : 'not started'}`,
      go: answered ? 'Continue' : 'Start',
    },
    {
      icon: CardsIcon, title: 'Flashcards', href: '/flashcards',
      body: 'Principles, formulas and problems as cards. Spaced review brings each back before you forget it.',
      meta: due > 0 ? `${due} to review today · ${allFlashcards.length} cards` : `${allFlashcards.length} cards`,
      go: 'Review',
    },
    {
      icon: MockIcon, title: 'Mock Exam', href: '/mock',
      body: '25 or 50 random questions from every chapter. A new set every time, scored at the end.',
      meta: ready && results.length ? `${results.length} taken · last ${results[results.length - 1].right}/${results[results.length - 1].size}` : 'No exams taken yet',
      go: 'Start an exam',
    },
    {
      icon: ReviewIcon, title: 'Review List', href: '/review',
      body: 'Every question you have marked, from the drill and your mock exams, ready to retry.',
      meta: ready && review.length ? `${review.length} marked` : 'Nothing marked yet',
      go: 'Open',
    },
    {
      icon: LibraryIcon, title: 'Library', href: '/library',
      body: 'The course book and the companion books: contest math, C++ and algorithms, in the reader.',
      meta: `${BOOKS.length} books`,
      go: 'Browse',
    },
  ];

  return (
    <div className="bg-white">
      <section className="eu-classhead" style={{ paddingBottom: 26 }}>
        <p className="line">{COURSE.line}</p>
        <Link href={start.href} className="eu-start">Start: <b>{start.label}</b></Link>
      </section>

      <PathsBand />

      <section className="eu-course">
        <div>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2>The course</h2>
              <p className="sub" style={{ marginBottom: 0 }}>
                Brain teasers, calculus, probability, stochastic processes, finance and algorithms: chapters 1 to 7 of
                {' '}{COURSE.author}&rsquo;s guide. Set your daily card limit in Settings.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="w-9 h-9 grid place-items-center rounded-full bg-[#e8e8ed] hover:bg-[#dedee3] shrink-0"
              aria-label={open ? 'Hide the course tools' : 'Show the course tools'}
              aria-expanded={open}
            >
              {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
          </div>

          {open && (
            <div className="eu-cards mt-6" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
              {cards.map(({ icon: Icon, title, body, meta, href, go }) => (
                <Link key={title} href={href} className="eu-card">
                  <Icon size={36} />
                  <h3>{title}</h3>
                  <p>{body}</p>
                  <span className="spacer" />
                  <span className="meta">{meta}</span>
                  <span className="go">{go}</span>
                </Link>
              ))}
            </div>
          )}

          <div className="eu-acc mt-8">
            <details>
              <summary>How it works <ChevronDown size={18} /></summary>
              <div className="body">
                <p><b>Read</b> a chapter in Read &amp; Learn. Every worked problem asks you to commit to an approach first, then reveals hints one at a time before the solution.</p>
                <p><b>Drill</b> the multiple-choice versions of the same problems. Wrong answers come back first; every choice is explained.</p>
                <p><b>Keep</b> what you learned with flashcards. Spaced repetition schedules each card for the day before you would forget it.</p>
                <p><b>Test</b> yourself with a mock exam, then retry whatever you flagged from the Review List.</p>
              </div>
            </details>
            <details>
              <summary>Where the material comes from <ChevronDown size={18} /></summary>
              <div className="body">
                <p>The readings and problems follow <em>{COURSE.book}</em> by {COURSE.author}, chapter by chapter and problem by problem. The multiple-choice answers, hints and flashcards were written for Quant Review to drill that material.</p>
                <p>The Library adds companion books: The Art of Problem Solving, Effective C++ and the Competitive Programmer&rsquo;s Handbook.</p>
              </div>
            </details>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#e8e8ed] px-5 py-6">
        <p className="max-w-[980px] mx-auto text-[12.5px] text-[#86868b]">
          Made as a study aid. Not a substitute for the book: check anything you&rsquo;re unsure of against {COURSE.author}&rsquo;s guide.
          Progress is saved in this browser.
        </p>
      </footer>
    </div>
  );
}

/**
 * Three simulated geometric Brownian motion paths across the page, with a
 * ticker card over them, in the place of the markets band on Eureka's
 * economics course. Seeded, so server and client draw the same paths.
 */
function PathsBand() {
  const { paths, ticks } = useMemo(() => {
    const W = 1440, H = 200, N = 160;
    const names = ['Path A', 'Path B', 'Path C', 'Path D'];
    const seeds = [7, 19, 42, 3];
    const series = seeds.map((seed) => {
      const rnd = mulberry32(seed);
      const mu = 0.06, sigma = 0.22, dt = 1 / N;
      let s = 100;
      const pts = [s];
      for (let i = 0; i < N; i++) {
        // Box–Muller for a standard normal draw
        const z = Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
        s *= Math.exp((mu - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * z);
        pts.push(s);
      }
      return pts;
    });
    const all = series.slice(0, 3).flat();
    const lo = Math.min(...all), hi = Math.max(...all);
    const y = (v: number) => H - 20 - ((v - lo) / (hi - lo || 1)) * (H - 50);
    const paths = series.slice(0, 3).map((pts) =>
      pts.map((v, i) => `${i === 0 ? 'M' : 'L'}${((i / N) * W).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
    );
    const ticks = series.map((pts, i) => {
      const last = pts[pts.length - 1];
      const prev = pts[pts.length - 2];
      return { name: names[i], value: last, change: ((last - prev) / prev) * 100 };
    });
    return { paths, ticks };
  }, []);

  const strokes = ['url(#eu-g1)', 'url(#eu-g2)', 'url(#eu-g3)'];
  return (
    <div className="eu-band" aria-hidden>
      <svg className="paths" viewBox="0 0 1440 200" preserveAspectRatio="none">
        <defs>
          <pattern id="eu-grid" width="80" height="40" patternUnits="userSpaceOnUse">
            <path d="M80 0H0V40" fill="none" stroke="#e9eef7" strokeWidth="1" />
          </pattern>
          <linearGradient id="eu-g1" x1="0" x2="1"><stop offset="0" stopColor="#34c759" /><stop offset=".55" stopColor="#4aa8ff" /><stop offset="1" stopColor="#c08bff" /></linearGradient>
          <linearGradient id="eu-g2" x1="0" x2="1"><stop offset="0" stopColor="#9fe0b4" /><stop offset="1" stopColor="#b6d7ff" /></linearGradient>
          <linearGradient id="eu-g3" x1="0" x2="1"><stop offset="0" stopColor="#c9d4e6" /><stop offset="1" stopColor="#dccbff" /></linearGradient>
          <linearGradient id="eu-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#4aa8ff" stopOpacity=".12" /><stop offset="1" stopColor="#4aa8ff" stopOpacity="0" /></linearGradient>
        </defs>
        <rect width="1440" height="200" fill="url(#eu-grid)" />
        <path d={`${paths[0]} L1440,200 L0,200 Z`} fill="url(#eu-fill)" />
        {paths.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={strokes[i]} strokeWidth={i === 0 ? 2.4 : 1.4} strokeDasharray={i === 0 ? undefined : '3 4'} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <div className="eu-ticker">
        <div className="hd"><b>SAMPLE PATHS</b><span>Simulated geometric Brownian motion, μ = 6%, σ = 22%. Not market data.</span></div>
        <div className="row">
          {ticks.map((t) => (
            <span key={t.name}>
              <b>{t.name}</b>{t.value.toFixed(2)}
              <i className={t.change >= 0 ? 'up' : 'dn'} style={{ fontStyle: 'normal' }}>
                {t.change >= 0 ? '▲' : '▼'} {Math.abs(t.change).toFixed(2)}%
              </i>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
