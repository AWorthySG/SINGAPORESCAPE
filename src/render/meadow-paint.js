// A transparent, seamless glaze over the district colours. Both renderers
// sample the same sheet at one texel per world pixel. Keep it a power of
// two for repeating, mipmapped WebGL 1 textures.
export const MEADOW_PX = 512;
let paint;

export function meadowStrength(theme, dark) {
  if (theme === 'alpine' || theme === 'bleak') return 0;
  if (dark || theme === 'woodland' || theme === 'duff') return .32;
  if (theme === 'field' || theme === 'wetland') return .5;
  return 1;
}

// Repeat only marks touching the perimeter. Reuse the exact outline on
// both sides, including at corners. Nothing here consumes gameplay RNG.
function dab(g, x, y, rx, ry, shape) {
  const n = MEADOW_PX;
  const wrapX = x < rx ? n : x > n - rx ? -n : 0;
  const wrapY = y < ry ? n : y > n - ry ? -n : 0;
  shape(x, y);
  if (wrapX) shape(x + wrapX, y);
  if (wrapY) shape(x, y + wrapY);
  if (wrapX && wrapY) shape(x + wrapX, y + wrapY);
}

function paintField(g) {
  let seed = 0x983c51;
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const at = () => rand() * MEADOW_PX;
  // Ragged, overlapping strokes rise gently to the right. A dry brush
  // leaves broken islands of stronger colour at the lip of each stroke.
  const strip = (cx, cy, width, depth, slope, ink) => {
    const outline = [];
    const steps = Math.ceil(width * .32) + 3;
    for (const side of [-1, 1]) {
      for (let i = 0; i < steps; i++) {
        const t = side * (1 - 2 * (i + rand() * .7) / steps);
        const dx = width * t;
        const dy = slope * dx + depth * side * (1 - t * t) * (.52 + .59 * rand());
        outline.push(dx, dy);
      }
    }
    g.beginPath();
    dab(g, cx, cy, width, depth * 1.12 + Math.abs(slope * width), (x, y) => {
      g.moveTo(x + outline[0], y + outline[1]);
      for (let i = 2; i < outline.length; i += 2) g.lineTo(x + outline[i], y + outline[i + 1]);
      g.closePath();
    });
    g.fillStyle = ink;
    g.fill();
  };
  for (let i = 0; i < 250; i++) {
    const x = at(), y = at(), slope = -.07 - .24 * rand();
    const sun = rand() > .46;
    const width = 17 + 47 * rand(), depth = 4 + 10 * rand();
    strip(x, y, width, depth, slope, sun ? '#d3d64548' : '#28794640');
    for (let j = 0; j < 3; j++) {
      const dx = (rand() - .5) * 1.8 * width;
      strip(x + dx, y + slope * dx + (rand() - .5) * depth * 2,
        3 + 15 * rand(), 1 + 3 * rand(), slope, sun ? '#ece1514a' : '#4187464d');
    }
  }
  // Small groups of curled, tapered brush marks. Leave breathing room
  // between the groups so the larger flower and leaf silhouettes read.
  for (let i = 0; i < 650; i++) {
    const x = at(), y = at(), tilt = .95 * rand() - .7;
    const count = 3 + Math.floor(rand() * 7);
    g.fillStyle = ['#f7e9528a', '#dbdc4894', '#e6ee777d', '#4c87476b', '#3c834c59'][i % 5];
    g.beginPath();
    for (let j = 0; j < count; j++) {
      const dx = 32 * (rand() - .5), h = 1.2 + 3.1 * rand(), w = .55 + .96 * rand();
      const tip = h * (tilt + rand() * 1.5 - .75);
      dab(g, x + dx, y + 6 * (rand() - .5) - dx * .22, 9, 6, (u, v) => {
        g.moveTo(u - w, v);
        g.quadraticCurveTo(u - w + tip * .5, v - h, u + tip, v - h);
        g.lineTo(u + w, v);
        g.closePath();
      });
    }
    g.fill();
  }
}

export function meadowPaint() {
  if (paint !== undefined) return paint;
  if (typeof document === 'undefined') return null;
  paint = null;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = MEADOW_PX;
    const g = canvas.getContext('2d');
    if (g) { paintField(g); paint = canvas; }
  } catch { /* The land still has its district colours and raised plants. */ }
  return paint;
}
