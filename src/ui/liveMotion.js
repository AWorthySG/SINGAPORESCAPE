// Render-only positions. Range checks, collision, HP, cast timing and all
// outgoing attacks use the actual room packet, never this display copy.
import { liveBodyGap, liveWalkSpeed } from '../arena/liveCombat.js';
import { FIGHTER_RADIUS as MAX_LEAD, getLiveMap, inWater, placeCircle, WATER_SLOW } from '../arena/liveMap.js';

const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
const approach = (from, to, ratio) => from + (to - from) * ratio;
const GAP = 200;
const at = f => ({ x: f.x, y: f.y });

// Prevent a local step through another body. The room can still push both
// fighters, so never move the rendered player farther back than the packet.
function constrain(map, state, f, x, y) {
  for (const other of state.fighters) {
    if (other === f || other.outAt || other.hp <= 0 || other.dodgeUntil > state.now) continue;
    const dx = x - other.x, dy = y - other.y, d = Math.hypot(dx, dy);
    const gap = Math.min(liveBodyGap(f, other), Math.hypot(f.x - other.x, f.y - other.y));
    if (d >= gap) continue;
    if (d < .001) return at(f);
    x += dx * (gap - d) / d;
    y += dy * (gap - d) / d;
  }
  return placeCircle(map, x, y);
}

// Advance the local sprite from this frame's stick. Converge gradually on
// the latest confirmed path, bounded to one fighter radius even with packet
// loss. Only the simulation can grant a dash, a ram or a push.
function walk(map, state, f, pos, stick, dt, age, rtt) {
  const winding = f.cast?.attack && f.cast.start < f.cast.hit && state.now <= f.cast.hit;
  const speed = liveWalkSpeed(f.cls, winding) * (inWater(map, pos.x, pos.y) ? WATER_SLOW : 1);
  const step = Math.hypot(stick.x, stick.y) < .05 ? 0 : speed * dt / 1000;
  const x = pos.x + stick.x * step, y = pos.y + stick.y * step;
  // Once the stick is released never project old velocity past a stop.
  const along = (f.vx || 0) * stick.x + (f.vy || 0) * stick.y;
  const lead = step && along > 0 ? Math.min(75, age + rtt / 2) / 1000 : 0;
  const smooth = 1 - Math.exp(-dt / (step ? 65 : 35));
  let dx = approach(x - f.x, (f.vx || 0) * lead, smooth);
  let dy = approach(y - f.y, (f.vy || 0) * lead, smooth);
  const scale = MAX_LEAD / Math.max(MAX_LEAD, Math.hypot(dx, dy));
  dx *= scale;
  dy *= scale;
  if (Math.abs(dx) + Math.abs(dy) < .04) return at(f);
  return constrain(map, state, f, f.x + dx, f.y + dy);
}

export function liveMotion(seat) {
  let samples = [], poses, packetTime, received, lastFrame, cursor, jitter = 0;
  let walking = false, stopUntil = 0;
  function receive(state, now, stamp, reset = false) {
    const time = state.now ?? now;
    const last = samples.at(-1);
    const gap = stamp - received;
    if (reset || !last || state.map !== last.state.map || gap >= GAP ||
        time - last.time >= GAP || time < last.time || state.winner != null) {
      samples = [];
      walking = false;
      stopUntil = 0;
      poses = state.fighters.map(at);
      cursor = time;
      lastFrame = stamp;
      jitter = 0;
    } else if (time === last.time) {
      // A second packet for the same step can update facing, but cannot
      // restart a movement blend or manufacture another frame of travel.
      samples.pop();
    } else {
      jitter = approach(jitter, Math.min(40, Math.abs(gap - (time - last.time))), .16);
    }
    samples.push({ time, state });
    if (samples.length > 5) samples.shift();
    packetTime = now;
    received = stamp;
    return { ...state, fighters: state.fighters.map((f, i) => ({ ...f, ...poses[i] })) };
  }

  function draw(view, stamp, stick, rtt = 0) {
    const { state, time } = samples.at(-1);
    const map = getLiveMap(state.map);
    const dt = Math.max(0, stamp - lastFrame), age = stamp - received;
    lastFrame = stamp;
    // A released stick should stop the sprite where the player left it.
    // Allow the room a brief chance to catch up before pulling backwards.
    const moving = !!stick && Math.hypot(stick.x, stick.y) >= .05;
    if (walking && !moving) stopUntil = stamp + Math.min(100, 50 + rtt);
    walking = moving;
    // Read rivals about one simulation step behind. Move this clock
    // continuously through packet bursts instead of restarting a tween at
    // every arrival. Never extrapolate an opponent beyond the last sample.
    const wanted = time + age - 55 - jitter;
    cursor = dt >= GAP ? time : clamp(cursor + dt + clamp(wanted - cursor - dt, -dt * .22, dt * .22), samples[0].time, time);
    const index = samples.findIndex(s => s.time >= cursor);
    const b = samples[index], a = samples[Math.max(0, index - 1)];
    const ratio = a === b ? 1 : (cursor - a.time) / (b.time - a.time);
    for (const f of state.fighters) {
      const i = f.seat, pos = poses[i], shown = view.fighters[i];
      const delta = Math.hypot(f.x - pos.x, f.y - pos.y);
      let next;
      if (dt >= GAP || state.winner != null || f.hp <= 0 || f.outAt || delta > 165) {
        next = f;
      } else if (i !== seat || !stick) {
        const start = a.state.fighters[i], end = b.state.fighters[i];
        next = placeCircle(map, approach(start.x, end.x, ratio), approach(start.y, end.y, ratio));
      } else if (packetTime < state.start || age >= 100 || f.dash || f.rootUntil > state.now ||
          f.dodgeUntil > state.now || delta > 35 ||
          (f.cast?.key === 'Z' && f.cast.hit >= state.now && ['grab_driver', 'bus_captain'].includes(f.cls))) {
        const k = 1 - Math.exp(-dt / 23);
        next = placeCircle(map, approach(pos.x, f.x, k), approach(pos.y, f.y, k));
      } else if (!moving && stamp < stopUntil && delta <= MAX_LEAD &&
          (pos.x - f.x) * f.vx + (pos.y - f.y) * f.vy > 0) {
        next = pos;
      } else {
        next = walk(map, state, f, pos, stick, Math.min(50, dt), age, rtt);
      }
      shown.x = pos.x = next.x;
      shown.y = pos.y = next.y;
    }
    return view;
  }
  return { receive, draw };
}
