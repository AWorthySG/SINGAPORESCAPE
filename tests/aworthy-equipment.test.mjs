import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { TICK_MS } from '../src/config.js';
import { AWORTHY_RESOLVE } from '../src/data/abilities.js';
import { AWORTHY_CRAFT_LEVEL, AWORTHY_CREST, AWORTHY_CREST_REWARDS, AWORTHY_EQUIPMENT, AWORTHY_SETS, AWORTHY_WEAR_LEVEL } from '../src/data/aworthyEquipment.js';
import { CLASSES, SECONDARY_WEAPON, canWear, canWield, sigBarred } from '../src/data/classes.js';
import { CRAFT } from '../src/data/crafting.js';
import { ITEMS, getItem, FREE_HAND_TYPES } from '../src/data/items.js';
import { AWORTHY_RESOLVE_SHORTCUT, keyOwner, readShortcutBindings, shortcutLabel } from '../src/data/keyboard.js';
import { getNpc } from '../src/data/npcs.js';
import { RESOURCE_LEVEL_CAP, workshopLevel } from '../src/data/resourcelevels.js';
import { xpForLevel, skillXpForLevel } from '../src/data/xp.js';
import { nextJob } from '../src/game/autoprocess.js';
import { dropChances } from '../src/game/codex.js';
import { Game } from '../src/game/game.js';
import { effectiveParts } from '../src/game/gear.js';
import { gearComparison } from '../src/game/gearcomparison.js';
import { currentDps } from '../src/game/gearscore.js';
import { bulkPicks } from '../src/game/salvage.js';
import { itemSources } from '../src/game/skillguide.js';
import { resolveCraft } from '../src/game/skilling.js';
import { hasIcon, itemArtSrc } from '../src/render/icons.js';

import { BALANCE } from './balance-gate.mjs';
function hero(id) {
  const g = new Game({ wildTrees: false });
  g.chooseClass(id);
  g.inventory.clear();
  return g;
}
const level = (g, skill, n) => { g.skills.xp[skill] = skillXpForLevel(g.skills, skill, n); };
const entry = (id) => AWORTHY_EQUIPMENT.find((gear) => gear.id === id);
const wearArmour = (g, pieces) => {
  for (const id of pieces) g.equipment.set(getItem(id).equip.slot, id);
};

test('every class has both final-tier weapon types and five compatible armour pieces with their painted art', () => {
  assert.equal(workshopLevel(AWORTHY_CRAFT_LEVEL), RESOURCE_LEVEL_CAP);
  const gear = AWORTHY_EQUIPMENT.map(({ id }) => getItem(id));
  for (const cls of CLASSES) {
    const usableWeapons = gear.filter(({ equip }) => equip.weaponType && canWield(cls.id, equip.weaponType));
    assert.deepEqual(new Set(usableWeapons.map(({ equip }) => equip.weaponType)), new Set([cls.weapon, SECONDARY_WEAPON[cls.id]]));
    const wearable = gear.filter(({ id, equip }) => equip.family && canWear(cls.id, id));
    assert.deepEqual(new Set(wearable.map(({ equip }) => equip.slot)), new Set(['head', 'body', 'legs', 'hands', 'feet']));
  }
  for (const { id, name, equip } of gear) {
    assert.match(name, /^A-Worthy /);
    assert.ok(Object.values(equip.req).every((lvl) => lvl === AWORTHY_WEAR_LEVEL));
    assert.ok(hasIcon(id));
    // Repainted stickers load with a ?v= revision; the file is still their own.
    const art = itemArtSrc(id).split('?')[0];
    assert.equal(art, `assets/icons/item-${id}.webp`);
    assert.ok(existsSync(new URL(`../${art}`, import.meta.url)));
    const { base, group } = entry(id), old = getItem(base).equip;
    if (group === 'weapon') {
      assert.equal(equip.bonuses.speed, old.bonuses.speed);
      assert.equal(equip.weaponType, old.weaponType);
      assert.equal(equip.range, old.range);
    }
    const recipe = CRAFT.find((r) => r.result === id);
    assert.ok(recipe.upgrade && recipe.inputs.every((i) => getItem(i.id) && i.qty > 0));
    assert.equal(recipe.level, RESOURCE_LEVEL_CAP);
    assert.ok(itemSources(id).some((s) => s.kind === 'recipe' && s.recipe.level === RESOURCE_LEVEL_CAP));
  }
  assert.equal(AWORTHY_SETS.length, 5);
});

test('all A-Worthy gear rates at least 25% above the best non-A-Worthy gear in its slot', BALANCE, () => {
  const alternatives = Object.values(ITEMS).filter((item) => item.equip && !item.tool && !item.aworthy);
  const canUse = (cls, item) => canWear(cls.id, item.id) && canWield(cls.id, item.equip.weaponType) && !sigBarred(cls.id, item.id)
    && (!item.equip.style || item.equip.style === (cls.style === 'dance' ? 'melee' : cls.style));
  for (const { id } of AWORTHY_EQUIPMENT) {
    const item = getItem(id);
    const classes = CLASSES.filter((cls) => canUse(cls, item) && (id !== 'aworthy_buckler' || cls.style === 'melee'));
    assert.ok(classes.length, `${id} has a class that can equip it`);
    for (const cls of classes) {
      const rating = (itemId) => {
        const { offence, support } = effectiveParts(itemId, {}, cls.style);
        return id === 'aworthy_kiteshield' ? support : offence + support;
      };
      let best = null, next = 0;
      for (const candidate of alternatives) {
        if (candidate.equip.slot !== item.equip.slot || !canUse(cls, candidate)) continue;
        const score = rating(candidate.id);
        if (score > next) { best = candidate.id; next = score; }
      }
      assert.ok(best, `${id} has a comparable alternative for ${cls.name}`);
      const score = rating(id);
      assert.ok(score >= next * 1.25, `${cls.name}: ${id} rates ${score}, below 125% of ${best} at ${next}`);
    }
  }
});

test('A-Worthy main-hand weapons lead the Equip Best damage estimate at their wear level', BALANCE, () => {
  const g = new Game({ wildTrees: false });
  g.newGame();
  for (const skill of ['attack', 'agility', 'ranged', 'magic', 'defence', 'hitpoints', 'prayer']) level(g, skill, AWORTHY_WEAR_LEVEL);
  const weapons = Object.values(ITEMS).filter(({ equip, tool }) => equip?.slot === 'weapon' && !tool
    && equip.weaponType !== 'monk_gloves');
  for (const cls of CLASSES) {
    g.jobClass = cls.id;
    const options = weapons.filter(({ id, equip }) => canWield(cls.id, equip.weaponType) && !sigBarred(cls.id, id));
    const scored = options.map((item) => {
      g.equipment.set('weapon', item.id);
      return { ...item, dps: currentDps(g) };
    });
    const best = (list) => list.filter((item) => !item.aworthy).sort((a, b) => b.dps - a.dps)[0];
    const next = best(scored);
    for (const item of scored.filter((item) => item.aworthy)) {
      // A free-hand class's own weapon carries a grip in place of the off-hand
      // it can't hold (#905), and its other weapon type has none (a Barber's
      // kerambit is half a pair too), so that type has to lead its own kind,
      // not the class's top signature weapons. Its own A-Worthy weapon leads all.
      const type = item.equip.weaponType;
      const rival = FREE_HAND_TYPES.has(cls.weapon) && type !== cls.weapon ? best(scored.filter((other) => other.equip.weaponType === type)) : next;
      assert.ok(item.dps >= rival.dps * 1.25,
        `${cls.name}: ${item.id} does ${item.dps.toFixed(1)} vs ${rival.dps.toFixed(1)} with ${rival.id}`);
    }
  }
});

test('crafting protects crests and Equip Best uses the branded crossbow with a quiver', () => {
  const g = hero('archer');
  const r = CRAFT.find((x) => x.result === 'aworthy_crossbow');
  g.inventory.add('chisel', 1);
  for (const { id, qty } of r.inputs) g.inventory.add(id, qty);
  level(g, 'crafting', r.level - 1);
  assert.equal(resolveCraft(g, { recipe: r }), false);
  assert.equal(g.inventory.count(AWORTHY_CREST), 3);
  level(g, 'crafting', r.level);
  assert.ok(!getItem(nextJob(g, 'craft')?.recipe?.result || 'coins').aworthy);
  resolveCraft(g, { recipe: r });
  assert.equal(g.inventory.count(r.result), 1);
  assert.equal(g.inventory.count(AWORTHY_CREST), 0);
  g.inventory.add('aworthy_quiver', 1);
  g.inventory.add('eternal_crossbow', 1);
  level(g, 'ranged', AWORTHY_WEAR_LEVEL);
  g.equipItem(g.inventory.slots.findIndex((s) => s?.id === 'eternal_crossbow'));
  assert.ok(gearComparison(g, r.result).ready);
  g.equipBest();
  assert.equal(g.equipment.get('weapon'), 'aworthy_crossbow');
  assert.equal(g.equipment.get('shield'), 'aworthy_quiver');
  g.inventory.add('aworthy_bow', 1);
  assert.ok(!bulkPicks(g, { below: 'any' }).some((s) => s.id === 'aworthy_bow'));
  g.equipment.clearSlot('shield');
  g.inventory.remove('aworthy_quiver', g.inventory.count('aworthy_quiver'));
  g.bowQuiverGiven = false;
  g._giveBowQuiver();
  assert.equal(g.equipment.get('shield'), null, 'the returning-player gift does not grant crest gear');
});

test('wearing the final-tier Vanguard set applies its combat bonus', () => {
  const g = hero('swordsman');
  const [set] = AWORTHY_SETS;
  const strength0 = g.equipment.bonuses().strength;
  wearArmour(g, set.pieces);
  assert.equal(g.equipment.bonuses().strength - strength0, set.bonus.strength);
  assert.equal(g.equipment.get('head'), 'aworthy_full_helm');
});

test('only a complete matching A-Worthy armour set grants Resolve', () => {
  const g = hero('swordsman');
  const [vanguard, pathfinder] = AWORTHY_SETS;
  const resolveIds = () => g.currentAbilities().filter(({ id }) => id === AWORTHY_RESOLVE.id).map(({ id }) => id);
  for (const id of vanguard.pieces) g.inventory.add(id, 1);
  assert.deepEqual(resolveIds(), [], 'owning all three pieces does not grant the skill');
  wearArmour(g, [...vanguard.pieces.slice(1), pathfinder.pieces[0]]);
  assert.equal(g.equipment.activeAWorthySet(), undefined);
  assert.deepEqual(resolveIds(), [], 'three A-Worthy pieces from different sets do not match');
  g.activateAbility(AWORTHY_RESOLVE.id);
  assert.ok(!g.abilityActive(AWORTHY_RESOLVE.id), 'direct activation also requires the complete set');
  assert.equal(g.abilityCd[AWORTHY_RESOLVE.id] || 0, 0);

  for (const set of AWORTHY_SETS) {
    wearArmour(g, set.pieces);
    assert.equal(g.equipment.activeAWorthySet()?.id, set.id);
    assert.deepEqual(resolveIds(), [AWORTHY_RESOLVE.id], `${set.name} grants the same single skill`);
  }
});

test('Resolve preserves a saved custom shortcut already using its default', () => {
  const key = AWORTHY_RESOLVE_SHORTCUT;
  const bindings = readShortcutBindings({ G: key });
  assert.equal(keyOwner(bindings, key), 'G');
  assert.equal(shortcutLabel(bindings, key), '');
  assert.equal(shortcutLabel(readShortcutBindings({ G: key, [key]: 'Shift+H' }), key), 'Shift+H');
});

test('A-Worthy Resolve is temporary and breaking the set keeps its shared cooldown', () => {
  const g = hero('swordsman');
  const [vanguard, pathfinder] = AWORTHY_SETS;
  const { id, key } = AWORTHY_RESOLVE;
  const duration = 12000 / TICK_MS, cooldown = 60000 / TICK_MS;
  wearArmour(g, vanguard.pieces);
  assert.equal(key.toLowerCase(), 'shift+v');
  assert.equal(AWORTHY_RESOLVE.cost, 0);
  assert.equal(g.abilityCostText(AWORTHY_RESOLVE), 'free');

  g.player.alive = false;
  g.activateAbility(id);
  assert.ok(!g.abilityActive(id));
  g.player.alive = true;
  g.playerStun = 1;
  g.activateAbility(id);
  assert.ok(!g.abilityActive(id));
  assert.equal(g.abilityCd[id] || 0, 0, 'blocked uses spend no cooldown');
  g.playerStun = 0;
  g.activateAbilityKey('shift+v');
  assert.ok(g.abilityActive(id));
  assert.equal(g.buffMod('dmg'), 0.2);
  assert.equal(g.buffMod('reduce'), 0.15);
  assert.equal(g.abilityCd[id], cooldown);

  const advance = (ticks) => {
    // Cooldowns run on the frame clock since #1205.
    for (let i = 0; i < ticks; i++) { g.tickCount++; g._tickCombatResources(); g._advanceSkillClocks(TICK_MS); }
  };
  advance(duration - 1);
  assert.ok(g.abilityActive(id), 'Resolve lasts until the end of its last full tick');
  advance(1);
  assert.ok(!g.abilityActive(id));
  assert.equal(g.buffMod('dmg'), 0);
  assert.equal(g.buffMod('reduce'), 0);
  assert.equal(g.abilityCd[id], cooldown - duration);
  advance(cooldown - duration);
  g.activateAbility(id);
  assert.ok(g.abilityActive(id));

  g.equipment.clearSlot('head');
  assert.ok(!g.abilityActive(id), 'taking off a required piece immediately ends Resolve');
  assert.ok(!g.currentAbilities().some((ability) => ability.id === id));
  assert.equal(g.buffMod('dmg'), 0);
  assert.equal(g.buffMod('reduce'), 0);
  for (const set of [vanguard, pathfinder]) {
    wearArmour(g, set.pieces);
    g.activateAbility(id);
    assert.ok(!g.abilityActive(id), 're-equipping or switching sets cannot bypass the cooldown');
    assert.equal(g.abilityCd[id], cooldown);
  }
});

test('the three bosses each pay their guaranteed number of crests once per native victory', () => {
  const g = hero('archer');
  let drops;
  g._autoLoot = (loot) => { drops = loot; };
  for (const [npcId, qty] of Object.entries(AWORTHY_CREST_REWARDS)) {
    const def = getNpc(npcId), npc = { def, npcId, x: 0, y: 0 };
    g.rollDrops(npc, true);
    assert.deepEqual(drops.filter(([id]) => id === AWORTHY_CREST), [[AWORTHY_CREST, qty, 'legendary']]);
    assert.ok(g.collection.entries(`boss:${npcId}`).some((e) => e.id === AWORTHY_CREST));
    assert.ok(dropChances(def).some((d) => d.id === AWORTHY_CREST && d.chance === 1 && d.min === qty && d.max === qty));
    g.rollDrops(npc, true, { bonusLoot: true });
    assert.ok(!drops.some(([id]) => id === AWORTHY_CREST));
    g.rollDrops({ ...npc, wave: true }, true);
    assert.ok(!drops.some(([id]) => id === AWORTHY_CREST));
  }
});
