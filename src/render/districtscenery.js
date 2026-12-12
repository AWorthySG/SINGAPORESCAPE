// Small painted accents at existing viewpoints. These belong to the view,
// so the placement seed, collision, and the objects you can use stay separate.
import { TILE } from '../config.js';
import { getObject } from '../data/objects.js';
import { TERRAIN } from '../data/world.js';
import { drawObjectSprite, drawWorldPicture, worldArtMax } from './sprites.js';
import { drawTownErrandScene } from './townerrand-art.js';
import { drawRiftOutpostFixture, riftOutpostFixtures } from './riftoutpost-art.js';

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

// Keep the little repairs beside the existing courtyard furnishings. Alternate
// tiles cover legacy layouts or an authored prop omitted by town placement.
const ERRAND_SCENES = [
  { scene: 'pagoda-gathering', quest: 'rq_chinatown', region: 'Chinatown',
    spots: [[93, 51], [93, 54], [91, 51]], art: 'obj-lantern_post' },
  { scene: 'jetty-chest', quest: 'town_ubin_jetty_hinge', region: 'Pulau Ubin',
    spots: [[201, 52], [198, 54], [203, 53]], art: 'obj-home_chest', before: true },
  { scene: 'garden-tea', quest: 'town_transit_garden_break', region: 'Transit Road, Nee Soon Camp',
    spots: [[434, 158], [432, 158], [435, 162]], art: 'obj-bay_bench', mount: 'bay_bench' },
  { scene: 'jetty-bench', quest: 'town_ubin_jetty_bench', region: 'Pulau Ubin',
    spots: [[206, 50], [207, 53], [204, 54]], art: 'obj-bay_bench', mount: 'bay_bench' },
];

function placeErrandScenes(world, npcs) {
  const props = [];
  for (const spec of ERRAND_SCENES) {
    for (const [x, y] of spec.spots) {
      const at = world.authoredTile?.({ x, y }) || { x, y };
      if (world.zoneAt?.(at.x, at.y)?.name !== spec.region) continue;
      const mount = world.objectAt?.(at.x, at.y) || null;
      if (mount) {
        if (mount.objId !== spec.mount) continue;
      } else {
        const ground = world.terrainAt(at.x, at.y);
        if (ground === TERRAIN.WATER || ground === TERRAIN.PATH || world.isBlocked?.(at.x, at.y)) continue;
        if (npcs.some((n) => (n.spawnX === at.x && n.spawnY === at.y) || (n.x === at.x && n.y === at.y))) continue;
        if (world.stations?.some((s) => Math.max(Math.abs(at.x - s.x), Math.abs(at.y - s.y)) < 2)) continue;
      }
      const prop = { ...at, scene: spec.scene, art: spec.art, foot: 15, span: 1, above: 1, mounted: mount };
      props.push({ quest: spec.quest, mount, before: spec.before ? prop : null, after: { ...prop, complete: true } });
      break;
    }
  }
  return props;
}

// The authored tile identifies a particular view inside its region. On the
// live map, a nearby opening on the same bank can take the art instead.
const REGION_VISTAS = [
  ['palawan', 'Sentosa Beach', 79, 101, 'offshore'],
  ['changi-shade', 'Changi Coast', 276, 56, 'bank'],
  ['coney', 'Coney Island', 381, 164, 'land'],
  ['chek-jawa', 'Pulau Ubin', 220, 65, 'bank'],
  ['st-johns', 'Southern Islands', 112, 253, 'offshore'],
  ['hantu', 'Pulau Hantu', 137, 30, 'offshore'],
  ['rail-cottage', 'Bukit Timah', 56, 28, 'land'],
  ['macritchie', 'MacRitchie Reservoir', 33, 60, 'bank'],
  ['buloh-pod', 'Sungei Buloh Wetlands', 35, 145, 'bank'],
  ['jurong-rasau', 'Jurong Forest', 96, 193, 'bank'],
  ['tuas-containers', 'Tuas Docklands', 119, 313, 'land'],
  ['punggol-lookout', 'Punggol Waterway', 454, 61, 'bank'],
];
const SCENIC_DEF = { type: 'scenery' };
const CARDINALS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const VISTA_SEARCH = 12;

function nearShore(world, x, y, water) {
  for (const [dx, dy] of CARDINALS) {
    for (let step = 1; step <= 6; step++) {
      const tx = x + dx * step, ty = y + dy * step;
      if (!world.inBounds(tx, ty)) break;
      if ((world.terrainAt(tx, ty) === TERRAIN.WATER) !== water) return true;
    }
  }
  return false;
}

function openVistaTile(world, x, y, region, kind, halfWidth, reserved, stops) {
  if (!world.inBounds(x, y) || world.zoneAt(x, y)?.name !== region) return false;
  const offshore = kind === 'offshore';
  if ((world.terrainAt(x, y) === TERRAIN.WATER) !== offshore) return false;
  if (stops.some((stop) => Math.max(Math.abs(stop.x - x), Math.abs(stop.y - y)) <= halfWidth + 2)) return false;
  for (let ty = y - 1; ty <= y + 1; ty++) {
    for (let tx = x - halfWidth; tx <= x + halfWidth; tx++) {
      const ground = world.terrainAt(tx, ty);
      if (!world.inBounds(tx, ty) || ground === TERRAIN.PATH || ground === TERRAIN.WOOD || world.boardwalkAt?.(tx, ty)) return false;
      if ((offshore && ground !== TERRAIN.WATER) || reserved.has(world.idx(tx, ty)) || world.objectAt?.(tx, ty)) return false;
    }
  }
  return kind === 'land' || nearShore(world, x, y, offshore);
}

function nearestVistaTile(anchor, fits) {
  for (let r = 0; r <= VISTA_SEARCH; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = anchor.x + dx, y = anchor.y + dy;
        if (fits(x, y)) return { x, y };
      }
    }
  }
  return null;
}

function placeRegionVistas(world, existing, npcs) {
  if (!world.zoneAt || !world.inBounds || !world.idx) return [];
  const reserved = new Set(existing.map(({ x, y }) => world.idx(x, y)));
  for (const { x, y } of world.npcSpawns || []) reserved.add(world.idx(x, y));
  for (const { x, y, spawnX, spawnY } of npcs) {
    if (world.inBounds(x, y)) reserved.add(world.idx(x, y));
    if (world.inBounds(spawnX, spawnY)) reserved.add(world.idx(spawnX, spawnY));
  }
  const stops = [...(world.stations || []), ...(world.ferryLinks || []).flatMap(({ from, to }) => [from, to])];
  const props = [];
  for (const [id, region, x, y, kind] of REGION_VISTAS) {
    const art = `obj-region-${id}`;
    const size = worldArtMax({ art, def: SCENIC_DEF });
    if (!size) continue;
    const [width, height, foot] = size;
    const span = Math.ceil((width - TILE) / (2 * TILE));
    const anchor = world.authoredTile?.({ x, y }) || { x, y };
    const at = nearestVistaTile(anchor, (tx, ty) => openVistaTile(world, tx, ty, region, kind, span, reserved, stops));
    if (!at) continue;
    for (let dx = -span; dx <= span; dx++) reserved.add(world.idx(at.x + dx, at.y));
    props.push({ ...at, art, foot, span, above: Math.ceil((height - foot) / TILE), offshore: kind === 'offshore' });
  }
  return props;
}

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

let skylineImage, ferryDeckImage;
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
export function visibleDistrictScenery(world, x0, y0, x1, y1, out = [], npcs = [], quests = null) {
  out.length = 0;
  if (!world.terrainAt) return out;
  const view = sceneryFor(world);
  // Resolve on the first render, after NPCs and training sites have settled.
  // These pieces never reserve tiles during gameplay generation.
  view.regional ??= placeRegionVistas(world, view.scenery, npcs);
  for (const prop of view.scenery) {
    const { x, y } = prop;
    if (x < x0 || x > x1 || y < y0 || y > y1 || world.objectAt?.(x, y)) continue;
    const ground = world.terrainAt(x, y);
    if (ground === TERRAIN.PATH || ground === TERRAIN.WOOD || ground === TERRAIN.WATER) continue;
    out.push(prop);
  }
  for (const prop of view.regional) {
    const { x, y, span, above, offshore } = prop;
    if (x < x0 - span || x > x1 + span || y < y0 || y > y1 + above || world.objectAt?.(x, y)) continue;
    const ground = world.terrainAt(x, y);
    if (ground === TERRAIN.PATH || ground === TERRAIN.WOOD || (ground === TERRAIN.WATER) !== offshore) continue;
    out.push(prop);
  }
  if (quests) {
    view.errands ??= placeErrandScenes(world, npcs);
    for (const { quest, mount, before, after } of view.errands) {
      const prop = quests[quest]?.state === 'done' ? after : before;
      if (!prop) continue;
      const { x, y } = prop;
      if (x < x0 || x > x1 || y < y0 || y > y1 || (world.objectAt?.(x, y) || null) !== mount) continue;
      out.push(prop);
    }
    for (const prop of riftOutpostFixtures(world, quests)) {
      if (prop.x >= x0 && prop.x <= x1 && prop.y >= y0 && prop.y <= y1 + 1) out.push(prop);
    }
  }
  return out;
}

export function drawDistrictFloors(ctx, world, ox, oy, vw, vh, deckImage, batchedTiles) {
  for (const { x, y, width, trim, deck, plaza, threshold } of sceneryFor(world).floors) {
    const sx = x * TILE - ox, sy = y * TILE - oy;
    if (sx > vw || sx + TILE * width < 0 || sy > vh || sy + TILE < 0) continue;
    for (let col = 0; col < width; col++) {
      if (batchedTiles?.has(y * world.width + x + col)) continue;
      const ground = world.terrainAt(x + col, y), left = sx + col * TILE;
      if (deck && ground === TERRAIN.STONE) {
        // WebGL does not request the Canvas ground texture set. Load just
        // this shared material when the ferry deck first enters view.
        if (!deckImage && !ferryDeckImage && typeof Image !== 'undefined') {
          ferryDeckImage = new Image();
          ferryDeckImage.src = 'assets/world/ground-wood.webp';
        }
        const image = deckImage?.complete && deckImage.naturalWidth ? deckImage : ferryDeckImage;
        if (image?.complete && image.naturalWidth) {
          const size = image.naturalWidth / 4;
          ctx.drawImage(image, (x + col) % 4 * size, y % 4 * size, size, size, left, sy, TILE + .5, TILE + .5);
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

/** Dry paving can share the early ground pass. Ferry timber and any paving
 * within reach of shoreline plants, sparkle or foam stay above water FX. */
export function visitDryDistrictFloors(world, x0, y0, x1, y1, visit) {
  for (const { x, y, width, trim, deck, plaza } of sceneryFor(world).floors) {
    if (deck || y < y0 || y >= y1 || x >= x1 || x + width <= x0) continue;
    for (let tx = Math.max(x, x0); tx < Math.min(x + width, x1); tx++) {
      const ground = world.terrainAt(tx, y), col = tx - x;
      if (plaza && ground === TERRAIN.STONE && awayFromWater(world, tx, y)) {
        const phase = (tx + y) % PLAZA_STONE.length, odd = y % 2;
        visit(tx, y, `plaza-${phase}-${odd}`, (g, px, py) => drawPlazaPavers(g, px, py, tx, y));
      } else if (trim && (ground === TERRAIN.GRASS || ground === TERRAIN.DARKGRASS || ground === TERRAIN.PATH)
          && awayFromWater(world, tx, y)) {
        const onPath = ground === TERRAIN.PATH;
        visit(tx, y, `five-foot-${trim}-${col % 2}-${onPath}`, (g, px, py) => drawFiveFootTiles(g, px, py, trim, col, onPath));
      }
    }
  }
}

function awayFromWater(world, x, y) {
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (world.terrainAt(x + dx, y + dy) === TERRAIN.WATER) return false;
    }
  }
  return true;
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

function marinaSkyline(world, ox, oy, vw, vh, waterDrop) {
  const { x, y } = sceneryFor(world).skyline;
  const px = (x + .5) * TILE - ox, py = (y + .25) * TILE - oy + waterDrop;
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
export function collectMarinaSkyline(drawables, getCtx, world, ox, oy, vw, vh, waterDrop = 0) {
  const skyline = marinaSkyline(world, ox, oy, vw, vh, waterDrop);
  if (!skyline) return;
  const { left, py, sortY } = skyline;
  // Keep the same depth as surrounding scenery while projecting the body
  // and its reflection from the same lowered waterline.
  drawables.push({ sortY, z: 1, lift: -waterDrop, draw: () => {
    const ctx = getCtx();
    ctx.save();
    ctx.globalAlpha *= .92;
    ctx.drawImage(skylineImage, ...SKYLINE_FRAME, left, py - SKYLINE_HEIGHT, SKYLINE_WIDTH, SKYLINE_HEIGHT);
    ctx.restore();
  } });
}

/** Only the reflection follows the plane of the water. */
export function drawMarinaSkylineReflection(ctx, world, ox, oy, vw, vh, waterDrop = 0) {
  const skyline = marinaSkyline(world, ox, oy, vw, vh, waterDrop);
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
  ctx.globalAlpha *= alpha;
  if (prop.scene === 'rift-fixture') drawRiftOutpostFixture(ctx, prop, x, y);
  else if (prop.scene) drawTownErrandScene(ctx, prop, x, y);
  else if (prop.art) drawWorldPicture(ctx, prop.art, x, y + prop.foot);
  else {
    ctx.translate(x, y);
    ctx.scale(prop.scale, prop.scale);
    drawObjectSprite(ctx, prop, 0, 0);
  }
  ctx.restore();
}
