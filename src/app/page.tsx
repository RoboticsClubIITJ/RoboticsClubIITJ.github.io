import Link from 'next/link';
import { ArrowRight, ChevronDown, ExternalLink } from 'lucide-react';
import { projects, siteConfig, whatWeDo } from '@/lib/data';
import { Logo, RobotShape } from '@/components/brand/Logo';
import { Joint, Reveal, Section, SectionHeading, SlabButton } from '@/components/brand/ui';
import { StatusBadge } from '@/components/StatusBadge';
import { B_PATH } from '@/lib/logo';

const k = (n: number) => ({ '--k': n }) as React.CSSProperties;

export default function HomePage() {
  const featuredProjects = [...projects].sort((a, b) => b.id - a.id).slice(0, 3);
  const stats = [
    { val: `${projects.length}+`, label: 'Projects' },
    { val: '9+', label: 'Alumni' },
    { val: '5', label: 'Research Domains' },
  ];

  return (
    <>
      {/* ─── OPENING ─── */}
      <section data-ground="paper" className="relative flex min-h-svh flex-col overflow-hidden px-6 pb-14 pt-[96px] sm:px-8 md:pb-28">
        <span data-gear={8} aria-hidden="true" className="pointer-events-none absolute bottom-0 left-[46%] hidden size-48 translate-y-1/2 md:block" />
        <div className="relative z-[2] mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-9 md:gap-10">
          <Logo intro className="mx-auto w-full max-w-[min(100%,calc(40svh*3.18))]" />
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
            <h1 className="display hero-in text-[clamp(2.3rem,min(4.6vw,7svh),4rem)] whitespace-nowrap">
              BUILDING
              <br />
              THE FUTURE
              <br />
              OF <b>AUTONOMY</b>
            </h1>
            <div>
              <p className="hero-in max-w-lg text-lg leading-relaxed text-[var(--soft)]" style={k(1)}>
                A community of student engineers, developers, and researchers at IIT Jodhpur
                building high-performance robots across domains and use-cases.
              </p>
              <div className="hero-in mt-7 flex flex-wrap gap-x-3 gap-y-4" style={k(2)}>
                <SlabButton href="/projects" icon={<ArrowRight className="size-5" />}>EXPLORE PROJECTS</SlabButton>
                <SlabButton href="/team" variant="line">MEET THE TEAM</SlabButton>
              </div>
            </div>
          </div>
          <dl className="hero-in flex flex-wrap gap-x-12 gap-y-4" style={k(3)}>
            {stats.map((stat) => (
              <div key={stat.label} className="flex items-baseline gap-2.5">
                <dd className="heavy order-first text-3xl">{stat.val}</dd>
                <dt>{stat.label}</dt>
              </div>
            ))}
            <div className="hero-in ml-auto hidden items-center gap-1.5 self-center md:flex" style={k(4)}>
              Scroll <ChevronDown className="size-4" />
            </div>
          </dl>
        </div>
      </section>

      {/* ─── WHAT WE DO ─── */}
      <Section ground="ink" gear={{ teeth: 8, at: 'right' }}>
        <SectionHeading eyebrow="CAPABILITIES">What We <b>Do</b></SectionHeading>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {whatWeDo.map((pillar, i) => (
            <Reveal key={pillar.id} index={i % 3}>
              <div className="slab h-full p-7">
                <h3 className="mb-3 text-xl font-bold leading-snug">{pillar.title}</h3>
                <p className="leading-relaxed text-[var(--slab-soft)]">{pillar.description}</p>
              </div>
            </Reveal>
          ))}
          <div aria-hidden="true" className="hidden place-items-center md:grid">
            <span data-gear={12} className="block size-56" />
          </div>
        </div>
      </Section>

      {/* ─── FEATURED PROJECTS ─── */}
      <Section ground="visor" gear={{ teeth: 12, at: 'left' }}>
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="FEATURED WORK" className="mb-0">Flagship <b>Projects</b></SectionHeading>
          <SlabButton href="/projects" icon={<ArrowRight className="size-5" />}>View All</SlabButton>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {featuredProjects.map((project, i) => (
            <Reveal key={project.id} index={i}>
              <Link href="/projects" className="slab flex h-full flex-col overflow-hidden rounded-l-[28px] rounded-r-none p-7 pb-9">
                <StatusBadge status={project.status} />
                <h3 className="mb-3 mt-5 text-lg font-bold leading-snug">{project.title}</h3>
                <p className="mb-5 line-clamp-3 leading-relaxed text-[var(--slab-soft)]">{project.summary}</p>
                <div className="mb-8 flex flex-wrap gap-1.5">
                  {project.domains.map((d) => <span key={d} className="chip">{d}</span>)}
                </div>
                <span className="mt-auto pr-16 font-bold">View Details</span>
                <Joint size={104} className="-bottom-5 -right-5"><ArrowRight className="size-6" /></Joint>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* ─── NOTION KNOWLEDGE BASE BANNER ─── */}
      <Section ground="eye" gear={{ teeth: 8, at: 'right' }}>
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-20">
          <svg viewBox="90.9 97.3 63.1 86" aria-hidden="true" className="h-44 w-auto justify-self-start sm:h-56 lg:h-auto lg:w-full">
            <path d={B_PATH} />
            <RobotShape />
          </svg>
          <div>
            <SectionHeading className="mb-6">Want To Learn <b>Robotics?</b></SectionHeading>
            <p className="mb-9 max-w-2xl text-lg leading-relaxed text-[var(--soft)]">
              For the curious and the passionate, there is no end to learning. We here at the
              Robotics Society believe in learning and exploring as much as we can, and
              disseminating it further. Access the repository to find all the cumulative
              knowledge our society has accumulated over the years.
            </p>
            <SlabButton href={siteConfig.notionRepo} icon={<ExternalLink className="size-5" />}>ACCESS NOTION REPO</SlabButton>
          </div>
        </div>
      </Section>
    </>
  );
}
