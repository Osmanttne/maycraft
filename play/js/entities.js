// Creatures, NPC, pets, bosses and decorations
import * as THREE from 'three';
import { moveBody } from './physics.js';
import { WX, WZ } from './world.js';

const tmpV = new THREE.Vector3();

export function faceTexture(draw, w = 32, h = 32) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.NoColorSpace;
  return t;
}
export function textSprite(text, { color = '#ffffff', bg = 'rgba(10,14,30,0.7)', size = 40, scale = 0.012 } = {}) {
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  g.font = `700 ${size}px "Fredoka", sans-serif`;
  const w = Math.ceil(g.measureText(text).width) + 24; c.width = w; c.height = size + 18;
  g.font = `700 ${size}px "Fredoka", sans-serif`;
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(text, 12, c.height / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: true, transparent: true }));
  s.scale.set(c.width * scale, c.height * scale, 1);
  return s;
}

export class Model {
  constructor() { this.group = new THREE.Group(); this.mats = []; }
  box(w, h, d, color, x, y, z, opts = {}) {
    let mat;
    if (opts.faces) mat = opts.faces.map(f => this.mat(f.color || color, f.map, opts.emissive));
    else mat = this.mat(color, opts.map, opts.emissive);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    (opts.parent || this.group).add(m);
    return m;
  }
  mat(color, map, emissive) {
    const m = new THREE.MeshLambertMaterial({ color, map: map || null });
    if (emissive) { m.emissive = new THREE.Color(emissive.color); m.emissiveIntensity = emissive.i ?? 0.5; }
    m.userData.base = new THREE.Color(color);
    this.mats.push(m); return m;
  }
  setLight(f) { for (const m of this.mats) m.color.copy(m.userData.base).multiplyScalar(f); }
}

// sample local light at a position: 0..1
export function lightFactor(game, p) {
  const [s, b] = game.world.lightAt(Math.floor(p.x), Math.floor(p.y + 0.5), Math.floor(p.z));
  const curve = l => l === 0 ? 0 : Math.pow(0.82, 15 - l);
  const d = Math.hypot(p.x - game.player.pos.x, p.y - game.player.pos.y, p.z - game.player.pos.z);
  const lamp = Math.max(0, 1 - d / game.uniformsLamp()) * 0.75;
  return Math.max(0.12, curve(s) * game.daylight, curve(b), lamp);
}

// ---------------- Glitchlings ----------------
export const MOB_KINDS = {
  glitchling: { name: 'Glitchling', color: '#9b5de5', glow: '#c58bff', size: 0.8, speed: 3.0, level: 1, xp: 15, shards: 3 },
  brute: { name: 'Glitch Brute', color: '#ff4757', glow: '#ff8a94', size: 1.15, speed: 2.4, level: 2, xp: 25, shards: 6 },
  shade: { name: 'Glitch Shade', color: '#0abde3', glow: '#7ff3ff', size: 0.9, speed: 3.6, level: 3, xp: 35, shards: 9 },
};
function glitchFace(color) {
  return faceTexture((g) => {
    g.fillStyle = color; g.fillRect(0, 0, 32, 32);
    g.fillStyle = 'rgba(255,255,255,.15)'; for (let i = 0; i < 6; i++) g.fillRect(Math.random() * 28, Math.random() * 30, 6, 2);
    g.fillStyle = '#ffffff'; g.fillRect(5, 9, 8, 8); g.fillRect(19, 9, 8, 8);
    g.fillStyle = '#111'; g.fillRect(8, 11, 4, 5); g.fillRect(20, 11, 4, 5);
    g.fillStyle = '#111'; g.fillRect(9, 22, 14, 3); g.fillStyle = '#fff'; g.fillRect(11, 22, 2, 2); g.fillRect(17, 22, 2, 2);
  });
}
export class Mob {
  constructor(kind, x, y, z) {
    this.kind = kind; this.k = MOB_KINDS[kind];
    const s = this.k.size;
    this.body = { pos: new THREE.Vector3(x, y, z), vel: new THREE.Vector3(), hw: s * 0.45, h: s, onGround: false };
    const m = new Model(); this.model = m;
    const face = glitchFace(this.k.color);
    const side = { color: this.k.color };
    this.core = m.box(s, s, s, this.k.color, 0, s / 2, 0, { faces: [side, side, side, side, { color: '#ffffff', map: face }, side], emissive: { color: this.k.glow, i: 0.35 } });
    // antenna bits
    m.box(s * 0.12, s * 0.3, s * 0.12, this.k.glow, -s * 0.25, s * 1.12, 0, { emissive: { color: this.k.glow, i: 0.8 } });
    m.box(s * 0.12, s * 0.22, s * 0.12, this.k.glow, s * 0.28, s * 1.08, 0, { emissive: { color: this.k.glow, i: 0.8 } });
    if (kind === 'brute') { m.box(s * 1.1, s * 0.15, s * 0.2, '#2d3436', 0, s * 0.85, s * 0.45); }
    this.group = m.group;
    this.hopT = Math.random(); this.hurtCD = 0; this.age = 0; this.dead = false; this.wander = Math.random() * Math.PI * 2;
    this.frozen = false;
  }
  aabb() { const p = this.body.pos, s = this.k.size; return { min: { x: p.x - s / 2, y: p.y, z: p.z - s / 2 }, max: { x: p.x + s / 2, y: p.y + s * 1.1, z: p.z + s / 2 } }; }
  update(dt, game) {
    this.age += dt;
    const p = this.body.pos, pl = game.player.pos;
    const dx = pl.x - p.x, dz = pl.z - p.z, dist = Math.hypot(dx, dz);
    const b = this.body;
    if (!this.frozen) {
      let dir = this.wander;
      const chase = dist < 20 && game.settings.mobs !== 'off';
      if (chase) dir = Math.atan2(dz, dx); else if (Math.random() < dt * 0.3) this.wander += (Math.random() - .5) * 2;
      this.hopT -= dt;
      if (b.onGround) {
        b.vel.x *= 0.8; b.vel.z *= 0.8;
        if (this.hopT <= 0) {
          const sp = chase ? this.k.speed : 1.4;
          b.vel.y = b.hitWall ? 8.5 : 6.2; b.vel.x = Math.cos(dir) * sp; b.vel.z = Math.sin(dir) * sp;
          this.hopT = chase ? 0.35 + Math.random() * 0.3 : 1 + Math.random() * 2;
        }
      }
      b.vel.y -= 24 * dt;
      moveBody(game.world, b, dt);
      p.x = Math.max(1, Math.min(WX - 1, p.x)); p.z = Math.max(1, Math.min(WZ - 1, p.z));
      this.group.rotation.y = chase ? Math.atan2(dx, dz) : Math.atan2(Math.cos(dir), Math.sin(dir));
      // touch damage
      this.hurtCD -= dt;
      if (game.settings.mobs === 'normal' && dist < 0.9 && Math.abs(pl.y - p.y) < 1.5 && this.hurtCD <= 0) {
        this.hurtCD = 1.3; game.damagePlayer(1, p);
      }
    }
    // glitch effects
    const jitter = Math.random() < 0.08 ? (Math.random() - .5) * 0.12 : 0;
    this.group.position.set(p.x + jitter, p.y, p.z);
    const squash = b.onGround ? 1 : 1.08;
    this.core.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
    this.model.setLight(lightFactor(game, p));
  }
}

// ---------------- Boss ----------------
export class Boss {
  constructor(def, x, y, z) {
    this.def = def; const s = def.size;
    this.body = { pos: new THREE.Vector3(x, y, z), vel: new THREE.Vector3(), hw: s * 0.4, h: s, onGround: false };
    const m = new Model(); this.model = m;
    const face = faceTexture((g) => {
      g.fillStyle = def.color; g.fillRect(0, 0, 32, 32);
      g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 8; i++) g.fillRect(Math.random() * 28, Math.random() * 30, 5, 2);
      g.fillStyle = '#fff'; g.fillRect(4, 8, 9, 7); g.fillRect(19, 8, 9, 7);
      g.fillStyle = '#e1004c'; g.fillRect(8, 10, 4, 4); g.fillRect(20, 10, 4, 4);
      g.fillStyle = '#111'; g.fillRect(3, 6, 10, 2); g.fillRect(19, 6, 10, 2);
      g.fillStyle = '#111'; g.fillRect(7, 21, 18, 6); g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) g.fillRect(8 + i * 4, 21, 2, 3);
    });
    const side = { color: def.color };
    this.core = m.box(s, s, s, def.color, 0, s / 2, 0, { faces: [side, side, side, side, { color: '#fff', map: face }, side], emissive: { color: def.color, i: 0.3 } });
    for (let i = 0; i < 5; i++) m.box(s * 0.15, s * 0.35, s * 0.15, '#2d3436', (i - 2) * s * 0.2, s * 1.1, -s * 0.2);
    if (def.crown) {
      m.box(s * 0.8, s * 0.15, s * 0.8, '#f7d23e', 0, s * 1.08, 0, { emissive: { color: '#f7d23e', i: 0.5 } });
      for (const [cx, cz] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3], [0, 0]]) m.box(s * 0.14, s * 0.3, s * 0.14, '#f7d23e', cx * s, s * 1.3, cz * s, { emissive: { color: '#f7d23e', i: 0.5 } });
    }
    // arms
    this.armL = m.box(s * 0.25, s * 0.6, s * 0.25, def.color, -s * 0.65, s * 0.5, 0);
    this.armR = m.box(s * 0.25, s * 0.6, s * 0.25, def.color, s * 0.65, s * 0.5, 0);
    this.group = m.group; this.t = 0; this.flash = 0; this.frozen = false; this.dead = false;
    const tag = textSprite(def.name, { color: '#ffd166', size: 44, scale: 0.016 }); tag.position.y = s * 1.75; this.group.add(tag);
  }
  aabb() { const p = this.body.pos, s = this.def.size; return { min: { x: p.x - s / 2, y: p.y, z: p.z - s / 2 }, max: { x: p.x + s / 2, y: p.y + s * 1.3, z: p.z + s / 2 } }; }
  hit() { this.flash = 0.4; }
  update(dt, game) {
    this.t += dt;
    const b = this.body, p = b.pos, pl = game.player.pos;
    const dx = pl.x - p.x, dz = pl.z - p.z, dist = Math.hypot(dx, dz);
    if (!this.frozen && dist > 4) { b.vel.x = dx / dist * 1.6; b.vel.z = dz / dist * 1.6; if (b.onGround && b.hitWall) b.vel.y = 9; }
    else { b.vel.x = 0; b.vel.z = 0; }
    b.vel.y -= 24 * dt; moveBody(game.world, b, dt);
    this.group.position.set(p.x, p.y + Math.abs(Math.sin(this.t * 3)) * 0.15, p.z);
    this.group.rotation.y = Math.atan2(dx, dz);
    this.armL.rotation.x = Math.sin(this.t * 4) * 0.6; this.armR.rotation.x = -Math.sin(this.t * 4) * 0.6;
    this.flash = Math.max(0, this.flash - dt);
    const f = lightFactor(game, p);
    this.model.setLight(this.flash > 0 ? 3 : Math.max(0.5, f));
    const s = this.flash > 0 ? 1 + Math.sin(this.t * 60) * 0.05 : 1; this.core.scale.setScalar(s);
    if (this.dying) { this.dying -= dt; this.group.scale.setScalar(Math.max(0.01, this.dying)); this.group.rotation.y += dt * 15; if (this.dying <= 0) this.dead = true; }
  }
}

// ---------------- Professor Hoot (owl NPC) ----------------
export class Sage {
  constructor(x, y, z) {
    const m = new Model(); this.model = m;
    const eyes = faceTexture((g) => {
      g.fillStyle = '#8a5a34'; g.fillRect(0, 0, 32, 32);
      g.fillStyle = '#f5e6c8'; g.fillRect(2, 6, 13, 13); g.fillRect(17, 6, 13, 13);
      g.fillStyle = '#ffb703'; g.fillRect(4, 8, 9, 9); g.fillRect(19, 8, 9, 9);
      g.fillStyle = '#111'; g.fillRect(6, 10, 5, 5); g.fillRect(21, 10, 5, 5);
      g.fillStyle = '#fff'; g.fillRect(7, 11, 2, 2); g.fillRect(22, 11, 2, 2);
      g.fillStyle = '#f29e1f'; g.fillRect(14, 18, 4, 6);
      g.strokeStyle = '#333'; g.lineWidth = 1; g.strokeRect(2.5, 6.5, 12, 12); g.strokeRect(17.5, 6.5, 12, 12); g.fillStyle = '#333'; g.fillRect(14, 11, 4, 1);
    });
    const belly = faceTexture((g) => { g.fillStyle = '#8a5a34'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#e8d2a6'; g.fillRect(6, 4, 20, 26); g.fillStyle = '#c9ae7c'; for (let y = 8; y < 28; y += 5) for (let x = 8; x < 24; x += 6) g.fillRect(x + (y % 2) * 2, y, 3, 2); });
    const br = { color: '#8a5a34' };
    m.box(0.9, 0.9, 0.7, '#8a5a34', 0, 0.55, 0, { faces: [br, br, br, br, { color: '#fff', map: belly }, br] });
    this.head = new THREE.Group(); this.head.position.set(0, 1.25, 0); m.group.add(this.head);
    m.box(0.85, 0.7, 0.7, '#8a5a34', 0, 0, 0, { parent: this.head, faces: [br, br, br, br, { color: '#fff', map: eyes }, br] });
    m.box(0.2, 0.2, 0.1, '#8a5a34', -0.33, 0.43, 0, { parent: this.head });
    m.box(0.2, 0.2, 0.1, '#8a5a34', 0.33, 0.43, 0, { parent: this.head });
    // graduation cap
    m.box(1.0, 0.08, 1.0, '#1e1e2a', 0, 0.42, 0, { parent: this.head });
    m.box(0.5, 0.16, 0.5, '#1e1e2a', 0, 0.34, 0, { parent: this.head });
    m.box(0.05, 0.3, 0.05, '#f7d23e', 0.42, 0.28, 0.42, { parent: this.head, emissive: { color: '#f7d23e', i: 0.3 } });
    this.wingL = m.box(0.15, 0.7, 0.55, '#6e4526', -0.52, 0.6, 0);
    this.wingR = m.box(0.15, 0.7, 0.55, '#6e4526', 0.52, 0.6, 0);
    m.box(0.15, 0.1, 0.25, '#f29e1f', -0.2, 0.05, 0.1); m.box(0.15, 0.1, 0.25, '#f29e1f', 0.2, 0.05, 0.1);
    this.group = m.group; this.group.position.set(x, y, z);
    this.pos = new THREE.Vector3(x, y, z);
    const tag = textSprite('Professor Hoot', { color: '#ffd166', scale: 0.008 }); tag.position.y = 2.15; this.group.add(tag);
    this.mark = textSprite('!', { color: '#ffd166', bg: 'rgba(0,0,0,0)', size: 72, scale: 0.016 }); this.mark.position.y = 2.75; this.group.add(this.mark);
    this.t = 0;
  }
  aabb() { const p = this.pos; return { min: { x: p.x - .5, y: p.y, z: p.z - .5 }, max: { x: p.x + .5, y: p.y + 1.8, z: p.z + .5 } }; }
  update(dt, game) {
    this.t += dt;
    const pl = game.player.pos;
    const yaw = Math.atan2(pl.x - this.pos.x, pl.z - this.pos.z);
    this.group.rotation.y += ((yaw - this.group.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 3);
    this.head.rotation.z = Math.sin(this.t * 1.3) * 0.08;
    this.wingL.rotation.z = Math.sin(this.t * 2) * 0.1; this.wingR.rotation.z = -Math.sin(this.t * 2) * 0.1;
    this.mark.visible = game.sageHasSomething();
    this.mark.position.y = 2.75 + Math.sin(this.t * 3) * 0.1;
    this.model.setLight(Math.max(0.55, lightFactor(game, this.pos)));
  }
}

// ---------------- Pets & critters ----------------
export class Pet {
  constructor(def, x, y, z) {
    this.def = def;
    this.body = { pos: new THREE.Vector3(x, y, z), vel: new THREE.Vector3(), hw: 0.25, h: 0.6, onGround: false };
    const m = new Model(); this.model = m;
    const face = faceTexture((g) => {
      g.fillStyle = def.body; g.fillRect(0, 0, 32, 32);
      g.fillStyle = def.accent; g.fillRect(6, 14, 20, 14);
      g.fillStyle = '#111'; g.fillRect(8, 9, 5, 6); g.fillRect(19, 9, 5, 6); g.fillStyle = '#fff'; g.fillRect(9, 10, 2, 2); g.fillRect(20, 10, 2, 2);
      g.fillStyle = def.beak || '#ff8fa3'; g.fillRect(14, 17, 4, 3);
    });
    const sd = { color: def.body };
    this.core = m.box(0.55, 0.5, 0.65, def.body, 0, 0.3, 0, { faces: [sd, sd, sd, sd, sd, sd] });
    this.head = new THREE.Group(); this.head.position.set(0, 0.62, 0.25); m.group.add(this.head);
    m.box(0.45, 0.42, 0.42, def.body, 0, 0, 0, { parent: this.head, faces: [sd, sd, sd, sd, { color: '#fff', map: face }, sd] });
    if (def.ear) { m.box(0.1, 0.14, 0.08, def.body, -0.15, 0.27, 0, { parent: this.head }); m.box(0.1, 0.14, 0.08, def.body, 0.15, 0.27, 0, { parent: this.head }); }
    if (def.antenna) m.box(0.04, 0.25, 0.04, def.accent, 0, 0.33, 0, { parent: this.head, emissive: { color: def.accent, i: 0.8 } });
    if (def.wings) { this.wl = m.box(0.4, 0.05, 0.3, def.accent, -0.4, 0.5, -0.05); this.wr = m.box(0.4, 0.05, 0.3, def.accent, 0.4, 0.5, -0.05); }
    m.box(0.12, 0.12, 0.35, def.body, 0, 0.35, -0.45);
    this.group = m.group; this.t = 0; this.happy = 0;
  }
  cheer() { this.happy = 1.2; }
  update(dt, game) {
    this.t += dt;
    const b = this.body, p = b.pos, pl = game.player.pos, yaw = game.player.yaw;
    const tx = pl.x + Math.sin(yaw + 2.4) * 1.8, tz = pl.z + Math.cos(yaw + 2.4) * 1.8;
    const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
    if (d > 20 || Math.abs(pl.y - p.y) > 10) { p.set(tx, pl.y + 0.5, tz); b.vel.set(0, 0, 0); }
    if (d > 0.6) { b.vel.x = dx / d * Math.min(5.5, d * 2.2); b.vel.z = dz / d * Math.min(5.5, d * 2.2); } else { b.vel.x *= 0.7; b.vel.z *= 0.7; }
    if (b.onGround && (b.hitWall || this.happy > 0.9)) b.vel.y = 7;
    b.vel.y -= 24 * dt; moveBody(game.world, b, dt);
    this.happy = Math.max(0, this.happy - dt);
    this.group.position.set(p.x, p.y + (b.onGround && d > 0.6 ? Math.abs(Math.sin(this.t * 12)) * 0.08 : 0), p.z);
    if (d > 0.3) this.group.rotation.y = Math.atan2(dx, dz);
    this.head.rotation.x = Math.sin(this.t * 2) * 0.1;
    if (this.wl) { this.wl.rotation.z = Math.sin(this.t * 10) * 0.5; this.wr.rotation.z = -Math.sin(this.t * 10) * 0.5; }
    this.model.setLight(lightFactor(game, p));
  }
}

export class Critter {
  constructor(x, y, z) {
    const cols = [['#f5f0e6', '#ffb8c6'], ['#a0785a', '#f5f0e6'], ['#d9d9d9', '#ffb8c6']][Math.random() * 3 | 0];
    this.body = { pos: new THREE.Vector3(x, y, z), vel: new THREE.Vector3(), hw: 0.2, h: 0.45, onGround: false };
    const m = new Model(); this.model = m;
    m.box(0.4, 0.32, 0.5, cols[0], 0, 0.2, 0);
    m.box(0.3, 0.28, 0.28, cols[0], 0, 0.42, 0.22);
    m.box(0.07, 0.25, 0.05, cols[0], -0.08, 0.66, 0.2); m.box(0.07, 0.25, 0.05, cols[0], 0.08, 0.66, 0.2);
    m.box(0.05, 0.05, 0.02, '#111', -0.08, 0.46, 0.365); m.box(0.05, 0.05, 0.02, '#111', 0.08, 0.46, 0.365);
    m.box(0.05, 0.04, 0.02, cols[1], 0, 0.4, 0.365);
    m.box(0.12, 0.12, 0.1, '#ffffff', 0, 0.28, -0.28);
    this.group = m.group; this.dir = Math.random() * 6.28; this.hopT = Math.random() * 2; this.dead = false;
  }
  aabb() { const p = this.body.pos; return { min: { x: p.x - .3, y: p.y, z: p.z - .3 }, max: { x: p.x + .3, y: p.y + .8, z: p.z + .3 } }; }
  update(dt, game) {
    const b = this.body, p = b.pos;
    this.hopT -= dt;
    if (b.onGround) { b.vel.x *= 0.7; b.vel.z *= 0.7; if (this.hopT <= 0) { if (Math.random() < .4) this.dir += (Math.random() - .5) * 2.5; b.vel.y = 5; b.vel.x = Math.cos(this.dir) * 2; b.vel.z = Math.sin(this.dir) * 2; this.hopT = 0.6 + Math.random() * 2.5; } }
    b.vel.y -= 24 * dt; moveBody(game.world, b, dt);
    if (b.hitWall) this.dir += Math.PI / 2;
    p.x = Math.max(2, Math.min(WX - 2, p.x)); p.z = Math.max(2, Math.min(WZ - 2, p.z));
    this.group.position.copy(p); this.group.rotation.y = -this.dir + Math.PI / 2;
    this.model.setLight(lightFactor(game, p));
  }
}

// Number crystal shown on a pedestal
export function makeCrystal(color) {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color), emissiveIntensity: 0.7, transparent: true, opacity: 0.92 });
  const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), mat); m.scale.y = 1.5; g.add(m);
  const halo = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.4 }));
  halo.scale.y = 1.5; g.add(halo);
  g.userData.spin = (t) => { m.rotation.y = t; halo.rotation.y = -t * 0.6; g.position.y = g.userData.baseY + Math.sin(t * 1.5) * 0.12; };
  return g;
}
