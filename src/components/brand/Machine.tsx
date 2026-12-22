'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { GEAR, gearPath, gearRadii } from '@/lib/logo';
import { machine, moveEyes, reducedMotion, runTicks } from '@/lib/machine';

/**
 * The living background: a gear train cut from the logo's gear.
 *
 * It follows the logo's own rule. A gear has no colour of its own; it is black where it crosses
 * white and white where it crosses black. Each section marked `data-ground` is painted as a separate
 * clipped band, so a gear is re-cut live as a section edge scrolls through it.
 */
type Ground = 'paper' | 'ink' | 'visor' | 'eye';
// loud: full contrast, only where there is no text. quiet: may sit behind text. stamp: click mark.
const TONES: Record<Ground, { loud: string; quiet: string; stamp: string }> = {
  paper: { loud: '#000000', quiet: '#f1f1f1', stamp: '#ffe600' },
  ink: { loud: '#ffffff', quiet: '#191919', stamp: '#0089d5' },
  visor: { loud: '#000000', quiet: '#0a94df', stamp: '#ffe600' },
  eye: { loud: '#000000', quiet: '#f6da00', stamp: '#ffffff' },
};

type Gear = { x: number; y: number; scale: number; teeth: number; dir: 1 | -1; phase: number; tone: 'loud' | 'quiet' };
type Band = { ground: Ground; top: number; bottom: number };
type Anchor = { x: number; y: number; size: number; teeth: number; dir: 1 | -1 };
type Stamp = { x: number; pageY: number; born: number };

const TAU = Math.PI * 2;
const STAMP_MS = 1100;
const IDLE = 14; // px/s

const paths = new Map<number, Path2D>();
function gearShape(teeth: number) {
  let p = paths.get(teeth);
  if (!p) {
    p = new Path2D(gearPath(teeth));
    p.closePath();
    const { hub } = gearRadii(teeth);
    p.moveTo(hub, 0);
    p.arc(0, 0, hub, 0, TAU);
    paths.set(teeth, p);
  }
  return p;
}

/** Phase that makes gear b's tooth gap meet gear a's tooth where they touch. */
function mesh(a: Gear, b: Gear) {
  const at = Math.atan2(b.y - a.y, b.x - a.x);
  return at + Math.PI + Math.PI / b.teeth - ((a.phase - at) * a.teeth) / b.teeth;
}

/** Gears stacked down the right edge of the window, each meshing with the next. */
function edgeTrain(w: number, h: number): Gear[] {
  const scale = w < 768 ? 1 : w < 1280 ? 1.35 : 1.7;
  // Stay inside the page margin so the train never runs under a column of text.
  const peek = w < 768 ? 13 : Math.max(20, Math.min(120, (w - 1280) / 2 - 12));
  const train: Gear[] = [];
  const order = [14, 24, 10, 18];
  let y = h * 0.16;
  for (let i = 0; y < h * 1.1 && i < 24; i++) {
    const teeth = order[i % order.length];
    const r = gearRadii(teeth);
    const x = w - peek * (i % 2 ? 0.7 : 1) + r.tip * scale;
    const prev = train[i - 1];
    if (prev) {
      const d = (gearRadii(prev.teeth).pitch + r.pitch) * scale;
      y = prev.y + Math.sqrt(Math.max(0, d * d - (x - prev.x) ** 2));
    }
    const gear: Gear = { x, y, scale, teeth, dir: i % 2 ? -1 : 1, phase: 0, tone: 'loud' };
    if (prev) gear.phase = mesh(prev, gear);
    train.push(gear);
  }
  return train;
}

export function Machine() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const measureRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const still = reducedMotion();
    let w = 0, h = 0, dpr = 1, raf = 0, last = 0;
    let scrollY = window.scrollY;
    let pageH = 1;
    let train: Gear[] = [];
    let bands: Band[] = [];
    let anchors: Anchor[] = [];
    let stamps: Stamp[] = [];

    const measure = () => {
      const nw = document.documentElement.clientWidth;
      const nh = window.innerHeight;
      const nd = Math.min(window.devicePixelRatio || 1, nw < 768 ? 1.5 : 2);
      if (nw !== w || nh !== h || nd !== dpr) {
        w = nw; h = nh; dpr = nd;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        train = edgeTrain(w, h);
      }
      const y0 = window.scrollY;
      pageH = Math.max(1, document.documentElement.scrollHeight - h);
      bands = [...document.querySelectorAll<HTMLElement>('[data-ground]')].map((el) => {
        const r = el.getBoundingClientRect();
        return { ground: el.dataset.ground as Ground, top: r.top + y0, bottom: r.bottom + y0 };
      });
      anchors = [...document.querySelectorAll<HTMLElement>('[data-gear]')].map((el, i) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + y0 + r.height / 2, size: r.width / 2, teeth: Number(el.dataset.gear), dir: i % 2 ? -1 : 1 };
      });
      if (still) draw(0);
    };
    measureRef.current = measure;

    /** The big quiet pair drifts across the page as you read down it. */
    const giants = (): Gear[] => {
      const p = Math.min(1, scrollY / pageH);
      const scale = (Math.min(w, h * 1.5) * 0.44) / gearRadii(36).tip;
      const a: Gear = { x: w * (0.86 - 0.72 * p), y: h * (0.62 - 0.12 * Math.sin(p * Math.PI)), scale, teeth: 36, dir: 1, phase: 0, tone: 'quiet' };
      const angle = Math.PI * (1.22 + 0.55 * p);
      const d = (gearRadii(36).pitch + gearRadii(16).pitch) * scale;
      const b: Gear = { x: a.x + d * Math.cos(angle), y: a.y + d * Math.sin(angle), scale, teeth: 16, dir: -1, phase: 0, tone: 'quiet' };
      b.phase = mesh(a, b);
      return [a, b];
    };

    const paint = (g: Gear, fill: string, turn?: number) => {
      const angle = turn ?? g.phase + (g.dir * machine.travel) / (gearRadii(g.teeth).pitch * g.scale);
      const c = Math.cos(angle) * g.scale * dpr;
      const s = Math.sin(angle) * g.scale * dpr;
      ctx.setTransform(c, s, -s, c, g.x * dpr, g.y * dpr);
      ctx.fillStyle = fill;
      ctx.fill(gearShape(g.teeth), 'evenodd');
    };

    const draw = (now: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const quiet = giants();
      const loud = train.concat(
        anchors
          .filter((a) => a.size > 0 && Math.abs(a.y - scrollY - h / 2) < h / 2 + a.size)
          .map((a) => ({ x: a.x, y: a.y - scrollY, scale: a.size / gearRadii(a.teeth).tip, teeth: a.teeth, dir: a.dir, phase: 0, tone: 'loud' as const })),
      );
      for (const band of bands) {
        const top = Math.max(0, band.top - scrollY);
        const bottom = Math.min(h, band.bottom - scrollY);
        if (bottom <= top) continue;
        const tone = TONES[band.ground];
        const hits = (g: Gear) => {
          const r = gearRadii(g.teeth).tip * g.scale;
          return g.y + r > top && g.y - r < bottom;
        };
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.beginPath();
        ctx.rect(0, top, w, bottom - top);
        ctx.clip();
        quiet.filter(hits).forEach((g) => paint(g, tone.quiet));
        for (const s of stamps) {
          const t = (now - s.born) / STAMP_MS;
          const size = t < 0.25 ? 1 - (1 - t / 0.25) ** 3 : 1 - Math.max(0, (t - 0.6) / 0.4) ** 2;
          const g: Gear = { x: s.x, y: s.pageY - scrollY, scale: Math.max(0.001, size * 2.3), teeth: GEAR.teeth, dir: 1, phase: 0, tone: 'loud' };
          paint(g, tone.stamp, t * Math.PI * 0.75);
        }
        loud.filter(hits).forEach((g) => paint(g, tone.loud));
        ctx.restore();
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      const y = window.scrollY;
      const moved = y - scrollY;
      scrollY = y;
      if (moved) {
        machine.scrolled += moved;
        machine.travel += moved * 0.6;
        machine.aim = true;
      }
      machine.spin *= Math.exp(-dt * 2.4);
      machine.travel += (IDLE + machine.spin) * dt;
      stamps = stamps.filter((s) => now - s.born < STAMP_MS);
      draw(now);
      moveEyes(now);
      runTicks(dt);
      raf = requestAnimationFrame(frame);
    };

    const onScrollStill = () => {
      scrollY = window.scrollY;
      draw(0);
    };
    let px = 0, py = 0;
    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - px, dy = e.clientY - py;
      px = e.clientX; py = e.clientY;
      machine.pointer = { x: px, y: py };
      machine.aim = true;
      if (Math.abs(dx) + Math.abs(dy) > 200) return; // re-entered the window
      // Brushing past a gear's rim turns it, and with it the whole train.
      const near = [...train, ...anchors.map((a) => ({ ...a, y: a.y - scrollY, scale: a.size / gearRadii(a.teeth).tip }))];
      for (const g of near) {
        const r = gearRadii(g.teeth).tip * g.scale;
        const rx = px - g.x, ry = py - g.y;
        const d = Math.hypot(rx, ry);
        if (d < r * 1.25 && d > r * 0.3) {
          machine.spin += ((g.dir * (rx * dy - ry * dx)) / d) * 3;
          machine.spin = Math.max(-900, Math.min(900, machine.spin));
          break;
        }
      }
    };
    const onDown = (e: PointerEvent) => {
      machine.pointer = { x: e.clientX, y: e.clientY };
      machine.aim = true;
      machine.clickedAt = performance.now();
      machine.spin = Math.max(-900, Math.min(900, machine.spin + (e.clientX > w / 2 ? 520 : -520)));
      stamps.push({ x: e.clientX, pageY: e.clientY + window.scrollY, born: performance.now() });
    };

    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener('resize', measure);
    measure();
    if (still) {
      window.addEventListener('scroll', onScrollStill, { passive: true });
    } else {
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerdown', onDown, { passive: true });
      raf = requestAnimationFrame(frame);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', onScrollStill);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
    };
  }, []);

  useEffect(() => measureRef.current(), [pathname]);

  return <canvas ref={canvasRef} aria-hidden="true" className="fixed inset-0 z-[1] h-full w-full pointer-events-none" />;
}
