// Expected direct damage over a timed round. Never starts an encounter or
// rolls the world RNG. Both lanes see the same character and target.
import { TICK_MS } from '../config.js';
import { ITEMS } from '../data/items.js';
import { MEGA_CRIT_CHANCE } from './combat.js';
import { attackForecast } from './attackForecast.js';
import { MAX_SP, SP_REGEN } from './skillTiming.js';
import { Equipment } from './equipment.js';
import { captureLoadout, inspectLoadout } from './loadouts.js';
import { stowsOffhand } from './gearscore.js';
import { gearRequirements } from './gearcomparison.js';
import { castMutation, mutatedAbility } from './skillMutations.js';

export const ROUND_SECONDS = 30;
export const TRIAL_BONUSES = {
  none: 'No bonus', crit: '+20% crit chance', critDmg: '+20% crit damage',
  extra: '+20% extra strike', haste: '+20% attack speed', pierce: '+20% armour pierce',
  damage: '+20% damage', bossDmg: '+20% boss damage',
};

// Offer a real weapon swap even if the player hasn't named a loadout yet.
export function trialOutfits(game) {
  const worn = captureLoadout(game, 'Worn now');
  const sets = [worn, ...(game.loadouts || [])];
  const seen = new Set([worn.gear.weapon?.id + '/' + (worn.gear.weapon?.q || '')]);
  for (const piece of game.inventory.slots) {
    if (!piece) continue;
    const { id, q } = piece, item = ITEMS[id], key = id + '/' + (q || '');
    if (seen.has(key) || !item?.equip?.weaponType || item.tool) continue;
    seen.add(key);
    if (!gearRequirements(game, item, 'weapon', id).every(rule => rule.met)) continue;
    const gear = { ...worn.gear, weapon: { id, q } };
    if (stowsOffhand(id, gear.shield?.id, game.jobClass)) gear.shield = null;
    sets.push({ name: 'Bag · ' + item.name + (q ? ' (' + q + ')' : ''), gear, blessings: worn.blessings });
  }
  return sets;
}

function trialView(game, outfit, bonus) {
  const view = Object.create(game), eq = new Equipment();
  view.equipment = eq;
  eq.load(game.equipment.serialize());
  eq.game = view;
  eq.setOutfit(outfit.gear);
  // A private bonus map preserves the real piece's upgrades and enchantments.
  const outside = { ...game.equipment.extra?.() };
  if (bonus !== 'none' && Object.hasOwn(TRIAL_BONUSES, bonus)) {
    const stat = bonus === 'damage' ? (eq.combatType() === 'magic' ? 'magPct' : 'atkPct') : bonus;
    outside[stat] = (outside[stat] || 0) + 20;
  }
  eq.extra = () => outside;
  view.activePrayers = new Set(outfit.blessings);
  view.enchanting = game.enchanting && Object.assign(Object.create(game.enchanting), { game: view, _fx: null });
  view._perkLast = {};
  view._perkCache = new Map();
  view.player = Object.create(game.player);
  view.bus = { emit() {} };
  view.abilityCd = {};
  view.abilityDuration = {};
  view.stackBuffs = {};
  view.buff = null;
  view.burstZeal = 0;
  view._hasRunes = () => true;
  return view;
}

const attackSkills = view => view.currentAbilities()
  .filter(ab => ab.kind !== 'passive' && view.abilityUnlocked(ab) && (ab.kind === 'attack' || ab.strike));

export function trialSkills(game, outfit) {
  return attackSkills(trialView(game, outfit, 'none'));
}

export function simulateCombat(game, { outfit, bonus = 'none', rotation = 'skills' }, target, replay = null) {
  const plan = inspectLoadout(game, outfit);
  const view = trialView(game, { ...outfit, blessings: plan.blessings }, bonus);
  // A neutral range leaves distance-specific branches inactive. Supplying
  // the target type lets a boss mutation respond to the boss switch.
  const dummy = { def: { boss: target.boss }, x: view.player.x + 3, y: view.player.y };
  const order = ['B', 'X', null, 'Z', 'C', 'V'];
  const skills = attackSkills(view)
    .filter(ab => rotation === 'skills' || ab.id === rotation)
    .map(ab => ({ ab, timing: view.abilityTiming(ab), ready: 0, rank: order.indexOf(ab.alternate ? null : ab.key) }))
    .sort((a, b) => a.rank - b.rank);
  const rows = new Map(), buckets = Array(6).fill(0);
  const duration = ROUND_SECONDS * 1000;
  // Optional graphics trace. Capture the planned motions on the isolated
  // loadout, never a second run, a new hit roll or a live combat action.
  if (replay) Object.assign(replay, { view, target, attacks: [], duration });
  const record = (time, roll, ab, cast = 0) => {
    if (replay) replay.attacks.push({
      start: time - cast, release: time, motion: roll.motion,
      end: Math.min(duration, time + roll.motion), id: ab?.id, name: ab?.name || 'Basic attack',
      damage: roll.dmg, hits: roll.hits, crits: roll.crits,
    });
    const key = ab?.id || 'basic';
    if (!rows.has(key)) rows.set(key, { id: key, name: ab?.name || 'Basic attacks', uses: 0, hits: 0, crits: 0, dmg: 0 });
    const row = rows.get(key);
    row.uses++;
    for (const stat of ['hits', 'crits', 'dmg']) row[stat] += roll[stat];
    buckets[Math.floor(time * buckets.length / duration)] += roll.dmg;
  };
  // One ready skill after a completed basic. Cast time and both animations
  // may delay a new basic but never cancel an attack already in progress.
  // Most consecutive hits see identical equipment, buffs and target.
  // Keep the small lookup local to this round so it cannot outlive a gear change.
  const rolls = new Map();
  function rollAt(time, ab) {
    view.tickCount = game.tickCount + time / TICK_MS;
    const active = Object.keys(view.stackBuffs).filter(id => view.stackBuffs[id].until > view.tickCount);
    const strike = ab?.kind === 'attack' ? ab : ab?.strike;
    const key = [ab?.id || 'basic', strike?.dmgMul, ...active].join('/');
    if (!rolls.has(key)) rolls.set(key, attackForecast(view, target)(strike));
    return rolls.get(key);
  }
  const opening = rollAt(0);
  let at = 0, sp = MAX_SP, last = 0;
  while (at < duration) {
    const basic = at === 0 ? opening : rollAt(at);
    record(at, basic);
    const start = at + basic.motion;
    at += basic.interval;
    if (!skills.length || start >= duration) continue;
    sp = Math.min(MAX_SP, sp + (start - last) * SP_REGEN / 1000);
    last = start;
    const slot = skills.find(s => s.ready <= start && s.timing.sp <= sp);
    if (!slot) continue;
    const { ab, timing } = slot, release = start + timing.castMs;
    if (release >= duration) break;
    slot.ready = release + timing.cdMs;
    view.tickCount = game.tickCount + release / TICK_MS;
    view.skillPoints = sp - timing.sp;
    // Let the normal mutation rules grant buffs, refund SP and shorten
    // cooldowns on the trial only. Cooldown clocks in the game are in ticks.
    if (view.mutations?.picks?.[ab.id]) {
      for (const s of skills) view.abilityCd[s.ab.id] = Math.max(0, (s.ready - release) / TICK_MS);
      castMutation(view, ab);
      for (const s of skills) s.ready = release + (view.abilityCd[s.ab.id] || 0) * TICK_MS;
    }
    sp = view.skillPoints;
    if (ab.buff) view.stackBuffs[ab.id] = { id: ab.id, ...ab.buff, until: view.tickCount + (ab.ticks || 10) };
    const roll = rollAt(release, mutatedAbility(view, ab, dummy));
    record(release, roll, ab, timing.castMs);
    at = Math.max(at, release + roll.motion);
  }
  const sources = [...rows.values()].sort((a, b) => b.dmg - a.dmg);
  const sum = stat => sources.reduce((total, row) => total + row[stat], 0);
  const total = sum('dmg'), crits = sum('crits');
  return { weapon: view.equipment.get('weapon'), mode: view.combatMode(), sources, buckets, opening,
    total, dps: total / ROUND_SECONDS, hits: sum('hits'), crits, mega: crits * MEGA_CRIT_CHANCE,
    preview: !plan.ready, skillCount: skills.length };
}
