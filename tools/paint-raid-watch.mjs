// Original paper cut-outs for the overseas watch. Run from the repo root
// with Inkscape and ImageMagick to repaint. Neither is used by the game.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { WATCH_NAMES, WATCH_ROLES, WATCH_ART, watchId } from '../src/data/raidWatch.js';

// Cloth, sash and the three members' complexions. Each settlement also
// has its own crest, kept large enough to read on a three-quarter shield.
const colours = {
  johor_bahru: ['#2458a8', '#c53640', 1, 0, 3],
  melaka: ['#b63f31', '#214975', 2, 1, 0],
  george_town: ['#1a817d', '#dd782d', 3, 1, 0],
  batam: ['#3964a0', '#e58930', 1, 2, 2],
  tanjung_pinang: ['#5f418d', '#28947f', 2, 1, 3],
  pekanbaru: ['#307444', '#c73926', 1, 2, 2],
  village_johor_bahru: ['#518b37', '#df8628', 2, 3, 1],
  village_melaka: ['#327ca4', '#9d3551', 3, 1, 0],
  village_george_town: ['#af5525', '#52843a', 0, 3, 1],
  village_batam: ['#008d91', '#bd4532', 2, 1, 2],
  village_tanjung_pinang: ['#b24b51', '#247776', 1, 1, 2],
  village_pekanbaru: ['#683f6e', '#44915b', 2, 2, 1],
};
const skins = [
  ['#fff1c6', '#ffbf8e', '#bd6957'], ['#ffdb9d', '#ec9f65', '#a94b39'],
  ['#ffbe80', '#cd7a42', '#843729'], ['#e79a62', '#aa552c', '#63272b'],
];
const ink = '#231e36', gold = 'url(#gold)', steel = 'url(#steel)', deep = 'url(#deep)';
const skin = 'url(#skin)', cloth = 'url(#cloth)', sash = 'url(#sash)', hair = 'url(#hair)';
const style = (fill, width, edge) => `fill="${fill}" stroke="${edge}" stroke-width="${width}"`;
const path = (d, fill, width = 4, edge = ink) => `<path d="${d}" ${style(fill, width, edge)}/>`;
const line = (d, edge = ink, width = 3) => path(d, 'none', width, edge);
const oval = (x, y, rx, ry, fill, width = 0, edge = ink) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${style(fill, width, edge)}/>`;
const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const shade = (id, stops, radial = false) => {
  const tag = radial ? 'radialGradient' : 'linearGradient';
  const attrs = radial ? 'cx="36%" cy="32%" r="69%"' : 'x1="0" x2="55%" y1="0" y2="100%"';
  return `<${tag} id="${id}" ${attrs}>` + stops.map((color, i) =>
    `<stop offset="${i / (stops.length - 1)}" stop-color="${color}"/>`).join('') + `</${tag}>`;
};
function paint(place, member, emblem) {
  const [base, accent, ...faces] = colours[place];
  const warden = member === 0, scout = member === 1;
  const village = place.startsWith('village_');
  const v = (member + emblem) % 3;
  const clothColour = scout ? accent : base, edgeColour = scout ? base : accent;
  const defs = shade('cloth', ['#ecbb7c', clothColour, clothColour, '#201838'], true) +
    shade('sash', ['#ffdd91', edgeColour, edgeColour, '#3d1a37']) +
    shade('hair', ['#776363', '#322737', '#201929', '#100e1e'], true) +
    shade('skin', skins[faces[member]], true) +
    shade('gold', ['#d47323', '#fff7b3', '#ffa82d', '#aa4926']) +
    shade('steel', ['#66809c', '#f3ffff', '#95a9c6', '#36405f']) +
    shade('deep', ['#566189', '#323348', '#19162a']);
  const crest = (x, y, s) => group(`translate(${x} ${y}) rotate(${emblem * 13}) scale(${s})`,
    repeat(4 + emblem % 4, i => group(`rotate(${360 * i / (4 + emblem % 4)})`,
      path(['M0 -21L5 -10L0 0L-5 -10Z', 'M0 -22Q11 -11 0 0Q-11 -11 0 -22Z', 'M0 -22Q11 -16 0 0Q-6 -8 0 -22Z'][v], gold, 1.4))) +
    oval(0, 0, 5.5, 5.5, sash, 2));
  // Soft leather boots and a split riding tunic.
  const boot = (x, y, a) => group(`translate(${x} ${y}) rotate(${a})`,
    path('M-19 -33Q-28 -17 -14 -4L-18 20L15 19L15 -3Q24 -16 16 -34Z', deep) +
    path('M-17 1L17 0L16 14Q34 17 30 31Q17 38 -19 31Z', '#603837') +
    path('M-19 25Q8 31 30 24L30 32Q13 39 -20 32Z', deep, 3) +
    path('M-19 0L18 -2L19 6L-18 9Z', gold, 2.5) + line('M10 18Q20 14 23 20', '#efad75', 3));
  let art = boot(144, 209, 3) + boot(82, 214, -9);
  art += path('M70 136Q85 116 140 121Q163 131 162 159L172 201Q133 208 119 198L106 210L49 201L63 168Z', cloth, 5);
  art += path('M62 183L159 174L164 193Q132 213 58 195Z', sash, 3);
  art += line('M64 190Q110 205 159 188M121 183L121 200', '#ffd379', 2.8);
  art += repeat(6, i => group(`translate(${69 + i * 16} ${183 + 4 * Math.sin(i / 2)})`, path('M0 2L5 -3L10 2L5 6Z', gold, 1.5)));
  art += path('M70 128L143 166L138 175L64 141Z', '#754638', 3.5);
  art += path('M147 127Q172 121 181 151L202 146L201 171Q165 187 150 165Z', cloth);
  art += path('M165 148Q178 134 185 148L191 172L170 177Z', warden ? steel : gold, 3);
  art += path('M62 168Q111 178 159 165L162 177Q112 193 60 179Z', deep, 3.5);
  art += oval(122, 176, 14, 11, gold, 3) + oval(122, 176, 6, 5, sash, 2);
  art += path('M103 121Q155 116 160 130L147 147L123 139L105 150L77 132Z', sash, 3);
  art += line('M94 139L104 143L121 133L146 140L153 132', '#ffda80', 2.4);
  art += path('M88 125Q57 123 51 150L60 178L86 167Z', cloth);
  if (warden) art += path('M49 147Q50 115 99 124L91 144Q76 137 49 147Z', steel, 3.5);
  else {
    art += path('M50 150L76 146L87 165Q81 176 60 174Z', deep, 3);
    art += path('M60 174Q68 152 86 168Q104 178 84 190Q58 200 60 174Z', skin);
    art += line('M73 173L82 178M68 179L76 184', '#873e37', 2.5);
  }
  if (!scout && !warden) {
    art += repeat(3, i => oval(70 + i * 5, 167, 24, 33, 'none', 6, '#58332e') + oval(70 + i * 5, 167, 24, 33, 'none', 3.5, '#ebac52'));
    art += path('M50 146L80 134L85 147L53 159Z', sash, 3);
  }
  if (scout) {
    art += path('M63 45Q18 9 22 75Q22 118 6 120Q17 132 36 123L30 137Q79 130 78 78Z', hair, 5);
    art += line('M40 55Q25 82 37 94Q45 111 28 116', '#9a7677', 3);
    art += path('M68 60L19 35L43 77L9 91L52 99Z', sash) + crest(44, 75, .75);
  }
  // The head is turned towards the weapon. The near ear, eyebrow and eye
  // are wider and sit slightly lower than their partners on the far side.
  let head = path('M50 103Q21 72 52 42Q85 8 139 31Q188 55 166 109L155 124L69 119Z', hair, 5);
  head += path('M60 70Q66 29 120 35Q165 30 174 81L177 99Q179 123 139 133Q77 138 62 110Q36 114 41 94Q42 77 60 85Z', skin, 4.5);
  head += line('M51 94Q60 88 61 103', '#9e493b', 3);
  head += path('M54 84Q33 37 94 31L165 39L173 77Q151 60 139 48Q111 72 80 73L89 61L68 84L69 99Z', hair, 3);
  head += line('M149 49L163 62M63 74Q66 62 75 58M91 66L108 56', '#a28984', 2.4);
  const eye = (x, y, k) => group(`translate(${x} ${y}) scale(${k} 1)`,
    path('M-11 1Q-7 -16 4 -11Q13 -6 9 8Q0 13 -10 6Z', '#fff0d7', 2) +
    oval(1, -.8, 8, 11.2, ink) + oval(1, 5, 4, 3.1, '#96532f') +
    oval(-1, -6, 3, 3, 'white') + oval(4, 2, 1.8, 1.6, 'white') +
    line(scout ? 'M-14 -10Q-9 -16 6 -11' : 'M-11 -8Q-6 -16 6 -10', ink, 3));
  head += eye(103, 94, 1.15) + eye(156, 91, .91);
  head += line(v === 1 ? 'M88 72L112 79M146 76L163 70' : 'M87 74Q93 69 112 77M146 75Q156 68 164 72', ink, 4.3);
  head += line('M133 98Q139 102 134 103', '#aa553f', 2.7);
  head += '<g opacity=".36">' + oval(86, 107, 11, 5, '#d53832') + oval(164, 102, 7, 4, '#d53832') + '</g>';
  head += line(v === 0 ? 'M120 115Q133 118 142 110' : 'M122 115Q130 111 142 113', '#672e30', 3.4);
  if (scout) head += oval(56, 110, 5.3, 6.2, gold, 2.5);
  if (!scout && v !== 0) head += path('M132 105Q124 101 110 114Q123 116 132 111Q142 115 153 111Q141 100 132 105Z', hair, 2);
  if (!scout && v === 1) head += path('M117 128L145 126L135 140Z', hair, 2.8);
  if (warden) {
    head += path('M38 63Q43 9 108 14Q164 12 181 58L169 63Q140 53 47 82Z', steel, 5);
    head += path('M74 64Q73 23 108 14Q90 31 92 64Z', deep, 3);
    head += path('M124 56Q123 31 108 14Q143 27 146 53Z', deep, 3);
    head += path('M30 71Q80 41 183 49L189 62Q108 56 27 87Z', village ? sash : gold, 4);
    head += line('M49 71Q86 55 176 55', '#ffedaf', 3);
    head += oval(104, 15, 12, 9, gold, 3);
    if (!village) head += path('M108 12Q66 -5 28 40L52 33L69 35Q80 14 108 21Z', sash, 3);
    head += oval(126, 55, 18, 18, cloth, 3) + crest(126, 55, .78);
  } else if (scout) {
    if (v === 1) head += path('M65 57Q27 39 53 17Q74 0 97 24Q125 60 65 57Z', hair);
    head += path('M39 60Q83 -9 153 34L176 61Q111 25 43 79Z', cloth, 4);
    head += line('M46 62Q91 13 150 40', '#fed575', 3);
    head += path('M58 71L47 41L71 56L86 38L81 77Z', sash, 3.4) + crest(66, 60, 1);
    head += repeat(3, i => oval(96 + 14 * i, 33 - Math.sin(i) * 3, 3, 3, gold, 1.5));
  } else {
    head += path(village ? 'M44 65L26 25L72 43L152 13L171 58Z' : 'M43 62L57 18Q118 7 166 27L172 59Z', cloth, 5);
    head += path('M34 47Q85 74 175 38L178 58Q112 48 47 79Z', sash, 4);
    head += line('M49 67Q100 46 162 52', '#ffda75', 3);
    head += crest(82, 56, .78);
    head += repeat(5, i => group(`translate(${73 + i * 16} ${village ? 45 - i * 5 : 29})`, path('M0 0L4 -5L9 0L4 5Z', gold, 1.8)));
  }
  art += group(`rotate(${(v - 1) * 4} 119 120)`, head);
  if (warden) {
    const shield = village ? 'M18 146L58 126L99 145L95 194L62 222L20 195Z' : 'M17 145Q52 113 99 139Q107 196 62 218Q16 205 17 145Z';
    art += path(shield, gold, 5) + group('translate(59 170) scale(.8) translate(-59 -170)', path(shield, cloth, 3));
    art += crest(58, 168, 1.39) + oval(59, 206, 3, 3, steel, 1.5);
    art += line('M28 150Q55 134 88 145', '#fff2a0', 2.5);
  }
  let weapon;
  if (warden) {
    weapon = path('M193 65L205 65L205 234L193 234Z', '#954827') +
      line('M197 70L197 231', '#edbb74', 2.7) +
      path('M198 7L217 47L201 72L181 47Z', steel, 4.2) +
      path('M198 7L196 51L201 70L207 47Z', '#f1ffff', 1.6) +
      path('M197 68Q188 63 180 70L176 96L187 86L191 102L198 84Z', sash, 3.5) +
      path('M189 60H209V77H189ZM190 227H208V240H190Z', gold, 3);
  } else if (scout) {
    weapon = path('M188 146Q204 102 198 43Q235 75 210 147Z', steel, 4.3) +
      line('M204 66Q213 86 200 132', '#f5ffff', 4.8) +
      line('M209 81Q215 101 205 130', '#576582', 2) +
      path('M193 144H205V197H193Z', deep) +
      path('M172 138L194 143L226 135L221 150L177 153ZM190 190H208V202H190Z', gold, 3.5) +
      oval(200, 145, 8, 7, sash, 3);
  } else {
    weapon = path('M191 45H207L206 234H192Z', '#824833') +
      line('M196 58V227', '#ffc66e', 3) +
      path('M185 34L198 15L213 34L210 78L187 78Z', deep, 4.5) +
      path('M184 42H214V50H184ZM185 70H213V81H185ZM190 219H209V236H190Z', steel, 3) +
      path('M188 82H210V96H188Z', sash, 3) +
      line('M195 30V38M195 54V65', '#b4cacf', 3.5);
  }
  art += group(`rotate(${scout ? 10 : 5 + v * 3} 198 164)`, weapon) +
    path('M181 160Q180 145 201 151Q217 152 212 167Q203 180 189 175Z', skin, 4) +
    line('M195 161Q204 164 206 161M195 167Q201 170 205 167', '#8d4431', 2);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="512" height="512">' +
    '<defs>' + defs + '</defs><g stroke-linejoin="round" stroke-linecap="round">' + art + '</g></svg>';
}

mkdirSync('assets/creatures/overseas/watch', { recursive: true });
for (const [emblem, place] of Object.keys(WATCH_NAMES).entries()) {
  for (const [member, role] of WATCH_ROLES.entries()) {
    const picture = execFileSync('inkscape', ['--pipe', '--export-type=png', '--export-filename=-'], {
      input: paint(place, member, emblem),
    });
    execFileSync('convert', ['png:-', '-resize', '256x256', '-quality', '94', 'webp:' + WATCH_ART[watchId(place, role)]], { input: picture });
  }
}
