'use client';
import { useEffect, useRef } from 'react';
import {
  B_PATH, BODY_PATH, COLORS, C_STROKES, EYE_PATH, GEAR, HEAD_PATH, I_STROKES, LOGO_VIEWBOX, O_PATH, R_STROKES, T_PATH, VISOR_PATH, gearPath,
} from '@/lib/logo';
import { machine, onTick, registerEyes } from '@/lib/machine';
import { cn } from '@/lib/utils';

const LOGO_GEAR = gearPath(GEAR.teeth, GEAR.cx, GEAR.cy, GEAR.rest);

/** The robot's yellow eyes. They follow the cursor and blink on a click. */
export function Eyes({ className }: { className?: string }) {
  const ref = useRef<SVGGElement>(null);
  useEffect(() => (ref.current ? registerEyes(ref.current) : undefined), []);
  return (
    <g className={className}>
      <g ref={ref} className="eyes" fill={COLORS.yellow}>
        <path d={EYE_PATH} />
        <path d={EYE_PATH} transform="matrix(-1 0 0 1 224 0)" />
      </g>
    </g>
  );
}

/** The robot, drawn as white holes. Only use it on top of something black. */
export function RobotShape({ body = true }: { body?: boolean }) {
  return (
    <>
      <path d={HEAD_PATH} fill={COLORS.white} />
      {body && <path d={BODY_PATH} fill={COLORS.white} />}
      <path d={VISOR_PATH} fill={COLORS.blue} />
      <Eyes />
    </>
  );
}

export function Strokes({ of }: { of: typeof R_STROKES }) {
  return of.map(([width, d, butt]) => (
    <path key={d} d={d} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap={butt ? 'butt' : 'round'} />
  ));
}

/** The logo's gear. It steps a whole number of teeth as you scroll, so at rest it matches the logo. */
export function LogoGear({ fill }: { fill: string }) {
  const ref = useRef<SVGPathElement>(null);
  useEffect(() => {
    let angle = 0;
    return onTick((dt) => {
      const target = Math.round(machine.scrolled / 90) * (360 / GEAR.teeth);
      if (Math.abs(target - angle) < 0.05) return;
      angle += (target - angle) * Math.min(1, dt * 9);
      if (Math.abs(target - angle) < 0.05) angle = target;
      ref.current?.setAttribute('transform', `rotate(${angle.toFixed(2)} ${GEAR.cx} ${GEAR.cy})`);
    });
  }, []);
  return <path ref={ref} d={LOGO_GEAR} fill={fill} />;
}

/**
 * The full logo as vector art. Always place it on white: that is how the logo is drawn.
 * `intro` plays the opening: visor, eyes, B, t, gear rolling through the t, then the typed letters.
 */
export function Logo({ intro = false, className, title = 'Robotics IITJ Logo' }: { intro?: boolean; className?: string; title?: string }) {
  return (
    <svg viewBox={LOGO_VIEWBOX} role="img" aria-label={title} className={cn('block overflow-visible text-black', intro && 'logo-intro', className)}>
      <g className="li-camera">
        <path className="li-b" d={B_PATH} />
        <path className="li-t" d={T_PATH} />
        <g className="li-roll">
          <g className="li-turn">
            <LogoGear fill={COLORS.white} />
          </g>
          <circle cx={GEAR.cx} cy={GEAR.cy} r={GEAR.hub} />
        </g>
        <path d={HEAD_PATH} fill={COLORS.white} />
        <path d={BODY_PATH} fill={COLORS.white} />
        <path className="li-visor" d={VISOR_PATH} fill={COLORS.blue} />
        <Eyes className="li-eyes" />
        <g className="li-key" style={{ '--k': 0 } as React.CSSProperties}><Strokes of={R_STROKES} /></g>
        <path className="li-key" style={{ '--k': 1 } as React.CSSProperties} d={O_PATH} fillRule="evenodd" />
        <g className="li-key" style={{ '--k': 2 } as React.CSSProperties}><Strokes of={I_STROKES} /></g>
        <g className="li-key" style={{ '--k': 3 } as React.CSSProperties}><Strokes of={C_STROKES} /></g>
      </g>
    </svg>
  );
}

/** Just the robot's head, for places a face is needed. */
export function RobotHead({ className }: { className?: string }) {
  return (
    <svg viewBox="96 104 32.5 27" aria-hidden="true" className={className}>
      <RobotShape body={false} />
    </svg>
  );
}

/** Enlarged pieces of the logo, one per page header. */
export function LogoPart({ part, className }: { part: 'bot' | 'joint' | 'crew' | 'visor' | 'type' | 'pair'; className?: string }) {
  const boxes = { bot: '89 95 114 90', joint: '127 105 76 80', crew: '89 95 106 90', visor: '90.9 98 45 38', type: '1 109 90 76', pair: '44 125 104 60' };
  return (
    <svg viewBox={boxes[part]} aria-hidden="true" className={cn('block', className)} style={{ color: 'var(--ink)' }} fill="currentColor">
      {part === 'bot' && (
        <>
          <path d={B_PATH} />
          <path d={T_PATH} />
          <LogoGear fill="var(--ground)" />
          <circle cx={GEAR.cx} cy={GEAR.cy} r={GEAR.hub} />
          <RobotShape />
        </>
      )}
      {part === 'joint' && (
        <>
          <path d={T_PATH} />
          <LogoGear fill="var(--ground)" />
          <circle cx={GEAR.cx} cy={GEAR.cy} r={GEAR.hub} />
        </>
      )}
      {part === 'crew' && (
        <>
          <path d="M104 97.3H193V183.25H104C96 183.25 90.9 176.8 90.9 168.5V109C90.9 101 96 97.3 104 97.3Z" />
          {[-3, 29.5, 62].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}><RobotShape /></g>
          ))}
        </>
      )}
      {part === 'visor' && (
        <>
          <path d="M98.4 98.5H135V135.5H98.4C93.5 135.5 91.5 132 91.5 128V106C91.5 102 93.5 98.5 98.4 98.5Z" />
          <g transform="translate(1.2 0)"><RobotShape body={false} /></g>
        </>
      )}
      {part === 'type' && (
        <>
          <g transform="translate(-200 0)"><Strokes of={I_STROKES} /></g>
          <path d={O_PATH} fillRule="evenodd" />
        </>
      )}
      {part === 'pair' && (
        <>
          <path d={O_PATH} fillRule="evenodd" />
          <g transform="translate(-39 0)">
            <LogoGear fill="currentColor" />
            <circle cx={GEAR.cx} cy={GEAR.cy} r={GEAR.hub} fill="var(--ground)" />
          </g>
        </>
      )}
    </svg>
  );
}
