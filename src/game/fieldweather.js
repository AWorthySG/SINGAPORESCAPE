import { awardFieldFind } from './fieldwork.js';
import { RAINCAP } from '../data/trades.js';
import { TERRAIN } from '../data/world.js';
import { slotWeather, WEATHER_SLOT_MS } from '../render/weather.js';

const TIDE_MS = 180000;
const LOW_MS = 72000;
const SITES = {
  legacy: { patch: [60, 17], start: [39, 138], end: [39, 143] },
  singapore: { patch: [305, 279], start: [260, 70], end: [264, 70] },
};

export function tideAt(ms) {
  const phase = Math.max(0, ms) % TIDE_MS;
  return { low: phase < LOW_MS, inMs: phase < LOW_MS ? LOW_MS - phase : TIDE_MS - phase };
}

export function fieldForecast(ms = 0) {
  const slot = Math.floor(ms / WEATHER_SLOT_MS);
  const wet = slotWeather(slot);
  let change = slot + 1;
  for (let i = 0; i < 128 && slotWeather(change) === wet; i++) change++;
  return { wet, next: slotWeather(change), changeMs: change * WEATHER_SLOT_MS - ms,
    damp: !wet && slot > 0 && slotWeather(slot - 1) > 0, slot, tide: tideAt(ms) };
}

export function installFieldSites(game) {
  const world = game.world;
  const { patch, start, end } = SITES[world.layout] || SITES.legacy;
  if (world.inBounds(...patch) && !world.isBlocked(...patch) && !world.objectAt(...patch)) world.raincapPatch = world.addObject('raincap_patch', ...patch);
  const [x0, y0] = start, [x1, y1] = end;
  const dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0);
  const tiles = [];
  for (let x = x0 + dx, y = y0 + dy; x !== x1 || y !== y1; x += dx, y += dy) tiles.push({ x, y });
  if (!world.isBlocked(...start) && !world.isBlocked(...end)
    && tiles.every(({ x, y }) => world.terrainAt(x, y) === TERRAIN.WATER && !world.objectAt(x, y))) {
    world.tidalRoute = { tiles, start: { x: x0, y: y0 }, end: { x: x1, y: y1 }, open: false };
  }
  syncFieldSites(game);
}

export function syncFieldSites(game, ms = game.playMs, player = game.player) {
  const route = game.world.tidalRoute;
  if (!route) return;
  // Finish walking to dry ground if the tide turns while crossing.
  const crossing = route.open && route.tiles.some(({ x, y }) => (x === player?.x && y === player?.y) || (x === player?.tx && y === player?.ty));
  const savedOnPath = player !== game.player && route.tiles.some(({ x, y }) => x === player?.x && y === player?.y);
  const open = tideAt(ms).low || crossing || savedOnPath;
  if (route.open === open) return;
  route.open = open;
  for (const { x, y } of route.tiles) game.world.baseBlocked[game.world.idx(x, y)] = open ? 0 : 1;
}

export function gatherRaincaps(game) {
  const { damp, slot } = fieldForecast(game.playMs);
  if (!damp) { game.msg('Raincaps appear on the forest trail just after rain.', 'system'); return false; }
  if (slot === game.lastRaincapSlot) { game.msg('The trail will grow more raincaps after the next shower.', 'system'); return false; }
  if (!game.inventory.add('raincap_mushroom', 3)) return false;
  game.bus.emit('skill-yield', { skill: 'foraging', id: 'raincap_mushroom', qty: 3 });
  awardFieldFind(game, 'raincap_mushroom', 1);
  game.lastRaincapSlot = slot;
  game.skills.addXp('herblore', RAINCAP.xp, 'resource');
  game.spawnSparkle(game.player, '#edc18b', 6);
  game.bus.emit('skillpose', { id: 'forage', prop: 'raincap_mushroom', target: game.world.raincapPatch });
  game.msg('You gather three raincap mushrooms.', 'gather');
  game.saveSoon = true;
  return true;
}
