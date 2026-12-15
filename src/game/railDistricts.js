// Singapore's MRT neighbourhoods occupy the streets between the original
// districts. Build last, so none of the older placements or terrain moves.
import { extendRailCoast } from '../data/worldlayout.js';
import { MRT_SITES } from '../data/mrtSites.js';
import { MRT_ROUTES } from '../data/mrtNetwork.js';
import { SUPERMARKET_BRANCHES } from '../data/supermarkets.js';
import { RAIL_STATIONS, RAIL_BY_ID } from '../data/transport.js';
import { TERRAIN } from '../data/world.js';
import { reachableFrom } from '../data/gatheringLayout.js';
import { placementStep } from './bakedPlacements.js';
import { waterRange } from './habitats.js';

const distance = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const between = (a, b) => a + Math.trunc((b - a) / 2);

// Find entrances on the same walkable mainland as the player. Keep a clear
// approach and leave every object, worksite, earlier region and spawn alone.
function survey(game, stops) {
  const w = game.world, width = w.width;
  const mainland = reachableFrom(width, w.mapHeight, [w.spawnPoint], i => !w.baseBlocked[i],
    w.cliffEdges && ((a, b) => w.stepOk(a % width, Math.floor(a / width), b % width, Math.floor(b / width))));
  const busy = new Set(game.npcs.map(n => w.idx(n.spawnX ?? n.x, n.spawnY ?? n.y)));
  const clear = (x, y) => {
    const i = w.idx(x, y);
    return mainland[i] && !busy.has(i) && !w.objectAt(x, y) && !w.zoneAt(x, y) && !w.heightAt(x, y);
  };
  const sites = [];
  function find(st) {
    const [sx, sy] = MRT_SITES[st.codes.find(code => MRT_SITES[code])];
    for (let r = 0; r < 40; r++) {
      for (let y = sy - r; y <= sy + r; y++) for (let x = sx - r; x <= sx + r; x++) {
        if (Math.max(Math.abs(x - sx), Math.abs(y - sy)) !== r || !w.inBounds(x, y) || !clear(x, y)) continue;
        if (sites.some(p => distance(p, { x, y }) < 9)) continue;
        let open = true;
        for (let dy = -2; dy <= 2 && open; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!clear(x + dx, y + dy)) { open = false; break; }
        }
        if (open) return { x, y };
      }
    }
    throw new Error('No clear mainland site for ' + st.name);
  }
  for (const st of stops) sites.push(find(st));

  // Split short blocks down the middle. Reserves, roads through the old
  // towns and other original zones always retain their original regions.
  return sites.map(p => {
    const { x, y } = p;
    let x0 = x - 10, x1 = x + 10, y0 = y - 8, y1 = y + 8;
    for (const q of sites) {
      if (p === q || distance(p, q) > 20) continue;
      if (Math.abs(q.x - x) >= Math.abs(q.y - y)) {
        if (q.x < x) x0 = Math.max(x0, between(q.x, x) + 1);
        else x1 = Math.min(x1, between(x, q.x));
      } else if (q.y < y) y0 = Math.max(y0, between(q.y, y) + 1);
      else y1 = Math.min(y1, between(y, q.y));
    }
    for (const z of w.zones) {
      if (z.x1 < x0 || z.x0 > x1 || z.y1 < y0 || z.y0 > y1) continue;
      if (Math.max(z.x0 - x, x - z.x1) > Math.max(z.y0 - y, y - z.y1)) {
        if (x > z.x1) x0 = z.x1 + 1;
        else x1 = z.x0 - 1;
      } else if (y > z.y1) y0 = z.y1 + 1;
      else y1 = z.y0 - 1;
    }
    return { x, y, x0, y0, x1, y1 };
  });
}

const food = {
  garden: 'mrbean', market: 'yakun', heritage: 'oldchangkee', city: 'toastbox', estate: 'yakun',
  airport: 'mcdonalds', sport: 'kfc', industrial: 'oldchangkee', campus: 'mrbean', waterfront: 'toastbox',
};

// Small branch counters use the same menus and interactions as town outlets.
function openCounter(game, st, z) {
  if (st.codes.length < 2 && st.id !== 'mayflower' && st.theme !== 'market') return;
  const w = game.world;
  const clear = (x, y) => !w.isBlocked(x, y) && !w.objectAt(x, y) && w.zoneAt(x, y) === z;
  for (const dy of [4, 3, -3]) for (const dx of [4, -4, 3, -3]) {
    const x = st.x + dx, y = st.y + dy;
    if (!clear(x, y + 1) || !clear(x, y) || !clear(x - 1, y) || !clear(x + 1, y) ||
        !clear(x, y - 1) || game.npcs.some(n => n.spawnX === x && n.spawnY === y)) continue;
    const counter = w.addObject('counter_' + food[st.theme], x, y, { compact: true, wasWalkable: true });
    game.foodCounters.push(counter);
    return;
  }
}

// Leave the crossing and the two landmark plots beside the station open.
// Fit the whole frontage and a walkable doorstep inside this neighbourhood.
function openSupermarket(game, st, z) {
  const branch = SUPERMARKET_BRANCHES[st.id];
  if (!branch) return;
  const w = game.world;
  const free = (x, y) => w.zoneAt(x, y) === z && !w.isBlocked(x, y) && !w.objectAt(x, y)
    && !w.heightAt(x, y) && !w.boardwalkAt(x, y);
  for (const dy of [4, 5, -3, 6, -4, 3]) for (const dx of [-4, 4, -5, 5, -3, 3, -6, 6]) {
    const x = st.x + dx, y = st.y + dy;
    if (!free(x, y + 1) || game.foodCounters.some(o => Math.abs(o.x - x) < 4 && Math.abs(o.y - y) < 3)) continue;
    if (game.npcs.some(n => Math.abs(n.spawnX - x) <= 1 && n.spawnY >= y - 2 && n.spawnY <= y + 1)) continue;
    let clear = true;
    for (let j = -2; j <= 0 && clear; j++) for (let i = -1; i <= 1; i++) {
      if (!free(x + i, y + j) || w.terrainAt(x + i, y + j) === TERRAIN.PATH) { clear = false; break; }
    }
    if (!clear) continue;
    const shop = w.addObject('counter_' + branch.chain, x, y, { wasWalkable: true });
    shop.def = { ...shop.def, name: branch.name, examine: `${branch.name} · ${branch.site}. ${shop.def.examine}` };
    shop.branch = { ...branch, x, y };
    st.supermarket = shop.branch;
    game.foodCounters.push(shop);
    return;
  }
}

function streets(w, stops, districts) {
  function pave(x, y, surface = TERRAIN.PATH) {
    const i = w.idx(x, y);
    if (w.terrain[i] !== TERRAIN.GRASS || w.objectAt(x, y)) return;
    w.terrain[i] = surface;
  }
  for (const st of stops) {
    const { x, y } = st, z = districts.get(st.id);
    for (let tx = z.x0; tx <= z.x1; tx++) pave(tx, y + 1);
    for (let ty = z.y0; ty <= z.y1; ty++) pave(x, ty);
    for (let tx = x - 2; tx <= x + 2; tx++) {
      for (const dy of [0, 2]) pave(tx, y + dy, TERRAIN.STONE);
    }
    w.terrain[w.idx(x, y)] = TERRAIN.STONE;
  }

  // Short promenades join neighbouring squares. Only mark grass between
  // them, never bridges over water or shortcuts through a protected parcel.
  function connect(a, b) {
    if (!districts.has(a.id) || !districts.has(b.id) || distance(a, b) > 44) return;
    let x = a.x, y = a.y + 1;
    const mid = between(x, b.x);
    const path = [];
    while (x !== b.x || y !== b.y + 1) {
      if (x === mid && y !== b.y + 1) y += Math.sign(b.y + 1 - y);
      else x += Math.sign(b.x - x);
      const z = w.zoneAt(x, y);
      if (w.isBlocked(x, y) || (z && z.stationId !== a.id && z.stationId !== b.id)) return;
      if (!z) path.push([x, y]);
    }
    for (const [tx, ty] of path) pave(tx, ty);
  }
  for (const route of Object.values(MRT_ROUTES)) {
    for (let i = 1; i < route.length; i++) connect(w.station(route[i - 1]), w.station(route[i]));
  }
  connect(w.station('mayflower'), w.station('ang_mo_kio'));
}

export function installRailDistricts(game) {
  const w = game.world;
  // Some creatures in the old districts rely on water just across the
  // parcel boundary. Keep that water when the neighbouring estates go in.
  const shore = new Uint8Array(w.width * w.mapHeight);
  for (const { npcId, x, y } of w.npcSpawns) {
    const r = waterRange(npcId);
    if (!r) continue;
    for (let row = Math.max(0, y - r); row <= Math.min(w.mapHeight - 1, y + r); row++) {
      shore.fill(1, row * w.width + Math.max(0, x - r), row * w.width + Math.min(w.width, x + r + 1));
    }
  }
  extendRailCoast(w, shore);
  // Keep the three original interchanges on their exact old tiles. Other
  // adventure destinations remain available alongside the real stations.
  for (const st of w.stations) {
    const hub = RAIL_BY_ID.get(st.id);
    if (hub) Object.assign(st, hub);
    else st.localLink = true;
  }
  const additions = RAIL_STATIONS.filter(st => !w.station(st.id));
  const sites = placementStep(w, 'railDistricts').pick(() => survey(game, additions));
  const districts = new Map();
  const stations = additions.map((st, i) => {
    const { x, y, ...bounds } = sites[i];
    districts.set(st.id, { ...bounds, name: st.name, mrt: true, settlement: true, stationId: st.id });
    return { ...st, x, y };
  });
  w.zones = [...w.zones, ...districts.values()];
  w.addRailStations(stations);
  streets(w, stations, districts);
  for (const st of stations) openCounter(game, st, districts.get(st.id));
  for (const st of stations) openSupermarket(game, st, districts.get(st.id));
}
