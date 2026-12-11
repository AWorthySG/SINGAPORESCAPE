import { TILE } from '../config.js';
import { TERRAIN } from '../data/world.js';
import { tileLift } from '../game/relief.js';
import { riftLampsActive, riftWardActive } from '../game/riftoutpost.js';

const FIXTURES = [
  { height: 38, spots: [[267, 208], [264, 209], [264, 210], [267, 206]], rgb: [255, 206, 120], radius: 82 },
  { height: 49, spots: [[263, 219], [265, 219], [261, 220], [267, 218]], rgb: [255, 206, 120], radius: 104 },
  { height: 22, spots: [[262, 216], [265, 216], [263, 217], [260, 215]], rgb: [121, 235, 203], radius: 96, ward: true },
];

const cache = new WeakMap();
const none = [];

function fixtureTile(world, spots, used) {
  const choices = spots.map(([x, y]) => world.authoredTile?.({ x, y }) || { x, y });
  const [anchor] = choices;
  for (let y = -3; y <= 3; y++) {
    for (let x = -3; x <= 3; x++) choices.push({ x: anchor.x + x, y: anchor.y + y });
  }
  return choices.find(({ x, y }) => {
    if (world.zoneAt?.(x, y)?.name !== 'The Shadow Rift' || world.objectAt?.(x, y) || world.isBlocked?.(x, y)) return false;
    const ground = world.terrainAt(x, y);
    if (ground === TERRAIN.WATER || ground === TERRAIN.PATH || world.boardwalkAt?.(x, y)) return false;
    if (used.some((prop) => prop.x === x && prop.y === y)) return false;
    if (world.stations?.some((s) => Math.max(Math.abs(x - s.x), Math.abs(y - s.y)) < 2)) return false;
    return !world.npcSpawns?.some((n) => n.x === x && n.y === y);
  });
}

/** Render-only fixtures follow the remapped outpost and keep travel tiles open. */
export function riftOutpostFixtures(world, quests) {
  if (!riftLampsActive(quests)) return none;
  let view = cache.get(world);
  if (!view || view.terrain !== world.terrain) {
    const lamps = [], all = [];
    for (const { spots, ...fixture } of FIXTURES) {
      const at = fixtureTile(world, spots, all);
      if (!at) continue;
      const prop = { ...at, ...fixture, scene: 'rift-fixture', art: 'rift-fixture', foot: 10,
        lift: tileLift(world.relief, at.x, at.y) };
      all.push(prop);
      if (!prop.ward) lamps.push(prop);
    }
    view = { terrain: world.terrain, lamps, all };
    cache.set(world, view);
  }
  return riftWardActive(quests) ? view.all : view.lamps;
}

export function drawRiftOutpostFixture(ctx, prop, x, y) {
  ctx.translate(x, y + prop.foot);
  const h = prop.height;
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#202841';
  ctx.lineJoin = 'round';
  ctx.fillStyle = '#485470';
  ctx.beginPath();
  ctx.moveTo(-8, 0); ctx.lineTo(-5, -5); ctx.lineTo(-2.5, -5);
  ctx.lineTo(-2.5, -h + 9); ctx.lineTo(2.5, -h + 9); ctx.lineTo(2.5, -5);
  ctx.lineTo(5, -5); ctx.lineTo(8, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = prop.ward ? '#50c9ac' : '#f39a47';
  ctx.beginPath();
  ctx.moveTo(0, -h - 8); ctx.lineTo(7, -h - 2); ctx.lineTo(5, -h + 8);
  ctx.lineTo(-5, -h + 8); ctx.lineTo(-7, -h - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = prop.ward ? '#effff4' : '#fff3a8';
  ctx.fillRect(-1.1, -h - 4, 2.2, 9);
  if (prop.ward) {
    ctx.strokeStyle = '#8bffe3'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.ellipse(0, -h, 11, 5, -0.45, 0, Math.PI * 2); ctx.stroke();
  }
}

export function riftFixtureLight(prop, ox, oy) {
  const row = (prop.y + .5) * TILE + prop.foot - oy - prop.lift;
  return { x: (prop.x + .5) * TILE - ox, y: row - prop.height, row };
}
