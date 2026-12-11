'use client';

import { useTextSettings } from '@/hooks/useTextSettings';
import { useProgress } from '@/hooks/useProgress';
import { chapter2Problems, SECTIONS } from '@/data/problems';
import ProblemBlock from '@/components/reader/ProblemBlock';
import TableOfContents from '@/components/reader/TableOfContents';
import ReadingHeader from '@/components/reader/ReadingHeader';
import ReaderProgressPanel from '@/components/reader/ReaderProgressPanel';
import ChapterPager from '@/components/reader/ChapterPager';

export default function Chapter2Page() {
  const { cssVars } = useTextSettings();
  const { getProblemStatus } = useProgress();
  const ch2Solved = chapter2Problems.filter((p) => getProblemStatus(p.id) === 'solved').length;

  const grouped = SECTIONS.map((sec) => ({
    ...sec,
    problems: chapter2Problems.filter((p) => p.section === sec.id),
  }));

  return (
    <div className="reading-page min-h-screen">
      <ReadingHeader
        number={2}
        title="Brain Teasers"
        intro="Brain teasers are a staple of quantitative finance interviews. Nine categories of problem-solving techniques, from simplification and logic reasoning to modular arithmetic and proof by contradiction, each illustrated with problems from real finance interviews."
        solved={ch2Solved}
        total={chapter2Problems.length}
        sections={SECTIONS.map((s) => ({ id: s.id, title: s.title }))}
      />

      <div className="eu-readbody">
        {/* Table of contents */}
        <div className="mb-6">
          <TableOfContents problems={chapter2Problems} />
        </div>

        {/* Reading content */}
        <div className="reading-content space-y-12" style={cssVars}>
          {grouped.map((sec) => (
            <section key={sec.id} id={`section-${sec.id}`} className="scroll-mt-16">
              {/* Section header — KA unit header style */}
              <div className="flex items-center gap-3 mb-5 pb-3" style={{ borderBottom: '1px solid var(--eureka-accent-tint-strong)' }}>
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold uppercase tracking-[0.06em]" style={{ color: 'var(--eureka-accent)' }}>
                    {sec.id}
                  </span>
                  <h2 className="text-[24px] font-bold tracking-[-0.022em]" style={{ color: 'var(--rt-text)' }}>{sec.title}</h2>
                </div>
              </div>

              {/* Problems */}
              <div className="space-y-4">
                {sec.problems.map((problem) => {
                  const globalIndex = chapter2Problems.indexOf(problem) + 1;
                  return (
                    <ProblemBlock key={problem.id} problem={problem} index={globalIndex} />
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* Floating progress panel */}
        <ReaderProgressPanel />

        {/* Chapter footer navigation */}
        <ChapterPager
          prev={{ number: 1, title: 'General Principles', href: '/read/chapter-1' }}
          next={{ number: 3, title: 'Calculus and Linear Algebra', href: '/read/chapter-3' }}
        />
      </div>
    </div>
  );
}
