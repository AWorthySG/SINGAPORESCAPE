// Offline sparring uses the same controls as a player. Keep reactions and
// held directions outside the match, one per fighter, until that match ends.
import { MAX_CHARGE, MAX_HP, PROFILES, moveKeysFor } from './rules.js';
import { canLiveCast, liveRange, liveTiming, reachFor } from './liveCombat.js';
import { idleInput as idle } from './liveInput.js';

const controls = new WeakMap();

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
function steer(me, toward, forward, side) {
  const { x, y } = toward;
  let dx = x * forward - y * side, dy = y * forward + x * side;
  if (me.x + dx * 90 < 25 || me.x + dx * 90 > 975) {
    dx = Math.sign(500 - me.x) * 0.25;
    dy = Math.sign(dy || 200 - me.y || 1);
  }
  if (me.y + dy * 90 < 25 || me.y + dy * 90 > 375) {
    dy = Math.sign(200 - me.y) * 0.25;
    dx = Math.sign(dx || 500 - me.x || 1);
  }
  return direction(dx, dy);
}

function movement(me, foe, distance, reach, side) {
  const toward = direction(foe.x - me.x, foe.y - me.y);
  const far = reach > 295;
  if (distance > reach * 0.81) return toward;
  if (far && distance < reach * 0.57) return steer(me, toward, -1, side * 0.42);
  if (me.cls === 'delivery_rider' || me.cls === 'dancer') {
    const away = me.mark === 'Inbound' || me.mark === 'Retreat';
    return steer(me, toward, away && distance < reach * 0.62 ? -0.5 : 0.5, side);
  }
  if (far && me.cls !== 'sniper' && me.cls !== 'ranger') return steer(me, toward, 0, side);
  return { x: 0, y: 0 };
}

// Only react to visible wind-ups and incoming shots.
// For a shot, estimate the closest approach over the next quarter second.
function incoming(state, seat, me, foe, distance, now) {
  const cast = foe.cast;
  if (cast?.attack && !cast.projectile && now >= cast.start + 130 && now <= cast.hit
    && cast.hit - now < 300 && distance <= cast.reach + 24
    && (me.x - foe.x) * cast.ax + (me.y - foe.y) * cast.ay >= distance * Math.cos(cast.arc / 2)) return cast;
  for (const p of state.projectiles) {
    if (p.seat === seat || now < p.start + 125 || now >= p.end) continue;
    const x = p.x - me.x, y = p.y - me.y;
    const vx = p.vx - me.vx, vy = p.vy - me.vy;
    const t = -(x * vx + y * vy) / (vx * vx + vy * vy || 1);
    if (t > 0 && t < 0.26 && Math.hypot(x + vx * t, y + vy * t) < p.radius) return p;
  }
  return null;
}

// Evaluate the class's real moves against observable movement, marks and
// defences. A technique can be worth using for its setup, healing or block.
function chooseSkill(me, foe, distance, now, motion, threat, secondsLeft) {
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
  let best = null, high = 0;
  for (const key of moveKeysFor(me.cls)) {
    if (key === 'G' || !canLiveCast(me, key, now)) continue;
    const play = kit[key].play;
    const ctx = { ...context, move: key };
    const action = typeof play === 'function' ? play(ctx) : play;
    const effect = kit.B.passive ? kit.B.passive(ctx, action) : action;
    const { hit = 0, recoil = 0, heal = 0, gain = 0, block = 0, pierce = 0 } = effect;
    const inReach = distance <= reachFor(me.cls, key);
    if ((!inReach && hit && (key === 'Z' || (!block && !heal))) || recoil >= me.hp) continue;
    const timing = liveTiming(me.cls, key);
    const defended = foe.guardUntil > now + timing.windup || foe.blockUntil > now + timing.windup;
    const damage = inReach ? Math.max(0, hit - (defended ? Math.max(0, foe.block - pierce) : 0)) : 0;
    const setup = Math.min(gain, MAX_CHARGE - me.charge) * 1.7 + (effect.mark && effect.mark !== me.mark ? 2 : 0);
    const status = damage && !defended ? (effect.burn || 0) + (effect.expose || 0) * 0.7 + (effect.root ? 3 : 0) : 0;
    const score = damage + status + setup - recoil + Math.min(heal, MAX_HP - me.hp)
      + block * (threat ? 1 : 0.12) + (damage >= foe.hp ? 25 : 0)
      - timing.cost * (me.sp < 45 ? 0.15 : 0.05) + Math.random() * 2;
    if (score > high && (damage || threat || (heal && me.hp < MAX_HP) || setup >= 4)) {
      best = key;
      high = score;
    }
  }
  return best;
}

export function practiceInput(state, seat, now) {
  const me = state.fighters[seat], foe = state.fighters[1 - seat];
  if (state.winner !== null || now < state.start + 180 || now >= state.end || !me.hp || !foe.hp) return idle();
  let pad = controls.get(me);
  if (!pad) {
    pad = { next: 0, reverseAt: 0, side: seat ? 1 : -1, held: idle() };
    controls.set(me, pad);
  }
  if (now < pad.next) return { ...pad.held };
  pad.next = now + 120 + Math.random() * 65;
  if (now >= pad.reverseAt) {
    pad.reverseAt = now + 800 + Math.random() * 850;
    pad.side *= -1;
  }
  const distance = Math.hypot(foe.x - me.x, foe.y - me.y);
  const reach = reachFor(me.cls, 'Z');
  let motion = movement(me, foe, distance, reach, pad.side);
  const cast = foe.cast;
  if (cast?.projectile && cast !== pad.aim && now > cast.start + 160 && now < cast.hit && distance <= cast.reach) {
    pad.aim = cast;
    if (Math.random() < 0.55) {
      pad.side *= -1;
      motion = steer(me, direction(foe.x - me.x, foe.y - me.y), 0.2, pad.side);
    }
  }
  const threat = incoming(state, seat, me, foe, distance, now);
  let key = null;
  if (threat && threat !== pad.seen && canLiveCast(me, 'G', now) && me.guardUntil <= now) {
    pad.seen = threat;
    const heavy = threat.key === 'B' || threat.key === 'X';
    if ((heavy || !me.cast) && Math.random() < (heavy ? 0.72 : 0.28)) {
      key = 'G';
      motion = me.rootUntil > now || (!threat.vx && !threat.vy)
        ? { x: 0, y: 0 } : steer(me, direction(threat.vx, threat.vy), 0, pad.side);
    }
  }
  if (!key && !me.cast && me.guardUntil <= now && foe.dodgeUntil <= now) {
    key = chooseSkill(me, foe, distance, now, motion, threat, Math.ceil((state.end - now) / 1000));
  }
  // Aim only the practice opponent's stick at the position it can see
  // now. Both sticks persist between decisions, the button never does.
  const aim = direction(foe.x - me.x, foe.y - me.y);
  pad.held = { ...motion, ax: aim.x, ay: aim.y, key: null };
  return { ...pad.held, key };
}
