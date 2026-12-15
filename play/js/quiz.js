// The puzzle window used by ores, vaults, Glitchlings, lessons and bosses
import { $ } from './util.js';
import { ALL_TOPICS, checkAnswer, showAnswer } from './math.js';
import { ICONS } from './textures.js';
import { sfx } from './audio.js';

const PRAISE = ['Correct!', 'Nailed it!', 'Awesome!', 'You got it!', 'Brilliant!', 'Perfect!', 'Math power!', 'Super!'];
const ENCOURAGE = ['Not quite, but that\'s how we learn!', 'Close! Let\'s look at it together.', 'Oops! Here\'s how it works:', 'Good try! Check out these steps:'];

export class Quiz {
  constructor(game) {
    this.game = game; this.cfg = null;
    $('qSubmit').onclick = () => this.submit();
    $('qInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); this.enter(); } });
    $('qNeg').onclick = () => { const v = $('qInput').value; $('qInput').value = /^[-−]/.test(v) ? v.slice(1) : '−' + v; $('qInput').focus(); };
    $('qChoices').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b && !this.answered) this.answer(this.p.choices[+b.dataset.c], b); });
    $('qHint').onclick = () => this.hint();
    $('qLearn').onclick = () => this.learn();
    $('qNext').onclick = () => this.next();
    $('qLeave').onclick = () => this.finish(false, true);
  }
  get open() { return !!this.cfg; }
  start(cfg) {
    this.cfg = Object.assign({ needed: 1, lives: Infinity, kind: 'ore', baseXp: 10 }, cfg);
    this.correct = 0; this.wrong = 0; this.lives = this.cfg.lives; this.count = 0;
    $('qIcon').src = cfg.icon || ICONS.scroll;
    $('qTitle').textContent = cfg.title; $('qSub').textContent = cfg.sub || '';
    $('qBoss').hidden = !cfg.boss;
    $('qLeave').textContent = cfg.kind === 'boss' ? 'Retreat' : 'Leave';
    this.renderPips();
    $('quiz').hidden = false;
    this.game.unlock();
    this.newProblem();
  }
  renderPips() {
    const c = this.cfg;
    if (c.boss) {
      const hp = c.boss.hp - this.correct;
      $('qBossName').textContent = c.boss.name; $('qBossHp').textContent = `${Math.max(0, hp)} / ${c.boss.hp}`;
      $('qBossFill').style.width = (100 * Math.max(0, hp) / c.boss.hp) + '%';
      $('qLives').innerHTML = Array.from({ length: c.maxLives }, (_, i) => `<img src="${i < this.lives ? ICONS.heart : ICONS.heartEmpty}" alt="">`).join('');
      $('qPips').innerHTML = '';
    } else $('qPips').innerHTML = c.needed > 1 ? Array.from({ length: c.needed }, (_, i) => `<i class="${i < this.correct ? 'ok' : ''}"></i>`).join('') : '';
  }
  newProblem() {
    const c = this.cfg, g = this.game;
    const topicId = c.topic || g.pickTopic(c.topics);
    const lvl = g.adjLevel(typeof c.level === 'function' ? c.level(this.correct, this.count) : c.level);
    this.topic = ALL_TOPICS[topicId]; this.p = this.topic.gen(lvl); this.level = lvl;
    this.answered = false; this.hintUsed = false; this.count++;
    $('qTopic').textContent = `${this.topic.name} · ${['', 'Level 1', 'Level 2', 'Level 3'][lvl]}`;
    $('qTopic').style.background = this.topic.color;
    $('qQuestion').innerHTML = `<div class="qq">${this.p.q}</div>`;
    $('qFeedback').innerHTML = '';
    $('qNext').hidden = true; $('qHint').hidden = false; $('qLearn').hidden = false; $('qLeave').hidden = false;
    if (this.p.choices) {
      $('qInputRow').hidden = true; $('qChoices').hidden = false;
      $('qChoices').innerHTML = this.p.choices.map((ch, i) => `<button data-c="${i}">${ch}</button>`).join('');
    } else {
      $('qInputRow').hidden = false; $('qChoices').hidden = true;
      $('qInput').value = ''; $('qInput').disabled = false; $('qSubmit').disabled = false;
      setTimeout(() => $('qInput').focus(), 40);
    }
  }
  enter() {
    if (!this.cfg) return;
    if (!this.answered && !this.p.choices) this.submit();
    else if (!$('qNext').hidden) this.next();
  }
  submit() { if (!this.answered) this.answer($('qInput').value); }
  answer(val, btn) {
    const r = checkAnswer(this.p, val);
    if (r.invalid) { $('qFeedback').innerHTML = '<div class="fb-hint">Type a number, like <b>12</b>, <b>−5</b>, <b>2.5</b> or <b>3/4</b>. Use the ± button for a minus sign.</div>'; return; }
    this.answered = true;
    const c = this.cfg, g = this.game;
    $('qHint').hidden = true;
    if (this.p.choices) $('qChoices').querySelectorAll('button').forEach(b => { b.disabled = true; if (this.p.choices[+b.dataset.c] === this.p.a) b.classList.add('right'); });
    else { $('qInput').disabled = true; $('qSubmit').disabled = true; }
    const xp = g.recordAnswer(this.topic.id, r.ok, this.p, val, r.ok ? Math.round(c.baseXp * (this.hintUsed ? 0.5 : 1)) : 0);
    if (r.ok) {
      this.correct++;
      sfx.correct();
      const streak = g.state.streak;
      $('qFeedback').innerHTML = `<div class="fb-good">${PRAISE[Math.random() * PRAISE.length | 0]} +${xp} XP${streak >= 3 ? ` · 🔥 ${streak} in a row!` : ''}</div>`;
      if (c.onAnswer) c.onAnswer(true, this);
      const done = this.correct >= (c.boss ? c.boss.hp : c.needed);
      $('qNext').textContent = done ? 'Continue ➜' : 'Next ➜';
      this.done = done;
    } else {
      this.wrong++;
      sfx.wrong();
      if (btn) btn.classList.add('wrongpick');
      if (Number.isFinite(this.lives)) this.lives--;
      $('qFeedback').innerHTML = `<div class="fb-bad"><h4>${ENCOURAGE[Math.random() * ENCOURAGE.length | 0]} The answer is ${showAnswer(this.p)}.</h4><ol class="steps">${this.p.steps.map(s => `<li>${s}</li>`).join('')}</ol></div>`;
      if (c.onAnswer) c.onAnswer(false, this);
      const out = this.lives <= 0;
      $('qNext').textContent = out ? 'Continue ➜' : 'Try another ➜';
      this.done = out;
    }
    this.renderPips();
    $('qNext').hidden = false;
    setTimeout(() => $('qNext').focus(), 30);
  }
  next() {
    if (this.done) this.finish(this.correct >= (this.cfg.boss ? this.cfg.boss.hp : this.cfg.needed));
    else this.newProblem();
  }
  hint() {
    this.hintUsed = true; $('qHint').hidden = true;
    const s = this.p.steps[0].replace(/<b>.*?<\/b>/g, '<b>?</b>');
    $('qFeedback').innerHTML = `<div class="fb-hint"><b>Hint:</b> ${s}<div style="font-size:14px;color:#9fb3df;margin-top:4px">Hints give half XP.</div></div>`;
    sfx.click();
  }
  learn() {
    const L = this.topic.lesson;
    $('qFeedback').innerHTML = `<div class="lesson inlesson"><h3>${L.title}</h3>${L.body}${L.examples.map(([e, a]) => `<div class="example"><span class="ex">${e}</span><span class="ans">${a}</span></div>`).join('')}</div>`;
    sfx.open();
  }
  finish(success, left = false) {
    const c = this.cfg; if (!c) return;
    this.cfg = null;
    $('quiz').hidden = true;
    if (c.onFinish) c.onFinish(success, { left, correct: this.correct, wrong: this.wrong });
    this.game.resumeAfterUI();
  }
}
