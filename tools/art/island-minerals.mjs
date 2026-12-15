// Original mineral illustrations. Run with Node, Inkscape and ImageMagick 7.
// Each seam is a little outcrop. The bag view draws a separate specimen.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const assets = fileURLToPath(new URL('../../assets/', import.meta.url));
const ink = '#171629', chalk = '#fffce4';
const colours = str => str.split(' ').map(c => '#' + c);
// Shadow, body, lit plane, reflected light, specular edge.
const shale = colours('252033 484052 766371 b09891 ebdab6');
const ochre = colours('402430 824132 bc693a ecab64 ffe9a7');
const slate = colours('161a34 30324c 51526c 86747b d4b08c');
const sand = colours('643b38 9a5e47 d59866 f4c695 fff2c6');
const chalkstone = colours('42334c 876373 c1a18d f7dcc3 fff6d2');
const calcite = colours('734f5b c58063 f4c091 fff4c6 fffef4');
const mint = colours('00372f 006453 00af74 62e4a4 ecffb2');
const brass = colours('583126 975411 d19210 ffd857 fff7a8');
const lapis = colours('110f48 191580 2537b4 467ffa 92deff');
const quartz = colours('534678 977ea8 cbb8e4 f8e6ff ffffff');
const violet = colours('230c53 4c1196 8f35df d682ff ffe5ff');
const honey = colours('8c3615 d76807 ffad0c ffea57 fffff4');
const green = colours('012032 00524e 009279 73d7a3 e9ffb3');
const pink = colours('6f113d b51452 ee337a ff7d99 ffd6ac');
const fire = colours('841337 d31c14 f6490c ffaa1c fff492');
const boreal = colours('111a3b 19365b 136598 54cce4 c6fff5');

let seed, defs, body, uid;
const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
const one = a => a[Math.floor(rand() * a.length)];
const point = ([x, y]) => [x.toFixed(2), y.toFixed(2)].join(',');
const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const outline = p => 'M' + p.map(point).join('L') + 'Z';
function paint(d, fill, stroke = 'none', width = 1, opacity = 1) {
  body += `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`;
}
function poly(p, ...style) { paint(outline(p), ...style); }
function line(p, col, w = 1, alpha = 1) { paint('M' + p.map(point).join('L'), 'none', col, w, alpha); }
function gradient(cols, x = 0.4, y = 1) {
  const id = 'g' + uid++;
  defs += `<linearGradient id="${id}" x2="${x}" y2="${y}">${cols.map((c, i) => `<stop offset="${i / (cols.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  return 'url(#' + id + ')';
}
function place(x, y, angle, size, draw) {
  body += `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">`;
  draw();
  body += '</g>';
}
function clip(d, draw) {
  const id = 'm' + uid++;
  defs += `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
  body += `<g clip-path="url(#${id})">`;
  draw();
  body += '</g>';
}
// Jagged oval for scraped stone, fracture lines and tiny inclusions.
function contour(x, y, w, h, count = 10, rough = .14) {
  const phase = rand() * .5;
  return Array.from({ length: count }, (_, i) => {
    const t = (i + phase) * 2 * Math.PI / count, k = 1 + (rand() - .5) * 2 * rough;
    return [x + w * Math.cos(t) * k, y + h * Math.sin(t) * k];
  });
}
function grain() {
  // A shared transparent wash of broken colour keeps the facets tactile at
  // inventory scale. Each mineral also receives its own larger inclusions.
  body = '';
  for (let i = 0; i < 950; i++) {
    const x = rand() * 71, y = rand() * 71, s = .65 + rand() ** 4 * 6;
    poly(contour(x, y, s, s * (.22 + rand() * .6), 5, .5),
      one(['#fffdeb', '#ffcf88', '#a3d6fd', '#241338', '#180f25']), 'none', 0, .045 + rand() * .14);
  }
  defs += '<pattern id="grain" patternUnits="userSpaceOnUse" width="71" height="71">' + body + '</pattern>';
  body = '';
}
function finish(p, width = 2.5, border = ink) {
  poly(p, 'url(#grain)', border, width);
}
function glint(x, y, r, color = chalk) {
  place(x, y, 9, r, () => {
    paint('M0 -1.35 Q.09 -.13 1 0 Q.08 .11 0 1.25 Q-.11 .12 -1 0 Q-.1 -.11 0 -1.35Z', color);
    paint('M-.46 -.57 L.49 .48 M-.48 .49 L.46 -.56', 'none', color, .084, .82);
  });
}
function chips(x, y, w, h, n, palette, size = 3) {
  for (let i = 0; i < n; i++) {
    const s = size * (.2 + rand());
    poly(contour(x + rand() * w, y + rand() * h, s, s * (.2 + rand() * .55), 5, .6), one(palette), 'none', 0, .4 + rand() * .6);
  }
}
function stone(x, y, w, h, c = shale, amount = 11) {
  const p = contour(x, y, w, h, amount, .14);
  const top = [x - .21 * w, y - .34 * h];
  const inner = p.map((v, i) => lerp(top, v, .36 + rand() * .33));
  poly(p, c[0]);
  for (let i = 0; i < p.length; i++) {
    const j = (i + 1) % p.length, a = p[i], b = p[j], m = inner[i], n = inner[j];
    const shade = Math.min(3, Math.max(0, Math.floor(1.6 - (a[0] - x) / w - (a[1] - y) / h + rand() - .5)));
    poly([a, b, n, m], c[shade]);
    poly([m, n, b], c[shade + 1], 'none', 0, .2 + rand() * .55);
    if (shade >= 2) line([a, lerp(a, b, .78)], c[4], Math.max(1.2, w * .042), .8);
  }
  poly(inner, gradient([c[3], c[2], c[1]]));
  for (let i = 0; i < 5; i++) {
    const j = Math.floor(rand() * p.length), k = (j + 1) % p.length;
    const b = lerp(inner[j], inner[k], .7);
    poly([inner[j], b, lerp(top, inner[k], rand())], one([c[0], c[4], c[3]]), 'none', 0, .26);
    if (i < 3) line([p[j], inner[j], b], one([c[0], c[4]]), 1.1, .6);
  }
  if (w > 12) {
    chips(x - w * .67, y - h * .62, w * 1.25, h * 1.18, Math.ceil(w * .72), c, w * .092);
    finish(p, Math.min(2.8, w * .13));
  } else poly(p, 'none', ink, 1.6);
}
function tuft(x, y, s, cold = false) {
  place(x, y, 0, s, () => {
    for (const [a, n] of [[-55, 19], [48, 23], [-23, 26], [14, 19], [-68, 13]]) {
      place(0, 0, a, n / 25, () => {
        paint('M0 1 Q-7 -9 2 -26 Q2 -13 4 -7 Q4 -3 0 1', gradient(cold ?
          ['#e7fb99', '#64bf39', '#114e47'] : ['#fef772', '#a3bf18', '#404816']), ink, 1.8);
        paint('M0 0 Q-2 -9 2 -24 L3 -8Z', '#405626', 'none', 0, .7);
      });
    }
  });
}
function rubble(points, c = shale) {
  for (const [x, y, w, h] of points) stone(x, y, w, h, c, w > 20 ? 12 : 8);
}
// Columnar crystals with a pointed termination or a flat, watermelon face.
// The central plane has its own reflected ribbon and lengthwise growth lines.
function prism(x, y, r, h, angle, c, cap = null) {
  place(x, y, angle, 1, () => {
    const shoulder = -h + (cap ? .42 : 1.08) * r;
    const a = [-r, shoulder], b = [-r * .3, shoulder + .33 * r], d = [.58 * r, shoulder + .16 * r];
    const e = [r, shoulder - .12 * r], f = [r * .86, -.05 * r], g = [r * .3, r * .26], j = [-.87 * r, 0];
    const tip = [-r * .17, -h], corner = [r * .58, -h + r * (cap ? .07 : .48)];
    const p = [j, a, tip, corner, e, f, g];
    poly(p, c[0]);
    const q = [b[0] - .08 * r, .11 * r], u = [d[0] - .15 * r, .18 * r];
    poly([a, b, q, j], gradient([c[4], c[2], c[3], c[1]]), c[0], .7);
    poly([b, d, u, g, q], gradient([c[3], c[2], c[1], c[0], c[2]], .5, .93));
    poly([d, e, f, u], gradient([c[1], c[0], c[2], c[0]]));
    poly([b, d, lerp(d, u, .19), lerp(b, q, .55)], c[4], 'none', 0, .27);
    poly([q, lerp(b, q, .54), lerp(d, u, .82), lerp(b, q, .9)], c[3], 'none', 0, .48);
    for (const [v, end] of [[a, j], [b, q], [d, u]]) {
      line([v, lerp(v, end, .91)], c[4], 1.3, .85);
      for (let i = 0; i < (cap ? 8 : 3); i++) {
        const o = rand() * r * (v === d ? .32 : .56);
        const first = lerp(v, end, .06 + rand() * .32), last = lerp(v, end, .49 + rand() * .48);
        line([[first[0] + o, first[1]], [last[0] + o, last[1]]], one([c[0], c[4]]), 1 + rand(), .5);
      }
    }
    if (cap) {
      const face = [a, tip, corner, e, d, b];
      const center = [0, shoulder - r * .06];
      for (const [s, color] of [[1, green[1]], [.92, green[3]], [.83, chalk], [.76, cap[4]], [.7, cap[2]], [.52, cap[1]]]) {
        poly(face.map(v => lerp(center, v, s)), color);
      }
      line([tip, a, b, d], chalk, 1.6);
    } else {
      poly([a, tip, b], gradient([chalk, c[3], c[2]]));
      poly([tip, d, b], gradient([c[3], c[2], c[1]]));
      poly([tip, corner, e, d], gradient([c[3], c[0], c[2]]));
      poly([tip, corner, d], c[4], 'none', 0, .23);
      line([tip, b, a, tip, d, b], c[4], 1.4);
      line([d, e], c[3], 1.1);
    }
    chips(-r * .7, shoulder + .4 * r, 1.36 * r, -shoulder * .65, Math.ceil(r * .56), [c[3], c[1], c[4]], r * .075);
    finish(p, Math.min(2.7, .18 * r));
  });
}
function block(x, y, s, angle, c, slant = 0) {
  place(x, y, angle, s, () => {
    const a = [-45, -23], b = [8, -40], d = [46, -20], e = [0, 0];
    const f = [46 + slant, 24], g = [0 + slant, 47], h = [-45 + slant, 24];
    poly([a, b, d, f, g, h], c[0]);
    poly([a, b, d, e], gradient([c[3], c[4], c[2]]));
    poly([a, e, g, h], gradient([c[4], c[3], c[2], c[1]]));
    poly([d, e, g, f], gradient([c[1], c[2], c[0]], .8, .6));
    for (let i = 1; i < 13; i++) {
      const k = i / 14;
      line([lerp(a, h, k), lerp(e, g, k)], i % 2 ? c[4] : c[1], 1.3, rand() * .67);
      line([lerp(a, b, k), lerp(e, d, k)], c[1], .9, rand() * .36);
      line([lerp(e, d, k), lerp(g, f, k)], i % 2 ? c[4] : c[0], 1.1, rand() * .68);
    }
    poly([a, lerp(e, g, .32), lerp(a, h, .82)], chalk, 'none', 0, .37);
    poly([e, lerp(d, f, .56), f, g], c[0], 'none', 0, .23);
    line([b, a, e, d], chalk, 2.6);
    line([g, e], c[3], 2.3);
    line([lerp(e, d, .88), lerp(g, f, .88)], c[3], 1.45);
    chips(-33 + slant / 2, -3, 22, 28, 9, c, 2.5);
    finish([a, b, d, f, g, h], Math.min(5, 3 / s));
  });
}
// Mineral growth rings. Repeating the same uneven contour at successively
// smaller scales gives the rounded fortifications in chalcedony.
function rings(p, center, bands, stretch = 1) {
  for (const [k, c] of bands) poly(p.map(v => lerp(center, v, k * stretch)), c);
}
function botryoid(x, y, w) {
  const p = contour(x, y, w, w * .83, 19, .065);
  const centre = [x - w * .19, y - w * .24];
  rings(p, centre, [[1, mint[0]], [.84, mint[1]], [.79, mint[2]], [.66, mint[1]],
    [.58, mint[2]], [.51, mint[3]], [.43, mint[1]], [.35, mint[3]], [.23, mint[4]]]);
  poly(p.slice(10, 15), mint[4], 'none', 0, .4);
  finish(p, 1.5, '#092331');
}
function mallow(x, y, s, angle) {
  place(x, y, angle, s, () => {
    const d = 'M-75 14 Q-90 -22 -56 -35 Q-28 -84 11 -62 Q32 -45 39 -23 Q87 -17 76 21 Q85 65 37 68 Q22 77 5 59 Q-13 38 -45 48 Q-71 55 -75 14Z';
    const bands = [[1, mint[0]], [.98, mint[2]], [.93, mint[1]], [.82, mint[3]], [.77, mint[2]],
      [.71, mint[0]], [.62, mint[1]], [.56, mint[3]], [.49, mint[1]], [.38, mint[4]], [.32, mint[2]], [.25, mint[1]], [.13, mint[0]]];
    paint(d, mint[0]);
    clip(d, () => {
      for (const [cx, cy, r] of [[-22, -12, 79], [36, 26, 56], [-46, 17, 37]]) {
        const p = contour(cx, cy, r, r * .94, 26, .09);
        rings(p, [cx, cy], bands);
      }
      paint('M-78 -10L-12 -60L12 -53L-67 37Z', '#ffe7af', 'none', 0, .24);
      chips(-80, -60, 160, 120, 50, mint, 2);
    });
    paint(d, 'url(#grain)', ink, 3.8 / s);
    paint('M-75 -12 Q-73 -25 -55 -33 Q-35 -65 -11 -64 M17 -51 L32 -29', 'none', mint[4], 3.1);
  });
}
function agate(x, y, scale, angle) {
  place(x, y, angle, scale, () => {
    const p = [[-71, 12], [-61, -14], [-38, -39], [-30, -57], [-5, -78], [18, -71], [41, -42], [56, -24], [69, 9], [64, 34], [48, 60], [14, 69], [-7, 61], [-35, 68], [-58, 55], [-74, 34]];
    poly(p.map(([x, y]) => [x - 12, y + 7]), gradient(ochre), ink, 4);
    const center = [-5, 12];
    const c = ['#6e2838', '#da5946', '#ffb360', '#ffe9ac', '#902d48', '#ea6557', '#fff7d0', '#5fc8ce', '#235c92', '#142958', '#89eee1', '#fff0ca', '#ff9961', '#a42d4a', '#68183c'];
    rings(p, center, c.map((v, i) => [[1, .96, .9, .84, .81, .7, .66, .61, .58, .49, .43, .39, .33, .27, .19][i], v]));
    for (let i = 0; i < 22; i++) {
      const a = i * Math.PI / 11;
      const x = Math.cos(a) * 15, y = Math.sin(a) * 15;
      poly([[x - 7, y + 11], [x - 4, y + 8], [x * rand() - 5, y * .48 + 12]], one(['#f5b5d1', chalk, '#db5361']));
    }
    poly([[-61, -10], [-7, -72], [13, -66], [-65, 23]], chalk, 'none', 0, .22);
    finish(p, 3.4);
    line([p[1], p[2], p[3], p[4], p[5]], '#ffdab0', 2.1);
  });
}
function lapisSlab(x, y, scale, angle) {
  place(x, y, angle, scale, () => {
    const p = [[-82, 20], [-67, -27], [-34, -60], [4, -65], [54, -45], [78, -7], [71, 39], [33, 68], [-4, 62], [-49, 48]];
    poly(p, gradient([lapis[2], lapis[1], lapis[0]]));
    poly([p[0], p[1], p[2], [5,-29], [-23, -6]], gradient([lapis[4], lapis[3], lapis[2]]));
    poly([p[2], p[3], p[4], [5,-29]], lapis[3]);
    poly([p[0], [-23,-6], [5,-29], p[4], [36, 19], p[8], p[9]], gradient([lapis[3], lapis[2], lapis[1], lapis[2]]));
    poly([p[4], p[5], [36,19]], lapis[1]);
    poly([p[6], p[7], p[8], [36,19]], '#241e68');
    clip(outline(p), () => {
      chips(-77,-60,154,120,185,[...lapis,lapis[3]],7);
      for (const [path, col, width] of [
        [[[-78,34],[-39,19],[-20,0],[9,-3],[27,-25],[50,-32],[71,-54]], chalk, 5.4],
        [[[-25,4],[-9,16],[17,19],[34,14],[46,27],[69,32]], brass[3], 3.2],
        [[[-80,-8],[-56,-6],[-49,-18],[-15,-24],[-4,-53],[25,-66]], brass[4], 2.8],
        [[[32,-30],[35,-5],[47,5],[38,18],[47,32],[38,71]], '#adcedc', 1.6],
      ]) {
        line(path, lapis[0], width + 2.6);
        line(path, col, width);
        for (let j = 1; j < path.length; j++) {
          const [a,b] = path[j];
          chips(a-13,b-8,21,17,9,[brass[2],brass[3],chalk,lapis[2]], 3.2);
        }
      }
      chips(-68,-50,136,103,53,[brass[4],brass[3]],3.3);
    });
    finish(p, 3.9);
    line([p[1],p[2],p[3]], '#aeebff', 2.4);
  });
}
function ember(x,y,w,h) {
  const p = contour(x, y, w, h, 16, .115);
  poly(p, gradient([fire[4], fire[3], fire[2], fire[1], fire[0]], .28, .83));
  clip(outline(p), () => {
    chips(x-w, y-h, 2*w, 2*h, 90, fire, w*.24);
    const flash = ['#ffda32','#fff292','#ff2919','#f5fc41','#f97614','#85ffa0','#29efd4'];
    for (let i=0;i<32;i++) {
      const a=x+w*(rand()*1.6-.8), b=y+h*(rand()*1.6-.8), s=w*(.06+rand()*.19);
      poly([[a-s,b+s*.3],[a+s*.64,b-s],[a+s,b-s*.5],[a,b+s*.55]], one(flash), 'none', 0, .88);
    }
    const inner = p.map(v => lerp([x-w*.2,y-h*.3], v, .81));
    for (let i=0;i<p.length;i++) {
      const j=(i+1)%p.length;
      poly([p[i],p[j],inner[j],inner[i]], i>=9&&i<14?fire[4]:fire[0], 'none', 0, .54);
    }
    line(inner.slice(9,13), '#fff4a5', w*.08);
  });
  finish(p, Math.min(3.6, w*.095));
}
function plate(x, y, s, angle) {
  place(x, y, angle, s, () => {
    const p = [[-52,-66],[14,-88],[46,-67],[58,-20],[52,36],[16,76],[-31,81],[-54,52],[-61,-13]];
    poly(p, gradient([boreal[3],boreal[1],boreal[0]]));
    const f = [p[0],p[1],[30,-44],[34,17],[5,57],p[6],[-44,14]];
    poly(f, gradient(['#1c2548','#1477be','#39e2ed','#bff46d','#d59628','#188ece','#594ab4','#1f2042'], .61,.62));
    clip(outline(f), () => {
      for (let i=-105;i<90;i+=5) {
        const v = rand()*16;
        poly([[-60,i+48],[v+7,i],[50,i-48],[11,i+5],[-60,i+51]], one([...boreal, '#fff68a']), 'none', 0, rand()*.66);
      }
      chips(-47,-78,78,148,57,boreal,4.5);
      for (let i=-43;i<33;i+=15) {
        line([[i,-92],[i+4,-15],[i+14,-8],[i+11,42],[i+22,82]], boreal[0], 1.7, .62);
      }
      poly([[-56,-27],[33,-71],[-24,65]], '#b1f8ff', 'none',0,.23);
    });
    poly([p[1],p[2],p[3],f[2]], gradient([boreal[2],boreal[0]]));
    poly([p[3],p[4],p[5],f[3]], boreal[0]);
    poly([p[5],p[6],f[4],f[3]], boreal[1]);
    line([p[6],f[4],f[3],f[2],p[1]], '#5796ce', 1.9);
    line([p[8],p[0],p[1],p[2]], '#b7e9e4', 3);
    line([p[0],f[6],p[6]], '#a9dcdc', 1.85);
    chips(34,-40,12,63,25,boreal,3);
    finish(p, 3.1/s);
  });
}

const specimens = {
  calcite(bag) {
    if (bag) {
      block(69,96,1.11,-17,calcite,-16);
      block(116,68,1.17,18,calcite,-25);
      block(90,129,1.26,13,calcite,-18);
      glint(49,91,11);
      return;
    }
    rubble([[103,132,78,46],[168,139,21,29]], ochre);
    block(66,94,.83,-29,calcite,-22);
    block(105,73,.98,5,calcite,-23);
    block(140,107,.93,24,calcite,-18);
    block(88,131,.76,-10,calcite,-16);
    rubble([[38,138,27,22],[62,155,24,20],[131,157,42,19],[172,166,18,10]],sand);
    block(37,121,.44,-18,calcite,-15);
    block(112,158,.39,12,calcite,-10);
    tuft(28,165,.77); tuft(157,171,.6);
    glint(63,62,8);
  },
  malachite(bag) {
    if (bag) {
      botryoid(80,72,56); botryoid(132,62,34);
      mallow(101,108,1.04,-19);
      glint(43,83,9);
      return;
    }
    rubble([[76,115,55,52],[126,131,54,42]],ochre);
    for(const [x,y,w] of [[63,93,31],[90,69,39],[128,71,26],[157,107,35],[45,126,33],[102,110,46],[130,132,36],[163,141,18]]) botryoid(x,y,w);
    mallow(72,117,.73,13);
    rubble([[32,154,23,16],[59,169,21,9],[112,161,33,15],[156,159,22,11],[184,163,12,8]],ochre);
    botryoid(134,148,19); botryoid(148,155,13);
    tuft(169,165,.64); tuft(34,171,.73);
  },
  pyrite(bag) {
    if (bag) {
      block(69,110,1,-24,brass);
      block(111,81,1.36,14,brass);
      block(112,139,.72,29,brass);
      block(57,148,.41,-5,brass);
      glint(63,39,12); glint(153,139,7);
      return;
    }
    rubble([[51,118,31,39],[116,118,57,54],[156,143,33,31]],slate);
    block(62,91,.78,-27,brass);
    block(116,75,1.16,9,brass);
    block(160,120,.57,31,brass);
    rubble([[92,146,50,30],[36,149,24,28],[155,155,36,22],[67,168,23,13]],slate);
    block(81,120,.66,13,brass);
    block(122,144,.48,-20,brass);
    block(47,146,.29,9,brass);
    tuft(155,177,.72,true); tuft(26,171,.6);
    glint(67,44,10); glint(98,114,7);
  },
  banded_agate(bag) {
    if (bag) {
      agate(107,101,1.08,21);
      glint(77,50,8);
      return;
    }
    rubble([[136,116,50,47],[64,125,42,30]],sand);
    agate(101,98,.97,-11);
    agate(153,132,.5,31);
    rubble([[32,139,22,23],[59,162,29,14],[111,167,27,10],[177,154,15,12]],ochre);
    tuft(32,163,.91,true); tuft(124,175,.55);
    glint(70,52,8);
  },
  lapis(bag) {
    if (bag) {
      lapisSlab(103,102,1.05,-27);
      glint(69,49,10); glint(144,116,6);
      return;
    }
    rubble([[70,116,48,47],[142,103,36,48]],chalkstone);
    lapisSlab(85,97,.85,-29);
    rubble([[60,153,39,21],[105,159,40,22],[162,144,31,28]],chalkstone);
    lapisSlab(144,132,.58,14);
    lapisSlab(46,141,.38,-14);
    tuft(78,170,.7); tuft(169,169,.82);
    glint(83,83,8); glint(166,126,5);
  },
  amethyst(bag) {
    if (bag) {
      prism(92,146,25,102,-35,violet);
      prism(82,143,33,127,14,violet);
      prism(112,157,23,96,38,violet);
      prism(95,170,18,66,-4,violet);
      rubble([[64,164,17,13],[78,176,12,10],[125,170,23,12]],quartz);
      glint(100,55,10); glint(135,129,6);
      return;
    }
    stone(95,143,72,44,slate);
    for(const [x,h,r,a] of [[103,145,22,1],[134,100,18,24],[70,119,18,-21],[48,71,14,-29],[142,76,14,40],[93,94,23,-8],[113,76,16,14],[61,58,14,-35]]) prism(x,157,r,h,a,violet);
    rubble([[37,155,20,15],[65,154,17,21],[110,161,23,14],[151,154,24,17]],quartz);
    for(const [x,h,r,a] of [[60,43,11,-25],[88,36,10,17],[139,48,12,26]]) prism(x,164,r,h,a,violet);
    rubble([[48,174,27,12],[104,176,37,13],[157,171,24,15]],slate);
    tuft(34,175,.63,true); tuft(168,173,.7,true);
    glint(91,50,10); glint(64,120,6);
  },
  citrine(bag) {
    if (bag) {
      prism(66,152,41,149,32,honey);
      prism(48,168,20,69,-7,honey);
      prism(96,172,16,63,51,honey);
      glint(110,50,12); glint(42,127,6);
      return;
    }
    stone(102,140,79,34,shale);
    for (const [a,h,r] of [[-66,85,12],[-43,107,14],[-21,109,13],[1,105,13],[27,121,17],[48,102,14],[69,77,10],[-36,85,14],[8,84,18],[39,72,12]]) prism(98,146,r,h,a,honey);
    rubble([[36,141,27,19],[66,158,36,19],[139,155,30,21],[166,145,24,18]]);
    prism(118,167,13,48,46,honey); prism(99,164,12,46,-24,honey);
    stone(103,174,22,9,ochre);
    tuft(35,164,.65,true); tuft(164,167,.79);
    glint(135,62,10); glint(68,105,7);
  },
  tourmaline(bag) {
    if (bag) {
      prism(87,160,47,130,25,green,pink);
      prism(72,160,30,80,-32,green,pink);
      glint(100,45,10);
      return;
    }
    rubble([[62,135,42,34],[125,134,54,38]],chalkstone);
    prism(90,148,31,129,-10,green,pink);
    prism(121,153,26,116,19,green,pink);
    prism(60,147,21,90,-22,green,pink);
    prism(92,160,25,72,6,green,pink);
    prism(147,150,17,65,26,green,pink);
    rubble([[36,153,23,20],[75,167,27,11],[127,162,33,21],[166,158,26,14]],chalkstone);
    tuft(49,169,.64,true); tuft(154,174,.94,true);
    glint(61,38,8);
  },
  fire_opal(bag) {
    if (bag) {
      stone(93,108,83,65,ochre);
      ember(107,93,72,69);
      ember(56,139,29,28);
      glint(87,42,11); glint(43,119,7);
      return;
    }
    rubble([[52,100,38,38],[106,91,55,53],[156,123,36,35]],slate);
    ember(94,79,38,35); ember(44,116,28,26); ember(159,108,21,23);
    rubble([[54,147,44,23],[116,135,46,42],[163,154,26,18]],slate);
    ember(119,135,31,26); ember(84,142,14,14); ember(153,154,11,11);
    tuft(49,165,.93); tuft(166,163,.52);
    glint(77,56,8); glint(105,118,6);
  },
  labradorite(bag) {
    if (bag) {
      plate(93,104,1,-26); glint(43,87,9);
      return;
    }
    rubble([[50,126,31,37],[115,122,61,53]],slate);
    plate(117,97,.97,23);
    plate(60,120,.68,-21);
    rubble([[52,164,37,16],[113,163,42,21],[164,147,25,22]],slate);
    plate(143,139,.55,43); plate(87,157,.35,-32);
    tuft(30,173,.93,true); tuft(155,170,.69);
    glint(98,47,8); glint(137,126,5);
  },
};

for (const [name, draw] of Object.entries(specimens)) {
  if (process.argv.length > 2 && !process.argv.slice(2).includes(name)) continue;
  for (const bag of [false, true]) {
    seed = Array.from(name).reduce((n, c) => Math.imul(n, 31) + c.charCodeAt(0), bag ? 17 : 11);
    uid = 0; defs = ''; grain();
    draw(bag);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-48 -48 296 296" width="1480" height="1480" stroke-linejoin="round" stroke-linecap="round"><defs>${defs}</defs>${body}</svg>`;
    const raster = execFileSync('inkscape', ['--pipe', '--export-type=png', '--export-filename=-'], { input: svg, maxBuffer: 8 << 20 });
    const file = bag ? 'icons/item-rough_' + name : 'world/rock-' + name + '_seam';
    const size = bag ? ['-resize', '152x152', '-gravity', 'center', '-extent', '160x160'] : ['-resize', '200x'];
    execFileSync('magick', ['png:-', '-background', 'none', '-trim', '+repage', ...size,
      '-define', 'webp:lossless=true', join(assets, file + '.webp')], { input: raster });
  }
}
