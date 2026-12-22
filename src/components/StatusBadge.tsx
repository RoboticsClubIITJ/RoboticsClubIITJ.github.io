import type { Project } from '@/lib/data';

/** Yellow is the logo's "eyes open" colour, so only work that is still running gets it. */
export function StatusBadge({ status }: { status: Project['status'] }) {
  return (
    <span className={`chip w-fit ${status === 'Ongoing' ? 'border-black bg-eye text-black' : ''}`}>
      <span className="size-2 rounded-full bg-current" aria-hidden="true" /> {status}
    </span>
  );
}
