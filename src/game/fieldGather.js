import { FIELD_MATERIALS, FIELDWORK_COST } from '../data/fieldMaterials.js';
import { OBJECTS } from '../data/objects.js';
import { getItem } from '../data/items.js';
import { fieldTendingOptions } from './fieldTending.js';
import { gatherAccess } from './gatheraccess.js';
import { fishRequirement, fishingSource, gatherSources } from './skillguide.js';
import { pauseTraining } from './training.js';
import { gatheringTravel, nextPickedGatherTrip, specialNode } from './whatnext.js';
import { miningOdds } from './xprate.js';

// A purchase, a monster drop or an ordinary recipe for the raw item does
// not roll a find. Only offer gathering methods that actually roll it.
export function fieldGatherOptions(game, material) {
  const find = FIELD_MATERIALS.find(f => f.id === material);
  if (!find) return [];
  const access = gatherAccess(game), options = [], byNode = new Map();
  for (const row of gatherSources()) {
    if (!row.objIds?.length || !row.gives.some(g => g.id === material)) continue;
    const def = OBJECTS[row.key];
    if (!def || def.type === 'raincap') continue; // waits for rain with the tending jobs
    if (def.type === 'reclaim' && ![def.gives, def.fibre].includes(find.source)) continue;
    const src = row.water ? fishingSource(game, row) : row;
    const give = src.gives.find(g => g.id === material);
    const chance = give.gemFindShare ? miningOdds(game, def).dropChance(give) : give.chance;
    let reason = access(def)?.message || '', level = src.level;
    let note = '';
    if (give.fromFish) {
      const rig = fishRequirement(game, src, give);
      if (rig) {
        level = rig.level;
        note = `Use ${rig.name} at Fishing level ${level} or higher.`;
        if (!chance && !reason) reason = note;
      }
    }
    const option = { key: row.key, objIds: row.objIds, skill: src.skill, name: def.name,
      level, note, reason, chance, kind: 'gather', harvest: give.fromFish };
    options.push(option);
    for (const id of row.objIds) byNode.set(id, option);
  }
  const { x, y } = game.playerTile();
  if (byNode.size) for (const obj of game.world.objects) {
    const option = byNode.get(obj.objId);
    if (!option || specialNode(obj)) continue;
    const dist = Math.max(Math.abs(obj.x - x), Math.abs(obj.y - y));
    if (!option.spot || dist < option.dist) Object.assign(option, { spot: obj, dist });
  }
  for (const option of options) {
    if (!option.spot) option.reason ||= 'No matching spot on this map.';
    if (!option.chance) option.reason ||= 'This find is unavailable with your current gear.';
  }
  for (const tend of fieldTendingOptions(game, find.source)) {
    const spot = tend.nodes?.[0];
    options.push({ ...tend, spot,
      dist: spot ? Math.max(Math.abs(spot.x - x), Math.abs(spot.y - y)) : Infinity });
  }
  return options.sort((a, b) => Number(!!a.reason) - Number(!!b.reason)
    || Number(!!b.spot) - Number(!!a.spot) || (b.chance || 0) - (a.chance || 0)
    || a.dist - b.dist || a.level - b.level);
}

// Resolve a safe route before switching out of a running quest or hunt.
// Waiting for a spent local node is a valid start, just as in the skill guide.
export function fieldGatherPlan(game, material, option) {
  const missing = Math.max(0, FIELDWORK_COST - game.inventory.count(material));
  let reason = option?.reason || '';
  if (!missing) reason = 'You already have enough finds. Return to the preview.';
  else if (!game.player.alive) reason = 'Wait for respawn to start gathering.';
  else if (game.waves.active || game.arenaDuel) reason = 'Finish your battle before starting this trip.';
  else if (!option) reason = 'There is no gathering spot for this find right now.';
  else if (game.worldEvents?.ownsTravel?.() || game.teleports?.cast) reason = 'Finish your current trip first.';
  const plan = { missing, option, reason, spot: option?.spot };
  if (!reason && option.kind === 'gather') {
    plan.trip = nextPickedGatherTrip(game, option.objIds, null, { onWait: obj => { plan.waiting = obj; } });
    if (plan.trip || plan.waiting) plan.spot = plan.trip?.goal || plan.waiting;
    else plan.reason = 'No safe route from here. Try another spot or move closer.';
  } else if (!reason) {
    const route = gatheringTravel(game, option.nodes, { preferFastTravel: true });
    if (route) plan.spot = route.goal;
    else plan.reason = 'No safe route from here. Try another spot or move closer.';
  }
  return plan;
}

// Re-read supplies, tackle, weather and reachability at the moment of the
// click. A route is temporary and never changes the player's gather picks.
export function startFieldGather(game, material, key) {
  const option = fieldGatherOptions(game, material).find(o => o.key === key);
  const { reason, trip, waiting, missing } = fieldGatherPlan(game, material, option);
  if (reason) return reason;
  const tend = option.kind !== 'gather';
  const node = trip?.goal || waiting || option.spot;
  if (game.trainingPlan?.active) pauseTraining(game, 'Paused for Fieldwork');
  if (game.player.action || game.player.isMoving) game._cancelGatherApproach(game.player.action);
  game._startGatheringJob(node?.objId || option.objIds[0], {
    fieldFind: material, fieldTend: tend ? option : null, waiting, harvest: option.harvest,
  });
  const error = game._autoRun(() => {
    if (tend) return option.advance(game, option);
    if (trip && !game._gatherAt(trip.goal, trip)) return 'Could not start the route. Try another gathering spot.';
    return '';
  });
  if (error) {
    game.toggleAutoGather(false);
    return error;
  }
  game.msg(`Fieldwork · Gathering ${missing} more × ${getItem(material).name}.`, 'system');
  return '';
}
