'use client';
import { MachineHeader } from '@/components/machines/MachineHeader';
import { motion } from 'framer-motion';
import { LiquidGlassButton } from '@/components/ui/liquid-glass-button';
import { ArrowRight } from 'lucide-react';

export default function AboutPage() {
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

  return (
    <div className="relative z-[2] pb-24">
      <MachineHeader machine="arm" eyebrow="ABOUT US" title="About the Club">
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
      </MachineHeader>
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">

        {/* What defines us */}
        <div className="mb-20">
          <span className="text-xs font-bold tracking-[0.25em] text-white/65 uppercase">WHAT DEFINES US</span>
          <h2 className="text-3xl font-black text-white mt-2 mb-10">Our Core Pillars</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pillars.map((p, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="wired p-6 rounded-2xl border border-white/10 bg-black/45 backdrop-blur-sm"
              >
                <h3 className="text-white font-bold text-base mb-2">{p.title}</h3>
                <p className="text-white/65 text-sm leading-relaxed">{p.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Faculty advisor */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-20 p-8 rounded-2xl border border-white/7 bg-black/45 backdrop-blur-sm"
        >
          <span className="text-xs font-bold tracking-[0.25em] text-white/65 uppercase">FACULTY ADVISOR</span>
          <div className="mt-6 flex items-center gap-6">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-slate-600/30 to-slate-700/30 border border-white/8 flex items-center justify-center text-2xl font-black text-white/80">
              BK
            </div>
            <div>
              <h3 className="text-xl font-black text-white">Dr. Binod Kumar</h3>
              <p className="text-slate-400 text-sm tracking-wider uppercase mt-1">Department of Electronics Engineering</p>
              <p className="text-white/60 text-sm mt-1">Indian Institute of Technology Jodhpur</p>
            </div>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="flex flex-wrap gap-4"
        >
          <LiquidGlassButton variant="cyan" size="lg" href="/projects">
              Explore Projects <ArrowRight className="w-4 h-4" />
            </LiquidGlassButton>
          <LiquidGlassButton variant="default" size="lg" href="/contact">
              Join the Club
            </LiquidGlassButton>
        </motion.div>
      </div>
    </div>
  );
}
