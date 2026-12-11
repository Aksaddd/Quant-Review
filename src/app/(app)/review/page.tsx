'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Flag, X } from 'lucide-react';
import { CHAPTER_BY_NUMBER, DRILL_BY_ID } from '@/data/course';
import { useDrillStore } from '@/stores/useDrillStore';

/** Review List, after Eureka's: every question marked for review, ready to retry. */
export default function ReviewListPage() {
  const { review, answers, toggleReview } = useDrillStore();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const ids = ready ? review.filter((id) => DRILL_BY_ID[id]) : [];

  return (
    <div className="eu-page">
      <div className="in">
        <h1 className="ttl">Review List</h1>
        <p className="lead">
          Every question you&rsquo;ve marked for review, from the drill and your mock exams. Mark questions with
          {' '}<b>⚑ Mark for review</b> in the drill.
        </p>

        {ids.length === 0 ? (
          <div className="eu-box mt-6 text-center py-8">
            <h2 style={{ fontSize: 26 }}>Nothing marked for review</h2>
            <p className="text-[16px] text-[#6e6e73] max-w-[30em] mx-auto">
              In any drill, tap <b>⚑ Mark for review</b>{' '}under a question you want to come back to. They&rsquo;ll all collect here.
            </p>
            <div className="flex gap-3 justify-center mt-5">
              <Link href="/drill" className="eu-btn">Open the drill</Link>
              <Link href="/mock" className="eu-btn soft">Mock exam</Link>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mt-6 mb-3">
              <span className="text-[15px] text-[#6e6e73]">{ids.length} marked</span>
              <Link href="/drill?s=review" className="eu-btn sm">Retry all in the drill</Link>
            </div>
            <div className="eu-box">
              <div className="eu-list">
                {ids.map((id) => {
                  const p = DRILL_BY_ID[id];
                  const a = answers[id];
                  return (
                    <div key={id} className="flex items-center gap-3">
                      <Flag size={16} className="shrink-0" style={{ color: 'var(--eureka-accent)' }} />
                      <Link href={`/drill?s=review&q=${id}`} className="min-w-0 flex-1">
                        <b className="block font-semibold truncate">{p.title}</b>
                        <small className="block text-[13px] text-[#86868b]">
                          Chapter {p.chapter} · {CHAPTER_BY_NUMBER[p.chapter]?.short} · {p.section} {p.sectionTitle}
                          {a ? ` · last answer ${a.correct ? 'right' : 'wrong'}` : ''}
                        </small>
                      </Link>
                      <button type="button" className="eu-more" onClick={() => toggleReview(id)} aria-label={`Remove ${p.title} from the review list`}>
                        <X size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
        <p className="eu-note">Saved in this browser, together with your drill progress.</p>
      </div>
    </div>
  );
}
