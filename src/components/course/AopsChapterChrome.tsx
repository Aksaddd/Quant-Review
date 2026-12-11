'use client';

import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import ReadingHeader from '@/components/reader/ReadingHeader';
import ChapterPager, { type ChapterRef } from '@/components/reader/ChapterPager';
import { useTextSettings } from '@/hooks/useTextSettings';
import { useAopsStore } from '@/stores/useAopsStore';
import { useLibraryStore } from '@/stores/useLibraryStore';
import { AOPS_COURSE_CHAPTERS, aopsHref } from '@/data/aops-course';

interface HeaderProps {
  number: number;
  title: string;
  meta: string;
  intro: string;
  sections: { id: string; title: string }[];
}

/**
 * The top of a MATH 101 reading: the Eureka reading header with the
 * chapter's sections, and a "Mark as read" pill that feeds the course's
 * progress. Opening a chapter records it as the place to continue from.
 */
export function AopsChapterHeader({ number, title, meta, intro, sections }: HeaderProps) {
  const read = useAopsStore((s) => s.read);
  const toggleRead = useAopsStore((s) => s.toggleRead);
  const setLast = useAopsStore((s) => s.setLast);
  const markOpened = useLibraryStore((s) => s.markOpened);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
    setLast(number);
    markOpened('aops', aopsHref.chapter(number));
  }, [number, setLast, markOpened]);

  const done = ready && read.includes(number);
  const readCount = ready ? read.length : 0;
  const total = AOPS_COURSE_CHAPTERS.length;

  return (
    <ReadingHeader
      number={number}
      title={title}
      meta={meta}
      intro={intro}
      solved={0}
      total={0}
      sections={sections}
      backHref={aopsHref.readings}
      of={total}
      drillHref={null}
      status={`${readCount} of ${total} chapters read${done ? ' · this one done' : ''}`}
      percent={Math.round((readCount / total) * 100)}
    >
      <button
        type="button"
        onClick={() => toggleRead(number)}
        className={done ? 'eu-orangepill' : 'eu-btn soft sm'}
        style={done ? undefined : { height: 34, borderRadius: 980 }}
        aria-pressed={done}
      >
        {done ? <><Check size={14} className="mr-1" /> Read</> : 'Mark as read'}
      </button>
    </ReadingHeader>
  );
}

/** Applies the reader's text settings (font, size, theme) to the chapter body. */
export function AopsReadingBody({ children }: { children: React.ReactNode }) {
  const { cssVars } = useTextSettings();
  return (
    <div className="reading-content" style={cssVars}>
      {children}
    </div>
  );
}

/** Chapter footer: finish the chapter, then previous / all chapters / next. */
export function AopsChapterFooter({ number, prev, next }: { number: number; prev?: ChapterRef; next?: ChapterRef }) {
  const read = useAopsStore((s) => s.read);
  const markRead = useAopsStore((s) => s.markRead);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const done = ready && read.includes(number);

  return (
    <div className="mt-12">
      <div className="eu-box flex flex-wrap items-center justify-between gap-3">
        <div>
          <b className="block text-[16px]">{done ? 'Chapter read' : 'Finished this chapter?'}</b>
          <small className="text-[13.5px] text-[#6e6e73]">
            {done ? 'It counts toward your MATH 101 progress.' : 'Mark it read to track your progress through the course.'}
          </small>
        </div>
        {!done && (
          <button type="button" className="eu-btn" onClick={() => markRead(number)}>
            Mark as read
          </button>
        )}
      </div>
      <ChapterPager prev={prev} next={next} libraryHref={aopsHref.readings} />
    </div>
  );
}
