import { DAY_CYCLE_MS, TICK_MS } from '../config.js';
import { classGatheringRate } from '../data/classes.js';
import { fishingCastRate } from '../data/fishingWaters.js';
import { fieldForecast } from './fieldweather.js';
import { lureCondition } from './lureWear.js';
import { toolBonus } from './tools.js';

// Percentage points of cast speed. The tackle weights in fishingWaters
// determine which fish bites, independently of how fast the cast fills.
// Twilight covers both dawn and dusk. Inland waters never use the tide.
const patterns = {
  //         fresh, channel, sea   day, twilight, night   dry, rain, storm    low, high
  grub:   { water: [ 0,  3,  1], time: [ 0,  8,  4], weather: [ 0,  8, -3], tide: [ 5,  1] },
  feather:{ water: [12,  4,  2], time: [10,  6, -5], weather: [ 8, -2, -9], tide: [ 4,  0] },
  minnow: { water: [ 9, 11,  5], time: [ 5, 10,  2], weather: [ 0, 15,  6], tide: [ 1,  7] },
  popper: { water: [ 8,  6, 10], time: [ 3, 24, -4], weather: [ 7,  0,-14], tide: [ 0,  9] },
  jig:    { water: [ 0,  7, 13], time: [11,  3, -3], weather: [10,  0, -6], tide: [ 7,  3] },
  deep:   { water: [ 7,  4, 11], time: [ 0,  6, 14], weather: [ 2,  6, 13], tide: [ 1,  8] },
  egi:    { water: [ 0,  0, 12], time: [-3, 10, 20], weather: [ 6,  1, -8], tide: [ 0, 12] },
  worm:   { water: [ 0, 11,  8], time: [ 6,  3,  0], weather: [ 3,  7,  2], tide: [17, -2] },
  prawn:  { water: [ 0, 14,  9], time: [ 2,  8,  6], weather: [ 0, 12,  4], tide: [ 2, 13] },
  squid:  { water: [ 0,  6, 12], time: [ 0,  6, 15], weather: [ 1,  5,  9], tide: [ 8,  2] },
  tamban: { water: [ 0,  8, 14], time: [ 7, 13,  3], weather: [ 4,  8, -3], tide: [ 0, 12] },
};
const waterNames = ['Freshwater', 'Brackish', 'Saltwater'];
const weatherNames = ['Dry', 'Rain', 'Storm'];

export function fishingBite(game, def, tackleId = game.fishingTackle || 'grub') {
  const ms = game.playMs || 0;
  const hour = game.gameHour?.() ?? (ms % DAY_CYCLE_MS) * 24 / DAY_CYCLE_MS;
  const { wet, tide: { low } } = fieldForecast(ms);
  const wear = game.lureWear?.[tackleId] && lureCondition(game, tackleId);
  return biteAt(def, tackleId, { hour, wet, low, wear });
}

// Forecast and technique viewer share the same table. Model conditions
// explicitly so a preview cannot advance a clock or wear a player's lures.
export function biteAt(def, tackleId, { hour, wet, low, wear }) {
  const period = hour < 5 || hour >= 19 ? 'Night' : hour < 7 ? 'Dawn' : hour < 17 ? 'Day' : 'Dusk';
  const time = period === 'Day' ? 0 : period === 'Night' ? 2 : 1;
  const water = def?.water === 'saltwater' ? 2 : def?.water === 'brackish' ? 1 : 0;
  const tide = water ? (low ? 'Low tide' : 'High tide') : '';
  const weather = weatherNames[wet];
  const pattern = patterns[tackleId] || patterns.grub;
  const factors = [
    { name: waterNames[water], pct: pattern.water[water] },
    { name: period, pct: pattern.time[time] },
    { name: weather, pct: pattern.weather[wet] },
  ];
  if (tide) factors.push({ name: tide, pct: pattern.tide[low ? 0 : 1] });
  if (wear?.penalty && wear.stock) factors.push({ name: wear.damage, pct: -wear.penalty });
  const pct = factors.reduce((sum, factor) => sum + factor.pct, 0);
  return { mult: 1 + pct / 100, pct, weather, period, tide, factors };
}

export function fishingPace(game, def, tackleId = game.fishingTackle || 'grub', school = false) {
  const bite = fishingBite(game, def, tackleId);
  const speed = toolBonus(game, def?.tool || 'rod').speed;
  const rate = fishingCastRate(speed, classGatheringRate(game.jobClass, 'fishing'), school, bite.mult);
  return { ...bite, rate, seconds: TICK_MS / (1000 * rate), perMinute: 60000 * rate / TICK_MS };
}
