// One tile at the foot of each stand. sprites.js caches each stocked and
// empty drawing separately, so the little details cost nothing while idle.
const INK = '#432f36';
const BRASS = '#ffc563';

function paint(c, fill, edge = INK, width = 1.15) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (edge) { c.lineWidth = width; c.strokeStyle = edge; c.stroke(); }
}
function shape(c, fill, pts, edge, width) {
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  if (fill) c.closePath();
  paint(c, fill, edge, width);
}
function stroke(c, colour, pts, width = .9) {
  shape(c, null, pts, colour, width);
}
function box(c, x, y, w, h, fill, r = 1, edge = INK, width = 1.1) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y);
  paint(c, fill, edge, width);
}
function oval(c, x, y, w, h, fill, edge = INK, width) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  paint(c, fill, edge, width);
}
function heart(c, x, y, fill) {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.moveTo(0, 3.5);
  c.bezierCurveTo(-8, -1, -2.8, -5.8, 0, -2.4);
  c.bezierCurveTo(2.8, -5.8, 8, -1, 0, 3.5);
  paint(c, fill, '#753d35', .9);
  stroke(c, '#ffeaaa', [-2.4,-1.6, -1.8,-2], .8);
  c.restore();
}
function wheel(c, x) {
  oval(c, x, 9, 3.2, 3.7, '#3d4154');
  oval(c, x - .5, 8.6, 1.5, 1.9, '#a9cace', '#232f40', .85);
}

// A hawker's two-wheeled sharing trolley with a striped canvas shade,
// wrapped parcels and a little red heart on a brass plaque.
function sharingTray(c, stocked) {
  for (const x of [-12, 12]) {
    wheel(c, x);
    box(c, x - 1, -19, 2, 24, '#b3663f');
  }
  box(c, -15, -6, 30, 15, '#a94a32', 2);
  box(c, -14, -5, 27, 12, '#e9743f', 1, null);
  for (const x of [-10,-6,6,10]) stroke(c, '#af4b38', [x,0, x,6], .7);
  shape(c, '#e6b672', [-17,-5, -14,-10, 14,-10, 17,-5]);
  if (stocked) {
    for (const x of [-12, -4, 4]) {
      box(c, x, -11, 9, 6, '#f1cf94');
      shape(c, '#fff0b9', [x,-11, x+1,-13, x+7,-13, x+9,-11, x+8,-9, x,-9], INK, .75);
      stroke(c, '#68a875', [x+4,-12.5, x+4.7,-9, x+4.7,-6], 1.6);
    }
  }
  box(c, -17, -6, 34, 3, '#ffc75c');
  box(c, -6, -3, 12, 10, '#ffeaab', 2);
  heart(c, 0, 2, '#e95c48');
  shape(c, '#ee6854', [-18,-19, -13,-25, 13,-25, 18,-19]);
  for (let i = 0; i < 7; i++) {
    const x = -17.5 + i * 5, x0 = -13 + i * 26 / 7;
    if (i % 2) shape(c, '#ffdfa1', [x0,-24.4, x0+3.7,-24.4, x+5,-19, x,-19], null);
    box(c, x, -19.5, 5, 4, i % 2 ? '#ffda94' : '#c64142', 1.8, INK, .9);
  }
  stroke(c, '#fff1b7', [-12,-24, 12,-24]);
}

// Void-deck give-away shelves. The stool and spare floorboards disappear
// as soon as the last set is claimed, leaving the heart sign in place.
function sharingShelf(c, stocked) {
  box(c, -15, -21, 30, 32, '#814b3e', 2);
  box(c, -12, -18, 24, 25, '#503441');
  for (const x of [-16, 12]) {
    box(c, x, -20, 4, 32, '#bc7446');
    stroke(c, '#ecae67', [x+1,-19, x+1,10]);
  }
  for (const y of [-21,-6,7]) {
    box(c, -17, y, 34, 3.5, '#e8a55f');
    stroke(c, '#ffe195', [-15,y+1, 15,y+1]);
  }
  if (stocked) {
    for (const x of [-9,-5,-1]) stroke(c, '#eab775', [x,-12, x+(x+5)*.25,-6.5], 1.8);
    oval(c, -5, -13, 5.8, 2.9, '#ef9550');
    oval(c, -5, -14, 5.8, 2.5, '#ffce86', INK, .9);
    box(c, 2, -13, 9, 7, '#73b1a7', 1);
    stroke(c, '#c1efc4', [3,-11.5, 10,-11.5], 1.3);
    stroke(c, '#38757f', [5,-9, 8,-9], 1.3);
    for (let i = 0; i < 3; i++) {
      const y = 4 - i * 3;
      box(c, -10 + (i % 2), y, 20, 2.8, i % 2 ? '#db9159' : '#eec684', .6, INK, .8);
      stroke(c, '#91543a', [5,y+.5, 5,y+2], .8);
    }
  }
  box(c, -7, -27, 14, 9, '#79c7b0', 2);
  heart(c, 0, -22.5, '#ffdb73');
}

function cog(c, x, y, r, metal) {
  c.save();
  c.translate(x, y);
  for (let i = 0; i < 4; i++) {
    box(c, -1.5, -r, 3, 2 * r, metal, .6, INK, .8);
    c.rotate(Math.PI / 4);
  }
  oval(c, 0, 0, r - 1.6, r - 1.6, metal, '#79584a', .85);
  oval(c, 0, 0, r * .36, r * .36, '#596575', INK, .9);
  stroke(c, '#ffedbe', [-r*.57,-.5, -r*.42,-r*.4, 0,-r*.6]);
  c.restore();
}

// The blue wheelie bin has a triangular loop on its front. Sorted metal
// fittings peek out above the lip of the open lid.
function recycling(c, stocked) {
  const navy = '#263755';
  for (const x of [-10,10]) wheel(c, x);
  shape(c, '#2861ad', [-14,-14, 14,-14, 12,8, 10,10, -10,10, -12,8], navy);
  shape(c, '#438fe3', [-13,-11, 10,-11, 8,8, -10,8], null);
  stroke(c, '#82d5fa', [-11,-10, -9.6,6], 1.5);
  stroke(c, '#203f7d', [11,-10, 9.5,7], 1.3);
  if (stocked) {
    box(c, -14, -24, 28, 12, '#2b5b9e', 3, navy);
    box(c, -12, -22, 24, 8, '#203c6b', 2, navy);
    cog(c, 5, -18, 7.6, BRASS);
    cog(c, -6, -16, 6.4, '#b3c9d3');
  } else box(c, -13, -18, 26, 5, '#4174ad', 2, navy);
  box(c, -16, -14, 32, 4, '#469eef', 1.5, navy);
  stroke(c, '#9bdeff', [-14,-12.8, 13,-12.8], 1);
  c.save();
  c.translate(0, -.6);
  for (let i = 0; i < 3; i++) {
    shape(c, '#dcf5b4', [-5,-1, -1,-7.5, 1,-7.5, 3.6,-3.4, 5,-4, 4.2,.4, -.2,-1, 1.3,-1.8, 0,-4.3, -2.8,.3], navy, .72);
    c.rotate(Math.PI * 2 / 3);
  }
  c.restore();
}

// Dockside skips have reinforced corners and yellow-black caution bands.
function salvage(c, stocked) {
  box(c, -14, -8, 28, 20, '#344753', 1);
  shape(c, '#3b5659', [-18,-7, -14,-14, 14,-14, 18,-7]);
  if (stocked) {
    for (let i = 0; i < 3; i++) {
      c.save();
      c.translate(-11 + i*5, -8);
      c.rotate((i - 1) * .22);
      box(c, -2, -13 - i*2, 5, 17 + i*2, i === 1 ? '#d99658' : '#e4bb78');
      stroke(c, '#9c5e3d', [-.5,-10, -.5,-4], .8);
      oval(c, .3, -11 - i*2, .8, .8, '#6d4b32', null);
      c.restore();
    }
    cog(c, 7, -14, 8.5, '#c8ccd0');
    cog(c, -2, -10, 6, '#ec9847');
  }
  shape(c, '#397366', [-17,-7, 17,-7, 13,10, -13,10]);
  shape(c, '#5fa891', [-14,-4, 12,-4, 10,8, -11,8], null);
  for (const x of [-11,-5,5,11]) {
    stroke(c, '#29505b', [x,-4, x*.84,8], 2.6);
    stroke(c, '#91d2ab', [x-.6,-4, x*.84-.6,7], .95);
  }
  box(c, -18.5, -8, 37, 5, '#33434c', 1.5);
  for (let x = -17; x < 14; x += 6) shape(c, BRASS, [x,-3.6, x+2,-7.5, x+5,-7.5, x+3,-3.6], null);
  box(c, -3.6, -.8, 7.2, 6.5, '#f1c56a', 1);
  stroke(c, '#643b30', [-1.5,3.9, 1.5,.9], 1.3);
}

const siteArt = { tray: sharingTray, donation: sharingShelf, recycling, salvage };
export function drawReclaimSite(ctx, obj, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  oval(ctx, 0, 10, 18, 4.3, 'rgba(47,36,43,.23)', null);
  if (obj.depleted) ctx.globalAlpha *= .68;
  siteArt[obj.def.variant](ctx, !obj.depleted);
  ctx.restore();
}
