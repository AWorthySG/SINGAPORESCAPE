import { chebyshev } from '../core/utils.js';
import { gatheringSource, keepsLane, reachableFrom, spawnDanger } from '../data/gatheringLayout.js';
import { OBJECTS } from '../data/objects.js';
import { TERRAIN } from '../data/world.js';
import { EDGE } from './relief.js';
import { placementStep } from './bakedPlacements.js';

const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const MAX_MOVE = 3;
const LESSON_NODES = new Set(['tree', 'copper_rock', 'tin_rock']);
const within = (x, y, area) => x >= area.x0 && x <= area.x1 && y >= area.y0 && y <= area.y1;
const terrainKind = (t) => t === TERRAIN.DARKGRASS ? TERRAIN.GRASS : t;

// A single permanent spot serves the nearby stretch of shore or clearing.
// Longer shores can still host a second spot within a passing school's range.
const SAME_SPOT_RADIUS = 7;

export function compactGatheringNodes(world, approaches) {
  // Which nodes merge into which: [[object, kept object], ...] by index, in
  // the order they are found (a prepared island already knows; bakedPlacements.js).
  const merges = placementStep(world, 'compactGathering').pick(() => findDuplicateNodes(world, approaches)) || [];
  const replacements = new Map(), changedSites = new Set();
  for (const [from, to] of merges) {
    const o = world.objects[from], kept = world.objects[to], site = siteOf(world, o);
    replacements.set(o, kept);
    if (site) {
      changedSites.add(site);
      if (site.cx === o.x && site.cy === o.y) {
        site.cx = kept.x;
        site.cy = kept.y;
      }
    }
  }
  world.mergeGatheringNodes(replacements);
  for (const site of changedSites) {
    site.count = world.objectsIn(site.x0, site.y0, site.x1, site.y1)
      .filter((o) => site.objId ? o.objId === site.objId : o.def.skill === site.skill).length;
  }
}

// The named grove, quarry or resource zone a node belongs to.
const siteOf = (world, { x, y, objId, def }) => world.groves.find((g) => g.objId === objId && within(x, y, g))
  || world.resourceZones.find((z) => z.skill === def.skill && within(x, y, z));

function findDuplicateNodes(world, { reach, safeReach, danger }) {
  const groups = new Map(), merges = [], index = new Map(world.objects.map((o, i) => [o, i]));
  for (const o of world.objects) {
    const { x, y, objId, def } = o;
    // The explicit zero covers fishing, reefs, digs and endless ore. Crops
    // and forage use a finite pick count instead. Preserve events and special
    // definitions such as the museum teaching trench.
    if (def.depleteChance !== 0 || !gatheringSource(def) || o.worldEvent || def !== OBJECTS[objId]
      || y >= world.mapHeight || world.objectAt(x, y) !== o) continue;
    const old = world.gatheringNodeAtOrigin(x, y);
    if (old && old.objId !== objId) continue; // this tile already forwards another resource
    const zone = world.zoneAt(x, y);
    const site = siteOf(world, o);
    // Positive IDs denote walkable land masses. Negative IDs distinguish
    // protected approaches within them, including opposite banks of a strait.
    const approaches = new Set();
    for (const [dx, dy] of SIDES) {
      if (world.isBlocked(x + dx, y + dy)) continue;
      const i = world.idx(x + dx, y + dy);
      if (reach[i]) approaches.add(reach[i]);
      if (safeReach[i] && !danger[world.idx(x, y)]) approaches.add(-safeReach[i]);
    }
    if (!approaches.size) continue;
    if (!groups.has(objId)) groups.set(objId, []);
    groups.get(objId).push({ o, zone, site, approaches: [...approaches] });
  }
  const distance = (a, b) => chebyshev(a.o.x, a.o.y, b.o.x, b.o.y);
  for (const group of groups.values()) {
    // Keep a central spot with the most available approaches. A named
    // worksite always retains its own copy of every species or material.
    for (const a of group) {
      a.coverage = group.reduce((sum, b) => a.zone === b.zone && a.site === b.site
        ? sum + Math.max(0, SAME_SPOT_RADIUS + 1 - distance(a, b)) : sum, 0);
    }
    group.sort((a, b) => Number(!!b.site) - Number(!!a.site)
      || b.approaches.length - a.approaches.length || b.coverage - a.coverage);
    const kept = [];
    for (const a of group) {
      const other = kept.find((b) => a.zone === b.zone && (!a.site || a.site === b.site)
        && distance(a, b) <= SAME_SPOT_RADIUS && a.approaches.every((id) => b.approaches.includes(id)));
      if (!other) { kept.push(a); continue; }
      merges.push([index.get(a.o), index.get(other.o)]);
    }
  }
  return merges;
}

// Leave one clear tile between outdoor nodes and two between different skills.
// Only incidental clusters from seeded placement can move. Named worksites,
// shore banks and locations that already have save aliases stay put.
export function spaceGatheringNodes(world, npcs) {
  const { width, mapHeight, objects, terrain, baseBlocked, cliffEdges, towns, groves, resourceZones } = world;
  // A prepared island already knows which nodes step aside and where (bakedPlacements.js).
  const step = placementStep(world, 'spaceGathering');
  if (step.replaying) {
    for (const [k, to] of step.pick() || []) world.moveGatheringNode(objects[k], to % width, Math.floor(to / width));
    return;
  }
  const moved = [];
  const index = (x, y) => world.idx(x, y);
  const candidates = objects.filter((o) => o.canSpace && gatheringSource(o.def) && !o.miningOrigin && !o.gatheringOrigin && !o.def.waterRoots);
  const nodes = new Map(objects.filter((o) => !o.wild && (gatheringSource(o.def) || o.def.skill)).map((o) => [index(o.x, o.y), o]));
  const origins = [world.spawnPoint, world.respawnPoint, ...world.stations, ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];
  const reserved = new Set([...origins, ...npcs].map((p) => index(p.x, p.y)));
  const spawns = npcs.map((n) => ({ npcId: n.npcId, x: n.spawnX, y: n.spawnY, wander: n.wander, opts: n._spawnOpts }));
  const danger = spawnDanger(width, mapHeight, spawns);
  const walk = (i) => !baseBlocked[i];
  for (const zone of world.zones) {
    if (!zone.wilderness && !zone.instance) continue;
    for (let y = zone.y0; y <= zone.y1; y++) danger.fill(1, index(zone.x0, y), index(zone.x1 + 1, y));
  }
  const safeWalk = (i) => walk(i) && !danger[i];
  const canStep = cliffEdges && ((from, to) => {
    const d = to - from, edge = d === 1 ? EDGE.E : d === -1 ? EDGE.W : d === width ? EDGE.S : EDGE.N;
    return !(cliffEdges[from] & edge);
  });
  const reach = reachableFrom(width, mapHeight, origins, safeWalk, canStep);
  const siteBounds = [...groves, ...resourceZones, ...towns.map(([x0, y0, x1, y1]) => ({ x0, y0, x1, y1 }))];
  const inSite = (x, y) => siteBounds.some((area) => within(x, y, area));
  // The starter protection ring is centred on the nearest source of each
  // first lesson. Keep those sources nearest so the lesson keeps its buffer.
  const lessonDistance = new Map();
  const fromRespawn = (x, y) => chebyshev(x, y, world.respawnPoint.x, world.respawnPoint.y);
  if (world.townName === 'Kampong Glam') {
    for (const o of objects) {
      if (!LESSON_NODES.has(o.objId)) continue;
      const previous = lessonDistance.get(o.objId) ?? Infinity;
      lessonDistance.set(o.objId, Math.min(previous, fromRespawn(o.x, o.y)));
    }
  }
  const crowded = (o, x, y) => {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const neighbour = nodes.get(index(x + dx, y + dy));
      if (!neighbour || neighbour === o) continue;
      if (Math.max(Math.abs(dx), Math.abs(dy)) <= 1 || neighbour.def.skill !== o.def.skill) return true;
    }
    return false;
  };

  for (const o of candidates) {
    const origin = index(o.x, o.y), ground = terrain[origin], zone = world.zoneAt(o.x, o.y);
    const lesson = lessonDistance.get(o.objId);
    if (lesson !== undefined && fromRespawn(o.x, o.y) <= lesson) continue;
    if (ground === TERRAIN.WATER || zone?.wilderness || zone?.instance || inSite(o.x, o.y) || !crowded(o, o.x, o.y)) continue;
    const fits = (x, y) => {
      if (x < 2 || x >= width - 2 || y < 2 || y >= mapHeight - 2) return false;
      if (lesson !== undefined && fromRespawn(x, y) <= lesson) return false;
      const tile = index(x, y), t = terrain[tile];
      if (reserved.has(tile) || world.objectAt(x, y) || world.gatheringNodeAtOrigin(x, y) || !reach[tile] || !safeWalk(tile)
        || t === TERRAIN.PATH || t === TERRAIN.WOOD || terrainKind(t) !== terrainKind(ground) || world.zoneAt(x, y) !== zone
        || inSite(x, y) || crowded(o, x, y)) return false;
      const standing = SIDES.filter(([dx, dy]) => {
        const neighbour = index(x + dx, y + dy);
        return reach[neighbour] && safeWalk(neighbour);
      });
      if (standing.length < (o.def.type === 'rock' ? 2 : 1)) return false;
      if (!o.def.blocking) return true;
      // The eight tiles around a prospective blocker must leave a flat
      // detour between its exits, and planted wild trees keep their clearance.
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const neighbour = world.objectAt(x + dx, y + dy);
        if (cliffEdges?.[index(x + dx, y + dy)] || (neighbour?.wild && neighbour.wasWalkable)) return false;
      }
      return keepsLane(x, y, width, walk) && keepsLane(x, y, width, safeWalk);
    };
    // Try the shortest steps first to leave the source in its original patch.
    for (let r = 1; r <= MAX_MOVE && !o.gatheringOrigin; r++) {
      for (let dy = -r; dy <= r && !o.gatheringOrigin; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) !== r) continue;
        const x = o.x + dx, y = o.y + dy;
        if (!fits(x, y)) continue;
        world.moveGatheringNode(o, x, y);
        moved.push([objects.indexOf(o), index(x, y)]);
        nodes.delete(origin);
        nodes.set(index(x, y), o);
        break;
      }
    }
  }
  step.pick(() => moved);
}
