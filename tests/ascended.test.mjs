// Ascended signature weapons (bossWeapons.js): every class has a signature weapon
// stronger than its plain eternal one, the strongest bosses drop the extra ones,
// and the bosses' first weapons are unchanged.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ITEMS } from '../src/data/items.js';
import { equipmentPower, minimumDropLevel } from '../src/data/dropEquipment.js';
import { ALL_BOSS_IDS, STARTER_BOSS_IDS, getNpc } from '../src/data/npcs.js';
import { CLASSES } from '../src/data/classes.js';
import { ASCENDED, ASCENDED_LEVEL, LATE_SIGS, SIG_BOSSES, SIGNATURE_CLASS, sigDropsFor, sigIdFor, MYTHIC_MULT, TOP_SIGNATURE_MULT, isTopSigBoss } from '../src/data/bossWeapons.js';
import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { codexEntry } from '../src/game/codex.js';
import { Equipment, EQUIP_SLOTS } from '../src/game/equipment.js';
import { effectiveParts } from '../src/game/gear.js';
import { QUALITY, QUALITY_ORDER } from '../src/game/loot.js';
import { MAX_RANK, MASTERY_RANKS, enchantPool, enchantValue } from '../src/game/mastery.js';
import { MAX_REFINE } from '../src/game/refine.js';
import { pickGain } from '../src/game/bestpick.js';
import { xpForLevel, skillXpForLevel } from '../src/data/xp.js';
import { WILDLIFE_BOSSES } from '../src/data/wildlife.js';
import { MONSOON_BOSSES } from '../src/data/monsoonHunts.js';
import { PARADE_BOSSES } from '../src/data/paradeHunts.js';

import { BALANCE } from './balance-gate.mjs';
const FIGHT = ['attack', 'strength', 'ranged', 'magic', 'magicStr', 'dance'];
const power = (it) => FIGHT.reduce((t, k) => t + (it.equip.bonuses[k] || 0), 0);
const eternalOf = (type) => Object.values(ITEMS).filter((it) => it.equip?.weaponType === type && !it.signature && !it.tool && /^eternal_/.test(it.id));

test('every class has a signature weapon stronger than its eternal weapon', () => {
  for (const c of CLASSES) {
    const mine = Object.values(ITEMS).filter((it) => it.signature?.classId === c.id);
    const eternal = eternalOf(c.weapon);
    assert.ok(eternal.length, `${c.name} has an eternal ${c.weapon}`);
    const best = Math.max(...mine.map(power)), top = Math.max(...eternal.map(power));
    assert.ok(best > top * 1.2, `${c.name}: best signature ${best} vs eternal ${top}`);
  }
});

test('ascended weapons: only for classes without one, from bosses of the eternal tier, each boss its own first', () => {
  // Hunts added after the deal (#1143 on) bring designs of their own on top
  // (the Moonvine Empress's priest weapon at 430): the deal counts the rest.
  const later = new Set([...WILDLIFE_BOSSES.filter((b) => b.expansion), ...MONSOON_BOSSES, ...PARADE_BOSSES].map((b) => b.id));
  const served = new Set(SIG_BOSSES.filter((b) => b[1] >= ASCENDED_LEVEL && !later.has(b[0])).map(([id]) => SIGNATURE_CLASS[id]));
  // Classes added after the deal (LATE_SIGS) bring exactly one ascended weapon each.
  const lateAsc = LATE_SIGS.filter((a) => ITEMS[a.id].signature.ascended);
  assert.equal(new Set(lateAsc.map((a) => a.classId)).size, lateAsc.length, 'one ascended weapon per late class');
  assert.equal(served.size + ASCENDED.length + lateAsc.length, CLASSES.length, 'every class exactly covered');
  for (const a of ASCENDED) {
    assert.ok(!served.has(a.classId));
    assert.ok(SIG_BOSSES.find((b) => b[0] === a.boss)[1] >= ASCENDED_LEVEL);
    const it = ITEMS[a.id];
    assert.equal(it.signature.ascended, true);
    assert.equal(it.signature.classId, a.classId);
    assert.match(it.name, /Ascended/);
    assert.deepEqual(sigDropsFor(a.boss)[0], { id: sigIdFor(a.boss), classId: SIGNATURE_CLASS[a.boss] }, 'the boss\'s own weapon first');
    assert.ok(SIG_BOSSES.some(([id]) => sigDropsFor(id).some((s) => s.id === a.id)), `${a.id} has a boss source`);
  }
  // The bosses' first weapons are untouched (names and picks known before).
  assert.equal(ITEMS.sig_jade_dragon.signature.classId, 'wizard');
  assert.ok(!ITEMS.sig_jade_dragon.signature.ascended);
  const original = sigIdFor('goblin_warchief');
  assert.equal(ITEMS[original].signature.boss, 'goblin_warchief');
  assert.ok(minimumDropLevel(original, true) > getNpc('goblin_warchief').level);
  assert.ok(!sigDropsFor('goblin_warchief').some(s => s.id === original));
  assert.ok(ALL_BOSS_IDS.some(boss => sigDropsFor(boss).some(s => s.id === original)));
});

test('the Sniper\'s ascended rifle drops from its boss, and the Codex lists it', () => {
  const a = ASCENDED.find((x) => x.classId === 'sniper');
  assert.ok(a);
  const store = new Map();
  globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  clearSave();
  const g = new Game(); g.start(); g.chooseClass('sniper');
  g.ui = new Proxy({}, { get: () => () => {} });
  let got = [];
  g._autoLoot = (loot) => { got = loot; };
  const [bossId] = SIG_BOSSES.find(([id]) => sigDropsFor(id).some((s) => s.id === a.id));
  const boss = g.npcs.find((n) => n.npcId === bossId);
  assert.ok(boss, `${bossId} is in the world`);
  const rnd = Math.random;
  try { Math.random = () => 0.001; g.rollDrops(boss); } finally { Math.random = rnd; }
  assert.ok(got.some((l) => l[0] === a.id), `drops ${a.id} (${got.map((l) => l[0]).join(', ')})`);
  assert.ok(got.some((l) => l[0] === sigIdFor(bossId)), 'and its own weapon still');
  g.kills = { ...(g.kills || {}), [bossId]: 1 };
  const e = codexEntry(g, bossId);
  assert.ok(e.ascended?.some((x) => x.item === a.id && x.className === 'Sniper'), 'the Codex shows the ascended weapon');
});

// The top signature weapons (from bosses of the eternal tier) must beat any eternal
// weapon a drop or an upgrade can make: quality (up to Mythic), mastery, refine
// stars and enchant lines apply to signature weapons too, so each comparison is
// at the same mastery rank, ★ and lines on both. Measured with Equip best's own
// numbers (effectiveParts: damage per swing beat plus the offensive extras).
const SIG_LVL = Object.fromEntries(SIG_BOSSES.map((b) => [b[0], b[1]]));
const topSigsOf = (classId) => Object.values(ITEMS).filter((it) => it.signature?.classId === classId && SIG_LVL[it.signature.boss] >= ASCENDED_LEVEL);
const reqOf = (it) => Math.max(1, ...Object.values(it.equip.req || {}));
/** The class's highest weapon of its type through the Eternal tier. */
function eternalFor(type) {
  const plain = Object.values(ITEMS).filter((it) => it.equip?.slot === 'weapon' && it.equip.weaponType === type
    && !it.signature && !it.fieldBase && !it.tool && !it.aworthy && !it.highTier);
  const top = Math.max(...plain.map(reqOf));
  return plain.filter((it) => reqOf(it) === top);
}
function offence(id, q, rank, refine, lines) {
  const e = new Equipment(null);
  if (rank) e.setMastery(id, MASTERY_RANKS[rank].xp);
  if (refine) e.refines[id] = refine;
  e.enchants[id] = lines.map((k) => ({ stat: k, value: enchantValue(id, k) }));
  return effectiveParts(id, e, ITEMS[id].equip.combatType || 'melee', 'main', q).offence;
}

test('top signature weapons: their multiplier is built on the Mythic quality step', () => {
  const best = Math.max(...QUALITY_ORDER.map((q) => QUALITY[q].gain));
  assert.equal(MYTHIC_MULT, 1 + best, 'MYTHIC_MULT is the top quality\'s multiplier');
  assert.ok(TOP_SIGNATURE_MULT > MYTHIC_MULT * 1.05, `x${TOP_SIGNATURE_MULT} clears a Mythic copy's x${MYTHIC_MULT}`);
  assert.ok(isTopSigBoss('jade_dragon') && isTopSigBoss('jenglot_sovereign') && !isTopSigBoss('drowned_admiral'));
  // Compare core stats before the two-handed grip, quality and upgrades.
  for (const it of Object.values(ITEMS).filter((x) => x.signature)) {
    const b = ITEMS[it.signature.base].equip, tier = equipmentPower(it.id);
    const mult = isTopSigBoss(it.signature.boss) ? TOP_SIGNATURE_MULT : tier <= 40 ? 1.5 : tier <= 80 ? 1.4 : 1.3;
    const bonus = tier <= 40 ? 5 : tier <= 80 ? 3 : 0;
    if (bonus) {
      assert.ok(it.equip.bonuses.bossDmg >= (b.bonuses.bossDmg || 0) + bonus, it.id);
      assert.ok(it.examine.includes('+' + bonus + '% damage against bosses and champions'), it.id);
      assert.deepEqual(it.equip.req, b.req);
    }
    for (const k of ['attack', 'strength', 'ranged', 'magic', 'magicStr', 'dance']) {
      const base = (b.bonuses[k] || 0) - (b.grip?.[k] || 0), mine = (it.equip.bonuses[k] || 0) - (it.equip.grip?.[k] || 0);
      if (base) assert.equal(mine, Math.round(base * mult), `${it.id} ${k} x${mult}`);
    }
  }
});

test('each starter lair still offers stronger signatures inside its own drop limit', () => {
  for (const boss of STARTER_BOSS_IDS) {
    const drops = sigDropsFor(boss);
    assert.ok(drops.length >= 4, boss);
    for (const { id } of drops) {
      assert.ok(minimumDropLevel(id, true) <= getNpc(boss).level, id);
      assert.ok(ITEMS[id].equip.bonuses.bossDmg >= 5, id);
      assert.ok(power(ITEMS[id]) > power(ITEMS[ITEMS[id].signature.base]), id);
    }
  }
});

test('every class: a plain top signature weapon beats a Mythic eternal one, and keeps 15% at equal quality, at any upgrade', BALANCE, () => {
  for (const c of CLASSES) {
    const sigs = topSigsOf(c.id), eternals = eternalFor(c.weapon);
    assert.ok(sigs.length, `${c.name} has a top signature weapon`);
    assert.ok(eternals.length, `${c.name} has an eternal ${c.weapon}`);
    for (const sig of sigs) assert.deepEqual(sig.equip.req, ITEMS[sig.signature.base].equip.req, `${sig.id} needs no more than its base`);
    const lineSets = [[], ...enchantPool(eternals[0].id).map((k) => [k, k, k])];
    for (const rank of [0, 3, 6, MAX_RANK]) for (const ref of [0, 9, MAX_REFINE]) for (const lines of lineSets) {
      const at = `rank ${rank}, ★${ref}, lines ${lines.join('+') || 'none'}`;
      const best = (q) => Math.max(...sigs.map((s) => offence(s.id, q, rank, ref, lines)));
      const et = (q) => Math.max(...eternals.map((e) => offence(e.id, q, rank, ref, lines)));
      assert.ok(best(null) > et('mythic'), `${c.name}: plain ${best(null)} vs Mythic eternal ${et('mythic')} (${at})`);
      for (const q of [null, ...QUALITY_ORDER]) assert.ok(best(q) >= et(q) * 1.15, `${c.name}: ${q || 'plain'} ${best(q)} vs ${et(q)} (${at})`);
    }
  }
});

test('Equip best swaps a Mythic eternal weapon for a plain top signature one, and never back', () => {
  const store = new Map();
  globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  for (const cls of ['swordsman', 'sniper', 'wizard']) {
    clearSave();
    const g = new Game(); g.start(); g.chooseClass(cls);
    g.ui = new Proxy({}, { get: () => () => {} });
    for (const s of Object.keys(g.skills.xp)) g.skills.xp[s] = skillXpForLevel(g.skills, s, 300);
    for (const s of EQUIP_SLOTS) g.equipment.clearSlot(s);
    g.inventory.clear();
    const c = CLASSES.find((x) => x.id === cls), et = eternalFor(c.weapon)[0].id, sig = topSigsOf(cls)[0].id;
    g.equipment.set('weapon', et, 'mythic');
    g.inventory.add(sig, 1);
    // Equip best plans for 'general', which only takes up a staff you can cast with.
    if (cls === 'wizard') { g.inventory.add('air_rune', 100); g.inventory.add('mind_rune', 100); }
    const p = pickGain(g, g.inventory.slots.find((s) => s?.id === sig));
    assert.ok(p && p.rank > 0, `${cls}: the plain ${sig} is an upgrade on a Mythic ${et}`);
    g.equipBest();
    assert.equal(g.equipment.get('weapon'), sig, `${cls}: Equip best wears the signature weapon`);
    g.inventory.add(et, 1, 'mythic');
    const back = pickGain(g, g.inventory.slots.find((s) => s?.id === et));
    assert.ok(!back || back.rank <= 0, `${cls}: a Mythic ${et} doesn't replace it`);
  }
});
