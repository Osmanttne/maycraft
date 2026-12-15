// Mission progress tracking
import { CHAPTERS, rankOf } from './content.js';
import { B } from './blocks.js';
import { sfx } from './audio.js';

const CLAY = [B.CLAY_RED, B.CLAY_BLUE, B.CLAY_YELLOW, B.CLAY_GREEN, B.CLAY_PURPLE, B.CLAY_WHITE];
const TOOL_TIER = { pick1: 1, pick2: 2, pick3: 3 };

export class Missions {
  constructor(game) { this.game = game; }
  get st() { return this.game.state.missions; }
  chapter() { return CHAPTERS[this.st.chapter] || null; }
  current() { const ch = this.chapter(); return ch ? ch.missions[this.st.index] || null : null; }
  progress() {
    const m = this.current(), g = this.game; if (!m) return [1, 1];
    switch (m.type) {
      case 'depth': return [g.player.pos.y <= m.y || this.st.count ? 1 : 0, 1];
      case 'rank': return [rankOf(g.state.xp), m.n];
      case 'streak': return [g.state.streak, m.count];
      default: return [this.st.count, m.count || 1];
    }
  }
  event(type, data = {}) {
    const m = this.current(); if (!m) return;
    let inc = 0;
    switch (m.type) {
      case 'mine': inc = type === 'mine' && data.block === m.block; break;
      case 'craft': inc = type === 'craft' && data.k === m.item; break;
      case 'place': inc = type === 'place' && (!m.block || m.block === data.block || (m.block === 'clay' && CLAY.includes(data.block))); break;
      case 'ore': inc = type === 'ore' && (!m.key || m.key === data.key); break;
      case 'lesson': inc = type === 'lesson' && data.topic === m.topic; break;
      case 'correct': case 'defeat': case 'vault': case 'talk': case 'boss': inc = type === m.type; break;
    }
    if (inc) { this.st.count++; this.game.ui.mission(); }
    this.check();
  }
  check() {
    const m = this.current(); if (!m) return;
    if (m.type === 'craft' && ((TOOL_TIER[m.item] && this.game.state.inv.pick >= TOOL_TIER[m.item]) || (m.item === 'boots' && this.game.state.inv.boots))) this.st.count = 1;
    if (m.type === 'depth' && this.game.player.pos.y <= m.y) this.st.count = 1;
    const [c, t] = this.progress();
    if (c >= t) this.complete();
  }
  complete() {
    const g = this.game, m = this.current(), ch = this.chapter();
    const r = m.reward || {};
    if (r.xp) g.addXp(r.xp);
    if (r.shards) g.state.inv.shards += r.shards;
    if (r.items) for (const [id, n] of Object.entries(r.items)) g.addBlock(+id, n);
    const bits = [r.xp ? `+${r.xp} XP` : '', r.shards ? `+${r.shards} shards` : ''].filter(Boolean).join(' · ');
    this.st.index++; this.st.count = 0;
    if (this.st.index >= ch.missions.length) {
      this.st.chapter++; this.st.index = 0; this.st.crystals = Math.min(6, this.st.crystals + 1);
      g.onChapterComplete(this.st.chapter - 1);
    } else {
      sfx.quest();
      g.ui.banner('Quest complete!', m.title, bits);
      g.confetti();
    }
    g.ui.hud();
    g.save();
    setTimeout(() => this.check(), 50); // the next mission might already be done
  }
}
