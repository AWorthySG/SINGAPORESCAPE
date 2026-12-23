// Native, independent tile worlds. Scale the ports and the route together so
// a crossing on the travel chart also leads to the right town on foot.
import { TERRAIN as T } from './terrain.js';
import { PORT_SIGHTS, PORT_BOXES, PORT_REEFS, portArtKey, worksiteArt, worksiteKey } from './portArchitecture.js';
import { PORT_EXTRAS, PORT_RESOURCES } from './portResources.js';
import { TOWN_RAIDS } from './townRaids.js';
import { siegeRoles } from './raidDistricts.js';
import { RAID_VILLAGES } from './raidVillages.js';
import { mulberry32 } from './world.js';
import { DISTRICTS, TOWN_WATERS, COAST_WATERS } from './portSites.js';

const WIDTH = 300, HEIGHT = 204;
const tile = n => Math.round(n * 0.3);
const index = (x, y) => y * WIDTH + x;
const rect = (x, y, w, h) => ({ x0: x - w, y0: y - h, x1: x + w, y1: y + h });

// The peninsular spine and Penang, or Sumatra, Batam, Bintan and the
// smaller islands along the two crossings. Each shore has a playable beach.
const LANDS = {
  Malaysia: [
    [49, 60, 33, 36], [125, 48, 39, 45], [150, 76, 53, 49],
    [146, 118, 39, 34], [193, 111, 47, 43], [232, 158, 40, 37],
  ],
  Indonesia: [
    [35, 113, 39, 48], [52, 161, 50, 39], [88, 174, 34, 25],
    [101, 119, 11, 9], [129, 71, 39, 37], [176, 86, 8, 7],
    [237, 95, 46, 37], [248, 60, 38, 31],
  ],
};

function coast(country) {
  const terrain = new Uint8Array(WIDTH * HEIGHT).fill(T.WATER);
  for (const [cx, cy, rx, ry] of LANDS[country]) {
    for (let y = Math.max(3, cy - ry - 4); y <= Math.min(HEIGHT - 4, cy + ry + 4); y++) {
      for (let x = Math.max(3, cx - rx - 4); x <= Math.min(WIDTH - 4, cx + rx + 4); x++) {
        const i = index(x, y);
        const edge = (1 - Math.hypot((x - cx) / rx, (y - cy) / ry)) * Math.min(rx, ry)
          + Math.sin(x / 5 + y / 8) * 2 + Math.cos(y / 4 - x / 7);
        if (edge < 0) continue;
        if (edge < 3) {
          if (terrain[i] === T.WATER) terrain[i] = T.SAND;
          continue;
        }
        const cover = Math.sin(x / 8) + Math.cos(y / 6) + Math.sin((x + y) / 10);
        terrain[i] = cover > 0.45 ? T.DARKGRASS : cover < -1.8 ? T.STONE : T.GRASS;
      }
    }
  }
  return terrain;
}

// Interpolate every tile, including diagonals, with a three-tile crossing.
// Repainting a junction must not turn part of a timber bridge into dirt.
function route(terrain, points) {
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1], [tx, ty] = points[i];
    const length = Math.max(Math.abs(tx - x), Math.abs(ty - y));
    for (let step = 0; step <= length; step++) {
      const cx = Math.round(x + (tx - x) * step / length);
      const cy = Math.round(y + (ty - y) * step / length);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
        const at = index(cx + dx, cy + dy);
        terrain[at] = terrain[at] === T.WATER || terrain[at] === T.WOOD ? T.WOOD : T.PATH;
      }
    }
  }
}

function coastalWater(country, x, y) {
  if (country === 'Malaysia') {
    if (x < 85) return 'coney_coast';
    if (y > 146) return 'sungei_buloh';
    if (x > y + 100) return y < 75 ? 'shadow_pools' : 'southern_islands';
    return 'marina_coast';
  }
  if (x < 90 || y > 120) return 'sungei_buloh';
  if (x < 168) return 'tuas_harbour';
  if (x < 205) return 'shadow_pools';
  return y < 70 ? 'southern_islands' : 'hantu_lagoon';
}

// Each mountain or headland has a hand-picked encounter and access trail.
const OUTPOSTS = {
  Malaysia: [
    ['Perak Highlands', 121, 38, 'my_perak_hornbill', 'my_porcelain_myna', 12000, 'my_gold_frog'],
    ['Titiwangsa Ridge', 166, 64, 'my_cloud_leopard', 'my_nutmeg_glider', 5000, 'my_cloud_serow'],
    ['Endau Forest', 213, 105, 'my_endau_tapir', 'my_paint_langur', 8000, 'my_resin_stag'],
  ],
  Indonesia: [
    ['Siak Wetlands', 30, 94, 'id_swamp_gavial', 'id_siak_whiskers', 8750, 'id_pitcher_maw'],
    ['Bintan Highlands', 258, 52, 'id_bauxite_guard', 'id_bintan_lory', 43000, 'id_ore_butterfly'],
    ['Riau Lowlands', 93, 174, 'id_rafflesia_matron', 'id_sago_boar', 6500, 'id_peat_elephant'],
  ],
};

// Trading streets branch out around the original quest hubs. Reuse the
// existing *collision shapes*, never the art. Each lot is anchored at
// its front-left corner and has a clear approach immediately below it.
const portLots = [
  ['watchtower', -16, -4], ['warehouse', -17, 4], ['smithy', -16, 8],
  ['boathouse', 13, -3], ['inn', 13, 4], ['market', 14, 8],
];
const islandLots = [
  ['street', -9, -4], ['hall', 5, -5], ['feature', 7, 6],
  ['warehouse', -16, 4], ['watchtower', -15, -5], ['inn', -8, 10],
  ['smithy', 3, 12], ['market', -5, -10], ['boathouse', 14, 4],
];
// In order of the village's street, guild hall and local industry.
const villageTrades = {
  johor_bahru: ['grower', 'tapper', 'sawyer'],
  melaka: ['potter', 'clerk', 'kilner'],
  george_town: ['spicer', 'tea_picker', 'miller'],
  batam: ['shipwright', 'weaver', 'mechanic'],
  tanjung_pinang: ['angler', 'netmaker', 'salter'],
  pekanbaru: ['roaster', 'basketmaker', 'miller'],
};
function lotType(role) {
  if (role === 'warehouse' || role === 'inn' || role === 'hall') return 'port_hall';
  return role === 'street' ? 'port_street' : 'port_feature';
}

export function buildOverseasWorld(country, chart) {
  const random = mulberry32(country === 'Malaysia' ? 0x4d59 : 0x4944);
  const pick = list => list[Math.floor(random() * list.length)];
  const terrain = coast(country);
  const points = chart.points.map(([x, y, id]) => [tile(x), tile(y), id]);
  const towns = TOWN_RAIDS.filter(place => place.country === country).map(({ id, name }) => {
    const [x, y] = points.find(p => p[2] === id);
    // World consumers unpack town bounds as an array. Map pins and travel
    // also need its public identity and a clear arrival tile in the square.
    return Object.assign([x - 19, y - 8, x + 19, y + 9], { id, name, x, y });
  });
  route(terrain, points);
  const objects = [], npcSpawns = [], zones = [], resourceZones = [];
  // The original four regional resources still populate the wilderness.
  // Town and outpost specialities only grow at their own marked sites.
  const local = Object.fromEntries(PORT_RESOURCES
    .filter(r => r.country === country && !PORT_EXTRAS.includes(r)).map(r => [r.node.type, r.id]));
  const occupied = new Set();
  const put = (objId, x, y, extra) => {
    const art = extra?.art || worksiteArt(country, objId);
    objects.push({ objId, x, y, ...(art && { art }), ...extra });
    occupied.add(index(x, y));
  };
  const spawn = (npcId, x, y, wander = 0, opts) => {
    npcSpawns.push({ npcId, x, y, wander, opts });
    occupied.add(index(x, y));
  };
  const passive = { aggressive: false, habitatOnly: true };
  const pack = (id, x, y, opts = passive) => {
    for (const [dx, dy] of [[-2, 0], [0, -2], [1, 1], [3, -1]]) {
      spawn(id, x + dx, y + dy, 2, opts);
    }
  };

  for (const [name, x, y, boss, monster, level] of OUTPOSTS[country]) {
    // Join the nearest leg of the coastal road without cutting across a town.
    const nearest = points.reduce((a, b) =>
      Math.hypot(a[0] - x, a[1] - y) < Math.hypot(b[0] - x, b[1] - y) ? a : b);
    route(terrain, [nearest, [x, y]]);
    spawn(boss, x, y, 0, passive);
    const outpost = { ...passive, level, zone: name };
    pack(monster, x - 5, y - 3, outpost);
    pack(monster, x + 5, y + 4, outpost);
    const nearbyTown = towns.reduce((a, b) =>
      Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b);
    put('sign', x + 2, y + 1, { sign: name, art: portArtKey(nearbyTown.id, 'sign') });
    zones.push({ name, ...rect(x, y, 19, 17) });
  }

  for (const { id, name, x, y } of towns) {
    const d = DISTRICTS[id];
    const place = TOWN_RAIDS.find(p => p.id === id);
    const roles = siegeRoles(place);
    const side = id === 'pekanbaru' ? -1 : 1;
    const add = (key, dx, dy, extra) => {
      const role = key === 'mascot_statue' ? 'rest' : key.replace(/^port_/, '');
      const localArt = PORT_BOXES[role] ? { portTown: id, art: portArtKey(id, role) } : {};
      const sight = PORT_SIGHTS[id][role];
      if (roles.includes(role)) localArt.sight = role;
      if (sight) {
        localArt.displayName = sight[0];
        localArt.examine = sight[1] + (role === 'rest' ? ' Rest here to recover health and run energy.' : '');
      }
      put(key, x + dx, y + dy, { ...localArt, ...extra });
    };
    zones.unshift({ name, town: true, ...rect(x, y, 19, 9) }, { name, ...rect(x, y, 23, 23) });
    const paving = id === 'tanjung_pinang' || id === 'batam' ? T.WOOD : T.STONE;
    for (let dx = -19; dx <= 19; dx++) for (let dy = -7; dy <= 9; dy++) {
      const u = Math.abs(dx), entry = Math.abs(dy) <= 1 || u <= 1;
      const alley = u === 12 || u === 18 || dy === 9 || (u > 10 && (dy === 5 || dy === -2));
      const verge = !entry && !alley && (u === 19 || (u >= 11 && dy <= -6) || (u < 11 && dy === 8));
      terrain[index(x + dx, y + dy)] = entry || alley ? T.PATH : verge ? T.GRASS : paving;
    }
    // At Pekanbaru the inlet is west of the square. Mirror the entire
    // footprint to keep the slipway by the water and clear of the fish.
    for (const [role, dx, dy] of portLots) {
      const key = lotType(role), width = key === 'port_hall' ? 4 : 3;
      put(key, x + (side > 0 ? dx : -dx - width + 1), y + dy, {
        portTown: id, sight: role, art: portArtKey(id, role),
        displayName: PORT_SIGHTS[id][role][0], examine: PORT_SIGHTS[id][role][1],
      });
    }
    for (const dir of [-1, 1]) {
      add('heritage_lamp', dir * 17, -2);
      add('bougainvillea_pot', dir * 11, 4);
    }
    // The artwork stands on its front-left tile. Leave the path below
    // the sign and the local quest giver clear, including the arrival tile.
    add('port_centre', -2, -3, { overseasTown: id });
    add('sign', -2, -1, { sign: name, overseasTown: id, displayName: name, examine: 'Open the map of ' + name + '.' });
    spawn(id + '_guide', x + 2, y - 1, 0, { overseasTown: id });
    add('port_street', -9, -4);
    add('port_hall', 5, -5);
    add('bank_booth', -5, -2);
    add('mascot_statue', 4, -2);
    spawn(id + '_shop', x - 7, y - 2);
    spawn(id + '_hawker', x + 7, y - 2);
    // Keep the fronts free for melee approaches and dropped cargo.
    // The forge and warehouse change sides on the Siak waterfront.
    spawn(id + '_smith', x - 13 * side, y + 8);
    spawn(id + '_carpenter', x - 5, y + 7);
    spawn(id + '_porter', x - 13 * side, y + 4);
    add('heritage_lamp', -4, 2);
    add('bougainvillea_pot', 4, 2);
    add('furnace', -9, 4);
    add('anvil', -7, 4);
    add('crafting_table', -5, 5);
    add('fletching_bench', -3, 5);
    add('range', 3, 5);
    add('surplus_tray', 5, 5);
    add('port_feature', 7, 6);
    add('kopitiam_table', 9, 2);
    add('hawker_counter', 7, 2);
    add('pottery_wheel', -7, 2);
    add('tea_counter', 5, 7);
    add('paper_press', -9, 6);
    for (const dx of [-10, 10]) {
      add(d.timber, dx, -2);
      add('bamboo', dx, 7);
    }

    // Every port supports the basic gathering loop without requiring a
    // return journey or a specific tool tier. The two worksites flank town.
    const site = (title, skill, dx, nodes) => {
      const cx = x + dx, cy = y + 13;
      const offsets = [[-4,-2], [-1,-3], [2,-2], [4,0], [-3,1], [-1,3], [2,3], [4,4]];
      nodes.forEach((objId, i) => put(objId, cx + offsets[i][0], cy + offsets[i][1]));
      const name = d.grove + ' ' + title;
      put('sign', cx, cy, { sign: name, art: portArtKey(id, 'sign') });
      resourceZones.push({ id: id + '_' + skill, name, skill, cx, cy,
        count: nodes.length, ...rect(cx, cy, 5, 5) });
    };
    site('Grove', 'woodcutting', -14, [local.tree, 'bamboo', 'tree', local.tree, 'tree', 'bamboo', d.timber, local.tree]);
    site('Quarry', 'mining', 14, ['tin_rock', 'copper_rock', local.rock, d.ore, local.rock, 'tin_rock', local.rock, 'iron_rock']);
    add('bird_snare', -6, 11);
    add(local.hunt, -3, 14);
    add(local.hunt, 3, 12);
    add(d.crop, 6, 14);
    add(local.forage, 6, 10);
    add(local.forage, 1, 15);
    add('mint_verge', -2, 10);
    add('coffee_garden', -5 * side, -11);
    add('coconut_garden', -8 * side, -13);

    // Inlet with a fishable tile on each bank. Keep the water away from
    // the road and put the shore creatures on the dry side of the bank.
    const lx = 15 * side;
    for (let a = -5; a <= 5; a++) for (let b = -4; b <= 4; b++) {
      const distance = Math.hypot(a / 4, b / 3);
      if (distance <= 1.35) terrain[index(x + lx + a, y - 13 + b)] = distance <= 1 ? T.WATER : T.SAND;
    }
    const [water, displayName] = TOWN_WATERS[id];
    for (const [dx, dy] of [[0, 3], [-4, 0], [0, -3], [4, 0]]) {
      add(water, lx + dx, -13 + dy, { displayName, art: worksiteKey(country + '_fish') });
    }
    if (['johor_bahru', 'george_town', 'tanjung_pinang'].includes(id)) add('shell_shallows', lx + 2 * side, -11);
    add('kelong_dig', lx - 5 * side, -10);
    add('clay_rock', lx + 5 * side, -9);
    pack(d.mobs[0], x - side * 17, y - 11);
    pack(d.mobs[1], x + lx, y - 6);
    spawn(place.defender[0], x + 1, y + 20, 1, passive);
    spawn(place.mini[0], x + 4 * side, y - 20, 0, passive);
    spawn(place.boss[0], x - 20 * side, y + 3, 0, passive);
  }

  // The wilds use single-tile nodes only. An empty ring around each node
  // keeps paths to resources and the last walkable shore tile open.
  const beach = country === 'Malaysia'
    ? ['my_danga_skipper', 'my_porcelain_myna']
    : ['id_pier_fiddler', 'id_sekupang_ray', 'id_siak_whiskers'];
  const jungle = country === 'Malaysia'
    ? ['my_bakery_binturong', 'my_bell_civet', 'my_paint_langur', 'my_nutmeg_glider']
    : ['id_bintan_lory', 'id_sago_boar'];
  const rock = country === 'Malaysia' ? 'my_nutmeg_glider' : 'id_spark_slug';
  const around = [-1, 1, -WIDTH, WIDTH];
  const neighbours = [...around, -WIDTH - 1, -WIDTH + 1, WIDTH - 1, WIDTH + 1];
  for (let y = 2; y < HEIGHT - 2; y++) for (let x = 2; x < WIDTH - 2; x++) {
    const i = index(x, y), ground = terrain[i];
    if (ground === T.PATH || ground === T.WOOD || occupied.has(i)) continue;
    if (towns.some(town => Math.abs(x - town.x) <= 22 && Math.abs(y - town.y) <= 22)) continue;
    if (ground === T.WATER) {
      if (around.some(d => terrain[i + d] === T.SAND) && random() < 0.065) {
        if (random() < 0.4) put(pick(PORT_REEFS), x, y);
        else {
          const water = coastalWater(country, x, y), displayName = COAST_WATERS[country][water];
          put(water, x, y, { displayName, art: worksiteKey(country + '_fish') });
        }
      }
      continue;
    }
    if (neighbours.some(d => occupied.has(i + d))) continue;
    if (random() < 0.017) {
      const mob = ground === T.SAND ? pick(beach) : ground === T.STONE ? rock : pick(jungle);
      spawn(mob, x, y, 3);
    } else if (!neighbours.some(d => terrain[i + d] === T.WATER) && random() < (ground === T.DARKGRASS ? 0.16 : 0.06)) {
      // The rock shelves, beach, canopy and tracks have different yields.
      // Preserve the number of seeded draws so pack positions stay stable.
      if (ground === T.STONE) put(pick([local.rock, local.rock, local.hunt]), x, y);
      else if (ground === T.SAND) put(pick([local.forage, local.forage, local.hunt]), x, y);
      else put(pick(random() < 0.65 ? [local.tree, local.tree, local.rock] : [local.hunt, local.forage]), x, y);
    }
  }
  // Fill unused tiles after the seeded pass. Existing hunting grounds,
  // paths and gathering routes stay in place when a new site is added.
  function fieldSite(name, species, cx, cy, mx, my) {
    const resource = PORT_EXTRAS.find(r => r.country === country && r.location === name);
    const { id, node } = resource;
    const dive = node.type === 'dive';
    const open = i => !occupied.has(i) && terrain[i] !== T.WATER;
    const nearby = (x, y, radius) => {
      const points = [];
      for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
        const i = index(x + dx, y + dy);
        if (occupied.has(i) || terrain[i] === T.PATH || terrain[i] === T.WOOD) continue;
        points.push({ x: x + dx, y: y + dy, i, d: dx * dx + dy * dy });
      }
      return points.sort((a, b) => a.d - b.d);
    };
    let count = 0;
    for (const point of nearby(cx, cy, 5)) {
      const { i } = point;
      // Diving is done from a dry bank. Other nodes leave an open ring
      // for the gatherer, even when the resource itself blocks movement.
      const usable = dive ? terrain[i] === T.WATER && around.some(d => open(i + d))
        : open(i) && neighbours.every(d => open(i + d));
      if (!usable) continue;
      put(id, point.x, point.y);
      if (++count === 8) break;
    }
    resourceZones.push({ id, name: name + ' · ' + node.name, skill: node.skill, cx, cy, count, ...rect(cx, cy, 5, 5) });
    let animals = 0;
    for (const point of nearby(mx, my, 4)) {
      if (!open(point.i) || !around.every(d => open(point.i + d))) continue;
      spawn(species, point.x, point.y, 2, passive);
      if (++animals === 4) break;
    }
  }
  for (const { id, name, x, y } of towns) {
    const side = id === 'pekanbaru' ? -1 : 1;
    const inlet = id === 'tanjung_pinang';
    fieldSite(name, DISTRICTS[id].native, x + (inlet ? 15 : -11 * side), y - (inlet ? 13 : 17),
      x + 12 * side, y - 20);
  }
  for (const [name, x, y, , , , species] of OUTPOSTS[country]) {
    fieldSite(name, species, x - 9, y + 6, x + 7, y - 6);
  }

  // Add the trading islets after seeding the mainland, so no existing
  // encounters, fish or gathering grounds move. The cross streets and the
  // approach in front of each building stay open for the raid.
  const villages = RAID_VILLAGES.filter(v => v.country === country);
  for (const { id, port, name, x, y, landing, buildings } of villages) {
    const paving = country === 'Malaysia' ? T.STONE : T.WOOD;
    for (let dy = -17; dy <= 17; dy++) for (let dx = -21; dx <= 21; dx++) {
      const i = index(x + dx, y + dy);
      const radius = Math.hypot(dx / 21, dy / 17) + 0.04 * Math.sin((x + dx) / 3 + dy / 2);
      if (radius > 1 || terrain[i] !== T.WATER || occupied.has(i)) continue;
      const street = Math.abs(dx) <= 1 || Math.abs(dy) <= 1
        || (dy === -9 && dx >= -4 && dx < 0)
        || (dy === -3 && dx >= -15 && dx <= 9)
        || (Math.abs(dx) === 11 && dy >= -3 && dy <= 6)
        || (dy === 5 && Math.abs(dx) >= 11 && Math.abs(dx) <= 16)
        || (dy === 7 && dx > 0 && dx <= 9)
        || (dy === 11 && dx >= -8 && dx <= 0)
        || (dy === 13 && dx > 0 && dx <= 5);
      terrain[i] = street ? T.PATH : radius > 0.83 ? T.SAND : radius > 0.7 ? T.DARKGRASS : T.GRASS;
    }
    // A timber pier links each island to its own coast without painting
    // over any fishing or diving sites at the water's edge.
    const vx = Math.sign(landing[0] - x), vy = Math.sign(landing[1] - y);
    const length = Math.max(Math.abs(landing[0] - x), Math.abs(landing[1] - y));
    for (let step = 10; step <= length; step++) for (let lane = -1; lane <= 1; lane++) {
      const i = index(x + vx * step + vy * lane, y + vy * step + vx * lane);
      if (terrain[i] === T.WATER && !occupied.has(i)) terrain[i] = T.WOOD;
    }
    for (const [role, dx, dy] of islandLots) {
      const [displayName, examine] = buildings[role];
      const key = lotType(role), width = key === 'port_feature' ? 3 : 4;
      for (let row = -2; row <= 1; row++) for (let col = -1; col <= width; col++) {
        const i = index(x + dx + col, y + dy + row);
        if (terrain[i] !== T.PATH && !occupied.has(i)) terrain[i] = row === 1 ? T.PATH : paving;
      }
      put(key, x + dx, y + dy, {
        portTown: id, sight: role, art: portArtKey(id, role), displayName, examine,
      });
    }
    put('sign', x - 2, y - 2, { sign: name, overseasTown: id, art: portArtKey(port, 'sign'),
      displayName: name, examine: 'Open the map of ' + name + '.' });
    const [streetWorker, hallWorker, yardWorker] = villageTrades[port];
    spawn(id + '_' + streetWorker, x - 8, y - 2);
    spawn(id + '_' + hallWorker, x + 8, y - 3);
    spawn(id + '_' + yardWorker, x + 7, y + 8);
    for (const dir of [-1, 1]) {
      put('heritage_lamp', x + dir * 10, y + 3, { art: portArtKey(port, 'heritage_lamp') });
      put('bougainvillea_pot', x + dir * 3, y + 5, { art: portArtKey(port, 'bougainvillea_pot') });
    }
    zones.push({ name, ...rect(x, y, 20, 16) });
  }

  zones.push({ name: chart.region, x0: 0, y0: 0, x1: WIDTH - 1, y1: HEIGHT - 1 });
  const spawnPoint = { x: towns[0].x, y: towns[0].y };
  return { layout: 'overseas', country, width: WIDTH, height: HEIGHT, mapHeight: HEIGHT,
    terrain, objects, npcSpawns, zones, resourceZones, towns, villages, stations: [],
    townName: towns[0].name, spawnPoint, respawnPoint: { ...spawnPoint } };
}
