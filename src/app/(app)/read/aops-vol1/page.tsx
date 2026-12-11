import BookHomeHead from '@/components/library/BookHomeHead';
import AopsChapterList from '@/components/course/AopsChapterList';
import { BOOK_BY_ID } from '@/data/library';
import { aopsAllSections } from '@/lib/aops-sections';

export const metadata = { title: 'AoPS Vol. 1 · The Art of Problem Solving' };

/** AoPS Vol. 1's book home: the title and Start pill, then every chapter by part. */
export default function AopsVol1IndexPage() {
  return (
    <div>
      <BookHomeHead book={BOOK_BY_ID.aops} startHref="/read/aops-vol1/1" startLabel="Chapter 1 · Exponents and Logarithms" />
      <div className="eu-course slim"><div><h2>The book</h2><p className="sub">{BOOK_BY_ID.aops.blurb}</p></div></div>
      <AopsChapterList sections={aopsAllSections()} />
    </div>
  );
}
