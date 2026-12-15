// Synthesized sound effects + gentle generative music
let AC = null, master = null, sfxGain = null, musicGain = null;
const settings = { sfx: 0.7, music: 0.35 };

export function initAudio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new AudioContext();
    master = AC.createGain(); master.connect(AC.destination);
    sfxGain = AC.createGain(); sfxGain.connect(master);
    musicGain = AC.createGain(); musicGain.connect(master);
    // simple echo for music
    const delay = AC.createDelay(); delay.delayTime.value = 0.32;
    const fb = AC.createGain(); fb.gain.value = 0.3;
    musicGain.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(master);
    applyVolumes();
    startMusic();
  } catch (e) { console.warn('audio off', e); }
}
export function setVolumes(sfx, music) { settings.sfx = sfx; settings.music = music; applyVolumes(); }
function applyVolumes() { if (!AC) return; sfxGain.gain.value = settings.sfx; musicGain.gain.value = settings.music * 0.5; }

function tone(f, d, { type = 'square', v = 0.15, slide = 0, delay = 0, out = sfxGain, attack = 0.005 } = {}) {
  if (!AC) return;
  const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.05);
}
function noise(d, { v = 0.2, freq = 1200, delay = 0 } = {}) {
  if (!AC) return;
  const t = AC.currentTime + delay, len = Math.floor(AC.sampleRate * d);
  const buf = AC.createBuffer(1, len, AC.sampleRate), data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = AC.createBufferSource(); src.buffer = buf;
  const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const g = AC.createGain(); g.gain.value = v;
  src.connect(f).connect(g).connect(sfxGain); src.start(t);
}

export const sfx = {
  dig: () => noise(0.06, { v: 0.12, freq: 900 + Math.random() * 600 }),
  break: () => { noise(0.16, { v: 0.28, freq: 1400 }); tone(140, 0.12, { type: 'triangle', v: 0.12, slide: -60 }); },
  place: () => { noise(0.05, { v: 0.2, freq: 700 }); tone(220, 0.06, { type: 'triangle', v: 0.1, slide: -80 }); },
  step: () => noise(0.04, { v: 0.05, freq: 500 }),
  jump: () => tone(260, 0.1, { type: 'triangle', v: 0.06, slide: 160 }),
  correct: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, { v: 0.12, delay: i * 0.07 })),
  wrong: () => { tone(240, 0.2, { type: 'sawtooth', v: 0.08, slide: -70 }); tone(170, 0.28, { type: 'sawtooth', v: 0.07, slide: -50, delay: 0.13 }); },
  click: () => tone(660, 0.04, { type: 'square', v: 0.05 }),
  open: () => { tone(392, 0.08, { type: 'triangle', v: 0.08 }); tone(587, 0.1, { type: 'triangle', v: 0.08, delay: 0.06 }); },
  craft: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.1, { type: 'triangle', v: 0.12, delay: i * 0.05 })),
  quest: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.2, { v: 0.1, delay: i * 0.09 })),
  levelup: () => [392, 494, 587, 784, 988, 1175].forEach((f, i) => tone(f, 0.22, { type: 'triangle', v: 0.14, delay: i * 0.08 })),
  hurt: () => { tone(300, 0.15, { type: 'square', v: 0.1, slide: -200 }); noise(0.1, { v: 0.15, freq: 2000 }); },
  zap: () => { tone(1200, 0.25, { type: 'sawtooth', v: 0.08, slide: -1000 }); noise(0.2, { v: 0.15, freq: 3000, delay: 0.05 }); },
  poof: () => { noise(0.3, { v: 0.2, freq: 2500 }); tone(880, 0.2, { type: 'triangle', v: 0.08, slide: 600 }); },
  boss: () => { tone(110, 0.6, { type: 'sawtooth', v: 0.12, slide: -40 }); tone(82, 0.8, { type: 'square', v: 0.08, delay: 0.2 }); },
  coin: () => { tone(988, 0.06, { v: 0.08 }); tone(1319, 0.15, { v: 0.08, delay: 0.06 }); },
  splash: () => noise(0.25, { v: 0.15, freq: 800 }),
  eat: () => { for (let i = 0; i < 3; i++) noise(0.07, { v: 0.16, freq: 1600 + i * 300, delay: i * 0.11 }); tone(520, 0.12, { type: 'triangle', v: 0.06, delay: 0.36, slide: 200 }); },
  door: () => { noise(0.09, { v: 0.2, freq: 500 }); tone(160, 0.1, { type: 'triangle', v: 0.1, slide: -40 }); },
  pop: () => { tone(700, 0.08, { type: 'triangle', v: 0.1, slide: 500 }); noise(0.05, { v: 0.1, freq: 2000 }); },
  vault: () => [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, { type: 'triangle', v: 0.12, delay: i * 0.06 })),
};

// ---- music: soft arpeggios over a chord loop ----
let musicTimer = null, step = 0, nextTime = 0;
const CHORDS = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67], [60, 64, 67, 72], [52, 55, 60, 64], [53, 57, 60, 65], [55, 59, 62, 65]];
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function startMusic() {
  nextTime = AC.currentTime + 0.5;
  musicTimer = setInterval(() => {
    while (nextTime < AC.currentTime + 0.4) {
      const chord = CHORDS[Math.floor(step / 16) % CHORDS.length];
      const beat = step % 16;
      const pattern = [0, 2, 1, 3, 2, 1, 0, 2, 3, 1, 2, 0, 1, 3, 2, 1];
      if (Math.random() < 0.85) {
        const note = chord[pattern[beat]] + (beat % 8 === 7 ? 12 : 0);
        tone(mtof(note), 0.5, { type: 'triangle', v: 0.05, out: musicGain, delay: nextTime - AC.currentTime, attack: 0.02 });
      }
      if (beat === 0) {
        tone(mtof(chord[0] - 24), 2.2, { type: 'sine', v: 0.08, out: musicGain, delay: nextTime - AC.currentTime, attack: 0.1 });
        tone(mtof(chord[2] - 12), 2.0, { type: 'sine', v: 0.03, out: musicGain, delay: nextTime - AC.currentTime, attack: 0.3 });
      }
      step++; nextTime += 0.25;
    }
  }, 100);
}
