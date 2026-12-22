import { MachineStage } from './MachineStage';
import type { MachineName } from './models';

/** Top of every inner page, composed like the home hero: words on the left, a live machine on the right. */
export function MachineHeader({
  machine, count, eyebrow, title, children,
}: { machine: MachineName; count?: number; eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section className="relative flex flex-col overflow-hidden lg:min-h-[86svh] lg:justify-center">
      <div className="absolute inset-x-0 top-14 h-[21rem] sm:h-[26rem] lg:inset-y-0 lg:h-full">
        <MachineStage machine={machine} count={count} aside />
      </div>
      <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-black/85 via-black/45 via-45% to-transparent to-70% [mask-image:linear-gradient(#000_65%,transparent)] lg:block" />
      <div className="relative mx-auto w-full max-w-6xl px-4 pb-16 pt-[23rem] sm:px-6 sm:pt-[28rem] lg:py-32">
        <div className="hero-in max-w-xl">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-cyan-400">{eyebrow}</span>
          <h1 className="mb-6 mt-3 text-5xl font-black leading-[1.02] text-white md:text-6xl xl:text-7xl">{title}</h1>
          <div className="mb-7 h-0.5 w-16 bg-gradient-to-r from-cyan-500 to-transparent" />
          <div className="space-y-4 text-lg leading-relaxed text-white/70">{children}</div>
        </div>
      </div>
    </section>
  );
}
