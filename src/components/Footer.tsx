import Link from 'next/link';
import { ExternalLink, MessageSquare } from 'lucide-react';
import { siteConfig } from '@/lib/data';
import { Logo } from '@/components/brand/Logo';
import { GithubIcon, InstagramIcon, LinkedinIcon } from '@/components/brand/SocialIcons';

const quickLinks: [string, string][] = [
  ['Home', '/'],
  ['About & Structure', '/about'],
  ['Projects Showcase', '/projects'],
  ['Meet the Team', '/team'],
  ['Alumni Network', '/alumni'],
  ['Join the Society', '/contact'],
];
const resources: [string, string][] = [
  ['Notion Knowledge Base', siteConfig.notionRepo],
  ['Club GitHub Organization', siteConfig.socials.github],
  ['IIT Jodhpur Site', siteConfig.iitjSite],
  ['Get in Touch', '/contact'],
];
const socials = [
  { label: 'GitHub', href: siteConfig.socials.github, icon: <GithubIcon /> },
  { label: 'LinkedIn', href: siteConfig.socials.linkedin, icon: <LinkedinIcon /> },
  { label: 'Instagram', href: siteConfig.socials.instagram, icon: <InstagramIcon /> },
  { label: 'Discord', href: siteConfig.socials.discord, icon: <MessageSquare className="size-4" /> },
];

export function Footer() {
  return (
    <footer data-ground="ink" className="rack relative px-6 pb-10 pt-20 sm:px-8 md:pt-28">
      <div className="relative z-[2] mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4">
          {/* Brand. The logo is black on white, so it sits on a white slab. */}
          <div className="md:col-span-2">
            <div className="slab inline-flex items-end gap-3 px-6 py-5">
              <Logo className="h-14 w-auto" />
              <span className="heavy text-2xl leading-none">IITJ</span>
            </div>
            <p className="mt-6 max-w-sm leading-relaxed text-[var(--soft)]">{siteConfig.tagline}</p>
            <div className="mt-6 flex items-center gap-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="grid size-11 place-items-center rounded-full bg-white text-black transition-colors hover:bg-eye"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
          {([['Quick Links', quickLinks], ['Resources', resources]] as const).map(([title, links]) => (
            <div key={title}>
              <h2 className="heavy mb-4 text-lg">{title}</h2>
              <ul className="space-y-1">
                {links.map(([label, href]) => (
                  <li key={label}>
                    {href.startsWith('http') ? (
                      <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 py-1.5 hover:bg-eye hover:text-black">
                        {label} <ExternalLink className="size-3.5" />
                      </a>
                    ) : (
                      <Link href={href} className="inline-block py-1.5 hover:bg-eye hover:text-black">{label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="teeth mt-16 w-full" />
        <div className="flex flex-col gap-3 pt-6 text-sm text-[var(--soft)]">
          <p>
            Created by <span className="font-bold text-white">Taksh Mehta</span> & <span className="font-bold text-white">Piyush Singh Bhati</span>
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
            <p>© 2026 {siteConfig.name}. All Rights Reserved.</p>
            <p>Indian Institute of Technology Jodhpur</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
