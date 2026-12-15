// Original world sprites. Run with Node, Inkscape and ImageMagick.
// Distances are in drawing units, with the trunk centred above (0, 170).
// Each section of a limb records its centre and local radius. Crowns are
// placed from back to front, with independent widths, depths and lighting.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const trees = {
  saga: {
    bark: '79342d eb8b41 ffdb75 8d4436 3e2337', green: 'ffef78 92d33d 34983d 117352 15434a',
    trunk: [[0,171,20],[5,151,14],[-8,121,11],[0,98,10],[-5,71,7],[5,35,2]],
    limbs: [
      [[-4,123,9],[-15,104,8],[-47,102,5],[-66,78,2]], [[-33,102,4],[-39,73,2]],
      [[-3,113,8],[14,93,8],[46,92,5],[71,69,2]], [[24,94,5],[32,64,3],[46,43,1]],
      [[0,91,6],[-24,67,5],[-51,51,1]],
    ],
    crowns: [[-22,67,40,34,2],[24,61,43,36,2],[-65,72,29,22],[66,65,29,23],
      [-44,43,35,26],[43,38,31,27],[-8,28,44,27],[-27,72,31,21],[16,58,35,26]],
    fruit: [[-55,83,1,-18],[41,78,1.1,9],[4,73,1.05,-15],[-28,43,.9,14],[69,58,.8,-14]],
  },
  trumpet: {
    bark: '7e4743 d59867 fff2bf b17053 44263b', green: 'ffe89f fcb9db ff79b0 c64188 712f65',
    trunk: [[0,172,16],[-7,153,12],[4,130,10],[6,112,8],[-4,90,6],[1,46,2]],
    limbs: [
      [[4,126,6],[19,107,6],[45,98,5],[57,62,1]], [[34,102,4],[26,53,1]],
      [[4,131,7],[-9,114,7],[-39,107,5],[-47,77,2]], [[-21,114,5],[-17,74,2]],
      [[0,100,6],[-29,68,3],[-36,48,1]], [[-3,92,5],[9,74,4],[16,39,2]],
    ],
    crowns: [[-7,76,44,32,2],[-51,77,30,23],[52,67,32,26],[27,38,36,31],
      [-33,46,35,32],[-8,26,29,24],[21,79,31,22],[-10,60,34,25]],
    fruit: [[-50,69,1],[-25,33,1],[48,62,1.1],[14,27,1.1],[-8,58,1.25],[23,79,.85]],
  },
  tanjong: {
    bark: '56303b a54f31 ffbc5a 783534 371a31', green: 'fff486 75bc43 20934d 08705a 112f43',
    trunk: [[1,173,20],[-2,141,13],[2,118,12],[-3,90,10],[4,44,3]],
    limbs: [
      [[-2,144,10],[-16,122,7],[-38,119,5],[-54,86,2]], [[-21,123,5],[-24,69,2]],
      [[0,135,9],[12,114,6],[40,107,5],[55,80,2]], [[24,113,4],[20,61,2]],
    ],
    crowns: [[-32,81,40,35,2],[32,77,40,36,2],[-52,92,24,21],[54,88,23,23],
      [-41,57,27,29],[38,50,27,30],[4,34,37,34],[-15,88,28,26],[19,71,30,27],[-12,50,26,24]],
    fruit: [[-48,93,.9,12],[48,98,.83,-14],[-13,96,1],[15,47,1,9],[-36,55,.73],[31,72,.9]],
  },
  sea_almond: {
    bark: '875733 d7a150 ffd98a 875041 493341', green: 'fff075 b4cc35 608e26 317033 153742',
    trunk: [[0,173,18],[-3,148,11],[4,119,8],[-2,95,7],[1,63,5],[-4,25,2]],
    limbs: [
      [[2,140,7],[-16,119,6],[-68,123,4],[-83,103,1]], [[-35,121,4],[-44,96,1]],
      [[0,132,7],[31,116,5],[68,118,4],[86,97,2]], [[26,119,4],[41,95,2]],
      [[-1,99,6],[-25,78,4],[-50,79,3],[-63,60,1]], [[-1,95,5],[29,73,4],[54,72,3],[62,57,2]],
      [[0,63,4],[-25,43,2]], [[0,60,4],[26,39,2]],
    ],
    crowns: [[-59,99,45,16],[-26,99,27,13],[54,96,49,16],[26,97,25,13],
      [-44,60,36,14],[42,55,37,14],[-11,56,27,15],[2,23,52,18],[-10,12,27,13]],
  },
  flame: {
    bark: '7b3b38 eb8337 ffd172 a75438 442836', green: 'ffca49 ff6b18 ea2f1b ac1531 67273d',
    trunk: [[1,171,21],[6,143,15],[-9,111,13],[-5,87,10],[9,42,4]],
    limbs: [
      [[-3,125,11],[-22,96,10],[-58,90,6],[-79,66,2]], [[-29,95,6],[-38,50,1]],
      [[-9,110,10],[15,87,8],[54,84,6],[78,58,2]], [[29,86,5],[36,49,2]],
      [[-5,90,6],[-31,58,5],[-39,34,2]],
    ],
    crowns: [[-50,61,50,28,2],[22,49,63,30,2],[-79,59,36,21],[80,54,36,23],
      [-36,35,52,26],[45,30,45,24],[2,15,41,20],[3,51,48,23],[-46,65,28,18]],
    fruit: [[-73,54,1],[-10,17,1],[41,25,.9],[79,52,.97],[-35,46,.9],[16,53,1.1]],
  },
  pulai: {
    bark: 'aa7362 e7cba0 fff9d8 d9a480 675161', green: 'ffef71 9dd742 54a93a 128153 134352',
    trunk: [[0,174,16],[-2,154,9],[1,112,8],[-2,73,6],[1,23,3]],
    limbs: [
      [[-1,135,6],[-13,116,4],[-39,111,3],[-45,89,1]], [[0,130,6],[31,107,4],[39,86,2]],
      [[1,104,5],[-18,78,4],[-38,74,3],[-44,55,2]], [[1,99,5],[29,75,3],[41,53,1]],
      [[-1,72,4],[-20,42,2]], [[0,63,4],[25,37,1]],
    ],
    crowns: [[-43,92,28,19],[39,88,25,17],[-9,84,22,17,1],[-42,54,24,17],
      [41,49,27,20],[9,53,28,21],[-20,25,27,21],[18,20,25,20],[-3,5,22,18]],
  },
  golden_penda: {
    bark: '804537 ca8350 ffe893 b4603a 4b263b', green: 'fff487 abd62c 56a633 207940 184240',
    trunk: [[0,175,18],[4,149,11],[-5,128,9],[-2,92,7],[11,57,3]],
    limbs: [
      [[0,146,8],[-13,124,7],[-37,125,4],[-51,98,2]], [[-17,126,5],[-23,59,2]],
      [[1,140,8],[20,116,5],[45,116,4],[47,90,2]], [[14,124,5],[25,66,2]],
    ],
    crowns: [[0,83,58,39,2],[-47,92,28,28],[45,88,28,30],[-35,53,29,30],
      [28,52,31,31],[1,30,32,29],[5,94,37,28],[-7,66,33,28]],
    fruit: [[-49,93,.9],[-22,56,1],[22,92,1],[-3,22,1.16],[37,52,.86],
      [0,66,1.1],[51,91,.78],[-15,103,.75],[-46,54,.63],[18,38,.7],[-33,75,.7]],
  },
  kempas: {
    bark: '883832 dc622d ffbc50 ab352a 5e2138', green: 'ffd869 b4ae32 538537 286839 153441', buttress: 1.55,
    trunk: [[0,173,28],[4,142,19],[-3,103,15],[3,66,13],[-4,26,6]],
    limbs: [
      [[-2,102,10],[-13,78,10],[-49,72,7],[-60,47,2]], [[-24,76,7],[-32,28,2]],
      [[-3,101,10],[18,72,8],[48,65,5],[60,38,2]], [[13,76,6],[22,28,1]],
    ],
    crowns: [[-24,38,48,28,2],[35,33,40,29,2],[-57,47,31,21],[57,36,31,23],
      [-37,15,35,21],[31,13,38,24],[-4,-4,35,18],[4,30,36,23]],
  },
  balau: {
    bark: '653642 a85331 ffbc56 984232 3d2133', green: 'fdef76 a4be31 34843d 106951 153e48', buttress: 1.22,
    trunk: [[0,178,20],[-2,140,13],[0,85,11],[-1,40,8],[5,7,4]],
    limbs: [
      [[0,101,8],[-19,78,6],[-44,76,4],[-53,55,2]], [[0,87,7],[39,64,5],[49,40,2]],
      [[0,60,7],[-28,40,4],[-39,11,3]], [[0,46,6],[30,16,3]],
    ],
    crowns: [[-50,48,25,20,1],[50,38,24,21],[5,36,29,22,1],[-30,11,32,22],
      [30,8,32,21],[1,-14,35,23],[-2,14,31,23]],
    fruit: [[-46,58,.98],[40,53,1,17],[8,49,.86,-7],[17,16,.7,14],[-21,19,.75,-3]],
  },
  merbau: {
    bark: '5e2938 a64a2d f49848 843238 3f1f35', green: 'ffff9a ace041 45b735 0a8453 113b48', buttress: 1.32,
    trunk: [[0,175,22],[-13,152,16],[3,124,13],[13,99,11],[0,70,9],[-26,43,3]],
    limbs: [
      [[-3,132,10],[-9,107,8],[-44,94,6],[-69,71,2]], [[-33,101,5],[-51,63,2]],
      [[7,119,9],[33,92,8],[65,87,5],[81,64,1]], [[38,90,5],[43,54,3]],
      [[4,91,8],[-24,69,5],[-49,44,2]], [[7,96,7],[24,46,6],[49,32,1]],
    ],
    crowns: [[-30,63,43,30,2],[39,56,43,28,2],[-71,68,27,23],[74,62,30,20],
      [-48,40,35,23],[48,35,34,23],[-15,28,35,26],[16,21,35,24],[7,57,37,23]],
    fruit: [[-73,65,.97],[-43,36,1.05],[-8,51,.95],[6,19,1.2],[41,32,.92],[74,57,.95],[20,64,.86]],
  },
};

const ink = '#161326';
let seed, art, definitions, species;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const n = v => +v.toFixed(2);
const path = (d, fill, stroke = 'none', width = 1) =>
  art += `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const oval = (x, y, rx, ry, fill, stroke = 'none', width = 1) =>
  art += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
function group(x, y, angle, sx = 1, sy = sx) {
  art += `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)}) scale(${n(sx)} ${n(sy)})">`;
}
const end = () => { art += '</g>'; };
function gradient(id, colours, coords = 'x1=".23" y1="0" x2=".55" y2="1"') {
  definitions += `<linearGradient id="${id}" ${coords}>`;
  colours.forEach((colour, i) => {
    definitions += `<stop offset="${n(i / (colours.length - 1))}" stop-color="${colour}"/>`;
  });
  definitions += '</linearGradient>';
}
const palette = s => s.split(' ').map(c => '#' + c);
const paint = id => 'url(#' + id + ')';
const vein = (d, c, w) => path(d, 'none', c, w);

function inks(tree) {
  const bark = palette(tree.bark), green = palette(tree.green);
  gradient('bark', bark, 'x1="0" y1=".35" x2=".98" y2=".42"');
  gradient('groove', [bark[1], bark[3], bark[4]]);
  gradient('glint', ['#fffcba', bark[2], bark[1]]);
  gradient('sun', green.slice(0, 4));
  gradient('mid', green.slice(1));
  gradient('shade', green.slice(2).concat(ink));
  gradient('leaf', palette('fff899 76ba27 087748 19403a'));
  gradient('new', palette('ffea79 ff902e e54324 872237'));
  gradient('red', palette('ffb54a ff3c1c bd0828 670928'));
  gradient('blush', palette('fffdec ffa8bc ff719c b3225b'));
  gradient('yellow', palette('ffffb4 ffd522 ff9514 d94911'));
  gradient('cut', palette('ffc346 ffd678 fff7b3 f8a750'));
  gradient('heart', palette('c45b30 e97c34 ffaf43'));
  definitions += `<linearGradient id="root" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${bark[3]}" stop-opacity="0"/>
    <stop offset=".46" stop-color="${bark[4]}"/><stop offset=".7" stop-color="${ink}"/>
  </linearGradient>`;
  definitions += `<linearGradient id="fork" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="${bark[3]}" stop-opacity="0"/>
    <stop offset=".17" stop-color="${ink}"/>
  </linearGradient>`;
}

// Smooth outlines through the mid-points of a strip of cross-sections.
function curve(points, start) {
  const p = i => points[i].map(n).join(' ');
  let d = start + p(0);
  for (let i = 1; i + 1 < points.length; i++) {
    const [x, y] = points[i], [u, v] = points[i + 1];
    d += ' Q' + p(i) + ' ' + n((x + u) / 2) + ' ' + n((y + v) / 2);
  }
  return d + ' L' + p(points.length - 1);
}
function limb(points, joint = '') {
  const root = joint === 'root';
  const radius = points[0][2];
  const rail = f => points.map(([x,y,r], i) => {
    const [a,b] = points[Math.max(0,i - 1)], [c,d] = points[Math.min(points.length - 1,i + 1)];
    const w = f(i) * r / Math.hypot(c - a, d - b);
    return [x + (d - b) * w, y + (a - c) * w];
  });
  function stripe(left, right, fill, stroke, width) {
    path(curve(rail(left), 'M') + curve(rail(right).reverse(), 'L') + 'Z', fill, stroke, width);
  }
  stripe(() => -1, () => 1, paint('bark'), joint ? paint(joint) : ink, radius > 11 || root ? 2.6 : 2);
  stripe(() => -.94, i => -.6 + .16 * Math.sin(i * 1.8), paint('groove'));
  stripe(i => .15 + .11 * Math.sin(i * 2.5), i => .48 + .16 * Math.cos(i * 2), paint('glint'));
  stripe(i => .56 + .16 * Math.cos(i * 2), () => .8, paint('bark'));
  if (!root && radius < 7) return;
  // Split the strips into tapered flecks, like facets in the bark.
  for (let i = 1; i < points.length; i++) {
    const [x,y,r] = points[i - 1], [u,v] = points[i], angle = Math.atan2(v - y,u - x);
    const len = Math.hypot(u - x,v - y);
    for (let j = 0; j < r * 1.15; j++) {
      const k = rnd() - .5, t = .12 + rnd() * .69;
      group(x + (u - x) * t + Math.sin(angle) * r * k, y + (v - y) * t - Math.cos(angle) * r * k,
        90 + angle * 180 / Math.PI + rnd() * 24 - 12, .42 + rnd() * .63, Math.min(1.4, len / 22) * (.35 + rnd()));
      path('M0 5 Q-2 0 1 -7 L1 -1 L2 -2Z', j % 3 ? paint('groove') : '#fff2a2');
      end();
    }
  }
}

function leaf(x,y,angle,length,width,tone,light) {
  group(x,y,angle,width / 10,length / 16);
  const tip = species === 'sea_almond' || species === 'tanjong';
  const edge = tip ? 'M0 0 C-6 -5 -8 -16 -1 -16 Q8 -17 5 -8 Q4 -4 0 0Z'
    : 'M0 0 C-7 -3 -6 -12 1 -17 Q8 -11 5 -6 Q4 -2 0 0Z';
  path(edge,paint(tone),light ? '#263029' : ink,light ? .85 : 1.35);
  path('M0 -1 Q-5 -6 0 -14 Q-2 -8 0 -1Z',light ? '#fff9a7' : '#77ab42');
  path('M0 -1 Q1 -11 1 -12 L1 -8 L4 -10 Q1 -7 0 -1Z',light ? '#884c27' : '#254632');
  end();
}

// Outer, hanging leaves give the crown a cool scalloped edge. Smaller fans
// grow in the light above them. Whorls and new growth have separate outlines.
function crown(x,y,w,h,depth = 0) {
  const palm = species === 'pulai', pink = species === 'trumpet', fire = species === 'flame';
  const broad = species === 'sea_almond' || species === 'tanjong';
  oval(x,y,w * .89,h * .84,paint('shade'),ink,1.7);
  const count = Math.round((w + h) * .32);
  for (let j = 0; j < count; j++) {
    const a = j * 2 * Math.PI / count, dx = Math.cos(a), dy = Math.sin(a);
    const shade = dy > 0 || depth, l = (.48 + rnd() * .33) * h;
    const tone = shade ? (fire && j % 3 === 0 ? 'leaf' : 'shade') : 'mid';
    leaf(x + dx * w * .58,y + dy * h * .54,90 + a * 180 / Math.PI + rnd() * 28 - 14,
      l + (w - h) * Math.abs(dx) * .35, Math.min(14, w * .37),tone,false);
  }
  const sprays = w > h * 2 ? 5 : 4;
  for (let i = 0; i < sprays; i++) {
    const offset = i / (sprays - 1) - .5;
    const cx = x + w * offset * 1.41, cy = y + h * (.12 + .35 * Math.abs(offset) - rnd() * .31);
    const leaves = palm ? 9 : 7;
    for (let j = 0; j < leaves; j++) {
      const a = (j / (leaves - 1) - .5) * (palm ? 310 : 259) + rnd() * 21;
      const copper = species === 'kempas' || species === 'sea_almond';
      const lit = !depth && Math.abs(a) < (broad ? 86 : 105) && (i < sprays - 1 || j < 4);
      let tone = lit ? 'sun' : depth ? 'shade' : 'mid';
      if (copper && (i === 1 || rnd() < (broad ? .55 : .38))) tone = 'new';
      if (pink && rnd() < .07) tone = 'leaf';
      const length = (.51 + rnd() * .44) * h * (palm ? 1.57 : 1);
      leaf(cx,cy,a + 18 * rnd() - 9,length,Math.min(broad ? 13 : 10,length * (palm ? .28 : .65)),tone,lit);
    }
  }
  if ((pink || fire) && !depth) {
    for (let i = 0; i < 7; i++) {
      group(x + (rnd() - .5) * w * 1.55,y + (rnd() - .5) * h * 1.2,rnd() * 60,.48 + rnd() * .32);
      flower(pink ? 'blush' : 'red');
      end();
    }
  }
}

function flower(tone) {
  for (let i = 0; i < 5; i++) {
    group(0,0,i * 72,1);
    path('M0 2 Q-10 -8 -4 -10 Q-2 -12 0 -10 Q4 -13 6 -8 Q6 -4 0 2Z',
      paint(tone), tone === 'blush' ? '#ac2f6c' : '#932230',.8);
    path('M0 0 L-2 -7 L0 -4 L2 -7Z','#ffdf6e');
    end();
  }
  oval(0,0,2.8,2.8,'#fff295','#e97d1c',1);
  oval(.5,0,1.25,1.25,'#993424');
}

function accent(x, y, scale = 1, angle = 0) {
  group(x,y,angle,scale);
  if (species === 'saga') {
    path('M1 -3 Q-17 6 -6 21 Q-1 27 7 20 Q-7 21 -6 10 Q-4 2 1 -3Z',paint('bark'),ink,1.4);
    for (const [u,v] of [[-4,4],[-8,11],[-5,18],[3,20]]) {
      oval(u,v,4.7,4.1,paint('red'),'#481129',1.3);
      oval(u - 1.4,v - 1.5,1.45,1,'#fff7ac');
    }
  } else if (species === 'tanjong') {
    for (const [u,v] of [[6,6],[-5,9]]) {
      group(u,v,u * -3);
      vein('M-3 -13L0 -4','#393428',1.8);
      path('M0 -6 C-8 -6 -9 5 0 10 C8 5 8 -5 0 -6Z',paint('yellow'),'#63292a',1.4);
      path('M-6 -7 L-1 -5 L0 -9 L4 -6 L7 -6 L1 -2Z','#4f7422',ink,1);
      oval(-2,1,1.5,2.5,'#fff4ac');
      end();
    }
  } else if (species === 'balau') {
    for (const a of [-33,0,34]) {
      group(0,14,a);
      path('M0 0 C-13 -28 3 -28 3 -15Z',paint('new'),'#6f2823',1.4);
      vein('M0 -2 L-2 -19','#fff68e',1.2);
      end();
    }
    oval(0,15,4,5,paint('bark'),ink,1.5);
  } else if (species === 'golden_penda') {
    for (const [u,v,s] of [[-9,3,.74],[9,4,.67],[0,-4,.95]]) {
      group(u,v,rnd() * 35,s);
      oval(0,0,9,9,paint('yellow'),'#905524',1.2);
      for (let i = 0; i < 19; i++) {
        group(0,0,i * 19,.75 + rnd() * .5);
        vein('M0 0 Q-2 -4 0 -11',i % 2 ? '#ffee49' : '#ffcd10',1.5);
        oval(0,-10,1.6,1.4,i % 3 ? '#fff46b' : '#fffec6');
        end();
      }
      oval(0,0,3,3,'#e65809');
      end();
    }
  } else if (species === 'merbau') {
    for (const a of [-53,49,5]) {
      group(0,5,a,.85);
      path('M0 0 Q-14 -10 -7 -15 Q-5 -17 -1 -15 Q4 -19 7 -15 Q13 -9 0 0Z','#fffbd8','#71303a',1);
      path('M0 1 L-5 -12 L-1 -7 L3 -12 L4 -6Z',paint('red'));
      vein('M0 0 Q-4 7 3 10','#fd391d',2.1);
      oval(3,10,2.4,2,'#ffca1d','#9f1427',.8);
      end();
    }
  } else if (species === 'trumpet' || species === 'flame') {
    flower(species === 'trumpet' ? 'blush' : 'red');
  }
  end();
}

function undergrowth(x, y, size) {
  for (let j = -2; j <= 2; j++) {
    const copper = species === 'kempas' || species === 'sea_almond';
    const colour = copper && j % 2 ? 'new' : j === -1 || j === 0 ? 'leaf' : 'shade';
    const narrow = species === 'pulai';
    leaf(x + j * 2, y, j * 38 - 10 + rnd() * 20, (13 + rnd() * 9) * size, size * (narrow ? 6 : 10), colour,j <= 0);
  }
}

function crossSection(x,y,radius, tilt) {
  group(x,y,tilt,radius / 26);
  oval(0,0,26.4,11.2,paint('cut'),ink,1.6);
  oval(-1,0,21.5,9.2,paint('heart'),'#ffe075',.9);
  for (let i = 0; i < 4; i++) {
    oval(-2 + i * .6,0,18.6 - i * 4.6,7.6 - i * 1.7,'none','#ffda76',1);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i + rnd() * .4) * Math.PI / 4;
    const x = n(25.7 * Math.cos(a)), y = n(10.9 * Math.sin(a));
    path(`M${x} ${y} l-1 .4 L${n(x * .79)} ${n(y * .72)} L${n(x * .82 + 1)} ${n(y * .8)}Z`,'#73222a');
  }
  path('M-25 -2 Q-18 -11 3 -10 Q-16 -8 -25 -2Z','#fffddc');
  path('M-18 7 Q-9 10 3 10 Q-12 11 -18 7Z','#fffddc');
  end();
}

// Saw height, displacement of the cut from the roots, tilt, side shoot
// and number of exposed ridges. The trunk profiles differ after felling.
const cuts = {
  saga: [116, 6, 6, -1, 5], trumpet: [120, -12, -9, 1, 4],
  tanjong: [122, 0, 0, -1, 6], sea_almond: [128, 3, 2, 0, 5],
  flame: [121, 11, 10, 1, 4], pulai: [108, -4, 0, 1, 4],
  golden_penda: [116, 0, -6, -1, 5], kempas: [102, 4, 3, 0, 6],
  balau: [100, -3, -4, 0, 5], merbau: [113, 9, -10, 1, 4],
};
function knot(x,y,angle,s) {
  group(x,y,angle,s);
  path('M-1 -18 C2 -10 -11 -4 -5 5 Q0 10 -1 20 Q1 9 6 3 Q9 -1 3 -7Z',paint('groove'));
  path('M-1 -9 Q8 1 0 7 Q-7 -1 -1 -9Z',paint('glint'));
  oval(.4,.4,2.8,4.5,'#492130');
  oval(1.4,2.6,1.5,1.1,'#ed8a46');
  end();
}
function draw(tree, stump) {
  const { trunk, limbs, crowns, fruit, buttress = 1 } = tree;
  const [cutY,cutX,tilt,shoot,folds] = cuts[species];
  const width = stump ? 9 + trunk[0][2] * .91 : trunk[0][2];
  const spread = width * (1 + .6 * (buttress - 1));
  const base = trunk[0][1];
  undergrowth(-spread * 1.24,base - 2,stump ? 1.7 : 1);
  undergrowth(spread * 1.33,base - 4,stump ? 1.44 : .94);
  for (const s of [-1,1]) {
    limb([[s * width * .55,base - 18,9],[s * spread,base - 12,8],[s * spread * 1.54,base - 5,3]]);
  }
  if (stump) {
    if (shoot) {
      const tip = shoot * width * 1.67;
      limb([[shoot * 11,base - 16,8],[tip * .83,base - 30,4],[tip,cutY + 6,1]]);
      undergrowth(tip,cutY + 7,.89);
      if (fruit) accent(tip,cutY + 5,.65,shoot * 20);
    }
    limb([[0,base,width * 1.1],[trunk[1][0],base - 14,width * .99],
      [cutX,cutY + 19,width * .92],[cutX,cutY,width]]);
  } else {
    for (const branch of limbs) limb(branch,'fork');
    limb(trunk);
  }
  const roots = Array.from({ length: folds }, (_,i) => i * 2 / (folds - 1) - 1);
  roots.sort((a,b) => Math.abs(b) - Math.abs(a));
  for (const s of roots) {
    const reach = spread * (1.54 + rnd() * .42) * s;
    const y = base + 8 + spread * .36 - Math.abs(s) * 14 + rnd() * 4;
    const r = width * (1.42 + rnd() * .5) / folds;
    const top = (stump ? cutY + 20 + rnd() * 12 : base - 14 - rnd() * 16) - 13 * (buttress - 1);
    const bend = trunk[1][0] * .74;
    limb([[width * s * .69 + (stump ? cutX : bend),top,.45],
      [width * s * .67 + bend,base - 12,r * .74],
      [reach * .57,base + 2,r * 1.14],[reach * .82,y - 3,r * .82],
      [reach + (rnd() - .5) * 6,y,1.6]],'root');
  }
  if (stump) {
    if (species !== 'pulai') knot(cutX + (shoot || -1) * 9,cutY + 27,tilt + 11,width / 31);
    crossSection(cutX,cutY,width,tilt);
    const side = tilt > 0 ? 1 : -1;
    undergrowth(spread * 1.05 * side,base + 8,1);
    if (fruit) accent(-spread * 1.21 * side,base + 2,.86,-19);
    else undergrowth(-33 * side,base + 7,.85);
  } else {
    if (buttress > 1 || species === 'saga') knot(trunk[2][0] - 1,trunk[2][1] + 5,-8,.69);
    undergrowth(spread * 1.13,base + 6,.56);
    if (species === 'saga' || species === 'merbau' || species === 'trumpet') accent(-spread,base + 2,.53,-27);
    group(0,-3,0,1,.91);
    for (const tuft of crowns) crown(...tuft);
    if (species === 'sea_almond') {
      for (const [x,y] of [[-72,104],[38,105],[-14,66],[62,59],[-26,22]]) {
        for (const a of [-56,8,64]) leaf(x,y,a,18,12,'new',true);
      }
    }
    for (const cluster of fruit || []) accent(...cluster);
    end();
  }
}

// Supersample the vector layers so little flowers and leaf veins survive
// reduction. A two-pixel gutter on the long side keeps the top leaf clear.
function render(name, tree, stump) {
  species = name;
  seed = [...name].reduce((s,c) => (s * 31 + c.charCodeAt(0)) % 2147483647,stump ? 11 : 17);
  art = definitions = '';
  inks(tree);
  draw(tree,stump);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="-150 -70 300 300">
    <defs>${definitions}</defs><g stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`;
  const png = execFileSync('inkscape', ['--pipe','--export-filename=-','--export-type=png','--export-width=1200'], { input: svg });
  return execFileSync('magick', ['png:-','-trim','+repage','-resize','196x196','-bordercolor','none','-border','2',
    '-define','webp:lossless=true','webp:-'], { input: png });
}

const topsPath = new URL('../../tests/fixtures/tree-tops.json',import.meta.url);
const tops = JSON.parse(readFileSync(topsPath,'utf8'));
for (const [name, tree] of Object.entries(trees)) {
  if (process.argv[2] && name !== process.argv[2]) continue;
  for (const stump of [false,true]) {
    const key = (stump ? 'stump-' : 'tree-') + name + '_tree';
    const data = render(name,tree,stump);
    writeFileSync(new URL('../../assets/world/' + key + '.webp',import.meta.url),data);
    if (!stump) {
      const clearRows = Number(execFileSync('magick',
        ['webp:-','-alpha','extract','-threshold','50%','-trim','-format','%Y','info:'], { input: data }));
      tops[key] = { bytes: data.length, clearRows };
    }
  }
}
const rows = Object.keys(tops).sort().map(key =>
  `  "${key}": { "bytes": ${tops[key].bytes}, "clearRows": ${tops[key].clearRows} }`);
writeFileSync(topsPath,'{\n' + rows.join(',\n') + '\n}\n');
