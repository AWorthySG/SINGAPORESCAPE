import { CARE_ACTIONS, CARE_MATCH_BONUS, CARE_TICKS, FAMILY_CHAPTERS, parentingMilestone } from '../data/parenting.js';
import { TICK_MS } from '../config.js';
import { xpText } from './skillset.js';
import { unlockFxAt } from './skillunlocks.js';

const actions = new Map(CARE_ACTIONS.map((action) => [action.id, action]));
const count = (n) => Number.isSafeInteger(n) && n >= 0 ? n : 0;
const focusNames = { combat: 'Combat', gathering: 'Gathering', making: 'Production' };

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
  get chapter() { return FAMILY_CHAPTERS[this.journal.length] ?? null; }
  get goal() { return this.chapter ? 2 + Math.floor(this.journal.length / 2) : 0; }
  get decisionDue() {
    return !!this.chapter && !this.choice && this.game.skills.level('parenting') >= this.chapter.level;
  }

  // Only an explicit confirmation from the family panel can pay. Reject
  // delayed second taps, a stale chapter and a bag that no longer has enough.
  choose(chapterId, optionId) {
    const { inventory, player, bus } = this.game;
    if (!player.alive || !this.decisionDue || this.chapter.id !== chapterId) return false;
    const option = this.chapter.options.find(o => o.id === optionId);
    if (!option || !inventory || inventory.count('coins') < option.cost) return false;
    this.choice = option;
    this.progress = 0;
    this.spent += option.cost;
    // Inventory removal emits synchronously. A save or another confirmation
    // from that event must see the plan as already paid for.
    inventory.remove('coins', option.cost);
    this.game.msg(`${option.name} · Spent ${xpText(option.cost)} coins. ${actions.get(option.care).name} ×${this.goal} with baby to earn +1% ${focusNames[option.focus]} XP.`, 'level');
    bus.emit('parenting', { chapter: chapterId, choice: optionId });
    return true;
  }

  _finishPlan(option) {
    this.journal.push({ chapter: this.chapter, option });
    this.bonuses[option.focus]++;
    this.choice = null;
    this.progress = 0;
  }

  baseXp(id, requested = this.need) {
    if (!actions.has(id)) return 0;
    const bonus = unlockFxAt('parenting', this.game.skills.level('parenting'))[id] || 0;
    // The routine stays available while saving up. Full XP resumes as
    // soon as a family plan is chosen, including for automatic requests.
    return this.milestone.xp * (1 + bonus) * (id === requested ? 1 + CARE_MATCH_BONUS : 1) * (this.decisionDue ? .25 : 1);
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
    const finished = this.choice?.care === id && ++this.progress >= this.goal ? this.choice : null;
    if (finished) this._finishPlan(finished);
    const xp = this.game.skills.addXp('parenting', base);
    if (!auto) this.game.msg(`${action.response}${xp > 0 ? ' +' + xpText(xp) + ' Parenting XP.' : ''}`);
    const after = this.milestone;
    if (after !== before) this.game.msg(`${after.name}! ${after.detail}`, 'level');
    if (finished) this.game.msg(`${finished.memory} Permanent +1% ${focusNames[finished.focus]} XP.`, 'level');
    if (this.decisionDue && this._announced !== this.chapter.id) {
      this._announced = this.chapter.id;
      this.game.msg(`${this.chapter.title} · Make a family decision in Skills → Parenting. Care earns 25% XP until you choose.`, 'level');
    }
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
    const completed = this.journal.map(({ chapter, option }) => ({ chapter: chapter.id, option: option.id }));
    const active = this.choice ? { chapter: this.chapter.id, option: this.choice.id, progress: this.progress } : null;
    return { visible, auto, index, last, lastMatched, cooldown, counts: { ...counts }, completed, active };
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
    this.journal = [];
    this.bonuses = { combat: 0, gathering: 0, making: 0 };
    this.game.skills.familyBonuses = this.bonuses;
    this.choice = null;
    this.progress = this.spent = 0;
    this._announced = null;
    // Rebuild the effects from valid, sequential memories only. Never
    // replay a payment, XP award or notification when loading a save.
    const readChoice = record => this.decisionDue && record?.chapter === this.chapter.id
      ? this.chapter.options.find(o => o.id === record.option) : null;
    if (Array.isArray(data?.completed)) for (const record of data.completed) {
      const option = readChoice(record);
      if (!option) break;
      this.spent += option.cost;
      this._finishPlan(option);
    }
    const active = readChoice(data?.active);
    if (active) {
      this.choice = active;
      this.progress = Math.min(this.goal - 1, count(data.active.progress));
      this.spent += active.cost;
    }
  }
}
