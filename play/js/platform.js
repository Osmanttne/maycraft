// Where is MayQuest running? Desktop (Electron, window.api from preload.js) or a phone/tablet/browser.
// Outside Electron this provides a stand-in window.api that saves to IndexedDB, so the rest of the
// game works unchanged in a mobile browser and in the Android/iOS app wrapper.
const q = new URLSearchParams(location.search);

export const WEB = !window.api;
export const APP = !!window.Capacitor; // inside the Android/iOS app (the app itself handles full screen)
export const TOUCH = q.has('touch') || (q.get('touch') !== '0' && (matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1) && !matchMedia('(pointer: fine)').matches);
export const VERSION = '1.2.0';

if (TOUCH) document.documentElement.classList.add('touch');
if (WEB) document.documentElement.classList.add('web');

// ---- IndexedDB key/value store (localStorage is too small for a world save) ----
let dbp = null;
function db() {
  return dbp ||= new Promise((res, rej) => {
    const r = indexedDB.open('maycraft', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('saves');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function tx(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => { const t = d.transaction('saves', mode), r = fn(t.objectStore('saves')); t.oncomplete = () => res(r?.result); t.onerror = () => rej(t.error); });
}

if (WEB) {
  window.api = {
    web: true,
    save: (name, data) => tx('readwrite', s => s.put(data, name)).then(() => true),
    load: name => tx('readonly', s => s.get(name)).then(v => v ?? null),
    remove: name => tx('readwrite', s => s.delete(name)).then(() => true),
    quit: () => window.testapi?.quit(),
    fullscreen: () => { const d = document; if (d.fullscreenElement) d.exitFullscreen?.(); else d.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {}); },
    shot: n => window.testapi ? window.testapi.shot(n) : Promise.resolve(),
    log: m => window.testapi ? window.testapi.log(m) : console.log('[game]', m),
    touch: (...a) => window.testapi?.touch(...a),
    version: () => Promise.resolve(VERSION),
    isStore: () => Promise.resolve(true) // app stores handle updates: hide our own updater
  };
  navigator.storage?.persist?.(); // ask the browser not to clear saves when space runs low
}

// Phones: go full screen and lock to landscape on the first tap (ignored where not allowed)
export function goFullscreen() {
  if (!TOUCH || APP || q.has('autotest') || document.fullscreenElement || !document.documentElement.requestFullscreen) return;
  document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {});
}

// Rewrites keyboard-and-mouse instructions for touch screens ("Press E" → "Tap 🎒")
const TOUCH_WORDS = [
  [/W A S D to move · Space to jump · Mouse to look/g, 'Left thumb moves · right thumb looks · ⤒ jumps'],
  [/Left-click to dig · Right-click to place or talk/g, 'Press and hold to dig · tap to place or talk'],
  [/[Hh]old left-click on/g, m => (m[0] === 'H' ? 'P' : 'p') + 'ress and hold on'],
  [/[Hh]old left-click/g, m => (m[0] === 'H' ? 'P' : 'p') + 'ress and hold'],
  [/[Ll]eft-click/g, m => m[0] === 'L' ? 'Tap' : 'tap'],
  [/[Rr]ight-click/g, m => m[0] === 'R' ? 'Tap' : 'tap'],
  [/\b[Cc]lick(?=s?\b)/g, m => m[0] === 'C' ? 'Tap' : 'tap'],
  [/Hold Shift to sprint\./g, 'Push the joystick all the way out to sprint.'],
  [/hold Space to climb/g, 'hold ⤒ to climb'],
  [/[Pp]ress (?:<b>)?E(?:<\/b>)?(?![a-z])/g, m => (m[0] === 'P' ? 'T' : 't') + 'ap 🎒'],
  [/[Pp]ress (?:<b>)?C(?:<\/b>)?(?![a-z])/g, m => (m[0] === 'P' ? 'T' : 't') + 'ap 📖'],
  [/[Pp]ress (?:<b>)?J(?:<\/b>)?(?![a-z])/g, m => (m[0] === 'P' ? 'T' : 't') + 'ap 📜'],
  [/[Pp]ress (?:<b>)?F(?:<\/b>)?(?![a-z0-9])/g, m => (m[0] === 'P' ? 'T' : 't') + 'ap 🍎'],
  [/[Pp]ress (?:<b>)?V(?:<\/b>)?(?![a-z])/g, m => (m[0] === 'P' ? 'T' : 't') + 'ap 👁'],
  [/[Pp]ress (?:<b>)?T(?:<\/b>)?(?![a-z])/g, m => (m[0] === 'P' ? 'T' : 't') + 'ap 💬'],
  [/ \((?:[A-Z]|F\d{1,2}|Esc)\)/g, ''], // key hints on buttons, like "Journal (J)"
  [/[Mm]ouse (sensitivity|speed)/g, (m, w) => (m[0] === 'M' ? 'L' : 'l') + 'ook ' + w]
];
export function touchText(s) {
  if (!TOUCH || typeof s !== 'string') return s;
  for (const [re, to] of TOUCH_WORDS) s = s.replace(re, to);
  return s;
}

// Size the HUD and menus to the screen (they were designed for a ~1300×800 window)
function fit() {
  const w = innerWidth, h = innerHeight, r = document.documentElement.style;
  r.setProperty('--hud', Math.max(0.5, Math.min(1, w / 1300, h / 820)).toFixed(3));
  r.setProperty('--pz', Math.max(0.6, Math.min(1, w / 1060, h / 600)).toFixed(3));
}
if (TOUCH) { fit(); addEventListener('resize', fit); screen.orientation?.addEventListener?.('change', fit); }
