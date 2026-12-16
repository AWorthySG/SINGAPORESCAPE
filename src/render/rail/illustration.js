// Rail illustrations use the same coordinate system as the older districts.
// Light comes from above the left shoulder. Paint the rim inside each roof
// or wall so even a narrow spire keeps the silhouette in the source drawing.
import { scene as streetScene } from '../cityViews.js';

const ink = '#302942';

export function scene(paint) {
  return streetScene(p => {
    // Keep a margin for inclined roofs and trees on the outer edges.
    p.ctx.translate(2.48, 2.7);
    p.ctx.scale(.96, .96);
    paint(p);
  }, ink);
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
