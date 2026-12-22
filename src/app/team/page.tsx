'use client';
import { useState } from 'react';
import { coordinators, coreTeam, mentors, facultyAdvisor, TeamMember } from '@/lib/data';
import { ArrowRight, Mail } from 'lucide-react';
import { RobotHead } from '@/components/brand/Logo';
import { GithubIcon, LinkedinIcon } from '@/components/brand/SocialIcons';
import { PageHeader, Reveal, Section, SectionHeading, SlabButton } from '@/components/brand/ui';

function getInitials(name?: string) {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const MemberCard = ({ member }: { member: TeamMember }) => {
  const [imgError, setImgError] = useState(false);
  const hasPhoto = Boolean(member.image) && !imgError;
  const initials = getInitials(member.name);
  const handles = [
    member.email && { label: 'Email', aria: `Email ${member.name}`, href: `mailto:${member.email}`, icon: <Mail className="size-4" aria-hidden="true" /> },
    member.linkedin && { label: 'LinkedIn', aria: `${member.name} on LinkedIn`, href: member.linkedin, icon: <LinkedinIcon /> },
    member.github && { label: 'GitHub', aria: `${member.name} on GitHub`, href: member.github, icon: <GithubIcon /> },
  ].filter(h => !!h);

  return (
    <article className="team-card slab group overflow-hidden">
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b-2 border-[var(--slab-ink)] bg-black">
        {hasPhoto ? (
          <img
            src={member.image}
            alt={member.name || 'Team Member'}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-top transition-[filter] duration-300 [@media(hover:hover)]:grayscale [@media(hover:hover)]:group-hover:grayscale-0 [@media(hover:hover)]:group-focus-within:grayscale-0"
          />
        ) : (
          // No photo yet: the logo's robot stands in, and watches the cursor.
          <div className="flex h-full w-full items-center justify-center gap-5 text-white">
            <RobotHead className="h-[52%]" />
            {initials && <span className="heavy text-4xl" aria-hidden="true">{initials}</span>}
          </div>
        )}
      </div>

      {/* Resting view: name and role only; hover or focus reveals the links */}
      <div className="p-6">
        <h3 className="text-xl font-bold leading-tight">{member.name || <span className="italic">Name TBD</span>}</h3>
        <p className="mt-1.5 text-[var(--slab-soft)]">{member.role}</p>
        {handles.length > 0 && (
          <div className="team-card-handles">
            <div className="overflow-hidden">
              <div className="flex flex-wrap items-center gap-2 px-1 pb-1 pt-5">
                {handles.map(h => (
                  <a
                    key={h.label}
                    href={h.href}
                    aria-label={h.aria}
                    {...(h.href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
                    className="chip rounded-l-lg rounded-r-none"
                  >
                    {h.icon} {h.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </article>
  );
};

const MemberGrid = ({ members }: { members: TeamMember[] }) => (
  <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {members.map((member, i) => (
      <Reveal key={member.id} index={i % 3}><MemberCard member={member} /></Reveal>
    ))}
  </div>
);

export default function TeamPage() {
  return (
    <>
      <PageHeader ground="eye" eyebrow="TEAM DIRECTORY" title={<>Meet the <b>Team</b></>} part="crew" gear={{ teeth: 8, at: 'left' }}>
        <p>
          The student coordinators, core technical team, and project mentors directing the club&apos;s research, engineering, and outreach.
        </p>
      </PageHeader>

      <Section ground="paper" gear={{ teeth: 12, at: 'right' }}>
        <SectionHeading>Club <b>Coordinators</b></SectionHeading>
        <MemberGrid members={coordinators} />
      </Section>

      <Section ground="ink" gear={{ teeth: 8, at: 'left' }}>
        <SectionHeading>Core <b>Team</b></SectionHeading>
        <MemberGrid members={coreTeam} />
      </Section>

      <Section ground="visor" gear={{ teeth: 12, at: 'right' }}>
        <SectionHeading><b>Mentors</b></SectionHeading>
        <MemberGrid members={mentors} />
      </Section>

      <Section ground="paper" gear={{ teeth: 8, at: 'left' }}>
        <SectionHeading eyebrow="FACULTY ADVISOR">Faculty <b>Advisor</b></SectionHeading>
        <Reveal>
          <div className="slab flex max-w-xl flex-wrap items-center gap-6 p-8">
            <div className="heavy grid size-20 place-items-center rounded-full bg-white text-2xl text-black">BK</div>
            <div>
              <h3 className="text-xl font-bold">{facultyAdvisor.name}</h3>
              <p className="mt-1">{facultyAdvisor.department}</p>
              <p className="mt-1 text-[var(--slab-soft)]">{facultyAdvisor.institution}</p>
            </div>
          </div>
        </Reveal>

        {/* Notice about incomplete data */}
        <p className="mb-10 mt-14 max-w-xl rounded-l-[16px] bg-eye p-5 text-black">
          ⚠️ Some team member data is being updated. Additional members and links will be added soon.
        </p>
        <SlabButton href="/contact" icon={<ArrowRight className="size-5" />}>Get in Touch</SlabButton>
      </Section>
    </>
  );
}
