import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { COURSE, COURSE_CHAPTERS, DRILL_POOL } from '@/data/course';
import { allFlashcards } from '@/data/flashcards';

export const metadata = { title: `Syllabus · ${COURSE.code}` };

/** Syllabus, after Eureka's: the course at a glance, what it weighs, and what is good to know. */
export default function SyllabusPage() {
  const totalProblems = COURSE_CHAPTERS.reduce((n, c) => n + c.problems.length, 0);
  const weighted = COURSE_CHAPTERS.filter((c) => c.problems.length > 0);

  return (
    <div className="eu-page">
      <div className="in">
        <Link href="/dashboard" className="back"><ArrowLeft size={15} /> {COURSE.code}</Link>
        <h1 className="ttl">Syllabus</h1>
        <p className="lead" style={{ marginTop: 8 }}>
          {COURSE.code}: {COURSE.title} · {COURSE.author}, <em>{COURSE.book}</em> · Self-paced
        </p>

        <div className="eu-box mt-6">
          <h2>At a glance</h2>
          <div className="eu-kv">
            <div><small>Format</small>Self-paced, seven chapters</div>
            <div><small>Textbook</small>{COURSE.book}</div>
            <div><small>Problems</small>{totalProblems} worked problems, {DRILL_POOL.length} with multiple-choice answers</div>
            <div><small>Flashcards</small>{allFlashcards.length} cards, reviewed on a spaced schedule</div>
            <div><small>Suggested pace</small>A chapter a week, and your flashcards every day</div>
            <div><small>You will need</small>Paper and a pen. Most interviews allow no calculator, so practice without one.</div>
          </div>
        </div>

        <div className="eu-box">
          <h2>What the course weighs</h2>
          <p className="text-[14px] text-[#6e6e73] -mt-1 mb-3">Each chapter&rsquo;s share of the course&rsquo;s worked problems.</p>
          {weighted.map((c) => {
            const pct = Math.round((c.problems.length / totalProblems) * 100);
            return (
              <div key={c.number} className="eu-weight">
                <div className="h"><span>{c.number}. {c.title}</span><span>{pct}%</span></div>
                <p>{c.problems.length} problems across {c.units.length} sections.</p>
                <div className="tr"><i style={{ width: `${pct}%` }} /></div>
              </div>
            );
          })}
        </div>

        <div className="eu-box">
          <h2>Good to know</h2>
          <div className="eu-list">
            <p className="m-0">Start with Chapter 1. Its five principles are how interviewers judge every answer that follows.</p>
            <p className="m-0">Say your reasoning out loud as you solve. Interviewers grade the approach as much as the answer.</p>
            <p className="m-0">Brain teasers and probability come up in almost every first-round interview; give them the most time.</p>
            <p className="m-0">Do your flashcards every day, even for five minutes. Spaced review only works if you keep the schedule.</p>
          </div>
        </div>

        <p className="eu-note">
          This page summarizes the course for quick reference. Where anything here differs from the book, the book is the one that counts.
        </p>
      </div>
    </div>
  );
}
