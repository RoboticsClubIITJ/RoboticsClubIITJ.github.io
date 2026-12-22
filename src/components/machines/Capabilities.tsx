'use client';
import { useEffect, useRef, useState } from 'react';
import { whatWeDo } from '@/lib/data';
import { cn } from '@/lib/utils';
import { MachineStage } from './MachineStage';
import type { MachineName } from './models';

/** Which machine demonstrates which field, by id in lib/data. */
const DEMO: Record<string, MachineName> = { ros: 'quadruped', control: 'drone', cv: 'lidar', autonomous: 'swarm', mechanical: 'arm' };

/** "What We Do", with one stage that stays put while the fields scroll past and swaps in the matching machine. */
export function Capabilities() {
  const list = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const items = [...(list.current?.children ?? [])];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(items.indexOf(e.target))),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="relative z-[2]">
      <div className="px-4 pt-28 text-center sm:px-6">
        <span className="text-xs font-bold uppercase tracking-[0.25em] text-cyan-400">CAPABILITIES</span>
        <h2 className="mt-3 text-4xl font-black text-white md:text-5xl">What We Do</h2>
        <div className="mx-auto mt-4 h-0.5 w-16 bg-gradient-to-r from-transparent via-cyan-500/60 to-transparent" />
      </div>
      <div className="relative">
      <div className="pointer-events-none absolute inset-0">
        <div className="sticky top-0 h-svh">
          <div className="absolute inset-x-0 top-14 h-[52svh] lg:inset-0 lg:h-full">
            <MachineStage machine={DEMO[whatWeDo[active].id] ?? 'arm'} count={16} />
          </div>
        </div>
      </div>
      <div ref={list} className="relative mx-auto max-w-7xl px-4 sm:px-6">
        {whatWeDo.map((field, i) => (
          <article key={field.id} className="flex min-h-svh items-end pb-10 lg:min-h-[88svh] lg:items-center lg:pb-0">
            <div
              className={cn(
                'wired w-full max-w-lg rounded-2xl border border-white/10 bg-black/60 p-7 backdrop-blur-md transition-opacity duration-500 sm:p-9',
                active === i ? 'is-live' : 'lg:opacity-45',
              )}
            >
              <h3 className="mb-3 text-2xl font-bold leading-tight text-white md:text-3xl">{field.title}</h3>
              <p className="text-base leading-relaxed text-white/70">{field.description}</p>
            </div>
          </article>
        ))}
      </div>
      </div>
    </section>
  );
}
