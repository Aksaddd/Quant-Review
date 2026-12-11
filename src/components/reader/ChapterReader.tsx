'use client';

import { useEffect, useMemo, useState } from 'react';
import { List, ChevronDown, ChevronRight, CheckCircle2, Circle } from 'lucide-react';
import { useTextSettings } from '@/hooks/useTextSettings';
import { useProgress } from '@/hooks/useProgress';
import ReadingHeader from './ReadingHeader';
import MarkdownRenderer from './MarkdownRenderer';
import ProblemBlock from './ProblemBlock';
import ChapterPager from './ChapterPager';
import type { Chapter, Problem } from '@/lib/types';

interface ChapterReaderProps {
  chapter: Chapter;
  prevChapter?: { number: number; title: string; href: string };
  nextChapter?: { number: number; title: string; href: string };
}

/**
 * Reader for textbook-style chapters (3–7).
 *
 * Mirrors the chapter-2 experience exactly — numbered problem cards with
 * progressive hint reveal + solution gate via <ProblemBlock/> + <SolutionReveal/>
 * — while preserving the textbook prose that introduces each technique. Each
 * section is rendered as an ordered list of content blocks (prose or problem).
 */
export default function ChapterReader({ chapter, prevChapter, nextChapter }: ChapterReaderProps) {
  const { cssVars } = useTextSettings();
  const { getProblemStatus } = useProgress();
  const [tocOpen, setTocOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(
    chapter.sections[0]?.id ?? null
  );

  /* Flatten all problems + assign sequential indexes within the chapter */
  const { allProblems, indexById } = useMemo(() => {
    const problems: Problem[] = [];
    const idx: Record<string, number> = {};
    chapter.sections.forEach((sec) => {
      sec.blocks.forEach((b) => {
        if (b.kind === 'problem') {
          problems.push(b.problem);
          idx[b.problem.id] = problems.length; // 1-indexed
        }
      });
    });
    return { allProblems: problems, indexById: idx };
  }, [chapter]);

  const totalProblems = allProblems.length;
  const solvedCount = allProblems.filter((p) => getProblemStatus(p.id) === 'solved').length;
  
  /* Scroll-spy: highlight the section currently in view */
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    chapter.sections.forEach((sec) => {
      const el = document.getElementById(`section-${sec.id}`);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(sec.id);
        },
        { threshold: 0.1, rootMargin: '-80px 0px -70% 0px' }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, [chapter.sections]);

  return (
    <div className="reading-page min-h-screen">
      <ReadingHeader
        number={chapter.number}
        title={chapter.title}
        meta={`Pages ${chapter.pageRange}`}
        intro={chapter.overview.replace(/[*`_]/g, '')}
        solved={solvedCount}
        total={totalProblems}
        sections={chapter.sections.map((sec) => ({ id: sec.id, title: sec.title }))}
      />

      <div className="eu-readbody">
        {/* Table of contents — mirrors ch 2 TableOfContents */}
        <div className="bg-white border border-[#e8e8ed] rounded-lg overflow-hidden mb-6">
          <button
            className="w-full flex items-center gap-2 px-4 py-3 text-sm font-semibold text-[#1d1d1f] hover:bg-[#f5f5f7] transition-colors"
            onClick={() => setTocOpen(!tocOpen)}
          >
            <List size={15} className="text-[#6e6e73]" />
            <span className="flex-1 text-left">Table of Contents</span>
            <span className="text-xs text-[#86868b] font-normal">
              {solvedCount}/{totalProblems} solved
            </span>
            {tocOpen ? (
              <ChevronDown size={14} className="text-[#86868b]" />
            ) : (
              <ChevronRight size={14} className="text-[#86868b]" />
            )}
          </button>

          {tocOpen && (
            <div className="border-t border-[#e8e8ed] max-h-[60vh] overflow-y-auto">
              {chapter.sections.map((sec) => {
                const sectionProblems = sec.blocks
                  .filter((b) => b.kind === 'problem')
                  .map((b: any) => b.problem as Problem);
                return (
                  <div key={sec.id}>
                    <div className="px-4 py-2 bg-[#f5f5f7] sticky top-0 z-10 border-b border-[#e8e8ed]">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#86868b]">
                        {sec.id} · {sec.title}
                      </p>
                    </div>
                    {sectionProblems.length === 0 ? (
                      <a
                        href={`#section-${sec.id}`}
                        onClick={() => setTocOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-[#6e6e73] hover:bg-[#f5f5f7] hover:text-[#1d1d1f] transition-colors"
                      >
                        <Circle size={13} className="text-[#d2d2d7] shrink-0" />
                        <span className="italic">Reference section — no worked problems</span>
                      </a>
                    ) : (
                      <ul>
                        {sectionProblems.map((p) => {
                          const status = getProblemStatus(p.id);
                          const isActive = activeSection === sec.id;
                          return (
                            <li key={p.id}>
                              <a
                                href={`#${p.id}`}
                                onClick={() => setTocOpen(false)}
                                className={`flex items-center gap-3 px-4 py-2 text-sm transition-colors
                                  ${
                                    isActive
                                      ? 'bg-[var(--ka-blue-light)] text-[var(--ka-blue)] font-semibold'
                                      : 'text-[#6e6e73] hover:bg-[#f5f5f7] hover:text-[#1d1d1f]'
                                  }`}
                              >
                                {status === 'solved' ? (
                                  <CheckCircle2 size={13} className="text-[#1fab54] shrink-0" />
                                ) : (
                                  <Circle size={13} className="text-[#d2d2d7] shrink-0" />
                                )}
                                <span className="truncate">{p.title}</span>
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Reading content */}
        <div className="reading-content space-y-12" style={cssVars}>
          {chapter.sections.map((sec) => (
            <section key={sec.id} id={`section-${sec.id}`} className="scroll-mt-16">
              {/* Section header */}
              <div
                className="flex items-center gap-3 mb-5 pb-3"
                style={{ borderBottom: `1px solid var(--eureka-accent-tint-strong)`, fontFamily: 'var(--eu-display)' }}
              >
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.08em]" style={{ color: 'var(--eureka-accent)' }}>
                    {sec.id}
                  </span>
                  <h2
                    className="font-semibold tracking-[-0.015em] leading-tight break-words"
                    style={{ color: 'var(--rt-text)', fontSize: 'clamp(18px, 4.5vw, 22px)' }}
                  >
                    {sec.title}
                  </h2>
                  {sec.problemCount > 0 && (
                    <p className="text-[11px] text-[#86868b] mt-0.5">
                      {sec.problemCount} worked{' '}
                      {sec.problemCount === 1 ? 'problem' : 'problems'}
                    </p>
                  )}
                </div>
              </div>

              {/* Interleaved prose + problem blocks */}
              <div className="space-y-4">
                {sec.blocks.map((block, i) => {
                  if (block.kind === 'prose') {
                    return (
                      <div
                        key={`${sec.id}-prose-${i}`}
                        className="reading-card px-4 sm:px-6 py-5"
                        style={{ borderRadius: 16, border: '0.5px solid rgba(0,0,0,0.06)' }}
                      >
                        <div className="prose-reading text-[#1d1d1f]">
                          <MarkdownRenderer content={block.markdown} />
                        </div>
                      </div>
                    );
                  }
                  const problem = block.problem;
                  return (
                    <ProblemBlock
                      key={problem.id}
                      problem={problem}
                      index={indexById[problem.id] ?? 0}
                    />
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* Chapter footer navigation */}
        {nextChapter ? (
          <ChapterPager prev={prevChapter} next={nextChapter} />
        ) : (
          <ChapterPager
            variant="end"
            prev={prevChapter}
            endMessage={
              <p className="text-[17px] font-semibold tracking-tight text-[#1d1d1f]">
                End of Chapter {chapter.number}
              </p>
            }
          />
        )}
      </div>
    </div>
  );
}
