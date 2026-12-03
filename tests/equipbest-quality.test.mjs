// Equip best weighs a piece by the damage you'd really deal with it on
// (src/game/gearscore.js), not a hand-weighted sum of its stats. The owner
// found it keeping a Mythic wand of a lower tier over a plain Eternal wand that
// the stats plainly favoured: the sum counted a mage's Magic bonus (which
// Mythic quality multiplies) far above what it adds to a spell, and the Magic
// bonus % and Attack speed % a higher tier brings far below. Equip best uses
// real damage. The player-facing arrows and Compare window use clean gear.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { xpForLevel } from '../src/data/xp.js';
import { EQUIP_SLOTS } from '../src/game/equipment.js';
import { compareGear } from '../src/game/gear.js';
import { pickGain } from '../src/game/bestpick.js';
import { gearMarkOf } from '../src/game/gearmark.js';
import { gearComparison } from '../src/game/gearcomparison.js';
import { currentDps, gearScore, tryOn } from '../src/game/gearscore.js';
import { maxHitNow } from '../src/game/statsheet.js';

function newGame(cls, level = 300) {
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  clearSave();
  const g = new Game(); g.start(); g.chooseClass(cls);
  g.ui = new Proxy({}, { get: () => () => {} });
  for (const s of Object.keys(g.skills.xp)) g.skills.xp[s] = xpForLevel(level);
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

/** Wear `worn` (quality `wq`), carry `pack` (quality `pq`) plus `extra` pack
 *  items, then check and press Equip best. */
function duel(g, worn, wq, pack, pq, extra = []) {
  g.inventory.clear();
  for (const [id, n] of extra) g.inventory.add(id, n);
  g.equipment.set('weapon', worn, wq);
  g.inventory.add(pack, 1, pq);
  const s = g.inventory.slots.find((x) => x?.id === pack);
  const p = pickGain(g, s);
  const out = {
    wears: (p?.rank || 0) > 0,
    verdict: compareGear(pack, g.equipment, null, pq, g.combatMode()).verdict,
  };
  g.equipBest();
  out.after = `${g.equipment.get('weapon')}/${g.equipment.qualityIn('weapon')}`;
  return out;
}

/** Equip best sides with the higher real damage, both ways round. */
function assertAgrees(g, a, qa, b, qb, extra = []) {
  g.inventory.clear();
  for (const [id, n] of extra) g.inventory.add(id, n);   // (rounds and arrows count, as in a fight)
  const A = dpsOf(g, a, qa), B = dpsOf(g, b, qb);
  assert.ok(Math.abs(B.d / A.d - 1) > 1e-3, `${a}/${qa} and ${b}/${qb} deal different damage`);
  const better = B.d > A.d ? [b, qb] : [a, qa], worse = better[0] === b ? [a, qa] : [b, qb];
  const up = duel(g, worse[0], worse[1], better[0], better[1], extra);
  assert.deepEqual([up.wears, up.verdict, up.after], [true, 'upgrade', `${better[0]}/${better[1]}`],
    `wearing ${worse[0]}/${worse[1]}, ${better[0]}/${better[1]} is the upgrade (${A.d.toFixed(0)} vs ${B.d.toFixed(0)} dmg/beat)`);
  const down = duel(g, better[0], better[1], worse[0], worse[1], extra);
  assert.deepEqual([down.wears, down.verdict, down.after], [false, 'downgrade', `${better[0]}/${better[1]}`],
    `wearing ${better[0]}/${better[1]}, ${worse[0]}/${worse[1]} is the downgrade`);
  return { A, B };
}

test('the owner\'s wands: a Mythic lower wand never beats a plain Eternal wand that deals more damage', () => {
  const g = newGame('sorcerer');
  // A Mythic Celestial wand has the bigger max hit (660 to 657) but casts more
  // slowly, with a smaller Magic bonus %: the plain Eternal wand deals ~3.5%
  // more. The old sum kept the Celestial (692 to 618) and even swapped it back in.
  const { A, B } = assertAgrees(g, 'celestial_wand', 'mythic', 'eternal_wand', null);
  assert.ok(A.max > B.max && B.d > A.d * 1.03, `the Celestial's max hit is bigger (${A.max} vs ${B.max}), the Eternal's damage is bigger`);
  // The Apprentice wand: Mythic quality makes its Magic bonus 8, which adds no spell damage at all.
  const ap = dpsOf(g, 'apprentice_wand', 'mythic');
  assert.equal(ap.d, dpsOf(g, 'apprentice_wand', null).d, 'a Mythic Apprentice wand hits no harder than a plain one');
  assertAgrees(g, 'apprentice_wand', 'mythic', 'eternal_wand', null);
  // Any quality of the Eternal wand beats any of the Apprentice wand.
  for (const qe of [null, 'fine', 'epic']) assertAgrees(g, 'apprentice_wand', 'mythic', 'eternal_wand', qe);
});

test('melee and ranged: a Mythic lower tier against a plain higher tier goes by real damage', () => {
  // A Mythic adamant sword against a plain rune sword (the old sum kept the adamant one).
  assertAgrees(newGame('swordsman'), 'adamant_sword', 'mythic', 'rune_sword', null);
  assertAgrees(newGame('swordsman'), 'jade_sword', 'mythic', 'starmetal_sword', null);
  // A Mythic willow shortbow against a plain maple one, with rune arrows in the pack.
  assertAgrees(newGame('archer'), 'willow_shortbow', 'mythic', 'maple_shortbow', null, [['rune_arrow', 500]]);
  assertAgrees(newGame('archer'), 'yew_shortbow', 'mythic', 'magic_shortbow', null, [['rune_arrow', 500]]);
});

test('sanity grid: Equip best\'s pick is the one with the higher real damage, tier by quality', () => {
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
      const wears = (pickGain(g, s)?.rank || 0) > 0;
      assert.equal(wears, db > da, `${cls}: wearing ${a}/${qa} (${da.toFixed(0)}), ${b}/${qb} (${db.toFixed(0)}) ${db > da ? 'should' : 'should not'} go on`);
      pairs++;
    }
    assert.ok(pairs > 300, `${cls}: ${pairs} pairs weighed`);
  }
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
  assert.equal((pickGain(g, { id: candidate, q: 'epic' })?.rank || 0) > 0, false, 'Equip best keeps the stronger actual copy');
  const before = eq.serialize();
  const compared = gearComparison(g, candidate, 'epic');
  assert.deepEqual(compared.stats, clean.stats);
  assert.deepEqual(compared.damage, clean.damage);
  assert.equal(compared.verdict, 'upgrade');
  assert.equal(gearMarkOf(g, candidate), 'up');
  assert.deepEqual(eq.serialize(), before);
  assert.match(damageHTML({ from: 10, to: 10, change: 0 }), /about the same/);
  assert.equal(damageHTML(null), '');
  // Requirements not met: no damage line (it couldn't go on).
  const low = newGame('sorcerer', 100);
  low.equipment.set('weapon', 'master_wand');
  assert.equal(gearComparison(low, 'eternal_wand').damage, null);
});
