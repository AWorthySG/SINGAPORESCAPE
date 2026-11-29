// Small painted accents at existing viewpoints. These belong to the view,
// so the placement seed, collision, and the objects you can use stay separate.
import { TILE } from '../config.js';
import { getObject } from '../data/objects.js';
import { TERRAIN } from '../data/world.js';
import { drawObjectSprite } from './sprites.js';

const VISTAS = [
  // Transit Road flats and the entrance to Rain-Tree Verge.
  ['tiled_planter', 447, 149, .84], ['bougainvillea_pot', 444, 154, .82],
  ['tiled_planter', 452, 154, .84], ['planter_box', 448, 157, .74],
  ['bush', 446, 159, .92], ['bush', 441, 160, .78],
  // Mandai's trail opens onto the station in a break in the canopy.
  ['fallen_log', 467, 223, 1.06], ['bush', 470, 222, 1.1],
  ['trail_marker', 471, 225, .84], ['bush', 476, 222, 1.1], ['flower', 476, 224, .86],
  // The bay promenade, below the wheel and the theatre.
  ['orchid_planter', 190, 166, .91], ['orchid_planter', 196, 166, .82],
  ['bollard_light', 191, 168, .86], ['bay_bench', 197, 168, .9], ['bollard_light', 201, 168, .86],
  // Pots frame the hall steps and bookend the two shophouse fronts.
  ['tiled_planter', 59, 81, .85], ['tiled_planter', 64, 82, .85], ['bougainvillea_pot', 65, 79, .85],
  ['bougainvillea_pot', 52, 74, .75], ['tiled_planter', 63, 76, .70],
  // A waiting bench and mooring gear at the sides of the Ubin ferry deck.
  ['bay_bench', 189, 52, .9], ['buoy_pile', 193, 52, .73],
  // The reservoir's walking route.
  ['bay_bench', 37, 52, .9], ['bush', 36, 53, .77], ['fallen_log', 37, 57, .85],
  // Wetland and coast approaches.
  ['trail_marker', 36, 149, .84], ['fallen_log', 37, 146, .84], ['bush', 40, 153, .9],
  ['buoy_pile', 45, 97, .83], ['deck_chair', 52, 96, .84],
  ['kelong_net', 280, 52, .9], ['buoy_pile', 282, 52, .8], ['surf_rack', 284, 51, .85],
  ['fallen_log', 344, 153, .84], ['bush', 343, 154, .78], ['buoy_pile', 96, 236, .81],
];

const byWorld = new WeakMap();

const FLOOR_DETAILS = [
  // Five-foot ways under the mint and peach facades; the last branch reaches the dome.
  { x: 53, y: 74, width: 4, trim: '#4d8a77' },
  { x: 58, y: 76, width: 5, trim: '#be785f' },
  { x: 58, y: 82, width: 6, trim: '#b69048' },
  // Open rows of timber at the ferry's threshold, narrowing toward the island path.
  { x: 189, y: 51, width: 4, deck: true },
  { x: 189, y: 52, width: 4, deck: true },
  { x: 190, y: 53, width: 3, deck: true },
  { x: 191, y: 54, width: 2, deck: true },
];

let skylineImage;

function sceneryFor(world) {
  const cached = byWorld.get(world);
  if (cached && cached.terrain === world.terrain) return cached;
  const scenery = VISTAS.map(([objId, x, y, scale]) => ({
    ...(world.authoredTile?.({ x, y }) || { x, y }),
    objId, scale, def: getObject(objId),
  }));
  const hasUbinFerry = world.ferryLinks?.some((link) => link.id === 'changi-ubin');
  const floors = FLOOR_DETAILS.filter((p) => !p.deck || hasUbinFerry).map((p) => world.authoredTile?.(p) || p);
  const bayAnchor = { x: 191, y: 173 };
  const skyline = world.authoredTile?.(bayAnchor) || bayAnchor;
  const view = { terrain: world.terrain, scenery, floors, skyline };
  byWorld.set(world, view);
  return view;
}

/** Resolve only in-view details. Leave travel lanes and occupied tiles clear. */
export function visibleDistrictScenery(world, x0, y0, x1, y1, out = []) {
  out.length = 0;
  if (!world.terrainAt) return out;
  for (const prop of sceneryFor(world).scenery) {
    const { x, y } = prop;
    if (x < x0 || x > x1 || y < y0 || y > y1 || world.objectAt?.(x, y)) continue;
    const ground = world.terrainAt(x, y);
    if (ground === TERRAIN.PATH || ground === TERRAIN.WOOD || ground === TERRAIN.WATER) continue;
    out.push(prop);
  }
  return out;
}

export function drawDistrictFloors(ctx, world, ox, oy, vw, vh, deckImage) {
  for (const { x, y, width, trim, deck } of sceneryFor(world).floors) {
    const sx = x * TILE - ox, sy = y * TILE - oy;
    if (sx > vw || sx + TILE * width < 0 || sy > vh || sy + TILE < 0) continue;
    for (let col = 0; col < width; col++) {
      const ground = world.terrainAt(x + col, y), left = sx + col * TILE;
      if (deck && ground === TERRAIN.STONE) {
        if (deckImage?.complete && deckImage.naturalWidth) {
          const size = deckImage.naturalWidth / 4;
          ctx.drawImage(deckImage, (x + col) % 4 * size, y % 4 * size, size, size, left, sy, TILE + .5, TILE + .5);
        } else {
          ctx.fillStyle = '#be986c';
          ctx.fillRect(left, sy, TILE, TILE);
          ctx.fillStyle = '#9d7955';
          for (let plank = 0; plank < 4; plank++) ctx.fillRect(left, sy + plank * 8, TILE, 1);
        }
        ctx.fillStyle = '#886647';
        if (!col || col === width - 1) {
          ctx.fillRect(left + (col ? TILE - 3 : 0), sy, 3, TILE);
        }
      } else if (trim && (ground === TERRAIN.GRASS || ground === TERRAIN.DARKGRASS)) {
        const py = sy + 5, depth = 23;
        ctx.fillStyle = col % 2 ? '#dcc4a7' : '#e6cfad';
        ctx.fillRect(left, py, TILE, depth);
        ctx.fillStyle = trim;
        ctx.fillRect(left, py + 1, TILE, 2);
        ctx.fillRect(left, py + depth - 3, TILE, 2);
        ctx.fillStyle = 'rgba(85,57,45,.25)';
        ctx.fillRect(left + TILE - 1, py + 3, 1, depth - 6);
        ctx.fillRect(left, py + depth, TILE, 2);
      }
    }
  }
}

/** Skyline paint across the open water. It never enters the object or path index. */
export function drawMarinaSkyline(ctx, world, ox, oy, vw, vh) {
  const { x, y } = sceneryFor(world).skyline;
  const px = (x + .5) * TILE - ox, py = (y + .25) * TILE - oy;
  const width = 328, height = 82;
  if (px + width / 2 < 0 || px - width / 2 > vw || py + 16 < 0 || py - height > vh) return;
  if (world.terrainAt(x, y) !== TERRAIN.WATER || typeof Image === 'undefined') return;
  if (!skylineImage) {
    skylineImage = new Image();
    skylineImage.src = 'assets/places/marina-bay-skyline.webp';
  }
  if (!skylineImage.complete || !skylineImage.naturalWidth) return;
  const left = px - width / 2;
  ctx.save();
  ctx.globalAlpha *= .92;
  ctx.drawImage(skylineImage, left, py - height, width, height);
  ctx.translate(0, py);
  ctx.scale(1, -1);
  ctx.globalAlpha *= .16;
  ctx.drawImage(skylineImage, left, -14, width, 14);
  ctx.restore();
}

export function drawDistrictScenery(ctx, prop, ox, oy, alpha) {
  const x = (prop.x + .5) * TILE - ox, y = (prop.y + .5) * TILE - oy;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(prop.scale, prop.scale);
  ctx.globalAlpha *= alpha;
  drawObjectSprite(ctx, prop, 0, 0);
  ctx.restore();
}
