import * as THREE from 'three';
import {
  QUARTER, add, amber, around, ball, block, blue, bolts, box, cable, carbon, clamp, copper, cut, dark, facing, gloss, group, hoop, lens, part, propeller, rod, rubber, satin, screw, steel, turned, vent, type Machine,
} from '../kit';

/** Quadcopter: flown by a position controller, so it banks to move. A click is a gust it must fight. */
export function drone(): Machine {
  const root = new THREE.Group();
  const craft = group(root);
  craft.scale.setScalar(1.12);

  /* Frame: two carbon plates on standoffs, electronics showing between them */
  const outline = new THREE.Shape();
  ([[-0.3, -0.74], [0.3, -0.74], [0.56, -0.46], [0.56, -0.28], [0.42, -0.1], [0.42, 0.1], [0.56, 0.28], [0.56, 0.46], [0.3, 0.74], [-0.3, 0.74], [-0.56, 0.46], [-0.56, 0.28], [-0.42, 0.1], [-0.42, -0.1], [-0.56, -0.28], [-0.56, -0.46]] as const)
    .forEach(([x, y], i) => (i ? outline.lineTo(x, y) : outline.moveTo(x, y)));
  add(craft, cut(outline, 0.04), carbon, { at: [0, -0.1, 0], turn: [QUARTER, 0, 0] });
  add(craft, cut(outline, 0.04), carbon, { at: [0, 0.12, 0], turn: [QUARTER, 0, 0] });
  for (const [x, z] of [[0.47, 0.37], [0.25, 0.66], [0.36, 0]]) for (const sx of [-1, 1]) for (const sz of z ? [-1, 1] : [1]) {
    add(craft, rod(0.028, 0.2, 0.028, 6), steel, { at: [sx * x, 0.01, sz * z] });
    screw(craft, [sx * x, 0.14, sz * z], 0.026);
    screw(facing(craft, [sx * x, -0.12, sz * z], '-y'), [0, 0, 0], 0.026);
  }
  add(craft, box(0.62, 0.03, 0.8, 0.01), satin, { at: [0, -0.02, 0] });
  for (const [x, z, w, d] of [[-0.15, 0.2, 0.2, 0.2], [0.16, 0.1, 0.14, 0.24], [0.02, -0.2, 0.26, 0.14]]) add(craft, block(w, 0.05, d), dark, { at: [x, 0.02, z] });
  add(craft, box(0.22, 0.05, 0.02, 0.008), blue, { at: [0, 0.01, 0.42] });

  /* Canopy with vents, and the battery strapped on behind it */
  add(craft, box(0.66, 0.24, 0.82, 0.12), gloss, { at: [0, 0.25, 0.22] });
  add(craft, box(0.67, 0.012, 0.8, 0.005), dark, { at: [0, 0.2, 0.22] });
  vent(part(craft, [0, 0.368, 0.34]), 6, 0.3, 0.045);
  for (const s of [-1, 1]) {
    const flank = facing(craft, [s * 0.33, 0.27, 0.22], s > 0 ? 'x' : '-x');
    add(flank, box(0.05, 0.012, 0.42, 0.005), blue);
  }
  add(craft, box(0.46, 0.22, 0.6, 0.04), satin, { at: [0, 0.25, -0.5] });
  for (const z of [-0.36, -0.62]) {
    add(craft, box(0.49, 0.25, 0.07, 0.03), rubber, { at: [0, 0.25, z] });
    add(craft, box(0.1, 0.02, 0.09, 0.008), steel, { at: [0.08, 0.38, z] });
  }
  for (let i = 0; i < 4; i++) add(craft, box(0.035, 0.03, 0.014, 0.005), i < 3 ? blue : dark, { at: [-0.09 + i * 0.06, 0.29, -0.803] });
  add(craft, cable([[0.14, 0.24, -0.8], [0.2, 0.22, -0.92], [0.26, 0.08, -0.88], [0.24, 0.02, -0.68]], 0.024), rubber);

  /* Satellite receiver on its mast, two antennas */
  add(craft, rod(0.02, 0.32), carbon, { at: [0, 0.5, 0.02] });
  add(craft, turned([[0, 0], [0.13, 0], [0.15, 0.02], [0.15, 0.05], [0.12, 0.08], [0, 0.085]], 36), gloss, { at: [0, 0.65, 0.02] });
  add(craft, hoop(0.151, 0.006), steel, { at: [0, 0.685, 0.02] });
  for (const s of [-1, 1]) {
    const mast = part(craft, [s * 0.24, 0.13, -0.72], [-0.5, 0, -s * 0.45]);
    add(mast, rod(0.022, 0.09), steel, { at: [0, 0.04, 0] });
    add(mast, rod(0.016, 0.42, 0.011), rubber, { at: [0, 0.28, 0] });
  }

  /* Nose: stereo cameras and running lights */
  add(craft, box(0.54, 0.13, 0.1, 0.04), gloss, { at: [0, 0.01, 0.74] });
  for (const s of [-1, 1]) {
    lens(facing(craft, [s * 0.16, 0.01, 0.785], 'z'), 0.05);
    add(craft, ball(0.026), amber, { at: [s * 0.245, 0.01, 0.78] });
  }

  /* Three-axis gimbal */
  add(craft, box(0.3, 0.03, 0.26, 0.01), carbon, { at: [0, -0.18, 0.42] });
  for (const x of [-0.11, 0.11]) for (const z of [0.33, 0.51]) add(craft, ball(0.028), rubber, { at: [x, -0.145, z] });
  add(craft, turned([[0, 0], [0.08, 0], [0.08, 0.07], [0, 0.07]], 28), steel, { at: [0, -0.26, 0.4] });
  const gimbal = group(craft, [0, -0.42, 0.42]);
  add(gimbal, box(0.07, 0.05, 0.2, 0.02), gloss, { at: [0, 0.16, -0.08] });
  add(gimbal, box(0.42, 0.05, 0.07, 0.02), gloss, { at: [0, 0.14, -0.16] });
  for (const s of [-1, 1]) {
    add(gimbal, box(0.035, 0.24, 0.08, 0.015), gloss, { at: [s * 0.2, 0.04, -0.13] });
    add(facing(gimbal, [s * 0.165, 0, 0], s > 0 ? 'x' : '-x'), turned([[0, 0], [0.065, 0], [0.065, 0.05], [0.05, 0.06], [0, 0.06]], 28), steel);
    add(gimbal, box(0.035, 0.07, 0.17, 0.015), gloss, { at: [s * 0.2, 0, -0.07] });
  }
  add(gimbal, box(0.31, 0.25, 0.27, 0.06), satin);
  add(gimbal, box(0.27, 0.21, 0.02, 0.008), gloss, { at: [0, 0, 0.135] });
  lens(facing(gimbal, [-0.035, 0.01, 0.14], 'z'), 0.09);
  lens(facing(gimbal, [0.095, 0.055, 0.14], 'z'), 0.03);
  add(gimbal, box(0.03, 0.03, 0.01, 0.004), amber, { at: [0.095, -0.055, 0.147] });

  /* Arms: carbon tubes in clamps, with speed controller, motor, propeller */
  const blur = new THREE.MeshBasicMaterial({ color: 0xa8c8dc, transparent: true, opacity: 0.055, side: THREE.DoubleSide, depthWrite: false });
  const blade = carbon.clone();
  blade.side = THREE.DoubleSide;
  const props: THREE.Group[] = [];
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const spar = part(craft, [0, 0.01, 0], [0, Math.atan2(sx, sz), 0]);
    add(spar, rod(0.055, 1.2, 0.055, 24), carbon, { at: [0, 0, 1.12], turn: [QUARTER, 0, 0] });
    for (const z of [0.56, 0.72]) add(spar, box(0.17, 0.17, 0.06, 0.02), satin, { at: [0, 0, z] });
    add(spar, box(0.13, 0.05, 0.3, 0.015), satin, { at: [0, -0.07, 1.12] });
    for (let i = 0; i < 9; i++) add(spar, block(0.12, 0.03, 0.012), steel, { at: [0, -0.105, 1 + i * 0.03] });
    for (const x of [-0.03, 0, 0.03]) add(spar, cable([[x, 0.02, 0.5], [x, 0.07, 0.85], [x, 0.068, 1.35], [x * 1.4, 0.05, 1.6]], 0.013), rubber);
    // Landing leg
    add(spar, box(0.09, 0.08, 0.1, 0.02), satin, { at: [0, -0.04, 1.42] });
    add(spar, rod(0.024, 0.62), carbon, { at: [0, -0.34, 1.5], turn: [-0.26, 0, 0] });
    add(spar, turned([[0, 0], [0.05, 0.01], [0.055, 0.05], [0.03, 0.1], [0, 0.1]], 20), rubber, { at: [0, -0.7, 1.585] });

    const mount = part(spar, [0, 0, 1.72]);
    add(mount, turned([[0, -0.07], [0.16, -0.07], [0.18, -0.05], [0.18, 0.02], [0.15, 0.05], [0, 0.05]], 36), gloss);
    add(mount, hoop(0.182, 0.011), sz > 0 ? blue : steel, { at: [0, -0.02, 0] });
    for (const a of around(12)) add(mount, box(0.04, 0.09, 0.05, 0.015), copper, { at: [Math.cos(a) * 0.115, 0.09, Math.sin(a) * 0.115], turn: [0, -a, 0] });
    add(craft, new THREE.CircleGeometry(0.88, 48), blur, { at: [sx * 1.216, 0.31, sz * 1.216], turn: [-QUARTER, 0, 0] });

    const prop = group(craft, [sx * 1.216, 0.01, sz * 1.216]);
    add(prop, turned([[0.15, 0.12], [0.172, 0.12], [0.172, 0.21], [0.13, 0.245], [0.05, 0.25], [0, 0.25]], 36), gloss);
    add(prop, turned([[0.16, 0.115], [0.178, 0.115], [0.178, 0.135], [0.16, 0.135]], 36), steel);
    for (const a of around(8)) add(prop, box(0.055, 0.012, 0.028, 0.005), dark, { at: [Math.cos(a) * 0.09, 0.249, Math.sin(a) * 0.09], turn: [0, -a, 0] });
    add(prop, propeller(0.86, 0.13), blade, { at: [0, 0.29, 0] });
    add(prop, turned([[0, 0.24], [0.05, 0.24], [0.05, 0.31], [0.035, 0.32], [0.035, 0.35], [0, 0.38]], 20), steel);
    bolts(prop, 2, 0.028, 0.008, 0.32);
    props.push(prop);
  }

  const pos = new THREE.Vector3(), vel = new THREE.Vector3(), acc = new THREE.Vector3();
  let spin = 0;
  return {
    root,
    update({ t, dt, aim, kicked }) {
      if (kicked) vel.set((Math.random() < 0.5 ? -1 : 1) * 4, 2, -2);
      // It leans towards the cursor but stays over its own spot.
      acc.set(clamp(aim.x, -2.4, 2.4) * 0.2 - pos.x, 0.15 + clamp(aim.y, -2, 2) * 0.22 + Math.sin(t * 1.4) * 0.07 - pos.y, -pos.z).multiplyScalar(7).addScaledVector(vel, -3.6);
      vel.addScaledVector(acc, dt);
      pos.addScaledVector(vel, dt);
      craft.position.copy(pos);
      const s = 1 - Math.exp(-9 * dt);
      craft.rotation.z += (clamp(-acc.x * 0.1, -0.75, 0.75) - craft.rotation.z) * s;
      craft.rotation.x += (0.36 + clamp(acc.z * 0.06, -0.5, 0.5) - clamp(aim.y * 0.05, -0.2, 0.2) - craft.rotation.x) * s;
      craft.rotation.y += (-0.5 + aim.x * 0.16 - craft.rotation.y) * (1 - Math.exp(-3 * dt));
      gimbal.rotation.set(-craft.rotation.x * 0.8 - aim.y * 0.1, clamp(aim.x * 0.12, -0.35, 0.35), 0);
      spin += dt * 34;
      props.forEach((p, i) => (p.rotation.y = i % 3 ? spin : -spin));
    },
  };
}
