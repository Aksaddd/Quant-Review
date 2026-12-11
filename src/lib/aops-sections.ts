import fs from 'node:fs';
import path from 'node:path';
import { aopsVol1Chapters, type AopsChapter } from '@/data/aops-vol1';

export const AOPS_CONTENT_DIR = path.join(
  process.cwd(),
  'content',
  'The Art of Problem solving Volume 1: the BASICS by Sandor Lehoczky Richard Ruszyk',
);

export interface AopsSection {
  /** "1.1", "25.10", or "problems" for the end-of-chapter set. */
  id: string;
  title: string;
}

/** The element id a section heading gets in the reader. */
export const aopsSectionAnchor = (id: string) => `section-${id}`;

/**
 * Reads a chapter's level-2 headings: the numbered sections ("## 1.1 …")
 * and the end-of-chapter problem set ("Problems to Solve for Chapter N",
 * which some chapters set as a level-1 heading).
 */
export function aopsSectionsOf(chapter: AopsChapter): AopsSection[] {
  const md = fs.readFileSync(path.join(AOPS_CONTENT_DIR, chapter.filename), 'utf-8');
  const out: AopsSection[] = [];
  const seen = new Set<string>();
  for (const line of md.split('\n')) {
    const m = line.match(/^##\s+(\d+\.\d+)\s+(.+?)\s*$/);
    if (m && m[1].startsWith(`${chapter.number}.`) && !seen.has(m[1])) {
      seen.add(m[1]);
      out.push({ id: m[1], title: m[2].replace(/[*_]/g, '') });
      continue;
    }
    if (/^#{1,2}\s+Problems to Solve/i.test(line) && !seen.has('problems')) {
      seen.add('problems');
      out.push({ id: 'problems', title: 'Problems to Solve' });
    }
  }
  return out;
}

/** Every chapter's sections, keyed by chapter number. Read once per build. */
let cache: Record<number, AopsSection[]> | null = null;
export function aopsAllSections(): Record<number, AopsSection[]> {
  if (!cache) {
    cache = Object.fromEntries(aopsVol1Chapters.map((c) => [c.number, aopsSectionsOf(c)]));
  }
  return cache;
}
