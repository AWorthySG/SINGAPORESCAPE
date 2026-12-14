// The gear-upgrade check after every pickup and level-up (src/ui/whatnextui.js
// watchUpgrades -> whatnext.js firstPackUpgrade -> the ▲ / ▼ marks in
// gearmark.js -> Equip best's plan in bestpick.js -> the full-upgrade scores in
// gearscore.js). A phone profile found it the biggest cost in fights, so it now
// keeps more than it did (its keys hold only the levels that count, a pickup
// weighs only the new piece against the plan, every score is kept across
// plans) and waits out fights. Whatever it keeps, its answers must be the ones
// a fresh look gives: these tests drive pickups and level-ups and compare, at
// every step, with a copy of the game that has kept nothing (Object.create:
// every cache is kept per game object).
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { xpForLevel } from '../src/data/xp.js';
import { ITEMS } from '../src/data/items.js';
import { EQUIP_SLOTS } from '../src/game/equipment.js';
import { equipBestPurpose, gearPlan, upgradeSlots } from '../src/game/bestpick.js';
import { gearMarker } from '../src/game/gearmark.js';
import { firstPackUpgrade, packUpgrades } from '../src/game/whatnext.js';
import { fightOn, nextTrackerGoal, watchUpgrades } from '../src/ui/whatnextui.js';
import { Skills } from '../src/game/skillset.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const keyOf = (s) => `${s.id}|${s.q || ''}`;

function newGame(cls, level, purpose = 'general') {
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  clearSave();
  const g = new Game(); g.start(); g.chooseClass(cls);
  g.ui = new Proxy({ _equipBestPurpose: purpose }, { get: (t, k) => (k in t ? t[k] : () => {}) });
  g.msg = () => {};
  for (const s of Object.keys(g.skills.xp)) g.skills.xp[s] = xpForLevel(level);
  g.skills.xp.woodcutting = xpForLevel(20);
  for (const s of EQUIP_SLOTS) g.equipment.clearSlot(s);
  g.inventory.clear();
  return g;
}

// Gear near the level, worn as Equip best picks it, then a bag of other
// pieces (some Epic), with runes and arrows so every style can attack.
function kitted(cls, level, purpose) {
  const g = newGame(cls, level, purpose);
  for (const id of ['mind_rune', 'air_rune', 'water_rune', 'earth_rune', 'fire_rune', 'chaos_rune', 'death_rune', 'iron_arrow']) g.inventory.add(id, 5000);
  const req = (id) => Math.max(0, ...Object.values(ITEMS[id].equip.req || {}));
  const pool = Object.keys(ITEMS).filter((id) => ITEMS[id].equip && !ITEMS[id].tool && g._canEquipNow(id) && req(id) >= level * 0.3).sort();
  pool.forEach((id, i) => { if (i % 7 === 0) g.inventory.add(id, 1); });
  g.equipBest(purpose);
  for (const s of [...g.inventory.slots]) if (s && ITEMS[s.id].equip) g.inventory.remove(s.id, s.qty, s.q);
  pool.forEach((id, i) => { if (i % 9 === 4) g.inventory.add(id, 1, i % 4 === 3 ? 'epic' : null); });
  // (Weakest first: the lowest requirement.)
  const armour = pool.filter((id) => !['weapon', 'shield'].includes(ITEMS[id].equip.slot) && !g.inventory.count(id) && g.equipment.get(ITEMS[id].equip.slot))
    .sort((a, b) => req(a) - req(b) || (a < b ? -1 : 1));
  const hands = pool.filter((id) => ['weapon', 'shield'].includes(ITEMS[id].equip.slot) && !g.inventory.count(id));
  return { g, armour, hands };
}

/** Everything the check and the bag say: each copy's mark, the pieces called
 *  upgrades, the note's pick (`told`: pieces already mentioned), and Equip
 *  best's plans. */
function verdicts(game, told) {
  const purpose = equipBestPurpose(game), mark = gearMarker(game), marks = {};
  for (const s of game.inventory.slots) if (s && ITEMS[s.id].equip) marks[keyOf(s)] = mark(s.id, s.q);
  const plan = gearPlan(game, purpose);
  const note = firstPackUpgrade(game, (s) => !told.has(keyOf(s)));
  return {
    marks, note: note && keyOf(note), upgrades: packUpgrades(game).map(keyOf),
    plan: plan.gear, slots: [...plan.slots].sort(), general: [...upgradeSlots(game, 'general')].sort(),
  };
}

/** The live answers (from whatever the game kept) against a fresh look. */
function agrees(game, told, step) {
  const live = verdicts(game, told);
  assert.deepEqual(live, verdicts(Object.create(game), told), `${step}: the same as a fresh look`);
  if (live.note) told.add(live.note);
  return live;
}
const level = (g, skill, by = 1) => { g.skills.xp[skill] = xpForLevel(g.skills.level(skill) + by); };

test('pickups: the marks, the note and Equip best\'s plan match a fresh look after every one', () => {
  const { g, armour, hands } = kitted('rogue', 60, 'general');
  const told = new Set();
  agrees(g, told, 'start');
  agrees(g, told, 'nothing new');
  const before = gearPlan(g, 'general');
  // The weakest armour there is: nothing Equip best would pick, so its plan stands.
  g.inventory.add(armour[0], 1);
  agrees(g, told, `a weak ${armour[0]}`);
  assert.equal(gearPlan(g, 'general').gear, before.gear, 'the plan was kept, not made again');
  for (const [i, id] of armour.slice(-4).entries()) {
    g.inventory.add(id, 1, i % 2 ? 'epic' : null);
    agrees(g, told, `a strong ${id}`);
  }
  for (const id of armour.slice(1, 6)) { g.inventory.add(id, 1); agrees(g, told, `${id}`); }
  g.inventory.add(hands[hands.length - 1], 1);
  agrees(g, told, `a hand piece ${hands[hands.length - 1]}`);
  const gone = g.inventory.slots.find((s) => s && ITEMS[s.id].equip && ITEMS[s.id].equip.slot !== 'weapon');
  g.inventory.remove(gone.id, 1, gone.q);
  agrees(g, told, `${gone.id} dropped`);
  g.equipBest('general');
  agrees(g, told, 'after Equip best');
  g.inventory.add(armour[armour.length - 5], 1);
  agrees(g, told, 'a pickup after Equip best');
  g.ui._equipBestPurpose = 'bosses';
  agrees(g, told, 'the button set to Bosses');
  g.inventory.add(armour[2], 1, 'epic');
  agrees(g, told, 'a pickup for Bosses');
});

test('level-ups: the marks and Equip best\'s plan match a fresh look, and only levels that count throw them away', () => {
  const { g, armour } = kitted('wizard', 50, 'bosses');
  const told = new Set();
  agrees(g, told, 'start');
  let calls = 0;
  const real = g._canEquipNow.bind(g);
  g._canEquipNow = (id) => { calls++; return real(id); };
  const marks = () => { const mark = gearMarker(g); for (const s of g.inventory.slots) if (s && ITEMS[s.id].equip) mark(s.id, s.q); };
  marks();
  // XP that brings no level, and a level that a gear score never reads.
  g.skills.xp.magic += 1;
  level(g, 'slayer');
  calls = 0;
  marks();
  assert.equal(calls, 0, 'no copy weighed again');
  agrees(g, told, 'Slayer level');
  // A life skill counts by its perk: Woodcutting adds Physical damage.
  level(g, 'woodcutting');
  agrees(g, told, 'Woodcutting level');
  for (let i = 0; i < 3; i++) { level(g, 'woodcutting', 7); agrees(g, told, `Woodcutting level ${g.skills.level('woodcutting')}`); }
  level(g, 'magic');
  agrees(g, told, 'Magic level');
  level(g, 'defence', 25);
  agrees(g, told, 'Defence levels (armour requirements met)');
  level(g, 'enchanting', 200);
  agrees(g, told, 'Enchanting levels (a second weapon socket)');
  g.inventory.add(armour[armour.length - 1], 1);
  agrees(g, told, 'a pickup after the levels');
  level(g, 'agility', 10);
  agrees(g, told, 'Agility levels (attack speed)');
});

test('a gear score reads only the levels its keys hold', () => {
  // gearscore.js gearLevelsKey keys every kept score, mark and plan on the
  // fighting skills, Agility, the combat level, Enchanting's second socket and
  // the life perks. A score that read another level, or the raw XP, would be
  // kept when it should not: every read made while weighing a bag from scratch
  // is traced here, for each fighting style.
  const allowed = new Set(['attack', 'strength', 'hitpoints', 'defence', 'ranged', 'magic', 'prayer', 'agility', 'enchanting']);
  const { g } = kitted('rogue', 80, 'general');
  const read = new Set();
  let inside = 0;
  const within = (obj, name) => { const f = obj[name]; obj[name] = function (...a) { inside++; try { return f.apply(this, a); } finally { inside--; } }; };
  g.skills.level = function (id) { if (!inside) read.add(`level:${id}`); inside++; try { return Skills.prototype.level.call(this, id); } finally { inside--; } };
  // (The combat level, in the key, reads Agility's and Ranged's XP for its
  // dance share; the life perks' totals are in the key too.)
  for (const name of ['combatLevel', 'rawCombatLevel', 'agilityForCombatRating']) within(g.skills, name);
  within(g, 'lifePerks');
  g.skills.xp = new Proxy(g.skills.xp, { get(t, k) { if (!inside && typeof k === 'string' && k in t) read.add(`xp:${k}`); return t[k]; } });
  for (const [cls, purpose] of [['rogue', 'general'], ['wizard', 'bosses'], ['archer', 'packs'], ['dancer', 'general'], ['merchant', 'packs'], ['monk', 'bosses'], ['zealot', 'general']]) {
    g.jobClass = cls;
    g.ui._equipBestPurpose = purpose;
    verdicts(Object.create(g), new Set());
  }
  g.equipBest('general');
  assert.ok(read.has('level:attack') && read.has('level:magic'), 'the trace sees the reads');
  const extra = [...read].filter((r) => !r.startsWith('level:') || !allowed.has(r.slice(6)));
  assert.deepEqual(extra, [], 'every level read is in the key');
});

test('in a fight the "Wear it" check waits until the fight is over, or the bag shows', async () => {
  const g = newGame('swordsman', 40);
  g.equipment.set('weapon', 'iron_sword');
  let fighting = true, bagOpen = false;
  g._inCombat = () => fighting;
  const pushed = [];
  const ui = { game: g, lane: { push: (n) => pushed.push(n) }, el: { inventory: {} }, _panelHidden: () => !bagOpen };
  watchUpgrades(ui, { settleMs: 0, debounceMs: 0, recheckMs: 5 });
  await wait(10);
  g.inventory.add('mithril_sword', 1);
  g.bus.emit('inventory');
  await wait(40);
  assert.equal(pushed.length, 0, 'nothing weighed mid-fight');
  fighting = false;
  await wait(40);
  assert.equal(pushed.length, 1, 'weighed once the fight is over');
  assert.match(pushed[0].html, /Mithril sword/);
  // Auto battle: waits while you are busy with it; opening the bag goes ahead.
  g.autoBattle = true;
  g.player.moving = true;
  assert.ok(fightOn(g), 'busy in auto battle');
  g.inventory.add('adamant_sword', 1);
  g.bus.emit('inventory');
  await wait(40);
  assert.equal(pushed.length, 1, 'still waiting');
  bagOpen = true;
  await wait(40);
  assert.equal(pushed.length, 2, 'the bag showing: weighed');
  g.player.moving = false;
  g.player.path = [];
  g.player.action = null;
  assert.ok(!fightOn(g), 'auto battle with nothing to do is no fight');
});

test('in a fight the tracker keeps its goal until the fight is over', () => {
  const g = newGame('swordsman', 40);
  let fighting = true;
  g._inCombat = () => fighting;
  const ui = { game: g };
  nextTrackerGoal(ui);
  const kept = ui._wnTrack;
  g.tickCount += 20;
  nextTrackerGoal(ui);
  assert.equal(ui._wnTrack, kept, 'the goal stands mid-fight');
  ui._wnTrack = null;
  nextTrackerGoal(ui);
  assert.ok(ui._wnTrack, 'cleared (a quest step, Equip best), it is worked out again');
  const again = ui._wnTrack;
  fighting = false;
  g.tickCount += 20;
  nextTrackerGoal(ui);
  assert.notEqual(ui._wnTrack, again, 'after the fight it follows the game again');
});
