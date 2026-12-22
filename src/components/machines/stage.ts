import * as THREE from 'three';
import { bake, clamp, ease, type Machine } from './kit';
import { models, type MachineName } from './models';

const FOV = 30;
const DISTANCE = 11;
const VIEW_H = 2 * DISTANCE * Math.tan((FOV * Math.PI) / 360);

/** A dark studio with a few strip lights, so the black gloss shows long clean highlights. */
function studio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  const strip = (w: number, h: number, x: number, y: number, z: number, power: number, color = 0xffffff) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  strip(2.2, 7, -6, 2.5, 3, 7);
  strip(1.4, 7, 6.5, 2, 1, 9, 0xa9d3ee);
  strip(8, 1.6, 0, 7, 0.5, 5);
  strip(5, 1, 0, -5, 4, 0.7, 0x7fb4d6);
  strip(1, 5, 3, 1, -7, 8, 0x59b6f0);
  strip(1, 5, -4, 1, -7, 6);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromScene(room, 0.02).texture;
  pmrem.dispose();
  return texture;
}

type Actor = { canvas: HTMLCanvasElement; paper: CanvasRenderingContext2D; scene: THREE.Scene; camera: THREE.PerspectiveCamera; w: number; h: number; visible: boolean; tick: (dt: number) => void; resize: () => void };

/**
 * One graphics context draws every machine on the site and copies each picture into that machine's
 * own canvas. Lights, materials and compiled shaders are shared, so a second machine costs little,
 * and moving between pages does not start over. Only machines on screen are drawn, and the
 * resolution steps down by itself when a computer cannot keep up.
 */
function createStudio() {
  const surface = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas: surface, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const env = studio(renderer);
  const actors = new Set<Actor>();
  let raf = 0, last = 0, W = 0, H = 0;
  let sharp = (navigator.hardwareConcurrency || 8) <= 4 ? 1 : 1.5;
  let slow = 0, seen = 0;

  const ratio = () => Math.min(window.devicePixelRatio || 1, sharp);
  const draw = (a: Actor) => {
    if (!a.w || !a.h) return;
    if (a.w > W || a.h > H) {
      W = Math.max(W, a.w);
      H = Math.max(H, a.h);
      renderer.setSize(W, H, false);
    }
    renderer.setViewport(0, H - a.h, a.w, a.h); // top left corner of the surface
    renderer.setScissor(0, H - a.h, a.w, a.h);
    renderer.setScissorTest(true);
    renderer.render(a.scene, a.camera);
    a.paper.clearRect(0, 0, a.w, a.h);
    a.paper.drawImage(surface, 0, 0, a.w, a.h, 0, 0, a.w, a.h);
  };
  const frame = (now: number) => {
    const shown = [...actors].filter((a) => a.visible);
    raf = shown.length ? requestAnimationFrame(frame) : 0;
    const gap = now - last;
    last = now;
    const dt = Math.min(0.04, gap / 1000 || 0.016);
    for (const a of shown) { a.tick(dt); draw(a); }
    if (gap > 200) return; // the tab was away
    seen++;
    if (gap > 24) slow++;
    if (seen >= 50) {
      if (slow > 25 && sharp > 0.75) {
        sharp = Math.min(sharp, window.devicePixelRatio || 1) * 0.8;
        actors.forEach((a) => a.resize());
      }
      seen = slow = 0;
    }
  };
  return {
    env, actors, ratio, draw,
    prepare: (a: Actor) => renderer.compileAsync(a.scene, a.camera),
    wake() {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
  };
}
let shared: ReturnType<typeof createStudio> | null = null;
/** Sets up the graphics context ahead of the first machine, as a step of its own. */
export const warmUp = () => { shared ??= createStudio(); };

/** A soft dark pool under machines that stand on the floor. */
function shadow(y: number) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 5.6).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 p; void main() { p = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 p; void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, 0.75 * smoothstep(1.0, 0.1, length(p))); }',
    }),
  );
  mesh.position.y = y;
  mesh.renderOrder = -1;
  return mesh;
}
const FLOOR: Partial<Record<MachineName, number>> = { arm: -2.2, quadruped: -1.9, dish: -2.1 };

export type Stage = { dispose: () => void };
export type StageOptions = {
  still: boolean;
  /** Size of the swarm. */
  count?: number;
  /** On wide screens, stand on the right and leave the left for text. */
  aside?: boolean;
  /** Called when the machine is ready to be seen. */
  onReady: () => void;
};

/** Puts one machine on one canvas. */
export function createStage(canvas: HTMLCanvasElement, name: MachineName, { still, count, aside, onReady }: StageOptions): Stage {
  const studio = (shared ??= createStudio());
  const scene = new THREE.Scene();
  scene.environment = studio.env;
  const key = new THREE.DirectionalLight(0xffffff, 2);
  key.position.set(-4, 6, 6);
  const rim = new THREE.DirectionalLight(0x59b6f0, 2.2);
  rim.position.set(5, 3, -5);
  scene.add(key, rim);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.set(0, 0.35, DISTANCE);
  camera.lookAt(0, 0, 0);

  const place = new THREE.Group();
  scene.add(place);
  const machine: Machine = name === 'swarm' ? models.swarm(count) : models[name]();
  bake(machine.root);
  place.add(machine.root);
  const floor = FLOOR[name];
  if (floor !== undefined) place.add(shadow(floor));

  let viewW = 1, t = 0, kicked = false, ready = false, gone = false;
  let pointer: { x: number; y: number } | null = null;
  const aim = new THREE.Vector3(1.4, 0.8, 1.6);

  const actor: Actor = {
    canvas, scene, camera, paper: canvas.getContext('2d')!, w: 0, h: 0, visible: false,
    tick(dt) {
      t += dt;
      // With no cursor the machines follow a slow figure of eight.
      let tx = Math.sin(t * 0.55) * 1.9, ty = 0.35 + Math.sin(t * 1.1) * 0.8;
      if (pointer) {
        tx = ((pointer.x * viewW) / 2 - place.position.x) / place.scale.x;
        ty = ((pointer.y * VIEW_H) / 2 - place.position.y) / place.scale.x;
      }
      aim.set(ease(aim.x, clamp(tx, -4, 4), 7, dt), ease(aim.y, clamp(ty, -2.4, 2.8), 7, dt), 1.6);
      machine.update({ t, dt, aim, kicked });
      kicked = false;
    },
    resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      actor.w = canvas.width = Math.round(w * studio.ratio());
      actor.h = canvas.height = Math.round(h * studio.ratio());
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      viewW = VIEW_H * camera.aspect;
      const wide = aside && w >= 1024;
      place.position.x = wide ? Math.min(viewW * 0.25, 3.4) : 0;
      place.scale.setScalar(Math.min(aside ? 1 : 1.12, viewW / (wide ? 9.2 : 5.4)));
      if (ready) studio.draw(actor);
    },
  };
  actor.resize();
  // Shaders compile in the background; the machine fades in once they are done, already in its pose.
  studio.prepare(actor).catch(() => {}).then(() => {
    if (gone) return;
    for (let i = 0; i < (still ? 150 : 40); i++) actor.tick(1 / 50);
    ready = true;
    studio.draw(actor);
    studio.actors.add(actor);
    if (actor.visible) studio.wake();
    onReady();
  });

  const ro = new ResizeObserver(() => actor.resize());
  ro.observe(canvas);
  const io = new IntersectionObserver(([entry]) => {
    actor.visible = entry.isIntersecting && !still;
    if (actor.visible && ready) studio.wake();
  });
  io.observe(canvas);

  const inside = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1;
    const y = 1 - ((e.clientY - r.top) / r.height) * 2;
    return { x, y, hit: Math.abs(x) <= 1 && Math.abs(y) <= 1 };
  };
  const onMove = (e: PointerEvent) => {
    if (!actor.visible || e.pointerType === 'touch') return;
    const p = inside(e);
    pointer = p.hit ? p : null;
  };
  const onDown = (e: PointerEvent) => {
    if (actor.visible && inside(e).hit) kicked = true;
  };
  if (!still) {
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
  }

  return {
    dispose() {
      gone = true;
      studio.actors.delete(actor);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      scene.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    },
  };
}
