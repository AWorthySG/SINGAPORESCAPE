import { encounterSignatureDrops } from '../data/fieldEncounters.js';
import { SIGNATURE_BOSS_IDS, getNpc, NPCS } from '../data/npcs.js';
import { ITEMS } from '../data/items.js';
import { EQUIP_SLOTS } from './equipment.js';

export const TROPHY_COST = 3;
export const TROPHY_CLEARS_PER_CREDIT = 15;

// Only an opted-in fight that actually scaled up counts for extra progress.
// Use the locked challenge level, even if the player levels up mid-fight.
export function trophyClearValue(level, rematchLevel) {
  return level > 0 && rematchLevel >= 2 * level ? 3 : 1;
}

let pools;
export function trophyPool(boss) {
  if (!pools) pools = new Map(SIGNATURE_BOSS_IDS.map((id) => {
    const def = getNpc(id);
    const drops = [...(def.trophyDrops || []), ...encounterSignatureDrops(id, def.fieldParent)];
    return [id, [...new Set(drops.map((drop) => drop.id))].filter((item) => ITEMS[item]?.equip)];
  }));
  const pool = pools.get(boss);
  return pool?.length >= 2 ? pool : [];
}

export function readTrophyExchange(data) {
  const out = {};
  for (const [id, state] of Object.entries(data || {})) {
    const def = NPCS[id];
    const boss = (def?.boss ? def.fieldParent : null) || id;
    const pool = trophyPool(boss);
    if (!pool.length) continue;
    const previous = out[boss];
    const item = ITEMS[state?.target]?.fieldBase || state?.target;
    const selected = pool.includes(item) ? item : pool[0];
    const target = id === boss ? selected : previous?.target || selected;
    const savedCredit = Number.isSafeInteger(state?.credit) ? Math.max(0, state.credit) : 0;
    const clears = state?.huntClears;
    const partial = Number.isSafeInteger(clears) && clears > 0 && clears < TROPHY_CLEARS_PER_CREDIT ? clears : 0;
    const totalClears = partial + (previous?.huntClears || 0);
    const credit = Math.min(Number.MAX_SAFE_INTEGER, savedCredit + (previous?.credit || 0) + Math.floor(totalClears / TROPHY_CLEARS_PER_CREDIT));
    const remaining = totalClears % TROPHY_CLEARS_PER_CREDIT;
    out[boss] = remaining ? { credit, target, huntClears: remaining } : { credit, target };
  }
  return out;
}

export function trophyState(game, boss) {
  const pool = trophyPool(boss);
  if (!pool.length) return null;
  // Retired lair progress may have moved here before the first regular kill.
  const saved = game.trophyExchange?.[boss];
  if (saved) return saved;
  if (!(game.kills?.[boss] > 0)) return null;
  const all = game.trophyExchange ??= {};
  return (all[boss] ??= { credit: 0, target: pool[0] });
}

export function trophyHuntProgress(state) {
  const goal = TROPHY_COST * TROPHY_CLEARS_PER_CREDIT;
  const clears = state.huntClears || 0;
  const progress = Math.min(goal, state.credit * TROPHY_CLEARS_PER_CREDIT + clears);
  return { goal, progress, remaining: goal - progress, nextCredit: TROPHY_CLEARS_PER_CREDIT - clears };
}

/** Only the real, persistent overworld spawn can move its own exchange forward. */
export function recordTrophyClear(game, npc) {
  if (!npc.alive || !npc.def?.boss || !npc.def.attackable || npc.ally
    || npc.worldBoss || npc.def.worldBoss || npc.wave || npc.def.wave || npc.temporary || npc.rqFoe) return false;
  const boss = npc.npcId;
  if (!game.world.npcSpawns.some((spawn) => spawn.npcId === boss && spawn.x === npc.spawnX && spawn.y === npc.spawnY)) return false;
  const state = trophyState(game, boss);
  if (!state || state.credit >= Number.MAX_SAFE_INTEGER) return false;
  const progress = trophyClearValue(npc.def.level, npc._bossRematchLevel && npc.def.scaledTo);
  state.huntClears = (state.huntClears || 0) + progress;
  if (state.huntClears >= TROPHY_CLEARS_PER_CREDIT) {
    state.huntClears -= TROPHY_CLEARS_PER_CREDIT;
    if (!state.huntClears) delete state.huntClears;
    state.credit++;
    if (state.credit === TROPHY_COST) game.msg(`${getNpc(boss).name}: your chosen trophy is ready in the Collection log.`, 'level');
  }
  if (progress > 1) game.msg(`${getNpc(boss).name} rematch counts as ${progress} clears towards your chosen trophy.`, 'game');
  game.saveSoon = true;
  game.bus.emit('trophyExchange', boss);
  return true;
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
  const bag = game.inventory, held = bag.hold();
  try {
    if (bag.remove(id, 1) !== 1) return false;
    state.credit++;
    game.saveSoon = true;
    return true;
  } finally {
    if (held) bag.release();
  }
}

export function claimTrophy(game, boss) {
  const state = trophyState(game, boss);
  if (!state || state.credit < TROPHY_COST) return false;
  const target = state.target, bag = game.inventory;
  if (!trophyPool(boss).includes(target) || bag.canAdd(target, 1) < 1) return false;
  const held = bag.hold();
  try {
    if (bag.add(target, 1) !== 1) return false;
    state.credit -= TROPHY_COST;
    game.saveSoon = true;
    game.collection?.record(`boss:${boss}`, target, 1);
    return true;
  } finally {
    if (held) bag.release();
  }
}
