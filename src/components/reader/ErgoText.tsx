'use client';

/**
 * ErgoText — the ErgoRead mechanisms (ui-bundle/components/ReaderView.jsx)
 * applied to rendered chapter text:
 *
 *   • Optimal measure: the text column is held at 66ch of the reading
 *     font (58–72ch), so line length follows the font size.
 *   • Stable block anchors: every text block gets a `data-block-id`.
 *   • Highlights: select text and press Highlight (or ⌘⇧H); highlights are
 *     stored as text anchors and painted with the CSS Custom Highlight API,
 *     so the rendered markdown and math are never rewritten. Click a
 *     highlight to remove it.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Highlighter, Eraser } from 'lucide-react';
import { useTextSettings } from '@/hooks/useTextSettings';
import { useHighlightStore, type Highlight } from '@/stores/useHighlightStore';
import { createAnchorFromRange, resolveAnchorToRange } from '@/lib/anchors';

/** Blocks that carry anchors. */
const BLOCK_SELECTOR = 'p, li, h1, h2, h3, h4, pre, table, .katex-display';
const HIGHLIGHT_NAME = 'er-hl';

const EMPTY: Highlight[] = [];

interface Pop {
  x: number;
  y: number;
  mode: 'add' | 'remove';
  ids: string[];
}

const supportsHighlights = () =>
  typeof CSS !== 'undefined' && 'highlights' in CSS && typeof (globalThis as { Highlight?: unknown }).Highlight === 'function';

export default function ErgoText({ docId, children }: { docId: string; children: React.ReactNode }) {
  const { cssVars } = useTextSettings();

  const highlights = useHighlightStore((s) => s.byDoc[docId] ?? EMPTY);
  const addHighlight = useHighlightStore((s) => s.add);
  const removeHighlights = useHighlightStore((s) => s.remove);

  const rootRef = useRef<HTMLDivElement>(null);
  const rangesRef = useRef<{ id: string; range: Range }[]>([]);
  const [blocksReady, setBlocksReady] = useState(0);
  const [pop, setPop] = useState<Pop | null>(null);

  // ── Block ids: leaf text blocks, numbered in reading order ──────────────
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const all = Array.from(root.querySelectorAll<HTMLElement>(BLOCK_SELECTOR));
    const leaves = all.filter((el) => !all.some((o) => o !== el && el.contains(o)));
    leaves.forEach((el, i) => {
      el.setAttribute('data-block-id', `${docId}-b${i}`);
    });
    setBlocksReady((n) => n + 1);
  }, [docId, children]);

  // ── Highlights: resolve anchors and paint them ─────────────────────────
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !supportsHighlights()) return;
    const resolved: { id: string; range: Range }[] = [];
    highlights.forEach((h) => {
      const r = resolveAnchorToRange(h.anchor, root);
      if (r) resolved.push({ id: h.id, range: r });
    });
    rangesRef.current = resolved;
    const HighlightCtor = (globalThis as unknown as { Highlight: new (...r: Range[]) => unknown }).Highlight;
    (CSS as unknown as { highlights: Map<string, unknown> }).highlights.set(
      HIGHLIGHT_NAME,
      new HighlightCtor(...resolved.map((x) => x.range)),
    );
    return () => {
      (CSS as unknown as { highlights: Map<string, unknown> }).highlights.delete(HIGHLIGHT_NAME);
    };
  }, [highlights, blocksReady]);

  // ── Selection popover ───────────────────────────────────────────────────
  const selectionInRoot = useCallback((): Range | null => {
    const sel = window.getSelection();
    const root = rootRef.current;
    if (!sel || sel.rangeCount === 0 || !root) return null;
    const r = sel.getRangeAt(0);
    if (!root.contains(r.commonAncestorContainer)) return null;
    return r;
  }, []);

  const overlapping = useCallback((r: Range) =>
    rangesRef.current
      .filter(({ range }) => r.compareBoundaryPoints(Range.END_TO_START, range) < 0 && r.compareBoundaryPoints(Range.START_TO_END, range) > 0)
      .map((x) => x.id), []);

  const atPoint = useCallback((node: Node, offset: number) =>
    rangesRef.current.filter(({ range }) => {
      try { return range.isPointInRange(node, offset); } catch { return false; }
    }).map((x) => x.id), []);

  const updatePop = useCallback(() => {
    if (!supportsHighlights()) return;
    const r = selectionInRoot();
    if (!r) { setPop(null); return; }
    if (r.collapsed) {
      const ids = atPoint(r.startContainer, r.startOffset);
      if (!ids.length) { setPop(null); return; }
      const rect = (r.startContainer.nodeType === Node.TEXT_NODE ? r.startContainer.parentElement : (r.startContainer as Element))?.getBoundingClientRect();
      const rects = r.getClientRects();
      const at = rects[0] ?? rect;
      if (!at) return;
      setPop({ x: at.left + at.width / 2, y: at.top, mode: 'remove', ids });
      return;
    }
    if (!r.toString().trim()) { setPop(null); return; }
    const box = r.getBoundingClientRect();
    const ids = overlapping(r);
    setPop({ x: box.left + box.width / 2, y: box.top, mode: ids.length ? 'remove' : 'add', ids });
  }, [selectionInRoot, overlapping, atPoint]);

  const commit = useCallback(() => {
    const r = selectionInRoot();
    if (!r || r.collapsed) return false;
    const ids = overlapping(r);
    if (ids.length) {
      removeHighlights(docId, ids);
    } else {
      const anchor = createAnchorFromRange(r);
      if (!anchor || !anchor.quote.trim()) return false;
      addHighlight(docId, anchor);
    }
    window.getSelection()?.removeAllRanges();
    setPop(null);
    return true;
  }, [selectionInRoot, overlapping, removeHighlights, addHighlight, docId]);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const onSel = () => { clearTimeout(t); t = setTimeout(updatePop, 120); };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === 'h' || e.key === 'H')) {
        if (commit()) e.preventDefault();
      }
      if (e.key === 'Escape') setPop(null);
    };
    const onScroll = () => setPop(null);
    document.addEventListener('selectionchange', onSel);
    window.addEventListener('keydown', onKey);
    document.getElementById('course-main')?.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(t);
      document.removeEventListener('selectionchange', onSel);
      window.removeEventListener('keydown', onKey);
      document.getElementById('course-main')?.removeEventListener('scroll', onScroll);
    };
  }, [updatePop, commit]);

  return (
    <div
      ref={rootRef}
      className="reading-content er-text"
      style={cssVars}
    >
      {children}
      {pop && (
        <button
          type="button"
          className="er-hlpop"
          style={{ left: pop.x, top: pop.y }}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            if (pop.mode === 'remove') {
              removeHighlights(docId, pop.ids);
              window.getSelection()?.removeAllRanges();
              setPop(null);
            } else {
              commit();
            }
          }}
        >
          {pop.mode === 'remove' ? <><Eraser size={14} /> Remove highlight</> : <><Highlighter size={14} /> Highlight <kbd>⌘⇧H</kbd></>}
        </button>
      )}
    </div>
  );
}
