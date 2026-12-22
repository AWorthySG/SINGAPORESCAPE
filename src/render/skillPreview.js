import { TILE } from '../config.js';
import { liftPx, tileLift } from '../game/relief.js';
import { creatureBarY, creatureFoot, worldCreatureScale } from './creatureanim.js';

const INK = '#163449', CYAN = '#64f4ef', GOLD = '#ffdb72', RED = '#ff786f';
const TAU = Math.PI * 2;
const centre = n => (n + .5) * TILE;
const edge = radius => (radius + .5) * TILE;

/** Off-screen corners are common on phones. Keep the measurements by the hero. */
export function skillPreviewLabel(aim) {
  if (aim.cancel) return 'Release to cancel';
  const range = aim.reach ? 'Range ' + aim.reach : 'Self';
  // Keep the name near the hero, even when the candidate is at the screen edge.
  if (aim.basic) {
    if (aim.invalid || !aim.foe?.alive) return range + ' · No target';
    return range + ' · ' + (aim.foe.name || aim.foe.def?.name || 'Release to lock');
  }
  let area = '';
  if (aim.round && aim.radius) area = 'Radius ' + aim.radius;
  else if (aim.radius || aim.sweep) {
    const size = 1 + 2 * (aim.radius || aim.reach);
    area = 'Area ' + size + '×' + size;
  } else if (aim.secondary) area = 'Spread ' + aim.secondary + ' tiles';
  else if (aim.pierce) area = 'Pierce';
  else if (aim.cleave) area = 'Cleave';
  return range + (area ? ' · ' + area : aim.reach ? ' tiles' : '') + (aim.invalid ? ' · No target' : '');
}

/** Allow for the complete footprint in the high-detail depth pass. The
 *  reticle and label are painted in the actor pass, outside this buffer. */
export function includeSkillPreview(game, include, lift) {
  const { aim, player } = game;
  const cover = (p, r) => include(centre(p.x), centre(p.y), r, r, r + lift);
  const reach = Math.max(aim.reach || 0, aim.cleave || 0);
  cover(player, Math.max(2 * TILE, edge(reach) + 22));
  if (aim.spot) cover(aim.spot, edge(Math.max(aim.radius || 0, aim.secondary || 0)) + 16);
  const target = aim.foe?.alive ? aim.foe : aim.spot;
  if (target) {
    const extra = aim.pierce === true ? 3.25 : aim.pierce ? aim.pierce.end + aim.pierce.width : 0;
    cover(target, Math.max(3, extra, aim.cleave || 0) * TILE + 18);
  }
}

function outline(ctx, colour, width) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = width + 2;
  ctx.stroke();
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.stroke();
}

// A Chebyshev attack includes the four corner tiles. Only circular fields
// such as smoke use Euclidean distance. The depth camera tilts both for us.
function footprint(ctx, relief, at, radius, colour, kind, round = false) {
  const x = centre(at.x), y = centre(at.y) - tileLift(relief, at.x, at.y);
  const r = round ? radius * TILE : edge(radius);
  ctx.beginPath();
  if (round) ctx.arc(x, y, r, 0, TAU);
  else ctx.rect(x - r, y - r, 2 * r, 2 * r);
  ctx.fillStyle = colour + (kind === 'range' ? '13' : kind === 'secondary' ? '22' : '38');
  ctx.fill();
  if (kind === 'range') ctx.setLineDash([12, 7]);
  if (kind === 'secondary') ctx.setLineDash([4, 6]);
  outline(ctx, colour, kind === 'secondary' ? 1.6 : 2.8);
  ctx.setLineDash([]);
}

// The thrust starts on the player. Projectiles can instead pierce a strip
// starting near the target. Both are measured from the actual combat tiles.
function piercePath(ctx, relief, p, foe, pierce, colour) {
  const dx = foe.x - p.x, dy = foe.y - p.y, len = Math.hypot(dx, dy);
  if (!len) return;
  const ux = dx / len, uy = dy / len;
  const { start, end, width } = pierce === true ? { start: -len, end: 2.5, width: .75 } : pierce;
  const corner = (along, side, first = false) => {
    const x = centre(foe.x + ux * along - uy * side), y = centre(foe.y + uy * along + ux * side);
    const h = liftPx(relief, x, y);
    if (first) ctx.moveTo(x, y - h);
    else ctx.lineTo(x, y - h);
  };
  ctx.beginPath();
  corner(start, width, true); corner(end, width);
  corner(end, -width); corner(start, -width);
  ctx.closePath();
  ctx.fillStyle = colour + '30';
  ctx.fill();
  outline(ctx, colour, 2);
}

function arrow(ctx, from, to, invalid) {
  const dx = to.x - from.x, dy = to.y - from.y, d = Math.hypot(dx, dy);
  if (d < 1) return;
  ctx.save();
  ctx.translate(from.x, from.y);
  ctx.rotate(Math.atan2(dy, dx));
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(d, 0);
  outline(ctx, invalid ? RED : CYAN, 4);
  ctx.beginPath();
  for (let x = d; x > 0; x -= 56) {
    ctx.moveTo(x - 10, -9); ctx.lineTo(x, 0); ctx.lineTo(x - 10, 9);
  }
  outline(ctx, invalid ? RED : '#f5ffff', 3.5);
  ctx.restore();
}

/** Ring with inward-pointing notches, above particles so a pack of monsters
 *  can't cover up the one the player is choosing. */
export function drawSkillReticle(ctx, x, y, scale, colour = GOLD) {
  const r = Math.max(20, scale * 19);
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * .43, 0, 0, TAU);
  outline(ctx, colour, 3);
  ctx.beginPath();
  for (const side of [-1, 1]) {
    const a = x + side * (r + 9);
    ctx.moveTo(a, y - 6); ctx.lineTo(a - side * 7, y); ctx.lineTo(a, y + 6);
  }
  outline(ctx, colour, 3.5);
  ctx.restore();
}

/** The cyan pointer is above the sprite and the ring at its feet. In a pack
 *  of identical monsters this singles out the body between the two marks. */
export function drawAttackCandidate(ctx, x, y, def) {
  const scale = worldCreatureScale(def);
  drawSkillReticle(ctx, x, y + creatureFoot(def, scale), scale, CYAN);
  const top = y + creatureBarY(def, scale) + 9;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 8, top); ctx.lineTo(x, top + 9); ctx.lineTo(x + 8, top);
  ctx.closePath();
  ctx.fillStyle = CYAN;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

export function drawSkillPreview(ctx, game, ox, oy) {
  const { aim, player: p } = game, relief = game.world?.relief;
  const { reach, dir, spot, radius, invalid } = aim;
  const foe = aim.foe?.alive ? aim.foe : null;
  const target = foe || spot;
  const from = p.renderCenter();
  from.y += 10;
  ctx.save();
  ctx.translate(-ox, -oy);
  ctx.lineJoin = ctx.lineCap = 'round';
  if (aim.cancel || aim.self) drawSkillReticle(ctx, from.x, from.y, 1.3, aim.cancel || invalid ? RED : CYAN);
  if (!aim.cancel) {
    const tint = invalid ? RED : GOLD;
    if (reach) footprint(ctx, relief, p, reach, aim.basic && invalid ? RED : CYAN, 'range');
    if (aim.cleave) {
      const secondary = invalid ? RED : CYAN;
      footprint(ctx, relief, p, aim.cleave, secondary, 'secondary');
      if (target && !(radius >= aim.cleave && spot?.x === target.x && spot.y === target.y)) {
        footprint(ctx, relief, target, aim.cleave, secondary, 'secondary');
      }
    }
    if (aim.pierce && target) piercePath(ctx, relief, p, target, aim.pierce, tint);
    if (target && aim.secondary && (aim.round || aim.secondary > radius)) {
      footprint(ctx, relief, target, aim.secondary, invalid ? RED : CYAN, 'secondary');
    }
    if (aim.sweep) footprint(ctx, relief, p, reach, tint, 'area');
    if (spot && radius) footprint(ctx, relief, spot, radius, tint, 'area', aim.round);

    if (aim.ground && spot) {
      const x = centre(spot.x), y = centre(spot.y) - tileLift(relief, spot.x, spot.y);
      arrow(ctx, from, { x, y }, invalid);
      ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU);
      outline(ctx, tint, 3);
    } else if (foe) {
      const to = foe.renderCenter();
      to.y += creatureFoot(foe.def, worldCreatureScale(foe.def));
      arrow(ctx, from, to, invalid);
    } else if (dir && reach && !aim.self) {
      const length = reach / (Math.max(Math.abs(dir.x), Math.abs(dir.y)) || 1);
      const x = centre(p.x + dir.x * length), y = centre(p.y + dir.y * length);
      arrow(ctx, from, { x, y: y - liftPx(relief, x, y) }, invalid);
    }
  }
  ctx.restore();
}
