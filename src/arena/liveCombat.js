// Authoritative live match. The same clock and collision code run in practice
// and in the room. All persistent values are plain JSON, including casts in
// progress. Clients supply two sticks and taps. The room calculates hits.
// A match holds 2 or 4 fighters ('1v1', '2v2' or 'ffa4') on a map from
// liveMap.js. Every seat has a team; seats on the same team never hit each other.
import { MAX_CHARGE, MAX_HP, PROFILES, VALID_CLASSES, moveKeysFor } from './rules.js';
import { LIVE_MAPS, WATER_SLOW, getLiveMap, inWater, lineOfSight, placeCircle, shotBlock } from './liveMap.js';

export const LIVE_CD = { Z: 1400, X: 4200, C: 5400, T: 6500, B: 12000, G: 3200 };
export const LIVE_SP = { Z: 0, X: 24, C: 18, T: 30, B: 45, G: 0 };
export const MAX_SP = 100, SP_REGEN = 6;
const STEP = 50, SECOND = 1000, DURATION = 90000;
export { STEP as MATCH_STEP };
const SKILL_DASH_SPEED = 550, SKILL_DASH_MS = 250;

// Match formats. Seats alternate teams in 2v2 so both sides spawn apart.
export const LIVE_MODES = {
  '1v1': { name: '1 vs 1', teams: [0, 1] },
  '2v2': { name: '2 vs 2', teams: [0, 1, 0, 1] },
  ffa4: { name: 'Free-for-all', teams: [0, 1, 2, 3] },
};
// Damage one player deals another (hits, burns, shots, ultimates, recoil)
// and healing between fighters (skill heals, lifesteal) are multiplied by
// these. Blocks and shields are in unscaled hit units, so they shrink with
// the hits they stop. Monsters and the rest of the game never use them.
export const PVP_DAMAGE_SCALE = 0.1;
export const PVP_HEAL_SCALE = 0.1;
// Battleground matches last five minutes. In the final two minutes a ring
// closes on the heart of the hawker centre (RING_FINAL of its radius) for
// 90 seconds, then holds;
// standing outside it costs RING_DPS life a second (not scaled, it is the
// map). The lab (tools/balance/pvpLab.mjs) showed that with a one-minute
// ring to the edge of the hawker centre over 40% of hard-bot duels ran out
// the clock; a longer, tighter ring forces the last exchanges.
export const LIVE_DURATION = 300000;
export const RING_TIME = 120000, RING_SHRINK = 90000, RING_DPS = 4, RING_FINAL = 0.75;
// Standing in the hawker centre with no enemy inside earns your team
// this many points per whole second.
export const OBJECTIVE_POINTS = 1;
// Pickups heal, shield or refill SP straight away. They are part of the
// map, so their amounts are not PvP-scaled. Shield soaks scaled damage.
// Food is modest and slow to return: at 12 life every 30 seconds it out-healed
// a fighter's damage and dragged duels past the five minutes.
export const PICKUP_RADIUS = 46;
export const PICKUPS = {
  food: { name: 'Chicken rice', heal: 8, respawn: 45000 },
  shield: { name: 'Umbrella', armour: 10, lasts: 12000, respawn: 35000 },
  sp: { name: 'Teh tarik', sp: 50, respawn: 20000 },
};
// Keep the room independent of the world item and class registries. The
// all-class timing test compares this set with each class's combat style.
const MAGIC_CLASSES = new Set([
  'wizard', 'sorcerer', 'priest', 'zealot', 'tailor', 'tuition_teacher', 'staff_nurse',
  'florist', 'financial_advisor', 'middle_manager', 'kopitiam_barista', 'wedding_emcee',
  'bubble_tea_barista', 'karaoke_host',
]);
const MAGIC_CAST = { X: 350, C: 200, T: 400 };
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
  grab_driver: [1300, 10],
  social_influencer: [1350, 10], financial_advisor: [1450, 20], property_agent: [1300, 10],
  middle_manager: [1500, 15], startup_founder: [1350, 10], personal_trainer: [1300, 10],
  kopitiam_barista: [1400, 15], mrt_controller: [1450, 20], queue_marshal: [1350, 15],
  durian_seller: [1350, 15], wedding_emcee: [1450, 20], carpark_attendant: [1350, 10],
  karung_guni: [1300, 10], event_photographer: [1450, 15], bubble_tea_barista: [1400, 15],
  karaoke_host: [1450, 20],
};

// Battleground PvP potency per class, from tools/balance/pvpLab.mjs (hard
// bots, every class against every other). It multiplies the damage a class
// deals to other players and its own skill heals, on top of
// PVP_DAMAGE_SCALE / PVP_HEAL_SCALE, so each kit keeps its shape (a tank
// still blocks, a ranger still kites) while the field evens out. Classes
// not listed are 1. The legacy court (awa-v2) ignores it.
export const LIVE_POWER = {
  archer: 0.9, barber: 1.02, berserker: 1.1, brawler: 0.92, bubble_tea_barista: 0.89,
  bus_captain: 1.02, carpark_attendant: 0.95, civil_servant: 1.08, corsair: 1.01, dancer: 0.74,
  delivery_rider: 0.54, durian_seller: 1.21, estate_technician: 1.2, event_photographer: 0.99,
  firefighter: 0.84, fisher: 1.01, florist: 0.93, gladiator: 1.09, halberdier: 1.09, hawker: 0.99,
  juggernaut: 1.25, karaoke_host: 0.89, karung_guni: 1.14, knight: 1.14, kopitiam_barista: 0.9,
  lancer: 1.05, merchant: 1.11, middle_manager: 1.03, monk: 0.95, mrt_controller: 1.06,
  ninja: 0.82, ns_regular: 0.88, paladin: 1.05, personal_trainer: 1.04, pistoler: 0.77,
  policeman: 1.11, priest: 0.91, property_agent: 1.11, queue_marshal: 0.99, ranger: 1.05,
  rogue: 1.01, samurai: 1.14, sniper: 1.26, social_influencer: 0.97, sorcerer: 0.91,
  staff_nurse: 0.96, startup_founder: 1.03, swordsman: 1.08, tailor: 0.9, tuition_teacher: 0.95,
  unemployed: 1.11, wedding_emcee: 0.92, wildlife_rescuer: 0.97, wizard: 1.07, zealot: 1.01,
};

export const livePower = cls => LIVE_POWER[cls] ?? 1;

export function liveStats(cls) {
  const [interval, haste] = STATS[cls];
  return { interval, haste, aspd: SECOND / interval };
}

// Haste affects cooldowns and regular spell casts. Every active ultimate
// releases on the input tick. Recovery always starts at release.
export function liveTiming(cls, key) {
  if (!moveKeysFor(cls).includes(key)) return { cooldown: 0, cost: 0, windup: 0, recovery: 0 };
  if (key === 'G') return { cooldown: LIVE_CD.G, cost: 0, windup: 0, recovery: 850 };
  const { interval, haste } = liveStats(cls);
  if (key === 'Z') {
    const windup = interval <= 1200 ? 150 : interval <= 1350 ? 200 : interval <= 1500 ? 250 : 300;
    return { cooldown: interval, cost: 0, windup, recovery: RECOVERY.Z };
  }
  const adjust = (ms, fixed) => STEP * Math.round((fixed + (ms - fixed) / (1 + haste / 100)) / STEP);
  const windup = MAGIC_CAST[key] && MAGIC_CLASSES.has(cls) ? adjust(MAGIC_CAST[key], 100) : 0;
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
// Life is kept to one decimal place once PvP damage is scaled down.
const tenth = n => Math.round(n * 10) / 10;
const fieldOf = s => getLiveMap(s.map);
const place = (s, x, y) => placeCircle(fieldOf(s), x, y);
const standing = f => f.hp > 0 && !f.outAt;
const potency = (s, f) => s.rules.tuned && f ? livePower(f.cls) : 1;
const rivals = (s, me) => s.fighters.filter(f => f.team !== me.team && standing(f));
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
  lancer: 215, halberdier: 205, dancer: 245, bus_captain: 185, grab_driver: 165, delivery_rider: 150,
  queue_marshal: 185, property_agent: 175,
};

export function reachFor(cls, key = 'Z') {
  if (!VALID_CLASSES.has(cls) || key === 'G' || !moveKeysFor(cls).includes(key)) return 0;
  const base = PROJECTILE_REACH[cls] || MELEE_REACH[cls] || 145;
  return base + (key === 'B' ? 70 : key === 'T' ? 45 : key === 'X' ? 25 : 0);
}

export function liveSkillText(cls, key) {
  if (!VALID_CLASSES.has(cls)) return '';
  if (key === 'G') return 'Stand still to block 23 for 0.85s and gain 1 charge. Move to dash and dodge for 0.35s instead. Both cancel any unfinished wind-up or recovery.';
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

// Pick the rival a fighter is dealing with right now: the nearest living
// enemy in sight, favouring the one the aim points at. In a 1v1 this is
// always the opponent. Profiles, footwork and previews read this rival.
export function liveFocus(s, seat, ax, ay) {
  const me = s.fighters[seat], map = fieldOf(s);
  ax ??= me.ax;
  ay ??= me.ay;
  let best = null, score = Infinity;
  for (const f of rivals(s, me)) {
    const d = dist(me, f);
    const cos = d ? ((f.x - me.x) * ax + (f.y - me.y) * ay) / d : 1;
    const value = d * (1.5 - cos * 0.5) + (map.solids.length && !lineOfSight(map, me, f) ? 5000 : 0);
    if (value < score) { score = value; best = f; }
  }
  return best;
}

export function createLiveMatch(classes, now, options) {
  // Called without options this is the original 90-second 1v1 on the
  // court with full damage, as older Workers (awa-v2) still run it.
  const legacy = options === undefined;
  const mode = options?.mode || '1v1', mapId = options?.map || (legacy ? 'court' : 'battleground');
  const format = LIVE_MODES[mode];
  if (!format || !LIVE_MAPS[mapId]) throw new RangeError('Unknown Arena mode or map');
  if (!Array.isArray(classes) || classes.length !== format.teams.length || !classes.every(c => VALID_CLASSES.has(c))) {
    throw new RangeError(format.teams.length + ' valid Arena classes are required');
  }
  const map = LIVE_MAPS[mapId];
  const start = now + 3000;
  const end = start + (legacy ? DURATION : clamp(options.duration || LIVE_DURATION, 30000, 900000));
  const { objective } = map;
  const rules = legacy
    ? { damage: 1, heal: 1, objective: false, ring: null }
    : {
      damage: PVP_DAMAGE_SCALE, heal: PVP_HEAL_SCALE, objective: true, tuned: true,
      ring: { x: objective.x, y: objective.y, from: Math.ceil(Math.hypot(map.width, map.height) / 2) + 40,
        to: Math.round(objective.r * RING_FINAL), start: end - RING_TIME, full: end - RING_TIME + RING_SHRINK },
    };
  const fighters = classes.map((cls, seat) => {
    const [x, y] = map.spawns[mode][seat];
    return {
      cls, seat, team: format.teams[seat], x, y, vx: 0, vy: 0, hp: MAX_HP, charge: 0, mark: null,
      ax: x > map.width / 2 ? -1 : 1, ay: 0, sp: MAX_SP, ...liveStats(cls),
      cd: Object.fromEntries(moveKeysFor(cls).map(key => [key, key === 'B' ? start + 7000 : 0])),
      cast: null, last: null, lastStep: null,
      guardUntil: 0, block: 0, blockUntil: 0, dodgeUntil: 0, dash: null,
      rootUntil: 0, burn: 0, burnUntil: 0, burnKey: null, burnBy: null, expose: 0, exposeUntil: 0,
      armour: 0, armourUntil: 0, outAt: 0, auto: false,
    };
  });
  const teams = new Set(format.teams).size;
  return {
    now, start, end, mode, map: mapId, rules, fighters, projectiles: [], events: [], seq: 0, winner: null,
    pickups: legacy ? [] : map.pickups.map(({ id, kind, x, y }) => ({ id, kind, x, y, readyAt: start })),
    points: new Array(teams).fill(0), holder: null, ring: null, ranking: null, standings: null,
  };
}

// The safe circle at a given time, or null before it starts to close.
export function liveRingAt(state, now = state.now) {
  const ring = state.rules?.ring;
  if (!ring || now < ring.start) return null;
  const k = clamp((now - ring.start) / (ring.full - ring.start), 0, 1);
  return { x: ring.x, y: ring.y, r: Math.round(ring.from + (ring.to - ring.from) * k) };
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
  if (!foe || now < me.rootUntil || (!input.x && !input.y)) return 0;
  return input.x * (foe.x - me.x) + input.y * (foe.y - me.y) > 0 ? -1 : 1;
}

function face(f, input) {
  const { ax, ay } = input || {};
  if (typeof input?.auto === 'boolean') f.auto = input.auto;
  if (!Number.isFinite(ax) || !Number.isFinite(ay)) return;
  const size = Math.hypot(ax, ay);
  if (!Number.isFinite(size) || size < 0.001) return;
  f.ax = ax / size;
  f.ay = ay / size;
}

// The client may preview walking, but never a dash, collision impulse or hit.
export function liveWalkSpeed(cls, winding) {
  const ranged = !!PROJECTILE_REACH[cls];
  const speed = cls === 'delivery_rider' ? 270 : cls === 'grab_driver' ? 255 : cls === 'bus_captain' ? 240 : ranged ? 190 : 225;
  return speed * (winding ? (ranged ? .5 : .85) : 1);
}

export const liveBodyGap = (a, b) => (a.cls === 'bus_captain' || b.cls === 'bus_captain') ? 80
    : (a.cls === 'grab_driver' || b.cls === 'grab_driver') ? 65 : 50;

function move(s, f, stick, now) {
  if (!standing(f)) {
    f.vx = f.vy = 0;
    return;
  }
  const cast = f.cast;
  const aiming = cast?.attack && now <= cast.hit;
  const winding = aiming && cast.start < cast.hit;
  const map = fieldOf(s);
  const wading = map.water.length && inWater(map, f.x, f.y) ? WATER_SLOW : 1;
  const rate = liveWalkSpeed(f.cls, winding);
  let vx = stick.x * rate, vy = stick.y * rate;
  if (f.rootUntil > now) {
    vx = vy = 0;
  } else if (f.dash && now <= f.dash.end) {
    vx = f.dash.x * f.dash.speed;
    vy = f.dash.y * f.dash.speed;
  } else if (winding && (f.cls === 'bus_captain' || f.cls === 'grab_driver') && cast.key === 'Z') {
    // A deliberate ram commits the vehicle to its steering direction.
    const ram = f.cls === 'bus_captain' ? 250 : 210;
    vx += cast.ax * ram;
    vy += cast.ay * ram;
  }
  // Wading through the canal slows every kind of movement.
  const next = place(s, f.x + vx * wading * STEP / SECOND, f.y + vy * wading * STEP / SECOND);
  f.vx = (next.x - f.x) * SECOND / STEP;
  f.vy = (next.y - f.y) * SECOND / STEP;
  Object.assign(f, next);
  // Instant shots leave from the current position at full movement speed.
  if (aiming) {
    cast.tx = f.x + cast.ax * cast.reach;
    cast.ty = f.y + cast.ay * cast.reach;
  }
}

// Evaluate a class technique against one rival at this instant. Footwork
// comes from the actual sticks and a counter reads the rival's cast, not a
// future choice. Only the karaoke profile reads the parity of the timer.
function moveEffect(s, me, rival, key, step, theirStep, reply) {
  const kit = PROFILES[me.cls];
  const context = {
    me, foe: { ...rival, root: rival.rootUntil > s.now },
    range: liveRange(dist(me, rival)), step, theirStep, move: key,
    reply: reply || rival.cast?.key || null,
    round: Math.ceil((s.end - s.now) / SECOND),
  };
  const play = kit[key].play;
  const base = typeof play === 'function' ? play(context) : play;
  return kit.B.passive ? kit.B.passive(context, base) : base;
}

function geometry(cls, key, effect) {
  const attack = !!effect?.hit;
  const projectile = attack && !!PROJECTILE_REACH[cls];
  // Retreats and gap closers travel along the user's aim. Hooks and
  // knockbacks need a hit and move the opponent, never the caster.
  const moveSelf = !attack || (cls === 'rogue' && key === 'X')
    || (['archer', 'ranger'].includes(cls) && key === 'C') || (cls === 'fisher' && key === 'T');
  return {
    attack, projectile, reach: attack ? reachFor(cls, key) : 0,
    travel: moveSelf && effect?.shift ? -effect.shift : 0,
    speed: projectile ? SHOT_SPEED[cls] || 980 : 0,
    radius: projectile ? (key === 'B' ? 65 : 42) : 0,
    arc: projectile || !attack ? 0 : key === 'B' ? Math.PI : Math.PI * 0.8,
  };
}

export function liveAim(s, seat, key = 'Z', aim) {
  const me = s.fighters[seat], { cls } = me;
  const rival = liveFocus(s, seat, aim?.ax, aim?.ay);
  if (!moveKeysFor(cls).includes(key) || !rival) return geometry(cls, key, null);
  const step = direction(me, rival, { x: me.vx, y: me.vy }, s.now);
  const theirStep = direction(rival, me, { x: rival.vx, y: rival.vy }, s.now);
  return geometry(cls, key, moveEffect(s, me, rival, key, step, theirStep));
}

// Project a skill dash from the current position. Movement starts on the
// step after release and the dash expires before its final step. Water
// and cover can shorten it even when the indicated attack range is clear.
export function liveDashEnd(s, seat, key, travel, aim) {
  const me = s.fighters[seat], map = fieldOf(s);
  if (!travel || me.rootUntil > s.now + liveTiming(me.cls, key).windup) return null;
  let point = me;
  for (let t = STEP; t < SKILL_DASH_MS; t += STEP) {
    const slow = inWater(map, point.x, point.y) ? WATER_SLOW : 1;
    const d = travel * SKILL_DASH_SPEED * slow * STEP / SECOND;
    point = place(s, point.x + aim.ax * d, point.y + aim.ay * d);
  }
  return point;
}

function prepare(s, seat, rival, choices, step, theirStep) {
  const key = choices[seat];
  if (!key || key === 'G' || !rival) return null;
  const me = s.fighters[seat];
  const effect = moveEffect(s, me, rival, key, step, theirStep, choices[rival.seat]);
  const shape = geometry(me.cls, key, effect);
  const { windup, recovery } = liveTiming(me.cls, key);
  // Even a swing into empty space commits SP and cooldown. A later turn
  // of the aim stick can only affect the next attack.
  return {
    key, start: s.now, hit: s.now + windup, end: s.now + windup + recovery,
    ax: me.ax, ay: me.ay, tx: me.x + me.ax * shape.reach, ty: me.y + me.ay * shape.reach,
    ...shape, effect: shape.travel ? { ...effect, shift: 0 } : effect, step,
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

// Damage from another player (or a player's own recoil). A pickup shield
// soaks it first. Returns the life actually lost.
function wound(s, f, amount) {
  if (f.armour && f.armourUntil > s.now) {
    const soak = Math.min(f.armour, amount);
    f.armour = tenth(f.armour - soak);
    amount = tenth(amount - soak);
  }
  f.hp = tenth(f.hp - amount);
  return amount;
}

function applySelf(s, seat, key, effect) {
  const f = s.fighters[seat];
  f.charge = clamp(f.charge - (effect.spend || 0) + (effect.gain || 0), 0, MAX_CHARGE);
  if (effect.mark !== undefined) f.mark = effect.mark;
  if (effect.refresh) f.cd[effect.refresh] = Math.max(0, f.cd[effect.refresh] - SECOND);
  if (effect.block) shield(f, effect.block, s.now + 1100);
  if (effect.recoil) {
    const damage = wound(s, f, tenth(effect.recoil * s.rules.damage));
    event(s, 'recoil', seat, key, f, { damage, target: seat });
  }
  // Skill heals and lifesteal shrink with PvP damage so fights still end.
  const heal = Math.min(tenth(MAX_HP - f.hp), tenth((effect.heal || 0) * s.rules.heal * potency(s, f)));
  if (heal > 0) {
    f.hp = tenth(f.hp + heal);
    event(s, 'heal', seat, key, f, { heal, target: seat });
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
  const map = fieldOf(s);
  for (const [seat, f] of s.fighters.entries()) {
    const cast = f.cast;
    if (!cast || cast.key === 'G' || cast.hit !== s.now || !standing(f)) continue;
    f.last = cast.key;
    f.lastStep = cast.step;
    if (cast.travel && s.now >= f.rootUntil) {
      f.dash = { x: cast.ax * cast.travel, y: cast.ay * cast.travel, speed: SKILL_DASH_SPEED, end: s.now + SKILL_DASH_MS };
    }
    // A free basic attack earns charge, marks and healing on contact.
    // Paid utility skills can still shield and heal without a target.
    if (cast.key !== 'Z') applySelf(s, seat, cast.key, cast.effect);
    if (!cast.attack) continue;
    if (cast.projectile) {
      launch(s, seat, cast);
      continue;
    }
    // A swing lands on the nearest rival inside its cone. Walls stop it.
    let target = null, nearest = Infinity;
    for (const foe of rivals(s, f)) {
      const d = dist(f, foe), to = unit(foe.x - f.x, foe.y - f.y);
      if (d <= cast.reach && d < nearest && cast.ax * to.x + cast.ay * to.y >= Math.cos(cast.arc / 2)
        && (!map.solids.length || lineOfSight(map, f, foe))) {
        target = foe;
        nearest = d;
      }
    }
    if (!target) {
      event(s, 'miss', seat, cast.key, place(s, cast.tx, cast.ty), { damage: 0 });
    } else {
      impacts.push({ seat, target: target.seat, key: cast.key, effect: cast.effect });
    }
  }
}

// Sweep each shot against every moving rival over the entire fixed step.
// An instant check of just the endpoint can skip a fast rifle round. Solid
// cover stops the shot unless a rival is reached before the wall.
function fly(s, impacts, previous) {
  const map = fieldOf(s);
  s.projectiles = s.projectiles.filter(shot => {
    const { seat, key, effect } = shot;
    const shooter = s.fighters[seat];
    const dt = (Math.min(s.now, shot.end) - shot.start) / SECOND;
    const x = shot.ox + shot.vx * dt, y = shot.oy + shot.vy * dt;
    let victim = null, first = Infinity;
    for (const foe of rivals(s, shooter)) {
      const before = shot.start === s.now ? foe : previous[foe.seat];
      const dx = shot.x - before.x, dy = shot.y - before.y;
      const vx = x - foe.x - dx, vy = y - foe.y - dy;
      const t = clamp(-(vx * dx + vy * dy) / (vx * vx + vy * vy || 1), 0, 1);
      const ahead = (foe.x - shot.ox) * shot.vx + (foe.y - shot.oy) * shot.vy > 0;
      if (ahead && t < first && Math.hypot(dx + vx * t, dy + vy * t) <= shot.radius) {
        victim = foe;
        first = t;
      }
    }
    const wall = map.solids.length ? shotBlock(map, shot.x, shot.y, x, y) : null;
    if (victim && (!wall || first <= wall.t)) {
      impacts.push({ seat, target: victim.seat, key, effect });
      return false;
    }
    if (wall) {
      const at = { x: shot.x + (x - shot.x) * wall.t, y: shot.y + (y - shot.y) * wall.t };
      event(s, 'miss', seat, key, at, { damage: 0, label: 'Blocked by cover' });
      return false;
    }
    if (s.now >= shot.end || x < 0 || x > map.width || y < 0 || y > map.height) {
      event(s, 'miss', seat, key, place(s, x, y), { damage: 0 });
      return false;
    }
    shot.x = x;
    shot.y = y;
    return true;
  });
}

function burn(s, seat) {
  const f = s.fighters[seat];
  const damage = wound(s, f, tenth(f.burn * s.rules.damage * potency(s, s.fighters[f.burnBy])));
  event(s, 'burn', f.burnBy ?? 1 - seat, f.burnKey, f, { damage, target: seat });
  f.burn = f.burnUntil = 0;
  f.burnKey = f.burnBy = null;
}

function impact(s, { seat, target, key, effect }, shifts) {
  const foe = s.fighters[target];
  if (foe.dodgeUntil > s.now) {
    event(s, 'miss', seat, key, foe, { damage: 0, label: 'Dodged', target });
    return;
  }
  const hit = Math.round(effect.hit) + foe.expose;
  const blocked = Math.max(0, Math.min(hit, foe.block) - (effect.pierce || 0));
  const raw = hit - blocked;
  foe.block -= blocked;
  // Player against player damage is scaled once, after blocks and pierce.
  const damage = raw ? wound(s, foe, tenth(raw * s.rules.damage * potency(s, s.fighters[seat]))) : 0;
  event(s, 'hit', seat, key, foe, { damage, blocked, label: effect.label || '', target });
  if (!raw) return;
  foe.expose = foe.exposeUntil = 0;
  if (foe.guardUntil > s.now) return;
  if (effect.shift) shifts.push({ from: seat, to: target, amount: effect.shift });
  if (effect.root && s.now >= foe.rootUntil) foe.rootUntil = s.now + 1250;
  if (effect.drain) foe.charge = Math.max(0, foe.charge - effect.drain);
  if (effect.expose) {
    foe.expose = effect.expose;
    foe.exposeUntil = s.now + 4000;
  }
  if (effect.burn) {
    // Reapplying fire pays out the pending damage instead of erasing it.
    if (foe.burn) burn(s, target);
    foe.burn = effect.burn;
    foe.burnKey = key;
    foe.burnBy = seat;
    foe.burnUntil = s.now + 1500;
  }
}

// Apply every shove together. Fighters cannot occupy the same point, but
// a dodge can carry one through another. Knockbacks push the target away
// from the attacker; hooks pull it in, never past touching distance.
function separate(s, shifts) {
  const fighters = s.fighters.filter(f => !f.outAt);
  const delta = s.fighters.map(() => ({ x: 0, y: 0 }));
  const axisOf = (a, b) => dist(a, b) ? unit(a.x - b.x, a.y - b.y) : { x: a.seat < b.seat ? -1 : 1, y: 0 };
  const push = (f, axis, amount) => {
    delta[f.seat].x += axis.x * amount;
    delta[f.seat].y += axis.y * amount;
  };
  for (let i = 0; i < fighters.length; i++) {
    for (let j = i + 1; j < fighters.length; j++) {
      const a = fighters[i], b = fighters[j];
      if (a.dodgeUntil > s.now || b.dodgeUntil > s.now) continue;
      const overlap = Math.max(0, liveBodyGap(a, b) - dist(a, b)) / 2;
      if (!overlap) continue;
      push(a, axisOf(a, b), overlap);
      push(b, axisOf(b, a), overlap);
    }
  }
  const pair = ({ from, to }) => Math.min(from, to) + ':' + Math.max(from, to);
  for (const shift of shifts) {
    const victim = s.fighters[shift.to], source = s.fighters[shift.from];
    const pulls = shifts.filter(other => other.amount < 0 && pair(other) === pair(shift)).length;
    const toward = Math.min(110, Math.max(0, dist(victim, source) - liveBodyGap(victim, source)) / (pulls || 1));
    push(victim, axisOf(victim, source), shift.amount * (shift.amount < 0 ? toward : 110));
  }
  for (const f of s.fighters) {
    const { x, y } = delta[f.seat];
    if (x || y) Object.assign(f, place(s, f.x + x, f.y + y));
  }
}

// Pickups go to the closest standing fighter on the spot; on a tie the
// lower seat wins. Each spawner then waits for its respawn timer.
function collect(s) {
  if (!s.pickups?.length || s.now < s.start) return;
  for (const p of s.pickups) {
    if (s.now < p.readyAt) continue;
    let taker = null, nearest = PICKUP_RADIUS;
    for (const f of s.fighters) {
      const d = Math.hypot(f.x - p.x, f.y - p.y);
      if (standing(f) && d <= nearest && !(taker && d === nearest)) { taker = f; nearest = d; }
    }
    if (!taker) continue;
    const kind = PICKUPS[p.kind];
    p.readyAt = s.now + kind.respawn;
    const extra = { kind: p.kind, target: taker.seat };
    if (kind.heal) {
      extra.heal = Math.min(kind.heal, tenth(MAX_HP - taker.hp));
      taker.hp = tenth(taker.hp + extra.heal);
    }
    if (kind.armour) {
      taker.armour = kind.armour;
      taker.armourUntil = s.now + kind.lasts;
    }
    if (kind.sp) taker.sp = Math.min(MAX_SP, tenth(taker.sp + kind.sp));
    event(s, 'pickup', taker.seat, null, p, extra);
  }
}

// The closing ring and the hawker centre objective both count whole
// seconds of the match clock.
function arena(s) {
  s.ring = liveRingAt(s);
  const second = s.now > s.start && (s.now - s.start) % SECOND === 0;
  if (s.ring && second) {
    for (const f of s.fighters) {
      if (!standing(f) || dist(f, s.ring) <= s.ring.r) continue;
      f.hp = tenth(f.hp - RING_DPS);
      event(s, 'ring', f.seat, null, f, { damage: RING_DPS, target: f.seat });
    }
  }
  if (!s.rules.objective || s.now <= s.start) return;
  const zone = fieldOf(s).objective;
  const inside = new Set(s.fighters.filter(f => standing(f) && dist(f, zone) <= zone.r).map(f => f.team));
  s.holder = inside.size === 1 ? [...inside][0] : inside.size ? -1 : null;
  if (second && inside.size === 1) s.points[s.holder] += OBJECTIVE_POINTS;
}

// Order the teams. Survivors come first; knocked-out teams rank by how
// long they lasted. At time-out 1v1 and free-for-all compare life left
// with hawker points as the tie-break; 2v2 compares life plus points.
function rank(s) {
  const ids = [...new Set(s.fighters.map(f => f.team))];
  const teamOf = team => s.fighters.filter(f => f.team === team);
  const standings = ids.map(team => {
    const members = teamOf(team);
    const life = tenth(members.reduce((sum, f) => sum + f.hp, 0));
    const points = s.points?.[team] || 0;
    const up = members.some(standing);
    return { team, up, life, points, score: s.mode === '2v2' ? tenth(life + points) : life,
      lasted: up ? Number.MAX_SAFE_INTEGER : Math.max(...members.map(f => f.outAt)) };
  });
  const order = (a, b) => (b.up - a.up) || (b.lasted - a.lasted) || (b.score - a.score)
    || (s.mode === '2v2' ? 0 : b.points - a.points);
  standings.sort(order);
  s.standings = standings;
  s.winner = standings.length > 1 && !order(standings[0], standings[1]) ? -1 : standings[0].team;
  s.ranking = standings.flatMap(({ team }) => teamOf(team).sort((a, b) => b.hp - a.hp).map(f => f.seat));
}

function settle(s) {
  for (const f of s.fighters) {
    if (f.hp > 0 || f.outAt) continue;
    f.hp = 0;
    f.outAt = s.now;
  }
  const up = new Set(s.fighters.filter(standing).map(f => f.team));
  if (up.size > 1 && s.now < s.end) return;
  s.reason = up.size > 1 ? 'time' : 'knockout';
  rank(s);
}

// A forfeit or an expired disconnect knocks that fighter out. The match
// ends only when a single team is left standing.
export function forfeitLiveFighter(state, seat, reason = 'forfeit') {
  const f = state.fighters[seat];
  if (state.winner !== null || !f || f.outAt) return state;
  f.hp = 0;
  f.outAt = state.now;
  f.cast = null;
  const up = new Set(state.fighters.filter(standing).map(x => x.team));
  if (up.size <= 1) {
    rank(state);
    state.reason = reason;
  }
  return state;
}

function tick(s, inputs, sticks) {
  const fighters = s.fighters;
  const previous = fighters.map(({ x, y }) => ({ x, y }));
  for (const [seat, f] of fighters.entries()) {
    if (f.cast && s.now >= f.cast.end) f.cast = null;
    if (f.dash && s.now >= f.dash.end) f.dash = null;
    if (s.now >= f.blockUntil) f.block = 0;
    if (s.now >= f.exposeUntil) f.expose = 0;
    if (s.now >= f.armourUntil) f.armour = 0;
    if (!standing(f)) continue;
    if (f.burn && s.now >= f.burnUntil) burn(s, seat);
    if (s.now > s.start && f.sp < MAX_SP) {
      const regen = SP_REGEN * STEP / SECOND;
      f.sp = Math.min(MAX_SP, Math.round((f.sp + regen) * 10) / 10);
    }
  }
  const foes = fighters.map((f, i) => standing(f) ? liveFocus(s, i) : null);
  const steps = fighters.map((f, i) => direction(f, foes[i], sticks[i], s.now));
  const theirs = fighters.map((f, i) => foes[i] ? direction(foes[i], f, sticks[foes[i].seat], s.now) : 0);
  const choices = fighters.map((f, i) => {
    const key = inputs[i]?.key;
    if (!key) return null;
    inputs[i].key = null;
    return foes[i] && canLiveCast(f, key, s.now) ? key : null;
  });
  const casts = fighters.map((_, i) => prepare(s, i, foes[i], choices, steps[i], theirs[i]));
  for (const [i, f] of fighters.entries()) {
    begin(s, i, choices[i], casts[i], sticks[i], steps[i]);
    move(s, f, sticks[i], s.now);
  }
  // Every release at this instant gets its own defence before any hit
  // resolves. Resolve deaths only after every side and airborne shot lands.
  const impacts = [], shifts = [];
  release(s, impacts);
  fly(s, impacts, previous);
  for (const { seat, target, key, effect } of impacts) {
    if (key === 'Z' && fighters[target].dodgeUntil <= s.now) applySelf(s, seat, key, effect);
  }
  for (const hit of impacts) impact(s, hit, shifts);
  separate(s, shifts);
  collect(s);
  arena(s);
  settle(s);
  const keep = 12 * fighters.length;
  while (s.events.length > keep || (s.events.length && s.events[0].at < s.now - 2500)) s.events.shift();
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
