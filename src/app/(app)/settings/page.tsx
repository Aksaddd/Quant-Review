'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Trash2, AlertTriangle, CalendarClock, CheckSquare, Square, Check, Star, ChevronLeft, Layers } from 'lucide-react';
import { useProgress } from '@/hooks/useProgress';
import { flashcardsById } from '@/data/flashcards';
import { problemsById } from '@/data/problems';
import type { ReviewGrade } from '@/lib/types';

// ── Reset section ─────────────────────────────────────────────────────────────

const STORAGE_KEYS = ['qr:problems', 'qr:sm2', 'qr-streak', 'qr-last-active', 'qr:settings'] as const;

type ResetTarget = 'progress' | 'flashcards' | 'all';
interface ResetOption { id: ResetTarget; label: string; description: string; keys: string[]; color: string; bg: string; border: string }

const RESET_OPTIONS: ResetOption[] = [
  { id: 'progress',  label: 'Problem Progress',  description: 'Clears all solved/attempted statuses. Flashcard history is kept.', keys: ['qr:problems'], color: '#f5a623', bg: '#fef9e7', border: '#fdd8a0' },
  { id: 'flashcards',label: 'Flashcard History', description: 'Resets all SM-2 intervals and review counts. Your streak is kept.',  keys: ['qr:sm2'],      color: '#0071e3', bg: '#e8f2fd', border: '#a8c4f8' },
  { id: 'all',       label: 'Everything',         description: 'Wipes all progress, flashcard history, streak, and preferences.',   keys: ['qr:problems','qr:sm2','qr-streak','qr-last-active','qr:settings'], color: '#d92916', bg: '#fce8e6', border: '#f5c6c0' },
];

// ── Due queue section ─────────────────────────────────────────────────────────

type MasteryFilter = 'all' | 'unseen' | ReviewGrade;

const FILTER_TABS: { id: MasteryFilter; label: string; color: string }[] = [
  { id: 'all',      label: 'All',       color: '#6e6e73' },
  { id: 'unseen',   label: 'Not reviewed', color: '#86868b' },
  { id: 'blackout', label: 'Blackout',  color: '#d92916' },
  { id: 'again',    label: 'Wrong',     color: '#e8591a' },
  { id: 'hard',     label: 'Hard',      color: '#f5a623' },
  { id: 'good',     label: 'Good',      color: '#0071e3' },
  { id: 'easy',     label: 'Easy',      color: '#1fab54' },
];

const GRADE_META: Record<ReviewGrade, { label: string; color: string; bg: string; border: string }> = {
  blackout: { label: 'Blackout', color: '#d92916', bg: '#fce8e6', border: '#f5c6c0' },
  again:    { label: 'Wrong',    color: '#e8591a', bg: '#fef0e7', border: '#fbc8a0' },
  hard:     { label: 'Hard',     color: '#f5a623', bg: '#fef9e7', border: '#fdd8a0' },
  good:     { label: 'Good',     color: '#0071e3', bg: '#e8f2fd', border: '#a8c4f8' },
  easy:     { label: 'Easy',     color: '#1fab54', bg: '#e6f4ea', border: '#a8d5b5' },
};

function cardTitle(cardId: string): string {
  const card = flashcardsById[cardId];
  if (!card) return cardId;
  if (card.type === 'problem' && card.problemId) {
    return problemsById[card.problemId]?.title ?? card.front.split('\n')[0];
  }
  return card.front.replace(/\*\*/g, '').split('\n')[0].slice(0, 70);
}

export default function SettingsPage() {
  const { sm2Cards, markCardsDue, reviewDue, newCardsQueue, newCardsPerDay, setNewCardsPerDay, newIntroducedToday } = useProgress();

  // ── Reset state ──────────────────────────────────────────────────────────
  const [confirming, setConfirming] = useState<ResetTarget | null>(null);

  function handleReset(opt: ResetOption) {
    opt.keys.forEach((k) => { try { localStorage.removeItem(k); } catch { /**/ } });
    window.location.reload();
  }

  // ── Due queue state ──────────────────────────────────────────────────────
  const [activeFilter, setActiveFilter] = useState<MasteryFilter>('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [markedDone, setMarkedDone] = useState(false);

  const dueIds = useMemo(() => new Set(reviewDue.map((c) => c.cardId)), [reviewDue]);

  const filteredCards = useMemo(() => {
    return Object.values(sm2Cards).filter((sm2) => {
      if (activeFilter === 'all')    return true;
      if (activeFilter === 'unseen') return sm2.repetitions === 0;
      return sm2.lastGrade === activeFilter;
    });
  }, [sm2Cards, activeFilter]);

  function toggleCard(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function selectAll() {
    setSelected(new Set(filteredCards.map((c) => c.cardId)));
  }

  function clearSelection() {
    setSelected(new Set());
  }

  function handleMarkDue() {
    if (selected.size === 0) return;
    markCardsDue([...selected]);
    setMarkedDone(true);
    setSelected(new Set());
    setTimeout(() => setMarkedDone(false), 3000);
  }

  const allSelected = filteredCards.length > 0 && filteredCards.every((c) => selected.has(c.cardId));

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 sm:space-y-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 mb-2 px-2 py-2 -ml-2 min-h-[40px] text-[12px] font-semibold tracking-tight text-[#6e6e73] hover:text-[#1d1d1f] transition-colors"
          >
            <ChevronLeft size={14} /> Studying Now
          </Link>
          <h1 className="eu-big mb-1">Settings</h1>
          <p className="text-sm text-[#6e6e73]">Manage your progress, review queue, and data.</p>
        </div>
        <Link
          href="/flashcards"
          className="flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#e8e8ed] text-xs font-semibold text-[#6e6e73] hover:border-[#d2d2d7] hover:text-[#1d1d1f] transition-colors"
        >
          <Layers size={13} /> Open flashcards
        </Link>
      </div>

      {/* ── Study Settings ────────────────────────────────────────────────── */}
      <section>
        <div className="flex items-center gap-2 mb-1">
          <Star size={16} className="text-[#f5a623]" />
          <h2 className="text-base font-bold text-[#1d1d1f]">Daily New Cards</h2>
        </div>
        <p className="text-sm text-[#6e6e73] mb-4">
          How many new cards to introduce each day. Today: <strong className="text-[#1d1d1f]">{newIntroducedToday}</strong> introduced, <strong className="text-[#1d1d1f]">{newCardsQueue.length}</strong> remaining.
        </p>
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 mb-8">
          {[5, 10, 15, 20].map((n) => (
            <button
              key={n}
              onClick={() => setNewCardsPerDay(n)}
              className="px-4 py-2.5 min-h-[44px] rounded-lg border text-sm font-semibold transition-colors"
              style={newCardsPerDay === n
                ? { backgroundColor: '#0071e3', borderColor: '#0071e3', color: '#fff' }
                : { backgroundColor: '#fff', borderColor: '#e8e8ed', color: '#6e6e73' }
              }
            >
              {n} / day
            </button>
          ))}
        </div>
      </section>

      {/* ── Due Queue Manager ─────────────────────────────────────────────── */}
      <section>
        <div className="flex items-center gap-2 mb-1">
          <CalendarClock size={16} className="text-[var(--ka-blue)]" />
          <h2 className="text-base font-bold text-[#1d1d1f]">Review Queue</h2>
        </div>
        <p className="text-sm text-[#6e6e73] mb-4">
          Manually reschedule cards. Currently <strong className="text-[#1d1d1f]">{reviewDue.length}</strong> review{reviewDue.length !== 1 ? 's' : ''} due.
        </p>

        {/* Filter tabs */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {FILTER_TABS.map((tab) => {
            const count = tab.id === 'all'
              ? Object.keys(sm2Cards).length
              : tab.id === 'unseen'
                ? Object.values(sm2Cards).filter((c) => c.repetitions === 0).length
                : Object.values(sm2Cards).filter((c) => c.lastGrade === tab.id).length;

            return (
              <button
                key={tab.id}
                onClick={() => { setActiveFilter(tab.id); setSelected(new Set()); }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all"
                style={
                  activeFilter === tab.id
                    ? { backgroundColor: tab.color, color: '#fff', borderColor: tab.color }
                    : { backgroundColor: '#fff', color: tab.color, borderColor: '#e8e8ed' }
                }
              >
                {tab.label}
                <span
                  className="rounded-full px-1.5 py-0.5 text-[10px] font-bold"
                  style={
                    activeFilter === tab.id
                      ? { backgroundColor: 'rgba(255,255,255,0.25)', color: '#fff' }
                      : { backgroundColor: '#f2f2f5', color: '#6e6e73' }
                  }
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={allSelected ? clearSelection : selectAll}
            className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ka-blue)] hover:underline"
          >
            {allSelected
              ? <><CheckSquare size={13} /> Deselect all</>
              : <><Square size={13} /> Select all ({filteredCards.length})</>
            }
          </button>
          {selected.size > 0 && (
            <span className="text-xs text-[#86868b]">{selected.size} selected</span>
          )}
        </div>

        {/* Card list */}
        <div className="bg-white border border-[#e8e8ed] rounded-lg overflow-hidden mb-3">
          {filteredCards.length === 0 ? (
            <p className="text-sm text-[#86868b] text-center py-8">No cards in this category.</p>
          ) : (
            <div className="divide-y divide-[#f2f2f5] max-h-72 overflow-y-auto">
              {filteredCards.map((sm2) => {
                const isSelected = selected.has(sm2.cardId);
                const isDue = dueIds.has(sm2.cardId);
                const card = flashcardsById[sm2.cardId];
                const section = card?.section ?? '–';
                const grade = sm2.lastGrade;

                return (
                  <button
                    key={sm2.cardId}
                    onClick={() => toggleCard(sm2.cardId)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#f5f5f7] transition-colors text-left"
                  >
                    {/* Checkbox */}
                    <span className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-all ${
                      isSelected ? 'bg-[var(--ka-blue)] border-[var(--ka-blue)]' : 'border-[#d2d2d7]'
                    }`}>
                      {isSelected && <Check size={10} className="text-white" strokeWidth={3} />}
                    </span>

                    {/* Title */}
                    <span className="flex-1 text-sm text-[#1d1d1f] truncate">{cardTitle(sm2.cardId)}</span>

                    {/* Badges */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isDue && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[var(--ka-blue)] text-white">DUE</span>
                      )}
                      {grade && (
                        <span
                          className="text-[9px] font-bold px-1.5 py-0.5 rounded-full border"
                          style={{ color: GRADE_META[grade].color, backgroundColor: GRADE_META[grade].bg, borderColor: GRADE_META[grade].border }}
                        >
                          {GRADE_META[grade].label}
                        </span>
                      )}
                      <span className="text-[10px] font-mono text-[#86868b]">{section}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Action bar */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleMarkDue}
            disabled={selected.size === 0}
            className="flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[var(--ka-blue)] text-white text-sm font-semibold hover:bg-[var(--ka-blue-dark)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed w-full sm:w-auto"
          >
            <CalendarClock size={14} />
            <span>
              Mark {selected.size > 0 ? selected.size : ''} card{selected.size !== 1 ? 's' : ''} as due
            </span>
          </button>
          {markedDone && (
            <span className="flex items-center gap-1.5 text-sm text-[#1fab54] font-semibold">
              <Check size={14} /> Scheduled!
            </span>
          )}
        </div>
      </section>

      {/* ── Reset Progress ────────────────────────────────────────────────── */}
      <section>
        <h2 className="text-base font-bold text-[#1d1d1f] mb-1">Reset Progress</h2>
        <p className="text-sm text-[#6e6e73] mb-4">
          Permanently clear specific data. The page will reload to apply changes.
        </p>

        <div className="space-y-3">
          {RESET_OPTIONS.map((opt) => (
            <div key={opt.id} className="bg-white border border-[#e8e8ed] rounded-lg p-4">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#1d1d1f]">{opt.label}</p>
                  <p className="text-xs text-[#86868b] mt-0.5">{opt.description}</p>
                </div>

                {confirming === opt.id ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setConfirming(null)}
                      className="flex-1 sm:flex-none px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-[#e8e8ed] text-[#6e6e73] hover:bg-[#f5f5f7] transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleReset(opt)}
                      className="flex-1 sm:flex-none px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg text-white"
                      style={{ backgroundColor: opt.color }}
                    >
                      Confirm
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirming(opt.id)}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg border shrink-0 w-full sm:w-auto"
                    style={{ borderColor: opt.border, color: opt.color, backgroundColor: opt.bg }}
                  >
                    <Trash2 size={12} /> Reset
                  </button>
                )}
              </div>

              {confirming === opt.id && (
                <div
                  className="mt-3 flex items-start gap-2 p-3 rounded-lg text-xs border"
                  style={{ backgroundColor: opt.bg, borderColor: opt.border }}
                >
                  <AlertTriangle size={13} className="shrink-0 mt-0.5" style={{ color: opt.color }} />
                  <span style={{ color: opt.color }}>This cannot be undone.</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── Storage info ──────────────────────────────────────────────────── */}
      <section>
        <h2 className="text-base font-bold text-[#1d1d1f] mb-1">About Your Data</h2>
        <div className="bg-[#f5f5f7] border border-[#e8e8ed] rounded-lg p-4 text-sm text-[#6e6e73] space-y-2">
          <p>All data is stored in your browser&apos;s <code className="text-xs bg-white border border-[#e8e8ed] px-1.5 py-0.5 rounded font-mono">localStorage</code> — nothing is sent to a server.</p>
          <div className="pt-2 border-t border-[#e8e8ed] space-y-1 font-mono text-xs">
            {STORAGE_KEYS.map((k) => <p key={k} className="text-[#86868b]">{k}</p>)}
          </div>
        </div>
      </section>
    </div>
  );
}
