'use client';
import { useState } from 'react';
import { siteConfig } from '@/lib/data';
import { Check, Copy, Mail, MapPin, MessageSquare } from 'lucide-react';
import { GithubIcon, InstagramIcon, LinkedinIcon } from '@/components/brand/SocialIcons';
import { PageHeader, Reveal, Section } from '@/components/brand/ui';

const socials = [
  { icon: <GithubIcon className="size-6" />, label: 'GitHub', handle: '@RoboticsClubIITJ', href: siteConfig.socials.github },
  { icon: <LinkedinIcon className="size-6" />, label: 'LinkedIn', handle: 'Robotics Club IIT Jodhpur', href: siteConfig.socials.linkedin },
  { icon: <InstagramIcon className="size-6" />, label: 'Instagram', handle: '@roboticsiitj', href: siteConfig.socials.instagram },
  { icon: <MessageSquare className="size-6" />, label: 'Discord', handle: 'Join our server', href: siteConfig.socials.discord },
];

const disc = 'grid size-12 shrink-0 place-items-center rounded-full bg-[var(--slab-ink)] text-[var(--slab)]';

export default function ContactPage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(siteConfig.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <PageHeader ground="visor" eyebrow="CONNECT" title={<>Contact &amp; <b>Socials</b></>} part="visor" gear={{ teeth: 8, at: 'left' }}>
        <p>
          Have questions about our project work or want to collaborate? Connect with us through
          the channels below.
        </p>
      </PageHeader>

      <Section ground="paper" gear={{ teeth: 12, at: 'right' }}>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Email */}
          <Reveal>
            <div className="slab h-full p-8">
              <div className="mb-6 flex items-center gap-4">
                <span className={disc}><Mail className="size-5" /></span>
                <h2 className="font-bold">EMAIL ADDRESS</h2>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <a href={`mailto:${siteConfig.email}`} className="link break-all text-xl font-bold">{siteConfig.email}</a>
                <button onClick={handleCopy} aria-live="polite" className="chip min-h-11 shrink-0 cursor-pointer rounded-l-lg rounded-r-none">
                  {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
          </Reveal>

          {/* Location */}
          <Reveal index={1}>
            <div className="slab h-full p-8">
              <div className="mb-6 flex items-center gap-4">
                <span className={disc}><MapPin className="size-5" /></span>
                <h2 className="font-bold">PHYSICAL COORDINATES</h2>
              </div>
              <p className="text-xl font-bold">{siteConfig.location.name}</p>
              <p className="mt-2 text-[var(--slab-soft)]">{siteConfig.location.address}</p>
              <p className="text-[var(--slab-soft)]">{siteConfig.location.city}</p>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* Socials */}
      <Section ground="eye" gear={{ teeth: 8, at: 'left' }}>
        <h2 className="mb-8 font-bold">CONNECTIVITY PORTS</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="slab group flex items-center gap-5 rounded-l-[28px] rounded-r-none p-6 transition-colors hover:bg-visor hover:text-black"
            >
              <span className={disc}>{s.icon}</span>
              <span>
                <span className="block text-lg font-bold">{s.label}</span>
                <span className="mt-0.5 block text-[var(--slab-soft)] group-hover:text-black">{s.handle}</span>
              </span>
            </a>
          ))}
        </div>
      </Section>
    </>
  );
}
