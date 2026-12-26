// Original vector plates for the outer neighbourhoods. Run from the repo
// root with Node, Inkscape and ImageMagick. Only the rendered WebPs ship.
// No external art, fonts or runtime drawing dependencies are required.
import { execFileSync } from 'node:child_process';
import { districtSights } from '../../src/data/raidDistricts.js';
import { RAID_VILLAGES } from '../../src/data/raidVillages.js';

// Roof, plaster, shutters and merchant colours. The island guilds use
// carved timber, projecting decks and peaked roofs instead of masonry.
const palettes = [
  ['bb4332', 'edbc75', '337771', '115a81'], ['b54b2b', 'e68a66', '44628b', 'c73034'],
  ['417888', 'e7d5a3', '28655d', 'bf443c'], ['286187', '86bcbc', '324f6e', 'd6672a'],
  ['337e70', 'ebbe60', '705546', '338384'], ['9b3b32', 'f2ce76', '385d50', 'a2313b'],
  ['578649', 'bd7545', '245966', 'd88c1d'], ['356394', 'b97b55', '395574', '3088af'],
  ['ba6035', 'ac5943', '6f803d', 'b7522f'], ['33598a', 'a7764c', '3e5f78', '1f749a'],
  ['278575', 'c48356', '286867', 'a73c35'], ['9a3934', '9e563a', '88392d', 'd07b29'],
].map(row => row.map(c => '#' + c));
const ink = '#282239', dark = '#55332e', glow = '#fff4b7', cream = '#ffe8a9';
let out, style, coastal, port, roof, plaster, trim, colour;
const url = id => 'url(#' + id + ')';
const gold = url('gold'), beam = url('wood'), wall = url('plaster'), slate = url('steel');
const shade = (c, f) => '#' + c.slice(1).match(/../g).map(s => {
  const v = parseInt(s, 16);
  return Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f).toString(16).padStart(2, '0');
}).join('');
function grad(id, colors, horizontal = false) {
  out += '<linearGradient id="' + id + '" x2="' + (horizontal ? 1 : 0) + '" y2="' + (horizontal ? 0 : 1) + '">';
  colors.forEach((color, i) => {
    const opacity = parseInt(color.slice(7) || 'ff', 16) / 255;
    out += '<stop offset="' + i / (colors.length - 1) + '" stop-color="' + color.slice(0, 7) + '" stop-opacity="' + opacity + '"/>';
  });
  out += '</linearGradient>';
}
function paint(tag, fill, sw, line) {
  out += '<' + tag + ' fill="' + fill + '" stroke="' + (sw ? line : 'none') + '" stroke-width="' + sw + '"/>';
}
const path = (d, c, w = 3, l = ink) => paint('path d="' + d + '"', c, w, l);
const rect = (x, y, w, h, c, sw = 3, r = 2, l = ink) =>
  paint('rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '"', c, sw, l);
const dot = (x, y, w, h, c, sw = 2, l = ink) =>
  paint('ellipse cx="' + x + '" cy="' + y + '" rx="' + w + '" ry="' + h + '"', c, sw, l);
const line = (x, y, x1, y1, c = ink, w = 2) => path('M' + x + ' ' + y + 'L' + x1 + ' ' + y1, 'none', w, c);
const group = (x, y, scale = 1) => out += '<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">';
const close = () => out += '</g>';
function timber(x, y, w, h, c = beam) {
  rect(x, y, w, h, c, 2.6);
  if (h > w) {
    line(x + 2, y + 2, x + 2, y + h - 2, '#ffce87', 1.6);
    line(x + w - 3, y + h * .46, x + w - 3, y + h - 3, '#763c2d', 1.3);
  } else {
    line(x + 3, y + 2, x + w - 3, y + 2, '#ffce87', 1.6);
    line(x + 2, y + h - 2, x + w - 3, y + h - 2, '#743e2b', 1.5);
  }
}
function pillar(x, y, h, w = 14) {
  timber(x - w / 2, y, w, h, coastal ? beam : url('stone'));
  for (const end of [y, y + h - 12]) {
    rect(x - w / 2 - 3, end, w + 6, 12, coastal ? beam : url('stone'), 2.4);
    rect(x - w / 2 - 4, end + 4, w + 8, 5, gold, 1.5);
  }
}
function panel(x, y, w, h) {
  rect(x, y, w, h, wall, 4);
  if (coastal) {
    for (let k = 12; k < w; k += 12) {
      line(x + k, y + 3, x + k, y + h - 3, shade(plaster, -.38), 1.6);
      line(x + k + 2, y + 7, x + k + 2, y + h - 6, shade(plaster, .12), .9);
    }
  } else {
    for (let i = 0; i < 45; i++) {
      const a = x + 5 + (i * 91 + style * 17) % (w - 18), b = y + 5 + i * 39 % (h - 10);
      rect(a, b, 2 + i % 10, 1 + i % 5, shade(plaster, i % 2 ? -.12 : .14), 0);
    }
  }
  rect(x + 1, y + 1, w - 2, h - 2, url('sideLight'), 0);
  rect(x, y + h - 9, w, 9, url('foot'), 0);
}
function opening(x, y, w, h) {
  rect(x, y, w, h, url('interior'), 4);
  path('M' + x + ' ' + y + 'l8 10v' + (h - 20) + 'l-8 10Z', '#1e192d', 0);
  path('M' + (x + w) + ' ' + y + 'l-7 10v' + (h - 20) + 'l7 10Z', '#a4603d', 0);
  path('M' + x + ' ' + (y + h) + 'l8 -10h' + (w - 16) + 'l8 10Z', url('boards'), 1.5);
  line(x + 2, y + h - 1, x + w - 2, y + h - 1, cream, 2);
}
function finial(x, y, s = 1) {
  group(x, y, s);
  path('M-7 0 Q-15 -11 0 -24 Q15 -11 7 0Z', gold, 2);
  dot(0, -8, 3, 6, colour, 1);
  rect(-9, -1, 18, 5, gold, 1.5);
  close();
}
function tileRoof(x, y, w, h, peaked = false) {
  group(x, y);
  const wide = peaked ? w * .045 : (.21 + .04 * (port % 3)) * w;
  const slope = (w - wide) / 2, arch = coastal || port >= 3 ? 9 : 2;
  const ridge = (f, k) => [slope * (1 - k) + (wide + (w - wide) * k) * f, h * k - arch * (2 * f - 1) ** 4 * k];
  const xy = (f, k) => ridge(f, k).join(' ');
  const n = Math.ceil(w / 13), rows = Math.max(3, Math.round(h / 14));
  // Keep the fascia, its underside and exposed rafter ends on the same curve.
  const eave = t => h - arch + (4 * arch + 6) * t * (1 - t);
  const edge = 'M0 ' + (h - arch) + 'Q' + (w / 2) + ' ' + (h + arch + 3) + ' ' + w + ' ' + (h - arch);
  path(edge + 'l-15 11Q' + (w / 2) + ' ' + (h + arch + 14) + ' 15 ' + (h - arch + 11) + 'Z', url('soffit'), 2.5);
  for (let i = 1; i < n - 1; i += 2) {
    const t = (i + .5) / n;
    rect(w * t - 4, eave(t) + 4, 8, 9, beam, 1.7, 1);
  }
  path('M' + xy(0, 0) + 'L' + xy(1, 0) + 'L' + xy(1, 1) + 'L' + xy(0, 1) + 'Z', url('roof'), 5);
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
    const u = i / n, v = (i + 1) / n, a = j / rows, b = (j + 1) / rows;
    const mid = ridge((u + v) / 2, b);
    path('M' + xy(u, a) + 'L' + xy(v, a) + 'L' + xy(v, b) + 'Q' + mid[0] + ' ' + (mid[1] + 5) + ' ' + xy(u, b) + 'Z',
      shade(roof, ((i * 13 + j * 41 + style * 11) % 24 - 9) / 100 - j * .035), 1.2, shade(roof, -.56));
    path('M' + xy(u + .32 / n, a + .03) + 'L' + xy(u + .26 / n, b - .035), 'none', 2.2, shade(roof, .34));
  }
  // Broad sunlit pitch with a cool return, keeping the hand-laid tile variation.
  path(edge + 'L' + xy(1, 0) + 'L' + xy(0, 0) + 'Z', url('sideLight'), 0);
  path(edge + 'L' + xy(1, 0) + 'L' + xy(0, 0) + 'Z', url('foot'), 0);
  for (const i of [0, 1]) {
    const [ax, ay] = ridge(i, 0), [bx, by] = ridge(i, 1);
    line(ax, ay, bx, by, ink, 11);
    line(ax, ay, bx, by, coastal ? '#e8a041' : shade(roof, .23), 6.8);
    line(ax, ay - 2, bx, by - 2, cream, 1.8);
    if (coastal || port >= 3) finial(bx, by, .61);
  }
  path(edge, 'none', 14, ink); path(edge, 'none', 9, '#a6592e'); path(edge, 'none', 3, '#ffcd69');
  path('M7 ' + (eave(7 / w) - 3) + 'Q' + (w * .21) + ' ' + (h - 3) + ' ' + (w * .48) + ' ' + (h - 1.5), 'none', 1.7, glow);
  timber(slope - 7, -5, wide + 14, 9, gold);
  if (peaked) finial(w / 2, -5);
  else if (port % 2 || coastal) { finial(slope - 4, -4, .6); finial(w - slope + 4, -4, .6); }
  close();
}
function lantern(x, y) {
  line(x, y, x, y + 15, dark, 3);
  dot(x, y + 24, 10, 15, url('fire'), 2.5);
  dot(x - 3, y + 21, 3, 6, glow, 0);
  rect(x - 6, y + 8, 12, 5, gold, 1);
  rect(x - 5, y + 36, 10, 5, gold, 1);
  line(x, y + 42, x, y + 48, '#b83625', 4);
}
function shutter(x, y, w, h) {
  group(x, y);
  const arch = !coastal && port % 3 !== 0;
  const top = arch ? 'Q' + w / 2 + ' -13 ' + w + ' 13' : 'V0H' + w;
  path('M0 13' + top + 'V' + h + 'H0Z', url('window'), 6, dark);
  for (const k of [.33, .67]) line(w * k, 5, w * k, h - 3, cream, 2);
  if (arch) path('M-2 12Q' + w / 2 + ' -16 ' + (w + 2) + ' 12', 'none', 4, cream);
  for (const a of [1, w / 2 + 1]) {
    rect(a, 16, w / 2 - 2, h - 16, url('trim'), 2);
    for (let b = 21; b < h - 3; b += 5) {
      line(a + 3, b, a + w / 2 - 5, b, shade(trim, -.42), 2);
      line(a + 3, b - 1.5, a + w / 2 - 5, b - 1.5, shade(trim, .25), 1);
    }
  }
  rect(-4, h + 5, w + 11, 8, url('cast'), 0);
  rect(-5, h, w + 10, 6, gold, 2);
  close();
}
function barrel(x, y, s = 1) {
  group(x, y, s);
  path('M-19 0Q-26 21 -19 45Q0 53 19 45Q26 20 19 0Z', beam);
  for (let i = -12; i <= 12; i += 8) path('M' + i + ' 1q' + (i * .3) + ' 25 0 45', 'none', 1.3, dark);
  for (const i of [8, 31]) path('M-21 ' + i + 'q21 8 42 0v6q-21 8 -42 0Z', slate, 2);
  dot(0, 0, 19, 6, '#e69c4d');
  dot(0, 0, 13, 3, '#97562d', 1);
  close();
}
function crate(x, y, s = 1) {
  group(x, y, s);
  rect(0, 0, 47, 41, beam);
  path('M47 0l12 -7v39l-12 9Z', '#8d4424', 2);
  path('M0 0l12 -7h47l-12 7Z', '#ffd886', 2);
  for (const i of [11, 21, 31]) line(2, i, 44, i, dark, 1.5);
  for (const i of [1, -1]) {
    line(4, 20 + i * 15, 42, 20 - i * 15, dark, 8);
    line(4, 20 + i * 15, 42, 20 - i * 15, '#ffc474', 4.7);
  }
  for (const dx of [4, 42]) for (const dy of [5, 35]) dot(dx, dy, 2, 2, slate, 1);
  close();
}
function deck(y = 254) {
  dot(160, 281, 152, 13, url('contact'), 0);
  for (let x = 34; x <= 286; x += 42) {
    timber(x - 7, y, 14, 289 - y);
    rect(x - 8, 272, 16, 5, slate, 1.5);
  }
  path('M31 ' + (y - 20) + 'H289L310 ' + y + 'H10Z', url('boards'));
  for (let x = 36; x <= 286; x += 22) {
    const end = 160 + (x - 160) * 1.14;
    line(x, y - 17, end, y - 2, dark, 1.5);
    line(x + 2, y - 12, end + 2, y - 2, cream, 1.2);
    dot(end + 6, y - 5, 1.6, 1, dark, 0);
  }
  timber(10, y, 300, 11);
  for (let x = 34; x <= 286; x += 42) {
    rect(x - 7, y + 11, 14, 9, url('cast'), 0);
    dot(x, y + 5, 2, 2, slate, 1);
  }
}
function steps(x = 160, y = 253) {
  for (let i = 0; i < 4; i++) timber(x - 38 - i * 4, y + 9 * i, 76 + 8 * i, 9, coastal ? beam : url('stone'));
}
function plaque(x, y, symbol) {
  group(x, y);
  rect(-31, -14, 62, 28, gold, 2.5, 5);
  rect(-26, -10, 52, 20, colour, 1.2, 4);
  for (const s of [-19, 19]) dot(s, 0, 2, 2, glow, .8);
  path(symbol, cream, 1.2, dark);
  close();
}
function flag(x, y) {
  line(x, y, x, y + 47, ink, 6); line(x, y, x, y + 47, '#d38e46', 3);
  path('M' + x + ' ' + y + 'q21 -9 54 5l-17 6 13 11q-25 -11 -50 2Z', colour, 2.6);
  dot(x + 16, y + 10, 5, 5, cream, 1);
  dot(x, y - 3, 4, 4, gold);
}

function warehouse() {
  deck();
  panel(30, 90, 260, 150);
  const bays = port % 2 ? 2 : 3;
  const span = 240 / bays;
  for (let i = 0; i < bays; i++) {
    const x = 40 + i * span;
    opening(x + 5, 131, span - 10, 105);
    if (i === port % bays) {
      crate(x + 13, 180, .69); crate(x + 11, 206, .73);
      barrel(x + span - 23, 198, .82);
    } else {
      for (let d = 0; d < 6; d++) timber(x + 6 + d * (span - 12) / 6, 132, (span - 12) / 6, 103);
      for (const row of [142, 213]) {
        rect(x + 5, row, span - 10, 9, slate, 2);
        for (const dx of [11, span - 11]) dot(x + dx, row + 4.5, 2, 2, gold, 1);
      }
      rect(x + span / 2 - 6, 172, 12, 18, gold, 2);
    }
    pillar(x, 99, 137);
  }
  pillar(280, 99, 137);
  rect(31, 112, 258, 36, url('cast'), 0);
  tileRoof(12, 41, 296, 71);
  tileRoof(100, 30, 120, 54, true);
  plaque(160, 110, 'M-8 -7H8V7H-8ZM-6 -5l12 10M6 -5l-12 10');
  if (port % 2) { barrel(48, 237, 1); barrel(86, 248, .8); crate(229, 244); }
  else { crate(19, 239); crate(65, 248, .8); barrel(270, 226, 1.1); }
  steps();
}
function watchtower() {
  dot(160, 285, 105, 13, url('contact'), 0);
  const taper = coastal ? 30 : 20;
  for (const d of [-1, 1]) {
    const tx = 160 + (43 + taper) * d;
    line(tx, 282, 160 + 43 * d, 130, ink, 25);
    line(tx, 282, 160 + 43 * d, 130, '#ae5b2f', 19);
    line(tx - 5, 282, 155 + 43 * d, 130, '#f5bd71', 5);
    line(tx, 266, 160 - 43 * d, 168, dark, 18);
    line(tx, 266, 160 - 43 * d, 168, '#ce884e', 11);
    rect(tx - 17, 270, 34, 20, url('stone'));
  }
  timber(89 - taper / 2, 197, 142 + taper, 13);
  for (const d of [0, 1]) timber(133 + d * 44, 147, 9, 143);
  for (let i = 163; i < 290; i += 17) timber(135, i, 49, 7);
  opening(88, 84, 144, 64);
  for (const x of [96, 224]) pillar(x, 78, 75, 16);
  rect(89, 96, 142, 29, url('cast'), 0);
  if (port % 2) {
    for (const x of [126, 160, 194]) lantern(x, 83);
  } else {
    line(160, 82, 160, 109, gold, 6);
    dot(160, 132, 8, 9, gold);
    path('M131 132Q141 124 141 111Q160 86 179 111Q179 124 189 132Z', gold);
    rect(130, 126, 60, 8, gold);
  }
  flag(160, -4);
  tileRoof(45, 34, 230, 63, coastal || port === 1);
  if (port === 2 || port === 5) tileRoof(94, 25, 132, 39, true);
  for (const x of [111, 209]) {
    const dx = x < 160 ? -31 : 31;
    line(x, 183, x + dx, 157, ink, 14);
    line(x, 183, x + dx, 157, '#ab5a35', 9);
    line(x, 180, x + dx, 154, '#eba562', 2);
    dot(x, 183, 4, 4, gold, 1.5);
  }
  rect(67, 144, 186, 10, url('boards'), 2);
  timber(60, 150, 200, 15);
  for (const x of [76, 116, 160, 204, 244]) dot(x, 157, 3, 3, gold, 1.5);
  for (let i = 72; i <= 248; i += 16) timber(i - 3, 130, 7, 21);
  timber(64, 124, 192, 9, gold);
  for (const x of [68, 252]) finial(x, 124, .75);
  for (const x of [100, 220]) lantern(x, 163);
}
function inn() {
  deck();
  panel(33, 83, 254, 160);
  const bays = port === 2 || port === 4 ? 4 : 3;
  for (let i = 0; i < bays; i++) shutter(52 + i * (230 / bays), 92, 220 / bays - 18, 56);
  opening(119, 168, 82, 76);
  for (const x of [123, 179]) timber(x, 168, 18, 76);
  for (const d of [0, 1]) shutter(47 + d * 162, 172, 64, 54);
  for (const x of [34, 113, 207, 286]) pillar(x, 161, 83);
  rect(33, 84, 254, 34, url('cast'), 0);
  rect(33, 164, 254, 26, url('cast'), 0);
  rect(24, 147, 272, 9, url('boards'), 2);
  timber(20, 153, 280, 13);
  for (let i = 31; i < 295; i += 12) timber(i, 131, 6, 22);
  timber(21, 126, 278, 8, gold);
  if (coastal) {
    tileRoof(13, 36, 294, 49);
    tileRoof(68, 21, 184, 64, true);
  } else {
    tileRoof(14, 27, 292, 57);
    if (port === 1 || port === 3) for (const x of [45, 183]) tileRoof(x, 18, 92, 44, true);
  }
  for (const x of [89, 231]) lantern(x, 161);
  plaque(160, 163, 'M-12 -6h4v6h17v-3h3v10h-3v-3H-9v3h-3Z');
  steps();
  barrel(54, 239, .93);
  crate(239, 248, .84);
}
function smithy() {
  deck();
  panel(42, 129, 242, 113);
  rect(43, 142, 240, 32, url('cast'), 0);
  tileRoof(18, 71, 284, 71, coastal && port % 2 === 1);
  group(0, 0);
  if (port % 2) out += '<g transform="translate(320 0) scale(-1 1)">';
  path('M47 230V141L66 112V47H119V112L153 144V230Z', url('brick'), 4);
  for (let i = 0; i < 6; i++) {
    const y = 52 + i * 11;
    line(67, y, 118, y, dark, 2); line(82 + 20 * (i % 2), y, 82 + 20 * (i % 2), y + 10, dark, 2);
  }
  rect(56, 32, 74, 20, url('brick'), 4);
  rect(59, 32, 68, 6, url('stone'), 2);
  rect(67, 53, 51, 14, url('cast'), 0);
  path('M58 182Q99 115 141 182', 'none', 13, dark);
  path('M58 181Q99 114 141 181', 'none', 8, '#df8053');
  path('M88 142H110L106 162H92Z', url('stone'), 2);
  path('M56 222V177Q99 121 142 177V222Z', '#482431', 8);
  path('M62 217Q52 200 76 181L83 195L106 154Q123 185 118 199L133 182Q145 200 137 217Z', url('fire'));
  path('M80 217L99 186L111 205L120 193L128 217Z', '#fff6a6', 1);
  rect(35, 216, 126, 27, slate);
  pillar(272, 140, 101);
  for (const x of [184, 220, 254]) {
    line(x, 147, x, 198, dark, 7);
    rect(x - 13, 179, 26, 17, slate);
  }
  if (port % 2) out += '</g>';
  close();
  const ax = port % 2 ? 93 : 224;
  group(ax, 250);
  timber(-34, -6, 68, 44);
  path('M-63 -32H58V-11H19L12 5L27 16H-27L-16 4L-23 -12Q-44 -8 -63 -32Z', slate, 4);
  line(-49, -28, 53, -28, '#fff', 3);
  close();
  barrel(320 - ax, 243, .93);
}
function market() {
  deck();
  for (const x of [34, 160, 286]) pillar(x, 89, 155, 15);
  timber(30, 114, 260, 19);
  const n = port % 2 ? 10 : 12;
  for (let i = 0; i < n; i++) {
    const u = 9 + i * 302 / n, v = u + 302 / n;
    const left = 37 + i * 246 / n;
    path('M' + (37 + i * 246 / n) + ' 53H' + (37 + (i + 1) * 246 / n) + 'L' + v + ' 123v9q-' + (151 / n) + ' 21 -' + (302 / n) + ' 0V123Z',
      i % 2 ? url('fabric') : url('canvas'), 2.5);
    path('M' + left + ' 54h' + (246 / n) + 'L' + v + ' 123H' + u + 'Z', url('sideLight'), 0);
    path('M' + u + ' 123H' + v + 'v9q-' + (151 / n) + ' 21 -' + (302 / n) + ' 0Z', url('cast'), 0);
    line(left + 4, 62, u + 4, 117, shade(i % 2 ? colour : cream, .56), 1.5);
    line(u + 3, 122, v - 3, 122, cream, 2.3);
  }
  timber(23, 44, 274, 11, gold);
  for (const x of [30, 290]) finial(x, 43, .8);
  for (const x of [51, 269]) lantern(x, 139);
  for (const x of [92, 137, 184, 228]) {
    line(x, 144, x, 158, dark, 2);
    for (let i = 0; i < 4; i++) dot(x + (i % 2 ? -5 : 5), 157 + i * 6, 6, 8, i % 2 ? '#f0b735' : '#b64923', 1);
  }
  timber(30, 202, 260, 41);
  for (let i = 0; i < 4; i++) {
    const x = 65 + i * 63;
    for (let r = 0; r < 3; r++) for (let j = 0; j < 3 - r; j++) {
      const a = x + (j - 1 + r / 2) * 15, b = 202 - 11 * r;
      dot(a, b, 9, 10, ['#a4c431', '#ef663b', '#f6b735', '#874473'][(i + style) % 4]);
      dot(a - 2, b - 4, 3, 2, '#ffffb3', 0);
    }
    path('M' + (x - 29) + ' 205h58l-7 30h-44Z', gold);
    for (let j = 0; j < 4; j++) line(x - 23, 211 + j * 6, x + 23, 211 + j * 6, '#8c4e28', 2);
  }
  crate(25, 241); barrel(268, 239);
  if (coastal) plaque(160, 60, 'M-10 -3H10L6 6H-6ZM-6 -3Q0 -13 6 -3');
}
function boathouse() {
  deck(249);
  panel(43, 124, 234, 112);
  opening(67, 129, 186, 106);
  for (const x of [53, 267]) pillar(x, 112, 133);
  rect(44, 129, 232, 35, url('cast'), 0);
  for (const x of [93, 208]) {
    dot(x, 176, 15, 22, 'none', 7, '#bc8047');
    dot(x, 176, 21, 28, 'none', 4, '#faca73');
  }
  tileRoof(17, 52, 286, 78, coastal || port === 3);
  if (port === 0 || port === 5) flag(160, 18);
  for (const x of [36, 283]) lantern(x, 129);
  for (const x of [82, 239]) {
    line(x, 231, 320 - x, 160, '#eebf67', 6);
    path('M' + (x - 5) + ' 224l-9 18 23 -6 7 -14Z', beam, 2);
  }
  dot(160, 274, 142, 17, '#4b9aab', 2);
  path('M9 195Q160 252 311 195L273 255Q155 287 49 255Z', url('fabric'), 4);
  path('M9 195Q160 252 311 195L273 255Q155 287 49 255Z', url('sideLight'), 0);
  path('M36 240Q160 285 281 241', 'none', 3, shade(colour, -.45));
  path('M13 198Q160 256 307 198M33 230Q160 276 285 230', 'none', 6, '#ffdc82');
  for (const x of [50, 270]) {
    dot(x, 230, 8, 9, cream); dot(x, 230, 4, 5, ink);
  }
  path('M29 267q25 12 44 2m48 10q28 9 50 0m58 -6q33 9 54 -5', 'none', 4, '#a9eddf');
}

for (const [i, village] of RAID_VILLAGES.entries()) for (const island of [false, true]) {
  const id = island ? village.id : village.port;
  port = i; coastal = island; style = port + (island ? 6 : 0);
  [roof, plaster, trim, colour] = palettes[style];
  const drawings = { warehouse, watchtower, inn, smithy, market, boathouse };
  for (const role of Object.keys(districtSights(id))) {
    out = '<svg xmlns="http://www.w3.org/2000/svg" width="340" height="350" viewBox="-10 -40 340 350" stroke-linejoin="round" stroke-linecap="round"><defs>';
    out += '<radialGradient id="contact">' +
      '<stop offset="0" stop-color="#24182f" stop-opacity=".45"/>' +
      '<stop offset=".55" stop-color="#302039" stop-opacity=".29"/>' +
      '<stop offset="1" stop-color="#362743" stop-opacity="0"/></radialGradient>';
    grad('gold', ['#995021', '#ffd278', '#ffe999', '#c67e25', '#8f401e']);
    grad('wood', ['#945027', '#edaa60', '#b86b32', '#8a4423', '#65311c'], true);
    grad('boards', ['#6b3940', '#b36e45', '#f5ba76', '#ffd995']);
    grad('sideLight', ['#ffc46d27', '#fff9b649', '#fcd07b00', '#3a25453b', '#181e408f'], true);
    grad('cast', ['#161831db', '#31253e83', '#49324b00']);
    grad('foot', ['#fff3b628', '#fff3b600', '#17163900', '#26173777']);
    grad('soffit', ['#39233a', '#1a192c', '#7c4132']);
    grad('interior', ['#16182f', '#332139', '#63323a', '#be6838']);
    grad('steel', ['#485369', '#b4ccda', '#667887', '#475270']);
    grad('brick', ['#b95835', '#dd8a5e', '#8d422f'], true);
    grad('stone', ['#b17d59', '#fff2c6', '#e3c098', '#ae7851'], true);
    grad('plaster', [shade(plaster, -.45), plaster, shade(plaster, .24), shade(plaster, -.2)]);
    grad('roof', [shade(roof, .15), roof, shade(roof, -.4)]);
    grad('trim', [shade(trim, -.35), trim, shade(trim, .24), trim], true);
    grad('window', ['#382535', '#d07434', '#ffbd54']);
    grad('fire', ['#fff69b', '#ffb72e', '#f76014', '#a83420']);
    grad('canvas', ['#f1c676', '#ffedc7', '#d6aa6a', '#ffe9b8']);
    grad('fabric', [shade(colour, -.16), shade(colour, .3), colour, shade(colour, -.2)]);
    out += '</defs>';
    drawings[role]();
    const png = execFileSync('inkscape', ['--pipe', '--export-type=png', '--export-filename=-', '--export-width=680'], { input: out + '</svg>', maxBuffer: 4e6 });
    execFileSync('magick', ['png:-', '-trim', '+repage', '-resize', '340x365>', '-bordercolor', 'none', '-border', '3',
      '-quality', '92', 'assets/overseas/' + id + '/' + role + '.webp'], { input: png });
  }
}
