// Chunk mesher: face culling, ambient occlusion, baked sky/block light
import * as THREE from 'three';
import { BLOCKS, B } from './blocks.js';
import { FACE_TILES, tileUV, ATLAS_N, atlasTexture } from './textures.js';
import { WX, WY, WZ } from './world.js';

export const CHUNK = 16;
const RENDER = BLOCKS.map(b => b ? b.render : 'solid');
const OPAQUE = new Uint8Array(256); BLOCKS.forEach(b => { if (b && b.render === 'solid') OPAQUE[b.id] = 1; });
const LCURVE = new Float32Array(16); for (let i = 0; i < 16; i++) LCURVE[i] = i === 0 ? 0 : Math.pow(0.82, 15 - i);
const AO = [0.5, 0.68, 0.84, 1.0];
const FACE_SHADE = [0.8, 0.8, 1.0, 0.55, 0.68, 0.68]; // +x -x +y -y +z -z
const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

const vert = /* glsl */`
attribute vec2 light; attribute float shade;
varying vec2 vUv; varying vec2 vLight; varying float vShade; varying float vDist; varying vec3 vWorld;
void main(){
  vUv = uv; vLight = light; vShade = shade; vWorld = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDist = length(mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;
const frag = /* glsl */`
uniform sampler2D map; uniform float daylight; uniform vec3 fogColor; uniform float fogNear; uniform float fogFar;
uniform float alphaTest; uniform float opacity; uniform vec3 playerPos; uniform float lampRadius; uniform float time; uniform float isWater; uniform float heal;
varying vec2 vUv; varying vec2 vLight; varying float vShade; varying float vDist; varying vec3 vWorld;
void main(){
  vec2 uv = vUv;
  vec4 c = texture2D(map, uv);
  if (c.a < alphaTest) discard;
  if (isWater > 0.5) { c.rgb *= 0.9 + 0.1 * sin(time * 2.0 + vWorld.x * 1.3 + vWorld.z * 0.9); }
  float sky = vLight.x * daylight;
  vec3 blk = vec3(vLight.y) * vec3(1.0, 0.88, 0.66);
  float d = distance(vWorld, playerPos);
  float lamp = clamp(1.0 - d / lampRadius, 0.0, 1.0) * 0.75;
  vec3 lit = max(max(vec3(sky), blk), vec3(lamp * 0.95, lamp * 0.9, lamp * 0.8));
  lit = max(lit, vec3(0.045));
  vec3 col = c.rgb * lit * vShade;
  // the Glitch drains color: grey-purple at heal 0, extra vivid when every crystal is home
  float grey = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(grey), col, mix(0.42, 1.12, heal));
  col *= mix(vec3(0.93, 0.88, 1.06), vec3(1.0), heal);
  float f = smoothstep(fogNear, fogFar, vDist);
  gl_FragColor = vec4(mix(col, fogColor, f), c.a * opacity);
}`;

export const uniforms = {
  map: { value: atlasTexture }, daylight: { value: 1 }, fogColor: { value: new THREE.Color(0x9fd4ff) },
  fogNear: { value: 60 }, fogFar: { value: 120 }, playerPos: { value: new THREE.Vector3() }, lampRadius: { value: 7 }, time: { value: 0 }, heal: { value: 1 }
};
function mat(opts) {
  return new THREE.ShaderMaterial({
    uniforms: Object.assign({}, uniforms, { alphaTest: { value: opts.alphaTest || 0 }, opacity: { value: opts.opacity ?? 1 }, isWater: { value: opts.water ? 1 : 0 } }),
    vertexShader: vert, fragmentShader: frag, transparent: !!opts.transparent, depthWrite: !opts.transparent, side: opts.side || THREE.FrontSide
  });
}
export const materials = {
  solid: mat({ alphaTest: 0.5 }),
  water: mat({ transparent: true, opacity: 0.72, water: true, side: THREE.DoubleSide })
};

class Buf {
  constructor() { this.pos = []; this.uv = []; this.light = []; this.shade = []; this.idx = []; this.n = 0; }
  build() {
    if (!this.n) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('light', new THREE.Float32BufferAttribute(this.light, 2));
    g.setAttribute('shade', new THREE.Float32BufferAttribute(this.shade, 1));
    g.setIndex(this.idx);
    g.computeBoundingSphere();
    return g;
  }
}

export function buildChunk(world, cx, cz) {
  const solid = new Buf(), water = new Buf();
  const bx0 = cx * CHUNK, bz0 = cz * CHUNK;
  const get = (x, y, z) => world.get(x, y, z);
  const occ = (x, y, z) => OPAQUE[get(x, y, z)] ? 1 : 0;
  const T = 1 / ATLAS_N, E = 0.0008;
  for (let y = 0; y < WY; y++) for (let lz = 0; lz < CHUNK; lz++) for (let lx = 0; lx < CHUNK; lx++) {
    const x = bx0 + lx, z = bz0 + lz;
    const id = get(x, y, z);
    if (id === B.AIR) continue;
    const r = RENDER[id];
    if (r === 'torch') { torch(solid, world, x, y, z); continue; }
    if (r === 'shape') { shapeBlock(solid, world, x, y, z, id); continue; }
    if (r === 'cross') { cross(solid, world, x, y, z, id); continue; }
    const tiles = FACE_TILES[id];
    for (let f = 0; f < 6; f++) {
      const [dx, dy, dz] = DIRS[f];
      const nid = get(x + dx, y + dy, z + dz);
      if (OPAQUE[nid]) continue;
      if (r === 'water') { if (nid !== B.AIR && nid !== B.TORCH) continue; }
      else if (r === 'cutout') { if (nid === id) continue; }
      else if (nid === id && r !== 'solid') continue;
      const buf = r === 'water' ? water : solid;
      const tileId = f === 2 ? tiles[0] : f === 3 ? tiles[2] : tiles[1];
      const [u0, v0] = tileUV(tileId);
      // light from the neighbour cell
      let sky = 15, blk = 0;
      if (world.inside(x + dx, y + dy, z + dz)) { const l = world.light[world.idx(x + dx, y + dy, z + dz)]; sky = l >> 4; blk = l & 15; }
      else if (y + dy < 0) sky = 0;
      const ls = LCURVE[sky], lb = LCURVE[blk];
      // axes
      const d = dx ? 0 : dy ? 1 : 2, s = dx + dy + dz;
      const u = (d + 1) % 3, v = (d + 2) % 3;
      const base = [x, y, z]; if (s > 0) base[d] += 1;
      const corners = s > 0 ? [[0, 0], [1, 0], [1, 1], [0, 1]] : [[0, 0], [0, 1], [1, 1], [1, 0]];
      const aos = [];
      const n0 = buf.n;
      for (const [cu, cv] of corners) {
        const p = base.slice(); p[u] += cu; p[v] += cv;
        // water surface slightly lower
        let py = p[1];
        if (r === 'water' && f !== 3 && p[1] === y + 1 && get(x, y + 1, z) !== B.WATER) py -= 0.12;
        buf.pos.push(p[0], py, p[2]);
        // AO
        let ao = 3;
        if (r === 'solid' || r === 'cutout') {
          const o = [x + dx, y + dy, z + dz];
          const a = o.slice(); a[u] += cu ? 1 : -1;
          const b = o.slice(); b[v] += cv ? 1 : -1;
          const c = o.slice(); c[u] += cu ? 1 : -1; c[v] += cv ? 1 : -1;
          const s1 = occ(...a), s2 = occ(...b), sc = occ(...c);
          ao = s1 && s2 ? 0 : 3 - (s1 + s2 + sc);
        }
        aos.push(ao);
        // texture coords: side faces keep +y up
        const lp = [p[0] - x, p[1] - y, p[2] - z];
        let tu, tv;
        if (d === 0) { tu = dx > 0 ? 1 - lp[2] : lp[2]; tv = lp[1]; }
        else if (d === 2) { tu = dz > 0 ? lp[0] : 1 - lp[0]; tv = lp[1]; }
        else { tu = lp[0]; tv = lp[2]; }
        buf.uv.push(u0 + (E + tu * (1 - 2 * E)) * T, v0 + (E + tv * (1 - 2 * E)) * T);
        buf.light.push(ls, lb);
        buf.shade.push(FACE_SHADE[f] * AO[ao]);
        buf.n++;
      }
      if (aos[0] + aos[2] < aos[1] + aos[3]) buf.idx.push(n0 + 1, n0 + 2, n0 + 3, n0 + 1, n0 + 3, n0);
      else buf.idx.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3);
    }
  }
  return { solid: solid.build(), water: water.build() };
}

function cellLight(world, x, y, z) {
  if (!world.inside(x, y, z)) return [1, 0];
  const l = world.light[world.idx(x, y, z)]; return [LCURVE[l >> 4], LCURVE[l & 15]];
}
// A block made of one box smaller than the cell (door panel, bed, ladder)
function shapeBlock(buf, world, x, y, z, id) {
  const b = BLOCKS[id], bx = b.shape, tiles = FACE_TILES[id], rot = b.rot || 0;
  const [ls, lb] = cellLight(world, x, y, z);
  const T = 1 / ATLAS_N, E = 0.0008;
  const lo = [bx[0], bx[1], bx[2]], hi = [bx[3], bx[4], bx[5]];
  for (let f = 0; f < 6; f++) {
    const [dx, dy, dz] = DIRS[f];
    const d = dx ? 0 : dy ? 1 : 2, s = dx + dy + dz;
    const u = (d + 1) % 3, v = (d + 2) % 3;
    const [u0, v0] = tileUV(f === 2 ? tiles[0] : f === 3 ? tiles[2] : tiles[1]);
    const corners = s > 0 ? [[0, 0], [1, 0], [1, 1], [0, 1]] : [[0, 0], [0, 1], [1, 1], [1, 0]];
    const n0 = buf.n;
    for (const [cu, cv] of corners) {
      const lp = [0, 0, 0];
      lp[d] = s > 0 ? hi[d] : lo[d]; lp[u] = cu ? hi[u] : lo[u]; lp[v] = cv ? hi[v] : lo[v];
      buf.pos.push(x + lp[0], y + lp[1], z + lp[2]);
      let tu, tv;
      if (d === 0) { tu = dx > 0 ? 1 - lp[2] : lp[2]; tv = lp[1]; }
      else if (d === 2) { tu = dz > 0 ? lp[0] : 1 - lp[0]; tv = lp[1]; }
      else if (rot === 1) { tu = lp[2]; tv = 1 - lp[0]; }
      else if (rot === 2) { tu = 1 - lp[0]; tv = 1 - lp[2]; }
      else if (rot === 3) { tu = 1 - lp[2]; tv = lp[0]; }
      else { tu = lp[0]; tv = lp[2]; }
      buf.uv.push(u0 + (E + tu * (1 - 2 * E)) * T, v0 + (E + tv * (1 - 2 * E)) * T);
      buf.light.push(ls, lb); buf.shade.push(FACE_SHADE[f]); buf.n++;
    }
    buf.idx.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3);
  }
}
// Two crossed, double-sided quads (crops)
function cross(buf, world, x, y, z, id) {
  const [u0, v0] = tileUV(FACE_TILES[id][1]);
  const T = 1 / ATLAS_N, [ls, lb] = cellLight(world, x, y, z);
  const a = 0.15, b = 0.85;
  for (const [p, q] of [[[a, a], [b, b]], [[a, b], [b, a]]]) {
    const pts = [[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], 1, q[1]], [p[0], 1, p[1]]], tus = [0, 1, 1, 0], tvs = [0, 0, 1, 1];
    for (const order of [[0, 1, 2, 3], [1, 0, 3, 2]]) {
      const n0 = buf.n;
      for (const i of order) { buf.pos.push(x + pts[i][0], y + pts[i][1], z + pts[i][2]); buf.uv.push(u0 + tus[i] * T, v0 + tvs[i] * T); buf.light.push(ls, lb); buf.shade.push(0.9); buf.n++; }
      buf.idx.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3);
    }
  }
}

function torch(buf, world, x, y, z) {
  const [u0, v0] = tileUV(FACE_TILES[B.TORCH][1]);
  const T = 1 / ATLAS_N;
  const a = 7 / 16, b = 9 / 16, h = 11 / 16;
  const quad = (pts, tus, tvs, shade) => {
    const n0 = buf.n;
    for (let i = 0; i < 4; i++) {
      buf.pos.push(x + pts[i][0], y + pts[i][1], z + pts[i][2]);
      buf.uv.push(u0 + tus[i] * T, v0 + tvs[i] * T);
      buf.light.push(1, 1); buf.shade.push(shade); buf.n++;
    }
    buf.idx.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3);
  };
  const tu = [a, b, b, a], tv = [0, 0, h, h];
  quad([[a, 0, b], [b, 0, b], [b, h, b], [a, h, b]], tu, tv, 1);      // +z
  quad([[b, 0, a], [a, 0, a], [a, h, a], [b, h, a]], tu, tv, 1);      // -z
  quad([[b, 0, b], [b, 0, a], [b, h, a], [b, h, b]], tu, tv, 1);      // +x
  quad([[a, 0, a], [a, 0, b], [a, h, b], [a, h, a]], tu, tv, 1);      // -x
  quad([[a, h, b], [b, h, b], [b, h, a], [a, h, a]], [a, b, b, a], [9 / 16, 9 / 16, h, h], 1.2); // top (flame)
}

export class ChunkManager {
  constructor(world, scene) {
    this.world = world; this.scene = scene;
    this.nx = WX / CHUNK; this.nz = WZ / CHUNK;
    this.meshes = new Array(this.nx * this.nz).fill(null);
    this.dirty = new Set();
  }
  buildAll(progress) {
    for (let cz = 0; cz < this.nz; cz++) for (let cx = 0; cx < this.nx; cx++) this.rebuild(cx, cz);
  }
  rebuild(cx, cz) {
    const k = cz * this.nx + cx;
    const old = this.meshes[k];
    if (old) { for (const m of old) { this.scene.remove(m); m.geometry.dispose(); } }
    const { solid, water } = buildChunk(this.world, cx, cz);
    const ms = [];
    if (solid) { const m = new THREE.Mesh(solid, materials.solid); m.matrixAutoUpdate = false; this.scene.add(m); ms.push(m); }
    if (water) { const m = new THREE.Mesh(water, materials.water); m.matrixAutoUpdate = false; m.renderOrder = 1; this.scene.add(m); ms.push(m); }
    this.meshes[k] = ms;
  }
  markAround(x, z, r = 16) {
    for (let cz = Math.max(0, Math.floor((z - r) / CHUNK)); cz <= Math.min(this.nz - 1, Math.floor((z + r) / CHUNK)); cz++)
      for (let cx = Math.max(0, Math.floor((x - r) / CHUNK)); cx <= Math.min(this.nx - 1, Math.floor((x + r) / CHUNK)); cx++)
        this.dirty.add(cz * this.nx + cx);
  }
  update(px, pz, max = 4) {
    if (!this.dirty.size) return;
    // nearest first
    const list = [...this.dirty].sort((a, b) => {
      const da = Math.hypot((a % this.nx + .5) * CHUNK - px, (Math.floor(a / this.nx) + .5) * CHUNK - pz);
      const db = Math.hypot((b % this.nx + .5) * CHUNK - px, (Math.floor(b / this.nx) + .5) * CHUNK - pz);
      return da - db;
    });
    for (let i = 0; i < Math.min(max, list.length); i++) { const k = list[i]; this.dirty.delete(k); this.rebuild(k % this.nx, Math.floor(k / this.nx)); }
  }
  disposeAll() { for (const ms of this.meshes) if (ms) for (const m of ms) { this.scene.remove(m); m.geometry.dispose(); } this.meshes.fill(null); }
}
