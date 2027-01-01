// Gun ammunition: rounds for pistols, sniper rifles and service carbines, and
// the ammo slot they share with bows' arrows.
//
// Pistols have their own supply. Rifles and service carbines share another.
// Guns load rounds into their own ammo slot (Equipment.ammo, a stack of one
// kind of rounds), apart from the ten gear slots, so a stack of rounds never
// gets mastery, enchant lines, refine stars or quality like a piece of gear.
// Bows load arrows into the same slot (a quiver is gear), and both reload from
// the best of their own kind in the pack when it runs dry. A gun keeps rounds
// and a bow keeps arrows: wielding one sends the other's stack back to the pack.
//
// A gun's own power is a third of its Ranged bonus (as it was before rounds);
// the loaded rounds add their `roundStr` on top. Out of rounds, a gun still
// fires plain shot at its own power, so a Pistoler or Sniper is never left
// unable to fight (auto battle never stalls for want of rounds), and the gun
// reloads from the best rounds in the pack whenever its slot runs dry.
//
// Most rounds are picked back up after a fight, so only some shots use a
// round up: a rifle about one shot in five, and pistols, which fire four times
// as often as a bow, one shot in twenty. (Arrows are different: every shot uses
// one, and half come back when the monster dies; game.js _recoverArrows.)
import { getItem, ITEMS } from '../data/items.js';
import { supplyAtLevel } from '../data/dropEquipment.js';
import { CLASS_BY_ID } from '../data/classes.js';

/** The weapon types that fire rounds. */
export const GUN_TYPES = new Set(['pistol', 'rifle', 'service_carbine']);
/** The chance that one shot uses up a round, by gun type. */
export const ROUND_SPEND = { pistol: 0.05, rifle: 0.2, service_carbine: 0.125 };
/** Rounds loaded into a new Pistoler's or Sniper's ammo slot, and handed once
 *  to a gun user from before rounds (see grantStarterRounds). */
export const STARTER_ROUNDS = 999;
export const OLD_SAVE_ROUNDS = 500;
// The special rounds' effects, each on SPECIAL_CHANCE of the hits that land.
export const SPECIAL_CHANCE = 0.2;
export const INCENDIARY_SHARE = 0.3;   // fire: a burst of extra fire damage
export const FROST_SLOW_TICKS = 5;     // frost: the foe moves and attacks slower for 3s
export const SHOCK_SHARE = 0.5;        // shock: the bolt jumps to one foe nearby

export const isGunId = (weaponId) => !!weaponId && GUN_TYPES.has(getItem(weaponId)?.equip?.weaponType);
/** Is this item a stack of rounds (rather than arrows)? */
export const isRound = (id) => { try { return typeof getItem(id).roundStr === 'number'; } catch { return false; } };
/** Arrows, the ammo bows fire (rounds are ammo too, but only guns fire them). */
export const isArrow = (id) => { try { const it = getItem(id); return !!it.tags?.includes('ammo') && !isRound(id); } catch { return false; } };
/** A bow: a ranged weapon that fires arrows (guns and thrown weapons are `noAmmo`). */
export const isBowId = (weaponId) => { try { const e = weaponId && getItem(weaponId).equip; return !!e && e.combatType === 'ranged' && !e.noAmmo && !GUN_TYPES.has(e.weaponType); } catch { return false; } };
const gunKind = type => type === 'pistol' ? 'pistol' : GUN_TYPES.has(type) ? 'rifle' : null;
export const ammoKind = weaponId => gunKind(ITEMS[weaponId]?.equip?.weaponType) || (isBowId(weaponId) ? 'arrow' : null);
export const ofKind = (id, kind) => kind === 'arrow' ? isArrow(id) : !!kind && ITEMS[id]?.roundKind === kind;
const ammoStr = (id) => { const it = getItem(id); return it.roundStr ?? it.arrowStr ?? 0; };
/** "rune rounds", "1 bronze arrow"... (rounds are named in the plural already). */
export const ammoName = (id, qty = 2) => `${getItem(id).name.toLowerCase()}${isArrow(id) && qty !== 1 ? 's' : ''}`;
/** Does this class fight with a gun? */
export const classRoundKind = classId => gunKind(CLASS_BY_ID[classId]?.weapon);
export const classUsesGuns = classId => !!classRoundKind(classId);

/** Resolve shared rewards and pre-split items. Existing rifle ids are the
 *  canonical keys for loot tables and collection credit. */
export function roundsForClass(id, classId) {
  const family = ITEMS[id]?.roundKind;
  if (!family) return id;
  const kind = classRoundKind(classId) || 'rifle';
  if (family === kind) return id;
  return kind === 'pistol' ? id.replace(/_rounds$/, '_pistol_rounds') : id.replace(/_pistol_rounds$/, '_rounds');
}

/** The rounds a gun user picks up where an arrow drop would fall (see the loot in Game.killNpc):
 *  the same metal's rounds, with dragon arrows turning into obsidian rounds. */
export function roundsForArrow(arrowId, tier = Infinity, classId = null) {
  const m = /^([a-z]+)_arrow$/.exec(arrowId || '');
  if (!m) return null;
  const id = m[1] === 'dragon' ? 'obsidian_rounds' : `${m[1]}_rounds`;
  return ITEMS[id] ? supplyAtLevel(roundsForClass(id, classId), tier) || null : null;
}

// Cache the catalogue, never a player's ammo counts or slot numbers. The
// live inventory index follows reloads, loot, sorting and split stacks.
const families = new Map();
function ammoIds(kind) {
  if (!families.has(kind)) families.set(kind, Object.keys(ITEMS).filter(id => ofKind(id, kind)));
  return families.get(kind);
}

export function arrowsInBag(inventory) {
  if (!inventory.count || !(inventory.size > 64)) {
    return inventory.slots.reduce((n, s) => n + (s && isArrow(s.id) ? s.qty : 0), 0);
  }
  let count = 0;
  for (const id of ammoIds('arrow')) count += inventory.count(id);
  return count;
}

/** The pack slot holding the strongest ammo of `kind` (highest roundStr or arrowStr), or -1. */
export function bestAmmoIdx(inventory, kind) {
  if (!kind) return -1;
  let best = -1, bs = -1;
  const consider = (sl, i) => {
    const st = ammoStr(sl.id);
    if (st > bs) { bs = st; best = i; }
  };
  if (inventory.indicesFor && inventory.size > 64) {
    for (const i of inventory.indicesFor(ammoIds(kind))) consider(inventory.slotAt(i), i);
  } else {
    inventory.slots.forEach((sl, i) => { if (sl && ofKind(sl.id, kind)) consider(sl, i); });
  }
  return best;
}

/** How hard a gun shot hits before Ranged bonuses: the gun's own power (a third
 *  of its Ranged bonus) plus the loaded rounds' strength. `wpnEquip` is the gun's `equip`. */
export function gunShotStr(equipment, wpnEquip) {
  // Shots can come from either hand. Match the actual weapon before applying
  // its unlocked tier, leaving standalone weapon previews at their base power.
  const main = equipment.get?.('weapon');
  const id = ITEMS[main]?.equip === wpnEquip ? main : equipment.get?.('shield');
  const stats = id && ITEMS[id]?.equip === wpnEquip ? equipment.baseBonuses?.(id) : null;
  const base = Math.floor(((stats ?? wpnEquip?.bonuses)?.ranged || 0) / 3);
  if (!GUN_TYPES.has(wpnEquip?.weaponType)) return base;
  const round = loadedRound(equipment, wpnEquip.weaponType);
  return base + (round ? getItem(round).roundStr : 0);
}

/** Load the rounds or arrows in pack slot `index` into the ammo slot. The same
 *  kind tops the slot up; another kind swaps with what's loaded (it goes back
 *  to the pack). Returns true when loaded. */
export function loadRounds(game, index, { quiet = false } = {}) {
  const s = game.inventory.slotAt(index);
  if (!s || !(isRound(s.id) || isArrow(s.id))) return false;
  const eq = game.equipment, cur = eq.ammo;
  const weapon = ammoKind(eq.get('weapon'));
  const kind = weapon && weapon !== 'arrow' ? weapon : classRoundKind(game.jobClass);
  if (isRound(s.id) && kind && !ofKind(s.id, kind)) {
    if (!quiet) game.msg(`You need ${kind} rounds. Your loaded ammo hasn’t changed.`);
    return false;
  }
  if (cur && cur.id !== s.id && cur.qty > 0) {
    // The old stack goes back into the pack first (it needs a place there).
    if (game.inventory.canAdd(cur.id, cur.qty) < cur.qty) { if (!quiet) game.msg(`You don't have enough inventory space to unload your ${ammoName(cur.id)}.`); return false; }
  }
  const { id, qty } = s;
  game.inventory.removeAt(index, qty);
  if (cur && cur.id !== id && cur.qty > 0) game.inventory.add(cur.id, cur.qty);
  eq.setAmmo(id, (cur && cur.id === id ? cur.qty : 0) + qty);
  const fits = ofKind(id, weapon);
  if (!quiet) game.msg(`You load ${qty} ${ammoName(id, qty)} into your ammo slot.${fits ? '' : isRound(id) ? ' Only guns fire rounds.' : ' Only bows fire arrows.'}`);
  return true;
}

/** Take the loaded rounds or arrows out and put them in the pack. */
export function unloadRounds(game, { quiet = false } = {}) {
  const a = game.equipment.ammo;
  if (!a) return false;
  if (game.inventory.canAdd(a.id, a.qty) < a.qty) { if (!quiet) game.msg("You don't have enough inventory space."); return false; }
  game.inventory.add(a.id, a.qty);
  game.equipment.setAmmo(null, 0);
  if (!quiet) game.msg(`You unload your ${ammoName(a.id, a.qty)}.`);
  return true;
}

/** An ammo slot that is empty, or holds the other kind, reloads from the
 *  strongest matching ammo in the pack. True when loaded. */
export function reloadAmmo(game, kind) {
  if (!kind) return false;
  const a = game.equipment.ammo;
  if (a?.qty > 0 && ofKind(a.id, kind)) return false;
  const i = bestAmmoIdx(game.inventory, kind);
  if (i === -1) return false;
  const id = game.inventory.slotAt(i).id;
  if (!loadRounds(game, i, { quiet: true })) return false;
  game.msg(`You reload with ${ammoName(id)}.`, 'system');
  return true;
}
export const reloadRounds = game => {
  const kind = gunKind(ITEMS[game.equipment.get('weapon')]?.equip?.weaponType);
  return !!kind && reloadAmmo(game, kind);
};

/** After a weapon change: a stack the new weapon can't fire (rounds with a bow,
 *  arrows with a gun) makes way for its own kind from the pack, or goes back to
 *  the pack, so it is never lost. A weapon that fires neither leaves it be. */
export function fitAmmo(game) {
  const kind = ammoKind(game.equipment.get('weapon')), a = game.equipment.ammo;
  if (!kind || !a || ofKind(a.id, kind)) return false;
  return reloadAmmo(game, kind) || unloadRounds(game, { quiet: true });
}

/** Load the strongest ammo in the pack for the weapon in hand (rounds for a
 *  gun, arrows for a bow) if it beats what's loaded (Equip best in slot). True
 *  when something changed. */
export function loadBestRounds(game) {
  const kind = ammoKind(game.equipment.get('weapon'));
  if (!kind) return false;
  const a = game.equipment.ammo;
  if (a && !ofKind(a.id, kind)) return fitAmmo(game);
  const i = bestAmmoIdx(game.inventory, kind);
  if (i === -1) return false;
  const id = game.inventory.slotAt(i).id;
  if (a && a.qty > 0 && (a.id === id || ammoStr(a.id) >= ammoStr(id))) return false;
  return loadRounds(game, i, { quiet: true });
}

/** Rounds (with a gun in hand) or arrows (with a bow) in the pack that beat
 *  the loaded ones (the "Wear it" note). */
export function betterRoundsInPack(game) {
  const kind = ammoKind(game.equipment.get('weapon'));
  if (!kind) return null;
  const i = bestAmmoIdx(game.inventory, kind);
  if (i === -1) return null;
  const s = game.inventory.slotAt(i), a = game.equipment.ammo;
  if (a && a.qty > 0 && ofKind(a.id, kind) && ammoStr(a.id) >= ammoStr(s.id)) return null;
  return s;
}

/** A stale or incompatible stack never grants power, effects or a shot. */
export function loadedRound(equipment, type = ITEMS[equipment.get?.('weapon')]?.equip?.weaponType) {
  const a = equipment.ammo;
  return a?.qty > 0 && ofKind(a.id, gunKind(type)) ? a.id : null;
}

/** Return the round fired even if spending the last one loads a
 *  different stack before the shot reaches the target. */
export function spendRound(game, weaponType) {
  const id = loadedRound(game.equipment, weaponType);
  if (!id || Math.random() >= (ROUND_SPEND[weaponType] ?? 0.2)) return id;
  game.equipment.setAmmo(id, game.equipment.ammo.qty - 1);
  if (!game.equipment.ammo && !reloadRounds(game)) game._outOfAmmo?.(`Out of ${gunKind(weaponType)} rounds. You’ll fire plain shots until you restock.`);
  return id;
}

/** A special round's effect on a hit that landed (incendiary, frost or shock). */
export function roundEffect(game, npc, dmg, roundId = loadedRound(game.equipment)) {
  const sp = ITEMS[roundId]?.special;
  if (!sp || !(dmg > 0) || Math.random() >= SPECIAL_CHANCE) return;
  if (sp === 'frost') { game._slowFoe?.(npc, FROST_SLOW_TICKS); return; }
  const fire = sp === 'fire';
  let target = npc;
  if (!fire) {
    // Shock: the bolt jumps to the nearest other foe within 3 tiles of the target.
    target = game.nearbyNpcs().find((n) => n !== npc && n.alive && n.attackable && !n.temporary && n.hp > 0
      && Math.max(Math.abs(n.x - npc.x), Math.abs(n.y - npc.y)) <= 3 && !game._aoeSpares?.(n));
    if (!target) return;
  }
  if (!target.alive || target.hp <= 0) return;
  const d = Math.min(target.hp, Math.max(1, Math.round(dmg * (fire ? INCENDIARY_SHARE : SHOCK_SHARE))));
  target.takeDamage(d);
  game.addHitsplat(target, d, { aoe: true, tint: fire ? '#ff8a3d' : '#ffe24a' });
  game.spawnSparkle?.(target, fire ? '#ff9a4a' : '#fff27a', 4);
  if (!target.target) target.target = game.player;
  if (target.hp <= 0) game.killNpc(target);
}

/** New Pistolers and Snipers start with rounds loaded; gun users from before
 *  rounds are handed some once (game.gunRoundsGiven, saved). */
export function grantStarterRounds(game, qty = OLD_SAVE_ROUNDS) {
  if (game.gunRoundsGiven) return false;
  const kind = gunKind(ITEMS[game.equipment.get('weapon')]?.equip?.weaponType) || classRoundKind(game.jobClass);
  if (!kind) return false;
  game.gunRoundsGiven = true;
  if (game.equipment.ammo) return false;
  const id = kind === 'pistol' ? 'bronze_pistol_rounds' : 'bronze_rounds';
  game.equipment.setAmmo(id, qty);
  game.msg(`You load ${qty} ${ammoName(id)}. Your ammo slot automatically reloads the strongest matching rounds in your bag.`, 'level');
  return true;
}
