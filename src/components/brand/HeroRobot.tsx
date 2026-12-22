'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { preload } from 'react-dom';
import type { Application } from '@splinetool/runtime';
import { SplineScene } from '@/components/ui/splite';
import { holdFor } from '@/lib/settled';
import { cn } from '@/lib/utils';

const SCENE = 'https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode';
const INTRO_MS = 9000; // the scene's own camera move
const HEAD_START_MS = 2500; // the robot moves in before anything else is loaded

/**
 * The 3D robot. It starts centred behind the opening logo, then steps right to make room for the
 * text. It only runs while it is on screen. Under reduced motion it appears once, already in its
 * final pose, and holds still.
 */
export function HeroRobot() {
  preload(SCENE, { as: 'fetch', crossOrigin: 'anonymous' }); // download it alongside the player, not after
  const box = useRef<HTMLDivElement>(null);
  const [app, setApp] = useState<Application | null>(null);
  const [posed, setPosed] = useState(false);
  const arrived = useRef<() => void>(() => {});
  const onLoad = useCallback((loaded: Application) => {
    setApp(loaded);
    setTimeout(() => arrived.current(), HEAD_START_MS);
  }, []);

  useEffect(() => {
    holdFor(new Promise<void>((done) => { arrived.current = done; }));
    return () => arrived.current();
  }, []);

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
        scene={SCENE}
        className="h-full w-full"
        onLoad={onLoad}
      />
    </div>
  );
}
