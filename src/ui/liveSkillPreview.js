// Local only. The room still decides who is in the way when a cast lands.
import { liveAim, liveDashEnd } from '../arena/liveCombat.js';
import { getLiveMap, shotBlock } from '../arena/liveMap.js';

const clamp = (a, lo, hi) => Math.max(lo, Math.min(hi, a));

// A swing can reach round the side of a pillar even when the middle of
// the arc is blocked. Trace just nearby walls, including both sides of each
// corner so that a clear part of the arc doesn't bleed through the wall.
function clippedArc(map, me, angle, reach, arc) {
  const solids = map.solids.filter(r => r.shots && Math.hypot(
    me.x - clamp(me.x, r.x, r.x + r.w), me.y - clamp(me.y, r.y, r.y + r.h)) < reach);
  if (!solids.length) return null;
  const rays = Array.from({ length: 33 }, (_, i) => arc * (i / 32 - .5));
  for (const r of solids) {
    for (const x of [r.x, r.x + r.w]) for (const y of [r.y, r.y + r.h]) {
      const delta = Math.atan2(y - me.y, x - me.x) - angle;
      const a = Math.atan2(Math.sin(delta), Math.cos(delta));
      if (Math.abs(a) < arc / 2) rays.push(Math.max(a - .0001, -arc / 2), a, Math.min(a + .0001, arc / 2));
    }
  }
  return rays.sort((a, b) => a - b).map(a => {
    const x = Math.cos(angle + a) * reach, y = Math.sin(angle + a) * reach;
    const t = shotBlock({ solids }, me.x, me.y, me.x + x, me.y + y)?.t ?? 1;
    return [Math.cos(a) * reach * t, Math.sin(a) * reach * t];
  });
}

export function heldSkillPreview(state, seat, key, aim) {
  const me = state.fighters[seat], map = getLiveMap(state.map);
  const shape = liveAim(state, seat, key, aim);
  const { attack, reach, arc, radius, travel } = shape, { ax, ay } = aim;
  const angle = Math.atan2(ay, ax);
  const wall = attack && shotBlock(map, me.x, me.y, me.x + reach * ax, me.y + reach * ay);
  const edgeX = ax ? ((ax > 0 ? map.width : 0) - me.x) / ax : Infinity;
  const edgeY = ay ? ((ay > 0 ? map.height : 0) - me.y) / ay : Infinity;
  const length = Math.max(0, Math.min(reach * (wall?.t ?? 1), edgeX, edgeY));
  const cone = arc ? clippedArc(map, me, angle, reach, arc) : null;
  const landing = liveDashEnd(state, seat, key, travel, aim);
  const distance = landing ? Math.round(Math.hypot(landing.x - me.x, landing.y - me.y)) : 0;
  const move = travel < 0 ? 'Retreat' : 'Dash';
  const area = radius ? 'Line · ' + 2 * radius + ' wide' : arc ? 'Arc · ' + Math.round(arc * 180 / Math.PI) + '°' : 'Self only';
  const label = attack ? 'Range ' + reach : distance ? move + ' ' + distance : 'Self only';
  const detail = wall ? 'Cover at ' + Math.round(length) + ' · ' + area
    : !travel ? area : !distance ? move + ' blocked' : (attack ? area + ' · ' : '') + move + ' ' + distance;
  return { ...shape, angle, wall: !!wall, length, cone, landing, label, detail };
}
