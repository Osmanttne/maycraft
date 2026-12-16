// Same-home multiplayer: one player hosts their world, friends on the same network join it.
// Each explorer keeps their own inventory, quests and math progress; the world is shared.
import * as THREE from 'three';
import { AvatarModel, AVATAR_OPTIONS, fixAvatar } from './avatar.js';
import { textSprite, lightFactor } from './entities.js';
import { BLOCKS, B } from './blocks.js';
import { esc } from './util.js';
import { sfx } from './audio.js';

export const MP_VERSION = 1;
// Kids can only send these. There is no free typing.
export const PHRASES = ['Hi! 👋', 'Over here!', 'Follow me!', 'Help me!', 'Nice job!', 'Thank you!', 'Look at this!', "Let's build!", 'Time to eat 🍎', 'Bye! 👋'];

const cleanName = (n) => String(n || 'Friend').replace(/[^\p{L}\p{N} _.'-]/gu, '').trim().slice(0, 16) || 'Friend';
function cleanAvatar(a) {
  const out = fixAvatar(a);
  for (const g of AVATAR_OPTIONS) if (!g.opts.some(o => o[0] === out[g.key])) out[g.key] = fixAvatar({})[g.key];
  return out;
}
const num = (v) => typeof v === 'number' && isFinite(v);

class RemotePlayer {
  constructor(game, id, name, avatar) {
    this.game = game; this.id = id; this.name = name;
    this.pos = new THREE.Vector3(); this.target = new THREE.Vector3(); this.yaw = 0; this.pitch = 0; this.sp = 0; this.seen = false;
    this.build(avatar);
  }
  build(avatar) {
    if (this.model) { this.game.scene.remove(this.model.group); this.model.dispose(); }
    this.avatar = cleanAvatar(avatar);
    this.model = new AvatarModel(this.avatar);
    const tag = textSprite(this.name, { color: '#ffffff', scale: 0.008 }); tag.position.y = 2.15; this.model.group.add(tag);
    this.model.group.visible = this.seen;
    this.game.scene.add(this.model.group);
  }
  state(m) {
    if (![m.x, m.y, m.z, m.yaw, m.pitch].every(num)) return;
    this.target.set(m.x, m.y, m.z); this.yaw = m.yaw; this.pitch = m.pitch; this.sp = num(m.sp) ? m.sp : 0;
    if (!this.seen) { this.pos.copy(this.target); this.seen = true; this.model.group.visible = true; }
  }
  update(dt) {
    if (!this.seen) return;
    if (this.pos.distanceTo(this.target) > 8) this.pos.copy(this.target);
    else this.pos.lerp(this.target, Math.min(1, dt * 12));
    const g = this.model.group; g.position.copy(this.pos);
    let d = this.yaw + Math.PI - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
    g.rotation.y += d * Math.min(1, dt * 12);
    this.model.animate(dt, this.sp, this.pitch);
    this.model.setLight(lightFactor(this.game, this.pos));
  }
  remove() { this.game.scene.remove(this.model.group); this.model.dispose(); }
}

export class Multiplayer {
  constructor(game) {
    this.game = game; this.api = window.api?.net;
    this.role = null; // null | 'host' | 'joining' | 'guest'
    this.players = new Map(); // id -> RemotePlayer (host is id 0 on guests)
    this.pending = []; // join requests waiting for a yes or no: {id, name, avatar}
    this.waitHello = new Map();
    this.sendT = 0; this.dayT = 0; this.backlog = null;
    if (this.api) this.api.on((kind, id, m) => { try { this.on(kind, id, m); } catch (e) { console.error(e); } });
  }
  get available() { return !!this.api; }
  get active() { return this.role === 'host' || this.role === 'guest'; }
  get count() { return this.players.size + 1; }
  send(msg) { if (this.role === 'host') this.api.send('all', msg); else if (this.role === 'guest') this.api.send(0, msg); }
  hookWorld() { this.game.world.onEdit = (x, y, z, b) => this.send({ t: 'blk', x, y, z, b }); }

  // ---------- hosting ----------
  async host() {
    const g = this.game;
    const r = await this.api.host({ name: g.state.name });
    if (!r.ok) return r;
    this.role = 'host'; this.code = r.code; this.ips = r.ips; this.hookWorld();
    return r;
  }
  async stop() {
    if (this.role === 'host') this.send({ t: 'bye' });
    await new Promise(r => setTimeout(r, 100));
    await this.api?.stop();
    for (const p of this.players.values()) p.remove();
    this.players.clear(); this.pending = []; this.waitHello.clear();
    if (this.game.world) this.game.world.onEdit = null;
    this.role = null; this.code = null;
  }
  approve(id) {
    const req = this.pending.find(p => p.id === id); if (!req) return;
    this.pending = this.pending.filter(p => p !== req);
    const g = this.game, pl = g.player;
    const others = [{ id: 0, name: g.state.name, avatar: g.state.avatar, x: pl.pos.x, y: pl.pos.y, z: pl.pos.z, yaw: pl.yaw, pitch: pl.pitch }];
    for (const p of this.players.values()) others.push({ id: p.id, name: p.name, avatar: p.avatar, x: p.target.x, y: p.target.y, z: p.target.z, yaw: p.yaw, pitch: p.pitch });
    this.api.send(id, { t: 'welcome', id, seed: g.world.seed, mods: [...g.world.mods.entries()], day: g.state.day, hostName: g.state.name, players: others });
    this.api.send('all', { t: 'join', id, name: req.name, avatar: req.avatar }, id);
    this.players.set(id, new RemotePlayer(g, id, req.name, req.avatar));
    g.ui.toast(`<b>${esc(req.name)}</b> joined your world!`, 'good'); sfx.quest();
    g.ui.refreshMp();
  }
  deny(id) {
    this.pending = this.pending.filter(p => p.id !== id);
    this.api.send(id, { t: 'deny' }); setTimeout(() => this.api.kick(id), 300);
    this.game.ui.refreshMp();
  }
  kick(id) {
    const p = this.players.get(id); if (!p) return;
    this.api.send(id, { t: 'kick' }); setTimeout(() => this.api.kick(id), 300);
  }

  // ---------- joining ----------
  async join(code, status) {
    const g = this.game, s = g.peekSave;
    let f;
    if (code.includes('.')) f = { host: code, port: 47800, name: 'your friend' }; // typed the host's address
    else {
      status(`Looking for room ${code} on your network…`);
      f = await this.api.find(code, 8000);
      if (!f) return { ok: false, error: "Couldn't find that room. Check the code and that both computers are on the same Wi-Fi. You can also type the address shown on the host's screen." };
    }
    status(`Found ${cleanName(f.name)}'s world. Connecting…`);
    if (!await this.api.join(f.host, f.port)) return { ok: false, error: "Couldn't connect. The host's computer may need to allow MayQuest through Windows Firewall." };
    this.role = 'joining';
    this.api.send(0, { t: 'hello', v: MP_VERSION, name: s.name, avatar: s.avatar });
    status(`Asking ${cleanName(f.name)} to let you in…`);
    return new Promise(res => {
      this.joinRes = (r) => { clearTimeout(this.joinTimer); this.joinRes = null; if (!r.ok) { this.role = null; this.api.stop(); } res(r); };
      this.joinTimer = setTimeout(() => this.joinRes && this.joinRes({ ok: false, error: 'No answer from the host. Try again in a moment.' }), 90000);
    });
  }
  cancelJoin() { if (this.joinRes) this.joinRes({ ok: false, error: 'Cancelled.' }); }
  // called by the game once the host's world is built
  ready(players) {
    this.role = 'guest'; this.hookWorld();
    for (const p of players) { const rp = new RemotePlayer(this.game, p.id, cleanName(p.name), p.avatar); rp.state(p); this.players.set(p.id, rp); }
    const b = this.backlog || []; this.backlog = null;
    for (const m of b) this.on('msg', 0, m);
  }
  async leave() { await this.api.stop(); for (const p of this.players.values()) p.remove(); this.players.clear(); this.role = null; }

  // ---------- messages ----------
  on(kind, id, m) {
    const g = this.game;
    if (this.role === 'host') {
      if (kind === 'conn') { this.waitHello.set(id, setTimeout(() => this.api.kick(id), 10000)); return; }
      if (kind === 'close') {
        clearTimeout(this.waitHello.get(id)); this.waitHello.delete(id);
        this.pending = this.pending.filter(p => p.id !== id);
        const p = this.players.get(id);
        if (p) { p.remove(); this.players.delete(id); this.api.send('all', { t: 'left', id }); g.ui.toast(`${esc(p.name)} left`, 'info'); }
        g.ui.refreshMp(); return;
      }
      if (!m || typeof m.t !== 'string') return;
      if (m.t === 'hello') {
        clearTimeout(this.waitHello.get(id)); this.waitHello.delete(id);
        if (m.v !== MP_VERSION) { this.api.send(id, { t: 'deny', reason: 'version' }); setTimeout(() => this.api.kick(id), 300); return; }
        if (this.players.has(id) || this.pending.some(p => p.id === id)) return;
        this.pending.push({ id, name: cleanName(m.name), avatar: cleanAvatar(m.avatar) });
        this.api.send(id, { t: 'wait' });
        g.ui.joinRequest(); return;
      }
      const p = this.players.get(id); if (!p) return; // nothing else until approved
      if (m.t === 'st') { p.state(m); this.api.send('all', { t: 'st', id, x: m.x, y: m.y, z: m.z, yaw: m.yaw, pitch: m.pitch, sp: m.sp }, id); }
      else if (m.t === 'blk') { if (this.validEdit(m)) { g.world.setRemote(m.x, m.y, m.z, m.b); this.api.send('all', { t: 'blk', x: m.x, y: m.y, z: m.z, b: m.b }, id); } }
      else if (m.t === 'chat') { if (g.settings.mp.chat && PHRASES[m.p]) { this.showChat(p.name, m.p); this.api.send('all', { t: 'chat', id, p: m.p }, id); } }
      else if (m.t === 'av') { p.build(m.avatar); this.api.send('all', { t: 'av', id, avatar: p.avatar }, id); }
      return;
    }
    // ----- guest side: everything comes from the host (id 0) -----
    if (kind === 'close') {
      if (this.role === 'joining' && this.joinRes) this.joinRes({ ok: false, error: 'The host closed the connection.' });
      else if (this.role === 'guest') g.hostLost(this.kicked ? 'The host sent you home.' : 'The host stopped playing together.');
      return;
    }
    if (kind !== 'msg' || !m) return;
    if (this.role === 'joining') {
      if (m.t === 'deny') this.joinRes?.({ ok: false, error: m.reason === 'version' ? 'You and the host have different versions of MayQuest. Both of you need the newest version.' : 'The host said not this time.' });
      else if (m.t === 'welcome') { this.myId = m.id; this.hostName = cleanName(m.hostName); this.backlog = []; this.joinRes?.({ ok: true, data: m }); }
      else if (this.backlog) this.backlog.push(m);
      return;
    }
    if (this.role !== 'guest') { if (this.backlog) this.backlog.push(m); return; }
    switch (m.t) {
      case 'st': this.players.get(m.id)?.state(m); break;
      case 'blk': if (this.validEdit(m)) g.world.setRemote(m.x, m.y, m.z, m.b); break;
      case 'join': if (!this.players.has(m.id)) { this.players.set(m.id, new RemotePlayer(g, m.id, cleanName(m.name), m.avatar)); g.ui.toast(`<b>${esc(cleanName(m.name))}</b> joined`, 'good'); } break;
      case 'left': { const p = this.players.get(m.id); if (p) { p.remove(); this.players.delete(m.id); g.ui.toast(`${esc(p.name)} left`, 'info'); } break; }
      case 'chat': { const p = this.players.get(m.id); if (p && PHRASES[m.p]) this.showChat(p.name, m.p); break; }
      case 'av': this.players.get(m.id)?.build(m.avatar); break;
      case 'day': if (num(m.d)) g.state.day = ((m.d % 1) + 1) % 1; break;
      case 'kick': this.kicked = true; break;
      case 'bye': g.hostLost('The host stopped playing together.'); break;
    }
  }
  validEdit(m) {
    const w = this.game.world;
    if (![m.x, m.y, m.z, m.b].every(Number.isInteger) || !w.inside(m.x, m.y, m.z) || !BLOCKS[m.b]) return false;
    if (m.b === B.CORE || m.b === B.VAULT || w.get(m.x, m.y, m.z) === B.CORE) return false;
    return true;
  }
  chat(i) {
    if (!this.active || !PHRASES[i]) return;
    this.showChat(this.game.state.name, i);
    this.send({ t: 'chat', id: this.role === 'host' ? 0 : this.myId, p: i });
  }
  showChat(name, i) { this.game.ui.toast(`<b>${esc(name)}:</b> ${PHRASES[i]}`, 'chat'); sfx.click(); }
  avatarChanged() { if (this.active) this.send({ t: 'av', id: this.role === 'host' ? 0 : this.myId, avatar: this.game.state.avatar }); }
  dayChanged() { if (this.role === 'host') this.send({ t: 'day', d: this.game.state.day }); }

  // every frame while playing
  tick(dt) {
    if (!this.active) return;
    const g = this.game, p = g.player;
    for (const rp of this.players.values()) rp.update(dt);
    this.sendT -= dt;
    if (this.sendT <= 0) {
      this.sendT = 0.1;
      const r = v => Math.round(v * 100) / 100;
      this.send({ t: 'st', id: this.role === 'host' ? 0 : this.myId, x: r(p.pos.x), y: r(p.pos.y), z: r(p.pos.z), yaw: r(p.yaw), pitch: r(p.pitch), sp: r(Math.hypot(p.vel.x, p.vel.z)) });
    }
    if (this.role === 'host') { this.dayT -= dt; if (this.dayT <= 0) { this.dayT = 3; this.dayChanged(); } }
  }
}
