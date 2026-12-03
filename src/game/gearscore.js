// Equip best's measure of a piece: the damage you would really deal with it
// on. The owner found Equip best keeping a Mythic wand of a lower tier over a
// plain Eternal wand that the stats plainly favoured. Pieces used
// to be weighed by a hand-weighted sum of their stats (gear.js effectiveParts:
// Magic + Magic dmg × 8, Crit × 2, Attack speed × 3...), and that sum is a poor
// picture of what the combat code does with them: a mage's Magic bonus adds
// only a point of spell damage per 16 (combat.js playerMagicVsNpc), while the
// Magic bonus % and Attack speed % that a higher tier brings multiply every
// hit. Quality multiplies the flat stats only (mastery.js qualityBonuses), so
// the sum overrated a high-quality low piece against a plain higher one, and
// close pairs came out the wrong way round for every style.
//
// So a piece is now weighed by trying it on: it goes into the slot for a
// moment (nothing is announced, and the slot is put back straight after),
// and the expected damage per second is read from the Stats tab's own sums
// (statsheet.js maxHitNow and critNow, Game.attackInterval), which
// tests/statsheet.test.mjs keeps in step with real attacks. Everything that
// changes a blow counts as it really does: your levels and spell, crit chance
// and crit damage, attack speed, the off-hand's blow, a shortbow's spread,
// armour pierce (against a typical boss your level, as the Stats tab weighs
// it), boss damage (half the weight: bosses and ordinary monsters count
// alike), sets, and the shield a two-handed weapon would put away.
// Defence, bonus life and lifesteal only break a tie, as before. No DOM, no
// Math.random.
import { getItem } from '../data/items.js';
import { Equipment, EQUIP_SLOTS, canDualPair, canDualWield, offhandBlocked } from './equipment.js';
import { maxHitNow, critNow, currentSpell } from './statsheet.js';
import { glyphMod } from './enchanting.js';
import { chiStacks } from './monk.js';
import { armourMult } from './combat.js';
import { AVG_CRIT_MULT, refBossArmour } from './statworth.js';
import { effectiveParts } from './gear.js';

/** The same loadout in plain, fresh copies for a player-facing comparison.
 *  Keep the character and weapon behaviour. The compared numbers come from
 *  gear definitions, without mastery, quality, stars, lines, glyphs or sets. */
export function baseGearGame(game) {
  const view = Object.create(game);
  const equipment = new Equipment();
  for (const slot of EQUIP_SLOTS) equipment.slots[slot] = game.equipment.get(slot);
  equipment.ammo = game.equipment.ammo;
  equipment.setBonus = () => ({});
  view.equipment = equipment;
  view.enchanting = null;
  if (game.equipment.game) Object.defineProperty(equipment, 'game', { value: view });
  return view;
}

// Weighing a piece asks for your damage twice (with the piece on, and with the
// worn one), and a bag, bank or shop weighs hundreds of pieces
// against the same worn gear. So each answer is kept for the rest of the tick,
// under everything it is worked out from that can change between ticks
// without one passing: your gear with its ★, lines, quality, mastery and glyph
// power, your levels, class, attributes, combat style and usable ammunition.
const memo = new WeakMap();

/** Live effects that may change the score without a gear or level change. */
export function gearEffectsKey(game) {
  const p = game.player, charm = game.enchanting?.charm;
  return JSON.stringify([
    game.buffMod('crit'), game.buffMod('dmg'), game.buffMod('haste'), game.buffMod('pierce'),
    game.prayerMult(), game.prayerCrit(), Object.keys(game.potions), game.meal?.fx,
    game.equipment.extra?.(), game.learning.perks(), chiStacks(game),
    game.jobClass === 'zealot' ? [p.hp, p.wrath] : null, charm?.kind, charm?.tier,
  ]);
}

function stateKey(game) {
  const eq = game.equipment, j = JSON.stringify;
  const mode = game.combatMode(), p = game.player, glyphs = game.enchanting?.power();
  const rounds = eq.ammo?.qty > 0 ? eq.ammo.id : '';
  const arrowIndex = mode === 'ranged' ? game._bestAmmoIdx() : -1;
  const arrow = arrowIndex >= 0 ? game.inventory.slotAt(arrowIndex)?.id || '' : '';
  const spell = mode === 'magic' ? currentSpell(game).id : '';
  return `${game.jobClass}|${j(eq.slots)}|${j(eq.slotQuality)}|${j(eq.refines)}|${j(eq.offRefines)}|${j(eq.enchants)}|${j(eq.offEnchants)}`
    + `|${j(eq.mastery)}|${rounds}|${arrow}|${spell}|${j(game.skills.xp)}|${j(game.attrs || null)}`
    + `|${p.style}|${p.rangedStyle}|${p.danceStyle}|${glyphs?.gale || 0}|${glyphs?.precision || 0}|${glyphs?.sunder || 0}|${gearEffectsKey(game)}`;
}

/** Expected damage per attack beat with what you wear now (relative: an
 *  average hit is the same share of the max hit for every piece, so it is
 *  left out). Normal monsters and bosses count alike. */
export function currentDps(game) {
  let m = memo.get(game);
  if (!m || m.tick !== game.tickCount || m.vals.size > 2000) memo.set(game, m = { tick: game.tickCount, vals: new Map() });
  const key = stateKey(game);
  let v = m.vals.get(key);
  if (v === undefined) m.vals.set(key, v = measureDps(game));
  return v;
}

function measureDps(game) {
  const eq = game.equipment, mode = game.combatMode();
  const armour = refBossArmour(game.fightLevel());
  const pierce = (game.buffMod('pierce') || 0) + glyphMod(game, 'sunder');
  const perk = game.perkMods(mode), dmg = 1 + (perk.dmg || 0) + game.learning.perks().dmg;
  // One hand's blow (each hand reads its own weapon, see Equipment.bonuses),
  // with its crits and armour pierce, on an ordinary monster and on a boss
  // alike. A boss swaps the monster damage term for the boss one (statsheet.js
  // damageMult), so one max hit serves for both: half the work of asking twice.
  const blow = (hand, max) => {
    const b = eq.bonuses(hand), c = Math.max(0, Math.min(1, critNow(game, mode, hand).total));
    const foes = (1 + (dmg + (perk.boss || 0) + (b.bossDmg || 0) / 100) / (dmg + (b.mobDmg || 0) / 100)) / 2;
    return max * foes * (1 + c * (AVG_CRIT_MULT - 1 + (b.critDmg || 0) / 100)) * armourMult(armour, (b.pierce || 0) + pierce);
  };
  const mh = maxHitNow(game);
  const sum = blow('main', mh.max * (mh.arrows || 1)) + (mh.off ? blow('off', mh.off) : 0);
  const beats = game.attackInterval(mh.spell);
  return beats > 0 ? sum / beats : 0;
}

/** Does putting `id` in hand put the off-hand piece `off` away (Game.equipItem):
 *  a two-handed weapon, or a dual wielder's weapon that doesn't pair with it? */
const stows = (id, off) => !!off && (offhandBlocked(id, off) || (canDualWield(off) && !canDualPair(id, off)));

/** Run `fn` with a copy of `id` (quality `q`; null for an empty slot) in
 *  `slot`, as it would be worn, then put everything back. Nothing is told
 *  to the UI: this is only a look. */
export function tryOn(game, slot, id, q, fn) {
  const eq = game.equipment, slots = eq.slots, qs = eq.slotQuality;
  if ((slots[slot] || null) === (id || null) && (eq.qualityIn(slot) || null) === (q || null)) return fn();
  const enchanting = game.enchanting;
  const keep = { w: slots[slot], wq: qs[slot], sh: slots.shield, shq: qs.shield, fx: enchanting?._fx };
  slots[slot] = id || null;
  if (id && q) qs[slot] = q; else delete qs[slot];
  if (slot === 'weapon' && id && stows(id, keep.sh)) { slots.shield = null; delete qs.shield; }
  // A real swap invalidates glyph power via the equipment event. Recalculate
  // it for this view without emitting the event or replacing the worn cache.
  if (enchanting) enchanting._fx = null;
  try { return fn(); } finally {
    slots[slot] = keep.w;
    if (keep.wq) qs[slot] = keep.wq; else delete qs[slot];
    if (slot === 'weapon') { slots.shield = keep.sh; if (keep.shq) qs.shield = keep.shq; else delete qs.shield; }
    if (enchanting) enchanting._fx = keep.fx;
  }
}

/** Expected damage per beat with a copy of `id` (quality `q`) in `slot`
 *  (null: the slot left empty). 0 when it leaves you with no weapon (bare
 *  hands or a tool): Equip best always puts a weapon in an empty hand. */
export function dpsWith(game, slot, id, q = null) {
  return tryOn(game, slot, id, q, () => {
    const w = game.equipment.slots.weapon;
    if (slot === 'weapon' && (!w || getItem(w).tool)) return 0;
    return currentDps(game);
  });
}

/** Equip best's score for a copy of `id` (quality `q`) in `slot`: the damage
 *  you would deal decides, then your Defence, bonus life and lifesteal break a
 *  tie, and last the piece's own stats for your style (gear.js effectiveParts),
 *  so a higher tier that hits just as hard today (max hits are whole numbers)
 *  still goes on: it pulls ahead as you level. The damage counts by its
 *  logarithm, to a thousandth of a percent, so two scores differ by the share
 *  of damage gained and the number keeps its precision at any level.
 *  Comparable only with other scores for the same slot and moment. */
export function gearScore(game, slot, id, q = null) {
  const eq = game.equipment;
  return tryOn(game, slot, id, q, () => {
    const w = eq.slots.weapon;
    const dps = slot === 'weapon' && (!w || getItem(w).tool) ? 0 : currentDps(game);
    const b = eq.bonuses();
    const own = id ? Math.max(0, effectiveParts(id, eq, game.combatMode(), eq.copyIn(slot), q).offence) : 0;
    return Math.round((dps > 0 ? Math.log(dps) : -100) * 1e5) * 1e8
      + Math.round(Math.min(999999, (b.defence || 0) + (b.hp || 0) + (b.lifesteal || 0))) * 100 + Math.round(99 * own / (own + 100));
  });
}
