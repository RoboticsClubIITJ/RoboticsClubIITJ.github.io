import { alumni } from '@/lib/data';
import { ArrowRight } from 'lucide-react';
import { LinkedinIcon } from '@/components/brand/SocialIcons';
import { PageHeader, Reveal, Section, SlabButton, type Ground } from '@/components/brand/ui';

const grounds: Ground[] = ['paper', 'visor'];

export default function AlumniPage() {
  const byBatch = alumni.reduce((acc, a) => {
    if (!acc[a.batch]) acc[a.batch] = [];
    acc[a.batch].push(a);
    return acc;
  }, {} as Record<string, typeof alumni>);
  const batches = Object.keys(byBatch).sort((a, b) => b.localeCompare(a));
  return (
    <>
      <PageHeader ground="ink" eyebrow="LEGACY REGISTRY" title={<>Our <b>Alumni</b></>} part="pair" gear={{ teeth: 12, at: 'left' }}>
        <p>
          What we are today would not have been possible without the perseverance and dedication of
          our esteemed alumni, who continue to remain connected with us and inspire, mentor and
          motivate us.
        </p>
      </PageHeader>

      {/* Alumni by batch */}
      {batches.map((batch, bi) => (
        <Section key={batch} ground={grounds[bi % grounds.length]} gear={{ teeth: bi % 2 ? 12 : 8, at: bi % 2 ? 'left' : 'right' }}>
          <div className="mb-12 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h2 className="display text-[clamp(1.9rem,4.2vw,3.25rem)]">
              {batch.replace(/\d+$/, '')}<b>{batch.match(/\d+$/)?.[0]}</b>
            </h2>
            <span className="font-semibold">{byBatch[batch].length} alumni</span>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {byBatch[batch].map((alum, i) => (
              <Reveal key={alum.id} index={i % 3}>
                <div className="slab flex h-full items-start justify-between gap-3 p-6">
                  <div>
                    <div className="heavy mb-4 grid size-14 place-items-center rounded-full bg-[var(--slab-ink)] text-lg text-[var(--slab)]" aria-hidden="true">
                      {alum.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <h3 className="text-lg font-bold">{alum.name}</h3>
                    <p className="mt-0.5 text-sm text-[var(--slab-soft)]">{alum.batch}</p>
                    <p className="mt-3 leading-snug">{alum.position}</p>
                  </div>
                  {alum.linkedin && (
                    <a
                      href={alum.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${alum.name} on LinkedIn`}
                      className="grid size-11 shrink-0 place-items-center rounded-full border-2 transition-colors hover:border-black hover:bg-eye hover:text-black"
                    >
                      <LinkedinIcon />
                    </a>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </Section>
      ))}

      {/* Are you an alumnus? */}
      <Section ground="eye" gear={{ teeth: 8, at: 'right' }}>
        <h2 className="display mb-6 text-[clamp(2.1rem,5vw,3.75rem)]">Are you an <b>Alumnus?</b></h2>
        <p className="mb-9 max-w-2xl text-lg leading-relaxed text-[var(--soft)]">
          We are always seeking to expand our network and we know there are many of you out there.
          If you&apos;ve been a part of the Robotics Club at IIT Jodhpur and would like to stay
          connected, mentor projects, or list your details, please reach out to us.
        </p>
        <SlabButton href="/contact" icon={<ArrowRight className="size-5" />}>CONNECT WITH US</SlabButton>
      </Section>
    </>
  );
}
