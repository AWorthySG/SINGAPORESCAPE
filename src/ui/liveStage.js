// The live board owns the animation clock. Draw the same heroes as HeroStage
// directly into this canvas so a late update never starts a second timeline.
import { MobileBattleBudget, mobileBattleDpr } from '../render/mobileBattle.js';
import { MAX_SP, PICKUPS, liveAim } from '../arena/liveCombat.js';
import { getLiveMap } from '../arena/liveMap.js';
import { MAX_HP, moveKeysFor } from '../arena/rules.js';
import { CLASS_BY_ID, starterWeapon } from '../data/classes.js';
import { classAttackArt, skillFlourish } from '../data/classAttackArt.js';
import { canDualWield } from '../game/equipment.js';
import { drawClassAttack } from '../render/classAttackFx.js';
import { hasCab } from '../render/vehicleRide.js';
import { sampleActiveSkill } from '../render/heroanim.js';
import { arenaShot, arenaVolley, captureArenaHands } from '../render/skills/arenaFx.js';
import { drawFlight } from '../render/skills/flight.js';
import { duelSkill } from './duelSkills.js';
import { drawClassHero, swingActor, titleArtSrc } from './title.js';
import { motionReduced } from './uifx.js';
import { SOLID_LOOK, createLiveArt } from './liveArt.js';
import { cosmeticName } from '../arena/liveLook.js';
import { describeCosmetic } from '../arena/liveRanked.js';

const INK = '#14202b', CREAM = '#fffaf0', GOLD = '#ffdb75';
const AMBER = '#ffb522';
const AIM = '#64f4ef', STOP = '#ff786f';
const HOME = '#74f5c4', AWAY = '#ff9486', ALLY = '#9cc8ff', TAU = Math.PI * 2;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
// The server can put a fighter's centre right on any of the four edges.
// Keep room for the roof of the bus, its wheels and the overhead indicators.
// The court fits the canvas. A bigger map is drawn smaller with a camera
// that follows the local fighter (see camera()); these values change then.
// VW × VH is the canvas in stage units. The court is always 1000×400. On a
// phone the battleground zooms in (a narrower VW, so fighters and names stay
// readable) and grows taller in portrait (see the board's CSS).
let SX = .872, SY = .65, OX = 64, OY = 88, VW = 1000, VH = 400, FIELD = getLiveMap('court');
// How far the map's top edge may come down the canvas. The full-screen
// scene leaves more, so the score strip over it never hides a fighter.
let TOP = 90;
const X = x => OX + SX * x;
const Y = y => OY + SY * y;

// A fast, bounded follow takes the edge off small network corrections.
// Apply it to the projection itself so pointers, hazards and the minimap
// always refer to the identical part of the map. No second render clock.
function camera(state, seat, track, now, calm) {
  FIELD = getLiveMap(state.map || 'court');
  if (!FIELD.solids.length && FIELD.width <= 1000) {
    SX = .872; SY = .65; OX = 64; OY = 88;
    track.map = null;
    return;
  }
  SX = .74; SY = .55;
  const me = state.fighters[seat];
  OX = clamp(VW / 2 - SX * me.x, VW - 40 - SX * FIELD.width, 40);
  OY = clamp(VH * .55 - SY * me.y, VH - 50 - SY * FIELD.height, TOP);
  const dt = now - track.time;
  if (!calm && track.map === FIELD.id && track.width === VW && track.height === VH
      && dt >= 0 && dt < 200 && track.alive && me.hp > 0) {
    const dx = track.x - OX, dy = track.y - OY;
    const lag = Math.hypot(dx, dy);
    // Snap on a relocation. Never drag the player far from centre in a dash.
    if (lag > .035 && lag < 100) {
      const stay = Math.min(Math.exp(-dt / 50), 15 / lag);
      OX += dx * stay;
      OY += dy * stay;
    }
  }
  track.map = FIELD.id; track.width = VW; track.height = VH;
  track.alive = me.hp > 0; track.x = OX; track.y = OY; track.time = now;
}

// The part of the field the camera shows, in field units (for the minimap).
function viewRect() {
  return { x0: -OX / SX, x1: (VW - OX) / SX, y0: (-OY - FEET) / SY, y1: (VH - OY - FEET) / SY };
}

// The battleground: the baked painted ground (liveArt.js), the hawker
// centre lit for whoever holds it, pickups and the closing ring. Cover is
// drawn later, sorted with the fighters. Without art, plain shapes.
function paintMap(ctx, state, now, art, resolution, calm) {
  const map = FIELD;
  const g = (x, y) => [X(x), Y(y) + FEET];
  const box = r => {
    const [x, y] = g(r.x, r.y);
    return [x, y, SX * r.w, SY * r.h];
  };
  if (art) {
    art.ground(ctx, X(0), Y(0), VW, VH, resolution);
    art.water(ctx, X, Y, now, VW, VH);
  } else {
    ctx.fillStyle = '#2f5d4f';
    ctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = '#9fc77b';
    ctx.fillRect(...box({ x: 0, y: 0, w: map.width, h: map.height }));
    ctx.fillStyle = '#5aa6c9';
    for (const r of map.water) ctx.fillRect(...box(r));
  }
  // Mint when your side holds the hawker centre, coral for a rival, gold
  // while it is contested. The painted floor shows through.
  const zone = map.objective;
  const holder = state.holder;
  const mine = state.fighters[state.seat ?? 0];
  if (holder != null) {
    ctx.beginPath();
    ctx.ellipse(X(zone.x), Y(zone.y) + FEET, SX * zone.r, SY * zone.r, 0, 0, TAU);
    ctx.fillStyle = holder === -1 ? '#ffdb7540' : holder === mine?.team ? '#74f5c440' : '#ff948645';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = holder === -1 ? GOLD : holder === mine?.team ? HOME : AWAY;
    if (!calm) ctx.lineDashOffset = -now / 40;
    ctx.setLineDash([18, 12]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
  }
  for (const p of state.pickups || []) {
    const [x, y] = g(p.x, p.y);
    if (x < -40 || x > VW + 40 || y < -40 || y > VH + 40) continue;
    if (art) { art.pickup(ctx, p, x, y, now); continue; }
    ctx.globalAlpha = p.readyAt <= now ? 1 : .3;
    oval(ctx, x, y, 15, 11, '#ffcf73', INK, 3);
    ctx.globalAlpha = 1;
  }
  ring(ctx, state, now, calm);
}

// The closing ring: everything outside it is dimmed, with a moving dashed
// edge. In the 20 seconds before it starts, a dotted circle shows where it
// will finish, so players can head in early.
function ring(ctx, state, now, calm) {
  const rule = state.rules?.ring, current = state.ring;
  const cx = rule ? X(rule.x) : 0, cy = rule ? Y(rule.y) + FEET : 0;
  if (rule && !current && now >= rule.start - 20000 && now < rule.start) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, SX * rule.to, SY * rule.to, 0, 0, TAU);
    ctx.setLineDash([4, 10]);
    stroke(ctx, '#14202b88', 6);
    stroke(ctx, '#ff6f9a', 3);
    ctx.restore();
  }
  if (!current) return;
  const x = X(current.x), y = Y(current.y) + FEET;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, VW, VH);
  ctx.ellipse(x, y, SX * current.r, SY * current.r, 0, 0, TAU);
  ctx.fillStyle = '#6a1d4a4d';
  ctx.fill('evenodd');
  ctx.beginPath();
  ctx.ellipse(x, y, SX * current.r, SY * current.r, 0, 0, TAU);
  stroke(ctx, INK, 8);
  if (!calm) ctx.lineDashOffset = now / 30;
  ctx.setLineDash([22, 10]);
  stroke(ctx, '#ff6f9a', 4.5);
  ctx.restore();
}
const SCALE = 1.55, FEET = 34;

// Invert the projection at chest height, where shots and the cursor meet.
// Keep positions outside the lawn so a cornered fighter can still aim out.
export function livePoint(canvas, clientX, clientY, rect = canvas.getBoundingClientRect()) {
  return {
    x: ((clientX - rect.left) * VW / (rect.width || 1) - X(0)) / SX,
    y: ((clientY - rect.top) * VH / (rect.height || 1) - Y(0)) / SY,
  };
}

// The same chest-height projection in client pixels for a dragged Attack
// button, independent of canvas resolution or the court's letterboxing.
export function liveClientPoint(rect, fighter) {
  return {
    x: rect.left + X(fighter.x) * rect.width / VW,
    y: rect.top + Y(fighter.y) * rect.height / VH,
  };
}

function stroke(ctx, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.stroke();
}

function oval(ctx, x, y, rx, ry, fill, edge, width) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) stroke(ctx, edge, width);
}

// A lit practice green on the waterfront, painted once at the current
// resolution. The buildings and garden lights use the title screen layers.
function paintCourt(ctx, layers) {
  const sky = ctx.createLinearGradient(0, 0, 0, 80);
  sky.addColorStop(0, '#927ec0');
  sky.addColorStop(.52, '#ffada3');
  sky.addColorStop(1, '#ffda8b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1000, 80);
  oval(ctx, 546, 36, 29, 29, '#ffdd9688');
  oval(ctx, 546, 36, 21, 21, '#fff1bf');
  function place(img, x, y, w, h) {
    if (img.complete && img.naturalWidth) ctx.drawImage(img, x, y, w, h);
  }
  const [far, shops, garden, flowers] = layers;
  place(far, 282, 3, 426, 66);
  place(shops, -6, -5, 325, 78);
  place(garden, 678, 0, 326, 73);
  // Waterfront lights beneath the skyline.
  ctx.fillStyle = '#183c40';
  ctx.fillRect(0, 64, 1000, 11);
  ctx.fillStyle = '#7b8d97';
  ctx.fillRect(0, 64, 1000, 2);
  for (let x = 20; x < 1000; x += 40) {
    oval(ctx, x, 69, 5, 4, '#ffb94c44');
    oval(ctx, x, 69, 2.4, 1.7, '#fff2af');
  }
  const lawn = ctx.createLinearGradient(0, 75, 0, 400);
  lawn.addColorStop(0, '#487f69');
  lawn.addColorStop(.13, '#89b974');
  lawn.addColorStop(.5, '#b7d27f');
  lawn.addColorStop(.87, '#88b972');
  lawn.addColorStop(1, '#396e5c');
  ctx.fillStyle = lawn;
  ctx.fillRect(0, 75, 1000, 325);
  for (let i = 0; i < 10; i += 2) {
    ctx.fillStyle = '#2454490c';
    ctx.fillRect(X(i * 100), 75, X(100) - X(0), 325);
  }
  for (let i = 0; i < 470; ++i) {
    const x = (i * 8191) % 1000, y = 76 + (i * 193 + i * i) % 324;
    ctx.fillStyle = i % 3 ? '#2255491a' : '#fff7c634';
    ctx.fillRect(x, y, i % 4 + 1, 1.5);
  }
  // Boundary, halfway line, then the compass rose in the centre circle.
  ctx.save();
  ctx.translate(X(500), Y(200) + FEET);
  ctx.scale(SX, SY);
  ctx.beginPath();
  ctx.rect(-500, -200, 1000, 400);
  stroke(ctx, '#28594359', 7);
  stroke(ctx, '#fff6caac', 4);
  ctx.beginPath();
  ctx.moveTo(0, -200); ctx.lineTo(0, -97);
  ctx.moveTo(0, 200); ctx.lineTo(0, 97);
  stroke(ctx, '#fff6ca90', 4);
  for (const r of [96, 87]) oval(ctx, 0, 0, r, r, null, '#fff6ca8c', r === 96 ? 4 : 2);
  for (let i = 0; i < 8; ++i) {
    ctx.rotate(TAU / 8);
    ctx.beginPath();
    ctx.moveTo(0, i % 2 ? -73 : -51);
    ctx.lineTo(-12, -26); ctx.lineTo(0, -13); ctx.lineTo(12, -26);
    ctx.fillStyle = '#fffdcd74'; ctx.fill();
  }
  ctx.restore();
  place(flowers, -72, 334, 530, 97);
  ctx.save();
  ctx.translate(1000, 0);
  ctx.scale(-1, 1);
  place(flowers, -89, 349, 462, 85);
  ctx.restore();
}

// The client can aim the next move immediately. The server's committed
// direction stays fixed throughout its wind-up, even while moving.
function facing(f, input) {
  if (!input) return f;
  const d = Math.hypot(input.ax, input.ay);
  return d >= .001 ? { ax: input.ax / d, ay: input.ay / d } : f;
}

function casting(c, now) {
  return c && now >= c.start && now < c.hit;
}

// Preview the exact cone or shot corridor that the server would test.
// A dashed boundary is aim only. A solid one is an attack in progress.
function telegraph(ctx, fighter, c, aim, tint, charge = null) {
  const preview = charge == null;
  const angle = Math.atan2(aim.ay, aim.ax);
  ctx.save();
  ctx.translate(X(0), Y(0));
  ctx.scale(SX, SY);
  ctx.beginPath(); ctx.rect(-12, -12, FIELD.width + 24, FIELD.height + 24); ctx.clip();
  ctx.translate(fighter.x, fighter.y);
  ctx.rotate(angle);
  ctx.beginPath();
  if (c.projectile) {
    ctx.moveTo(0, -c.radius);
    ctx.arc(c.reach, 0, c.radius, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(0, c.radius);
  } else {
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, c.reach, -c.arc / 2, c.arc / 2);
  }
  ctx.closePath();
  ctx.globalAlpha = preview ? .09 : .18 + .24 * charge;
  ctx.fillStyle = tint === HOME ? '#079a87' : tint === ALLY ? '#3276bd' : '#ca364a';
  ctx.fill();
  ctx.globalAlpha = preview ? .55 : .85;
  if (preview) ctx.setLineDash([13, 12]);
  stroke(ctx, INK, preview ? 6 : 8);
  stroke(ctx, tint, preview ? 3 : 4);
  ctx.setLineDash([]);
  ctx.globalAlpha = .94;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(c.reach, 0);
  stroke(ctx, INK, 8);
  stroke(ctx, preview ? HOME : CREAM, 4);
  if (!preview) {
    ctx.beginPath();
    if (c.projectile) {
      ctx.moveTo(c.reach * charge, -c.radius); ctx.lineTo(c.reach * charge, c.radius);
    } else {
      ctx.arc(0, 0, c.reach * charge, -c.arc / 2, c.arc / 2);
    }
    stroke(ctx, INK, 8);
    stroke(ctx, GOLD, 5);
  }
  ctx.restore();
}

// A held skill uses the same projection as the committed attack. Leave
// the full range visible beyond cover, but shade only the area in play.
function heldArea(ctx, me, guide) {
  if (!guide.attack) {
    oval(ctx, X(me.x), Y(me.y), 57, 47, '#37dfc238', INK, 8);
    stroke(ctx, HOME, 4);
    return;
  }
  const { reach, angle, arc, cone, radius, wall, length } = guide;
  ctx.save();
  ctx.translate(X(0), Y(0));
  ctx.scale(SX, SY);
  ctx.beginPath(); ctx.rect(0, 0, FIELD.width, FIELD.height); ctx.clip();
  ctx.translate(me.x, me.y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.arc(0, 0, reach, 0, TAU);
  ctx.fillStyle = '#164c631c'; ctx.fill();
  ctx.setLineDash([16, 11]);
  stroke(ctx, '#163449cc', 8);
  stroke(ctx, AIM, 3.5);
  ctx.setLineDash([]);
  ctx.beginPath();
  if (radius) {
    ctx.moveTo(0, -radius);
    if (wall) {
      ctx.lineTo(length, -radius);
      ctx.lineTo(length, radius);
    } else ctx.arc(reach, 0, radius, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(0, radius);
  } else {
    ctx.moveTo(0, 0);
    if (cone) for (const [x, y] of cone) ctx.lineTo(x, y);
    else ctx.arc(0, 0, reach, -arc / 2, arc / 2);
  }
  ctx.closePath();
  const fill = ctx.createLinearGradient(0, 0, reach, 0);
  fill.addColorStop(0, '#027e9899');
  fill.addColorStop(1, '#58f9f18c');
  ctx.fillStyle = fill; ctx.fill();
  stroke(ctx, '#163449dc', 9); stroke(ctx, AIM, 4.5);
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(length, 0);
  stroke(ctx, '#163449cf', 7); stroke(ctx, '#defffc', 3);
  ctx.restore();
}

function stopMark(ctx, x, y) {
  oval(ctx, x, y, 16, 16, '#622c37', INK, 7);
  stroke(ctx, STOP, 3);
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 6); ctx.lineTo(x + 6, y + 6);
  ctx.moveTo(x - 6, y + 6); ctx.lineTo(x + 6, y - 6);
  stroke(ctx, CREAM, 4);
}

// Keep directional cues above cover and hit effects. Repeated chevrons
// keep long shots legible when their endpoint lies off a phone screen.
function heldSight(ctx, me, aim, guide) {
  const x = X(me.x), y = Y(me.y);
  function arrows(dx, dy, moving) {
    const d = Math.hypot(dx, dy);
    if (d < 1) return;
    ctx.save();
    ctx.translate(x, moving ? y + FEET : y);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.beginPath();
    if (moving) {
      ctx.moveTo(0, 0); ctx.lineTo(d, 0);
      stroke(ctx, INK, 9); stroke(ctx, HOME, 5);
      ctx.beginPath();
    }
    for (let i = d; i >= (moving ? 12 : 47); i -= 74) {
      ctx.moveTo(i - 13, -10); ctx.lineTo(i, 0); ctx.lineTo(i - 13, 10);
    }
    stroke(ctx, INK, 10); stroke(ctx, moving ? HOME : AIM, 5);
    ctx.restore();
  }
  const { length, wall, landing } = guide;
  if (guide.attack) {
    const dx = SX * aim.ax * length, dy = SY * aim.ay * length;
    arrows(dx, dy, false);
    if (wall) stopMark(ctx, x + dx, y + dy);
  }
  if (landing) {
    const dx = X(landing.x) - x, dy = Y(landing.y) - y;
    if (Math.hypot(dx, dy) > 12) {
      oval(ctx, x + dx, y + FEET + dy, 21, 14, '#15544699', INK, 7);
      stroke(ctx, HOME, 3);
      arrows(dx, dy, true);
    } else stopMark(ctx, x + dx, y + FEET + dy);
  }
}

// Keep the sight on the manual heading even when the full range falls
// outside the field. Leave enough room to clear a vehicle at the edge.
function sight(ctx, fighter, aim, reach) {
  const { ax, ay } = aim;
  const dx = SX * ax, dy = SY * ay;
  const length = Math.hypot(dx, dy);
  if (!length) return;
  const maxX = ax ? ((ax > 0 ? FIELD.width : 0) - fighter.x) / ax : Infinity;
  const maxY = ay ? ((ay > 0 ? FIELD.height : 0) - fighter.y) / ay : Infinity;
  const distance = Math.max(49 / length, Math.min(reach, maxX, maxY));
  ctx.save();
  ctx.translate(X(fighter.x) + distance * dx, Y(fighter.y) + distance * dy);
  ctx.rotate(Math.atan2(dy, dx));
  oval(ctx, 0, 0, 11, 11, '#15343388', INK, 7);
  oval(ctx, 0, 0, 11, 11, null, HOME, 3.5);
  ctx.beginPath();
  ctx.moveTo(-2, -5); ctx.lineTo(4, 0); ctx.lineTo(-2, 5);
  stroke(ctx, CREAM, 3.5);
  ctx.restore();
}

function selfAim(ctx, f, tint, charge = null) {
  ctx.save();
  ctx.translate(X(f.x), Y(f.y));
  if (charge == null) ctx.setLineDash([11, 9]);
  oval(ctx, 0, 0, 63, 53, null, '#14202b99', 7);
  oval(ctx, 0, 0, 63, 53, null, tint, 3);
  if (charge != null) {
    ctx.beginPath();
    ctx.ellipse(0, 0, 63, 53, 0, -Math.PI / 2, TAU * charge - Math.PI / 2);
    stroke(ctx, GOLD, 5);
  }
  ctx.restore();
}

// The class seal sits by the rear shoulder and disappears on release, even
// when a guard interrupts the wind-up. Leave the team's lane colours intact.
function castSeal(ctx, actor, f, c, now) {
  const skill = actor.skills[c.key], weaponType = CLASS_BY_ID[actor.classId].weapon;
  const art = classAttackArt(actor.classId, skill, 'cast', weaponType);
  const progress = (now - c.start) / (c.hit - c.start);
  const mark = { ...art, key: c.key, weaponType, stage: 'cast', angle: actor.heading,
    flourish: skillFlourish(skill, 'cast'), size: c.key === 'B' ? 1.25 : 1 };
  ctx.save();
  ctx.translate(X(f.x), Y(f.y));
  ctx.scale(1.8, 1.8);
  ctx.globalAlpha *= Math.min(1, progress * 6);
  drawClassAttack(ctx, mark, 0, 0, progress * .82);
  ctx.restore();
}

// Unlike the dashed preview, a cut stays at the committed strike, even if
// the player immediately walks away or turns the stick during recovery.
// A miss gets the same follow-through, but never an impact on the opponent.
function meleeRelease(ctx, actor, c, age) {
  const ultimate = c.key === 'B';
  const t = age / (ultimate ? 235 : 170);
  if (t >= 1) return;
  const art = classAttackArt(actor.classId);
  const p = 1 - (1 - t) ** 3;
  const r = c.reach * (.41 + p * .36);
  ctx.save();
  ctx.translate(X(c.tx - c.reach * c.ax), Y(c.ty - c.reach * c.ay));
  ctx.scale(SX, SY);
  ctx.rotate(Math.atan2(c.ay, c.ax));
  ctx.scale(1, actor.fx);
  ctx.globalAlpha *= (1 - t * t) * (c.key === 'Z' ? .64 : .92);
  // A spear, punch or ram drives straight through the lane.
  if (actor.classId === 'lancer' || actor.classId === 'monk' || hasCab(actor.classId)) {
    const gap = hasCab(actor.classId) ? 46 : 19;
    for (const side of [-1, 1]) {
      const y = gap * side;
      ctx.beginPath();
      ctx.moveTo(r * .25, y);
      ctx.lineTo(r, y + side * 4);
      ctx.lineTo(r + 16, y);
      ctx.lineTo(r, y - side * 4);
      ctx.closePath();
      ctx.fillStyle = art.color; ctx.fill();
      stroke(ctx, art.bright, 2);
    }
    ctx.restore();
    return;
  }
  // Two tapered edges leave the middle clear for the weapon and target.
  for (let i = 0; i < (ultimate ? 2 : 1); ++i) {
    const radius = r * (1 - .24 * i);
    const half = radius * Math.sin(c.arc * .31);
    const end = radius * Math.cos(c.arc * .31);
    const tip = 2 * radius - end;
    const width = (ultimate && !i ? 28 : 17) * (1 - t);
    ctx.beginPath();
    ctx.moveTo(end, -half);
    ctx.quadraticCurveTo(tip, -half * .12, end, half);
    ctx.quadraticCurveTo(tip - width, -half * .12, end, -half);
    ctx.closePath();
    ctx.fillStyle = art.color; ctx.fill();
    ctx.beginPath(); ctx.moveTo(end, -half);
    ctx.quadraticCurveTo(tip, -half * .12, end, half);
    stroke(ctx, i ? GOLD : art.bright, i ? 2.5 : 4);
  }
  ctx.restore();
}

function beginCast(actor, c) {
  const cls = actor.classId, weapon = CLASS_BY_ID[cls].weapon;
  const skill = actor.skills[c.key];
  const volley = c.projectile ? arenaVolley(cls, weapon, skill.id) : null;
  const info = { weapon, jobClass: cls, variant: (actor.swings || 0) + 1,
    strike: c.attack, dual: canDualWield(starterWeapon(cls), cls) };
  const hits = sampleActiveSkill(skill.id, 0, info).hits;
  const contact = hits?.length ? Math.min(...hits) : .5;
  // An instant shot already left the weapon on this snapshot. Capture the
  // hand at contact, without blending its origin with the previous stance.
  const instant = c.start === c.hit && c.key !== 'G';
  if (instant) actor.blend = null;
  // A guard can cancel the recovery without retracting a shot in flight.
  // Dual wielders can lead with either hand, even on consecutive casts.
  if (volley) {
    const dual = hits?.length > 1;
    const delay = dual ? Math.max(0, Math.round((Math.max(...hits) - contact) * (c.end - c.hit) / Math.max(1 - contact, .001))) : 0;
    actor.shot = { at: c.hit, volley, first: hits?.indexOf(contact) > 0 ? 1 : 0, dual, delay };
  }
  swingActor(actor, c.start, {
    id: skill.id, strike: c.attack, duration: c.end - c.start,
    start: c.start, key: c.key, contact, hits,
    capture(frame, now) {
      frame.look = { faceX: actor.fx, elevation: actor.elevation };
      // Recover sub-millisecond precision lost to epoch-based timestamps.
      if (instant && frame.u < contact) frame.u = contact;
      if (volley) return captureArenaHands(volley, frame, now);
    },
  });
}

// Use distance actually travelled for footfalls, independent of which way
// the fighter is aiming. Ease the walk weight separately from stride length.
// A dash, correction or transient stall must not fast-forward a whole walk.
function moveActor(actor, f, dt, reset, calm) {
  const gait = actor.gait;
  const travel = Math.hypot(f.x - actor.x, f.y - actor.y);
  actor.x = f.x; actor.y = f.y;
  const speed = Math.min(270, Math.hypot(f.vx || 0, f.vy || 0));
  if (reset || !f.hp || travel > 90) {
    gait.pending = 0;
    gait.speed = f.hp ? speed : 0;
    gait.move = Math.min(1, gait.speed / 150);
    gait.run = !calm && gait.speed > 170;
    return;
  }
  gait.pending += Math.min(travel, dt * .28);
  const advance = gait.pending * (1 - Math.exp(-dt / 24));
  gait.pending -= advance;
  actor.travel3d = (actor.travel3d || 0) + advance * SX / 49;
  gait.phase = (gait.phase + advance / 31) % 2;
  // Velocity may be the latest snapshot while the body is still between
  // two positions. Blend in visible travel and give run/walk a dead band.
  const observed = dt > 0 ? Math.min(270, travel * 1000 / dt) : speed;
  const rate = speed * .55 + observed * .45;
  gait.speed += (rate - gait.speed) * (1 - Math.exp(-dt / 60));
  gait.run = !calm && gait.speed > (gait.run ? 154 : 178);
  gait.move = gait.speed < 3 ? 0 : Math.min(1, gait.speed / 150);
}

function pose(actor, f, aim, now, calm) {
  const c = f.cast?.end > now && now >= f.cast.start ? f.cast : null;
  const { ax, ay } = c?.attack ? c : aim;
  const dx = SX * ax, dy = SY * ay;
  const dt = now - actor.time;
  const reset = !(dt >= 0 && dt < 200);
  actor.time = now;
  moveActor(actor, f, dt, reset, calm);
  // Near vertical, small left/right input noise must not mirror the whole
  // sprite. The real attack direction, hand release and telegraph are exact.
  const heading = Math.atan2(dy, dx);
  const turn = !reset && !calm && !c?.attack && f.hp > 0;
  if (turn) {
    const delta = heading - actor.heading;
    actor.heading += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-dt / 34));
  } else actor.heading = heading;
  const fx = Math.abs(ax) > (c?.attack ? .015 : .12) ? Math.sign(ax) : actor.fx;
  const gait = actor.gait;
  gait.turn = turn ? Math.max(0, gait.turn - dt / 100) : 0;
  if (turn && fx !== actor.fx && !actor.rideSize) gait.turn = 1 - gait.turn;
  actor.fx = fx;
  if (c) {
    if (actor.playback?.start !== c.start || actor.playback.key !== c.key) beginCast(actor, c);
    // Instant skills start at the clip's contact pose, then play the full
    // follow-through during recovery. Only a real wind-up has earlier frames.
    const { duration, contact } = actor.playback;
    const u = casting(c, now) ? contact * (now - c.start) / (c.hit - c.start)
      : contact + (1 - contact) * (now - c.hit) / (c.end - c.hit);
    // A late correction can repeat a frame, but a contact must never play
    // backwards or release a second copy of the same hand's projectile.
    actor.playback.progress = Math.max(actor.playback.progress || 0, u);
    actor.attackAt = now - actor.playback.progress * duration;
    actor.swingWant = null;
    actor.elevation = dy / (Math.hypot(dx, dy) || 1);
    if (actor.rideSize) actor.rideAim = { dx: dx * c.reach / SCALE, dy: dy * c.reach / SCALE };
  } else {
    actor.attackAt = actor.swingWant = actor.playback = actor.rideAim = null;
  }
}

// The lock sits outside the team ring. Keep its dimensions in the same
// projected units as the hero, including the extra width of a bus.
function targetRing(ctx, width, now, calm) {
  const rx = width + 15, ry = 23;
  oval(ctx, 0, FEET, rx, ry, '#ffb52235', INK, 8);
  stroke(ctx, AMBER, 4.5);
  const start = calm ? .45 : now / 900;
  for (let i = 0; i < 2; i++) {
    const angle = start + i * Math.PI;
    ctx.beginPath();
    ctx.ellipse(0, FEET, rx, ry, 0, angle, angle + .65);
    stroke(ctx, CREAM, 3);
  }
}

// A proposed switch gets cyan brackets around the fighter. Keep the gold
// ground ring on the actual lock right up to release.
function selectionBrackets(ctx, actor, f) {
  const width = actor.rideSize ? 59 : 39;
  const x = X(f.x), y = Y(f.y);
  ctx.save();
  // A longbow or rifle can reach farther than a phone camera can show.
  // Put a named arrow at the edge instead of bracketing an unrelated hero.
  if (x < 0 || x > VW || y < 0 || y > VH) {
    const cx = clamp(x, 22, VW - 22), cy = clamp(y, 22, VH - 22);
    pill(ctx, actor.tag.name, clamp(x, 130, VW - 130), clamp(y, 62, VH - 62),
      AIM, INK, INK, '1000 15px Nunito, sans-serif');
    ctx.translate(cx, cy);
    ctx.rotate(Math.atan2(y - cy, x - cx));
    ctx.beginPath();
    ctx.moveTo(13, 0); ctx.lineTo(-10, 11); ctx.lineTo(-5, 0); ctx.lineTo(-10, -11); ctx.closePath();
    ctx.fillStyle = AIM; ctx.fill(); stroke(ctx, INK, 4);
    ctx.restore();
    return false;
  }
  ctx.beginPath();
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    ctx.moveTo(x + sx * (width - 14), y + sy * 38);
    ctx.lineTo(x + sx * width, y + sy * 38);
    ctx.lineTo(x + sx * width, y + sy * 24);
  }
  stroke(ctx, INK, 8); stroke(ctx, AIM, 4);
  ctx.restore();
  return true;
}

function paintFighter(ctx, actor, f, now, calm, targeted, pass = 0) {
  const x = X(f.x), y = Y(f.y);
  const dodging = f.dodgeUntil > now, shield = (f.block && f.blockUntil > now) || f.guardUntil > now;
  const width = hasCab(f.cls) ? 53 : 35;
  ctx.save();
  ctx.translate(x, y);
  if (pass === 2) { paintConditions(ctx, actor, f, now, calm, dodging, shield, width); ctx.restore(); return; }
  if (dodging && !calm && f.dash) {
    ctx.save();
    ctx.rotate(Math.atan2(f.dash.y * SY, f.dash.x * SX));
    ctx.beginPath();
    for (let i = -1; i <= 1; ++i) {
      ctx.moveTo(-80 + i * 10, i * 15); ctx.lineTo(-18, i * 15);
    }
    stroke(ctx, '#40729299', 7); stroke(ctx, '#ecfffed9', 3);
    ctx.restore();
  }
  if (targeted) targetRing(ctx, width, now, calm);
  ctx.beginPath();
  ctx.ellipse(0, FEET, width, 12, 0, 0, TAU);
  ctx.fillStyle = '#14202b55'; ctx.fill();
  stroke(ctx, INK, 8);
  if (!actor.mine) ctx.setLineDash([13, 6]);
  stroke(ctx, actor.tint, 5);
  ctx.setLineDash([]);
  // The ring shows the physical facing even when the player is already
  // aiming the next swing in another direction.
  ctx.save();
  ctx.translate(width * Math.cos(actor.heading), FEET + 12 * Math.sin(actor.heading));
  ctx.rotate(actor.heading);
  ctx.beginPath();
  ctx.moveTo(15, 0); ctx.lineTo(-1, -9); ctx.lineTo(-1, 9); ctx.closePath();
  ctx.fillStyle = actor.tint; ctx.fill(); stroke(ctx, INK, 3);
  ctx.restore();
  if (pass === 1) { ctx.restore(); return; }
  ctx.save();
  if (dodging || !f.hp) ctx.globalAlpha *= .64;
  ctx.translate(0, FEET); ctx.scale(SCALE, SCALE);
  drawClassHero(ctx, actor, 0, 0, now, calm);
  ctx.restore();
  paintConditions(ctx, actor, f, now, calm, dodging, shield, width);
  ctx.restore();
}

function paintConditions(ctx, actor, f, now, calm, dodging, shield, width) {
  if (shield || dodging) {
    const colour = dodging ? '#e4ffff' : '#94e8ff';
    oval(ctx, 0, 0, width + 13, 48, '#9cf3ff25', '#163854ab', 6);
    oval(ctx, 0, 0, width + 13, 48, null, colour, 3);
    if (shield) {
      ctx.save();
      ctx.translate(actor.fx * width, 6);
      ctx.beginPath();
      ctx.moveTo(0, -19); ctx.lineTo(16, -13);
      ctx.quadraticCurveTo(17, 8, 0, 19);
      ctx.quadraticCurveTo(-17, 8, -16, -13);
      ctx.closePath(); ctx.fillStyle = '#4784b3'; ctx.fill(); stroke(ctx, INK, 4);
      ctx.beginPath(); ctx.moveTo(-9, -7); ctx.lineTo(0, -11); ctx.lineTo(9, -7);
      ctx.moveTo(0, -11); ctx.lineTo(0, 9); stroke(ctx, CREAM, 4);
      ctx.restore();
    }
  }
  if (f.rootUntil > now) {
    for (let i = -2; i <= 2; ++i) {
      const k = width * i / 2;
      ctx.beginPath(); ctx.moveTo(k - 9, FEET + 3);
      ctx.quadraticCurveTo(k + 15, FEET - 23, k + 7, FEET - 28);
      stroke(ctx, '#553422', 8); stroke(ctx, '#f5c451', 3);
    }
  }
  if (f.burn && f.burnUntil > now) {
    for (let i = 0; i < 6; ++i) {
      const t = ((calm ? 0 : now / 520) + i * .37) % 1;
      oval(ctx, (i % 2 ? 1 : -1) * (width - 4 - 6 * t), FEET - 47 * t,
        5 - 3 * t, 8 - 4 * t, GOLD, '#c54220', 2.5);
    }
  }
}

// A solid ring and down arrow always mark the local player. Opponents
// have segmented rings, also distinguishable without relying on colour.
// Above each fighter: a name pill (with a cosmetic title and badge when the
// fighter carries a `look`), an Auto tag, then life and SP bars. Ranked
// rewards arrive as ids ('title-gold', 'badge-jade', 'frame-merlion'):
// the title shows by name, a ranked badge as a star and a frame as the
// pill's edge in its tier's colour. The RPG combat level rides in the pill.
const FRAME_EDGE = { gold: GOLD, silver: '#d9e2e8', bronze: '#d89a63', mint: HOME, rose: '#ff9db8', petrol: '#2b6559',
  jade: '#5fbf8f', merlion: '#2b6559' };

function pill(ctx, text, x, y, fill, edge, colour, font) {
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width) + 14;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x - w / 2, y - 9, w, 18, 9);
  else ctx.rect(x - w / 2, y - 9, w, 18);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = edge; ctx.stroke();
  ctx.fillStyle = colour;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + .5);
  return w;
}

export function nameTag(name, look) {
  const short = s => { const t = String(s || '').trim(); return t.length > 16 ? t.slice(0, 15) + '…' : t; };
  const ranked = id => describeCosmetic(id);
  const badge = typeof look?.badge === 'string' && look.badge.trim()
    ? (ranked(look.badge) ? '★' : short(look.badge).slice(0, 3)) : '';
  const frame = ranked(look?.frame)?.tier || look?.frame;
  const level = Number.isFinite(look?.combatLevel) && look.combatLevel >= 1 ? Math.floor(look.combatLevel) : 0;
  return { name: short(name) || 'Fighter', title: short(cosmeticName(look?.title)), badge,
    edge: FRAME_EDGE[frame] || null, level };
}

function marker(ctx, actor, f, now, offset, targeted, selecting) {
  const x = X(f.x), y = Math.max(46, Y(f.y) - 68 + offset);
  const out = !(f.hp > 0) || !!f.outAt;
  ctx.save();
  ctx.translate(x, y);
  const tag = actor.tag;
  const label = tag.name + (tag.level ? ' · Cb ' + tag.level : '') + (out ? ' · Out' : '');
  const fill = selecting ? AIM : actor.mine ? HOME : out ? '#d8d2c6' : CREAM;
  const w = selecting
    ? pill(ctx, tag.name, clamp(x, 100, VW - 100) - x, -27, fill, INK, INK, '1000 15px Nunito, sans-serif')
    : pill(ctx, (tag.badge ? tag.badge + ' ' : '') + label, 0, -27, fill, tag.edge || INK, INK, '900 12px Nunito, sans-serif');
  if (!actor.mine && !out && !selecting) {
    // A coloured dot on the pill says which side the fighter is on.
    oval(ctx, -w / 2 + 1, -27, 5, 5, actor.tint, INK, 2);
  }
  if (f.auto && !out && !selecting) pill(ctx, 'Auto', w / 2 + 17, -27, '#8fdcac', INK, INK, '900 10px Nunito, sans-serif');
  if (tag.title && !selecting) {
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeText(tag.title, 0, -43);
    ctx.fillStyle = GOLD; ctx.fillText(tag.title, 0, -43);
  }
  if (casting(f.cast, now)) {
    const progress = (now - f.cast.start) / (f.cast.hit - f.cast.start);
    ctx.beginPath();
    ctx.moveTo(-31, -11); ctx.lineTo(31, -11);
    stroke(ctx, INK, 9);
    ctx.beginPath();
    ctx.moveTo(-31, -11); ctx.lineTo(-31 + 62 * progress, -11);
    stroke(ctx, GOLD, 5);
  }
  ctx.beginPath();
  ctx.moveTo(-31, 0); ctx.lineTo(31, 0);
  stroke(ctx, INK, 14);
  if (f.hp > 0) {
    ctx.beginPath(); ctx.moveTo(-31, 0); ctx.lineTo(-31 + 62 * f.hp / MAX_HP, 0);
    stroke(ctx, actor.tint, 8);
  }
  if (!out) {
    ctx.beginPath(); ctx.moveTo(-31, 9); ctx.lineTo(31, 9);
    stroke(ctx, INK, 7);
    if (f.sp > 0) {
      ctx.beginPath(); ctx.moveTo(-31, 9); ctx.lineTo(-31 + 62 * Math.min(1, f.sp / MAX_SP), 9);
      stroke(ctx, '#9bdcff', 3);
    }
  }
  if (actor.mine) {
    ctx.beginPath();
    ctx.moveTo(-11, 15); ctx.lineTo(11, 15); ctx.lineTo(0, 26); ctx.closePath();
    ctx.fillStyle = actor.tint; ctx.fill(); stroke(ctx, INK, 3);
  } else if (targeted || selecting) {
    // A notched pointer stays visible above a melee scrum even when the
    // other fighters cover most of the ring on the ground.
    ctx.beginPath();
    ctx.moveTo(-12, 16); ctx.lineTo(0, 20); ctx.lineTo(12, 16); ctx.lineTo(0, 31); ctx.closePath();
    ctx.fillStyle = selecting ? AIM : AMBER; ctx.fill(); stroke(ctx, INK, 3);
  }
  if (f.expose && f.exposeUntil > now) {
    ctx.beginPath();
    for (const s of [-1, 1]) {
      ctx.moveTo(s * 50, -9); ctx.lineTo(s * 42, 0); ctx.lineTo(s * 50, 9);
    }
    stroke(ctx, INK, 8); stroke(ctx, GOLD, 4);
  }
  ctx.restore();
}

// At grappling distance the depth order can alternate every server tick.
// Keep the markers in the same order through a small crossover, then ease
// the offset alone. Life, cast progress and the actual actors remain live.
function stackLabels(actors, fighters, front, now, calm) {
  if (fighters.length !== 2) return;
  const a = fighters[0], b = fighters[1];
  const overlap = clamp((106 - Math.abs(X(a.x) - X(b.x))) / 28, 0, 1);
  const dy = Y(a.y) - Y(b.y);
  if (Math.abs(dy) < 5 && overlap && actors[0].front != null) front = actors[0].front;
  const spacing = casting(fighters[front].cast, now) ? 38 : 26;
  const gap = front === 0 ? dy : -dy;
  const offset = overlap * Math.max(0, spacing - gap);
  actors[0].front = front;
  for (const [i, actor] of actors.entries()) {
    const dt = now - actor.labelTime;
    const target = (i === front ? .65 : -.35) * offset;
    actor.labelY = calm || !(dt >= 0 && dt < 200) ? target
      : target + (actor.labelY - target) * Math.exp(-dt / 42);
    actor.labelTime = now;
  }
}

// The hit test follows the arrow on the ground. The painted arrow can
// leave a raised bow and travel above it. Beams and falling spells also
// track that moving point, never the far end of an unspent shot.
function projectile(ctx, actor, p, now, calm, detail) {
  const age = now - p.start;
  if (age < 0 || now >= p.end) return;
  const duration = p.end - p.start;
  const x = X(p.ox + p.vx * age / 1000), y = Y(p.oy + p.vy * age / 1000);
  if (x < 8 || x > VW - 8 || y < 0 || y > VH) return;
  if (!p.tail) oval(ctx, x, y + FEET, 11, 4, '#183c4088', actor.tint, 2);
  const cls = actor.classId, weapon = CLASS_BY_ID[cls].weapon;
  const skill = actor.skills[p.key];
  const volley = actor.shot?.at === p.start ? actor.shot.volley : arenaVolley(cls, weapon, skill.id);
  const thrown = volley.kind === 'shuriken' ? starterWeapon(cls) : null;
  const release = p.followUp ?? volley.releases[actor.shot?.first ?? 0] ?? { magic: volley.magic };
  ctx.save();
  const scale = 1.9;
  ctx.scale(scale, scale);
  const m = ctx.getTransform();
  const ex = X(p.ox + p.vx * duration / 1000) / scale;
  const ey = Y(p.oy + p.vy * duration / 1000) / scale;
  const heading = Math.atan2(p.vy * SY, p.vx * SX);
  // Each released hand is captured once in device pixels. Reproject it
  // with the camera so strafing cannot drag a trail across the arena.
  // A fishing line is still attached to its moving rod.
  const rod = volley.rodTip?.x != null ? volley.rodTip : null;
  if (!rod && release.hand?.x != null) {
    release.origin ??= {
      x: ((release.hand.x - m.e) * scale / m.a - OX) / SX,
      y: ((release.hand.y - m.f) * scale / m.d - OY) / SY,
    };
  }
  const sx = rod ? (rod.x - m.e) / m.a
    : release.origin ? X(release.origin.x) / scale : X(p.ox) / scale + 12 * Math.cos(heading);
  const sy = rod ? (rod.y - m.f) / m.d
    : release.origin ? Y(release.origin.y) / scale : Y(p.oy) / scale + 12 * Math.sin(heading);
  const shot = arenaShot(weapon, volley.kind, sx, sy, ex, ey, p.vx, p.vy, skill.id, thrown, release);
  const art = classAttackArt(cls);
  shot.color ??= art.color;
  shot.fromCaster = shot.kind === 'bullet';
  shot.skillFlight = p.key !== 'Z';
  const accent = detail && !calm && shot.skillFlight ? { colour: art.color, light: art.bright } : null;
  if (!p.tail) { shot.ex = ex; shot.ey = ey; }
  const dx = shot.ex - sx, dy = shot.ey - sy;
  const along = ((x / scale - sx) * dx + (y / scale - sy) * dy) / (dx * dx + dy * dy || 1);
  const t = p.tail ? age / duration : clamp(along, .02, .999);
  // A burst shares a single collision. Keep the leading shot on the
  // simulation's path and stagger extra rounds just behind it.
  const count = calm ? 1 : shot.burst || 1;
  shot.burst = 1;
  shot.contact = 0;
  shot.maxLife = duration;
  // Let ordinary bolts and their trails sample the same arc. Only beams and
  // target-bound spells need their centre pinned to the live collision point.
  const pinned = shot.el === 'judgement' || shot.el === 'sanctuary';
  const pose = shot.kind === 'bolt' && (pinned || shot.el === 'radiance')
    ? { x: sx + dx * t, y: sy + dy * t } : null;
  if (pose && pinned) {
    shot.ex = pose.x; shot.ey = pose.y;
  }
  for (let i = 0; i < count; ++i) {
    const u = t - i * 29 / duration;
    if (u < 0) break;
    drawFlight(ctx, shot, u, { pose, calm, detail, accent, rodTip: volley.rodTip });
  }
  ctx.restore();
}

// A short-range hit may launch and land within one server snapshot.
// Retain a brief visual follow-through without adding a damage event.
function shortFlight(ctx, actor, event, now, calm, detail, followUp) {
  const dx = event.tx - event.x, dy = event.ty - event.y;
  const distance = Math.hypot(dx, dy);
  const duration = 135;
  const speed = Math.min(event.speed, 1100);
  projectile(ctx, actor, {
    key: event.key, tail: true, start: event.at, end: event.at + duration, followUp,
    ox: event.x, oy: event.y, vx: distance ? dx / distance * speed : actor.fx * speed,
    vy: distance ? dy / distance * speed : 0,
  }, followUp ? event.at + (now - followUp.at) : now, calm, detail);
}

// A projectile's caster can already be running the other way on contact.
// The launch preserves the aim even after a guard cancels their recovery.
function impactAngle(actor, event, cast, events) {
  if (cast?.key === event.key && cast.hit <= event.at) {
    // An off-centre melee strike still meets the near edge of the shield.
    if (!cast.projectile) {
      const dx = event.x - (cast.tx - cast.reach * cast.ax);
      const dy = event.y - (cast.ty - cast.reach * cast.ay);
      if (Math.hypot(dx, dy) > 1) return Math.atan2(SY * dy, SX * dx);
    }
    return Math.atan2(SY * cast.ay, SX * cast.ax);
  }
  for (let i = events.length - 1; i >= 0; --i) {
    const e = events[i];
    if (e.at > event.at || e.seat !== event.seat || e.key !== event.key) continue;
    if (e.type === 'launch') return Math.atan2(SY * (e.ty - e.y), SX * (e.tx - e.x));
    if (e.type === 'cast') break;
  }
  return Math.atan2(SY * (event.y - actor.y), SX * (event.x - actor.x));
}

function impact(ctx, actor, event, age, calm, detail, angle = 0, guardOnly = false) {
  const { key, type } = event;
  const stage = type === 'hit' ? 'hit' : 'support';
  const skill = actor.skills[key], cls = actor.classId;
  const weaponType = CLASS_BY_ID[cls].weapon;
  const art = classAttackArt(cls, skill, stage, weaponType);
  const mark = { ...art, key, weaponType, stage, flourish: skillFlourish(skill, stage),
    size: key === 'B' ? 1.3 : 1, angle };
  ctx.save();
  ctx.translate(X(event.x), Y(event.y));
  // A fully absorbed hit should glance off the guard, not cut through the
  // defender. Partial blocks show both the rim and the attacker's mark.
  if (event.blocked) {
    const t = age / 310, lift = calm || !detail ? 0 : Math.sin(Math.PI * t);
    ctx.save();
    ctx.rotate(angle);
    ctx.globalAlpha *= 1 - t * t;
    ctx.beginPath();
    ctx.arc(0, 0, 38 + 7 * lift, Math.PI - .79, Math.PI + .79);
    stroke(ctx, '#183958', 10); stroke(ctx, '#4fc5f7', 6); stroke(ctx, '#e9ffff', 2.5);
    if (lift > 0) {
      ctx.beginPath();
      for (let i = -1; i <= 1; ++i) {
        ctx.moveTo(-47 - t * 12, i * (16 + t * 6));
        ctx.lineTo(-47 - t * 12 - 14 * lift, i * (16 + t * 6 + lift * 12));
      }
      stroke(ctx, '#e9ffff', 3);
    }
    ctx.restore();
  }
  ctx.scale(2, 2);
  if (!guardOnly && (!event.blocked || event.damage)) drawClassAttack(ctx, mark, 0, -5, age / 310, !detail, calm);
  ctx.restore();
}

function number(ctx, event, age, calm, compact, row) {
  let colour = CREAM, text;
  if (event.type === 'miss') text = event.label || 'Miss';
  else if (event.type === 'pickup' && !event.heal) text = PICKUPS[event.kind]?.name || 'Pickup';
  else if (event.heal) { text = '+' + event.heal; colour = HOME; }
  else if (event.damage) {
    text = '−' + event.damage;
    colour = event.type === 'burn' ? '#ffbb73' : event.key === 'B' ? GOLD : '#ffdada';
  } else if (event.blocked) { text = 'Blocked'; colour = '#b4f5ff'; }
  else return;
  ctx.save();
  ctx.font = compact ? '1000 36px Nunito, sans-serif' : '1000 28px Nunito, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const half = ctx.measureText(text).width / 2 + 6;
  const x = clamp(X(event.x), half, VW - half);
  const anchor = Y(clamp(event.y, 0, FIELD.height));
  const y = anchor - 100 - row * (compact ? 38 : 31);
  ctx.globalAlpha = clamp((780 - age) / 270, 0, 1);
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.fillStyle = colour;
  const top = y < 24 ? Math.min(VH - 24, anchor + 72 + row * 36) : Math.max(24, y - (calm ? 0 : age / 21));
  ctx.strokeText(text, x, top); ctx.fillText(text, x, top);
  ctx.restore();
}

// users: each seat's display name. A fighter may carry an optional `look`
// ({ title, badge, outfit, frame } strings, the cosmetics a player brings
// from the world); the title, badge and frame go on the name pill.
export function mountLiveStage(canvas, seat, users = [], arena3D, mobile = false) {
  if (typeof Image === 'undefined') return { update() {}, destroy() {}, viewRect };
  const calm = motionReduced(), detail = !canvas.closest('.low-fx');
  // On the full-screen battleground scene (pvpScene.js) the field takes the
  // screen's own shape, however tall, rather than a letterbox.
  const fill = !!canvas.closest('.pvp-scene');
  const ctx = canvas.getContext('2d');
  // The previous frame just updated the HUD. Reading clientWidth here
  // would force a layout before every draw on some mobile browsers.
  let size;
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(([entry]) => {
    size = entry.contentRect;
  }) : null;
  observer?.observe(canvas);
  const backdrop = canvas.ownerDocument.createElement('canvas');
  const layers = ['skyline-far', 'skyline-mid', 'skyline', 'foreground'].map(slot => {
    const img = new Image();
    img.src = titleArtSrc(slot);
    return img;
  });
  let painted = -1, closed = false, actors, art, failedView;
  const track = {};
  const budget = mobile ? new MobileBattleBudget() : null;
  let lastPaint = -Infinity;
  function update(state, now, input) {
    if (closed || !ctx) return;
    const start = budget ? performance.now() : 0;
    const w = Math.round(size?.width ?? canvas.clientWidth);
    const h = Math.round(size?.height ?? canvas.clientHeight);
    if (!w) return;
    const court = (state.map || 'court') === 'court';
    VW = court ? 1000 : Math.round(clamp(w * 1.65, 560, 1000));
    // A taller canvas (portrait phones) shows more of the battleground.
    VH = court ? 400 : Math.round(clamp(VW * (h || w * .4) / w, VW * .4, VW * .8));
    if (fill && !court) {
      // A tall phone keeps the same zoom across, up to 1000 units down;
      // past that it zooms in a little so the map never runs out.
      const ratio = (h || w * .4) / w;
      VH = Math.round(VW * ratio);
      if (VH > 1000) { VH = 1000; VW = Math.round(VH / ratio); }
    }
    TOP = fill && !court ? 90 + Math.round(VH * .16) : 90;
    // Scale the drawing surfaces together without changing VW, VH or the
    // inverse projection used by aim and target selection.
    const level = budget?.level || 0;
    const device = globalThis.devicePixelRatio || 1;
    const base = mobile ? Math.min(device, 1.6, Math.sqrt(1240000 / (w * (h || w * .4)))) : device;
    const density = mobileBattleDpr(base, w, h || w * .4, level);
    const resolution = clamp(w * density / VW, .8, detail ? 2 : 1);
    const width = Math.round(resolution * VW), height = Math.round(resolution * VH);
    const ready = layers.filter(img => img.complete).length;
    camera(state, seat, track, now, calm);
    if (!court && !art) art = createLiveArt(FIELD.id, { sx: SX, sy: SY, feet: FEET, detail, calm });
    if (court && (canvas.width !== width || canvas.height !== height || ready !== painted)) {
      canvas.width = backdrop.width = width;
      canvas.height = backdrop.height = height;
      const bg = backdrop.getContext('2d');
      bg.scale(width / 1000, height / 400);
      paintCourt(bg, layers);
      painted = ready;
    }
    const { fighters, events, projectiles } = state;
    actors ??= fighters.map(({ cls, x, y }, i) => ({
      classId: cls, x, y, fx: i ? -1 : 1, phase: i * 701, gait: { phase: 0 },
      mine: i === seat,
      tag: nameTag(i === seat ? 'You' : users[i], fighters[i].look),
      tint: i === seat ? HOME : (fighters[i].team ?? i) === (fighters[seat].team ?? seat) ? ALLY : AWAY,
      rideSize: hasCab(cls) ? 41 : cls === 'delivery_rider' ? 48 : null,
      skills: Object.fromEntries(moveKeysFor(cls).map(k => [k, duelSkill(cls, k)])),
    }));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (court) ctx.drawImage(backdrop, 0, 0);
    ctx.scale(width / VW, height / VH);
    // Keep the static map at one density through all quality changes so a
    // dropped frame never forces an expensive repaint of the entire field.
    if (!court) paintMap(ctx, { ...state, seat }, now, art, mobile ? 1 : resolution, calm);
    ctx.lineCap = ctx.lineJoin = 'round';
    const me = fighters[seat], aim = facing(me, input);
    const target = input?.lockSeat, rival = fighters[target];
    const lockSeat = state.winner == null && me.hp > 0 && rival?.hp > 0 && !rival.outAt &&
      actors[target].tint === AWAY ? target : null;
    const held = input?.held;
    const preview = state.winner == null && me.hp > 0 && !input?.cancel
      ? held || liveAim(state, seat, input?.key || 'Z', aim) : null;
    const locked = casting(me.cast, now) && me.cast.attack;
    // Preserve the committed lane in front of the preview. Only one
    // outline is needed if the player's next aim still matches that lane.
    if (held) heldArea(ctx, me, held);
    else if (preview?.attack && (!locked || preview.reach !== me.cast.reach ||
      Math.abs(aim.ax - me.cast.ax) + Math.abs(aim.ay - me.cast.ay) > .01)) {
      telegraph(ctx, me, preview, aim, HOME);
    } else if (preview && !preview.attack && !casting(me.cast, now)) selfAim(ctx, me, HOME);
    for (const [i, actor] of actors.entries()) {
      const f = fighters[i], c = f.cast;
      pose(actor, f, actor.mine ? aim : facing(f), now, calm);
      if (casting(c, now)) {
        const progress = (now - c.start) / (c.hit - c.start);
        if (c.attack) telegraph(ctx, f, c, c, actor.tint, progress);
        else selfAim(ctx, f, actor.tint, progress);
      }
    }
    // Paint from the back of the field to the front.
    const order = fighters.map((_, i) => i).sort((a, b) => fighters[a].y - fighters[b].y);
    const front = order.at(-1);
    // Cover stands up from the ground, so it is sorted with the fighters by
    // its front edge. It turns see-through while it hides you or an ally.
    const scene = order.map(i => ({ y: fighters[i].y, i }));
    if (art) {
      for (const piece of art.layout) {
        const r = piece.rect, left = X(r.x), right = X(r.x + r.w), base = Y(piece.front) + FEET;
        if (right < -120 || left > VW + 120 || base < -20 || base - 200 > VH) continue;
        const rise = art.height(piece);
        const fade = actors.some((a, i) => {
          const f = fighters[i];
          if (a.tint === AWAY || f.y >= piece.front) return false;
          const fx = X(f.x), fy = Y(f.y) + FEET - 30;
          return fx > left - 24 && fx < right + 24 && fy > base - rise;
        });
        scene.push({ y: piece.front, piece, fade });
      }
      scene.sort((a, b) => a.y - b.y);
    }
    let layer = null;
    const paint3d = arena3D?.();
    if (paint3d && paint3d !== failedView) {
      try {
        layer = paint3d({ actors, fighters, scene, now, calm, detail, events, projectiles,
          w: VW, h: VH, sx: SX, sy: SY, ox: OX, oy: OY + FEET, resolution, mobileLevel: level });
      } catch (error) {
        // The live match, inputs and network clock continue on a lost context.
        failedView = paint3d;
        console.warn('Match rendering continued in 2.5D', error);
      }
    }
    for (const item of scene) {
      if (item.piece && layer) continue;
      if (item.piece) { art.cover(ctx, item.piece, X, Y, item.fade); continue; }
      const i = item.i, f = fighters[i], c = f.cast;
      const actor = actors[i];
      if (!layer && detail && !calm && c && f.hp > 0) {
        if (casting(c, now) && c.key !== 'Z') castSeal(ctx, actor, f, c, now);
        if (c.attack && !c.projectile && now >= c.hit) meleeRelease(ctx, actor, c, now - c.hit);
      }
      paintFighter(ctx, actor, f, now, calm, i === lockSeat, layer ? 1 : 0);
      if ((!layer || calm || !detail) && c && !c.attack && c.key !== 'G' && now >= c.hit && now < c.hit + 310) {
        impact(ctx, actor, { type: 'support', key: c.key, x: f.x, y: f.y }, now - c.hit, calm, detail);
      }
    }
    if (layer) {
      ctx.drawImage(layer, 0, 0, VW, VH);
      for (const i of order) paintFighter(ctx, actors[i], fighters[i], now, calm, false, 2);
    } else for (const p of projectiles) projectile(ctx, actors[p.seat], p, now, calm, detail);
    for (let i = events.length - 1; i >= 0; --i) {
      const event = events[i], age = now - event.at;
      if (age < 0 || age >= 780) continue;
      const actor = actors[event.seat];
      if (event.type === 'launch') {
        if (layer) continue;
        if (age < 135 && !projectiles.some(p => p.id === event.id)) shortFlight(ctx, actor, event, now, calm, detail);
        // The second pistol or star often leaves after the first has
        // already landed. Its clock belongs to the other hand's marker.
        const shot = actor.shot;
        const second = shot?.at === event.at && shot.volley.releases[1 - shot.first];
        if (second && now - second.at < 135) shortFlight(ctx, actor, event, now, calm, detail, second);
      } else if (event.type === 'hit' && age < 310 && actor) {
        const angle = impactAngle(actor, event, fighters[event.seat].cast, events);
        impact(ctx, actor, event, age, calm, detail, angle, !!layer && !calm && detail && event.key !== 'Z');
      }
    }
    // Keep the manual sight and life/cast bars above all contact effects.
    if (input?.cancel) stopMark(ctx, X(me.x), Y(me.y) + FEET);
    else if (held) heldSight(ctx, me, aim, held);
    else if (preview?.attack) sight(ctx, me, aim, preview.reach);
    // Stack markers when two duellists close to grappling distance.
    stackLabels(actors, fighters, front, now, calm);
    const choice = input?.choiceSeat;
    const selected = held && actors[choice]?.tint === AWAY && fighters[choice].hp > 0 && !fighters[choice].outAt ? choice : null;
    for (const [i, actor] of actors.entries()) {
      if (i !== selected) marker(ctx, actor, fighters[i], now, actor.labelY || 0, i === lockSeat, false);
    }
    if (selected != null) {
      const f = fighters[selected];
      if (selectionBrackets(ctx, actors[selected], f)) {
        marker(ctx, actors[selected], f, now, actors[selected].labelY || 0, selected === lockSeat, true);
      }
    }
    const rows = fighters.map(() => 0);
    for (let i = events.length - 1; i >= 0; --i) {
      const event = events[i], age = now - event.at;
      if (age < 0 || age >= 780 || event.type === 'cast' || event.type === 'launch') continue;
      const target = event.target ?? (event.type === 'heal' || event.type === 'recoil' ? event.seat : 1 - event.seat);
      if (actors[event.seat] && target in rows) number(ctx, event, age, calm, w < 550, rows[target]++);
    }
    if (budget) {
      budget.sample(start - lastPaint, performance.now() - start, 60, fighters.length >= 4 ? 1 : 0);
      lastPaint = start;
    }
  }
  return {
    update,
    viewRect,
    destroy() {
      closed = true;
      observer?.disconnect();
      actors = null;
      art?.destroy();
      art = null;
      layers.length = 0;
      backdrop.width = backdrop.height = 0;
    },
  };
}
