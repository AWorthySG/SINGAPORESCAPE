// One live character and one active World. Inactive scenes keep their own
// object timers, NPC index, loot, hazards and map pins until the session ends.
import { World } from './world.js';
import { refreshRuins } from './siege.js';
import { stopTownRaid } from './townRaid.js';
import { NPC } from './npc.js';
import { monsterAtLevel } from '../data/npcs.js';
import { NpcIndex } from './npcindex.js';
import { setActiveRelief } from './relief.js';
import { clearResponses } from './battleTiming.js';
import { Cinematics } from './cinematics.js';
import { CombatFx } from '../render/combatfx.js';
import { readGrave } from './playbalance.js';
import { pauseTraining } from './training.js';
import { releaseGatherBuffers } from './whatnext.js';

const COUNTRIES = ['Malaysia', 'Indonesia'];
const fields = [
  'world', '_npcIndex', '_farms', 'townMonuments', 'foodCounters', 'reclaimSites',
  'hazards', 'hasTemps', '_worldBoss', 'bossTrack', 'tripStops', 'personalLandmarks',
  'destinations', 'weatherMarks', 'weatherFront', '_respawnAt',
  '_agilityLap', '_fieldLap',
];

function park(g) {
  const scene = { at: { x: g.player.x, y: g.player.y }, grave: g.play.grave };
  for (const field of fields) scene[field] = g[field];
  return scene;
}

function openTile(world, point) {
  return point && Number.isInteger(point.x) && Number.isInteger(point.y) &&
    world.inBounds(point.x, point.y) && !world.isBlocked(point.x, point.y);
}

export function readOverseasVisits(data) {
  const visits = {};
  for (const country of COUNTRIES) {
    const at = data?.[country];
    if (!Number.isSafeInteger(at?.x) || !Number.isSafeInteger(at?.y)) continue;
    visits[country] = { x: at.x, y: at.y, grave: readGrave(at.grave) };
  }
  return visits;
}

function currentVisit(g) {
  const { x, y } = g.player.alive ? g.player : g.world.respawnPoint;
  return { x, y, grave: g.play.grave };
}

export function savedVisits(g) {
  const visits = { ...g.overseasVisits };
  if (g.world.country) visits[g.world.country] = currentVisit(g);
  return readOverseasVisits(visits);
}

export function prepareCountry(g, data) {
  if (!COUNTRIES.includes(data.country)) throw new Error('Unknown destination');
  const world = new World(g.bus);
  world.build(data);
  const visit = g.overseasVisits[data.country];
  const at = openTile(world, visit) ? visit : world.spawnPoint;
  if (!openTile(world, at)) throw new Error('No landing available');
  const grave = visit?.grave;
  if (grave && !openTile(world, grave)) Object.assign(grave, world.respawnPoint);
  return {
    world, at, grave, _npcIndex: new NpcIndex(data.npcSpawns.map(s => {
      const actor = new NPC(s.npcId, s.x, s.y, s.wander, s.opts, true);
      // Outpost packs have the same species as the towns, but higher combat
      // levels. Rebuild both their stats and loot and keep them on respawn.
      if (s.opts?.level) actor.setHomeProfile(monsterAtLevel(s.npcId, s.opts.level, s.opts.zone));
      return actor;
    })),
    townMonuments: world.objects.filter(o => o.objId === 'shrine'),
    foodCounters: [], reclaimSites: [], hazards: [], hasTemps: false, _agilityLap: new Set(),
    tripStops: [], personalLandmarks: [], destinations: { recents: [], favourites: [] },
  };
}

function stopTravel(g) {
  g.ui?.releaseMovementKeys?.();
  g.teleports.interrupt();
  pauseTraining(g, 'Paused for travel');
  g.trainingRetreat = false;
  if (g.autoQuest) g.toggleAutoQuest(false, 'you changed countries.');
  if (g.autoGather) g.toggleAutoGather(false);
  if (g.autoBattle) g.toggleAutoBattle(false);
  g.releaseAttack();
  g.cancelQueuedAbility();
  clearResponses(g);
  g.player.stopNow();
  g.player.clearAction();
  g.player.stick = g.player.target = g.player.quickStep = null;
  g.player.swingAim = null;
  g._autoLast = g._autoPickRetry = g._pickSkip = null;
  g._autoRetarget = g._driving = false;
  g.fishSchools.list.length = 0;
  g.fishSchools.nextAt = null;
  g._manualWalk = g.activeRoute = g.tripTarget = null;
  g._autoLife = g.autoGatherBest = g._questFoe = g._attackMotion = null;
  g.classField = g._classStrike = g._classStepPath = null;
  g.hover = g.worldSelection = g.actionPulse = null;
  g._pathCfg = g._near = g._around = null;
  // Park the map and its persistent actors, not full-world walks or
  // proximity results. Object ids and monster bands are local to a map.
  releaseGatherBuffers(g.world);
  g._npcIndex.discardQueries();
  g._autoRoutes = g._interactBox = g._prompt = null;
  g._courses = g._wbTowns = g._bankSpots = undefined;
  g._autoTop = g._autoTopFor = undefined;
  g._autoSkip.clear();
  g._autoFled.clear();
  for (const e of g.effects) g._impacts.release(e);
  for (const p of g.particles) g._impacts.release(p);
  g.effects.length = g.particles.length = 0;
  const seen = g.cine.seenRegions;
  g.cine = new Cinematics();
  g.cine.seenRegions = seen;
  g.cfx = new CombatFx();
}

// Passing no destination is a return trip. Build the entire destination
// before detaching the old world, so failed downloads cannot strand a save.
export function changeCountry(g, destination = null) {
  const previous = g.world, from = previous.country;
  if (from ? !g._singapore || destination : !destination?.world.country) return false;
  const scene = from ? g._singapore : destination;
  if (g.townRaid) stopTownRaid(g, 'Raid ended when you left the country.');
  // A player can sail home while the last pillage drop is still in
  // flight. Collect before parking the world and clearing the effects.
  if (from && previous.groundItems.some(item => item.pillageSource)) g.collectLoot(true);
  stopTravel(g);
  if (from) {
    g.overseasVisits[from] = currentVisit(g);
    g._overseasScenes[from] = park(g);
    const elapsed = g.tickCount - scene.leftAt;
    const event = g.worldEvents.active = scene.event;
    if (event) {
      event.startTick += elapsed;
      event.endTick += elapsed;
      for (const obj of event.objs) if (obj.eventSchool) obj.eventSchool.until = event.endTick;
    }
    if (g.worldEvents.nextAt != null) g.worldEvents.nextAt += elapsed;
    g._singapore = null;
  } else {
    g._overseasScenes ||= {};
    g._singapore = { ...park(g), leftAt: g.tickCount, event: g.worldEvents.active };
    g.worldEvents.active = null;
    g.ui?.hideWorldEvent?.();
    delete g._overseasScenes[scene.world.country];
  }
  for (const field of fields) g[field] = scene[field];
  // The guide's map of object IDs to regions belongs to the previous world.
  g._objRegions = undefined;
  if (destination) refreshRuins(g, true);
  g.play.grave = scene.grave || null;
  setActiveRelief(g.world.relief);
  const at = openTile(g.world, scene.at) ? scene.at : g.world.respawnPoint;
  const p = g.player;
  p.x = p.tx = p.fx = p._lx = at.x;
  p.y = p.ty = p.fy = p._ly = at.y;
  p.progress = 0;
  p.path = [];
  p.moving = false;
  g.currentZoneName = null;
  g.saveSoon = true;
  g.ui?.rebindMapWorld?.(previous);
  g.updateRegion();
  g.sharedIsland?.changedMap?.();
  g._travelArrived();
  g.bus.emit('worldevents');
  g.bus.emit('route');
  g.ui?.renderTracker?.();
  return true;
}
