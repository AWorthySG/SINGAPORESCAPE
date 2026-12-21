// Active-combat layer: abilities (free since adrenaline went), the weakness triangle and
// telegraphed heavy monster attacks.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { weaknessOf, rollGuaranteed, critChance, critChanceFactor, critMultiplier, expectedCritMultiplier } from '../src/game/combat.js';
import { clearSave } from '../src/game/save.js';
import { autoAttackPower } from '../src/game/attackPace.js';
import { ABILITY_BY_ID } from '../src/data/abilities.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function boot() {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  return g;
}

test('combat weakness maps archetypes to a style (with a stable fallback)', () => {
  assert.equal(weaknessOf({ sprite: 'undead' }), 'magic');
  assert.equal(weaknessOf({ sprite: 'fowl' }), 'ranged');
  assert.equal(weaknessOf({ sprite: 'beast' }), 'melee');
  assert.ok(['melee', 'ranged', 'magic'].includes(weaknessOf({ level: 7 })));
});

test('rollGuaranteed always lands a meaningful hit', () => {
  for (let i = 0; i < 100; i++) {
    const d = rollGuaranteed(12);
    assert.ok(d >= 1 && d <= 12);
  }
});

// Adrenaline was taken out in December 2026 (the owner's call): skills run on
// their cooldowns alone, so nothing builds it, spends it or is gated by it.
test('landing a hit builds no adrenaline, whatever the class, and still fills Faith', () => {
  const g = boot();
  g.adrenaline = 0;
  g.prayerPoints = 0;
  const npc = g.npcs.find((n) => n.attackable);
  g._applyPlayerHit(npc, 5);
  assert.equal(g.adrenaline, 0, 'a landed hit grants no adrenaline');
  assert.ok(g.prayerPoints > 0, 'but fighting still fills Faith');
  // Not even the classes that once built it their own way: a Rogue's crit, a Sniper's heavy round.
  g.jobClass = 'rogue';
  g._pendingCrit = 2; g._applyPlayerHit(npc, 5);
  g.jobClass = 'sniper';
  g._applyPlayerHit(npc, 5);
  assert.equal(g.adrenaline, 0, 'no class builds it');
});

test('Power Strike is a free basic skill: it arms, costs nothing and goes on cooldown when it fires', () => {
  const g = boot();
  g.adrenaline = 0;
  assert.equal(g.abilityCostText(ABILITY_BY_ID.power_strike), 'free');
  g.activateAbility('power_strike');
  assert.equal(g.armedAbility, 'power_strike', 'ability armed');
  const npc = g.npcs.find((n) => n.attackable);
  const mods = g._offensiveMods(npc, 'melee');
  assert.ok(mods.ability, 'armed ability consumed by the hit');
  assert.ok(mods.guaranteed, 'Power Strike never misses');
  assert.ok(mods.dmgM > 1, 'and hits harder');
  assert.equal(g.armedAbility, null, 'disarmed after firing');
  assert.equal(g.adrenaline, 0, 'no adrenaline built or spent');
  assert.ok(g.abilityCd.power_strike > 0, 'on cooldown');
});

test('threshold and ultimate skills need no adrenaline: only their cooldowns gate them', () => {
  const g = boot();
  g.adrenaline = 0;
  g.activateAbility('battle_cry');
  assert.ok(g.abilityActive('battle_cry'), 'a threshold skill goes up with an empty bar');
  assert.equal(g.adrenaline, 0, 'and spends nothing');
  assert.ok(g.abilityCd.battle_cry > 0, 'it goes on cooldown');
  g.stackBuffs = {};
  g.activateAbility('battle_cry');
  assert.ok(!g.abilityActive('battle_cry'), 'and cannot go up again until that runs out');
  g.abilityUnlocked = () => true;
  g.activateAbility('onslaught');
  assert.equal(g.armedAbility, 'onslaught', 'the ultimate needs no full bar');
  assert.equal(g.adrenaline, 0);
});

test('Brace sets a damage-reduction window; Second Wind heals', () => {
  const g = boot();
  g.adrenaline = 100;
  g.activateAbility('brace');
  assert.ok(g.braceTicks > 0, 'braced');
  assert.ok(g.abilityCd.brace > 0, 'brace on cooldown');
  assert.equal(g.adrenaline, 100, 'brace is free');

  g.adrenaline = 100;
  g.skills.addXp('hitpoints', 5000);
  g.player.hp = 5;
  g.activateAbility('second_wind');
  assert.ok(g.player.hp > 5, 'Second Wind restored life');
  assert.ok(g.abilityCd.second_wind > 0, 'and went on a long cooldown');
});

test('the weakness triangle boosts matching-style damage', () => {
  const g = boot();
  const npc = g.npcs.find((n) => n.attackable);
  npc.def = { ...npc.def, sprite: 'beast' }; // weak to melee
  g.adrenaline = 0; g.armedAbility = null; g.specArmed = false;
  const matched = g._offensiveMods(npc, 'melee');
  g.adrenaline = 0; g.armedAbility = null; g.specArmed = false;
  const mismatched = g._offensiveMods(npc, 'magic');
  assert.ok(matched.weak, 'melee matches a beast');
  assert.ok(!mismatched.weak, 'magic does not');
  // Each style's attack pace trades frequency for damage per hit (attackPace.js,
  // #1105): take it out before comparing the two.
  const pace = (mode) => autoAttackPower(g.rawAttackInterval(null, mode), g.baseAttackInterval(null, mode));
  assert.ok(matched.dmgM / pace('melee') > mismatched.dmgM / pace('magic'), 'matching the weakness hits harder');
});

test('ability cooldowns tick down out of combat, and adrenaline stays at 0', () => {
  const g = boot();
  g.activateAbility('brace');
  const cd0 = g.abilityCd.brace;
  g.player.clearAction();
  for (const n of g.npcs) n.target = null; // ensure out of combat
  g.player.x = g.player.tx = 85; g.player.y = g.player.ty = 55; // Chinatown: clear of the spawn-area chickens
  for (let i = 0; i < 3; i++) g.update(600);
  assert.ok(g.abilityCd.brace < cd0, 'cooldown ticked down');
  assert.equal(g.adrenaline, 0, 'there is no adrenaline to build or ebb away');
});

test('a telegraphed heavy blow always connects', () => {
  const g = boot();
  g.skills.addXp('hitpoints', 10000);
  g.player.hp = g.skills.hitpoints;
  const npc = g.npcs.find((n) => n.attackable) || g.npcs[0];
  npc.def = { ...npc.def, attack: 220, maxHit: 12 };
  // No hitting back: a retaliating swing can level up Hitpoints, which heals you and hides the blow.
  g.player.autoRetaliate = false;
  const before = g.player.hp;
  g.resolveNpcAttack(npc, { heavy: true });
  assert.ok(g.player.hp < before, 'the heavy blow dealt damage');
});

test('high-level monsters wind up telegraphed heavy attacks', () => {
  const g = boot();
  g.skills.addXp('hitpoints', 9000);
  g.player.hp = g.skills.hitpoints;
  const npc = new NPC('goblin', g.player.x + 1, g.player.y, 0);
  npc.def = { ...npc.def, level: 30, attackable: true };
  npc.heavyEvery = 2;
  npc.maxHp = npc.hp = 1e6;   // the player hits back; it mustn't die before it winds up
  npc.target = g.player;
  let telegraphed = false;
  for (let i = 0; i < 80 && !telegraphed; i++) {
    npc.tick(g);
    if (npc.telegraph > 0 || npc.windup > 0) telegraphed = true;
  }
  assert.ok(telegraphed, 'the monster eventually wound up a heavy attack');
});

test('the Onslaught ultimate is gated by combat level', () => {
  const g = boot();
  g.adrenaline = 100;
  g.activateAbility('onslaught');
  assert.equal(g.armedAbility, null, 'locked at a low combat level');
  for (const s of ['attack', 'strength', 'defence', 'hitpoints']) g.skills.addXp(s, 2_000_000);
  assert.ok(g.skills.combatLevel() >= 45, 'now a high combat level');
  g.activateAbility('onslaught');
  assert.equal(g.armedAbility, 'onslaught', 'unlocks and arms once eligible');
});

test('crit chance keeps the full equipment contribution for damage above 100%', () => {
  assert.ok(critChance(1, 0) < critChance(99, 0), 'higher level crits more');
  assert.ok(critChance(50, 10) > critChance(50, 0), 'crit gear adds chance');
  assert.equal(critChanceFactor(critChance(99, 1000)), 10.1485);
  assert.equal(critChanceFactor(0.999), 1);
  assert.equal(critChanceFactor(1), 1);
  assert.equal(critChanceFactor(1.001), 1.001);
  assert.equal(critMultiplier(2, 1.5), 3);
  assert.equal(critMultiplier(4, 1.5), 6);
  assert.equal(expectedCritMultiplier(0.5), 1.75);
  assert.equal(expectedCritMultiplier(1), 2.5);
  assert.equal(expectedCritMultiplier(1.5), 3.75);
  assert.equal(expectedCritMultiplier(4, 25), 11);
});

test('direct hits, splash and Ignite scale the whole crit once and keep the original tier', () => {
  const g = boot(), random = Math.random;
  g.equipment.bonuses = () => ({ critDmg: 20 });
  g.buffMod = key => key === 'critDmg' ? 10 : 0;
  try {
    for (const [roll, tier] of [[0.5, 2], [0.1, 4]]) {
      Math.random = () => roll;
      for (const chance of [1, 1.5, 4]) {
        const dmg = (tier * 100 + 30) * chance;
        assert.deepEqual(g._critHit(100, chance), { dmg, crit: true, mult: tier });
        assert.deepEqual(g._aoeCrit(100), { dmg, critX: tier });
        assert.deepEqual(g._aoeCrit(100, false, chance), { dmg, critX: tier });
      }
    }
  } finally { Math.random = random; }
});

test('a guaranteed crit gives a floor without replacing the character’s excess chance', () => {
  const g = boot();
  g.chooseClass('rogue');
  const npc = new NPC('goblin', g.player.x + 1, g.player.y, 0);
  const base = g._offensiveMods(npc, 'melee').critCh;
  assert.ok(base < 1);
  g._takeAbility = () => ABILITY_BY_ID.assassinate;
  assert.equal(g._offensiveMods(npc, 'melee').critCh, 1);
  g.equipment.extra = () => ({ crit: 150 });
  assert.ok(Math.abs(g._offensiveMods(npc, 'melee').critCh - (base + 1.5)) < 1e-9);
});

test('_critHit multiplies damage on a crit, never on a miss', () => {
  const g = boot();
  assert.deepEqual(g._critHit(10, 0), { dmg: 10, crit: false, mult: 1 });
  const c = g._critHit(10, 1); // always crits
  assert.ok(c.crit && c.dmg > 10, 'a crit boosts damage');
  // Crits are x2, or x4 on a mega crit (plus any crit damage from gear).
  const seen = new Set();
  for (let i = 0; i < 200; i++) seen.add(g._critHit(10, 1).mult);
  assert.deepEqual([...seen].sort(), [2, 4], 'every crit is either x2 or x4');
  const cd = g.equipment.bonuses().critDmg / 100;
  for (let i = 0; i < 50; i++) { const h = g._critHit(10, 1); assert.equal(h.dmg, Math.round(10 * (h.mult + cd))); }
  assert.equal(g._critHit(0, 1).crit, false, 'a missed hit cannot crit');
});

test('equipment crit & HP bonuses aggregate; maxHp reflects HP gear', () => {
  const g = boot();
  const base = g.maxHp();
  g.equipment.set('cape', 'champions_cape'); // +12 hp, +6 crit
  assert.equal(g.maxHp(), base + 12, 'HP gear raises max hitpoints');
  g.equipment.set('weapon', 'staff');   // a magic cape: its crit counts for spellcasters
  assert.ok(g.equipment.bonuses().crit >= 6, 'crit gear adds crit chance');
});

test('a combat-skill level-up restores health, a life-skill one does not', () => {
  const g = boot();
  g.player.hp = 1;
  g.bus.emit('levelup', { skill: 'strength', level: 30 });
  assert.ok(g.player.hp > 1, 'healed on a combat level-up');
  g.player.hp = 1;
  g.bus.emit('levelup', { skill: 'cooking', level: 30 });
  assert.equal(g.player.hp, 1, 'no heal on a non-combat level-up');
});

test('Magic level multiplies spell damage, like Melee and Ranged levels do', async () => {
  const { playerMagicVsNpc } = await import('../src/game/combat.js');
  const { getSpell } = await import('../src/data/magic.js');
  const eq = { bonuses: () => ({ magic: 0, magicStr: 0 }) };
  const spell = getSpell('fire_wave');
  const lo = playerMagicVsNpc({ magic: 1 }, eq, spell, { defence: 1 }).max;
  const mid = playerMagicVsNpc({ magic: 50 }, eq, spell, { defence: 1 }).max;
  const hi = playerMagicVsNpc({ magic: 99 }, eq, spell, { defence: 1 }).max;
  assert.ok(lo < mid && mid < hi, 'higher Magic hits harder');
  assert.ok(hi >= spell.maxHit * 2, 'a level 99 mage more than doubles the spell\'s base');
});

test('flat level damage adds the same per second whatever the weapon speed', async () => {
  const { flatDmgScale, levelFlatDmg } = await import('../src/game/combat.js');
  // A stub with weapon speed (beats a swing) and no haste.
  const eq = (ws, type = 'sword', dual = false) => ({ weaponSpeed: () => ws, hasteMult: () => 1, weaponType: () => type, isDualWielding: () => dual });
  const perBeat = (ws, type, dual) => levelFlatDmg(200) * flatDmgScale(eq(ws, type, dual)) / ws * (dual ? 1.6 : 1);
  assert.ok(Math.abs(perBeat(0.25) - perBeat(2)) < 1e-9, 'a quick weapon gets a small share per hit, a slow one a big one');
  assert.ok(Math.abs(perBeat(0.5, 'dagger', true) - perBeat(2)) < 1e-9, 'dual wielders count both hands');
  assert.equal(flatDmgScale({}), 1, 'a stub without speeds keeps the whole flat damage');
});

test('past Magic 100 a spell\'s base keeps growing, up to the level bonus cap', async () => {
  const { magicLevelBase, LEVEL_BONUS_CAP } = await import('../src/game/combat.js');
  assert.equal(magicLevelBase(80), 0);
  assert.equal(magicLevelBase(100), 0);
  assert.ok(magicLevelBase(150) > 0 && magicLevelBase(150) < magicLevelBase(LEVEL_BONUS_CAP));
  assert.equal(magicLevelBase(LEVEL_BONUS_CAP + 500), magicLevelBase(LEVEL_BONUS_CAP), 'no growth past the cap');
});
