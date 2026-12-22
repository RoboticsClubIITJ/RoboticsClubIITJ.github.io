import * as THREE from 'three';
import { add, around, bake, block, blue, box, carbon, clamp, gloss, hoop, lens, facing, propeller, rod, rubber, satin, steel, turned, amber, type Machine } from '../kit';

const ROTORS = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => [x * 0.3, z * 0.3] as const);

/** One small ducted craft. */
function unit() {
  const g = new THREE.Group();
  add(g, box(0.3, 0.025, 0.42, 0.01), carbon, { at: [0, -0.05, 0] });
  add(g, box(0.27, 0.11, 0.36, 0.05), gloss, { at: [0, 0.02, 0.02] });
  add(g, box(0.17, 0.05, 0.2, 0.015), satin, { at: [0, 0.09, -0.03] });
  add(g, box(0.18, 0.056, 0.035, 0.01), rubber, { at: [0, 0.09, -0.03] });
  add(g, box(0.19, 0.022, 0.02, 0.008), blue, { at: [0, 0.045, 0.2] });
  lens(facing(g, [0, 0, 0.195], 'z'), 0.035);
  add(g, box(0.1, 0.018, 0.012, 0.004), blue, { at: [0, 0.03, -0.165] });
  add(g, rod(0.006, 0.16, 0.004, 6), rubber, { at: [0.1, 0.13, -0.14], turn: [-0.4, 0, 0] });
  add(g, turned([[0, 0], [0.035, 0], [0.035, 0.012], [0, 0.016]], 16), amber, { at: [0, 0.115, -0.03] });
  for (const a of [Math.PI / 4, -Math.PI / 4]) add(g, box(0.86, 0.028, 0.045, 0.01), carbon, { at: [0, -0.035, 0], turn: [0, a, 0] });
  for (const [x, z] of ROTORS) {
    add(g, rod(0.035, 0.07, 0.032, 16), gloss, { at: [x, 0, z] });
    add(g, hoop(0.163, 0.008), satin, { at: [x, 0.055, z] });
    add(g, hoop(0.163, 0.005), steel, { at: [x, 0.005, z] });
    for (const a of around(6)) add(g, block(0.008, 0.06, 0.012), satin, { at: [x + Math.cos(a) * 0.163, 0.03, z + Math.sin(a) * 0.163] });
    add(g, rod(0.008, 0.08, 0.008, 6), rubber, { at: [x, -0.08, z] });
  }
  return (bake(g) as THREE.Group).children as THREE.Mesh[];
}

/** Swarm: many small drones holding a formation and making way for the cursor. A click changes formation. */
export function swarm(count = 20): Machine {
  const root = new THREE.Group();
  root.rotation.set(0.42, -0.35, 0);
  root.scale.setScalar(0.8);
  // One craft, drawn `count` times.
  const instanced = (g: THREE.BufferGeometry, m: THREE.Material, n: number) => {
    const mesh = new THREE.InstancedMesh(g, m, n);
    mesh.frustumCulled = false;
    mesh.userData.live = true;
    root.add(mesh);
    return mesh;
  };
  const meshes = unit().map((mesh) => instanced(mesh.geometry, mesh.material as THREE.Material, count));
  const blade = satin.clone();
  blade.side = THREE.DoubleSide;
  const props = instanced(propeller(0.148, 0.03, 3), blade, count * 4);
  const links = new THREE.LineSegments(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * count * 3), 3)),
    new THREE.LineBasicMaterial({ color: 0x2aa5ee, transparent: true, opacity: 0.35 }),
  );
  links.frustumCulled = false;
  links.userData.live = true;
  root.add(links);

  const side = Math.ceil(Math.sqrt(count));
  const formations: ((i: number, t: number) => [number, number, number])[] = [
    (i) => [((i % side) - (side - 1) / 2) * 1.02, 0, (Math.floor(i / side) - (Math.ceil(count / side) - 1) / 2) * 1.02], // grid
    (i, t) => { // double ring
      const outer = i % 5 < 3;
      const a = (i / count) * Math.PI * 2 + t * (outer ? 0.25 : -0.25);
      const r = outer ? 2.35 : 1.25;
      return [Math.cos(a) * r, outer ? 0 : 0.8, Math.sin(a) * r];
    },
    (i, t) => { // helix
      const a = (i / count) * Math.PI * 4 + t * 0.4;
      return [Math.cos(a) * 1.6, (i / (count - 1) - 0.5) * 3.4, Math.sin(a) * 1.6];
    },
    (i) => { // arrowhead
      const row = Math.ceil(i / 2);
      return [(i % 2 ? 1 : -1) * row * 0.3, 0.1 * row - 0.5, 2 - row * 0.44];
    },
  ];
  let shape = 0, since = 0;
  const craft = Array.from({ length: count }, (_, i) => ({ p: new THREE.Vector3(...formations[0](i, 0)), v: new THREE.Vector3() }));
  const goal = new THREE.Vector3(), push = new THREE.Vector3(), m = new THREE.Matrix4(), spin = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), local = new THREE.Vector3();
  return {
    root,
    update({ t, dt, aim, kicked }) {
      since += dt;
      if (kicked || since > 7) { shape = (shape + 1) % formations.length; since = 0; }
      root.updateMatrixWorld();
      if (root.parent) root.worldToLocal(root.parent.localToWorld(local.copy(aim)));
      craft.forEach(({ p, v }, i) => {
        goal.set(...formations[shape](i, t));
        goal.y += Math.sin(t * 1.3 + i * 1.7) * 0.05;
        push.copy(p).sub(local);
        const d = push.length();
        if (d < 1.3) goal.addScaledVector(push, (1.3 - d) / Math.max(d, 0.2));
        goal.sub(p).multiplyScalar(6).addScaledVector(v, -3.4);
        v.addScaledVector(goal, dt);
        p.addScaledVector(v, dt);
        q.setFromEuler(e.set(clamp(goal.z * 0.09, -0.5, 0.5), 0, clamp(-goal.x * 0.09, -0.5, 0.5)));
        m.compose(p, q, one);
        meshes.forEach((mesh) => mesh.setMatrixAt(i, m));
        ROTORS.forEach(([x, z], k) => {
          spin.makeRotationY((k % 3 ? 1 : -1) * (t * 31 + i)).setPosition(x, 0.045, z).premultiply(m);
          props.setMatrixAt(i * 4 + k, spin);
        });
      });
      meshes.forEach((mesh) => (mesh.instanceMatrix.needsUpdate = true));
      props.instanceMatrix.needsUpdate = true;
      const line = links.geometry.attributes.position as THREE.BufferAttribute;
      let n = 0;
      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          if (craft[i].p.distanceToSquared(craft[j].p) > 1.5 || n + 2 > line.count) continue;
          line.setXYZ(n++, craft[i].p.x, craft[i].p.y, craft[i].p.z);
          line.setXYZ(n++, craft[j].p.x, craft[j].p.y, craft[j].p.z);
        }
      }
      links.geometry.setDrawRange(0, n);
      line.needsUpdate = true;
    },
  };
}
