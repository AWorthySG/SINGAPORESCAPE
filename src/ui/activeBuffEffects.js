// The HUD and Stats share the same effect list. Keep captions about the part
// that's still running (a skill's opening hit or a potion's instant heal is over).
import { TICK_MS } from '../config.js';
import { abilityForClass } from '../data/abilities.js';
import { PRAYER_BY_ID, STACK_CAP, STACK_SHARE } from '../data/prayers.js';
import { POTIONS } from '../data/trades.js';
import { activeEffects, fxText } from '../game/statsheet.js';
import { CHI, chiStacks } from '../game/monk.js';
import { RHYTHM_MAX, RHYTHM_DMG } from '../game/combat.js';
import { wrathBonus } from '../game/classelements.js';
import { fervour } from '../game/zealot.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { STREAK_GAP_TICKS } from '../game/gathering.js';
import { restedXpFactor } from '../game/playbalance.js';

const pct = value => Math.round(value * 100) / 100 + '%';
const share = value => pct(value * 100);
const join = bits => bits.filter(Boolean).join(' · ');
const potionsByName = new Map(Object.values(POTIONS).map(p => [p.name, p]));
const yieldText = {
  fishYield: 'a double catch when fishing',
  mineYield: 'double ore',
  huntYield: 'a second Hunter catch',
  forageYield: 'an extra foraged item',
};

// haste, critDmg and pierce on a class buff are already in percentage points.
// Only show recognised modifiers, never internal state such as setId or until.
function combatText(b) {
  return join([
    b.dmg && '+' + share(b.dmg) + ' damage',
    b.haste && '+' + pct(b.haste) + ' attack speed',
    b.crit && '+' + share(b.crit) + ' crit chance',
    b.critDmg && '+' + pct(b.critDmg) + ' crit damage',
    b.pierce && '+' + pct(b.pierce) + ' armour pierce',
    b.reduce && share(b.reduce) + ' less damage taken',
    b.lifesteal && share(b.lifesteal) + ' lifesteal',
    b.dodge && '+' + share(b.dodge) + ' dodge (+' + share(b.dodge / 2) + ' vs heavy hits)',
    b.thorns && 'Reflect ' + share(b.thorns) + ' of each hit',
    b.bless && '+' + share(b.bless) + ' blessing strength',
    b.mend && 'Recover ' + share(b.mend) + ' max HP every ' + TICK_MS / 1000 + 's',
  ]);
}

const prayerLabels = { str: 'melee damage', ranged: 'ranged damage', magic: 'magic damage', def: 'defence', crit: 'crit chance' };

// Show each blessing's contribution after stacking, so the displayed amounts
// add up to blessingBonus. Apply Uplift after the stack cap, as in prayerMult.
function blessingText(game, entry) {
  const prayers = [...game.activePrayers].map(id => PRAYER_BY_ID[id]);
  const prayer = prayers.find(p => p.name === entry.name);
  if (!prayer) return entry.detail;
  const amp = 1 + (game.buffMod?.('bless') || 0);
  if (prayer.protect) return 'Block ' + share(Math.min(0.9, prayer.protect * amp)) + ' of damage' +
    (game.burstWard > 0 ? ' after Burst ward ends' : '');
  const values = {};
  let tapered = false;
  for (const key of Object.keys(prayerLabels)) {
    if (!prayer[key]) continue;
    const stack = prayers.filter(p => p[key]).sort((a, b) => b[key] - a[key]);
    const index = stack.indexOf(prayer);
    const used = stack.slice(0, index).reduce((sum, p, i) => sum + p[key] * (i ? STACK_SHARE : 1), 0);
    const amount = index ? Math.max(0, Math.min(STACK_CAP - used, prayer[key] * STACK_SHARE)) : prayer[key];
    values[key] = amount * amp;
    if (index) tapered = true;
  }
  const bits = [];
  if (values.str && values.str === values.ranged && values.str === values.magic) {
    bits.push('+' + share(values.str) + ' damage');
    delete values.str;
    delete values.ranged;
    delete values.magic;
  }
  for (const [key, value] of Object.entries(values)) {
    bits.push(value > 0 ? '+' + share(value) + ' ' + prayerLabels[key] : prayerLabels[key] + ' capped');
  }
  return join(bits) + (tapered ? ' (stacked)' : '');
}

// The bottle should read the same way as its buff in the HUD. Here
// the drink is still in the bag, so include its instant heal as well.
export function potionLabel(game, id) {
  const def = POTIONS[id];
  const effects = activeBuffEffect(game, { kind: 'consumable', name: def.name, detail: fxText(def.fx) });
  const sibling = def.group && Object.keys(game.potions || {}).find(key => key !== id && POTIONS[key]?.group === def.group);
  const slot = Object.keys(game.potions || {}).find(key => POTIONS[key]?.covers?.includes(def.group));
  return join([
    def.name + ' · Herblore ' + def.level,
    def.style === 'magic' ? 'Magic only' : def.style === 'ranged' ? 'Ranged only' : '',
    def.fx.heal && 'Restore ' + share(def.fx.heal) + ' HP immediately',
    effects,
    def.ms && Math.round(def.ms / 60000) + ' min',
    slot && 'Already covered by ' + POTIONS[slot].name,
    sibling && 'Replaces ' + POTIONS[sibling].name,
  ]);
}

export function activeBuffEffect(game, entry) {
  if (entry.kind === 'blessing') {
    if (entry.left == null) return blessingText(game, entry);
    if (entry.name === 'Burst ward') return 'Block all incoming hits';
  }
  if (entry.kind === 'consumable' && !entry.glyphKind) {
    const potion = potionsByName.get(entry.name);
    for (const [key, label] of Object.entries(yieldText)) {
      if (potion?.fx[key]) return '+' + share(potion.fx[key]) + ' chance of ' + label;
    }
    if (potion) return join([
      entry.detail.replace('boss damage', 'boss and champion damage'),
      potion.revive && 'Revive once at ' + share(potion.revive) + ' HP outside duels',
    ]);
  }
  if (entry.kind === 'combat' && entry.left > 0) {
    if (entry.name === 'Brace') return join([
      '50% less damage taken',
      game.braceCounter > 0 && 'Reflect ' + share(game.braceCounter) + ' of each hit',
    ]);
    const b = [game.buff, ...Object.values(game.stackBuffs || {})].find(buff =>
      buff?.name === entry.name && (buff.until - game.tickCount) * TICK_MS === entry.left);
    // The stat sheet already describes the conditional effects of these skills.
    if (b && !['awakening', 'shadow_clone', 'smoke_bomb'].includes(b.id)) return combatText(b) || entry.detail;
  }
  return entry.detail;
}

export function activeBuffs(game) {
  const live = activeEffects(game).filter(entry =>
    !entry.off && (entry.left > 0 || (entry.left == null && (entry.kind === 'blessing' || entry.name === "Fire's warmth" ||
      (entry.kind === 'slayer' && game.slayerBonus().dmg > 0)))));
  return enrichBuffs(game, live);
}

// Stats keeps the full sheet, including inactive effects and passives.
export function enrichBuffs(game, effects) {
  const tickLeft = ms => Math.max(1, ms - (game.tickAcc || 0));
  const rows = effects.map(source => {
    const entry = { ...source, detail: activeBuffEffect(game, source) };
    if (entry.name === 'Brace') entry.name = abilityForClass(game.braceAbility, game.jobClass)?.name || entry.name;
    // Potions, meals and Blessed count down per frame. Only tick timers need
    // the elapsed fraction of this tick deducted from their remaining time.
    if (entry.left > 0 && (entry.kind === 'combat' || entry.glyphKind || (entry.kind === 'blessing' && entry.name !== 'Blessed'))) {
      entry.left = tickLeft(entry.left);
    }
    return entry;
  });

  function add(name, detail, ticks = null) {
    if (ticks !== null && !(ticks > 0)) return;
    rows.push({ kind: 'combat', name, detail, left: ticks === null ? null : tickLeft(ticks * TICK_MS), off: '' });
  }
  const p = game.player;
  if (p?.ward > 0) add('Grace ward', 'Absorbs up to ' + p.ward + ' damage', p.wardUntil - game.tickCount);
  const chi = chiStacks(game);
  if (chi) add('Chi ×' + chi, '+' + share(chi * CHI.per) + ' damage', (game.chiAt || 0) + CHI.fadeTicks + 1 - game.tickCount);
  if (game.danceRhythm > 0 && game.combatMode() === 'dance') {
    const n = Math.min(RHYTHM_MAX, game.danceRhythm);
    add('Rhythm ×' + n, '+' + share(n * RHYTHM_DMG) + ' whip damage', game._danceHitTick + 5 - game.tickCount);
  }
  if (game.jobClass === 'zealot') {
    if (p.wrath > 0) add('Wrath', '+' + share(wrathBonus(game)) + ' damage on your next Wrath cast');
    const power = fervour(game) - 1;
    if (power > 0) add('Fervour', '+' + share(power) + ' damage from missing HP');
  }
  // Use the live bonus getters. Awarding even zero XP here would mark a
  // training tick, draining Rested XP while someone is reading the list.
  const training = (name, detail, left) => rows.push({ kind: 'training', name, detail, left, off: '' });
  const rested = restedXpFactor(game);
  if (rested > 1) training('Rested XP', '+' + share(rested - 1) + ' XP · counts down while training', game.play.rested);
  if (game.killStreakTicksLeft > 0) {
    training('Kill streak ×' + game.killStreak, '+' + share(game.xpBreakdown().streak - 1) + ' combat XP',
      tickLeft(game.killStreakTicksLeft * TICK_MS));
  }
  for (const [id, entry] of Object.entries(game.lifePlay?.entries || {})) {
    if (entry.until <= game.playMs || !SKILL_BY_ID[id]) continue;
    const { quiz } = game.skills.trainingBonuses(id, id === 'agility' ? 'course' : 'resource');
    if (quiz > 0) training(SKILL_BY_ID[id].name + ' quiz', '+' + pct(quiz) + ' training XP', entry.until - game.playMs);
  }
  const gather = game.gathering, streak = gather?.streak;
  if (streak && gather.streakMult(streak.skill) > 1) {
    const remaining = streak.tick + STREAK_GAP_TICKS + 1 - game.tickCount;
    if (remaining > 0) training('Gathering streak ×' + streak.count,
      '+' + share(gather.streakMult(streak.skill) - 1) + ' ' + SKILL_BY_ID[streak.skill].name + ' XP', tickLeft(remaining * TICK_MS));
  }
  for (const [id, track] of Object.entries(gather?.trails?.tracks || {})) {
    if (track.boost > 0 && SKILL_BY_ID[id] && gather.trailMult(id) > 1) {
      training(SKILL_BY_ID[id].name + ' trail', '+' + share(gather.trailMult(id) - 1) + ' XP · ' + track.boost +
        (track.boost === 1 ? ' gather left' : ' gathers left'), null);
    }
  }
  return rows;
}
