import * as THREE from 'three';
import { ease, type Machine } from './kit';
import { models, type MachineName } from './models';

const FOV = 30;
const DISTANCE = 11;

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

export type Stage = { show: (name: MachineName) => void; dispose: () => void };

/**
 * Runs one canvas. It only draws while it is on screen. On wide screens the machine stands on the
 * right, leaving the left for text; on narrow ones it is centred. `count` sets the size of the swarm.
 */
export function createStage(canvas: HTMLCanvasElement, first: MachineName, { still, count }: { still: boolean; count?: number }): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  const scene = new THREE.Scene();
  const env = studio(renderer);
  scene.environment = env;
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(-4, 6, 6);
  const rim = new THREE.DirectionalLight(0x59b6f0, 2.2);
  rim.position.set(5, 3, -5);
  scene.add(key, rim);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.set(0, 0.35, DISTANCE);
  camera.lookAt(0, 0, 0);

  const place = new THREE.Group();
  scene.add(place);
  const built = new Map<MachineName, Machine & { holder: THREE.Group; up: number }>();
  const get = (name: MachineName) => {
    let machine = built.get(name);
    if (!machine) {
      const model = name === 'swarm' ? models.swarm(count) : models[name]();
      const holder = new THREE.Group();
      holder.add(model.root);
      place.add(holder);
      machine = { ...model, holder, up: 0 };
      built.set(name, machine);
    }
    return machine;
  };
  let current = first;
  get(first);

  let viewW = 1, viewH = 1, visible = false, raf = 0, last = 0, t = 0;
  let pointer: { x: number; y: number } | null = null;
  let kicked = false;
  const aim = new THREE.Vector3(1.4, 0.8, 1.6);

  const tick = (dt: number) => {
    t += dt;
    // With no cursor the machines follow a slow figure of eight.
    let tx = Math.sin(t * 0.55) * 1.9, ty = 0.35 + Math.sin(t * 1.1) * 0.8;
    if (pointer) {
      tx = ((pointer.x * viewW) / 2 - place.position.x) / place.scale.x;
      ty = ((pointer.y * viewH) / 2 - place.position.y) / place.scale.x;
    }
    aim.set(ease(aim.x, THREE.MathUtils.clamp(tx, -4, 4), 7, dt), ease(aim.y, THREE.MathUtils.clamp(ty, -2.4, 2.8), 7, dt), 1.6);
    for (const [name, machine] of built) {
      const on = name === current;
      machine.up = ease(machine.up, on ? 1 : 0, on ? 4.5 : 7, dt);
      machine.holder.visible = machine.up > 0.02;
      if (!machine.holder.visible) continue;
      machine.holder.scale.setScalar(0.55 + 0.45 * machine.up);
      machine.holder.position.y = -(1 - machine.up) * viewH * 0.85;
      machine.update({ t, dt, aim, kicked: kicked && on });
    }
    kicked = false;
  };
  const render = () => renderer.render(scene, camera);
  /** Reduced motion: let the machine settle into a pose without showing it move. */
  const pose = () => {
    for (let i = 0; i < 150; i++) tick(1 / 50);
    render();
  };
  const frame = (now: number) => {
    raf = visible ? requestAnimationFrame(frame) : 0;
    const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
    last = now;
    tick(dt);
    render();
  };

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    viewH = 2 * DISTANCE * Math.tan((FOV * Math.PI) / 360);
    viewW = viewH * camera.aspect;
    const wide = w >= 1024;
    place.position.x = wide ? Math.min(viewW * 0.25, 3.4) : 0;
    place.scale.setScalar(Math.min(1, viewW / (wide ? 9.2 : 5.4)));
    if (still) pose();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !raf && !still) raf = requestAnimationFrame(frame);
  });
  io.observe(canvas);

  const inside = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1;
    const y = 1 - ((e.clientY - r.top) / r.height) * 2;
    return { x, y, hit: Math.abs(x) <= 1 && Math.abs(y) <= 1 };
  };
  const onMove = (e: PointerEvent) => {
    if (!visible || e.pointerType === 'touch') return;
    const p = inside(e);
    pointer = p.hit ? p : null;
  };
  const onDown = (e: PointerEvent) => {
    if (visible && inside(e).hit) kicked = true;
  };
  if (!still) {
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
  }

  return {
    show(name) {
      current = name;
      get(name);
      if (still) pose();
    },
    dispose() {
      cancelAnimationFrame(raf);
      visible = false;
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      scene.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      env.dispose();
      renderer.dispose();
    },
  };
}
