import { TILE } from '../config.js';
import { gateArenaLayout } from '../data/gate-arena.js';
import { GATE_STONE } from './region-ground.js';

const arenas = new WeakMap();
const point = ({ x, y }) => [x + .5, y + .5];
const toward = (a, b) => {
  const x = b[0] - a[0], y = b[1] - a[1];
  const length = Math.hypot(x, y);
  return [x / length, y / length];
};

function polygon(layer, colour, points) {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  layer.push({ colour, points, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) });
}

function band(layer, colour, points, half) {
  // Meet at the same corners when a lane turns, so paving and edging both
  // follow the monster route with an unbroken width.
  const sides = points.map(([x, y], i) => {
    const p = points[i], prev = points[i - 1], next = points[i + 1];
    const a = prev ? toward(prev, p) : toward(p, next);
    const b = next ? toward(p, next) : a;
    const scale = half / (1 + a[0] * b[0] + a[1] * b[1]);
    const dx = -(a[1] + b[1]) * scale, dy = (a[0] + b[0]) * scale;
    return [[x + dx, y + dy], [x - dx, y - dy]];
  });
  for (let i = 1; i < points.length; i++) {
    polygon(layer, colour, [sides[i - 1][0], sides[i - 1][1], sides[i][1], sides[i][0]]);
  }
}

function circuit(x, y, radius, sides) {
  return Array.from({ length: sides }, (_, i) => {
    const angle = i * Math.PI * 2 / sides;
    return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
  });
}

function border(layer, colour, x, y, radius, width, sides) {
  const outer = circuit(x, y, radius, sides), inner = circuit(x, y, radius - width, sides);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    polygon(layer, colour, [outer[i], outer[j], inner[j], inner[i]]);
  }
}

function waypoints(path) {
  return path.filter((p, i) => {
    const before = path[i - 1], after = path[i + 1];
    return !before || !after || p.x - before.x !== after.x - p.x || p.y - before.y !== after.y - p.y;
  }).map(point);
}

function chevron(layer, from, to) {
  const [dx, dy] = toward(from, to);
  const [x, y] = from;
  const left = [x - dx * .16 - dy * .19, y - dy * .16 + dx * .19];
  const tip = [x + dx * .12, y + dy * .12];
  const right = [x - dx * .16 + dy * .19, y - dy * .16 - dx * .19];
  band(layer, 0xa98b63, [left, tip, right], .028);
}

function makeFloor(layout) {
  const { bounds, shrine, lanes, exit } = layout;
  const [x, y] = point(shrine);
  const base = [], stone = [], trim = [], plaza = [], inlay = [];
  // Dark basalt between the warm stone approaches. Inset paving keeps the
  // perimeter distinct from the open sea, even when nearby walls are faded.
  const { x0, y0, x1, y1 } = bounds;
  const left = x0 + .23, right = x1 + .77, top = y0 + .23, bottom = y1 + .77;
  band(base, 0x565462, [[left, bottom], [left, top], [right, top], [right, bottom]], .1);
  band(base, 0x565462, [[left, bottom], [right, bottom]], .1);
  band(stone, 0x64616b, [point(exit), [x, y - 2]], .8);

  for (const { path } of lanes) {
    const points = waypoints(path);
    if (points.length < 2) continue;
    band(base, 0x262632, points, 1.16);
    band(stone, 0x897358, points, 1.03);
    band(trim, 0x656570, points, .91);
    for (let i = 2; i < path.length - 2; i += 3) {
      chevron(plaza, point(path[i]), point(path[i + 1]));
    }
    const [px, py] = points[0];
    polygon(plaza, 0x555061, circuit(px, py, .42, 8));
    border(inlay, 0x9c83a0, px, py, .45, .06, 8);
  }

  // An octagonal halo reads as a shrine court from either camera angle.
  polygon(plaza, 0x494452, circuit(x, y, 2.65, 8));
  polygon(inlay, 0x665c67, circuit(x, y, 2.35, 8));
  border(inlay, 0xb19770, x, y, 2.52, .065, 8);
  border(inlay, 0x85758e, x, y, 1.31, .045, 8);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const xx = x + dx * 1.84, yy = y + dy * 1.84;
    polygon(inlay, 0xc49d69, circuit(xx, yy, .145, 4));
  }
  return { bounds, layers: [base, stone, trim, plaza, inlay] };
}

function floorIn(world, x0, y0, x1, y1) {
  if (!Number.isFinite(world.mapHeight) || y1 <= world.mapHeight || world.mapHeight >= world.height) return null;
  let floor = arenas.get(world);
  if (!floor || floor.mapHeight !== world.mapHeight) {
    const layout = gateArenaLayout(world.mapHeight);
    floor = { ...makeFloor(layout), mapHeight: world.mapHeight };
    arenas.set(world, floor);
  }
  const b = floor.bounds;
  return x1 > b.x0 && x0 <= b.x1 && y1 > b.y0 && y0 <= b.y1 ? floor : null;
}

const limit = (points, axis, edge, step) => {
  const out = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i], b = points[(i + 1) % points.length];
    const from = (a[axis] - edge) * step, to = (b[axis] - edge) * step;
    if (from >= 0) out.push(a);
    if ((from < 0 && to > 0) || (from > 0 && to < 0)) {
      const t = from / (from - to), other = 1 - axis;
      const p = [];
      p[axis] = edge;
      p[other] = a[other] + (b[other] - a[other]) * t;
      out.push(p);
    }
  }
  return out;
};

/** Floor shapes are cached once, then clipped to the regular terrain chunks. */
export function paintGateGround(world, tx0, ty0, tx1, ty1, draw, drawBase) {
  const floor = floorIn(world, tx0, ty0, tx1, ty1);
  if (!floor) return;
  const { bounds, layers } = floor;
  // Keep the inlays on dry floor. The shore, outer walls and terrain blocking
  // belong to the world and stay outside this art pass.
  const x0 = Math.max(tx0, bounds.x0), x1 = Math.min(tx1, bounds.x1 + 1);
  const y0 = Math.max(ty0, bounds.y0), y1 = Math.min(ty1, bounds.y1 + 1);
  drawBase?.(x0, y0, x1, y1, GATE_STONE);
  for (let layer = 0; layer < layers.length; layer++) {
    for (const shape of layers[layer]) {
      if (shape.x1 <= x0 || shape.x0 >= x1 || shape.y1 <= y0 || shape.y0 >= y1) continue;
      let points = shape.points;
      if (shape.x0 < x0) points = limit(points, 0, x0, 1);
      if (shape.x1 > x1) points = limit(points, 0, x1, -1);
      if (shape.y0 < y0) points = limit(points, 1, y0, 1);
      if (shape.y1 > y1) points = limit(points, 1, y1, -1);
      if (points.length >= 3) draw(points, shape.colour, layer);
    }
  }
}
