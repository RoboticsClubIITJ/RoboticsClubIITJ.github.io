'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { along, routeBoard, type Trace } from '@/lib/circuit';
import { reducedMotion } from '@/lib/pointer';

const STEP = 26; // px between traces
const DRIFT = 0.85; // the board scrolls a little slower than the page
const LAMP = 280; // px
const TAIL = 90; // px of lit copper behind each spark
const WAVE = 900; // px/s a click spreads at

type Spark = { trace: Trace; tile: number; at: number; speed: number; back: boolean };
type Wave = { x: number; y: number; r: number; fired: Set<string> };

/**
 * The live layer over the circuit video: real routed traces that carry current. Traces near the
 * cursor light up, scrolling pushes current through the board, and a click sends it outward from
 * the point you pressed. With reduced motion the board is drawn once and holds still.
 */
export function LiveCircuit() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const waves = useRef<Wave[]>([]);

  useEffect(() => { waves.current = []; }, [pathname]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const still = reducedMotion();
    let w = 0, h = 0, tileH = 0, dpr = 1;
    let traces: Trace[] = [];
    let copper = new Path2D();
    let vias = new Path2D();
    let sparks: Spark[] = [];
    let raf = 0, last = 0, scrollY = window.scrollY, due = 0;
    const lamp = { x: 0, y: 0, tx: 0, ty: 0, on: 0, want: 0 };

    const build = () => {
      const nw = document.documentElement.clientWidth;
      const nh = window.innerHeight;
      const sameBoard = nw === w;
      w = nw; h = nh;
      dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.5 : 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (!sameBoard) {
        const cols = Math.ceil(w / STEP);
        const rows = 44;
        tileH = (rows + 1) * STEP;
        traces = routeBoard({ cols, rows, step: STEP, seed: 2026, count: Math.round((cols * rows) / 17) });
        copper = new Path2D();
        vias = new Path2D();
        for (const { pts } of traces) {
          pts.forEach(([x, y], i) => (i ? copper.lineTo(x, y) : copper.moveTo(x, y)));
          for (const [x, y] of [pts[0], pts[pts.length - 1]]) {
            vias.moveTo(x + 3.5, y);
            vias.arc(x, y, 3.5, 0, Math.PI * 2);
          }
        }
        sparks = [];
      }
      if (still) draw();
    };

    const offset = () => scrollY * DRIFT;
    const tiles = () => {
      const first = Math.floor(offset() / tileH);
      return offset() - first * tileH + h > tileH ? [first, first + 1] : [first];
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      for (const tile of tiles()) {
        const y0 = tile * tileH - offset();
        ctx.save();
        ctx.translate(0, y0);
        ctx.lineWidth = 1.25;
        ctx.strokeStyle = 'rgba(150,196,218,0.085)';
        ctx.stroke(copper);
        ctx.strokeStyle = 'rgba(150,196,218,0.16)';
        ctx.stroke(vias);
        if (lamp.on > 0.01) {
          const g = ctx.createRadialGradient(lamp.x, lamp.y - y0, 0, lamp.x, lamp.y - y0, LAMP);
          g.addColorStop(0, `rgba(170,214,236,${0.6 * lamp.on})`);
          g.addColorStop(1, 'rgba(170,214,236,0)');
          ctx.strokeStyle = g;
          ctx.stroke(copper);
          ctx.stroke(vias);
        }
        ctx.restore();
      }
      for (const s of sparks) {
        const y0 = s.tile * tileH - offset();
        const pos = (d: number) => along(s.trace, s.back ? s.trace.len - d : d);
        ctx.lineWidth = 1.75;
        for (let i = 0; i < 9; i++) {
          const a = Math.max(0, s.at - (i * TAIL) / 9);
          const b = Math.max(0, s.at - ((i + 1) * TAIL) / 9);
          if (a > s.trace.len && b > s.trace.len) continue;
          const p = pos(Math.min(a, s.trace.len));
          const q = pos(Math.min(b, s.trace.len));
          ctx.strokeStyle = `rgba(70,178,240,${0.95 * (1 - i / 9)})`;
          ctx.beginPath();
          ctx.moveTo(p[0], p[1] + y0);
          ctx.lineTo(q[0], q[1] + y0);
          ctx.stroke();
        }
        if (s.at <= s.trace.len) {
          const [x, y] = pos(s.at);
          ctx.fillStyle = '#ffe96a';
          ctx.beginPath();
          ctx.arc(x, y + y0, 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const fire = (trace: Trace, tile: number, back: boolean, speed = 320) => {
      if (sparks.length < 70) sparks.push({ trace, tile, at: 0, speed, back });
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      const y = window.scrollY;
      const moved = y - scrollY;
      scrollY = y;

      // Current: a trickle when idle, more the faster you scroll, always flowing the way you go.
      due += dt * (w < 768 ? 0.9 : 1.8) + Math.min(5, Math.abs(moved) / 28);
      for (; due >= 1 && traces.length; due--) {
        const trace = traces[Math.floor(Math.random() * traces.length)];
        const visible = tiles();
        const down = trace.pts[trace.pts.length - 1][1] > trace.pts[0][1];
        fire(trace, visible[Math.floor(Math.random() * visible.length)], moved ? down !== moved > 0 : Math.random() < 0.5);
      }
      for (const wave of waves.current) {
        wave.r += WAVE * dt;
        for (const tile of tiles()) {
          const y0 = tile * tileH;
          traces.forEach((trace, i) => {
            const id = `${tile}:${i}`;
            if (wave.fired.has(id)) return;
            const [a, b] = [trace.pts[0], trace.pts[trace.pts.length - 1]].map(([px, py]) => Math.hypot(px - wave.x, py + y0 - wave.y));
            if (Math.min(a, b) < wave.r) {
              wave.fired.add(id);
              if (Math.min(a, b) > wave.r - 80) fire(trace, tile, b < a, 520);
            }
          });
        }
      }
      waves.current = waves.current.filter((wave) => wave.r < 720);
      sparks.forEach((s) => (s.at += s.speed * dt));
      sparks = sparks.filter((s) => s.at < s.trace.len + TAIL);

      const ease = Math.min(1, dt * 10);
      lamp.x += (lamp.tx - lamp.x) * ease;
      lamp.y += (lamp.ty - lamp.y) * ease;
      lamp.on += (lamp.want - lamp.on) * ease;
      draw();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (!lamp.want) { lamp.x = e.clientX; lamp.y = e.clientY; }
      lamp.tx = e.clientX;
      lamp.ty = e.clientY;
      lamp.want = 1;
    };
    const onLeave = () => { lamp.want = 0; };
    const onDown = (e: PointerEvent) => waves.current.push({ x: e.clientX, y: e.clientY + offset(), r: 0, fired: new Set() });
    const onStillScroll = () => { scrollY = window.scrollY; draw(); };

    build();
    window.addEventListener('resize', build);
    if (still) window.addEventListener('scroll', onStillScroll, { passive: true });
    else {
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerdown', onDown, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      raf = requestAnimationFrame(frame);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', build);
      window.removeEventListener('scroll', onStillScroll);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] h-full w-full" />;
}
