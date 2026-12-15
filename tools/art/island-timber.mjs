// Inventory art for Singapore's flowering and hardwood trees.
// Run with node tools/art/island-timber.mjs and Inkscape + ImageMagick on PATH.
// A log's local X axis runs along its grain, with the saw cut at the origin.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ink = '#2a1325', cream = '#fffbd0', gold = '#ffcc5b';
let defs, seed;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const group = (t, s) => `<g transform="${t}">${s}</g>`;
const at = (x, y, a, art) => group(`translate(${x} ${y}) rotate(${a})`, art);
const path = (d, c, edge = 'none', w = 1) => `<path d="${d}" fill="${c}" stroke="${edge}" stroke-width="${w}"/>`;
const line = (d, c, w = 1) => path(d, 'none', c, w);
const oval = (x, y, a, b, c, edge = 'none', w = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${edge}" stroke-width="${w}"/>`;
function paint(colors, radial = false) {
  const id = 'g' + defs.length;
  const type = radial ? 'radialGradient' : 'linearGradient';
  const dir = radial ? 'cx=".3" cy=".2" r=".88"' : 'x2="0" y2="1"';
  defs.push(`<${type} id="${id}" ${dir}>` + colors.map((c, i) =>
    `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('') + `</${type}>`);
  return 'url(#' + id + ')';
}

// A hand-sawn end, with a rough edge, contrasting sapwood, eccentric
// annual rings and radial cracks. Preserve the big light shapes at bag size.
function cut(r, wood) {
  const [, light, , shade, sap, core, grain] = wood;
  const ring = (k, rough) => 'M' + many(48, i => {
    const a = i * Math.PI / 24, q = r * k * (1 + .024 * Math.sin(5*a) + rough*(rnd()-.5));
    return `${(1-k)*r*.14 + .79*q*Math.cos(a)},${(1-k)*r*.08 + q*Math.sin(a)} `;
  }) + 'Z';
  const bark = ring(1, .09), rim = ring(.9, .055), heart = ring(.73, .033);
  return path(bark, shade, ink, 2.4) + path(rim, paint([cream, sap, light], true), grain, 1.3) +
    path(heart, paint([sap, core, core, light], true), grain, 1.1) +
    many(3, i => line(ring(.18+i*.2, .04), grain, 1.1) + line(ring(.14+i*.2, .03), sap, .75)) +
    oval(r*.14, r*.07, 1.8, 2.2, grain) +
    many(3, i => at(0, 0, i * 118 + rnd()*45, group(`scale(${r / 23})`,
      path('M0 -21 L1 -16 -1 -14 0 -9 -2 -14 0 -16 -2 -20Z', shade)))) +
    line(`M${-.72*r} -2 Q${-.63*r} ${-.83*r} -2 ${-.88*r}`, cream, 1.6);
}

function timber(wood, x, y, length, r, angle = -26, knot = false) {
  const [base, light, amber, dark, sap, , , texture] = wood;
  const l = length;
  const body = `M0 ${-r} Q${l*.25} ${-r-1} ${l*.48} ${-r+1} T${l} ${-r}
    C${l+r} ${-r} ${l+r} ${r} ${l} ${r} Q${l*.7} ${r-1} ${l*.49} ${r+1} T0 ${r}
    C${-r} ${r} ${-r} ${-r} 0 ${-r}Z`;
  const clip = 'b' + defs.length;
  defs.push(`<clipPath id="${clip}">${path(body, '#000')}</clipPath>`);
  const finish = paint([amber, light, amber, base, dark, '#32132b', '#663654']);
  const relief = many(texture === 'plate' ? 24 : 16, i => {
    const p = rnd() * l, v = r * ((i%8) * .25 - .92);
    const w = (texture === 'plate' ? 14 : 28) + 18*rnd();
    const h = r * (texture === 'plate' ? .36 : .24);
    const chips = texture === 'plate' ? 'M0 0 L7 -5 22 -6 32 -3 27 2 8 4Z'
      : texture === 'shard' ? 'M0 0 L13 -4 24 -2 38 -4 29 -1 34 0 16 3 11 1Z'
        : 'M0 0 Q11 -5 19 -3 T41 -4 Q23 3 0 0Z';
    const hi = v < -r*.32;
    return at(p, v, rnd()*9-4, group(`scale(${w/36} ${h/6})`,
      path(chips, hi ? light : v > r*.32 ? dark : base, v > r*.3 ? ink : dark, .82) +
      path('M3 -1 L12 -4 23 -3 11 -2Z', hi ? sap : amber)));
  });
  const scars = many(23, i => {
    const v = (rnd() * 1.83 - .95)*r;
    const a = texture === 'band' ? 73 + rnd()*8 : rnd()*10-5;
    return at(6+rnd()*l, v, a, group(`scale(${.28+rnd()*.87} ${.5+rnd()})`,
      path('M0 0 L12 -1.5 15 0 26 -1 14 1 12 0Z', i%3 ? dark : v < 1 ? light : amber)));
  });
  const burl = !knot ? '' : at(l*.58, 1, -3,
    path('M-28 -2 Q-21 -1 -10 -6 T10 -5 L27 -6 Q16 -3 10 3 T-11 4 L-19 6 Q-13 3 -3 2Z', amber, dark, 1) +
    oval(0, 0, 8, 5, light, dark, 1.7) + oval(1, 0, 5, 3, dark) + oval(0, -1, 2.5, 1, base));
  const gleam = `M4 ${-.92*r} l${l*.45} 1 -10 2 12 1 -27 1 -3 2 -12 -1Z`;
  return at(x, y, angle, group('translate(0 1.5)', path(body, ink, ink, 5)) +
    path(body, finish, ink, 4) + `<g clip-path="url(#${clip})">` + relief + scars + burl +
    path(gleam, sap) + path(`M14 ${-.9*r}l27 1 -23 2Z`, cream) +
    line(`M${l*.62} ${-r+2} l${l*.3} -1`, light, 2) +
    path(`M0 ${r-5} Q${l*.5} ${r+2} ${l} ${r-5} L${l} ${r} H0Z`, '#492341') +
    '</g>' + cut(r, wood));
}

// Fruit, foliage and flowers use the same line weight as the bark.
const green = ['#dcf77f','#7fc641','#226649','#153e42'];
const jade = ['#b3ec82','#39aa66','#147261','#122f3e'];
const red = ['#fff686','#ff922e','#df4129','#7c1437'];
const bronze = ['#ffe785','#e99639','#ac4828','#612345'];
function leaf(x, y, a, len, width, pal = green, broad = false) {
  const [shine, lit, mid, shadow] = pal;
  const blade = broad ? 'M0 0 Q22 -21 54 -24 Q94 -30 100 0 Q93 31 48 23 Q15 17 0 0Z'
    : 'M0 0 Q38 -49 100 0 Q43 48 0 0Z';
  return at(x,y,a, group(`scale(${len/100} ${width/50})`,
    path(blade, paint(pal), ink, 5.8) +
    path('M3 0 Q43 8 93 0 Q49 34 3 0Z', shadow) +
    path('M0 2 Q40 -5 94 0 Q54 0 0 5Z', shine) +
    path('M24 -1 L43 -17 31 -2 M49 0 L71 -16 57 1 M40 3 L65 18 48 2 M24 -8 Q48 -25 76 -13 Q50 -20 24 -8', lit)));
}
function stem(d) { return line(d, ink, 5) + line(d, '#a7ac46', 2); }
function spray(x, y, a, pal = green) {
  return at(x, y, a, stem('M0 0 Q19 -5 42 0') + leaf(34,-1,0,17,10,pal) +
    many(3, i => leaf(i*10+4,-2,-55,19-i*2,11,pal,true) + leaf(i*10+5,-1,51,19-i*2,11,pal,true)));
}
function fruit(x, y, a, r, col) {
  return at(x,y,a, oval(0,0,r*.83,r,paint(col,true),ink,2.2) +
    oval(-r*.29,-r*.5,r*.27,r*.17,cream) + line(`M0 ${r*.74}q${r*.43} 0 ${r*.57} ${-r*.52}`, col[1], 1.3));
}
function flower(x,y,a,size,pal,kind) {
  const [lit, , shade] = pal;
  const flare = kind === 'trumpet' ? 'M0 1 Q-1 -7 -9 -11 Q-15 -22 -5 -22 Q2 -29 10 -20 Q15 -13 0 1Z'
    : 'M0 2 L-3 -9 Q-13 -13 -8 -20 Q-3 -26 0 -22 Q7 -26 10 -18 Q12 -12 4 -9Z';
  const petals = many(5, i => at(0,0,72*i,
    path(flare,paint(pal),ink,1.8) + path('M-5 -18 Q-2 -7 0 0 L-1 -12 2 -17 0 -9 6 -17 1 0Z',shade) +
    path('M-7 -16 Q-7 -22 -1 -20 L-5 -19Z M0 -18 Q6 -24 8 -16 L4 -19Z',lit)));
  const center = kind === 'trumpet'
    ? path('M-10 -6 L-4 -5 1 -15 4 -5 13 -5 6 1 8 9 0 5 -9 9 -6 1Z',cream) +
      oval(0,0,6,6,gold) + oval(2,1,3,3,'#9e351f')
    : oval(0,0,6,5,'#d94d16') + many(8, i => at(0,0,i*39-80,
      line('M0 0 Q0 -9 4 -13','#f79225',1.2) + oval(4,-13,1.9,1.5,gold,ink,.55)));
  return at(x,y,a, group(`scale(${size/50})`,petals + center));
}
function brush(x,y,r) {
  return at(x,y,0, group(`scale(${r/20})`,
    oval(0,0,17,16,paint([cream,gold,'#fd9911','#b34819'],true),ink,2) +
    many(32,i => at(0,0,i*137.51, group(`scale(${1-(i%4)*.14})`,
      line('M0 -2 Q-4 -12 0 -21','#923d15',3) + line('M0 -2 Q-4 -12 0 -21',gold,1.6) +
      oval(0,-21,2.4,2.8,'#fff03e',ink,1) + oval(-.6,-22,.9,1,cream)))) +
    oval(-1,-1,6,6,paint([cream,'#fada1f','#f69014'],true))));
}
function tie(x,y,a,h) {
  return at(x,y,a, many(2, i => group(`translate(${i*7} 0)`,
    line(`M0 0 q14 ${h/2} 0 ${h}`, ink, 10) +
    line(`M0 0 q14 ${h/2} 0 ${h}`,paint([cream,gold,'#d36b28','#703225']),6) +
    many(8, j => at(28*(j+.5)/8*(1-(j+.5)/8), h*(j+.5)/8, 0,
      line('M-2 2 L2 -1','#834020',1.3)+line('M-2 0 L2 -3',gold,.9))))));
}

// Each entry gives bark, highlight, ridges, shadow, sapwood, heartwood,
// ring ink and bark pattern. Coordinates run back to front in each pile.
function pile(palette, logs) {
  const wood = palette.split(' ').map((c,i) => i < 7 ? '#' + c : c);
  return logs.map(args => timber(wood, ...args)).join('');
}
const species = {
  saga: () =>
    pile('ad492d fdb351 e17834 6b1c28 ffd773 f88134 ae381e shard',
      [[29,98,91,21,-29], [65,120,83,23,-26], [49,72,83,22,-26,true]]) +
    spray(62,52,-48) + spray(73,44,-10,jade) +
    path('M72 46 Q105 48 119 24 Q123 57 95 61 Q78 60 72 46Z',paint([gold,'#da7338','#722039']),ink,2.8) +
    many(3,i=>fruit(86+i*12,[48,46,40][i],i*10-20,8,['#ffbc4a','#ff4019','#f20d18','#81072a'])),
  trumpet: () => {
    const pink = ['#fff3ed','#ffb6dc','#fb56a2','#922766'];
    return pile('84605a f0bc86 c88558 462032 ffdc8a f49b5d a84b40 plate',
      [[35,117,110,25,-22,true], [34,74,91,21,-17]]) +
      leaf(88,54,-152,33,20,jade) + leaf(91,54,-90,38,20) + leaf(99,51,8,45,19,jade) +
      path('M73 66 Q92 54 97 30 L122 43 Q95 53 77 70Z',paint(pink),ink,2.4) +
      flower(111,31,-12,40,pink,'trumpet') + flower(77,45,13,33,pink,'trumpet');
  },
  tanjong: () =>
    pile('7b3931 ffb36c d37249 3d1927 ffd386 e6883f 993923 streak',
      [[29,105,87,20,-36],[64,119,91,19,-32],[47,82,89,26,-32,true]]) +
    stem('M53 61 Q66 30 107 27') + leaf(76,37,-151,38,23,jade) +
    leaf(81,33,-72,31,18,jade) + leaf(83,32,-18,48,23,jade) + leaf(86,32,24,40,20,jade) +
    stem('M66 41 Q80 29 93 43') +
    fruit(96,51,-17,13,['#fff090','#ffab17','#ff7811','#a62e0e']) +
    fruit(73,48,21,15,['#fffbb0','#ffb217','#ff8113','#bf2611']),
  sea_almond: () =>
    pile('896248 f7d783 c99050 502238 ffe399 feb969 b15431 plate',
      [[28,117,116,18,-16],[39,86,100,19,-19],[52,54,81,17,-17]]) +
    stem('M67 60 L96 26 L99 11') +
    leaf(81,42,-151,38,25,red,true) + leaf(84,40,9,50,24,bronze,true) +
    leaf(94,25,-150,31,22,green,true) + leaf(93,28,-29,43,22,red,true) +
    leaf(87,35,-82,33,23,red,true),
  flame: () => {
    const scarlet = ['#ffcd62','#ff542a','#f32714','#a31335'];
    return pile('8a3229 ff9757 da5029 44142b ffcd6b ed5d2e a61e1c shard',
      [[47,115,96,25,-23],[33,81,95,24,-34,true]]) +
      spray(74,54,-143) + spray(85,47,4,jade) + leaf(94,47,-50,45,18) +
      fruit(114,21,48,9,scarlet) + flower(83,34,9,59,scarlet,'flame');
  },
  pulai: () =>
    pile('b98359 fff0be edbb80 693e3f fffcd7 f7cb86 b06f40 band',
      [[23,102,108,16,-31],[52,120,98,19,-28],[43,79,95,18,-28,true],[79,92,70,16,-25]]) +
    stem('M68 69 Q87 53 88 35') +
    many(7, i=>leaf(87,37,i*360/7-86, i%2 ? 39 : 33,15,i%2 ? green : jade)) +
    oval(87,37,4,4,gold,ink,1),
  golden_penda: () =>
    pile('723a27 e9a73f bc6d2c 371629 ffd66c e68128 92331b streak',
      [[28,112,97,21,-20],[66,124,82,20,-25],[38,74,94,23,-25]]) +
    leaf(94,49,-163,40,22,jade) + leaf(106,39,-67,32,20,jade) +
    leaf(100,51,12,46,21) + leaf(74,42,-123,29,20) +
    brush(115,34,16) + brush(82,36,22),
  kempas: () =>
    pile('b3401d ffad54 ff7128 58162c ffb855 db4f19 932321 shard',
      [[33,115,110,23,-21,true],[27,78,111,19,-24],[59,62,80,22,-18]]) +
    tie(81,31,-18,86) +
    stem('M78 44 L73 30 L39 32') +
    leaf(76,35,-129,35,19,bronze) + leaf(72,34,-177,37,16,jade) +
    leaf(79,36,-76,29,16,bronze) + leaf(70,35,154,30,16,green),
  balau: () =>
    pile('784123 ffca51 c38023 42172a ffda64 e79418 8a3b16 plate',
      [[42,116,91,30,-27,true],[33,73,81,24,-32]]) +
    stem('M58 59 Q81 37 96 36 L124 42') + leaf(95,39,-31,47,23,jade) +
    many(2,i => at(i ? 118 : 79,i ? 49 : 42,i ? 41 : -24,
      leaf(0,0,-129,36,14,bronze,true) + leaf(0,0,-85,44,16,red,true) +
      leaf(0,0,-34,31,13,bronze,true) + fruit(0,5,4,9,['#ffe494','#c88735','#994025','#581a26']))),
  merbau: () => {
    const ivory = ['#ffffff','#fffaf3','#ffedc7','#d19694'];
    return pile('771f2a ff9355 b83d26 3c1027 ffb555 be301d 81121f streak',
      [[25,101,89,21,-27],[62,119,88,22,-29,true],[48,71,83,23,-29]]) +
      leaf(88,41,-139,42,25,jade,true) + leaf(90,39,-75,38,23,green,true) +
      leaf(94,38,-9,46,28,jade,true) + leaf(89,40,38,36,16,jade,true) +
      flower(107,29,10,33,ivory,'merbau') + flower(77,39,27,43,ivory,'merbau');
  },
};

for (const [name, draw] of Object.entries(species)) {
  defs = [];
  seed = Array.from(name).reduce((s,c) => (s*31+c.charCodeAt(0))%2147483647, 7);
  const art = draw();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" stroke-linejoin="round" stroke-linecap="round"><defs>${defs.join('')}</defs>${art}</svg>`;
  const input = execFileSync('inkscape', ['--pipe', '--export-area-drawing', '--export-width=1120', '--export-type=png', '--export-filename=-'], { input: svg, maxBuffer: 8e6 });
  const file = fileURLToPath(new URL(`../../assets/icons/item-${name}_logs.webp`, import.meta.url));
  execFileSync('magick', ['png:-', '-trim', '+repage', '-resize', '152x152', '-gravity', 'center',
    '-background', 'none', '-extent', '160x160', '-quality', '97', '-define', 'webp:method=6', file], { input });
}
