import { ArrowRight } from 'lucide-react';
import { PageHeader, Reveal, Section, SectionHeading, SlabButton } from '@/components/brand/ui';

const pillars = [
  {
    title: 'Software & Hardware',
    desc: 'We bridge the gap between software algorithms and physical hardware, building robots that operate in the real world.',
  },
  {
    title: 'National & International Competitions',
    desc: 'We represent IIT Jodhpur in national and international robotics competitions, showcasing our engineering talent.',
  },
  {
    title: 'Hands-on Learning',
    desc: 'We foster hands-on learning through technical sessions, workshops, and maintain an extensive open knowledge repository.',
  },
  {
    title: 'Research & Innovation',
    desc: 'We push boundaries in autonomous systems, CV, control theory, and swarm robotics, with several ongoing research projects.',
  },
  {
    title: 'Multidisciplinary Community',
    desc: 'Our members come from CS, electronics, and mechanical engineering backgrounds, enabling truly integrated system design.',
  },
  {
    title: 'Real-World Solutions',
    desc: 'From drones to terrestrial vehicles and robotic manipulators, we design and deploy complete robotic systems.',
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader ground="paper" eyebrow="ABOUT US" title={<>About the <b>Club</b></>} part="bot" gear={{ teeth: 8, at: 'left' }}>
        <p>
          The Robotics Club at the Indian Institute of Technology Jodhpur is a multidisciplinary
          student community of passionate tinkerers and explorers dedicated to bridging the gap
          between software and hardware to build real-world solutions.
        </p>
        <p>
          By integrating computer science, electronics, and mechanical design, we build and deploy
          drones, terrestrial vehicles and manipulators, among others. We represent our institute
          in national and international robotics competitions, foster hands-on learning through
          sessions and workshops, and maintain an extensive repository to keep knowledge accessible
          to all.
        </p>
      </PageHeader>

      {/* What defines us */}
      <Section ground="visor" gear={{ teeth: 12, at: 'right' }}>
        <SectionHeading eyebrow="WHAT DEFINES US">Our Core <b>Pillars</b></SectionHeading>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {pillars.map((p, i) => (
            <Reveal key={p.title} index={i % 3}>
              <div className="slab h-full p-7">
                <h3 className="mb-3 text-xl font-bold leading-snug">{p.title}</h3>
                <p className="leading-relaxed text-[var(--slab-soft)]">{p.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Faculty advisor */}
      <Section ground="eye" gear={{ teeth: 8, at: 'left' }}>
        <p className="mb-6 font-bold">FACULTY ADVISOR</p>
        <Reveal>
          <div className="slab flex flex-wrap items-center gap-7 p-8 md:p-10">
            <div className="heavy grid size-20 place-items-center rounded-full bg-white text-2xl text-black">BK</div>
            <div>
              <h2 className="display text-3xl md:text-4xl">Dr. Binod <b>Kumar</b></h2>
              <p className="mt-3 font-semibold">Department of Electronics Engineering</p>
              <p className="mt-1 text-[var(--slab-soft)]">Indian Institute of Technology Jodhpur</p>
            </div>
          </div>
        </Reveal>
        <div className="mt-14 flex flex-wrap gap-x-3 gap-y-4">
          <SlabButton href="/projects" icon={<ArrowRight className="size-5" />}>Explore Projects</SlabButton>
          <SlabButton href="/contact" variant="line">Join the Club</SlabButton>
        </div>
      </Section>
    </>
  );
}
