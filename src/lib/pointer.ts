type Watcher = (x: number, y: number) => void;
const watchers = new Set<Watcher>();
let queued = 0;
let x = 0;
let y = 0;

function onMove(e: PointerEvent) {
  x = e.clientX;
  y = e.clientY;
  queued ||= requestAnimationFrame(() => {
    queued = 0;
    watchers.forEach((fn) => fn(x, y));
  });
}

/** Calls `fn` with the cursor position, at most once per frame, and never under reduced motion. Returns the unsubscribe function. */
export function watchPointer(fn: Watcher) {
  if (reducedMotion()) return () => {};
  if (!watchers.size) window.addEventListener('pointermove', onMove, { passive: true });
  watchers.add(fn);
  return () => {
    watchers.delete(fn);
    if (!watchers.size) window.removeEventListener('pointermove', onMove);
  };
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
