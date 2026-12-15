// Live hero background: the game's own world generator and mesher, orbiting the spawn like the title screen.
import * as THREE from './three.js';
import { World, WX, WZ } from './world.js';
import { buildChunk, materials, uniforms, CHUNK } from './mesher.js';

export async function start(canvas, onReady) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 600);

  // the same early-morning sky the title screen uses
  const sky = new THREE.Color(0x0b1236).lerp(new THREE.Color(0x8fd0ff), 0.62).lerp(new THREE.Color(0xff9a5a), 0.08);
  renderer.setClearColor(sky);
  uniforms.daylight.value = 0.82;
  uniforms.fogColor.value.copy(sky);
  uniforms.fogNear.value = 70; uniforms.fogFar.value = 140;
  uniforms.playerPos.value.set(0, -100, 0);

  const cc = document.createElement('canvas'); cc.width = cc.height = 64; const g = cc.getContext('2d');
  for (let i = 0; i < 26; i++) { g.fillStyle = '#fff'; g.fillRect(Math.random() * 56 | 0, Math.random() * 56 | 0, 4 + Math.random() * 10 | 0, 2 + Math.random() * 5 | 0); }
  const ct = new THREE.CanvasTexture(cc); ct.magFilter = THREE.NearestFilter; ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(4, 4);
  const clouds = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshBasicMaterial({ map: ct, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
  clouds.rotation.x = -Math.PI / 2; clouds.position.set(WX / 2, 105, WZ / 2); scene.add(clouds);

  const world = new World(20241214);
  await world.generate();
  const c = world.landmarks.spawn || [WX / 2, 40, WZ / 2];
  // only mesh what the orbiting camera can see
  const R = 120;
  const nx = WX / CHUNK, nz = WZ / CHUNK;
  const todo = [];
  for (let cz = 0; cz < nz; cz++) for (let cx = 0; cx < nx; cx++) {
    const d = Math.hypot((cx + .5) * CHUNK - c[0], (cz + .5) * CHUNK - c[2]);
    if (d < R) todo.push([d, cx, cz]);
  }
  todo.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < todo.length; i++) {
    const { solid, water } = buildChunk(world, todo[i][1], todo[i][2]);
    if (solid) scene.add(new THREE.Mesh(solid, materials.solid));
    if (water) { const m = new THREE.Mesh(water, materials.water); m.renderOrder = 1; scene.add(m); }
    if (i % 6 === 5) await new Promise(r => setTimeout(r, 0));
  }

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize); resize();

  let visible = true, t = 14, last = performance.now();
  new IntersectionObserver(e => { visible = e[0].isIntersecting; last = performance.now(); }).observe(canvas);
  const frame = now => {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    const a = t * 0.05;
    camera.position.set(c[0] + Math.cos(a) * 46, c[1] + 22, c[2] + Math.sin(a) * 46);
    camera.lookAt(c[0], c[1] + 2, c[2]);
    uniforms.time.value = t;
    ct.offset.x = t * 0.004;
    renderer.render(scene, camera);
  };
  requestAnimationFrame(frame);
  onReady();
}
