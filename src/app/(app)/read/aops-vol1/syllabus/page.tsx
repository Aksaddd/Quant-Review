import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { AOPS_COURSE, AOPS_COURSE_CHAPTERS, AOPS_PARTS, AOPS_TOTAL_PAGES, aopsHref } from '@/data/aops-course';
import { aopsAllSections } from '@/lib/aops-sections';

export const metadata = { title: `Syllabus · ${AOPS_COURSE.code}` };

/** MATH 101's syllabus, after QUANT 101's: the course at a glance, its parts and their weight, and tips. */
export default function AopsSyllabusPage() {
  const sections = aopsAllSections();
  const sectionTotal = Object.values(sections).reduce((n, s) => n + s.filter((x) => x.id !== 'problems').length, 0);
  const problemSets = Object.values(sections).filter((s) => s.some((x) => x.id === 'problems')).length;
  const highlights = AOPS_COURSE_CHAPTERS.filter((c) => c.highlight);

  return (
    <div className="eu-page">
      <div className="in">
        <Link href={aopsHref.home} className="back"><ArrowLeft size={15} /> {AOPS_COURSE.code}</Link>
        <h1 className="ttl">Syllabus</h1>
        <p className="lead" style={{ marginTop: 8 }}>
          {AOPS_COURSE.code}: {AOPS_COURSE.title} · {AOPS_COURSE.author}, <em>{AOPS_COURSE.book}</em> · Self-paced
        </p>

        <div className="eu-box mt-6">
          <h2>At a glance</h2>
          <div className="eu-kv">
            <div><small>Format</small>Self-paced, {AOPS_COURSE_CHAPTERS.length} chapters in {AOPS_PARTS.length} parts</div>
            <div><small>Textbook</small>{AOPS_COURSE.book}</div>
            <div><small>Length</small>{AOPS_TOTAL_PAGES} book pages, {sectionTotal} sections, {problemSets} end-of-chapter problem sets</div>
            <div><small>Suggested pace</small>Two or three chapters a week; slow down for the highlighted ones</div>
            <div><small>You will need</small>Paper and a pencil. Work every example before you read its solution.</div>
          </div>
        </div>

        <div className="eu-box">
          <h2>What the course weighs</h2>
          <p className="text-[14px] text-[#6e6e73] -mt-1 mb-3">Each part&rsquo;s share of the book&rsquo;s pages.</p>
          {AOPS_PARTS.map((p) => {
            const chs = AOPS_COURSE_CHAPTERS.filter((c) => p.chapters.includes(c.number));
            const pages = chs.reduce((n, c) => n + c.pages, 0);
            const pct = Math.round((pages / AOPS_TOTAL_PAGES) * 100);
            return (
              <div key={p.id} className="eu-weight">
                <div className="h"><span>{p.title}</span><span>{pct}%</span></div>
                <p>Chapters {p.chapters[0]}–{p.chapters[p.chapters.length - 1]}, {pages} pages. {p.blurb}</p>
                <div className="tr"><i style={{ width: `${pct}%` }} /></div>
              </div>
            );
          })}
        </div>

        <div className="eu-box">
          <h2>Good to know</h2>
          <div className="eu-list">
            <p className="m-0">
              For quant interviews, give the most time to{' '}
              {highlights.map((c, i) => (
                <span key={c.number}>
                  {i > 0 && (i === highlights.length - 1 ? ' and ' : ', ')}
                  <Link href={c.href} className="text-[var(--eu-accent)]">{c.title}</Link>
                </span>
              ))}.
            </p>
            <p className="m-0">Try each problem set before moving on. The problems are where the chapter&rsquo;s ideas stick.</p>
            <p className="m-0">Figures are redrawn inline; each chapter also links its original page scans if a figure is unclear.</p>
            <p className="m-0">When you are ready, take the basics into <Link href="/dashboard" className="text-[var(--eu-accent)]">QUANT 101</Link>.</p>
          </div>
        </div>

        <p className="eu-note">
          This page summarizes the course for quick reference. Where anything here differs from the book, the book is the one that counts.
        </p>
      </div>
    </div>
  );
}
