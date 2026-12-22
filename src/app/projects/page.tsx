'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { projects, type Project } from '@/lib/data';
import { ArrowRight, FileText, Filter, UserCheck, Users, Video, X } from 'lucide-react';
import { LogoPart } from '@/components/brand/Logo';
import { GearShape, Joint, PageHeader, Section } from '@/components/brand/ui';
import { StatusBadge } from '@/components/StatusBadge';
import { cn } from '@/lib/utils';

type FilterType = 'All' | 'Ongoing' | 'Completed';

// Collage layouts for 1–4 images. 3 images: one large tile on the left, two stacked on the right.
const collageGrid: Record<number, string> = {
  1: 'grid-cols-1 grid-rows-1',
  2: 'grid-cols-2 grid-rows-1',
  3: 'grid-cols-2 grid-rows-2',
  4: 'grid-cols-2 grid-rows-2',
};

// The project's images as a collage, or the logo's gear and "t" if it has none.
function ProjectThumbnail({ project }: { project: Project }) {
  const images = (project.images ?? []).filter(src => src.trim()).slice(0, 4);
  if (images.length > 0) {
    return (
      <div className={`grid h-full w-full gap-0.5 bg-black ${collageGrid[images.length]}`}>
        {images.map((src, i) => (
          <div key={src + i} className={`relative overflow-hidden bg-white ${images.length === 3 && i === 0 ? 'row-span-2' : ''}`}>
            <img
              src={src}
              alt={images.length === 1 ? project.title : `${project.title} (image ${i + 1} of ${images.length})`}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="grid h-full w-full place-items-center overflow-hidden bg-black [--ground:#000] [--ink:#fff]">
      <LogoPart part="joint" className="h-[70%]" />
    </div>
  );
}

function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 text-black [--focus:#0089d5] sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="absolute inset-0 bg-black/85" onClick={onClose} aria-hidden="true" />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`project-${project.id}-title`}
        initial={{ y: 40 }}
        animate={{ y: 0 }}
        exit={{ y: 24 }}
        transition={{ duration: 0.3, ease: [0.2, 0.9, 0.3, 1] }}
        className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-l-[32px] bg-white"
      >
        {/* Zero-height sticky row keeps the close button pinned to the top-right corner while the modal scrolls. */}
        <div className="sticky top-0 z-10 flex h-0 justify-end">
          <button onClick={onClose} aria-label="Close project details" autoFocus className="group relative m-3 grid size-14 shrink-0 place-items-center rounded-full">
            <GearShape className="absolute inset-0 size-full text-white transition-transform duration-500 group-hover:rotate-[135deg]" />
            <span className="relative grid size-9 place-items-center rounded-full bg-black text-white transition-colors group-hover:bg-eye group-hover:text-black">
              <X className="size-4" />
            </span>
          </button>
        </div>

        <div className="relative h-56 w-full overflow-hidden border-b-2 border-black sm:h-72">
          <ProjectThumbnail project={project} />
        </div>

        <div className="p-7 sm:p-9">
          <StatusBadge status={project.status} />
          <h2 id={`project-${project.id}-title`} className="mb-4 mt-5 text-2xl font-bold leading-snug">{project.title}</h2>
          <p className="mb-6 leading-relaxed text-[#3d3d3d]">{project.summary}</p>
          <div className="mb-6 flex flex-wrap gap-1.5">
            {project.domains.map(d => <span key={d} className="chip">{d}</span>)}
          </div>
          {/* Mentors & Contributors */}
          <div className="mb-7 flex flex-col gap-3 border-t-2 border-black pt-5">
            {([['Mentors', project.mentors, UserCheck], ['Contributors', project.contributors, Users]] as const).map(([label, names, Icon]) =>
              names.length > 0 && (
                <div key={label} className="flex items-start gap-2.5">
                  <Icon className="mt-1 size-4 shrink-0" aria-hidden="true" />
                  <p><b>{label}</b> <span className="text-[#3d3d3d]">{names.join(', ')}</span></p>
                </div>
              )
            )}
          </div>
          {/* Links */}
          <div className="flex flex-wrap items-center gap-2">
            <a href={project.docsLink} target="_blank" rel="noopener noreferrer" className="chip rounded-l-lg rounded-r-none">
              <FileText className="size-4" /> Tech Docs
            </a>
            {project.demoLink?.trim() && (
              <a href={project.demoLink.trim()} target="_blank" rel="noopener noreferrer" className="chip rounded-l-lg rounded-r-none">
                <Video className="size-4" /> Demo Video
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function ProjectsPage() {
  const [filter, setFilter] = useState<FilterType>('All');
  const [selected, setSelected] = useState<Project | null>(null);
  const orderedProjects = [...projects].sort((a, b) => b.id - a.id);
  const filtered = filter === 'All' ? orderedProjects : orderedProjects.filter(p => p.status === filter);
  const filters: FilterType[] = ['All', 'Ongoing', 'Completed'];
  return (
    <MotionConfig reducedMotion="user">
      <PageHeader ground="visor" eyebrow="PROJECT ARCHIVE" title={<>Club <b>Projects</b></>} part="joint" gear={{ teeth: 12, at: 'left' }}>
        <p>Browse our completed and ongoing projects.</p>
      </PageHeader>

      <Section ground="paper" gear={{ teeth: 8, at: 'right' }}>
        {/* Filter tabs */}
        <div className="mb-12 flex flex-wrap items-center gap-3">
          <Filter className="hidden size-5 sm:block" aria-hidden="true" />
          <div className="flex">
            {filters.map((f, i) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className={cn(
                  'relative min-h-12 whitespace-nowrap border-2 border-black px-2.5 text-sm font-bold sm:px-5 sm:text-base transition-colors focus-visible:z-10',
                  i === 0 ? 'rounded-l-[16px] rounded-r-none' : '-ml-0.5 rounded-none',
                  filter === f ? 'bg-visor text-black' : 'bg-white hover:bg-eye',
                )}
              >
                {f} <span className="font-normal">({f === 'All' ? projects.length : projects.filter(p => p.status === f).length})</span>
              </button>
            ))}
          </div>
        </div>
        {/* Projects grid */}
        <AnimatePresence mode="wait">
          {filtered.length === 0 ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center gap-6 py-16 text-center">
              <LogoPart part="visor" className="h-32" />
              <p className="text-lg">No projects found for this filter.</p>
            </motion.div>
          ) : (
            <motion.div
              key={filter}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filtered.map(project => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => setSelected(project)}
                  aria-haspopup="dialog"
                  className="slab flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-l-[28px] rounded-r-none text-left"
                >
                  <div className="h-48 w-full shrink-0 overflow-hidden border-b-2 border-white">
                    <ProjectThumbnail project={project} />
                  </div>
                  <div className="flex flex-grow flex-col p-6 pb-8">
                    <h2 className="line-clamp-3 text-lg font-bold leading-snug">{project.title}</h2>
                    <span className="mt-auto pr-16 pt-8 font-bold">View details</span>
                  </div>
                  <Joint size={104} className="-bottom-5 -right-5"><ArrowRight className="size-6" /></Joint>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </Section>
      <AnimatePresence>
        {selected && <ProjectModal key={selected.id} project={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
