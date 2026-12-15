// First-person player: movement, swimming, auto-jump
import * as THREE from 'three';
import { moveBody, collides } from './physics.js';
import { B, isLadder } from './blocks.js';
import { WX, WZ } from './world.js';
import { sfx } from './audio.js';

export class Player {
  constructor() {
    this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3();
    this.hw = 0.3; this.h = 1.8; this.eye = 1.62;
    this.yaw = 0; this.pitch = 0;
    this.onGround = false; this.inWater = false; this.headInWater = false;
    this.walkT = 0; this.stepT = 0; this.hp = 10; this.maxHp = 10; this.hurtT = 0; this.regenT = 0; this.jumps = 0;
  }
  body() { return this; }
  forward() { return new THREE.Vector3(-Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), -Math.cos(this.yaw) * Math.cos(this.pitch)); }
  eyePos() { return new THREE.Vector3(this.pos.x, this.pos.y + this.eye, this.pos.z); }
  update(dt, keys, game) {
    const w = game.world;
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw);
    const rx = -fz, rz = fx;
    let mx = 0, mz = 0;
    if (keys.KeyW || keys.ArrowUp) { mx += fx; mz += fz; }
    if (keys.KeyS || keys.ArrowDown) { mx -= fx; mz -= fz; }
    if (keys.KeyD || keys.ArrowRight) { mx += rx; mz += rz; }
    if (keys.KeyA || keys.ArrowLeft) { mx -= rx; mz -= rz; }
    if (keys.stick) { mx += fx * keys.stick.y + rx * keys.stick.x; mz += fz * keys.stick.y + rz * keys.stick.x; } // touch joystick: analog, gentle push = slow walk
    const len = Math.hypot(mx, mz); if (len > 1 || (len > 0 && !keys.stick)) { mx /= len; mz /= len; }
    const feet = w.get(Math.floor(this.pos.x), Math.floor(this.pos.y + 0.2), Math.floor(this.pos.z));
    const chest = w.get(Math.floor(this.pos.x), Math.floor(this.pos.y + 1.0), Math.floor(this.pos.z));
    const wasWater = this.inWater;
    this.inWater = feet === B.WATER || chest === B.WATER;
    this.headInWater = w.get(Math.floor(this.pos.x), Math.floor(this.pos.y + this.eye), Math.floor(this.pos.z)) === B.WATER;
    if (this.inWater && !wasWater && this.vel.y < -4) sfx.splash();
    const hunger = game.hungerOn() ? game.state.hunger : 10;
    const sprint = (keys.ShiftLeft || keys.ShiftRight || keys.ControlLeft) && hunger > 3;
    let speed = this.inWater ? 3.0 : sprint ? 6.6 : 4.4;
    if (hunger <= 0) speed *= 0.75; // starving: sluggish
    if (game.state.inv.boots && sprint) speed += 0.6;
    const accel = this.onGround ? 18 : this.inWater ? 6 : 7;
    this.vel.x += (mx * speed - this.vel.x) * Math.min(1, accel * dt);
    this.vel.z += (mz * speed - this.vel.z) * Math.min(1, accel * dt);
    const jump = keys.Space;
    if (this.inWater) {
      this.vel.y -= 9 * dt; this.vel.y *= 0.92;
      if (jump) this.vel.y = Math.min(this.vel.y + 22 * dt, 3.6);
      // hop out at edges
      if (jump && this.hitWall) this.vel.y = 6.5;
    } else {
      this.vel.y -= 27 * dt;
      if (jump && this.onGround) { this.vel.y = game.state.inv.boots ? 11.6 : 8.6; sfx.jump(); this.jumps++; }
      // auto-jump onto single blocks
      if (game.settings.autojump && this.onGround && len > 0 && this.hitWall) {
        const ax = this.pos.x + mx * 0.6, az = this.pos.z + mz * 0.6;
        if (collides(w, ax, this.pos.y + 0.1, az, this.hw, 0.8) && !collides(w, ax, this.pos.y + 1.05, az, this.hw, this.h)
          && !collides(w, this.pos.x, this.pos.y + 1.05, this.pos.z, this.hw, this.h)) this.vel.y = 8.6;
      }
    }
    // ladders: walk into them or hold Space to climb, otherwise slide down slowly
    this.onLadder = false;
    for (const dy of [0.1, 1.0]) if (isLadder(w.get(Math.floor(this.pos.x), Math.floor(this.pos.y + dy), Math.floor(this.pos.z)))) this.onLadder = true;
    if (this.onLadder && !this.inWater) {
      if (jump || (len > 0 && this.hitWall)) this.vel.y = 3.4;
      else this.vel.y = Math.max(this.vel.y, keys.ShiftLeft ? 0 : -2.2);
    }
    this.vel.y = Math.max(this.vel.y, -40);
    moveBody(w, this, dt);
    this.pos.x = Math.max(0.6, Math.min(WX - 0.6, this.pos.x));
    this.pos.z = Math.max(0.6, Math.min(WZ - 0.6, this.pos.z));
    // walk animation + footsteps
    const hs = Math.hypot(this.vel.x, this.vel.z);
    if (this.onGround && hs > 0.5) {
      this.walkT += dt * hs * 1.6;
      this.stepT -= dt * hs; if (this.stepT <= 0) { this.stepT = 1.7; sfx.step(); }
    }
    this.hurtT = Math.max(0, this.hurtT - dt);
    this.moving = hs > 0.5; this.sprinting = sprint && hs > 0.5;
  }
  intersectsBlock(x, y, z) {
    return x + 1 > this.pos.x - this.hw && x < this.pos.x + this.hw && z + 1 > this.pos.z - this.hw && z < this.pos.z + this.hw && y + 1 > this.pos.y && y < this.pos.y + this.h;
  }
}
