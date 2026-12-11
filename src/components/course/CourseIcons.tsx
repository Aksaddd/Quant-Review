/**
 * Course tool icons, drawn the way Eureka draws its class bar: a 24px line
 * icon in ink with one detail in the accent color.
 */
type P = { size?: number };
const S = ({ size = 24, children }: P & { children: React.ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
);
const INK = 'currentColor';
const AC = 'var(--eureka-accent)';

export const ReadingsIcon = ({ size }: P) => (
  <S size={size}>
    <path d="M2.5 5.5c3-1.2 6-1.2 9.5 1v13c-3.5-2.2-6.5-2.2-9.5-1z" stroke={INK} />
    <path d="M21.5 5.5c-3-1.2-6-1.2-9.5 1v13c3.5-2.2 6.5-2.2 9.5-1z" stroke={INK} />
    <path d="M5 9.2c1.6-.4 3.2-.3 4.6.3M5 12.2c1.6-.4 3.2-.3 4.6.3M14.4 9.5c1.4-.6 3-.7 4.6-.3M14.4 12.5c1.4-.6 3-.7 4.6-.3" stroke={AC} />
  </S>
);
export const MasteryIcon = ({ size }: P) => (
  <S size={size}>
    <path d="M4 19l5-5 4 2 5-7" stroke={INK} />
    <circle cx="4" cy="19" r="1.6" fill={INK} /><circle cx="9" cy="14" r="1.6" fill={INK} />
    <circle cx="13" cy="16" r="1.6" fill={INK} />
    <path d="M18.5 3.2l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill={AC} stroke={AC} strokeWidth={1} />
  </S>
);
export const DrillIcon = ({ size }: P) => (
  <S size={size}>
    <circle cx="5" cy="6" r="1.8" stroke={AC} /><circle cx="5" cy="12" r="1.8" stroke={INK} /><circle cx="5" cy="18" r="1.8" stroke={INK} />
    <path d="M10 6h11M10 12h11M10 18h11" stroke={INK} />
  </S>
);
export const CardsIcon = ({ size }: P) => (
  <S size={size}>
    <rect x="3" y="7" width="14" height="13" rx="2.2" stroke={INK} />
    <path d="M7 4.5h11.5a2 2 0 0 1 2 2V16" stroke={AC} />
    <path d="M7 12h6M7 15.5h4" stroke={INK} />
  </S>
);
export const MockIcon = ({ size }: P) => (
  <S size={size}>
    <circle cx="12" cy="13.5" r="7.5" stroke={INK} />
    <path d="M12 13.5V9.5" stroke={AC} />
    <path d="M10 2.8h4M12 2.8V6M18.6 6.4l1.4-1.4" stroke={INK} />
  </S>
);
export const SyllabusIcon = ({ size }: P) => (
  <S size={size}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.4" stroke={INK} />
    <path d="M3.5 9.5h17M8 3v4M16 3v4" stroke={INK} />
    <path d="M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2" stroke={AC} />
  </S>
);
export const LibraryIcon = ({ size }: P) => (
  <S size={size}>
    <rect x="3" y="4" width="4" height="16" rx="1" stroke={INK} />
    <rect x="8.5" y="4" width="4" height="16" rx="1" stroke={AC} />
    <path d="M14.6 5.2l3.7-1 3.7 14.6-3.7 1z" stroke={INK} />
  </S>
);
export const ReviewIcon = ({ size }: P) => (
  <S size={size}>
    <path d="M6 21V3.5" stroke={AC} />
    <path d="M6 4h11.5l-2.6 4 2.6 4H6" stroke={AC} />
  </S>
);
