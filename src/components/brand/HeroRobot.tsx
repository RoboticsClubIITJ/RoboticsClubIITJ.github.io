'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Application } from '@splinetool/runtime';
import { SplineScene } from '@/components/ui/splite';
import { cn } from '@/lib/utils';

const INTRO_MS = 9000; // the scene's own camera move

/**
 * The 3D robot. It starts centred behind the opening logo, then steps right to make room for the
 * text. It only runs while it is on screen. Under reduced motion it appears once, already in its
 * final pose, and holds still.
 */
export function HeroRobot() {
  const box = useRef<HTMLDivElement>(null);
  const [app, setApp] = useState<Application | null>(null);
  const [posed, setPosed] = useState(false);
  const onLoad = useCallback((loaded: Application) => setApp(loaded), []);

  useEffect(() => {
    if (!app || !box.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const timer = setTimeout(() => {
        app.stop();
        setPosed(true);
      }, INTRO_MS);
      return () => clearTimeout(timer);
    }
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) app.stop();
      else if (app.isStopped) app.play();
    });
    io.observe(box.current);
    return () => io.disconnect();
  }, [app]);

  return (
    <div
      ref={box}
      aria-hidden="true"
      className={cn(
        'hero-robot absolute z-[2] inset-x-0 top-0 h-[62svh] md:-inset-x-[20%] md:h-full',
        !posed && 'motion-reduce:opacity-0',
      )}
    >
      <SplineScene
        scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
        className="h-full w-full"
        onLoad={onLoad}
      />
    </div>
  );
}
