// The island heals as Number Crystals come home. At 0 crystals the Glitch has drained the color
// out of Cubeland: the world is grey-purple, the mist is thick and glitch static floats in the air.
// Each crystal brings back color and view distance, sends a beam of light into the sky from its
// pedestal and turns glitch static into sparkles (fireflies at night). All 6 add a rainbow.
import * as THREE from 'three';
import { clamp, lerp } from './util.js';

const N = 260, BOX = 36; // floating motes around the player
const additive = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, fog: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });

let glow = null; // soft round dot for sparkles and fireflies
function glowTex() {
  if (glow) return glow;
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
  const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 32, 32); return (glow = new THREE.CanvasTexture(c));
}
function motes(color, size, opacity, round) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(N * 3);
  for (let i = 0; i < N * 3; i++) p[i] = (Math.random() - 0.5) * BOX;
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({ color, size, sizeAttenuation: true, transparent: true, opacity, depthWrite: false, fog: true, map: round ? glowTex() : null, blending: round ? THREE.AdditiveBlending : THREE.NormalBlending });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.userData.vel = Array.from({ length: N }, () => [(Math.random() - .5) * .6, (Math.random() - .3) * .4, (Math.random() - .5) * .6]);
  return pts;
}

export class Restoration {
  constructor(scene) {
    this.scene = scene; this.heal = 1; this.beams = []; this.waves = [];
    this.glitch = motes(0xb44dff, 0.22, 0.85); this.sparks = motes(0xffe58a, 0.3, 0.95, true);
    scene.add(this.glitch, this.sparks);
    // rainbow: seven thin arcs
    this.rainbow = new THREE.Group();
    ['#ff4d4d', '#ff9f43', '#feca57', '#3ecf6e', '#48dbfb', '#5f6bff', '#b388ff'].forEach((c, i) => {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(130 - i * 3, 1.6, 6, 80, Math.PI), additive(c, 0.4)); arc.material.blending = THREE.NormalBlending;
      this.rainbow.add(arc);
    });
    this.rainbow.visible = false; scene.add(this.rainbow);
  }
  // crystals recovered (0-6) → how healed the island is (0-1); jump skips the slow color wash
  setTarget(crystals, jump) { this.target = clamp(crystals / 6, 0, 1); if (jump) this.heal = this.target; }
  placeRainbow(center) { this.rainbow.position.set(center[0], center[1] - 50, center[2] - 110); }
  setBeams(list) { // [[x, y, z, color], ...]
    for (const b of this.beams) { this.scene.remove(b); b.geometry.dispose(); b.material.dispose(); }
    this.beams = list.map(([x, y, z, color]) => {
      const mat = additive(color, 0.3); mat.blending = THREE.NormalBlending; // keeps its color against a bright sky
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.9, 160, 10, 1, true), mat);
      m.position.set(x, y + 80.5, z); m.userData.phase = Math.random() * 6; this.scene.add(m); return m;
    });
  }
  wave(pos, color) { // ring of light rippling out when a crystal comes home
    const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.6, 48), additive(color, 0.8));
    m.rotation.x = -Math.PI / 2; m.position.set(pos[0], pos[1] - 1.5, pos[2]); m.userData.t = 0;
    this.scene.add(m); this.waves.push(m);
  }
  update(dt, time, center, daylight, inCave) {
    if (this.target != null) this.heal = this.heal < this.target ? Math.min(this.target, this.heal + dt * 0.18) : this.target; // washes in over ~5 s per crystal
    const h = this.heal;
    for (const [pts, count, drift] of [[this.glitch, Math.round((1 - h) * N), 1], [this.sparks, Math.round(h * N * (daylight < 0.5 ? 1 : 0.5)), 0.5]]) {
      pts.geometry.setDrawRange(0, count); pts.visible = count > 0 && !inCave;
      if (!pts.visible) continue;
      const p = pts.geometry.attributes.position.array, v = pts.userData.vel;
      for (let i = 0; i < count; i++) {
        for (let k = 0; k < 3; k++) {
          let x = p[i * 3 + k] + v[i][k] * dt * drift + (pts === this.glitch ? (Math.random() - .5) * 0.05 : 0);
          const c = [center.x, center.y, center.z][k], r = x - c;
          if (r > BOX / 2) x -= BOX; else if (r < -BOX / 2) x += BOX; // keep them in a box around the player
          p[i * 3 + k] = x;
        }
      }
      pts.geometry.attributes.position.needsUpdate = true;
    }
    this.glitch.material.opacity = 0.5 + 0.4 * Math.abs(Math.sin(time * 13)); // flicker
    this.sparks.material.color.set(daylight < 0.5 ? 0xc6ff7a : 0xffe58a); // fireflies at night
    this.sparks.material.size = daylight < 0.5 ? 0.42 : 0.3;
    for (const b of this.beams) b.material.opacity = (0.3 + 0.1 * Math.sin(time * 1.6 + b.userData.phase)) * (inCave ? 0.4 : 1);
    this.rainbow.visible = h >= 0.999 && daylight > 0.45 && !inCave;
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i]; w.userData.t += dt; const t = w.userData.t;
      w.scale.setScalar(1 + t * 40); w.material.opacity = Math.max(0, 0.8 * (1 - t / 3));
      if (t > 3) { this.scene.remove(w); w.geometry.dispose(); w.material.dispose(); this.waves.splice(i, 1); }
    }
  }
}
