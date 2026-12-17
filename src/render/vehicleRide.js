import { professionRigSrc } from './professionArt.js';
import { heroLit } from './herolight.js';

// Both vehicles use a 100-unit high drawing, viewed from the kerb. Wheel
// contact stays fixed while the sprung body and the rider's knees give.
const ink = '#192238';
const cream = '#fff6ce';
const heads = new Map();

function shade(ctx, top, bottom, ...colours) {
  const paint = ctx.createLinearGradient?.(0, top, 0, bottom);
  if (!paint?.addColorStop) return colours[0];
  colours.forEach((colour, i) => paint.addColorStop(i / (colours.length - 1), colour));
  return paint;
}

function paint(ctx, fill, stroke, width) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function path(ctx, points, fill, stroke = ink, width = 2.5) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  if (fill) ctx.closePath();
  paint(ctx, fill, stroke, width);
}

function oval(ctx, x, y, rx, ry, fill, stroke = ink, width = 2.5) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  paint(ctx, fill, stroke, width);
}

function panel(ctx, x, y, w, h, r, fill, stroke = ink, width = 2.5) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
  paint(ctx, fill, stroke, width);
}

function driver(ctx, cls, x, y, height) {
  // The rig layers are full-height transparent sheets. Only the painted
  // head rectangle belongs in the windscreen or above the rider's jacket.
  const bus = cls === 'bus_captain';
  const sw = bus ? 131 : 141, sh = bus ? 116 : 132;
  if (!heads.has(cls) && typeof Image !== 'undefined') {
    const image = new Image();
    image.src = professionRigSrc(cls, 'head');
    heads.set(cls, image);
  }
  const image = heads.get(cls);
  if (image?.complete && image.naturalWidth) {
    ctx.drawImage(heroLit(image), 0, 0, sw, sh, x, y, height * sw / sh, height);
    return;
  }
  // Give the driver a smile even on the first frame as the art loads.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(height / 40, height / 40);
  oval(ctx, 22, 20, 20, 19, bus ? '#503446' : '#78d730');
  oval(ctx, 25, 24, 17, 15, '#ffdbab');
  for (const eye of [19, 33]) path(ctx, [eye - 3, 23, eye, 20, eye + 3, 23], null);
  path(ctx, [21, 27, 26, 32, 31, 27], '#fa7161', ink, 2);
  ctx.restore();
}

function wheel(ctx, x, y, radius, roll) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius * .86, radius);
  oval(ctx, .18, -.04, .93, .92, '#10192a', ink, .16);
  oval(ctx, 0, 0, .92, .92, shade(ctx, -1, 1, '#657386', '#2a3545', '#141727'), ink, .16);
  oval(ctx, 0, 0, .65, .65, shade(ctx, -.6, .6, '#f5ffff', '#92a2bb'), ink, .12);
  ctx.rotate(roll);
  for (let i = 0; i < 5; i++) {
    oval(ctx, 0, -.41, .115, .16, '#425674', null);
    ctx.rotate(Math.PI * 2 / 5);
  }
  oval(ctx, 0, 0, .21, .21, '#f2e6be', '#374461', .1);
  ctx.restore();
}

function busSide(ctx) {
  ctx.save();
  ctx.transform(1, .085, 0, 1, 0, 0);
  panel(ctx, 2, 9, 98, 70, 7, shade(ctx, 9, 79, '#deff58', '#a5dd26', '#77bf23', '#428c39'), ink, 3.5);
  path(ctx, [7, 13, 91, 13], null, '#f7ffad', 2);
  path(ctx, [5, 60, 22, 60, 37, 54, 94, 54, 94, 57, 38, 57, 23, 64, 5, 64], '#edfaaa', null);
  panel(ctx, 4, 18, 92, 35, 4, ink, null);
  const glass = shade(ctx, 21, 50, '#92e9fa', '#407897', '#253a52');
  for (const x of [7, 21, 55]) {
    const w = x === 55 ? 17 : 12;
    panel(ctx, x, 22, w, 27, 2, glass, null);
    path(ctx, [x + 1, 34, x + 6, 22, x + 10, 22, x + 1, 43], '#deffff66', null);
    path(ctx, [x, 30, x + w, 30], null, ink, 1.6);
    panel(ctx, x + 3, 43, w - 4, 6, 2, '#597195', null);
  }
  for (const x of [35, 74]) {
    panel(ctx, x, 20, 18, 56, 2, '#28304a');
    for (const dx of [1, 10]) {
      panel(ctx, x + dx, 23, 7, 44, 1, shade(ctx, 23, 67, '#78cddd', '#283f5c', '#476580'), null);
      path(ctx, [x + dx + 4, 43, x + dx + 4, 59], null, '#ffcd61', 1.8);
    }
    path(ctx, [x + 2, 71, x + 16, 71], null, '#f5b342', 2);
  }
  panel(ctx, 3, 56, 5, 14, 2, '#ed5047', ink, 1.4);
  path(ctx, [5, 60, 6, 60], null, '#ffe69f', 2);
  for (const x of [21, 63]) oval(ctx, x, 76, 12, 13, '#141c2b', '#476926', 2.5);
  ctx.restore();
}

function busFront(ctx, facing) {
  ctx.save();
  ctx.transform(1, -.1, 0, 1, 92, 8);
  panel(ctx, 0, 9, 65, 70, 8, shade(ctx, 9, 79, '#dbff61', '#b4ed39', '#78b026'), ink, 3.5);
  panel(ctx, 2, 12, 61, 48, 6, ink, null);
  // Counter the facing transform on the destination sign only.
  ctx.save();
  ctx.translate(32.5, 22);
  ctx.scale(facing, 1);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffca53';
  ctx.font = '900 12px sans-serif';
  ctx.fillText('88', -18, -2);
  ctx.font = 'bold 7px sans-serif';
  ctx.fillText('PASIR RIS', 9, -2, 33);
  ctx.restore();
  panel(ctx, 5, 26, 55, 30, 3, shade(ctx, 26, 56, '#64b5cd', '#355b77', '#283d56'), null);
  path(ctx, [8, 45, 17, 26, 24, 26, 11, 53, 8, 53], '#dbffff66', null);
  path(ctx, [16, 53, 28, 27], null, '#defcff77', 2);
  panel(ctx, 23, 44, 29, 12, 4, '#5d96da');
  driver(ctx, 'bus_captain', 21, 24, 29);
  oval(ctx, 39, 55, 10, 3, null, ink, 3);
  for (const x of [29, 49]) oval(ctx, x, 54, 3, 2.6, '#ffd39e', ink, 1.5);
  path(ctx, [9, 54, 17, 52, 25, 52], null, ink, 2);
  path(ctx, [5, 62, 18, 65, 46, 65, 60, 62], null, '#edff92', 2.8);
  path(ctx, [16, 66, 48, 66, 44, 71, 21, 71], '#384250', ink, 1.6);
  for (const x of [5, 49]) {
    panel(ctx, x, 65, 11, 7, 3, '#ffbe36', ink, 1.7);
    oval(ctx, x + 5, 68, 3.5, 2.6, '#ffffdf', null);
  }
  panel(ctx, 3, 74, 59, 6, 3, '#354660', ink, 2);
  panel(ctx, 25, 72, 15, 6, 1, '#ffce56', ink, 1.5);
  for (const x of [-5, 69]) {
    path(ctx, [x < 0 ? 2 : 63, 24, x, 25, x, 34], null, ink, 3);
    panel(ctx, x - 3, 30, 6, 14, 3, '#3c5265', ink, 2.2);
    path(ctx, [x - 1, 33, x - 1, 38], null, '#9bd4d6', 1.5);
  }
  ctx.restore();
}

function bus(ctx, t, facing) {
  oval(ctx, 79, 90, 78, 9, '#19263950', null);
  wheel(ctx, 137, 80, 12, t * .019);
  ctx.save();
  ctx.translate(0, Math.sin(t * .016) * .7);
  path(ctx, [10, 78, 145, 71, 146, 81, 96, 90, 8, 82], ink, null);
  path(ctx, [5, 10, 53, 2, 142, 5, 153, 12, 94, 21], '#e0fb81', ink, 3);
  path(ctx, [27, 9, 55, 3, 110, 5, 85, 12], '#eef0d1', ink, 1.8);
  for (let i = 0; i < 5; i++) path(ctx, [44 + i * 9, 8, 56 + i * 9, 5], null, '#748b91', 1.5);
  busSide(ctx);
  busFront(ctx, facing);
  ctx.restore();
  wheel(ctx, 21, 82, 13, t * .018);
  wheel(ctx, 63, 86, 13, t * .018);
}

function courierBag(ctx) {
  path(ctx, [2, 33, 12, 27, 34, 29, 37, 57, 27, 64, 3, 61], '#197349', ink, 3.5);
  path(ctx, [2, 33, 12, 27, 34, 29, 25, 35], '#c5f55b');
  path(ctx, [2, 33, 25, 35, 27, 64, 3, 61], shade(ctx, 34, 63, '#8be330', '#35b556', '#19845a'));
  path(ctx, [4, 40, 25, 42, 33, 36], null, ink, 2);
  path(ctx, [5, 55, 25, 57, 33, 51], null, '#edffaf', 3);
  path(ctx, [14, 43, 10, 49, 14, 49, 13, 54, 20, 47, 16, 47, 18, 43], cream, null);
}

function scooter(ctx, t) {
  const flex = 1.2 * Math.sin(t * .023);
  oval(ctx, 54, 96, 49, 4, '#18213959', null);
  for (const x of [18, 89]) wheel(ctx, x, 89, 11, t * .023);
  // Deck, rear mudguard, telescoping stem and brake cable.
  path(ctx, [19, 89, 28, 84, 73, 84, 84, 75, 88, 81, 76, 92, 26, 92], '#3a5957', ink, 3);
  path(ctx, [29, 87, 73, 87, 82, 79], null, '#b5ee42', 3);
  path(ctx, [7, 80, 15, 76, 25, 77, 33, 84], null, ink, 5);
  path(ctx, [7, 80, 12, 78], null, '#fc5150', 3);
  path(ctx, [73, 51, 84, 73, 89, 89], null, ink, 7.5);
  path(ctx, [73, 51, 84, 73, 89, 89], null, '#81cc39', 3.5);
  ctx.beginPath();
  ctx.moveTo(79, 49);
  ctx.quadraticCurveTo(95, 56, 85, 78);
  paint(ctx, null, ink, 1.8);
  panel(ctx, 78, 50, 8, 7, 3, '#ffe680', ink, 2);
  // Two bent legs keep both soles planted, even at full compression.
  for (const x of [53, 34]) {
    const leg = [x === 53 ? 49 : 40, 61 + flex, x + 9, 69 + flex, x + 3, 80];
    path(ctx, leg, null, ink, 12);
    path(ctx, leg, null, x === 53 ? '#2e4261' : '#4b5c7a', 7);
    panel(ctx, x - 2, 76, 16, 8, 4, '#f3d49e', ink, 2.5);
    path(ctx, [x, 81, x + 11, 81], null, cream, 2);
  }
  path(ctx, [51, 42 + flex, 65, 49, 79, 45], null, ink, 11);
  path(ctx, [51, 42 + flex, 65, 49, 79, 45], null, '#32a54a', 6);
  oval(ctx, 79, 45, 5, 5, '#ffdb9f');
  path(ctx, [67, 53, 82, 44], null, ink, 5);
  ctx.save();
  ctx.translate(0, flex);
  courierBag(ctx);
  path(ctx, [30, 59, 38, 36, 56, 40, 57, 59, 47, 67, 32, 65], shade(ctx, 42, 66, '#a3f137', '#36c24b', '#11744e'), ink, 3.5);
  path(ctx, [35, 42, 42, 47, 34, 60], null, '#264c44', 5);
  path(ctx, [34, 59, 45, 61, 54, 56], null, '#eaff8a', 3);
  driver(ctx, 'delivery_rider', 25, 1, 45);
  ctx.restore();
  const sleeve = [42, 47 + flex, 53, 56 + flex, 67, 52];
  path(ctx, sleeve, null, ink, 13);
  path(ctx, sleeve, null, '#5ccb2c', 8);
  path(ctx, [41, 45 + flex, 53, 53 + flex, 61, 51], null, '#beef62', 2);
  oval(ctx, 68, 52, 5.8, 5.5, shade(ctx, 47, 57, cream, '#f2aa78'));
}

export function drawRide(ctx, cls, x, y, size, facing, timeMs = 0, moving = true) {
  const isBus = cls === 'bus_captain';
  if (!isBus && cls !== 'delivery_rider') return false;
  const face = facing < 0 ? -1 : 1;
  const t = moving ? timeMs : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face * size / 100, size / 100);
  ctx.translate(isBus ? -81 : -51, -100);
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.imageSmoothingEnabled = true;
  if (isBus) bus(ctx, t, face);
  else scooter(ctx, t);
  ctx.restore();
  return true;
}
