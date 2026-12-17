// Friendly Arena matches. The server accepts only class selections and moves.
// Neither seat submits damage, a clock, an outcome or a fighter card. These
// rooms never enter the ghost ladder or touch the players' saves or rewards.
import { randomBytes } from 'node:crypto';
import { createMatch, legal, MAX_ROUNDS, resolveRound, VALID_CLASSES } from '../../src/arena/rules.js';
import { HttpError } from './http.js';
import { limit } from './accounts.js';

export const ROOM_ACTIONS = new Set(['roomCreate', 'roomJoin', 'roomRead', 'roomPlay', 'roomLeave']);
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const INVITE_MS = 180_000;
const TURN_MS = 40_000;
const ROOM_MS = 900_000;    // 3 min to join, 12 × 40s to play and time to read the result
const rootKey = code => 'awa:arena:room:' + code;
const nextKey = log => 'awa:arena:turn:' + log[0].id + ':' + log.length;
const expired = () => new HttpError(410, 'This invitation has expired or is unavailable. Ask for a fresh code.', 'room_expired');

function fighter(cls) {
  if (typeof cls !== 'string' || !VALID_CLASSES.has(cls)) {
    throw new HttpError(400, 'Choose a playable class.', 'bad_class');
  }
  return cls;
}

function readCode(input) {
  const code = typeof input === 'string' ? input.trim().toUpperCase().replace(/[ -]/g, '') : '';
  if (!/^[A-HJ-NP-Z2-9]{8}$/.test(code)) throw new HttpError(400, 'Enter the eight characters of the invitation.', 'bad_code');
  return code;
}

// Events carry only the minimum information needed to reproduce the match.
// No serialized log or raw pending choice ever leaves this module.
function apply(room, event) {
  if (event.end) {
    room.phase = room.state ? 'ended' : 'cancelled';
    room.reason = event.end;
    if (room.state) room.state.winner = event.winner;
    room.choices = [null, null];
    return;
  }
  if (event.user) {
    room.users[1] = event.user;
    room.state = createMatch(room.cls, event.cls);
    room.phase = 'active';
    room.deadline = event.at + TURN_MS;
    return;
  }
  room.choices[event.seat] = event.choice;
  // An exchange already locked when the passives shipped can include the
  // former B attack. Replay both sides with the rules they committed under.
  room.legacyRides ||= !event.ridePassives;
  if (!room.choices.every(Boolean)) return;
  room.state = resolveRound(room.state, room.choices, room.legacyRides);
  room.legacyRides = false;
  room.choices = [null, null];
  if (room.state.winner !== null) {
    room.phase = 'ended';
    room.reason = 'complete';
  } else room.deadline = event.at + TURN_MS;
}

function replay([host, ...events]) {
  const room = {
    users: [host.user, null], cls: host.cls, state: null, phase: 'waiting',
    deadline: host.at + INVITE_MS, choices: [null, null],
  };
  for (const event of events) apply(room, event);
  return room;
}

function view(code, room, seat, now) {
  const { users, cls, state, phase, reason, deadline, choices } = room;
  return { code, seat, users, cls, state, phase, reason, deadline, now, locked: choices.map(Boolean) };
}

function nextEvent(room, seat, user, body, now) {
  if (room.phase === 'ended' || room.phase === 'cancelled') return null;
  if (now >= room.deadline) {
    if (!room.state) return { end: 'cancelled' };
    // A lock is a commitment even when the player has closed the window.
    return { end: 'timeout', winner: room.choices.findIndex(Boolean) };
  }
  if (body.action === 'roomLeave') return room.state ? { end: 'forfeit', winner: 1 - seat } : { end: 'cancelled' };
  if (body.action === 'roomJoin') {
    if (seat === 0) throw new HttpError(409, 'Give this code to another player.', 'own_room');
    if (seat === 1) return null;   // reply was lost after joining
    return { at: now, user, cls: fighter(body.cls) };
  }
  if (body.action !== 'roomPlay') return null;
  if (!room.state) throw new HttpError(409, 'Wait for another player to join.', 'room_waiting');
  if (!Number.isSafeInteger(body.round) || body.round < 1 || body.round > room.state.round) {
    throw new HttpError(400, 'Choose a move for the current round.', 'bad_round');
  }
  // Retrying a lost reply cannot change a choice or spend the following turn.
  if (body.round < room.state.round || room.choices[seat]) return null;
  const choice = { move: body.choice?.move, step: body.choice?.step };
  if (!legal(room.state, seat, choice)) {
    throw new HttpError(400, 'That move is unavailable this round.', 'bad_move');
  }
  return { at: now, seat, choice, ridePassives: true };
}

// The deployed D1 worker and Redis both support atomic insert-if-absent.
// A successful writer places an expiry on its own unchanged value. Absolute
// time limits in the event log also apply if a request dies between writes.
async function claim(store, key, value, seconds) {
  if (!await store.set(key, value, { nx: true })) return false;
  await store.setEx(key, value, seconds);
  return true;
}

async function createRoom(deps, user, cls) {
  const host = { user, cls: fighter(cls), at: deps.now(), id: randomBytes(12).toString('hex') };
  for (let attempt = 0; attempt < 4; attempt++) {
    const code = Array.from(randomBytes(8), b => ALPHABET[b & 31]).join('');
    if (await claim(deps.store, rootKey(code), JSON.stringify([host]), ROOM_MS / 1000)) {
      return view(code, replay([host]), 0, deps.now());
    }
  }
  throw new HttpError(503, 'Could not reserve a code. Please try again.', 'room_busy');
}

export async function duelRoom(deps, user, body) {
  await limit(deps, 'arenaRoom', user);
  if (body.action === 'roomCreate') {
    await limit(deps, 'arenaRoomCreate', user);
    return createRoom(deps, user, body.cls);
  }
  const code = readCode(body.code), { store } = deps;
  const root = rootKey(code);
  const initial = await store.get(root);
  if (!initial) throw expired();
  let log = JSON.parse(initial);
  const expires = log[0].at + ROOM_MS;
  // The root is a fast pointer. Each numbered revision is immutable, so
  // simultaneous joins, choices and timeouts compete for exactly one slot.
  // If a pointer update is delayed, follow any newer revisions. An ordinary
  // poll reads only the root and one next key, regardless of the round.
  let conflicts = 0;
  while (log.length <= 2 + MAX_ROUNDS * 2) {
    const key = nextKey(log);
    const next = await store.get(key);
    if (next) { log = JSON.parse(next); continue; }
    const now = deps.now();
    if (now >= expires) throw expired();
    const room = replay(log);
    const seat = room.users.indexOf(user);
    if (seat < 0) {
      if (body.action !== 'roomJoin' || room.phase === 'cancelled' || (room.phase === 'waiting' && now >= room.deadline)) throw expired();
      if (room.phase !== 'waiting') throw new HttpError(409, 'Two players already have this room.', 'room_full');
    }
    const event = nextEvent(room, seat, user, body, now);
    if (!event) return view(code, room, seat, now);
    const updated = JSON.stringify([...log, event]);
    const ttl = Math.ceil((expires - now) / 1000);
    if (!await claim(store, key, updated, ttl + 30)) {
      // Bound retries if storage cannot yet read back a competing write.
      if (++conflicts > 3) throw new HttpError(409, 'The match advanced. Refresh the room.', 'room_changed');
      continue;
    }
    await store.setEx(root, updated, ttl);
    apply(room, event);
    return view(code, room, room.users.indexOf(user), deps.now());
  }
  throw expired();
}
