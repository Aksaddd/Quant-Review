'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Library, Layers, Star, Settings, Info, LineChart } from 'lucide-react';
import { clsx } from 'clsx';
import { useProgress } from '@/components/providers/ProgressProvider';
import { BOOKS } from '@/data/library';
import { useLibraryStore } from '@/stores/useLibraryStore';
import BookCover from '@/components/library/BookCover';

/**
 * The library sidebar, laid out like Apple Books (and Eureka): a serif
 * wordmark, Studying Now, the Library, then each book on its own row.
 */
export default function Sidebar() {
  const pathname = usePathname();
  const { reviewDue, newCardsQueue } = useProgress();
  const favorites = useLibraryStore((s) => s.favorites);
  const due = reviewDue.length + newCardsQueue.length;

  const item = (href: string, label: string, Icon: typeof BookOpen, on: boolean, extra?: React.ReactNode) => (
    <Link href={href} className={clsx('nav', on && 'on')} aria-current={on ? 'page' : undefined}>
      <Icon size={19} strokeWidth={1.7} />
      <span className="truncate">{label}</span>
      {extra}
    </Link>
  );

  return (
    <aside
      className="eu-side hidden lg:flex flex-col w-[250px] shrink-0 h-[100dvh] sticky top-0 overflow-y-auto"
      style={{ background: 'var(--eu-side)', borderRight: '1px solid rgba(210,210,215,.6)', padding: '22px 14px 18px' }}
    >
      <Link href="/" className="self-start px-2.5 pb-4 min-h-[48px]" aria-label="Quant Review home">
        <span className="eu-wordmark block">Quant Review</span>
      </Link>

      {item('/dashboard', 'Studying Now', BookOpen, pathname === '/dashboard')}

      <div className="lab">Library</div>
      {item('/dashboard#library', 'All Books', Library, false)}
      {item('/flashcards', 'Flashcards', Layers, pathname.startsWith('/flashcards'),
        due > 0 ? <span className="cnt">{due}</span> : null)}
      {item('/dashboard#progress', 'My Progress', LineChart, false)}
      {item('/dashboard?scope=favorites#library', 'Favorites', Star, false,
        favorites.length > 0 ? <span className="cnt">{favorites.length}</span> : null)}

      <div className="lab">Books</div>
      {BOOKS.map((b) => {
        const on = b.prefixes.some((p) => pathname.startsWith(p));
        return (
          <Link key={b.id} href={b.href} className={clsx('nav', on && 'on')}>
            <span className="mini"><BookCover book={b} /></span>
            <span className="truncate">{b.short}</span>
          </Link>
        );
      })}

      <div className="flex-1" />

      {item('/settings', 'Settings', Settings, pathname.startsWith('/settings'))}
      {item('/#about', 'What is Quant Review?', Info, false)}
    </aside>
  );
}
