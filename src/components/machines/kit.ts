import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/** What every machine gets each frame. `aim` is the cursor (or a slow idle path) in the machine's own space. */
export type Input = { t: number; dt: number; aim: THREE.Vector3; kicked: boolean };
export type Machine = { root: THREE.Object3D; update: (input: Input) => void };

/* One set of materials for all machines, matched to the black-gloss robot on the home page. */
export const gloss = new THREE.MeshPhysicalMaterial({ color: 0x0a0c0e, metalness: 0.35, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.08 });
export const satin = new THREE.MeshStandardMaterial({ color: 0x171b1f, metalness: 0.6, roughness: 0.5 });
export const steel = new THREE.MeshStandardMaterial({ color: 0x9db3c1, metalness: 1, roughness: 0.28 });
export const blue = new THREE.MeshBasicMaterial({ color: 0x2aa5ee, toneMapped: false });
export const amber = new THREE.MeshBasicMaterial({ color: 0xffe600, toneMapped: false });

type Place = { at?: [number, number, number]; turn?: [number, number, number] };

export function add(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, { at = [0, 0, 0], turn = [0, 0, 0] }: Place = {}) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.rotation.set(...turn);
  parent.add(mesh);
  return mesh;
}
export function group(parent: THREE.Object3D, at: [number, number, number] = [0, 0, 0]) {
  const g = new THREE.Group();
  g.position.set(...at);
  parent.add(g);
  return g;
}
export const box = (w: number, h: number, d: number, r = 0.06) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const rod = (r: number, h: number, r2 = r, sides = 40) => new THREE.CylinderGeometry(r2, r, h, sides);
export const ball = (r: number) => new THREE.SphereGeometry(r, 40, 28);
export const ring = (r: number, tube: number) => new THREE.TorusGeometry(r, tube, 14, 72);

/** Frame-rate independent smoothing towards a target. */
export const ease = (from: number, to: number, rate: number, dt: number) => to + (from - to) * Math.exp(-rate * dt);
export const clamp = THREE.MathUtils.clamp;
export const QUARTER = Math.PI / 2;
