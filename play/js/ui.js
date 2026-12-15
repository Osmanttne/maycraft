// HUD and menu screens
import { $, esc } from './util.js';
import { BLOCKS, B, PLACEABLE, PICKS, ORE_INFO, FOODS, isFood } from './blocks.js';
import { blockIcon, ICONS, oreIcon, itemIcon, foodIcon } from './textures.js';
import { AVATAR_OPTIONS, AvatarPreview, optionLock, randomAvatar, fixAvatar } from './avatar.js';
import { TOPICS, TOPIC, ALL_TOPICS, COURSES, COURSE, COURSE_BY_ID, DEFAULT_COURSE } from './math.js';
import { CHAPTERS, RECIPES, PETS, SHOP, RANK_TITLES, rankOf, xpForRank, SAGE_NAME } from './content.js';
import { sfx } from './audio.js';
import { touchText, TOUCH } from './platform.js';
import { PHRASES } from './net.js';

async function hashPin(pin) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('maycraft-pin:' + pin));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}

const ORE_KEYS = ['copper', 'iron', 'gold', 'prismite'];
const costIcon = k => FOODS[k] ? foodIcon(k) : isNaN(+k) ? oreIcon(k) : blockIcon(+k);
const costName = k => FOODS[k] ? FOODS[k].name : isNaN(+k) ? ORE_INFO[k].name : BLOCKS[+k].name;

function owlPortrait() {
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
  const P = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  P(0, 0, 32, 32, '#26355e');
  P(6, 10, 20, 22, '#8a5a34'); P(9, 20, 14, 12, '#e8d2a6');
  P(5, 7, 22, 4, '#1e1e2a'); P(10, 4, 12, 4, '#1e1e2a'); P(24, 9, 1, 7, '#f7d23e'); P(23, 15, 3, 2, '#f7d23e');
  P(7, 11, 8, 8, '#f5e6c8'); P(17, 11, 8, 8, '#f5e6c8'); P(8, 12, 6, 6, '#ffb703'); P(18, 12, 6, 6, '#ffb703');
  P(10, 14, 3, 3, '#111'); P(20, 14, 3, 3, '#111'); P(10, 14, 1, 1, '#fff'); P(20, 14, 1, 1, '#fff');
  P(15, 18, 2, 3, '#f29e1f');
  return c.toDataURL();
}

export class UI {
  constructor(game) {
    this.game = game; this.panel = null; this.codexTopic = null; this.invTab = 'pack';
    this.owl = owlPortrait();
    $('panel').addEventListener('click', e => this.onPanelClick(e));
    $('panel').addEventListener('input', e => this.onPanelInput(e));
    $('overlay').addEventListener('mousedown', e => { if (e.target.id === 'overlay' && this.panel !== 'dialog' && this.panel !== 'dead' && this.panel !== 'win') this.close(); });
    $('hotbar').addEventListener('mousedown', e => { const s = e.target.closest('.slot'); if (s) { this.game.state.sel = +s.dataset.i; this.hud(); } });
    this.lastFood = null;
  }

  // ---------------- HUD ----------------
  hud() {
    const g = this.game, s = g.state; if (!s) return;
    const r = rankOf(s.xp);
    $('rankNum').textContent = r; $('rankTitle').textContent = `${s.name} · ${RANK_TITLES[Math.min(r - 1, RANK_TITLES.length - 1)]}`;
    $('xpFill').style.width = (100 * (s.xp - xpForRank(r)) / (xpForRank(r + 1) - xpForRank(r))) + '%';
    $('oreRow').innerHTML = ORE_KEYS.map(k => `<span title="${ORE_INFO[k].name}"><img src="${oreIcon(k)}">${s.inv.ores[k]}</span>`).join('') +
      `<span title="Glitch Shards"><img src="${ICONS.shard}">${s.inv.shards}</span><span title="${PICKS[s.inv.pick].name}"><img src="${ICONS.pick[s.inv.pick]}"></span>`;
    const p = g.player;
    $('hearts').innerHTML = Array.from({ length: p.maxHp }, (_, i) => `<img src="${i < p.hp ? ICONS.heart : ICONS.heartEmpty}">`).join('');
    const on = g.hungerOn(), h = s.hunger;
    $('food').hidden = !on;
    const fk = Math.round(h * 2);
    if (on && fk !== this.lastFood) {
      this.lastFood = fk;
      // fills from the right, like the hearts fill from the left
      $('food').innerHTML = Array.from({ length: 10 }, (_, i) => { const j = 9 - i; return `<img src="${h >= j + 1 ? ICONS.food : h >= j + 0.5 ? ICONS.foodHalf : ICONS.foodEmpty}">`; }).join('');
      $('food').title = `Food ${h} / 10`;
    }
    $('food').classList.toggle('low', on && h <= 3);
    $('hotbar').innerHTML = s.hotbar.map((id, i) => {
      const n = id != null ? g.count(id) : 0;
      return `<div class="slot${i === s.sel ? ' sel' : ''}" data-i="${i}"><span class="k">${i + 1}</span>${id != null && n > 0 ? `<img src="${itemIcon(id)}"><b>${n}</b>` : ''}</div>`;
    }).join('');
    if (s.streak >= 3) { $('streakBadge').hidden = false; $('streakBadge').textContent = `🔥 ${s.streak} streak`; } else $('streakBadge').hidden = true;
    this.mission();
  }
  mission() {
    const g = this.game, m = g.missions.current();
    if (!m) { $('mChapter').textContent = 'All chapters complete!'; $('mTitle').textContent = 'Free play'; $('mText').textContent = 'Every crystal is home. Keep building, exploring and solving!'; $('mFill').style.width = '100%'; $('mCount').textContent = ''; return; }
    const ch = CHAPTERS[g.state.missions.chapter];
    $('mChapter').textContent = `Chapter ${g.state.missions.chapter + 1}: ${ch.name}`;
    $('mTitle').textContent = m.title; $('mText').textContent = touchText(m.text);
    const [cur, tot] = g.missions.progress();
    $('mFill').style.width = (100 * Math.min(1, cur / tot)) + '%';
    $('mCount').textContent = tot > 1 ? `${Math.min(cur, tot)} / ${tot}` : '';
  }
  compass(angle, dist) {
    if (angle == null) { $('mCompass').style.visibility = 'hidden'; return; }
    $('mCompass').style.visibility = 'visible';
    $('mArrow').style.transform = `rotate(${angle - 90}deg)`;
    $('mDist').textContent = `${Math.round(dist)}m`;
  }
  toast(html, kind = '') {
    const d = document.createElement('div'); d.className = 'toast ' + kind; d.innerHTML = touchText(html);
    $('toasts').appendChild(d);
    setTimeout(() => d.remove(), 3200);
    while ($('toasts').children.length > 4) $('toasts').firstChild.remove();
  }
  banner(top, big, sub = '') {
    $('bannerTop').textContent = top; $('bannerBig').textContent = big; $('bannerSub').innerHTML = touchText(sub);
    const b = $('banner'); b.hidden = true; void b.offsetWidth; b.hidden = false;
    const inner = b.querySelector('.bannerin'); inner.style.animation = 'none'; void inner.offsetWidth; inner.style.animation = '';
    clearTimeout(this.bannerT); this.bannerT = setTimeout(() => b.hidden = true, 3300);
  }
  hint(text) { $('hint').textContent = touchText(text || ''); }
  hurt() {
    $('vignette').classList.add('on'); setTimeout(() => $('vignette').classList.remove('on'), 120);
    $('hearts').classList.remove('hurt'); void $('hearts').offsetWidth; $('hearts').classList.add('hurt');
  }

  // ---------------- panels ----------------
  get isOpen() { return !!this.panel; }
  open(kind, arg) {
    this.panel = kind; this.arg = arg;
    if (kind === 'codex') this.codexCourse = null;
    $('overlay').hidden = false;
    this.game.unlock();
    this.render();
    sfx.open();
  }
  close() {
    if (!this.panel) return;
    const was = this.panel; this.panel = null;
    $('overlay').hidden = true;
    if (was === 'avatar') this.saveAvatar();
    this.pinOk = false;
    if (was === 'mpask') this.askSnooze = performance.now() + 20000;
    if (was === 'joinT') this.game.net.cancelJoin();
    if (was === 'parentT' || was === 'settingsT' || was === 'joinT' || was === 'pinT') return; // title screen
    this.game.resumeAfterUI();
  }
  render() {
    if ((this.panel === 'parent' || this.panel === 'parentT') && this.game.settings.pin && !this.pinOk) { this.pinFor = this.panel; this.panel = this.panel === 'parentT' ? 'pinT' : 'pin'; }
    const k = this.panel; const el = $('panel');
    el.className = 'panel' + (k === 'pause' ? ' menu' : '');
    const html = {
      pause: () => this.pauseHTML(), inv: () => this.invHTML(), journal: () => this.journalHTML(), codex: () => this.codexHTML(),
      settings: () => this.settingsHTML(), settingsT: () => this.settingsHTML(), parent: () => this.parentHTML(), parentT: () => this.parentHTML(),
      shop: () => this.shopHTML(), dialog: () => this.dialogHTML(), dead: () => this.deadHTML(), win: () => this.winHTML(),
      avatar: () => this.avatarHTML(), news: () => this.newsHTML(), course: () => this.courseHTML(),
      mp: () => this.mpHTML(), joinT: () => this.joinHTML(), mpask: () => this.askHTML(), chat: () => this.chatHTML(), pin: () => this.pinHTML(), pinT: () => this.pinHTML()
    }[k]();
    el.innerHTML = touchText(html);
    if (k === 'avatar') this.mountPreview();
    if (k === 'shop') this.drawPets();
  }
  closeBtn(label = 'Close') { return `<button data-act="close" style="float:right">${label}</button>`; }

  pauseHTML() {
    return `<h2>Paused</h2><p style="color:var(--dim)">${esc(this.game.state.name)}'s island</p>
    <div class="col" style="margin-top:14px">
      <button class="go big" data-act="close">Resume</button>
      <button data-open="journal">Journal (J)</button><button data-open="codex">Math Codex (C)</button>
      <button data-open="inv">Pack & crafting (E)</button><button data-open="avatar">My avatar 👕</button>${this.game.net.available ? '<button data-open="mp">Play together 👫</button>' : ''}<button data-open="settings">Settings</button>
      <button data-open="parent">Parent corner</button>
      ${TOUCH ? '' : '<button data-act="fullscreen">Toggle full screen (F11)</button>'}
      <button class="danger" data-act="quit">Save & quit to title</button></div>`;
  }

  invHTML() {
    const s = this.game.state;
    const items = PLACEABLE.filter(id => (s.inv.blocks[id] || 0) > 0);
    const foods = Object.keys(FOODS).filter(k => s.inv.food[k] > 0);
    const have = k => FOODS[k] ? (s.inv.food[k] || 0) : isNaN(+k) ? s.inv.ores[k] : (s.inv.blocks[+k] || 0);
    const recipe = r => {
      const owned = r.tool !== undefined ? s.inv.pick >= r.tool : r.boots ? s.inv.boots : false;
      const locked = r.tool !== undefined && s.inv.pick < r.tool - 1;
      const can = !owned && !locked && Object.entries(r.cost).every(([k, v]) => have(k) >= v);
      const icon = r.tool !== undefined ? ICONS.pick[r.tool] : r.boots ? ICONS.boots : r.foodIcon ? foodIcon(r.foodIcon) : blockIcon(r.icon);
      const desc = r.desc || (r.give ? `Makes ${Object.values(r.give)[0]} ${BLOCKS[+Object.keys(r.give)[0]].name}` : '');
      return `<div class="recipe ${can ? 'ready' : ''}"><div class="nm"><img src="${icon}">${r.name}</div><div class="ds">${desc}</div>
        <div class="cost">${Object.entries(r.cost).map(([k, v]) => `<span class="${have(k) >= v ? '' : 'no'}" title="${costName(k)}"><img src="${costIcon(k)}">${have(k)}/${v}</span>`).join('')}</div>
        <button data-craft="${r.k}" class="${can ? 'go' : ''}" ${can ? '' : 'disabled'}>${owned ? 'Owned ✔' : locked ? 'Need the pickaxe before' : 'Craft'}</button></div>`;
    };
    return `${this.closeBtn()}<h2>Pack & Crafting</h2>
    <div class="stats">${ORE_KEYS.map(k => `<span><img src="${oreIcon(k)}">${s.inv.ores[k]} ${ORE_INFO[k].name}</span>`).join('')}<span><img src="${ICONS.shard}">${s.inv.shards} Shards</span><span><img src="${ICONS.pick[s.inv.pick]}">${PICKS[s.inv.pick].name}</span>${s.inv.boots ? `<span><img src="${ICONS.boots}">Spring Boots</span>` : ''}</div>
    <div class="invwrap"><div>
      <h3>Hotbar <span style="font-size:14px;color:var(--dim)">pick a slot, then click a block or food to put it there</span></h3>
      <div class="hotedit">${s.hotbar.map((id, i) => `<div class="slot${i === s.sel ? ' sel' : ''}" data-hs="${i}">${id != null && this.game.count(id) > 0 ? `<img src="${itemIcon(id)}"><b>${this.game.count(id)}</b>` : ''}</div>`).join('')}</div>
      <h3>Food <span style="font-size:14px;color:var(--dim)">${this.game.hungerOn() ? `food bar ${s.hunger} / 10` : 'hunger is off in Settings'}</span></h3>
      <div class="foodlist">${foods.length ? foods.map(k => `<div class="fooditem"><div class="slot" data-item="${k}" title="${FOODS[k].name}"><img src="${foodIcon(k)}"><b>${s.inv.food[k]}</b></div><div><div class="nm">${FOODS[k].name}</div><div class="ds">+${FOODS[k].food} food</div></div><button data-eat="${k}" class="go" ${this.game.hungerOn() && s.hunger >= 10 ? 'disabled' : ''}>Eat</button></div>`).join('') : '<p>No food yet. Pick berries from bushes, look for apples in tree leaves, or grow carrots.</p>'}</div>
      <h3>Blocks</h3>
      <div class="invgrid">${items.length ? items.map(id => `<div class="slot" data-item="${id}" title="${BLOCKS[id].name}"><img src="${blockIcon(id)}"><b>${s.inv.blocks[id]}</b></div>`).join('') : '<p>Mine some blocks to fill your pack!</p>'}</div>
    </div><div><h3>Crafting</h3><div class="recipes">${RECIPES.map(recipe).join('')}</div></div></div>`;
  }

  journalHTML() {
    const s = this.game.state, ms = s.missions;
    return `${this.closeBtn()}<h2>Quest Journal</h2><p class="lvl">${COURSE.grade}: <b>${COURSE.name}</b></p><p>Number Crystals recovered: <b style="color:var(--gold)">${ms.crystals} / 6</b></p>
    ${CHAPTERS.map((ch, ci) => {
      const locked = ci > ms.chapter, done = ci < ms.chapter;
      return `<div class="chapter ${locked ? 'locked' : ''}"><div class="ch"><span class="gem" style="background:${done ? ch.color : '#3a4670'}"></span>Chapter ${ci + 1}: ${ch.name}${done ? ' ✔' : ''}</div>
      <div class="row" style="justify-content:space-between;margin:2px 0 6px"><span style="font-size:14px;color:var(--dim)">Topics: ${ch.topics.map(t => TOPIC[t].name).join(', ')}${ch.review ? ' + review of everything' : ''}</span><button class="chprac" data-practicech="${ci}">Practice this chapter</button></div>
      ${locked ? '<p>The story reaches this chapter later, but you can practice its topics any time.</p>' : ch.missions.map((m, mi) => {
        const d = done || mi < ms.index, now = !done && mi === ms.index;
        return `<div class="mrow ${d ? 'done' : ''} ${now ? 'now' : ''}"><span class="ck">${d ? '✔' : mi + 1}</span><div><div class="mt">${m.title}</div>${now ? `<div class="md">${m.text}</div>` : ''}</div></div>`;
      }).join('')}</div>`;
    }).join('')}`;
  }

  codexHTML() {
    const crs = COURSE_BY_ID[this.codexCourse] || COURSE, list = crs.mod.topics;
    const t = list.find(x => x.id === this.codexTopic) || list[0], L = t.lesson;
    const st = this.game.state.topicStats[t.id] || { a: 0, c: 0 };
    return `${this.closeBtn()}<h2>Math Codex</h2><p>Every lesson Professor Hoot has written, for every level. Practice any topic for bonus XP. Browsing another level here doesn't change your story.</p>
    <div class="lvlchips">${COURSES.map(c => `<button data-codexcourse="${c.id}" class="${c.id === crs.id ? 'on' : ''}" title="${c.name}" style="--cc:${c.color}">${c.id === 'k' ? 'K' : c.grade.replace('Grade ', '')}${c.id === COURSE.id ? ' ★' : ''}</button>`).join('')}<span class="lvlname">${crs.grade}: <b>${crs.name}</b></span></div>
    <div class="codex"><div class="toplist">${list.map(x => `<button data-topic="${x.id}" class="${x.id === t.id ? 'on' : ''}"><span class="dot" style="background:${x.color}"></span>${x.name}</button>`).join('')}</div>
    <div><div class="lesson"><h3>${L.title}</h3>${L.body}<h3 style="font-size:20px;color:#fff;margin-top:14px">Examples</h3>${L.examples.map(([e, a]) => `<div class="example"><span class="ex">${e}</span><span class="ans">${a}</span></div>`).join('')}</div>
    <div class="row" style="margin-top:12px"><button class="go" data-practice="${t.id}">Practice 3 problems (+XP)</button><span style="color:var(--dim)">You: ${st.c} correct of ${st.a}</span></div></div></div>`;
  }

  settingsHTML() {
    const st = this.game.settings;
    const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button data-set="${key}" data-val="${v}" class="${st[key] === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    return `${this.closeBtn('Done')}<h2>Settings</h2>
    <div class="setgrid" style="margin-top:12px">
      <label for="sSens">Mouse sensitivity</label><input type="range" id="sSens" data-range="sens" min="0.2" max="3" step="0.05" value="${st.sens}">
      <label for="sFov">Field of view</label><input type="range" id="sFov" data-range="fov" min="60" max="100" step="1" value="${st.fov}">
      <label for="sSfx">Sound effects</label><input type="range" id="sSfx" data-range="sfx" min="0" max="1" step="0.05" value="${st.sfx}">
      <label for="sMusic">Music</label><input type="range" id="sMusic" data-range="music" min="0" max="1" step="0.05" value="${st.music}">
      <label>Auto-jump</label>${seg('autojump', [[true, 'On'], [false, 'Off']])}
      <label>Glitchlings</label>${seg('mobs', [['normal', 'Normal'], ['friendly', 'Friendly (no damage)'], ['off', 'Off']])}
      <label>Hunger</label>${seg('hunger', [['normal', 'Normal'], ['gentle', 'Gentle (slower, no starving)'], ['off', 'Off']])}
      <label>Difficulty</label>${seg('difficulty', [[-1, 'Easier'], [0, 'Normal'], [1, 'Challenge']])}
      ${this.game.state ? `<label>Math level</label><div class="row"><span><b>${COURSE.grade}</b>: ${COURSE.name}</span><button data-open="course">Change level</button></div>` : ''}
      <label>Math topics</label>${seg('topicMode', [['story', 'Follow the story'], ['custom', 'Choose my own']])}
    </div>
    ${st.topicMode === 'custom' ? `<h3>Pick topics</h3><div class="topicpick">${TOPICS.map(t => `<label><input type="checkbox" data-topicpick="${t.id}" ${st.topics.includes(t.id) ? 'checked' : ''}>${t.name}</label>`).join('')}</div><p style="font-size:14px;color:var(--dim)">Nothing ticked means every topic in this level.</p>` :
      '<p style="color:var(--dim);margin-top:12px">Puzzles use the current chapter\'s topics plus a little review of earlier chapters.</p>'}`;
  }

  parentHTML() {
    const s = this.game.state || this.game.peekSave;
    if (!s) return `${this.closeBtn()}<h2>Parent corner</h2><p>No adventure saved yet. Progress will show up here once a game has started.</p>${this.safetyHTML()}`;
    const tot = Object.values(s.topicStats).reduce((a, t) => ({ a: a.a + t.a, c: a.c + t.c }), { a: 0, c: 0 });
    const mins = Math.round((s.stats.playSeconds || 0) / 60);
    const crs = COURSE_BY_ID[s.course] || COURSE_BY_ID[DEFAULT_COURSE];
    const rows = crs.mod.topics.map(t => {
      const x = s.topicStats[t.id] || { a: 0, c: 0 }; const p = x.a ? Math.round(100 * x.c / x.a) : 0;
      return `<tr><td>${t.name}</td><td class="n">${x.c} / ${x.a}</td><td><div class="mini"><i style="width:${p}%;background:${p >= 80 ? 'var(--green)' : p >= 60 ? 'var(--gold)' : 'var(--red)'}"></i></div></td><td class="n">${x.a ? p + '%' : '–'}</td></tr>`;
    }).join('');
    const mis = (s.mistakes || []).slice().reverse().slice(0, 15).map(m => `<tr class="mistake"><td>${ALL_TOPICS[m.t]?.short || m.t}</td><td class="q">${m.q}</td><td>${esc(m.g)}</td><td>${m.a}</td></tr>`).join('');
    return `${this.closeBtn()}<h2>Parent corner</h2><p>${esc(s.name)}'s progress in <b>${crs.grade}: ${crs.name}</b>. The math level can be changed in Settings while playing.</p>
    <div class="bigstats"><div><b>${tot.a}</b>problems tried</div><div><b>${tot.a ? Math.round(100 * tot.c / tot.a) : 0}%</b>accuracy</div><div><b>${s.bestStreak}</b>best streak</div><div><b>${mins}</b>minutes played</div><div><b>${Math.min(s.missions.chapter + 1, 6)}</b>chapter</div></div>
    ${Object.keys(s.courseProgress || {}).length ? `<p style="font-size:14px;color:var(--dim)">Also started: ${Object.entries(s.courseProgress).map(([id, m]) => COURSE_BY_ID[id] ? `${COURSE_BY_ID[id].grade} (chapter ${Math.min(m.chapter + 1, 6)})` : '').filter(Boolean).join(', ')}</p>` : ''}
    <h3>By topic</h3><table><thead><tr><th>Topic</th><th class="n">Correct</th><th>Accuracy</th><th class="n">%</th></tr></thead><tbody>${rows}</tbody></table>
    <p style="font-size:14px;color:var(--dim)">Topics with lower accuracy come up a little more often. You can pick specific topics in Settings → Math topics.</p>
    <h3>Recent mistakes</h3>${mis ? `<table><thead><tr><th>Topic</th><th>Problem</th><th>Answered</th><th>Correct</th></tr></thead><tbody>${mis}</tbody></table>` : '<p>No mistakes yet!</p>'}
    ${this.safetyHTML()}`;
  }

  // Grade-level cards, used on the title screen and in Settings
  courseCards(current) {
    return COURSES.map(c => `<button class="coursecard${c.id === current ? ' on' : ''}" data-course="${c.id}" style="--cc:${c.color}"><span class="cg">${c.grade}</span><span class="cn">${c.name}</span><span class="cb">${c.blurb}</span></button>`).join('');
  }
  coursePicker(el, current) {
    this.pickedCourse = current;
    el.innerHTML = this.courseCards(current);
    el.onclick = e => { const b = e.target.closest('[data-course]'); if (!b) return; this.pickedCourse = b.dataset.course; el.querySelectorAll('.coursecard').forEach(x => x.classList.toggle('on', x === b)); sfx.click(); };
  }
  courseHTML() {
    const s = this.game.state;
    return `<button data-open="settings" style="float:right">Back</button><h2>Math level</h2><p>Pick the level that matches your school year. Each level has its own story and topics. Your pack, rank and world stay the same, and the quests you've done in each level are kept if you come back to it.</p>
    <div class="coursegrid">${this.courseCards(s.course)}</div>`;
  }

  shopHTML() {
    const s = this.game.state;
    const pets = PETS.map(p => {
      const own = s.pets.includes(p.k), active = s.activePet === p.k;
      return `<div class="shopitem"><canvas data-pet="${p.k}" width="96" height="96"></canvas><div class="nm">${p.name}</div><div class="ds">A loyal pet who follows you everywhere and cheers when you get answers right.</div>
      ${own ? `<button data-pet-toggle="${p.k}" class="${active ? 'gold' : ''}">${active ? 'Following you ✔' : 'Bring along'}</button>` : `<div class="price"><img src="${ICONS.shard}">${p.price}</div><button data-buy-pet="${p.k}" class="go" ${s.inv.shards >= p.price ? '' : 'disabled'}>Adopt</button>`}</div>`;
    }).join('');
    const items = SHOP.map(it => {
      const maxed = (it.k === 'heart' && this.game.player.maxHp >= 10) || (it.k === 'lamp' && s.inv.lamp >= 2);
      return `<div class="shopitem"><div class="nm">${it.name}</div><div class="ds">${it.desc}</div><div class="price"><img src="${ICONS.shard}">${it.price}</div><button data-buy="${it.k}" class="go" ${!maxed && s.inv.shards >= it.price ? '' : 'disabled'}>${maxed ? 'Maxed' : 'Buy'}</button></div>`;
    }).join('');
    return `${this.closeBtn()}<h2>Hoot's Shard Shop</h2><p>You have <b style="color:#e0c8ff">${s.inv.shards}</b> Glitch Shards. Earn more by zapping Glitchlings, finishing quests and opening vaults.</p>
    <h3>Pets</h3><div class="shopgrid">${pets}</div><h3>Upgrades & blocks</h3><div class="shopgrid">${items}</div>`;
  }
  drawPets() {
    $('panel').querySelectorAll('canvas[data-pet]').forEach(c => {
      const p = PETS.find(x => x.k === c.dataset.pet); const g = c.getContext('2d');
      const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x * 4, y * 4, w * 4, h * 4); };
      R(4, 12, 16, 9, p.body); R(13, 4, 10, 10, p.body); R(15, 8, 8, 6, p.accent); R(15, 6, 2, 2, '#111'); R(20, 6, 2, 2, '#111'); R(18, 10, 2, 1, p.beak || '#ff8fa3');
      if (p.ear) { R(13, 2, 2, 2, p.body); R(21, 2, 2, 2, p.body); }
      if (p.antenna) { R(18, 0, 1, 4, p.accent); }
      if (p.wings) { R(6, 8, 6, 2, p.accent); R(4, 6, 4, 2, p.accent); }
      R(5, 21, 3, 3, p.body); R(16, 21, 3, 3, p.body); R(1, 13, 3, 2, p.body);
    });
  }

  dialogHTML() {
    const d = this.arg;
    return `<div class="dialog"><img class="portrait" src="${this.owl}"><div><div class="speaker">${SAGE_NAME}</div><div class="speech">${d.text}</div>
      <div class="choices">${d.options.map((o, i) => `<button data-dlg="${i}" class="${o.cls || ''}">${o.label}</button>`).join('')}</div></div></div>`;
  }
  deadHTML() {
    return `<div style="text-align:center"><h2>You got scrambled!</h2><p>The Glitchlings knocked out all your hearts. Don't worry: you keep everything!</p><p>Tip: place torches so Glitchlings can't sneak up in the dark, and zap them before they reach you.</p>
    <button class="go big" data-act="respawn" style="margin-top:12px">Back to the Academy</button></div>`;
  }
  winHTML() {
    return `<div style="text-align:center"><h2>Cubeland is saved!</h2><p style="font-size:20px">All six Number Crystals glow on their pedestals. ${esc(this.game.state.name)}, you are a true <b style="color:var(--gold)">Math Hero</b>!</p>
    <p>Keep exploring, building and solving. Glitchlings still pop up for practice, and every topic is open in the Codex.</p><button class="go big" data-act="close" style="margin-top:12px">Keep playing</button></div>`;
  }

  // ---------------- avatar editor ----------------
  avatarHTML() {
    const s = this.game.state, a = s.avatar = fixAvatar(s.avatar), rank = rankOf(s.xp);
    const groups = AVATAR_OPTIONS.map(gp => `<div class="avgroup"><div class="avlabel">${gp.name}</div><div class="avopts">${gp.opts.map(o => {
      const lock = optionLock(o), locked = lock > rank, on = a[gp.key] === o[0];
      const inner = gp.color ? `<i style="background:${o[0]}"></i>` : esc(o[1]);
      return `<button class="${gp.color ? 'sw' : 'chip'}${on ? ' on' : ''}" data-av="${gp.key}" data-val="${o[0]}" ${locked ? `disabled title="Reach Math Rank ${lock} to unlock"` : `title="${esc(o[1])}"`}>${inner}${locked ? `<span class="lk">🔒${lock}</span>` : ''}</button>`;
    }).join('')}</div></div>`).join('');
    const first = this.arg && this.arg.first;
    return `<div class="avwrap"><div class="avleft"><div id="avPreview"></div><p class="avhint">Drag to spin. Press <b>V</b> in the game to see yourself.</p></div>
      <div class="avright"><h2>${first ? 'Create your explorer!' : 'My avatar'}</h2><p style="color:var(--dim)">Mix and match anything. Items with a 🔒 unlock as your Math Rank goes up.</p>
      ${groups}
      <div class="row" style="margin-top:14px"><button data-act="avRandom">🎲 Surprise me</button><span class="grow"></span><button class="go big" data-act="avDone">${first ? "Let's go! ➜" : 'Done'}</button></div></div></div>`;
  }
  mountPreview() {
    if (!this.preview) this.preview = new AvatarPreview();
    $('avPreview').appendChild(this.preview.canvas);
    this.preview.set(this.game.state.avatar);
  }
  avatarFrame(dt) { if (this.preview) this.preview.render(dt); }
  pickAvatar(key, val) {
    const s = this.game.state; s.avatar[key] = val; sfx.click();
    this.preview.set(s.avatar);
    $('panel').querySelectorAll(`[data-av="${key}"]`).forEach(b => b.classList.toggle('on', b.dataset.val === val));
  }
  saveAvatar() {
    if (!this.game.state) return;
    this.game.rebuildAvatar(); this.game.save();
    const cb = this.arg && this.arg.onDone; this.arg = null; if (cb) cb();
  }
  newsHTML() {
    return `<h2>What's new in MayCraft</h2>
    <div class="news">
      <div><b>🍎 Food bar.</b> Exploring makes you hungry. Hearts only heal when your food bar is full enough, so keep snacks handy! Right-click with food to eat, or press <b>F</b>.</div>
      <div><b>🫐 Finding food.</b> Pick berries from bushes, find apples when you break tree leaves, and dig grass for carrot seeds to plant. Hoot's shop sells snacks too.</div>
      <div><b>🚪 Doors, beds and ladders.</b> Craft them in your pack (E). Sleep in a bed to skip the night and wake up there next time.</div>
      <div><b>👫 Play together.</b> Friends in the same home can join your world with a room code. A grown-up turns this on in the Parent corner.</div>
      <div><b>👕 Your own avatar.</b> Pause and choose "My avatar" to dress up your explorer. Press <b>V</b> to see yourself.</div>
    </div>
    <p style="color:var(--dim);font-size:15px">Grown-ups: hunger can be made gentler or turned off in Settings. Playing together is off until you turn it on in the Parent corner, where you can also set a PIN.</p>
    <div class="row" style="margin-top:12px"><span class="grow"></span><button class="go big" data-open="avatar">Design my avatar ➜</button><button data-act="close">Later</button></div>`;
  }

  // ---------------- playing together ----------------
  safetyHTML() {
    const st = this.game.settings, mp = st.mp;
    const seg = (key, opts, dis) => `<div class="seg">${opts.map(([v, l]) => `<button data-mp="${key}" data-val="${v}" class="${mp[key] === v ? 'on' : ''}" ${dis === v ? 'disabled title="Set a PIN first"' : ''}>${l}</button>`).join('')}</div>`;
    return `<h3>Playing together &amp; safety</h3>
    <p style="color:var(--dim);font-size:15px">Friends can only join from computers on <b>this home's network</b>, never over the internet. There are no accounts and no typing to strangers: chat is a short list of friendly phrases.</p>
    <div class="setgrid" style="margin-top:10px">
      <label>Play together</label>${seg('enabled', [[false, 'Off'], [true, 'On (same home network)']])}
      <label>To let a friend in</label>${seg('approve', [['host', "The player says yes"], ['grownup', "A grown-up types the PIN"]], st.pin ? null : 'grownup')}
      <label>Quick chat</label>${seg('chat', [[true, 'Phrases only'], [false, 'Off']])}
      <label>Parent PIN</label><div class="row">${st.pin ? `<span style="color:var(--green)">PIN is set ✔</span><button data-act="pinClear">Remove PIN</button>` : '<span style="color:var(--dim)">No PIN</span>'}
        <input id="newPin" inputmode="numeric" maxlength="4" placeholder="4 digits" style="width:110px"><button data-act="pinSet">${st.pin ? 'Change' : 'Set PIN'}</button></div>
    </div>
    <p id="pinMsg" style="font-size:14px;color:var(--dim)">${st.pin ? 'The Parent corner now asks for the PIN.' : 'Set a PIN to lock the Parent corner and to approve friends yourself.'}</p>
    <h3>Updates</h3>
    ${this.game.store ? `<div class="setgrid"><label>This copy</label><div class="row"><span>Version ${esc(this.game.version || '?')}</span><span style="color:var(--dim)">Updates come from the Microsoft Store.</span></div></div>` : `<div class="setgrid">
      <label>New versions</label><div class="seg">${[['ask', 'Tell me when one is ready'], ['off', 'Never check (stay offline)']].map(([v, l]) => `<button data-upd="${v}" class="${(st.updates || 'ask') === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      <label>This copy</label><div class="row"><span>Version ${esc(this.game.version || '?')}</span><button data-act="updCheck">Check now</button><span id="updStatus" style="color:var(--dim)"></span></div>
    </div>`}`;
  }
  pinHTML() {
    return `${this.closeBtn()}<h2>Parent corner</h2><p>Enter the parent PIN.</p>
    <div class="row" style="margin-top:10px"><input id="pinIn" type="password" inputmode="numeric" maxlength="4" style="width:140px" autofocus><button class="go" data-act="pinCheck">Unlock</button></div><p id="pinMsg" class="warn" hidden>That PIN isn't right.</p>`;
  }
  mpHTML() {
    const g = this.game, n = g.net, st = g.settings.mp;
    const head = `${this.closeBtn()}<h2>Play together</h2>`;
    if (!n.available) return head + '<p>Playing together works in the installed game.</p>';
    if (!st.enabled && !n.active) return head + `<p>Playing together is turned off. Ask a grown-up to turn it on in the <b>Parent corner</b>.</p>`;
    const list = [...n.players.values()].map(p => `<div class="mprow"><span>🧑 ${esc(p.name)}</span>${n.role === 'host' ? `<button data-kick="${p.id}">Send home</button>` : ''}</div>`).join('');
    if (n.role === 'host') {
      return head + `<p>Friends in your home can join. On their computer, they choose <b>Join a friend</b> on the title screen and type:</p>
      <div class="roomcode">${n.code}</div>${n.ips && n.ips.length ? `<p style="font-size:14px;color:var(--dim)">If the code doesn't work, they can type this address instead: <b>${n.ips.map(esc).join('</b> or <b>')}</b></p>` : ''}
      ${this.pendingHTML()}
      <h3>Playing now (${n.count})</h3><div class="mprow"><span>⭐ ${esc(g.state.name)} (you)</span></div>${list}
      <p style="font-size:14px;color:var(--dim)">If Windows asks about MayCraft and networks, choose <b>Allow</b>. Everyone keeps their own pack, quests and math progress.</p>
      <div class="row" style="margin-top:10px"><button class="danger" data-act="mpStop">Stop playing together</button></div>`;
    }
    if (n.role === 'guest') {
      return head + `<p>You're visiting <b>${esc(n.hostName)}'s</b> world. Your own pack, quests and math progress are saved to your computer.</p>
      <h3>Playing now (${n.count})</h3><div class="mprow"><span>⭐ ${esc(g.state.name)} (you)</span></div>${list}
      <div class="row" style="margin-top:10px"><button class="danger" data-act="mpLeave">Leave and go home</button></div>`;
    }
    return head + `<p>Let friends on the same Wi-Fi join <b>your</b> world. You'll see a room code to tell them, and you decide who comes in.</p>
    <div class="row" style="margin-top:12px"><button class="go big" data-act="mpHost">Host my world</button></div>
    <p style="font-size:15px;color:var(--dim);margin-top:14px">Want to visit a friend's world instead? Save and quit to the title screen, then choose <b>Join a friend</b>.</p><p id="mpStatus"></p>`;
  }
  pendingHTML() {
    const n = this.game.net; if (!n.pending.length) return '';
    const pin = this.game.settings.mp.approve === 'grownup' && this.game.settings.pin;
    return `<h3>Wants to join</h3>${n.pending.map(p => `<div class="mprow ask"><span>👋 <b>${esc(p.name)}</b></span><span class="grow"></span>
      ${pin ? `<input class="askPin" data-for="${p.id}" type="password" inputmode="numeric" maxlength="4" placeholder="Parent PIN" style="width:120px">` : ''}
      <button class="go" data-allow="${p.id}">Let them in</button><button data-deny="${p.id}">Not now</button></div>`).join('')}<p id="askMsg" class="warn" hidden>That PIN isn't right.</p>`;
  }
  askHTML() { return `<h2>Someone wants to play!</h2>${this.pendingHTML() || '<p>They left already.</p>'}<div class="row" style="margin-top:10px"><span class="grow"></span><button data-act="close">Decide later</button></div>`; }
  joinRequest() {
    const n = this.game.net; if (!n.pending.length) return;
    if (this.panel === 'mp' || this.panel === 'mpask') return this.render();
    if (this.isOpen || this.game.quiz.open || (this.askSnooze && performance.now() < this.askSnooze)) { if (!this.askToasted) { this.askToasted = true; this.toast(`<b>${esc(n.pending[0].name)}</b> wants to join! Press Esc → Play together`, 'info'); } return; }
    this.askToasted = false; this.open('mpask');
  }
  refreshMp() { if (this.panel === 'mp' || this.panel === 'mpask') { if (this.panel === 'mpask' && !this.game.net.pending.length) return this.close(); this.render(); } }
  joinHTML() {
    const g = this.game;
    if (!g.peekSave) return `${this.closeBtn('Back')}<h2>Join a friend</h2><p>Start your own adventure first, so you have an explorer to bring along!</p>`;
    return `${this.closeBtn('Back')}<h2>Join a friend</h2><p>Ask your friend to open the menu in their game, choose <b>Play together → Host my world</b>, and tell you the room code. You'll bring <b>${esc(g.peekSave.name)}</b> with your pack and progress.</p>
    <div class="row" style="margin-top:14px"><input id="roomIn" maxlength="15" placeholder="Room code" style="width:230px;font-size:26px;text-align:center;letter-spacing:4px"><button class="go big" data-act="mpJoin">Join</button></div>
    <p id="mpStatus" style="min-height:26px"></p>`;
  }
  mpStatus(msg, bad) { const el = document.getElementById('mpStatus'); if (el) { el.textContent = msg; el.className = bad ? 'warn' : ''; } const b = $('panel').querySelector('[data-act="mpJoin"]'); if (b) b.disabled = !bad; }
  chatHTML() { return `${this.closeBtn()}<h2>Quick chat</h2><p style="color:var(--dim)">Pick something to say to everyone.</p><div class="chatgrid">${PHRASES.map((p, i) => `<button data-chat="${i}">${p}</button>`).join('')}</div>`; }

  // ---------------- events ----------------
  onPanelClick(e) {
    const t = e.target.closest('button,[data-item],[data-hs]'); if (!t) return;
    const g = this.game, s = g.state, d = t.dataset;
    if (d.act === 'close') { sfx.click(); return this.close(); }
    if (d.act === 'quit') return g.quitToTitle();
    if (d.act === 'fullscreen') return window.api?.fullscreen();
    if (d.act === 'respawn') { this.close(); return g.respawn(); }
    if (d.open) { this.panel = d.open; sfx.click(); return this.render(); }
    if (d.hs !== undefined) { s.sel = +d.hs; sfx.click(); return this.render(); }
    if (d.eat) { g.eat(d.eat); return this.render(); }
    if (d.mp) {
      let v = d.val; if (v === 'true') v = true; else if (v === 'false') v = false;
      g.settings.mp[d.mp] = v; g.applySettings(); sfx.click(); return this.render();
    }
    if (d.act === 'pinSet') {
      const v = ($('newPin').value || '').trim();
      if (!/^\d{4}$/.test(v)) { $('pinMsg').textContent = 'The PIN needs to be exactly 4 digits.'; return; }
      hashPin(v).then(h => { g.settings.pin = h; g.applySettings(); this.pinOk = true; sfx.coin(); this.render(); }); return;
    }
    if (d.upd) { g.settings.updates = d.upd; g.applySettings(); sfx.click(); return this.render(); }
    if (d.act === 'updCheck') {
      const st = $('updStatus'); st.textContent = 'Checking…'; t.disabled = true;
      g.checkUpdate(true).then(r => {
        t.disabled = false;
        if (!r) st.textContent = 'Updates work in the installed game.';
        else if (r.offline) st.textContent = "Couldn't reach the MayCraft website.";
        else if (!r.available) st.textContent = "You're up to date!";
        else if (r.reinstall) st.textContent = `Version ${r.version} needs a fresh download from the MayCraft website.`;
        else { st.innerHTML = `Version ${esc(r.version)} is ready. <button data-act="updNow" class="go">Update now</button>`; }
      }); return;
    }
    if (d.act === 'updNow') { t.disabled = true; $('updStatus').textContent = 'Downloading…'; window.api?.update?.onProgress(p => { const s = $('updStatus'); if (s) s.textContent = `Downloading… ${Math.round(p * 100)}%`; });
      g.installUpdate().then(r => { if (r && !r.ok) $('updStatus').textContent = "Couldn't update: " + r.error; }); return; }
    if (d.act === 'pinClear') { g.settings.pin = null; g.settings.mp.approve = 'host'; g.applySettings(); return this.render(); }
    if (d.act === 'pinCheck') {
      hashPin(($('pinIn').value || '').trim()).then(h => {
        if (h === g.settings.pin) { this.pinOk = true; this.panel = this.pinFor; sfx.click(); this.render(); }
        else { $('pinMsg').hidden = false; sfx.wrong(); }
      }); return;
    }
    if (d.act === 'mpHost') {
      t.disabled = true;
      g.net.host().then(r => { if (!r.ok) { $('mpStatus').textContent = r.error; $('mpStatus').className = 'warn'; t.disabled = false; } else { sfx.quest(); this.render(); } }); return;
    }
    if (d.act === 'mpStop') { g.net.stop().then(() => { this.toast('Stopped playing together', 'info'); this.render(); }); return; }
    if (d.act === 'mpLeave') { this.close(); return g.leaveFriend(); }
    if (d.act === 'mpJoin') {
      const code = ($('roomIn').value || '').trim();
      if (!/^\d{4}$/.test(code) && !/^\d{1,3}(\.\d{1,3}){3}$/.test(code)) return this.mpStatus('Type the 4-number room code (or the address shown on the host\'s screen).', true);
      t.disabled = true; return g.joinGame(code);
    }
    if (d.kick !== undefined) { g.net.kick(+d.kick); return; }
    if (d.deny !== undefined) { g.net.deny(+d.deny); return this.refreshMp(); }
    if (d.allow !== undefined) {
      const id = +d.allow;
      if (g.settings.mp.approve === 'grownup' && g.settings.pin) {
        const inp = $('panel').querySelector(`.askPin[data-for="${id}"]`);
        hashPin((inp && inp.value || '').trim()).then(h => { if (h === g.settings.pin) { g.net.approve(id); this.refreshMp(); } else { $('askMsg').hidden = false; sfx.wrong(); } });
        return;
      }
      g.net.approve(id); return this.refreshMp();
    }
    if (d.chat !== undefined) { g.net.chat(+d.chat); return this.close(); }
    if (d.av) { return this.pickAvatar(d.av, d.val); }
    if (d.act === 'avRandom') { const s2 = this.game.state; s2.avatar = randomAvatar(rankOf(s2.xp)); sfx.click(); return this.render(); }
    if (d.act === 'avDone') { sfx.click(); return this.close(); }
    if (d.item !== undefined) { const id = isNaN(+d.item) ? d.item : +d.item; const j = s.hotbar.indexOf(id); if (j >= 0 && j !== s.sel) s.hotbar[j] = s.hotbar[s.sel]; s.hotbar[s.sel] = id; sfx.click(); this.hud(); return this.render(); }
    if (d.craft) { g.craft(d.craft); return this.render(); }
    if (d.topic) { this.codexTopic = d.topic; sfx.click(); return this.render(); }
    if (d.codexcourse) { this.codexCourse = d.codexcourse; this.codexTopic = null; sfx.click(); return this.render(); }
    if (d.practicech !== undefined) { const ch = CHAPTERS[+d.practicech]; this.close(); return g.practiceTopics(ch.topics, ch.name); }
    if (d.course && this.panel === 'course') { this.close(); this.game.switchCourse(d.course); return; }
    if (d.practice) { this.close(); return g.practice(d.practice); }
    if (d.set) {
      let v = d.val; if (v === 'true') v = true; else if (v === 'false') v = false; else if (!isNaN(+v)) v = +v;
      g.settings[d.set] = v; g.applySettings(); sfx.click(); return this.render();
    }
    if (d.buyPet) { g.buyPet(d.buyPet); return this.render(); }
    if (d.petToggle) { g.setPet(s.activePet === d.petToggle ? null : d.petToggle); return this.render(); }
    if (d.buy) { g.buy(d.buy); return this.render(); }
    if (d.dlg !== undefined) { const o = this.arg.options[+d.dlg]; sfx.click(); o.fn(); }
  }
  onPanelInput(e) {
    const t = e.target, g = this.game;
    if (t.dataset.range) { g.settings[t.dataset.range] = +t.value; g.applySettings(); }
    if (t.dataset.topicpick) {
      const id = t.dataset.topicpick, list = g.settings.topics;
      if (t.checked) { if (!list.includes(id)) list.push(id); }
      else if (list.length > 1) g.settings.topics = list.filter(x => x !== id); else t.checked = true;
      g.applySettings();
    }
  }
}
