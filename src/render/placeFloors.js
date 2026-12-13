// Street borders and small natural details on the shared floor pass. All
// coordinates below are on the original map. Edges follow the actual terrain
// after the neighbourhoods and their connecting roads have moved.
import { TILE } from '../config.js';
import { TERRAIN as T } from '../data/world.js';
import { isTransitRoad, TRANSIT_DISTRICT } from './district-ground.js';
import { heritageLocations } from './heritagewalk.js';
import { visitDiveShoreTiles } from './diveart.js';
import { tileHash } from './terrainfx.js';

// [paving, verge]. Each border is painted inside the edge of its own tile,
// leaving the middle free for foot traffic and the route indicators.
const DISTRICTS = {
  'Kampong Glam': ['glaze', 'ixora'],
  Chinatown: ['fret', 'petals'],
  'Marina Bay': ['tide', 'palm'],
  'Gardens by the Bay': ['orchid', 'orchid'],
  'Punggol Waterway': ['stream', 'sedge'],
  'Kranji Farmlands': ['weave', 'grain'],
  'Tuas Docklands': ['wharf', 'shale'],
  [TRANSIT_DISTRICT]: ['kerb', 'ixora'],
  'Pulau Ubin': ['brick', 'palm'],
  'Sentosa Beach': ['tide', 'palm'],
  'Southern Islands': ['stream', 'shell'],
  'Changi Coast': ['brick', 'shell'],
  'Coney Island': [null, 'needles'],
  'MacRitchie Reservoir': [null, 'sedge'],
  'Sungei Buloh Wetlands': [null, 'roots'],
  'Bukit Timah': [null, 'fern'],
  'Jurong Forest': [null, 'frond'],
  'Mandai Rainforest': [null, 'palm'],
  'Temasek Ruins': ['palace', 'shale'],
  'Tekong Badlands': [null, 'ochre'],
  'The Wilderness': [null, 'charcoal'],
  'Pulau Hantu': ['tarnish', 'tarnish'],
  'Wraith Run, Pulau Hantu': ['tarnish', 'tarnish'],
  'The Shadow Rift': ['rift', 'rift'],
  'The Celestial Peaks': [null, 'frost'],
};

// An extra line of tiles under the arcades, or a pair of parallel bands
// across a square. Each span stays on one parcel in both world layouts.
const BANDS = [
  [54, 50, 8, 'glaze'],                 // between the statue and monument
  [78, 53, 13, 'fret'], [78, 60, 13, 'fret'],
  [182, 46, 16, 'brick'],              // Ubin village, above the landing
  [181, 136, 23, 'tide'], [181, 141, 23, 'tide'],
  [432, 36, 19, 'stream'], [432, 43, 19, 'stream'],
  [444, 129, 15, 'weave'],
  [252, 307, 19, 'palace'],
  [253, 212, 18, 'rift'], [253, 218, 18, 'rift'],
  [444, 152, 2, 'crossing'], [444, 153, 2, 'crossing'],
];

const TAU = Math.PI * 2;
const EDGES = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const CREAM = '#ffedbf';

function oval(g, c, x, y, a, b, turn = 0) {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, a, b, turn, 0, TAU);
  g.fill();
}

function line(g, c, width, ...points) {
  g.strokeStyle = c;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
  g.stroke();
}

function bar(g, c, x, y, w, h) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}

function flower(g, x, y, r, c, centre) {
  for (let i = 0; i < 5; i++) {
    const a = TAU * i / 5 - TAU / 4;
    oval(g, c, x + Math.cos(a) * r, y + Math.sin(a) * r, r, r * .61, a);
  }
  oval(g, centre, x, y, .55 * r, .55 * r);
}

const CERAMIC = {
  glaze: ['#216b62', '#ffdf91'], fret: ['#973d32', '#ffc877'],
  palace: ['#786442', '#efbb6b'], tide: ['#377884', '#cbeee9'],
  stream: ['#427f79', '#bde1b8'], weave: ['#96633a', '#f6cc85'],
  brick: ['#8f5c45', '#edb68a'], orchid: ['#477960', '#edbad2'],
  tarnish: ['#514461', '#97c6b8'], rift: ['#473960', '#cf9ddc'],
};

function border(g, kind) {
  if (kind === 'crossing') {
    // Extend the pedestrian crossing across both lanes. Stop short of
    // the existing dashed road divider and keep the asphalt visible.
    g.globalAlpha = .58;
    for (let y = 3; y < TILE - 3; y += 7) bar(g, '#faf3d8', 0, y, TILE, 3.8);
    return;
  }
  if (kind === 'kerb' || kind === 'wharf') {
    g.globalAlpha = .48;
    bar(g, '#545868', 0, 0, TILE, 5);
    bar(g, '#f8dc85', 0, 6, TILE, 1.4);
    if (kind === 'kerb') {
      bar(g, '#f9edd5', 0, 0, TILE / 2, 4);
      bar(g, '#d3ccbc', 0, 0, TILE, .7);
    } else {
      for (let x = 3; x < TILE; x += 8) line(g, '#edc765', 3.5, x, 5, x + 3, 0);
    }
    return;
  }
  const [base, accent] = CERAMIC[kind];
  const aged = kind === 'tarnish' || kind === 'rift' || kind === 'palace';
  g.globalAlpha = aged ? .33 : .46;
  bar(g, base, 0, 0, TILE, 8);
  bar(g, CREAM, 0, 0, TILE, .8);
  bar(g, accent, 0, 7, TILE, .85);
  g.globalAlpha = aged ? .5 : .62;
  if (kind === 'fret' || kind === 'palace') {
    for (let x = 0; x < TILE; x += 16) {
      line(g, accent, 1.1, x, 2, x + 7, 2, x + 7, 5.6, x + 3, 5.6, x + 3, 4);
      line(g, accent, 1.1, x + 16, 5.6, x + 9, 5.6, x + 9, 2, x + 13, 2, x + 13, 3.6);
    }
  } else if (kind === 'stream' || kind === 'tide') {
    for (let x = 0; x < TILE; x += 16) {
      g.strokeStyle = accent;
      g.lineWidth = 1.25;
      g.beginPath();
      g.moveTo(x, 4);
      g.bezierCurveTo(x + 4, -2.4, x + 12, 10.4, x + 16, 4);
      g.stroke();
      oval(g, CREAM, x + 4, 5.4, 1.4, .64);
      oval(g, CREAM, x + 12, 2.5, 1.4, .64);
    }
  } else if (kind === 'glaze' || kind === 'orchid') {
    for (const x of [8, 24]) {
      flower(g, x, 4, 1.7, accent, '#c5794d');
      oval(g, CREAM, x - 5, 3.5, 1.8, .8, .5);
      oval(g, '#a4dcbc', x + 5, 4.5, 1.8, .8, -.5);
    }
  } else if (kind === 'weave' || kind === 'brick') {
    for (let x = 0; x < TILE; x += 8) {
      line(g, accent, 1.4, x, 1.5, x + 4, 6, x + 8, 1.5);
      if (kind === 'weave') line(g, CREAM, .9, x, 5.8, x + 4, 1.5, x + 8, 5.8);
    }
  } else {
    line(g, accent, 1, 0, 4, 10, 4, 16, 1.6, 22, 4, TILE, 4);
    line(g, accent, 1, 10, 4, 16, 6.4, 22, 4);
    oval(g, CREAM, 16, 4, 1.2, 1.2);
    for (const x of [4, 28]) oval(g, accent, x, 4, .74, 2);
  }
}

// Trace short patches of vegetation into the road margin, or leave a
// shallow impression along a bank. These marks have no item-like outlines.
function verge(g, kind, phase) {
  g.translate([14, 19, 12][phase], [3, 4, 5][phase]);
  if (phase === 1) g.scale(-1, 1);
  g.globalAlpha = .21;
  oval(g, '#53463d', 0, 2, 11, 2.6, -.09);
  g.globalAlpha = .53;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (kind === 'rift' || kind === 'tarnish' || kind === 'frost') {
    // Fractured amethyst, oxidised sea glass and ice at the three extremes.
    const vein = kind === 'rift' ? '#db97ec' : kind === 'frost' ? '#eefcff' : '#a1e1cd';
    line(g, '#554969', 2, -10, -1, -5, 2, -2, 1, 4, 6, 11, 4);
    line(g, vein, 1.2, -9, -1, -5, 1, -2, 0, 4, 5, 10, 3);
    line(g, vein, 1, -2, .5, 4, .2, 7, -2);
    if (kind === 'frost') {
      for (let i = 0; i < 3; i++) {
        const dx = 3 * Math.cos(i * TAU / 6), dy = 3 * Math.sin(i * TAU / 6);
        line(g, vein, 1.1, 3 - dx, 5 - dy, 3 + dx, 5 + dy);
      }
    } else oval(g, vein, -7, 5, 2.2, 1, .3);
  } else if (kind === 'ochre' || kind === 'charcoal' || kind === 'shale') {
    const rock = kind === 'ochre' ? '#ab5f37' : kind === 'charcoal' ? '#483f4a' : '#776547';
    for (const [x, y, size] of [[-8, 4, 2], [-3, 1, 4], [3, 2, 1.5], [8, 0, 3]]) {
      line(g, rock, size, x - size, y + 1, x + size, y);
      line(g, '#e5cca2', 1, x - size, y - .3, x + size, y - size / 2);
    }
  } else if (kind === 'shell') {
    // Fanned cockle ridges, small chips and two shallow tide marks.
    for (let i = -2; i <= 2; i++) oval(g, i % 2 ? '#efad82' : '#fff2ce', i * 1.65, 3 - i * i * .5, 1.15, 3.2, -i * .34);
    oval(g, CREAM, -8, 4, 1.8, 1);
    oval(g, '#fff8d8', 8, .5, 2, .8, .32);
    line(g, '#a68062', .9, -8, 6, -3, 7, 3, 7, 9, 5);
  } else if (kind === 'frond' || kind === 'fern' || kind === 'palm' || kind === 'grain') {
    const leaf = kind === 'grain' ? '#c88735' : kind === 'fern' ? '#4d7638' : '#24614c';
    const sun = kind === 'grain' ? '#ffdc78' : '#c0d680';
    const length = kind === 'palm' ? 4 : 2.5;
    line(g, leaf, 1.2, -10, -.4, 0, 4, 10, 4.7);
    for (let i = 0; i < 6; i++) {
      const x = 3 * i - 7, y = Math.min(4, 1.5 + i);
      oval(g, leaf, x, y + 1.5, length, 1.2, .9);
      oval(g, i % 2 ? leaf : sun, x + 1, y - 1.3, length, 1.05, -.72);
    }
  } else if (kind === 'roots' || kind === 'sedge' || kind === 'needles') {
    const bark = kind === 'roots' ? '#6e4e39' : kind === 'sedge' ? '#527941' : '#856347';
    for (let i = 0; i < 6; i++) {
      const x = -8 + i * 3, y = 3 + (i * 5 + phase) % 6;
      line(g, i % 3 ? bark : '#d4b267', kind === 'needles' ? .9 : 1.6, x, -1, x - 2, 2, x + 1.8, y);
      if (kind === 'roots') line(g, bark, 1, x - 2, 2, x - 4, y - 2);
    }
  } else {
    for (const x of [-8, -1, 6]) {
      oval(g, '#417544', x, 3, 3.7, 1.4, .45);
      oval(g, '#83a550', x + 3, 1, 3, 1.45, -.75);
    }
    const petal = kind === 'ixora' ? '#ed6e38' : kind === 'petals' ? '#f59986' : '#d479bd';
    flower(g, -2, 4, 1.8, petal, CREAM);
    flower(g, 5, 1, 1.25, petal, CREAM);
  }
}

// Small, shared pages of double-resolution artwork. Direction and variation
// are baked into the picture, so scrolling needs only a few image copies.
const SCALE = 2, SIZE = TILE * SCALE, CELL = SIZE + 2, ROW = 8;
const stamps = new Map();
let sheet;
function stamp(kind, side, variation) {
  const key = kind + '/' + side + '/' + variation;
  if (stamps.has(key)) return stamps.get(key);
  const index = stamps.size % (ROW * ROW);
  if (!index) {
    sheet = document.createElement('canvas');
    sheet.width = sheet.height = ROW * CELL;
  }
  const g = sheet.getContext('2d');
  if (!g) return null;
  const sx = 1 + index % ROW * CELL, sy = 1 + Math.floor(index / ROW) * CELL;
  g.save();
  g.translate(sx + SIZE / 2, sy + SIZE / 2);
  g.rotate(side * TAU / 4);
  g.scale(SCALE, SCALE);
  g.translate(-TILE / 2, -TILE / 2);
  g.beginPath();
  g.rect(0, 0, TILE, TILE);
  g.clip();
  if (variation === undefined) border(g, kind);
  else verge(g, kind, variation);
  g.restore();
  const art = { sheet, sx, sy };
  stamps.set(key, art);
  return art;
}

const byWorld = new WeakMap();
const CHUNK = 16;
function detailsFor(world, floors) {
  let data = byWorld.get(world);
  if (data && data.terrain === world.terrain) return data;
  const reserved = new Set(), bands = new Map();
  for (const { x, y, width } of floors) {
    for (let i = 0; i < width; i++) reserved.add(y * world.width + x + i);
  }
  const { inlays, photos } = heritageLocations(world);
  for (const { x, y } of [...inlays, ...photos]) reserved.add(y * world.width + x);
  for (const [x, y, length, kind] of BANDS) {
    const at = world.authoredTile?.({ x, y }) || { x, y };
    for (let i = 0; i < length; i++) bands.set(at.y * world.width + at.x + i, kind);
  }
  data = { terrain: world.terrain, reserved, bands, chunks: new Map() };
  byWorld.set(world, data);
  return data;
}

function plan(world, data, x0, y0) {
  const x1 = Math.min(x0 + CHUNK, world.width), y1 = Math.min(y0 + CHUNK, world.mapHeight || world.height);
  const marks = [];
  visitDiveShoreTiles(world, x0, y0, x1, y1, (x, y) => data.reserved.add(y * world.width + x));
  const put = (x, y, kind, side, variation) => {
    const art = stamp(kind, side, variation);
    if (art) marks.push({ x: x * TILE, y: y * TILE, art });
  };
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const t = world.terrainAt(x, y);
    if (t === T.WATER || t === T.WOOD) continue;
    const key = y * world.width + x;
    if (data.reserved.has(key) || world.relief?.level[key] || world.relief?.ramp[key]) continue;
    const band = data.bands.get(key);
    if (band && t === (band === 'crossing' ? T.PATH : T.STONE)) {
      put(x, y, band, 0);
      continue;
    }
    const h = tileHash(x, y, 1463);
    // Most open ground stays quiet. Resolve its edge only for occasional
    // patches of forest litter, washed-up shells or cracked highland rock.
    const path = t === T.PATH, paved = t === T.STONE;
    if (!paved && !path && h > .21) continue;
    const zone = world.zoneAt(x, y);
    const style = DISTRICTS[zone?.name];
    if (!style || zone.instance) continue;
    const [trim, plant] = style;
    const asphalt = isTransitRoad(zone, t, y);
    const phase = Math.floor(tileHash(x, y, 1464) * 3);
    if (paved && trim || asphalt) {
      // Run a continuous border along the plaza perimeter. Leave the
      // mouths of connecting roads open, except for the Transit Road kerb.
      for (let side = 0; side < 4; side++) {
        const [dx, dy] = EDGES[side], adjacent = world.terrainAt(x + dx, y + dy);
        if (adjacent === t || adjacent === T.WOOD || (paved && adjacent === T.PATH)) continue;
        if (asphalt && dx) continue;
        if (world.terrainAt(x - dy, y + dx) !== t && world.terrainAt(x + dy, y - dx) !== t) continue;
        put(x, y, trim, side);
      }
      continue;
    }
    if (h > .43 || world.objectAt?.(x, y)) continue;
    for (let side = 0; side < 4; side++) {
      const [dx, dy] = EDGES[side], neighbour = world.terrainAt(x + dx, y + dy);
      const shore = neighbour === T.WATER;
      const forestEdge = t === T.GRASS && neighbour === T.DARKGRASS;
      const trail = path && (neighbour === T.DARKGRASS || neighbour === T.GRASS || neighbour === T.SAND);
      const escarpment = paved && neighbour !== T.STONE;
      if (!(shore || forestEdge || trail || escarpment)) continue;
      if (zone.name === 'Sentosa Beach' && t === T.SAND) break; // existing surf and shell inlays
      put(x, y, plant, side, phase);
      break;
    }
  }
  return marks;
}

/** Cache visible tile plans, including empty patches. Neither moving objects
 * nor a change of camera zoom causes a fresh scan of nearby terrain. */
export function drawPlaceFloors(ctx, world, ox, oy, vw, vh, floors) {
  if (typeof document === 'undefined' || !document.createElement || !world.zoneAt || !world.terrainAt) return;
  const data = detailsFor(world, floors);
  const x1 = Math.min(world.width, (ox + vw) / TILE), y1 = Math.min(world.mapHeight || world.height, (oy + vh) / TILE);
  const x0 = Math.max(0, Math.floor(ox / (TILE * CHUNK)) * CHUNK);
  const y0 = Math.max(0, Math.floor(oy / (TILE * CHUNK)) * CHUNK);
  for (let y = y0; y < y1; y += CHUNK) for (let x = x0; x < x1; x += CHUNK) {
    const key = y * world.width + x;
    let marks = data.chunks.get(key);
    if (!marks) {
      marks = plan(world, data, x, y);
      data.chunks.set(key, marks);
    }
    for (const mark of marks) {
      const left = mark.x - ox, top = mark.y - oy;
      if (left <= -TILE || top <= -TILE || left >= vw || top >= vh) continue;
      const art = mark.art;
      ctx.drawImage(art.sheet, art.sx, art.sy, SIZE, SIZE, left, top, TILE, TILE);
    }
  }
}
