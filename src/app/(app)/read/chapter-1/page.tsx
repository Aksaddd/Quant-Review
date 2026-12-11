'use client';

import { useTextSettings } from '@/hooks/useTextSettings';
import { chapter1Principles } from '@/data/chapter1';
import MarkdownRenderer from '@/components/reader/MarkdownRenderer';
import TextControls from '@/components/reader/TextControls';
import ChapterPager from '@/components/reader/ChapterPager';
import Link from 'next/link';
import { ChevronLeft, Lightbulb } from 'lucide-react';

export default function Chapter1Page() {
  const { cssVars } = useTextSettings();

  return (
    <div className="bg-[#f5f5f7] min-h-screen">
      {/* Sticky breadcrumb bar */}
      <div className="sticky top-0 z-30 bg-white border-b border-[#e8e8ed]">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 h-12 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-1.5 text-xs text-[#86868b] font-medium min-w-0 flex-1">
            <Link
              href="/dashboard"
              aria-label="Back to dashboard"
              className="lg:hidden w-9 h-9 -ml-1.5 flex items-center justify-center rounded-full text-[#6e6e73] hover:text-[#1d1d1f] hover:bg-[#f2f2f5] transition-colors shrink-0"
            >
              <ChevronLeft size={18} />
            </Link>
            <span className="hidden sm:inline text-[#6e6e73] font-semibold truncate">Quant Finance Interview Prep</span>
            <span className="hidden sm:inline">/</span>
            <span className="text-[#1d1d1f] font-semibold truncate">Chapter 1<span className="hidden sm:inline">: General Principles</span></span>
          </div>
          <TextControls />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Chapter header */}
        <div className="bg-white border border-[#e8e8ed] rounded-lg p-6 mb-6">
          <p className="text-xs font-bold text-[var(--ka-blue)] uppercase tracking-widest mb-1">Chapter 1</p>
          <h1 className="text-2xl font-extrabold text-[#1d1d1f] mb-2">General Principles</h1>
          <p className="text-sm text-[#6e6e73] leading-relaxed max-w-2xl">
            Before diving into the technical content, this chapter establishes the five principles
            that separate candidates who get offers from those who don't. These principles apply
            to every interview, regardless of the specific questions asked.
          </p>

          {/* Principle index pills */}
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-[#e8e8ed]">
            {chapter1Principles.map((p) => (
              <a
                key={p.id}
                href={`#${p.id}`}
                className="px-2.5 py-1 rounded-full bg-[#f2f2f5] text-[#6e6e73] text-xs font-medium
                  hover:bg-[var(--ka-blue-light)] hover:text-[var(--ka-blue)] transition-colors"
              >
                {p.number}. {p.title.replace('Principle ' + p.number + ': ', '')}
              </a>
            ))}
          </div>
        </div>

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
                  <span className="w-8 h-8 rounded-full bg-[var(--ka-blue)] text-white flex items-center justify-center text-sm font-extrabold shrink-0 mt-0.5">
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
