// A living town: the town's day on the in-game clock, and townsfolk who notice
// you. It sits on top of npclife.js (who goes where at which hour) and
// memory.js (what they say about you) rather than beside them:
//
// - The town's day (townPhase): dawn, morning, lunch, afternoon, evening and
//   night. Stall shutters roll up at dawn and half down at night (drawn by
//   src/render/townlife.js; a stall works at every hour). At lunch the
//   villagers leave their usual pottering for the nearest food stall or
//   hawker and mill about there, then wander back. Nobody is ever hidden or
//   moved who serves you: shopkeepers, the banker, tutors and quest givers
//   (isEssential) stay at their posts all night, lamp in hand.
// - Reactions: someone standing about near you turns to face you as you pass,
//   and now and then waves (once a minute at most each, and only one new wave
//   every few seconds in all). They don't wave at the wicked.
// - Remarks: lines about the hour, heavy rain and storms, the level you just
//   gained and the weapon in your hand, mixed into memory.js's passing remarks
//   (its rate limits are the only ones: this adds no new speech bubbles). A
//   festival module can add its own lines with setFestivalLines.
//
// Cheap by design: lunch spots are worked out once per villager, the lunch
// step runs every few seconds over the routine list npclife already keeps, and
// reactions look at a short list of townsfolk near you, rebuilt every few
// seconds from the tick's nearby list. Nothing is put on the NPC objects (they
// keep one shape, see npc.js): what this module knows about each person lives
// in WeakMaps. No Math.random: the seeded tests' rolls are untouched.
import { findPath } from '../engine/pathfinding.js';
import { chebyshev } from '../core/utils.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { getItem } from '../data/items.js';
import { alignmentTier } from '../data/alignment.js';
import { weatherAt } from '../render/weather.js';
import {
  TOWN_PHASES, SHUTTER, PHASE_LINES, HEAVY_RAIN_LINES, STORM_LINES, FEAT_LINES, BIG_FEAT_LINES, GEAR_LINES,
} from '../data/townlife.js';
import { slotAt } from './npclife.js';
import { DAY_CYCLE_MS } from '../config.js';

const UPDATE_BOX = 46;          // the same box npclife and doTick work in
export const LUNCH_EVERY = 5;   // ticks between lunch steps (3s)
const LUNCH_REACH = 14;         // how far a villager will go for lunch
const LUNCH_AROUND = 2;         // they mill about this close to the food
export const REACT_EVERY = 2;   // ticks between reaction steps
export const REACT_RANGE = 3;   // you are "passing" this close
const NEAR_EVERY = 10;          // ticks between rebuilds of the short list
const NEAR_RANGE = 8;
export const WAVE_GAP = 100;    // ticks before the same person waves again (~1 min)
export const WAVE_GLOBAL = 6;   // ticks between any two new waves
export const WAVE_MS = 1800;    // one wave, start to finish (the length of sprites.js's own wave)
export const FEAT_MS = DAY_CYCLE_MS;   // a level stays news for one in-game day

// Objects that count as food for the lunch crowd.
const FOOD_IDS = new Set(['kopitiam_parasol', 'fish_stall', 'push_cart', 'durian_cart']);
const isFood = (o) => o.def?.type === 'stall' || o.def?.type === 'hawkstall' || FOOD_IDS.has(o.objId) || o.objId?.startsWith('hawker_stall_');
const isHawker = (n) => !n.attackable && (n.def.shop === 'hawker' || n.npcId === 'transit_hawker');

// A whole number hashed to [0, 1): this module's own dice.
function hash01(n) {
  let h = Math.imul((n | 0) ^ 0x5bd1e995, 0x9e3779b1);
  h ^= h >>> 15; h = Math.imul(h, 0x85ebca77); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
const idHash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h >>> 0; };

// ---------------- The town's day ----------------
const inSpan = (h, from, to) => (from <= to ? h >= from && h < to : h >= from || h < to);
/** The part of the town's day at `hour` (0-24): 'dawn', 'morning', 'lunch'... */
export function townPhase(hour) {
  const h = ((hour % 24) + 24) % 24;
  for (const p of TOWN_PHASES) if (inSpan(h, p.from, p.to)) return p.id;
  return 'morning';
}

/** How far a stall's shutter is down at `hour`: 0 open, 1 half down for the night. */
export function shutterAt(hour) {
  const h = ((hour % 24) + 24) % 24, S = SHUTTER;
  if (h >= S.OPEN_FROM && h < S.OPEN_TO) return 1 - (h - S.OPEN_FROM) / (S.OPEN_TO - S.OPEN_FROM);
  if (h >= S.OPEN_TO && h < S.CLOSE_FROM) return 0;
  if (h >= S.CLOSE_FROM && h < S.CLOSE_TO) return (h - S.CLOSE_FROM) / (S.CLOSE_TO - S.CLOSE_FROM);
  return 1;
}

/**
 * Someone the player needs: a shop, the bank, a tutor, a quest giver, a
 * service. They are never sent anywhere or hidden by the town's day; at night
 * they keep their post with a lamp. Villagers and thieving marks are not
 * (marks never move for the day either: Thieving works around the clock).
 */
export function isEssential(n) {
  const d = n?.def;
  if (!d || d.attackable || n.ally || d.role === 'mark') return false;
  if (d.shop || d.role === 'shop' || d.role === 'bank') return true;
  return !!d.dialogue && d.dialogue !== 'villager' && !d.townRoutine;
}

// ---------------- State, kept off the NPCs ----------------
const towns = new WeakMap();    // game -> { near, nearAt, lastWave, feat, hooked }
const people = new WeakMap();   // npc -> { lunch, lunchCd, lunching, near, waveAt }
const waves = new WeakMap();    // npc -> { t0 } a wave in progress (t0: the render clock it began on)
let festivalLines = null;

function townOf(game) {
  let T = towns.get(game);
  if (!T) {
    T = { near: [], nearAt: -1e9, lastWave: -1e9, feat: null, hooked: false };
    towns.set(game, T);
  }
  if (!T.hooked && game.bus?.on) {
    T.hooked = true;
    // A level just gained is news for a day (strength only mirrors melee).
    game.bus.on('levelup', (p) => {
      if (!p?.skill || p.skill === 'strength' || !SKILL_BY_ID[p.skill]) return;
      T.feat = { skill: p.skill, level: p.level, at: game.playMs || 0 };
    });
  }
  return T;
}
function personOf(n) {
  let r = people.get(n);
  if (!r) { r = { lunch: undefined, lunchCd: 0, lunching: false, near: false, waveAt: -1e9 }; people.set(n, r); }
  return r;
}

// ---------------- Lunch ----------------
const open = (game, x, y) => {
  const w = game.world;
  return w.inBounds(x, y) && !w.isBlocked(x, y) && !w.objectAt(x, y);
};

/** The tiles a villager mills about on at lunch (worked out once), or null. */
export function lunchSpots(game, n) {
  const r = personOf(n);
  if (r.lunch !== undefined) return r.lunch;
  r.lunch = null;
  const post = n.life?.post || { x: n.spawnX ?? n.x, y: n.spawnY ?? n.y };
  // The nearest food: a hawker, or a stall, cart or kopitiam table.
  let food = null, fd = LUNCH_REACH + 1;
  for (const h of game.npcs) {
    if (!isHawker(h)) continue;
    const d = chebyshev(post.x, post.y, h.spawnX ?? h.x, h.spawnY ?? h.y);
    if (d < fd) { fd = d; food = { x: h.spawnX ?? h.x, y: h.spawnY ?? h.y }; }
  }
  for (const o of game.world.objectsIn?.(post.x - LUNCH_REACH, post.y - LUNCH_REACH, post.x + LUNCH_REACH, post.y + LUNCH_REACH) || []) {
    if (!isFood(o)) continue;
    const d = chebyshev(post.x, post.y, o.x, o.y);
    if (d < fd) { fd = d; food = { x: o.x, y: o.y }; }
  }
  if (!food) return null;
  // Free tiles around it that the villager can walk to from home.
  const zone = game.world.zoneAt?.(post.x, post.y)?.name;
  const spots = [];
  for (let dy = -LUNCH_AROUND; dy <= LUNCH_AROUND; dy++) for (let dx = -LUNCH_AROUND; dx <= LUNCH_AROUND; dx++) {
    const x = food.x + dx, y = food.y + dy;
    if ((!dx && !dy) || !open(game, x, y) || (zone && game.world.zoneAt?.(x, y)?.name !== zone)) continue;
    spots.push({ x, y });
  }
  // One reachable tile is enough to prove the rest of the patch is (it's all within a step or two).
  const seed = idHash(n.npcId + post.x + ',' + post.y);
  for (let k = 0; k < spots.length; k++) {
    const s = spots[(seed + k) % spots.length];
    const p = findPath(game.pathCfg(), post, s, { maxNodes: 1200 });
    if (p.length && p.length <= LUNCH_REACH * 2 + 4) { r.lunch = spots; break; }
  }
  return r.lunch;
}

/** Is it lunch for this villager: the lunch hours, in a pottering slot of their routine? */
export function lunchTime(n, hour) {
  return n.life?.kind === 'villager' && townPhase(hour) === 'lunch' && slotAt('villager', hour) === 'wander';
}

function stepLunch(game, hour) {
  const L = game._life, p = game.player;
  if (!L) return;
  for (const n of L.list) {
    if (n.life?.kind !== 'villager' || !n.alive) continue;
    if (Math.abs(n.x - p.x) > UPDATE_BOX || Math.abs(n.y - p.y) > UPDATE_BOX || L.held.has(n)) continue;
    const r = personOf(n);
    const spots = lunchTime(n, hour) ? lunchSpots(game, n) : null;
    if (!spots) {
      if (r.lunching) {
        // Lunch is over: stroll back home, then potter about as usual.
        r.lunching = false;
        const post = n.life.post;
        if (!n.isMoving && chebyshev(n.x, n.y, post.x, post.y) > (n.life.baseWander || 3)) {
          const path = findPath(game.pathCfg(), n.stepTile(), post, { maxNodes: 1500 });
          if (path.length) n.setPath(path);
        }
      }
      continue;
    }
    r.lunching = true;
    if (n.isMoving) continue;
    if (r.lunchCd > 0) { r.lunchCd--; continue; }
    // Another tile by the food: a seeded pick, so the game's own rolls are left alone.
    const k = hash01(game.tickCount * 31 + idHash(n.npcId) + n.x * 7 + n.y);
    const to = spots[Math.floor(k * spots.length)];
    r.lunchCd = 1 + Math.floor(hash01(game.tickCount + n.x * 13) * 3);   // 3-9s between moves
    if (to.x === n.x && to.y === n.y) continue;
    const path = findPath(game.pathCfg(), n.stepTile(), to, { maxNodes: 1500 });
    if (path.length) n.setPath(path); else r.lunchCd = 6;
  }
}

/** Hold off npclife's pottering while a villager is at lunch (they mill about the food instead). */
function holdLunchers(game) {
  const L = game._life;
  if (!L) return;
  for (const n of L.list) if (people.get(n)?.lunching) n.wander = 0;
}

// ---------------- Reactions ----------------
// Who notices you: townsfolk who aren't busy with something of their own.
const notices = (n) => n.alive && !n.attackable && !n.ally && !n.worldEvent && !n.temporary && !n.def.moral && n.def.role !== 'mark' && (n.def.role || n.life);

function face(n, x, y) {
  const dx = Math.sign(x - n.x), dy = Math.sign(y - n.y);
  if (!dx && !dy) return;
  if (n.facing && n.facing.dx === dx && n.facing.dy === dy) return;
  n.facing = { dx, dy };
  n.noteFacing?.();
}

// Busy with their own day: asleep at home, or deep in a chat with a neighbour.
function busy(game, n, hour) {
  if (n._holdUntil > game.tickCount) return true;   // already turned to you (npclife holds them)
  const life = n.life;
  if (!life) return false;
  const at = slotAt(life.kind, hour);
  if (at === 'chat' && life.pair) return true;
  return at === 'home' && (hour >= 22 || hour < 5) && n.x === (life.spots?.home?.x ?? NaN) && n.y === life.spots.home.y;
}

function stepReactions(game, T, hour) {
  const p = game.player, t = game.tickCount;
  if (t - T.nearAt >= NEAR_EVERY) {
    T.nearAt = t;
    T.near.length = 0;
    for (const n of game.nearbyNpcs()) if (notices(n) && chebyshev(n.x, n.y, p.x, p.y) <= NEAR_RANGE) T.near.push(n);
  }
  if (!T.near.length) return;
  const tier = alignmentTier(game.alignment?.() || 0).id;
  const friendly = tier !== 'wicked' && tier !== 'villain';
  for (const n of T.near) {
    const r = personOf(n);
    // A wave no frame ever drew (they were just off screen) is forgotten, not played late.
    if (t - r.waveAt > 5 && waves.get(n)?.t0 === null) waves.delete(n);
    const near = n.alive && chebyshev(n.x, n.y, p.x, p.y) <= REACT_RANGE;
    const arrived = near && !r.near;
    r.near = near;
    if (!near || n.isMoving || busy(game, n, hour)) continue;
    face(n, p.x, p.y);
    // A wave as you come up to them, now and then.
    if (!arrived || !friendly || t - r.waveAt < WAVE_GAP || t - T.lastWave < WAVE_GLOBAL) continue;
    if (hash01(t * 17 + idHash(n.npcId) + n.x) >= 0.5) continue;
    r.waveAt = t; T.lastWave = t;
    waves.set(n, { t0: null });
  }
}

/**
 * How far into a wave this person is at the render clock `timeMs`: [0, 1),
 * or -1 for none. The first frame to ask starts the clock, so a wave plays
 * whole however the ticks and frames fall.
 */
export function waveK(n, timeMs) {
  const w = waves.get(n);
  if (!w) return -1;
  if (w.t0 === null) w.t0 = timeMs;
  const k = (timeMs - w.t0) / WAVE_MS;
  if (k >= 1 || k < 0) { waves.delete(n); return -1; }
  return k;
}
/** Is this person waving (or about to)? For the tests. */
export const isWaving = (n) => waves.has(n);

// ---------------- Remarks ----------------
/** A festival module can add its own passing lines: fn(game) -> [string] or null. */
export function setFestivalLines(fn) { festivalLines = typeof fn === 'function' ? fn : null; }

/**
 * What the town might say right now, for memory.js's passing remarks:
 * [{ kind, line, extra }] with the line still holding its {fields}. Kinds
 * 'feat' and 'festival' are news (memory.js says news more often).
 */
export function townLines(game) {
  const out = [];
  const add = (kind, lines, extra) => { for (const line of lines) out.push({ kind, line, extra }); };
  const hour = game.gameHour?.() ?? 12;
  const phase = townPhase(hour);
  if (PHASE_LINES[phase]) add('moment', PHASE_LINES[phase]);
  const zone = game.world?.zoneAt?.(game.player?.x, game.player?.y);
  if (!zone?.instance) {
    const w = weatherAt(game.playMs || 0);
    if (w.storm > 0.5) add('moment', STORM_LINES);
    else if (w.rain > 0.6) add('moment', HEAVY_RAIN_LINES);
  }
  const T = towns.get(game);
  const f = T?.feat;
  if (f && (game.playMs || 0) - f.at <= FEAT_MS) {
    const big = f.level % 10 === 0 || f.level >= 50;
    add('feat', big ? BIG_FEAT_LINES : FEAT_LINES, { skill: SKILL_BY_ID[f.skill]?.name || f.skill, level: f.level });
  }
  const wid = game.equipment?.get?.('weapon');
  const weapon = wid && getItem(wid);
  if (weapon?.name) add('gear', GEAR_LINES, { weapon: weapon.name });
  if (festivalLines) {
    let extra = null;
    try { extra = festivalLines(game); } catch { extra = null; }
    if (Array.isArray(extra)) add('festival', extra.filter((l) => typeof l === 'string'));
  }
  return out;
}

// ---------------- The tick ----------------
/** Once a game tick (from npclife's tickLife, after the routines have had their say). */
export function tickTown(game) {
  const T = townOf(game);
  const p = game.player;
  if (!p) return;
  const hour = game.gameHour();
  if (game.tickCount % LUNCH_EVERY === 0) stepLunch(game, hour);
  holdLunchers(game);
  if (p.alive && game.tickCount % REACT_EVERY === 0) stepReactions(game, T, hour);
}

/** For the tests: forget everything about a game. */
export function resetTown(game) { towns.delete(game); }
