import './seed.mjs';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { TILE } from '../src/config.js';
import { CLUE_SPOTS } from '../src/data/clues.js';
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
import { hidesPoint } from '../src/render/ambience.js';
import { townPortrait, worldArtMax } from '../src/render/sprites.js';

// An existing destination at each stop, in the authored coordinates its old
// neighbours and routes already use.
const knownStops = {
  kampong_glam: ['range', 62, 58],
  chinatown: ['range', 82, 58],
  pulau_ubin: ['furnace', 184, 35],   // moved up to the Boatbuilders' Yard with the anvil (townDistricts.js stationMoves)
  marina_bay: ['range', 188, 144],
  changi: ['sign', 266, 52],
  punggol: ['bank_booth', 435, 32],
  kranji: ['farm_patch', 449, 126],
  temasek: ['range', 258, 312],
  rift_outpost: ['range', 256, 220],
  transit_road: ['bank_booth', 450, 155],
};

const within = ({ x, y }, [x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
const distance = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const onMap = (world, x, y) => world.authoredTile({ x, y });
const spacedPosts = new Set(['town_kampong_rani', 'town_chinatown_hock', 'town_chinatown_xiu', 'town_chinatown_beng',
  'town_ubin_hassan', 'town_marina_imran', 'town_changi_suresh', 'town_changi_adeline']);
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
    const fixedPosts = new Set(game.npcs.filter((npc) => !npc.wander).map(({ spawnX, spawnY }) => world.idx(spawnX, spawnY)));
    assert.equal(neighbours.length, Object.keys(TOWN_RESIDENTS).length);
    // Keep the working activities off the central shopping lanes in both maps.
    const hens = game.keeping.farms.find((farm) => farm.id === 'hens');
    const koi = game.keeping.farms.find((farm) => farm.id === 'koi');
    assert.deepEqual({ x: hens.x, y: hens.y }, onMap(world, 56, 59), 'hen pens sit in the south court');
    assert.deepEqual({ x: koi.x, y: koi.y }, onMap(world, 73, 61), 'koi pens sit outside the market lane');
    assert.deepEqual(game.songbirds.origin, onMap(world, 45, 58), 'the bird board sits in the west court');
    assert.equal(hens.pens.length, 6);
    assert.equal(koi.pens.length, 6);
    assert.equal(game.songbirds.hooks.length, 3);
    for (const o of [...hens.pens, ...koi.pens, game.songbirds.board, ...game.songbirds.hooks]) {
      const open = [[0, 1], [1, 0], [-1, 0], [0, -1]].filter(([dx, dy]) =>
        !world.isBlocked(o.x + dx, o.y + dy) && !fixedPosts.has(world.idx(o.x + dx, o.y + dy)));
      assert.ok(open.length >= 2, `${o.def.name} has multiple approaches`);
    }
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

      const local = monuments.filter(({ x, y }) => world.zoneAt(x, y)?.name === region);
      assert.equal(local.length, 1, `${name} has one A-Worthy Monument`);
      const [monument] = local;
      const court = onMap(world, ...district.monument);
      assert.equal(world.objectAt(court.x, court.y), monument, `${name} uses its authored monument court`);
      let openCourtTiles = 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (!dx && !dy) continue;
        const x = monument.x + dx, y = monument.y + dy;
        const open = !world.objectAt(x, y) && !world.isBlocked(x, y) && !fixedPosts.has(world.idx(x, y));
        if (Math.max(Math.abs(dx), Math.abs(dy)) === 1) assert.ok(open, `${name} has a clear approach on each side`);
        openCourtTiles += Number(open);
      }
      assert.ok(openCourtTiles >= 22, `${name} monument has an open two-tile court`);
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
      const townNpcs = game.npcs.filter((n) => !n.attackable && !n.temporary && !n.ally && world.zoneAt(n.spawnX, n.spawnY)?.name === region);
      for (const [i, n] of townNpcs.entries()) {
        const { spawnX: x, spawnY: y } = n;
        assert.ok(!world.isBlocked(x, y) && !world.objectAt(x, y), `${n.name} stands on a clear tile`);
        for (const other of townNpcs.slice(i + 1)) {
          assert.ok(distance({ x, y }, { x: other.spawnX, y: other.spawnY }) >= 3,
            `${n.name} and ${other.name} have separate interaction space`);
        }
        const approach = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) =>
          !world.isBlocked(x + dx, y + dy) && !world.objectAt(x + dx, y + dy) && world.stepOk(x, y, x + dx, y + dy));
        assert.ok(approach.length >= 2, `${n.name} has multiple approaches`);
        const scenery = [...world.landmarks, ...world.objectsIn(x - 2, y, x + 2, y + 10)];
        assert.ok(!scenery.some((obj) => hidesPoint(obj, (x + .5) * TILE, (y + .5) * TILE)), `${n.name} is visible from the street`);
      }
      // Pulau Ubin's kampong gained two more, Mak Aminah and Auntie Siew, for its third errand.
      const more = id === 'pulau_ubin' ? 2 : 0;
      assert.equal(locals.length, 5 + more, `${name} keeps its three neighbours and gains two more residents`);
      assert.equal(locals.filter(isEssential).length, 4 + more, `${name} keeps every pair of errand contacts at hand`);
      game._placePlayer(arrival.x, arrival.y);
      const safeWalk = safeRouteCfg(game);
      for (const npc of locals) {
        const resident = TOWN_RESIDENTS[npc.npcId], post = { x: npc.spawnX, y: npc.spawnY };
        assert.equal(npc.name, resident.name);
        assert.ok(distance(post, onMap(world, ...resident.at)) <= 8, `${npc.name} stays in the same neighbourhood`);
        assert.ok(!npc.attackable && !world.isBlocked(post.x, post.y) && !world.objectAt(post.x, post.y),
          `${npc.name} has a friendly post free of scenery`);
        if (spacedPosts.has(npc.npcId)) {
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const x = post.x + dx, y = post.y + dy;
            assert.ok(!world.objectAt(x, y) && !world.isBlocked(x, y) && !fixedPosts.has(world.idx(x, y)),
              `${npc.name} has room to approach away from other scenery and services`);
          }
          assert.ok(!world.landmarks.some((building) => hidesPoint(building, (post.x + 0.5) * TILE, (post.y + 0.5) * TILE)),
            `${npc.name} can be seen from the street`);
        }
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
        if (id === 'pulau_ubin' && objId === 'crafting_table') {
          for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
            assert.ok(!world.isBlocked(t.x + dx, t.y + dy) && !fixedPosts.has(world.idx(t.x + dx, t.y + dy)),
              'the Boatbuilders’ crafting table has an open approach from all sides');
          }
        }
        if (id === 'pulau_ubin' && objId === 'fletching_bench') {
          assert.ok(!world.isBlocked(t.x, t.y + 1), 'the fletching bench has a clear front approach');
          const oak = world.gatheringNodeAtOrigin(t.x, t.y + 1);
          assert.equal(oak?.objId, 'oak', 'the tree moved to the woodlot and keeps its original work coordinates');
          assert.equal(world.objectAt(oak.x, oak.y), oak);
        }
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

    const kusu = onMap(world, 40, 232);
    assert.equal(world.objectAt(kusu.x, kusu.y)?.objId, 'shrine', 'the Kusu Island shrine keeps its location');
    const kampong = onMap(world, ...TOWN_DISTRICTS.kampong_glam.monument);
    const monumentClue = CLUE_SPOTS.find(({ hint }) => hint.includes('A-Worthy Monument'));
    assert.deepEqual([monumentClue.x, monumentClue.y], [59, 51], 'old clue scrolls retain their dig site');
    const dig = onMap(world, monumentClue.x, monumentClue.y);
    assert.ok(!world.isBlocked(dig.x, dig.y) && distance(dig, kampong) <= 2, 'the dig site is still at the monument court');

    tickLife(game);
    const kim = game.npcs.find((npc) => npc.npcId === 'life_auntie_kim');
    assert.ok(kim, 'Auntie Kim arrives through the resident system');
    for (const npc of game.npcs.filter((n) => n !== kim && !n.attackable && !n.temporary && !n.ally)) {
      assert.ok(distance({ x: kim.spawnX, y: kim.spawnY }, { x: npc.spawnX, y: npc.spawnY }) >= 3,
        `a later arrival also leaves room beside ${npc.name}`);
    }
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
