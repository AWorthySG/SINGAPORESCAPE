// Authoritative live duel. The same clock and collision code run in practice
// and in the room. All persistent values are plain JSON, including casts in
// progress. Clients supply two sticks and taps. The room calculates hits.
import { MAX_CHARGE, MAX_HP, PROFILES, VALID_CLASSES, moveKeysFor } from './rules.js';

export const LIVE_CD = { Z: 1400, X: 4200, C: 5400, T: 6500, B: 12000, G: 3200 };
export const LIVE_SP = { Z: 0, X: 24, C: 18, T: 30, B: 45, G: 0 };
export const MAX_SP = 100, SP_REGEN = 6;
const STEP = 50, SECOND = 1000, DURATION = 90000;
const WINDUP = { X: 350, C: 200, T: 400, B: 650 };
const RECOVERY = { Z: 500, X: 550, C: 450, T: 550, B: 650 };

// Arena tuning only. Each pair is the basic attack interval in ms and
// haste in percent. Slower weapons trade attack speed for reach, control
// or shorter skill cooldowns. Equipment and world levels never enter here.
const STATS = {
  rogue: [1150, 5], swordsman: [1250, 10], corsair: [1250, 10], paladin: [1400, 15],
  knight: [1400, 15], berserker: [1350, 15], juggernaut: [1550, 20], gladiator: [1300, 10],
  lancer: [1400, 10], brawler: [1200, 5], samurai: [1300, 15], halberdier: [1450, 15],
  monk: [1250, 10], dancer: [1350, 10], merchant: [1400, 15], archer: [1300, 10],
  ranger: [1500, 15], pistoler: [1150, 0], sniper: [1600, 15], ninja: [1200, 5],
  wizard: [1500, 25], sorcerer: [1450, 20], priest: [1500, 20], zealot: [1400, 15],
  hawker: [1250, 10], fisher: [1400, 15], tailor: [1400, 15], delivery_rider: [1200, 10],
  tuition_teacher: [1450, 20], civil_servant: [1250, 10], policeman: [1300, 15], ns_regular: [1450, 10],
  unemployed: [1250, 10], firefighter: [1350, 15], staff_nurse: [1450, 15], estate_technician: [1350, 15],
  bus_captain: [1350, 20], barber: [1150, 5], florist: [1450, 20], wildlife_rescuer: [1400, 15],
  social_influencer: [1350, 10], financial_advisor: [1450, 20], property_agent: [1300, 10],
  middle_manager: [1500, 15], startup_founder: [1350, 10], personal_trainer: [1300, 10],
  kopitiam_barista: [1400, 15], mrt_controller: [1450, 20], queue_marshal: [1350, 15],
  durian_seller: [1350, 15], wedding_emcee: [1450, 20], carpark_attendant: [1350, 10],
  karung_guni: [1300, 10], event_photographer: [1450, 15], bubble_tea_barista: [1400, 15],
  karaoke_host: [1450, 20],
};

export function liveStats(cls) {
  const [interval, haste] = STATS[cls];
  return { interval, haste, aspd: SECOND / interval };
}

// Only the variable part scales with haste. Wind-up always leaves a
// readable tell and the fixed recovery after release is never shortened.
export function liveTiming(cls, key) {
  if (!moveKeysFor(cls).includes(key)) return { cooldown: 0, cost: 0, windup: 0, recovery: 0 };
  if (key === 'G') return { cooldown: LIVE_CD.G, cost: 0, windup: 0, recovery: 850 };
  const { interval, haste } = liveStats(cls);
  if (key === 'Z') {
    const windup = interval <= 1200 ? 150 : interval <= 1350 ? 200 : interval <= 1500 ? 250 : 300;
    return { cooldown: interval, cost: 0, windup, recovery: RECOVERY.Z };
  }
  const adjust = (ms, fixed) => STEP * Math.round((fixed + (ms - fixed) / (1 + haste / 100)) / STEP);
  const windup = adjust(WINDUP[key] + (cls === 'sniper' && key !== 'C' ? 100 : 0), 100);
  return { cooldown: adjust(LIVE_CD[key], 1000), cost: LIVE_SP[key], windup, recovery: RECOVERY[key] };
}

export function canLiveCast(f, key, now) {
  return f.hp > 0 && moveKeysFor(f.cls).includes(key) && now >= f.cd[key] && f.sp >= LIVE_SP[key]
    && (key === 'G' || !f.cast || now >= f.cast.end);
}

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
  if (cls === 'bus_captain' && key === 'Z') return 'Ram straight ahead for 14 and gain 2 Control on contact. Start at Orchard if you have no stops.';
  if (cls === 'delivery_rider' && key === 'B') return 'Always ride your e-scooter. Bag strikes deal 28% more damage to rivals below 35 life.';
  if (cls === 'karaoke_host') {
    if (key === 'Z') return 'Sing for 14 damage and gain 2 Encore. Cast when the timer shows an even second to stay on beat.';
    if (key === 'T') return 'Block 14 and hit 5. Your next song is on beat.';
  }
  if (cls === 'sniper' && key === 'C') return 'Block 16 and gain 1 Focus. Retreat 110 units opposite your aim.';
  if (cls === 'knight' && key === 'T') return 'Heal 11 and block 8. At far range, dash 110 units in the direction you aim.';
  if (cls === 'rogue' && key === 'X') return 'Hit 16 plus 2 per Opening spent. Spend Hidden to pierce 10 and dash 110 units in the direction you aim.';
  if (cls === 'mrt_controller' && key === 'C') return 'Call an express and signal green. Block 13 and hit 6.';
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
    ax: seat ? -1 : 1, ay: 0, sp: MAX_SP, ...liveStats(cls),
    cd: Object.fromEntries(moveKeysFor(cls).map(key => [key, key === 'B' ? start + 7000 : 0])),
    cast: null, last: null, lastStep: null,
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

function face(f, input) {
  const { ax, ay } = input || {};
  if (!Number.isFinite(ax) || !Number.isFinite(ay)) return;
  const size = Math.hypot(ax, ay);
  if (!Number.isFinite(size) || size < 0.001) return;
  f.ax = ax / size;
  f.ay = ay / size;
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
    vx = f.dash.x * f.dash.speed;
    vy = f.dash.y * f.dash.speed;
  } else if (winding && f.cls === 'bus_captain' && cast.key === 'Z') {
    // A deliberate ram commits the bus to its steering direction.
    vx += cast.ax * 250;
    vy += cast.ay * 250;
  }
  const next = inField(f.x + vx * STEP / SECOND, f.y + vy * STEP / SECOND);
  f.vx = (next.x - f.x) * SECOND / STEP;
  f.vy = (next.y - f.y) * SECOND / STEP;
  Object.assign(f, next);
  if (winding) {
    cast.tx = f.x + cast.ax * cast.reach;
    cast.ty = f.y + cast.ay * cast.reach;
  }
}

// Evaluate both class techniques against the same instant. Footwork comes
// from the actual sticks and a counter reads the other cast, not a future
// choice. Only the karaoke profile reads the parity of the visible timer.
function moveEffect(s, seat, key, steps, reply) {
  const me = s.fighters[seat], rival = s.fighters[1 - seat];
  const kit = PROFILES[me.cls];
  const context = {
    me, foe: { ...rival, root: rival.rootUntil > s.now },
    range: liveRange(dist(me, rival)), step: steps[seat], theirStep: steps[1 - seat], move: key,
    reply: reply || rival.cast?.key || null,
    round: Math.ceil((s.end - s.now) / SECOND),
  };
  const play = kit[key].play;
  const base = typeof play === 'function' ? play(context) : play;
  return kit.B.passive ? kit.B.passive(context, base) : base;
}

function geometry(cls, key, attack) {
  const projectile = attack && !!PROJECTILE_REACH[cls];
  return {
    attack, projectile, reach: attack ? reachFor(cls, key) : 0,
    speed: projectile ? SHOT_SPEED[cls] || 980 : 0,
    radius: projectile ? (key === 'B' ? 65 : 42) : 0,
    arc: projectile || !attack ? 0 : key === 'B' ? Math.PI : Math.PI * 0.8,
  };
}

export function liveAim(s, seat, key = 'Z') {
  const { cls } = s.fighters[seat];
  if (!moveKeysFor(cls).includes(key)) return geometry(cls, key, false);
  const steps = s.fighters.map((f, i) => direction(f, s.fighters[1 - i], { x: f.vx, y: f.vy }, s.now));
  return geometry(cls, key, !!moveEffect(s, seat, key, steps).hit);
}

function prepare(s, seat, choices, steps) {
  const key = choices[seat];
  if (!key || key === 'G') return null;
  const me = s.fighters[seat];
  const effect = moveEffect(s, seat, key, steps, choices[1 - seat]);
  const shape = geometry(me.cls, key, !!effect.hit);
  const { windup, recovery } = liveTiming(me.cls, key);
  // Retreats and deliberate gap closers travel along the user's aim.
  // Hooks and knockbacks still require a hit and move the opponent.
  const moveSelf = !effect.hit || (me.cls === 'rogue' && key === 'X')
    || (['archer', 'ranger'].includes(me.cls) && key === 'C') || (me.cls === 'fisher' && key === 'T');
  const travel = moveSelf && effect.shift ? -effect.shift : 0;
  // Even a swing into empty space commits SP and cooldown. A later turn
  // of the aim stick can only affect the next attack.
  return {
    key, start: s.now, hit: s.now + windup, end: s.now + windup + recovery,
    ax: me.ax, ay: me.ay, tx: me.x + me.ax * shape.reach, ty: me.y + me.ay * shape.reach,
    ...shape, travel, effect: travel ? { ...effect, shift: 0 } : effect, step: steps[seat],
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
      f.dash = { ...unit(stick.x, stick.y), speed: 650, end: s.now + 200 };
    } else {
      f.dash = null;
      f.guardUntil = s.now + 850;
      shield(f, PROFILES[f.cls].G.play.block, f.guardUntil);
      f.charge = Math.min(MAX_CHARGE, f.charge + 1);
    }
    f.last = key;
    f.lastStep = step;
    cast = { key, start: s.now, hit: s.now, end: dodge ? f.dodgeUntil : f.guardUntil,
      attack: false, projectile: false, ax: f.ax, ay: f.ay, tx: f.x, ty: f.y, reach: 0 };
  }
  if (!cast) return;
  f.sp = Math.round((f.sp - LIVE_SP[key]) * 10) / 10;
  f.cd[key] = s.now + liveTiming(f.cls, key).cooldown;
  f.cast = cast;
  event(s, 'cast', seat, key, f);
}

function applySelf(s, seat, key, effect) {
  const f = s.fighters[seat];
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
  const { id } = event(s, 'launch', seat, key, f, { tx, ty, speed });
  s.projectiles.push({
    id, key, seat, radius, start: s.now, end: s.now + SECOND * reach / speed,
    ox: f.x, oy: f.y, x: f.x, y: f.y, tx, ty, vx: cast.ax * speed, vy: cast.ay * speed, effect,
  });
}

function release(s, impacts) {
  for (const [seat, f] of s.fighters.entries()) {
    const cast = f.cast;
    if (!cast || cast.key === 'G' || cast.hit !== s.now) continue;
    f.last = cast.key;
    f.lastStep = cast.step;
    if (cast.travel && s.now >= f.rootUntil) {
      f.dash = { x: cast.ax * cast.travel, y: cast.ay * cast.travel, speed: 550, end: s.now + 250 };
    }
    // A free basic attack earns charge, marks and healing on contact.
    // Paid utility skills can still shield and heal without a target.
    if (cast.key !== 'Z') applySelf(s, seat, cast.key, cast.effect);
    if (!cast.attack) continue;
    if (cast.projectile) {
      launch(s, seat, cast);
      continue;
    }
    const foe = s.fighters[1 - seat];
    const to = unit(foe.x - f.x, foe.y - f.y);
    const inside = dist(f, foe) <= cast.reach && cast.ax * to.x + cast.ay * to.y >= Math.cos(cast.arc / 2);
    if (!inside) {
      event(s, 'miss', seat, cast.key, inField(cast.tx, cast.ty), { damage: 0 });
    } else {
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
    const ahead = (foe.x - shot.ox) * shot.vx + (foe.y - shot.oy) * shot.vy > 0;
    if (ahead && Math.hypot(dx + vx * t, dy + vy * t) <= shot.radius) {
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
  const foe = s.fighters[1 - seat];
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
  shifts[1 - seat] += effect.shift || 0;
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
    if (s.now > s.start && f.sp < MAX_SP) {
      const regen = SP_REGEN * STEP / SECOND;
      f.sp = Math.min(MAX_SP, Math.round((f.sp + regen) * 10) / 10);
    }
  }
  const steps = fighters.map((f, i) => direction(f, fighters[1 - i], sticks[i], s.now));
  const choices = fighters.map((f, i) => {
    const key = inputs[i]?.key;
    if (!key) return null;
    inputs[i].key = null;
    return canLiveCast(f, key, s.now) ? key : null;
  });
  const casts = fighters.map((_, i) => prepare(s, i, choices, steps));
  for (const [i, f] of fighters.entries()) {
    begin(s, i, choices[i], casts[i], sticks[i], steps[i]);
    move(f, sticks[i], s.now);
  }
  // Every release at this instant gets its own defence before either hit
  // resolves. Resolve deaths only after both sides and airborne shots land.
  const impacts = [], shifts = [0, 0];
  release(s, impacts);
  fly(s, impacts, previous);
  for (const { seat, key, effect } of impacts) {
    if (key === 'Z' && fighters[1 - seat].dodgeUntil <= s.now) applySelf(s, seat, key, effect);
  }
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
  const until = Math.min(state.end, now);
  if (state.now < state.start - STEP) state.now = Math.min(until, state.start - STEP);
  for (const [seat, f] of state.fighters.entries()) {
    const input = inputs[seat];
    face(f, input);
    // Between clock edges only an already-legal tap may wait for the
    // next simulation sample. Never carry one across a cooldown or cast.
    if (input?.key && (until < state.start || (state.now + STEP > until && !canLiveCast(f, input.key, until)))) input.key = null;
  }
  if (state.now + STEP > until) return state;
  const sticks = state.fighters.map((_, seat) => axes(inputs[seat]));
  // The absolute match deadline bounds catch-up even after a suspended tab.
  while (state.now + STEP <= until && state.winner === null) {
    state.now += STEP;
    // A newly received button cannot be applied retroactively to a
    // previous instant when catching up after a stalled frame.
    tick(state, state.now + STEP > until ? inputs : [], sticks);
  }
  return state;
}
