'use client';

import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { COURSE, COURSE_CHAPTERS } from '@/data/course';
import { BOOKS } from '@/data/library';
import { useProgress } from '@/hooks/useProgress';
import BookCover from '@/components/library/BookCover';

/**
 * Read & Learn — after Eureka's Readings page: the class material first
 * (here, the companion books), then the chapters as numbered rows.
 */
export default function ReadingsPage() {
  const { getProblemStatus } = useProgress();
  const companions = BOOKS.filter((b) => b.id !== 'zhou');

  return (
    <div className="eu-page">
      <div className="in">
        <h1 className="ttl">Read &amp; Learn</h1>
        <p className="lead">
          Read the guide one chapter at a time. Each worked problem asks for your approach first, then gives hints one
          at a time before the solution. Start here, before the drills.
        </p>

        <div className="eu-box mt-6">
          <div className="eu-mat-h">
            <span className="bk"><BookOpen size={18} /></span>
            <div>
              <b>The class material</b>
              <p>
                The course follows <em>{COURSE.book}</em>. These companion books fill in the math and the programming
                interviewers expect, each in the reader.
              </p>
            </div>
            <Link href="/library" className="all">All books · {BOOKS.length}</Link>
          </div>
          {companions.map((b) => (
            <Link key={b.id} href={b.href} className="eu-mat">
              <span className="cv"><BookCover book={b} /></span>
              <span className="min-w-0">
                <b className="truncate">{b.title}</b>
                <small>{b.author} · {b.stats}</small>
              </span>
              <span className="eu-readbtn">Read</span>
            </Link>
          ))}
        </div>

        <div className="mt-6">
          {COURSE_CHAPTERS.map((c) => {
            const total = c.problems.length;
            const solved = c.problems.filter((p) => getProblemStatus(p.id) === 'solved').length;
            const touched = c.problems.some((p) => getProblemStatus(p.id) !== 'unseen');
            const pct = total ? Math.round((solved / total) * 100) : 0;
            const parts = [
              `Chapter ${c.number}`,
              c.units.length ? `${c.units.length} sections` : '5 principles',
              total ? `${total} problems` : null,
              total ? `${solved} solved` : null,
            ].filter(Boolean);
            return (
              <Link key={c.number} href={c.href} className="eu-chrow">
                <span className="eu-num" style={{ '--n1': c.color[0], '--n2': c.color[1] } as React.CSSProperties}>
                  {c.number}
                </span>
                <span className="min-w-0">
                  <b>{c.title}</b>
                  <small>{parts.join(' · ')}</small>
                </span>
                <span className="eu-go">
                  {c.number === 1 && !touched ? 'Start ›' : touched ? 'Continue ›' : 'Read ›'}
                  {pct > 0 && <i className="f" style={{ width: `calc((100% - 32px) * ${pct / 100})` }} />}
                </span>
              </Link>
            );
          })}
        </div>

        <p className="eu-note">
          Progress is saved in this browser. Problems you solve here count
          toward <Link href="/mastery">Mastery</Link>.
        </p>
      </div>
    </div>
  );
}
