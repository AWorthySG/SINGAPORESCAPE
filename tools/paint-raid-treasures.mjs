// Six original cut-outs. Repaint from the repo root with Inkscape and
// ImageMagick. The game needs only the transparent 160px WebPs.
import { execFileSync } from 'node:child_process';

const ink = '#20152f', seam = '#612339', white = '#fffee3';
const p = (d, fill, w = 4.5, col = ink) =>
  `<path d="${d}" fill="${fill}" stroke-width="${w}" stroke="${col}"/>`;
const l = (d, col, w = 2.5) => p(d, 'none', w, col);
const e = (x, y, rx, ry, fill, w = 0, edge = ink) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke-width="${w}" stroke="${edge}"/>`;
const g = (by, art) => `<g transform="${by}">${art}</g>`;
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const grad = (id, colours, direction = '125') => {
  const round = direction === 'r' || direction === 'c';
  const tag = round ? 'radialGradient' : 'linearGradient';
  const a = direction === 'r' ? 'cx="34%" cy="28%" r="73%"' : direction === 'c' ? 'cx="50%" cy="54%" r="53%"' :
    `x1="0" x2="100%" y1="0" y2="0" gradientTransform="rotate(${Number(direction) - 90} .5 .5)"`;
  const stops = colours.split(' ');
  return `<${tag} id="${id}" ${a}>` + stops.map((s, i) =>
    `<stop offset="${i / (stops.length - 1)}" stop-color="#${s}"/>`).join('') + `</${tag}>`;
};
const defs = [
  grad('gold', '8a3233 fe9e19 fffff0 ffe372 f4971d ad4334 ffbd32 ffeda8', 115),
  grad('trim', 'ffeca5 ffffdd fbc044 f38b21 963329 5b243a fc962d', 180),
  grad('metal', '842e34 f58323 fff6bf fcb459 cb6828 813231 411c35 e68640', 90),
  grad('ocean', 'b9ffff 4cd4f3 1365ac 143c80 212159 381d48', 'r'),
  grad('blue', '131742 2754a6 759dfa 315ad1 12337c 101238 395395', 107),
  grad('midnight', '537fbd 22375c 142145 180f2a 354582', 'r'),
  grad('silver', '5c467f d6bceb ffffee 8fdcff 469bec 4262a6 211854 938be4', 112),
  grad('aqua', 'f9ffdc 8dffff 18d1e2 01859c 013f6a 10cab8', 'r'),
  grad('cloth', 'fff5b4 ff9630 e63413 bb1233 78112f 3c1133 8a1627', 110),
  grad('fire', 'fffbc0 ffb315 ff520b e72621 8e102e 4c1138', 'r'),
  grad('ember', 'ff983b ff4519 a40726 590f31 300e31', 88),
  grad('jade', 'defbbe 61f5ab 0fbc87 048775 075156 112039 04856b', 'r'),
  grad('lamp', 'ffffbf fffe73 ff9c1f f53c12 c90027 740623', 'c'),
  grad('pearl', 'fffef2 fff2cc ffd9b7 c0d5eb 8882b2 623d85 f3949e', 'r'),
  grad('bronze', '913137 fbf89a f8b65e e77528 a64b2b 692138 341635 d35c35', 119),
  grad('shell', 'ffffbe a4ffea 29bdc2 187295 323273 12aaa5', 90),
].join('');
const link = name => 'url(#' + name + ')';
const [gold, trim, metal, ocean, blue, midnight, silver, aqua, cloth, fire, ember, jade, lamp, pearl, bronze, shell] =
  'gold trim metal ocean blue midnight silver aqua cloth fire ember jade lamp pearl bronze shell'.split(' ').map(link);
const rivet = (x, y, r = 4, fill = gold) => e(x, y, r, r, fill, 2, seam) + e(x - r * .3, y - r * .5, r * .32, r * .2, white);
const gleam = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`,
  p('M0 -11Q1 -1 8 0Q1 1 0 11Q-1 1 -8 0Q-1 -1 0 -11Z', white, 0));
const raised = (d, w = 6, colour = gold, edge = seam) => l(d, edge, w + 3.5) + l(d, colour, w);
const icicle = (x, y, s, c = aqua) => g(`translate(${x} ${y}) scale(${s})`,
  p('M0 -29L20 0L0 29L-20 0Z', gold, 2.7, seam) + p('M0 -22L14 0L0 22L-14 0Z', c, 2.3, ink) +
  p('M0 -20L-5 1L-12 0Z', '#c8fffb', 0) + p('M-5 1L12 0L1 18Z', '#079da2', 0) + l('M0 -18L9 -3', white, 1.7));

// The crown has a dark velvet return behind the raised points, suspended
// sea glass and a raised anchor with a ring for its eye.
function crown() {
  let a = p('M23 158L43 72L75 91L102 42L131 91L169 39L183 93L210 74L228 163Z', metal);
  a += p('M25 161Q117 80 229 152L213 187Q122 143 38 194Z', midnight);
  a += p('M15 77Q69 156 128 36Q179 151 241 67L213 189Q131 243 39 189Z', gold, 5);
  a += p('M29 103Q85 165 128 61Q176 158 227 95L211 170Q184 199 128 202Q69 198 44 175Z', ocean, 3, seam);
  a += l('M38 123Q86 167 126 87Q172 167 218 115', '#91f6ff', 2.9);
  a += p('M35 166Q119 222 218 161L213 191Q137 246 42 195Z', metal, 4);
  a += raised('M37 169Q122 225 216 165', 7, trim) + raised('M44 195Q128 244 210 191', 7, trim);
  for (const side of ['', 'translate(256 0) scale(-1 1)']) {
    a += g(side, p('M75 170Q96 151 66 88Q62 132 43 122L46 158Z', trim, 3.3, seam) +
      g('rotate(-12 65 142)', icicle(65, 142, 1.04)) + rivet(66, 91, 8, aqua) +
      raised('M107 183Q85 183 89 162Q93 151 99 161', 4.3) + rivet(66, 195) + rivet(91, 204) +
      l('M43 178L48 190M50 181L55 193', '#ffe49b', 2.2));
  }
  a += rivet(16, 77, 10, aqua) + rivet(240, 69, 10, aqua) + icicle(128, 37, 1.02);
  a += e(128, 143, 36, 44, trim, 3.5, seam) + e(128, 143, 30, 38, midnight, 2.5, seam);
  a += raised('M128 125V167M112 136H144M106 149Q128 193 151 149', 6, gold, ink);
  a += e(128, 121, 8, 8, 'none', 5, '#ffde73') + l('M106 158V148L115 152M151 158V148L142 152', '#ffdf76', 4);
  a += icicle(128, 208, .8) + gleam(125, 22, 1.3) + gleam(56, 136, 1.1) + gleam(163, 188, .95);
  return g('rotate(-4 128 128)', a);
}

function mantle() {
  let a = p('M58 49Q64 10 113 13Q171 7 171 53Q175 103 240 155Q254 182 222 204Q214 223 182 212Q170 248 129 228Q108 254 69 239Q63 216 29 208Q-1 208 18 179Q66 117 58 49Z', ember, 5);
  a += p('M57 66C58 157 3 160 12 198Q58 181 69 225Q78 167 98 91Q111 136 69 239Q94 216 131 229Q144 197 129 118Q158 171 137 231Q176 201 181 213Q209 205 184 151Q218 201 223 204Q255 176 237 151Q191 134 156 62Z', cloth, 3, seam);
  a += p('M84 68Q67 164 24 180Q61 144 57 62Z', fire, 0) +
    p('M153 79Q195 154 224 174Q179 131 178 89Z', fire, 0) +
    p('M107 87Q149 159 118 208Q123 170 106 145Q110 195 88 218Q107 136 94 90Z', fire, 0);
  a += raised('M13 193Q48 171 70 226Q95 209 132 227Q169 196 183 211Q218 187 224 202Q250 180 240 158', 6);
  a += raised('M57 64Q60 116 15 180M161 61Q191 119 239 155', 6);
  a += raised('M23 170Q67 169 63 140Q59 128 50 145M86 202Q122 172 113 151Q101 151 104 174M150 202Q188 173 165 153Q174 178 151 186M224 186Q176 159 193 142', 3.8);
  a += p('M68 66Q33 5 109 11Q173 9 165 62L110 73Z', trim, 4);
  a += p('M63 34Q93 10 151 28Q139 77 108 73Q79 65 63 34Z', midnight, 3);
  a += p('M61 36Q74 71 111 62Q146 62 155 26Q203 69 174 96Q140 114 110 81Q75 110 40 86Q34 55 61 36Z', cloth);
  a += raised('M42 77Q64 98 106 70M114 69Q144 96 180 78M58 39Q68 62 98 60M120 61Q147 56 157 31', 4.4);
  a += e(110, 71, 27, 27, gold, 3, seam) + e(110, 71, 21, 21, midnight, 3, seam);
  a += p('M111 51Q112 65 123 67Q135 87 108 90Q87 84 95 67L101 71Z', fire, 2, '#ffce67') +
    p('M111 68Q117 78 117 83Q111 89 104 82Z', white, 0);
  a += repeat(5, i => rivet(85 + 12 * i, 87 + 18 * Math.sin(i * .8), 4));
  a += gleam(91, 50, 1) + gleam(187, 107, .85) + gleam(74, 222, .8);
  return a;
}

function ring() {
  let a = e(123, 138, 85, 115, gold, 5.5) + e(123, 138, 69, 103, midnight, 3, seam) +
    e(123, 143, 61, 96, gold, 2.3, seam);
  // The centre remains fully transparent, including in a tiny slot.
  a = '<g clip-path="url(#hoop)">' + a + '</g>' +
    '<defs><clipPath id="hoop"><path clip-rule="evenodd" d="M20 4H224V256H20ZM123 74a50 69 0 1 0 .01 0Z"/></clipPath></defs>';
  a += e(123, 143, 50, 69, 'none', 4, seam) + e(123, 143, 47.5, 66.5, 'none', 2.6, ink);
  a += p('M43 188Q19 84 49 44Q79 6 125 44Q179 13 203 63Q225 106 202 175Q191 116 139 100Q103 68 61 131Z', aqua);
  a += raised('M49 167Q38 80 74 71Q95 64 80 87Q69 90 75 81M203 151Q207 105 175 93Q156 86 159 104', 7);
  a += l('M54 199Q80 252 143 242M50 194L49 190', '#fff9c3', 3.7);
  a += p('M126 97Q39 78 62 36Q65 21 88 28Q90 8 114 13Q135 0 153 17Q176 10 180 37Q209 42 183 71Q162 92 126 97Z', gold);
  a += repeat(7, i => g(`rotate(${(i - 3) * 18} 126 92)`,
    p('M126 92Q101 35 114 21Q127 9 139 24Q146 34 126 92Z', shell, 2, '#224368') +
    l('M122 70Q109 28 124 23', '#ccfff1', 2.8)));
  a += e(126, 78, 36, 32, trim, 3, seam) + e(126, 75, 29, 28, pearl, 2.4, '#823954') + e(115, 65, 9, 6, white);
  a += raised('M96 74Q115 109 155 76Q147 112 124 111Q98 108 96 74', 4.1) +
    gleam(105, 61, 1.6) + gleam(165, 30, 1) + gleam(179, 216, .9);
  return g('translate(4 -3) rotate(30 123 138) scale(.99)', a);
}

function treads() {
  const wing = p('M88 155Q68 129 123 113L154 82Q161 137 121 153Q115 176 88 155Z', gold, 4);
  const feather = p('M85 150Q85 128 120 117Q144 104 154 83Q147 133 85 150Z', silver, 2.8, '#253160') +
    l('M98 142Q136 120 145 106', white, 2.5);
  let boot = p('M19 49Q63 3 106 35Q107 85 88 132Q103 189 82 210L49 220Q20 243 -28 229Q-44 196 11 173Q52 133 19 49Z', blue, 5);
  boot += p('M19 49Q63 2 108 35Q119 65 66 79Q24 93 19 49Z', gold, 4) +
    e(64, 51, 37, 17, midnight, 3, seam) + l('M38 43Q73 28 98 46', '#16152f', 6);
  boot += p('M29 80Q74 86 103 58L92 87Q63 120 45 163L31 155Z', ocean, 2, '#201957') +
    p('M25 167Q43 156 76 193Q53 231 -23 216Q-28 186 25 167Z', blue, 3) +
    l('M10 182Q40 184 46 211M25 174Q48 182 54 201', '#7bc8fa', 3.1) +
    p('M-30 204Q-29 222 26 214Q48 212 74 187L93 176L91 204L64 219L54 217Q31 238 -25 229Z', midnight) +
    raised('M-27 211Q18 231 73 191L90 182', 5) + raised('M18 167Q42 143 78 193L92 163', 7);
  boot += p('M72 76L38 121L53 119L42 153L85 101L64 104Z', gold, 3, seam) +
    l('M66 88L45 117L58 116', white, 2.5) + l('M-14 200Q-4 188 12 190M32 88L37 101', '#bef7ff', 4);
  boot += wing + repeat(3, i => g(`rotate(${i * 15} 92 150) scale(${1 - i * .04})`, feather)) +
    e(86, 151, 20, 19, gold, 3.5, seam) + e(86, 151, 13, 13, midnight, 3, ink) + icicle(85, 151, .72) +
    gleam(40, 42, 1.1) + gleam(6, 193, .8) + gleam(88, 138, .8);
  return g('translate(32 -5) scale(.86)', boot) + g('translate(101 9) scale(.95)', boot);
}

function lantern() {
  // Gold-rope links alternate between their edges and their faces.
  let a = e(130, 49, 85, 32, 'none', 16, ink) + e(130, 49, 85, 32, 'none', 10, gold);
  for (let i = 0; i < 26; i++) {
    const angle = 2 * Math.PI * i / 26, x = 130 + 85 * Math.cos(angle), y = 49 + 32 * Math.sin(angle);
    const bearing = 180 * Math.atan2(32 * Math.cos(angle), -85 * Math.sin(angle)) / Math.PI;
    a += g(`translate(${x} ${y}) rotate(${bearing})`,
      e(0, 0, 11, i % 2 ? 5 : 8, 'none', 8, seam) + e(0, 0, 11, i % 2 ? 5 : 8, 'none', 5.5, gold) +
      l('M-7 -4Q-5 -7 0 -6', white, 1.7));
  }
  a += e(130, 90, 16, 26, 'none', 16, ink) + e(130, 90, 16, 26, 'none', 10, gold);
  a += p('M85 121L130 96L175 121Q203 174 168 210L131 227L89 208Q59 165 85 121Z', lamp, 5);
  a += p('M95 138Q129 146 165 138L165 193Q129 182 95 193Z', lamp, 0) +
    l('M114 137Q107 157 115 190M143 137Q150 157 143 190', '#ffaf27', 3.9) +
    p('M129 145Q134 160 145 164L129 179L114 164Z', white, 0);
  for (const transform of ['', 'translate(258 0) scale(-1 1)']) {
    a += g(transform, p('M130 94Q112 108 83 99Q99 110 65 124L77 141Q63 180 83 201Q71 205 83 214L130 231L130 208Q83 203 89 148L129 143Z', jade, 3.7) +
      raised('M130 96Q118 112 95 111Q99 118 69 124L80 140Q66 182 85 200M129 226Q98 223 77 206', 4.4) +
      l('M114 116Q85 119 90 133Q103 142 107 127L100 130M78 151Q73 166 80 180', '#80ffe5', 3.2));
  }
  a += p('M84 132Q129 147 175 132L174 145Q126 155 84 145Z', trim, 3.3, seam) +
    p('M85 193Q130 182 173 193L177 207Q131 194 81 207Z', gold, 3.3, seam);
  a += icicle(129, 116, .88, jade) + icicle(129, 219, .91, jade) + rivet(129, 233, 7);
  a += gleam(68, 28, 1.3) + gleam(120, 107, 1.1) + gleam(157, 189, 1);
  return g('rotate(-9 128 128)', a);
}

function grips() {
  let fist = p('M-41 45Q0 18 43 45L44 92Q66 120 46 169Q37 209 -35 188Q-61 173 -40 124Q-28 82 -41 45Z', midnight, 5);
  fist += p('M-41 45Q0 31 43 45L41 111Q3 132 -40 110Z', bronze, 4) +
    p('M-40 60Q0 81 41 60L37 90Q6 108 -38 90Z', midnight, 3) +
    e(0, 45, 49, 28, gold, 4.8) + e(0, 46, 37, 18, midnight, 3.2, seam) +
    l('M-30 43Q-1 23 31 41', '#1a1028', 5.3) + raised('M-40 98Q3 118 41 94', 5);
  fist += g('rotate(-17 39 137)', p('M29 112Q63 104 63 136L59 167Q38 177 31 153Z', bronze, 4.5) +
    l('M37 137L59 140M39 145L59 148', seam, 3) + l('M46 119Q57 119 55 130', '#ffde92', 3));
  fist += repeat(4, i => g(`translate(${-37 + i * 23} ${146 - 4 * (i - 1) ** 2}) rotate(${7 - 4 * i})`,
    p('M-11 3Q-3 -9 11 0L11 39Q9 55 -5 51Q-13 50 -11 34Z', midnight, 3.5) +
    p('M-11 1L0 -6L11 0V26L-10 27Z', bronze, 2.8) +
    p('M-10 28H10L8 41H-9Z', metal, 2.7) + l('M-6 8V19', '#ffe09c', 2.9)));
  fist += p('M-43 94Q-14 103 36 88L53 128L43 149L32 145L21 156L10 148L0 159L-11 150L-24 157L-36 147L-49 150Z', bronze, 4) +
    raised('M-45 140L-30 134L-18 141L-8 134L4 142L14 134L29 140L43 134', 4.3);
  fist += e(0, 113, 24, 26, midnight, 3.4, seam) +
    repeat(8, i => g(`rotate(${45 * i} 0 113)`, p('M-6 89H6L5 101H-5Z', gold, 2.2, seam))) +
    e(0, 113, 16, 16, gold, 2.5, seam) + rivet(0, 113, 10, fire) +
    rivet(-32, 114, 5) + rivet(31, 110, 5) + rivet(27, 80) + rivet(-28, 83) +
    gleam(-23, 28, 1.3) + gleam(-13, 106, .95);
  return g('translate(104 4) rotate(19) scale(.96)', fist) + g('translate(197 21) rotate(19) scale(-1.03 1.03)', fist);
}

for (const [id, draw] of Object.entries({
  straits_crown: crown, ember_mantle: mantle, tidemark_ring: ring, tempest_treads: treads,
  lantern_charm: lantern, forge_grips: grips,
})) {
  const input = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-7 -7 270 270" width="768" height="768">' +
    '<defs>' + defs + '</defs><g stroke-linejoin="round" stroke-linecap="round">' + draw() + '</g></svg>';
  const png = execFileSync('inkscape', ['--pipe', '--export-type=png', '--export-filename=-'], { input });
  const target = 'assets/icons/item-raid_' + id + '.webp';
  execFileSync('convert', ['png:-', '-resize', '160x160', '-quality', '96', 'webp:' + target], { input: png });
}
