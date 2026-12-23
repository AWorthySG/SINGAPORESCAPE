// The computer fighter uses the same controls as a player: two sticks and
// single button taps. It drives offline practice, fills the other seats in
// 2v2 and free-for-all practice, and is the brain behind Auto in a live
// match (see liveAuto.js). Reactions and held directions live in a "pad",
// one per fighter, kept outside the match state.
//
// Difficulty:
//   easy   thinks every 0.3-0.42s, aims loosely, rarely guards, often skips
//          a skill it could use and fires even with a wall in the way.
//   normal the original practice opponent: quick reactions, exact aim at
//          where the rival is now, heals at a pickup when low.
//   hard   thinks every 0.08-0.12s, leads moving targets with shots, holds
//          fire without line of sight and walks round cover to regain it,
//          retreats to food or cover when losing, builds charge then spends
//          it (two-step combos), grabs shields and SP, and contests the
//          hawker centre when nobody is in reach.
// All randomness comes from a seeded generator per pad, so a match played
// with the same seeds and inputs is repeatable.
import { MAX_CHARGE, MAX_HP, PROFILES, moveKeysFor } from './rules.js';
import { canLiveCast, liveAim, liveFocus, livePower, liveRange, liveRingAt, liveTiming, reachFor, LIVE_SP, SP_REGEN } from './liveCombat.js';
import { coverSpot, getLiveMap, lineOfSight, navigate } from './liveMap.js';
import { idleInput as idle } from './liveInput.js';

export const BOT_LEVELS = {
  easy: { think: [300, 420], guardHeavy: 0.2, guardLight: 0.05, dodgeShot: 0.15, noise: 9, aimError: 0.3,
    skillChance: 0.5, lead: false, holdFire: false, healAt: 0, grab: 0, objective: false, cover: false, combo: false },
  normal: { think: [120, 185], guardHeavy: 0.72, guardLight: 0.28, dodgeShot: 0.55, noise: 2, aimError: 0,
    skillChance: 1, lead: false, holdFire: true, healAt: 35, grab: 0, objective: true, cover: false, combo: false },
  hard: { think: [80, 120], guardHeavy: 0.92, guardLight: 0.5, dodgeShot: 0.8, noise: 0.6, aimError: 0,
    skillChance: 1, lead: true, holdFire: true, healAt: 55, grab: 320, objective: true, cover: true, combo: true },
};
export const BOT_DIFFICULTIES = Object.keys(BOT_LEVELS);

// mulberry32: small, fast and identical on every engine.
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createBotPad(seat, seed = seat * 7919 + 17) {
  return { next: 0, reverseAt: 0, side: seat % 2 ? 1 : -1, held: idle(), random: seededRandom(seed),
    seen: null, aim: null, track: null, unstick: 0 };
}

const pads = new WeakMap();

function direction(x, y) {
  const d = Math.hypot(x, y) || 1;
  return { x: x / d, y: y / d };
}

function footwork(x, y, toward, facing) {
  if (!x && !y) return 0;
  return facing * (x * toward.x + y * toward.y) > 0 ? -1 : 1;
}

// Turn along a wall instead of retreating into it. Prefer the side with
// space for a sidestep, but keep a direction long enough to be readable.
function steer(me, toward, forward, side, map) {
  const { x, y } = toward, w = map.width, h = map.height;
  let dx = x * forward - y * side, dy = y * forward + x * side;
  if (me.x + dx * 90 < 25 || me.x + dx * 90 > w - 25) {
    dx = Math.sign(w / 2 - me.x) * 0.25;
    dy = Math.sign(dy || h / 2 - me.y || 1);
  }
  if (me.y + dy * 90 < 25 || me.y + dy * 90 > h - 25) {
    dy = Math.sign(h / 2 - me.y) * 0.25;
    dx = Math.sign(dx || w / 2 - me.x || 1);
  }
  return direction(dx, dy);
}

function movement(me, foe, distance, reach, side, map) {
  const toward = direction(foe.x - me.x, foe.y - me.y);
  const far = reach > 295;
  if (distance > reach * 0.81) return toward;
  if (far && distance < reach * 0.57) return steer(me, toward, -1, side * 0.42, map);
  if (me.cls === 'delivery_rider' || me.cls === 'dancer') {
    const away = me.mark === 'Inbound' || me.mark === 'Retreat';
    return steer(me, toward, away && distance < reach * 0.62 ? -0.5 : 0.5, side, map);
  }
  if (far && me.cls !== 'sniper' && me.cls !== 'ranger') return steer(me, toward, 0, side, map);
  return { x: 0, y: 0 };
}

// Only react to visible wind-ups and incoming shots from any rival.
// For a shot, estimate the closest approach over the next quarter second.
function incoming(state, me, now) {
  for (const foe of state.fighters) {
    const cast = foe.cast;
    if (foe.team === me.team || !(foe.hp > 0) || !cast?.attack || cast.projectile) continue;
    const distance = Math.hypot(me.x - foe.x, me.y - foe.y);
    if (now >= cast.start + 130 && now <= cast.hit && cast.hit - now < 300 && distance <= cast.reach + 24
      && (me.x - foe.x) * cast.ax + (me.y - foe.y) * cast.ay >= distance * Math.cos(cast.arc / 2)) {
      return { ...cast, id: 'c' + foe.seat + ':' + cast.start };
    }
  }
  for (const p of state.projectiles) {
    const shooter = state.fighters[p.seat];
    if (!shooter || shooter.team === me.team || now < p.start + 125 || now >= p.end) continue;
    const x = p.x - me.x, y = p.y - me.y;
    const vx = p.vx - me.vx, vy = p.vy - me.vy;
    const t = -(x * vx + y * vy) / (vx * vx + vy * vy || 1);
    if (t > 0 && t < 0.26 && Math.hypot(x + vx * t, y + vy * t) < p.radius) return p;
  }
  return null;
}

// The optional player pilot uses the room's damage scale. Keep the
// practice difficulty presets, seeded decisions and manual inputs separate.
function autoScore(rules, me, foe, key, effect, timing, now, inReach, threat, reserve) {
  const tenth = n => Math.round(n * 10) / 10;
  const power = rules.tuned ? livePower(me.cls) : 1;
  const scale = rules.damage * power;
  const { windup, recovery, cost } = timing;
  const at = now + windup;
  const guard = foe.guardUntil > at;
  const hit = inReach && effect.hit ? Math.round(effect.hit) + (foe.exposeUntil > at ? foe.expose : 0) : 0;
  const block = foe.blockUntil > at ? foe.block : 0;
  const blocked = Math.max(0, Math.min(hit, block) - (effect.pierce || 0));
  const damage = tenth((hit - blocked) * scale);
  const recoil = tenth((effect.recoil || 0) * rules.damage);
  const health = f => f.hp + (f.armourUntil > at ? f.armour : 0);
  if (recoil >= health(me)) return 0;
  // Finish with the quickest, cheapest lethal option. A pickup shield
  // absorbs scaled damage, while a guard blocks raw damage before scaling.
  if (damage >= health(foe)) return 1000 - windup / 10 - cost - recovery / 100;
  const heal = Math.min(MAX_HP - me.hp, tenth((effect.heal || 0) * rules.heal * power));
  const setup = Math.min(effect.gain || 0, MAX_CHARGE - me.charge) * 2
    + (effect.mark && effect.mark !== me.mark ? 2 : 0);
  const status = damage && !guard ? (effect.burn || 0) + (effect.expose || 0) * .7 + (effect.root ? 3 : 0) : 0;
  if (!damage && !threat && !heal && !setup) return 0;
  const utility = (effect.block || 0) * (threat ? 1 : .12) + setup + status;
  // Compare in kit units per second so scoring also works in the original court.
  const value = (damage + heal - recoil) / scale + utility;
  const delaysBurst = key !== 'B' && cost && me.sp - cost < reserve && !threat && !heal;
  return value * 1000 / (windup + recovery) - cost * (delaysBurst ? .7 : .08);
}

// Evaluate the class's real moves against observable movement, marks and
// defences. A technique can be worth using for its setup, healing or block.
function chooseSkill(me, foe, distance, now, motion, threat, secondsLeft, level, random, skip, rules) {
  const kit = PROFILES[me.cls];
  const toward = direction(foe.x - me.x, foe.y - me.y);
  const visible = ({ hp, mark, charge, last, lastStep, burn, expose, rootUntil }) =>
    ({ hp, mark, charge, last, lastStep, burn, expose, root: rootUntil > now });
  const context = {
    me: visible(me), foe: visible(foe), range: liveRange(distance),
    step: me.rootUntil > now ? 0 : footwork(motion.x, motion.y, toward, 1),
    theirStep: footwork(foe.vx, foe.vy, toward, -1),
    reply: foe.guardUntil > now ? 'G' : foe.cast?.key,
    round: secondsLeft, // The karaoke host keeps time with the visible countdown.
  };
  const wait = me.cd.B - now;
  const reserve = rules && !kit.B.passive && !skip?.has('B') && wait > 0 && wait <= 2000 && wait < secondsLeft * 1000
    ? LIVE_SP.B - SP_REGEN * wait / 1000 : 0;
  let best = null, high = 0;
  for (const key of moveKeysFor(me.cls)) {
    if (key === 'G' || skip?.has(key) || !canLiveCast(me, key, now)) continue;
    const play = kit[key].play;
    const ctx = { ...context, move: key };
    const action = typeof play === 'function' ? play(ctx) : play;
    const effect = kit.B.passive ? kit.B.passive(ctx, action) : action;
    const { hit = 0, recoil = 0, heal = 0, gain = 0, block = 0, pierce = 0, spend = 0 } = effect;
    const inReach = distance <= reachFor(me.cls, key);
    if (!inReach && hit && (key === 'Z' || (!block && !heal))) continue;
    const timing = liveTiming(me.cls, key);
    if (rules) {
      const score = autoScore(rules, me, foe, key, effect, timing, now, inReach, threat, reserve);
      if (score > high) { best = key; high = score; }
      continue;
    }
    if (recoil >= me.hp) continue;
    const defended = foe.guardUntil > now + timing.windup || foe.blockUntil > now + timing.windup;
    const damage = inReach ? Math.max(0, hit - (defended ? Math.max(0, foe.block - pierce) : 0)) : 0;
    const setup = Math.min(gain, MAX_CHARGE - me.charge) * 1.7 + (effect.mark && effect.mark !== me.mark ? 2 : 0);
    const status = damage && !defended ? (effect.burn || 0) + (effect.expose || 0) * 0.7 + (effect.root ? 3 : 0) : 0;
    // Two-step plan: build the class resource first, then cash it in.
    const combo = !level.combo ? 0 : spend ? (me.charge >= 3 ? 6 : -4) : gain && me.charge < 3 ? 2 : 0;
    const score = damage + status + setup + combo - recoil + Math.min(heal, MAX_HP - me.hp)
      + block * (threat ? 1 : 0.12) + (damage >= foe.hp ? 25 : 0)
      - timing.cost * (me.sp < 45 ? 0.15 : 0.05) + random() * level.noise;
    if (score > high && (damage || threat || (heal && me.hp < MAX_HP) || setup >= 4)) {
      best = key;
      high = score;
    }
  }
  return best;
}

// Where a shot must go to meet a rival who keeps walking the same way.
export function lead(state, seat, foe, key) {
  const me = state.fighters[seat];
  const shape = liveAim(state, seat, key);
  if (!shape.projectile || !shape.speed) return { x: foe.x, y: foe.y };
  const windup = liveTiming(me.cls, key).windup / 1000;
  const px = foe.x + foe.vx * windup - me.x, py = foe.y + foe.vy * windup - me.y;
  const a = foe.vx * foe.vx + foe.vy * foe.vy - shape.speed * shape.speed;
  const b = 2 * (px * foe.vx + py * foe.vy), c = px * px + py * py;
  const disc = b * b - 4 * a * c;
  let t = 0;
  if (disc >= 0 && Math.abs(a) > 1e-6) {
    const roots = [(-b - Math.sqrt(disc)) / (2 * a), (-b + Math.sqrt(disc)) / (2 * a)].filter(r => r > 0);
    t = roots.length ? Math.min(...roots) : 0;
  }
  return { x: me.x + px + foe.vx * t, y: me.y + py + foe.vy * t };
}

// Somewhere more important than the rival: the safe ring, a pickup, cover
// or the hawker centre. Null means fight where you stand.
function goal(state, me, foe, distance, reach, seen, level, map, now) {
  const ring = liveRingAt(state, now + 4000);
  if (ring && Math.hypot(me.x - ring.x, me.y - ring.y) > ring.r - 70) return ring;
  const ready = kind => state.pickups?.filter(p => p.kind === kind && p.readyAt <= now + 1500) || [];
  const closest = (list, range) => {
    let best = null, d = range;
    for (const p of list) {
      const e = Math.hypot(p.x - me.x, p.y - me.y);
      if (e < d) { d = e; best = p; }
    }
    return best;
  };
  if (me.hp < level.healAt) {
    const food = closest(ready('food'), level.cover ? 1100 : 650);
    if (food) return food;
  }
  if (level.grab) {
    const extra = closest([...ready('shield'), ...(me.sp < 55 ? ready('sp') : [])], level.grab);
    if (extra) return extra;
  }
  if (level.cover && seen && me.hp < 30 && foe.hp > me.hp + 15 && distance < 700) {
    const spot = coverSpot(map, me, foe);
    if (spot) return spot;
  }
  const contest = state.rules?.objective && level.objective
    && (state.mode !== '1v1' ? distance > reach * 1.6 || !seen : level.cover && distance > 900);
  if (contest) {
    const zone = map.objective;
    if (Math.hypot(me.x - zone.x, me.y - zone.y) > zone.r * 0.6) return zone;
  }
  return null;
}

export function practiceInput(state, seat, now, options = {}) {
  const me = state.fighters[seat];
  if (state.winner !== null || now < state.start + 180 || now >= state.end || !(me?.hp > 0)) return idle();
  const foe = liveFocus(state, seat);
  if (!foe) return idle();
  const level = BOT_LEVELS[options.difficulty] || BOT_LEVELS.normal;
  let pad = options.pad || pads.get(me);
  if (!pad) {
    pad = createBotPad(seat, options.seed ?? ((state.start ^ (seat * 7919)) >>> 0));
    pads.set(me, pad);
  }
  const random = pad.random;
  if (now < pad.next) return { ...pad.held };
  pad.next = now + level.think[0] + random() * (level.think[1] - level.think[0]);
  if (now >= pad.reverseAt) {
    pad.reverseAt = now + 800 + random() * 850;
    pad.side *= -1;
  }
  const map = getLiveMap(state.map);
  const distance = Math.hypot(foe.x - me.x, foe.y - me.y);
  const reach = reachFor(me.cls, 'Z');
  const seen = !map.solids.length || lineOfSight(map, me, foe);
  let motion = movement(me, foe, distance, reach, pad.side, map);
  const target = goal(state, me, foe, distance, reach, seen, level, map, now);
  if (target) motion = navigate(map, me, target);
  else if (!seen || (map.solids.length && (motion.x || motion.y) && distance > reach * 0.81)) motion = navigate(map, me, foe);
  // Walls can pin a fighter. If it barely moved while trying to, slide
  // sideways for a moment.
  if (map.solids.length) {
    if (!pad.track || now - pad.track.at >= 700) {
      const stuck = pad.track && (motion.x || motion.y) && Math.hypot(me.x - pad.track.x, me.y - pad.track.y) < 12;
      if (stuck) {
        pad.unstick = now + 600;
        pad.side *= -1;
      }
      pad.track = { x: me.x, y: me.y, at: now };
    }
    if (now < pad.unstick) motion = direction(motion.x - motion.y * pad.side * 1.4, motion.y + motion.x * pad.side * 1.4);
  }
  const cast = foe.cast, castId = cast && foe.seat + ':' + cast.start;
  if (cast?.projectile && castId !== pad.aim && now > cast.start + 160 && now < cast.hit && distance <= cast.reach) {
    pad.aim = castId;
    if (random() < level.dodgeShot) {
      pad.side *= -1;
      motion = steer(me, direction(foe.x - me.x, foe.y - me.y), 0.2, pad.side, map);
    }
  }
  const threat = incoming(state, me, now);
  let key = null;
  // options.skip: the slots a live player keeps Auto from pressing (liveAuto.js).
  const skip = options.skip || null;
  if (threat && threat.id !== pad.seen && !skip?.has('G') && canLiveCast(me, 'G', now) && me.guardUntil <= now) {
    pad.seen = threat.id;
    const heavy = threat.key === 'B' || threat.key === 'X';
    if ((heavy || !me.cast) && random() < (heavy ? level.guardHeavy : level.guardLight)) {
      key = 'G';
      motion = me.rootUntil > now || (!threat.vx && !threat.vy)
        ? { x: 0, y: 0 } : steer(me, direction(threat.vx, threat.vy), 0, pad.side, map);
    }
  }
  const clear = seen || !level.holdFire;
  if (!key && clear && !me.cast && me.guardUntil <= now && foe.dodgeUntil <= now && random() < level.skillChance) {
    key = chooseSkill(me, foe, distance, now, motion, threat, Math.ceil((state.end - now) / 1000), level, random, skip,
      options.auto ? state.rules : null);
  }
  // Aim at what the bot can see now: the rival, or where a shot will meet
  // them for a bot that leads. Both sticks persist between decisions, the
  // button never does.
  const point = level.lead ? lead(state, seat, foe, key && key !== 'G' ? key : 'Z') : foe;
  let aim = direction(point.x - me.x, point.y - me.y);
  if (level.aimError) {
    const angle = Math.atan2(aim.y, aim.x) + (random() * 2 - 1) * level.aimError;
    aim = { x: Math.cos(angle), y: Math.sin(angle) };
  }
  pad.held = { ...motion, ax: aim.x, ay: aim.y, key: null };
  return { ...pad.held, key };
}
