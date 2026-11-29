import { TICK_MS } from '../config.js';
import { ITEMS } from '../data/items.js';

export const RECORDS = [
  { id: 'fishing', label: 'Biggest fishing haul', icon: 'fishing_rod' },
  { id: 'agility', label: 'Fastest Agility laps', icon: 'mark_of_grace' },
  { id: 'hawker', label: 'Longest hawker streak', icon: 'chicken_rice' },
];

export function readFieldRecords(data) {
  const fish = data?.fish;
  const fishing = ITEMS[fish?.id] && Number.isSafeInteger(fish?.qty) && fish.qty > 0
    ? { id: fish.id, qty: fish.qty } : null;
  const laps = Object.fromEntries(Object.entries(data?.laps || {}).filter(([key, lap]) =>
    /^\d+,\d+$/.test(key) && Number.isSafeInteger(lap?.ms) && lap.ms > 0 && typeof lap.zone === 'string')
    .map(([key, { ms, zone }]) => [key, { ms, zone: zone.slice(0, 80) }]));
  const display = Array.isArray(data?.display) ? RECORDS.map(({ id }) => id).filter((id) => data.display.includes(id)) : [];
  return { fish: fishing, laps, display };
}

export function recordFishHaul(game, id, qty) {
  if (!ITEMS[id] || !Number.isSafeInteger(qty) || qty <= (game.fieldRecords?.fish?.qty || 0)) return false;
  const records = game.fieldRecords ??= readFieldRecords();
  records.fish = { id, qty };
  game.saveSoon = true;
  return true;
}

export function agilityLapKey(course) {
  const first = course.reduce((a, b) => a.y < b.y || (a.y === b.y && a.x <= b.x) ? a : b);
  return `${first.x},${first.y}`;
}

export function recordAgilityLap(game, key, began, obj) {
  const ms = Math.round((game.tickCount - began) * TICK_MS);
  const records = game.fieldRecords ??= readFieldRecords();
  if (!Number.isSafeInteger(ms) || ms <= 0 || records.laps[key]?.ms <= ms) return false;
  records.laps[key] = { ms, zone: game.world.zoneAt(obj.x, obj.y)?.name || 'Agility course' };
  game.saveSoon = true;
  return true;
}

export function hasFieldRecord(game, id) {
  if (id === 'fishing') return !!game.fieldRecords?.fish;
  if (id === 'agility') return !!Object.keys(game.fieldRecords?.laps || {}).length;
  return id === 'hawker' && (game.hawker?.bestStreak || 0) > 0;
}

export function toggleRecordDisplay(game, id) {
  if (!hasFieldRecord(game, id)) return false;
  const records = game.fieldRecords ??= readFieldRecords();
  records.display = records.display.includes(id) ? records.display.filter((key) => key !== id) : [...records.display, id];
  game.saveSoon = true;
  return records.display.includes(id);
}
