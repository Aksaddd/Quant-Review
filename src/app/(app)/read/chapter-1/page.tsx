'use client';

import { useTextSettings } from '@/hooks/useTextSettings';
import { chapter1Principles } from '@/data/chapter1';
import MarkdownRenderer from '@/components/reader/MarkdownRenderer';
import ReadingHeader from '@/components/reader/ReadingHeader';
import ChapterPager from '@/components/reader/ChapterPager';
import { Lightbulb } from 'lucide-react';

export default function Chapter1Page() {
  const { cssVars } = useTextSettings();

  return (
    <div className="reading-page min-h-screen">
      <ReadingHeader
        number={1}
        title="General Principles"
        intro="Before diving into the technical content, this chapter establishes the five principles that separate candidates who get offers from those who don’t. They apply to every interview, whatever the questions."
        solved={0}
        total={0}
        sections={chapter1Principles.map((p) => ({ id: p.id, title: `${p.number}. ${p.title.replace('Principle ' + p.number + ': ', '')}` }))}
        anchorOf={(id) => id}
      />

      <div className="eu-readbody">
        {/* Principles */}
        <div className="reading-content space-y-6" style={cssVars}>
          {chapter1Principles.map((principle) => (
            <div
              key={principle.id}
              id={principle.id}
              className="bg-white border border-[#e8e8ed] rounded-lg overflow-hidden scroll-mt-16"
            >
              {/* Principle header */}
              <div className="px-6 pt-5 pb-4 border-b border-[#e8e8ed] bg-white">
                <div className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-full bg-[var(--eureka-accent)] text-white flex items-center justify-center text-sm font-extrabold shrink-0 mt-0.5">
                    {principle.number}
                  </span>
                  <div>
                    <p className="text-[10px] font-bold text-[#86868b] uppercase tracking-wider mb-0.5">
                      Principle {principle.number}
                    </p>
                    <h2 className="text-lg font-extrabold text-[#1d1d1f]">
                      {principle.title.replace(`Principle ${principle.number}: `, '')}
                    </h2>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="px-6 py-5">
                <div className="prose-reading text-[#1d1d1f]">
                  <MarkdownRenderer content={principle.content} />
                </div>
              </div>

              {/* Key takeaway */}
              <div className="px-6 pb-5">
                <div className="flex gap-3 p-4 rounded-lg bg-[var(--ka-blue-light)] border border-[#a8c4f8]">
                  <Lightbulb size={16} className="text-[var(--ka-blue)] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-[var(--ka-blue)] uppercase tracking-wider mb-1">Key Takeaway</p>
                    <p className="text-sm font-medium text-[#1d1d1f]">{principle.keyTakeaway}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Chapter footer navigation */}
        <ChapterPager
          next={{ number: 2, title: 'Brain Teasers', href: '/read/chapter-2' }}
        />
      </div>
    </div>
  );
}
