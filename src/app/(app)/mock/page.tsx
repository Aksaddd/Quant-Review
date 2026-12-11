'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Flag } from 'lucide-react';
import { clsx } from 'clsx';
import { CHAPTER_BY_NUMBER, DRILL_BY_ID, DRILL_POOL, shuffle } from '@/data/course';
import { useDrillStore } from '@/stores/useDrillStore';
import { useProgress } from '@/hooks/useProgress';
import MarkdownRenderer from '@/components/reader/MarkdownRenderer';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const correctOf = (id: string) => DRILL_BY_ID[id]?.choices?.find((c) => c.correct)?.id;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/**
 * Mock Exam, after Eureka's: pick 25 or 50 random questions from every
 * chapter, answer and change them freely, flag any to come back to, and
 * submit for a score. Flagged questions join the Review List.
 */
export default function MockExamPage() {
  const { exam, results, startExam } = useDrillStore();
  const [ready, setReady] = useState(false);
  const [size, setSize] = useState(25);
  const [timer, setTimer] = useState(false);
  const [instant, setInstant] = useState(false);
  useEffect(() => setReady(true), []);

  if (!ready) return <div className="eu-page" />;
  if (exam) return <ExamRunner />;

  const begin = () => {
    const ids = shuffle(DRILL_POOL.map((p) => p.id), Date.now() % 1000003).slice(0, size);
    startExam(ids, timer, instant);
  };

  return (
    <div className="eu-page">
      <div className="in">
        <h1 className="ttl">Mock Exam</h1>
        <p className="lead">25 or 50 random questions from the drill, across every chapter. A brand-new exam every time.</p>

        <div className="eu-box mt-6 space-y-5">
          <div className="eu-mstats">
            <div><b>{DRILL_POOL.length}</b><span>in the question pool</span></div>
            <div><b>{results.length}</b><span>exams taken{results.length ? ` · best ${Math.max(...results.map((r) => Math.round((r.right / r.size) * 100)))}%` : ''}</span></div>
          </div>

          <div>
            <p className="font-semibold text-[15px] mb-2">Exam length</p>
            <div className="eu-len">
              {[{ n: 25, d: 'A quick practice exam' }, { n: 50, d: 'A full practice exam' }].map((o) => (
                <button key={o.n} type="button" aria-pressed={size === o.n} onClick={() => setSize(o.n)}>
                  <b>{o.n}</b><span>questions</span><small>{o.d}</small>
                </button>
              ))}
            </div>
          </div>

          <label className="eu-switch">
            <input type="checkbox" checked={timer} onChange={(e) => setTimer(e.target.checked)} />
            <span className="t" />
            <span><b>Show a timer</b><small>Off by default. Turn it on if you want to practice against the clock.</small></span>
          </label>
          <label className="eu-switch">
            <input type="checkbox" checked={instant} onChange={(e) => setInstant(e.target.checked)} />
            <span className="t" />
            <span><b>Instant feedback</b><small>See if each answer is right, and why, as you go.</small></span>
          </label>

          <ul className="eu-bul">
            <li>Questions come from every chapter (brain teasers, calculus, probability, stochastic processes, finance, algorithms), mixed together at random.</li>
            <li>Pick an answer and change it as often as you like. Nothing is marked until you submit.</li>
            <li>Flag questions to come back to, and jump anywhere with the numbered grid. Flagged questions are saved to your Review List when you submit.</li>
            <li>Your exam is saved if you leave and come back.</li>
          </ul>

          <button type="button" className="eu-btn" onClick={begin}>Start a new exam</button>
        </div>

        {results.length > 0 && (
          <div className="eu-box">
            <h2>Past exams</h2>
            <div className="eu-list">
              {[...results].reverse().slice(0, 8).map((r) => (
                <div key={r.at} className="flex justify-between gap-3">
                  <span>{new Date(r.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · {r.size} questions</span>
                  <b className="tabular-nums">{r.right}/{r.size} · {Math.round((r.right / r.size) * 100)}%</b>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ExamRunner() {
  const { exam, pickExam, flagExam, finishExam, abandonExam, answer } = useDrillStore();
  const { getProblemStatus, setProblemStatus } = useProgress();
  const [idx, setIdx] = useState(0);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!exam?.timer || exam.done) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [exam?.timer, exam?.done]);

  const right = useMemo(
    () => (exam ? exam.ids.filter((id) => exam.picks[id] === correctOf(id)).length : 0),
    [exam]
  );
  if (!exam) return null;

  const done = exam.done;
  const id = exam.ids[idx];
  const p = DRILL_BY_ID[id];
  const choices = p?.choices ?? [];
  const pick = exam.picks[id];
  const reveal = !!done || (exam.instant && !!pick);
  const answeredCount = Object.keys(exam.picks).length;

  const submit = () => {
    if (answeredCount < exam.ids.length && !window.confirm(`${exam.ids.length - answeredCount} questions are unanswered. Submit anyway?`)) return;
    exam.ids.forEach((q) => {
      const c = exam.picks[q];
      if (!c) return;
      const ok = c === correctOf(q);
      answer(q, c, ok);
      const st = getProblemStatus(q);
      if (ok && st !== 'solved') setProblemStatus(q, 'solved');
      if (!ok && st === 'unseen') setProblemStatus(q, 'attempted');
    });
    finishExam(right);
    setIdx(0);
  };

  return (
    <div className="eu-page">
      <div className="in">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <h1 className="ttl">{done ? 'Your results' : 'Mock Exam'}</h1>
            <p className="lead" style={{ marginTop: 8 }}>
              {done
                ? `${done.right} of ${exam.ids.length} right · ${Math.round((done.right / exam.ids.length) * 100)}% · ${mmss(done.seconds)}`
                : `${answeredCount} of ${exam.ids.length} answered${exam.timer ? ` · ${mmss(Math.round((now - exam.startedAt) / 1000))}` : ''}`}
            </p>
          </div>
          {done ? (
            <button type="button" className="eu-btn" onClick={abandonExam}>New exam</button>
          ) : (
            <div className="flex gap-2">
              <button type="button" className="eu-btn line sm" onClick={() => window.confirm('Leave this exam? It will not be scored.') && abandonExam()}>Quit</button>
              <button type="button" className="eu-btn sm" onClick={submit}>Submit</button>
            </div>
          )}
        </div>

        <div className="eu-box mt-5">
          <div className="eu-grid-n">
            {exam.ids.map((q, i) => (
              <button
                key={q}
                type="button"
                onClick={() => setIdx(i)}
                className={clsx(
                  i === idx && 'cur',
                  exam.flags.includes(q) && 'fl',
                  done ? (exam.picks[q] === correctOf(q) ? 'ok' : exam.picks[q] ? 'no' : '') : exam.picks[q] && 'ans'
                )}
                aria-label={`Question ${i + 1}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>

        {p && (
          <div className="eu-q mt-3">
            <div className="top">
              <span className="eu-tag">Chapter {p.chapter} · {CHAPTER_BY_NUMBER[p.chapter]?.short}</span>
              <span className="eu-tag" style={{ textTransform: 'capitalize' }}>{p.difficulty}</span>
              <span className="n">{idx + 1} / {exam.ids.length}</span>
            </div>
            <div className="stem"><MarkdownRenderer content={p.setup} /></div>
            {choices.map((c, i) => {
              const state = reveal ? (c.correct ? 'ok' : c.id === pick ? 'no' : '') : c.id === pick ? 'sel' : '';
              return (
                <button
                  key={c.id}
                  type="button"
                  disabled={!!done || (exam.instant && !!pick)}
                  className={clsx('eu-opt', state)}
                  onClick={() => pickExam(id, c.id)}
                >
                  <span className="l">{LETTERS[i]}</span>
                  <span className="tx">
                    <MarkdownRenderer content={c.text} />
                    {reveal && (state === 'ok' || state === 'no') && c.rationale && <span className="why">{c.rationale}</span>}
                  </span>
                </button>
              );
            })}
            <div className="eu-qfoot">
              {!done && (
                <button type="button" className={clsx('eu-chipbtn', exam.flags.includes(id) && 'on')} onClick={() => flagExam(id)}>
                  <Flag size={14} /> {exam.flags.includes(id) ? 'Flagged' : 'Flag for review'}
                </button>
              )}
              {done && (
                <Link href={`${CHAPTER_BY_NUMBER[p.chapter]?.href}#${p.id}`} className="eu-chipbtn">Full solution ›</Link>
              )}
              <span className="sp" />
              <button type="button" className="eu-btn line sm" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>
                <ArrowLeft size={15} /> Previous
              </button>
              <button type="button" className="eu-btn sm" disabled={idx >= exam.ids.length - 1} onClick={() => setIdx(idx + 1)}>
                Next <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
        <p className="eu-note">Your exam is saved in this browser. Flagged questions go to your <Link href="/review">Review List</Link> when you submit.</p>
      </div>
    </div>
  );
}
