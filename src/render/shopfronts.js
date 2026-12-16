// Original miniature Singapore shopfronts. See docs/shop-photo-references.md.
// Work in a 116 × 84 drawing box. The caller stamps it by the centre of the kerb.
const ink = '#31293c', wood = '#773e36', brass = '#f6b641', ivory = '#ffefc6';
const shine = 'rgba(255,250,207,.62)', shade = 'rgba(57,30,54,.25)';

function shop(name, paint) {
  return { name, draw(g) {
    g.save();
    g.translate(-58, -84);
    g.lineJoin = g.lineCap = 'round';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    oval(g, 58, 78, 57, 5.6, 'rgba(38,32,48,.26)', 0);
    paint(g, name);
    g.restore();
  } };
}

// Rounded ink edges, a sunlit top plane and a cool shadow under each lip.
function wash(g, y, h, ...colours) {
  const grad = g.createLinearGradient(0, y, 0, y + h);
  colours.forEach((c, i) => grad.addColorStop(i / (colours.length - 1), c));
  return grad;
}
function finish(g, fill, w, edge = ink) {
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (w) { g.strokeStyle = edge; g.lineWidth = w; g.stroke(); }
}
function box(g, x, y, w, h, r, fill, pen = 1.2, edge) {
  g.beginPath();
  if (r && g.roundRect) g.roundRect(x, y, w, h, r);
  else g.rect(x, y, w, h);
  finish(g, fill, pen, edge);
}
function oval(g, x, y, rx, ry, fill, pen = 1, tilt = 0) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, tilt, 0, 2 * Math.PI);
  finish(g, fill, pen);
}
function shape(g, points, colour, w = 1.2, edge) {
  g.beginPath();
  g.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
  if (colour) g.closePath();
  finish(g, colour, w, edge);
}
function line(g, colour, w, ...xy) { shape(g, xy, null, w, colour); }
function letters(g, name, x, y, size, colour, maxWidth) {
  g.font = `900 ${size}px Nunito,"Trebuchet MS",sans-serif`;
  g.fillStyle = shade;
  g.fillText(name, x + .6, y + 1, maxWidth);
  g.fillStyle = colour;
  g.fillText(name, x, y, maxWidth);
}

function pavement(g, x, w, colour = '#db9965') {
  box(g, x, 73, w, 7, 3, wash(g, 73, 7, ivory, colour, '#986054'), 1.6);
  line(g, shine, 1, x + 3, 76, x + w - 3, 76);
  for (let dx = 8; dx < w - 3; dx += 12) line(g, shade, 1, x + dx, 75, x + dx - 1, 79);
}

function awning(g, x, y, w, n, a, b) {
  const step = w / n;
  box(g, x + 4, y + 6, w - 8, 10, 2, shade, 0);
  // The canvas folds radiate outwards from the wall.
  for (let i = 0; i < n; i++) {
    const l = x + step * i, t = x + 4 + (w - 8) * i / n;
    const fill = i % 2 ? b : a;
    shape(g, [t,y, t+(w-8)/n,y, l+step,y+8, l,y+8], fill, .65);
    line(g, shine, 1, t + .9, y + 1.5, l + 1.8, y + 6);
    box(g, l, y + 6, step, 6.4, 3, fill, .95);
    box(g, l + .5, y + 7.6, step - 1, 4, 2, shade, 0);
    line(g, shine, .8, l + 1.8, y + 7.8, l + step - 1.8, y + 7.8);
  }
  line(g, ink, 1.45, x, y + 8, x + 4, y, x + w - 4, y, x + w, y + 8);
}

function glass(g, x, y, w, h) {
  box(g, x, y, w, h, 2, wash(g, y, h, '#20354a', '#488895', '#a8cebe'), 1.5);
  shape(g, [x+2,y+h*.64, x+w*.62,y+2, x+w*.91,y+2, x+2,y+h*.91], 'rgba(214,253,255,.28)', 0);
  line(g, '#aacfc2', .9, x + 1.5, y + h - 3, x + w - 1.5, y + h - 3);
}
function doors(g, x, y, w = 22) {
  glass(g, x, y, w, 75 - y);
  const mid = x + w / 2;
  line(g, ink, 1.8, mid, y, mid, 75);
  line(g, ink, 1.4, x, y + 6, x + w, y + 6);
  for (const side of [-1, 1]) box(g, mid + side * 2.7 - .8, 58, 1.6, 7, .8, brass, .6);
  box(g, x - 1.5, 74, w + 3, 3, 1, ivory, 1);
}

// A backlit menu with little dishes, price dots and rules instead of tiny type.
function menu(g, x, y, w, accent, dark = false) {
  box(g, x, y, w, 11, 1.5, dark ? '#314550' : '#ffecbf', 1);
  box(g, x + 1, y + .8, w - 2, 2, .5, accent, 0);
  const rule = dark ? ivory : wood;
  oval(g, x + 4.6, y + 6.7, 3, 2.3, '#ef9c34', .55);
  line(g, '#fff1a1', .8, x + 3.1, y + 6, x + 5.3, y + 5.6);
  for (const dy of [5, 7.2, 9]) {
    line(g, rule, .8, x + 9, y + dy, x + w - 4.5, y + dy);
    oval(g, x + w - 2.2, y + dy, .7, .6, accent, 0);
  }
}
function plant(g, x, y) {
  oval(g, x, y, 7, 1.8, shade, 0);
  shape(g, [x-6,y-9, x+6,y-9, x+4.4,y, x-4.4,y], wash(g, y-9, 9, '#9e4738', '#f7974b'), 1.2);
  box(g, x-6.7, y-10, 13.4, 3.5, 1.5, '#f9c381');
  line(g, shine, 1.4, x - 3.8, y - 5, x - 3.3, y - 2);
  for (const a of [-1.06,.95,-.47,.46,0]) {
    const dx = Math.sin(a) * 5, dy = Math.cos(a) * 5;
    oval(g, x + dx, y - 10 - dy, 2.3, 5.3, a < 0 ? '#5caa55' : '#98c944', .8, a);
    line(g, '#dcee76', .8, x + dx, y - 10 - dy, x + dx * 1.58, y - 10 - dy * 1.58);
  }
}
function stool(g, x, y, colour) {
  oval(g, x, y, 6, 1.6, shade, 0);
  for (const s of [-1, 1]) line(g, ink, 1.8, x + s * 3, y - 7, x + s * 4, y);
  oval(g, x, y - 7, 5.7, 2.8, colour);
  line(g, shine, .9, x - 3.5, y - 8, x, y - 8.5);
}
function table(g, x, y) {
  oval(g, x, y, 6, 2, '#50626a');
  line(g, ink, 3, x, y - 1, x, y - 12);
  oval(g, x, y - 11, 12, 3.8, '#bb805a');
  oval(g, x, y - 12.6, 12, 3.6, ivory);
}
function kopi(g, x, y) {
  oval(g, x, y, 7, 2.1, ivory, .8);
  oval(g, x + 4.3, y - 4.3, 2.1, 2.2, ivory, .8);
  box(g, x - 4.2, y - 7, 8.4, 7, 2.7, '#fff6ce', .9);
  line(g, '#2c8a80', 1.5, x - 3, y - 3, x + 3, y - 3);
  oval(g, x, y - 7, 4.1, 1.5, '#552d27', .75);
  line(g, shine, 1.1, x, y - 10, x - 1.5, y - 12, x, y - 14);
}
function toast(g, x, y) {
  for (let i = 0; i < 3; i++) {
    const dx = x + (i % 2) * 1.5, dy = y - 3.4 * i;
    box(g, dx - 8, dy - 4.4, 16, 4.4, 1.5, '#c77033', 1);
    box(g, dx - 7, dy - 4.4, 14, 2.4, 1, i === 1 ? '#afc85d' : '#ffda7a', 0);
  }
  line(g, '#fff4ad', 1.2, x - 3, y - 10.2, x + 3, y - 10.2);
}
function drink(g, x, y, colour, lid) {
  line(g, ink, 2.5, x + 1, y - 9, x + 3, y - 16, x + 6, y - 17);
  line(g, lid, 1.2, x + 1, y - 9, x + 3, y - 16, x + 6, y - 17);
  shape(g, [x-5,y-11, x+5,y-11, x+3.8,y, x-3.8,y], colour);
  line(g, shine, 1.2, x-3, y-8, x-2.4, y-3);
  box(g, x - 5.7, y - 12, 11.4, 3, 1.4, lid, 1);
  oval(g, x + .5, y - 5, 1.8, 2.1, lid, 0);
}

function burger(g, x, y) {
  box(g, x-9, y-5, 18, 5, 2.5, '#e99339');
  box(g, x-10, y-8, 20, 4.8, 2.3, '#80381e');
  shape(g, [x-9,y-8, x+10,y-8, x+4,y-4, x+1,y-6, x-7,y-6], '#ffcb30', .7);
  for (const dx of [-7,-2,3,7]) oval(g, x+dx, y-9, 3.8, 2.5, '#8dc038', .7);
  g.beginPath();
  g.arc(x, y-10, 8.8, Math.PI, Math.PI*2);
  g.closePath();
  finish(g, wash(g, y-19, 10, '#fff09b', '#e87a2a'), 1.25);
  for (const [dx, dy] of [[-5,-13],[0,-14],[3,-16],[4,-12],[-2,-16]]) oval(g,x+dx,y+dy,1,.5,ivory,0,-.4);
}

// Cream arches and bottle-green shutters above the Bugis arcade.
function mcdonalds(g, name) {
  pavement(g, 6, 104);
  box(g, 11, 7, 94, 67, 3, wash(g, 8, 66, ivory, '#e3ab73', '#dc8051'), 2);
  box(g, 10, 5, 96, 5, 2, '#be8250');
  box(g, 8, 3, 100, 4, 2, '#ffeab7', 1.6);
  for (let x = 18; x <= 98; x += 16) {
    box(g, x-7, 9, 14, 18, 7, ivory);
    box(g, x-5.4, 11, 10.8, 16, 5, '#22515b', .9);
    for (let y = 15; y <= 22; y += 2.7) line(g, '#56be95', 1.5, x-4, y, x+4, y);
    line(g, ink, 1.1, x, 12, x, 24);
    box(g, x - 1.6, 8, 3.2, 3, .6, '#fabe77', .6);
  }
  glass(g, 15, 36, 86, 35);
  doors(g, 47, 40);
  menu(g, 74, 47, 20, '#de3c3c');
  for (const x of [12,98]) {
    box(g, x, 39, 6, 35, 1, ivory);
    box(g, x-1, 67, 8, 7, 1, '#c9784e');
  }
  box(g, 12, 24, 92, 16, 3, wash(g, 24, 16, '#f25a42', '#a62132'), 1.7);
  line(g, '#ffb04a', 1, 16, 26, 100, 26);
  letters(g, name, 58, 32, 12.7, '#fff6c6', 80);
  awning(g, 7, 39, 38, 5, '#e84034', '#ffca39');
  awning(g, 71, 39, 38, 5, '#e84034', '#ffca39');
  box(g, 14, 64, 32, 10, 1.6, '#bf4133');
  box(g, 12, 62, 35, 4, 1.8, brass);
  burger(g, 31, 64);
  table(g, 85, 79);
  drink(g, 86, 66, '#fdf0ce', '#ea4735');
  plant(g, 12, 79);
  plant(g, 104, 77);
}

// An angular two-tone canopy, street seating and a glazed serving hatch.
function kfc(g, name) {
  pavement(g, 4, 107, '#ad9b90');
  box(g, 12, 16, 93, 58, 2, '#3e4350', 2);
  glass(g, 15, 33, 83, 38);
  doors(g, 39, 35, 21);
  line(g, ink, 2, 27, 36, 27, 69);
  box(g, 99, 29, 7, 46, 1, '#cd2437', 1.4);
  for (let x = 18; x <= 90; x += 8) box(g, x, 12, 5, 9, 1, '#303445', .7);
  shape(g, [9,35, 19,12, 101,12, 109,35], wash(g, 12, 23, '#73808a', '#292e3c'), 1.9);
  line(g, '#aab7b3', 1.6, 19, 14, 100, 14);
  for (let y = 18; y < 31; y += 3.4) line(g, '#88aeb3', 1.4, 20, y, 97, y);
  shape(g, [8,73, 14,30, 109,30, 109,37, 21,37, 15,73], '#ee3943', 1.6);
  box(g, 30, 5, 55, 27, 5, wash(g, 5, 26, '#515260', '#20202e'), 1.8);
  for (const x of [33,77]) box(g, x, 8, 5, 21, 1.8, '#ef4244', 0);
  letters(g, name, 57.5, 19.5, 17.8, '#fff6df', 36);
  awning(g, 61, 34, 48, 7, '#d93142', '#ffe9ca');
  menu(g, 65, 47, 17, '#ff5253', true);
  box(g, 62, 62, 40, 12, 1, '#a94036');
  box(g, 60, 61, 44, 4, 1.8, '#ffdfb8');
  // Drumsticks, an enamel pail and the rolled lip.
  for (const [x,a] of [[82,-.8],[89,.15],[95,.95]]) {
    const dx = x + Math.sin(a)*6, dy = 51 - Math.cos(a)*6;
    line(g, ink, 3.8, x, 52, dx, dy);
    line(g, ivory, 2, x, 52, dx, dy);
    oval(g, dx, dy, 2, 1.5, ivory, .8, a);
    oval(g, x, 52, 4.2, 5.3, '#ed922f', 1, a);
    oval(g, x - 1, 50, 1.5, .8, '#ffe278', 0, a);
  }
  shape(g, [76,54, 101,54, 98,64, 79,64], ivory);
  for (const x of [81,87,93]) box(g, x, 55, 3, 8, .5, '#d73238', 0);
  box(g, 75, 53, 27, 3, 1, '#fe6440', 1);
  stool(g, 16, 80, '#e63438');
  stool(g, 37, 80, '#e63438');
  table(g, 26, 77);
  drink(g, 26, 64, '#ed4938', ivory);
}

function lantern(g, x, y) {
  line(g, wood, 1.6, x, y - 11, x, y + 13);
  box(g, x-2, y+6, 4, 3, 1, brass, .9);
  oval(g, x, y, 6, 7.7, '#ab2434', 1.25);
  oval(g, x, y, 3.4, 7.5, '#fa4a30', .65);
  line(g, '#ff9a54', 1.6, x - 1.4, y - 4, x - 1.9, y - 1);
  box(g, x-3, y-9, 6, 3, .8, brass, .8);
}

// A red kopitiam counter, three lightboxes, and a kaya breakfast.
function yakun(g, name) {
  pavement(g, 10, 96);
  box(g, 14, 19, 88, 56, 2, wash(g, 20, 55, '#2f2937', '#854237', '#f0a54c'), 2);
  for (const x of [14,94]) {
    box(g, x, 26, 8, 49, 1, '#b73835', 1.6);
    line(g, '#fd8360', 1.5, x+2, 33, x+2, 69);
    box(g, x-1, 67, 10, 8, 1, wood);
  }
  glass(g, 22, 35, 72, 26);
  for (const x of [27,48,69]) menu(g, x, 40, 20, '#be2634');
  // Overlapping rows of glazed terracotta tiles.
  shape(g, [6,23, 24,5, 92,5, 110,23], '#702a2b', 2);
  for (let row = 0; row < 3; row++) {
    const y = 6 + row * 5, start = 22 - row * 6;
    const tiles = 12 + row * 2;
    for (let i = 0; i < tiles; i++) {
      const x = start + (116 - start * 2) * i / tiles;
      box(g, x, y, 6.8, 7.5, 2.8, wash(g, y, 8, '#fda457', '#ca5135', '#913032'), .8);
      line(g, '#ffd68b', .9, x+2, y+1.8, x+2, y+3.8);
    }
  }
  box(g, 20, 3, 76, 4.4, 2.2, '#dc5832', 1.5);
  line(g, '#ffd485', 1, 23, 4.5, 93, 4.5);
  box(g, 5, 21, 106, 6, 2, wood, 1.6);
  box(g, 10, 16, 96, 18, 3, '#8a2031', 1.8);
  box(g, 12, 18, 92, 14, 2, null, .85, brass);
  letters(g, name, 58, 25.3, 10.6, '#ffe9af', 86);
  awning(g, 21, 33, 74, 9, '#e7bd86', ivory);
  lantern(g, 12, 39);
  lantern(g, 104, 39);
  box(g, 19, 59, 78, 16, 2, '#b53334', 1.6);
  box(g, 32, 63, 56, 10, 1.5, ivory, .8);
  for (let x = 37; x <= 84; x += 9) shape(g, [x,65, x+3,68, x,71, x-3,68], '#e29959', .6, wood);
  box(g, 17, 58, 82, 4, 1.8, '#ffe8c1');
  toast(g, 39, 60);
  kopi(g, 60, 59);
  oval(g, 79, 59, 8, 2.2, ivory);
  for (const x of [76,82]) oval(g, x, 56, 3, 3.8, '#ffe29e', .8, .3);
  stool(g, 31, 81, '#e24d38');
  stool(g, 85, 81, '#e24d38');
}

function puff(g, x, y, r) {
  g.beginPath();
  g.ellipse(x, y, r, r*.72, 0, Math.PI, Math.PI*2);
  g.quadraticCurveTo(x, y + r*.2, x-r, y);
  finish(g, wash(g, y-r*.74, r*.85, '#fff29b', '#f9ad32', '#cc6321'), r > 10 ? 1.5 : .85, wood);
  for (let i = 1; i <= 9; i++) {
    const a = i * Math.PI / 10;
    oval(g, x - Math.cos(a)*r*.94, y - Math.sin(a)*r*.71, r*.16, r*.107, '#ffcf58', r*.05, a - Math.PI*.42);
  }
  line(g, '#b96624', r*.07, x-r*.3, y-r*.13, x-r*.19, y-r*.38);
  line(g, '#b96624', r*.07, x+r*.03, y-r*.13, x+r*.15, y-r*.38);
}

// Barrel-vault kiosk with a pastry crest and a walk-up glass warmer.
function oldchangkee(g, name) {
  pavement(g, 12, 92, '#c89358');
  box(g, 17, 24, 82, 51, 3, '#ab5238', 1.9);
  glass(g, 20, 36, 76, 24);
  g.beginPath();
  g.moveTo(10, 35);
  g.bezierCurveTo(10, -2, 106, -2, 106, 35);
  g.closePath();
  finish(g, wash(g, 8, 27, '#9fd8cd', '#407278', '#2b4052'), 2);
  for (const sign of [-1, 1]) {
    for (const dx of [18,31]) {
      g.beginPath(); g.moveTo(58 + sign*dx, dx === 18 ? 10 : 14);
      g.quadraticCurveTo(58 + sign*(dx+7), 21, 58 + sign*(dx+7), 30);
      finish(g, null, 2, '#f2ba60');
    }
  }
  puff(g, 58, 16, 17.5);
  box(g, 11, 17, 94, 17, 5, wash(g, 17, 17, '#fff08c', '#ffbf31'), 1.8);
  letters(g, name, 58, 26, 11.7, '#572e24', 84);
  awning(g, 9, 33, 98, 11, '#f7a21e', '#ffda51');
  box(g, 16, 50, 84, 24, 2, wash(g, 50, 23, '#793b29', '#b35529', '#fba433'), 1.6);
  box(g, 18, 46, 80, 17, 2, '#72423d', 1.5);
  for (const x of [28,45,62]) puff(g, x, 60, 7.6);
  for (let x = 76; x < 95; x += 5.7) {
    line(g, ivory, 1.2, x, 61, x+2, 47);
    for (let row = 0; row < 3; row++) oval(g, x + row*.55, 58-row*3.9, 2.3, 2.1, row % 2 ? '#f07c31' : '#ffcf69', .7);
  }
  for (const x of [20,53,87]) shape(g, [x,60, x+6,47, x+10,47, x+4,60], 'rgba(244,254,247,.26)', 0);
  box(g, 14, 61, 88, 4.4, 1.6, '#ffd25a');
  for (let x = 26; x < 95; x += 10) box(g, x, 67, 8, 5, 1.2, '#ffdc72', .75, wood);
  shape(g, [5,79, 10,57, 25,57, 30,79, 25,79, 22,76, 9,76, 8,79], '#b37035');
  menu(g, 8, 60, 17, brass, true);
  line(g, ivory, 1, 10, 73, 22, 73);
  plant(g, 103, 80);
}

// Sea-glass fascia, an airy cafe window, overhead fan and marble tables.
function toastbox(g, name) {
  pavement(g, 7, 102, '#94aaa0');
  box(g, 11, 14, 94, 60, 3, '#f9e4b8', 1.8);
  box(g, 15, 26, 86, 39, 1.5, wash(g, 27, 38, '#477a73', '#c7804c', '#ffdf97'), 1.7);
  glass(g, 17, 35, 28, 27);
  doors(g, 47, 32);
  for (const x of [17,68]) {
    box(g, x, 62, 31, 12, 1.6, '#f9efc7', 1);
    for (let dx = 4; dx <= 28; dx += 8) {
      shape(g, [x+dx,64, x+dx+3,68, x+dx,72, x+dx-3,68], '#489d99', .8, '#29626d');
    }
  }
  for (const y of [51,59]) {
    box(g, 72, y, 24, 2.5, .5, wood, .8);
    for (let dx = 0; dx < 20; dx += 7) {
      box(g, 74+dx, y-5, 5, 5, 1, dx === 7 ? '#ebbd6e' : ivory, .8);
      line(g, '#2f807b', 1, 75+dx, y-3, 78+dx, y-3);
    }
  }
  box(g, 13, 8, 90, 11, 2.8, '#f8e6be', 1.7);
  for (let x = 18; x < 100; x += 8) box(g, x, 9, 3.5, 6, 1.6, '#467574', .8);
  box(g, 10, 5, 96, 4, 2, '#9edacc', 1.5);
  for (const x of [13,103]) {
    box(g, x-3.5, 5, 7, 67, 1.6, ivory, 1.3);
    box(g, x-4.5, 3, 9, 4, 1.5, '#75bbb2');
    box(g, x-4.5, 62, 9, 12, 1.5, '#79b7a7');
  }
  box(g, 7, 15, 102, 17, 2.5, wash(g, 15, 17, '#d8f5dc', '#92dace'), 1.7);
  line(g, '#fef4c6', 1.3, 12, 17, 104, 17);
  letters(g, name, 58, 24, 13.3, '#263847', 77);
  awning(g, 6, 31, 104, 13, '#479796', '#ffefce');
  // A ceiling fan seen edge-on and a counter menu.
  line(g, ink, 1, 31, 43, 31, 47);
  for (const s of [-1,1]) oval(g, 31 + s*6, 47, 5.4, 1.2, '#faecca', .65, -.16);
  oval(g, 31, 47, 2, 2, brass, .8);
  menu(g, 74, 44, 19, '#de7747');
  stool(g, 17, 81, '#4c9794');
  stool(g, 98, 81, '#4c9794');
  table(g, 31, 78);
  kopi(g, 31, 65);
  table(g, 84, 78);
  toast(g, 84, 65);
}

// A lime and timber drinks bar, with the open griddle next to a chilled case.
function mrbean(g, name) {
  pavement(g, 12, 92, '#b59361');
  box(g, 17, 20, 82, 55, 4, wash(g, 20, 54, '#283541', '#7f6752', '#ffce70'), 2);
  for (const x of [16,94]) {
    box(g, x, 27, 6, 47, 2, '#c88c42', 1.5);
    for (let y = 39; y < 70; y += 5) line(g, '#905338', .9, x, y, x + 6, y);
  }
  box(g, 12, 11, 92, 22, 8, '#9a643e', 1.7);
  for (let y = 14; y <= 29; y += 3.1) line(g, '#ebaf62', 1.6, 16, y, 100, y);
  box(g, 8, 16, 99, 19, 6, '#9ad038', 1.8);
  box(g, 11, 18.6, 93, 13.8, 4.5, '#fff8d7', .8, '#5c7527');
  letters(g, name, 48.5, 26, 13, '#384e23', 65);
  // A large cup with two fresh leaves, silhouetted above the parapet.
  oval(g, 79, 13, 4.4, 9, '#77bb4b', 1.2, -.96);
  oval(g, 98, 13, 4, 8.3, '#abd849', 1.2, .85);
  line(g, '#d2ed71', 1.1, 76, 11, 84, 16);
  g.save();
  g.translate(90, 29); g.scale(1.5, 1.5);
  drink(g, 0, 0, ivory, '#90c940');
  g.restore();
  awning(g, 12, 34, 37, 5, '#75b73e', '#cae66b');
  glass(g, 23, 44, 21, 19);
  for (const y of [52,60]) {
    for (const x of [26,32,38]) {
      box(g, x, y-6, 3.8, 6, 1.2, ivory, .7);
      line(g, '#abdb39', 1.8, x+.6, y-5, x+3, y-5);
    }
    line(g, '#bae8dd', .9, 24, y, 43, y);
  }
  for (const x of [47,70]) menu(g, x, 37, 21, '#85bb2a');
  box(g, 16, 61, 84, 13.5, 2, wash(g, 61, 13, '#ffd766', '#cf7a36'), 1.5);
  box(g, 70, 62, 29, 12, 1.6, '#92bd39', 1);
  line(g, '#ffeca0', 1, 20, 67, 66, 67);
  box(g, 14, 60, 88, 4.4, 1.7, '#ffe6ae');
  oval(g, 58, 60, 12, 3, '#434756', 1.1);
  for (const [x,y] of [[52,58],[63,58],[58,55]]) {
    oval(g, x, y, 5, 3.7, '#ce712f', .9);
    oval(g, x, y-1.1, 4.5, 2.6, '#ffce75', .6);
  }
  drink(g, 79, 61, '#ffedb9', '#8fbf28');
  drink(g, 90, 60, '#eed7b0', '#51a177');
  plant(g, 13, 80);
}

// Neighbourhood supermarkets. Keep the price tags blank at this scale.
function produce(g, x, y, colour) {
  box(g, x - 14, y - 13, 28, 12, 2, '#914933');
  for (const [dx, dy] of [[-6,-14],[0,-16],[6,-14],[-9,-11],[-3,-11],[3,-11],[9,-11]]) {
    oval(g, x + dx, y + dy, 3.6, 3.7, colour, .75);
    oval(g, x + dx - 1, y + dy - 1.4, 1.35, .8, shine, 0, -.5);
    oval(g, x + dx + 1, y + dy - 3.5, 1.9, .95, '#6caa3e', .45, -.38);
  }
  for (const dy of [-9,-4.5]) box(g, x - 15, y + dy, 30, 4.2, 1, '#e8a04c', .9);
  box(g, x - 4, y - 8, 8, 5.2, .8, ivory, .7);
  line(g, wood, .9, x - 2, y - 5.5, x + 2, y - 5.5);
}

function groceries(g, x, y) {
  const colours = ['#f35641', '#ffcd57', '#77ced0', '#bed95c'];
  for (let row = 0; row < 3; row++) {
    const top = y + row * 8;
    for (let i = 0; i < 5; i++) {
      const dx = x + i * 5;
      box(g, dx, top, 4.8, 6.5, .9, colours[(i + row) % 4], .8);
      line(g, ivory, 1.5, dx + 1, top + 2.5, dx + 3.5, top + 2.5);
    }
    box(g, x - 1, top + 6, 27, 2.2, .5, '#e6cb97', .75);
  }
}

// The blue lightbox sits above a neighbourhood wet market. A pair of
// silver fish swim in the aerated tank beside the crates of oranges.
function shengsiong(g, name) {
  pavement(g, 3, 110, '#eeb46c');
  box(g, 9, 8, 98, 66, 2, '#ffefc5', 1.8);
  for (let x = 14; x < 93; x += 10) box(g,x,11,6,7,1,'#6c9bb1',1);
  glass(g, 14, 36, 88, 37);
  groceries(g, 17, 43);
  doors(g, 45, 38, 26);
  for (const x of [8,101]) {
    box(g, x, 34, 7, 40, 1, '#ed4941', 1.4);
    line(g, '#ff9662', 1.5, x + 2, 37, x + 2, 68);
  }
  box(g, 5, 16, 106, 21, 3, wash(g,16,21,'#2877b4','#123675'), 2);
  line(g, '#80deed', 1, 8, 18, 108, 18);
  letters(g, name, 58, 27, 15, '#fffbea', 99);
  box(g, 6, 36, 104, 5, 1.5, '#e83742', 1.2);
  line(g, '#ffd16b', 1.3, 9, 38, 107, 38);
  box(g, 78, 3, 29, 14, 5, '#d22b34', 1.5);
  letters(g, '24h', 92.5, 10.5, 10.5, ivory, 24);
  produce(g, 20, 78, '#ff891a');
  box(g, 74, 46, 34, 30, 2, '#244676', 1.6);
  box(g, 76, 49, 30, 21, 1, wash(g,49,21,'#87ece1','#269cc4','#1b6192'), 1);
  for (const [x,y,r] of [[86,55,1],[96,64,-1]]) {
    shape(g, [x-4*r,y, x-9*r,y-3, x-9*r,y+3], '#feae4c', .75);
    oval(g, x, y, 6, 3.3, '#f5fbd9', .95);
    oval(g, x + 3*r, y - .5, 1, 1, ink, 0);
    line(g, '#45a8bd', 1.2, x - 4*r, y, x, y + 1);
  }
  for (const [x,y] of [[100,53],[102,57],[83,66],[81,62]]) oval(g,x,y,1.2,1.2,shine,0);
  line(g, '#72bace', 1, 77, 72, 105, 72);
}

// A blue wraparound sign over tall glass doors. A red-handled trolley
// waits on the ramp by the stack of matching hand baskets.
function fairprice(g, name) {
  pavement(g, 4, 108, '#aeb4b7');
  box(g, 12, 8, 92, 66, 3, '#fff6d8', 1.8);
  box(g, 10, 5, 96, 6, 2, '#b3d5da', 1.6);
  line(g, '#fffdea', 2, 13, 7, 103, 7);
  glass(g, 16, 33, 84, 39);
  groceries(g, 20, 42);
  groceries(g, 72, 42);
  doors(g, 46, 35, 25);
  shape(g, [40,78, 46,72, 71,72, 77,78], '#f9efd6', 1.2);
  for (const x of [15,94]) {
    box(g, x, 32, 7, 42, 1, '#fcf7e8', 1.25);
    box(g, x - 1, 66, 9, 8, 1, '#2370b5');
  }
  box(g, 6, 11, 104, 24, 6, wash(g,11,24,'#238cd1','#1142a1'), 1.9);
  line(g, '#7be3f4', 1.4, 12, 14, 104, 14);
  letters(g, name, 58, 24, 17.5, '#fffdeb', 88);
  shape(g, [7,33, 109,33, 103,38, 13,38], '#ea373e', 1.3);
  for (const y of [67,63,59,55]) {
    shape(g, [86,y, 107,y, 105,y+8, 88,y+8], '#1264a6', 1);
    line(g, '#60d2ea', 1.4, 88, y+2, 105, y+2);
  }
  line(g, ink, 3, 5, 53, 13, 53, 18, 74, 37, 74);
  line(g, '#d9f4eb', 1.5, 13, 53, 18, 74, 37, 74);
  box(g, 4, 51, 10, 4, 2, '#f23e44');
  shape(g, [14,57, 41,57, 38,69, 17,69], '#c5dedf', 1.5);
  for (const x of [19,24,29,34]) line(g, '#577885', 1.2, x, 58, x + .8, 68);
  line(g, '#577885', 1.2, 16, 63, 39, 63);
  for (const x of [20,35]) oval(g, x, 77, 2.7, 2.7, '#91abb1', 1.8);
}

// Green warehouse portal, yellow canopy and a pallet of bottled water.
function giant(g, name) {
  pavement(g, 3, 110);
  shape(g, [9,74, 9,22, 27,10, 89,10, 107,22, 107,74], '#158651', 2);
  for (let x = 15; x < 107; x += 6) line(g, '#55b961', 2, x, 22, x, 71);
  glass(g, 17, 35, 82, 38);
  groceries(g, 68, 42);
  doors(g, 34, 38, 29);
  shape(g, [5,37, 12,28, 104,28, 111,37], wash(g,28,9,'#fff59a','#ffba1a'), 1.5);
  box(g, 5, 36, 106, 5, 1.5, '#ffd135', 1.4);
  for (const x of [16,29,87,100]) oval(g,x,38,2,1,'#fffdda',0);
  box(g, 24, 4, 68, 29, 10, wash(g,4,29,'#1da75f','#08603b'), 2);
  box(g, 27, 7, 62, 23, 8, null, 1.2, '#dfff79');
  letters(g, name, 58, 20, 19, '#fffbe2', 54);
  for (const y of [63,50]) {
    for (let x = 78; x <= 101; x += 6) {
      box(g, x+1, y, 4, 3, .7, '#167acb', .8);
      box(g, x, y+2, 6, 11, 2, '#adf1f4', .9);
      box(g, x+.4, y+6, 5.2, 4, .6, '#2a98d4', 0);
    }
    line(g, shine, 1.6, 79, y+8, 101, y+5);
  }
  box(g, 75, 75, 31, 3, 1, '#bb7937');
  plant(g, 10, 73);
  produce(g, 21, 79, '#ef4942');
}

// Glazed clerestory, dark timber and green striped shades above the
// bakery and fruit displays.
function coldstorage(g, name) {
  pavement(g, 5, 106, '#af9873');
  box(g, 11, 19, 94, 55, 2, '#563930', 2);
  glass(g, 16, 35, 84, 36);
  doors(g, 45, 34, 26);
  for (const x of [12,40,71,99]) {
    box(g,x,28,5,46,1,'#b67947',1.3);
    line(g, '#f9c477', 1, x+1.4, 38, x+1.4, 71);
  }
  g.beginPath();
  g.moveTo(22,21);
  g.bezierCurveTo(29,-3,87,-3,94,21);
  g.closePath();
  finish(g, wash(g,3,18,'#ffdf88','#539b86'), 2);
  for (const dx of [-24,-12,0,12,24]) line(g, ink, 1.5, 58+dx, 5+Math.abs(dx)*.17, 58+dx*1.22, 18);
  box(g, 7, 15, 102, 21, 3, wash(g,15,21,'#285441','#102f32'), 2);
  box(g, 9.5, 17.5, 97, 16, 2, null, .9, '#e8bb72');
  letters(g, name, 58, 26, 13.5, '#fff3d0', 91);
  for (const x of [6,72]) awning(g,x,35,38,5,'#22664e',ivory);
  for (const [x,y,a] of [[16,63,-.42],[22,61,-.24],[27,63,.18],[32,64,.42]]) {
    oval(g,x,y,3.6,12,'#ef9940',1,a);
    for (const dy of [-7,-3,1]) line(g, '#ffeba2', 1.6, x-1.5-dy*a,y+dy, x+1.5-dy*a,y+dy-1);
  }
  shape(g,[9,64, 39,64, 36,77, 12,77],'#98522f',1.5);
  for (const y of [67,71,75]) line(g, '#e6a451', 2, 13,y,35,y);
  produce(g, 93, 78, '#9ac93c');
}

export const SHOPFRONTS = {
  mcdonalds: shop('McDonald’s', mcdonalds),
  kfc: shop('KFC', kfc),
  yakun: shop('Ya Kun Kaya Toast', yakun),
  oldchangkee: shop('Old Chang Kee', oldchangkee),
  toastbox: shop('Toast Box', toastbox),
  mrbean: shop('Mr Bean', mrbean),
  shengsiong: shop('Sheng Siong', shengsiong),
  fairprice: shop('FairPrice', fairprice),
  giant: shop('Giant', giant),
  coldstorage: shop('Cold Storage', coldstorage),
};
for (const [chain, design] of Object.entries(SHOPFRONTS)) design.illustration = 'shop-' + chain;
