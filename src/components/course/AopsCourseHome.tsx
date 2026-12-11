'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AOPS_COURSE, AOPS_COURSE_CHAPTERS, AOPS_PARTS, AOPS_TOTAL_PAGES, aopsHref } from '@/data/aops-course';
import { useAopsStore } from '@/stores/useAopsStore';
import { ReadingsIcon, SyllabusIcon, LibraryIcon, MasteryIcon } from '@/components/course/CourseIcons';

/**
 * MATH 101's class page, laid out like QUANT 101's: the course line, one
 * large Start pill, then "The course" as cards and the three parts with
 * their progress.
 */
export default function AopsCourseHome({ sectionCount }: { sectionCount: number }) {
  const read = useAopsStore((s) => s.read);
  const last = useAopsStore((s) => s.last);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const done = ready ? read : [];
  const lastCh = ready && last ? AOPS_COURSE_CHAPTERS.find((c) => c.number === last) : undefined;
  const nextUnread = AOPS_COURSE_CHAPTERS.find((c) => !done.includes(c.number));
  const start = lastCh && !done.includes(lastCh.number)
    ? { href: lastCh.href, label: `Chapter ${lastCh.number} · ${lastCh.title}`, verb: 'Continue' }
    : nextUnread
      ? { href: nextUnread.href, label: `Chapter ${nextUnread.number} · ${nextUnread.title}`, verb: done.length ? 'Continue' : 'Start' }
      : { href: aopsHref.readings, label: 'review any chapter', verb: 'Done' };

  const total = AOPS_COURSE_CHAPTERS.length;
  const cards = [
    {
      icon: ReadingsIcon, title: 'Read & Learn', href: aopsHref.readings,
      body: 'The book chapter by chapter, with every figure redrawn and the original page scans one click away.',
      meta: `${done.length} of ${total} chapters read`,
      go: done.length ? 'Continue reading' : 'Start reading',
    },
    {
      icon: SyllabusIcon, title: 'Syllabus', href: aopsHref.syllabus,
      body: 'The course at a glance: its three parts, what each one weighs, and a suggested pace.',
      meta: `${total} chapters · ${sectionCount} sections · ${AOPS_TOTAL_PAGES} pages`,
      go: 'Open',
    },
    {
      icon: MasteryIcon, title: 'QUANT 101', href: '/dashboard',
      body: 'Put the basics to work on interview problems: brain teasers, probability, calculus and more.',
      meta: 'Xinfeng Zhou’s guide · drills, flashcards, mock exams',
      go: 'Go to QUANT 101',
    },
    {
      icon: LibraryIcon, title: 'Library', href: '/library',
      body: 'Every book on Quant Review, with this one among the mathematics titles.',
      meta: 'Switch books or courses',
      go: 'Browse',
    },
  ];

  return (
    <div className="bg-white">
      <section className="eu-classhead">
        <p className="line">{AOPS_COURSE.line}</p>
        <h1>{AOPS_COURSE.book}</h1>
        <Link href={start.href} className="eu-start">{start.verb}: <b>{start.label}</b></Link>
      </section>

      <section className="eu-course">
        <div>
          <h2>The course</h2>
          <p className="sub">
            Algebra, number theory, geometry, counting and probability: the contest-math foundation, in{' '}
            {total} chapters by {AOPS_COURSE.author}.
          </p>
          <div className="eu-cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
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

          <h2 className="mt-12" style={{ fontSize: 28 }}>Three parts</h2>
          <div className="eu-cards mt-5">
            {AOPS_PARTS.map((p) => {
              const n = p.chapters.filter((c) => done.includes(c)).length;
              const first = p.chapters.find((c) => !done.includes(c)) ?? p.chapters[0];
              return (
                <Link key={p.id} href={aopsHref.chapter(first)} className="eu-card">
                  <span className="eu-num" style={{ '--n1': p.color[0], '--n2': p.color[1] } as React.CSSProperties}>
                    {p.chapters[0]}
                  </span>
                  <h3>{p.title}</h3>
                  <p>{p.blurb}</p>
                  <span className="spacer" />
                  <span className="meta">
                    Chapters {p.chapters[0]}–{p.chapters[p.chapters.length - 1]} · {n} of {p.chapters.length} read
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
