// Wear it notes point to gear that wins both the base comparison and the
// Equip best check. Equip best settles on the strongest potential upgrades.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { ITEMS } from '../src/data/items.js';
import { xpForLevel, skillXpForLevel } from '../src/data/xp.js';
import { packUpgrades } from '../src/game/whatnext.js';
import { upgradeSlots, wouldWear } from '../src/game/bestpick.js';
import { compareGear, isUpgrade } from '../src/game/gear.js';

function newGame(cls) {
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  clearSave();
  const g = new Game(); g.start(); g.chooseClass(cls);
  g.ui = new Proxy({}, { get: () => () => {} });
  for (const s of Object.keys(g.skills.xp)) g.skills.xp[s] = skillXpForLevel(g.skills, s, 60);
  return g;
}
// Rings, amulets, capes and the class's own armour pieces at mixed tiers, styles and stats.
const pool = (g) => Object.keys(ITEMS).filter((id) => {
  const eq = ITEMS[id].equip;
  return eq && !ITEMS[id].tool && ['ring', 'amulet', 'cape', 'hands', 'feet'].includes(eq.slot) && g._canEquipNow(id);
});

for (const cls of ['swordsman', 'sniper', 'wizard']) {
  test(`${cls}: every piece called an upgrade is one Wear it puts on`, () => {
    const g = newGame(cls);
    const ids = pool(g);
    assert.ok(ids.length > 10, `${ids.length} pieces to try`);
    for (let k = 0; k < ids.length; k += Math.ceil(ids.length / 24)) g.inventory.add(ids[k], 1);
    for (let round = 0; round < 30; round++) {
      const ups = packUpgrades(g);
      if (!ups.length) break;
      const n = g.equipBest();
      assert.ok(n > 0, `${cls}: ${ups.map((s) => s.id).join(', ')} called upgrades, but Wear it put nothing on`);
    }
    g.equipBest();
    assert.deepEqual(packUpgrades(g).map((s) => s.id), [], 'nothing left called an upgrade');
    assert.equal(upgradeSlots(g).size, 0, 'the Gear badge agrees with Equip best');
    for (const s of g.inventory.slots) if (s && ITEMS[s.id].equip) {
      assert.ok(!wouldWear(g, s), `${s.id} is now weaker at full upgrades`);
    }
  });
}

test('the Wear it note names the amulet the button puts on, and no other', () => {
  // A level 220 Pistoler's one-slot rule weighs armour pierce against a boss's
  // armour on every foe and ranked the Orichalcum amulet first. The button's
  // general plan weighs ordinary monsters at their own armour and keeps the
  // Star amulet, so the note stayed up and Wear it put nothing on.
  const g = newGame('pistoler');
  for (const s of Object.keys(g.skills.xp)) g.skills.xp[s] = skillXpForLevel(g.skills, s, 220);
  g.inventory.add('orichalcum_amulet', 1);
  g.inventory.add('star_amulet', 1);
  assert.deepEqual(packUpgrades(g).map((s) => s.id), ['star_amulet']);
  assert.equal(g.equipBest(), 1);
  assert.equal(g.equipment.get('amulet'), 'star_amulet');
  assert.deepEqual(packUpgrades(g).map((s) => s.id), [], 'no note Wear it would not act on');
});

test('a stronger weapon of another type is weighed in its tooltip but not called an upgrade', () => {
  const g = newGame('swordsman');
  g.equipment.set('weapon', 'bronze_sword');
  const cmp = compareGear('eternal_longsword', g.equipment, null, null, g.combatMode());
  assert.equal(cmp.verdict, 'upgrade', 'the tooltip still says how it compares');
  assert.ok(cmp.otherType);
  assert.ok(!isUpgrade(cmp), 'no green arrow: Wear it keeps to the sword');
});
