// MayQuest — main game
import { TOUCH, WEB, touchText } from './platform.js'; // first: sets up window.api outside the desktop app
import * as THREE from 'three';
import { $, clamp, lerp, bus, esc } from './util.js';
import { World, WX, WZ, WY, SEA } from './world.js';
import { ChunkManager, uniforms as worldUniforms, CHUNK } from './mesher.js';
import { B, BLOCKS, PICKS, ORE_INFO, PLACEABLE, FOODS, isFood, isDoor, isBed, isCrop, doorInfo, doorId, bedInfo, bedId, FACING, facingFromYaw } from './blocks.js';
import { atlasTexture, crackTextures, blockColor, tileRect, oreIcon, blockIcon, itemIcon, ICONS } from './textures.js';
import { raycast, rayBox } from './physics.js';
import { Player } from './player.js';
import { Mob, MOB_KINDS, Boss, Sage, Pet, Critter, makeCrystal, lightFactor } from './entities.js';
import { AvatarModel, DEFAULT_AVATAR, fixAvatar } from './avatar.js';
import { Multiplayer } from './net.js';
import { Restoration } from './restore.js';
import { TOPICS, TOPIC, ALL_TOPICS, showAnswer, COURSE_BY_ID, DEFAULT_COURSE } from './math.js';
import { CHAPTERS, useCourse, RECIPES, PETS, SHOP, rankOf, RANK_TITLES } from './content.js';
import { Missions } from './missions.js';
import { UI } from './ui.js';
import { Quiz } from './quiz.js';
import { TouchControls } from './touch.js';
import { initAudio, sfx, setVolumes } from './audio.js';

THREE.ColorManagement.enabled = false;
const AUTOTEST = location.search.includes('autotest');
const DAY_LEN = 600; // seconds per full day
const REACH = 5.5;
const TIPS = ['Glitchlings hate the light. Torches keep them away!', 'Every ore is locked by a math puzzle. Copper is easiest, Prismite is hardest.',
  'Stuck in a hole? Jump and place a block under yourself to climb out.', 'Hold Shift to sprint.', 'Puzzle Vaults are purple and gold. Your compass can point to one!',
  'Wrong answers are fine. Read the steps and try another!', 'Talk to Professor Hoot to buy pets with Glitch Shards.', 'Press C to open the Math Codex any time.',
  'Hungry? Pick berries from bushes, find apples in tree leaves, or plant carrot seeds.', 'Sleep in a bed to skip the night. Your bed is also where you wake up!',
  'Press V to see your explorer from behind or in front.'];
const DEFAULT_SETTINGS = { sens: 1, fov: 75, sfx: 0.7, music: 0.35, autojump: true, mobs: 'normal', hunger: 'normal', mp: { enabled: false, approve: 'host', chat: true }, pin: null, updates: 'ask', difficulty: 0, topicMode: 'story', topics: [] };
const CROP_STAGE_SECS = 75;   // play-seconds per carrot growth stage
const BUSH_REGROW_SECS = 150; // play-seconds for a picked bush to fruit again

function mobIcon(color) {
  const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
  g.fillStyle = color; g.fillRect(1, 2, 14, 13); g.fillStyle = '#fff'; g.fillRect(3, 5, 4, 4); g.fillRect(9, 5, 4, 4);
  g.fillStyle = '#111'; g.fillRect(4, 6, 2, 3); g.fillRect(10, 6, 2, 3); g.fillRect(4, 11, 8, 2); g.fillStyle = color; g.fillRect(3, 0, 2, 2); g.fillRect(11, 0, 2, 2);
  return c.toDataURL();
}

class Game {
  constructor() {
    this.canvas = $('c');
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: AUTOTEST });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    this.renderer.autoClear = false;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x9fd4ff, 60, 120);
    this.camera = new THREE.PerspectiveCamera(75, 1, 0.08, 600);
    this.camera.rotation.order = 'YXZ';
    this.hudScene = new THREE.Scene(); this.hudCam = new THREE.PerspectiveCamera(70, 1, 0.01, 10);
    this.hemi = new THREE.HemisphereLight(0xdfefff, 0x6b5a45, 1.0); this.scene.add(this.hemi);
    this.sunLight = new THREE.DirectionalLight(0xffffff, 0.7); this.sunLight.position.set(0.5, 1, 0.3); this.scene.add(this.sunLight);
    this.hudScene.add(new THREE.AmbientLight(0xffffff, 1.0));
    this.settings = Object.assign({}, DEFAULT_SETTINGS);
    this.ui = new UI(this); this.quiz = new Quiz(this); this.missions = new Missions(this); this.net = new Multiplayer(this);
    if (TOUCH) this.touch = new TouchControls(this);
    this.player = new Player();
    this.keys = {}; this.mouse = { left: false, right: false };
    this.mode = 'boot'; this.locked = false;
    this.mobs = []; this.critters = []; this.pet = null; this.boss = null; this.sage = null; this.crystals = [];
    this.particles = []; this.mining = { x: -1, y: -1, z: -1, t: 0 }; this.swing = 0; this.target = null;
    this.time = 0; this.daylight = 1; this.spawnT = 0; this.saveT = 0; this.checkT = 0;
    this.view = 0; this.avatar = null; // 0 first person, 1 behind, 2 in front
    this.buildSkyAndFX();
    this.bindInput();
    addEventListener('resize', () => this.resize()); this.resize();
    this.last = performance.now();
    requestAnimationFrame(t => this.loop(t));
  }

  // ---------------- setup ----------------
  resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.hudCam.aspect = w / h; this.hudCam.updateProjectionMatrix();
  }
  buildSkyAndFX() {
    const sc = this.scene;
    this.sun = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), new THREE.MeshBasicMaterial({ color: 0xfff2a8, fog: false }));
    this.moon = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ color: 0xe8ecff, fog: false }));
    sc.add(this.sun, this.moon);
    const sp = []; for (let i = 0; i < 900; i++) { const v = new THREE.Vector3().randomDirection(); if (v.y < -0.1) v.y = -v.y; sp.push(v.x * 400, v.y * 400, v.z * 400); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0 }));
    sc.add(this.stars);
    // blocky clouds
    const cc = document.createElement('canvas'); cc.width = cc.height = 64; const g = cc.getContext('2d');
    for (let i = 0; i < 26; i++) { g.fillStyle = '#fff'; const x = Math.random() * 56 | 0, y = Math.random() * 56 | 0; g.fillRect(x, y, 4 + Math.random() * 10 | 0, 2 + Math.random() * 5 | 0); }
    const ct = new THREE.CanvasTexture(cc); ct.magFilter = THREE.NearestFilter; ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(4, 4);
    this.clouds = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshBasicMaterial({ map: ct, transparent: true, opacity: 0.85, fog: false, depthWrite: false, side: THREE.DoubleSide }));
    this.clouds.rotation.x = -Math.PI / 2; this.clouds.position.set(WX / 2, 105, WZ / 2); sc.add(this.clouds);
    // selection outline + crack overlay
    this.select = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004, 1.004, 1.004)), new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.55 }));
    this.select.visible = false; sc.add(this.select);
    this.crack = new THREE.Mesh(new THREE.BoxGeometry(1.008, 1.008, 1.008), new THREE.MeshBasicMaterial({ map: crackTextures[0], transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }));
    this.crack.visible = false; sc.add(this.crack);
    // held item
    this.held = new THREE.Group(); this.hudScene.add(this.held); this.heldId = undefined;
    this.particleGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
    // zap beam
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), new THREE.MeshBasicMaterial({ color: 0x7ff3ff, transparent: true, opacity: 0.9, fog: false }));
    this.beam.visible = false; sc.add(this.beam); this.beamT = 0;
    this.restore = new Restoration(sc);
  }

  // ---------------- input ----------------
  bindInput() {
    addEventListener('keydown', e => {
      if (e.code === 'F11' || e.code === 'F12') return;
      if (this.quiz.open) {
        if (e.key === 'Enter' && document.activeElement !== $('qInput')) { e.preventDefault(); this.quiz.enter(); }
        else if (/^Digit[1-4]$/.test(e.code) && !$('qChoices').hidden && document.activeElement !== $('qInput')) { const b = $('qChoices').querySelectorAll('button')[+e.code.slice(5) - 1]; if (b && !b.disabled) b.click(); }
        return;
      }
      if (this.ui.isOpen) {
        const p = this.ui.panel;
        if (document.activeElement && document.activeElement.tagName === 'INPUT' && document.activeElement.type !== 'range' && document.activeElement.type !== 'checkbox') return;
        if (e.code === 'Escape' || (e.code === 'KeyE' && p === 'inv') || (e.code === 'KeyJ' && p === 'journal') || (e.code === 'KeyC' && p === 'codex')) {
          if (p !== 'dead' && p !== 'dialog') this.ui.close(); else if (p === 'dialog' && e.code === 'Escape') this.ui.close();
        }
        return;
      }
      if (this.mode !== 'play') return;
      this.keys[e.code] = true;
      if (e.code === 'Space') e.preventDefault();
      if (e.code === 'KeyE') this.ui.open('inv');
      else if (e.code === 'KeyJ') this.ui.open('journal');
      else if (e.code === 'KeyC') this.ui.open('codex');
      else if (e.code === 'Escape' && !this.locked) this.ui.open('pause');
      else if (e.code === 'KeyV' || e.code === 'F5') { this.view = (this.view + 1) % 3; this.ui.toast(['First-person view', 'Looking from behind', 'Looking at your face'][this.view], 'info'); }
      else if (e.code === 'KeyF') this.eatBest();
      else if (e.code === 'KeyT' && this.net.active) { if (this.settings.mp.chat) this.ui.open('chat'); else this.ui.toast('Quick chat is turned off', 'info'); }
      else if (/^Digit[1-9]$/.test(e.code)) { this.state.sel = +e.code.slice(5) - 1; this.ui.hud(); }
    });
    addEventListener('keyup', e => { this.keys[e.code] = false; });
    addEventListener('blur', () => { this.keys = {}; this.mouse.left = this.mouse.right = false; });
    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === this.canvas;
      if (this.locked && (this.ui.isOpen || this.quiz.open || this.mode !== 'play')) { document.exitPointerLock(); return; }
      if (this.locked) { $('clickToPlay').hidden = true; return; }
      this.keys = {}; this.mouse.left = false;
      if (this.mode === 'play' && !this.ui.isOpen && !this.quiz.open && !this.pendingBoss) this.ui.open('pause');
    });
    document.addEventListener('mousemove', e => {
      if (!this.locked || this.mode !== 'play') return;
      const s = 0.0022 * this.settings.sens;
      this.player.yaw -= e.movementX * s;
      this.player.pitch = clamp(this.player.pitch - e.movementY * s, -1.55, 1.55);
    });
    this.canvas.addEventListener('mousedown', e => {
      initAudio();
      if (this.mode !== 'play') return;
      if (!this.locked) { this.lock(); return; }
      if (e.button === 0) { this.mouse.left = true; this.primaryClick(); }
      if (e.button === 2) { this.mouse.right = true; this.secondaryClick(); }
    });
    addEventListener('mouseup', e => { if (e.button === 0) { this.mouse.left = false; this.mining.t = 0; } if (e.button === 2) this.mouse.right = false; });
    this.canvas.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('wheel', e => {
      if (this.mode !== 'play' || !this.locked) return;
      this.state.sel = (this.state.sel + (e.deltaY > 0 ? 1 : 8)) % 9; this.ui.hud();
    }, { passive: true });
    $('clickToPlay').addEventListener('mousedown', () => { initAudio(); this.lock(); });
    // title buttons
    $('btnContinue').onclick = () => { initAudio(); this.continueGame(); };
    $('btnNew').onclick = () => { initAudio(); $('titleButtons').hidden = true; $('newGame').hidden = false; $('newWarn').hidden = !this.peekSave; this.ui.coursePicker($('coursePick'), this.peekSave?.course || DEFAULT_COURSE); if (!TOUCH) $('heroName').focus(); }; // touch: keyboard only when the name box is tapped
    $('btnNewBack').onclick = () => { $('titleButtons').hidden = false; $('newGame').hidden = true; };
    $('btnNewGo').onclick = () => this.newGame($('heroName').value.trim() || 'Explorer', this.ui.pickedCourse);
    $('heroName').addEventListener('keydown', e => { if (e.key === 'Enter') { if (TOUCH) $('heroName').blur(); else $('btnNewGo').click(); } }); // touch: the keyboard's enter key just closes the keyboard
    $('btnParentT').onclick = () => this.ui.open('parentT');
    $('btnJoinT').onclick = () => { initAudio(); this.ui.open('joinT'); };
    $('btnSettingsT').onclick = () => this.ui.open('settingsT');
    $('btnQuit').onclick = () => window.api?.quit();
  }
  lock() {
    if (this.mode !== 'play') return;
    if (AUTOTEST && !this._testLock) return;
    if (TOUCH) { this.locked = true; $('clickToPlay').hidden = true; return; } // no mouse to capture on a touch screen
    try {
      const r = this.canvas.requestPointerLock();
      if (r && r.catch) r.catch(() => { $('clickToPlay').hidden = false; });
    } catch (e) { $('clickToPlay').hidden = false; }
    setTimeout(() => { if (!this.locked && this.mode === 'play' && !this.ui.isOpen && !this.quiz.open) $('clickToPlay').hidden = false; }, 400);
  }
  unlock() { if (TOUCH) { this.locked = false; this.touch?.release(); } if (document.pointerLockElement) document.exitPointerLock(); this.mouse.left = false; this.keys = {}; }
  resumeAfterUI() { if (this.mode === 'play' && !this.ui.isOpen && !this.quiz.open) { this.ui.hud(); this.lock(); } }
  get paused() { return this.mode !== 'play' || this.ui.isOpen || this.quiz.open || !this.locked; }

  // ---------------- settings & saving ----------------
  async loadSettings() {
    try { const s = await window.api?.load('settings'); if (s) Object.assign(this.settings, JSON.parse(s)); } catch (e) { }
    this.settings.mp = Object.assign({}, DEFAULT_SETTINGS.mp, this.settings.mp);
    this.applySettings(false);
  }
  applySettings(save = true) {
    const s = this.settings;
    this.camera.fov = s.fov; this.camera.updateProjectionMatrix();
    setVolumes(s.sfx, s.music);
    if (save) window.api?.save('settings', JSON.stringify(s));
    this.titleButtons();
  }
  titleButtons() { $('btnJoinT').hidden = !(this.settings.mp.enabled && this.peekSave && this.net.available); }
  async save() {
    if (!this.state || !this.world || AUTOTEST) return;
    const s = this.state;
    if (this.home) { // visiting a friend's world: save my explorer, but keep my own world as it was
      const out = Object.assign({}, s, this.home, { player: Object.assign({}, this.home.player, { hp: this.player.hp, maxHp: this.player.maxHp }) });
      try { await window.api?.save('world1', JSON.stringify(out)); } catch (e) { console.error(e); }
      return;
    }
    s.player = { x: this.player.pos.x, y: this.player.pos.y, z: this.player.pos.z, yaw: this.player.yaw, pitch: this.player.pitch, hp: this.player.hp, maxHp: this.player.maxHp };
    s.mods = [...this.world.mods.entries()];
    try { await window.api?.save('world1', JSON.stringify(s)); } catch (e) { console.error(e); }
    s.mods = null;
  }
  freshState(name, seed, course = DEFAULT_COURSE) {
    return {
      v: 1, name, seed, course, courseProgress: {}, xp: 0, streak: 0, bestStreak: 0, day: 0.06,
      inv: { blocks: { [B.TORCH]: 6 }, food: { apple: 4 }, ores: { copper: 0, iron: 0, gold: 0, prismite: 0 }, shards: 0, pick: 0, boots: false, lamp: 0 },
      hotbar: [B.TORCH, 'apple', null, null, null, null, null, null, null], sel: 0,
      hunger: 10, exhaust: 0, avatar: Object.assign({}, DEFAULT_AVATAR), crops: {}, bushes: {}, bed: null,
      stats: { mined: {}, placed: 0, crafted: {}, defeated: 0, vaults: 0, problems: 0, correct: 0, playSeconds: 0 },
      topicStats: {}, mistakes: [], missions: { chapter: 0, index: 0, count: 0, crystals: 0 },
      pets: [], activePet: null, player: null, mods: null
    };
  }

  // ---------------- boot / title ----------------
  async boot() {
    try { await Promise.all([document.fonts.load('700 40px "Pixelify Sans"'), document.fonts.load('700 40px "Fredoka"'), document.fonts.load('800 20px Nunito')]); } catch (e) { }
    await this.loadSettings();
    let raw = null; try { raw = await window.api?.load('world1'); } catch (e) { }
    if (raw) { try { this.peekSave = JSON.parse(raw); } catch (e) { this.peekSave = null; } }
    $('btnContinue').hidden = !this.peekSave; this.titleButtons();
    if (this.peekSave) await this.buildWorld(this.peekSave.seed, this.peekSave.mods);
    else await this.buildWorld((Math.random() * 1e9) | 0, null);
    this.freshWorld = !this.peekSave;
    this.restore.setTarget(this.peekSave ? this.peekSave.missions?.crystals ?? 0 : 6, true); // title screen shows the island as it was left
    this.mode = 'title';
    $('loading').hidden = true; $('title').hidden = false;
    this.version = (await window.api?.version?.()) || '';
    $('verTag').textContent = this.version ? 'Version ' + this.version : '';
    this.store = !!(await window.api?.isStore?.()); // Microsoft Store copy: the Store does updates
    $('btnUpdate').onclick = () => this.installUpdate();
    $('btnUpdLater').onclick = () => { $('updateCard').hidden = true; };
    if (!AUTOTEST && !this.store && this.settings.updates !== 'off') setTimeout(() => this.checkUpdate(), 1500);
    if (AUTOTEST) {
      const role = new URLSearchParams(location.search).get('role');
      if (role === 'touch') import('./touchtest.js').then(m => m.run(this)); else if (role === 'update') this.updatetest(); else if (role) this.mptest(role); else this.autotest();
    }
  }
  async buildWorld(seed, mods) {
    $('loading').hidden = false; $('title').hidden = true;
    $('loadTip').textContent = touchText(TIPS[Math.random() * TIPS.length | 0]);
    const prog = p => $('loadFill').style.width = (p * 100) + '%';
    if (this.chunks) this.chunks.disposeAll();
    this.clearEntities();
    this.world = new World(seed);
    if (mods) for (const [i, id] of mods) this.world.mods.set(i, id);
    await this.world.generate(p => prog(p * 0.6));
    this.chunks = new ChunkManager(this.world, this.scene);
    this.world.onChange = (x, y, z) => { this.chunks.markAround(x, z, 16); };
    const n = this.chunks.nx * this.chunks.nz;
    for (let k = 0; k < n; k++) {
      this.chunks.rebuild(k % this.chunks.nx, Math.floor(k / this.chunks.nx));
      if (k % 8 === 7) { prog(0.6 + 0.4 * k / n); await new Promise(r => setTimeout(r, 0)); }
    }
    prog(1);
    const L = this.world.landmarks;
    this.sage = new Sage(...L.sage); this.scene.add(this.sage.group);
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * 6.28, r = 12 + Math.random() * 50, x = Math.floor(WX / 2 + Math.cos(a) * r), z = Math.floor(WZ / 2 + Math.sin(a) * r);
      const y = this.world.topY(x, z); const top = this.world.get(x, y, z);
      if (top === B.GRASS || top === B.SNOW) { const c = new Critter(x + .5, y + 1, z + .5); this.critters.push(c); this.scene.add(c.group); }
    }
  }
  clearEntities() {
    for (const e of [...this.mobs, ...this.critters, ...this.crystals.map(c => ({ group: c }))]) this.scene.remove(e.group);
    if (this.sage) this.scene.remove(this.sage.group);
    if (this.pet) this.scene.remove(this.pet.group);
    if (this.boss) this.scene.remove(this.boss.group);
    this.mobs = []; this.critters = []; this.crystals = []; this.pet = null; this.boss = null; this.sage = null;
    for (const p of this.particles) this.scene.remove(p.mesh); this.particles = [];
  }
  async newGame(name, course = DEFAULT_COURSE) {
    $('newGame').hidden = true; $('titleButtons').hidden = false;
    if (!this.freshWorld) await this.buildWorld((Math.random() * 1e9) | 0, null);
    this.freshWorld = false;
    this.state = this.freshState(name, this.world.seed, course);
    useCourse(course);
    const sp = this.world.landmarks.spawn;
    this.player.pos.set(sp[0], sp[1], sp[2]); this.player.vel.set(0, 0, 0);
    this.player.yaw = 0; this.player.pitch = -0.05; this.player.hp = this.player.maxHp = 10;
    this.startPlay();
    this.save();
    const welcome = () => {
      setTimeout(() => this.ui.banner('Welcome to Cubeland', name, 'Find Professor Hoot. Follow the arrow at the top right!'), 600);
      setTimeout(() => this.ui.toast('W A S D to move · Space to jump · Mouse to look', 'info'), 3800);
      setTimeout(() => this.ui.toast('Left-click to dig · Right-click to place or talk', 'info'), 7500);
      setTimeout(() => this.ui.toast('Watch your food bar! Right-click with an apple to eat', 'info'), 11500);
    };
    this.ui.open('avatar', { first: true, onDone: welcome });
  }
  migrateState(s) {
    // saves from before 1.2 were all pre-algebra
    if (!COURSE_BY_ID[s.course]) s.course = DEFAULT_COURSE;
    s.courseProgress ||= {};
    useCourse(s.course);
    Object.assign(s.inv, { lamp: s.inv.lamp || 0 });
    // saves from version 1.0 predate food, farming, beds and avatars
    s.inv.food ||= { apple: 4 }; s.hunger ??= 10; s.exhaust ??= 0; s.crops ||= {}; s.bushes ||= {}; s.bed ??= null;
    s.avatar = fixAvatar(s.avatar);
    if (!s.seenV11) { s.seenV11 = true; if (!s.hotbar.includes('apple')) { const i = s.hotbar.findIndex(h => h == null || !((s.inv.food[h] || s.inv.blocks[h]) > 0)); if (i >= 0) s.hotbar[i] = 'apple'; } return true; }
    return false;
  }
  // Change math level. Story progress is kept per level, so switching back picks up where it left off.
  switchCourse(id) {
    const s = this.state; if (!s || !COURSE_BY_ID[id] || id === s.course) return;
    s.courseProgress[s.course] = s.missions;
    s.missions = s.courseProgress[id] || { chapter: 0, index: 0, count: 0, crystals: 0 };
    delete s.courseProgress[id];
    s.course = id; s.streak = 0;
    const c = useCourse(id);
    if (this.boss) { this.scene.remove(this.boss.group); this.boss = null; }
    this.refreshCrystals(true); this.ui.hud(); this.missions.check(); this.save();
    this.ui.banner('New math level', `${c.grade}: ${c.name}`, s.missions.chapter || s.missions.index ? 'Welcome back! Your quests in this level pick up where you left off.' : 'Talk to Professor Hoot to start this level\'s story.');
  }
  async continueGame() {
    const s = this.peekSave; if (!s) return;
    s.mods = null; this.state = s;
    if (this.migrateState(s)) setTimeout(() => this.ui.open('news'), 900);
    const p = s.player || {};
    const sp = this.world.landmarks.spawn;
    this.player.pos.set(p.x ?? sp[0], p.y ?? sp[1], p.z ?? sp[2]); this.player.vel.set(0, 0, 0);
    this.player.yaw = p.yaw || 0; this.player.pitch = p.pitch || 0; this.player.maxHp = p.maxHp || 10; this.player.hp = p.hp || this.player.maxHp;
    this.startPlay();
    this.ui.toast(`Welcome back, ${s.name}!`, 'good');
  }
  startPlay() {
    this.mode = 'play';
    $('title').hidden = true; $('loading').hidden = true; $('hud').hidden = false;
    this.player.hurtT = 0;
    this.refreshCrystals(true);
    if (this.state.activePet) this.setPet(this.state.activePet, true);
    this.rebuildAvatar();
    this.ui.hud();
    this.missions.check();
    $('clickToPlay').hidden = false;
    this.lock();
  }
  // ---------------- updates ----------------
  async checkUpdate(manual) {
    const u = window.api?.update; if (!u) return null;
    const r = await u.check();
    if (r && r.available) {
      this.update = r;
      $('updTitle').textContent = `MayQuest ${r.version} is ready!`;
      $('updNotes').innerHTML = (r.notes || []).slice(0, 5).map(n => `<li>${esc(n)}</li>`).join('');
      $('updMsg').textContent = r.reinstall ? 'This update is bigger than usual. Download it again from the MayQuest website.' : (r.size ? `About ${Math.max(1, Math.round(r.size / 1e6))} MB. Your saved game is kept.` : 'Your saved game is kept.');
      $('btnUpdate').hidden = !!r.reinstall;
      if (this.mode === 'title') $('updateCard').hidden = false;
    }
    return r;
  }
  async installUpdate() {
    const u = window.api?.update; if (!u || !this.update) return;
    $('btnUpdate').disabled = $('btnUpdLater').disabled = true;
    const bar = $('updateCard').querySelector('.updbar'); bar.hidden = false;
    $('updMsg').textContent = 'Downloading…';
    u.onProgress(p => { $('updFill').style.width = (p * 100) + '%'; });
    const r = await u.install();
    if (!r.ok) { $('updMsg').textContent = "Couldn't update: " + r.error; $('btnUpdate').disabled = $('btnUpdLater').disabled = false; bar.hidden = true; return r; }
    $('updMsg').textContent = 'Restarting MayQuest…';
    if (this.state && this.mode === 'play') await this.save();
    await new Promise(res => setTimeout(res, 600));
    if (AUTOTEST) window.api?.log('update installed, restarting');
    u.restart();
    return r;
  }

  // ---------------- playing together ----------------
  async joinGame(code) {
    const own = this.peekSave;
    const r = await this.net.join(code, msg => this.ui.mpStatus(msg));
    if (!r.ok) { this.ui.mpStatus(r.error, true); return; }
    const w = r.data;
    this.ui.panel = null; $('overlay').hidden = true;
    // remember my own world so saving while visiting never touches it
    this.home = { seed: own.seed, mods: own.mods, player: own.player, bed: own.bed ?? null, crops: own.crops || {}, bushes: own.bushes || {}, day: own.day };
    await this.buildWorld(w.seed, w.mods);
    const s = own; s.mods = null; this.state = s; this.migrateState(s);
    s.crops = {}; s.bushes = {}; s.bed = null; s.day = typeof w.day === 'number' ? w.day : s.day;
    const sp = this.world.landmarks.spawn;
    this.player.pos.set(sp[0] + (Math.random() - .5) * 2, sp[1], sp[2] + 1); this.player.vel.set(0, 0, 0);
    this.player.yaw = 0; this.player.pitch = 0; this.player.maxHp = own.player?.maxHp || 10; this.player.hp = this.player.maxHp;
    this.startPlay();
    this.net.ready(w.players || []);
    this.ui.banner('Playing together!', `${this.net.hostName}'s world`, 'Your own pack, quests and math progress come with you. Press T for quick chat.');
  }
  hostLost(msg) {
    if (this.leaving) return; this.leaving = true;
    this.ui.banner('Back home', msg, 'Your progress is saved.');
    setTimeout(() => this.leaveFriend(), 2500);
  }
  async leaveFriend() { // guest: save my explorer and reload into my own world
    this.leaving = true;
    await this.save();
    await this.net.leave();
    if (AUTOTEST) { window.api?.log('guest went home'); return; }
    location.reload();
  }
  async quitToTitle() {
    if (this.home) return this.leaveFriend();
    if (this.net.role === 'host') await this.net.stop();
    await this.save();
    this.ui.panel = null; $('overlay').hidden = true;
    this.unlock();
    this.mode = 'title'; $('hud').hidden = true; $('title').hidden = false; $('clickToPlay').hidden = true;
    for (const m of this.mobs) this.scene.remove(m.group); this.mobs = [];
    if (this.boss) { this.scene.remove(this.boss.group); this.boss = null; }
    if (this.pet) { this.scene.remove(this.pet.group); this.pet = null; }
    if (this.avatar) { this.scene.remove(this.avatar.group); this.avatar.dispose(); this.avatar = null; }
    this.view = 0;
    this.select.visible = false; this.crack.visible = false; this.held.clear(); this.heldId = undefined;
    const raw = JSON.stringify(Object.assign({}, this.state, { mods: [...this.world.mods.entries()] }));
    this.peekSave = JSON.parse(raw); this.state = null;
    $('btnContinue').hidden = false; this.titleButtons();
  }

  // ---------------- inventory, xp, crafting ----------------
  // items are block ids (numbers) or food keys (strings)
  count(item) { const inv = this.state.inv; return isFood(item) ? (inv.food[item] || 0) : (inv.blocks[item] || 0); }
  toHotbar(item) {
    const s = this.state; if (s.hotbar.includes(item)) return;
    const i = s.hotbar.findIndex(h => h == null || !(this.count(h) > 0));
    if (i >= 0) s.hotbar[i] = item;
  }
  addBlock(id, n = 1) {
    const s = this.state;
    s.inv.blocks[id] = (s.inv.blocks[id] || 0) + n;
    if (PLACEABLE.includes(id)) this.toHotbar(id);
    this.ui.hud();
  }
  addFood(k, n = 1) { const f = this.state.inv.food; f[k] = (f[k] || 0) + n; this.toHotbar(k); this.ui.hud(); }

  // ---------------- food & hunger ----------------
  hungerOn() { return this.settings.hunger !== 'off'; }
  eat(k) {
    const s = this.state, f = FOODS[k];
    if (!(s.inv.food[k] > 0)) return false;
    if (this.hungerOn() && s.hunger >= 10) { this.ui.toast("You're full! Save it for later.", 'info'); return false; }
    s.inv.food[k]--; s.hunger = Math.min(10, s.hunger + f.food); s.exhaust = 0;
    const e = this.player.eyePos(), d = this.player.forward();
    this.burst(e.x + d.x * 0.6, e.y - 0.3, e.z + d.z * 0.6, f.color, 8);
    sfx.eat(); this.swing = 1;
    this.ui.toast(`Yum! ${f.name} +${f.food}`, 'good');
    this.ui.hud(); return true;
  }
  eatBest() { // F key: eat the smallest snack that is still useful
    const s = this.state, need = 10 - s.hunger;
    const opts = Object.keys(FOODS).filter(k => s.inv.food[k] > 0).sort((a, b) => FOODS[a].food - FOODS[b].food);
    if (!opts.length) { this.ui.toast('No food! Pick berries, find apples in leaves, or grow carrots.', 'bad'); return; }
    this.eat(opts.find(k => FOODS[k].food >= need) || opts[opts.length - 1]);
  }
  updateHunger(dt) {
    const s = this.state, p = this.player;
    if (!this.hungerOn()) { s.hunger = 10; this.regen(dt, 6); return; }
    // tiring things make you hungry faster; about 1 point a minute while exploring
    let ex = dt * (0.007 + (p.moving ? 0.006 : 0) + (p.sprinting ? 0.012 : 0) + (p.inWater ? 0.006 : 0));
    ex += p.jumps * 0.02; p.jumps = 0;
    if (this.mouse.left && this.target && this.target.kind === 'block') ex += dt * 0.006;
    s.exhaust += ex * (this.settings.hunger === 'gentle' ? 0.5 : 1);
    if (s.exhaust >= 1) {
      s.exhaust -= 1; const before = s.hunger; s.hunger = Math.max(0, s.hunger - 0.5);
      if (before > 3 && s.hunger <= 3) this.ui.toast("Your tummy is rumbling! Eat something (right-click food, or press F)", 'bad');
      if (before > 0 && s.hunger <= 0) this.ui.toast("You're starving! You can't heal until you eat.", 'bad');
      this.ui.hud();
    }
    // well fed heals fast, a bit hungry heals slowly, very hungry doesn't heal
    if (s.hunger >= 9) this.regen(dt, 3); else if (s.hunger >= 4) this.regen(dt, 7); else p.regenT = 0;
    if (s.hunger <= 0 && this.settings.hunger === 'normal') {
      this.starveT = (this.starveT || 0) + dt;
      if (this.starveT > 10) { this.starveT = 0; if (p.hp > 1) this.damagePlayer(1, null, true); }
    } else this.starveT = 0;
  }
  regen(dt, every) {
    const p = this.player;
    if (p.hp >= p.maxHp) { p.regenT = 0; return; }
    p.regenT += dt;
    if (p.regenT > every) { p.regenT = 0; p.hp++; this.state.exhaust += 0.35; this.ui.hud(); }
  }
  addXp(n) {
    const before = rankOf(this.state.xp);
    this.state.xp += n;
    const after = rankOf(this.state.xp);
    if (after > before) {
      sfx.levelup();
      this.ui.banner('Rank up!', `Rank ${after}`, RANK_TITLES[Math.min(after - 1, RANK_TITLES.length - 1)]);
      this.player.hp = this.player.maxHp;
      this.confetti();
    }
    this.ui.hud();
  }
  recordAnswer(topicId, ok, p, given, xp) {
    const s = this.state; if (!s) return 0;
    const ts = s.topicStats[topicId] || (s.topicStats[topicId] = { a: 0, c: 0 });
    ts.a++; s.stats.problems++;
    let gained = 0;
    if (ok) {
      ts.c++; s.stats.correct++; s.streak++; s.bestStreak = Math.max(s.bestStreak, s.streak);
      gained = xp + Math.min(10, (s.streak - 1) * 2);
      this.addXp(gained);
      if (this.pet) this.pet.cheer();
      this.missions.event('correct');
      if (s.streak > 0 && s.streak % 5 === 0) { s.inv.shards += 5; this.ui.toast(`🔥 ${s.streak} in a row! +5 shards`, 'good'); }
    } else {
      s.streak = 0;
      const q = String(p.q).replace(/<svg[\s\S]*<\/svg>/, ' [triangle]');
      s.mistakes.push({ t: topicId, q, g: String(given), a: showAnswer(p), at: Date.now() });
      if (s.mistakes.length > 40) s.mistakes.shift();
    }
    this.ui.hud();
    return gained;
  }
  topicPool() {
    const st = this.settings, ms = this.state.missions;
    if (st.topicMode === 'custom') { const mine = (st.topics || []).filter(id => TOPIC[id]); return { main: mine.length ? mine : TOPICS.map(t => t.id), review: [] }; }
    if (ms.chapter >= CHAPTERS.length) return { main: TOPICS.map(t => t.id), review: [] };
    const ch = CHAPTERS[ms.chapter];
    const review = CHAPTERS.slice(0, ms.chapter).flatMap(c => c.topics);
    return { main: ch.topics, review, reviewShare: ch.review ? 0.6 : 0.3 };
  }
  pickTopic(pool) {
    let ids;
    if (pool && pool.length) ids = pool;
    else { const p = this.topicPool(); ids = p.review.length && Math.random() < (p.reviewShare || 0.3) ? p.review : p.main; }
    const w = ids.map(id => { const s = this.state.topicStats[id]; return s && s.a >= 3 ? 1 + (1 - s.c / s.a) * 2 : 1.5; });
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < ids.length; i++) { r -= w[i]; if (r <= 0) return ids[i]; }
    return ids[0];
  }
  adjLevel(l) { return clamp(Math.round(l + (this.settings.difficulty || 0)), 1, 3); }
  craft(k) {
    const r = RECIPES.find(x => x.k === k), s = this.state;
    const have = key => FOODS[key] ? (s.inv.food[key] || 0) : isNaN(+key) ? s.inv.ores[key] : (s.inv.blocks[+key] || 0);
    if (!Object.entries(r.cost).every(([key, v]) => have(key) >= v)) return;
    for (const [key, v] of Object.entries(r.cost)) { if (FOODS[key]) s.inv.food[key] -= v; else if (isNaN(+key)) s.inv.ores[key] -= v; else s.inv.blocks[+key] -= v; }
    if (r.give) for (const [id, n] of Object.entries(r.give)) this.addBlock(+id, n);
    if (r.food) for (const [k, n] of Object.entries(r.food)) this.addFood(k, n);
    if (r.tool !== undefined) s.inv.pick = r.tool;
    if (r.boots) s.inv.boots = true;
    s.stats.crafted[k] = (s.stats.crafted[k] || 0) + 1;
    sfx.craft(); this.ui.toast(`Crafted ${r.name}!`, 'good');
    this.missions.event('craft', { k });
    this.ui.hud();
  }
  buy(k) {
    const it = SHOP.find(x => x.k === k), s = this.state; if (s.inv.shards < it.price) return;
    s.inv.shards -= it.price; sfx.coin();
    if (k === 'heart') { this.player.maxHp = Math.min(10, this.player.maxHp + 1); this.player.hp = this.player.maxHp; }
    if (k === 'lamp') s.inv.lamp = (s.inv.lamp || 0) + 1;
    if (k === 'rainbow') this.addBlock(B.RAINBOW, 16);
    if (k === 'torches') this.addBlock(B.TORCH, 16);
    if (k === 'lanterns') this.addBlock(B.LANTERN, 8);
    if (k === 'snacks') { this.addFood('apple', 4); this.addFood('berries', 4); }
    if (k === 'seeds') this.addBlock(B.CROP0, 6);
    this.ui.toast(`Bought ${it.name}!`, 'good'); this.ui.hud(); this.save();
  }
  buyPet(k) {
    const p = PETS.find(x => x.k === k), s = this.state; if (s.inv.shards < p.price || s.pets.includes(k)) return;
    s.inv.shards -= p.price; s.pets.push(k); sfx.coin(); this.setPet(k);
    this.ui.banner('New pet!', p.name, 'Your new friend will follow you everywhere.'); this.ui.hud(); this.save();
  }
  setPet(k, quiet) {
    if (this.pet) { this.scene.remove(this.pet.group); this.pet = null; }
    this.state.activePet = k;
    if (!k) return;
    const def = PETS.find(x => x.k === k), pp = this.player.pos;
    this.pet = new Pet(def, pp.x + 1, pp.y + 0.5, pp.z + 1); this.scene.add(this.pet.group);
  }
  rebuildAvatar() {
    if (this.avatar) { this.scene.remove(this.avatar.group); this.avatar.dispose(); }
    this.avatar = new AvatarModel(this.state.avatar); this.avatar.group.visible = false; this.scene.add(this.avatar.group);
    this.net.avatarChanged();
  }
  uniformsLamp() { return 7 + (this.state?.inv.lamp || 0) * 3; }

  // ---------------- interactions ----------------
  pickTarget() {
    const eye = this.player.eyePos(), dir = this.player.forward();
    const hit = raycast(this.world, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z, REACH, id => id !== B.AIR && !BLOCKS[id].noTarget);
    let best = hit ? { kind: 'block', ...hit } : null, bestD = hit ? hit.dist : REACH + 3;
    const test = (ent, kind, range) => {
      const bb = ent.aabb(); const d = rayBox(eye, dir, bb.min, bb.max);
      if (d >= 0 && d < Math.min(bestD, range)) { bestD = d; best = { kind, ent, dist: d }; }
    };
    for (const m of this.mobs) test(m, 'mob', 9);
    if (this.boss) test(this.boss, 'boss', 12);
    if (this.sage) test(this.sage, 'sage', 6);
    for (const c of this.critters) test(c, 'critter', 5);
    return best;
  }
  primaryClick() {
    const t = this.target; if (!t) return;
    if (t.kind === 'mob') return this.fightMob(t.ent);
    if (t.kind === 'boss') return this.openBossBattle();
    if (t.kind === 'sage') return this.talkToSage();
    if (t.kind === 'critter') { t.ent.body.vel.y = 6; return; }
    const b = BLOCKS[t.id];
    if (b.ore) return this.tryOre(t);
    if (b.vault) return this.openVault(t);
    if (t.id === B.CORE) this.ui.toast('Corestone is unbreakable. It holds the island together!', 'info');
  }
  secondaryClick() {
    const t = this.target, s = this.state, item = s.hotbar[s.sel];
    if (t && t.kind === 'sage') return this.talkToSage();
    if (t && t.kind === 'mob') return this.fightMob(t.ent);
    if (t && t.kind === 'boss') return this.openBossBattle();
    if (t && t.kind === 'block') {
      const id = t.id;
      if (BLOCKS[id].vault) return this.openVault(t);
      if (isDoor(id)) return this.toggleDoor(t.x, t.y, t.z);
      if (isBed(id)) return this.sleep(t.x, t.y, t.z);
      if (id === B.CROP2) return this.harvestCrop(t.x, t.y, t.z);
      if (id === B.BERRY_BUSH) return this.pickBerries(t.x, t.y, t.z);
    }
    if (item != null && isFood(item) && this.count(item) > 0) { this.eat(item); return; }
    if (!t || t.kind !== 'block') return;
    const id = item;
    if (id == null || !(this.count(id) > 0)) { this.ui.toast('Choose a block in your hotbar (keys 1-9)', 'info'); return; }
    const x = t.x + t.nx, y = t.y + t.ny, z = t.z + t.nz;
    const free = (x, y, z) => { const c = this.world.get(x, y, z); return this.world.inside(x, y, z) && (c === B.AIR || c === B.WATER); };
    if (!free(x, y, z)) return;
    const blocked = (x, y, z) => {
      if (this.player.intersectsBlock(x, y, z)) return true;
      for (const m of this.mobs) { const bb = m.aabb(); if (x + 1 > bb.min.x && x < bb.max.x && y + 1 > bb.min.y && y < bb.max.y && z + 1 > bb.min.z && z < bb.max.z) return true; }
      return false;
    };
    const below = this.world.get(x, y - 1, z), onSolid = BLOCKS[below].solid && BLOCKS[below].render !== 'shape';
    const place = (id2, x2 = x, y2 = y, z2 = z) => this.world.set(x2, y2, z2, id2);
    if (id === B.DOOR) {
      const f = facingFromYaw(this.player.yaw);
      if (!onSolid) return this.ui.toast('Doors need solid ground', 'info');
      if (!free(x, y + 1, z)) return this.ui.toast('A door needs 2 blocks of space', 'info');
      if (blocked(x, y, z) || blocked(x, y + 1, z)) return;
      place(doorId(f, 0, 0)); place(doorId(f, 0, 1), x, y + 1, z);
    } else if (id === B.BED) {
      const f = facingFromYaw(this.player.yaw), [dx, dz] = FACING[f], hx = x + dx, hz = z + dz;
      const hb = this.world.get(hx, y - 1, hz);
      if (!onSolid || !BLOCKS[hb].solid) return this.ui.toast('Beds need flat solid ground', 'info');
      if (!free(hx, y, hz)) return this.ui.toast('A bed needs 2 blocks of space in front of you', 'info');
      if (blocked(x, y, z) || blocked(hx, y, hz)) return;
      place(bedId(f, 0)); place(bedId(f, 1), hx, y, hz);
    } else if (id === B.LADDER) {
      if (t.ny !== 0) return this.ui.toast('Ladders go on the side of a wall', 'info');
      const f = FACING.findIndex(([a, b]) => a === t.nx && b === t.nz);
      place(B.LADDER + f);
    } else if (id === B.CROP0) {
      if (below !== B.GRASS && below !== B.DIRT && below !== B.SNOW) return this.ui.toast('Plant seeds on grass or dirt', 'info');
      place(B.CROP0); s.crops[this.world.idx(x, y, z)] = s.stats.playSeconds;
      if (!s.stats.planted) this.ui.toast('Planted! Carrots take a few minutes to grow.', 'info');
      s.stats.planted = (s.stats.planted || 0) + 1;
    } else if (id === B.BUSH) {
      if (!onSolid) return;
      if (blocked(x, y, z)) return;
      place(B.BUSH); s.bushes[this.world.idx(x, y, z)] = s.stats.playSeconds;
    } else {
      if (BLOCKS[id].solid && blocked(x, y, z)) return;
      if (id === B.TORCH && !BLOCKS[below].solid) { this.ui.toast('Torches need a block under them', 'info'); return; }
      place(id);
    }
    s.inv.blocks[id]--; s.stats.placed++;
    this.swing = 1; sfx.place();
    this.missions.event('place', { block: id });
    this.ui.hud();
  }
  toggleDoor(x, y, z) {
    const d = doorInfo(this.world.get(x, y, z)), by = d.top ? y - 1 : y;
    // don't slam a door shut on the player
    if (d.open && (this.player.intersectsBlock(x, by, z) || this.player.intersectsBlock(x, by + 1, z))) return;
    for (const top of [0, 1]) if (isDoor(this.world.get(x, by + top, z))) this.world.set(x, by + top, z, doorId(d.facing, d.open ? 0 : 1, top));
    sfx.door(); this.swing = 0.6;
  }
  sleep(x, y, z) {
    const s = this.state, b = bedInfo(this.world.get(x, y, z));
    const [dx, dz] = FACING[b.facing], fx = b.head ? x - dx : x, fz = b.head ? z - dz : z;
    const firstBed = !s.bed || s.bed[0] !== fx || s.bed[1] !== y || s.bed[2] !== fz;
    s.bed = [fx, y, fz];
    if (this.daylight > 0.45) { this.ui.toast(firstBed ? 'Spawn point set! You can only sleep at night.' : 'You can only sleep at night.', 'info'); return; }
    if (this.net.role === 'guest') { this.ui.toast(`Spawn point set! In ${esc(this.net.hostName)}'s world, only they can skip the night.`, 'info'); return; }
    const near = this.mobs.some(m => m.body.pos.distanceTo(this.player.pos) < 10);
    if (near) { this.ui.toast("You can't sleep with Glitchlings nearby!", 'bad'); return; }
    this.unlock(); this.mode = 'sleep';
    $('sleepFade').hidden = false; void $('sleepFade').offsetWidth; $('sleepFade').classList.add('on');
    setTimeout(() => {
      s.day = 0.02; // sunrise
      this.net.dayChanged();
      for (const m of this.mobs) this.scene.remove(m.group); this.mobs = [];
      if (this.hungerOn()) s.hunger = Math.max(0, s.hunger - 1); // you wake up a little hungry
      this.ui.hud();
      $('sleepFade').classList.remove('on');
      setTimeout(() => { $('sleepFade').hidden = true; this.mode = 'play'; this.ui.banner('Good morning!', `Day ${(s.daysSlept = (s.daysSlept || 0) + 1) + 1}`, 'You slept through the night.'); this.lock(); }, 900);
      this.save();
    }, 1800);
  }
  harvestCrop(x, y, z) {
    this.world.set(x, y, z, B.AIR); delete this.state.crops[this.world.idx(x, y, z)];
    const n = 2 + (Math.random() * 2 | 0);
    this.addFood('carrot', n); this.addBlock(B.CROP0, 1 + (Math.random() < 0.5 ? 1 : 0));
    this.burst(x + .5, y + .4, z + .5, '#f08c00', 10); sfx.pop();
    this.ui.toast(`+${n} Carrots`, 'good');
  }
  pickBerries(x, y, z) {
    this.world.set(x, y, z, B.BUSH); this.state.bushes[this.world.idx(x, y, z)] = this.state.stats.playSeconds;
    const n = 2 + (Math.random() * 2 | 0);
    this.addFood('berries', n); this.burst(x + .5, y + .6, z + .5, '#d6336c', 10); sfx.pop();
    this.ui.toast(`+${n} Berries`, 'good');
  }
  growPlants() { // runs once a second: crops grow and picked bushes regrow
    const s = this.state, now = s.stats.playSeconds, w = this.world;
    for (const [k, t0] of Object.entries(s.crops)) {
      const i = +k, cur = w.blocks[i];
      if (!isCrop(cur)) { delete s.crops[k]; continue; }
      const want = B.CROP0 + Math.min(2, Math.floor((now - t0) / CROP_STAGE_SECS));
      if (want !== cur) { const x = i % WX, z = Math.floor(i / WX) % WZ, y = Math.floor(i / (WX * WZ)); w.set(x, y, z, want); if (want === B.CROP2) delete s.crops[k]; }
    }
    for (const [k, t0] of Object.entries(s.bushes)) {
      const i = +k;
      if (w.blocks[i] !== B.BUSH) { delete s.bushes[k]; continue; }
      if (now - t0 > BUSH_REGROW_SECS) { const x = i % WX, z = Math.floor(i / WX) % WZ, y = Math.floor(i / (WX * WZ)); w.set(x, y, z, B.BERRY_BUSH); delete s.bushes[k]; }
    }
  }
  breakBlock(t) {
    const b = BLOCKS[t.id], s = this.state, w = this.world;
    w.set(t.x, t.y, t.z, B.AIR);
    // two-block things come apart together
    if (isDoor(t.id)) { const oy = doorInfo(t.id).top ? t.y - 1 : t.y + 1; if (isDoor(w.get(t.x, oy, t.z))) w.set(t.x, oy, t.z, B.AIR); }
    if (isBed(t.id)) { const bi = bedInfo(t.id), [dx, dz] = FACING[bi.facing], ox = bi.head ? t.x - dx : t.x + dx, oz = bi.head ? t.z - dz : t.z + dz; if (isBed(w.get(ox, t.y, oz))) w.set(ox, t.y, oz, B.AIR); }
    // things standing on this block lose support
    const above = w.get(t.x, t.y + 1, t.z);
    if (above === B.TORCH) { w.set(t.x, t.y + 1, t.z, B.AIR); this.addBlock(B.TORCH, 1); }
    if (isCrop(above)) { w.set(t.x, t.y + 1, t.z, B.AIR); this.addBlock(B.CROP0, 1); }
    this.burst(t.x + .5, t.y + .5, t.z + .5, blockColor(t.id), 12);
    sfx.break();
    if (b.drop) { this.addBlock(b.drop, 1); s.stats.mined[b.drop] = (s.stats.mined[b.drop] || 0) + 1; }
    // bonus food finds
    if (t.id === B.LEAVES && Math.random() < 0.2) { this.addFood('apple'); this.ui.toast('You found an Apple!', 'good'); }
    if ((t.id === B.GRASS || t.id === B.SNOW) && Math.random() < 0.12) { this.addBlock(B.CROP0, 1); this.ui.toast('You found Carrot Seeds!', 'good'); }
    if (t.id === B.CROP2) this.addFood('carrot', 2);
    if (t.id === B.BERRY_BUSH) this.addFood('berries', 2);
    this.missions.event('mine', { block: b.drop });
  }
  tryOre(t) {
    const b = BLOCKS[t.id], o = b.ore, s = this.state;
    if (s.inv.pick < o.tier) { this.ui.toast(`You need a <b>${PICKS[o.tier].name}</b> to mine ${b.name}. Press E to craft one!`, 'bad'); sfx.wrong(); return; }
    const info = ORE_INFO[o.key];
    this.quiz.start({
      kind: 'ore', title: b.name, sub: `Solve it to mine the ${info.name}!`, icon: blockIcon(t.id), level: o.level, needed: o.key === 'prismite' ? 2 : 1, baseXp: info.xp,
      onFinish: (ok) => {
        if (!ok || this.world.get(t.x, t.y, t.z) !== t.id) return;
        this.world.set(t.x, t.y, t.z, B.AIR);
        this.burst(t.x + .5, t.y + .5, t.z + .5, info.color, 24);
        s.inv.ores[o.key]++;
        this.ui.toast(`+1 ${info.name}!`, 'good');
        sfx.coin();
        this.missions.event('ore', { key: o.key });
      }
    });
  }
  openVault(t) {
    this.quiz.start({
      kind: 'vault', title: 'Puzzle Vault', sub: 'Solve 3 problems to crack the lock!', icon: blockIcon(B.VAULT), needed: 3, level: c => Math.min(3, 1 + c), baseXp: 20,
      onFinish: (ok) => {
        if (!ok) return;
        this.world.set(t.x, t.y, t.z, B.AIR);
        const s = this.state, shards = 20 + (Math.random() * 16 | 0);
        s.inv.shards += shards; s.stats.vaults++;
        const loot = [[() => { s.inv.ores.copper += 3; return '3 Copper'; }], [() => { s.inv.ores.iron += 2; return '2 Iron'; }], [() => { s.inv.ores.gold += 1; return '1 Gold'; }],
          [() => { this.addBlock(B.RAINBOW, 8); return '8 Rainbow Blocks'; }], [() => { this.addBlock(B.LANTERN, 4); return '4 Lanterns'; }], [() => { this.addBlock(B.TORCH, 10); return '10 Torches'; }]];
        const a = loot[Math.random() * loot.length | 0][0](), b = loot[Math.random() * loot.length | 0][0]();
        sfx.vault(); this.confetti(); this.burst(t.x + .5, t.y + .5, t.z + .5, '#f6c744', 40);
        this.ui.banner('Vault cracked!', `+${shards} shards`, `${a} · ${b}`);
        this.missions.event('vault'); this.ui.hud(); this.save();
      }
    });
  }
  fightMob(m) {
    if (m.dead) return;
    m.frozen = true;
    const k = m.k;
    this.quiz.start({
      kind: 'mob', title: `Zap the ${k.name}!`, sub: 'Get it right to zap it. Each wrong answer lets it bonk you!', icon: mobIcon(k.color), level: k.level, needed: 1, lives: 3, baseXp: k.xp,
      onAnswer: (ok) => { if (!ok && this.settings.mobs === 'normal') this.damagePlayer(1, m.body.pos, true); },
      onFinish: (ok, info) => {
        m.frozen = false;
        if (ok) {
          this.zapBeam(m.body.pos); m.dead = true; this.scene.remove(m.group);
          this.burst(m.body.pos.x, m.body.pos.y + .5, m.body.pos.z, k.color, 30); sfx.poof();
          this.state.inv.shards += k.shards; this.state.stats.defeated++;
          this.ui.toast(`Zapped! +${k.shards} shards`, 'good');
          this.missions.event('defeat'); this.ui.hud();
        } else if (!info.left) {
          m.dead = true; this.scene.remove(m.group); this.burst(m.body.pos.x, m.body.pos.y + .5, m.body.pos.z, k.color, 15);
          this.ui.toast('The Glitchling ran away!', 'info');
        }
      }
    });
  }
  zapBeam(to) {
    const from = this.player.eyePos().add(new THREE.Vector3(0, -0.3, 0));
    const t = new THREE.Vector3(to.x, to.y + 0.5, to.z), mid = from.clone().add(t).multiplyScalar(0.5);
    const len = from.distanceTo(t);
    this.beam.position.copy(mid); this.beam.scale.set(1, len, 1);
    this.beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), t.clone().sub(from).normalize());
    this.beam.visible = true; this.beamT = 0.25; sfx.zap();
  }
  damagePlayer(n, from, force) {
    const p = this.player;
    if (!force && p.hurtT > 0) return;
    p.hp = Math.max(0, p.hp - n); p.hurtT = 0.8; p.regenT = 0;
    if (from) { const dx = p.pos.x - from.x, dz = p.pos.z - from.z, d = Math.hypot(dx, dz) || 1; p.vel.x += dx / d * 6; p.vel.z += dz / d * 6; p.vel.y = 5; }
    sfx.hurt(); this.ui.hurt(); this.ui.hud();
    if (p.hp <= 0 && !this.quiz.open) this.ui.open('dead');
    else if (p.hp <= 0) this.pendingDeath = true;
  }
  respawn() {
    let sp = this.world.landmarks.spawn;
    const bed = this.state.bed;
    if (bed) {
      if (isBed(this.world.get(...bed))) {
        // stand next to the bed on the first free spot
        const spots = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1], [0, 0]];
        for (const [dx, dz] of spots) {
          const x = bed[0] + dx, z = bed[2] + dz, y = bed[1];
          if (!this.world.solidAt(x, y, z) && !this.world.solidAt(x, y + 1, z)) { sp = [x + .5, y + (dx || dz ? 0.01 : 0.6), z + .5]; break; }
        }
      } else { this.state.bed = null; setTimeout(() => this.ui.toast('Your bed was missing, so you woke up at the Academy.', 'info'), 300); }
    }
    this.player.pos.set(...sp); this.player.vel.set(0, 0, 0); this.player.hp = this.player.maxHp;
    this.state.hunger = 10; this.state.exhaust = 0;
    for (const m of this.mobs) this.scene.remove(m.group); this.mobs = [];
    this.ui.hud();
  }

  // ---------------- Professor Hoot ----------------
  sageHasSomething() { const m = this.state && this.missions.current(); return !!m && (m.target === 'sage'); }
  talkToSage() {
    const m = this.missions.current(), ms = this.state.missions, ch = CHAPTERS[ms.chapter];
    const opts = []; let text;
    const close = () => this.ui.close();
    if (!m) text = `All six Number Crystals are home, ${this.state.name}! Cubeland is safe because of you. Keep exploring, and come practice any time in the Codex.`;
    else if (m.type === 'talk') {
      text = `Hoo-hoo! Welcome, ${this.state.name}! I'm Professor Hoot.<br><br>${ch.story}<br><br>First, let's get you settled. Chop some wood, make planks and build a little shelter. Follow the quest box at the top right!`;
      opts.push({ label: "Let's do it! ➜", cls: 'go', fn: () => { close(); this.missions.event('talk'); } });
    } else if (m.type === 'lesson') {
      const L = TOPIC[m.topic].lesson;
      text = `${ms.index === 0 && ms.chapter > 0 ? ch.story + '<br><br>' : ''}<b style="font-size:21px">${L.title}</b>${L.body}${L.examples.map(([e, a]) => `<div style="margin:4px 0"><b>${e}</b> → ${a}</div>`).join('')}<br>Now let's practice! Get 3 right.`;
      opts.push({ label: 'Practice 3 problems ➜', cls: 'go', fn: () => { close(); this.practice(m.topic, true); } });
    } else if (m.type === 'boss') {
      const bd = ch.boss;
      text = `You're ready! The <b>${bd.name}</b> is hiding nearby. Get <b>${bd.hp}</b> answers right to defeat it. Each wrong answer costs a battle heart, so take your time and use the steps if you need them.<br><br>Topics: ${(bd.mixed ? ['Everything you have learned!'] : ch.topics.map(t => TOPIC[t].name)).join(', ')}.`;
      opts.push({ label: `Summon ${bd.name}! ⚔`, cls: 'gold', fn: () => { close(); this.startBoss(); } });
    } else {
      text = `How's the quest going? Right now you're working on <b>${m.title}</b>: ${m.text}<br><br><i>Tip: ${TIPS[Math.random() * TIPS.length | 0]}</i>`;
    }
    opts.push({ label: 'Visit the Shard Shop 🛒', fn: () => { this.ui.panel = 'shop'; this.ui.render(); } });
    opts.push({ label: 'Open the Math Codex 📖', fn: () => { this.ui.panel = 'codex'; this.ui.render(); } });
    opts.push({ label: 'Bye for now!', fn: close });
    this.ui.open('dialog', { text, options: opts });
  }
  practice(topic, forMission) {
    const t = ALL_TOPICS[topic];
    this.quiz.start({
      kind: 'practice', title: `Practice: ${t.name}`, sub: 'Get 3 right. Wrong answers show the steps.', icon: ICONS.scroll, topic, needed: 3, level: c => c + 1, baseXp: 10,
      onFinish: (ok) => {
        if (ok) { this.ui.toast(`Practice complete: ${t.name}!`, 'good'); if (forMission) this.missions.event('lesson', { topic }); else { this.state.inv.shards += 3; } }
      }
    });
  }

  // Review a whole chapter (any chapter, even one the story hasn't reached yet)
  practiceTopics(topics, name) {
    this.quiz.start({
      kind: 'practice', title: `Review: ${name}`, sub: 'Get 5 right. Problems get harder as you go.', icon: ICONS.scroll, topics, needed: 5, level: c => Math.min(3, 1 + Math.floor(c / 2)), baseXp: 10,
      onFinish: ok => { if (ok) { this.ui.toast(`Review complete: ${name}! +5 shards`, 'good'); this.state.inv.shards += 5; this.ui.hud(); } }
    });
  }

  // ---------------- bosses ----------------
  startBoss() {
    if (this.boss) return;
    const ch = CHAPTERS[this.state.missions.chapter]; if (!ch) return;
    const p = this.player.pos, f = this.player.forward();
    let x = Math.floor(p.x + f.x * 8), z = Math.floor(p.z + f.z * 8);
    x = clamp(x, 4, WX - 5); z = clamp(z, 4, WZ - 5);
    let y = Math.floor(p.y) + 6; while (y > 1 && !this.world.solidAt(x, y - 1, z)) y--;
    this.boss = new Boss(ch.boss, x + .5, y, z + .5); this.scene.add(this.boss.group);
    sfx.boss(); this.ui.banner('Boss battle!', ch.boss.name, 'Left-click the boss to begin!');
    $('bossbar').hidden = false; $('bossName').textContent = ch.boss.name; $('bossFill').style.width = '100%';
    this.pendingBoss = true;
    setTimeout(() => { this.pendingBoss = false; this.resumeAfterUI(); }, 50);
  }
  openBossBattle() {
    if (!this.boss || this.quiz.open) return;
    const ch = CHAPTERS[this.state.missions.chapter], bd = ch.boss, boss = this.boss;
    boss.frozen = true;
    const topics = bd.mixed ? TOPICS.map(t => t.id) : ch.topics;
    const lives = Math.max(3, this.player.maxHp - 4);
    this.quiz.start({
      kind: 'boss', title: bd.name, sub: `Chapter ${this.state.missions.chapter + 1} boss`, icon: mobIcon(bd.color), topics, boss: { name: bd.name, hp: bd.hp }, lives, maxLives: lives, baseXp: 20,
      level: c => c < bd.hp / 3 ? 1 : c < bd.hp * 2 / 3 ? 2 : 3,
      onAnswer: (ok, q) => {
        if (ok) { boss.hit(); this.zapBeam(boss.body.pos); $('bossFill').style.width = (100 * (bd.hp - q.correct) / bd.hp) + '%'; }
        else { sfx.hurt(); this.ui.hurt(); }
      },
      onFinish: (ok) => {
        $('bossbar').hidden = true;
        if (ok) {
          boss.dying = 1.2; sfx.poof(); this.burst(boss.body.pos.x, boss.body.pos.y + 1.5, boss.body.pos.z, bd.color, 60);
          setTimeout(() => { if (this.boss === boss) { this.scene.remove(boss.group); this.boss = null; } }, 1300);
          this.missions.event('boss');
        } else {
          this.scene.remove(boss.group); this.boss = null;
          this.ui.banner('The boss escaped!', 'Not yet…', 'Review in the Codex, then talk to Professor Hoot to try again.');
        }
      }
    });
  }
  onChapterComplete(ci) {
    const ch = CHAPTERS[ci];
    sfx.levelup(); this.confetti();
    this.ui.banner(`Chapter ${ci + 1} complete!`, 'Number Crystal recovered!', `${ch.name} · The crystal is back on its pedestal, and color is flowing back into the island!`);
    this.refreshCrystals();
    const pd = this.world.landmarks.pedestals[ci]; if (pd) this.restore.wave(pd, ch.color);
    if (ci === CHAPTERS.length - 1) setTimeout(() => this.ui.open('win'), 3500);
  }
  refreshCrystals(jump) {
    for (const c of this.crystals) this.scene.remove(c); this.crystals = [];
    const n = this.state ? this.state.missions.crystals : 0;
    this.restore.setTarget(n, jump);
    this.restore.setBeams(this.world.landmarks.pedestals.slice(0, n).map((p, i) => [p[0], p[1], p[2], CHAPTERS[i].color]));
    this.restore.placeRainbow(this.world.landmarks.academy);
    this.world.landmarks.pedestals.forEach((p, i) => {
      if (i >= n) return;
      const c = makeCrystal(CHAPTERS[i].color); c.userData.baseY = p[1]; c.position.set(p[0], p[1], p[2]);
      this.scene.add(c); this.crystals.push(c);
    });
  }

  // ---------------- effects ----------------
  burst(x, y, z, color, n = 12) {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color) });
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(this.particleGeo, mat); m.position.set(x + (Math.random() - .5) * .6, y + (Math.random() - .5) * .6, z + (Math.random() - .5) * .6);
      this.scene.add(m);
      this.particles.push({ mesh: m, v: new THREE.Vector3((Math.random() - .5) * 5, Math.random() * 5 + 1, (Math.random() - .5) * 5), life: 0.6 + Math.random() * 0.5 });
    }
  }
  confetti() {
    const p = this.player.eyePos(), f = this.player.forward();
    const cols = ['#ffd166', '#3ecf6e', '#5aa9ff', '#ff5d6c', '#b388ff', '#ff9ff3'];
    for (const c of cols) this.burst(p.x + f.x * 2.5, p.y + 0.8, p.z + f.z * 2.5, c, 10);
  }

  // ---------------- held item ----------------
  updateHeld(dt) {
    const s = this.state, id = s.hotbar[s.sel], has = id != null && this.count(id) > 0;
    const key = has ? id : 'pick' + s.inv.pick;
    if (key !== this.heldId) {
      this.heldId = key; this.held.clear();
      if (has && (isFood(id) || BLOCKS[id].render === 'shape' && !BLOCKS[id].bed || BLOCKS[id].render === 'cross')) {
        const tex = new THREE.TextureLoader().load(itemIcon(id)); tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.colorSpace = THREE.NoColorSpace;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
        m.rotation.set(0, -0.5, 0.15); m.position.y = 0.05; this.held.add(m);
      } else if (has) {
        const g = new THREE.BoxGeometry(0.42, 0.42, 0.42); const uv = g.attributes.uv;
        for (let f = 0; f < 6; f++) {
          const r = tileRect(id, f === 2 ? 0 : f === 3 ? 2 : 1);
          uv.setXY(f * 4 + 0, r[0], r[3]); uv.setXY(f * 4 + 1, r[2], r[3]); uv.setXY(f * 4 + 2, r[0], r[1]); uv.setXY(f * 4 + 3, r[2], r[1]);
        }
        if (BLOCKS[id].render === 'torch') {
          const stick = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.07), new THREE.MeshBasicMaterial({ color: 0x7a5631 }));
          const flame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.1), new THREE.MeshBasicMaterial({ color: 0xffc94a }));
          flame.position.y = 0.26; const grp = new THREE.Group(); grp.add(stick, flame); grp.rotation.set(0.25, 0, -0.25); grp.scale.setScalar(0.8); grp.position.y = 0.05; this.held.add(grp);
        } else {
          const mat = new THREE.MeshBasicMaterial({ map: atlasTexture, transparent: BLOCKS[id].render !== 'solid', alphaTest: 0.5 });
          const m = new THREE.Mesh(g, mat); m.rotation.set(0.1, 0.7, 0); this.held.add(m);
        }
      } else {
        const col = new THREE.Color(PICKS[s.inv.pick].color);
        const h = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.7, 0.06), new THREE.MeshBasicMaterial({ color: 0x7a5631 }));
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.09), new THREE.MeshBasicMaterial({ color: col }));
        head.position.y = 0.33; const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.09), new THREE.MeshBasicMaterial({ color: col })); t1.position.set(0.25, 0.29, 0); const t2 = t1.clone(); t2.position.x = -0.25;
        const grp = new THREE.Group(); grp.add(h, head, t1, t2); grp.rotation.set(0.2, -0.4, 0.5); this.held.add(grp);
      }
      this.heldMats = []; this.held.traverse(o => { if (o.material) { o.material.userData.base = o.material.color.clone(); this.heldMats.push(o.material); } });
    }
    // swing & bob
    if (this.mouse.left && this.target && this.target.kind === 'block') this.swing = Math.max(this.swing, 0.6 + 0.4 * Math.abs(Math.sin(this.time * 12)));
    this.swing = Math.max(0, this.swing - dt * 3);
    const bob = Math.sin(this.player.walkT * 2) * 0.02, bobx = Math.cos(this.player.walkT) * 0.015;
    this.held.position.set(0.45 + bobx, -0.42 + bob - this.swing * 0.12, -0.75 - this.swing * 0.05);
    this.held.rotation.set(-this.swing * 0.9, 0, 0);
    const p = this.player.pos, l = this.world.lightAt(Math.floor(p.x), Math.floor(p.y + 1.5), Math.floor(p.z));
    const curve = v => v === 0 ? 0 : Math.pow(0.82, 15 - v);
    const f = Math.max(0.35, curve(l[0]) * this.daylight, curve(l[1]));
    for (const m of this.heldMats) m.color.copy(m.userData.base).multiplyScalar(f);
  }

  // ---------------- main loop ----------------
  loop(now) {
    requestAnimationFrame(t => this.loop(t));
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; this.time += dt;
    worldUniforms.time.value = this.time;
    if (this.mode === 'title') this.titleCam(dt);
    else if (this.mode === 'play') {
      if (!this.paused) this.update(dt);
      else { this.updateCamera(); this.chunks.update(this.player.pos.x, this.player.pos.z, 2); }
      this.net.tick(dt);
      this.ui.compass(...this.compassInfo());
    }
    if (this.world) this.updateSky(dt);
    this.touch?.update();
    for (const c of this.crystals) c.userData.spin(this.time);
    // render
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    if (this.mode === 'play' && !this.view) { this.renderer.clearDepth(); this.renderer.render(this.hudScene, this.hudCam); }
    if (this.ui.panel === 'avatar') this.ui.avatarFrame(dt);
  }
  titleCam(dt) {
    if (!this.world) return;
    const a = this.time * 0.05, c = this.world.landmarks.spawn || [WX / 2, 40, WZ / 2];
    this.camera.position.set(c[0] + Math.cos(a) * 46, c[1] + 22, c[2] + Math.sin(a) * 46);
    this.camera.lookAt(c[0], c[1] + 2, c[2]);
    worldUniforms.playerPos.value.set(0, -100, 0);
    if (this.sage) this.sage.update(dt, this);
    this.chunks.update(c[0], c[2], 2);
    for (const cr of this.critters) cr.update(dt, this);
  }
  updateCamera() {
    const p = this.player;
    const bob = p.onGround && !this.view ? Math.sin(p.walkT * 2) * 0.05 : 0;
    this.camera.position.set(p.pos.x, p.pos.y + p.eye + bob, p.pos.z);
    this.camera.rotation.set(p.pitch, p.yaw, 0);
    if (this.view) {
      // pull the camera back (or out in front), stopping short of walls
      const eye = p.eyePos(), f = p.forward(), dir = this.view === 1 ? f.clone().negate() : f.clone();
      const hit = raycast(this.world, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z, 4.2, id => BLOCKS[id].solid);
      const dist = Math.max(0.6, hit ? hit.dist - 0.3 : 4);
      this.camera.position.copy(eye).addScaledVector(dir, dist);
      this.camera.lookAt(eye);
    }
    if (this.avatar) {
      this.avatar.group.visible = !!this.view;
      this.avatar.group.position.set(p.pos.x, p.pos.y, p.pos.z);
      this.avatar.group.rotation.y = p.yaw + Math.PI;
    }
    worldUniforms.playerPos.value.set(p.pos.x, p.pos.y + 1.2, p.pos.z);
    worldUniforms.lampRadius.value = this.uniformsLamp();
  }
  update(dt) {
    const s = this.state, p = this.player;
    s.stats.playSeconds += dt;
    s.day = (s.day + dt / DAY_LEN) % 1;
    p.update(dt, this.keys, this);
    this.updateHunger(dt);
    this.updateCamera();
    if (this.avatar && this.view) { this.avatar.animate(dt, p.onGround || p.onLadder ? Math.hypot(p.vel.x, p.vel.z) : 0, p.pitch); this.avatar.setLight(lightFactor(this, p.pos)); }
    $('underwater').classList.toggle('on', p.headInWater);
    // targeting
    this.target = this.pickTarget();
    const t = this.target;
    if (t && t.kind === 'block') {
      const sh = BLOCKS[t.id].shape || [0, 0, 0, 1, 1, 1];
      this.select.visible = true;
      this.select.position.set(t.x + (sh[0] + sh[3]) / 2, t.y + (sh[1] + sh[4]) / 2, t.z + (sh[2] + sh[5]) / 2);
      this.select.scale.set(sh[3] - sh[0], sh[4] - sh[1], sh[5] - sh[2]);
    } else this.select.visible = false;
    $('crosshair').classList.toggle('target', !!t && (t.kind !== 'block' || !!BLOCKS[t.id].ore || !!BLOCKS[t.id].vault));
    this.ui.hint(this.hintFor(t));
    // mining
    if (this.mouse.left && t && t.kind === 'block' && !BLOCKS[t.id].ore && !BLOCKS[t.id].vault && BLOCKS[t.id].hard < Infinity) {
      if (this.mining.x !== t.x || this.mining.y !== t.y || this.mining.z !== t.z) Object.assign(this.mining, { x: t.x, y: t.y, z: t.z, t: 0 });
      this.mining.t += dt * PICKS[s.inv.pick].speed;
      if (Math.random() < dt * 8) sfx.dig();
      const prog = this.mining.t / BLOCKS[t.id].hard;
      this.crack.visible = true; this.crack.position.set(t.x + .5, t.y + .5, t.z + .5);
      this.crack.material.map = crackTextures[Math.min(5, Math.floor(prog * 6))];
      if (prog >= 1) { this.breakBlock(t); this.mining.t = 0; this.crack.visible = false; }
    } else { this.mining.t = 0; this.crack.visible = false; }
    this.updateHeld(dt);
    // entities
    if (this.sage) this.sage.update(dt, this);
    if (this.pet) this.pet.update(dt, this);
    if (this.boss) {
      this.boss.update(dt, this);
      if (!this.boss.frozen && !this.boss.dying && this.boss.body.pos.distanceTo(p.pos) < 4.5) this.openBossBattle();
      if (this.boss && this.boss.dead) { this.scene.remove(this.boss.group); this.boss = null; }
    }
    for (const c of this.critters) c.update(dt, this);
    for (const m of this.mobs) m.update(dt, this);
    this.mobs = this.mobs.filter(m => {
      const d = Math.hypot(m.body.pos.x - p.pos.x, m.body.pos.z - p.pos.z);
      const sunny = this.daylight > 0.6 && this.world.lightAt(Math.floor(m.body.pos.x), Math.floor(m.body.pos.y + .5), Math.floor(m.body.pos.z))[0] >= 14;
      if (!m.dead && (d > 44 || (sunny && d > 10 && Math.random() < dt * 0.2) || m.body.pos.y < 0)) { this.scene.remove(m.group); if (sunny && d < 30) this.burst(m.body.pos.x, m.body.pos.y + .5, m.body.pos.z, m.k.color, 8); return false; }
      return !m.dead;
    });
    this.spawnT -= dt; if (this.spawnT <= 0) { this.spawnT = 2.5; this.trySpawnMob(); }
    if (this.pendingDeath && !this.quiz.open) { this.pendingDeath = false; if (this.player.hp <= 0) this.ui.open('dead'); }
    // particles
    for (const pt of this.particles) { pt.v.y -= 18 * dt; pt.mesh.position.addScaledVector(pt.v, dt); pt.life -= dt; pt.mesh.scale.setScalar(Math.max(0.1, pt.life * 1.5)); }
    this.particles = this.particles.filter(pt => { if (pt.life > 0) return true; this.scene.remove(pt.mesh); return false; });
    if (this.beamT > 0) { this.beamT -= dt; this.beam.visible = this.beamT > 0; this.beam.material.opacity = this.beamT * 4; }
    this.chunks.update(p.pos.x, p.pos.z, 4);
    // periodic checks
    this.checkT -= dt;
    if (this.checkT <= 0) {
      this.checkT = 1; this.missions.check(); this.growPlants();
      const room = this.net.role === 'host' ? ` · Room ${this.net.code} · ${this.net.count} playing` : this.net.role === 'guest' ? ` · ${this.net.hostName}'s world · ${this.net.count} playing` : '';
      $('depth').textContent = `Depth ${Math.floor(p.pos.y)} · ${this.daylight > 0.5 ? 'Day' : 'Night'}${s.inv.boots ? ' · Spring Boots' : ''}${room}`;
      if (this.net.pending.length && !this.ui.isOpen && !this.quiz.open) this.ui.joinRequest();
    }
    this.saveT += dt; if (this.saveT > 45) { this.saveT = 0; this.save(); }
  }
  hintFor(t) {
    if (!t) return '';
    if (t.kind === 'mob') return `${t.ent.k.name}! Click to zap it`;
    if (t.kind === 'boss') return 'Click to battle!';
    if (t.kind === 'sage') return 'Click to talk to Professor Hoot';
    if (t.kind === 'critter') return 'A Fluffle! (it says hi)';
    const b = BLOCKS[t.id];
    if (b.ore) return this.state.inv.pick >= b.ore.tier ? `${b.name}: click to solve its puzzle!` : `${b.name}: needs a ${PICKS[b.ore.tier].name}`;
    if (b.vault) return 'Puzzle Vault: click to crack it open!';
    if (b.door) return 'Right-click to open or close';
    if (b.bed) return this.daylight > 0.45 ? 'Bed: right-click to set your spawn point' : 'Bed: right-click to sleep until morning';
    if (t.id === B.CROP2) return 'Ripe carrots! Right-click to harvest';
    if (t.id === B.CROP0 || t.id === B.CROP1) return 'Carrots are growing…';
    if (t.id === B.BERRY_BUSH) return 'Berries! Right-click to pick';
    if (t.id === B.BUSH) return 'The berries will grow back soon';
    return '';
  }
  compassInfo() {
    const m = this.missions.current(); if (!m || !m.target) return [null];
    const L = this.world.landmarks; let tp = null;
    if (m.target === 'sage') tp = L.sage; else if (m.target === 'quarry') tp = L.quarry;
    else if (m.target === 'vault') {
      let best = Infinity;
      for (const v of this.world.vaults) { if (this.world.get(...v) !== B.VAULT) continue; const d = Math.hypot(v[0] - this.player.pos.x, v[2] - this.player.pos.z) + Math.abs(v[1] - this.player.pos.y); if (d < best) { best = d; tp = v; } }
    }
    if (!tp) return [null];
    const dx = tp[0] - this.player.pos.x, dz = tp[2] - this.player.pos.z;
    const yawT = Math.atan2(-dx, -dz); let rel = yawT - this.player.yaw;
    rel = Math.atan2(Math.sin(rel), Math.cos(rel));
    return [-rel * 180 / Math.PI, Math.hypot(dx, dz, tp[1] - this.player.pos.y)];
  }
  trySpawnMob() {
    if (this.settings.mobs === 'off' || this.boss) return;
    const cap = 6 + (this.missions.current()?.type === 'defeat' ? 3 : 0);
    if (this.mobs.length >= cap) return;
    const p = this.player.pos, night = this.daylight < 0.4;
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * Math.PI * 2, r = 12 + Math.random() * 14;
      const x = Math.floor(p.x + Math.cos(a) * r), z = Math.floor(p.z + Math.sin(a) * r);
      if (x < 2 || z < 2 || x >= WX - 2 || z >= WZ - 2) continue;
      if (Math.hypot(x - WX / 2, z - WZ / 2) < 14 && !night) continue; // safe plaza by day
      let y;
      if (night && Math.random() < 0.6) {
        y = this.world.topY(x, z) + 1;
        const top = this.world.get(x, y - 1, z); if (top === B.WATER || top === B.LEAVES || top === B.PINE_LEAVES) continue;
        if (this.world.lightAt(x, y, z)[1] > 6) continue;
      } else {
        y = Math.floor(p.y + (Math.random() * 16 - 8));
        if (y < 2 || y >= WY - 2) continue;
        if (this.world.get(x, y, z) !== B.AIR || this.world.get(x, y + 1, z) !== B.AIR || !this.world.solidAt(x, y - 1, z)) continue;
        const [sky, blk] = this.world.lightAt(x, y, z);
        if (sky * this.daylight > 5 || blk > 5) continue;
      }
      const roll = Math.random();
      const kind = y < 16 ? (roll < .4 ? 'shade' : roll < .7 ? 'brute' : 'glitchling') : y < 30 ? (roll < .3 ? 'brute' : 'glitchling') : (roll < .15 ? 'brute' : 'glitchling');
      const m = new Mob(kind, x + .5, y, z + .5); this.mobs.push(m); this.scene.add(m.group);
      return;
    }
  }
  updateSky(dt) {
    const day = this.state ? this.state.day : 0.1;
    const ang = day * Math.PI * 2, h = Math.sin(ang + 0.3);
    const daylight = clamp(0.2 + h * 1.4, 0.2, 1);
    this.daylight = daylight;
    worldUniforms.daylight.value = daylight;
    const heal = this.restore.heal; worldUniforms.heal.value = heal;
    const dayC = new THREE.Color(0xa29fb8).lerp(new THREE.Color(0x8fd0ff), heal), nightC = new THREE.Color(0x15122e).lerp(new THREE.Color(0x0b1236), heal), dusk = new THREE.Color(0xff9a5a);
    const sky = nightC.clone().lerp(dayC, (daylight - 0.2) / 0.8);
    if (Math.abs(h) < 0.25) sky.lerp(dusk, (0.25 - Math.abs(h)) * 1.6 * 0.5);
    // caves get darker fog
    let cave = 0;
    if (this.mode === 'play') {
      const e = this.player.eyePos(); const l = this.world.lightAt(Math.floor(e.x), Math.floor(e.y), Math.floor(e.z))[0];
      cave = clamp((10 - l) / 10, 0, 1);
      if (this.player.headInWater) sky.lerp(new THREE.Color(0x1d4fa8), 0.8);
    }
    this.caveF = lerp(this.caveF || 0, cave, Math.min(1, dt * 2));
    const fog = sky.clone().lerp(new THREE.Color(0x05070d), this.caveF * 0.92);
    this.renderer.setClearColor(fog);
    worldUniforms.fogColor.value.copy(fog); this.scene.fog.color.copy(fog);
    const far = this.player.headInWater ? 24 : (80 + 45 * heal) - this.caveF * 40; // the mist lifts as the island heals
    worldUniforms.fogNear.value = far * 0.5; worldUniforms.fogFar.value = far; this.scene.fog.near = far * 0.5; this.scene.fog.far = far;
    const cam = this.camera.position;
    const sd = new THREE.Vector3(Math.cos(ang + 0.3) * 0.6, Math.sin(ang + 0.3), 0.35).normalize();
    this.sun.position.copy(cam).addScaledVector(sd, 300); this.sun.lookAt(cam);
    this.moon.position.copy(cam).addScaledVector(sd, -300); this.moon.lookAt(cam);
    this.sun.visible = this.moon.visible = this.caveF < 0.7;
    this.stars.position.copy(cam); this.stars.material.opacity = clamp(1 - daylight * 1.6, 0, 1) * (1 - this.caveF);
    this.clouds.material.map.offset.x = this.time * 0.002; this.clouds.visible = this.caveF < 0.7;
    { const c = (0.12 + 0.88 * daylight) * (0.75 + 0.25 * heal); this.clouds.material.color.setRGB(c, c * (0.94 + 0.06 * heal), Math.min(1, c + 0.05)); this.clouds.material.opacity = 0.35 + 0.5 * daylight; }
    this.restore.update(dt, this.time, this.mode === 'play' ? this.player.eyePos() : this.camera.position, daylight, this.caveF > 0.6);
    this.hemi.intensity = 0.35 + daylight * 0.75; this.sunLight.intensity = daylight * 0.6;
    this.sunLight.position.copy(sd);
  }

  // ---------------- update self-test (dev only) ----------------
  async updatetest() {
    const log = m => window.api?.log(m), wait = ms => new Promise(r => setTimeout(r, ms));
    log('running version ' + this.version);
    const r = await this.checkUpdate();
    log('check ' + JSON.stringify(r));
    if (r && r.available) { await wait(800); await window.api?.shot('upd1_card'); await this.installUpdate(); return; }
    this.ui.open('parentT'); await wait(300); $('panel').scrollTop = 99999; await wait(300); await window.api?.shot('upd2_parent');
    log('done'); await wait(300); window.api?.quit();
  }

  // ---------------- two-player self-test (dev only) ----------------
  async mptest(role) {
    const log = m => window.api?.log(m), wait = ms => new Promise(r => setTimeout(r, ms));
    const until = async (fn, ms = 20000) => { const t0 = Date.now(); while (!fn()) { if (Date.now() - t0 > ms) return false; await wait(100); } return true; };
    try {
      this.settings.mp = { enabled: true, approve: 'host', chat: true }; // in memory only
      if (role === 'host') {
        await this.newGame('Hosty'); await wait(300); this.ui.close(); this.locked = true; $('clickToPlay').hidden = true;
        this.state.avatar = Object.assign({}, this.state.avatar, { hair: 'spiky', hairColor: '#3fb6ff', shirt: '#e03131', hat: 'cap' }); this.rebuildAvatar();
        const r = await this.net.host(); log('hosting ' + JSON.stringify({ ok: r.ok, code: r.code }));
        log('request arrived ' + await until(() => this.net.pending.length > 0, 40000));
        this.ui.open('mpask'); await wait(400); await window.api?.shot('mp1_host_ask');
        this.net.approve(this.net.pending[0].id); this.ui.close(); this.locked = true;
        log('guest in ' + await until(() => [...this.net.players.values()].some(p => p.seen)));
        const sp = this.world.landmarks.spawn, x = Math.floor(sp[0]) + 2, y = Math.floor(sp[1]), z = Math.floor(sp[2]) + 4;
        await wait(1500); this.world.set(x, y, z, B.GOLD_BLOCK); log('host placed gold at ' + [x, y, z]);
        log('saw guest block ' + await until(() => this.world.get(x - 2, y, z) === B.RAINBOW, 20000));
        const gp = [...this.net.players.values()][0];
        this.player.pos.set(gp.pos.x + 3, gp.pos.y, gp.pos.z + 3); this.player.yaw = Math.atan2(3, 3); this.player.pitch = -0.1;
        await wait(1500); await window.api?.shot('mp2_host_sees_guest');
        this.net.chat(4); await wait(2500);
        this.ui.open('mp'); await wait(400); await window.api?.shot('mp5_host_panel'); this.ui.close();
        this.ui.open('parent'); await wait(300); $('panel').scrollTop = 99999; await wait(300); await window.api?.shot('mp6_parent'); this.ui.close(); this.locked = true;
        this.state.day = 0.5; this.net.dayChanged(); await wait(1500);
        await this.net.stop(); log('host stopped'); await wait(1500);
      } else {
        await wait(4000);
        this.peekSave = Object.assign(this.freshState('Guesty', 1), { mods: [], player: null });
        this.peekSave.avatar = Object.assign({}, this.peekSave.avatar, { hair: 'pigtails', hairColor: '#ff7eb6', shirt: '#fcc419', hat: 'bunny' });
        this.ui.open('joinT'); $('roomIn').value = '4242'; await wait(300);
        const p = this.joinGame('4242'); await wait(1500); await window.api?.shot('mp3_guest_waiting');
        await p; this.locked = true; $('clickToPlay').hidden = true;
        log('joined role=' + this.net.role + ' host=' + this.net.hostName + ' players=' + this.net.players.size + ' seed=' + this.world.seed);
        const sp = this.world.landmarks.spawn, x = Math.floor(sp[0]) + 2, y = Math.floor(sp[1]), z = Math.floor(sp[2]) + 4;
        log('saw host gold ' + await until(() => this.world.get(x, y, z) === B.GOLD_BLOCK, 20000));
        this.world.set(x - 2, y, z, B.RAINBOW);
        const hp = this.net.players.get(0);
        await until(() => hp.seen);
        this.player.pos.set(hp.pos.x - 3, hp.pos.y, hp.pos.z - 3); this.player.yaw = Math.atan2(3, -3) + Math.PI; this.player.pitch = -0.1;
        await wait(2000); await window.api?.shot('mp4_guest_sees_host');
        log('day synced ' + await until(() => Math.abs(this.state.day - 0.5) < 0.02, 15000));
        log('home kept ' + JSON.stringify({ seed: this.home.seed, mods: this.home.mods.length, crops: Object.keys(this.home.crops).length }));
        await until(() => this.leaving, 20000); await wait(3500);
      }
      log('done');
    } catch (e) { log('ERROR ' + e.stack); }
    await wait(500); window.api?.quit();
  }

  // ---------------- automated self-test (dev only) ----------------
  async autotest() {
    const log = m => window.api?.log(m);
    const wait = ms => new Promise(r => setTimeout(r, ms));
    try {
      log('title ready'); await wait(1500); await window.api?.shot('shot1_title');
      $('btnNew').click(); await wait(400); await window.api?.shot('shot1b_levels'); $('btnNewBack').click();
      await this.newGame('Tester'); await wait(600); await window.api?.shot('shot2b_newavatar'); this.ui.close(); this.locked = true; $('clickToPlay').hidden = true;
      await wait(1500); await window.api?.shot('shot2_spawn');
      this.player.yaw = Math.PI; await wait(800); await window.api?.shot('shot3_academy');
      this.talkToSage(); await wait(600); await window.api?.shot('shot4_dialog');
      this.ui.close(); this.locked = true;
      const q = this.world.landmarks.quarry; this.player.pos.set(q[0] - 1.5, q[1] + 3, q[2]); this.player.yaw = -Math.PI / 2; this.player.pitch = -0.5;
      await wait(1200); await window.api?.shot('shot5_quarry');
      this.tryOre({ x: Math.floor(q[0]) - 3, y: Math.floor(q[1]), z: Math.floor(q[2]), id: B.COPPER }); await wait(600); await window.api?.shot('shot6_quiz');
      $('qInput').value = '99999'; this.quiz.submit(); await wait(500); await window.api?.shot('shot7_wrong');
      this.quiz.finish(false, true); this.locked = true;
      this.state.day = 0.62; this.ui.hud();
      for (let i = 0; i < 6; i++) this.trySpawnMob();
      await wait(2500); await window.api?.shot('shot8_night');
      this.startBoss(); this.locked = true; await wait(1200); await window.api?.shot('shot9_boss');
      this.openBossBattle(); await wait(500); await window.api?.shot('shot10_bossquiz');
      this.quiz.finish(false, true); this.locked = true;
      this.ui.open('inv'); await wait(400); await window.api?.shot('shot11_inv');
      this.ui.panel = 'journal'; this.ui.render(); await wait(300); await window.api?.shot('shot12_journal');
      this.ui.panel = 'parent'; this.ui.render(); await wait(300); await window.api?.shot('shot13_parent');
      this.ui.close(); this.locked = true;
      // cave view
      this.player.pos.set(WX / 2 + 20, 20, WZ / 2 + 20); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 3; k++) this.world.set(WX / 2 + 19 + i, 20 + k, WZ / 2 + 19 + j, B.AIR);
      this.world.set(WX / 2 + 21, 20, WZ / 2 + 22, B.TORCH);
      await wait(1500); await window.api?.shot('shot14_cave');
      const t0 = performance.now(); let frames = 0; const f = () => { frames++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); }; f(); await wait(2100);
      log('fps ' + frames / 2);
      // run through the whole story via mission completion
      const ms = this.missions; let guard = 0;
      while (this.state.missions.chapter < CHAPTERS.length && guard++ < 200) { const m = ms.current(); if (!m) break; ms.st.count = 999; ms.complete(); }
      await wait(200);
      log('story chapter=' + this.state.missions.chapter + ' crystals=' + this.state.missions.crystals + ' cur=' + JSON.stringify(ms.current() && ms.current().title));
      this.ui.mission(); this.ui.hud();
      this.player.pos.set(this.world.landmarks.academy[0], this.world.landmarks.academy[1] + 1, this.world.landmarks.academy[2] + 8); this.player.yaw = 0; this.player.pitch = 0;
      await wait(4000); await window.api?.shot('shot15_win');
      this.ui.close(); this.locked = true;
      const pd = this.world.landmarks.pedestals[0]; this.player.pos.set(pd[0] + 4, pd[1], pd[2] + 4); this.player.yaw = Math.atan2(4, 4); this.player.pitch = -0.2;
      await wait(800); await window.api?.shot('shot16_crystals');
      for (const k of ['codex', 'shop', 'settings']) { this.ui.open(k); await wait(300); await window.api?.shot('shot_' + k); this.ui.close(); }
      // ---- v1.1 features ----
      this.ui.close(); this.locked = true; this.state.day = 0.1;
      const sp = this.world.landmarks.spawn, bx = Math.floor(sp[0]) + 4, by = Math.floor(sp[1]), bz = Math.floor(sp[2]) + 6;
      this.player.pos.set(bx + .5, by, bz - 3.5); this.player.yaw = Math.PI; this.player.pitch = -0.35; // looking +z
      this.addBlock(B.DOOR, 2); this.addBlock(B.BED, 1); this.addBlock(B.LADDER, 4); this.addBlock(B.CROP0, 6);
      for (let i = -2; i <= 2; i++) for (let y = 0; y < 3; y++) this.world.set(bx + i, by + y, bz + 1, B.PLANKS);
      for (let i = -2; i <= 2; i++) for (let y = 0; y < 3; y++) if (i !== 0) this.world.set(bx + i, by + y, bz - 1, B.AIR);
      const tgt = (x, y, z, nx, ny, nz, id) => ({ kind: 'block', x, y, z, nx, ny, nz, id: id ?? this.world.get(x, y, z) });
      const placeWith = (item, t) => { this.state.hotbar[0] = item; this.state.sel = 0; this.target = t; this.secondaryClick(); };
      placeWith(B.DOOR, tgt(bx, by - 1, bz, 0, 1, 0));
      log('door placed ' + this.world.get(bx, by, bz) + '/' + this.world.get(bx, by + 1, bz));
      this.target = tgt(bx, by, bz, 0, 0, -1); this.secondaryClick(); log('door after toggle ' + this.world.get(bx, by, bz));
      this.target = tgt(bx, by, bz, 0, 0, -1); this.secondaryClick();
      placeWith(B.BED, tgt(bx - 2, by - 1, bz - 2, 0, 1, 0)); log('bed ' + this.world.get(bx - 2, by, bz - 2) + ' head ' + this.world.get(bx - 2, by, bz - 1));
      this.world.set(bx + 2, by, bz, B.AIR); placeWith(B.LADDER, tgt(bx + 2, by, bz + 1, 0, 0, -1)); log('ladder ' + this.world.get(bx + 2, by, bz));
      for (let i = 0; i < 3; i++) placeWith(B.CROP0, tgt(bx - 1 + i, by - 1, bz - 3, 0, 1, 0));
      this.world.set(bx + 1, by, bz - 2, B.BERRY_BUSH);
      this.state.crops[this.world.idx(bx + 1, by, bz - 3)] = this.state.stats.playSeconds - 999; this.growPlants();
      log('crops ' + [0, 1, 2].map(i => this.world.get(bx - 1 + i, by, bz - 3)).join(','));
      this.state.hunger = 3.5; this.state.inv.food.berries = 3; this.state.hotbar[1] = 'berries'; this.ui.hud();
      await wait(1500); await window.api?.shot('shot17_blocks');
      this.player.pos.set(bx + 3.5, by + 2, bz - 6.5); this.player.yaw = Math.atan2(3.5, -6.5); this.player.pitch = -0.3; this.world.set(bx + 1, by, bz - 2, B.AIR);
      this.state.crops[this.world.idx(bx, by, bz - 3)] = this.state.stats.playSeconds - CROP_STAGE_SECS - 1; this.growPlants();
      this.target = tgt(bx, by, bz, 0, 0, -1); this.secondaryClick();
      this.mobs.forEach(m => this.scene.remove(m.group)); this.mobs = []; this.settings.mobs = 'off';
      await wait(1200); await window.api?.shot('shot17b_overview'); this.settings.mobs = 'normal';
      this.target = tgt(bx, by, bz, 0, 0, -1); this.secondaryClick();
      this.state.hotbar[0] = 'apple'; this.state.sel = 0; this.target = null; this.secondaryClick(); log('hunger after apple ' + this.state.hunger);
      this.ui.open('inv'); await wait(400); await window.api?.shot('shot18_pack'); this.ui.close(); this.locked = true;
      this.state.xp = 2000; this.state.avatar = { skin: '#d39a6a', hair: 'pigtails', hairColor: '#ff7eb6', eyes: '#2f6fd6', face: 'blush', glasses: 'round', shirt: '#7048e8', pattern: 'star', pants: '#364fc7', shoes: '#f8f9fa', hat: 'crown', back: 'cape' };
      this.ui.open('avatar'); await wait(900); await window.api?.shot('shot19_avatar'); this.ui.close(); this.locked = true;
      this.view = 2; this.player.pitch = 0; await wait(800); await window.api?.shot('shot20_front');
      { const m0 = this.avatar.model.mats[0]; log('avatar light ' + lightFactor(this, this.player.pos).toFixed(2) + ' col ' + m0.color.getHexString() + ' base ' + m0.userData.base.getHexString() + ' hemi ' + this.hemi.intensity.toFixed(2) + ' sun ' + this.sunLight.intensity.toFixed(2) + ' sage ' + this.sage.model.mats[0].color.getHexString()); }
      this.view = 1; this.keys.KeyW = true; await wait(700); this.keys.KeyW = false; await window.api?.shot('shot21_back'); this.view = 0;
      this.state.day = 0.62; this.mobs.forEach(m => this.scene.remove(m.group)); this.mobs = [];
      await wait(300); this.target = tgt(bx - 2, by, bz - 2, 0, 1, 0); this.secondaryClick(); await wait(1000); await window.api?.shot('shot22_sleep');
      await wait(2500); log('after sleep day=' + this.state.day.toFixed(3) + ' bed=' + JSON.stringify(this.state.bed) + ' mode=' + this.mode);
      this.player.hp = 0; this.respawn(); log('respawn at ' + [this.player.pos.x, this.player.pos.y, this.player.pos.z].map(v => v.toFixed(1)).join(','));
      this.ui.open('news'); await wait(300); await window.api?.shot('shot23_news'); this.ui.close();
      // a save from version 1.0 has none of the new fields
      const old = JSON.parse(JSON.stringify(this.state));
      for (const k of ['hunger', 'exhaust', 'crops', 'bushes', 'bed', 'avatar', 'seenV11', 'course', 'courseProgress']) delete old[k];
      delete old.inv.food; old.hotbar = [B.TORCH, B.DIRT, null, null, null, null, null, null, null]; old.mods = [];
      this.peekSave = old; await this.continueGame(); this.locked = true; await wait(1500);
      log('upgrade hunger=' + this.state.hunger + ' food=' + JSON.stringify(this.state.inv.food) + ' hotbar=' + this.state.hotbar.join(',') + ' panel=' + this.ui.panel + ' avatar=' + this.state.avatar.hair);
      this.ui.close(); this.locked = true; for (let i = 0; i < 30; i++) this.update(0.05); log('upgrade play ok hunger=' + this.state.hunger.toFixed(2));
      // ---- v1.2 math levels ----
      log('upgrade course=' + this.state.course + ' chapter=' + this.state.missions.chapter + ' first topic=' + CHAPTERS[0].topics[0]);
      this.ui.open('settings'); await wait(300); await window.api?.shot('shot24_settings');
      this.ui.panel = 'course'; this.ui.render(); await wait(300); await window.api?.shot('shot25_levels'); this.ui.close(); this.locked = true;
      for (const id of ['k', 'g2', 'g5', 'g6', 'a1', 'geo', 'pc', 'calc']) {
        this.switchCourse(id); await wait(200);
        log(`level ${id} ch1=${CHAPTERS[0].name} mission=${this.missions.current()?.title} codex=${TOPICS.length}`);
        this.quiz.start({ title: 'Level test', topics: CHAPTERS[id === 'k' ? 0 : 2].topics, level: 2, needed: 1 }); await wait(400); await window.api?.shot('shot26_quiz_' + id);
        this.quiz.finish(false, true); this.locked = true;
      }
      this.switchCourse('g7'); log('back to g7 chapter=' + this.state.missions.chapter + ' saved levels=' + Object.keys(this.state.courseProgress).join(','));
      this.ui.open('parent'); await wait(300); await window.api?.shot('shot27_parent'); this.ui.close(); this.locked = true;
      // the island heals with each crystal: same view at 0, 3 and 6 crystals
      { const ac = this.world.landmarks.academy, keep = this.state.missions.crystals; this.mobs.forEach(m => this.scene.remove(m.group)); this.mobs = []; const keepMobs = this.settings.mobs; this.settings.mobs = 'off'; this.state.day = 0.12;
        for (const n of [0, 3, 6]) { this.state.missions.crystals = n; this.refreshCrystals(true); this.player.pos.set(ac[0] + 14, ac[1] + 14, ac[2] + 30); this.player.yaw = Math.atan2(14, 30); this.player.pitch = -0.32; await wait(1500); log('heal ' + n + ' = ' + this.restore.heal.toFixed(2)); await window.api?.shot('shot31_heal' + n); }
        this.player.pitch = 0.12; await wait(800); await window.api?.shot('shot31_rainbow');
        this.state.missions.crystals = 2; this.refreshCrystals(true); this.state.missions.crystals = 3; this.refreshCrystals(); this.restore.wave(this.world.landmarks.pedestals[2], CHAPTERS[2].color); await wait(700); await window.api?.shot('shot32_wave'); await wait(5000); log('heal after wash = ' + this.restore.heal.toFixed(2));
        this.state.day = 0.62; this.state.missions.crystals = 6; this.refreshCrystals(true); await wait(1500); await window.api?.shot('shot33_night6');
        this.state.missions.crystals = keep; this.refreshCrystals(true); this.settings.mobs = keepMobs; this.state.day = 0.1; }
      // review any level from the codex, and any chapter from the journal
      this.switchCourse('k'); this.ui.open('codex'); this.ui.codexCourse = 'pc'; this.ui.codexTopic = 'pc.unit'; this.ui.render(); await wait(300); await window.api?.shot('shot28_codex_pc');
      this.ui.close(); this.practice('pc.unit'); await wait(300); log('codex practice topic=' + this.quiz.topic.id + ' story level=' + this.state.course); await window.api?.shot('shot29_practice_pc'); this.quiz.finish(false, true); this.locked = true;
      this.ui.open('journal'); await wait(300); await window.api?.shot('shot30_journal_review'); this.ui.close(); this.locked = true;
      this.practiceTopics(CHAPTERS[5].topics, CHAPTERS[5].name); await wait(300); log('chapter review topic=' + this.quiz.topic.id); this.quiz.finish(false, true); this.locked = true; this.switchCourse('g7');
      log('done');
    } catch (e) { log('ERROR ' + e.stack); }
    window.api?.quit();
  }
}

const seenErr = new Set();
window.addEventListener('error', e => { const k = e.message + e.lineno; if (seenErr.has(k)) return; seenErr.add(k); window.api?.log('window error: ' + e.message + ' @' + e.filename + ':' + e.lineno); });
window.addEventListener('unhandledrejection', e => window.api?.log('rejection: ' + (e.reason?.stack || e.reason)));
const game = new Game();
window.game = game;
game.boot();
