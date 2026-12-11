import { encounterSignatureDrops } from '../data/fieldEncounters.js';
import { ALL_BOSS_IDS, getNpc } from '../data/npcs.js';
import { ITEMS } from '../data/items.js';
import { EQUIP_SLOTS } from './equipment.js';

export const TROPHY_COST = 3;

let pools;
export function trophyPool(boss) {
  if (!pools) pools = new Map(ALL_BOSS_IDS.map((id) => {
    const def = getNpc(id);
    const drops = [...(def.trophyDrops || []), ...encounterSignatureDrops(id, def.fieldParent)];
    return [id, [...new Set(drops.map((drop) => drop.id))].filter((item) => ITEMS[item]?.equip)];
  }));
  const pool = pools.get(boss);
  return pool?.length >= 2 ? pool : [];
}

export function readTrophyExchange(data) {
  const out = {};
  for (const [boss, state] of Object.entries(data || {})) {
    const pool = trophyPool(boss);
    if (!pool.length) continue;
    const credit = Number.isSafeInteger(state?.credit) ? Math.max(0, state.credit) : 0;
    const target = pool.includes(state?.target) ? state.target : pool[0];
    out[boss] = { credit, target };
  }
  return out;
}

export function trophyState(game, boss) {
  const pool = trophyPool(boss);
  if (!pool.length || !(game.kills?.[boss] > 0)) return null;
  const all = game.trophyExchange ??= {};
  return all[boss] ??= { credit: 0, target: pool[0] };
}

export function spareTrophies(game, id) {
  const bag = game.inventory.count(id);
  const elsewhere = game.bank.count(id) + EQUIP_SLOTS.filter((slot) => game.equipment.get(slot) === id).length;
  return Math.max(0, bag - (elsewhere ? 0 : 1));
}

export function selectTrophy(game, boss, id) {
  const state = trophyState(game, boss);
  if (!state || !trophyPool(boss).includes(id)) return false;
  state.target = id;
  game.saveSoon = true;
  return true;
}

export function turnInTrophy(game, boss, id) {
  const state = trophyState(game, boss);
  if (!state || !trophyPool(boss).includes(id) || !spareTrophies(game, id) || state.credit >= Number.MAX_SAFE_INTEGER) return false;
  if (game.inventory.remove(id, 1) !== 1) return false;
  state.credit++;
  game.saveSoon = true;
  return true;
}

export function claimTrophy(game, boss) {
  const state = trophyState(game, boss);
  if (!state || state.credit < TROPHY_COST || !trophyPool(boss).includes(state.target)
    || game.inventory.canAdd(state.target, 1) < 1) return false;
  if (game.inventory.add(state.target, 1) !== 1) return false;
  state.credit -= TROPHY_COST;
  game.collection?.record(`boss:${boss}`, state.target, 1);
  game.saveSoon = true;
  return true;
}
