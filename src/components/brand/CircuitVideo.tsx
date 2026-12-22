'use client';
import { useEffect, useRef } from 'react';

/** Site-wide circuit-board footage, darkened towards the edges. Holds still under reduced motion. */
export function CircuitVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      if (query.matches) ref.current?.pause();
      else ref.current?.play().catch(() => {});
    };
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);
  return (
    <div className="pointer-events-none fixed inset-0 z-0 bg-black" aria-hidden="true">
      <video ref={ref} src="/StartVideo.mp4" muted playsInline loop preload="auto" className="h-full w-full object-cover opacity-35" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_10%,rgba(0,0,0,0.8)_100%)]" />
      <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black opacity-60" />
    </div>
  );
}
