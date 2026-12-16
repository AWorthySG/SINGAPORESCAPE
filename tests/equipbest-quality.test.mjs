// Gear scoring uses the damage a piece contributes to the combat loadout.
// Equip Best scores at maximum refinement and enchantments, current scoring
// uses invested upgrades, and inventory comparisons use base stats.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { xpForLevel, skillXpForLevel } from '../src/data/xp.js';
import { EQUIP_SLOTS } from '../src/game/equipment.js';
import { compareGear } from '../src/game/gear.js';
import { pickGain, upgradeSlots } from '../src/game/bestpick.js';
import { gearMarkOf } from '../src/game/gearmark.js';
import { gearComparison } from '../src/game/gearcomparison.js';
import { currentDps, fullyUpgradedScore, gearScore, tryOn } from '../src/game/gearscore.js';
import { enchantPool, enchantValue } from '../src/game/mastery.js';
import { MAX_REFINE } from '../src/game/refine.js';
import { maxHitNow } from '../src/game/statsheet.js';

function newGame(cls, level = 300) {
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  clearSave();
  const g = new Game(); g.start(); g.chooseClass(cls);
  g.ui = new Proxy({}, { get: () => () => {} });
  for (const s of Object.keys(g.skills.xp)) g.skills.xp[s] = skillXpForLevel(g.skills, s, level);
  for (const s of EQUIP_SLOTS) g.equipment.clearSlot(s);
  g.inventory.clear();
  return g;
}

/** The real damage per beat with `id` (quality `q`) in hand, measured by wearing it. */
function dpsOf(g, id, q) {
  const was = g.equipment.get('weapon'), wq = g.equipment.qualityIn('weapon');
  g.equipment.set('weapon', id, q);
  const d = currentDps(g), max = maxHitNow(g).max;
  g.equipment.set('weapon', was, wq);
  return { d, max };
}

// Reference: actually try each legal set of three lines at +15 and read DPS
// (for `purpose`, as Equip best weighs it; a weapon unless `slot` says otherwise).
function maximumDps(g, id, q, slot = 'weapon', purpose = 'legacy') {
  const eq = g.equipment;
  const before = eq.serialize();
  const dps = tryOn(g, slot, id, q, () => {
    const lines = enchantPool(id).map((stat) => ({ stat, value: enchantValue(id, stat) }));
    const refine = eq.refines[id], enchants = eq.enchants[id];
    eq.refines[id] = MAX_REFINE;
    let highest = 0;
    try {
      for (let i = 0; i < lines.length; i++) {
        for (let j = i; j < lines.length; j++) {
          for (let k = j; k < lines.length; k++) {
            eq.enchants[id] = [lines[i], lines[j], lines[k]];
            highest = Math.max(highest, currentDps(g, purpose));
          }
        }
      }
    } finally {
      if (refine == null) delete eq.refines[id]; else eq.refines[id] = refine;
      if (enchants == null) delete eq.enchants[id]; else eq.enchants[id] = enchants;
    }
    return highest;
  });
  assert.deepEqual(eq.serialize(), before);
  return dps;
}

/** Current comparisons side with the higher actual damage, both ways round. */
function assertCurrentAgrees(g, a, qa, b, qb, extra = []) {
  g.inventory.clear();
  for (const [id, n] of extra) g.inventory.add(id, n);   // (rounds and arrows count, as in a fight)
  const A = dpsOf(g, a, qa), B = dpsOf(g, b, qb);
  assert.ok(Math.abs(B.d / A.d - 1) > 1e-3, `${a}/${qa} and ${b}/${qb} deal different damage`);
  for (const [worn, wq, pack, pq, improves] of [[a, qa, b, qb, B.d > A.d], [b, qb, a, qa, A.d > B.d]]) {
    g.equipment.set('weapon', worn, wq);
    assert.equal(pickGain(g, { id: pack, q: pq }, 'current').rank > 0, improves,
      `wearing ${worn}/${wq}, ${pack}/${pq} (${A.d.toFixed(0)} vs ${B.d.toFixed(0)} damage per beat)`);
    assert.equal(compareGear(pack, g.equipment, null, pq, g.combatMode()).verdict, improves ? 'upgrade' : 'downgrade');
  }
  return { A, B };
}

test('the owner\'s wands: a Mythic lower wand never beats a plain Eternal wand that deals more damage', () => {
  const g = newGame('sorcerer');
  // A Mythic Celestial wand has the bigger max hit (660 to 657) but casts more
  // slowly, with a smaller Magic bonus %: the plain Eternal wand deals ~3.5%
  // more. The old sum kept the Celestial (692 to 618) and even swapped it back in.
  const { A, B } = assertCurrentAgrees(g, 'celestial_wand', 'mythic', 'eternal_wand', null);
  // (Since combat skills got their own XP curve (#1134), a real level-300 caster
  // also sees the Eternal wand's max hit come out ahead, 3241 to 3177; the
  // comparisons above still have to side with its ~3% more damage.)
  assert.ok(B.d > A.d * 1.02, `the Eternal's damage is bigger (${B.d.toFixed(0)} vs ${A.d.toFixed(0)}; max hits ${B.max} vs ${A.max})`);
  // The Apprentice wand: Mythic quality makes its Magic bonus 8, which adds no spell damage at all.
  const ap = dpsOf(g, 'apprentice_wand', 'mythic');
  assert.equal(ap.d, dpsOf(g, 'apprentice_wand', null).d, 'a Mythic Apprentice wand hits no harder than a plain one');
  assertCurrentAgrees(g, 'apprentice_wand', 'mythic', 'eternal_wand', null);
  // Any quality of the Eternal wand beats any of the Apprentice wand.
  for (const qe of [null, 'fine', 'epic']) assertCurrentAgrees(g, 'apprentice_wand', 'mythic', 'eternal_wand', qe);
});

test('melee and ranged: a Mythic lower tier against a plain higher tier goes by real damage', () => {
  // A Mythic adamant sword against a plain rune sword (the old sum kept the adamant one).
  assertCurrentAgrees(newGame('swordsman'), 'adamant_sword', 'mythic', 'rune_sword', null);
  assertCurrentAgrees(newGame('swordsman'), 'jade_sword', 'mythic', 'starmetal_sword', null);
  // A Mythic willow shortbow against a plain maple one, with rune arrows in the pack.
  assertCurrentAgrees(newGame('archer'), 'willow_shortbow', 'mythic', 'maple_shortbow', null, [['rune_arrow', 500]]);
  assertCurrentAgrees(newGame('archer'), 'yew_shortbow', 'mythic', 'magic_shortbow', null, [['rune_arrow', 500]]);
});

test('current gear scoring follows actual damage across tiers and qualities', () => {
  const grids = [
    ['sorcerer', ['mystic_wand', 'master_wand', 'obsidian_wand', 'orichalcum_wand', 'jade_wand', 'starmetal_wand', 'celestial_wand', 'eternal_wand'], []],
    ['swordsman', ['mithril_sword', 'adamant_sword', 'rune_sword', 'dragon_sword', 'jade_sword', 'starmetal_sword', 'celestial_sword', 'eternal_sword'], []],
    ['archer', ['oak_shortbow', 'willow_shortbow', 'maple_shortbow', 'yew_shortbow', 'magic_shortbow'], [['rune_arrow', 500]]],
  ];
  const Q = [null, 'superior', 'legendary', 'mythic'];
  for (const [cls, ids, extra] of grids) {
    const g = newGame(cls);
    for (const [id, n] of extra) g.inventory.add(id, n);
    const dps = new Map();
    for (const id of ids) for (const q of Q) dps.set(`${id}/${q}`, dpsOf(g, id, q).d);
    let pairs = 0;
    for (const a of ids) for (const qa of Q) for (const b of ids) for (const qb of Q) {
      if (a === b) continue;
      const da = dps.get(`${a}/${qa}`), db = dps.get(`${b}/${qb}`);
      if (Math.abs(db / da - 1) < 1e-4) continue;   // the same damage: Defence and the stats break the tie
      g.equipment.set('weapon', a, qa);
      const s = { id: b, q: qb };
      const wears = (pickGain(g, s, 'current')?.rank || 0) > 0;
      assert.equal(wears, db > da, `${cls}: wearing ${a}/${qa} (${da.toFixed(0)}), ${b}/${qb} (${db.toFixed(0)}) ${db > da ? 'should' : 'should not'} go on`);
      pairs++;
    }
    assert.ok(pairs > 300, `${cls}: ${pairs} pairs weighed`);
  }
});

test('Equip Best follows maximum-upgrade damage from every legal set of enchantments', () => {
  const cases = [
    ['sorcerer', 'celestial_wand', 'eternal_wand'],
    ['swordsman', 'rune_sword', 'dragon_sword'],
    ['archer', 'willow_shortbow', 'maple_shortbow'],
  ];
  for (const [cls, lower, higher] of cases) {
    const g = newGame(cls);
    if (cls === 'archer') g.inventory.add('rune_arrow', 500);
    const oldDps = maximumDps(g, lower, 'mythic');
    const newDps = maximumDps(g, higher, null);
    assert.ok(newDps > oldDps, `${higher} has higher potential (${newDps} vs ${oldDps})`);
    g.equipment.set('weapon', lower, 'mythic');
    assert.ok(pickGain(g, { id: higher }).rank > 0);
    g.equipment.set('weapon', higher);
    assert.equal(pickGain(g, { id: lower, q: 'mythic' }).rank, 0);
  }
});

test('jewellery at full upgrades: the projection is the real damage for each purpose, boss damage lines included', () => {
  // A level 70 Wizard's max hit is about 130, so rounding shows. Boss damage
  // lines were multiplied onto the boss hit after it was rounded, and the
  // Wizard's pendant (best with three of them) outscored the Occult necklace,
  // which deals more with its own best lines: Equip best for bosses wore the pendant.
  const g = newGame('wizard', 70);
  for (const [slot, id] of [['weapon', 'staff'], ['head', 'wizard_hat'], ['body', 'wizard_robe_top'], ['legs', 'wizard_robe_bottom'], ['ring', 'lantern_ring']]) g.equipment.set(slot, id);
  g.inventory.add('air_rune', 999); g.inventory.add('mind_rune', 999);
  const units = (dps) => Math.round(Math.log(dps) * 1e5);   // the damage part of a gear score
  for (const purpose of ['general', 'packs', 'bosses']) {
    for (const [slot, id] of [['amulet', 'class_gear_wizard'], ['amulet', 'occult_necklace'], ['amulet', 'djinn_lamp'], ['ring', 'diamond_ring'], ['ring', 'slayer_ring']]) {
      const projected = Math.floor(fullyUpgradedScore(g, slot, id, null, purpose) / 1e8);
      const real = units(maximumDps(g, id, null, slot, purpose));
      assert.ok(Math.abs(projected - real) <= 1, `${purpose}: ${id} projected ${projected}, really ${real}`);
    }
  }
  assert.ok(maximumDps(g, 'occult_necklace', null, 'amulet', 'bosses') > maximumDps(g, 'class_gear_wizard', null, 'amulet', 'bosses'));
  g.inventory.add('class_gear_wizard', 1); g.inventory.add('occult_necklace', 1);
  g.equipBest('bosses');
  assert.equal(g.equipment.get('amulet'), 'occult_necklace');
});

test('Equip Best can pick a plain Dragon sword for its potential while only transferring real upgrades', () => {
  const g = newGame('swordsman');
  const eq = g.equipment, worn = 'rune_sword', candidate = 'dragon_sword';
  eq.set('weapon', worn, 'mythic');
  eq.refines[worn] = MAX_REFINE;
  const lines = Array.from({ length: 3 }, () => ({ stat: 'atkPct', value: enchantValue(worn, 'atkPct') }));
  eq.enchants[worn] = lines;
  g.inventory.add(candidate, 1);
  const before = eq.serialize(), pack = g.inventory.serialize();
  assert.ok(dpsOf(g, worn, 'mythic').d > dpsOf(g, candidate, null).d, 'the Rune sword hits harder with the upgrades it already has');
  assert.deepEqual([...upgradeSlots(g)], ['weapon']);
  assert.deepEqual(eq.serialize(), before);
  assert.deepEqual(g.inventory.serialize(), pack);

  assert.equal(g.equipBest(), 1);
  assert.equal(eq.get('weapon'), candidate);
  assert.equal(eq.qualityIn('weapon'), null);
  assert.equal(eq.refineLevel(candidate), MAX_REFINE, 'the full refine transfers');
  assert.equal(eq.refineLevel(worn), 0);
  assert.deepEqual(eq.enchantLines(candidate), lines, 'the actual lines transfer, at their actual magnitudes');
  assert.equal(g.inventory.slots.find((slot) => slot?.id === worn)?.q, 'mythic');
  assert.equal(g.equipBest(), 0);
});

test('trying a piece on leaves no trace: the slots, qualities and totals are as they were', () => {
  const g = newGame('sorcerer');
  g.equipment.set('weapon', 'celestial_wand', 'mythic');
  g.equipment.set('shield', 'merlion_tome', 'epic');
  const before = g.equipment.serialize(), dps = currentDps(g);
  let told = 0;
  g.bus.on('equipment', () => told++);
  gearScore(g, 'shield', null, null);
  gearScore(g, 'weapon', 'eternal_wand', 'fine');
  assert.deepEqual(g.equipment.serialize(), before);
  assert.equal(currentDps(g), dps);
  // A two-handed sword is tried on without the shield it would put away, and the shield comes back.
  const s = newGame('swordsman');
  s.equipment.set('weapon', 'rune_sword');
  s.equipment.set('shield', 'rune_kiteshield', 'mythic');
  const was = s.equipment.serialize();
  s.bus.on('equipment', () => told++);
  gearScore(s, 'weapon', 'eternal_2h_sword', null);
  assert.equal(tryOn(s, 'weapon', 'eternal_2h_sword', null, () => s.equipment.get('shield')), null, 'the kiteshield is off while the two-hander is tried');
  assert.deepEqual(s.equipment.serialize(), was);
  assert.equal(told, 0, 'nothing is announced to the UI');
});

test('a boss\'s share is the Stats tab\'s: one max hit, scaled by the boss damage term, matches asking for a boss', () => {
  // gearscore.js weighs bosses and ordinary monsters alike from one max hit,
  // swapping the monster damage term for the boss one as statsheet.js damageMult does.
  for (const [cls, id] of [['swordsman', 'merlion_blade'], ['sorcerer', 'eternal_wand'], ['archer', 'magic_shortbow']]) {
    const g = newGame(cls);
    g.equipment.set('weapon', id);
    g.equipment.set('amulet', 'occult_necklace');
    const mode = g.combatMode(), perk = g.perkMods(mode), b = g.equipment.bonuses('main');
    const dmg = 1 + (perk.dmg || 0) + g.learning.perks().dmg;
    const ratio = (dmg + (perk.boss || 0) + b.bossDmg / 100) / (dmg + (b.mobDmg || 0) / 100);
    const plain = maxHitNow(g).max, boss = maxHitNow(g, { boss: true }).max;
    assert.ok(Math.abs(plain * ratio - boss) <= 1, `${cls}: ${plain} × ${ratio.toFixed(3)} ≈ ${boss}`);
  }
});

test('the Compare window and inventory arrows weigh two clean loadouts', async () => {
  const { damageHTML } = await import('../src/ui/gearcompareui.js');
  const g = newGame('sorcerer');
  const eq = g.equipment, worn = 'celestial_wand', candidate = 'eternal_wand';
  eq.set('weapon', worn);
  eq.set('ring', 'jade_ring');
  const clean = gearComparison(g, candidate), plainDps = currentDps(g);
  assert.ok(clean.damage.change > 0, 'the higher tier wins on base stats');
  assert.match(damageHTML(clean.damage), /gc-gain.*Damage with base stats: <b>\+[\d.]+%<\/b> per second/);

  eq.set('weapon', worn, 'mythic');
  eq.set('ring', 'jade_ring', 'mythic');
  eq.setMastery(worn, 1e9);
  eq.refines[worn] = 15;
  eq.refines[candidate] = 7;
  eq.enchants[worn] = [{ stat: 'haste', value: 300 }];
  eq.enchants[candidate] = [{ stat: 'crit', value: 13 }];
  eq.enchants.jade_ring = [{ stat: 'magPct', value: 90 }];
  g.enchanting.glyphs[worn] = [{ k: 'gale', t: 6, e: 3 }];
  g.enchanting._fx = null;
  assert.ok(currentDps(g) > plainDps, 'the real worn loadout still benefits from its upgrades');
  const before = eq.serialize();
  assert.ok(pickGain(g, { id: candidate, q: 'epic' }, 'current')?.gain > 0, 'the candidate deals more damage after the full transfer');
  const compared = gearComparison(g, candidate, 'epic');
  assert.deepEqual(compared.stats, clean.stats);
  assert.deepEqual(compared.damage, clean.damage);
  assert.equal(compared.verdict, 'upgrade');
  // The bag's arrow is Equip best's own judgement (gearmark.js): with no runes
  // to cast it leaves both hands alone; with them it would wield the Eternal wand.
  assert.equal(gearMarkOf(g, candidate), null, 'no runes: no arrow');
  for (const rune of ['mind_rune', 'air_rune', 'water_rune', 'earth_rune', 'fire_rune', 'chaos_rune', 'death_rune', 'blood_rune', 'nature_rune']) g.inventory.add(rune, 5000);
  assert.equal(gearMarkOf(g, candidate), 'up');
  assert.deepEqual(eq.serialize(), before);
  assert.match(damageHTML({ from: 10, to: 10, change: 0 }), /about the same/);
  assert.equal(damageHTML(null), '');
  // Requirements not met: no damage line (it couldn't go on).
  const low = newGame('sorcerer', 100);
  low.equipment.set('weapon', 'master_wand');
  assert.equal(gearComparison(low, 'eternal_wand').damage, null);
});
