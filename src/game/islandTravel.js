import { findPath } from '../engine/pathfinding.js';
import { deadlyAt } from './autoflow.js';
import { legalMrtDeparture } from './travel.js';
import { safeRouteCfg } from './whatnext.js';

import { ISLAND_RANGE as NEARBY } from '../arena/islandProtocol.js';
import { TOWN_RAIDS } from '../data/townRaids.js';

// Use the live map's public station directory. world.station(id) alone also
// resolves ferry destinations and other places outside the MRT network.
function publicStop(world, stop) {
  return !stop.access && !stop.temporary && typeof stop.id === 'string' && /^[a-z0-9_-]{1,48}$/.test(stop.id)
    && world.inBounds(stop.x, stop.y) && !world.isBlocked(stop.x, stop.y)
    && legalMrtDeparture(world, stop.x, stop.y);
}

export function islandRallies(game) {
  const { world } = game;
  if (world.country) return TOWN_RAIDS.filter(town => town.country === world.country)
    .map(({id, name, country}) => ({id: 'town_' + id, name, country}));
  return world.stations.filter(stop => publicStop(world, stop))
    .map(({ id, name }) => ({ id, name }))
    .sort((a, b) => Number(b.id === 'kampong_glam') - Number(a.id === 'kampong_glam') || a.name.localeCompare(b.name, 'en'));
}

// Meeting links identify a public place. A link can never supply arbitrary
// coordinates or move someone to a different country without their consent.
export function meetingPlace(game, id) {
  const town = TOWN_RAIDS.find(t => 'town_' + t.id === id);
  if (town) return { id, name: town.name, country: town.country };
  const home = game.world.country ? game._singapore?.world : game.world;
  const stop = home?.stations.find(s => s.id === id);
  if (stop && publicStop(home, stop)) return { id, name: stop.name, country: 'Singapore' };
}

function decline(game, message) {
  game.msg(message, 'system');
  return false;
}

function ready(game) {
  const p = game.player;
  if (!p.alive || game.pendingStyleChoice || game.pendingClassChoice || game.pvpScene || game.arenaDuel
      || game.waves?.active || !legalMrtDeparture(game.world, p.x, p.y)) {
    return decline(game, 'Return to the open island to meet another player.');
  }
  if (game.playerStun > 0 || game.playerRoot > 0 || game._dodging || p.quickStep || game._attackMotion
      || game.casting || p.action?.type === 'attack' || game.hasNpcAttacker()) {
    return decline(game, 'Wait until you are out of combat and free to move.');
  }
  if (game.autoBattle || game.autoQuest || game._autoLife || game.autoGatherBest || game.trainingPlan?.active || game.trainingRetreat) {
    return decline(game, 'Pause automatic play before heading to a meetup.');
  }
  if (p.action || p.stick || game._driving || p.isMoving || p.path.length) {
    return decline(game, 'Finish or stop your current action before heading to a meetup.');
  }
  return true;
}

/** Called only by the player's Ride button. The map handles fare, arrival and discovery. */
export function travelToRally(game, id) {
  if (game.world.country) {
    const place = meetingPlace(game, id);
    const town = game.world.towns.find(t => 'town_' + t.id === id);
    if (!town || place?.country !== game.world.country) return decline(game, 'Choose a town on this map.');
    if (!ready(game)) return false;
    if (game.townRaid || game.hazardAt(town.x, town.y) || deadlyAt(game, town.x, town.y))
      return decline(game, 'Wait until the town square is safe.');
    if (game.player.x === town.x && game.player.y === town.y) return decline(game, 'You are already there.');
    return game.walkToFar({ x: town.x, y: town.y, label: town.name }, 0);
  }
  const stop = game.world.stations.find(st => st.id === id);
  if (!stop || !publicStop(game.world, stop)) return decline(game, 'Choose an available MRT meeting point.');
  if (!ready(game)) return false;
  const { x, y, name } = stop;
  if (game.player.x === x && game.player.y === y) return decline(game, `You are already at ${name}.`);
  if (deadlyAt(game, x, y) || game.hazardAt(x, y)) return decline(game, 'That stop is dangerous. Choose a safer meeting point.');
  return game.mrtFromMap(id);
}

/** One cancellable walk to a snapshot. Never follow a remote player's future moves. */
export function approachPlayer(game, peer) {
  if (!ready(game)) return false;
  const p = game.player;
  if (!Number.isFinite(peer?.x) || !Number.isFinite(peer?.y)
      || Math.hypot(peer.x - p.fx, peer.y - p.fy) > NEARBY) {
    return decline(game, 'Walk closer or choose a meeting point first.');
  }
  const goal = { x: Math.round(peer.x), y: Math.round(peer.y) };
  const start = game.playerTile();
  if (!game.world.inBounds(goal.x, goal.y)) return decline(game, 'That player is outside the map.');
  if (start.x === goal.x && start.y === goal.y) return decline(game, 'You are already together.');

  // Require a route all the way to their tile, then stop one step short.
  // A range-only search can finish on the wrong side of a cliff or canal.
  const cfg = safeRouteCfg(game);
  const avoidTile = (x, y) => cfg.isBlocked(x, y) || game.hazardAt(x, y);
  const path = findPath({ ...cfg, isBlocked: avoidTile }, start, goal, { maxNodes: 4000 });
  if (!path.length || path.length > NEARBY * 2) return decline(game, 'No safe walk nearby. Try another meeting point.');
  path.pop();
  if (!path.length) return decline(game, 'You are already together.');

  // The manual travel action supports Esc and checks avoidTile when smoothing turns.
  const target = path.at(-1);
  const resume = () => game.msg('You reached the player’s last shared position.', 'system');
  const action = { type: 'travelboard', target, manualTravel: true, avoidTile, resume };
  if (!game.beginAction(action, target, false, path)) return false;
  game.msg('Walking to the player’s last shared position. Press Esc to stop.', 'system');
  return true;
}
