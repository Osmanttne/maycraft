// Voxel world: generation, storage, lighting
import { B, BLOCKS } from './blocks.js';
import { makeNoise, mulberry32, smoothstep, lerp } from './util.js';

export const WX = 192, WZ = 192, WY = 80, SEA = 26, SPAWN_H = 36;
export const CX = WX >> 1, CZ = WZ >> 1;
const N = WX * WY * WZ;
const FILTER = new Uint8Array(256).fill(15);
const EMIT = new Uint8Array(256);
BLOCKS.forEach(b => { if (b) { FILTER[b.id] = b.filter; EMIT[b.id] = b.light; } });
const SOLID = new Uint8Array(256);
BLOCKS.forEach(b => { if (b) SOLID[b.id] = b.solid ? 1 : 0; });

export class World {
  constructor(seed) {
    this.seed = seed;
    this.blocks = new Uint8Array(N);
    this.light = new Uint8Array(N); // sky<<4 | block
    this.heights = new Int16Array(WX * WZ);
    this.mods = new Map();
    this.vaults = [];
    this.queue = new Int32Array(N);
    this.onChange = null;
    this.landmarks = {};
  }
  idx(x, y, z) { return (y * WZ + z) * WX + x; }
  inside(x, y, z) { return x >= 0 && x < WX && y >= 0 && y < WY && z >= 0 && z < WZ; }
  get(x, y, z) {
    if (y < 0) return B.CORE;
    if (x < 0 || x >= WX || z < 0 || z >= WZ || y >= WY) return B.AIR;
    return this.blocks[(y * WZ + z) * WX + x];
  }
  solidAt(x, y, z) {
    if (x < 0 || x >= WX || z < 0 || z >= WZ) return true; // world border
    if (y < 0) return true; if (y >= WY) return false;
    return SOLID[this.blocks[(y * WZ + z) * WX + x]] === 1;
  }
  lightAt(x, y, z) { // returns [sky, block] 0-15
    if (!this.inside(x, y, z)) return [y >= WY ? 15 : 0, 0];
    const l = this.light[this.idx(x, y, z)]; return [l >> 4, l & 15];
  }
  topY(x, z) { // first non-air from top
    for (let y = WY - 1; y > 0; y--) { const id = this.get(x, y, z); if (id !== B.AIR && id !== B.TORCH) return y; }
    return 0;
  }

  // ---------------- generation ----------------
  async generate(progress = () => {}) {
    const n = makeNoise(this.seed), r = mulberry32(this.seed ^ 0x5bd1e995);
    const bl = this.blocks, H = this.heights;
    const biome = new Int8Array(WX * WZ); // 0 plains 1 desert 2 snow
    for (let z = 0; z < WZ; z++) for (let x = 0; x < WX; x++) {
      const dx = (x - CX) / (WX / 2), dz = (z - CZ) / (WZ / 2), d = Math.hypot(dx, dz);
      const edge = 0.8 + n.n2(x / 40, z / 40) * 0.08;
      const fall = smoothstep(edge - 0.16, edge + 0.06, d);
      let h = 34 + n.fbm2(x / 70, z / 70, 4) * 9;
      const m = n.n2(x / 55 + 300, z / 55 - 200);
      if (m > 0.2) h += (m - 0.2) * (m - 0.2) * 80;
      h = lerp(h, SEA - 12, fall);
      const ds = Math.hypot(x - CX, z - CZ);
      const sp = smoothstep(24, 11, ds);
      h = lerp(h, SPAWN_H, sp);
      h = Math.min(WY - 8, Math.round(h));
      H[z * WX + x] = h;
      const t = n.n2(x / 110 + 77, z / 110 - 33) * (1 - sp);
      biome[z * WX + x] = t > 0.42 ? 1 : t < -0.4 ? 2 : 0;
    }
    progress(0.1);
    for (let z = 0; z < WZ; z++) {
      for (let x = 0; x < WX; x++) {
        const h = H[z * WX + x], bi = biome[z * WX + x], beach = h <= SEA + 1;
        for (let y = 0; y < WY; y++) {
          let id = B.AIR;
          if (y === 0 || (y <= 2 && r() < 0.5)) id = B.CORE;
          else if (y < h - 3) id = y < 16 + (r() * 3 | 0) ? B.DEEPSTONE : B.STONE;
          else if (y < h) id = bi === 1 ? (y < h - 1 ? B.SANDSTONE : B.SAND) : beach ? B.SAND : B.DIRT;
          else if (y === h) id = beach || bi === 1 ? B.SAND : (bi === 2 || h > 54) ? B.SNOW : B.GRASS;
          else if (y <= SEA) id = B.WATER;
          bl[(y * WZ + z) * WX + x] = id;
        }
      }
    }
    progress(0.2);
    // caves
    for (let z = 0; z < WZ; z++) {
      for (let x = 0; x < WX; x++) {
        const h = H[z * WX + x];
        const nearSpawn = Math.hypot(x - CX, z - CZ) < 16;
        for (let y = 3; y < h - 4; y++) {
          if (nearSpawn && y > h - 14) continue;
          const a = n.n3(x / 24, y / 15, z / 24), b = n.n3(x / 24 + 71, y / 15 + 13, z / 24 - 37);
          let carve = a * a + b * b < 0.0075;
          if (!carve && y < 30) carve = n.n3(x / 38 - 20, y / 18, z / 38 + 9) > 0.66;
          if (carve) bl[(y * WZ + z) * WX + x] = B.AIR;
        }
      }
      if (z % 16 === 0) { progress(0.2 + 0.5 * z / WZ); await new Promise(res => setTimeout(res, 0)); }
    }
    // ore veins
    const vein = (id, count, y0, y1, size) => {
      for (let i = 0; i < count; i++) {
        let x = 2 + r() * (WX - 4) | 0, z = 2 + r() * (WZ - 4) | 0, y = y0 + r() * (y1 - y0) | 0;
        const k = 1 + (r() * size | 0);
        for (let j = 0; j < k; j++) {
          const ii = this.idx(x, y, z);
          if (bl[ii] === B.STONE || bl[ii] === B.DEEPSTONE) bl[ii] = id;
          x = Math.max(1, Math.min(WX - 2, x + (r() * 3 | 0) - 1));
          y = Math.max(3, Math.min(WY - 2, y + (r() * 3 | 0) - 1));
          z = Math.max(1, Math.min(WZ - 2, z + (r() * 3 | 0) - 1));
        }
      }
    };
    vein(B.COPPER, 1100, 6, 52, 6);
    vein(B.IRON, 750, 4, 36, 5);
    vein(B.GOLD, 450, 3, 24, 4);
    vein(B.PRISMITE, 160, 3, 13, 3);
    progress(0.75);
    // trees
    for (let z = 3; z < WZ - 3; z++) for (let x = 3; x < WX - 3; x++) {
      const h = H[z * WX + x], top = bl[this.idx(x, h, z)];
      if (top !== B.GRASS && top !== B.SNOW) continue;
      if (Math.hypot(x - CX, z - CZ) < 15) continue;
      const dens = 0.006 + Math.max(0, n.n2(x / 45 + 9, z / 45 - 4)) * 0.06;
      if (r() > dens) continue;
      if (top === B.SNOW) this.pine(x, h + 1, z, r); else this.tree(x, h + 1, z, r);
    }
    this.buildSpawn(r);
    this.placeVaults(r);
    this.placeBushes(mulberry32(this.seed ^ 0x2b3e7a1)); // own random stream so older worlds keep their layout
    progress(0.85);
    for (const [i, id] of this.mods) this.blocks[i] = id;
    this.computeLight();
    progress(1);
  }
  setRaw(x, y, z, id) { if (this.inside(x, y, z)) this.blocks[this.idx(x, y, z)] = id; }
  tree(x, y, z, r) {
    const h = 4 + (r() * 3 | 0);
    for (let i = 0; i < h; i++) this.setRaw(x, y + i, z, B.LOG);
    const ty = y + h - 1;
    for (let dy = -2; dy <= 2; dy++) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      const d = dx * dx + dz * dz + dy * dy * 1.3;
      if (d > 5.5 || (d > 4 && r() < .4)) continue;
      if (this.get(x + dx, ty + dy, z + dz) === B.AIR) this.setRaw(x + dx, ty + dy, z + dz, B.LEAVES);
    }
  }
  pine(x, y, z, r) {
    const h = 6 + (r() * 3 | 0);
    for (let i = 0; i < h; i++) this.setRaw(x, y + i, z, B.LOG);
    for (let i = 2; i <= h; i++) {
      const rad = Math.max(0, Math.floor((h - i) / 2.2)) + (i === h ? 0 : 1);
      for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) {
        if (Math.abs(dx) + Math.abs(dz) > rad + 0.5) continue;
        if (this.get(x + dx, y + i, z + dz) === B.AIR) this.setRaw(x + dx, y + i, z + dz, B.PINE_LEAVES);
      }
    }
    this.setRaw(x, y + h, z, B.PINE_LEAVES);
  }
  buildSpawn(r) {
    const Hh = SPAWN_H;
    const S = (x, y, z, id) => this.setRaw(CX + x, Hh + y, CZ + z, id);
    // clear and flatten plaza
    for (let z = -14; z <= 14; z++) for (let x = -14; x <= 14; x++) {
      if (x * x + z * z > 200) continue;
      for (let y = 1; y < 20; y++) S(x, y, z, B.AIR);
      S(x, 0, z, B.GRASS); S(x, -1, z, B.DIRT); S(x, -2, z, B.DIRT);
    }
    // stone path cross
    for (let i = -12; i <= 12; i++) { S(0, 0, i, B.STONE_BRICK); S(i, 0, 0, B.STONE_BRICK); }
    // Academy: x -5..5, z -13..-5
    const x0 = -5, x1 = 5, z0 = -13, z1 = -5;
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      S(x, 0, z, B.STONE_BRICK);
      const wall = x === x0 || x === x1 || z === z0 || z === z1;
      const corner = (x === x0 || x === x1) && (z === z0 || z === z1);
      for (let y = 1; y <= 5; y++) {
        if (corner) S(x, y, z, B.LOG);
        else if (wall) {
          const win = (y === 2 || y === 3) && ((z === z0 || z === z1) ? (Math.abs(x) === 3) : (z === -9));
          S(x, y, z, win ? B.GLASS : y === 5 ? B.STONE_BRICK : B.PLANKS);
        }
      }
      S(x, 6, z, B.BRICK);
    }
    for (let z = z0 + 1; z <= z1 - 1; z++) for (let x = x0 + 1; x <= x1 - 1; x++) S(x, 7, z, B.BRICK);
    for (let z = z0 + 2; z <= z1 - 2; z++) for (let x = x0 + 2; x <= x1 - 2; x++) S(x, 8, z, B.BRICK);
    // door
    S(0, 1, z1, B.AIR); S(0, 2, z1, B.AIR); S(-1, 1, z1, B.AIR); S(-1, 2, z1, B.AIR);
    // interior
    for (let x = x0 + 1; x <= x1 - 1; x++) { S(x, 1, z0 + 1, B.BOOKSHELF); S(x, 2, z0 + 1, B.BOOKSHELF); }
    S(x0 + 1, 5, z0 + 1, B.LANTERN); S(x1 - 1, 5, z0 + 1, B.LANTERN); S(x0 + 1, 5, z1 - 1, B.LANTERN); S(x1 - 1, 5, z1 - 1, B.LANTERN);
    S(1, 1, z1 + 1, B.TORCH); S(-2, 1, z1 + 1, B.TORCH);
    // crystal pedestals in an arc south of the academy
    this.landmarks.pedestals = [];
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.15 + 0.7 * i / 5), px = Math.round(Math.cos(a) * 9), pz = Math.round(Math.sin(a) * 9) + 1;
      S(px, 1, pz, B.STONE_BRICK); S(px, 2, pz, B.GOLD_BLOCK);
      this.landmarks.pedestals.push([CX + px + .5, Hh + 3.6, CZ + pz + .5]);
    }
    // lamp posts
    for (const [x, z] of [[4, 4], [-4, 4], [4, -3], [-4, -3]]) { S(x, 1, z, B.LOG); S(x, 2, z, B.LOG); S(x, 3, z, B.LANTERN); }
    // starter quarry east of plaza: pit with exposed copper
    const qx = 9, qz = -3;
    for (let z = -2; z <= 2; z++) for (let x = -2; x <= 2; x++) for (let y = 0; y >= -3; y--) S(qx + x, y, qz + z, B.AIR);
    for (let z = -3; z <= 3; z++) for (let x = -3; x <= 3; x++) for (let y = 0; y >= -4; y--) {
      if (Math.abs(x) === 3 || Math.abs(z) === 3 || y === -4) {
        if (this.get(CX + qx + x, Hh + y, CZ + qz + z) !== B.AIR) S(qx + x, y, qz + z, r() < .35 ? B.COPPER : B.STONE);
      }
    }
    S(qx - 3, -1, qz, B.COPPER); S(qx, -2, qz + 3, B.COPPER); S(qx + 3, -3, qz, B.COPPER); S(qx, -4, qz, B.COPPER);
    // steps out of quarry
    S(qx - 2, -3, qz - 2, B.STONE); S(qx - 2, -2, qz - 1, B.STONE); S(qx - 2, -1, qz, B.STONE);
    this.landmarks.quarry = [CX + qx + .5, Hh - 1, CZ + qz + .5];
    this.landmarks.academy = [CX + 0, Hh + 1, CZ - 9];
    this.landmarks.spawn = [CX + .5, Hh + 1.01, CZ + 2.5];
    this.landmarks.sage = [CX + 2.5, Hh + 1, CZ - 3.2];
  }
  placeBushes(r) {
    for (let z = 3; z < WZ - 3; z++) for (let x = 3; x < WX - 3; x++) {
      const h = this.heights[z * WX + x];
      if (this.get(x, h, z) !== B.GRASS || this.get(x, h + 1, z) !== B.AIR) continue;
      const d = Math.hypot(x - CX, z - CZ);
      if (d < 15) continue;
      if (r() < (d < 40 ? 0.016 : 0.009)) this.setRaw(x, h + 1, z, B.BERRY_BUSH);
    }
    // a few right outside the plaza so food is easy to find on day one
    for (const [dx, dz] of [[13, 6], [-12, 7], [-13, -4], [7, 13]]) {
      const x = CX + dx, z = CZ + dz, y = this.topY(x, z);
      if (this.get(x, y, z) === B.GRASS && this.get(x, y + 1, z) === B.AIR) this.setRaw(x, y + 1, z, B.BERRY_BUSH);
    }
  }
  placeVaults(r) {
    this.vaults = [];
    let tries = 0;
    while (this.vaults.length < 10 && tries++ < 5000) { // surface vaults
      const x = 6 + r() * (WX - 12) | 0, z = 6 + r() * (WZ - 12) | 0;
      const h = this.heights[z * WX + x];
      if (h <= SEA + 1 || Math.hypot(x - CX, z - CZ) < 24) continue;
      if (this.get(x, h + 1, z) !== B.AIR) continue;
      const top = this.get(x, h, z); if (top !== B.GRASS && top !== B.SAND && top !== B.SNOW) continue;
      this.setRaw(x, h + 1, z, B.VAULT); this.vaults.push([x, h + 1, z]);
    }
    tries = 0;
    while (this.vaults.length < 22 && tries++ < 40000) { // cave vaults
      const x = 4 + r() * (WX - 8) | 0, z = 4 + r() * (WZ - 8) | 0, y = 6 + r() * 30 | 0;
      if (y > this.heights[z * WX + x] - 6) continue;
      if (this.get(x, y, z) !== B.AIR || !SOLID[this.get(x, y - 1, z)]) continue;
      this.setRaw(x, y, z, B.VAULT); this.vaults.push([x, y, z]);
    }
  }

  // ---------------- edits ----------------
  set(x, y, z, id) {
    if (!this.inside(x, y, z)) return;
    const i = this.idx(x, y, z);
    if (this.blocks[i] === id) return;
    this.blocks[i] = id;
    this.mods.set(i, id);
    this.relightRegion(x, y, z);
    if (this.onChange) this.onChange(x, y, z);
    if (this.onEdit) this.onEdit(x, y, z, id);
  }
  // an edit that came from another player: apply it without echoing it back
  setRemote(x, y, z, id) { const f = this.onEdit; this.onEdit = null; this.set(x, y, z, id); this.onEdit = f; }

  // ---------------- lighting ----------------
  computeLight() {
    const L = this.light, bl = this.blocks, Q = this.queue;
    L.fill(0);
    let t = 0;
    for (let z = 0; z < WZ; z++) for (let x = 0; x < WX; x++) {
      let l = 15;
      for (let y = WY - 1; y >= 0; y--) {
        const i = (y * WZ + z) * WX + x, f = FILTER[bl[i]];
        if (f >= 15) break;
        l -= f - 1; if (l <= 0) break;
        L[i] = l << 4; Q[t++] = i;
      }
    }
    this.bfs(t, 4, null);
    t = 0;
    for (let i = 0; i < N; i++) { const e = EMIT[bl[i]]; if (e) { L[i] = (L[i] & 0xf0) | e; Q[t++] = i; } }
    this.bfs(t, 0, null);
  }
  bfs(t, sh, box) {
    const L = this.light, bl = this.blocks, Q = this.queue;
    let h = 0;
    const SY = WX * WZ;
    while (h < t) {
      const i = Q[h++];
      const l = (L[i] >> sh) & 15; if (l <= 1) continue;
      const x = i % WX, z = ((i / WX) | 0) % WZ, y = (i / SY) | 0;
      for (let k = 0; k < 6; k++) {
        let nx = x, ny = y, nz = z;
        if (k === 0) nx++; else if (k === 1) nx--; else if (k === 2) ny++; else if (k === 3) ny--; else if (k === 4) nz++; else nz--;
        if (nx < 0 || nx >= WX || ny < 0 || ny >= WY || nz < 0 || nz >= WZ) continue;
        if (box && (nx < box[0] || nx > box[1] || ny < box[2] || ny > box[3] || nz < box[4] || nz > box[5])) continue;
        const n = (ny * WZ + nz) * WX + nx;
        const f = FILTER[bl[n]]; if (f >= 15) continue;
        const nl = l - f;
        if (nl > ((L[n] >> sh) & 15)) { L[n] = (L[n] & ~(15 << sh)) | (nl << sh); Q[t++] = n; }
      }
    }
  }
  relightRegion(cx, cy, cz) {
    const R = 15;
    const x0 = Math.max(0, cx - R), x1 = Math.min(WX - 1, cx + R), z0 = Math.max(0, cz - R), z1 = Math.min(WZ - 1, cz + R);
    const y0 = 0, y1 = Math.min(WY - 1, cy + R);
    const box = [x0, x1, y0, y1, z0, z1];
    const L = this.light, bl = this.blocks, Q = this.queue;
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) { const b = (y * WZ + z) * WX; for (let x = x0; x <= x1; x++) L[b + x] = 0; }
    // sky columns
    let t = 0;
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      let l = 15;
      for (let y = WY - 1; y >= 0; y--) {
        const i = (y * WZ + z) * WX + x, f = FILTER[bl[i]];
        if (f >= 15) break; l -= f - 1; if (l <= 0) break;
        if (y <= y1) { L[i] = (L[i] & 15) | (l << 4); Q[t++] = i; }
      }
    }
    // boundary seeds (sky)
    const seed = (sh) => {
      let tt = 0;
      for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
        const onB = x === x0 || x === x1 || z === z0 || z === z1 || y === y1;
        if (!onB) continue;
        const i = (y * WZ + z) * WX + x, f = FILTER[bl[i]]; if (f >= 15) continue;
        let best = (L[i] >> sh) & 15;
        const tryN = (nx, ny, nz) => {
          if (nx < 0 || nx >= WX || ny < 0 || ny >= WY || nz < 0 || nz >= WZ) return;
          if (nx >= x0 && nx <= x1 && ny >= y0 && ny <= y1 && nz >= z0 && nz <= z1) return;
          const v = ((L[(ny * WZ + nz) * WX + nx] >> sh) & 15) - f; if (v > best) best = v;
        };
        tryN(x - 1, y, z); tryN(x + 1, y, z); tryN(x, y + 1, z); tryN(x, y, z - 1); tryN(x, y, z + 1);
        if (best > ((L[i] >> sh) & 15)) { L[i] = (L[i] & ~(15 << sh)) | (best << sh); }
        if (((L[i] >> sh) & 15) > 1) Q[t + tt++] = i;
      }
      return tt;
    };
    t += seed(4);
    this.bfs(t, 4, box);
    t = 0;
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      const i = (y * WZ + z) * WX + x, e = EMIT[bl[i]];
      if (e) { L[i] = (L[i] & 0xf0) | e; Q[t++] = i; }
    }
    t += seed(0);
    this.bfs(t, 0, box);
  }
}
