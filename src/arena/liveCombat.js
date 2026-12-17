// Authoritative live duel. The same clock and collision code run in practice
// and in the room. All persistent values are plain JSON, including casts in
// progress. Inputs describe movement and buttons only, never aim or damage.
import { MAX_CHARGE, MAX_HP, PROFILES, VALID_CLASSES, moveKeysFor } from './rules.js';

export const LIVE_CD = { Z: 1400, X: 4200, C: 5400, T: 6500, B: 12000, G: 3200 };
const STEP = 50, SECOND = 1000, DURATION = 90000, BUFFER = 350;
const WINDUP = { Z: 200, X: 300, C: 100, T: 300, B: 550 };
const RECOVERY = { Z: 500, X: 550, C: 450, T: 550, B: 650 };
const clamp = (x, min, max) => Math.max(min, Math.min(x, max));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const unit = (x, y) => {
  const length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length };
};
const inField = (x, y) => ({ x: clamp(x, 0, 1000), y: clamp(y, 0, 400) });
export const liveRange = distance => distance <= 115 ? 1 : distance <= 295 ? 2 : 3;

// Ranges are measured between fighter centres. Spells and shots travel
// through the field, so a player can sidestep a cast even at close range.
const PROJECTILE_REACH = {
  merchant: 415, archer: 495, ranger: 640, pistoler: 425, sniper: 760, ninja: 390,
  wizard: 515, sorcerer: 470, priest: 465, zealot: 430,
  fisher: 485, tailor: 455, tuition_teacher: 490, ns_regular: 565, firefighter: 420,
  staff_nurse: 440, florist: 440, wildlife_rescuer: 410, social_influencer: 470,
  financial_advisor: 460, middle_manager: 505, startup_founder: 465, kopitiam_barista: 440,
  mrt_controller: 515, wedding_emcee: 485, carpark_attendant: 450, event_photographer: 525,
  bubble_tea_barista: 440, karaoke_host: 480,
};
const SHOT_SPEED = { sniper: 2100, pistoler: 1700, ns_regular: 1750, archer: 1250, ranger: 1450, ninja: 1300 };
const MELEE_REACH = {
  rogue: 125, brawler: 125, monk: 130, knight: 170, juggernaut: 165,
  lancer: 215, halberdier: 205, dancer: 245, bus_captain: 185, delivery_rider: 150,
  queue_marshal: 185, property_agent: 175,
};

export function reachFor(cls, key = 'Z') {
  if (!VALID_CLASSES.has(cls) || key === 'G' || !moveKeysFor(cls).includes(key)) return 0;
  const base = PROJECTILE_REACH[cls] || MELEE_REACH[cls] || 145;
  return base + (key === 'B' ? 70 : key === 'T' ? 45 : key === 'X' ? 25 : 0);
}

export function liveSkillText(cls, key) {
  if (!VALID_CLASSES.has(cls)) return '';
  if (key === 'G') return 'Stand still to block 23 for 0.85s and gain 1 charge. Move to dash and dodge for 0.35s instead. Both interrupt your cast.';
  if (cls === 'delivery_rider' && key === 'B') return 'Always ride your e-scooter. Bag strikes deal 28% more damage to rivals below 35 life.';
  if (cls === 'karaoke_host') {
    if (key === 'Z') return 'Sing for 14 damage and gain 2 Encore. Cast when the timer shows an even second to stay on beat.';
    if (key === 'T') return 'Block 14 and hit 5. Your next song is on beat.';
  }
  if (cls === 'sniper' && key === 'C') return 'Block 16, retreat and gain 1 Focus.';
  if (cls === 'brawler' && key === 'X') return 'Hit 16 plus 2 per Fury spent. Renew an active burn for 3 damage.';
  if (cls === 'wildlife_rescuer' && key === 'Z') return 'Hit 14 and gain 2 Patience. Set a net that tightens against a moving rival.';
  if (cls === 'property_agent' && key === 'X') return 'Hit 16 plus 2 per Urgency spent. On site, root the buyer for 1.25s.';
  const ability = PROFILES[cls][key];
  return (ability?.text || '')
    .replace(/cooldown by 1( round)?\./g, 'cooldown by 1s.')
    .replace(/Round(s?)/g, 'shot$1')
    .replace('if you step this round', 'while moving')
    .replace(' while preparing your next exchange', '')
    .replace(/one band|a band|1 range|1 closer/g, '110 units')
    .replace('closer by 1', '110 units closer')
    .replace('gap by 1', 'gap by 110 units')
    .replace(/back 1\b/, 'back 110 units');
}

export function createLiveMatch(classes, now) {
  if (!Array.isArray(classes) || classes.length !== 2 || !VALID_CLASSES.has(classes[0]) || !VALID_CLASSES.has(classes[1])) {
    throw new RangeError('Two valid Arena classes are required');
  }
  const start = now + 3000;
  const fighters = classes.map((cls, seat) => ({
    cls, x: seat ? 700 : 300, y: 200, vx: 0, vy: 0, hp: MAX_HP, charge: 0, mark: null,
    cd: Object.fromEntries(moveKeysFor(cls).map(key => [key, key === 'B' ? start + 7000 : 0])),
    cast: null, queued: null, last: null, lastStep: null,
    guardUntil: 0, block: 0, blockUntil: 0, dodgeUntil: 0, dash: null,
    rootUntil: 0, burn: 0, burnUntil: 0, burnKey: null, expose: 0, exposeUntil: 0,
  }));
  return { now, start, end: start + DURATION, fighters, projectiles: [], events: [], seq: 0, winner: null };
}

function event(s, type, seat, key, point, extra) {
  const e = { id: ++s.seq, at: s.now, seat, key, type, x: point.x, y: point.y, ...extra };
  s.events.push(e);
  return e;
}

function axes(input) {
  const axis = n => Number.isFinite(n) ? clamp(n, -1, 1) : 0;
  const x = axis(input?.x), y = axis(input?.y);
  const size = Math.hypot(x, y);
  return size < 0.05 ? { x: 0, y: 0 } : size > 1 ? unit(x, y) : { x, y };
}

function direction(me, foe, input, now) {
  if (now < me.rootUntil || (!input.x && !input.y)) return 0;
  return input.x * (foe.x - me.x) + input.y * (foe.y - me.y) > 0 ? -1 : 1;
}

function move(f, stick, now) {
  const cast = f.cast;
  const winding = cast && now <= cast.hit && cast.attack;
  const ranged = !!PROJECTILE_REACH[f.cls];
  const speed = f.cls === 'delivery_rider' ? 270 : f.cls === 'bus_captain' ? 240 : ranged ? 190 : 225;
  const rate = speed * (winding ? (ranged ? 0.5 : 0.85) : 1);
  let vx = stick.x * rate, vy = stick.y * rate;
  if (f.rootUntil > now) {
    vx = vy = 0;
  } else if (f.dash && now <= f.dash.end) {
    vx = f.dash.x * 650;
    vy = f.dash.y * 650;
  } else if (winding && !ranged && dist(f, { x: cast.tx, y: cast.ty }) > 65) {
    // Close the last few steps during a swing, especially a bus ram.
    const toward = unit(cast.tx - f.x, cast.ty - f.y);
    const lunge = f.cls === 'bus_captain' ? 250 : 125;
    vx += toward.x * lunge;
    vy += toward.y * lunge;
  }
  const next = inField(f.x + vx * STEP / SECOND, f.y + vy * STEP / SECOND);
  f.vx = (next.x - f.x) * SECOND / STEP;
  f.vy = (next.y - f.y) * SECOND / STEP;
  Object.assign(f, next);
}

function choice(f, input, now, distance) {
  if (f.queued && now > f.queued.until) f.queued = null;
  const key = f.queued?.key;
  if (key === 'G' && now >= f.cd.G) return key;
  if (f.cast) return null;
  if (key && now >= f.cd[key]) return key;
  if (key && f.cd[key] <= f.queued.until) return null;
  return input?.attack && now >= f.cd.Z && distance <= reachFor(f.cls) ? 'Z' : null;
}

// Evaluate both class techniques against the same instant. Footwork comes
// from the actual sticks and a counter reads the other cast, not a future
// choice. Only the karaoke profile reads the parity of the visible timer.
function prepare(s, seat, choices, steps, distance) {
  const key = choices[seat];
  if (!key || key === 'G') return null;
  const me = s.fighters[seat], rival = s.fighters[1 - seat];
  const kit = PROFILES[me.cls];
  const context = {
    me, foe: { ...rival, root: rival.rootUntil > s.now },
    range: liveRange(distance), step: steps[seat], theirStep: steps[1 - seat], move: key,
    reply: choices[1 - seat] || rival.cast?.key || null,
    round: Math.ceil((s.end - s.now) / SECOND),
  };
  const play = kit[key].play;
  const base = typeof play === 'function' ? play(context) : play;
  const effect = kit.B.passive ? kit.B.passive(context, base) : base;
  const reach = reachFor(me.cls, key);
  if (distance > reach && effect.hit && (key === 'Z' || (!effect.block && !effect.heal))) return null;
  const projectile = !!(effect.hit && PROJECTILE_REACH[me.cls]);
  const speed = projectile ? SHOT_SPEED[me.cls] || 980 : 0;
  const windup = !effect.hit ? 100 : WINDUP[key] + (me.cls === 'sniper' && key !== 'C' ? 100 : 0);
  // Lead a running target but never steer after commitment. The defender
  // can change course as soon as the wind-up appears.
  const lead = projectile ? Math.min(0.72, windup / SECOND + distance / speed) : 0;
  const aim = inField(rival.x + clamp(rival.vx, -270, 270) * lead, rival.y + clamp(rival.vy, -270, 270) * lead);
  return {
    key, start: s.now, hit: s.now + windup, end: s.now + windup + RECOVERY[key],
    tx: aim.x, ty: aim.y, reach, attack: !!effect.hit, projectile, speed,
    radius: projectile ? (key === 'B' ? 65 : 42) : 0,
    arc: projectile || !effect.hit ? 0 : key === 'B' ? Math.PI : Math.PI * 0.8,
    effect, step: steps[seat],
  };
}

function shield(f, amount, until) {
  if (amount >= f.block) {
    f.block = amount;
    f.blockUntil = until;
  }
}

function begin(s, seat, key, cast, stick, step) {
  const f = s.fighters[seat];
  if (key === 'G') {
    // Guard is an interrupt, even during a wind-up. The original cooldown
    // remains spent and a shot already in flight remains in the field.
    const dodge = !!step;
    if (dodge) {
      f.dodgeUntil = s.now + 350;
      f.dash = { ...unit(stick.x, stick.y), end: s.now + 200 };
    } else {
      f.guardUntil = s.now + 850;
      shield(f, PROFILES[f.cls].G.play.block, f.guardUntil);
      f.charge = Math.min(MAX_CHARGE, f.charge + 1);
    }
    f.last = key;
    f.lastStep = step;
    cast = { key, start: s.now, hit: s.now, end: dodge ? f.dodgeUntil : f.guardUntil,
      attack: false, projectile: false, tx: f.x, ty: f.y, reach: 0 };
  }
  if (!cast) return;
  f.queued = null;
  f.cd[key] = s.now + LIVE_CD[key];
  f.cast = cast;
  event(s, 'cast', seat, key, f);
}

function applySelf(s, seat, cast) {
  const f = s.fighters[seat], { key, step, effect } = cast;
  f.last = key;
  f.lastStep = step;
  f.charge = clamp(f.charge - (effect.spend || 0) + (effect.gain || 0), 0, MAX_CHARGE);
  if (effect.mark !== undefined) f.mark = effect.mark;
  if (effect.refresh) f.cd[effect.refresh] = Math.max(0, f.cd[effect.refresh] - SECOND);
  if (effect.block) shield(f, effect.block, s.now + 1100);
  if (effect.recoil) {
    f.hp -= effect.recoil;
    event(s, 'recoil', seat, key, f, { damage: effect.recoil });
  }
  const heal = Math.min(MAX_HP - f.hp, effect.heal || 0);
  if (heal) {
    f.hp += heal;
    event(s, 'heal', seat, key, f, { heal });
  }
}

function launch(s, seat, cast) {
  const f = s.fighters[seat], { key, speed, radius, tx, ty, reach, effect } = cast;
  const aim = unit(tx - f.x, ty - f.y);
  const { id } = event(s, 'launch', seat, key, f, { tx, ty, speed });
  s.projectiles.push({
    id, key, seat, radius, start: s.now, end: s.now + SECOND * reach / speed,
    ox: f.x, oy: f.y, x: f.x, y: f.y, tx, ty, vx: aim.x * speed, vy: aim.y * speed, effect,
  });
}

function release(s, impacts) {
  for (const [seat, f] of s.fighters.entries()) {
    const cast = f.cast;
    if (!cast || cast.key === 'G' || cast.hit !== s.now) continue;
    applySelf(s, seat, cast);
    if (cast.projectile) {
      launch(s, seat, cast);
      continue;
    }
    const foe = s.fighters[1 - seat];
    const aim = unit(cast.tx - f.x, cast.ty - f.y);
    const to = unit(foe.x - f.x, foe.y - f.y);
    const inside = dist(f, foe) <= cast.reach && aim.x * to.x + aim.y * to.y >= Math.cos(cast.arc / 2);
    if (cast.attack && !inside) {
      event(s, 'miss', seat, cast.key, { x: cast.tx, y: cast.ty }, { damage: 0 });
    } else if (cast.attack || cast.effect.shift) {
      impacts.push({ seat, key: cast.key, effect: cast.effect });
    }
  }
}

// Sweep each shot against the moving target over the entire fixed step.
// An instant check of just the endpoint can skip a fast rifle round.
function fly(s, impacts, previous) {
  s.projectiles = s.projectiles.filter(shot => {
    const { seat, key, effect } = shot;
    const foe = s.fighters[1 - seat];
    const dt = (Math.min(s.now, shot.end) - shot.start) / SECOND;
    const x = shot.ox + shot.vx * dt, y = shot.oy + shot.vy * dt;
    const before = shot.start === s.now ? foe : previous[1 - seat];
    const dx = shot.x - before.x, dy = shot.y - before.y;
    const vx = x - foe.x - dx, vy = y - foe.y - dy;
    const t = clamp(-(vx * dx + vy * dy) / (vx * vx + vy * vy || 1), 0, 1);
    if (Math.hypot(dx + vx * t, dy + vy * t) <= shot.radius) {
      impacts.push({ seat, key, effect });
      return false;
    }
    if (s.now >= shot.end || x < 0 || x > 1000 || y < 0 || y > 400) {
      event(s, 'miss', seat, key, inField(x, y), { damage: 0 });
      return false;
    }
    shot.x = x;
    shot.y = y;
    return true;
  });
}

function burn(s, seat) {
  const f = s.fighters[seat];
  f.hp -= f.burn;
  event(s, 'burn', 1 - seat, f.burnKey, f, { damage: f.burn });
  f.burn = f.burnUntil = 0;
  f.burnKey = null;
}

function impact(s, { seat, key, effect }, shifts) {
  const f = s.fighters[seat], foe = s.fighters[1 - seat];
  const shift = effect.shift || 0;
  // Mobility skills move their user. Hooks, pulls and knockbacks move
  // their victim, and only after connecting through their defence.
  const selfShift = !effect.hit || (f.cls === 'rogue' && key === 'X')
    || (['archer', 'ranger'].includes(f.cls) && key === 'C') || (f.cls === 'fisher' && key === 'T');
  if (selfShift && s.now >= f.rootUntil) shifts[seat] += shift;
  if (!effect.hit) return;
  if (foe.dodgeUntil > s.now) {
    event(s, 'miss', seat, key, foe, { damage: 0, label: 'Dodged' });
    return;
  }
  const hit = Math.round(effect.hit) + foe.expose;
  const blocked = Math.max(0, Math.min(hit, foe.block) - (effect.pierce || 0));
  const damage = hit - blocked;
  foe.block -= blocked;
  foe.hp -= damage;
  event(s, 'hit', seat, key, foe, { damage, blocked, label: effect.label || '' });
  if (!damage) return;
  foe.expose = foe.exposeUntil = 0;
  if (foe.guardUntil > s.now) return;
  if (!selfShift) shifts[1 - seat] += shift;
  if (effect.root && s.now >= foe.rootUntil) foe.rootUntil = s.now + 1250;
  if (effect.drain) foe.charge = Math.max(0, foe.charge - effect.drain);
  if (effect.expose) {
    foe.expose = effect.expose;
    foe.exposeUntil = s.now + 4000;
  }
  if (effect.burn) {
    // Reapplying fire pays out the pending damage instead of erasing it.
    if (foe.burn) burn(s, 1 - seat);
    foe.burn = effect.burn;
    foe.burnKey = key;
    foe.burnUntil = s.now + 1500;
  }
}

// Apply both shifts together. Opposing fighters cannot occupy the same
// point, but a dodge can carry one through the other.
function separate(s, shifts) {
  const [a, b] = s.fighters;
  const d = dist(a, b);
  const gap = (a.cls === 'bus_captain' || b.cls === 'bus_captain') ? 80 : 50;
  const axis = d ? unit(a.x - b.x, a.y - b.y) : { x: -1, y: 0 };
  const pulls = shifts.filter(n => n < 0).length;
  const toward = Math.min(110, Math.max(0, d - gap) / (pulls || 1));
  const overlap = a.dodgeUntil > s.now || b.dodgeUntil > s.now ? 0 : Math.max(0, gap - d) / 2;
  for (const [seat, f] of s.fighters.entries()) {
    const amount = shifts[seat] * (shifts[seat] < 0 ? toward : 110) + overlap;
    const delta = seat ? -amount : amount;
    if (delta) Object.assign(f, inField(f.x + delta * axis.x, f.y + delta * axis.y));
  }
}

function tick(s, inputs, sticks) {
  const fighters = s.fighters;
  const previous = fighters.map(({ x, y }) => ({ x, y }));
  for (const [seat, f] of fighters.entries()) {
    if (f.cast && s.now >= f.cast.end) f.cast = null;
    if (f.dash && s.now >= f.dash.end) f.dash = null;
    if (s.now >= f.blockUntil) f.block = 0;
    if (s.now >= f.exposeUntil) f.expose = 0;
    if (f.burn && s.now >= f.burnUntil) burn(s, seat);
  }
  const distance = dist(...fighters);
  const steps = fighters.map((f, i) => direction(f, fighters[1 - i], sticks[i], s.now));
  const choices = fighters.map((f, i) => choice(f, inputs[i], s.now, distance));
  const casts = fighters.map((_, i) => prepare(s, i, choices, steps, distance));
  for (const [i, f] of fighters.entries()) {
    begin(s, i, choices[i], casts[i], sticks[i], steps[i]);
    move(f, sticks[i], s.now);
  }
  // Every release at this instant gets its own defence before either hit
  // resolves. Resolve deaths only after both sides and airborne shots land.
  const impacts = [], shifts = [0, 0];
  release(s, impacts);
  fly(s, impacts, previous);
  for (const hit of impacts) impact(s, hit, shifts);
  separate(s, shifts);
  const [a, b] = fighters;
  a.hp = Math.max(0, a.hp);
  b.hp = Math.max(0, b.hp);
  if (!a.hp || !b.hp || s.now >= s.end) {
    s.winner = a.hp === b.hp ? -1 : a.hp > b.hp ? 0 : 1;
    s.reason = !a.hp || !b.hp ? 'knockout' : 'time';
  }
  while (s.events.length > 24 || (s.events.length && s.events[0].at < s.now - 2500)) s.events.shift();
}

export function advanceLiveMatch(state, inputs, now) {
  if (state.winner !== null || now < state.now) return state;
  // Don't replay input across the countdown. Keep one short buffer per
  // fighter so a tap at the end of recovery isn't lost to network jitter.
  const until = Math.min(state.end, now);
  for (const [seat, f] of state.fighters.entries()) {
    const input = inputs[seat];
    if (!input?.key) continue;
    if (moveKeysFor(f.cls).includes(input.key) && until >= state.start - BUFFER) {
      f.queued = { key: input.key, until: Math.max(state.now, state.start) + BUFFER };
    }
    input.key = null;
  }
  if (state.now < state.start - STEP) state.now = Math.min(until, state.start - STEP);
  if (state.now + STEP > until) return state;
  const sticks = state.fighters.map((_, seat) => axes(inputs[seat]));
  // The absolute match deadline bounds catch-up even after a suspended tab.
  while (state.now + STEP <= until && state.winner === null) {
    state.now += STEP;
    tick(state, inputs, sticks);
  }
  return state;
}
