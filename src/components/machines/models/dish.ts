import * as THREE from 'three';
import {
  QUARTER, add, amber, around, ball, block, blue, bolts, box, cable, carbon, clamp, ease, facing, flange, gloss, group, hoop, link, live, part, ring, rod, rubber, satin, screw, servo, sideways, steel, turned, vent, type Machine, type V3,
} from '../kit';

/** Ground station: keeps its dish on the cursor. A click transmits. */
export function dish(): Machine {
  const root = new THREE.Group();
  /* Foot and azimuth bearing */
  const base = group(root, [0, -2, 0]);
  add(base, turned([[0, -0.1], [1.06, -0.1], [1.08, -0.08], [1.08, -0.02], [1.06, 0], [0.9, 0], [0.88, 0.07], [0.85, 0.09], [0, 0.09]], 72), satin);
  bolts(base, 12, 0.98, 0.042);
  add(base, hoop(0.86, 0.013), blue, { at: [0, 0.095, 0] });
  around(60).forEach((a, i) => add(base, block(0.008, 0.006, i % 5 ? 0.04 : 0.08), steel, { at: [Math.sin(a) * 0.76, 0.092, Math.cos(a) * 0.76], turn: [0, a, 0] }));
  add(base, cable([[0.3, -0.02, -0.9], [0.5, -0.08, -1.3], [1.1, -0.1, -1.3], [1.7, -0.1, -0.9]], 0.04, true), rubber);

  /* Mast: column with an equipment cabinet, drives and a forked head */
  const mast = group(base, [0, 0.1, 0]);
  add(mast, turned([[0, 0], [0.56, 0], [0.56, 0.06], [0.52, 0.08], [0.52, 0.14], [0.42, 0.2], [0.33, 0.45], [0.3, 0.8], [0.36, 0.86], [0.36, 0.92], [0, 0.92]], 56), gloss);
  bolts(mast, 14, 0.485, 0.02, 0.155);
  add(mast, hoop(0.53, 0.012), steel, { at: [0, 0.07, 0] });
  servo(part(mast, [0.56, 0.08, 0.22]), 0.13, 0.32);
  const cabinet = part(mast, [0, 0.5, -0.46]);
  add(cabinet, box(0.6, 0.62, 0.3, 0.05), satin);
  add(cabinet, box(0.5, 0.52, 0.02, 0.008), gloss, { at: [0, 0, -0.152] });
  add(cabinet, box(0.03, 0.14, 0.03, 0.01), steel, { at: [0.18, 0, -0.17] });
  for (const s of [-1, 1]) vent(facing(cabinet, [s * 0.3, 0, 0], s > 0 ? 'x' : '-x'), 5, 0.3, 0.045);
  add(mast, box(1.16, 0.24, 0.48, 0.08), gloss, { at: [0, 1, -0.05] });
  add(mast, box(0.5, 0.02, 0.02, 0.008), blue, { at: [0, 1, 0.194] });
  for (const s of [-1, 1]) {
    add(mast, sideways(link(0.3, 0.24, 0.62, 0.13, [[0.24, 0.1]])), gloss, { at: [s * 0.51, 1.03, -0.05] });
    for (const z of [-0.2, 0.1]) screw(facing(mast, [s * 0.575, 1.02, z], s > 0 ? 'x' : '-x'), [0, 0, 0], 0.026);
  }
  servo(facing(mast, [0.57, 1.65, -0.05], 'x'), 0.2, 0.34);
  flange(facing(mast, [-0.57, 1.65, -0.05], '-x'), 0.22, 0.09, 10);
  add(mast, cable([[0.7, 1.46, -0.2], [0.72, 1.2, -0.34], [0.5, 0.96, -0.42], [0.2, 0.84, -0.45]], 0.035, true), rubber);

  /* Head: hub, back structure, reflector, feed */
  const head = group(mast, [0, 1.65, -0.05]);
  add(head, rod(0.17, 0.86), steel, { turn: [0, 0, QUARTER] });
  add(head, box(0.56, 0.52, 0.5, 0.12), gloss, { at: [0, 0, 0.02] });
  vent(facing(head, [0, 0, -0.232], '-z'), 6, 0.3, 0.05);
  add(facing(head, [0, 0, 0.2], 'z'), turned([[0, 0], [0.34, 0], [0.34, 0.08], [0.42, 0.12], [0.42, 0.16], [0, 0.16]], 48), satin);
  for (const s of [-1, 1]) {
    add(head, box(0.07, 0.12, 0.62, 0.03), satin, { at: [s * 0.24, -0.1, -0.45] });
    add(head, box(0.16, 0.34, 0.2, 0.05), steel, { at: [s * 0.24, -0.1, -0.72] });
  }
  // The reflector is a parabola opening towards +z. `at` gives a point on it, `lift` metres off the surface.
  const RIM = 1.83, bowl = (r: number) => 0.36 + 0.21 * r * r;
  const at = (r: number, a: number, lift = 0): V3 => [Math.cos(a) * r, Math.sin(a) * r, bowl(r) + lift];
  const curve = Array.from({ length: 28 }, (_, i) => { const r = 0.08 + (i / 27) * (RIM - 0.08); return new THREE.Vector2(r, 0.21 * r * r); });
  const shell = gloss.clone();
  shell.side = THREE.DoubleSide;
  add(head, new THREE.LatheGeometry(curve, 96), shell, { at: [0, 0, 0.36], turn: [QUARTER, 0, 0] });
  add(head, ring(RIM, 0.03), steel, { at: [0, 0, bowl(RIM)] });
  add(head, ring(RIM - 0.05, 0.007), blue, { at: [0, 0, bowl(RIM - 0.05) + 0.012] });
  for (const r of [0.62, 1.2]) add(head, ring(r, 0.006), steel, { at: [0, 0, bowl(r) + 0.003] });
  for (const a of around(16)) {
    const spots = [0.3, 0.7, 1.1, 1.5, 1.79];
    add(head, cable(spots.map((r) => at(r, a, 0.002)), 0.005), steel); // panel seam
    add(head, cable(spots.map((r, i) => at(r, a, -0.06 - (4 - i) * 0.035)), 0.018), satin); // rib behind
    for (const r of [0.66, 1.16, 1.24, 1.74]) for (const s of [-1, 1]) add(head, ball(0.011), steel, { at: at(r, a + (s * 0.035) / r, 0.004) });
  }
  for (const r of [0.8, 1.35]) add(head, ring(r, 0.02), satin, { at: [0, 0, bowl(r) - 0.12] });
  const FOCUS = 1.75;
  const strut = (from: V3, to: V3, r: number, m: THREE.Material) => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const mesh = add(head, rod(r, a.distanceTo(b), r, 12), m);
    mesh.position.copy(a).lerp(b, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
  };
  for (const a of around(4, Math.PI / 4)) {
    strut(at(1.5, a), [Math.cos(a) * 0.12, Math.sin(a) * 0.12, FOCUS], 0.022, carbon);
    add(facing(head, at(1.5, a), 'z'), turned([[0, -0.02], [0.06, -0.02], [0.05, 0.05], [0, 0.06]], 16), steel);
  }
  add(head, cable([at(1.42, -Math.PI / 4, 0.02), [0.78, -0.72, 1.17], [0.3, -0.24, 1.6], [0.1, -0.1, 1.86]], 0.014), rubber);
  add(facing(head, [0, 0, 0.37], 'z'), turned([[0, 0], [0.2, 0], [0.2, 0.05], [0.14, 0.07], [0.12, 0.16], [0, 0.16]], 36), satin);
  // Corrugated horn looking back into the bowl, receiver box behind it
  add(facing(head, [0, 0, FOCUS], '-z'), turned([[0, 0], [0.09, 0], [0.09, 0.04], [0.105, 0.04], [0.105, 0.08], [0.125, 0.08], [0.125, 0.12], [0.145, 0.12], [0.145, 0.17], [0.12, 0.17], [0.08, 0.05], [0, 0.05]], 36), steel);
  add(head, box(0.24, 0.24, 0.16, 0.04), gloss, { at: [0, 0, FOCUS + 0.08] });
  for (let i = 0; i < 6; i++) add(head, block(0.2, 0.012, 0.04), satin, { at: [0, -0.075 + i * 0.03, FOCUS + 0.17] });
  add(head, ball(0.045), amber, { at: [0, 0, FOCUS + 0.21] });

  const signals = Array.from({ length: 4 }, () => {
    const material = new THREE.MeshBasicMaterial({ color: 0x2aa5ee, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    return { mesh: live(add(head, ring(1, 0.012), material)), material, age: 9 };
  });
  let yaw = 0.5, pitch = -0.3, next = 0, burst = 0;
  return {
    root,
    update({ dt, aim, kicked }) {
      yaw = ease(yaw, clamp(Math.atan2(aim.x, 2.6), -1.1, 1.1), 3.5, dt);
      pitch = ease(pitch, clamp(-Math.atan2(aim.y + 0.3, 3) - 0.12, -0.95, 0.35), 3.5, dt);
      mast.rotation.y = yaw;
      head.rotation.x = pitch;
      if (kicked) { burst = 4; next = 0; }
      next -= dt;
      if (next <= 0) {
        signals.sort((a, b) => b.age - a.age)[0].age = 0;
        burst = Math.max(0, burst - 1);
        next = burst ? 0.16 : 2.2;
      }
      signals.forEach((s) => {
        s.age += dt;
        const k = s.age / 1.5;
        s.mesh.position.z = 1.9 + k * 2.4;
        s.mesh.scale.setScalar(0.15 + k * 1.15);
        s.material.opacity = k < 1 ? (1 - k) * 0.9 : 0;
      });
    },
  };
}
