// Server-only. The caller owns the lease and the elapsed-time cursor. This
// module only advances a private game, with no storage or timers of its own.
import { Game } from './game.js';
import { classJobLine, isClassJob } from './classquests.js';
import { canQueueQuest } from './questOrder.js';
export { classJobsReady } from './classquests.js';
export { saveSummary } from './cloud.js';
import { TICK_MS } from '../config.js';
import { MAX_FRAME_DELTA_MS } from '../core/loop-controller.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { COOKING, DISHES } from '../data/cooking.js';
import { CON_STATIONS, conRecipes } from '../data/construction.js';
import { CRAFT } from '../data/crafting.js';
import { SURFACE_TICKS } from '../data/diving.js';
import { TACKLE } from '../data/fishingWaters.js';
import { ITEMS } from '../data/items.js';
import { OBJECTS } from '../data/objects.js';
import { SKILL_IDS } from '../data/skills.js';
import { SMELT, SMITH } from '../data/smithing.js';
import { SKILL_XP_REVISION } from '../data/xp.js';
import { AUTO_KINDS, jobKey, nextJob, tradeRecipes } from './autoprocess.js';
import { diveBreath } from './diving.js';
import { EQUIP_SLOTS } from './equipment.js';
import { gatherAccess } from './gatheraccess.js';
import { GATHER_RANGES, inGatherArea, validGatherArea } from './gatherarea.js';
import { QUALITY } from './loot.js';
import { LIFE_SHORTCUTS, startLifeAuto } from './quickbar.js';
import { activeRelief, setActiveRelief } from './relief.js';
import { captureAwayWork, restoreSnapshot, snapshot } from './save.js';
import { readSafety, readTraining } from './training.js';

const MAX_SLICE_MS = 15 * 60 * 1000;
const GATHER_TYPES = new Set(['rock', 'tree', 'hunt', 'dig', 'dive', 'fishing', 'forage', 'garden', 'reclaim', 'stall']);
const record = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const whole = (n, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n >= 0 && n <= max;
const known = (table, id) => typeof id === 'string' && Object.hasOwn(table, id);
const stack = (s) => record(s) && known(ITEMS, s.id) && whole(s.qty) && s.qty > 0 &&
  (s.q == null || known(QUALITY, s.q));

// Only the running job may resume. Never accept or restart a job from an
// away-work ID, even if it is normally available to the player's class.
function validQuest(data, id) {
  if (!canQueueQuest(data, id)) return false;
  if (!isClassJob(id)) return known(data.quests, id);
  const active = data.classJobs?.active, line = classJobLine(id);
  return !!line && line.cls === data.jobClass && active?.id === id && active.state === 'active'
    && whole(active.step, line.steps.length - 1);
}

// Check the original order before restoreSnapshot can discard malformed
// entries. Never start a different quest by silently promoting a later row.
function resumableQuest(data, { id, suggested }) {
  const queue = data.autoQuestQueue ?? [];
  if (!Array.isArray(queue) || !queue.every(key => validQuest(data, key)) ||
      new Set(queue).size !== queue.length || (suggested != null && typeof suggested !== 'boolean')) return false;
  if (id === 'slayer') return !suggested;
  if (queue.length) return !suggested && id === queue[0];
  if (!validQuest(data, id)) return false;
  if (suggested) return data.quests[data.primaryQuestId]?.state !== 'active';
  return isClassJob(id) || data.quests[id].state === 'active';
}

function validWork(data, w) {
  if (!record(w) || w.v !== 1 || !whole(w.tick, TICK_MS - 1)) return false;
  const tile = whole(w.x) && whole(w.y);
  const limit = w.limit === null || (whole(w.limit) && w.limit > 0);
  switch (w.kind) {
    case 'plan': return !!readTraining(data.trainingPlan, true)?.active;
    case 'retreat': return !!readSafety(data.trainingSafety)?.retreat;
    case 'care': return data.parenting?.auto === true;
    case 'battle': return record(data.settings?.autoCfg);
    case 'quest': return resumableQuest(data, w);
    case 'life': return LIFE_SHORTCUTS.includes(w.skill) && w.skill !== 'parenting';
    case 'gather': {
      if (!data.settings.autoGather || !known(OBJECTS, w.id) || (!tile && (w.x != null || w.y != null))) return false;
      if (w.area != null && (!record(w.area) || !whole(w.area.x) || !whole(w.area.y)
          || !GATHER_RANGES.includes(w.area.radius) || w.area.radius === 0 || w.best != null
          || !Array.isArray(data.settings.gatherPicks) || !data.settings.gatherPicks.includes(w.id))) return false;
      const def = OBJECTS[w.id];
      return GATHER_TYPES.has(def.type) && (w.best == null || w.best === def.skill) &&
        (def.type !== 'fishing' || (known(TACKLE, data.fishingTackle) &&
          (!tile || (Number.isFinite(w.cast) && w.cast >= 0 && w.cast < 1)))) &&
        (w.breath == null || (def.type === 'dive' && whole(w.breath) &&
          whole(w.surface, SURFACE_TICKS) && (w.breath === 0) === (w.surface > 0)));
    }
    case 'fire': return limit && typeof w.all === 'boolean' && known(ITEMS, w.id) && ITEMS[w.id].tags?.includes('log') === true;
    case 'make': return tile && limit && known(OBJECTS, w.id) && typeof w.key === 'string' &&
      w.key.length > 0 && w.key.length <= 512 && (w.all == null || AUTO_KINDS.includes(w.all));
    default: return false;
  }
}

// New handoffs must come from a current client. A lease the server accepted
// before the XP update can still finish, with the same structural checks.
export function validSave(data) {
  return validCheckpoint(data, false);
}

function validCheckpoint(data, parked) {
  const p = data?.player, w = data?.awayWork;
  return data?.version === 1 &&
    (data.skillXpRevision === SKILL_XP_REVISION || (parked && data.skillXpRevision === 1)) &&
    (data.worldLayout == null || data.worldLayout === 'singapore') && known(CLASS_BY_ID, data.jobClass) &&
    record(p) && whole(p.x) && whole(p.y) && Number.isFinite(p.hp) && p.hp > 0 &&
    whole(data.playMs) && record(data.play) && record(data.quests) && record(data.settings) &&
    validWork(data, w) &&
    record(data.skills) && SKILL_IDS.every(id => Number.isFinite(data.skills[id]) && data.skills[id] >= 0) &&
    Object.keys(data.skills).every(id => SKILL_IDS.includes(id)) &&
    Array.isArray(data.inventory) && data.inventory.every(s => s === null || stack(s)) &&
    Array.isArray(data.bank) && data.bank.every(stack) && record(data.equipment) &&
    EQUIP_SLOTS.every(slot => data.equipment[slot] == null || known(ITEMS, data.equipment[slot])) &&
    (data.equipment._ammo == null || stack(data.equipment._ammo)) &&
    !/"(?:__proto__|constructor|prototype)"\s*:/.test(JSON.stringify(data));
}

function site(game, w) {
  if (!whole(w.x) || !whole(w.y) || !game.world.inBounds(w.x, w.y)) return null;
  const obj = game.world.objectAt(w.x, w.y);
  return obj && obj.objId === w.id && !obj.worldEvent && !obj.depleted ? obj : null;
}

function gather(game, w) {
  const def = OBJECTS[w.id];
  const node = w.x == null && w.y == null ? null : site(game, w);
  if ((!node && (w.x != null || w.y != null)) || gatherAccess(game)(node || def)) return false;
  const picks = !w.best && game.gatherPicks.has(w.id) ? def.skill : null;
  // The same centre survives every away slice, including a wait between
  // nodes. A malformed checkpoint must never turn into an unrestricted trip.
  if (w.area != null && (!picks || !validGatherArea(game.world, w.area)
      || !inGatherArea(w.area, game.player.x, game.player.y)
      || (node && !inGatherArea(w.area, node.x, node.y)))) return false;
  game._startGatheringJob(w.id, { best: w.best, picks, area: w.area && { ...w.area } });
  if (!node) return true; // already waiting for the resource to respawn
  if (!game._gatherAt(node)) return false;
  const a = game.player.action;
  if (a.type === 'fish') a.castProgress = w.cast;
  if (a.type === 'dive' && w.breath != null) {
    const max = diveBreath(game);
    if (w.breath > max) return false;
    Object.assign(a, { maxBreath: max, breath: w.breath, surface: w.surface });
  }
  if (whole(w.pickTicks, 9)) a.pickTicks = w.pickTicks;
  return true;
}

const STATIONS = {
  range: 'cook', fire: 'cook', furnace: 'smelt', anvil: 'smith', craft: 'craft',
  fletch: 'fletching', herblore: 'herblore', tinker: 'tinkering', enchant: 'enchanting',
  restore: 'archaeology', hawkstall: 'hawkering', waubench: 'wau',
};

// Rebuild a job from the server's recipe book at the actual workstation.
// The client supplies only the choice and quantity, never inputs or XP.
function recipeJob(kind, key) {
  if (kind === 'cook' && key.startsWith('cook:')) {
    const rawId = key.slice(5);
    return known(COOKING, rawId) && { type: 'cook', rawId };
  }
  const recipes = { cook: DISHES, smelt: SMELT, smith: SMITH, craft: CRAFT }[kind];
  const construction = CON_STATIONS.includes(kind);
  const type = kind === 'cook' ? 'cookdish' : recipes ? kind : 'recipe';
  const skill = recipes ? undefined : construction ? 'construction' : kind;
  for (const recipe of recipes || (construction ? conRecipes(kind) : tradeRecipes(kind))) {
    const job = { type, recipe, skill };
    if (jobKey(job) === key) return job;
  }
  return null;
}

function startBatch(game, w) {
  if (w.kind === 'fire') {
    if (!game.burnableLogs().includes(w.id)) return false;
    return game.startFiremaking(w.all ? null : w.id, w.limit ?? Infinity);
  }
  const obj = site(game, w);
  if (!obj) return false;
  const { type, skill } = obj.def;
  const kind = type === 'islandworkshop' ? skill : CON_STATIONS.includes(type) ? type : STATIONS[type];
  if (!AUTO_KINDS.includes(kind) || (kind === 'hawkering' && !game.hawker.rented)) return false;
  if (w.all != null) {
    if (w.all !== kind && !(kind === 'homebench' && ['build', 'saw'].includes(w.all))) return false;
    const job = nextJob(game, w.all);
    if (!job || jobKey(job) !== w.key) return false;
    return game.startAll(w.all, obj);
  }
  const job = recipeJob(kind, w.key);
  return !!job && game.beginAction({ ...job, obj, limit: w.limit ?? Infinity }, obj, true);
}

function startWork(game, w) {
  switch (w.kind) {
    case 'plan': return game.trainingPlan?.active === true;
    case 'retreat': return game.trainingRetreat;
    case 'care': return game.parenting.auto;
    case 'battle': game.toggleAutoBattle(true); return true;
    case 'quest':
      if (!resumableQuest(game, w) || game.questGuide(w.id).kind === 'none') return false;
      // For a new unqueued quest the server chooses its own suggestion.
      // Keep an active suggestion across slices without pinning it as a Go.
      if (w.suggested && game.quests[w.id]?.state === 'notStarted' && game.autoQuestPick() !== w.id) return false;
      game.autoQuestId = w.id === 'slayer' || (!game.autoQuestQueue.length && !w.suggested) ? w.id : null;
      game.toggleAutoQuest(true);
      if (w.suggested) game._autoQuestCurrent = w.id;
      return true;
    case 'gather': return gather(game, w);
    case 'life': {
      // Wait alongside this plot, hive or pen while its produce matures.
      const wait = { farming: 'farm', beekeeping: 'hive', kampong_keeping: 'pen' }[w.skill];
      if (wait && w.waiting === wait && game.autoGather) {
        game._autoLife = { kind: wait };
        return true;
      }
      return startLifeAuto(game, w.skill);
    }
    case 'make': case 'fire': return startBatch(game, w);
    default: return false;
  }
}

function stopReason(game, w) {
  if (!game.player.alive) return 'death';
  if (game.trainingRetreat) return null;
  if (game._planStop) return game._planStop;
  if (w.kind === 'retreat') return 'supplies';
  if (w.kind === 'plan') return game.trainingPlan?.active ? null : 'interrupted';
  if (game.inventory.isFull()) return 'full';
  if (game.story.scene || game.waves.active) return 'interrupted';
  if (w.kind === 'battle') return game.autoBattle ? null : 'interrupted';
  if (w.kind === 'quest') {
    if (game.autoQuest && game.autoQuestPick()) return null;
    return w.id !== 'slayer' && game.autoQuestQueue.length ? 'interrupted' : 'complete';
  }
  if (w.kind === 'care') return game.parenting.auto ? null : 'complete';
  if (w.kind === 'gather') {
    const pause = game.autoGatherPause();
    if (pause && pause.code !== 'depleted') return pause.code === 'capacity' ? 'full' : 'supplies';
    if (game.autoGather && (game._autoLife || game.player.action)) return null;
    return 'interrupted';
  }
  if (w.kind === 'life') return captureAwayWork(game)?.kind === 'life' ? null : 'supplies';
  return game.player.action ? null : 'complete';
}

function counts(data) {
  const totals = {};
  for (const list of [data.inventory, data.bank]) {
    for (const s of list) if (s) totals[s.id] = (totals[s.id] || 0) + s.qty;
  }
  return totals;
}

function gains(before, after) {
  const result = {};
  for (const [key, total] of Object.entries(after)) {
    const change = total - (before[key] || 0);
    if (change > 0 && Number.isFinite(change)) result[key] = change;
  }
  return result;
}

// Only the server's own lease holds encounter state. A client cannot hand
// over an invented almost-defeated boss. Match the exact overworld spawn
// and its variant before continuing a fight across two checkpoints.
function encounter(game) {
  const foe = game.player.action?.type === 'attack' && game.player.action.npc;
  if (!foe?.alive || !foe._overworld || foe.temporary || !foe.attackable || foe.hp <= 0) return null;
  return { id: foe.npcId, x: foe.spawnX, y: foe.spawnY, hp: foe.hp, max: foe.maxHp,
    enraged: !!foe.enraged, special: foe.specialCooldown, area: foe.aoeCooldown,
    attack: foe.attackCooldown, playerAttack: game.player.attackCooldown };
}

function resumeEncounter(game, fight) {
  if (!fight || !game.autoBattle) return;
  const foe = game.npcs.find(n => n._overworld && n.alive && n.attackable && !n.temporary &&
    n.npcId === fight.id && n.spawnX === fight.x && n.spawnY === fight.y && n.maxHp === fight.max);
  if (!foe || !(fight.hp > 0 && fight.hp <= foe.maxHp) ||
      Math.max(Math.abs(game.player.x - foe.x), Math.abs(game.player.y - foe.y)) > 32) return;
  Object.assign(foe, { hp: fight.hp, enraged: fight.enraged, specialCooldown: fight.special,
    aoeCooldown: fight.area, attackCooldown: fight.attack, target: game.player });
  game.player.attackCooldown = fight.playerAttack;
  game.attackNpc(foe, { swingNow: false });
}

export function advanceAway(data, elapsedMs, { deadline = Date.now() + 4000, fight } = {}) {
  if (!Number.isFinite(elapsedMs) || elapsedMs < 1 || !Number.isFinite(deadline) || Date.now() >= deadline) return null;
  const relief = activeRelief();
  try {
    if (!validCheckpoint(data, true)) return null;
    const remaining = Math.min(MAX_SLICE_MS, Math.floor(elapsedMs));
    if (remaining + data.awayWork.tick < TICK_MS) return null;
    const game = new Game({ layout: data.worldLayout });
    game.backgroundEnabled = game.awayEnabled = game.backgroundProgress = game.awaySimulation = true;
    game.skipPresentation = true;
    // A single instant station batch can contain thousands of individual
    // rolls. Abort the private copy if it cannot complete in this slice.
    game.checkAwayBudget = () => {
      if (Date.now() >= deadline) throw new RangeError('Away batch timed out');
    };
    const checkpoint = structuredClone(data);
    if (!restoreSnapshot(game, checkpoint) || game.player.x !== data.player.x ||
        game.player.y !== data.player.y || Date.now() >= deadline) return null;
    // Resume the migrated recipe and keep renamed stacks out of the gains report.
    const w = checkpoint.awayWork, before = counts(checkpoint);
    // A change of XP scale belongs to the restored character. Only count
    // experience earned by this slice in the player's away report.
    const startingSkills = data.skillXpRevision === SKILL_XP_REVISION ? data.skills : game.skills.serialize();
    game.starterGiven = true;
    game.updateRegion();
    game.tickAcc = w.tick;
    if (!startWork(game, w)) return null;
    if (w.kind === 'battle' || w.kind === 'quest') resumeEncounter(game, fight);
    let elapsed = 0, reason;
    // End only at a tick boundary when the time budget runs out. Movement,
    // hit timing and retargeting use the browser's normal background frames.
    while (elapsed < remaining && Date.now() < deadline) {
      const step = Math.min(remaining - elapsed, TICK_MS - game.tickAcc);
      for (let left = step; left > 0; left -= MAX_FRAME_DELTA_MS) {
        game.update(Math.min(left, MAX_FRAME_DELTA_MS));
      }
      elapsed += step;
      reason = stopReason(game, w);
      if (reason) break;
    }
    if (!elapsed) return null;
    const save = snapshot(game);
    if (!save.awayWork) reason ||= 'interrupted';
    if (reason) delete save.awayWork;
    const xp = gains(startingSkills, save.skills);
    delete xp.strength; // mirrors Melee
    const after = counts(save);
    return { save, elapsedMs: elapsed, reason: reason || 'running', xp,
      items: gains(before, after), spent: gains(after, before),
      fight: !reason && game.autoBattle ? encounter(game) : null };
  } catch {
    // Reject the entire attempt, including partially spent inputs. No caller
    // may advance a lease or commit a half-restored character on this path.
    return null;
  } finally {
    setActiveRelief(relief);
  }
}
