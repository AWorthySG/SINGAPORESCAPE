import { CARE_ACTIONS, CARE_MATCH_BONUS, CARE_TICKS, parentingMilestone } from '../data/parenting.js';
import { TICK_MS } from '../config.js';
import { xpText } from './skillset.js';
import { unlockFxAt } from './skillunlocks.js';

const actions = new Map(CARE_ACTIONS.map((action) => [action.id, action]));
const count = (n) => Number.isSafeInteger(n) && n >= 0 ? n : 0;

// The baby follows independently of the active pet. A request is a suggestion
// with no deadline. Only successful care advances the routine or awards XP.
export class Parenting {
  constructor(game) {
    this.game = game;
    this.load();
  }

  get need() { return CARE_ACTIONS[this.index].id; }
  get milestone() { return parentingMilestone(this.game.skills.level('parenting')); }
  get total() { return Object.values(this.counts).reduce((sum, n) => sum + n, 0); }

  baseXp(id, requested = this.need) {
    if (!actions.has(id)) return 0;
    const bonus = unlockFxAt('parenting', this.game.skills.level('parenting'))[id] || 0;
    return this.milestone.xp * (1 + bonus) * (id === requested ? 1 + CARE_MATCH_BONUS : 1);
  }

  xpFor(id) { return this.game.skills.xpAtLevel('parenting', this.baseXp(id)); }

  // Auto-care matches every request. Average a full rotation because each
  // activity can have a different unlock bonus, even at the same level.
  autoXpPerMinute() {
    const cycle = CARE_ACTIONS.reduce((sum, { id }) => sum + this.baseXp(id, id), 0);
    return this.game.skills.xpAtLevel('parenting', cycle) * 60000 / (CARE_ACTIONS.length * CARE_TICKS * TICK_MS);
  }

  care(id, auto = false) {
    const action = actions.get(id);
    if (!action || this.cooldown > 0 || !this.game.player.alive) return false;
    const before = this.milestone;
    const matched = this.need === id, base = this.baseXp(id);
    // Install the cooldown before the XP event so a listener cannot award
    // a second action or capture a save with the same request still ready.
    this.cooldown = CARE_TICKS;
    this.counts[id]++;
    this.last = id;
    this.lastMatched = matched;
    if (matched) this.index = (this.index + 1) % CARE_ACTIONS.length;
    const xp = this.game.skills.addXp('parenting', base);
    if (!auto) this.game.msg(`${action.response}${xp > 0 ? ' +' + xpText(xp) + ' Parenting XP.' : ''}`);
    const after = this.milestone;
    if (after !== before) this.game.msg(`${after.name}! ${after.detail}`, 'level');
    this.game.bus.emit('parenting', { id, matched, xp, auto });
    return true;
  }

  setVisible(on) {
    this.visible = !!on;
    this.game.bus.emit('parenting');
    return true;
  }

  setAuto(on) {
    this.auto = !!on;
    if (!this.auto || !this.care(this.need, true)) this.game.bus.emit('parenting');
    return true;
  }

  // Never replace a walk, gathering task, or fight. Time away doesn't cause
  // missed requests, remove XP, or queue a backlog of automatic actions.
  tick() {
    if (!this.game.player.alive) return;
    if (this.cooldown > 0 && --this.cooldown === 0 && !this.auto) this.game.bus.emit('parenting');
    if (this.auto && !this.cooldown) this.care(this.need, true);
  }

  serialize() {
    const { visible, auto, index, last, lastMatched, cooldown, counts } = this;
    return { visible, auto, index, last, lastMatched, cooldown, counts: { ...counts } };
  }

  load(data) {
    this.visible = data?.visible !== false;
    this.auto = data?.auto === true;
    const index = count(data?.index);
    this.index = index < CARE_ACTIONS.length ? index : 0;
    this.last = actions.has(data?.last) ? data.last : null;
    this.lastMatched = !!this.last && data?.lastMatched === true;
    this.cooldown = Math.min(CARE_TICKS, count(data?.cooldown));
    this.counts = Object.fromEntries(CARE_ACTIONS.map(({ id }) => [id, count(data?.counts?.[id])]));
  }
}
