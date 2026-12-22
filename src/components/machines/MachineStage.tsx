'use client';
import { useEffect, useRef } from 'react';
import { whenSettled } from '@/lib/settled';
import { reducedMotion } from '@/lib/pointer';
import { cn } from '@/lib/utils';
import type { MachineName } from './models';
import type { Stage } from './stage';

/** Machines are built one at a time, each in a quiet moment, so none of them holds up the page. */
let line: Promise<unknown> = Promise.resolve();
const quiet = () => new Promise<void>((go) => ('requestIdleCallback' in window ? requestIdleCallback(() => go(), { timeout: 400 }) : setTimeout(go, 60)));

/**
 * A live 3D machine. three.js is only downloaded when it is needed: at once if the machine is on the
 * first screen, otherwise after the page has settled or when the visitor scrolls near. Decorative.
 */
export function MachineStage({ machine, count, aside, className }: { machine: MachineName; count?: number; aside?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    let stage: Stage | null = null;
    let gone = false, begun = false;
    const begin = () => {
      if (begun) return;
      begun = true;
      const code = import('./stage');
      line = line.then(() => code).then(async ({ warmUp, createStage }) => {
        await quiet();
        if (gone) return;
        warmUp();
        await quiet();
        if (gone) return;
        stage = createStage(canvas, machine, { still: reducedMotion(), count, aside, onReady: () => (canvas.style.opacity = '1') });
      }).catch(() => {}); // no WebGL: the page simply shows without the machine
    };
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && begin(), { rootMargin: '15% 0px' });
    io.observe(canvas);
    const cancel = whenSettled(begin);
    return () => {
      gone = true;
      io.disconnect();
      cancel();
      stage?.dispose();
    };
  }, [machine, count, aside]);

  return <canvas ref={ref} aria-hidden="true" className={cn('stage-fade pointer-events-none block h-full w-full opacity-0 transition-opacity duration-700', className)} />;
}
