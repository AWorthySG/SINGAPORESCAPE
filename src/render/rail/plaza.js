// Overlays on the flat, walkable approach to a station. Keep these on the
// ground layer so the crossing and its kerbs follow the camera projection.
// Buildings, spawns, collision, fishing banks and routes are unchanged.
import { TERRAIN as T } from '../../data/world.js';
import { TILE } from '../../config.js';

const pavements = {
  clay: ['#cc8965', '#f6be92', '#f7d6af', '#a4544a'],
  stone: ['#a5a39c', '#d1cdc2', '#e8e2d4', '#657b84'],
  sand: ['#d4aa7d', '#f0d1a1', '#ffe8bf', '#a47149'],
  garden: ['#9eab73', '#c5c999', '#e2dda8', '#658356'],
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
  for (const tile of tiles) {
    if (tile.type !== 'road' && tile.type !== 'cycle') continue;
    const step = Math.sign(tile.tx - x);
    if (!step || tiles.some(t => t.ty === tile.ty && t.tx === tile.tx + step)) continue;
    tile.type = step < 0 ? 'westEnd' : 'eastEnd';
  }
  return { tiles, colour };
}

// Reuse a small set of tile stamps across the whole island. The centre
// paving has tactile strips at both ends of a raised zebra crossing.
const stamps = new Map();
function stamp(type, colour) {
  const key = type + colour;
  if (stamps.has(key)) return stamps.get(key);
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(2, 2);
  const box = (x,y,w,h,col) => { g.fillStyle = col; g.fillRect(x,y,w,h); };
  const [grout, base, light, trim] = pavements[colour];
  box(0,0,32,32,grout);
  for (let row = 0; row < 4; row++) {
    for (let x = row % 2 ? -8 : 0; x < 32; x += 16) {
      box(x+.5,row*8+.5,15.5,7.5,base);
      box(x+.5,row*8+.5,15.5,1,light);
    }
  }
  if (type === 'footpath') {
    for (const x of [0, 29]) box(x,0,3,32,trim);
  } else if (type === 'upper' || type === 'lower') {
    const y = type === 'upper' ? 25 : 0;
    box(2,y,28,7,'#f4bb32');
    for (let x = 3; x < 29; x += 3) for (const dy of [1,4]) box(x,y+dy,1.6,1.6,'#ffe676');
  } else if (type === 'westEnd' || type === 'eastEnd') {
    if (type === 'westEnd') { g.translate(32,0); g.scale(-1,1); }
    const park = colour === 'garden';
    for (const [inset, shade] of [[1, '#585764'], [3, park ? '#b8765e' : '#666b79'], [5, park ? '#f5e6be' : '#ffce55'], [6, park ? '#b8765e' : '#666b79']]) {
      g.fillStyle = shade;
      g.beginPath();
      g.arc(1, 16, 16 - inset, -Math.PI / 2, Math.PI / 2);
      g.fill();
    }
    box(19,2,11,28,'#7e674d');
    box(20,3,9,26,'#286448');
    for (const y of [4,10,16,22]) {
      box(21,y,7,4,'#71aa47');
      box(22,y,4,2,'#bfda65');
      box(y % 4 ? 20 : 26,y+2,3,3,'#f48688');
    }
  } else if (type === 'cycle') {
    box(0,3,32,26,'#b8765e');
    box(0,4,32,1,'#f5e6be'); box(0,27,32,1,'#f5e6be');
    box(9,15,14,1.7,'#fff0cf');
  } else if (type !== 'walk') {
    box(0,1,32,30,'#4d5263'); box(0,3,32,26,'#666b79');
    if (type === 'crossing') {
      for (let y = 3.5; y < 29; y += 5.5) box(2,y,28,3.5,'#fff4da');
    } else {
      for (const y of [3,5,26,28]) box(0,y,32,1,'#ffce55');
      if (type === 'road') {
        box(9,15,14,1.5,'#e7e4d1');
        for (let x = 2; x < 9; x += 2) box(x,1,1,2,'#303a4d');
      } else {
        box(type === 'left' ? 24 : 6,7,2,18,'#fff9e2');
        box(type === 'left' ? 0 : 18,15,14,1.5,'#e7e4d1');
      }
    }
  }
  stamps.set(key, c);
  return c;
}

export function drawPlaza(ctx, { tiles, colour }, ox, oy) {
  if (typeof document === 'undefined') return;
  for (const { tx, ty, type } of tiles) {
    const tile = stamp(type, colour);
    if (tile) ctx.drawImage(tile, tx * TILE - ox, ty * TILE - oy, TILE + .25, TILE + .25);
  }
}
