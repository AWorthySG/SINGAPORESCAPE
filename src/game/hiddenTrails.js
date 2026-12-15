import { TRAILS, TRAIL_SETS, TRAIL_BY_ID } from '../data/hiddenTrails.js';
import { getItem } from '../data/items.js';
import { TILE } from '../config.js';
import { tideAt } from './fieldweather.js';
import { slotWeather, WEATHER_SLOT_MS } from '../render/weather.js';

export const FIRST_TRAIL = 12;
export const TRAIL_ODDS = 50;
export const TRAIL_LIMIT = 100;
export const TRAIL_BOOST = 30;
export const TRAIL_XP = 1.25;

// A stack per visitor keeps long Auto sessions compact. A saved meeting
// retains the visitor from the instant of discovery, even after the tide turns.
const count = (n, cap = 1e9) => Number.isSafeInteger(n) ? Math.min(cap, Math.max(0, n)) : 0;
export function readTrails(raw) {
  const tracks = {};
  for (const skill of Object.keys(TRAIL_SETS)) {
    const track = raw?.tracks?.[skill];
    tracks[skill] = { dry: count(track?.dry, TRAIL_LIMIT - 1), boost: count(track?.boost, TRAIL_BOOST) };
  }
  const guests = {};
  for (const t of TRAILS) for (const { id } of t.guests) {
    const g = raw?.guests?.[id];
    const pending = count(g?.pending);
    guests[id] = { pending, helped: count(g?.helped), path: pending && (g.path === 0 || g.path === 1) ? g.path : null };
  }
  return { tracks, guests };
}

export function trailProgress(state, trail) {
  let pending = 0, helped = 0, met = 0;
  for (const guest of trail.guests) {
    const entry = state.guests[guest.id];
    pending += entry.pending;
    helped += entry.helped;
    if (entry.helped) met++;
  }
  return { pending, helped, met, found: pending + helped > 0 };
}

export function trailGuest(game, trail) {
  const ms = game.playMs || 0;
  if (trail.cycle === 'rain') return slotWeather(Math.floor(ms / WEATHER_SLOT_MS)) ? 1 : 0;
  if (trail.cycle === 'tide') return tideAt(ms).low ? 1 : 0;
  return game.isNight() ? 1 : 0;
}

// One chance per productive gathering action, independent of jackpots,
// bonus yield and the number of skill rolls packed into that action.
export function discoverTrail(game, skill, obj, roll) {
  const set = TRAIL_SETS[skill];
  if (!set) return;
  const state = game.gathering.trails, track = state.tracks[skill];
  if (track.boost) {
    track.boost--;
    if (track.boost) game.bus.emit('trailbonus', { skill, left: track.boost });
    else {
      game.msg(`Your Hidden Trails bonus for ${skill} has ended.`, 'system');
      game.bus.emit('trailchange');
    }
  }
  track.dry++;
  const first = track.dry === FIRST_TRAIL && !set.some(t => trailProgress(state, t).found);
  if (!first && track.dry < TRAIL_LIMIT && roll() >= 1 / TRAIL_ODDS) return;

  // Complete the first tour of each skill before repeating a location.
  // Then favour a visitor the player hasn't had a chance to meet yet.
  const unseen = set.filter(t => !trailProgress(state, t).found);
  const missing = unseen.length ? unseen : set.filter(t => {
    const g = state.guests[t.guests[trailGuest(game, t)].id];
    return !g.pending && !g.helped;
  });
  const pool = missing.length ? missing : set;
  const trail = pool[Math.floor(roll() * pool.length)];
  const guest = trail.guests[trailGuest(game, trail)];
  const record = state.guests[guest.id];
  track.dry = 0;
  record.pending++;
  game.saveSoon = true;
  if (!game.skipPresentation && !game.backgroundProgress) {
    if (Number.isFinite(obj.x) && Number.isFinite(obj.y)) {
      const x = (obj.x + 0.5) * TILE, y = (obj.y + 0.5) * TILE;
      game.effects.push({ type: 'ring', x, y, color: trail.colour, r0: 10, r1: 34, life: 1100, maxLife: 1100 });
      game.effects.push({ type: 'trailFind', x, y, findId: trail.id, life: 3400, maxLife: 3400 });
    }
    game.bus.emit('sfx', 'dropepic');
    game.msg(`${trail.find} discovered! ${trail.place} is saved under ${skill === 'mining' ? 'Mining' : 'Woodcutting'} → Hidden Trails.`, 'level');
    game.bus.emit('trailfound', { trail, guest });
    game.bus.emit('trailchange');
  }
  return trail;
}

// Once a resident knows you, their neighbour can come looking for you
// in the opposite conditions. Each such invitation is possible once.
export function meetTraveller(game) {
  if (game.skipPresentation || game.backgroundProgress || game.waves?.active ||
      !game.player?.alive || !game.player.isMoving || game.player.action?.type === 'attack') return;
  const records = game.gathering.trails.guests;
  for (const trail of TRAILS) {
    const [a, b] = trail.guests;
    if (Boolean(records[a.id].helped) === Boolean(records[b.id].helped)) continue;
    const guest = trail.guests[trailGuest(game, trail)], entry = records[guest.id];
    if (entry.helped || entry.pending || game._inCombat()) continue;
    entry.pending++;
    game.saveSoon = true;
    const { x, y } = game.player.renderCenter();
    game.effects.push({ type: 'trailFind', guestId: guest.id, x, y: y - 20, life: 4000, maxLife: 4000 });
    game.bus.emit('sfx', 'dropepic');
    game.msg(`${guest.name} has invited you to ${trail.place}. Visit from Skills → Hidden Trails.`, 'level');
    game.bus.emit('trailfound', { trail, guest, invitation: true });
    game.bus.emit('trailchange');
    return guest;
  }
}

// Save the first route once its outcome is revealed. A player can return
// to a visitor later, even after a change in the weather.
export function followTrail(game, guestId, path) {
  const record = game.gathering.trails.guests[guestId];
  if (!record?.pending || record.path !== null || (path !== 0 && path !== 1)) return false;
  record.path = path;
  game.saveSoon = true;
  return true;
}

export function helpVisitor(game, trailId, guestId, action) {
  const t = TRAIL_BY_ID.get(trailId);
  if (!t || ![0, 1].includes(action)) return null;
  const index = t.guests.findIndex(g => g.id === guestId);
  if (index < 0) return null;
  const saved = game.gathering.trails.guests[guestId];
  if (!saved.pending || saved.path === null) return null;
  const [, id, qty] = t.guests[index].actions[action];
  const keepsakes = index === saved.path ? 2 : 1;
  saved.path = null;
  saved.pending--;
  saved.helped++;
  game.inventory.add(t.item, keepsakes);
  game.inventory.add(id, qty);
  game.saveSoon = true;
  game.msg(`${t.place} · ${keepsakes} × ${t.itemName}, ${qty} × ${getItem(id).name}.`, 'level');
  game.bus.emit('trailchange');
  return { keepsakes, id, qty };
}

export function useTrailSet(game, skill) {
  const state = game.gathering.trails, track = state.tracks[skill];
  if (!track || track.boost || !Object.hasOwn(TRAIL_SETS, skill)) return false;
  const items = TRAIL_SETS[skill].map(t => t.item);
  if (items.some(id => !game.inventory.has(id))) return false;
  track.boost = TRAIL_BOOST;
  for (const id of items) game.inventory.remove(id, 1);
  game.saveSoon = true;
  game.msg(`Hidden Trails · +${(TRAIL_XP - 1) * 100}% ${skill} XP for ${TRAIL_BOOST} successful gathers.`, 'level');
  game.bus.emit('trailchange');
  return true;
}
