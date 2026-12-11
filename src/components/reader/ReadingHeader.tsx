'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import TextControls from './TextControls';
import { COURSE_CHAPTERS } from '@/data/course';

interface ReadingHeaderProps {
  number: number;
  title: string;
  /** Extra words after "Chapter n of 7", e.g. the page range. */
  meta?: string;
  intro: string;
  solved: number;
  total: number;
  sections?: { id: string; title: string }[];
  /** The element id a section jumps to. Defaults to `section-<id>`. */
  anchorOf?: (id: string) => string;
}

/**
 * The top of a reading, after Eureka's Read & Learn: a way back to every
 * chapter, the chapter's title and eyebrow, a short introduction, then a
 * bar that stays at the top as you read, with progress and the settings.
 */
export default function ReadingHeader({ number, title, meta, intro, solved, total, sections, anchorOf = (id) => `section-${id}` }: ReadingHeaderProps) {
  const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
  const hasDrill = total > 0;
  return (
    <>
      <div className="eu-readhead">
        <Link href="/read" className="back"><ArrowLeft size={15} /> All chapters</Link>
        <h1>{title}</h1>
        <p className="eye">
          Chapter {number} of {COURSE_CHAPTERS.length}
          {meta ? ` · ${meta}` : ''}
        </p>
        <p className="intro">{intro}</p>
      </div>

      <div className="eu-readbar">
        <div className="in">
          <div className="prog">
            <span>{total > 0 ? `${solved} of ${total} problems solved` : 'Reading'}</span>
            <span className="tr"><i style={{ width: `${pct}%` }} /></span>
            <span className="tabular-nums">{pct}%</span>
          </div>
          <p className="lab">Reading settings</p>
          <div className="pills">
            <TextControls />
            {sections && sections.length > 0 && (
              <label className="eu-selpill">
                <span className="sr-only">Jump to a section</span>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) document.getElementById(anchorOf(e.target.value))?.scrollIntoView({ behavior: 'smooth' });
                    e.target.value = '';
                  }}
                >
                  <option value="" disabled>Sections</option>
                  {sections.map((s) => (
                    <option key={s.id} value={s.id}>{/^\d/.test(s.title) ? s.title : `${s.id} ${s.title}`}</option>
                  ))}
                </select>
              </label>
            )}
            {hasDrill && (
              <Link href={`/drill?s=${number}`} className="eu-orangepill">Drill this chapter</Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
