// Overseas outpost rewards. Run with Node, Inkscape and ImageMagick.
// Render the same enamels both loose and fitted with a Fieldwork pouch.
import { ink, light, gold, ice, path, line, oval, bead, at, pair, glint, leaf, render } from './equipment-stickers.mjs';

function trim(d, metal, w = 6) {
  line(d, ink, w + 4);
  line(d, metal, w);
  line(d, light, 1.6);
}

function gem(x, y, angle, scale, colour) {
  at(x, y, angle, scale, () => {
    path('M0 -22L14 -8L12 9L0 21L-12 9L-14 -8Z', colour, 3);
    path('M0 -19L0 -6L-6 4L-12 -7Z', light, 0);
    line('M-10 -7L0 -5L12 -7M0 -5L8 6L0 16', '#fff5cc', 1.6);
  });
}

function cloak(angle, body, lining, metal, stone, hem, embroidery) {
  at(100, 100, angle, 1, () => at(-100, -100, 0, 1, () => {
    path('M54 39Q39 120 11 145' + hem + 'Q157 107 146 39Q100 4 54 39Z', body, 6);
    pair(() => {
      path('M56 42Q41 122 12 145Q33 158 46 146Q63 122 71 43Z', lining, 3);
      line('M68 58Q54 118 41 135', light, 3);
      path('M88 49Q59 111 53 156Q75 143 88 49Z', lining, 0);
    });
    trim('M11 145' + hem, metal, 8);
    embroidery();
    path('M54 39Q30 -13 100 15Q167 -12 146 39L100 57Z', body, 5);
    path('M56 24Q58 10 100 25Q143 8 144 24L100 45Z', ink, 2);
    pair(() => {
      path('M50 23Q68 34 100 34L100 56Q72 57 47 44Z', body, 4);
      line('M53 30Q68 38 94 39', light, 3);
      trim('M47 44Q74 56 100 53', metal);
    });
    bead(100, 45, 16, metal + 'R', 3);
    gem(100, 46, 0, .66, stone);
    glint(89, 39, .7);
  }));
}

function perak() {
  // White flight feathers and a high, backward curling rhinoceros-hornbill casque.
  cloak(9, 'blue', '#201c39', 'gold', 'scarlet', 'L43 169L57 156L78 180L100 194L122 180L143 156L157 169L189 145', () => {
    pair(() => {
      for (let i = 0; i < 3; i++) at(60 + i * 11, 71 + i * 17, 22 - i * 2, .93, () => {
        path('M0 -24C-29 -11 -10 37 -20 57Q10 43 8 -9Z', i === 1 ? 'gold' : 'steel', 3.7);
        path('M-13 20L5 10L4 23L-12 31Z', '#294065', 1);
        line('M-4 -8L-6 14M-7 25L-12 43', light, 2.5);
      });
      line('M52 148L63 156L71 151', gold, 3);
    });
    path('M75 146Q85 127 71 114Q52 87 78 79Q107 69 114 100L96 122L96 142Z', 'iron', 4);
    path('M99 94C137 81 163 113 142 136Q139 116 101 115Z', 'gold', 4);
    path('M94 93C78 66 104 60 129 65Q113 70 137 81Q147 89 132 93Q112 87 94 93Z', 'flame', 4);
    line('M99 81Q95 73 111 70M112 99Q127 98 135 107', light, 3);
    bead(85, 99, 8, 'scarletR', 2);
    line('M78 125L94 132M83 134L91 138', ice, 3);
    gem(101, 160, 0, .83, 'flame');
  });
}

function bauxite() {
  cloak(-11, 'flame', '#7f2840', 'brass', 'flame', 'Q32 172 61 160L100 193L139 160Q168 172 189 145', () => {
    pair(() => {
      path('M99 66L66 56L45 78L38 121L61 151L100 170Z', 'iron', 4);
      for (let i = 0; i < 3; i++) at(54 - i * 3, 79 + 23 * i, 12, 1, () => {
        path('M-9 -12L13 -7L17 7L5 18L-15 9Z', 'bronze', 3);
        line('M-6 -7L9 -3L13 5', '#ffca6e', 3);
      });
      path('M64 83L100 63V163L63 141L56 111Z', 'brass', 3);
      line('M57 111H100M74 77L86 105L74 144', ink, 4);
      gem(52, 51, -41, 1.25, 'flame');
      gem(34, 60, -61, .86, 'gold');
    });
    path('M100 66L128 88L133 117L100 152L67 117L72 88Z', 'iron', 4);
    gem(100, 103, 0, 1.62, 'flame');
    gem(82, 115, -32, .78, 'gold');
    gem(118, 115, 32, .78, 'gold');
    line('M88 153L100 164L112 153', gold, 5);
    glint(99, 74);
  });
}

// An open shank, with inlaid shoulders and a raised central carving.
function signet(angle, metal, enamel, face) {
  at(100, 110, angle, 1, () => {
    const band = 'M-24 -58C-105 -32 -65 74 0 74C65 74 105 -32 24 -58';
    line(band, ink, 44);
    line(band, metal, 35);
    line('M-60 1C-43 76 43 76 60 1', '#4f3348', 5);
    line('M-59 14C-34 82 34 82 59 14', light, 4);
    line('M-52 45Q0 117 52 45', '#684055', 3);
    for (const side of [-1, 1]) at(0, 0, 0, side, () => {
      path('M19 -58L61 -46L79 -20L68 21L43 4L39 -24Z', metal, 4);
      path('M44 -36L65 -27L71 -16L64 8L52 -1Z', enamel, 3);
      line('M42 -44L61 -37M74 -12L68 6', light, 2.6);
      bead(59, -16, 6, metal + 'R');
      for (let i = 0; i < 3; i++) bead(59 - i * 7, 26 + i * 10, 4, enamel + 'R');
    }, 1);
    at(0, -49, 0, 1, face);
  });
}

function leopard() {
  signet(-22, 'steel', 'blue', () => {
    oval(0, 0, 53, 46, 'goldR', 5);
    for (const side of [-1, 1]) at(0, 0, 0, side, () => {
      path('M18 -26C51 -68 61 -38 45 -5L56 11L41 30L0 42L0 -34Z', 'brass', 4);
      path('M29 -28Q50 -48 42 -22Z', 'plum', 2);
      path('M7 7L36 -9Q36 19 7 7Z', 'mint', 4);
      line('M24 3L24 8', ink, 3.5);
      line('M29 19L40 15M32 26L43 22M13 -21L25 -14', ink, 4);
      path('M15 32C34 38 38 18 50 24C55 10 75 14 73 28C84 36 64 39 55 38L25 44Z', 'steel', 3);
      line('M53 29Q62 19 66 27', light, 3);
    }, 1);
    gem(0, -18, 0, .91, 'teal');
    path('M-10 16Q0 10 10 16L0 26Z', 'iron', 3);
    glint(-9, -26, .9);
  });
}

function gavial() {
  signet(19, 'brass', 'emerald', () => {
    for (const side of [-1, 1]) at(0, 0, 0, side, () => {
      leaf(20, 8, 61, 1.05, 'mint');
      leaf(17, 21, 92, .9, 'emerald');
      path('M0 -39L34 -46Q55 -32 35 -8L20 8L14 49L0 57Z', 'emerald', 4);
      path('M14 -22L37 -33Q32 -6 14 -10Z', 'gold', 3);
      line('M26 -23L25 -16', ink, 4);
      path('M14 0L30 -5L22 13L26 11L19 29L23 28L14 43Z', 'steel', 2.5);
      line('M15 -32L29 -40M17 4L13 30', light, 2.5);
    }, 1);
    path('M0 -51L17 -32L9 -12L13 11L10 37H-10L-13 11L-9 -12L-17 -32Z', 'emerald', 3);
    oval(0, 42, 18, 13, 'emeraldR', 3.5);
    for (const x of [-7, 7]) oval(x, 42, 3, 4, ink);
    for (const i of [-1, 0, 1]) leaf(0, -27, i * 35, .57, 'pink');
    gem(0, -20, 0, .59, 'gold');
    glint(-39, -25);
  });
}

function necklace(metal, colour, tilt, pendant) {
  trim('M100 87C29 72 -16 23 64 12Q100 7 136 12C216 23 171 72 100 87Z', metal, 9);
  pair(() => {
    for (const [x, y, r] of [[72, 11, 6], [52, 14, 8], [34, 21, 7], [23, 34, 10], [30, 50, 7], [45, 62, 11], [61, 71, 6]]) {
      bead(x, y, r, r > 7 ? colour : metal + 'R', 2.8);
    }
  });
  oval(100, 76, 14, 19, metal, 3);
  oval(100, 76, 5, 11, ink);
  at(100, 130, tilt, 1, pendant);
}

function tapir() {
  necklace('steel', 'purpleR', -9, () => {
    oval(0, 0, 60, 57, 'steelR', 5);
    oval(0, 0, 51, 48, 'purpleR', 3);
    // Malayan tapir in profile, with a white saddle, silver ear and long nose.
    path('M-48 10Q-43 -30 -10 -24L1 -24Q6 -39 14 -24Q33 -25 38 -4L47 9Q47 19 34 13L23 4L13 10L11 25L-2 25L-4 13L-26 13L-30 24H-42Z', 'iron', 4);
    path('M-32 -18Q-22 -29 0 -24Q-11 -8 -5 14L-29 14Q-24 -1 -32 -18Z', 'steel', 2);
    bead(22, -8, 4, 'goldR');
    line('M3 -22Q3 -39 12 -27M32 -5L40 6', ice, 3.5);
    for (const side of [-1, 1]) at(0, 0, 0, side, () => {
      leaf(10, 42, 76, .89);
      leaf(39, 20, 41, .67, 'mint');
    }, 1);
    for (let i = 0; i < 5; i++) leaf(-24, 34, 72 * i, .54, 'pink');
    bead(-24, 34, 8);
    gem(3, 52, 0, .69, 'plum');
    glint(-41, -33);
  });
}

function rafflesia() {
  necklace('gold', 'emeraldR', 7, () => {
    for (let i = 0; i < 5; i++) at(0, 0, 72 * i, 1, () => {
      leaf(16, -12, 42, 1.06);
      leaf(14, -21, 19, .91, 'mint');
    });
    for (let i = 0; i < 5; i++) at(0, 0, 72 * i, 1, () => {
      path('M-8 -10C-42 -31 -37 -63 -9 -66Q21 -75 31 -51Q38 -26 7 -10Z', 'scarlet', 4);
      path('M-8 -12Q-24 -35 -13 -48L-1 -31L14 -51L8 -25Z', '#9c234d', 0);
      line('M-22 -50Q-16 -62 -3 -60', '#ffcf94', 3.4);
      for (const [x, y, r] of [[-14, -45, 4], [2, -54, 4], [18, -43, 5], [4, -37, 3], [-23, -35, 2]]) oval(x, y, r, r * .78, light);
    });
    oval(0, 0, 33, 31, 'flameR', 4);
    oval(0, 0, 23, 21, 'plumR', 4);
    for (let i = 0; i < 12; i++) at(0, 0, i * 30, 1, () => bead(0, -26, 4.8, 'goldR', 1.6));
    bead(0, 0, 16, 'goldR', 3);
    glint(-6, -7);
  });
}

for (const [id, draw] of Object.entries({
  outpost_my_perak_hornbill_cape: perak,
  outpost_my_cloud_leopard_ring: leopard,
  outpost_my_endau_tapir_amulet: tapir,
  outpost_id_swamp_gavial_ring: gavial,
  outpost_id_bauxite_guard_cape: bauxite,
  outpost_id_rafflesia_matron_amulet: rafflesia,
})) {
  render(id, draw, false);
  render(id, draw, true);
}
