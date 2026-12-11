/**
 * Text anchors, ported from ui-bundle/text-manipulation/anchorUtils.js.
 *
 * Two-stage strategy:
 *   1. Offsets within a block tagged `data-block-id`, for a fast restore.
 *   2. The quote with a little context, when the text has shifted.
 */

export interface TextAnchor {
  v: 1;
  blockId: string | null;
  endBlockId: string | null;
  startOffset: number;
  endOffset: number;
  quote: string;
  prefix: string;
  suffix: string;
}

const BLOCK_ATTR = 'data-block-id';
const BLOCK_SELECTOR = `[${BLOCK_ATTR}]`;
const CONTEXT_LEN = 32;

export function createAnchorFromRange(range: Range): TextAnchor | null {
  const startBlock = findBlockAncestor(range.startContainer);
  const endBlock = findBlockAncestor(range.endContainer);
  if (!startBlock) return null;

  const blockId = startBlock.getAttribute(BLOCK_ATTR);
  const endBlockId = endBlock?.getAttribute(BLOCK_ATTR) ?? blockId;
  const startOffset = textOffsetWithin(startBlock, range.startContainer, range.startOffset);
  const endOffset = endBlock ? textOffsetWithin(endBlock, range.endContainer, range.endOffset) : startOffset;

  const quote = range.toString();
  const blockText = startBlock.textContent ?? '';
  const prefix = blockText.slice(Math.max(0, startOffset - CONTEXT_LEN), startOffset);
  const suffix = (endBlock?.textContent ?? blockText).slice(endOffset, endOffset + CONTEXT_LEN);

  return { v: 1, blockId, endBlockId, startOffset, endOffset, quote, prefix, suffix };
}

export function resolveAnchorToRange(anchor: TextAnchor, root: ParentNode = document): Range | null {
  const startBlock = anchor.blockId ? root.querySelector(`[${BLOCK_ATTR}="${cssEscape(anchor.blockId)}"]`) : null;
  const endBlock = anchor.endBlockId
    ? root.querySelector(`[${BLOCK_ATTR}="${cssEscape(anchor.endBlockId)}"]`)
    : startBlock;
  if (!startBlock) return resolveByQuote(anchor, root);

  try {
    const start = pointAtTextOffset(startBlock, anchor.startOffset);
    const end = pointAtTextOffset(endBlock ?? startBlock, anchor.endOffset);
    if (start && end) {
      const r = document.createRange();
      r.setStart(start.node, start.offset);
      r.setEnd(end.node, end.offset);
      if (!anchor.quote || r.toString() === anchor.quote) return r;
    }
  } catch {
    /* fall through to the quote match */
  }
  return resolveByQuote(anchor, root);
}

function resolveByQuote(anchor: TextAnchor, root: ParentNode): Range | null {
  if (!anchor.quote) return null;
  const block = anchor.blockId ? root.querySelector(`[${BLOCK_ATTR}="${cssEscape(anchor.blockId)}"]`) : null;
  const scope = (block ?? (root instanceof Document ? root.body : root)) as Node;
  const text = scope.textContent ?? '';

  let idx = -1;
  if (anchor.prefix && anchor.suffix) {
    const hit = text.indexOf(anchor.prefix + anchor.quote + anchor.suffix);
    if (hit >= 0) idx = hit + anchor.prefix.length;
  }
  if (idx < 0 && anchor.prefix) {
    const hit = text.indexOf(anchor.prefix + anchor.quote);
    if (hit >= 0) idx = hit + anchor.prefix.length;
  }
  if (idx < 0) idx = text.indexOf(anchor.quote);
  if (idx < 0) return null;

  const start = pointAtTextOffset(scope, idx);
  const end = pointAtTextOffset(scope, idx + anchor.quote.length);
  if (!start || !end) return null;
  const r = document.createRange();
  r.setStart(start.node, start.offset);
  r.setEnd(end.node, end.offset);
  return r;
}

function findBlockAncestor(node: Node): Element | null {
  let el: Element | null = node.nodeType === Node.TEXT_NODE ? node.parentElement : (node as Element);
  while (el && el !== document.body) {
    if (el.matches?.(BLOCK_SELECTOR)) return el;
    el = el.parentElement;
  }
  return null;
}

function textOffsetWithin(block: Node, node: Node, offset: number): number {
  // An element boundary: count the text of the children before `offset`.
  if (node.nodeType !== Node.TEXT_NODE) {
    let running = 0;
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    const stop = node.childNodes[offset] ?? null;
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (stop && (stop === n || stop.contains(n) || (stop.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING))) {
        return running;
      }
      running += n.nodeValue?.length ?? 0;
    }
    return running;
  }
  let running = 0;
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const n = walker.currentNode;
    if (n === node) return running + offset;
    running += n.nodeValue?.length ?? 0;
  }
  return running;
}

function pointAtTextOffset(block: Node, offset: number): { node: Node; offset: number } | null {
  let running = 0;
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  let last: Node | null = null;
  while (walker.nextNode()) {
    const n = walker.currentNode;
    const len = n.nodeValue?.length ?? 0;
    if (running + len >= offset) return { node: n, offset: offset - running };
    running += len;
    last = n;
  }
  return last ? { node: last, offset: last.nodeValue?.length ?? 0 } : null;
}

function cssEscape(s: string): string {
  return String(s).replace(/[^a-zA-Z0-9_-]/g, (c) => `\\${c}`);
}
