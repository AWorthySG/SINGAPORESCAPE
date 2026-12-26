import { TILE } from '../config.js';
import { liftPx } from '../game/relief.js';
import { babyArt } from './babyArt.js';

// Paint each pose once. On the map, use heavier lines and skip fine cheek hatching.
const portraits = new Map();
function portrait(face, step, small) {
  const key = face + ':' + step + (small ? ':field' : ':portrait');
  const old = portraits.get(key);
  if (old) return old;
  if (typeof document === 'undefined' || typeof Path2D === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const pixels = small ? 96 : 320;
  canvas.width = canvas.height = pixels;
  const g = canvas.getContext('2d');
  if (!g) return null;
  g.scale(pixels / 160, pixels / 160);
  g.lineCap = g.lineJoin = 'round';
  babyArt((d, fill, edge, width) => {
    const path = new Path2D(d);
    if (fill) { g.fillStyle = fill; g.fill(path); }
    if (edge) { g.strokeStyle = edge; g.lineWidth = width; g.stroke(path); }
  }, face, step, small);
  portraits.set(key, canvas);
  return canvas;
}

export function drawBaby(ctx, cx, cy, { time = 0, size = 32, calm = false, moving = false, need, last, lastMatched, cooldown } = {}) {
  const justCared = !!last && (cooldown ?? 0) > 6;
  const sleepy = !moving && (justCared ? last === 'nap' : need === 'nap');
  const face = sleepy ? 'sleep' : justCared && lastMatched ? 'joy' : 'smile';
  const gait = calm ? 0 : Math.sin(time * (moving ? .018 : .0036));
  const step = moving && face === 'smile' && Math.abs(gait) > .35 ? Math.sign(gait) : 0;
  const img = portrait(face, step, size <= 48);
  if (!img) return;
  const hop = moving ? Math.abs(gait) * size * .065 : gait * size * .018;
  ctx.save();
  ctx.translate(cx, cy - hop);
  ctx.rotate(gait * (moving ? .085 : .02) + (sleepy ? -.09 : 0));
  ctx.drawImage(img, -size / 2, -size / 2, size, size);
  ctx.restore();
}

const trails = new WeakMap();
const steps = [[1,0],[-1,0],[1,1],[-1,1],[0,1],[1,-1],[-1,-1],[0,-1]];
// Follow a step behind without becoming an NPC, an attack target or a tile
// blocker. Stay ashore when the hero dives. Never replace the active pet.
export function followBaby(game, time) {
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
  return { f, b, distance };
}

export function babyDrawable(game, ctx, ox, oy, time, calm) {
  const baby = followBaby(game, time);
  if (!baby) return null;
  const { f, b, distance } = baby;
  const lift = liftPx(game.world.relief, f.px, f.py);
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
