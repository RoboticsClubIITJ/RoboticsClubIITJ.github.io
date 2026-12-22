'use client';
import { useEffect, useRef } from 'react';
import { whenSettled } from '@/lib/settled';

/** Site-wide circuit-board footage, darkened towards the edges. Loads last. Holds still under reduced motion. */
export function CircuitVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      if (query.matches) ref.current?.pause();
      else ref.current?.play().catch(() => {});
    };
    const cancel = whenSettled(() => {
      if (!ref.current) return;
      ref.current.src = '/StartVideo.mp4';
      sync();
    });
    query.addEventListener('change', sync);
    return () => {
      cancel();
      query.removeEventListener('change', sync);
    };
  }, []);
  return (
    <div className="pointer-events-none fixed inset-0 z-0 bg-black" aria-hidden="true">
      <video ref={ref} muted playsInline loop
        onLoadedData={(e) => { e.currentTarget.style.opacity = '0.35'; }}
        className="h-full w-full object-cover opacity-0 transition-opacity duration-1000" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_10%,rgba(0,0,0,0.8)_100%)]" />
      <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black opacity-60" />
    </div>
  );
}
