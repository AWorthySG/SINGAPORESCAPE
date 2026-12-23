// A few sheets of glazed tile in Kampong Glam and the tideline at Sentosa.
// Both renderers use the same small set of stamps. The island uploads each
// design to its shared atlas once; Canvas bakes it directly into the ground.
import { TERRAIN as T } from '../data/world.js';
import { TILE } from '../config.js';

const TAU = 2 * Math.PI;
function oval(g, x, y, w, h, a, ink) {
  g.fillStyle = ink;
  g.beginPath();
  g.ellipse(x, y, w, h, a, 0, TAU);
  g.fill();
}

function blossom(g, x, y, r, petals, ink, heart) {
  for (let i = 0; i < petals; i++) {
    const a = i * TAU / petals;
    oval(g, x + Math.cos(a) * r * .56, y + Math.sin(a) * r * .56, r * .46, r * .24, a, ink);
  }
  oval(g, x, y, r * .26, r * .26, 0, heart);
}

// Mirror a quarter across the grout so a roundel stays whole even when the
// camera loads its two sides in separate chunks.
function roundel(g, quarter) {
  if (!(quarter & 1)) { g.translate(TILE, 0); g.scale(-1, 1); }
  if (!(quarter & 2)) { g.translate(0, TILE); g.scale(1, -1); }
  g.globalAlpha = .78;
  g.fillStyle = '#337972';
  g.fillRect(0, 0, TILE, TILE);
  g.fillStyle = '#ffedc0';
  g.fillRect(0, 0, 30, 30);
  g.fillStyle = '#c66f55';
  g.fillRect(0, 0, 29, 29);
  g.fillStyle = '#f9dfa9';
  g.fillRect(0, 0, 27.5, 27.5);
  for (const [r, colour] of [[27, '#306863'], [25.5, '#f1bf70'], [24.5, '#3e8981'], [19, '#fff0cb']]) {
    oval(g, 0, 0, r, r, 0, colour);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i + .5) * TAU / 16;
    oval(g, 21.8 * Math.cos(a), 21.8 * Math.sin(a), 1.5, 2.7, a, '#b3e1bf');
  }
  blossom(g, 0, 0, 17.8, 8, '#b65b4e', '#e6ad51');
  blossom(g, 0, 0, 13, 8, '#f6a16e', '#894332');
  oval(g, 0, 0, 5.6, 5.6, 0, '#fbe7b4');
  oval(g, 0, 0, 3.5, 3.5, 0, '#357669');
  blossom(g, 23, 23, 4, 5, '#4b9082', '#fff4c6');
}

function frieze(g, vertical) {
  if (vertical) { g.translate(TILE, 0); g.rotate(Math.PI / 2); }
  g.globalAlpha = .7;
  for (const [y, ink] of [[6, '#995847'], [7, '#fff5d3'], [8, '#357975'], [10, '#f8e6bb']]) {
    g.fillStyle = ink;
    g.fillRect(0, y, TILE, TILE - y * 2);
  }
  for (let x = 8; x < TILE; x += 16) {
    blossom(g, x, 16, 5, 6, x === 8 ? '#c8574b' : '#39847a', '#f4bd4f');
    oval(g, x - 6.2, 13, 2, 1, .82, '#579778');
    oval(g, x + 6.2, 19, 2, 1, .82, '#579778');
  }
}

function paving(g, phase) {
  g.fillStyle = ['#fff3c431', '#c4754c1d', '#f7b57d21'][phase];
  g.fillRect(0, 0, TILE, TILE);
  g.fillStyle = '#87463638';
  g.fillRect(0, 0, TILE, .7);
  g.fillRect(0, 0, .7, TILE);
  // A small teal lozenge where four flagstones meet.
  for (const x of [0, TILE]) for (const y of [0, TILE]) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x ? x - 3.4 : 3.4, y);
    g.lineTo(x, y ? y - 3.4 : 3.4);
    g.fillStyle = '#48777153';
    g.fill();
  }
}

function sand(g, phase) {
  for (let i = 0; i < 9; i++) {
    oval(g, 3 + (i * 7 + phase * 13) % 26, 2 + (i * i * 5 + phase * 17) % 28,
      i % 3 ? .9 : 1.6, .5, 0, i % 2 ? '#ab713967' : '#fffad6bf');
  }
  if (phase === 1) {
    oval(g, 10, 17, 5, 1.8, 0, '#be754c55');
    blossom(g, 10, 15, 5.5, 5, '#df8657', '#ffd692');
  } else if (phase === 2) {
    oval(g, 21, 21, 4.8, 1.7, -.2, '#b37f5766');
    for (let i = -2; i <= 2; i++) {
      oval(g, 21 + i * 1.55, 19 + i * i * .3, 1.2, 3.1, i * .44, i % 2 ? '#edaa84' : '#fff3d6');
    }
  }
}

function lagoon(g, phase) {
  // Reflected facets sit below the animated ripple pass. Leave gaps
  // between the patches of light, rather than drawing a grid of ripples.
  if (phase === 0) return;
  const x = phase === 1 ? 19 : 10, y = phase === 1 ? 8 : 21;
  oval(g, x, y, 7, .8, -.07, '#d3fff556');
  oval(g, x + 4, y + 2.6, 3, .7, .09, '#e2fffa74');
  oval(g, x - 5, y + 4, 4, .8, -.12, '#125d8325');
}

// Taper the two ends of the breaker and leave a little exposed water
// between crests. There is no hard edge at the sandbar's end.
function surf(g, phase) {
  const edge = phase >= 4;
  const wash = edge ? g.createRadialGradient(phase === 4 ? 0 : TILE, 0, 0, phase === 4 ? 0 : TILE, 0, TILE)
    : g.createLinearGradient(0, 0, 0, TILE);
  wash.addColorStop(0, '#89f6da68');
  wash.addColorStop(.24, '#79efd3a6');
  wash.addColorStop(1, '#8ae4d000');
  phase %= 4;
  g.fillStyle = wash;
  g.fillRect(0, 0, TILE, TILE);
  const lift = [9, -3, 6, 0][phase];
  const end = [3, 7, 4, 3][phase];
  g.beginPath();
  const start = [1, 10, 5, 0][phase], stop = [31, 27, 32, 23][phase];
  g.moveTo(start, 5);
  g.quadraticCurveTo(15, 4 + lift, stop, end);
  g.quadraticCurveTo(17, 9 + lift, start, 5);
  g.fillStyle = '#ffffe2b5';
  g.fill();
  for (let i = 0; i < 5 + phase; i++) {
    const x = 3 + (i * 11 + phase * 17) % 26, y = 8 + (i * 7 + phase * 13) % 9;
    oval(g, x, y, 1.55 - (i % 3) * .45, .65, 0, '#edffecaa');
  }
  if (phase < 3) oval(g, 12 + phase * 4, 14 + lift, 7 - phase, .84, lift * .027, '#ebfff573');
}

const paints = { roundel, frieze, paving, lagoon, surf, sand };
function stamp(kind, phase) {
  return (g, x, y) => {
    g.save();
    g.translate(x, y);
    if (kind === 'roundel') {
      g.beginPath(); g.rect(0, 0, TILE, TILE); g.clip();
    }
    paints[kind](g, phase);
    g.restore();
  };
}

// All placement is relative to the same authored landmarks in both layouts.
const SQUARE = { x: 46, y: 46 }, BEACH = { x: 0, y: 83 };
export function visitDistrictInlays(world, x0, y0, x1, y1, visit) {
  if (world.country) return;
  const area = (start, width, height, name, paint) => {
    const origin = world.authoredTile?.(start) || start;
    const endX = Math.min(x1, origin.x + width), endY = Math.min(y1, origin.y + height);
    if (x0 >= endX || x1 <= origin.x) return;
    for (let y = Math.max(y0, origin.y); y < endY; y++) {
      for (let x = Math.max(x0, origin.x); x < endX; x++) {
        // The southern end of the Siloso sandbar is two tiles beyond the named zone.
        const sandbar = start === BEACH && x - origin.x <= 31 && y - origin.y >= 21;
        if (!sandbar && world.zoneAt?.(x, y)?.name !== name) continue;
        const u = x - origin.x + start.x, v = y - origin.y + start.y;
        const h = Math.imul((Math.imul(u, 374761393) ^ Math.imul(v, 668265263)) >>> 5, 1274126177) >>> 0;
        paint(x, y, u, v, h, (id, n) => visit(x, y, id + n, stamp(id, n)));
      }
    }
  };
  area(SQUARE, 25, 19, 'Kampong Glam', (x, y, u, v, h, add) => {
    if (world.terrainAt(x, y) !== T.STONE) return;
    if (u >= 60 && u <= 61 && v >= 53 && v <= 54) add('roundel', (u - 60) + (v - 53) * 2);
    else if ((v === 51 || v === 59) && u >= 48 && u <= 68 && (v === 51 ? u !== 51 : u !== 57)) add('frieze', 0);
    else if ((u === 48 || u === 68) && v > 51 && v < 59) add('frieze', 1);
    else add('paving', h % 3);
  });
  area(BEACH, 95, 23, 'Sentosa Beach', (x, y, u, v, h, add) => {
    const t = world.terrainAt(x, y);
    if (t === T.WATER && world.terrainAt(x, y - 1) === T.SAND) {
      const continues = tx => world.terrainAt(tx, y) === T.WATER && world.terrainAt(tx, y - 1) === T.SAND;
      add('surf', !continues(x + 1) ? 4 : !continues(x - 1) ? 5 : h % 4);
    }
    else if (t === T.WATER && v >= 98 && h % 3) add('lagoon', h % 3);
    else if (t === T.SAND) add('sand', h % 11 < 2 && !world.objectAt?.(x, y) ? h % 11 + 1 : 0);
  });
}
