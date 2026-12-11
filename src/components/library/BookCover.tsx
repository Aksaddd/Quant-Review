import { clsx } from 'clsx';
import type { Book } from '@/data/library';

interface BookCoverProps {
  book: Book;
  /** Font size that scales every part of the cover (Eureka covers are em-based). */
  size?: number | string;
  className?: string;
}

/** A Eureka-style book cover: gradient, spine, sheen, line art and a serif title. */
export default function BookCover({ book, size, className }: BookCoverProps) {
  return (
    <span
      className={clsx('eu-cover', className)}
      style={{ '--c1': book.cover[0], '--c2': book.cover[1], fontSize: size } as React.CSSProperties}
      aria-hidden
    >
      <span className="k">{book.short}</span>
      <svg className="a" viewBox="0 0 200 200" dangerouslySetInnerHTML={{ __html: book.art }} />
      <span className="t">{book.title}</span>
      <span className="au">{book.author}</span>
      <span className="p">Quant Review</span>
    </span>
  );
}
