// Dual wielding: each hand strikes with its own weapon. The main hand's blow
// uses the main weapon's stats, the off-hand's the off-hand weapon's (at
// OFFHAND_SHARE), each with its own crit roll and on-hit effects; armour,
// accessories and perks count for both, and both weapons share their type's mastery.
import { seedRandom, SEED } from './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { killMastery } from '../src/game/mastery.js';
import { hitRollMin } from '../src/game/combat.js';

import { freshGame } from '../tools/balance/common.mjs';
import { NPC } from '../src/game/npc.js';
import { xpForLevel } from '../src/data/xp.js';
import { getItem } from '../src/data/items.js';
import { equippedWeaponAppearance } from '../src/game/appearance.js';
import { gearComparison } from '../src/game/gearcomparison.js';
import { captureLoadout } from '../src/game/loadouts.js';
import { loadGame, saveGame } from '../src/game/save.js';

/** A Corsair (or Pistoler) at level 80 holding `main` and `off`, next to a frozen huge-life dummy. */
function duel(cls, main, off) {
  const g = freshGame(cls);
  const x = xpForLevel(80);
  for (const k of ['attack', 'ranged', 'defence', 'hitpoints']) g.skills.xp[k] = x;
  g.equipment.slots.weapon = main; g.equipment.slots.shield = off;
  const p = g.player;
  const t = new NPC('goblin', p.x + 1, p.y, 0, { aggressive: false });
  t.maxHp = t.hp = 1e9; t.tick = () => {};
  g.npcs = [t];
  return { g, t };
}

/** Swing `n` times, recording each landed blow by the hand that struck it, and
 *  the max hit the off-hand rolled against (`offMax`, its share with the boosts).
 *  `sameDice` reseeds before every swing, so two runs roll swing for swing alike
 *  (otherwise a crit's extra rolls set one run's dice apart from the other's). */
function swings(g, t, n, sameDice = false) {
  const out = { main: [], off: [], offCrits: 0, offMax: 0 };
  const apply = g._applyPlayerHit.bind(g), offMax = g._offHandMax.bind(g);
  g._applyPlayerHit = (npc, dmg, opts = {}) => {
    if (npc === t && g._hand) { out[g._hand].push(dmg); if (g._hand === 'off' && g._pendingCrit > 0 && dmg > 0) out.offCrits++; }
    return apply(npc, dmg, opts);
  };
  g._offHandMax = (base, dmgM) => (out.offMax = offMax(base, dmgM));
  for (let i = 0; i < n; i++) { if (sameDice) seedRandom(SEED + i); g.player.attackCooldown = 0; g.doPlayerAttack(t); }
  g._applyPlayerHit = apply; delete g._offHandMax;
  return out;
}
const sum = (xs) => xs.reduce((s, v) => s + v, 0);
/** The average roll under `max`: a blow lands between a quarter of it and all of it (combat.js rollHit). */
const meanRoll = (max) => (hitRollMin(max) + max) / 2;

test('Corsairs equip an owned second parang and put their shield away', () => {
  const { g, t } = duel('corsair', 'iron_scimitar', 'bronze_kiteshield');
  const indexOf = (id) => g.inventory.slots.findIndex((slot) => slot?.id === id);
  g.equipment.set('shield', 'bronze_kiteshield', 'fine');
  g.inventory.add('rune_parang', 1);
  g.inventory.add('iron_parang', 1);
  g.equipItem(indexOf('rune_parang'));
  assert.deepEqual(equippedWeaponAppearance(g.equipment), {
    weaponId: 'rune_parang', offhandWeaponId: 'iron_parang', hasWeapon: true, dualWield: true,
  });
  assert.equal(g.inventory.countQ('bronze_kiteshield', 'fine'), 1);
  assert.equal(gearComparison(g, 'iron_parang', null, 'shield').slot, 'shield');
  assert.equal(swings(g, t, 1).off.length, 1);
  g.equipItem(indexOf('bronze_kiteshield'));
  assert.equal(g.equipment.get('shield'), 'iron_parang');
});

test('an old parang-and-shield save preserves its items and can complete the pair later', () => {
  const { g } = duel('corsair', 'rune_parang', 'bronze_kiteshield');
  g.loadouts = [captureLoadout(g, 'Boarding kit')];
  assert.equal(saveGame(g), true);
  const loaded = new g.constructor();
  assert.equal(loadGame(loaded), true);
  assert.equal(loaded.equipment.get('weapon'), 'rune_parang');
  assert.equal(loaded.equipment.get('shield'), null);
  assert.equal(loaded.inventory.count('bronze_kiteshield'), 1);
  assert.equal(loaded.loadouts[0].gear.shield, null);

  loaded.inventory.add('rune_parang', 1);
  loaded.equipBest();
  assert.ok(loaded.equipment.twinWorn('rune_parang'));
  assert.equal(loaded.equipment.copyIn('shield'), 'off');

  const samurai = duel('samurai', 'rune_parang', null).g;
  samurai.inventory.add('bronze_kiteshield', 1);
  samurai.equipItem(samurai.inventory.slots.findIndex((slot) => slot?.id === 'bronze_kiteshield'));
  assert.equal(samurai.equipment.get('shield'), 'bronze_kiteshield');
});

test('each hand counts only its own weapon; both weapons count for Defence and the panel totals', () => {
  const { g } = duel('corsair', 'rune_scimitar', 'iron_scimitar');
  const eq = g.equipment, all = eq.bonuses(), main = eq.bonuses('main'), off = eq.bonuses('off');
  const rune = getItem('rune_scimitar').equip.bonuses, iron = getItem('iron_scimitar').equip.bonuses;
  assert.equal(all.strength - main.strength, iron.strength, 'the main hand leaves out the off-hand scimitar');
  assert.equal(all.strength - off.strength, rune.strength, 'the off-hand leaves out the main scimitar');
  assert.equal(all.lifesteal, main.lifesteal + iron.lifesteal);
  // Not dual wielding: a hand makes no difference.
  eq.slots.shield = null;
  assert.deepEqual(eq.bonuses('main'), eq.bonuses());
});

test('a better off-hand weapon hits harder, and the main hand is untouched by it', () => {
  const runs = {};
  for (const off of ['iron_scimitar', 'rune_scimitar']) {
    const { g, t } = duel('corsair', 'rune_scimitar', off);
    runs[off] = { ...swings(g, t, 200, true), max: g.dualMaxHits() };
  }
  const weak = runs.iron_scimitar, strong = runs.rune_scimitar;
  assert.equal(strong.off.length, 200, 'one off-hand blow a swing');
  // On the same dice the off-hand's total follows the max hit it rolls against.
  // At level 80 those are small whole numbers (rune 23, iron 20 once the boosts
  // are in), so the rounding decides much of the gap: a bar of 1.15x sat right on
  // it, and when the crit perks became damage perks (#832) the iron's max rounded
  // up from 19 to 20 and the total fell to 1.12x.
  const gain = sum(strong.off) / sum(weak.off), expect = meanRoll(strong.offMax) / meanRoll(weak.offMax);
  assert.ok(strong.offMax > weak.offMax && gain > 1.1, `rune off-hand ${sum(strong.off)} vs iron ${sum(weak.off)}`);
  assert.ok(Math.abs(gain / expect - 1) < 0.03, `${gain.toFixed(3)}x, its max hits give ${expect.toFixed(3)}x`);
  assert.ok(strong.max.off > weak.max.off, 'the Equipment panel shows the off-hand max hit rise');
  assert.equal(strong.max.main, weak.max.main, 'the main hand max hit does not change with the off-hand');
  // A matched pair: the off-hand lands about OFFHAND_SHARE of the main hand.
  const ratio = sum(strong.off) / sum(strong.main);
  assert.ok(ratio > 0.45 && ratio < 0.75, `off-hand at ${ratio.toFixed(2)} of the main hand`);
});

test('the off-hand weapon\'s own refining raises its hit; Scimitar mastery raises both', () => {
  const { g } = duel('corsair', 'rune_scimitar', 'adamant_scimitar');
  const before = g.dualMaxHits();
  g.equipment.refines.adamant_scimitar = 10;
  const refined = g.dualMaxHits();
  assert.ok(refined.off > before.off, `refined off-hand ${refined.off} vs plain ${before.off}`);
  assert.equal(refined.main, before.main);
  // Mastery belongs to the gear type: both scimitars share it.
  g.equipment.setMastery('adamant_scimitar', 1e6);
  const after = g.dualMaxHits();
  assert.ok(after.off > refined.off && after.main > refined.main, JSON.stringify({ refined, after }));
});

test('the off-hand rolls its own crits', () => {
  const { g, t } = duel('corsair', 'rune_scimitar', 'rune_scimitar');
  g.equipment.extra = () => ({ crit: 50 });
  const r = swings(g, t, 100);
  assert.ok(r.offCrits >= 20, `${r.offCrits} off-hand crits in 100 swings at 50%+ crit chance`);
});

test('dual pistols: each gun fires its own shot with its own stats', () => {
  const runs = {};
  for (const off of ['iron_pistol', 'rune_pistol']) {
    const { g, t } = duel('pistoler', 'rune_pistol', off);
    g.equipment.setAmmo(null, 0);   // the guns alone: loaded rounds add the same to both hands (rounds.js)
    // Both guns fire on the same dice, swing for swing, so only the guns differ:
    // on whatever rolls the fresh game left, the iron gun's luck could close the gap.
    runs[off] = { ...swings(g, t, 200, true), max: g.dualMaxHits() };
  }
  assert.equal(runs.rune_pistol.off.length, 200, 'the off-hand gun fires every attack');
  // On the same dice the off-hand's total follows the max hit it rolls against
  // (rune 20 to iron 16 at level 80 with the boosts in). The old bar, 1.15x on
  // separate dice, sat right on that, so it passed or failed with the rolls; and
  // the Equipment panel's max (14 to 12, before the boosts) rounds differently,
  // so the total is held to the max actually rolled.
  const ratio = sum(runs.rune_pistol.off) / sum(runs.iron_pistol.off), maxRatio = meanRoll(runs.rune_pistol.offMax) / meanRoll(runs.iron_pistol.offMax);
  assert.ok(ratio > 1.1 && Math.abs(ratio / maxRatio - 1) < 0.05, `rune ${sum(runs.rune_pistol.off)} vs iron ${sum(runs.iron_pistol.off)} (max ${maxRatio.toFixed(2)}x)`);
  assert.ok(runs.rune_pistol.max.off > runs.iron_pistol.max.off);
  assert.equal(runs.rune_pistol.max.main, runs.iron_pistol.max.main);
});

test('both weapons gain mastery from a kill', () => {
  const { g, t } = duel('corsair', 'rune_scimitar', 'iron_scimitar');
  g._gainMastery(t);
  assert.ok(g.equipment.masteryPoints('rune_scimitar') > 0, 'main hand');
  assert.ok(g.equipment.masteryPoints('iron_scimitar') > 0, 'off-hand');
  assert.equal(g.equipment.masteryPoints('rune_scimitar'), g.equipment.masteryPoints('iron_scimitar'), 'one Scimitar mastery');
  assert.equal(g.equipment.masteryXp('rune_scimitar'), killMastery(t), 'trained once for the pair, not twice (one kill\'s mastery XP)');
});

test('a better off-hand says Upgrade, and Equip best fills the off-hand by its own stats', () => {
  const { g } = duel('corsair', 'rune_scimitar', 'iron_scimitar');
  const said = [];
  g.msg = (m) => said.push(m);
  g.inventory.slots = g.inventory.slots.map(() => null);
  g.inventory.add('adamant_scimitar', 1);
  g.equipOffhand(g.inventory.slots.findIndex((s) => s?.id === 'adamant_scimitar'));
  assert.equal(g.equipment.get('shield'), 'adamant_scimitar');
  assert.ok(said.some((m) => /^Upgrade!.*off-hand iron scimitar/.test(m)), said.join(' | '));
  // Equip best: the strongest spare scimitar goes in the off-hand.
  g.inventory.add('mithril_scimitar', 1); g.inventory.add('rune_scimitar', 1);
  g.equipBest();
  assert.equal(g.equipment.get('weapon'), 'rune_scimitar');
  assert.equal(g.equipment.get('shield'), 'rune_scimitar');
});

test('Equip best weighs an off-hand weapon at the main hand\'s beat, the beat it strikes on', async () => {
  const { effectiveParts, swingBeats } = await import('../src/game/gear.js');
  const g = freshGame('corsair');
  const id = 'rune_scimitar', beats = swingBeats(id);
  const at = (b) => effectiveParts(id, g.equipment, 'melee', 'main', null, b).offence;
  assert.equal(at(beats), effectiveParts(id, g.equipment, 'melee').offence, 'at its own beat, as before');
  assert.ok(at(beats / 2) > at(beats) * 1.5, 'twice the swings, about twice the damage per beat');
});
