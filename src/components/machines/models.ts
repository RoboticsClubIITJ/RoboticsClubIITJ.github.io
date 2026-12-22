import * as THREE from 'three';
import { QUARTER, add, amber, ball, blue, box, clamp, ease, gloss, group, ring, rod, satin, steel, type Machine } from './kit';

/* ── Manipulator: solves its own joint angles to reach the cursor. A click closes the gripper. ── */
export function arm(): Machine {
  const root = new THREE.Group();
  const L1 = 1.75, L2 = 1.6;
  const base = group(root, [0, -2.1, 0]);
  add(base, rod(0.95, 0.2, 0.85), satin);
  add(base, ring(0.86, 0.018), blue, { at: [0, 0.11, 0], turn: [QUARTER, 0, 0] });
  const turret = group(base, [0, 0.12, 0]);
  add(turret, rod(0.62, 0.5, 0.5), gloss, { at: [0, 0.25, 0] });
  add(turret, box(0.2, 0.75, 0.7, 0.1), gloss, { at: [0.34, 0.72, 0] });
  add(turret, box(0.2, 0.75, 0.7, 0.1), gloss, { at: [-0.34, 0.72, 0] });

  const joint = (parent: THREE.Object3D, r: number, w: number) => {
    add(parent, rod(r, w), satin, { turn: [0, 0, QUARTER] });
    add(parent, rod(r * 0.72, w + 0.05), steel, { turn: [0, 0, QUARTER] });
    add(parent, rod(r * 0.5, w + 0.07), gloss, { turn: [0, 0, QUARTER] });
  };
  const shoulder = group(turret, [0, 0.85, 0]);
  joint(shoulder, 0.34, 0.96);
  add(shoulder, box(0.42, L1, 0.46, 0.2), gloss, { at: [0, L1 / 2, 0] });
  add(shoulder, box(0.05, L1 * 0.5, 0.05, 0.02), blue, { at: [0, L1 / 2, 0.225] });
  const elbow = group(shoulder, [0, L1, 0]);
  joint(elbow, 0.29, 0.62);
  add(elbow, box(0.32, L2 - 0.2, 0.34, 0.15), gloss, { at: [0, L2 / 2, 0] });
  add(elbow, rod(0.06, L2 - 0.5), steel, { at: [0, L2 / 2, -0.24] });
  const wrist = group(elbow, [0, L2, 0]);
  joint(wrist, 0.2, 0.44);
  add(wrist, rod(0.15, 0.3, 0.19), satin, { at: [0, 0.27, 0] });
  add(wrist, ring(0.17, 0.02), blue, { at: [0, 0.4, 0], turn: [QUARTER, 0, 0] });
  add(wrist, box(0.62, 0.14, 0.24), gloss, { at: [0, 0.5, 0] });
  const fingers = [-1, 1].map((side) => {
    const f = group(wrist, [side * 0.24, 0.56, 0]);
    add(f, box(0.09, 0.42, 0.18, 0.04), steel, { at: [0, 0.2, 0] });
    add(f, box(0.12, 0.09, 0.18, 0.03), satin, { at: [-side * 0.05, 0.42, 0] });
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
      grip = ease(grip, shut ? 0.1 : 0.24, 14, dt);
      turret.rotation.y = yaw;
      shoulder.rotation.x = a1;
      elbow.rotation.x = a2;
      wrist.rotation.x = 1.75 - a1 - a2; // keeps the tool level
      wrist.rotation.y = ease(wrist.rotation.y, yaw * 0.6, 4, dt);
      fingers.forEach(({ f, side }) => (f.position.x = side * grip));
    },
  };
}

/* ── Quadcopter: flown by a position controller, so it banks to move. A click is a gust it must fight. ── */
export function drone(): Machine {
  const root = new THREE.Group();
  const craft = group(root);
  craft.scale.setScalar(1.12);
  add(craft, box(1.05, 0.34, 1.35, 0.16), gloss);
  add(craft, box(0.7, 0.16, 0.95, 0.08), satin, { at: [0, 0.22, -0.05] });
  add(craft, box(0.5, 0.035, 0.06, 0.015), blue, { at: [0, 0.03, 0.675] });
  add(craft, ball(0.035), amber, { at: [0.33, 0.03, 0.665] });
  add(craft, ball(0.035), amber, { at: [-0.33, 0.03, 0.665] });
  const gimbal = group(craft, [0, -0.32, 0.4]);
  add(gimbal, ball(0.19), gloss);
  add(gimbal, rod(0.11, 0.12), steel, { at: [0, 0, 0.16], turn: [QUARTER, 0, 0] });
  add(gimbal, rod(0.075, 0.13), blue, { at: [0, 0, 0.162], turn: [QUARTER, 0, 0] });
  const blur = new THREE.MeshBasicMaterial({ color: 0xa8c8dc, transparent: true, opacity: 0.09, side: THREE.DoubleSide, depthWrite: false });
  const props: THREE.Group[] = [];
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const angle = Math.atan2(sx, sz);
    const spar = group(craft);
    spar.rotation.y = angle;
    add(spar, box(0.13, 0.1, 1.5, 0.04), satin, { at: [0, 0.02, 0.98] });
    const motor = group(spar, [0, 0.06, 1.72]);
    add(motor, rod(0.17, 0.26, 0.15), gloss);
    add(motor, rod(0.155, 0.05), steel, { at: [0, 0.14, 0] });
    add(motor, ring(0.172, 0.012), sz > 0 ? blue : steel, { at: [0, -0.06, 0], turn: [QUARTER, 0, 0] });
    add(motor, new THREE.CircleGeometry(0.86, 48), blur, { at: [0, 0.2, 0], turn: [-QUARTER, 0, 0] });
    const prop = group(motor, [0, 0.2, 0]);
    add(prop, box(1.68, 0.018, 0.12, 0.008), satin, { turn: [0.14, 0, 0] });
    props.push(prop);
    add(spar, rod(0.03, 0.55), satin, { at: [0, -0.3, 1.1], turn: [0.25, 0, 0] });
  }
  const pos = new THREE.Vector3(), vel = new THREE.Vector3(), acc = new THREE.Vector3();
  let spin = 0;
  return {
    root,
    update({ t, dt, aim, kicked }) {
      if (kicked) vel.set((Math.random() < 0.5 ? -1 : 1) * 5, 2.2, -2);
      acc.set(clamp(aim.x, -2.6, 2) * 0.62 - pos.x, aim.y * 0.5 + Math.sin(t * 1.4) * 0.07 - pos.y, -pos.z).multiplyScalar(7).addScaledVector(vel, -3.6);
      vel.addScaledVector(acc, dt);
      pos.addScaledVector(vel, dt);
      craft.position.copy(pos);
      const s = 1 - Math.exp(-9 * dt);
      craft.rotation.z += (clamp(-acc.x * 0.075, -0.75, 0.75) - craft.rotation.z) * s;
      craft.rotation.x += (0.32 + clamp(acc.z * 0.06, -0.5, 0.5) - clamp(aim.y * 0.05, -0.2, 0.2) - craft.rotation.x) * s;
      craft.rotation.y += (-0.45 + aim.x * 0.16 - craft.rotation.y) * (1 - Math.exp(-3 * dt));
      gimbal.rotation.x = -craft.rotation.x * 0.8;
      spin += dt * 34;
      props.forEach((p, i) => (p.rotation.y = i % 3 ? spin : -spin));
    },
  };
}

/* ── Swarm: many small drones holding a formation and making way for the cursor. A click changes formation. ── */
export function swarm(count = 20): Machine {
  const root = new THREE.Group();
  root.rotation.set(0.42, -0.35, 0);
  root.scale.setScalar(0.8);
  // One low-cost craft, drawn `count` times.
  const parts: [THREE.BufferGeometry, THREE.Material][] = [
    [box(0.34, 0.16, 0.44, 0.07), gloss],
    [box(0.86, 0.035, 0.05, 0.015).rotateY(Math.PI / 4), satin],
    [box(0.86, 0.035, 0.05, 0.015).rotateY(-Math.PI / 4), satin],
    [box(0.2, 0.045, 0.02, 0.01).translate(0, 0.01, 0.222), blue],
    [box(0.2, 0.05, 0.26, 0.02).translate(0, 0.09, -0.03), steel],
  ];
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    parts.push([rod(0.045, 0.09).translate(x * 0.3, 0.03, z * 0.3), gloss], [ring(0.15, 0.009).rotateX(QUARTER).translate(x * 0.3, 0.07, z * 0.3), satin]);
  }
  const meshes = parts.map(([g, m]) => {
    const mesh = new THREE.InstancedMesh(g, m, count);
    mesh.frustumCulled = false;
    root.add(mesh);
    return mesh;
  });
  const links = new THREE.LineSegments(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * count * 3), 3)),
    new THREE.LineBasicMaterial({ color: 0x2aa5ee, transparent: true, opacity: 0.35 }),
  );
  links.frustumCulled = false;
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
  const goal = new THREE.Vector3(), push = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), local = new THREE.Vector3();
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
      });
      meshes.forEach((mesh) => (mesh.instanceMatrix.needsUpdate = true));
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

/* ── Wheeled quadruped: rolls on the spot and leans to look at the cursor. A click makes it hop. ── */
export function quadruped(): Machine {
  const root = new THREE.Group();
  const T = 0.92, S = 0.92, WHEEL = 0.34;
  const yawed = group(root, [0, -0.1, 0]);
  const body = group(yawed);
  add(body, box(1, 0.5, 2.3, 0.2), gloss);
  add(body, box(0.72, 0.14, 1.5, 0.06), satin, { at: [0, 0.29, -0.1] });
  add(body, rod(0.17, 0.14), gloss, { at: [0, 0.43, 0.5] });
  add(body, ring(0.172, 0.014), blue, { at: [0, 0.43, 0.5], turn: [QUARTER, 0, 0] });
  add(body, box(0.035, 0.05, 1.7, 0.015), blue, { at: [0.505, 0.02, 0] });
  add(body, box(0.035, 0.05, 1.7, 0.015), blue, { at: [-0.505, 0.02, 0] });
  const head = group(body, [0, 0.08, 1.2]);
  add(head, box(0.74, 0.42, 0.5, 0.17), gloss, { at: [0, 0, 0.14] });
  add(head, box(0.52, 0.12, 0.05, 0.02), blue, { at: [0, 0.02, 0.385] });
  add(head, rod(0.035, 0.06), amber, { at: [0.13, 0.02, 0.4], turn: [QUARTER, 0, 0] });
  add(head, rod(0.035, 0.06), amber, { at: [-0.13, 0.02, 0.4], turn: [QUARTER, 0, 0] });

  const legs = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz]) => {
    const hip = group(body, [sx * 0.62, -0.05, sz * 0.88]);
    add(hip, rod(0.24, 0.3), satin, { turn: [0, 0, QUARTER] });
    add(hip, rod(0.15, 0.33), steel, { turn: [0, 0, QUARTER] });
    const thigh = group(hip, [sx * 0.2, 0, 0]);
    add(thigh, box(0.18, T + 0.2, 0.3, 0.09), gloss, { at: [0, -T / 2, 0] });
    const knee = group(thigh, [0, -T, 0]);
    add(knee, rod(0.14, 0.24), steel, { turn: [0, 0, QUARTER] });
    add(knee, box(0.12, S, 0.17, 0.06), satin, { at: [0, -S / 2, 0] });
    const wheel = group(knee, [sx * 0.12, -S, 0]);
    add(wheel, new THREE.TorusGeometry(WHEEL - 0.09, 0.09, 18, 48), satin, { turn: [0, QUARTER, 0] });
    add(wheel, rod(0.2, 0.1), steel, { turn: [0, 0, QUARTER] });
    for (let i = 0; i < 3; i++) add(wheel, box(0.05, 0.5, 0.05, 0.02), steel, { turn: [(i * Math.PI) / 3, 0, 0] });
    return { hip, thigh, knee, wheel, sx, sz };
  });
  const floor = group(yawed, [0, -1.78, 0]);
  add(floor, ring(2.1, 0.008), blue, { turn: [QUARTER, 0, 0] });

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

/* ── LiDAR: a spinning scanner that paints the room around it in points. A click sends a full pulse. ── */
export function lidar(): Machine {
  const root = new THREE.Group();
  root.position.y = -0.35;
  const sensor = group(root, [0, -0.2, 0]);
  add(sensor, rod(0.62, 0.16, 0.56), satin, { at: [0, -0.62, 0] });
  add(sensor, rod(0.5, 0.3), gloss, { at: [0, -0.4, 0] });
  const rotor = group(sensor);
  add(rotor, rod(0.52, 0.5), gloss, { at: [0, 0.02, 0] });
  add(rotor, rod(0.535, 0.13), satin, { at: [0, 0.04, 0] });
  add(rotor, box(0.3, 0.12, 0.05, 0.02), blue, { at: [0, 0.04, 0.53] });
  add(rotor, ring(0.505, 0.016), steel, { at: [0, 0.27, 0], turn: [QUARTER, 0, 0] });
  add(sensor, rod(0.5, 0.1, 0.42), gloss, { at: [0, 0.33, 0] });

  // Cast rays into a simple room: floor, four walls, three pillars, two crates.
  const hits: number[] = [];
  const boxes: [number, number, number, number, number][] = [ // x, z, half x, half z, height
    [-2.6, -1.4, 0.28, 0.28, 3.4], [2.7, -1.9, 0.28, 0.28, 3.4], [0.6, -3, 0.28, 0.28, 3.4], [-1.7, 1.7, 0.55, 0.4, 0.8], [2.2, 1.2, 0.45, 0.6, 1.15],
  ];
  const floorY = -1.35, W = 4.1, D = 3.9;
  for (let ringI = 0; ringI < 46; ringI++) {
    const tilt = -0.95 + (ringI / 45) * 1.42;
    for (let k = 0; k < 380; k++) {
      const a = (k / 380) * Math.PI * 2;
      const dx = Math.sin(a), dz = Math.cos(a), dy = Math.tan(tilt);
      let d = Math.min(W / Math.abs(dx || 1e-6), D / Math.abs(dz || 1e-6));
      if (dy < 0) d = Math.min(d, (floorY + 0.15) / dy);
      for (const [bx, bz, hx, hz, bh] of boxes) {
        const x1 = (bx - hx) / (dx || 1e-6), x2 = (bx + hx) / (dx || 1e-6), z1 = (bz - hz) / (dz || 1e-6), z2 = (bz + hz) / (dz || 1e-6);
        const near = Math.max(Math.min(x1, x2), Math.min(z1, z2)), far = Math.min(Math.max(x1, x2), Math.max(z1, z2));
        if (near < far && near > 0 && near < d && near * dy - 0.15 < floorY + bh) d = near;
      }
      const y = d * dy - 0.15;
      if (y > 2 || d < 0.9) continue;
      const jitter = 1 + (Math.sin(k * 91.7 + ringI * 47.3) * 43758.5453 % 1) * 0.006;
      hits.push(dx * d * jitter, y, dz * d * jitter);
    }
  }
  const sweep = { value: 0 }, pulse = { value: 99 }, size = { value: 3 };
  const cloud = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(hits, 3)),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { sweep, pulse, size },
      vertexShader: `
        uniform float sweep, pulse, size; varying float glow; varying float high;
        void main() {
          float age = mod(sweep - atan(position.x, position.z), 6.28318) / 6.28318;
          float r = length(position.xz);
          glow = 0.3 + 0.7 * pow(1.0 - age, 5.0) + smoothstep(0.5, 0.0, abs(r - pulse));
          high = clamp((position.y + 1.35) / 3.2, 0.0, 1.0);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = size * (10.0 / -mv.z) * (0.75 + 0.5 * glow);
        }`,
      fragmentShader: `
        varying float glow; varying float high;
        void main() {
          if (length(gl_PointCoord - 0.5) > 0.5) discard;
          vec3 c = mix(vec3(0.16, 0.58, 0.95), vec3(0.78, 0.9, 0.98), high);
          gl_FragColor = vec4(c, min(1.0, glow));
        }`,
    }),
  );
  cloud.frustumCulled = false;
  root.add(cloud);
  let tilt = 0.5, yaw = 0;
  return {
    root,
    update({ t, dt, aim, kicked }) {
      if (kicked) pulse.value = 0;
      pulse.value += dt * 4.5;
      sweep.value = (t * 2.4) % (Math.PI * 2);
      rotor.rotation.y = sweep.value;
      size.value = 2.7 * Math.min(window.devicePixelRatio || 1, 1.75);
      yaw = ease(yaw, aim.x * 0.22 + t * 0.05, 3, dt);
      tilt = ease(tilt, clamp(0.5 - aim.y * 0.09, 0.2, 0.85), 3, dt);
      root.rotation.set(tilt, yaw, 0);
    },
  };
}

/* ── Ground station: keeps its dish on the cursor. A click transmits. ── */
export function dish(): Machine {
  const root = new THREE.Group();
  const base = group(root, [0, -2, 0]);
  add(base, rod(0.95, 0.18, 0.85), satin);
  add(base, ring(0.86, 0.016), blue, { at: [0, 0.1, 0], turn: [QUARTER, 0, 0] });
  const mast = group(base, [0, 0.1, 0]);
  add(mast, rod(0.42, 0.95, 0.27), gloss, { at: [0, 0.47, 0] });
  add(mast, box(1.15, 0.3, 0.5, 0.12), gloss, { at: [0, 1, -0.05] });
  for (const s of [-1, 1]) add(mast, box(0.18, 0.95, 0.42, 0.08), gloss, { at: [s * 0.5, 1.4, -0.05] });
  const head = group(mast, [0, 1.65, -0.05]);
  add(head, rod(0.2, 1.24), steel, { turn: [0, 0, QUARTER] });
  add(head, box(0.62, 0.62, 0.6, 0.2), gloss, { at: [0, 0, 0.05] });
  // Parabola, opening towards +z
  const curve = Array.from({ length: 28 }, (_, i) => { const r = 0.08 + (i / 27) * 1.75; return new THREE.Vector2(r, 0.21 * r * r); });
  const shell = gloss.clone();
  shell.side = THREE.DoubleSide;
  add(head, new THREE.LatheGeometry(curve, 80), shell, { at: [0, 0, 0.36], turn: [QUARTER, 0, 0] });
  add(head, ring(1.83, 0.035), steel, { at: [0, 0, 1.06] });
  for (const r of [0.7, 1.25]) add(head, ring(r, 0.008), steel, { at: [0, 0, 0.375 + 0.21 * r * r] });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + QUARTER;
    const from = new THREE.Vector3(Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0.85), to = new THREE.Vector3(0, 0, 1.75);
    const strut = add(head, rod(0.022, from.distanceTo(to), 0.022, 10), steel);
    strut.position.copy(from).lerp(to, 0.5);
    strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  }
  add(head, rod(0.13, 0.26, 0.09), gloss, { at: [0, 0, 1.78], turn: [QUARTER, 0, 0] });
  add(head, ball(0.055), amber, { at: [0, 0, 1.93] });
  const signals = Array.from({ length: 4 }, () => {
    const material = new THREE.MeshBasicMaterial({ color: 0x2aa5ee, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    return { mesh: add(head, ring(1, 0.012), material), material, age: 9 };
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

export const models = { arm, drone, swarm, quadruped, lidar, dish };
export type MachineName = keyof typeof models;
