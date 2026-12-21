// Weather can add work to a district without modifying any permanent spawn.
// Only the completed one-off encounters need saving. All clocks are in play
// time, so a pause, reload or background catch-up sees the same weather.
import { fieldForecast } from './fieldweather.js';
import { hash01, WEATHER_SLOT_MS } from '../render/weather.js';
import { OBJECTS } from '../data/objects.js';
import { TERRAIN } from '../data/world.js';
import { planTravel } from './travel.js';

export const hazeAt = f => f.slot > 0 && !f.wet && !f.damp && hash01(f.slot * 1613 + 113) < .23;
const cardinal = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const actions = { tree: 'woodcut', fishing: 'fish', dive: 'dive', dig: 'excavate' };
const ring = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
const occupied = (actor, x, y) => (actor.x === x && actor.y === y) || (actor.tx === x && actor.ty === y);
const safeRegion = zone => zone && !zone.instance && !zone.wilderness;
const dry = (w, x, y) => w.inBounds(x, y) && !w.isBlocked(x, y) && w.terrainAt(x, y) !== TERRAIN.WATER;
const land = (w, x, y) => dry(w, x, y) && !w.objectAt(x, y) && safeRegion(w.zoneAt(x, y));
const vacantLand = (game, x, y) => land(game.world, x, y) && !occupied(game.player, x, y) &&
  !game.npcs.some(n => n.alive && occupied(n, x, y));

// Closing this square must leave a complete, two-way walking loop around
// it, including on the raised terrain. Never interrupt a walk in progress.
export function safeTimber(game, x, y) {
  const w = game.world;
  if (!land(w, x, y) || w.terrainAt(x, y) !== TERRAIN.PATH || w.rampAt(x, y) ||
    occupied(game.player, x, y) || game.player.path.some(p => p.x === x && p.y === y)) return false;
  if (!ring.every(([dx, dy], i) => {
    const [ax, ay] = ring[(i + 1) % ring.length];
    return dry(w, x + dx, y + dy) && !w.objectAt(x + dx, y + dy) &&
      w.stepOk(x + dx, y + dy, x + ax, y + ay) && w.stepOk(x + ax, y + ay, x + dx, y + dy);
  })) return false;
  if (w.stations.some(p => Math.max(Math.abs(p.x - x), Math.abs(p.y - y)) < 4)) return false;
  return !game.npcs.some(n => occupied(n, x, y) || (n.spawnX === x && n.spawnY === y) ||
    n.path?.some(p => p.x === x && p.y === y));
}

function anchors(world) {
  const list = { shore: [], dig: [], roost: [], pond: [], trail: world.stations };
  for (const o of world.objects) {
    if (o.worldEvent) continue;
    if (o.def.type === 'dive') list.shore.push(o);
    if (o.def.type === 'dig') list.dig.push(o);
    if (o.def.type === 'fishing' && o.def.water === OBJECTS.kampong_pond.water) list.pond.push(o);
    if (o.objId.startsWith('shophouse_row_') || o.objId === 'wet_market' || o.objId === 'hawker_centre') list.roost.push(o);
  }
  return list;
}

// The standing spot is adjacent to an existing destination. A tidal causeway
// must never be selected, including during the last steps of a crossing.
function nearby(list, seed, radius, good) {
  const start = Math.floor(hash01(seed) * list.length);
  for (let n = 0; n < Math.min(32, list.length); n++) {
    const { x, y } = list[(start + n) % list.length];
    for (let r = 1; r <= radius; r++) {
      for (let i = -r; i < r; i++) {
        for (const [dx, dy] of [[i, -r], [r, i], [-i, r], [-r, -i]]) {
          if (good(x + dx, y + dy)) return { x: x + dx, y: y + dy };
        }
      }
    }
  }
  return null;
}

function shore(w, list, seed) {
  return nearby(list, seed, 5, (x, y) => w.inBounds(x, y) && w.terrainAt(x, y) === TERRAIN.WATER &&
    !w.boardwalkAt(x, y) && !w.objectAt(x, y) && !w.tidalRoute?.tiles.some(t => t.x === x && t.y === y) &&
    cardinal.some(([dx, dy]) => land(w, x + dx, y + dy)));
}

function site(game, key, target, note, expiry, opts = {}) {
  if (!target) return;
  const zone = game.world.zoneAt(target.x, target.y)?.name || 'Singapore';
  game.weatherFront.sites.set(key, { key, name: target.def.name, target, note, zone, expiry, ...opts });
}

function work(game, kind, base, spot, name, label, note, expiry, bonus = {}) {
  if (!spot) return;
  const source = OBJECTS[base];
  const def = { ...source, name, label, examine: note, tint: 'saturate(1.45) brightness(1.12)', ...bonus };
  const extras = kind === 'timber' ? { art: 'obj-fallen_log', logsLeft: 1 } : {};
  const obj = game.world.addObject(base, spot.x, spot.y, { worldEvent: true, weatherSite: kind, def, ...extras });
  site(game, kind, obj, note, expiry, { action: actions[def.type] });
}

function spawnVisitor(game, storm, slot, expiry) {
  const state = game.weatherFront;
  const key = storm ? 'storm' : 'haze';
  if (game.weatherMarks?.[key] === slot) return;
  const list = storm ? state.anchors.dig : state.anchors.roost;
  const spot = nearby(list, slot, storm ? 6 : 2, (x, y) => vacantLand(game, x, y));
  if (!spot) return;
  const id = storm ? (slot % 2 ? 'wild_boar' : 'swamp_slime') : 'fruit_bat';
  const n = game.spawnNpc(id, spot.x, spot.y, { temporary: true, wander: 0, statMul: storm ? 1.45 : 1 });
  n.wander = 0; // The NPC constructor otherwise falls back to its species' idle range.
  const note = storm ? 'Lightning charged this creature. It hits harder and drops a sapphire.' :
    'Haze drove a fruit bat under cover. It drops a bundle of 30 coins.';
  const drop = storm ? { id: 'sapphire' } : { id: 'coins', min: 30, max: 30 };
  n.def = { ...n.def, name: (storm ? 'Thunderstruck ' : 'Sheltering ') + n.name.toLowerCase(), examine: note,
    aggressive: false, aggroRange: 0, fieldTint: storm ? 'hue-rotate(155deg) brightness(1.32) saturate(1.8)' : 'sepia(.42)',
    alwaysDrop: [...(n.def.alwaysDrop || []), drop] };
  if (storm) { n.heavyEvery = 3; n.heavyCount = 2; }
  site(game, key, n, note, expiry, { mob: true });
}

function rainy(game, f, expiry) {
  const { world: w, weatherFront: state } = game;
  const { pond, dig, trail } = state.anchors;
  if (f.wet) {
    const catches = OBJECTS.kampong_pond.catches.map(c => ({ ...c, xp: Math.round(c.xp * 1.5) }));
    work(game, 'flood', 'kampong_pond', shore(w, pond, f.slot), 'Flooded canal', 'Flood',
      'Pond fish have spilled into a canal. Catch them here for 50% more base Fishing XP.', expiry, { catches });
    if (f.wet === 2) spawnVisitor(game, true, f.slot, expiry);
  }
  // A downpour uncovers a stratum which stays exposed while the soil is damp.
  if (f.wet === 2 || f.damp) {
    const point = nearby(dig, f.slot, 4, (x, y) => vacantLand(game, x, y));
    work(game, 'trench', 'kampong_ruins', point, 'Washed-out ruins', 'Ruins',
      'Twice the usual chance of an encrusted relic. Bring a trowel.', expiry, { relicRate: 2 });
  }
  if (f.wet && game.weatherMarks?.timber !== f.slot) {
    const point = nearby(trail, f.slot, 14, (x, y) => safeTimber(game, x, y));
    work(game, 'timber', 'tree', point, 'Fallen timber', 'Clear',
      'Chop once to clear the path for double Woodcutting XP. You can also walk around it.', expiry,
      { xp: OBJECTS.tree.xp * 2, verb: 'Clear' });
  }
}

function remove(game, event) {
  const p = game.player, target = event.target;
  game.weatherFront.sites.delete(event.key);
  if (event.mob) {
    if (p.target === target) p.target = null;
    if (p.action?.npc === target) p.clearAction();
    if (target.alive) {
      game._npcIndex.sync().remove(new Set([target]));
      target.alive = false;
    }
  } else {
    if (game.world.objectAt(target.x, target.y) === target) game.world.removeObject(target);
    if (p.action?.obj === target) {
      p.clearAction();
      if (!game.autoGatherBest) game._autoLife = null;
      game.msg(event.name + ' has closed.', 'system');
    }
  }
}

export function resetWeatherChanges(game, raw) {
  if (game.weatherFront) for (const entry of game.weatherFront.sites.values()) remove(game, entry);
  game.weatherFront = null;
  game.weatherMarks = {};
  for (const key of ['haze', 'storm', 'timber']) if (Number.isSafeInteger(raw?.[key])) game.weatherMarks[key] = raw[key];
}

export function syncWeatherChanges(game) {
  if (game.world.layout !== 'singapore' || !game.jobClass) return;
  const ms = game.playMs;
  const state = game.weatherFront ||= { sites: new Map(), anchors: anchors(game.world), next: 0, slot: -1 };
  for (const event of state.sites.values()) {
    if (event.mob ? !event.target.alive : event.target.depleted) {
      (game.weatherMarks ||= {})[event.key] = state.slot;
      if (event.key === 'timber') game.msg('You cleared the path.', 'gather');
      game.saveSoon = true;
      remove(game, event);
    }
  }
  if (ms < state.next) return;
  const f = fieldForecast(ms), expiry = (f.slot + 1) * WEATHER_SLOT_MS;
  for (const entry of state.sites.values()) if (entry.expiry <= ms) remove(game, entry);
  if (state.slot !== f.slot) {
    state.slot = f.slot;
    state.haze = hazeAt(f);
    if (state.haze) spawnVisitor(game, false, f.slot, expiry);
    if (f.wet || f.damp) rainy(game, f, expiry);
  }
  if (f.tide.low && !state.sites.has('cave')) {
    const spot = shore(game.world, state.anchors.shore, Math.floor((ms + f.tide.inMs) / 1000));
    work(game, 'cave', 'shell_shallows', spot, 'Low-tide sea cave', 'Sea cave',
      'Dive for shells and pearls. Sunken chests are twice as likely until the tide turns.', ms + f.tide.inMs,
      { chest: 2, pearl: { chance: .06, w: [70, 30, 0, 0, 0] } });
  }
  state.next = Math.min(expiry, ms + f.tide.inMs);
}

export function visitWeatherSite(game, entry) {
  const live = () => game.weatherFront?.sites.get(entry.key) === entry && entry.expiry > game.playMs;
  if (!live()) { game.msg('Conditions changed. Check WeatherSG for another spot.', 'system'); return false; }
  if (!game.player.alive) return false;
  const target = entry.target;
  if (entry.action === 'fish' && !game._checkFishingTackle(target)) return false;
  const trip = planTravel(game, [target], { range: 1 });
  if (!trip) { game.msg('There is no open route to that spot.', 'system'); return false; }
  const arrive = path => {
    if (!live()) return false;
    return entry.mob ? game.attackNpc(target, { approach: path }) :
      game.beginAction({ type: entry.action, obj: target }, target, true, path);
  };
  const ok = game._followTravel(trip, arrive, () => visitWeatherSite(game, entry), { label: entry.name });
  if (ok) {
    game._autoLife = null;
    game.autoGatherBest = null;
  }
  return ok;
}
