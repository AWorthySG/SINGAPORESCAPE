// Equip best's rule, shared with the Gear bar's count and salvage protection.
// Equip best weighs the potential of each copy at maximum upgrades.
// Base comparisons and salvage's current-stat check use the same slot rules.
import { getItem } from '../data/items.js';
import { spellsFor } from '../data/magic.js';
import { EventBus } from '../core/events.js';
import { Equipment, EQUIP_SLOTS, canDualWield, canDualPair, offhandBlocked, takesMainHand } from './equipment.js';
import { Inventory } from './inventory.js';
import { gearRating, weaponStyle } from './gear.js';
import { fullyUpgradedHandsScore, fullyUpgradedScore, gearEffectsKey, gearScore } from './gearscore.js';
import { carryHandUpgrades, scoreAfterCarry } from './carry.js';
import { applyGearOutfit } from './loadouts.js';
import { currentSpell } from './statsheet.js';
import { bestRoundsIdx, loadBestRounds } from './rounds.js';

export const GEAR_PURPOSES = Object.freeze(['general', 'packs', 'bosses']);

function slotGain(game, s, slot, basis, purpose) {
  const eqp = game.equipment, worn = eqp.get(slot), q = s.q || null;
  // A purpose switches outfits with their original upgrades. Quick Equip
  // Best and salvage comparisons account for the upgrades a swap transfers.
  const score = basis === 'potential' ? fullyUpgradedScore : gearScore;
  const candidate = purpose
    ? score(game, slot, s.id, q, purpose)
    : scoreAfterCarry(eqp, s.id, slot, (id) => score(game, slot, id, q), q, { potential: basis === 'potential' });
  return candidate - score(game, slot, worn, eqp.qualityIn(slot), purpose);
}

/** Equip best's test of one copy (a pack slot `s`, { id, q }): null when it
 *  would never go on, else { slot, gain, rank }. Equip best puts on the copy
 *  with the highest rank > 0, one at a time (Game.equipBest). */
export function pickGain(game, s, basis = 'potential') {
  if (!s || !game._canEquipNow?.(s.id)) return null;
  const eqp = game.equipment, eq = getItem(s.id).equip;
  // Dual wielders keep their off-hand for a second weapon, not a shield.
  if (eq.slot === 'shield' && canDualWield(eqp.get('weapon'), game.jobClass)) return null;
  // ...and a two-handed weapon leaves no hand for a shield at all (a bow still takes a quiver).
  if (eq.slot === 'shield' && offhandBlocked(eqp.get('weapon'), s.id, game.jobClass)) return null;
  const main = eqp.get('weapon');
  const worn = eqp.get(eq.slot);
  const wornType = worn && getItem(worn).equip.weaponType;
  const pair = eq.slot === 'weapon' && canDualPair(s.id, main, game.jobClass);
  const first = pair && takesMainHand(game.jobClass, s.id, main);
  // Keep the active weapon type (a tool has none). Monk knuckles can take
  // back the main hand from gloves, and other mixed pairs go in the off-hand.
  const sameType = eq.weaponType === wornType;
  const fits = first || eq.slot !== 'weapon' || !wornType
    || (weaponStyle(s.id) === weaponStyle(worn) && (sameType || (!pair && !game.jobClass)));
  let primary = null;
  if (fits) {
    const gain = slotGain(game, s, eq.slot, basis);
    const sameLine = !!worn && (eq.slot === 'weapon' ? !!wornType : !!eq.family && eq.family === getItem(worn).equip.family);
    // A higher tier in the same line breaks a tie in the projected score.
    const tierUp = sameLine && gain >= 0 && gearRating(s.id) > gearRating(worn);
    const rank = first ? 1e15 + gain : Math.max(tierUp ? 1 : 0, gain);
    primary = { slot: eq.slot, gain, rank };
    if (rank > 0) return primary;
  }
  if (pair && !first) {
    const gain = slotGain(game, s, 'shield', basis);
    if (gain > 0 || !primary) return { slot: 'shield', gain, rank: Math.max(0, gain), offhand: true };
  }
  return primary;
}

/** Does this copy win in a compatible slot or complete a stronger pair? */
export function wouldWear(game, s, basis) {
  if ((pickGain(game, s, basis)?.rank || 0) > 0) return true;
  const eq = game.equipment, main = eq.get('weapon');
  if (basis === 'current' || !s || !game._canEquipNow?.(s.id)) return false;
  const hand = getItem(s.id).equip?.slot;
  if (hand !== 'weapon' && hand !== 'shield') return false;
  const wears = (hands, changed) => ['weapon', 'shield'].some((slot) => hands[slot] && pieceKey(hands[slot]) === pieceKey(s) && changed(slot));
  if (canDualPair(s.id, main, game.jobClass)) {
    const hands = dualHandPlan(game);
    if (wears(hands, (slot) => hands[slot].id !== eq.get(slot) || (hands[slot].q || null) !== eq.qualityIn(slot))) return true;
  }
  // Your class's other weapon type (a Wizard's orb, a Priest's censer): pickGain
  // keeps the type in hand, so ask Equip best's full plan, which weighs both
  // hands and every type you wield. That keeps a better one safe from bulk salvage.
  if (!game.jobClass) return false;
  const plan = purposeGearPlan(game, 'general');
  return wears(plan.gear, (slot) => plan.slots.has(slot));
}

/** Does the plan Equip best follows for `purpose` put on this very copy? The
 *  What next card's Wear it presses the plain button ('general'). */
export function planWears(game, s, purpose = 'general') {
  return planPutsOn(purposeGearPlan(game, purpose), s);
}

/** Equip best's plan for `purpose` (remembered; read it, don't change it):
 *  { gear, slots }, the outfit it would leave you in and the slots it changes. */
export const gearPlan = (game, purpose = 'general') => purposeGearPlan(game, purpose);
/** Does that plan put on this very copy (`s`, { id, q })? */
export const planPutsOn = (plan, s) => !!s && [...plan.slots].some((slot) => plan.gear[slot] && pieceKey(plan.gear[slot]) === pieceKey(s));

/** The purpose Equip best's button is set to (the Gear tab keeps the one last
 *  picked, ui.js _equipBestBar), else 'general', as the plain button plans. */
export function equipBestPurpose(game) {
  const purpose = game.ui?._equipBestPurpose;
  return GEAR_PURPOSES.includes(purpose) ? purpose : 'general';
}

// Can `off` go in the off-hand beside the main hand `mainId`, as bestHands pairs them?
const pairsWith = (cls, mainId, off) => !!off && !offhandBlocked(mainId, off.id, cls)
  && (getItem(off.id).equip.slot !== 'weapon' || (canDualPair(mainId, off.id, cls) && !takesMainHand(cls, off.id, mainId)));

/** Equip best's own verdict on one copy (`s`, { id, q }) against what you wear,
 *  for `purpose`: the ▲ / ▼ on gear (gearmark.js). null when it never puts the
 *  copy on (you can't wear it yet, a tool, an off-hand piece with no hand free
 *  for it), else { gain, slots }: `slots` where it would take the worn piece's
 *  place, `gain` how far it scores above it (< 0 below). Armour and jewellery
 *  are weighed in their slot at full upgrades (selectPurposeGear). A hand is
 *  weighed by the pair it makes with your other hand, in each hand it can go
 *  in, against the pair you hold (bestHands), a higher tier breaking a tie as
 *  there: a dagger weaker than a dual wielder's main hand can still beat its
 *  off-hand. `worn` keeps the pair in hand's score between calls in a tick. */
export function purposeGain(game, s, purpose = 'general', worn = {}) {
  if (!s || !game._canEquipNow?.(s.id)) return null;
  const piece = { id: s.id, q: s.q || null }, slot = getItem(s.id).equip.slot;
  if (slot !== 'weapon' && slot !== 'shield') {
    const gain = slotGain(game, piece, slot, 'potential', purpose);
    return { gain, slots: gain > 0 ? [slot] : [] };
  }
  const eq = game.equipment, cls = game.jobClass, main = eq.get('weapon'), off = eq.get('shield');
  const hands = { weapon: main ? { id: main, q: eq.qualityIn('weapon') } : null, shield: off ? { id: off, q: eq.qualityIn('shield') } : null };
  const at = `${game.tickCount}|${purpose}|${main}:${hands.weapon?.q}|${off}:${hands.shield?.q}`;
  if (worn.at !== at) {
    Object.assign(worn, { at, score: main && !takesMainHand(cls, off, main)
      ? fullyUpgradedHandsScore(game, hands.weapon, hands.shield, purpose) : -Infinity });
  }
  const rating = (m, o) => (m ? gearRating(m.id) : 0) + (o ? gearRating(o.id) : 0);
  const slots = [];
  let gain = null;
  const weigh = (hand, m, o) => {
    const score = pairedScore(game, m, o, purpose);
    if (score === -Infinity) return;   // nothing to attack with (no runes, arrows or coins for it)
    const g = worn.score === -Infinity ? Infinity : score - worn.score;
    if (g > 0 || (g === 0 && rating(m, o) > rating(hands.weapon, hands.shield))) slots.push(hand);
    if (gain === null || g > gain) gain = g;
  };
  if (slot === 'weapon') weigh('weapon', piece, pairsWith(cls, piece.id, hands.shield) ? hands.shield : null);
  if (main && pairsWith(cls, main, piece)) weigh('shield', hands.weapon, piece);
  return gain === null ? null : { gain, slots };
}

/** Equip armour one slot at a time, then choose both hands together for a
 *  dual wielder. That also makes the weapon freed by a swap available. */
export function applyBestGear(game, purpose) {
  if (GEAR_PURPOSES.includes(purpose)) {
    if (!game.player.alive) return;
    const plan = purposeGearPlan(game, purpose);
    applyGearOutfit(game, plan.gear, { carry: true });
    loadBestRounds(game);   // rounds for a gun, arrows for a bow (rounds.js)
    return;
  }
  loadBestRounds(game);   // rounds for a gun, arrows for a bow (rounds.js)
  for (let guard = 0; guard < 30; guard++) {
    let best = null, off = null;
    const paired = canDualWield(game.equipment.get('weapon'), game.jobClass);
    game.inventory.slots.forEach((s, index) => {
      const slot = s && getItem(s.id).equip?.slot;
      if (paired && (slot === 'weapon' || slot === 'shield')) return;
      const p = pickGain(game, s);
      if (!p || p.rank <= 0) return;
      if (p.offhand) {
        if (!off || p.rank > off.rank) off = { ...p, index };
      } else if (!best || p.rank > best.rank) best = { ...p, index };
    });
    const pick = best || off;
    if (!pick) break;
    game.equipItem(pick.index, { offhand: !!pick.offhand, quiet: true, carryUpgrade: pick.gain > 0 });
    if (pick.slot === 'weapon') loadBestRounds(game);
  }
  if (canDualWield(game.equipment.get('weapon'), game.jobClass)) {
    const gear = currentOutfit(game.equipment);
    applyGearOutfit(game, { ...gear, ...dualHandPlan(game) }, { carry: true });
  }
}

const currentOutfit = (eq) => Object.fromEntries(EQUIP_SLOTS.map((slot) => {
  const id = eq.get(slot);
  return [slot, id ? { id, q: eq.qualityIn(slot) } : null];
}));
const pieceKey = (piece) => `${piece.id}|${piece.q || ''}`;

function handStock(game, gear) {
  const stock = new Map();
  for (const piece of [gear.weapon, gear.shield, ...game.inventory.slots]) {
    if (!piece || !game._canEquipNow(piece.id)) continue;
    const { slot } = getItem(piece.id).equip;
    if (slot !== 'weapon' && slot !== 'shield') continue;
    const key = pieceKey(piece), entry = stock.get(key);
    if (entry) entry.qty += piece.qty || 1;
    else stock.set(key, { id: piece.id, q: piece.q || null, qty: piece.qty || 1 });
  }
  return [...stock.values()];
}

// Inspect the best few main hands of each usable type with every compatible
// off-hand. A strong pair can beat a stronger single weapon, and the search
// cost grows with the bag rather than with every permutation of both hands.
const MAIN_CANDIDATES_PER_TYPE = 3;

function pairedScore(game, main, off, purpose) {
  const en = game.enchanting, eq = game.equipment;
  const worn = [eq.get('weapon'), eq.get('shield')];
  if (!en || !worn.some((id) => en.has(id))) {
    return fullyUpgradedHandsScore(game, main, off, purpose);
  }
  const glyphs = en.glyphs, power = en._fx;
  en.glyphs = { ...glyphs };
  try {
    carryHandUpgrades(eq, { weapon: main, shield: off }, { glyphsOnly: true });
    return fullyUpgradedHandsScore(game, main, off, purpose);
  } finally {
    en.glyphs = glyphs;
    en._fx = power;
  }
}

function bestHands(game, gear, purpose) {
  const legacy = purpose === 'legacy', cls = game.jobClass;
  const active = gear.weapon?.id, activeType = active && getItem(active).equip?.weaponType;
  const stock = handStock(game, gear), eq = game.equipment, originalAmmo = eq.ammo;
  const rounds = game.inventory.slotAt(bestRoundsIdx(game.inventory));
  if (rounds && (!originalAmmo?.qty || getItem(rounds.id).roundStr > getItem(originalAmmo.id).roundStr)) eq.ammo = rounds;
  try {
    const mainsByType = new Map();
    for (const main of stock) {
      const { slot, weaponType } = getItem(main.id).equip;
      if (slot !== 'weapon') continue;
      if (legacy && weaponType !== activeType && !takesMainHand(cls, main.id, active)) continue;
      const score = pairedScore(game, main, null, purpose);
      if (score === -Infinity) continue;
      if (!mainsByType.has(weaponType)) mainsByType.set(weaponType, []);
      mainsByType.get(weaponType).push({ main, score });
    }
    const mains = [...mainsByType.values()].flatMap((list) => list.sort((a, b) => b.score - a.score).slice(0, MAIN_CANDIDATES_PER_TYPE));
    for (const main of (legacy ? [gear.weapon, gear.shield] : [gear.weapon])) {
      if (!main || !mainsByType.has(getItem(main.id).equip?.weaponType)
        || mains.some((candidate) => pieceKey(candidate.main) === pieceKey(main))) continue;
      mains.push({ main, score: pairedScore(game, main, null, purpose) });
    }
    let best = {
      weapon: gear.weapon, shield: gear.shield,
      score: active && !takesMainHand(cls, gear.shield?.id, active)
        ? fullyUpgradedHandsScore(game, gear.weapon, gear.shield, purpose) : -Infinity,
    };
    // A higher tier breaks a tie in the projected score, as it does in pickGain:
    // at a low level the damage rounds an iron dagger or tackle box level with a
    // bronze one, and the first pair found used to stay on.
    const rating = (main, off) => (main ? gearRating(main.id) : 0) + (off ? gearRating(off.id) : 0);
    const wins = (score, main, off) => score > best.score
      || (score === best.score && score > -Infinity && rating(main, off) > rating(best.weapon, best.shield));
    for (const { main, score } of mains) {
      if (wins(score, main, null)) best = { weapon: main, shield: null, score };
      for (const off of stock) {
        if (pieceKey(main) === pieceKey(off) && off.qty < 2) continue;
        const { slot } = getItem(off.id).equip;
        if (legacy && slot !== 'weapon') continue;
        if (slot === 'weapon' && (!canDualPair(main.id, off.id, cls) || takesMainHand(cls, off.id, main.id))) continue;
        if (offhandBlocked(main.id, off.id, cls)) continue;
        const pairScore = pairedScore(game, main, off, purpose);
        if (wins(pairScore, main, off)) best = { weapon: main, shield: off, score: pairScore };
      }
    }
    return { weapon: best.weapon, shield: best.shield };
  } finally {
    eq.ammo = originalAmmo;
  }
}

function dualHandPlan(game) {
  const key = upgradeKey(game), old = game._dualHandPlan;
  if (old?.key === key) return old.hands;
  const hands = bestHands(game, currentOutfit(game.equipment), 'legacy');
  game._dualHandPlan = { key, hands };
  return hands;
}

function selectPurposeGear(game, purpose) {
  if (!game.player.alive) return;
  const initial = currentOutfit(game.equipment);
  applyGearOutfit(game, { ...initial, ...bestHands(game, initial, purpose) }, { carry: true });
  loadBestRounds(game);   // rounds for a gun, arrows for a bow (rounds.js)
  for (let guard = 0; guard < 30; guard++) {
    let best = null;
    for (const piece of game.inventory.slots) {
      if (!piece) continue;
      const slot = getItem(piece.id).equip?.slot;
      if (!slot || slot === 'weapon' || slot === 'shield' || !game._canEquipNow(piece.id)) continue;
      const gain = slotGain(game, piece, slot, 'potential', purpose);
      if (gain > (best?.gain || 0)) best = { piece, slot, gain };
    }
    if (!best) break;
    const gear = currentOutfit(game.equipment);
    gear[best.slot] = best.piece;
    if (!applyGearOutfit(game, gear, { carry: true })) break;
  }
}

// Remember the preview while the pack's usable copies and the player's gear
// and combat inputs stay the same. The Gear view redraws with every pickup.
function upgradeKey(game, purpose) {
  const eqp = game.equipment, sk = game.skills, p = game.player, mode = game.combatMode();
  const lines = (id, copy) => eqp.enchantLines(id, copy).map((l) => l.stat + l.value).join('+');
  const arrow = mode === 'ranged' ? game._arrowInUse() : '';
  const spell = mode === 'magic' ? currentSpell(game).id : '';
  let key = `${purpose || ''}|${game.jobClass}|${mode}|${Object.keys(sk.xp || {}).map((k) => sk.level(k)).join(',')}`
    + `|${eqp.ammo?.id || ''}|${arrow || ''}|${spell}|${p.style}|${p.rangedStyle}|${p.danceStyle}|${JSON.stringify(game.attrs)}|${gearEffectsKey(game)}#`;
  for (const slot of EQUIP_SLOTS) {
    const w = eqp.get(slot), c = eqp.copyIn(slot);
    key += w ? `${w}:${eqp.qualityIn(slot) || ''}:${eqp.refineLevel(w, c)}:${eqp.masteryRank(w)}:${lines(w, c)},` : ',';
  }
  key += '#';
  for (const s of game.inventory.slots) {
    if (!s) continue;
    const it = getItem(s.id);
    key += it.equip ? `${s.id}:${Math.min(2, s.qty)}:${s.q || ''}:${eqp.refineLevel(s.id)}:${eqp.masteryRank(s.id)}:${lines(s.id, 'main')}:${eqp.refineLevel(s.id, 'off')}:${lines(s.id, 'off')},`
      : it.roundStr != null || it.arrowStr != null ? `${s.id}*,` : '';   // ammo: Equip best loads the best
  }
  if (purpose) {
    key += `|alive:${p.alive}|`;
    const costs = new Map();
    for (const spell of spellsFor(game.jobClass)) {
      if (spell.level > sk.magic) continue;
      for (const [id, qty] of Object.entries(spell.runes)) costs.set(id, Math.max(qty, costs.get(id) || 0));
    }
    for (const [id, qty] of costs) key += `${id}:${Math.min(qty, game.inventory.count(id))},`;
    if (game.jobClass === 'merchant') key += `|coins:${game.inventory.count('coins') >= game.coinThrowCost()}`;
  }
  return key + JSON.stringify(game.enchanting?.glyphs || {});
}

// Run the real selection on a private copy of the worn gear and bag. A main
// hand swap can return the very weapon that fills the off-hand next.
function previewBestGear(game, purpose) {
  const view = Object.create(game), bus = new EventBus();
  view.bus = bus;
  view.msg = () => {};
  view.equipment = new Equipment(bus);
  view.equipment.load(game.equipment.serialize());
  view.equipment.extra = game.equipment.extra;
  Object.defineProperty(view.equipment, 'game', { value: view });
  view.inventory = new Inventory(bus, game.inventory.minSize);
  view.inventory.slots = game.inventory.serialize();
  if (game.enchanting) {
    view.enchanting = Object.assign(Object.create(game.enchanting), { game: view, glyphs: { ...game.enchanting.glyphs }, _fx: null });
    bus.on('equipment', () => { view.enchanting._fx = null; });
  }
  if (GEAR_PURPOSES.includes(purpose)) selectPurposeGear(view, purpose);
  else applyBestGear(view);
  return view.equipment;
}

function purposeGearPlan(game, purpose) {
  const key = upgradeKey(game, purpose);
  if (game._purposeGearPlan?.key === key) return game._purposeGearPlan;
  const eq = previewBestGear(game, purpose);
  const changes = wornChanges(wornSnapshot(game.equipment), wornSnapshot(eq));
  const slots = new Set(changes.filter((change) => change.to).map((change) => change.slot));
  const plan = { key, gear: currentOutfit(eq), slots };
  game._purposeGearPlan = plan;
  return plan;
}

/** The slots Equip best would change: a Set of slot names ('ammo' for
 *  better rounds). Three better shields are one slot, one upgrade. */
export function upgradeSlots(game, purpose) {
  if (GEAR_PURPOSES.includes(purpose)) return new Set(purposeGearPlan(game, purpose).slots);
  const key = upgradeKey(game, purpose), c = game._upSlots;
  if (c && c.key === key) return new Set(c.set);
  const changes = wornChanges(wornSnapshot(game.equipment), wornSnapshot(previewBestGear(game, purpose)));
  const out = new Set(changes.filter((c) => c.to).map((c) => c.slot));
  game._upSlots = { key, set: new Set(out) };
  return out;
}

/** What you wear, as Equip best's before-and-after picture (wornChanges). */
export function wornSnapshot(eq) {
  const q = {};
  for (const s of EQUIP_SLOTS) q[s] = eq.qualityIn(s);
  return {
    slots: { ...eq.slots }, q, r: { ...eq.refines }, or: { ...eq.offRefines }, e: { ...eq.enchants }, oe: { ...eq.offEnchants },
    glyphs: { ...eq.game?.enchanting?.glyphs }, ammo: eq.ammo?.id || null,
  };
}

/** What changed between two snapshots: [{ slot, from, to, q, carried }], one
 *  per slot whose piece or quality changed (`carried`: the new piece took
 *  over stars, enchantments or glyphs), and { slot: 'ammo', from, to } when the rounds changed. */
export function wornChanges(a, b) {
  const out = [];
  for (const slot of EQUIP_SLOTS) {
    const from = a.slots[slot] || null, to = b.slots[slot] || null;
    if (from === to && (a.q[slot] || null) === (b.q[slot] || null)) continue;
    const carried = !!to && ((b.r[to] || 0) > (a.r[to] || 0) || (b.or[to] || 0) > (a.or[to] || 0)
      || b.e[to] !== a.e[to] || b.oe[to] !== a.oe[to] || a.glyphs[to] !== b.glyphs[to]);
    out.push({ slot, from, to, q: b.q[slot] || null, carried });
  }
  if (a.ammo !== b.ammo) out.push({ slot: 'ammo', from: a.ammo, to: b.ammo });
  return out;
}
