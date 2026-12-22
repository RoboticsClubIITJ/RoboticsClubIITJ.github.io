'use client';
import { MachineHeader } from '@/components/machines/MachineHeader';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Board } from '@/components/brand/Board';
import { projects, domainColors, type Project } from '@/lib/data';
import { FileText, Video, Users, UserCheck, Filter, X, Cpu } from 'lucide-react';
type FilterType = 'All' | 'Ongoing' | 'Completed';

function StatusBadge({ status }: { status: Project['status'] }) {
  return (
    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase border ${
      status === 'Ongoing'
        ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
        : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
    }`}>
      ● {status}
    </span>
  );
}

// Collage layouts for 1–4 images. 3 images: one large tile on the left, two stacked on the right.
const collageGrid: Record<number, string> = {
  1: 'grid-cols-1 grid-rows-1',
  2: 'grid-cols-2 grid-rows-1',
  3: 'grid-cols-2 grid-rows-2',
  4: 'grid-cols-2 grid-rows-2',
};

// The project's images as a collage, or a circuit board of its own if it has none.
function ProjectThumbnail({ project, imageClassName = '' }: { project: Project; imageClassName?: string }) {
  const images = (project.images ?? []).filter(src => src.trim()).slice(0, 4);
  if (images.length > 0) {
    return (
      <div className={`grid w-full h-full gap-0.5 ${collageGrid[images.length]}`}>
        {images.map((src, i) => (
          <div
            key={src + i}
            className={`relative overflow-hidden bg-white/5 ${images.length === 3 && i === 0 ? 'row-span-2' : ''}`}
          >
            <img
              loading="lazy"
              decoding="async"
              src={src}
              alt={images.length === 1 ? project.title : `${project.title} (image ${i + 1} of ${images.length})`}
              className={`absolute inset-0 w-full h-full object-cover ${imageClassName}`}
            />
          </div>
        ))}
      </div>
    );
  }
  return (
    <Board seed={project.id} className={imageClassName}>
      <Cpu className="w-1/3 h-auto max-w-10" strokeWidth={1.25} aria-hidden="true" />
    </Board>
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
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`project-${project.id}-title`}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-white/10 bg-neutral-950/95 backdrop-blur-xl shadow-2xl shadow-cyan-500/5"
      >
        {/* Zero-height sticky row keeps the close button pinned to the top-right corner while the
            modal scrolls. (.liquid-glass sets position: relative, so it can't be absolute itself.) */}
        <div className="sticky top-0 z-10 h-0 flex justify-end">
          <button
            onClick={onClose}
            aria-label="Close project details"
            autoFocus
            className="mt-4 mr-4 h-11 w-11 shrink-0 flex items-center justify-center rounded-full border border-white/25 bg-black/80 text-white hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative w-full h-56 sm:h-72 overflow-hidden bg-white/5 border-b border-white/8">
          <ProjectThumbnail project={project} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
        </div>

        <div className="p-7">
          {/* Status */}
          <div className="flex items-center gap-3 mb-5">
            <StatusBadge status={project.status} />
          </div>
          {/* Title */}
          <h3 id={`project-${project.id}-title`} className="text-white font-bold text-2xl mb-3 leading-snug">
            {project.title}
          </h3>
          {/* Summary */}
          <p className="text-white/65 text-sm leading-relaxed mb-5">{project.summary}</p>
          {/* Domains */}
          <div className="flex flex-wrap gap-1.5 mb-5">
            {project.domains.map(d => (
              <span key={d} className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${domainColors[d] ?? 'bg-white/5 text-white/65 border-white/10'}`}>
                {d}
              </span>
            ))}
          </div>
          {/* Mentors & Contributors */}
          <div className="flex flex-col gap-2 mb-6 pt-4 border-t border-white/6">
            {project.mentors.length > 0 && (
              <div className="flex items-start gap-2">
                <UserCheck className="w-3.5 h-3.5 text-white/65 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-white/65">Mentors </span>
                  <span className="text-xs text-white/65">{project.mentors.join(', ')}</span>
                </div>
              </div>
            )}
            {project.contributors.length > 0 && (
              <div className="flex items-start gap-2">
                <Users className="w-3.5 h-3.5 text-white/65 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-white/65">Contributors </span>
                  <span className="text-xs text-white/65">{project.contributors.join(', ')}</span>
                </div>
              </div>
            )}
          </div>
          {/* Links */}
          <div className="flex items-center gap-3">
            <a href={project.docsLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 rounded-full liquid-glass text-[11px] font-bold uppercase tracking-wider text-white/65 hover:text-white transition-colors">
              <FileText className="w-3 h-3" /> Tech Docs
            </a>
            {project.demoLink?.trim() && (
              <a href={project.demoLink.trim()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 rounded-full liquid-glass text-[11px] font-bold uppercase tracking-wider text-white/65 hover:text-white transition-colors">
                <Video className="w-3 h-3" /> Demo Video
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
  const [opened, setOpened] = useState(false);
  const orderedProjects = [...projects].sort((a, b) => b.id - a.id);
  const filtered = filter === 'All' ? orderedProjects : orderedProjects.filter(p => p.status === filter);
  const filters: FilterType[] = ['All', 'Ongoing', 'Completed'];
  return (
    <div className="relative z-[2] pb-24">
      <MachineHeader machine="drone" eyebrow="PROJECT ARCHIVE" title="Club Projects">
        <p>Browse our completed and ongoing projects.</p>
      </MachineHeader>
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        {/* Filter tabs */}
        <div className="flex items-center gap-2 mb-12">
          <Filter aria-hidden="true" className="hidden sm:block w-4 h-4 text-white/65" />
          <div className="flex items-center gap-1 min-[360px]:gap-2">
            {filters.map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className={`min-h-11 whitespace-nowrap px-2.5 min-[360px]:px-3 sm:px-5 rounded-full text-xs font-bold sm:tracking-wider uppercase transition-all duration-200 ${
                  filter === f
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                    : 'liquid-glass text-white/65 hover:text-white'
                }`}
              >
                {f}
                <span className="ml-1 text-[11px] sm:ml-1.5 opacity-75">
                  ({f === 'All' ? projects.length : projects.filter(p => p.status === f).length})
                </span>
              </button>
            ))}
          </div>
        </div>
        {/* Projects grid */}
        <AnimatePresence mode="wait">
          {filtered.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-24"
            >
              <p className="text-white/65 text-lg">No projects found for this filter.</p>
            </motion.div>
          ) : (
            <motion.div
              key={filter}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filtered.map((project, i) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <button
                    type="button"
                    onClick={() => { setOpened(true); setSelected(project); }}
                    aria-haspopup="dialog"
                    className="wired group flex flex-col w-full h-full text-left rounded-2xl border border-white/10 bg-black/45 backdrop-blur-sm transition-transform duration-300 hover:-translate-y-1 cursor-pointer focus-visible:outline-none focus-visible:border-cyan-500/50"
                  >
                    <div className="relative w-full h-44 overflow-hidden rounded-t-2xl bg-white/5 border-b border-white/10">
                      <ProjectThumbnail project={project} imageClassName="group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                    </div>
                    <div className="flex flex-col flex-grow p-5">
                      <h3 className="text-white font-bold text-base leading-snug line-clamp-3 group-hover:text-cyan-400 transition-colors duration-200">
                        {project.title}
                      </h3>
                      <span className="mt-auto pt-4 text-xs font-bold text-cyan-400 uppercase tracking-wider group-hover:translate-x-1 transition-transform duration-300">
                        View details →
                      </span>
                    </div>
                  </button>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {/* On the body, so it opens above the menu bar */}
      {opened && createPortal(
        <AnimatePresence>
          {selected && <ProjectModal key={selected.id} project={selected} onClose={() => setSelected(null)} />}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}
