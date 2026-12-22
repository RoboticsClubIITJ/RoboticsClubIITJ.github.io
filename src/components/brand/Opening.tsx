'use client';
import { useEffect, useRef, useState } from 'react';
import { Logo } from './Logo';

const FLY_AT = 2450; // ms: the logo is complete

/**
 * Plays over the hero on load: the logo assembles, then flies up into the menu. It also covers the
 * time the 3D robot needs to load. Any click, key or scroll skips it.
 */
export function Opening() {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const finish = () => setDone(true);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.scrollY > 40) {
      const id = requestAnimationFrame(finish);
      return () => cancelAnimationFrame(id);
    }
    const fly = () => {
      const logo = ref.current?.querySelector('svg');
      const target = document.querySelector('.nav-logo');
      if (!logo || !target) return finish();
      const a = logo.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      logo
        .animate(
          [{ transform: 'none' }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width})` }],
          { duration: 750, easing: 'cubic-bezier(0.7, 0, 0.2, 1)', fill: 'forwards' },
        )
        .finished.then(finish, finish);
    };
    // The CSS part starts at first paint, before this runs; stay in step with it.
    const started = ref.current?.getAnimations()[0]?.currentTime;
    const timer = setTimeout(fly, Math.max(0, FLY_AT - Number(started ?? 0)));
    const events = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const;
    events.forEach((e) => window.addEventListener(e, finish, { passive: true }));
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, finish));
    };
  }, []);

  if (done) return null;
  return (
    <div ref={ref} aria-hidden="true" className="opening pointer-events-none fixed inset-0 z-[60] place-items-center px-6">
      <div className="op-shade absolute inset-0 bg-black" />
      <Logo intro className="relative w-full max-w-4xl origin-top-left" />
    </div>
  );
}
