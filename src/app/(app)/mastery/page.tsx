'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { COURSE_CHAPTERS, mulberry32 } from '@/data/course';
import { useProgress } from '@/hooks/useProgress';
import { useDrillStore } from '@/stores/useDrillStore';

const W = 1000;
const H = 560;

/**
 * Mastery, after Eureka's: every idea in the course as a star. Each chapter
 * is a constellation, each section a star, brightening as you solve its
 * problems. Positions are seeded, so the sky is the same on every visit.
 */
export default function MasteryPage() {
  const { getProblemStatus } = useProgress();
  const answers = useDrillStore((s) => s.answers);

  const chapters = COURSE_CHAPTERS.filter((c) => c.units.some((u) => u.problems.length > 0));

  // Lay out a constellation per chapter in a 3 × 2 grid of regions.
  const layout = useMemo(
    () =>
      chapters.map((c, ci) => {
        const col = ci % 3, row = Math.floor(ci / 3);
        const x0 = 60 + col * 310, y0 = 70 + row * 250;
        const rnd = mulberry32(1000 + c.number * 17);
        const units = c.units.filter((u) => u.problems.length > 0);
        const stars = units.map((u, i) => {
          const t = units.length > 1 ? i / (units.length - 1) : 0.5;
          return {
            unit: u,
            x: x0 + 20 + t * 220 + (rnd() - 0.5) * 30,
            y: y0 + 40 + Math.sin(t * Math.PI * 1.4 + c.number) * 55 + (rnd() - 0.5) * 50,
          };
        });
        return { chapter: c, x0, y0, stars };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const mastery = (ids: string[]) => {
    if (!ids.length) return 0;
    const solved = ids.filter((id) => getProblemStatus(id) === 'solved' || answers[id]?.correct).length;
    return solved / ids.length;
  };

  const dust = useMemo(() => {
    const rnd = mulberry32(99);
    return Array.from({ length: 140 }, () => ({ x: rnd() * W, y: rnd() * H, r: rnd() * 0.9 + 0.2, o: rnd() * 0.5 + 0.15 }));
  }, []);

  const total = chapters.reduce((n, c) => n + c.problems.length, 0);
  const lit = chapters.reduce(
    (n, c) => n + c.problems.filter((p) => getProblemStatus(p.id) === 'solved' || answers[p.id]?.correct).length,
    0
  );

  return (
    <div className="eu-page">
      <div className="in wide">
        <h1 className="ttl">Mastery</h1>
        <p className="lead">
          Every idea in the course as a star: each chapter a constellation, each section a star. Stars brighten as you
          solve their problems, in the readings, the drill or a mock exam. {lit} of {total} problems lit.
        </p>

        <div className="eu-skybox mt-6">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Mastery sky: ${lit} of ${total} problems solved`}>
            <defs>
              <radialGradient id="eu-star-glow">
                <stop offset="0" stopColor="#fff6d8" stopOpacity="1" />
                <stop offset=".35" stopColor="#ffd27a" stopOpacity=".55" />
                <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
              </radialGradient>
            </defs>
            {dust.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#fff" opacity={d.o} />)}
            {layout.map(({ chapter, x0, y0, stars }) => (
              <g key={chapter.number}>
                <text x={x0 + 10} y={y0} fill="rgba(235,238,245,.55)" fontSize="13" fontWeight="600" letterSpacing=".08em"
                  style={{ textTransform: 'uppercase', fontFamily: 'var(--eu-body)' }}>
                  {chapter.number}. {chapter.short}
                </text>
                <polyline
                  points={stars.map((s) => `${s.x},${s.y}`).join(' ')}
                  fill="none" stroke="rgba(170,200,255,.22)" strokeWidth="1"
                />
                {stars.map(({ unit, x, y }) => {
                  const m = mastery(unit.problems.map((p) => p.id));
                  return (
                    <Link key={unit.id} href={`${chapter.href}#section-${unit.id}`}>
                      <title>{`${unit.id} ${unit.title} · ${Math.round(m * 100)}% mastered`}</title>
                      {m > 0 && <circle cx={x} cy={y} r={10 + m * 16} fill="url(#eu-star-glow)" opacity={0.35 + m * 0.65} />}
                      <circle cx={x} cy={y} r={2.2 + m * 2.8} fill={m > 0 ? '#fff6d8' : 'rgba(200,210,235,.4)'} />
                      <circle cx={x} cy={y} r="14" fill="transparent" />
                    </Link>
                  );
                })}
              </g>
            ))}
          </svg>
          <div className="lg">
            <span><i style={{ background: 'rgba(200,210,235,.5)' }} />Not yet</span>
            <span><i style={{ background: '#ffd27a' }} />Brighter as you solve</span>
          </div>
        </div>

        <div className="grid gap-3 mt-6" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
          {chapters.map((c) => (
            <div key={c.number} className="eu-box" style={{ marginTop: 0 }}>
              <h2 style={{ fontSize: 18 }}>{c.number}. {c.title}</h2>
              {c.units.filter((u) => u.problems.length).map((u) => {
                const m = mastery(u.problems.map((p) => p.id));
                return (
                  <Link key={u.id} href={`${c.href}#section-${u.id}`} className="eu-weight block" style={{ padding: '9px 0' }}>
                    <div className="h" style={{ fontSize: 14.5, fontWeight: 500 }}>
                      <span className="truncate">{u.id} {u.title}</span><span className="text-[#86868b] tabular-nums">{Math.round(m * 100)}%</span>
                    </div>
                    <div className="tr mt-2"><i style={{ width: `${m * 100}%`, background: m === 1 ? '#34c759' : undefined }} /></div>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
