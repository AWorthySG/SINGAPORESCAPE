// Creature life: wild monsters that behave like animals, not training dummies.
//
//   - Day and night habits. Daytime creatures (birds, most beasts, monkeys,
//     dogs, lizards...) doze off after dark: they stand still
//     and don't come for you unless you hit them or walk right up to them.
//     Night creatures (bats, ghosts, the undead, wisps, owls, moths, civets...)
//     wander about more once it is dark.
//   - Prey animals (chickens, hares, deer, otters...) bolt a couple of tiles
//     when nearly beaten, then turn back to fight. Once a fight, ~2 seconds
//     and at most 3 tiles, so auto battle and chasing players never lose them.
//   - Pack animals (dogs, macaques, hornets, ants, boars) answer a call: hit
//     one and up to two of its kin close by join in, but only aggressive kin
//     the player is strong enough to take on (never a tame or town creature).
//   - Idle life: standing about out of a fight, now and then one sniffs,
//     grazes, sits, scratches or looks about, and lizards bask in the sun.
//     Purely a pose for the renderer (lifePose); it changes nothing in play.
//
// NPC.tick calls creatureTick before its combat AI. Everything this module
// keeps on a creature lives in a WeakMap, so the NPC objects keep the one
// fixed shape the crowd loops rely on (see tests/crowdlogic.test.mjs). Its
// rolls are its own hash of the creature, the tick and a salt, never
// Math.random, so the seeded tests' combat rolls are untouched; and by day
// nothing here touches movement or combat until a fight is under way.
import { findPath } from '../engine/pathfinding.js';
import { chebyshev } from '../core/utils.js';
import { AGGRO_FORGET_TILES, TICK_MS } from '../config.js';

export const FLEE_AT = 0.15;         // prey bolts below this share of its life...
export const FLEE_TILES = 3;         // ...at most this many tiles away...
export const FLEE_TICKS = 4;         // ...for at most this many ticks (~2.4s), then turns back
export const PACK_RADIUS = 5;        // kin this close to the one you hit may join in
export const PACK_MAX = 2;           // and never more than this many of them
const PACK_HURT = 0.4;               // nobody joins a fight while you're below this share of your life
const SLEEPY_SHARE = 0.85;           // most day creatures sleep at night; a few keep watch
const WAKE_HOLD = 50;                // woken by someone walking up: stays up ~30s

// Body types (def.sprite) and species (def.family) by habit.
const DAY_SPRITES = new Set(['fowl', 'rodent', 'primate', 'reptile', 'beast', 'hound', 'turtle']);
const DAY_FAMILIES = new Set(['common_birdwing', 'paddy_locust', 'praying_mantis', 'orchid_mantis']);
const NIGHT_SPRITES = new Set(['bat', 'ghost', 'undead', 'wisp']);
const NIGHT_FAMILIES = new Set(['spotted_wood_owl', 'slow_loris', 'civet', 'binturong', 'clouded_leopard', 'black_panther',
  'atlas_moth', 'lantern_moth', 'rat', 'field_rat', 'dock_rat', 'mosquito', 'kopitiam_cockroach', 'bajang', 'pelesit']);
// Prey: small or timid creatures that run when nearly beaten.
const PREY_FAMILIES = new Set(['chicken', 'red_junglefowl', 'rock_pigeon', 'javan_myna', 'sentosa_peafowl', 'great_argus', 'asian_koel',
  'rat', 'field_rat', 'dock_rat', 'plantain_squirrel', 'jade_hare', 'kancil', 'sambar_deer', 'pangolin', 'smooth_otter', 'river_otter',
  'malayan_tapir', 'dairy_goat', 'coney_island_cow', 'malayan_porcupine', 'civet', 'mudskipper', 'fiddler_crab', 'hermit_crab']);
// Packs: creatures that come to the aid of their own kind.
const PACK_FAMILIES = new Set(['stray_dog', 'wild_dog', 'macaque', 'banded_leaf_monkey', 'wild_hornet', 'weaver_ant', 'wild_boar', 'verge_boar']);
// Idle habits by body type (the first is the usual one).
const IDLE_ACTS = {
  fowl: ['peck', 'look', 'peck'], rodent: ['sniff', 'look', 'scratch'], primate: ['scratch', 'sit', 'look'],
  beast: ['sniff', 'graze', 'sit', 'look'], hound: ['sniff', 'sit', 'scratch', 'look'], reptile: ['look', 'sniff'],
  turtle: ['look'], crab: ['look'], scorpion: ['look'], spider: ['look'], greenman: ['scratch', 'look'],
  humanoid: ['look', 'scratch'], drake: ['sniff', 'look'], serpent: ['look'], slime: ['sit'], golem: ['look'],
};

// What one species does, worked out once per family and sprite. Looked up by
// family, then sprite: asked for every creature every tick, a joined string
// key made a new string each time.
const _traits = new Map();
function traitsOf(def) {
  const family = def.family || '';
  let bySprite = _traits.get(family);
  if (!bySprite) _traits.set(family, (bySprite = new Map()));
  let t = bySprite.get(def.sprite);
  if (!t) {
    const night = NIGHT_FAMILIES.has(def.family) || NIGHT_SPRITES.has(def.sprite);
    const day = !night && (DAY_SPRITES.has(def.sprite) || DAY_FAMILIES.has(def.family));
    t = { day, night, prey: PREY_FAMILIES.has(def.family), pack: PACK_FAMILIES.has(def.family),
      idle: IDLE_ACTS[def.sprite] || null, basks: def.sprite === 'reptile' || def.sprite === 'turtle' };
    bySprite.set(def.sprite, t);
  }
  return t;
}
export const creatureTraits = (def) => traitsOf(def);

// Its own dice: a hash of where the creature lives, the tick and a salt (0..1).
function roll(n, tick, salt) {
  let h = Math.imul((n.spawnX | 0) + 374761393, 668265263) ^ Math.imul((n.spawnY | 0) + 1442695041, 2246822519);
  h = Math.imul(h ^ (tick | 0), 3266489917) ^ Math.imul(salt + 97, 2654435761);
  h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; h = Math.imul(h, 3266489917); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// Per-creature state, kept off the NPC (see the header).
const LIFE = new WeakMap();
function stateOf(n) {
  let s = LIFE.get(n);
  if (!s) {
    s = { asleep: false, sleepHp: 0, wakeUntil: 0, fled: false, fleeUntil: 0, packCalled: false,
      act: null, actFrom: 0, actUntil: 0, actN: 0, nextIdle: 0, seenN: -1, seenMs: 0, sleepy: roll(n, 0, 11) < SLEEPY_SHARE };
    LIFE.set(n, s);
  }
  return s;
}
/** The creature's life state (tests and the renderer read it; nothing else). */
export const creatureState = (n) => LIFE.get(n) || null;
export const isAsleep = (n) => !!LIFE.get(n)?.asleep;

// isNight once a tick, not once per creature.
const _night = new WeakMap();
function nightNow(game) {
  const tick = game.tickCount | 0;
  let c = _night.get(game);
  if (!c) { c = { tick: -1, night: false }; _night.set(game, c); }
  if (c.tick !== tick) { c.tick = tick; c.night = !!game.isNight?.(); }
  return c.night;
}

/** Sleep can start or end off screen. Keep those transitions on their usual ticks. */
export function creatureRestDue(game, n) {
  const state = LIFE.get(n);
  if (state?.asleep) return !nightNow(game);
  return state?.sleepy !== false && nightNow(game) && traitsOf(n.def).day;
}

/** Called by NPC.tick for a living monster before its combat AI. True when
 *  this tick is spoken for (asleep, or running off), so the combat AI sits
 *  it out. */
export function creatureTick(game, n) {
  const p = game.player, d = n.def;
  if (!p || d.boss || n.temporary || n.ally || n.wave || n.worldEvent || n.mech || d.fixed || d.noDice) return false;
  const t = traitsOf(d), s = stateOf(n), tick = game.tickCount | 0;
  const night = nightNow(game);

  // A fight over (it lost you, or came back from the dead): its once-a-fight
  // moves are ready again.
  if (!n.target) { s.fled = false; s.packCalled = false; s.fleeUntil = 0; }

  // ---- Asleep ----
  if (s.asleep) {
    const near = p.alive && chebyshev(n.x, n.y, p.x, p.y) <= 1;
    if (n.target || n.hp < s.sleepHp || !night || near) {
      s.asleep = false;
      if (s.act === 'sleep') s.act = null;
      if (near && !n.target) s.wakeUntil = tick + WAKE_HOLD;   // startled awake: it stays up a while
    } else {
      return true;   // stands still and leaves you be
    }
  }

  // ---- In a fight ----
  if (n.target) {
    s.act = null;
    if (s.fleeUntil) {
      if (tick < s.fleeUntil && n.alive) return true;   // still running: no blows while it bolts
      s.fleeUntil = 0;
      n.lastTargetTile = null; n.repathCooldown = 0;       // turn back and come at you again
      return false;
    }
    if (t.prey && !s.fled && !n.champion && n.hp > 0 && n.hp < n.maxHp * FLEE_AT && n.target === p && startFlee(game, n, s, tick)) return true;
    if (t.pack && !s.packCalled && n.target === p && n.hp < n.maxHp) { s.packCalled = true; callKin(game, n); }
    return false;
  }

  // ---- Out of a fight ----
  if (night && t.day && s.sleepy && tick >= s.wakeUntil && !n.isMoving && n.combatLatch <= 0 && roll(n, tick, 5) < 0.15) {
    s.asleep = true; s.sleepHp = n.hp; s.act = 'sleep'; s.actN++; s.actFrom = tick; s.actUntil = Infinity;
    return true;
  }
  // Night creatures are about more after dark: their next stroll comes sooner.
  if (night && t.night && n.wanderCooldown > 1) n.wanderCooldown--;
  if (t.idle || t.basks) idleTick(game, n, s, t, tick, night);
  return false;
}

// Bolt up to FLEE_TILES tiles straight away from the player (or a little to
// either side), staying inside its leash so it is always reachable.
const FLEE_DIRS = [0, 1, -1, 2, -2];
const ROT = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
function startFlee(game, n, s, tick) {
  s.fled = true;   // one try a fight, whether or not there is room to run
  const p = game.player;
  const ax = Math.sign(n.x - p.x), ay = Math.sign(n.y - p.y);
  const base = ROT.findIndex(([x, y]) => x === (ax || 1) && y === ay);
  const leash = (n.wander || 0) + AGGRO_FORGET_TILES - 2;
  const cfg = n.movementCfg?.(game) ?? game.pathCfg?.();
  if (!cfg || base < 0) return false;
  for (const off of FLEE_DIRS) {
    const [dx, dy] = ROT[(base + off + 8) % 8];
    for (let k = FLEE_TILES; k >= 2; k--) {
      const tx = n.x + dx * k, ty = n.y + dy * k;
      if (game.world.isBlocked(tx, ty) || chebyshev(tx, ty, n.spawnX, n.spawnY) > leash) continue;
      const path = findPath(cfg, n.stepTile(), { x: tx, y: ty }, { maxNodes: 60 });
      if (!path.length || path.length > FLEE_TILES + 1) continue;
      n.setPath(path);
      n.attackCooldown = Math.max(n.attackCooldown, 1);
      n.windup = 0; n.telegraph = 0;   // a heavy blow it was charging is dropped as it runs
      s.fleeUntil = tick + FLEE_TICKS;
      return true;
    }
  }
  return false;
}

// Up to PACK_MAX of its aggressive kin close by come to help, if you're a fair
// match for them and not already badly hurt.
function callKin(game, n) {
  const p = game.player;
  if (!p.alive || !game.nearbyNpcs || (game.maxHp && p.hp < game.maxHp() * PACK_HURT)) return 0;
  const fl = game.fightLevel ? game.fightLevel() : game.skills?.combatLevel?.() ?? 1;
  let joined = 0;
  for (const o of game.nearbyNpcs()) {
    if (joined >= PACK_MAX) break;
    if (o === n || !o.alive || o.target || o.def.family !== n.def.family || !o.def.aggressive || !o.def.attackable) continue;
    if (o.def.boss || o.champion || o.temporary || o.ally || o.wave || o.worldEvent || o.mech) continue;
    if (chebyshev(o.x, o.y, n.x, n.y) > PACK_RADIUS) continue;
    const lv = o.def.level || 1;
    if (fl < lv || (!o.def.ignoreLevelGate && fl > lv * 2 + 1)) continue;   // too strong for you, or you for it
    const os = stateOf(o);
    if (os.asleep) continue;   // sleeping kin sleep on
    os.packCalled = true;      // a joiner doesn't call more kin in turn
    o.target = p;
    o.chatText = '!'; o.chatTimer = 2;
    joined++;
  }
  return joined;
}

// Now and then, standing about, a small action of its own (a pose only).
function idleTick(game, n, s, t, tick, night) {
  if (s.act && tick >= s.actUntil) s.act = null;
  if (n.isMoving) { s.act = null; return; }
  if (s.act || tick < s.nextIdle) return;
  const p = game.player;
  if (Math.abs(n.x - p.x) > 20 || Math.abs(n.y - p.y) > 14) { s.nextIdle = tick + 6; return; }   // nobody to see it
  const r = roll(n, tick, 7);
  let act, dur;
  if (t.basks && !night && r < 0.5) { act = 'bask'; dur = 8 + Math.floor(r * 12); }
  else if (t.idle) { act = t.idle[Math.floor(roll(n, tick, 9) * t.idle.length)]; dur = act === 'sit' ? 5 + Math.floor(r * 5) : 2 + Math.floor(r * 3); }
  else { s.nextIdle = tick + 10; return; }
  s.act = act; s.actN++; s.actFrom = tick; s.actUntil = tick + dur;
  s.nextIdle = s.actUntil + 6 + Math.floor(roll(n, tick, 13) * 14);
}

// ---------------- The pose (for the renderer) ----------------
const _pose = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 };
/** How a creature's idle action or sleep bends its sticker at time `t` (ms),
 *  as offsets in its own facing (+dx and +rot lean toward where it faces); null
 *  when it is doing nothing. Reuses one object: read it before the next call. */
export function lifePose(n, t) {
  const s = n && LIFE.get(n);
  if (!s || !s.act || n.target || n.moving) return null;
  if (s.seenN !== s.actN) { s.seenN = s.actN; s.seenMs = t; }
  const age = t - s.seenMs;
  const len = s.actUntil === Infinity ? Infinity : (s.actUntil - s.actFrom) * TICK_MS;
  const k = Math.max(0, Math.min(1, age / 260, (len - age) / 300));
  if (k <= 0) return null;
  const o = _pose;
  o.dx = 0; o.dy = 0; o.rot = 0; o.sx = 1; o.sy = 1;
  switch (s.act) {
    case 'sleep': { const br = Math.sin(t * 0.0016) * 0.025; o.sy = 1 - 0.12 * k + br * k; o.sx = 1 + 0.07 * k - br * 0.5 * k; o.dy = 1.2 * k; o.rot = 0.05 * k; break; }
    case 'bask': o.sy = 1 - 0.13 * k; o.sx = 1 + 0.08 * k; o.dy = 0.6 * k; break;
    case 'peck': o.rot = 0.2 * k; o.dx = 1.5 * k; o.dy = Math.abs(Math.sin(age * 0.014)) * 1.6 * k; break;
    case 'graze': o.rot = 0.14 * k; o.dx = 1.2 * k; o.dy = (1 + Math.sin(age * 0.006) * 0.5) * k; break;
    case 'sniff': o.rot = 0.08 * k; o.dx = 1 * k; o.sy = 1 + Math.sin(age * 0.05) * 0.018 * k; break;
    case 'sit': o.sy = 1 - 0.1 * k; o.sx = 1 + 0.045 * k; o.rot = -0.04 * k; break;
    case 'scratch': o.rot = Math.sin(age * 0.045) * 0.06 * k; o.dx = Math.sin(age * 0.07) * 0.7 * k; break;
    case 'look': o.rot = -0.07 * k + Math.sin(age * 0.005) * 0.04 * k; o.sy = 1 + 0.03 * k; break;
    default: return null;
  }
  return o;
}
