/**
 * One drive shaft for the whole site. Scrolling, clicking and brushing past a gear all add travel to
 * it; every gear and every robot eye reads from it. <Machine> runs the loop.
 */
type Tick = (dt: number) => void;

export const machine = {
  /** Distance the pitch line has moved, in CSS px. All meshed gears share it. */
  travel: 0,
  /** Extra speed from clicks and cursor nudges, px/s. Decays on its own. */
  spin: 0,
  /** Distance scrolled in total. The logo's gear steps one tooth at a time from this. */
  scrolled: 0,
  pointer: null as { x: number; y: number } | null,
  /** performance.now() of the last click, used for the blink. */
  clickedAt: -Infinity,
  /** Set when the pointer or page moved, so robots re-aim. */
  aim: true,
};

const ticks = new Set<Tick>();
export function onTick(fn: Tick) {
  ticks.add(fn);
  return () => void ticks.delete(fn);
}
export function runTicks(dt: number) {
  ticks.forEach((fn) => fn(dt));
}

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── Robot eyes ── */
type Eye = { el: SVGGElement; x: number; y: number };
const eyes = new Set<Eye>();
const REACH = 1.5; // how far the eyes slide inside the visor, in logo units

export function registerEyes(el: SVGGElement) {
  const eye: Eye = { el, x: 0, y: 0 };
  eyes.add(eye);
  machine.aim = true;
  return () => void eyes.delete(eye);
}

const targets = new Map<Eye, [number, number]>();
export function moveEyes(now: number) {
  if (machine.aim && machine.pointer) {
    const p = machine.pointer;
    // Read every position first, write afterwards, so the browser lays out once.
    eyes.forEach((eye) => {
      const r = (eye.el.ownerSVGElement ?? eye.el).getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const dx = p.x - (r.left + r.width / 2);
      const dy = p.y - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const pull = Math.min(1, d / 160) * REACH;
      targets.set(eye, [(dx / d) * pull, (dy / d) * pull * 0.8]);
    });
    machine.aim = false;
  }
  const since = now - machine.clickedAt;
  const lid = since < 240 ? Math.max(0.08, Math.abs(since - 120) / 120) : 1;
  eyes.forEach((eye) => {
    const [tx, ty] = targets.get(eye) ?? [0, 0];
    eye.x += (tx - eye.x) * 0.16;
    eye.y += (ty - eye.y) * 0.16;
    const next = `translate(${eye.x.toFixed(2)}px, ${eye.y.toFixed(2)}px) scaleY(${lid.toFixed(2)})`;
    if (eye.el.style.transform !== next) eye.el.style.transform = next;
  });
}
