'use client';
import { useEffect, useRef } from 'react';
import {
  B_PATH, BODY_PATH, COLORS, C_STROKES, EYE_PATH, GEAR, GEAR_PATH, HEAD_PATH, I_STROKES, LOGO_VIEWBOX, O_PATH, R_STROKES, S_STROKES, T_PATH, VISOR_PATH,
} from '@/lib/logo';
import { watchPointer } from '@/lib/pointer';
import { cn } from '@/lib/utils';

/** What shows through the holes in the logo on this dark site. */
const HOLE = '#06090b';
const REACH = 1.5; // how far the eyes slide inside the visor, in logo units

/** The robot's yellow eyes. They follow the cursor. */
function Eyes({ className }: { className?: string }) {
  const ref = useRef<SVGGElement>(null);
  useEffect(
    () =>
      watchPointer((x, y) => {
        const svg = ref.current?.ownerSVGElement;
        if (!ref.current || !svg) return;
        const r = svg.getBoundingClientRect();
        const dx = x - (r.left + r.width * 0.35);
        const dy = y - (r.top + r.height * 0.25);
        const d = Math.hypot(dx, dy) || 1;
        const pull = Math.min(1, d / 160) * REACH;
        ref.current.style.transform = `translate(${((dx / d) * pull).toFixed(2)}px, ${((dy / d) * pull * 0.8).toFixed(2)}px)`;
      }),
    [],
  );
  return (
    <g className={className}>
      <g ref={ref} className="transition-transform duration-200 ease-out" fill={COLORS.yellow}>
        <path d={EYE_PATH} />
        <path d={EYE_PATH} transform="matrix(-1 0 0 1 224 0)" />
      </g>
    </g>
  );
}

function Strokes({ of }: { of: typeof R_STROKES }) {
  return of.map(([width, d, butt]) => (
    <path key={d} d={d} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap={butt ? 'butt' : 'round'} />
  ));
}

const key = (k: number) => ({ '--k': k }) as React.CSSProperties;

/**
 * The full "RoBotics" logo as vector art, reversed for dark backgrounds: black becomes white and the
 * holes go dark. Shapes, blue and yellow are the original's. `intro` adds the hooks for the opening.
 */
export function Logo({ intro = false, className, title = 'Robotics IITJ Logo' }: { intro?: boolean; className?: string; title?: string }) {
  const on = (name: string) => (intro ? name : undefined);
  return (
    <svg viewBox={LOGO_VIEWBOX} fill="currentColor" role="img" aria-label={title} className={cn('block overflow-visible text-white', className)}>
      <g className={on('li-camera')}>
        <path className={on('li-b')} d={B_PATH} />
        <path className={on('li-t')} d={T_PATH} />
        <g className={on('li-roll')}>
          <path className={on('li-turn')} d={GEAR_PATH} fill={HOLE} />
          <circle cx={GEAR.cx} cy={GEAR.cy} r={GEAR.hub} />
        </g>
        <path d={HEAD_PATH} fill={HOLE} />
        <path d={BODY_PATH} fill={HOLE} />
        <path className={on('li-visor')} d={VISOR_PATH} fill={COLORS.blue} />
        <Eyes className={on('li-eyes')} />
        <g className={on('li-key')} style={key(0)}><Strokes of={R_STROKES} /></g>
        <path className={on('li-key')} style={key(1)} d={O_PATH} fillRule="evenodd" />
        <g className={on('li-key')} style={key(2)}><Strokes of={I_STROKES} /></g>
        <g className={on('li-key')} style={key(3)}><Strokes of={C_STROKES} /></g>
        <g className={on('li-key')} style={key(4)}><Strokes of={S_STROKES} /></g>
      </g>
    </svg>
  );
}
