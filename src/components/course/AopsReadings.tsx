'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { AOPS_COURSE, AOPS_COURSE_CHAPTERS, AOPS_PARTS, aopsHref } from '@/data/aops-course';
import { useAopsStore } from '@/stores/useAopsStore';

/**
 * MATH 101 Read & Learn: the chapters as Eureka's numbered rows, grouped
 * into the course's three parts, each with its sections and read state.
 */
export default function AopsReadings({ sections }: { sections: Record<number, { id: string; title: string }[]> }) {
  const read = useAopsStore((s) => s.read);
  const last = useAopsStore((s) => s.last);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const done = ready ? read : [];

  return (
    <div className="eu-page">
      <div className="in">
        <Link href={aopsHref.home} className="back">‹ {AOPS_COURSE.code}</Link>
        <h1 className="ttl">Read &amp; Learn</h1>
        <p className="lead">
          Read <em>{AOPS_COURSE.book}</em> one chapter at a time. Work each example before reading its solution, then
          try the problem set at the end of the chapter. Mark a chapter read when you finish it.
        </p>
        <p className="lead" style={{ marginTop: 6, fontSize: 15 }}>
          {done.length} of {AOPS_COURSE_CHAPTERS.length} chapters read
          {' · '}<Sparkles size={13} className="inline -mt-0.5 text-[#d39800]" /> marks the chapters most useful for quant prep.
        </p>

        {AOPS_PARTS.map((part) => (
          <section key={part.id} className="mt-8">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#86868b] mb-3">
              {part.title} · Chapters {part.chapters[0]}–{part.chapters[part.chapters.length - 1]}
            </h2>
            {AOPS_COURSE_CHAPTERS.filter((c) => part.chapters.includes(c.number)).map((c) => {
              const secs = sections[c.number] ?? [];
              const numbered = secs.filter((s) => s.id !== 'problems').length;
              const isDone = done.includes(c.number);
              const isLast = ready && last === c.number && !isDone;
              const parts = [
                `Chapter ${c.number}`,
                numbered ? `${numbered} section${numbered === 1 ? '' : 's'}` : null,
                `pp ${c.bookPages[0]}–${c.bookPages[1]}`,
                isDone ? 'Read' : null,
              ].filter(Boolean);
              return (
                <Link key={c.number} href={c.href} className="eu-chrow">
                  <span className="eu-num" style={{ '--n1': c.color[0], '--n2': c.color[1] } as React.CSSProperties}>
                    {c.number}
                  </span>
                  <span className="min-w-0">
                    <b>
                      {c.title}
                      {c.highlight && <Sparkles size={13} className="inline ml-1.5 -mt-1 text-[#d39800]" aria-label="High-value for quant prep" />}
                    </b>
                    <small>{parts.join(' · ')}</small>
                  </span>
                  <span className="eu-go">
                    {isDone ? 'Review ›' : isLast ? 'Continue ›' : c.number === 1 && done.length === 0 ? 'Start ›' : 'Read ›'}
                    {isDone && <i className="f" style={{ width: 'calc(100% - 32px)' }} />}
                  </span>
                </Link>
              );
            })}
          </section>
        ))}

        <p className="eu-note">Progress is saved in this browser.</p>
      </div>
    </div>
  );
}
