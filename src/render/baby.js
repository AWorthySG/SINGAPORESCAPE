import { TILE } from '../config.js';
import { liftPx } from '../game/relief.js';

// The same little A-Worthling sits in the Parenting window and walks beside
// the player. The small fixed set of faces shares a cache at portrait resolution.
const portraits = new Map();
const navy = '#312d47', apricot = '#eca071';
function portrait(face) {
  const old = portraits.get(face);
  if (old) return old;
  if (typeof document === 'undefined' || typeof Path2D === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 192;
  const g = canvas.getContext('2d');
  if (!g) return null;
  g.scale(2, 2);
  g.lineCap = g.lineJoin = 'round';
  function fill(p, colour, edge, w) {
    if (colour) { g.fillStyle = colour; g.fill(p); }
    if (edge) { g.strokeStyle = edge; g.lineWidth = w; g.stroke(p); }
  }
  const path = (d, colour, edge = navy, w = 2.9) => fill(new Path2D(d), colour, edge, w);
  const spot = (x, y, a, b, colour, edge, w = 2.7, tilt = 0) => {
    const o = new Path2D(); o.ellipse(x, y, a, b, tilt, 0, Math.PI * 2); fill(o, colour, edge, w);
  };
  const egg = g.createRadialGradient(37, 25, 6, 46, 37, 36);
  egg.addColorStop(0, '#fffef0'); egg.addColorStop(.65, '#fff2cf'); egg.addColorStop(1, '#efb07c');
  const romper = g.createLinearGradient(48, 51, 48, 86);
  romper.addColorStop(0, '#80f1d7'); romper.addColorStop(.48, '#40bfb2'); romper.addColorStop(1, '#277181');
  spot(34, 83, 9, 6.8, apricot, navy, 3, -.4);
  spot(61, 83, 9, 6.8, apricot, navy, 3, .4);
  spot(33, 81, 5, 3.1, '#ffdfa0');
  spot(62, 81, 5, 3.1, '#ffdfa0');
  path('M22 51 Q14 82 44 85 Q80 88 74 52 Z', romper);
  path('M23 67 Q48 88 73 67 Q62 86 43 82 Q30 80 23 67', '#20607b65', null);
  // A peach bib, stitched with a tiny gold star.
  path('M28 55 Q28 76 46 77 Q65 77 68 55Z', '#fa9775', '#793e49', 2.2);
  path('M47 59L50 64L56 65L52 69L53 74L47 71L42 74L43 68L39 64L45 64Z', '#ffe77d', '#994932', 1.6);
  path('M47 9 C22 9 10 37 16 52 C22 69 74 69 80 50 C85 33 69 9 47 9Z', egg, navy, 3.7);
  path('M25 31 Q29 21 38 18', null, '#fffdf4', 4);
  path('M43 11 Q32 7 42 3 Q54 1 57 11 Q45 5 46 11', '#f2b639', navy, 2.6);
  path('M48 17V29 M43 21H53', null, navy, 3.5);
  for (const x of [26, 70]) {
    spot(x, 49, 7.4, 4.4, '#fa907e');
    spot(x - 2, 48, 2, 1.25, '#ffd5aa');
  }
  if (face === 'sleep') {
    path('M28 40Q34 47 39 40M57 40Q62 47 68 40', null, navy, 3.2);
    spot(48, 51, 2.3, 2.6, navy);
  } else {
    if (face === 'joy') path('M28 43Q34 32 39 43M57 43Q62 32 68 43', null, navy, 3.4);
    else for (const x of [34, 62]) {
      spot(x, 41, 4.2, 5.9, navy);
      spot(x - .9, 38.6, 1.6, 1.6, '#fffce2');
    }
    path('M41 49Q48 52 55 49 Q54 58 48 58 Q42 58 41 49Z', '#9d4b55', navy, 2.2);
    spot(48, 55, 3.3, 1.8, '#ff9b93');
  }
  const lift = face === 'joy' ? -10 : 0;
  spot(22, 65 + lift, 7.8, 9.3, egg, navy, 2.9, -.58);
  spot(74, 65 + lift, 7.8, 9.3, egg, navy, 2.9, .58);
  spot(20, 62 + lift, 4, 3, '#fff4d2');
  spot(73, 61 + lift, 4, 3, '#fff4d2');
  portraits.set(face, canvas);
  return canvas;
}

export function drawBaby(ctx, cx, cy, { time = 0, size = 32, calm = false, moving = false, need, last, lastMatched, cooldown } = {}) {
  const justCared = !!last && (cooldown ?? 0) > 6;
  const blink = !calm && time % 3550 > 3420;
  const sleepy = !moving && (justCared ? last === 'nap' : need === 'nap');
  const face = sleepy || blink ? 'sleep' : justCared && lastMatched ? 'joy' : 'smile';
  const img = portrait(face);
  if (!img) return;
  const gait = calm ? 0 : Math.sin(time * (moving ? .018 : .0036));
  const hop = moving ? Math.abs(gait) * size * .13 : gait * size * .022;
  ctx.save();
  ctx.translate(cx, cy - hop);
  ctx.rotate(gait * (moving ? .13 : .025) + (sleepy ? -.11 : 0));
  ctx.drawImage(img, -size / 2, -size / 2, size, size);
  ctx.restore();
}

const trails = new WeakMap();
const steps = [[1,0],[-1,0],[1,1],[-1,1],[0,1],[1,-1],[-1,-1],[0,-1]];
// Follow a step behind without becoming an NPC, an attack target or a tile
// blocker. Stay ashore when the hero dives. Never replace the active pet.
export function babyDrawable(game, ctx, ox, oy, time, calm) {
  const p = game.player, b = game.parenting, world = game.world;
  if (!b?.visible || !p?.alive || !world?.isBlocked) return null;
  const pet = game.pets?.follower;
  let f = trails.get(b);
  if (!f) { f = {}; trails.set(b, f); }
  if (p.x !== f.x || p.y !== f.y || pet?.x !== f.petX || pet?.y !== f.petY) {
    const free = (x, y) => !world.isBlocked(x, y) && !(pet?.x === x && pet.y === y)
      && !world.objectAt?.(x, y)?.def?.verb;
    const follow = Math.max(Math.abs(f.x - p.x), Math.abs(f.y - p.y)) === 1 && free(f.x, f.y);
    const target = follow ? [f.x - p.x, f.y - p.y] : steps.find(([dx, dy]) => free(p.x + dx, p.y + dy));
    const [dx, dy] = target || [.46, .26];
    f.tx = (p.x + .5 + dx) * TILE; f.ty = (p.y + .5 + dy) * TILE;
    f.x = p.x; f.y = p.y; f.petX = pet?.x; f.petY = pet?.y;
  }
  const distance = Math.hypot(f.tx - f.px, f.ty - f.py);
  if (!Number.isFinite(distance) || distance > TILE * 4 || time - f.time > 700) {
    f.px = f.tx; f.py = f.ty;
  } else {
    const blend = 1 - Math.exp(-Math.max(0, time - f.time) / 120);
    f.px += (f.tx - f.px) * blend; f.py += (f.ty - f.py) * blend;
  }
  f.time = time;
  const lift = liftPx(world.relief, f.px, f.py);
  const cx = f.px - ox, cy = f.py - oy - lift;
  return { sortY: f.py / TILE - .03, z: 2, lift, draw: () => {
    ctx.save();
    ctx.fillStyle = 'rgba(38,32,56,.24)';
    ctx.beginPath(); ctx.ellipse(cx, cy + 9, 9, 3.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawBaby(ctx, cx, cy - 3, { time, calm, moving: distance > 2, size: 26, need: b.need, last: b.last,
      cooldown: b.cooldown, lastMatched: b.lastMatched });
  } };
}
