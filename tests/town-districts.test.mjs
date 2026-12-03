import './seed.mjs';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { getDialogue } from '../src/data/dialogue.js';
import { TOWN_DISTRICTS } from '../src/data/townDistricts.js';
import { TOWN_RESIDENTS } from '../src/data/townResidents.js';
import { TERRAIN } from '../src/data/world.js';
import { findPath } from '../src/engine/pathfinding.js';
import { Game } from '../src/game/game.js';
import { tickLife } from '../src/game/npclife.js';
import { readResumeTask } from '../src/game/resumetask.js';
import { isEssential } from '../src/game/townlife.js';
import { safeRouteCfg } from '../src/game/whatnext.js';
import { townPortrait, worldArtMax } from '../src/render/sprites.js';

// An existing destination at each stop, in the authored coordinates its old
// neighbours and routes already use.
const knownStops = {
  kampong_glam: ['range', 62, 58],
  chinatown: ['range', 82, 58],
  pulau_ubin: ['furnace', 193, 47],
  marina_bay: ['shrine', 192, 135],
  changi: ['sign', 266, 52],
  punggol: ['bank_booth', 435, 32],
  kranji: ['farm_patch', 449, 126],
  temasek: ['shrine', 262, 306],
  rift_outpost: ['range', 256, 220],
  transit_road: ['bank_booth', 450, 155],
};

const within = ({ x, y }, [x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
const distance = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const onMap = (world, x, y) => world.authoredTile({ x, y });

function hasShortWalk(cfg, from, to, range = 0) {
  if (distance(from, to) <= range) return true;
  const path = findPath(cfg, from, to, { range, maxNodes: 3000 });
  return path.length > 0 && path.length <= 30;
}

for (const layout of ['legacy', 'singapore']) {
  test(`${layout} towns have connected new streets, working services and local residents`, () => {
    assert.deepEqual(Object.keys(TOWN_DISTRICTS).sort(), Object.keys(knownStops).sort());
    const game = new Game({ layout }), { world } = game;
    assert.deepEqual(world.spawnPoint, onMap(world, 58, 55));
    const walk = game.pathCfg();
    const neighbours = game.npcs.filter((npc) => Object.hasOwn(TOWN_RESIDENTS, npc.npcId));
    assert.equal(neighbours.length, Object.keys(TOWN_RESIDENTS).length);
    assert.equal(new Set(neighbours.map((npc) => npc.npcId)).size, neighbours.length, 'every new person appears once');
    assert.equal(new Set(neighbours.map((npc) => world.idx(npc.spawnX, npc.spawnY))).size, neighbours.length, 'neighbours have separate posts');

    for (const [id, district] of Object.entries(TOWN_DISTRICTS)) {
      const { name, region, square, lanes, props } = district;
      const station = world.station(id);
      const arrival = station.access === 'ferry'
        ? world.ferryLinks.flatMap(({ from, to }) => [from, to]).find((port) => port.placeId === id)
        : station;
      assert.ok(arrival && !world.isBlocked(arrival.x, arrival.y), `${name} arrival stays open`);

      const [stop, sx, sy] = knownStops[id];
      const service = onMap(world, sx, sy);
      assert.equal(world.objectAt(service.x, service.y)?.objId, stop, `${name} keeps its existing ${stop}`);
      assert.ok(hasShortWalk(walk, arrival, service, 1), `${name} keeps its route to ${stop}`);

      const newStreet = new Map();
      for (const [x0, y0, x1, y1, floor] of lanes) {
        const terrain = typeof floor === 'number' ? floor : TERRAIN[floor.toUpperCase()];
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          if (within({ x, y }, square)) continue;
          const t = onMap(world, x, y);
          if (world.terrainAt(t.x, t.y) === terrain && !world.isBlocked(t.x, t.y)) newStreet.set(world.idx(t.x, t.y), t);
        }
      }
      assert.ok(newStreet.size >= 6, `${name} gets room beyond its old square`);
      const reachableEdge = [...newStreet.values()].find((t) => world.zoneAt(t.x, t.y)?.name === region
        && game._worldBossInTown(t.x, t.y) && hasShortWalk(walk, arrival, t));
      assert.ok(reachableEdge, `${name} streets are connected to the town and protected from world bosses`);

      const dressed = props.map(([objId, x, y]) => {
        const t = onMap(world, x, y), obj = world.objectAt(t.x, t.y);
        return obj?.objId === objId ? obj : null;
      }).filter(Boolean);
      assert.ok(dressed.length >= 3 && dressed.some((obj) => worldArtMax(obj)), `${name} has painted street scenery`);
      for (const obj of dressed.filter((obj) => obj.def.blocking || obj.def.footprint)) {
        const task = readResumeTask(game, { kind: 'walk', x: obj.x, y: obj.y });
        assert.ok(task && !world.isBlocked(task.x, task.y), `${name} scenery preserves old walking destinations`);
      }

      const locals = neighbours.filter((npc) => world.zoneAt(npc.spawnX, npc.spawnY)?.name === region);
      assert.equal(locals.length, 3, `${name} has a host, a contact and an ambient neighbour`);
      assert.equal(locals.filter(isEssential).length, 2, `${name} keeps its two quest contacts at hand`);
      game._placePlayer(arrival.x, arrival.y);
      const safeWalk = safeRouteCfg(game);
      for (const npc of locals) {
        const resident = TOWN_RESIDENTS[npc.npcId], post = { x: npc.spawnX, y: npc.spawnY };
        assert.equal(npc.name, resident.name);
        assert.deepEqual(post, onMap(world, ...resident.at), `${npc.name} uses the same address in both layouts`);
        assert.ok(!npc.attackable && !world.isBlocked(post.x, post.y) && !world.objectAt(post.x, post.y),
          `${npc.name} has a friendly post free of scenery`);
        assert.ok(hasShortWalk(safeWalk, arrival, post, 1), `${npc.name} is a short, safe walk from ${name} arrival`);
        assert.ok(getDialogue(npc.def.localDialogue ?? npc.def.dialogue)?.start.text, `${npc.name} has things to say`);
        const portrait = townPortrait(npc.npcId);
        assert.ok(portrait && existsSync(portrait.src.split('?')[0]), `${npc.name} has a painted portrait`);
      }
    }

    tickLife(game);
    for (const npc of neighbours.filter((npc) => TOWN_RESIDENTS[npc.npcId].routine)) {
      const resident = TOWN_RESIDENTS[npc.npcId];
      assert.equal(npc.life?.kind, resident.routine, `${npc.name} joins the town's daily routines`);
      assert.equal(npc.def.townRemark, resident.remark, `${npc.name} has a local passing remark`);
    }
  });
}
