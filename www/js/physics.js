// AABB vs voxel collision shared by the player and creatures.
// Solid blocks are full cubes unless they have a `shape` box (beds, door panels).
import { BLOCKS } from './blocks.js';
const SHAPE = BLOCKS.map(b => b && b.solid && b.shape ? b.shape : null);

// Collect the solid boxes overlapping an AABB: [minx,miny,minz,maxx,maxy,maxz]
function overlaps(world, x, y, z, hw, h) {
  const out = [];
  const ax0 = x - hw, ax1 = x + hw, ay0 = y, ay1 = y + h, az0 = z - hw, az1 = z + hw;
  const x0 = Math.floor(ax0), x1 = Math.floor(ax1 - 1e-6);
  const y0 = Math.floor(ay0), y1 = Math.floor(ay1 - 1e-6);
  const z0 = Math.floor(az0), z1 = Math.floor(az1 - 1e-6);
  for (let yy = y0; yy <= y1; yy++) for (let zz = z0; zz <= z1; zz++) for (let xx = x0; xx <= x1; xx++) {
    if (!world.solidAt(xx, yy, zz)) continue;
    const sh = SHAPE[world.get(xx, yy, zz)];
    if (!sh) { out.push([xx, yy, zz, xx + 1, yy + 1, zz + 1]); continue; }
    const b = [xx + sh[0], yy + sh[1], zz + sh[2], xx + sh[3], yy + sh[4], zz + sh[5]];
    if (b[0] < ax1 - 1e-6 && b[3] > ax0 + 1e-6 && b[1] < ay1 - 1e-6 && b[4] > ay0 + 1e-6 && b[2] < az1 - 1e-6 && b[5] > az0 + 1e-6) out.push(b);
  }
  return out;
}
export function collides(world, x, y, z, hw, h) { return overlaps(world, x, y, z, hw, h).length > 0; }

// body: { pos:{x,y,z}, vel:{x,y,z}, hw, h, onGround, hitWall }
export function moveBody(world, b, dt) {
  const dx = b.vel.x * dt, dy = b.vel.y * dt, dz = b.vel.z * dt;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) / 0.35));
  b.onGround = false; b.hitWall = false;
  const p = b.pos;
  for (let i = 0; i < n; i++) {
    // Y first so landing is stable
    p.y += dy / n;
    let hit = overlaps(world, p.x, p.y, p.z, b.hw, b.h);
    if (hit.length) {
      if (dy < 0) { p.y = Math.max(...hit.map(q => q[4])); b.onGround = true; }
      else p.y = Math.min(...hit.map(q => q[1])) - b.h - 1e-4;
      b.vel.y = 0;
    }
    p.x += dx / n;
    hit = overlaps(world, p.x, p.y, p.z, b.hw, b.h);
    if (hit.length) {
      p.x = dx > 0 ? Math.min(...hit.map(q => q[0])) - b.hw - 1e-4 : Math.max(...hit.map(q => q[3])) + b.hw + 1e-4;
      b.vel.x = 0; b.hitWall = true;
    }
    p.z += dz / n;
    hit = overlaps(world, p.x, p.y, p.z, b.hw, b.h);
    if (hit.length) {
      p.z = dz > 0 ? Math.min(...hit.map(q => q[2])) - b.hw - 1e-4 : Math.max(...hit.map(q => q[5])) + b.hw + 1e-4;
      b.vel.z = 0; b.hitWall = true;
    }
  }
  // grounded check when resting
  if (!b.onGround && b.vel.y <= 0 && collides(world, p.x, p.y - 0.02, p.z, b.hw, b.h)) b.onGround = true;
}

// Voxel DDA raycast. Returns {x,y,z,nx,ny,nz,id,dist} or null
export function raycast(world, ox, oy, oz, dx, dy, dz, maxDist, accept) {
  let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
  const sx = Math.sign(dx), sy = Math.sign(dy), sz = Math.sign(dz);
  const tdx = dx !== 0 ? Math.abs(1 / dx) : Infinity, tdy = dy !== 0 ? Math.abs(1 / dy) : Infinity, tdz = dz !== 0 ? Math.abs(1 / dz) : Infinity;
  let tmx = dx > 0 ? (x + 1 - ox) * tdx : dx < 0 ? (ox - x) * tdx : Infinity;
  let tmy = dy > 0 ? (y + 1 - oy) * tdy : dy < 0 ? (oy - y) * tdy : Infinity;
  let tmz = dz > 0 ? (z + 1 - oz) * tdz : dz < 0 ? (oz - z) * tdz : Infinity;
  let nx = 0, ny = 0, nz = 0, t = 0;
  for (let i = 0; i < 200; i++) {
    const id = world.get(x, y, z);
    if (accept(id)) return { x, y, z, nx, ny, nz, id, dist: t };
    if (tmx < tmy && tmx < tmz) { x += sx; t = tmx; tmx += tdx; nx = -sx; ny = 0; nz = 0; }
    else if (tmy < tmz) { y += sy; t = tmy; tmy += tdy; nx = 0; ny = -sy; nz = 0; }
    else { z += sz; t = tmz; tmz += tdz; nx = 0; ny = 0; nz = -sz; }
    if (t > maxDist) return null;
  }
  return null;
}

// ray vs AABB, returns distance or -1
export function rayBox(o, d, min, max) {
  let tmin = -Infinity, tmax = Infinity;
  for (const a of ['x', 'y', 'z']) {
    if (Math.abs(d[a]) < 1e-9) { if (o[a] < min[a] || o[a] > max[a]) return -1; continue; }
    let t1 = (min[a] - o[a]) / d[a], t2 = (max[a] - o[a]) / d[a];
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return -1;
  }
  return tmax < 0 ? -1 : Math.max(0, tmin);
}
