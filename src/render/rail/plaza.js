// Overlays on the flat, walkable approach to a station. Keep these on the
// ground layer so the crossing and its kerbs follow the camera projection.
// Buildings, spawns, collision, fishing banks and routes are unchanged.
import { TERRAIN as T } from '../../data/world.js';
import { TILE } from '../../config.js';

const pavements = {
  clay: ['#b77555', '#f1af80', '#ffe1b0', '#a15242'],
  stone: ['#93877c', '#d6c8af', '#fff1d5', '#68737b'],
  sand: ['#ba885f', '#edc38d', '#ffebbb', '#995e3e'],
  garden: ['#818a56', '#bfc88d', '#f2e6ae', '#596f4e'],
};
function paving(kind) {
  if (['heritage', 'shops', 'market'].includes(kind)) return 'clay';
  if (['park', 'water'].includes(kind)) return 'garden';
  if (['estate', 'sport', 'campus'].includes(kind)) return 'sand';
  return 'stone';
}

export function planPlaza(world, { station, street }) {
  const tiles = [];
  const { x, y } = station, z = world.zoneAt(x, y);
  const colour = paving(street);
  const path = colour === 'garden';
  const edge = path ? 1 : 2;
  const shop = station.supermarket;
  for (let ty = z.y0; ty <= z.y1; ty++) for (let tx = z.x0; tx <= z.x1; tx++) {
    const i = tx - x, j = ty - y;
    // Continue the pavement to the shop doors on either side of the road.
    const frontage = shop && Math.abs(tx - shop.x) <= 1 &&
      ty >= Math.min(y, shop.y) && ty <= Math.max(y, shop.y + 1);
    if (!frontage && Math.abs(i) > edge && (j < -1 || j > 2)) continue;
    if (world.zoneAt(tx, ty) !== z || world.objectAt(tx, ty) && (i || j)) continue;
    const t = world.terrainAt(tx, ty);
    if (t !== T.GRASS && t !== T.PATH && t !== T.STONE || world.heightAt?.(tx, ty)) continue;
    let type;
    if (j === 1) type = path ? 'cycle' : i === 0 ? 'crossing' : Math.abs(i) === 1 ? (i < 0 ? 'left' : 'right') : 'road';
    else if (j === 0 || j === 2) type = !path && i === 0 ? (j ? 'lower' : 'upper') : 'walk';
    else if (frontage || (Math.abs(i) <= 2 && (j === -1 || j === -2))) type = 'walk';
    else if (i === 0) type = 'footpath';
    if (type) tiles.push({ tx, ty, type });
  }
  // Finish a drop-off bay with a kerb and a planted strip where the paved
  // approach meets grass or water. Align the two ends with the crossing.
  const covered = new Set(tiles.map(t => t.ty * world.width + t.tx));
  for (const tile of tiles) {
    // A short, shaded riser faces the lawn. Leave the walking surface
    // continuous where the next strip of paving takes over.
    if (tile.type === 'walk' && !covered.has((tile.ty + 1) * world.width + tile.tx)) {
      const below = world.terrainAt(tile.tx, tile.ty + 1);
      if (below === T.GRASS || below === T.DARKGRASS) tile.ledge = true;
    }
    if (tile.type !== 'road' && tile.type !== 'cycle') continue;
    const step = Math.sign(tile.tx - x);
    if (!step || tiles.some(t => t.ty === tile.ty && t.tx === tile.tx + step)) continue;
    tile.type = step < 0 ? 'westEnd' : 'eastEnd';
  }
  return { tiles, colour };
}

// All detail is painted once into a few shared, double-resolution stamps.
// A building, its street and its paving stay in the same world coordinates.
const stamps = new Map();
function stamp(type, colour, tx, ty, ledge = false) {
  const variant = ((Math.imul(tx, 374761393) ^ Math.imul(ty, 668265263)) >>> 22) & 3;
  // Lane markings and ordinary tarmac are shared by all districts.
  const tarmac = type === 'road' || type === 'crossing' || type === 'left' || type === 'right';
  const key = type + (tarmac ? 'asphalt' : colour) + (ledge ? 'edge' : '') + variant;
  const ready = stamps.get(key);
  if (ready) return ready;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(2, 2);
  const box = (x,y,w,h,col) => { g.fillStyle = col; g.fillRect(x,y,w,h); };
  const [grout, base, light, trim] = pavements[colour];
  let seed = 1871 + variant * 337;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function flecks(x, y, w, h, count) {
    for (let i = 0; i < count; i++) {
      const length = .5 + rand() * 1.5;
      box(x + rand() * (w - length), y + rand() * (h - 1), length, .5 + rand() * .5,
        i % 3 ? '#49334b31' : '#fff4cd61');
    }
  }
  // Chamfered faces catch the light at the top left. Tiny nicks, different
  // clay tints and short glints break up long, regular courses of stone.
  function block(x, y, w, h) {
    const wear = rand();
    box(x+.5,y+.5,w-.5,h-1,base);
    box(x+.5,y+.5,w-.5,h-1,wear < .31 ? '#ffefb933' : wear > .69 ? '#a443221c' : '#f9983e13');
    box(x+1,y+.5,w-2,1,light);
    box(x+.5,y+1,.5,h-2,light);
    box(x+w-1,y+1.5,1,h-2,'#6434362c');
    box(x+1,y+h-1.5,w-2,1,'#9a4f473c');
    box(x+1.5+rand()*(w-6),y+.5,3.5,.5,'#fff9d7');
    if (wear < .25) {
      const nick = x+2+rand()*(w-5);
      box(nick,y+.5,1.5,1,grout);
      box(nick+.5,y+1.5,1,.5,light);
    }
    flecks(x+2,y+2,w-4,h-4,3);
  }
  function pavingField() {
    box(0,0,32,32,grout);
    for (let row = 0; row < 4; row++) {
      for (let x = row % 2 ? -8 : 0; x < 32; x += 16) block(x,row*8,16,8);
    }
    if (ledge) {
      box(0,29,32,.5,light);
      box(0,29.5,32,2.5,'#62393963');
      box(0,31,32,1,'#45304367');
      for (const x of [0,8,24]) box(x,29.5,1,2.5,'#3a242c78');
    }
  }
  function asphalt(park) {
    box(0,0,32,32,park ? '#b86b50' : '#5b5867');
    box(0,2,32,28,park ? '#d5835b' : '#656473');
    box(0,4,32,3,'#2020381b');
    box(0,23,32,3,'#37253a21');
    box(0,11,32,5,'#ebd1d00c');
    box(rand()*5,8+rand()*10,12+rand()*13,1,'#f1c9aa18');
    flecks(0,2,32,28,29);
  }
  if (type === 'walk') {
    pavingField();
  } else if (type === 'footpath') {
    box(0,0,32,32,trim);
    box(1,0,30,32,grout);
    box(1,0,1,32,light);
    for (let y = 0; y < 32; y += 8) block(3,y,26,8);
  } else if (type === 'upper' || type === 'lower') {
    pavingField();
    const y = type === 'upper' ? 25 : 0;
    box(2,y,28,7,'#ae5f28');
    box(2.5,y,27,6,'#f1a42e');
    for (let x = 3; x < 29; x += 3) for (const dy of [.5,3.5]) {
      box(x+.5,y+dy+.5,2,2,'#aa5c32');
      box(x,y+dy,2,1.5,'#fff192');
    }
  } else if (type === 'westEnd' || type === 'eastEnd') {
    pavingField();
    if (type === 'westEnd') { g.translate(32,0); g.scale(-1,1); }
    const park = colour === 'garden';
    g.save();
    g.beginPath();
    g.arc(0,16,15,-Math.PI/2,Math.PI/2);
    g.clip();
    asphalt(park);
    g.restore();
    g.strokeStyle = park ? '#f5e6be' : '#ffce55';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(0,16,12.5,-Math.PI/2,Math.PI/2);
    g.stroke();
    box(19,2,11,28,'#7e674d');
    box(20,3,9,26,'#286448');
    for (const y of [4,10,16,22]) {
      box(21,y,7,4,'#71aa47');
      box(22,y,4,2,'#bfda65');
      box(y % 4 ? 20 : 26,y+2,3,3,'#f48688');
    }
  } else if (type === 'cycle') {
    asphalt(true);
    box(0,4,32,1,'#f5e6be'); box(0,27,32,1,'#f5e6be');
    box(9,15,14,1.7,'#fff0cf');
  } else if (typeof type === 'number') {
    // The residential side lanes fit into a 20-pixel bed. At a turn the
    // central stone covers both kerbs, so there is no dark seam across it.
    for (const [p, ink] of [[0,'#5a423b'], [1,light], [2,grout]]) {
      if (type & 1) box(6+p,0,20-p*2,32,ink);
      if (type & 2) box(0,6+p,32,20-p*2,ink);
    }
    for (const i of [0,8,16,24]) {
      if (type & 1) block(8,i,16,8);
      if (type & 2) block(i,8,8,16);
    }
    if (type === 3) block(8,8,16,16);
    if (type === 1) box(25,0,3,32,'#30263833');
    if (type === 2) box(0,25,32,3,'#30263833');
  } else {
    asphalt(false);
    if (type === 'crossing') {
      for (let y = 3.5; y < 29; y += 5.5) {
        box(2,y,28,3.5,'#ece1ce');
        box(2,y,28,1,'#fff6e0');
        box(2+rand()*24,y+3,2,.5,'#68647884');
      }
    } else {
      for (const y of [3,5,26,28]) box(0,y,32,1,'#ffc14f');
      if (type === 'road') {
        box(9,15,14,1.5,'#e7e4d1');
        if (variant === 0) for (let x = 2; x < 9; x += 2) box(x,1,1,2,'#303a4d');
      } else {
        box(type === 'left' ? 24 : 6,7,2,18,'#fff9e2');
        box(type === 'left' ? 0 : 18,15,14,1.5,'#e7e4d1');
      }
    }
  }
  stamps.set(key, c);
  return c;
}

export function drawPlaza(ctx, { tiles, colour }, ox, oy, vw = Infinity, vh = Infinity) {
  if (typeof document === 'undefined' || !document.createElement) return;
  for (const t of tiles) {
    const x = t.tx * TILE - ox, y = t.ty * TILE - oy;
    if (x < -TILE || y < -TILE || x > vw || y > vh) continue;
    const tile = t.art ??= stamp(t.type, colour, t.tx, t.ty, t.ledge);
    if (tile) ctx.drawImage(tile, x, y, TILE + .25, TILE + .25);
  }
}

export function estatePathStamp(tile) {
  if (typeof document === 'undefined' || !document.createElement) return null;
  return tile.art ??= stamp(tile.mask, 'sand', tile.tx, tile.ty);
}
