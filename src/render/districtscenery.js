// Small painted accents at existing viewpoints. These belong to the view,
// so the placement seed, collision, and the objects you can use stay separate.
import { TILE } from '../config.js';
import { getObject } from '../data/objects.js';
import { TERRAIN } from '../data/world.js';
import { drawObjectSprite } from './sprites.js';

const VISTAS = [
  // Transit Road flats and the entrance to Rain-Tree Verge.
  ['tiled_planter', 449, 149, .84], ['bougainvillea_pot', 444, 154, .82],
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
  // The strip of worn paving between the hawker centre and the food counters.
  { x: 191, y: 142, width: 9, plaza: true },
  { x: 191, y: 143, width: 9, plaza: true },
  { x: 192, y: 144, width: 7, plaza: true },
  // Open rows of timber at the ferry's threshold, narrowing toward the island path.
  { x: 189, y: 51, width: 4, deck: true },
  { x: 189, y: 52, width: 4, deck: true },
  { x: 190, y: 53, width: 3, deck: true },
  { x: 191, y: 54, width: 2, deck: true, threshold: true },
];

let skylineImage;
const signPaint = {};

/** A transport board shared by the street and its directions sheet. */
export function drawTravelPost(ctx, kind, cx, foot, size) {
  if (!kind || typeof Image === 'undefined') return false;
  let img = signPaint[kind];
  if (!img) {
    img = signPaint[kind] = new Image();
    img.src = `assets/places/wayfinding-${kind}.webp`;
  }
  if (!img.complete || !img.naturalWidth) return false;
  const scale = size / Math.max(img.naturalWidth, img.naturalHeight);
  const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
  ctx.drawImage(img, cx - w / 2, foot - h, w, h);
  return true;
}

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

/** The tiles the painted accents stand on, as { x, y } (game/trainingSites.js
 *  keeps its new nodes off them, as an object there would hide the accent). */
export function districtSceneryTiles(world) {
  return sceneryFor(world).scenery.map(({ x, y }) => ({ x, y }));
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
  for (const { x, y, width, trim, deck, plaza, threshold } of sceneryFor(world).floors) {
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
        if (threshold) {
          ctx.fillStyle = 'rgba(34,48,74,.15)';
          ctx.fillRect(left, sy + TILE, TILE, 4);
          ctx.fillStyle = '#967555';
          ctx.fillRect(left, sy + TILE - 6, TILE, 6);
          ctx.fillStyle = '#c4a382';
          ctx.fillRect(left, sy + TILE - 6, TILE, 1);
          ctx.fillStyle = '#6d6556';
          ctx.fillRect(left + 6, sy + TILE - 4, 1.5, 1.5);
          ctx.fillRect(left + 24, sy + TILE - 4, 1.5, 1.5);
        }
      } else if (plaza && ground === TERRAIN.STONE) {
        drawPlazaPavers(ctx, left, sy, x + col, y);
      } else if (trim && (ground === TERRAIN.GRASS || ground === TERRAIN.DARKGRASS || ground === TERRAIN.PATH)) {
        drawFiveFootTiles(ctx, left, sy, trim, col, ground === TERRAIN.PATH);
      }
    }
  }
}

// Painted edges above the existing ground. Two half-tiles carry the doorstep
// pattern into the path, where its earth still reads through the grout.
function drawFiveFootTiles(ctx, x, y, trim, col, onPath) {
  const top = y + 5, depth = 23;
  ctx.save();
  if (onPath) ctx.globalAlpha *= .58;
  ctx.fillStyle = 'rgba(34,48,74,.19)';
  ctx.fillRect(x, top + depth - 1, TILE, 4);
  ctx.fillStyle = '#d6bea0'; ctx.fillRect(x, top, TILE, depth);
  ctx.fillStyle = trim;
  ctx.fillRect(x, top + 1, TILE, 2);
  ctx.fillRect(x, top + depth - 3, TILE, 2);
  for (let i = 0; i < 2; i++) {
    const left = x + i * 16, mid = left + 8, cy = top + 11.5;
    ctx.fillStyle = (col + i) % 2 ? '#ebd8b8' : '#e2c8aa';
    ctx.fillRect(left + 1, top + 4, 14.5, depth - 8);
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.moveTo(mid, cy - 5); ctx.lineTo(mid + 4.5, cy); ctx.lineTo(mid, cy + 5); ctx.lineTo(mid - 4.5, cy);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2deb6'; ctx.fillRect(mid - 1, cy - 1, 2, 2);
  }
  ctx.restore();
}

const PLAZA_STONE = ['rgba(170,143,115,.23)', 'rgba(207,184,143,.25)', 'rgba(124,119,103,.18)'];
function drawPlazaPavers(ctx, x, y, tx, ty) {
  // The tile seams run with the shop fronts. Only a few stones are darker
  // from foot traffic, letting the larger square keep its original colour.
  for (let row = 0; row < 2; row++) {
    const top = y + row * 16, seam = ((ty + row) % 2) ? 10 : 22;
    ctx.fillStyle = PLAZA_STONE[(tx * 7 + ty + row) % PLAZA_STONE.length];
    ctx.fillRect(x + 1, top + 1, seam - 2, 14);
    ctx.fillRect(x + seam + 1, top + 1, TILE - seam - 2, 14);
    ctx.fillStyle = 'rgba(34,48,74,.12)';
    ctx.fillRect(x, top + 15, TILE, 1);
    ctx.fillRect(x + seam, top + 2, 1, 13);
  }
}

const SKYLINE_WIDTH = 328, SKYLINE_HEIGHT = 82, SKYLINE_REFLECTION = 14;
const SKYLINE_FRAME = [7, 128, 1043, 261];  // building paint without the transparent margin

function marinaSkyline(world, ox, oy, vw, vh) {
  const { x, y } = sceneryFor(world).skyline;
  const px = (x + .5) * TILE - ox, py = (y + .25) * TILE - oy;
  const left = px - SKYLINE_WIDTH / 2;
  if (left + SKYLINE_WIDTH < 0 || left > vw || py + SKYLINE_REFLECTION < 0 || py - SKYLINE_HEIGHT > vh) return;
  if (world.terrainAt(x, y) !== TERRAIN.WATER || typeof Image === 'undefined') return;
  if (!skylineImage) {
    skylineImage = new Image();
    skylineImage.src = 'assets/places/marina-bay-skyline.webp';
  }
  if (!skylineImage.complete || !skylineImage.naturalWidth) return;
  return { left, py, sortY: y + .25 - 12 / TILE };
}

/** The painted buildings stand upright over their row of water. */
export function collectMarinaSkyline(drawables, getCtx, world, ox, oy, vw, vh) {
  const skyline = marinaSkyline(world, ox, oy, vw, vh);
  if (!skyline) return;
  const { left, py, sortY } = skyline;
  drawables.push({ sortY, z: 1, draw: () => {
    const ctx = getCtx();
    ctx.save();
    ctx.globalAlpha *= .92;
    ctx.drawImage(skylineImage, ...SKYLINE_FRAME, left, py - SKYLINE_HEIGHT, SKYLINE_WIDTH, SKYLINE_HEIGHT);
    ctx.restore();
  } });
}

/** Only the reflection follows the plane of the water. */
export function drawMarinaSkylineReflection(ctx, world, ox, oy, vw, vh) {
  const skyline = marinaSkyline(world, ox, oy, vw, vh);
  if (!skyline) return;
  const { left, py } = skyline;
  ctx.save();
  ctx.translate(0, py);
  ctx.scale(1, -1);
  ctx.globalAlpha *= .15;
  ctx.drawImage(skylineImage, ...SKYLINE_FRAME, left, -SKYLINE_REFLECTION, SKYLINE_WIDTH, SKYLINE_REFLECTION);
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
