// Region facts for the encyclopedia's Places pages: each region's level band,
// what lives there, its resource zones, quest givers, shops, MRT stops and
// your reputation there. Read from the world as generated (codexHabitats, the
// placed objects and NPCs), so the pages always match the map. Kept free of
// the DOM (src/ui/regionui.js draws it, with a small map).
import { getNpc } from '../data/npcs.js';
import { trainingBand } from '../data/trainingBands.js';
import { regionalMonster } from './regionalLevels.js';
import { STATIONS, RAIL_BY_NAME, MRT_LINES } from '../data/transport.js';
import { REGION_LINES, REGION_GIVERS } from '../data/regionQuests.js';
import { codexHabitats } from './codex.js';
import { zoneSummary } from './resourcezones.js';
import { repPoints, rankFor, repProgress, REP_REGIONS } from './reputation.js';

// People follow a daily routine. Their usual stall is useful for a district
// overview, but a visit needs the person, wherever they are right now.
export function districtGiver(game, id) {
  if (game?.world?.country || !Object.hasOwn(REGION_GIVERS, id)) return null;
  const npc = game?._rqGivers?.[id];
  return npc?.npcId === id && npc.alive && !npc.attackable && npc.def?.role === 'dialogue' ? npc : null;
}

export function giverPosition(game, id) {
  const npc = districtGiver(game, id);
  if (!npc) return null;
  return npc.isMoving ? { x: npc.tx, y: npc.ty } : { x: npc.x, y: npc.y };
}

const GROUP = (z) => (z.settlement ? 'Towns' : z.far ? 'Far regions' : z.lo ? 'Open world' : 'The old island');

/** Every region in the world's order: [{ name, zone, band, group, visited, lo, hi }].
 *  Use the same range as the map. Bosses have their own levels. */
export function regionList(game) {
  if (!game?._regionList) {
    const list = (game?.world?.zones || []).filter((z) => !z.instance).map((z) => {
      const band = trainingBand(z);
      const line = z.mrt && RAIL_BY_NAME.get(z.name)?.line;
      const group = line ? 'MRT · ' + MRT_LINES[line].name : GROUP(z);
      return { name: z.name, zone: z, group, lo: band?.lo || 0, hi: band?.hi || 0, band: band?.label || '' };
    });
    if (!game) return list.map((r) => ({ ...r, visited: false }));
    game._regionList = list;
  }
  return game._regionList.map((r) => ({ ...r, visited: !!game.zonesVisited?.has(r.name) }));
}

const inZone = (z, x, y) => x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1;

/** One region's page facts, or null:
 *  { ...regionList row, monsters, bosses, zones: [{ id, name, skill, summary, x, y }],
 *    givers: [{ id, name, quest, level, done, x, y }], shops: [{ npcId, name, x, y }],
 *    stations: [{ id, name, x, y }], rep: { rank, points, next } | null, go: { x, y } }. */
export function regionInfo(game, name) {
  const r = regionList(game).find((x) => x.name === name);
  if (!r) return null;
  const z = r.zone, w = game.world;
  const hab = codexHabitats(game);
  const ids = [...hab].filter(([, zs]) => zs.includes(name)).map(([id]) => id)
    .sort((a, b) => regionalMonster(game, a, name).level - regionalMonster(game, b, name).level);
  // The first matching rectangle wins (zoneAt), so a tile in an overlapping corner belongs to the earlier region.
  const here = (x, y) => w?.zoneAt?.(x, y)?.name === name;
  const zones = (w?.resourceZones || []).filter((rz) => here(rz.cx, rz.cy))
    .map((rz) => ({ id: rz.id, name: rz.name, skill: rz.skill, summary: zoneSummary(w, rz), x: rz.cx, y: rz.cy }));
  const givers = REGION_LINES.filter((l) => l.region === name && REGION_GIVERS[l.giver]).map((l) => {
    const g = REGION_GIVERS[l.giver];
    const npc = game._rqGivers?.[l.giver];
    const authored = { x: g.at[0], y: g.at[1] };
    const tile = npc ? { x: npc.spawnX ?? npc.x, y: npc.spawnY ?? npc.y } : (w?.authoredTile?.(authored) ?? authored);
    return { id: l.giver, name: g.name, quest: l.name, questId: l.id, level: l.level, done: game.quests?.[l.id]?.state === 'done', ...tile };
  });
  const shops = [], seenShop = new Set();
  for (const n of game.npcs || []) {
    if (n.temporary || n.wave || n.def?.role !== 'shop' || seenShop.has(n.npcId)) continue;
    const x = n.spawnX ?? n.x, y = n.spawnY ?? n.y;
    if (!here(x, y)) continue;
    seenShop.add(n.npcId);
    shops.push({ npcId: n.npcId, name: n.def.name, x, y });
  }
  const stations = (w?.stations ?? STATIONS).filter((s) => here(s.x, s.y)).map((s) => ({ id: s.id, name: s.name, x: s.x, y: s.y }));
  if (z.mrt) for (const counter of game.foodCounters || []) {
    if (here(counter.x, counter.y)) {
      const { def, branch, x, y } = counter;
      shops.push({ name: branch ? `${def.name} · ${branch.site}` : def.name, x, y });
    }
  }
  let rep = null;
  if (REP_REGIONS.includes(name)) {
    const pts = repPoints(game, name);
    rep = { rank: rankFor(pts), points: pts, next: repProgress(pts) };
  }
  // Go: to its MRT stop if it has one, else its quest giver, else where one of
  // its creatures lives (always somewhere you can stand), else its middle.
  const camp = (game.npcs || []).find((n) => !n.temporary && !n.wave && here(n.spawnX ?? n.x, n.spawnY ?? n.y));
  const go = stations[0] || givers[0] || (camp && { x: camp.spawnX ?? camp.x, y: camp.spawnY ?? camp.y })
    || { x: Math.round((z.x0 + z.x1) / 2), y: Math.round((z.y0 + z.y1) / 2) };
  return { ...r, monsters: ids.filter((id) => !getNpc(id).boss), bosses: ids.filter((id) => getNpc(id).boss),
    zones, givers, shops, stations, rep, go: { x: go.x, y: go.y }, inside: (x, y) => inZone(z, x, y) };
}
