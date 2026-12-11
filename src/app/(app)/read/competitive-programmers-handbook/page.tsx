'use client';

import BookHomeHead from '@/components/library/BookHomeHead';
import { BOOK_BY_ID } from '@/data/library';
import Link from 'next/link';
import { BookOpen, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import {
  cpHandbookChapters,
  cpHandbookParts,
} from '@/data/competitive-programmers-handbook';

const DIFFICULTY_STYLES: Record<string, { bg: string; fg: string; label: string }> = {
  beginner:     { bg: 'bg-[#e6f4ea]', fg: 'text-[#1e6b34]', label: 'Beginner' },
  intermediate: { bg: 'bg-[#fff4de]', fg: 'text-[#8a5a00]', label: 'Intermediate' },
  advanced:     { bg: 'bg-[#fde8e6]', fg: 'text-[#a21f1f]', label: 'Advanced' },
};

export default function CpHandbookIndexPage() {
  const total = cpHandbookChapters.length;
  return (
    <div>
      <BookHomeHead book={BOOK_BY_ID.cph} startHref="/read/competitive-programmers-handbook/1" startLabel="Chapter 1 · Introduction" />
      <div className="eu-course slim"><div><h2>The book</h2><p className="sub">{BOOK_BY_ID.cph.blurb}</p></div></div>
      <div className="max-w-4xl mx-auto px-6 py-12">

      <div className="space-y-12">
        {cpHandbookParts.map((part) => (
          <section key={part.number}>
            <div className="flex items-baseline gap-3 mb-5 pb-2 border-b-2 border-[#1d1d1f]">
              <span className="text-[11px] font-bold text-[#0071e3] tabular-nums">
                PART {part.roman}
              </span>
              <h2 className="text-[20px] font-semibold text-[#1d1d1f] tracking-tight">
                {part.title}
              </h2>
              <span className="ml-auto text-[11px] text-[#86868b] tabular-nums">
                {part.chapters.length} chapters
              </span>
            </div>
            <ul className="space-y-1">
              {part.chapters.map((ch) => {
                const d = DIFFICULTY_STYLES[ch.difficulty] ?? DIFFICULTY_STYLES.intermediate;
                return (
                  <li key={ch.chapter}>
                    <Link
                      href={`/read/competitive-programmers-handbook/${ch.chapter}`}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#f2f2f5] transition-colors group"
                    >
                      <span className="w-10 text-[11px] font-bold text-[#86868b] tabular-nums shrink-0">
                        Ch {ch.chapter}
                      </span>
                      <span className="flex-1 text-[14px] text-[#1d1d1f] group-hover:text-black leading-snug">
                        {ch.title}
                      </span>
                      <span
                        className={clsx(
                          'text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0',
                          d.bg,
                          d.fg,
                        )}
                      >
                        {d.label}
                      </span>
                      <ChevronRight
                        size={14}
                        className="text-[#86868b] group-hover:text-[#6e6e73] shrink-0"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      </div>
    </div>
  );
}
