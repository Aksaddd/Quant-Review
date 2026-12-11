import BookHomeHead from '@/components/library/BookHomeHead';
import { BOOK_BY_ID } from '@/data/library';
import Link from 'next/link';
import { BookOpen, ChevronRight, Sparkles } from 'lucide-react';
import {
  aopsVol1Chapters,
  AOPS_VOL1_TOTAL_CHAPTERS,
} from '@/data/aops-vol1';

export default function AopsVol1IndexPage() {
  const ready = aopsVol1Chapters.length;
  return (
    <div>
      <BookHomeHead book={BOOK_BY_ID.aops} startHref="/read/aops-vol1/1" startLabel="Chapter 1 · Exponents and Logarithms" />
      <div className="eu-course slim"><div><h2>The book</h2><p className="sub">{BOOK_BY_ID.aops.blurb}</p></div></div>
      <div className="max-w-4xl mx-auto px-6 py-12">

      <section>
        <div className="flex items-baseline gap-3 mb-4 pb-2 border-b border-[#e8e8ed]">
          <span className="text-[11px] font-bold text-[#86868b] tabular-nums">
            AVAILABLE CHAPTERS
          </span>
          <span className="ml-auto text-[11px] text-[#86868b] tabular-nums">
            {ready} chapters
          </span>
        </div>
        <ul className="space-y-1">
          {aopsVol1Chapters.map((ch) => (
            <li key={ch.number}>
              <Link
                href={`/read/aops-vol1/${ch.number}`}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#f2f2f5] transition-colors group"
              >
                <span className="w-10 text-[11px] font-bold text-[#86868b] tabular-nums shrink-0">
                  Ch {ch.number}
                </span>
                <span className="flex-1 text-[14px] text-[#1d1d1f] group-hover:text-black leading-snug">
                  {ch.title}
                </span>
                {ch.highlight && (
                  <span
                    title="High-value chapter for quant prep"
                    className="text-[#d39800] shrink-0"
                  >
                    <Sparkles size={12} />
                  </span>
                )}
                <span className="text-[11px] text-[#86868b] tabular-nums shrink-0">
                  pp {ch.bookPages[0]}–{ch.bookPages[1]}
                </span>
                <ChevronRight
                  size={14}
                  className="text-[#86868b] group-hover:text-[#6e6e73] shrink-0"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {aopsVol1Chapters.length < AOPS_VOL1_TOTAL_CHAPTERS && (
      <section className="mt-12 p-5 rounded-xl bg-[#f6faff] border border-[#d8e6ff]">
        <h2 className="text-[13px] font-semibold text-[#1d1d1f] mb-2 uppercase tracking-wider">
          Coming soon
        </h2>
        <p className="text-[13px] text-[#6e6e73] leading-relaxed">
          Chapters {aopsVol1Chapters.length + 1}–{AOPS_VOL1_TOTAL_CHAPTERS} (geometry deep-dives, transformations,
          functions &amp; inequalities, sequences &amp; series, counting &amp; probability,
          sets &amp; logic) are pending a high-fidelity transcription pass. The raw
          source PDF is available in the content folder.
        </p>
      </section>)}
      </div>
    </div>
  );
}
