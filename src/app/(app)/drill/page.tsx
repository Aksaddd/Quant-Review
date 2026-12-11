'use client';

import Link from 'next/link';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, Flag, Shuffle, ListOrdered } from 'lucide-react';
import { clsx } from 'clsx';
import {
  CHAPTER_BY_NUMBER, DRILL_BY_ID, DRILL_POOL, DRILL_SUBJECTS, shuffle, todayKey,
} from '@/data/course';
import { useDrillStore, drillStreak } from '@/stores/useDrillStore';
import { useProgress } from '@/hooks/useProgress';
import MarkdownRenderer from '@/components/reader/MarkdownRenderer';

type SubjectId = string; // a chapter number, or 'mixed' | 'missed' | 'review'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function DrillPage() {
  return (
    <Suspense fallback={<div className="eu-page" />}>
      <Drill />
    </Suspense>
  );
}

/**
 * The multiple-choice drill, after Eureka's: a title per subject, a row of
 * squares (one per question), the question card, and the subjects down the
 * right. Weakest questions come first; every choice is explained.
 */
function Drill() {
  const params = useSearchParams();
  const subject: SubjectId = params.get('s') ?? DRILL_SUBJECTS[0].id;
  const jumpTo = params.get('q');

  const store = useDrillStore();
  const { answers, mastered, review, daily } = store;
  const { getProblemStatus, setProblemStatus } = useProgress();

  const [ready, setReady] = useState(false);
  const [order, setOrder] = useState<string[]>([]);
  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [random, setRandom] = useState(false);
  const [runStreak, setRunStreak] = useState(0);

  useEffect(() => setReady(true), []);

  // Build the question order when the subject (or the order mode) changes. Read the
  // store once here, so questions don't jump around while you answer them.
  useEffect(() => {
    if (!ready) return;
    const s = useDrillStore.getState();
    let ids: string[];
    if (subject === 'mixed') ids = DRILL_POOL.map((p) => p.id);
    else if (subject === 'missed') ids = DRILL_POOL.filter((p) => s.answers[p.id] && !s.answers[p.id].correct).map((p) => p.id);
    else if (subject === 'review') ids = s.review.filter((id) => DRILL_BY_ID[id]);
    else ids = DRILL_SUBJECTS.find((x) => x.id === subject)?.ids ?? [];

    const rank = (id: string) => {
      const a = s.answers[id];
      if (s.mastered.includes(id)) return 3;
      if (a && !a.correct) return 0;
      if (!a) return 1;
      return 2;
    };
    const next = random || subject === 'mixed'
      ? shuffle(ids, Date.now() % 100000)
      : [...ids].sort((a, b) => rank(a) - rank(b));
    setOrder(next);
    const j = jumpTo ? next.indexOf(jumpTo) : -1;
    setIdx(j >= 0 ? j : 0);
    setPicks({});
    setRunStreak(0);
  }, [subject, random, ready, jumpTo]);

  const id = order[idx];
  const p = id ? DRILL_BY_ID[id] : undefined;
  const choices = p?.choices ?? [];
  const picked = id ? picks[id] : undefined;
  const correctId = choices.find((c) => c.correct)?.id;

  const pick = useCallback(
    (choiceId: string) => {
      if (!p || picks[p.id]) return;
      const ok = choiceId === correctId;
      setPicks((m) => ({ ...m, [p.id]: choiceId }));
      store.answer(p.id, choiceId, ok);
      setRunStreak((n) => (ok ? n + 1 : 0));
      const status = getProblemStatus(p.id);
      if (ok && status !== 'solved') setProblemStatus(p.id, 'solved');
      if (!ok && status === 'unseen') setProblemStatus(p.id, 'attempted');
    },
    [p, picks, correctId, store, getProblemStatus, setProblemStatus]
  );

  const go = useCallback((d: number) => setIdx((i) => Math.max(0, Math.min(order.length - 1, i + d))), [order.length]);

  // Keys: 1–4 or A–D to answer, ← and → to move, Enter for the main button.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const n = '123456'.indexOf(k) >= 0 ? '123456'.indexOf(k) : 'abcdef'.indexOf(k);
      if (n >= 0 && choices[n]) { e.preventDefault(); pick(choices[n].id); }
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Enter' && picked) { e.preventDefault(); go(1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choices, pick, go, picked]);

  const sessionAnswered = Object.keys(picks).length;
  const sessionRight = Object.entries(picks).filter(([q, c]) => DRILL_BY_ID[q]?.choices?.find((x) => x.correct)?.id === c).length;
  const today = ready ? daily[todayKey()] ?? 0 : 0;
  const streakDays = ready ? drillStreak(daily) : 0;

  const subj = DRILL_SUBJECTS.find((x) => x.id === subject);
  const title =
    subject === 'mixed' ? 'Mixed' : subject === 'missed' ? 'Missed questions' : subject === 'review' ? 'Review List'
    : subj?.title ?? 'Drill';
  const lead =
    subject === 'mixed' ? 'Every question in the course, shuffled together.'
    : subject === 'missed' ? 'The questions whose last answer was wrong.'
    : subject === 'review' ? 'The questions you marked for review.'
    : `${CHAPTER_BY_NUMBER[Number(subject)]?.blurb ?? ''} Chapter ${subject}.`;

  const chapter = p ? CHAPTER_BY_NUMBER[p.chapter] : undefined;
  const missedCount = ready ? DRILL_POOL.filter((q) => answers[q.id] && !answers[q.id].correct).length : 0;

  return (
    <div className="eu-page">
      <div className="in wide">
        <div className="eu-drill">
          <div className="min-w-0">
            <div className="eu-drill-h">
              <div className="min-w-0">
                <h1 className="ttl">{title}</h1>
                <p className="lead" style={{ marginTop: 8 }}>{lead}</p>
              </div>
              <div className="today">
                <b>{today} answered today</b>
                {streakDays > 0 ? `${streakDays}-day streak` : 'Study today to start a streak'}
              </div>
            </div>

            {order.length > 0 && (
              <div className="eu-squares" role="list" aria-label="Questions">
                {order.map((q, i) => {
                  const a = ready ? answers[q] : undefined;
                  return (
                    <button
                      key={q}
                      type="button"
                      role="listitem"
                      aria-label={`Question ${i + 1}${a ? (a.correct ? ', right' : ', wrong') : ''}`}
                      className={clsx(a && (a.correct ? 'ok' : 'no'), i === idx && 'cur')}
                      onClick={() => setIdx(i)}
                    />
                  );
                })}
              </div>
            )}

            <div className="eu-dstats">
              <span>Question <b>{order.length ? idx + 1 : 0}</b> of {order.length}</span>
              <span><b>{sessionAnswered}</b> answered</span>
              <span><b>{sessionRight}</b> right</span>
              <span>Streak <b>{runStreak}</b></span>
              <span className="sp" />
              <button type="button" className={clsx('eu-chipbtn', random && 'on')} onClick={() => setRandom((v) => !v)}>
                {random ? <ListOrdered size={14} /> : <Shuffle size={14} />} {random ? 'Weakest first' : 'Randomize'}
              </button>
            </div>

            {!p ? (
              <div className="eu-box text-center py-10">
                <h2>{subject === 'review' ? 'Nothing marked for review' : subject === 'missed' ? 'Nothing missed right now' : 'Loading questions…'}</h2>
                {(subject === 'review' || subject === 'missed') && (
                  <p className="text-[15px] text-[#6e6e73]">
                    {subject === 'review'
                      ? 'Tap “Mark for review” under any question to collect it here.'
                      : 'Every question you have answered, you last answered right.'}
                  </p>
                )}
                {(subject === 'review' || subject === 'missed') && (
                  <Link href="/drill" className="eu-btn mt-5">Open the drill</Link>
                )}
              </div>
            ) : (
              <div className="eu-q">
                <div className="top">
                  <span className="eu-tag">{p.section} · {p.sectionTitle}</span>
                  <span className="eu-tag" style={{ textTransform: 'capitalize' }}>{p.difficulty}</span>
                  <span className="eu-tag ac">{p.title}</span>
                  <span className="n">{idx + 1} / {order.length}</span>
                </div>

                <div className="stem"><MarkdownRenderer content={p.setup} /></div>

                <div role="radiogroup" aria-label="Answers">
                  {choices.map((c, i) => {
                    const state = picked
                      ? c.id === correctId ? 'ok' : c.id === picked ? 'no' : ''
                      : '';
                    return (
                      <button
                        key={c.id}
                        type="button"
                        role="radio"
                        aria-checked={picked === c.id}
                        disabled={!!picked}
                        className={clsx('eu-opt', state, picked && !state && 'opacity-60')}
                        onClick={() => pick(c.id)}
                      >
                        <span className="l">{LETTERS[i]}</span>
                        <span className="tx">
                          <MarkdownRenderer content={c.text} />
                          {picked && state && c.rationale && <span className="why">{c.rationale}</span>}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {picked && (
                  <div className={clsx('eu-verdict', picked === correctId ? 'ok' : 'no')}>
                    {picked === correctId ? 'Right. ' : `Not quite. The answer is ${LETTERS[choices.findIndex((c) => c.id === correctId)]}. `}
                    {chapter && (
                      <Link href={`${chapter.href}#${p.id}`}>Read the full solution in Chapter {chapter.number} ›</Link>
                    )}
                  </div>
                )}

                <div className="eu-qfoot">
                  <button type="button" className={clsx('eu-chipbtn', ready && mastered.includes(p.id) && 'on')} onClick={() => store.toggleMastered(p.id)}>
                    <Check size={14} /> {ready && mastered.includes(p.id) ? 'Mastered' : 'Mark as mastered'}
                  </button>
                  <button type="button" className={clsx('eu-chipbtn', ready && review.includes(p.id) && 'on')} onClick={() => store.toggleReview(p.id)}>
                    <Flag size={14} /> {ready && review.includes(p.id) ? 'Marked for review' : 'Mark for review'}
                  </button>
                  <span className="sp" />
                  <button type="button" className="eu-btn line sm" onClick={() => go(-1)} disabled={idx === 0}>
                    <ArrowLeft size={15} /> Previous
                  </button>
                  <button type="button" className="eu-btn sm" onClick={() => go(1)} disabled={idx >= order.length - 1}>
                    Next <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}

            <p className="eu-note">
              Tap any square to jump to that question. Keys: 1 to 4 (or A to D) to answer, ← and → to move between
              questions, Enter for the next one. Progress is saved in this browser.{' '}
              <Link href="/review">Review list</Link> · <Link href="/mock">Mock exam</Link>
            </p>
          </div>

          <aside className="eu-subj" aria-label="Subjects">
            {DRILL_SUBJECTS.map((s) => {
              const right = ready ? s.ids.filter((q) => answers[q]?.correct).length : 0;
              const m = ready ? s.ids.filter((q) => mastered.includes(q)).length : 0;
              const left = s.ids.length - right;
              return (
                <Link key={s.id} href={`/drill?s=${s.id}`} className={clsx(subject === s.id && 'on')}>
                  <span className="r"><b>{s.title}</b><small>{left} left · {m} mastered</small></span>
                  <span className="tr block"><i style={{ width: `${(right / s.ids.length) * 100}%` }} /></span>
                </Link>
              );
            })}
            <Link href="/drill?s=mixed" className={clsx(subject === 'mixed' && 'on')}>
              <span className="r"><b>Mixed</b><small>{DRILL_POOL.length} questions</small></span>
            </Link>
            <Link href="/drill?s=missed" className={clsx(subject === 'missed' && 'on')}>
              <span className="r"><b>Missed</b><small className={missedCount === 0 ? 'bad' : ''}>{missedCount === 0 ? 'none right now' : `${missedCount} to retry`}</small></span>
            </Link>
            <Link href="/drill?s=review" className={clsx(subject === 'review' && 'on')}>
              <span className="r"><b>Marked for review</b><small>{ready ? review.length : 0}</small></span>
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
