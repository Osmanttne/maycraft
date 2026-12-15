// Touch controls for phones and tablets.
// Left side: a joystick appears wherever the thumb lands (push it all the way out to sprint).
// Right side: drag to look. A quick tap uses / places / talks / attacks; press and hold digs.
// Buttons on the right edge: jump, and pack / journal / codex / eat / view / chat / menu.
import { $, clamp } from './util.js';
import { initAudio } from './audio.js';
import { goFullscreen } from './platform.js';
import { BLOCKS } from './blocks.js';

const HOLD_MS = 320, TAP_MOVE = 14, STICK_R = 58, SPRINT_R = 1.25;

export class TouchControls {
  constructor(game) {
    this.g = game; this.look = null; this.stick = null;
    const el = this.el = document.createElement('div'); el.id = 'touch'; el.hidden = true;
    el.innerHTML = `
      <div id="tLook"></div><div id="tMove"></div>
      <div id="tStick" hidden><i></i></div>
      <div id="tBtns">
        <button data-k="menu" aria-label="Menu">☰</button>
        <button data-k="inv" aria-label="Pack">🎒</button>
        <button data-k="journal" aria-label="Journal">📜</button>
        <button data-k="codex" aria-label="Math Codex">📖</button>
        <button data-k="eat" aria-label="Eat">🍎</button>
        <button data-k="view" aria-label="Change view">👁</button>
        <button data-k="chat" aria-label="Quick chat" hidden>💬</button>
      </div>
      <button id="tJump" aria-label="Jump">⤒</button>
      <button id="tDown" aria-label="Crouch or swim down">⤓</button>`;
    document.body.appendChild(el);
    const opts = { passive: false };
    $('tMove').addEventListener('pointerdown', e => this.moveStart(e), opts);
    $('tLook').addEventListener('pointerdown', e => this.lookStart(e), opts);
    addEventListener('pointermove', e => this.pmove(e), opts);
    addEventListener('pointerup', e => this.pend(e));
    addEventListener('pointercancel', e => this.pend(e, true));
    const hold = (id, key) => {
      const b = $(id);
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); this.g.keys[key] = true; b.classList.add('on'); });
      const up = () => { this.g.keys[key] = false; b.classList.remove('on'); };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
    };
    hold('tJump', 'Space'); hold('tDown', 'ShiftLeft');
    $('tBtns').addEventListener('pointerdown', e => {
      const b = e.target.closest('button'); if (!b) return; e.preventDefault();
      const g = this.g;
      ({ menu: () => g.ui.open('pause'), inv: () => g.ui.open('inv'), journal: () => g.ui.open('journal'), codex: () => g.ui.open('codex'),
        eat: () => g.eatBest(), view: () => { g.view = (g.view + 1) % 3; g.ui.toast(['First-person view', 'Looking from behind', 'Looking at your face'][g.view], 'info'); },
        chat: () => g.ui.open('chat') })[b.dataset.k]?.();
    });
    // number pad for typed quiz answers (every typed answer is a number, fraction or mixed number), so the phone keyboard never covers the quiz
    const inp = $('qInput'); inp.readOnly = true; inp.setAttribute('inputmode', 'none');
    const pad = document.createElement('div'); pad.id = 'qPad';
    pad.innerHTML = [...'1234567890'].map(k => `<button data-p="${k}">${k}</button>`).join('') +
      '<button data-p="−" class="w">−</button><button data-p="." class="w">.</button><button data-p="/" class="w">/</button><button data-p=" " class="w" aria-label="space">␣</button><button data-p="del" class="w" aria-label="delete">⌫</button>';
    $('qInputRow').after(pad);
    pad.addEventListener('pointerdown', e => {
      const b = e.target.closest('button'); if (!b || inp.disabled) return; e.preventDefault();
      const k = b.dataset.p, v = inp.value;
      if (k === 'del') inp.value = v.slice(0, -1);
      else if (k === '−') inp.value = /^[-−]/.test(v) ? v.slice(1) : '−' + v; // minus always goes in front
      else if (v.length < 14) inp.value = v + k;
      b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 120);
    });

    // hotbar: tap a slot to pick it
    $('hotbar').addEventListener('pointerdown', e => { const s = e.target.closest('.slot'); if (s) { e.preventDefault(); this.g.state.sel = +s.dataset.i; this.g.ui.hud(); } });
    // first tap anywhere: sound needs a gesture, phones go full screen
    addEventListener('pointerdown', () => { initAudio(); goFullscreen(); }, { once: false, capture: true });
    // Android back button (sent by the app): close what's open, otherwise pause
    addEventListener('androidback', () => {
      const g = this.g;
      if (g.quiz.open) return; // finish or leave the puzzle with its own buttons
      if (g.ui.isOpen) { if (g.ui.panel !== 'dead') g.ui.close(); return; }
      if (g.mode === 'play') return g.ui.open('pause');
      if (!$('newGame').hidden) $('btnNewBack').click();
    });
    // stop the page from scrolling, zooming or showing the long-press menu
    document.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('gesturestart', e => e.preventDefault());
  }

  // shown only while actually playing (no menu, quiz or title screen open)
  update() {
    const g = this.g, show = g.mode === 'play' && !g.ui.isOpen && !g.quiz.open;
    if (this.el.hidden === show) { this.el.hidden = !show; if (!show) this.release(); }
    if (show) {
      $('tBtns').querySelector('[data-k=chat]').hidden = !(g.net.active && g.settings.mp.chat);
      $('tDown').hidden = !(g.player.inWater || g.keys.ShiftLeft);
    }
  }
  release() {
    const g = this.g;
    if (this.stick) this.endStick();
    if (this.look) { clearTimeout(this.look.timer); this.look = null; }
    g.mouse.left = false; if (g.mining) g.mining.t = 0;
    g.keys.Space = g.keys.ShiftLeft = false;
  }

  // ---- joystick ----
  moveStart(e) {
    e.preventDefault(); if (this.stick) return;
    this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY };
    const s = $('tStick'); s.hidden = false; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px';
    this.setStick(0, 0);
  }
  setStick(dx, dy) {
    const r = Math.hypot(dx, dy) / STICK_R, k = r > 1 ? 1 / r : 1;
    const g = this.g; g.keys.stick = { x: dx / STICK_R * k, y: -dy / STICK_R * k };
    g.keys.ControlLeft = r >= SPRINT_R; // pushed past the ring: sprint
    const knob = $('tStick').firstChild, kr = Math.min(1, r) * STICK_R, a = Math.atan2(dy, dx);
    knob.style.transform = r ? `translate(${Math.cos(a) * kr}px, ${Math.sin(a) * kr}px)` : '';
    $('tStick').classList.toggle('run', g.keys.ControlLeft);
  }
  endStick() { this.stick = null; $('tStick').hidden = true; delete this.g.keys.stick; this.g.keys.ControlLeft = false; }

  // ---- look / tap / hold ----
  lookStart(e) {
    e.preventDefault(); if (this.look) return;
    const L = this.look = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false, holding: false, t: performance.now() };
    L.timer = setTimeout(() => { // press and hold: dig / mine / attack
      if (this.look !== L || L.moved) return;
      L.holding = true; this.g.mouse.left = true; this.g.primaryClick();
      navigator.vibrate?.(12);
    }, HOLD_MS);
  }
  pmove(e) {
    if (this.stick && e.pointerId === this.stick.id) { e.preventDefault(); this.setStick(e.clientX - this.stick.x, e.clientY - this.stick.y); return; }
    const L = this.look; if (!L || e.pointerId !== L.id) return;
    e.preventDefault();
    if (!L.moved && Math.hypot(e.clientX - L.sx, e.clientY - L.sy) > TAP_MOVE) { L.moved = true; if (!L.holding) clearTimeout(L.timer); }
    const p = this.g.player, s = 0.0055 * this.g.settings.sens;
    p.yaw -= (e.clientX - L.x) * s;
    p.pitch = clamp(p.pitch - (e.clientY - L.y) * s, -1.55, 1.55);
    L.x = e.clientX; L.y = e.clientY;
  }
  pend(e, cancel) {
    if (this.stick && e.pointerId === this.stick.id) return this.endStick();
    const L = this.look; if (!L || e.pointerId !== L.id) return;
    clearTimeout(L.timer); this.look = null;
    const g = this.g;
    if (L.holding) { g.mouse.left = false; g.mining.t = 0; return; }
    if (cancel || L.moved || performance.now() - L.t >= HOLD_MS || g.mode !== 'play' || g.paused) return;
    const t = g.target; // quick tap: ores open their puzzle, everything else is "use" (place, talk, open, eat, attack)
    if (t && t.kind === 'block' && BLOCKS[t.id].ore) g.primaryClick(); else g.secondaryClick();
  }
}
