import { useMemo } from 'react';
import { routeBoard } from '@/lib/circuit';
import { cn } from '@/lib/utils';

const STEP = 10, COLS = 40, ROWS = 26, CX = 20, CY = 13, HX = 5, HY = 4;

/** A small circuit board with a chip in the middle, for cards without a picture. Every seed routes differently. */
export function Board({ seed, className, children }: { seed: number; className?: string; children: React.ReactNode }) {
  const traces = useMemo(() => {
    const starts = [];
    for (let i = -HX + 1; i < HX; i += 2) starts.push({ x: CX + i, y: CY - HY, dir: 6 }, { x: CX + i, y: CY + HY, dir: 2 });
    for (let i = -HY + 1; i < HY; i += 2) starts.push({ x: CX - HX, y: CY + i, dir: 4 }, { x: CX + HX, y: CY + i, dir: 0 });
    return routeBoard({
      cols: COLS, rows: ROWS, step: STEP, seed: seed * 7919, starts, count: starts.length + 24,
      blocked: (x, y) => Math.abs(x - CX) <= HX && Math.abs(y - CY) <= HY,
    });
  }, [seed]);
  return (
    <div className={cn('board relative grid h-full w-full place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_45%,rgb(255_255_255/9%),rgb(0_0_0/35%)_70%)]', className)}>
      <svg viewBox={`0 0 ${COLS * STEP} ${ROWS * STEP}`} preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true" className="absolute inset-0 h-full w-full">
        {traces.map(({ pts }, i) => {
          const d = `M${pts.map((p) => p.join(' ')).join('L')}`;
          const [x, y] = pts[pts.length - 1];
          return (
            <g key={i}>
              <path d={d} className="stroke-cyan-400/35" strokeWidth="1.2" />
              <path d={d} pathLength={100} className="current" strokeWidth="1.8" style={{ animationDelay: `${(i % 7) * 60}ms` }} />
              <circle cx={x} cy={y} r="2.6" className="fill-[#080c0f] stroke-cyan-400/60" strokeWidth="1.2" />
            </g>
          );
        })}
      </svg>
      <div
        className="relative grid place-items-center rounded-md border border-cyan-400/40 bg-gradient-to-br from-[#1b2329] to-[#07090b] text-white/85 shadow-[0_6px_20px_rgb(0_0_0/60%)]"
        style={{ width: '26%', aspectRatio: '100 / 80' }}
      >
        {children}
      </div>
    </div>
  );
}
