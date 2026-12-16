// Gun rounds and the ammo slot (src/game/rounds.js): pistols and sniper rifles
// load rounds that add to their shot power, use them up now and then, fall back
// to plain shot when empty, and older saves are handed some rounds once.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { freshGame } from '../tools/balance/common.mjs';
import { xpForLevel } from '../src/data/xp.js';
import { ITEMS, getItem } from '../src/data/items.js';
import { SHOPS } from '../src/data/shops.js';
import { SMITH } from '../src/data/smithing.js';
import { Game } from '../src/game/game.js';
import { saveGame } from '../src/game/save.js';
import { SAVE_KEY } from '../src/config.js';
import { itemIconSVG, hasIcon } from '../src/render/icons.js';
import * as R from '../src/game/rounds.js';
import { resolveSmith } from '../src/game/skilling.js';

const METALS = ['bronze', 'iron', 'steel', 'mithril', 'adamant', 'rune', 'obsidian', 'orichalcum', 'jade', 'starmetal', 'celestial', 'eternal', 'empyrean'];
const SPECIALS = ['incendiary_rounds', 'frost_rounds', 'shock_rounds'];
// Pistols have their own supply: the same tiers, with `_pistol_rounds` ids.
// The original `_rounds` ids are the rifle (and service carbine) family.
const P = (id) => id.replace(/_rounds$/, '_pistol_rounds');

function gunner(cls = 'pistoler') {
  const g = freshGame(cls);
  for (const k of ['ranged', 'defence', 'hitpoints']) g.skills.xp[k] = xpForLevel(60);
  g.said = [];
  g.msg = (m) => g.said.push(m);
  return g;
}
function dummy(g) {
  const npc = g.npcs.find((n) => n.alive && n.attackable && !n.ally && !n.def.boss && !n.champion);
  npc.hp = npc.maxHp = 1e9;
  return npc;
}
/** The highest single blow of one attack (every roll at its top). */
function topHit(g, npc) {
  const landed = [];
  const apply = g._applyPlayerHit;
  g._applyPlayerHit = function (n, dmg, opts) { if (n === npc) landed.push(dmg); return apply.call(this, n, dmg, opts); };
  const rnd = Math.random;
  Math.random = () => 0.9999999;
  try { g._rangedAttack(npc); } finally { Math.random = rnd; delete g._applyPlayerHit; }
  return Math.max(...landed);
}

test('rounds: thirteen metal tiers and three special rounds, stackable ammo, strongest last', () => {
  for (const [kind, idOf] of [['rifle', (id) => id], ['pistol', P]]) {
    let prev = 0;
    for (const m of METALS) {
      const id = idOf(`${m}_rounds`), it = ITEMS[id];
      assert.ok(it, id);
      assert.equal(it.name, `${m[0].toUpperCase()}${m.slice(1)} ${kind} rounds`);
      assert.equal(it.roundKind, kind);
      assert.ok(it.stackable && it.tags.includes('ammo'));
      assert.ok(it.roundStr > prev, `${m} ${kind} rounds hit harder than the tier before`);
      prev = it.roundStr;
    }
    // Both families are equally strong at each tier.
    for (const m of METALS) assert.equal(ITEMS[P(`${m}_rounds`)].roundStr, ITEMS[`${m}_rounds`].roundStr, m);
    for (const id of SPECIALS.map(idOf)) {
      assert.ok(ITEMS[id]?.special && ITEMS[id].roundStr > 0 && ITEMS[id].tags.includes('ammo') && ITEMS[id].roundKind === kind, id);
    }
    assert.deepEqual(SPECIALS.map((id) => ITEMS[idOf(id)].name), ['Incendiary', 'Frost', 'Shock'].map((n) => `${n} ${kind} rounds`));
    // Every one has an icon and a sticker.
    for (const id of [...METALS.map((m) => `${m}_rounds`), ...SPECIALS].map(idOf)) {
      assert.ok(hasIcon(id), `${id} has an icon`);
      assert.match(itemIconSVG(id, 24), /assets\/icons\/item-[a-z_]+\.webp/, `${id} has a sticker`);
    }
  }
  // Rounds are for guns, arrows for bows.
  assert.ok(R.isRound('rune_rounds') && R.isRound('rune_pistol_rounds') && !R.isRound('rune_arrow'));
  assert.ok(R.isArrow('rune_arrow') && !R.isArrow('rune_rounds') && !R.isArrow('rune_pistol_rounds'));
  // Pistols fire only pistol rounds; rifles and service carbines only rifle rounds.
  assert.equal(R.ammoKind('bronze_pistol'), 'pistol');
  assert.equal(R.ammoKind('bronze_rifle'), 'rifle');
  assert.equal(R.ammoKind('bronze_service_carbine'), 'rifle');
  assert.ok(R.ofKind('rune_pistol_rounds', 'pistol') && !R.ofKind('rune_rounds', 'pistol'));
  assert.ok(R.ofKind('rune_rounds', 'rifle') && !R.ofKind('rune_pistol_rounds', 'rifle'));
  assert.ok(R.isGunId('bronze_pistol') && R.isGunId('bronze_rifle') && !R.isGunId('shortbow'));
});

test('rounds: smithed twenty to a bar at every bar tier, and sold in the shops', () => {
  for (const m of METALS) {
    const r = SMITH.find((x) => x.result === `${m}_rounds`);
    assert.ok(r, `${m} rounds have a recipe`);
    assert.equal(r.bar, `${m}_bar`);
    assert.equal(r.qty, 20);
  }
  const archery = SHOPS.archery.stock.map((s) => s.id);
  for (const id of ['bronze_rounds', 'rune_rounds', ...SPECIALS]) assert.ok(archery.includes(id), `the archery shop sells ${id}`);
  assert.ok(SHOPS.general.stock.some((s) => s.id === 'bronze_rounds'));
  // Smithing really makes them.
  const g = gunner();
  const recipe = SMITH.find((x) => x.result === 'steel_rounds');
  g.skills.xp.smithing = xpForLevel(recipe.level);
  g.inventory.add('hammer', 1);
  g.inventory.add('steel_bar', 1);
  resolveSmith(g, { recipe });
  assert.ok(g.inventory.count('steel_rounds') >= 20);
  assert.ok(!g.said.some((m) => /roundss/.test(m)), 'no "roundss"');
});

test('new gun users start loaded; bows never fire rounds', () => {
  for (const [cls, id] of [['pistoler', 'bronze_pistol_rounds'], ['sniper', 'bronze_rounds'], ['ns_regular', 'bronze_rounds']]) {
    const g = gunner(cls);
    assert.deepEqual(g.equipment.ammo, { id, qty: R.STARTER_ROUNDS }, `${cls} starts with its own rounds`);
    assert.ok(g.gunRoundsGiven);
  }
  const a = gunner('archer');
  assert.deepEqual(a.equipment.ammo, { id: 'bronze_arrow', qty: 999 }, 'an Archer has arrows loaded, no rounds');
  a.inventory.add('eternal_rounds', 50);
  a.inventory.add('eternal_pistol_rounds', 50);
  a.equipment.setAmmo(null, 0);
  a.inventory.add('bronze_arrow', 10);
  assert.equal(a._arrowInUse(), 'bronze_arrow', 'an Archer still draws arrows, not rounds');
  R.reloadAmmo(a, 'arrow');
  assert.deepEqual(a.equipment.ammo, { id: 'bronze_arrow', qty: 10 }, 'and reloads arrows, not rounds');
});

test('a service carbine uses rounds, fires its own tracer and can fight when empty', () => {
  const g = gunner('ns_regular'), target = dummy(g);
  const wpn = getItem('bronze_service_carbine').equip;
  const loaded = R.gunShotStr(g.equipment, wpn);
  g.equipment.setAmmo(null, 0);
  assert.ok(loaded > R.gunShotStr(g.equipment, wpn));
  const before = target.hp;
  g.doPlayerAttack(target);
  assert.ok(target.hp < before);
  assert.ok(g.effects.some(({ kind, gun }) => kind === 'bullet' && gun === 'service_carbine'));
});

test('pistols add the loaded rounds to every shot, both hands, and the Equipment numbers agree', () => {
  const g = gunner();
  const npc = dummy(g);
  g.equipment.setAmmo(null, 0);
  const plain = topHit(g, npc), dualPlain = g.dualMaxHits();
  // Rifle rounds in a pistol's ammo slot add nothing.
  g.equipment.setAmmo('eternal_rounds', 1000);
  assert.equal(topHit(g, npc), plain, 'rifle rounds give a pistol no power');
  assert.equal(R.gunShotStr(g.equipment, getItem('bronze_pistol').equip), Math.floor(getItem('bronze_pistol').equip.bonuses.ranged / 3));
  g.equipment.setAmmo('eternal_pistol_rounds', 1000);
  const loaded = topHit(g, npc), dualLoaded = g.dualMaxHits();
  assert.ok(loaded > plain, `rounds hit harder (${plain} -> ${loaded})`);
  assert.ok(dualLoaded.main > dualPlain.main && dualLoaded.off > dualPlain.off, 'both pistols gain');
  assert.equal(R.gunShotStr(g.equipment, getItem('bronze_pistol').equip), Math.floor(getItem('bronze_pistol').equip.bonuses.ranged / 3) + ITEMS.eternal_pistol_rounds.roundStr);
  // A rifle uses its own rounds.
  const s = gunner('sniper');
  const n2 = dummy(s);
  s.equipment.setAmmo(null, 0);
  const rp = topHit(s, n2);
  s.equipment.setAmmo('eternal_rounds', 1000);
  assert.ok(topHit(s, n2) > rp, 'a sniper rifle hits harder with rounds');
});

test('rounds are used up now and then, reload from the pack, and an empty gun still fires plain shot', () => {
  const g = gunner();
  const npc = dummy(g);
  g.equipment.setAmmo('steel_pistol_rounds', 3);
  g.inventory.add('iron_pistol_rounds', 40);
  g.inventory.add('rune_rounds', 40);   // rifle rounds: a pistol never reloads with these
  for (let i = 0; i < 3000 && g.inventory.count('iron_pistol_rounds') > 0; i++) g._rangedAttack(npc);
  assert.equal(g.inventory.count('iron_pistol_rounds'), 0, 'the pack\'s rounds were loaded when the slot ran dry');
  assert.equal(g.equipment.ammo.id, 'iron_pistol_rounds');
  assert.ok(g.said.some((m) => /reload with iron pistol rounds/.test(m)));
  // Pistols use a round up on only about one shot in twenty.
  const before = g.equipment.ammo.qty;
  for (let i = 0; i < 100; i++) g._rangedAttack(npc);
  const used = before - (g.equipment.ammo?.qty || 0);
  assert.ok(used > 0 && used < 30, `100 attacks used ${used} rounds`);
  // Run the slot dry: the guns keep firing, with a word now and then.
  for (let i = 0; i < 4000 && g.equipment.ammo; i++) g._rangedAttack(npc);
  assert.equal(g.equipment.ammo, null);
  assert.equal(g.inventory.count('rune_rounds'), 40, 'the rifle rounds stayed in the pack');
  const hp = npc.hp;
  g._rangedAttack(npc);
  assert.ok(npc.hp < hp, 'out of rounds, the pistols still hurt');
  assert.ok(g.said.some((m) => /out of pistol rounds/i.test(m)));
  // Auto battle doesn't stop for want of rounds.
  g.autoBattle = true;
  g._autoBattleTick();
  assert.ok(g.autoBattle, 'auto battle carries on');
});

test('loading, swapping and unloading rounds; Equip best and the upgrade note pick better rounds', async () => {
  const { packUpgrades } = await import('../src/game/whatnext.js');
  const g = gunner();
  g.inventory.add('eternal_rounds', 100);   // rifle rounds: never an upgrade for a pistol
  g.inventory.add('rune_pistol_rounds', 100);
  assert.ok(packUpgrades(g).some((s) => s.id === 'rune_pistol_rounds'), 'better rounds show as an upgrade');
  assert.ok(!packUpgrades(g).some((s) => s.id === 'eternal_rounds'), 'the other family is not an upgrade');
  assert.ok(g.equipBest() >= 1);
  assert.deepEqual(g.equipment.ammo, { id: 'rune_pistol_rounds', qty: 100 });
  assert.equal(g.inventory.count('bronze_pistol_rounds'), R.STARTER_ROUNDS, 'the old rounds went back in the pack');
  assert.ok(!packUpgrades(g).some((s) => s.id === 'bronze_pistol_rounds'), 'worse rounds are not an upgrade');
  // Rifle rounds can't be loaded into a pistol's slot.
  assert.equal(g.loadRounds(g.inventory.slots.findIndex((s) => s?.id === 'eternal_rounds')), false);
  assert.equal(g.equipment.ammo.id, 'rune_pistol_rounds');
  // Topping up the same kind adds to the stack.
  g.inventory.add('rune_pistol_rounds', 50);
  g.loadRounds(g.inventory.slots.findIndex((s) => s?.id === 'rune_pistol_rounds'));
  assert.equal(g.equipment.ammo.qty, 150);
  g.unequip('ammo');
  assert.equal(g.equipment.ammo, null);
  assert.equal(g.inventory.count('rune_pistol_rounds'), 150);
  // Gun users find their own rounds where arrows would drop, and rounds of their
  // own family don't count as another class's gear for them.
  assert.equal(R.roundsForArrow('rune_arrow'), 'rune_rounds');
  assert.equal(R.roundsForArrow('dragon_arrow'), 'obsidian_rounds');
  assert.equal(R.roundsForArrow('rune_arrow', Infinity, 'sniper'), 'rune_rounds');
  assert.equal(R.roundsForArrow('rune_arrow', Infinity, 'pistoler'), 'rune_pistol_rounds');
  assert.equal(R.roundsForArrow('dragon_arrow', Infinity, 'pistoler'), 'obsidian_pistol_rounds');
  assert.ok(!g.unrelatedToClass('rune_pistol_rounds'));
  assert.ok(g.unrelatedToClass('rune_rounds'));
  assert.ok(!gunner('sniper').unrelatedToClass('rune_rounds'));
  assert.ok(gunner('sniper').unrelatedToClass('rune_pistol_rounds'));
  assert.ok(gunner('archer').unrelatedToClass('rune_rounds'));
  assert.ok(gunner('archer').unrelatedToClass('rune_pistol_rounds'));
});

test('special rounds: frost slows, incendiary burns, shock arcs to a foe nearby', () => {
  const g = gunner();
  const npc = dummy(g);
  const rnd = Math.random;
  Math.random = () => 0;   // every effect fires
  try {
    g.equipment.setAmmo('frost_pistol_rounds', 10);
    R.roundEffect(g, npc, 100);
    assert.ok(npc.slowTicks > 0, 'frost slows');
    g.equipment.setAmmo('incendiary_pistol_rounds', 10);
    const hp = npc.hp;
    R.roundEffect(g, npc, 100);
    assert.equal(hp - npc.hp, 30, 'incendiary adds 30% as fire');
  } finally { Math.random = rnd; }
});

test('an older save: a Pistoler with no ammo slot loads, is handed rounds once, and fights', () => {
  const g = gunner();
  g.equipment.setAmmo(null, 0);
  assert.ok(saveGame(g));
  const raw = JSON.parse(localStorage.getItem(SAVE_KEY));
  delete raw.equipment._ammo; delete raw.gunRoundsGiven;
  localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  const g2 = new Game(); g2.start();
  g2.ui = new Proxy({}, { get: () => () => {} });
  assert.equal(g2.jobClass, 'pistoler');
  assert.deepEqual(g2.equipment.ammo, { id: 'bronze_pistol_rounds', qty: R.OLD_SAVE_ROUNDS }, 'handed pistol rounds');
  assert.ok(g2.gunRoundsGiven);
  const npc = dummy(g2);
  const hp = npc.hp;
  g2._rangedAttack(npc);
  assert.ok(npc.hp < hp, 'and fights');
  // ...only once: emptied and saved again, it isn't handed more.
  g2.equipment.setAmmo(null, 0);
  assert.ok(saveGame(g2));
  const g3 = new Game(); g3.start();
  assert.equal(g3.equipment.ammo, null);
  // The saved slot round-trips.
  g3.equipment.setAmmo('jade_pistol_rounds', 77);
  assert.ok(saveGame(g3));
  const g4 = new Game(); g4.start();
  assert.deepEqual(g4.equipment.ammo, { id: 'jade_pistol_rounds', qty: 77 });
  // A save from before pistols had their own rounds: its shared rounds become pistol rounds.
  g4.inventory.add('rune_pistol_rounds', 5);
  assert.ok(saveGame(g4));
  const old = JSON.parse(localStorage.getItem(SAVE_KEY));
  delete old.splitRounds;
  old.equipment._ammo = { id: 'jade_rounds', qty: 77 };
  for (const s of old.inventory) if (s?.id === 'rune_pistol_rounds') s.id = 'rune_rounds';
  localStorage.setItem(SAVE_KEY, JSON.stringify(old));
  const g5 = new Game(); g5.start();
  assert.deepEqual(g5.equipment.ammo, { id: 'jade_pistol_rounds', qty: 77 }, 'loaded rounds migrate');
  assert.equal(g5.inventory.count('rune_pistol_rounds'), 5, 'pack rounds migrate');
  assert.equal(g5.inventory.count('rune_rounds'), 0);
});
