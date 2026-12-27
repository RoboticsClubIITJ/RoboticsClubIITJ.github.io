import { projects, siteConfig } from '@/lib/data';
import { Board } from '@/components/brand/Board';
import { HeroRobot } from '@/components/brand/HeroRobot';
import { Opening } from '@/components/brand/Opening';
import { Reveal } from '@/components/brand/Reveal';
import { Capabilities } from '@/components/machines/Capabilities';
import { LiquidGlassButton } from '@/components/ui/liquid-glass-button';
import Link from 'next/link';
import { ArrowRight, BookOpen, ChevronDown, Cpu, ExternalLink } from 'lucide-react';

const k = (n: number) => ({ '--k': n }) as React.CSSProperties;

export default function HomePage() {
  const activeAndCompletedProjects = projects.filter((p) => p.status !== 'Upcoming');
  const featuredProjects = [...activeAndCompletedProjects].sort((a, b) => b.id - a.id).slice(0, 3);

  return (
    <>
      <Opening />

      {/* ─── HERO SECTION — Full-bleed Spline background ─── */}
      <section className="relative min-h-svh overflow-hidden" style={{ '--wait': '3.05s' } as React.CSSProperties}>
        {/* Black over the video but under the live circuit, which runs behind the robot */}
        <div className="absolute inset-0 z-0 bg-black" />
        <HeroRobot />
        {/* Strong darkening behind the text: from the left, or from below on phones */}
        <div className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-black via-black/70 via-50% to-transparent to-75% md:bg-gradient-to-r md:from-black/90 md:via-black/55 md:to-transparent md:to-100%" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-52 bg-gradient-to-t from-black to-transparent" />

        <div className="pointer-events-none relative z-[3] flex min-h-svh flex-col justify-end px-6 pb-12 pt-[38svh] sm:px-10 md:justify-center md:pb-24 md:pt-24 lg:px-20">
          <div className="max-w-2xl">
            <h1 className="hero-in mb-8 text-[clamp(2.1rem,12vw,3.75rem)] font-black leading-[0.9] tracking-tight text-white md:text-7xl lg:text-8xl">
              BUILDING
              <br />
              THE FUTURE
              <br />
              <span className="gradient-text text-glow-cyan whitespace-nowrap">OF AUTONOMY</span>
            </h1>
            <p className="hero-in mb-10 max-w-md text-base leading-relaxed text-white/70 md:text-lg" style={k(1)}>
              A community of student engineers, developers, and researchers at IIT Jodhpur
              building high-performance robots across domains and use-cases.
            </p>
            <div className="hero-in pointer-events-auto flex flex-wrap gap-4" style={k(2)}>
              <LiquidGlassButton variant="cyan" size="lg" href="/projects">
                EXPLORE PROJECTS
                <ArrowRight className="w-4 h-4" />
              </LiquidGlassButton>
              <LiquidGlassButton variant="default" size="lg" href="/team">
                MEET THE TEAM
              </LiquidGlassButton>
            </div>
            <dl className="hero-in mt-12 flex gap-8 border-t border-white/10 pt-8 sm:gap-10" style={k(3)}>
              {[
                { val: `${activeAndCompletedProjects.length}+`, label: 'Projects' },
                { val: '9+', label: 'Alumni' },
                { val: '5', label: 'Research Domains' },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse justify-end">
                  <dt className="mt-0.5 text-xs uppercase tracking-wider text-white/60">{stat.label}</dt>
                  <dd className="text-2xl font-black text-cyan-400">{stat.val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="hero-in pointer-events-none absolute bottom-6 left-1/2 z-[3] hidden -translate-x-1/2 flex-col items-center gap-1 text-white/55 md:flex" style={k(5)}>
          <span className="text-[11px] uppercase tracking-widest">Scroll</span>
          <ChevronDown className="w-4 h-4" />
        </div>
      </section>

      {/* Blend from the black hero into the video background */}
      <div className="relative">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-72 bg-gradient-to-b from-black to-transparent" />
        <Capabilities />
      </div>

      {/* ─── FEATURED PROJECTS ─── */}
      <section className="relative z-[2] py-28 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-xs font-bold tracking-[0.25em] text-cyan-400 uppercase">FEATURED WORK</span>
              <h2 className="text-4xl md:text-5xl font-black text-white mt-3">Flagship Projects</h2>
            </div>
            <LiquidGlassButton variant="default" size="sm" href="/projects">
              View All <ArrowRight className="w-3 h-3" />
            </LiquidGlassButton>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredProjects.map((project, i) => (
              <Reveal key={project.id} index={i}>
                <Link
                  href="/projects"
                  className="wired group flex h-full flex-col rounded-2xl border border-white/10 bg-black/45 backdrop-blur-sm transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="h-44 overflow-hidden rounded-t-2xl border-b border-white/10">
                    {project.images?.[0]?.trim() ? (
                      <img src={project.images[0]} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    ) : (
                      <Board seed={project.id}><Cpu className="size-7" strokeWidth={1.25} aria-hidden="true" /></Board>
                    )}
                  </div>
                  <div className="flex flex-grow flex-col p-6">
                    <span className="mb-4 self-start rounded-full border border-cyan-500/25 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                      {project.status}
                    </span>
                    <h3 className="mb-3 text-lg font-bold leading-snug text-white">{project.title}</h3>
                    <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-white/65">{project.summary}</p>
                    <div className="mb-5 flex flex-wrap gap-1.5">
                      {(project.domains ?? []).map((d) => (
                        <span key={d} className="rounded-full border border-white/12 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-white/70">{d}</span>
                      ))}
                    </div>
                    <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400">
                      View Details <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── NOTION KNOWLEDGE BASE BANNER ─── */}
      <section className="relative z-[2] pb-32 pt-12 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <Reveal className="relative p-8 sm:p-10 md:p-16 rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/5 via-black/50 to-cyan-500/5 backdrop-blur-xl overflow-hidden text-center">
            {/* Decorative glows */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-cyan-500/8 rounded-full blur-[80px] pointer-events-none" />

            <div className="relative z-10">
              <BookOpen className="w-12 h-12 text-cyan-400 mx-auto mb-6" />
              <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
                Want To Learn Robotics?
              </h2>
              <p className="text-white/70 text-base leading-relaxed max-w-2xl mx-auto mb-8">
                For the curious and the passionate, there is no end to learning. We here at the
                Robotics Society believe in learning and exploring as much as we can, and
                disseminating it further. Access the repository to find all the cumulative
                knowledge our society has accumulated over the years.
              </p>
              <LiquidGlassButton variant="cyan" size="lg" href={siteConfig.notionRepo}>
                ACCESS NOTION REPO
                <ExternalLink className="w-4 h-4" />
              </LiquidGlassButton>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
