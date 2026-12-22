import * as THREE from 'three';
import {
  QUARTER, add, amber, around, block, blue, bolts, box, cable, carbon, clamp, dark, ease, facing, flange, glass, gloss, group, hoop, lens, link, part, ring, rod, rubber, satin, screw, servo, sideways, steel, turned, vent, type Machine,
} from '../kit';

/** Wheeled quadruped: rolls on the spot and leans to look at the cursor. A click makes it hop. */
export function quadruped(): Machine {
  const root = new THREE.Group();
  const T = 0.92, S = 0.92, WHEEL = 0.34;
  const yawed = group(root, [0, -0.1, 0]);

  /* Body: shell over a chassis, bolted flank panels, rails and handles on top */
  const body = group(yawed);
  add(body, box(0.86, 0.42, 2.2, 0.15), gloss, { at: [0, 0.04, 0] });
  add(body, box(0.72, 0.16, 2.06, 0.05), satin, { at: [0, -0.2, 0] });
  for (const z of [-0.45, 0.45]) add(body, box(0.872, 0.432, 0.012, 0.005), dark, { at: [0, 0.04, z] });
  for (const s of [-1, 1]) {
    const flank = facing(body, [s * 0.43, 0.03, 0], s > 0 ? 'x' : '-x');
    add(flank, box(0.24, 0.03, 0.8, 0.012), satin);
    vent(part(flank, [s * 0.03, 0.014, -0.2]), 7, 0.13, 0.04);
    for (const z of [-0.36, 0.36]) for (const x of [-0.09, 0.09]) screw(flank, [x, 0.014, z], 0.016);
    add(flank, box(0.026, 0.012, 0.3, 0.005), blue, { at: [0, 0.017, 0.16] });
    // Mounting rail with slots
    add(body, box(0.06, 0.05, 1.5, 0.012), satin, { at: [s * 0.26, 0.275, -0.08] });
    for (let i = 0; i < 18; i++) add(body, block(0.062, 0.018, 0.03), dark, { at: [s * 0.26, 0.295, -0.77 + i * 0.081] });
    add(body, cable([[s * 0.36, -0.12, 0.98], [s * 0.47, -0.22, 0.7], [s * 0.44, -0.24, 0], [s * 0.47, -0.22, -0.7], [s * 0.36, -0.12, -0.98]], 0.024), rubber);
  }
  for (const z of [-0.95, 0.86]) add(body, cable([[-0.2, 0.22, z], [-0.19, 0.38, z], [0, 0.41, z], [0.19, 0.38, z], [0.2, 0.22, z]], 0.03), steel);
  // Battery hatch
  add(body, box(0.4, 0.05, 0.62, 0.02), satin, { at: [0, 0.255, -0.42] });
  for (const x of [-0.16, 0.16]) for (const z of [-0.68, -0.16]) screw(body, [x, 0.28, z], 0.018);
  vent(part(body, [0, 0.279, -0.42]), 8, 0.22, 0.045);
  // Scanner on a bracket
  add(body, box(0.4, 0.03, 0.4, 0.01), carbon, { at: [0, 0.305, 0.42] });
  for (const x of [-0.16, 0.16]) for (const z of [0.26, 0.58]) screw(body, [x, 0.32, z], 0.018);
  add(body, turned([[0, 0.32], [0.17, 0.32], [0.17, 0.37], [0.155, 0.38], [0.155, 0.47], [0.17, 0.48], [0.165, 0.53], [0.12, 0.545], [0, 0.545]], 40), gloss, { at: [0, 0, 0.42] });
  add(body, turned([[0.15, 0.39], [0.162, 0.39], [0.162, 0.46], [0.15, 0.46]], 40), glass, { at: [0, 0, 0.42] });
  add(body, hoop(0.171, 0.008), blue, { at: [0, 0.35, 0.42] });
  add(body, cable([[0.12, 0.34, 0.28], [0.2, 0.36, 0.16], [0.14, 0.3, 0.02], [0.1, 0.24, -0.02]], 0.018), rubber);
  // Antennas and the connector panel at the back
  for (const s of [-1, 1]) {
    const mast = part(body, [s * 0.34, 0.24, -0.92], [-0.35, 0, -s * 0.2]);
    add(mast, rod(0.026, 0.07), steel, { at: [0, 0.03, 0] });
    add(mast, rod(0.018, 0.5, 0.012), rubber, { at: [0, 0.3, 0] });
  }
  add(body, box(0.5, 0.24, 0.05, 0.02), satin, { at: [0, 0.02, -1.1] });
  for (const x of [-0.15, 0, 0.15]) add(facing(body, [x, 0.02, -1.12], '-z'), turned([[0, 0], [0.05, 0], [0.05, 0.03], [0.035, 0.035], [0.03, 0.01], [0, 0.01]], 20), steel);

  /* Head: visor, two cameras, lights */
  const head = group(body, [0, 0.08, 1.12]);
  add(head, rod(0.17, 0.5), satin, { turn: [0, 0, QUARTER] });
  add(head, box(0.72, 0.38, 0.44, 0.14), gloss, { at: [0, 0.01, 0.2] });
  add(head, box(0.6, 0.17, 0.05, 0.022), dark, { at: [0, 0.035, 0.408] });
  add(head, box(0.56, 0.018, 0.03, 0.008), blue, { at: [0, 0.128, 0.418] });
  add(head, box(0.56, 0.018, 0.03, 0.008), blue, { at: [0, -0.058, 0.418] });
  for (const s of [-1, 1]) {
    lens(facing(head, [s * 0.17, 0.035, 0.425], 'z'), 0.062);
    add(facing(head, [s * 0.17, 0.035, 0.475], 'z'), rod(0.02, 0.008), amber);
    add(head, box(0.07, 0.03, 0.02, 0.008), amber, { at: [s * 0.27, -0.12, 0.4] });
    flange(facing(head, [s * 0.35, 0, 0.12], s > 0 ? 'x' : '-x'), 0.1, 0.03, 6);
  }
  lens(facing(head, [0, 0.045, 0.425], 'z'), 0.032);
  vent(part(head, [0, 0.199, 0.18]), 5, 0.24, 0.04);

  /* Legs: hip motor, thigh with push rod, carbon shank, driven wheel with a treaded tyre */
  const legs = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz]) => {
    const out = sx > 0 ? 'x' : '-x', inn = sx > 0 ? '-x' : 'x';
    const hip = group(body, [sx * 0.62, -0.05, sz * 0.88]);
    add(facing(hip, [-sx * 0.2, 0, 0], out), turned([[0, 0], [0.22, 0], [0.24, 0.03], [0.24, 0.24], [0.21, 0.27], [0, 0.27]]), gloss);
    for (let i = 0; i < 5; i++) add(hip, turned([[0.23, 0], [0.252, 0], [0.252, 0.012], [0.23, 0.012]], 36), satin, { at: [-sx * (0.13 - i * 0.03), 0, 0], turn: [0, 0, QUARTER] });
    const thigh = group(hip, [sx * 0.2, 0, 0]);
    const plateX = sx * 0.02;
    add(thigh, sideways(link(0.22, 0.13, T, 0.11, [[0.42, 0.075], [0.62, 0.062]])).rotateX(Math.PI), gloss, { at: [plateX, 0, 0] });
    add(thigh, sideways(link(0.17, 0.1, T, 0.02, [[0.42, 0.055], [0.62, 0.045]])).rotateX(Math.PI), satin, { at: [plateX + sx * 0.062, 0, 0] });
    flange(facing(thigh, [plateX + sx * 0.065, 0, 0], out), 0.16, 0.06, 10);
    add(thigh, hoop(0.17, 0.008), blue, { at: [plateX + sx * 0.075, 0, 0], turn: [0, 0, QUARTER] });
    for (const y of [0.25, 0.78]) screw(facing(thigh, [plateX + sx * 0.07, -y, 0], out), [0, 0, 0], 0.02);
    add(thigh, rod(0.018, T - 0.1), steel, { at: [-sx * 0.06, -T / 2, -sz * 0.09], turn: [-sz * 0.03, 0, 0] });
    for (const y of [0.05, T - 0.05]) add(facing(thigh, [-sx * 0.085, -y, -sz * (y < 0.5 ? 0.075 : 0.1)], out), rod(0.036, 0.05), steel);
    add(thigh, cable([[sx * 0.02, -0.1, sz * 0.2], [sx * 0.02, -0.4, sz * 0.19], [sx * 0.02, -0.75, sz * 0.15], [0, -T, sz * 0.15]], 0.018), rubber);

    const knee = group(thigh, [0, -T, 0]);
    add(knee, rod(0.115, 0.17), satin, { turn: [0, 0, QUARTER] });
    flange(facing(knee, [sx * 0.085, 0, 0], out), 0.1, 0.035, 6);
    add(knee, box(0.12, 0.22, 0.17, 0.04), gloss, { at: [-sx * 0.02, -0.14, 0] });
    add(knee, rod(0.05, S - 0.36, 0.058, 24), carbon, { at: [-sx * 0.02, -S / 2 - 0.02, 0] });
    for (const y of [0.27, S - 0.2]) add(knee, turned([[0.05, 0], [0.074, 0], [0.074, 0.05], [0.05, 0.05]], 24), steel, { at: [-sx * 0.02, -y, 0] });
    add(knee, cable([[-sx * 0.02, -0.12, sz * 0.09], [-sx * 0.02, -0.35, sz * 0.075], [-sx * 0.02, -0.66, sz * 0.07], [-sx * 0.04, -S + 0.06, sz * 0.05]], 0.015), rubber);
    add(knee, box(0.1, 0.26, 0.13, 0.04), gloss, { at: [-sx * 0.02, -S + 0.07, 0] });
    servo(facing(knee, [-sx * 0.02, -S, 0], inn), 0.12, 0.15);

    const wheel = group(knee, [sx * 0.12, -S, 0]);
    add(wheel, new THREE.TorusGeometry(WHEEL - 0.08, 0.072, 14, 56).rotateY(QUARTER), rubber);
    for (const a of around(30)) for (const s of [-1, 1]) {
      add(part(wheel, [0, 0, 0], [a + s * 0.05, 0, 0]), block(0.06, 0.02, 0.035), rubber, { at: [s * 0.032, WHEEL - 0.012, 0], turn: [0, s * 0.5, 0] });
    }
    add(wheel, turned([[0.185, -0.06], [0.215, -0.065], [0.215, 0.065], [0.185, 0.06], [0.175, 0.02], [0.175, -0.02]], 44), steel, { turn: [0, 0, QUARTER] });
    for (const a of around(5)) for (const s of [-0.1, 0.1]) add(part(wheel, [0, 0, 0], [a + s, 0, 0]), box(0.045, 0.14, 0.022, 0.006), steel, { at: [0, 0.12, 0] });
    add(wheel, rod(0.075, 0.12), gloss, { turn: [0, 0, QUARTER] });
    const cap = facing(wheel, [sx * 0.06, 0, 0], out);
    bolts(cap, 5, 0.052, 0.012);
    add(cap, turned([[0, 0], [0.032, 0], [0.026, 0.015], [0, 0.018]], 20), blue);
    return { hip, thigh, knee, wheel, sx, sz };
  });

  const floor = group(yawed, [0, -1.78, 0]);
  add(floor, ring(2.1, 0.008), blue, { turn: [QUARTER, 0, 0] });
  for (const a of around(48)) add(floor, block(0.008, 0.004, 0.06), steel, { at: [Math.sin(a) * 2, 0, Math.cos(a) * 2], turn: [0, a, 0] });

  let h = 0, vh = 0, yaw = -0.7, pitch = 0, roll = 0;
  return {
    root,
    update({ t, dt, aim, kicked }) {
      if (kicked && h < 0.05) vh = 4.4;
      vh -= 11 * dt;
      h += vh * dt;
      if (h < 0) { h = 0; vh = vh < -1.5 ? -vh * 0.22 : 0; }
      yaw = ease(yaw, clamp(-0.62 + aim.x * 0.22, -1.4, 0.7), 3.5, dt);
      pitch = ease(pitch, clamp(-aim.y * 0.09, -0.2, 0.2), 4, dt);
      roll = ease(roll, clamp(-aim.x * 0.045, -0.14, 0.14), 4, dt);
      yawed.rotation.y = yaw;
      const ride = h + Math.sin(t * 2.2) * 0.025 + (h > 0 ? 0 : clamp(aim.y * 0.07, -0.2, 0.15));
      body.position.y = ride;
      body.rotation.set(pitch, 0, roll);
      head.rotation.set(pitch * 1.4, clamp(aim.x * 0.12, -0.4, 0.4), 0);
      for (const { hip, thigh, knee, wheel, sx, sz } of legs) {
        // Height of the hip above the axle decides how far the leg folds; wheels stay on the floor.
        const hipY = ride - 0.05 - Math.sin(pitch) * sz * 0.88 + Math.sin(roll) * sx * 0.62;
        const reach = clamp(hipY + 1.78 - WHEEL - h * 0.75, 0.9, T + S - 0.03);
        const fold = Math.acos(clamp((T * T + S * S - reach * reach) / (2 * T * S), -1, 1));
        const lead = Math.acos(clamp((T * T + reach * reach - S * S) / (2 * T * reach), -1, 1));
        thigh.rotation.x = lead * sz;
        knee.rotation.x = -(Math.PI - fold) * sz;
        hip.rotation.x = -pitch;
        wheel.rotation.x += dt * 5;
      }
    },
  };
}
