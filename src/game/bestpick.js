// Equip best's rule, shared with the Gear bar's count and salvage protection.
// Equip best weighs the potential of each copy at maximum upgrades.
// Base comparisons and salvage's current-stat check use the same slot rules.
import { getItem } from '../data/items.js';
import { spellsFor } from '../data/magic.js';
import { EventBus } from '../core/events.js';
import { Equipment, EQUIP_SLOTS, canDualWield, canDualPair, offhandBlocked, takesMainHand } from './equipment.js';
import { Inventory } from './inventory.js';
import { gearRating, weaponStyle } from './gear.js';
import { fullyUpgradedHandsScore, fullyUpgradedScore, gearEffectsKey, gearLevelsKey, gearScore, shareGearScores } from './gearscore.js';
import { carryHandUpgrades, scoreAfterCarry } from './carry.js';
import { applyGearOutfit } from './loadouts.js';
import { currentSpell } from './statsheet.js';
import { ammoKind, bestAmmoIdx, loadBestRounds, ofKind } from './rounds.js';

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
  // Preview each candidate with the rounds Equip best could load for it.
  // A Sniper comparing a rifle with a crossbow must still see loaded arrows.
  const rounds = new Map();
  function previewAmmo(id) {
    const kind = ammoKind(id);
    if (!kind || kind === 'arrow') return originalAmmo;
    if (!rounds.has(kind)) {
      const loaded = originalAmmo?.qty && ofKind(originalAmmo.id, kind) ? originalAmmo : null;
      const bag = game.inventory.slotAt(bestAmmoIdx(game.inventory, kind));
      rounds.set(kind, bag && (!loaded || getItem(bag.id).roundStr > getItem(loaded.id).roundStr) ? bag : loaded);
    }
    return rounds.get(kind);
  }
  try {
    const mainsByType = new Map();
    for (const main of stock) {
      const { slot, weaponType } = getItem(main.id).equip;
      if (slot !== 'weapon') continue;
      if (legacy && weaponType !== activeType && !takesMainHand(cls, main.id, active)) continue;
      eq.ammo = previewAmmo(main.id);
      const score = pairedScore(game, main, null, purpose);
      if (score === -Infinity) continue;
      if (!mainsByType.has(weaponType)) mainsByType.set(weaponType, []);
      mainsByType.get(weaponType).push({ main, score });
    }
    const mains = [...mainsByType.values()].flatMap((list) => list.sort((a, b) => b.score - a.score).slice(0, MAIN_CANDIDATES_PER_TYPE));
    for (const main of (legacy ? [gear.weapon, gear.shield] : [gear.weapon])) {
      if (!main || !mainsByType.has(getItem(main.id).equip?.weaponType)
        || mains.some((candidate) => pieceKey(candidate.main) === pieceKey(main))) continue;
      eq.ammo = previewAmmo(main.id);
      mains.push({ main, score: pairedScore(game, main, null, purpose) });
    }
    eq.ammo = previewAmmo(active);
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
      eq.ammo = previewAmmo(main.id);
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

// The plans below are kept per game (a private copy of it, as previewBestGear
// makes, starts with none).
const dualPlans = new WeakMap(), purposePlans = new WeakMap(), slotSets = new WeakMap();

function dualHandPlan(game) {
  // The pair only weighs the hands in the bag (bestHands), so armour coming
  // and going leaves it be.
  const { context, bag } = upgradeKeyParts(game);
  const key = context + bag.filter((k, i) => k && handSlot(game.inventory.slots[i].id)).join(',');
  const old = dualPlans.get(game);
  if (old?.key === key) return old.hands;
  const hands = bestHands(game, currentOutfit(game.equipment), 'legacy');
  dualPlans.set(game, { key, hands });
  return hands;
}

const handSlot = (id) => { const slot = getItem(id).equip?.slot; return slot === 'weapon' || slot === 'shield'; };
/** What you wear, ★, lines and glyphs included, as a key. */
const outfitKey = (game) => JSON.stringify(wornSnapshot(game.equipment));

// Each slot projects its own upgrades. With certain hood and ring pairs,
// changing one can make a previous choice in the other slot win again.
// Compare only the repeating outfits on equal terms, with the same hands
// and current upgrades. A fixed tie-break makes the result independent of
// which combination was worn first. This runs only in the private preview.
function resolveOutfitCycle(game, purpose, cycle) {
  const view = previewView(game);
  let best;
  for (const gear of cycle) {
    view.equipment.setOutfit(gear);
    const score = gearScore(view, 'weapon', gear.weapon?.id, gear.weapon?.q, purpose);
    const key = JSON.stringify(gear);
    if (!best || score > best.score || (score === best.score && key < best.key)) best = { gear, score, key };
  }
  applyGearOutfit(game, best.gear, { carry: true });
}

/** Equip best's choice for a purpose: both hands together, then armour and
 *  jewellery one piece at a time, the biggest gain first. `trace` (optional)
 *  takes down each step for planStands: the hands put on, then each look
 *  through the bag ({ gain, slot, piece, tied, put, worn }: piece null when
 *  nothing more would go on). */
function selectPurposeGear(game, purpose, trace = null) {
  if (!game.player.alive) return;
  const initial = currentOutfit(game.equipment);
  const hands = { ...initial, ...bestHands(game, initial, purpose) };
  const put = applyGearOutfit(game, hands, { carry: true });
  if (trace) trace.hands = { gear: hands, put, worn: outfitKey(game) };
  loadBestRounds(game);   // rounds for a gun, arrows for a bow (rounds.js)
  const visited = new Map();
  for (let guard = 0; guard < 30; guard++) {
    let best = null, tied = false;
    for (const piece of game.inventory.slots) {
      if (!piece) continue;
      const slot = getItem(piece.id).equip?.slot;
      if (!slot || slot === 'weapon' || slot === 'shield' || !game._canEquipNow(piece.id)) continue;
      const gain = slotGain(game, piece, slot, 'potential', purpose);
      if (gain > (best?.gain || 0)) { best = { piece, slot, gain }; tied = false; } else if (best && gain === best.gain) tied = true;
    }
    if (!best) { trace?.steps.push({ gain: 0, piece: null }); break; }
    const gear = currentOutfit(game.equipment);
    gear[best.slot] = best.piece;
    const ok = applyGearOutfit(game, gear, { carry: true });
    const worn = outfitKey(game);
    trace?.steps.push({ gain: best.gain, slot: best.slot, piece: { id: best.piece.id, q: best.piece.q || null }, tied, put: ok, worn });
    if (!ok) break;
    if (visited.has(worn)) {
      if (trace) trace.cycle = true;
      const path = [...visited.values()];
      resolveOutfitCycle(game, purpose, path.slice(path.indexOf(visited.get(worn))));
      break;
    }
    visited.set(worn, currentOutfit(game.equipment));
  }
}

/** Does `plan` (purposeGearPlan's, for `purpose`) still hold now that the bag
 *  is `bag` (upgradeKeyParts), with nothing else changed? A pickup should only
 *  weigh the piece that came: Equip best weighed the whole bag again, a
 *  tenth of a second or more on a phone for a late bag, after every one.
 *  So when the only change is gear landing in empty bag slots, the plan's
 *  steps are taken again on a private copy: the hands chosen again if a new
 *  piece is for a hand (they must come out the same), then each look through
 *  the bag with only the new armour and jewellery weighed. It stands when
 *  none of those would have been picked at any step (one level with a step's
 *  pick counts as picked) and every step lands where it did. Anything else
 *  (a piece gone, two pieces level at a step) makes the plan afresh. */
function planStands(game, purpose, plan, bag) {
  const trace = plan.trace, added = [];
  let hand = false;
  for (let i = 0; i < Math.max(bag.length, plan.bag.length); i++) {
    const was = plan.bag[i] || '', now = bag[i] || '';
    if (was === now) continue;
    if (was) return false;
    const id = game.inventory.slots[i].id;
    if (!game._canEquipNow(id)) continue;   // never weighed (selectPurposeGear, handStock)
    if (handSlot(id)) hand = true;   // (the hands are chosen from the whole bag at once)
    else added.push(i);
  }
  if (!added.length && !hand) return true;
  if (!trace || trace.cycle || trace.steps.some((step) => step.tied)) return false;
  const view = previewView(game);
  if (trace.hands) {
    const planned = trace.hands.gear, same = (a, b) => (a?.id || null) === (b?.id || null) && (a?.q || null) === (b?.q || null);
    if (hand) {
      const hands = bestHands(view, currentOutfit(view.equipment), purpose);
      if (!same(hands.weapon, planned.weapon) || !same(hands.shield, planned.shield)) return false;
    }
    if (applyGearOutfit(view, planned, { carry: true }) !== trace.hands.put || outfitKey(view) !== trace.hands.worn) return false;
    loadBestRounds(view);
  }
  for (const step of trace.steps) {
    for (const i of added) {
      const piece = view.inventory.slots[i];
      const gain = slotGain(view, piece, getItem(piece.id).equip.slot, 'potential', purpose);
      if (step.piece ? gain >= step.gain : gain > 0) return false;
    }
    if (!step.piece) break;
    const gear = currentOutfit(view.equipment);
    gear[step.slot] = step.piece;
    if (applyGearOutfit(view, gear, { carry: true }) !== step.put || outfitKey(view) !== step.worn) return false;
  }
  return true;
}

// Remember the preview while the pack's usable copies and the player's gear
// and combat inputs stay the same. The Gear view redraws with every pickup.
// `context`: everything but the bag's gear (class, style, the levels that
// count, attributes, live effects, what you wear with its ★, mastery and
// lines, ammunition and, for a purpose, the runes and coins its attacks need);
// `bag`: each bag slot's gear ('' for none), so a pickup can be told apart.
function upgradeKeyParts(game, purpose) {
  const eqp = game.equipment, sk = game.skills, p = game.player, mode = game.combatMode();
  const lines = (id, copy) => eqp.enchantLines(id, copy).map((l) => l.stat + l.value).join('+');
  const arrow = mode === 'ranged' ? game._arrowInUse() : '';
  const spell = mode === 'magic' ? currentSpell(game).id : '';
  let context = `${purpose || ''}|${game.jobClass}|${mode}|${gearLevelsKey(game)}`
    + `|${eqp.ammo?.id || ''}|${arrow || ''}|${spell}|${p.style}|${p.rangedStyle}|${p.danceStyle}|${JSON.stringify(game.attrs)}|${gearEffectsKey(game)}#`;
  for (const slot of EQUIP_SLOTS) {
    const w = eqp.get(slot), c = eqp.copyIn(slot);
    context += w ? `${w}:${eqp.qualityIn(slot) || ''}:${eqp.refineLevel(w, c)}:${eqp.masteryRank(w)}:${lines(w, c)},` : ',';
  }
  context += '#';
  const bag = [];
  for (const s of game.inventory.slots) {
    const it = s && getItem(s.id);
    if (it?.equip) bag.push(`${s.id}:${Math.min(2, s.qty)}:${s.q || ''}:${eqp.refineLevel(s.id)}:${eqp.masteryRank(s.id)}:${lines(s.id, 'main')}:${eqp.refineLevel(s.id, 'off')}:${lines(s.id, 'off')}`);
    else {
      bag.push('');
      if (it && (it.roundStr != null || it.arrowStr != null)) context += `${s.id}*,`;   // ammo: Equip best loads the best
    }
  }
  if (purpose) {
    context += `|alive:${p.alive}|`;
    const costs = new Map();
    for (const spell of spellsFor(game.jobClass)) {
      if (spell.level > sk.magic) continue;
      for (const [id, qty] of Object.entries(spell.runes)) costs.set(id, Math.max(qty, costs.get(id) || 0));
    }
    for (const [id, qty] of costs) context += `${id}:${Math.min(qty, game.inventory.count(id))},`;
    if (game.jobClass === 'merchant') context += `|coins:${game.inventory.count('coins') >= game.coinThrowCost()}`;
  }
  return { context: context + JSON.stringify(game.enchanting?.glyphs || {}), bag };
}
const upgradeKey = (game, purpose) => { const { context, bag } = upgradeKeyParts(game, purpose); return `${context}#${bag.join(',')}`; };

// Run the real selection on a private copy of the worn gear and bag. A main
// hand swap can return the very weapon that fills the off-hand next.
function previewView(game) {
  const view = Object.create(game), bus = new EventBus();
  view.bus = bus;
  view.msg = () => {};
  view.equipment = new Equipment(bus);
  view.equipment.load(game.equipment.serialize());
  // Your bonuses from outside your gear (life perks, the shrine, quests, a
  // fire) can't change while a plan is made, and a plan asks for your totals
  // tens of thousands of times: take them once.
  const outside = game.equipment.extra?.();
  view.equipment.extra = game.equipment.extra && (() => outside);
  Object.defineProperty(view.equipment, 'game', { value: view });
  view.inventory = new Inventory(bus, game.inventory.minSize);
  view.inventory.slots = game.inventory.serialize();
  if (game.enchanting) {
    view.enchanting = Object.assign(Object.create(game.enchanting), { game: view, glyphs: { ...game.enchanting.glyphs }, _fx: null });
    bus.on('equipment', () => { view.enchanting._fx = null; });
  }
  shareGearScores(view, game);   // a score the copy works out is yours too (gearscore.js)
  return view;
}

function previewBestGear(game, purpose, trace = null) {
  const view = previewView(game);
  if (GEAR_PURPOSES.includes(purpose)) selectPurposeGear(view, purpose, trace);
  else applyBestGear(view);
  return view.equipment;
}

function purposeGearPlan(game, purpose) {
  const { context, bag } = upgradeKeyParts(game, purpose);
  const key = `${context}#${bag.join(',')}`, plans = purposePlans.get(game) || {}, old = plans[purpose];
  if (old?.key === key) return old;
  let plan;
  if (old?.context === context && planStands(game, purpose, old, bag)) plan = { ...old, key, bag };
  else {
    const trace = { hands: null, steps: [] };
    const eq = previewBestGear(game, purpose, trace);
    const changes = wornChanges(wornSnapshot(game.equipment), wornSnapshot(eq));
    const slots = new Set(changes.filter((change) => change.to).map((change) => change.slot));
    plan = { key, context, bag, trace, gear: currentOutfit(eq), slots };
  }
  plans[purpose] = plan;
  purposePlans.set(game, plans);
  return plan;
}

/** The slots Equip best would change: a Set of slot names ('ammo' for
 *  better rounds). Three better shields are one slot, one upgrade. */
export function upgradeSlots(game, purpose) {
  if (GEAR_PURPOSES.includes(purpose)) return new Set(purposeGearPlan(game, purpose).slots);
  const key = upgradeKey(game, purpose), c = slotSets.get(game);
  if (c && c.key === key) return new Set(c.set);
  const changes = wornChanges(wornSnapshot(game.equipment), wornSnapshot(previewBestGear(game, purpose)));
  const out = new Set(changes.filter((c) => c.to).map((c) => c.slot));
  slotSets.set(game, { key, set: new Set(out) });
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
