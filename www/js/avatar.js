// Explorer avatar: options, blocky 3D model, and the editor's spinning preview
import * as THREE from 'three';
import { Model, faceTexture } from './entities.js';

const SWATCH = (...c) => c.map(v => [v, v]);
// Each option: [value, label]. `lock` marks items earned by reaching a Math Rank.
export const AVATAR_OPTIONS = [
  { key: 'skin', name: 'Skin', color: true, opts: SWATCH('#fde3d0', '#f6cfae', '#e8b48a', '#d39a6a', '#b07646', '#8d5a34', '#6b4226', '#4a2d1a') },
  { key: 'hair', name: 'Hair style', opts: [['none', 'None'], ['short', 'Short'], ['long', 'Long'], ['ponytail', 'Ponytail'], ['pigtails', 'Pigtails'], ['bun', 'Bun'], ['curly', 'Curly'], ['spiky', 'Spiky']] },
  { key: 'hairColor', name: 'Hair color', color: true, opts: SWATCH('#1f1a17', '#4a2e1c', '#7a4a26', '#c8913f', '#f2d27a', '#b5462b', '#e8e4dc', '#ff7eb6', '#7c5cff', '#3fb6ff', '#3ecf8e') },
  { key: 'eyes', name: 'Eyes', color: true, opts: SWATCH('#5a3a22', '#2f6fd6', '#2f9e44', '#7a7f8a', '#8e44ad', '#e8590c') },
  { key: 'face', name: 'Face', opts: [['smile', 'Smile'], ['grin', 'Big grin'], ['freckles', 'Freckles'], ['blush', 'Rosy cheeks'], ['cool', 'Cool']] },
  { key: 'glasses', name: 'Glasses', opts: [['none', 'None'], ['round', 'Round'], ['sun', 'Sunglasses'], ['star', 'Star glasses', 3]] },
  { key: 'shirt', name: 'Shirt color', color: true, opts: SWATCH('#e03131', '#f08c00', '#fcc419', '#37b24d', '#1c7ed6', '#7048e8', '#e64980', '#f1f3f5', '#343a40', '#0ca678') },
  { key: 'pattern', name: 'Shirt design', opts: [['plain', 'Plain'], ['stripes', 'Stripes'], ['star', 'Star'], ['heart', 'Heart'], ['pi', 'π', 4], ['lightning', 'Lightning', 6]] },
  { key: 'pants', name: 'Pants color', color: true, opts: SWATCH('#364fc7', '#1d3557', '#495057', '#212529', '#8d6e63', '#c2255c', '#2b8a3e', '#e9ecef') },
  { key: 'shoes', name: 'Shoes', color: true, opts: SWATCH('#f8f9fa', '#212529', '#e03131', '#1c7ed6', '#f783ac', '#fcc419', '#7a4a26') },
  { key: 'hat', name: 'Hat', opts: [['none', 'None'], ['cap', 'Cap'], ['beanie', 'Beanie'], ['bow', 'Bow'], ['flowers', 'Flower crown'], ['bunny', 'Bunny ears'], ['cat', 'Cat ears'], ['wizard', 'Wizard hat', 5], ['crown', 'Gold crown', 8]] },
  { key: 'back', name: 'On your back', opts: [['none', 'Nothing'], ['backpack', 'Backpack'], ['cape', 'Hero cape', 2], ['wings', 'Fairy wings', 7]] },
];
export const DEFAULT_AVATAR = { skin: '#f6cfae', hair: 'long', hairColor: '#4a2e1c', eyes: '#5a3a22', face: 'smile', glasses: 'none', shirt: '#7048e8', pattern: 'star', pants: '#364fc7', shoes: '#f8f9fa', hat: 'none', back: 'none' };

export const optionLock = (o) => o[2] || 0; // rank needed, 0 = free
export function randomAvatar(rank) {
  const a = {};
  for (const g of AVATAR_OPTIONS) { const ok = g.opts.filter(o => optionLock(o) <= rank); a[g.key] = ok[Math.random() * ok.length | 0][0]; }
  if (Math.random() < 0.6) a.hat = 'none'; if (Math.random() < 0.6) a.glasses = 'none'; if (Math.random() < 0.5) a.back = 'none';
  return a;
}
export const fixAvatar = (a) => Object.assign({}, DEFAULT_AVATAR, a || {});

function shade(hex, f) {
  const c = new THREE.Color(hex); c.multiplyScalar(f); return '#' + c.getHexString();
}

function faceCanvas(a) {
  return faceTexture((g) => {
    const P = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    P(0, 0, 16, 16, a.skin);
    // eyes
    P(3, 8, 3, 2, '#ffffff'); P(10, 8, 3, 2, '#ffffff');
    P(4, 8, 2, 2, a.eyes); P(10, 8, 2, 2, a.eyes); P(5, 8, 1, 1, '#111'); P(10, 8, 1, 1, '#111');
    P(3, 7, 3, 1, shade(a.hairColor, a.hair === 'none' ? 0.6 : 1)); P(10, 7, 3, 1, shade(a.hairColor, a.hair === 'none' ? 0.6 : 1));
    // mouth
    const lip = shade(a.skin, 0.55);
    if (a.face === 'grin') { P(5, 11, 6, 2, '#7a2230'); P(6, 11, 4, 1, '#ffffff'); }
    else if (a.face === 'cool') P(6, 12, 5, 1, lip);
    else { P(5, 11, 1, 1, lip); P(6, 12, 4, 1, lip); P(10, 11, 1, 1, lip); }
    if (a.face === 'freckles') for (const [x, y] of [[3, 10], [5, 10], [4, 11], [11, 10], [13, 10], [12, 11]]) P(x, y, 1, 1, shade(a.skin, 0.72));
    if (a.face === 'blush' || a.face === 'grin') { P(2, 10, 2, 1, '#ff8fa3'); P(12, 10, 2, 1, '#ff8fa3'); }
    // glasses drawn right on the face
    if (a.glasses === 'round') { g.strokeStyle = '#2b2b2b'; g.lineWidth = 1; g.strokeRect(2.5, 6.5, 5, 4); g.strokeRect(8.5, 6.5, 5, 4); P(7, 8, 2, 1, '#2b2b2b'); }
    if (a.glasses === 'sun') { P(2, 7, 5, 3, '#111'); P(9, 7, 5, 3, '#111'); P(7, 7, 2, 1, '#111'); P(3, 7, 1, 1, '#666'); P(10, 7, 1, 1, '#666'); }
    if (a.glasses === 'star') for (const cx of [4, 11]) { P(cx - 2, 8, 5, 1, '#ff4fd8'); P(cx, 6, 1, 5, '#ff4fd8'); P(cx - 1, 7, 3, 3, '#ff4fd8'); P(cx, 8, 1, 1, '#fff'); }
    // fringe
    if (a.hair !== 'none') {
      const hc = a.hairColor;
      if (a.hair === 'spiky') { P(0, 0, 16, 4, hc); for (let x = 0; x < 16; x += 3) P(x, 4, 2, 1, hc); }
      else if (a.hair === 'curly') { P(0, 0, 16, 5, hc); for (let x = 0; x < 16; x += 2) P(x, 5, 1, 1, hc); }
      else { P(0, 0, 16, 4, hc); P(0, 4, 4, 2, hc); P(12, 4, 4, 1, hc); P(0, 6, 2, 4, hc); P(14, 5, 2, 4, hc); }
    }
  }, 16, 16);
}
function shirtCanvas(a, front) {
  return faceTexture((g) => {
    const P = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    P(0, 0, 16, 16, a.shirt);
    const dark = shade(a.shirt, 0.72), light = a.shirt === '#f1f3f5' ? '#adb5bd' : '#ffffff';
    if (a.pattern === 'stripes') for (let y = 1; y < 16; y += 4) P(0, y, 16, 2, a.shirt === '#f1f3f5' ? '#1c7ed6' : light);
    if (front) {
      P(5, 0, 6, 1, dark);
      if (a.pattern === 'star') { const c = '#ffd43b'; P(7, 4, 2, 7, c); P(4, 6, 8, 2, c); P(5, 8, 6, 2, c); P(5, 10, 2, 2, c); P(9, 10, 2, 2, c); }
      if (a.pattern === 'heart') { const c = '#ff6b9a'; P(4, 5, 3, 2, c); P(9, 5, 3, 2, c); P(4, 7, 8, 2, c); P(5, 9, 6, 1, c); P(6, 10, 4, 1, c); P(7, 11, 2, 1, c); }
      if (a.pattern === 'pi') { P(4, 5, 8, 2, light); P(5, 7, 2, 5, light); P(9, 7, 2, 5, light); P(11, 11, 1, 1, light); }
      if (a.pattern === 'lightning') { const c = '#ffd43b'; P(8, 3, 3, 2, c); P(7, 5, 3, 2, c); P(6, 7, 5, 2, c); P(7, 9, 3, 2, c); P(6, 11, 2, 2, c); }
    }
  }, 16, 16);
}

// The explorer, standing with feet at y=0 and facing +z. About 1.8 blocks tall.
export class AvatarModel {
  constructor(a) {
    a = fixAvatar(a);
    const m = new Model(); this.model = m;
    const root = new THREE.Group(); m.group.add(root); root.scale.setScalar(0.94);
    const mat0 = m.mat.bind(m);
    m.mat = (color, map, emissive) => { const mm = mat0(color, map, emissive); if (emissive) mm.userData.glow = true; if (map) mm.emissiveMap = map; return mm; };
    const skin = { color: a.skin }, shirt = { color: a.shirt }, pants = { color: a.pants };
    // legs
    this.legs = [-1, 1].map(s => {
      const g = new THREE.Group(); g.position.set(s * 0.125, 0.72, 0); root.add(g);
      m.box(0.24, 0.56, 0.24, a.pants, 0, -0.28, 0, { parent: g });
      m.box(0.25, 0.16, 0.27, a.shoes, 0, -0.64, 0.01, { parent: g });
      return g;
    });
    // body
    const front = shirtCanvas(a, true), side = shirtCanvas(a, false);
    m.box(0.5, 0.72, 0.26, a.shirt, 0, 1.08, 0, { faces: [{ map: side, color: '#fff' }, { map: side, color: '#fff' }, shirt, shirt, { map: front, color: '#fff' }, { map: side, color: '#fff' }] });
    // arms
    this.arms = [-1, 1].map(s => {
      const g = new THREE.Group(); g.position.set(s * 0.36, 1.4, 0); root.add(g);
      m.box(0.22, 0.42, 0.22, a.shirt, 0, -0.19, 0, { parent: g });
      m.box(0.2, 0.3, 0.2, a.skin, 0, -0.55, 0, { parent: g });
      return g;
    });
    // head
    const head = new THREE.Group(); head.position.set(0, 1.7, 0); root.add(head); this.head = head;
    m.box(0.5, 0.5, 0.5, a.skin, 0, 0, 0, { parent: head, faces: [skin, skin, skin, skin, { map: faceCanvas(a), color: '#fff' }, skin] });
    this.hair(m, head, a);
    this.hat(m, head, a);
    this.backItem(m, root, a);
    this.group = m.group; this.t = 0;
  }
  hair(m, h, a) {
    const c = a.hairColor, B = (w, hh, d, x, y, z) => m.box(w, hh, d, c, x, y, z, { parent: h });
    if (a.hair === 'none') return;
    if (a.hair === 'curly') { B(0.64, 0.26, 0.64, 0, 0.3, -0.02); B(0.64, 0.5, 0.14, 0, 0.0, -0.3); B(0.1, 0.42, 0.56, -0.3, 0.06, -0.04); B(0.1, 0.42, 0.56, 0.3, 0.06, -0.04); return; }
    B(0.54, 0.1, 0.54, 0, 0.27, 0); B(0.54, 0.34, 0.06, 0, 0.1, -0.27); B(0.06, 0.22, 0.54, -0.27, 0.13, 0); B(0.06, 0.22, 0.54, 0.27, 0.13, 0);
    if (a.hair === 'long') { B(0.54, 0.72, 0.08, 0, -0.12, -0.28); B(0.07, 0.56, 0.3, -0.27, -0.06, -0.12); B(0.07, 0.56, 0.3, 0.27, -0.06, -0.12); }
    if (a.hair === 'ponytail') { B(0.16, 0.12, 0.14, 0, 0.12, -0.32); B(0.15, 0.5, 0.14, 0, -0.16, -0.36); }
    if (a.hair === 'pigtails') for (const s of [-1, 1]) { B(0.1, 0.1, 0.1, s * 0.31, 0.05, -0.1); B(0.15, 0.42, 0.15, s * 0.36, -0.18, -0.1); }
    if (a.hair === 'bun') B(0.26, 0.24, 0.26, 0, 0.36, -0.14);
    if (a.hair === 'spiky') for (const [x, z] of [[-0.15, -0.12], [0.15, -0.12], [0, 0.1], [-0.17, 0.12], [0.17, 0.12], [0, -0.2]]) { const s = m.box(0.13, 0.2, 0.13, c, x, 0.38, z, { parent: h }); s.rotation.set(z * 1.6, 0, -x * 1.8); }
  }
  hat(m, h, a) {
    const P = (w, hh, d, col, x, y, z, em) => m.box(w, hh, d, col, x, y, z, { parent: h, emissive: em ? { color: col, i: em } : undefined });
    switch (a.hat) {
      case 'cap': P(0.56, 0.14, 0.56, '#e03131', 0, 0.3, 0); P(0.5, 0.04, 0.24, '#c92a2a', 0, 0.25, 0.36); P(0.08, 0.06, 0.08, '#fff', 0, 0.39, 0); break;
      case 'beanie': P(0.58, 0.24, 0.58, '#1c7ed6', 0, 0.29, 0); P(0.6, 0.08, 0.6, '#74c0fc', 0, 0.2, 0); P(0.14, 0.14, 0.14, '#f8f9fa', 0, 0.47, 0); break;
      case 'bow': P(0.18, 0.16, 0.08, '#f06595', -0.12, 0.33, 0.1); P(0.18, 0.16, 0.08, '#f06595', 0.12, 0.33, 0.1); P(0.08, 0.08, 0.1, '#c2255c', 0, 0.33, 0.1); break;
      case 'flowers': for (let i = 0; i < 10; i++) { const ang = i / 10 * Math.PI * 2; P(0.1, 0.1, 0.1, ['#ff8fab', '#ffd43b', '#ffffff', '#b197fc', '#ff922b'][i % 5], Math.sin(ang) * 0.27, 0.28, Math.cos(ang) * 0.27); } break;
      case 'bunny': for (const s of [-1, 1]) { const e = P(0.1, 0.4, 0.06, '#f8f9fa', s * 0.13, 0.45, 0); e.rotation.z = -s * 0.15; P(0.05, 0.28, 0.02, '#ffa8c5', s * 0.135, 0.44, 0.035).rotation.z = -s * 0.15; } break;
      case 'cat': for (const s of [-1, 1]) { P(0.14, 0.14, 0.06, a.hair === 'none' ? '#495057' : a.hairColor, s * 0.17, 0.32, 0.02); P(0.07, 0.08, 0.02, '#ffa8c5', s * 0.17, 0.31, 0.055); } break;
      case 'wizard': P(0.66, 0.05, 0.66, '#5f3dc4', 0, 0.27, 0); P(0.46, 0.2, 0.46, '#5f3dc4', 0, 0.38, 0); P(0.32, 0.2, 0.32, '#5f3dc4', 0.02, 0.56, -0.02); P(0.18, 0.18, 0.18, '#5f3dc4', 0.05, 0.73, -0.05); P(0.06, 0.06, 0.02, '#ffd43b', 0.1, 0.42, 0.23, 0.6); P(0.05, 0.05, 0.02, '#ffd43b', -0.12, 0.36, 0.23, 0.6); break;
      case 'crown': P(0.54, 0.1, 0.54, '#f7d23e', 0, 0.3, 0, 0.35); for (const [x, z] of [[-0.21, -0.21], [0.21, -0.21], [-0.21, 0.21], [0.21, 0.21], [0, 0.24], [0, -0.24], [0.24, 0], [-0.24, 0]]) P(0.08, 0.12, 0.08, '#f7d23e', x, 0.4, z, 0.35); P(0.08, 0.08, 0.04, '#e03131', 0, 0.31, 0.27, 0.4); break;
    }
  }
  backItem(m, root, a) {
    if (a.back === 'backpack') { m.box(0.38, 0.42, 0.16, '#e8590c', 0, 1.08, -0.2); m.box(0.3, 0.14, 0.04, '#fd7e14', 0, 0.98, -0.29); }
    if (a.back === 'cape') { this.cape = new THREE.Group(); this.cape.position.set(0, 1.42, -0.15); root.add(this.cape); m.box(0.5, 0.95, 0.04, '#c92a2a', 0, -0.47, 0, { parent: this.cape }); m.box(0.14, 0.14, 0.02, '#ffd43b', 0, -0.2, -0.03, { parent: this.cape, emissive: { color: '#ffd43b', i: 0.4 } }); }
    if (a.back === 'wings') {
      this.wings = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.06, 1.2, -0.16); root.add(g); const w = m.box(0.5, 0.6, 0.03, '#d0bfff', s * 0.27, 0.12, 0, { parent: g, emissive: { color: '#b197fc', i: 0.5 } }); w.material.transparent = true; w.material.opacity = 0.8; return g; });
    }
  }
  // speed: horizontal speed, t: seconds
  animate(dt, speed, pitch = 0) {
    this.t += dt * (2 + Math.min(speed, 7) * 1.4);
    const amp = Math.min(1, speed / 4.4) * 0.7;
    const sw = Math.sin(this.t) * amp;
    this.legs[0].rotation.x = sw; this.legs[1].rotation.x = -sw;
    this.arms[0].rotation.x = -sw; this.arms[1].rotation.x = sw;
    this.arms[0].rotation.z = -0.05; this.arms[1].rotation.z = 0.05;
    this.head.rotation.x = -pitch * 0.6;
    if (this.cape) this.cape.rotation.x = 0.12 + amp * 0.5 + Math.sin(this.t * 0.7) * 0.05;
    if (this.wings) { const f = Math.sin(performance.now() / 300) * 0.25; this.wings[0].rotation.y = -0.5 - f; this.wings[1].rotation.y = 0.5 + f; }
  }
  // Lambert shading alone makes vertical faces murky next to the brightly lit blocks,
  // so add self-light that still follows the local light level.
  setLight(f) {
    for (const m of this.model.mats) {
      m.color.copy(m.userData.base).multiplyScalar(f * 0.75);
      if (!m.userData.glow) m.emissive.copy(m.userData.base).multiplyScalar(f * 0.5);
    }
  }
  dispose() { this.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(mm => { if (mm.map) mm.map.dispose(); mm.dispose(); }); }); }
}

// Small separate renderer used by the avatar editor
export class AvatarPreview {
  constructor() {
    this.canvas = document.createElement('canvas'); this.canvas.className = 'avcanvas';
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.scene = new THREE.Scene();
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8899bb, 1.15));
    const d = new THREE.DirectionalLight(0xffffff, 0.55); d.position.set(1, 2, 2); this.scene.add(d);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.12, 24), new THREE.MeshLambertMaterial({ color: 0x5fae3c }));
    pad.position.y = -0.06; this.scene.add(pad);
    this.camera = new THREE.PerspectiveCamera(32, 0.78, 0.1, 50);
    this.camera.position.set(0, 1.25, 4.6); this.camera.lookAt(0, 0.95, 0);
    this.spin = 0.5; this.auto = true; this.model = null;
    let drag = null;
    this.canvas.addEventListener('pointerdown', e => { drag = e.clientX; this.auto = false; this.canvas.setPointerCapture(e.pointerId); });
    this.canvas.addEventListener('pointermove', e => { if (drag != null) { this.spin += (e.clientX - drag) * 0.012; drag = e.clientX; } });
    this.canvas.addEventListener('pointerup', () => { drag = null; });
  }
  set(a) {
    if (this.model) { this.scene.remove(this.model.group); this.model.dispose(); }
    this.model = new AvatarModel(a); this.scene.add(this.model.group);
  }
  render(dt) {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    if (this.canvas.width !== Math.round(w * this.renderer.getPixelRatio())) { this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
    if (this.auto) this.spin += dt * 0.6;
    if (this.model) { this.model.group.rotation.y = this.spin; this.model.animate(dt, 0); }
    this.renderer.render(this.scene, this.camera);
  }
}
