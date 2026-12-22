import { Reveal } from '@/components/brand/Reveal';
import { whatWeDo } from '@/lib/data';
import { cn } from '@/lib/utils';
import { MachineStage } from './MachineStage';
import type { MachineName } from './models';

/** Which machine demonstrates which field, by id in lib/data. */
const DEMO: Record<string, MachineName> = { ros: 'quadruped', control: 'drone', cv: 'lidar', autonomous: 'swarm', mechanical: 'arm' };

/** "What We Do": every field has its own machine beside it, fixed in its place on the page. Sides alternate. */
export function Capabilities() {
  return (
    <section className="relative z-[2]">
      <div className="px-4 pt-28 text-center sm:px-6">
        <span className="text-xs font-bold uppercase tracking-[0.25em] text-cyan-400">CAPABILITIES</span>
        <h2 className="mt-3 text-4xl font-black text-white md:text-5xl">What We Do</h2>
        <div className="mx-auto mt-4 h-0.5 w-16 bg-gradient-to-r from-transparent via-cyan-500/60 to-transparent" />
      </div>
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:pt-0">
        {whatWeDo.map((field, i) => (
          <article key={field.id} className="relative pb-14 lg:flex lg:min-h-[46rem] lg:items-center lg:pb-0">
            <div className={cn('-mx-4 h-[22rem] sm:-mx-6 sm:h-[28rem] lg:absolute lg:inset-y-0 lg:mx-0 lg:h-full lg:w-[62%]', i % 2 ? 'lg:-left-6' : 'lg:-right-6')}>
              <MachineStage machine={DEMO[field.id] ?? 'arm'} count={16} className="stage-fade-sides" />
            </div>
            <Reveal className={cn('wired relative w-full rounded-2xl border border-white/10 bg-black/60 p-7 backdrop-blur-md sm:p-9 lg:max-w-md', i % 2 && 'lg:ml-auto')}>
              <h3 className="mb-3 text-2xl font-bold leading-tight text-white md:text-3xl">{field.title}</h3>
              <p className="text-base leading-relaxed text-white/70">{field.description}</p>
            </Reveal>
          </article>
        ))}
      </div>
    </section>
  );
}
