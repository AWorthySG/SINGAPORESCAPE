// Arrows (the owner's call, December 2026). Arrows multiply a bow's Ranged
// damage by 1 + arrowDmg instead of adding strength: every arrow gives the bow
// the bronze arrow's strength, so a bronze arrow hits exactly as it always did.
// Every shot uses an arrow up (the Quiver Master perk may still save one), each
// counted on the monster it was shot at; half of them come back, with its loot,
// when it dies. Arrows in a monster that gets away are lost. Guns' rounds and
// weapons that need no ammo are unchanged.
// Bows fire from the ammo slot, as guns do (rounds.js): arrows load there,
// reload from the pack's best when it runs dry, and are kept in saves.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { setupClass } from '../tools/balance/classlab.mjs';
import { NPC } from '../src/game/npc.js';
import { Game, ARROW_RECOVERY, SHORTBOW_ARROWS } from '../src/game/game.js';
import { clearSave, saveGame } from '../src/game/save.js';
import { SAVE_KEY } from '../src/config.js';
import { playerRangedVsNpc, arrowShot, BOW_ARROW_STR } from '../src/game/combat.js';
import { maxHitNow } from '../src/game/statsheet.js';
import { gunShotStr, isArrow, ROUND_SPEND } from '../src/game/rounds.js';
import { ITEMS, getItem } from '../src/data/items.js';
import { xpForLevel } from '../src/data/xp.js';
import { ARTICLE_BY_ID, articleBlocks } from '../src/data/compendium.js';

const PCT = {
  bronze_arrow: 0, iron_arrow: 0.04, steel_arrow: 0.08, mithril_arrow: 0.12, adamant_arrow: 0.18, rune_arrow: 0.25,
  dragon_arrow: 0.35, jade_arrow: 0.45, starmetal_arrow: 0.6, eternal_arrow: 0.8, empyrean_arrow: 0.9,
};

/** A monster that stands still and never hits back. */
function dummy(g, dx, dy, hp = 1e7) {
  const n = new NPC('goblin', g.player.x + dx, g.player.y + dy, 0, { aggressive: false });
  n.def = { ...n.def, maxHp: hp };
  n.maxHp = n.hp = hp;
  n.tick = () => {};
  return n;
}

/** Only these arrows, loaded in the ammo slot, and an empty pack. */
function quiverOf(g, id, qty) {
  g.inventory.slots = g.inventory.slots.map(() => null);
  g.equipment.setAmmo(id, qty);
}

/** The Quiver Master perk held at 0: no shot is saved. */
function noArrowSave(g) {
  const perkMods = g.perkMods.bind(g);
  g.perkMods = (mode) => ({ ...perkMods(mode), arrowSave: 0 });
}

/** One shot at `n` with every roll at its top (no crits, no procs): the damage it does. */
function topShot(g, arrow, n) {
  quiverOf(g, arrow, 50);
  n.hp = n.maxHp;
  g.npcs = [n];
  const save = Math.random; Math.random = () => 0.999999;
  try { g._rangedAttack(n); } finally { Math.random = save; }
  return n.maxHp - n.hp;
}

/** Recovered arrows waiting on the ground: their total, then sweep them away. */
function takeRecovered(g) {
  const gis = g.world.groundItems.filter((gi) => gi.recovered);
  for (const gi of gis) g.world.removeGroundItem(gi);
  return gis.reduce((a, gi) => a + gi.qty, 0);
}

test('every arrow carries the owner\'s damage bonus and says so', () => {
  const arrows = Object.keys(ITEMS).filter((id) => ITEMS[id].arrowStr != null || isArrow(id));
  assert.deepEqual(arrows.sort(), Object.keys(PCT).sort(), 'every arrow is in the table');
  for (const [id, pct] of Object.entries(PCT)) {
    const it = getItem(id);
    assert.equal(it.arrowDmg, pct, `${id}: +${pct * 100}%`);
    assert.ok(typeof it.arrowStr === 'number', `${id} keeps its arrowStr (arrows are still ranked by it)`);
    assert.ok(it.examine.includes(`+${Math.round(pct * 100)}% Ranged damage`), `${id}'s examine shows its bonus`);
    assert.deepEqual(arrowShot(it), [BOW_ARROW_STR, 1 + pct]);
  }
  // Better arrows still rank higher (game.js _bestAmmoIdx fires the best first).
  const ranked = Object.keys(PCT).sort((a, b) => ITEMS[a].arrowStr - ITEMS[b].arrowStr);
  assert.deepEqual(ranked, Object.keys(PCT));
  assert.equal(BOW_ARROW_STR, ITEMS.bronze_arrow.arrowStr, 'a bow\'s base strength is the bronze arrow\'s');
  assert.deepEqual(arrowShot(null), [0, 1], 'no arrow: no strength, no bonus');
  // The Compendium's arrow table is built from the same data.
  const table = articleBlocks(ARTICLE_BY_ID.arrows).find((b) => b.table)?.table;
  assert.deepEqual(table.rows.map((r) => r[1]), Object.values(PCT).map((p) => `+${Math.round(p * 100)}%`));
});

test('a bronze arrow hits exactly as hard as before; rune about 25% harder', () => {
  const g = setupClass('archer', 99);
  const eq = g.equipment, style = g.player.rangedStyle;
  // The bow's formula at every level: bronze through the new path matches the
  // old one (arrowStr added, no multiplier), and rune is a quarter up.
  for (const lvl of [1, 40, 99, 150, 300, 600]) {
    const sk = { ranged: lvl };
    const before = playerRangedVsNpc(sk, eq, style, {}, ITEMS.bronze_arrow.arrowStr, 'main').max;
    const [s, m] = arrowShot(ITEMS.bronze_arrow);
    assert.equal(playerRangedVsNpc(sk, eq, style, {}, s, 'main', m).max, before, `Ranged ${lvl}: bronze unchanged`);
    const [rs, rm] = arrowShot(ITEMS.rune_arrow);
    const rune = playerRangedVsNpc(sk, eq, style, {}, rs, 'main', rm).max;
    assert.ok(Math.abs(rune - before * 1.25) <= 1, `Ranged ${lvl}: rune ${rune} is bronze ${before} x1.25`);
  }
  // At Ranged 99 with a magic shortbow and a rune quiver, in a new Archer's
  // armour (the owner's numbers).
  const worn = { ...eq.slots };
  for (const slot of Object.keys(eq.slots)) eq.slots[slot] = null;
  Object.assign(eq.slots, { weapon: 'magic_shortbow', shield: 'rune_quiver', head: 'coif', body: 'studded_body', legs: 'leather_chaps' });
  const at99 = (a) => { const [s, m] = arrowShot(getItem(a)); return playerRangedVsNpc({ ranged: 99 }, eq, style, {}, s, 'main', m).max; };
  assert.equal(at99('bronze_arrow'), 61);
  assert.equal(at99('rune_arrow'), 76);
  Object.assign(eq.slots, worn);
  // The stat sheet and a real shot agree, at two Ranged levels.
  for (const lvl of [99, 300]) {
    g.skills.xp.ranged = xpForLevel(lvl);
    quiverOf(g, 'bronze_arrow', 50);
    const sheetBronze = maxHitNow(g);
    assert.equal(sheetBronze.base, Math.round(playerRangedVsNpc(g.skills, eq, style, {}, ITEMS.bronze_arrow.arrowStr, 'main').max * g.prayerMult().ranged),
      `Ranged ${lvl}: the stat sheet's bronze hit is the old formula's`);
    quiverOf(g, 'rune_arrow', 50);
    const sheetRune = maxHitNow(g);
    assert.ok(Math.abs(sheetRune.base / sheetBronze.base - 1.25) < 0.03, `Ranged ${lvl}: the sheet shows rune +25%`);
    assert.ok(sheetRune.parts.some(([label, v]) => label === 'Rune arrows' && v === '×1.25'), 'the sheet names the arrow\'s bonus');
    const n = dummy(g, 3, 0);
    const bronze = topShot(g, 'bronze_arrow', n), vsBronze = maxHitNow(g, { npc: n }).max;
    const rune = topShot(g, 'rune_arrow', n), vsRune = maxHitNow(g, { npc: n }).max;
    assert.equal(bronze, vsBronze * SHORTBOW_ARROWS, `Ranged ${lvl}: a bronze spread hits as the sheet says`);
    assert.equal(rune, vsRune * SHORTBOW_ARROWS, `Ranged ${lvl}: a rune spread hits as the sheet says`);
    assert.ok(Math.abs(rune / bronze - 1.25) < 0.04, `Ranged ${lvl}: a rune shot does ~25% more (${bronze} -> ${rune})`);
  }
});

test('guns and weapons that need no ammo ignore arrows', () => {
  const g = setupClass('pistoler', 99);
  const eq = g.equipment, wpn = getItem(eq.get('weapon')).equip;
  assert.ok(wpn.noAmmo);
  const gun = Math.round(playerRangedVsNpc(g.skills, eq, g.player.rangedStyle, {}, gunShotStr(eq, wpn), 'main').max * g.prayerMult().ranged);
  assert.equal(maxHitNow(g).base, gun, 'a pistol hits with its own power plus its rounds');
  g.inventory.add('empyrean_arrow', 100);
  assert.equal(maxHitNow(g).base, gun, 'arrows in the pack change nothing');
  assert.equal(maxHitNow(g).parts.some(([label]) => /arrow/i.test(label)), false);
  assert.deepEqual(ROUND_SPEND, { pistol: 0.05, rifle: 0.2, service_carbine: 0.125 }, 'rounds keep their own spend rates');
  assert.equal(ITEMS.rune_rounds.roundStr, 16);
});

test('every shot uses an arrow, counted on the monster it was shot at', () => {
  const g = setupClass('archer', 20);
  noArrowSave(g);
  quiverOf(g, 'rune_arrow', 500);
  const tgt = dummy(g, 3, 0);
  let splats = 0;
  const splat = g.addHitsplat.bind(g);
  g.addHitsplat = (e, dmg, opts = {}) => { if (e === tgt && !opts.text && dmg >= 1) splats++; return splat(e, dmg, opts); };
  g.npcs = [tgt];
  for (let i = 0; i < 30; i++) g._rangedAttack(tgt);
  const used = 500 - g.equipment.ammo.qty;
  assert.ok(used >= 30, `every shot used an arrow (${used} for 30 shots)`);
  assert.equal(splats, used * SHORTBOW_ARROWS, 'a shortbow\'s spread of three costs one arrow');
  assert.deepEqual(tgt.arrowsIn, { rune_arrow: used }, 'each one is counted on the target');
});

test('half the arrows come back when the monster dies, with its loot', () => {
  const g = setupClass('archer', 20);
  noArrowSave(g);
  const said = [];
  g.msg = (t) => said.push(t);
  quiverOf(g, 'rune_arrow', 500);
  // Shoot a monster until it falls, the real way (the tick loop).
  const tgt = dummy(g, 3, 0, 400);
  let atKill = null;
  const kill = g.killNpc.bind(g);
  g.killNpc = (n, o) => { if (n === tgt) atKill = { left: g.equipment.ammo.qty, shot: { ...n.arrowsIn } }; return kill(n, o); };
  g.npcs = [tgt];
  g.player.clearAction(); g.attackNpc(tgt);
  for (let i = 0; i < 80 && tgt.alive; i++) { g.player.hp = g.maxHp(); g.update(600); }
  assert.ok(atKill, 'the monster died');
  const used = 500 - atKill.left;
  assert.deepEqual(atKill.shot, { rune_arrow: used }, 'every arrow used was in it');
  assert.equal(tgt.arrowsIn, undefined, 'its count is spent');
  const pile = g.world.groundItems.filter((gi) => gi.recovered);
  assert.equal(pile.length, 1, 'the arrows join its drop pile');
  assert.ok(pile[0].fromKill && pile[0].x === tgt.x && pile[0].y === tgt.y);
  for (let i = 0; i < 4; i++) { g.player.hp = g.maxHp(); g.update(600); }
  const back = g.equipment.ammo.qty - atKill.left;
  assert.ok(back === Math.floor(used / 2) || back === Math.ceil(used / 2), `${back} of ${used} came back`);
  assert.equal(g.inventory.count('rune_arrow'), 0, 'into the ammo slot, which holds the same arrows');
  assert.ok(said.includes(`You pick up ${back} rune arrow${back > 1 ? 's' : ''}.`), 'one short line says so');
  assert.ok(!said.some((t) => /^You loot:.*Rune arrow/.test(t)), 'and the loot line does not repeat it');

  // Many kills: 10 arrows always give back 5; an odd count averages half.
  assert.equal(ARROW_RECOVERY, 0.5);
  for (let i = 0; i < 20; i++) {
    const n = dummy(g, 2, 0, 10);
    n.arrowsIn = { rune_arrow: 10 };
    g.npcs = [n];
    g.killNpc(n);
    assert.equal(takeRecovered(g), 5, 'a monster shot with 10 arrows gives back 5');
  }
  let sum = 0;
  const trials = 2000;
  for (let i = 0; i < trials; i++) {
    const n = { x: g.player.x, y: g.player.y, arrowsIn: { rune_arrow: 7 } };
    g._recoverArrows(n);
    const got = takeRecovered(g);
    assert.ok(got === 3 || got === 4, 'half of 7, rounded up or down');
    sum += got;
  }
  assert.ok(Math.abs(sum / trials - 3.5) < 0.1, `7 arrows give back 3.5 on average (${sum / trials})`);
});

test('arrows in a monster that resets or respawns are lost', () => {
  const g = setupClass('archer', 20);
  // A real monster (it thinks for itself) dragged out past its leash.
  const n = new NPC('goblin', g.player.x + 3, g.player.y, 2, { aggressive: false });
  n.arrowsIn = { rune_arrow: 12 };
  n.target = g.player;
  n.x = n.tx = n.spawnX + 40;
  g.npcs = [n];
  n.tick(g);
  assert.equal(n.target, null, 'it gave up the chase');
  assert.equal(n.arrowsIn, undefined, 'and the arrows in it are lost');
  g.killNpc(n);
  assert.equal(takeRecovered(g), 0, 'killing it later gives none back');
  // One that dies with arrows in it and comes back carries none.
  const m = dummy(g, 2, 0, 10);
  m.arrowsIn = { rune_arrow: 6 };
  m.die(); m.respawn();
  assert.equal(m.arrowsIn, undefined);
});

/** A fresh character of `cls` (its own save store), saying what it says into `g.said`. */
function fresh(cls) {
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  clearSave();
  const g = new Game(); g.start(); g.chooseClass(cls);
  g.ui = new Proxy({}, { get: () => () => {} });
  g.said = [];
  g.msg = (t) => g.said.push(t);
  return g;
}
const slotOf = (g, id) => g.inventory.slots.findIndex((s) => s?.id === id);

test('bows load arrows in the ammo slot, fire from it, reload from the pack and swap', () => {
  for (const cls of ['archer', 'ranger']) {
    const g = fresh(cls);
    assert.deepEqual(g.equipment.ammo, { id: 'bronze_arrow', qty: 999 }, `a new ${cls} starts with its arrows loaded`);
    assert.equal(g.inventory.count('bronze_arrow'), 0, '...not in the pack');
  }
  const g = fresh('archer');
  noArrowSave(g);
  // Equipping arrows from the pack loads them; the loaded ones go back to the pack.
  g.inventory.add('rune_arrow', 2);
  g.equipItem(slotOf(g, 'rune_arrow'));
  assert.deepEqual(g.equipment.ammo, { id: 'rune_arrow', qty: 2 });
  assert.equal(g.inventory.count('bronze_arrow'), 999, 'the bronze arrows went back to the pack');
  assert.equal(g.inventory.count('rune_arrow'), 0);
  assert.equal(maxHitNow(g).parts.find(([label]) => /arrows$/.test(label))?.[0], 'Rune arrows', 'the sheet reads the loaded arrows');
  // It fires the loaded arrows, and reloads the pack's best when they run out.
  const n = dummy(g, 3, 0);
  g.npcs = [n];
  g._rangedAttack(n);
  assert.deepEqual(g.equipment.ammo, { id: 'rune_arrow', qty: 1 }, 'a shot uses a loaded arrow');
  assert.equal(g._shotAmmo, 'rune_arrow', 'and draws a rune arrow');
  g._rangedAttack(n);
  assert.deepEqual(g.equipment.ammo, { id: 'bronze_arrow', qty: 999 }, 'the empty slot reloads from the pack');
  assert.ok(g.said.includes('You reload with bronze arrows.'));
  assert.deepEqual(n.arrowsIn, { rune_arrow: 2 });
  g._rangedAttack(n);
  assert.equal(g.equipment.ammo.qty, 998);
  // Equip best loads better arrows from the pack.
  g.inventory.add('iron_arrow', 50);
  g.equipBest();
  assert.deepEqual(g.equipment.ammo, { id: 'iron_arrow', qty: 50 }, 'Equip best loads the better arrows');
  assert.equal(g.inventory.count('bronze_arrow'), 998);
  // Unloading puts them in the pack; a bow with nothing at all can't shoot.
  g.unequip('ammo');
  assert.equal(g.equipment.ammo, null);
  assert.equal(g.inventory.count('iron_arrow'), 50);
  g.inventory.clear();
  g.said.length = 0;
  const hp = n.hp;
  g._rangedAttack(n);
  assert.equal(n.hp, hp);
  assert.ok(g.said.includes('You have no arrows left.'));
  // A bow keeps arrows: rounds left in the slot make way for arrows when it is wielded.
  g.equipment.setAmmo('rune_rounds', 40);
  g.inventory.add('steel_arrow', 30);
  g.inventory.add(g.equipment.get('weapon'), 1);
  g.equipItem(slotOf(g, g.equipment.get('weapon')));
  assert.deepEqual(g.equipment.ammo, { id: 'steel_arrow', qty: 30 }, 'the bow loads arrows');
  assert.equal(g.inventory.count('rune_rounds'), 40, 'the rounds are kept in the pack');
});

test('a gun keeps rounds: arrows in the slot go back to the pack', () => {
  const g = fresh('sniper');
  const rifle = g.equipment.get('weapon');
  g.equipment.setAmmo('rune_arrow', 25);
  g.inventory.add('iron_rounds', 100);
  g.inventory.add(rifle, 1);
  g.equipItem(slotOf(g, rifle));
  assert.deepEqual(g.equipment.ammo, { id: 'iron_rounds', qty: 100 }, 'the gun loads rounds');
  assert.equal(g.inventory.count('rune_arrow'), 25, 'the arrows are kept in the pack');
  // With no rounds to load, the arrows still go back to the pack, and the gun fires plain shot.
  g.inventory.clear();
  g.equipment.setAmmo('rune_arrow', 5);
  g.inventory.add(rifle, 1);
  g.equipItem(slotOf(g, rifle));
  assert.equal(g.equipment.ammo, null);
  assert.equal(g.inventory.count('rune_arrow'), 5);
});

test('loaded arrows are saved; an old save with arrows only in the pack still fires', () => {
  const g = fresh('archer');
  g.equipment.setAmmo('jade_arrow', 77);
  assert.ok(saveGame(g));
  const g2 = new Game(); g2.start();
  assert.deepEqual(g2.equipment.ammo, { id: 'jade_arrow', qty: 77 }, 'loaded arrows round-trip');
  // A save from before arrows went in the ammo slot: they were all in the pack.
  g.equipment.setAmmo(null, 0);
  g.inventory.clear();
  g.inventory.add('mithril_arrow', 300);
  assert.ok(saveGame(g));
  const raw = JSON.parse(localStorage.getItem(SAVE_KEY));
  delete raw.equipment._ammo;
  localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  const g3 = new Game(); g3.start();
  g3.ui = new Proxy({}, { get: () => () => {} });
  assert.equal(g3.jobClass, 'archer');
  assert.equal(g3.equipment.ammo, null, 'nothing loaded yet');
  assert.equal(g3.inventory.count('mithril_arrow'), 300);
  const n = dummy(g3, 3, 0);
  g3.npcs = [n];
  g3._rangedAttack(n);
  assert.ok(n.hp < n.maxHp, 'it fires');
  assert.equal(g3.equipment.ammo?.id, 'mithril_arrow', 'its arrows loaded on the first shot');
  assert.equal(g3.inventory.count('mithril_arrow'), 0);
});
