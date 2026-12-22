import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

/** What every machine gets each frame. `aim` is the cursor (or a slow idle path) in the machine's own space. */
export type Input = { t: number; dt: number; aim: THREE.Vector3; kicked: boolean };
export type Machine = { root: THREE.Object3D; update: (input: Input) => void };
export type V3 = [number, number, number];

export const QUARTER = Math.PI / 2;
export const clamp = THREE.MathUtils.clamp;
/** Frame-rate independent smoothing towards a target. */
export const ease = (from: number, to: number, rate: number, dt: number) => to + (from - to) * Math.exp(-rate * dt);
/** `n` evenly spaced angles around a circle. */
export const around = (n: number, start = 0) => Array.from({ length: n }, (_, i) => start + (i / n) * Math.PI * 2);

/* ── Materials: one set for all machines, matched to the black-gloss robot on the home page ── */

/** Twill weave, drawn once. */
function weave() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const over = (x + y) % 4 < 2;
      const fade = over ? g.createLinearGradient(x * 16, 0, x * 16 + 16, 0) : g.createLinearGradient(0, y * 16, 0, y * 16 + 16);
      const [edge, mid] = over ? ['#2a3138', '#6b7781'] : ['#101316', '#2c3339'];
      fade.addColorStop(0, edge);
      fade.addColorStop(0.5, mid);
      fade.addColorStop(1, edge);
      g.fillStyle = fade;
      g.fillRect(x * 16, y * 16, 16, 16);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
export const gloss = new THREE.MeshPhysicalMaterial({ color: 0x0a0c0e, metalness: 0.35, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.08 });
export const satin = new THREE.MeshStandardMaterial({ color: 0x262d34, metalness: 0.6, roughness: 0.46 });
export const steel = new THREE.MeshStandardMaterial({ color: 0x9db3c1, metalness: 1, roughness: 0.28 });
export const carbon = new THREE.MeshStandardMaterial({ map: weave(), metalness: 0.45, roughness: 0.34 });
export const rubber = new THREE.MeshStandardMaterial({ color: 0x101214, metalness: 0, roughness: 0.85 });
export const dark = new THREE.MeshStandardMaterial({ color: 0x030405, metalness: 0.2, roughness: 0.75 });
export const copper = new THREE.MeshStandardMaterial({ color: 0xb4713d, metalness: 1, roughness: 0.38 });
export const glass = new THREE.MeshStandardMaterial({ color: 0x0b2c46, metalness: 0.9, roughness: 0.06 });
export const blue = new THREE.MeshBasicMaterial({ color: 0x2aa5ee, toneMapped: false });
export const amber = new THREE.MeshBasicMaterial({ color: 0xffe600, toneMapped: false });

/* ── Structure ── */

type Place = { at?: V3; turn?: V3 };
export function add(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, { at = [0, 0, 0], turn = [0, 0, 0] }: Place = {}) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.rotation.set(...turn);
  parent.add(mesh);
  return mesh;
}
/** Something that moves on its own: a joint, a wheel, a rotor. */
export function group(parent: THREE.Object3D, at: V3 = [0, 0, 0]) {
  const g = new THREE.Group();
  g.position.set(...at);
  parent.add(g);
  return g;
}
/** A fixed sub-assembly. It is melted into the joint that carries it. */
export function part(parent: THREE.Object3D, at: V3 = [0, 0, 0], turn: V3 = [0, 0, 0]) {
  const g = group(parent, at);
  g.rotation.set(...turn);
  g.userData.fixed = true;
  return g;
}
const TOWARDS = { x: [0, 0, -QUARTER], '-x': [0, 0, QUARTER], z: [QUARTER, 0, 0], '-z': [-QUARTER, 0, 0], y: [0, 0, 0], '-y': [Math.PI, 0, 0] } satisfies Record<string, V3>;
/** A fixed sub-assembly whose own "up" points along the given axis. */
export const facing = (parent: THREE.Object3D, at: V3, axis: keyof typeof TOWARDS) => part(parent, at, TOWARDS[axis]);

/** Texture coordinates from size in space, so the weave is equally fine on every part. */
function measureUV(g: THREE.BufferGeometry) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(n.getX(i)), y = Math.abs(n.getY(i)), z = Math.abs(n.getZ(i));
    const [u, v] = x > y && x > z ? [p.getZ(i), p.getY(i)] : y > z ? [p.getX(i), p.getZ(i)] : [p.getX(i), p.getY(i)];
    uv.setXY(i, u * 4.5, v * 4.5);
  }
}
/**
 * Joins everything that moves together into one mesh per material. Hundreds of bolts, fins and
 * cables then cost the graphics card a few dozen draws instead of a few hundred.
 */
export function bake(root: THREE.Object3D) {
  const joints: THREE.Object3D[] = [];
  root.traverse((o) => { if (!(o as THREE.Mesh).isMesh && !o.userData.fixed) joints.push(o); });
  for (const joint of joints) {
    const piles = new Map<THREE.Material, THREE.BufferGeometry[]>();
    const used: THREE.Object3D[] = [];
    const collect = (node: THREE.Object3D, matrix: THREE.Matrix4) => {
      for (const child of node.children) {
        const mesh = child as THREE.Mesh;
        if (child.userData.live || (!mesh.isMesh && !child.userData.fixed)) continue;
        child.updateMatrix();
        const m = matrix.clone().multiply(child.matrix);
        if (mesh.isMesh) {
          const g = mesh.geometry.clone();
          if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
          if (mesh.material === carbon) measureUV(g);
          g.applyMatrix4(m);
          const pile = piles.get(mesh.material as THREE.Material) ?? [];
          pile.push(g);
          piles.set(mesh.material as THREE.Material, pile);
        }
        collect(child, m);
        if (node === joint) used.push(child);
      }
    };
    collect(joint, new THREE.Matrix4());
    joint.remove(...used);
    piles.forEach((pile, material) => {
      joint.add(new THREE.Mesh(mergeGeometries(pile), material));
      pile.forEach((g) => g.dispose());
    });
  }
  return root;
}
/** Keeps a mesh out of `bake`, because the machine changes it while running. */
export function live<T extends THREE.Object3D>(o: T) {
  o.userData.live = true;
  return o;
}

/* ── Shapes ── */

export const box = (w: number, h: number, d: number, r = 0.06) => new RoundedBoxGeometry(w, h, d, r < 0.03 ? 1 : 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const block = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const rod = (r: number, h: number, r2 = r, sides = r < 0.06 ? 14 : 36) => new THREE.CylinderGeometry(r2, r, h, sides);
export const ball = (r: number) => new THREE.SphereGeometry(r, r < 0.08 ? 14 : 32, r < 0.08 ? 10 : 22);
export const ring = (r: number, tube: number) => new THREE.TorusGeometry(r, tube, 8, 60);
/** Lies flat, around the vertical axis. */
export const hoop = (r: number, tube: number) => ring(r, tube).rotateX(QUARTER);
/** A turned part, from its outline [radius, height] listed bottom to top. Edges stay crisp. */
export const turned = (outline: [number, number][], sides = 48) =>
  toCreasedNormals(new THREE.LatheGeometry(outline.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y)), sides), 0.5);

const hole = (x: number, y: number, r: number) => new THREE.Path().absarc(x, y, r, 0, Math.PI * 2, true);
/** A machined plate between two round ends, with lightening holes [distance along, radius]. Lies in XY, centred in depth. */
export function link(r1: number, r2: number, length: number, depth: number, holes: [number, number][] = []) {
  const tilt = Math.asin(clamp((r1 - r2) / length, -1, 1));
  const shape = new THREE.Shape();
  shape.absarc(0, 0, r1, Math.PI - tilt, Math.PI * 2 + tilt, false);
  shape.absarc(0, length, r2, tilt, Math.PI - tilt, false);
  shape.closePath();
  shape.holes.push(...holes.map(([y, r]) => hole(0, y, r)));
  return cut(shape, depth);
}
/** Extrudes an outline with a fine bevel, centred in depth. */
export function cut(shape: THREE.Shape, depth: number, bevel = 0.012) {
  return new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, bevel - depth / 2);
}
/** Turns a plate drawn in XY to face sideways. */
export const sideways = (g: THREE.BufferGeometry) => g.rotateY(QUARTER);

/** A cable through the given points. `ribbed` makes it a corrugated conduit. */
export function cable(points: V3[], r: number, ribbed = false) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const steps = ribbed ? Math.round(curve.getLength() / (r * 0.42)) : points.length * 8;
  const g = new THREE.TubeGeometry(curve, steps, r, ribbed ? 10 : 8);
  if (ribbed) {
    const p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      if (Math.floor(i / 11) % 2) continue;
      p.setXYZ(i, p.getX(i) - n.getX(i) * r * 0.24, p.getY(i) - n.getY(i) * r * 0.24, p.getZ(i) - n.getZ(i) * r * 0.24);
    }
    g.computeVertexNormals();
  }
  return g;
}

/* ── Details every machine shares ── */

/** Socket-head bolts on a circle, heads up. */
export function bolts(parent: THREE.Object3D, n: number, circle: number, r: number, y = 0, start = 0) {
  for (const a of around(n, start)) screw(parent, [Math.cos(a) * circle, y, Math.sin(a) * circle], r);
}
export function screw(parent: THREE.Object3D, [x, y, z]: V3, r: number) {
  add(parent, new THREE.CylinderGeometry(r * 0.92, r, r * 0.9, 12), steel, { at: [x, y + r * 0.45, z] });
  add(parent, new THREE.CylinderGeometry(r * 0.5, r * 0.5, 0.004, 6), dark, { at: [x, y + r * 0.9, z] });
}
/** A row of cooling slots, long side across x, stacked along z, facing up. */
export function vent(parent: THREE.Object3D, n: number, w: number, step: number) {
  for (let i = 0; i < n; i++) add(parent, box(w, 0.012, step * 0.5, 0.005), dark, { at: [0, 0, (i - (n - 1) / 2) * step] });
}
/** A servo motor standing on its flange: finned housing, bolted cap, connector and a status ring. */
export function servo(parent: THREE.Object3D, r: number, h: number) {
  add(parent, turned([[0, 0], [r * 1.12, 0], [r * 1.12, h * 0.1], [r, h * 0.14], [r, h * 0.8], [r * 0.94, h * 0.84], [r * 0.94, h * 0.95], [r * 0.86, h], [r * 0.5, h], [r * 0.46, h * 0.96], [0, h * 0.96]]), gloss);
  for (let i = 0; i < 6; i++) add(parent, turned([[r * 0.98, 0], [r * 1.09, 0], [r * 1.09, h * 0.03], [r * 0.98, h * 0.03]], 40), satin, { at: [0, h * (0.24 + i * 0.085), 0] });
  add(parent, hoop(r * 0.945, r * 0.035), blue, { at: [0, h * 0.895, 0] });
  bolts(parent, 6, r * 0.7, r * 0.075, h);
  bolts(parent, 8, r * 1.055, r * 0.04, h * 0.1);
  add(parent, rod(r * 0.2, h * 0.05), steel, { at: [0, h * 0.98, 0] });
}
/** The flange of a gearbox: stepped rings with a bolt circle. */
export function flange(parent: THREE.Object3D, r: number, h: number, n = 10) {
  add(parent, turned([[0, 0], [r, 0], [r, h * 0.45], [r * 0.95, h * 0.6], [r * 0.66, h * 0.6], [r * 0.62, h], [r * 0.3, h], [r * 0.27, h * 0.7], [0, h * 0.7]]), steel);
  add(parent, turned([[r * 0.68, h * 0.55], [r * 0.93, h * 0.55], [r * 0.93, h * 0.66], [r * 0.68, h * 0.66]]), satin);
  bolts(parent, n, r * 0.805, r * 0.065, h * 0.66);
}
/** A camera lens looking up. */
export function lens(parent: THREE.Object3D, r: number) {
  add(parent, turned([[0, 0], [r, 0], [r, r * 0.7], [r * 0.93, r * 0.78], [r * 0.8, r * 0.78], [r * 0.74, r * 0.5], [0, r * 0.5]], 32), satin);
  add(parent, hoop(r * 0.86, r * 0.05), steel, { at: [0, r * 0.78, 0] });
  add(parent, new THREE.SphereGeometry(r * 1.05, 24, 8, 0, Math.PI * 2, 0, 0.78), glass, { at: [0, r * -0.12, 0] });
  add(parent, hoop(r * 0.4, r * 0.03), blue, { at: [0, r * 0.88, 0] });
}
/** One twisted, cambered propeller blade pair, flat around the vertical axis. */
export function propeller(radius: number, chord: number, blades = 2) {
  const one = (a: number) => {
    const g = new THREE.PlaneGeometry(1, 1, 18, 5);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const s = p.getX(i) + 0.5, c = p.getY(i); // along the blade, across it
      const width = chord * (0.45 + 1.5 * Math.pow(s, 0.6) * (1 - s * 0.72)) * (s > 0.94 ? 1 - (s - 0.94) * 9 : 1);
      const twist = 0.62 - 0.46 * s;
      const x = c * width, y = (0.25 - c * c) * width * 0.35;
      p.setXYZ(i, radius * (0.06 + 0.94 * s), x * Math.sin(twist) + y, -x * Math.cos(twist) + s * s * chord * 0.35);
    }
    g.computeVertexNormals();
    return g.rotateY(a);
  };
  return mergeGeometries(around(blades).map(one));
}
