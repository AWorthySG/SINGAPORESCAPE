import { SKILL_IDS, SKILL_BY_ID, startLevel } from '../data/skills.js';
import { skillLevelForXp, skillXpForLevel, maxLevelFor, maxXpFor, pastCapXpMult,
  legacyEquivalentXp, legacyLevelForXp, migrateSkillXp, SKILL_XP_REVISION } from '../data/xp.js';
import { XP_RATE, LIFE_TRAINING_MULT, LIFE_XP_BOOST, RESOURCE_XP_MULT } from '../config.js';

// Only opt in at the action that actually gathers or processes resources.
// Shared guide rows also cover non-resource activities like Prayer and Agility.
export function resourceXpMult(id) {
  const group = SKILL_BY_ID[id]?.group;
  return group === 'gathering' || group === 'making' ? RESOURCE_XP_MULT : 1;
}

/** An XP amount as a chat line prints it: whole, with thousands commas. */
export const xpText = (n) => Math.round(n).toLocaleString('en-GB');

// Tracks XP per skill and derives levels. Emits 'xp' and 'levelup' on the bus.
export class Skills {
  constructor(bus, agilityOnly = () => false) {
    this.bus = bus;
    this.agilityOnly = agilityOnly;
    this.xp = {};
    for (const id of SKILL_IDS) this.xp[id] = skillXpForLevel(this, id, startLevel(id));
    // The last level worked out for each skill, with the XP it was for: levels
    // are asked for thousands of times a tick (every monster nearby checks your
    // fight level), and XP only moves now and then. Keyed on the XP itself, so
    // XP set straight into `xp` is never missed.
    this._lvl = {};
  }

  /** Level for `xp` against a skill's cap, remembered under `key` until the XP changes. */
  _levelOf(key, xp) {
    const c = this._lvl[key];
    if (c !== undefined && c.xp === xp) return c.lvl;
    const lvl = skillLevelForXp(this, key, xp);
    this._lvl[key] = { xp, lvl };
    return lvl;
  }

  // Melee is one skill: Strength mirrors Attack (shown as "Melee"), so every
  // Strength requirement, perk and formula reads the Melee level.
  level(id) { const k = id === 'strength' ? 'attack' : id; return this._levelOf(k, this.xp[k] ?? 0); }

  /** Life skills (everything outside the Combat group) earn more past 99, at the
   *  rate each level's cost grows, so a level past 99 takes about as long as
   *  98->99 did. Combat skills, Prayer and Slayer keep their combat pace.
   *  Agility courses apply their own level scaling before the shared
   *  increase. Dance attacks and dodges keep their original combat XP. */
  lifeXpMult(id, source) {
    if (SKILL_BY_ID[id]?.group === 'combat') return 1;
    if (id === 'agility') {
      if (source === 'combat' || (source !== 'course' && this.agilityOnly())) return 1;
      return LIFE_TRAINING_MULT;
    }
    return pastCapXpMult(this.level(id)) * LIFE_XP_BOOST;
  }

  // Share the exact family and quiz eligibility rules with the Skills tab.
  // Dancers gain combat XP in Agility, but their obstacle courses still
  // qualify for a quiz. Both returned numbers are percentages.
  trainingBonuses(id, source) {
    const group = id === 'agility' && this.agilityOnly() ? 'combat' : SKILL_BY_ID[id]?.group;
    const family = this.familyBonuses?.[group] || 0;
    const quiz = source === 'combat' || (group === 'combat' && source !== 'course') ? 0 : this.activityBonus?.(id) || 0;
    return { family, quiz };
  }

  /** What `amount` of XP, as the game's data lists it, is worth in `id` at your
   *  level: times the XP rate and the life-skill boost (lifeXpMult). addXp adds
   *  this times the bonus of the moment (timeMult). A text that shows a reward
   *  before it is earned uses this (the passing bonuses come on top, as in the
   *  skill guide); one that reports a gain prints what addXp returns. Either
   *  way the number can't drift from the XP really added. */
  xpAtLevel(id, amount, source) {
    if (id === 'strength') id = 'attack';
    if (!(id in this.xp)) return 0;   // as addXp: no such skill, nothing gained
    // Reward production in the same place for a single item, a batch and
    // its preview. Quest rewards and lamps have their own XP sources.
    const mult = source === 'resource' ? resourceXpMult(id) * (this.classProductionXpRate?.(id) ?? 1) : 1;
    const { family, quiz } = this.trainingBonuses(id, source);
    return amount * XP_RATE * this.lifeXpMult(id, source) * mult * (1 + family / 100) * (1 + quiz / 100);
  }

  /** Add experience; fires events; returns the XP really added (after the
   *  rates, and only what fits under the cap), for a line that names the gain.
   *  (The 'xp' event keeps the whole amount: pets roll on it, at the cap too.) */
  addXp(id, amount, source) {
    if (id === 'strength') id = 'attack';
    if (!(id in this.xp) || amount <= 0) return 0;
    const before = this.level(id);
    // Golden hours (skillhours.js): the game sets timeMult, so each life skill
    // earns more at its own time of day. Absent (tests, headless helpers), it's 1.
    // Only a real gain asks for it: asking counts as earning XP this tick, which
    // spends rested time (playbalance.js xpMult).
    amount = this.xpAtLevel(id, amount, source) * (this.timeMult ? this.timeMult(id) : 1);
    const x0 = this.xp[id];
    this.xp[id] = Math.min(maxXpFor(id, this), x0 + amount);
    if (id === 'attack' && 'strength' in this.xp) this.xp.strength = this.xp.attack;
    const after = this.level(id);
    const h = this._held;
    if (h) { const e = h[id] || (h[id] = { amount: 0, count: 0 }); e.amount += amount; e.count++; }   // told once at release()
    else this.bus.emit('xp', { skill: id, amount, total: this.xp[id] });
    if (after > before) {
      for (let lvl = before + 1; lvl <= after; lvl++) {
        this.bus.emit('levelup', { skill: id, level: lvl });
      }
    }
    return Math.max(0, this.xp[id] - x0);
  }

  /** An instant batch holds the 'xp' event: thousands of gains in one tick would
   *  each redraw the XP drop, burst particles and roll a pet. release() tells one
   *  gain per skill, the summed amount with `count` (how many gains it was).
   *  Level-ups still fire as each level comes. Returns whether this call took the hold. */
  hold() { if (this._held) return false; this._held = {}; return true; }
  release() {
    const h = this._held;
    this._held = null;
    for (const [skill, e] of Object.entries(h || {})) this.bus.emit('xp', { skill, amount: e.amount, total: this.xp[skill], count: e.count });
  }

  get attack() { return this.level('attack'); }
  get strength() { return this.level('strength'); }
  get defence() { return this.level('defence'); }
  get hitpoints() { return this.level('hitpoints'); }
  get prayer() { return this.level('prayer'); }
  get agility() { return this.level('agility'); }
  get ranged() { return this.level('ranged'); }
  get magic() { return this.level('magic'); }
  get slayer() { return this.level('slayer'); }

  /** Use Agility for the Dancer. Other classes retain their existing
   *  overall combat rating and attribute point progression. */
  agilityForCombatRating() {
    if (this.agilityOnly()) return this.agility;
    const { agility, ranged } = this.xp, cached = this._lvl.legacyDance;
    if (cached && cached.agility === agility && cached.ranged === ranged) return cached.lvl;
    const combined = legacyEquivalentXp(agility, 'agility') + legacyEquivalentXp(ranged, 'ranged');
    const lvl = legacyLevelForXp(combined, maxLevelFor('ranged'));
    this._lvl.legacyDance = { agility, ranged, lvl };
    return lvl;
  }

  /** Combat level: the RuneScape formula up to 100, then it climbs much more
   *  slowly (100 + 6 x the square root of the rest), so bosses that scale with
   *  it (see Game._scaleBoss) don't run away from you as your skills soar.
   *  E.g. a raw 1000 is combat 280, a raw 13000 (level ~9999 everything) 781. */
  /** Your combat level, unsquashed (it used to be shown squashed past 100,
   *  which made it look far below the monsters of your real level). */
  combatLevel() { return this.rawCombatLevel(); }

  /** The old squashed combat level (past 100: 100 + 6 x sqrt(the rest)). Kept
   *  only where balance was tuned on it: how far bosses scale up to meet you,
   *  and what a mercenary costs and how strong it is. */
  squashedCombatLevel() {
    const raw = this.rawCombatLevel();
    return raw <= 100 ? raw : Math.floor(100 + 6 * Math.sqrt(raw - 100));
  }

  rawCombatLevel() {
    const base = 0.25 * (this.defence + this.hitpoints + Math.floor(this.prayer / 2));
    const melee = 0.325 * (this.attack * 2);   // Melee counts for the old Attack + Strength, so levels don't drop
    const range = 0.325 * Math.floor(this.ranged * 1.5);
    const mage = 0.325 * Math.floor(this.magic * 1.5);
    const dance = 0.325 * Math.floor(this.agilityForCombatRating() * 1.5);
    return Math.floor(base + Math.max(melee, range, mage, dance));
  }

  totalLevel() {
    return SKILL_IDS.reduce((sum, id) => sum + (id === 'strength' ? 0 : this.level(id)), 0);
  }

  totalXp() {
    return SKILL_IDS.reduce((sum, id) => sum + (id === 'strength' ? 0 : this.xp[id] || 0), 0);
  }

  serialize() { return { ...this.xp }; }

  loadSave(save) { this.load(save?.skills, save?.skillXpRevision ?? 0); }

  load(data, revision = SKILL_XP_REVISION) {
    if (!data) return;
    this._lvl = {};
    // Earlier callers of load() used a boolean for the original curve.
    if (typeof revision === 'boolean') revision = revision ? 0 : SKILL_XP_REVISION;
    for (const id of SKILL_IDS) {
      if (Number.isFinite(data[id])) this.xp[id] = migrateSkillXp(this, id, data[id], revision);
    }
    // Two older skills now share one XP pool. Read both amounts from the
    // snapshot, never from a prior load. Only "farming" is written back.
    if (Number.isFinite(data.community_gardening)) {
      const cropXp = Number.isFinite(data.farming) ? Math.max(0, this.xp.farming) : 0;
      const bedXp = Math.max(0, data.community_gardening);
      this.xp.farming = Math.min(maxXpFor('farming'), cropXp + migrateSkillXp(this, 'farming', bedXp, revision));
    }
    // Floor every skill up to its starting baseline so older / weak saves
    // automatically receive the buffed starting stats.
    for (const id of SKILL_IDS) {
      const floor = skillXpForLevel(this, id, startLevel(id));
      if ((this.xp[id] || 0) < floor) this.xp[id] = floor;
    }
    // Older saves trained Attack and Strength apart: Melee keeps the higher of the two.
    this.xp.attack = Math.max(this.xp.attack || 0, this.xp.strength || 0);
    this.xp.strength = this.xp.attack;
  }
}
