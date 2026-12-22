import * as THREE from 'three';
import {
  QUARTER, add, amber, around, block, blue, bolts, box, cable, clamp, dark, ease, facing, glass, gloss, group, hoop, lens, live, part, rod, rubber, satin, steel, turned, type Machine,
} from '../kit';

/** LiDAR: a spinning scanner that paints the room around it in points. A click sends a full pulse. */
export function lidar(): Machine {
  const root = new THREE.Group();
  root.position.y = -0.35;
  const sensor = group(root, [0, -0.2, 0]);
  /* Foot plate, heat sink and connector */
  add(sensor, turned([[0, -0.74], [0.74, -0.74], [0.76, -0.72], [0.76, -0.67], [0.74, -0.65], [0.58, -0.65], [0.55, -0.62], [0, -0.62]], 64), satin);
  bolts(sensor, 8, 0.665, 0.035, -0.65, Math.PI / 8);
  add(sensor, turned([[0, -0.62], [0.42, -0.62], [0.42, -0.3], [0.5, -0.28], [0.5, -0.24], [0, -0.24]], 56), gloss);
  for (const angle of around(44)) add(part(sensor, [0, 0, 0], [0, angle, 0]), block(0.014, 0.28, 0.1), satin, { at: [0, -0.45, 0.45] });
  add(sensor, hoop(0.5, 0.012), blue, { at: [0, -0.26, 0] });
  const plug = facing(sensor, [0.12, -0.46, 0.44], 'z');
  add(plug, box(0.24, 0.12, 0.2, 0.03), gloss);
  add(plug, turned([[0, 0.05], [0.07, 0.05], [0.07, 0.1], [0.055, 0.11], [0.055, 0.17], [0.035, 0.2], [0, 0.2]], 24), steel);
  add(sensor, cable([[0.12, -0.46, 0.62], [0.13, -0.5, 0.8], [0.3, -0.74, 0.95], [0.85, -0.76, 0.85], [1.25, -0.76, 0.3], [1.3, -0.76, -0.5]], 0.032), rubber);
  [0, 1, 2].forEach((i) => add(sensor, rod(0.014, 0.012), i ? blue : amber, { at: [-0.12 - i * 0.05, -0.44, 0.505], turn: [QUARTER, 0, 0] }));
  /* Spinning head: dark window, emitter and receiver lenses, balance weights */
  const rotor = group(sensor);
  add(rotor, turned([[0, -0.23], [0.5, -0.23], [0.52, -0.2], [0.52, -0.13], [0.495, -0.12], [0.495, 0.17], [0.52, 0.18], [0.52, 0.24], [0.49, 0.27], [0, 0.27]], 72), gloss);
  add(rotor, turned([[0.49, -0.115], [0.505, -0.115], [0.505, 0.165], [0.49, 0.165]], 72), glass);
  add(rotor, box(0.42, 0.24, 0.05, 0.02), dark, { at: [0, 0.025, 0.49] });
  for (const x of [-0.1, 0.1]) lens(facing(rotor, [x, 0.025, 0.505], 'z'), 0.07);
  for (let i = 0; i < 8; i++) add(rotor, block(0.018, 0.012, 0.01), i % 3 ? steel : blue, { at: [0, -0.06 + i * 0.024, 0.517] });
  add(rotor, box(0.34, 0.02, 0.02, 0.008), blue, { at: [0, 0.12, 0.51] });
  for (const angle of around(3, 0.5)) add(part(rotor, [0, 0, 0], [0, angle + 1.2, 0]), box(0.16, 0.05, 0.03, 0.01), steel, { at: [0, 0.21, 0.515] });
  /* Fixed cap with cooling grooves */
  add(sensor, turned([[0, 0.28], [0.5, 0.28], [0.5, 0.33], [0.46, 0.38], [0.4, 0.4], [0.4, 0.385], [0.34, 0.385], [0.34, 0.41], [0.28, 0.41], [0.28, 0.395], [0.22, 0.395], [0.22, 0.42], [0, 0.42]], 64), gloss);
  add(sensor, hoop(0.488, 0.009), steel, { at: [0, 0.345, 0] });
  bolts(sensor, 6, 0.37, 0.022, 0.385);
  bolts(sensor, 3, 0.12, 0.022, 0.42);

  // Cast rays into a simple room: floor, four walls, pillars, crates, shelves and steps.
  const hits: number[] = [];
  const boxes: [number, number, number, number, number][] = [ // x, z, half x, half z, height
    [-2.6, -1.4, 0.28, 0.28, 3.4], [2.7, -1.9, 0.28, 0.28, 3.4], [0.6, -3, 0.28, 0.28, 3.4], [-1.7, 1.7, 0.55, 0.4, 0.8], [2.2, 1.2, 0.45, 0.6, 1.15], [2.2, 1.2, 0.28, 0.35, 1.6],
    [-3.7, 0.2, 0.3, 1.1, 0.5], [-3.85, 0.2, 0.2, 1.1, 1.6], [0.2, 3.4, 1, 0.2, 0.3], [0.2, 3.65, 1, 0.2, 0.6], [-1, -3.5, 0.45, 0.25, 2.1],
  ];
  const floorY = -1.35, W = 4.1, D = 3.9;
  for (let ringI = 0; ringI < 60; ringI++) {
    const tilt = -0.95 + (ringI / 59) * 1.42;
    for (let k = 0; k < 460; k++) {
      const a = (k / 460) * Math.PI * 2;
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
  const cloud = live(new THREE.Points(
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
  ));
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
      size.value = 2.4 * Math.min(window.devicePixelRatio || 1, 1.75);
      yaw = ease(yaw, aim.x * 0.22 + t * 0.05, 3, dt);
      tilt = ease(tilt, clamp(0.5 - aim.y * 0.09, 0.2, 0.85), 3, dt);
      root.rotation.set(tilt, yaw, 0);
    },
  };
}
