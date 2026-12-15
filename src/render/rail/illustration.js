// Rail illustrations use the same coordinate system as the older districts.
// Light comes from above the left shoulder. Paint the rim inside each roof
// or wall so even a narrow spire keeps the silhouette in the source drawing.
import { scene as streetScene } from '../cityViews.js';

const ink = '#302942';
const colourStops = new Map();
function tones(hex) {
  let palette = colourStops.get(hex);
  if (palette) return palette;
  const n = parseInt(hex.slice(1), 16);
  const tint = (r, g, b, amt) => {
    const c = (v, target) => Math.round(v * (1 - amt) + target * amt);
    return `rgb(${c(n >> 16, r)},${c((n >> 8) & 255, g)},${c(n & 255, b)})`;
  };
  palette = [tint(255, 245, 186, .24), tint(35, 22, 71, .3)];
  colourStops.set(hex, palette);
  return palette;
}

// Layered leaves keep a readable dark outline at map scale. Use different
// crowns and light patches so adjacent shrubs don't line up like a hedge.
const crowns = [
  'M-12 0Q-15-5-11-8Q-11-13-6-12Q-3-18 2-14Q8-16 10-10Q16-9 12-3Q15 3 7 4Q4 7-2 5Q-10 7-12 0Z',
  'M-12 2Q-16-3-12-7Q-14-11-7-11Q-5-17 0-13Q5-19 9-12Q13-11 11-7Q17-3 11 2Q8 7 2 4Q-5 9-8 4Z',
  'M-10 3Q-16 0-12-6Q-13-11-7-11Q-8-16-2-14Q1-19 7-14Q12-14 10-9Q17-4 12 0Q13 5 6 4Q2 7-2 4Q-8 7-10 3Z',
];
const leafClusters = [
  'M-11-6Q-11-12-7-11Q-6-15-2-12L0-11Q-2-7-5-8Q-7-4-11-6Z',
  'M-4-10Q-1-16 3-13Q7-16 9-10Q8-7 4-8Q2-4-1-8Z',
  'M-8-3Q-7-8-2-6Q-1-11 4-6Q6-4 1-3Q0 0-3-2Q-5 1-8-3Z',
  'M3-1Q3-5 6-5Q8-9 11-6Q13-2 9-2Q8 2 3-1Z',
];
const petals = 'M0-2C-1-5 1-5 .9-2Q5-4 2 0Q5 3 .9 2Q0 6-1 2Q-5 3-2 0Q-5-3-1-2Z';

function canopy(p) {
  const { ctx, shape, line, gradient, oval } = p;
  let index = 0;
  return (x, y, scale = 1, flower) => {
    const k = Math.abs(Math.round(x * 9 + y * 11 + index++ * 7));
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((k % 2 ? -1 : 1) * scale * .96, scale * .94);
    ctx.rotate(((k % 9) - 4) * .034);
    shape(crowns[k % 3], gradient(-16, 5, '#8abb40', '#0b4745'), '#173d42', 1.55);
    for (let i = 0; i < leafClusters.length; i++) {
      const v = i < 2 ? -15 : -8;
      shape(leafClusters[i], gradient(v, v + 10, i === 0 ? '#e1ef6a' : '#a7d839', i > 1 ? '#218347' : '#51a337'), '#256145', .56);
    }
    line('M-11-8Q-10-11-7-10Q-6-14-3-12M0-12Q2-14 4-12Q6-14 8-11M-6-5Q-4-7-2-5Q0-9 2-6', '#f9ed84', 1.08);
    line('M-10 0q2 4 6 1q2 4 5 1m3 0q2 2 5-1', '#399b65', .9);
    for (let i = 0; i < 10; i++) {
      const px = (i * 13 + k) % 19 - 9, py = (i * 7 + k) % 10 - 10;
      oval(px, py, i % 3 === 0 ? 1.8 : 1.15, .62, py < -5 ? '#f7ef8e' : '#97d254', null, 0, .9 - i % 3);
    }
    if (flower) for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(i * 5.5 - 8.5, -4 - (k + i * 3) % 5);
      ctx.rotate(i + k % 4);
      ctx.scale(i % 2 ? .88 : .64, i % 2 ? .88 : .64);
      shape(petals, flower, '#823849', .8);
      oval(-.4, -.45, 1.2, 1.2, '#fff6a2');
      ctx.restore();
    }
    ctx.restore();
  };
}

export function scene(paint) {
  return streetScene(p => {
    const { ctx } = p;
    // Keep a margin for inclined roofs and trees on the outer edges.
    ctx.translate(2.48, 2.7);
    ctx.scale(.96, .96);

    function material(colour, x, y, w, h) {
      // Leave transparent washes and artist-specified gradients intact.
      if (typeof colour !== 'string' || colour.length !== 7 || colour[0] !== '#') return colour;
      const [light, dark] = tones(colour);
      const glaze = ctx.createLinearGradient(x, y, x + w * .42, y + h);
      glaze.addColorStop(0, light);
      glaze.addColorStop(.36, colour);
      glaze.addColorStop(.78, colour);
      glaze.addColorStop(1, dark);
      return glaze;
    }

    function contour(path, colour, edge, width) {
      ctx.fillStyle = colour;
      ctx.fill(path);
      ctx.save();
      ctx.clip(path);
      // A fine warm highlight and a broader, violet reflected shadow.
      ctx.translate(-1.25, -1.8);
      ctx.lineWidth = width + 1.2;
      ctx.strokeStyle = '#22183d53';
      ctx.stroke(path);
      ctx.translate(2.05, 2.95);
      ctx.lineWidth = width + .52;
      ctx.strokeStyle = '#fff3b695';
      ctx.stroke(path);
      ctx.restore();
      ctx.lineWidth = width;
      ctx.strokeStyle = edge;
      ctx.stroke(path);
    }

    function shape(d, colour, edge = ink, width = 1.55) {
      if (!colour || !edge || width < 1.15) return p.shape(d, colour, edge, width);
      contour(new Path2D(d), material(colour, 7, 5, 115, 76), edge, width);
    }

    function oval(x, y, rx, ry, colour, edge, width = 1.2, angle = 0) {
      if (!colour || !edge || rx < 6 || ry < 4) return p.oval(x, y, rx, ry, colour, edge, width, angle);
      const path = new Path2D();
      path.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
      contour(path, material(colour, x - rx, y - ry, rx * 2, ry * 2), edge, width);
    }

    function rect(x, y, w, h, colour, edge, width = 1) {
      if (!colour || w < 5 || h < 3 || w * h < 44) return p.rect(x, y, w, h, colour, edge, width);
      const finish = material(colour, x, y, w, h);
      if (!edge || width < .9) return p.rect(x, y, w, h, finish, edge, width);
      // Narrow rails catch the light underneath the coping. The line of
      // shade below each one separates storeys without hiding small windows.
      if (h < 8 && w > 16) p.rect(x + 1, y + 1.65, w, h, '#25143953');
      const path = new Path2D();
      path.rect(x, y, w, h);
      contour(path, finish, edge, width);
    }
    paint({ ...p, shape, oval, rect, spray: canopy(p) });
  });
}

// Figures share the scale of the doors, bicycles and shop displays. A face,
// a brim or a carrier bag reads more clearly than a detailed crowd here.
export function passerby({ ctx, line, shape, oval }, x, y, shirt, size = 1, shopping = false) {
  const k = Math.abs(Math.floor(x * 13 + y * 7));
  const skin = ['#ffca94', '#d99165', '#f4ae7b', '#bc744a'][k % 4];
  const hair = ['#402535', '#4c3342', '#232439'][k % 3];
  const hat = k % 5 === 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale((x > 60 ? -1 : 1) * size, size);
  oval(.55, -.12, 3.9, 1.08, '#38274c68');
  line('M-1-4L-1.6-.65M.7-4L1.6-.75', ink, 1.36);
  line('M-1.8-.55h.9M1.45-.55h.9', '#ffe89f', .78);
  if (k % 4 === 0) {
    oval(-2.7, -5.4, 1.4, 2.2, '#a24e41', ink, .55);
    line('M-3.3-6.4l.1 1.2', '#ffbd47', .7);
  }
  shape('M-2.5-3.2L-2.2-6Q-1-8 1-7.8L2.3-6L2.4-3.2Q0-2.6-2.5-3.2Z', shirt, ink, .74);
  line('M-1.9-3.9l3.7-.1', '#49294960', .85);
  line('M-1.9-5.8l-.1 1.3M2-5.95l.9 1.1', skin, .88);
  if (shopping) {
    line('M2-3.5q.7-2 1.5-.1', ink, .53);
    shape('M1.5-3.7H4l.3 2.85H1.2Z', '#ffca54', ink, .55);
    line('M1.8-3h1.1', '#fffad3', .51);
  }
  oval(.12,-9,2.75,2.64,skin,ink,.69);
  if (k % 3 === 0) oval(-2.5,-9.34,1.16,1.52,hair,ink,.6);
  shape('M-2.54-7.9Q-4.03-11.8-.35-12.14Q2.54-12.54 3.13-9.87Q1.15-9.44.72-10.37Q-.1-8.92-1.11-9.24L-1.6-7.8Z',hair,ink,.48);
  oval(-.03,-8.5,.36,.52,ink);
  oval(1.84,-8.65,.36,.51,ink);
  oval(-.62,-7.8,.6,.34,'#e96f59');
  if (hat) shape('M-2.73-10Q-2.2-13.6.56-12.7Q2.27-12.56 2.53-11.1L4.24-10.43Q2.2-9.75-2.73-10Z','#ffcf57',ink,.65);
  else line('M-1.92-10.55Q-1.26-11.42.05-11.34','#ffffff50',.51);
  ctx.restore();
}
