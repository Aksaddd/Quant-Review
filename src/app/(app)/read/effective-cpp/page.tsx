'use client';

import BookHomeHead from '@/components/library/BookHomeHead';
import { BOOK_BY_ID } from '@/data/library';
import Link from 'next/link';
import { BookOpen, ChevronRight, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';
import { effectiveCppChapters, effectiveCppItems } from '@/data/effective-cpp';

const DIFFICULTY_STYLES: Record<string, { bg: string; fg: string; label: string }> = {
  beginner:     { bg: 'bg-[#e6f4ea]', fg: 'text-[#1e6b34]', label: 'Beginner' },
  intermediate: { bg: 'bg-[#fff4de]', fg: 'text-[#8a5a00]', label: 'Intermediate' },
  advanced:     { bg: 'bg-[#fde8e6]', fg: 'text-[#a21f1f]', label: 'Advanced' },
};

export default function EffectiveCppIndexPage() {
  const total = effectiveCppItems.length;
  return (
    <div>
      <BookHomeHead book={BOOK_BY_ID.ecpp} startHref="/read/effective-cpp/1" startLabel="Item 1 · C++ as a federation of languages" />
      <div className="eu-course slim"><div><h2>The book</h2><p className="sub">{BOOK_BY_ID.ecpp.blurb}</p></div></div>
      <div className="max-w-4xl mx-auto px-6 py-12">

      <div className="space-y-10">
        {effectiveCppChapters.map((chap) => (
          <section key={chap.number}>
            <div className="flex items-baseline gap-3 mb-4 pb-2 border-b border-[#e8e8ed]">
              <span className="text-[11px] font-bold text-[#86868b] tabular-nums">
                CHAPTER {chap.number}
              </span>
              <h2 className="text-[17px] font-semibold text-[#1d1d1f] tracking-tight">
                {chap.title}
              </h2>
              <span className="ml-auto text-[11px] text-[#86868b] tabular-nums">
                {chap.items.length} items
              </span>
            </div>
            <ul className="space-y-1">
              {chap.items.map((it) => {
                const d = DIFFICULTY_STYLES[it.difficulty] ?? DIFFICULTY_STYLES.intermediate;
                return (
                  <li key={it.item}>
                    <Link
                      href={`/read/effective-cpp/${it.item}`}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#f2f2f5] transition-colors group"
                    >
                      <span className="w-8 text-[11px] font-bold text-[#86868b] tabular-nums shrink-0">
                        #{it.item}
                      </span>
                      <span className="flex-1 text-[14px] text-[#1d1d1f] group-hover:text-black leading-snug">
                        {it.title.replace(/\.$/, '')}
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
                      {it.has_missing_figure && (
                        <span
                          title="Original printed figure is missing"
                          className="text-[10px] text-[#86868b] shrink-0"
                        >
                          <Sparkles size={11} />
                        </span>
                      )}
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
