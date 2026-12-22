import * as THREE from 'three';
import {
  QUARTER, add, amber, around, block, bolts, box, cable, clamp, dark, ease, facing, flange, gloss, group, hoop, lens, link, part, rod, rubber, satin, screw, servo, sideways, steel, turned, blue, type Machine,
} from '../kit';

/** Manipulator: solves its own joint angles to reach the cursor. A click closes the gripper. */
export function arm(): Machine {
  const root = new THREE.Group();
  const L1 = 1.75, L2 = 1.6;

  /* Foot: bolted to the floor, with an angle scale and a connector panel at the back */
  const base = group(root, [0, -2.1, 0]);
  add(base, turned([[0, -0.1], [1.08, -0.1], [1.1, -0.08], [1.1, -0.03], [1.08, -0.01], [0.92, -0.01], [0.9, 0.07], [0.87, 0.1], [0, 0.1]], 72), satin);
  bolts(base, 10, 1, 0.045, -0.01);
  add(base, hoop(0.86, 0.014), blue, { at: [0, 0.105, 0] });
  around(72).forEach((a, i) => add(base, block(0.008, 0.006, i % 6 ? 0.045 : 0.09), steel, { at: [Math.sin(a) * 0.76, 0.102, Math.cos(a) * 0.76], turn: [0, a, 0] }));
  const panel = part(base, [0, 0.05, -1]);
  add(panel, box(0.66, 0.26, 0.3, 0.05), gloss);
  for (const x of [-0.2, 0, 0.2]) {
    const plug = facing(panel, [x, 0, -0.15], '-z');
    add(plug, turned([[0, 0], [0.075, 0], [0.075, 0.05], [0.06, 0.06], [0.06, 0.13], [0.04, 0.16], [0, 0.16]], 20), steel);
    add(panel, cable([[x, 0, -0.28], [x * 1.4, -0.06, -0.5], [x - 0.5, -0.11, -0.62], [x * 0.5 - 1.5, -0.12, -0.3 + x * 0.6]], 0.032), rubber);
  }

  /* Turret: slewing ring, two machined cheeks, shoulder motor and gearbox */
  const turret = group(base, [0, 0.12, 0]);
  add(turret, turned([[0, 0], [0.7, 0], [0.7, 0.05], [0.66, 0.07], [0.66, 0.1], [0.69, 0.12], [0.69, 0.2], [0.6, 0.27], [0.5, 0.42], [0.46, 0.46], [0, 0.46]], 64), gloss);
  add(turret, hoop(0.665, 0.018), steel, { at: [0, 0.085, 0] });
  bolts(turret, 16, 0.645, 0.022, 0.2);
  for (const s of [-1, 1]) {
    add(turret, sideways(link(0.44, 0.38, 0.6, 0.15)), gloss, { at: [s * 0.36, 0.25, 0] });
    add(turret, sideways(link(0.3, 0.26, 0.34, 0.02, [[0.0, 0.11], [0.3, 0.08]])), satin, { at: [s * 0.44, 0.24, 0] });
  }
  add(turret, box(0.56, 0.3, 0.16, 0.05), satin, { at: [0, 0.5, -0.32] });
  servo(facing(turret, [-0.44, 0.85, 0], '-x'), 0.3, 0.46);
  flange(facing(turret, [0.43, 0.85, 0], 'x'), 0.33, 0.12, 12);
  add(turret, cable([[-0.62, 0.62, -0.22], [-0.56, 0.36, -0.42], [-0.2, 0.3, -0.52], [0, 0.42, -0.4]], 0.035, true), rubber);
  add(turret, box(0.3, 0.16, 0.05, 0.02), satin, { at: [0, 0.3, 0.52], turn: [-0.5, 0, 0] });
  [-0.08, 0, 0.08].forEach((x, i) => add(turret, box(0.04, 0.02, 0.02, 0.008), i ? blue : amber, { at: [x, 0.315, 0.55], turn: [-0.5, 0, 0] }));

  /* Upper arm: gloss spine between two lightened plates, conduit along the back */
  const shoulder = group(turret, [0, 0.85, 0]);
  add(shoulder, rod(0.31, 0.54), satin, { turn: [0, 0, QUARTER] });
  add(shoulder, box(0.3, L1 - 0.44, 0.36, 0.12), gloss, { at: [0, L1 / 2, 0] });
  for (const s of [-1, 1]) {
    add(shoulder, sideways(link(0.3, 0.25, L1, 0.045, [[0.5, 0.115], [0.8, 0.105], [1.08, 0.095], [1.34, 0.08]])), satin, { at: [s * 0.185, 0, 0] });
    for (const y of [0.36, 0.65, 0.94, 1.21, 1.46]) for (const z of [-1, 1]) screw(facing(shoulder, [s * 0.208, y, z * (0.215 - y * 0.02)], s > 0 ? 'x' : '-x'), [0, 0, 0], 0.02);
  }
  add(shoulder, box(0.09, L1 * 0.5, 0.03, 0.014), dark, { at: [0, L1 / 2, 0.178] });
  add(shoulder, box(0.045, L1 * 0.46, 0.03, 0.014), blue, { at: [0, L1 / 2, 0.186] });
  add(shoulder, cable([[0.06, 0.2, -0.3], [0.06, 0.42, -0.27], [0.06, 1.2, -0.25], [0.06, 1.56, -0.3]], 0.05, true), rubber);
  add(shoulder, cable([[-0.07, 0.24, -0.28], [-0.07, 0.5, -0.23], [-0.07, 1.2, -0.22], [-0.07, 1.6, -0.28]], 0.022), rubber);
  for (const y of [0.55, 1.15]) add(shoulder, box(0.27, 0.06, 0.1, 0.02), steel, { at: [0, y, -0.21] });

  /* Elbow and forearm: turned tube with a motor on the side */
  const elbow = group(shoulder, [0, L1, 0]);
  add(elbow, rod(0.255, 0.5), satin, { turn: [0, 0, QUARTER] });
  servo(facing(elbow, [0.24, 0, 0], 'x'), 0.225, 0.36);
  flange(facing(elbow, [-0.24, 0, 0], '-x'), 0.25, 0.1);
  add(elbow, turned([[0, 0.12], [0.22, 0.14], [0.235, 0.3], [0.235, 0.42], [0.21, 0.45], [0.2, 0.5], [0.165, 1.1], [0.165, 1.16], [0.185, 1.19], [0.185, 1.3], [0.15, 1.36], [0, 1.36]]), gloss);
  add(elbow, turned([[0.2, 0.44], [0.216, 0.44], [0.216, 0.47], [0.2, 0.47]]), steel);
  add(elbow, turned([[0.16, 1.11], [0.176, 1.11], [0.176, 1.15], [0.16, 1.15]]), steel);
  bolts(elbow, 8, 0.205, 0.018, 0.425);
  for (const s of [-1, 1]) {
    add(elbow, sideways(link(0.15, 0.13, L2 - 0.02, 0.05, [[0.42, 0.06], [0.62, 0.06], [0.82, 0.055], [1.02, 0.05]])), satin, { at: [s * 0.215, 0, 0] });
    screw(facing(elbow, [s * 0.24, 0.24, 0], s > 0 ? 'x' : '-x'), [0, 0, 0], 0.03);
  }
  add(elbow, box(0.05, 0.42, 0.02, 0.008), blue, { at: [0, 0.8, 0.186], turn: [-0.06, 0, 0] });
  add(elbow, cable([[0, 0.02, -0.29], [0.02, 0.3, -0.3], [0.02, 0.8, -0.25], [0, 1.22, -0.26], [0, 1.42, -0.2]], 0.042, true), rubber);
  add(elbow, turned([[0.24, 0], [0.262, 0], [0.262, 0.05], [0.24, 0.05]]), steel, { at: [0, 0.34, 0] });

  /* Wrist: pitch motor, tool flange, force sensor, camera, parallel gripper */
  const wrist = group(elbow, [0, L2, 0]);
  add(wrist, rod(0.16, 0.37), gloss, { turn: [0, 0, QUARTER] });
  flange(facing(wrist, [0.24, 0, 0], 'x'), 0.15, 0.07, 8);
  servo(facing(wrist, [-0.24, 0, 0], '-x'), 0.135, 0.2);
  add(wrist, turned([[0, 0.08], [0.15, 0.1], [0.17, 0.18], [0.17, 0.24], [0.15, 0.25], [0.15, 0.28], [0.19, 0.29], [0.19, 0.36], [0.17, 0.38], [0, 0.38]]), satin);
  add(wrist, hoop(0.155, 0.012), blue, { at: [0, 0.265, 0] });
  bolts(wrist, 8, 0.15, 0.016, 0.38);
  add(wrist, box(0.66, 0.17, 0.26, 0.05), gloss, { at: [0, 0.49, 0] });
  add(wrist, box(0.6, 0.05, 0.12, 0.015), steel, { at: [0, 0.585, 0] });
  add(wrist, box(0.62, 0.02, 0.04, 0.008), dark, { at: [0, 0.612, 0] });
  for (const x of [-0.26, 0.26]) screw(facing(wrist, [x, 0.49, 0.13], 'z'), [0, 0, 0], 0.022);
  const camera = part(wrist, [0, 0.46, 0.2]);
  add(camera, box(0.24, 0.13, 0.13, 0.03), satin);
  for (const x of [-0.06, 0.06]) lens(part(camera, [x, 0.06, 0.01]), 0.042);
  add(wrist, cable([[0.05, 0.42, -0.12], [0.1, 0.3, -0.24], [0.08, 0.08, -0.24], [0.02, -0.1, -0.2]], 0.024), rubber);
  const fingers = [-1, 1].map((side) => {
    const f = group(wrist, [side * 0.24, 0.6, 0]);
    add(f, box(0.14, 0.09, 0.2, 0.02), satin, { at: [0, 0.05, 0] });
    screw(facing(f, [0, 0.05, 0.1], 'z'), [0, 0, 0], 0.02);
    const shape = new THREE.Shape();
    ([[-0.06, 0.08], [0.06, 0.08], [0.06, 0.22], [0, 0.32], [0, 0.52], [-0.045, 0.52], [-0.06, 0.3]] as const).forEach(([x, y], i) => (i ? shape.lineTo(x * -side, y) : shape.moveTo(x * -side, y)));
    add(f, new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }).translate(0, 0, -0.06), steel);
    for (let i = 0; i < 7; i++) add(f, block(0.016, 0.018, 0.13), rubber, { at: [-side * 0.012, 0.335 + i * 0.028, 0] });
    return { f, side };
  });

  let yaw = 0, a1 = 0.2, a2 = 1.4, grip = 0.24, shut = 0;
  return {
    root,
    update({ dt, aim, kicked }) {
      if (kicked) shut = 0.7;
      shut = Math.max(0, shut - dt);
      const y = aim.y + 1.13; // from the shoulder
      const z = Math.max(0.5, aim.z);
      const r = Math.hypot(aim.x, z);
      const d = clamp(Math.hypot(r, y), 0.9, L1 + L2 - 0.04);
      const lift = Math.atan2(r, y);
      const A = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
      const B = Math.acos((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2));
      yaw = ease(yaw, Math.atan2(aim.x, z), 5, dt);
      a1 = ease(a1, clamp(lift - A, -1.2, 1.7), 5, dt);
      a2 = ease(a2, Math.PI - B, 5, dt);
      grip = ease(grip, shut ? 0.04 : 0.2, 14, dt);
      turret.rotation.y = yaw;
      shoulder.rotation.x = a1;
      elbow.rotation.x = a2;
      wrist.rotation.x = 1.75 - a1 - a2; // keeps the tool level
      wrist.rotation.y = ease(wrist.rotation.y, yaw * 0.6, 4, dt);
      fingers.forEach(({ f, side }) => (f.position.x = side * grip));
    },
  };
}
