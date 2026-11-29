import { MRT_FARE } from '../data/transport.js';
import { planTravel } from './travel.js';

export const TRIP_LIMIT = 8;

export function readTrip(world, value) {
  if (!Array.isArray(value)) return [];
  const stops = [];
  for (const stop of value.slice(0, TRIP_LIMIT)) {
    const { x, y, label, done } = stop || {};
    if (!Number.isInteger(x) || !Number.isInteger(y) || !world.inBounds(x, y) || stops.some((s) => s.x === x && s.y === y)) continue;
    stops.push({ x, y, label: (typeof label === 'string' && label.trim().slice(0, 100)) || 'Map pin', done: done === true });
  }
  return stops;
}

export function changeTrip(game, stops) {
  game.tripStops = readTrip(game.world, stops);
  game.tripTarget = null;
  game.saveSoon = true;
  game.bus.emit('trip');
}

export function addTripStop(game, point) {
  const stops = game.tripStops || [];
  if (stops.length >= TRIP_LIMIT || stops.some((s) => s.x === point.x && s.y === point.y)) return false;
  changeTrip(game, [...stops, { ...point, done: false }]);
  return game.tripStops.length > stops.length;
}

export function previewTrip(game) {
  let from = game.playerTile(), coins = game.inventory.count('coins');
  return (game.tripStops || []).map((stop) => {
    if (stop.done || !from) return null;
    const target = game._nearestFree(stop.x, stop.y);
    const trip = target && planTravel(game, [target], { from, fare: coins >= MRT_FARE, details: true });
    if (!trip) { from = null; return null; }
    from = target;
    coins -= trip.legs.filter(({ kind }) => kind === 'mrt').length * MRT_FARE;
    return trip.legs;
  });
}

export function goTripStop(game, index) {
  const stop = game.tripStops?.[index];
  if (!stop || stop.done || !game.player.alive) return false;
  const to = game._nearestFree(stop.x, stop.y);
  if (!to || !game.travelToTile(stop)) return false;
  game.tripTarget = { index, ...to };
  updateTripArrival(game);
  return true;
}

export function updateTripArrival(game) {
  const target = game.tripTarget;
  if (!target || !game.player.alive || game.player.isMoving) return;
  const at = game.playerTile();
  if (at.x !== target.x || at.y !== target.y) return;
  const stop = game.tripStops?.[target.index];
  game.tripTarget = null;
  if (!stop || stop.done) return;
  stop.done = true;
  game.msg(`Arrived at ${stop.label}.`, 'system');
  game.saveSoon = true;
  game.bus.emit('trip');
}
