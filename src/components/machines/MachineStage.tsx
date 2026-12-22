'use client';
import { useEffect, useRef } from 'react';
import { reducedMotion } from '@/lib/pointer';
import { cn } from '@/lib/utils';
import type { MachineName } from './models';
import type { Stage } from './stage';

/** A live 3D machine. three.js is only downloaded when one of these is on the page. Decorative. */
export function MachineStage({ machine, count, className }: { machine: MachineName; count?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const wanted = useRef(machine);

  useEffect(() => {
    let gone = false;
    import('./stage')
      .then(({ createStage }) => {
        if (gone || !ref.current) return;
        stage.current = createStage(ref.current, wanted.current, { still: reducedMotion(), count });
        ref.current.style.opacity = '1';
      })
      .catch(() => {}); // no WebGL: the page simply shows without the machine
    return () => {
      gone = true;
      stage.current?.dispose();
      stage.current = null;
    };
  }, [count]);

  useEffect(() => {
    wanted.current = machine;
    stage.current?.show(machine);
  }, [machine]);

  return <canvas ref={ref} aria-hidden="true" className={cn('stage-fade pointer-events-none block h-full w-full opacity-0 transition-opacity duration-700', className)} />;
}
