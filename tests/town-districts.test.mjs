import './seed.mjs';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { getDialogue } from '../src/data/dialogue.js';
import { PHOTO_ASSIGNMENTS } from '../src/data/islandlife.js';
import { TOWN_DISTRICTS } from '../src/data/townDistricts.js';
import { TOWN_RESIDENTS } from '../src/data/townResidents.js';
import { TERRAIN } from '../src/data/world.js';
import { xpForLevel } from '../src/data/xp.js';
import { findPath } from '../src/engine/pathfinding.js';
import { Game } from '../src/game/game.js';
import { islandBook, musicStage, recordIslandPhoto } from '../src/game/islandlife.js';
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
  pulau_ubin: ['furnace', 184, 35],   // moved up to the Boatbuilders' Yard with the anvil (townDistricts.js stationMoves)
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
const activityActions = {
  range: 'cookmenu',
  farm_patch: 'farm',
  paper_press: 'islandworkshop',
  tea_counter: 'islandworkshop',
  apothecary_table: 'herbmenu',
  mint_verge: 'forage',
  crafting_table: 'craftmenu',
  fletching_bench: 'fletchmenu',
  busker_stage: 'islandmenu',
  restoration_bench: 'restoremenu',
  pottery_wheel: 'islandworkshop',
  furnace: 'smeltmenu',
  anvil: 'smithmenu',
  // Pulau Ubin's Boatbuilders' Yard
  sawmill: 'conmenu',
  tinker_bench: 'tinkermenu',
};

function hasShortWalk(cfg, from, to, range = 0) {
  if (distance(from, to) <= range) return true;
  const path = findPath(cfg, from, to, { range, maxNodes: 3000 });
  return path.length > 0 && path.length <= 30;
}

for (const layout of ['legacy', 'singapore']) {
  test(`${layout} towns have connected streets, working services, monuments and local residents`, () => {
    assert.deepEqual(Object.keys(TOWN_DISTRICTS).sort(), Object.keys(knownStops).sort());
    const game = new Game({ layout }), { world } = game;
    assert.deepEqual(world.spawnPoint, onMap(world, 58, 55));
    const walk = game.pathCfg();
    const neighbours = game.npcs.filter((npc) => Object.hasOwn(TOWN_RESIDENTS, npc.npcId));
    const monuments = world.objects.filter(({ objId }) => objId === 'shrine');
    assert.equal(neighbours.length, Object.keys(TOWN_RESIDENTS).length);
    assert.equal(new Set(neighbours.map((npc) => npc.npcId)).size, neighbours.length, 'every new person appears once');
    assert.equal(new Set(neighbours.map((npc) => world.idx(npc.spawnX, npc.spawnY))).size, neighbours.length, 'neighbours have separate posts');

    for (const [id, district] of Object.entries(TOWN_DISTRICTS)) {
      const { name, region, square, lanes, props, annex } = district;
      const station = world.station(id);
      const arrival = station.access === 'ferry'
        ? world.ferryLinks.flatMap(({ from, to }) => [from, to]).find((port) => port.placeId === id)
        : station;
      assert.ok(arrival && !world.isBlocked(arrival.x, arrival.y), `${name} arrival stays open`);

      const [stop, sx, sy] = knownStops[id];
      const service = onMap(world, sx, sy);
      assert.equal(world.objectAt(service.x, service.y)?.objId, stop, `${name} keeps its existing ${stop}`);
      assert.ok(hasShortWalk(walk, arrival, service, 1), `${name} keeps its route to ${stop}`);

      const local = monuments.filter((obj) => [square, annex.ground].some((rect) => within(world.legacyTile(obj), rect)));
      assert.equal(local.length, 1, `${name} has one A-Worthy Monument`);
      const [monument] = local;
      const monumentPath = findPath(walk, arrival, monument, { range: 1, maxNodes: 3000 });
      const approach = monumentPath.at(-1) || arrival;
      assert.ok(distance(approach, monument) <= 1 && monumentPath.length <= 30, `${name} monument can be reached from the arrival point`);
      game._placePlayer(approach.x, approach.y);
      game.player.hp = 1;
      game.prayerPoints = 0;
      assert.ok(game.defaultObjectAction(monument), `${name} monument accepts prayers`);
      assert.equal(game.player.hp, game.maxHp());
      assert.equal(game.prayerPoints, game.maxPrayer());
      if (monument.wasWalkable) {
        const task = readResumeTask(game, { kind: 'walk', x: monument.x, y: monument.y });
        assert.ok(task && !world.isBlocked(task.x, task.y), `${name} monument preserves old walking destinations`);
      }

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
      // Pulau Ubin's kampong gained two more, Mak Aminah and Auntie Siew, for its third errand.
      const more = id === 'pulau_ubin' ? 2 : 0;
      assert.equal(locals.length, 5 + more, `${name} keeps its three neighbours and gains two more residents`);
      assert.equal(locals.filter(isEssential).length, 4 + more, `${name} keeps every pair of errand contacts at hand`);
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

      const [left, top, right, bottom, floor] = annex.ground;
      let room = 0;
      for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
        if ([square, ...lanes].some((rect) => within({ x, y }, rect))) continue;
        const t = onMap(world, x, y);
        if (world.zoneAt(t.x, t.y)?.name === region && !world.objectAt(t.x, t.y)
          && [TERRAIN[floor], TERRAIN.PATH, TERRAIN.WOOD].includes(world.terrainAt(t.x, t.y))
          && !safeWalk.isBlocked(t.x, t.y) && game._worldBossInTown(t.x, t.y) && hasShortWalk(safeWalk, arrival, t)) room++;
      }
      assert.ok(room >= 16, `${name} gains a walkable public space outside the previous streets (got ${room} tiles)`);
      for (const [objId, x, y] of annex.activities) {
        const t = onMap(world, x, y), obj = world.objectAt(t.x, t.y);
        assert.equal(obj?.objId, objId, `${name} has its new ${objId}`);
        assert.ok(hasShortWalk(safeWalk, arrival, t, 1), `${name} has a safe walk to ${objId}`);
        game._placePlayer(arrival.x, arrival.y);
        assert.ok(game.defaultObjectAction(obj), `${objId} can be used directly`);
        assert.equal(game.player.action?.type, activityActions[objId]);
      }
      for (const [objId, x, y, sign] of annex.props) {
        const t = onMap(world, x, y), obj = world.objectAt(t.x, t.y);
        assert.equal(obj?.objId, objId, `${name} has its new ${objId} scenery`);
        if (sign) assert.equal(obj.sign, sign);
      }
    }

    for (const [x, y] of [[58, 50], [192, 135], [262, 306], [40, 232]]) {
      const site = onMap(world, x, y);
      assert.equal(world.objectAt(site.x, site.y)?.objId, 'shrine', 'existing monuments keep their locations');
    }

    tickLife(game);
    for (const npc of neighbours.filter((npc) => TOWN_RESIDENTS[npc.npcId].routine)) {
      const resident = TOWN_RESIDENTS[npc.npcId];
      assert.equal(npc.life?.kind, resident.routine, `${npc.name} joins the town's daily routines`);
      assert.equal(npc.def.townRemark, resident.remark, `${npc.name} has a local passing remark`);
    }

    const stage = onMap(world, 170, 135);
    game._placePlayer(stage.x, stage.y);
    assert.equal(musicStage(game)?.id, 'evening_gardens', 'new musicians can practise in the garden');
    const photo = PHOTO_ASSIGNMENTS.find(({ id }) => id === 'evening_gardens');
    game.skills.xp.photography = xpForLevel(photo.level);
    const viewpoint = onMap(world, photo.x + 1, photo.y);
    game._placePlayer(viewpoint.x, viewpoint.y);
    assert.ok(recordIslandPhoto(game), 'the fountain postcard is earned from the new garden');
    assert.ok(islandBook(game).photos.includes(photo.id));
  });
}
