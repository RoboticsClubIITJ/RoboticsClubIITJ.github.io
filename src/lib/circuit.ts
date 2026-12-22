/** Routes printed-circuit traces on a grid: straight and 45° runs that never cross, ending in vias. */
export type Trace = { pts: [number, number][]; len: number };

/** Small seeded random generator, so a given seed always draws the same board. */
export function seeded(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

type Start = { x: number; y: number; dir: number };
type Options = { cols: number; rows: number; step: number; seed: number; starts?: Start[]; count: number; blocked?: (x: number, y: number) => boolean };

export function routeBoard({ cols, rows, step, seed, starts = [], count, blocked }: Options): Trace[] {
  const random = seeded(seed);
  const used = new Set<number>();
  const id = (x: number, y: number) => y * (cols + 1) + x;
  const free = (x: number, y: number) => x >= 0 && y >= 0 && x <= cols && y <= rows && !used.has(id(x, y)) && !blocked?.(x, y);
  const traces: Trace[] = [];

  for (let n = 0; n < count; n++) {
    const from = starts[n];
    let x = from?.x ?? Math.floor(random() * cols);
    let y = from?.y ?? Math.floor(random() * rows);
    let dir = from?.dir ?? Math.floor(random() * 4) * 2;
    if (!from && !free(x, y)) continue;
    const cells = [[x, y]];
    used.add(id(x, y));
    const runs = 3 + Math.floor(random() * 4);
    for (let r = 0; r < runs; r++) {
      // Straight runs are long, diagonals short, as on a real board.
      const length = dir % 2 ? 1 + Math.floor(random() * 3) : 2 + Math.floor(random() * 6);
      for (let i = 0; i < length; i++) {
        const [dx, dy] = DIRS[dir];
        // A diagonal may not slip between two cells of another trace.
        const crosses = dir % 2 === 1 && used.has(id(x + dx, y)) && used.has(id(x, y + dy));
        if (!free(x + dx, y + dy) || crosses) break;
        x += dx;
        y += dy;
        used.add(id(x, y));
        cells.push([x, y]);
      }
      dir = (dir + (random() < 0.5 ? 1 : 7)) % 8;
    }
    if (cells.length < 4) continue;
    // Keep only the corners.
    const pts = cells.filter((c, i) => {
      const a = cells[i - 1];
      const b = cells[i + 1];
      return !a || !b || b[0] - c[0] !== c[0] - a[0] || b[1] - c[1] !== c[1] - a[1];
    }).map(([cx, cy]) => [cx * step, cy * step] as [number, number]);
    const len = pts.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
    traces.push({ pts, len });
  }
  return traces;
}

/** Point at distance `d` along a trace. */
export function along({ pts }: Trace, d: number): [number, number] {
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const l = Math.hypot(bx - ax, by - ay);
    if (d <= l) return [ax + ((bx - ax) * d) / l, ay + ((by - ay) * d) / l];
    d -= l;
  }
  return pts[pts.length - 1];
}
