import fs from 'node:fs';
import path from 'node:path';
import { notFound } from 'next/navigation';
import { ChevronRight, Images } from 'lucide-react';
import MarkdownRenderer from '@/components/reader/MarkdownRenderer';
import ErgoText from '@/components/reader/ErgoText';
import {
  aopsVol1ChapterByNumber,
  aopsFigureById,
  aopsFiguresOfChapter,
  type AopsChapter,
} from '@/data/aops-vol1';
import { AOPS_COURSE_CHAPTERS, PART_OF_CHAPTER, aopsHref } from '@/data/aops-course';
import { AOPS_CONTENT_DIR as CONTENT_DIR, aopsSectionsOf } from '@/lib/aops-sections';
import { AopsChapterHeader, AopsChapterFooter } from '@/components/course/AopsChapterChrome';

/**
 * Normalize chapter markdown for rendering and inline figure crops.
 *
 * Source formats:
 *   - Ch 1-9: vision-transcribed prose with a metadata prelude (terminated by
 *     ---) and "<!-- PDF page N / book page M -->" markers at page breaks.
 *     Figures appear as italic placeholders: *[Figure: <caption>]*.
 *   - Ch 10+: clean "# Chapter N: Title" with ```figure-spec``` blocks
 *     containing structured figure metadata (id, caption, elements).
 *
 * Both formats are rewritten to standard markdown image syntax pointing at
 * code-generated SVG figures in /aops-figures/. For ch 10 the mapping is by
 * figure-spec id; for ch 3/9 it's a sequential match in reading order against
 * figures.json entries for that chapter.
 */
function preprocessChapterMarkdown(md: string, chapter: AopsChapter): string {
  // Strip leading YAML frontmatter (ch 20-28+ format: ---\n<metadata>\n---).
  let out = md.replace(/^---\s*\n[\s\S]*?\n---\s*\n/, '');
  // Strip vision-transcript prelude (ch 1-9 format).
  out = out.replace(/^[\s\S]*?\*This chapter spans[\s\S]*?\n---\s*\n/, '');
  // remark-math 6.x quirks:
  //   1) `$$\begin{aligned}` on the same line strips the `\begin{aligned}`
  //      prefix from the math content sent to KaTeX.
  //   2) Single-line `$$...$$` is parsed as inlineMath, which makes KaTeX
  //      reject display-only commands like `\tag`.
  // Workaround for both: ensure `$$` always sits on its own line. That
  // forces remark-math to recognize the block as display math and keeps
  // `\begin{...}` / `\end{...}` cleanly separated.
  // Single-line `$$...$$` (display math on one line) — split onto 3 lines.
  // Preserve any leading blockquote markers `>` so the content stays inside
  // the blockquote.
  out = out.replace(
    /^([ \t]*(?:>[ \t]*)*)\$\$(?!\n)([^\n]*?)(?<!\n)\$\$[ \t]*$/gm,
    (_, prefix, content) => `${prefix}$$\n${prefix}${content}\n${prefix}$$`,
  );
  // `$$\begin{...}` — separate `$$` and `\begin{...}` onto their own lines,
  // preserving any leading blockquote prefix.
  out = out.replace(
    /^([ \t]*(?:>[ \t]*)*)\$\$(\\begin\{[a-zA-Z*]+\})/gm,
    (_, prefix, beginCmd) => `${prefix}$$\n${prefix}${beginCmd}`,
  );
  // `\end{...}$$` — separate them onto their own lines, preserving prefix.
  out = out.replace(
    /^([ \t]*(?:>[ \t]*)*)(\\end\{[a-zA-Z*]+\})\$\$[ \t]*$/gm,
    (_, prefix, endCmd) => `${prefix}${endCmd}\n${prefix}$$`,
  );
  // `<text>$$` at end of line (multi-line math block closing on a content
  // line) — push the closing `$$` to its own line. Skip lines that begin
  // with `$$` (already-split single-line display math).
  out = out.replace(
    /^([ \t]*(?:>[ \t]*)*)(?!\$\$)(.+?)\$\$[ \t]*$/gm,
    (_, prefix, content) => `${prefix}${content}\n${prefix}$$`,
  );
  // Strip page-tracking HTML comments — no longer rendered inline.
  out = out.replace(/<!--[\s\S]*?-->/g, '');
  out = out.replace(/^\s*#\s+Chapter\s+\d+[^\n]*\n+/, '');
  out = out.replace(/^\s*#\s+\*[^*\n]+\*\s*\n+/, '');

  // Ch 10: figure-spec block → cropped figure image (id-based lookup).
  out = out.replace(/```figure-spec\n([\s\S]*?)\n```/g, (_, body) => {
    const captionMatch = body.match(/^caption:\s*(.+?)$/m);
    const idMatch = body.match(/^id:\s*(\S+)/m);
    const caption = captionMatch ? captionMatch[1].trim() : 'figure';
    const id = idMatch ? idMatch[1].trim() : '';
    const fig = aopsFigureById[id];
    if (fig) return `![${caption}](/aops-figures/${fig.id}.${fig.format ?? 'svg'})`;
    // Fall back to italic placeholder if no crop mapping exists.
    return `*[Figure: ${caption}]*`;
  });

  // Ch 3, 9, 11: sequential placeholder match against chapter's figures.json
  // entries. The first *[Figure: ...]* gets the first figure, etc.
  const chapterFigures = aopsFiguresOfChapter(chapter.number);
  if (chapterFigures.length > 0) {
    let figIndex = 0;
    out = out.replace(/\*\[Figures?:\s*([^\]]+)\]\*/g, (_, captionText) => {
      const fig = chapterFigures[figIndex++];
      const cleanCaption = captionText.trim().replace(/\.$/, '');
      if (fig) return `![${cleanCaption}](/aops-figures/${fig.id}.${fig.format ?? 'svg'})`;
      return `*[Figure: ${captionText.trim()}]*`;
    });
  }

  return out.trimStart();
}

function loadChapterMarkdown(chapter: AopsChapter): string {
  const full = path.join(CONTENT_DIR, chapter.filename);
  return preprocessChapterMarkdown(fs.readFileSync(full, 'utf-8'), chapter);
}

/**
 * Renders a collapsible gallery of the original PDF page scans for the chapter.
 * Source jpegs live in content/ and are served via /api/aops-vol1/page/[n].
 * Used as a fallback for figures that aren't yet rendered as inline diagrams —
 * readers can pop open the gallery to see the original geometry diagrams.
 *
 * `defaultOpen` is set when the chapter has no inlined figures so the gallery
 * is the primary way to see geometry; in that case the summary text also
 * shifts from "supplementary reference" to "primary figure source".
 */
function SourcePages({
  chapter,
  defaultOpen = false,
}: {
  chapter: { pdfPages: [number, number]; bookPages: [number, number] };
  defaultOpen?: boolean;
}) {
  const [start, end] = chapter.pdfPages;
  const [bookStart] = chapter.bookPages;
  const pages: Array<{ pdf: number; book: number }> = [];
  for (let i = start; i <= end; i++) {
    pages.push({ pdf: i, book: bookStart + (i - start) });
  }

  return (
    <details className="mt-12 group" open={defaultOpen}>
      <summary className="cursor-pointer list-none flex items-center gap-2 px-4 py-3 rounded-lg bg-[#f6faff] border border-[#d8e6ff] hover:bg-[#eef4fb] transition-colors">
        <Images size={14} className="text-[#0071e3]" />
        <span className="text-[13px] font-semibold text-[#1d1d1f]">
          {defaultOpen
            ? 'Figures: original textbook page scans'
            : 'Source pages from the original textbook'}
        </span>
        <span className="text-[12px] text-[#6e6e73] tabular-nums">
          ({pages.length} pages, pp {chapter.bookPages[0]}–{chapter.bookPages[1]})
        </span>
        <ChevronRight
          size={14}
          className="ml-auto text-[#86868b] transition-transform group-open:rotate-90"
        />
      </summary>
      <p className="mt-3 px-1 text-[12px] text-[#6e6e73] leading-relaxed">
        {defaultOpen
          ? "This chapter's figures haven't been extracted as standalone diagrams yet — refer to the full-page scans below for any problem that mentions a figure."
          : 'Reference: full-page scans from the printed book. Individual figures are already extracted and inlined with the prose above; use this gallery to see surrounding context or to verify a transcription.'}
      </p>
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {pages.map((p) => (
          <a
            key={p.pdf}
            href={`/api/aops-vol1/page/${p.pdf}`}
            target="_blank"
            rel="noreferrer"
            className="block rounded-lg overflow-hidden border border-[#e8e8ed] hover:border-[#0071e3] hover:shadow-md transition-all bg-white"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/aops-vol1/page/${p.pdf}`}
              alt={`Source page ${p.book} (PDF page ${p.pdf})`}
              loading="lazy"
              className="w-full h-auto block"
            />
            <div className="px-3 py-2 text-[11px] text-[#6e6e73] flex items-center justify-between border-t border-[#e8e8ed]">
              <span className="font-semibold text-[#1d1d1f]">Page {p.book}</span>
              <span className="tabular-nums text-[#86868b]">PDF {p.pdf}</span>
            </div>
          </a>
        ))}
      </div>
    </details>
  );
}

export default async function AopsVol1ChapterPage({
  params,
}: {
  params: Promise<{ chapter: string }>;
}) {
  const { chapter: chapterParam } = await params;
  const num = Number.parseInt(chapterParam, 10);
  const chapter = aopsVol1ChapterByNumber[num];
  if (!chapter) notFound();

  const prev = aopsVol1ChapterByNumber[num - 1];
  const next = aopsVol1ChapterByNumber[num + 1];
  const markdown = loadChapterMarkdown(chapter);

  const sections = aopsSectionsOf(chapter);
  const part = PART_OF_CHAPTER[chapter.number];
  const numbered = sections.filter((s) => s.id !== 'problems').length;
  const hasProblems = sections.some((s) => s.id === 'problems');
  const intro = [
    part ? `Part: ${part.title}.` : null,
    numbered ? `${numbered} section${numbered === 1 ? '' : 's'}${hasProblems ? ' and a problem set' : ''}.` : null,
    chapter.highlight ? 'A high-value chapter for quant prep.' : null,
  ].filter(Boolean).join(' ');
  const ref = (c?: AopsChapter) => (c ? { number: c.number, title: c.title, href: aopsHref.chapter(c.number) } : undefined);

  return (
    <div className="reading-page min-h-screen">
      <AopsChapterHeader
        number={chapter.number}
        title={chapter.title}
        meta={`AoPS Vol. 1 · pp ${chapter.bookPages[0]}–${chapter.bookPages[1]}`}
        intro={intro}
        sections={sections}
      />

      <div className="eu-readbody">
        <ErgoText docId={`aops-${chapter.number}`}>
          <article>
            <MarkdownRenderer content={markdown} />
          </article>
        </ErgoText>

        {/* Source pages from the original textbook. For chapters whose
            figures haven't been extracted into standalone diagrams yet
            (no entries in figures.json), expand the gallery by default so
            the page scans are visible without an extra click. */}
        <SourcePages
          chapter={chapter}
          defaultOpen={aopsFiguresOfChapter(chapter.number).length === 0}
        />

        <AopsChapterFooter number={chapter.number} prev={ref(prev)} next={ref(next)} />
      </div>
    </div>
  );
}

export function generateStaticParams() {
  return AOPS_COURSE_CHAPTERS.map((c) => ({ chapter: String(c.number) }));
}
