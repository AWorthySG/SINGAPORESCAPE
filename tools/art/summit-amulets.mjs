// Each keepsake hangs from a short, foreshortened collar. Keep the carving
// large against the cord so that its silhouette survives the small bag slot.
import { ink, gold, light, ice, path, line, oval, bead, at, glint, leaf, drawTrophies } from './summit-art.mjs';

function both(draw) {
  draw();
  at(0, 0, 0, -1, draw, 1);
}

function collar(metal, stone, type, tilt, pendant) {
  const d = [
    'M0 86C-32 72 -103 61 -77 29C-53 1 53 1 77 29C103 61 32 72 0 86Z',
    'M0 89Q-110 41 -64 23Q0 -1 64 23Q110 41 0 89Z',
    'M0 81C-32 84 -104 51 -78 25C-60 5 -40 19 0 19S60 5 78 25C104 51 32 84 0 81Z',
  ][type];
  at(100, 0, 0, 1, () => {
    line(d, ink, 15);
    line(d, metal, 9);
    line(d, light, 1.8);
    both(() => {
      if (type === 0) {
        for (const [x, y, a] of [[-56, 16, -17], [-76, 28, -36], [-80, 47, 47], [-65, 61, 31], [-46, 70, 26]]) {
          at(x, y, a, 1, () => {
            oval(0, 0, 12, 8, metal, 2.7);
            oval(0, 1, 5, 2.5, ink);
            line('M-6 -3L1 -5');
          });
        }
      } else if (type === 1) {
        for (const [x, y, r] of [[-31, 15, 5], [-46, 18, 8], [-61, 23, 6], [-71, 32, 9],
          [-68, 46, 7], [-56, 57, 11], [-40, 67, 7], [-23, 77, 10]]) bead(x, y, r, r > 7 ? stone : metal, 2.5);
      } else {
        path('M-82 32Q-80 58 -16 70L-18 86Q-72 76 -82 48Z', metal, 3);
        line('M-74 51Q-62 63 -34 70', light, 2.4);
        bead(-70, 21, 8, stone);
        bead(-55, 62, 11, metal);
        bead(-55, 62, 7, stone);
        bead(-38, 71, 5, stone);
      }
    });
    oval(0, 78, 13, 19, metal, 3.6);
    oval(0, 78, 5, 10, ink);
    line('M-9 76Q-8 66 -3 64');
    at(0, 126, tilt, 1, pendant);
  });
}

function drop(x, y, k, colour, edge = ink) {
  at(x, y, 0, k, () => {
    path('M0 -26C-4 -17 -20 -5 -18 8C-16 31 17 31 18 8Q18 -4 0 -26Z', colour, 3, edge);
    path('M0 -17L-3 -3L-12 7Q-13 1 0 -17Z', light, 0);
    line('M3 17Q10 16 12 8', ice, 2);
  });
}

function kelp_cavalier() {
  collar('gold', 'emeraldR', 2, -9, () => {
    both(() => {
      path('M-18 49C-94 23 -37 -14 -81 -51Q-21 -40 -39 2Q-49 24 -18 49Z', 'emerald');
      line('M-70 -43Q-43 -28 -50 -4', '#cbff81', 3);
      path('M-30 36Q-87 36 -80 -15L-63 0L-53 -12Q-60 17 -30 36Z', 'mint');
      line('M-74 0Q-68 17 -56 21', light);
    });
    path('M0 -49L47 -32Q48 30 0 65Q-48 30 -47 -32Z', 'gold', 5);
    path('M0 -39L37 -26Q34 25 0 53Q-34 25 -37 -26Z', 'teal', 3);
    path('M0 -33V47Q-23 20 -31 -22Z', 'mint', 0);
    both(() => {
      path('M-4 26Q-44 5 -27 -23L-21 -9L-11 -21Q-5 -6 -17 0Z', 'gold', 3);
      bead(-35, -30, 4);
      line('M-39 -13Q-38 8 -28 20', light);
    });
    bead(0, 9, 15, 'steelR', 3);
    glint(-6, 2, .67);
  });
}

function banyan_matriarch() {
  collar('bronze', 'goldR', 1, 4, () => {
    bead(0, -1, 56, 'goldR', 4.5);
    bead(0, -1, 47, 'tealR', 3);
    both(() => {
      path('M-3 -19Q-31 -5 -34 -27Q-11 13 -34 32Q-19 23 -13 16L-29 45L0 31L3 4Z', 'bronze', 3);
      line('M-11 -8Q-3 10 -19 28', gold, 3);
      line('M-43 -16V18M-55 -17V10', ink, 5);
      line('M-43 -16V18M-55 -17V10', gold, 2);
      for (const [x, y, r] of [[-49,-13,16], [-37,-29,20], [-17,-37,21], [-25,-16,15]]) {
        bead(x, y, r, y > -20 ? 'flameR' : 'goldR', 3);
      }
      bead(-49, 23, 6, 'mintR');
      leaf(-19, -22, -47, .6);
    });
    path('M-12 -17Q9 0 -11 24L6 19L14 27Q3 9 17 -26Z', 'brass', 2.5);
    bead(0, -24, 12, 'emeraldR');
    drop(0, 54, .72, 'flameR');
    glint(-35, -38);
  });
}

function glass_tide() {
  collar('steel', 'mintR', 0, 9, () => {
    both(() => {
      path('M-32 -28Q-75 -33 -80 10Q-43 6 -32 -9ZM-23 28Q-51 30 -54 58Q-17 49 -23 28Z', 'mint', 4);
      line('M-68 -3Q-58 -21 -40 -19', ice, 3);
    });
    bead(0, -46, 14, 'mintR', 3);
    path('M0 -51L44 -29L52 12L30 49L0 64L-30 49L-52 12L-44 -29Z', 'steel', 5);
    path('M0 -40L34 -23L41 9L24 41L0 52L-24 41L-41 9L-34 -23Z', 'blueR', 3);
    path('M-38 2Q-16 10 -13 -10C-8 -39 35 -25 22 -5Q11 -19 8 0Q7 18 33 17Q4 46 -26 27Z', 'mint', 2.5);
    path('M-36 5Q-14 12 -9 -9Q-5 -25 12 -21Q1 -18 -1 -3Q-7 20 -30 15Z', ice, 0);
    line('M-39 -24L-47 10L-32 34M0 -46L32 -29', '#fff', 4);
    line('M-10 33L9 32L25 26', ice);
    glint(39, -27, 1.2);
  });
}

function rain_tree_stag() {
  collar('emerald', 'mintR', 1, -6, () => {
    both(() => {
      path('M-9 19Q-38 -6 -36 -57L-49 -27L-67 -57L-58 -12L-86 -27Q-81 2 -51 6L-69 11Q-48 30 -9 38Z', 'gold');
      line('M-40 -26Q-40 -2 -26 14M-74 -13L-55 0M-56 14L-41 18', light, 3);
      leaf(-42, 18, -120, .78);
      leaf(-24, 20, -152, .72, 'mint');
      bead(-46, 5, 7, 'emeraldR');
    });
    drop(0, 10, 2.25, 'brass');
    drop(0, 9, 1.78, 'mintR');
    bead(0, -34, 7);
    path('M-15 20Q5 24 19 -3Q27 22 3 36Z', '#44ffca', 0);
    glint(-12, 5);
  });
}

function brass_widow() {
  collar('iron', 'goldR', 2, 8, () => {
    for (let i = 0; i < 8; i++) at(0, 0, i*45, 1, () => {
      const spoke = 'M0 0V-58Q14 -37 41 -41';
      line(spoke, ink, 6);
      line(spoke, gold, 2.5);
      bead(0, -57, 5);
    });
    both(() => {
      for (const leg of ['M-12 -13L-37 -31L-35 -57', 'M-12 -7L-53 -14L-73 -38',
        'M-16 1L-55 12L-70 41', 'M-15 7L-40 34L-37 60']) {
        line(leg, ink, 12);
        line(leg, 'brass', 6);
        line(leg, light, 1.5);
      }
    });
    oval(0, 20, 26, 34, 'gold', 4);
    oval(0, 21, 19, 26, 'ironR', 3);
    path('M-11 5H11L3 21L10 36H-10L-3 21Z', 'flame', 2);
    bead(0, -15, 19, 'brassR', 3);
    both(() => bead(-7, -17, 6, 'scarletR'));
    glint(-32, -29, .76);
  });
}

function quarry_king() {
  collar('bronze', 'flameR', 0, -10, () => {
    path('M-58 -24L-21 -42L37 -38L60 -9L48 30L8 65L-39 42L-60 11Z', 'iron', 5);
    path('M-55 11L-11 -23L-30 29L5 57L-33 39Z', 'steel', 2.4);
    path('M9 56L27 6L51 -11L43 25Z', 'bronze', 2.5);
    path('M-33 5L-12 -23L31 -20L39 3L6 46L-16 29Z', 'flameR', 4);
    path('M-29 5L-8 -17L9 -13L-9 11Z', '#ffe68a', 0);
    path('M6 39L3 15L34 -1Z', '#ff6d27', 0);
    line('M-17 29L-33 22L-39 29M11 -4L6 9L16 14L10 27M37 3L51 6', gold, 3);
    path('M-38 -15L-55 -56L-19 -38L0 -63L19 -38L55 -56L38 -15Z', 'gold', 4);
    line('M-36 -20H36M-43 -44L-36 -31', light, 3);
    bead(0, -33, 10, 'scarletR');
    glint(-17, -1);
  });
}

function titan_of_the_strait() {
  collar('iron', 'steelR', 0, 12, () => {
    oval(0, -28, 27, 27, 'steel', 5);
    oval(0, -28, 14, 14, 'blueR', 3);
    path('M-12 -14L-14 31Q-35 27 -43 6L-28 0L-70 -18L-67 24L-55 18Q-46 45 -12 55L0 67L12 55Q46 45 55 18L67 24L70 -18L28 0L43 6Q35 27 14 31L12 -14Z', 'steel', 5);
    line('M-64 2V-10L-45 -2M-41 24Q-30 36 -16 38M8 32V9', '#fff', 3);
    path('M-47 -17H47V3H-47Z', 'brass');
    both(() => {
      bead(-37, -7, 6, 'steelR');
      line('M-41 -9L-34 -6', ink);
      line('M-8 13V37L-21 35', '#456390', 3);
    });
    bead(0, -7, 19, 'blueR', 3);
    path('M-13 -3Q-2 5 4 -16L13 -9Q1 8 -13 1Z', ice, 0);
    glint(-16, -42);
  });
}

function ruby_garuda() {
  collar('gold', 'scarletR', 1, -5, () => {
    both(() => {
      path('M-9 1Q-45 -11 -89 -49Q-92 -23 -73 -13L-83 -14Q-74 5 -59 9L-69 13Q-61 31 -29 33L-49 50L-14 44L0 69Z', 'gold', 4.5);
      for (let i = 0; i < 3; i++) at(-17, 7 + i*9, -2 - i*7, 1 - i*.15, () => {
        path('M0 4Q-47 0 -61 -35L-15 -10Z', 'scarlet', 2.1);
        line('M-49 -24L-25 -10', '#ffbb7e');
      });
    });
    path('M-27 -25Q-11 -56 10 -47L34 -35L15 -29L13 -12L-7 2L-18 -3L-10 -27Z', 'gold', 3.5);
    bead(5, -37, 4, 'scarletR');
    path('M-32 1L-18 -16H18L32 1L0 51Z', 'brass', 4);
    path('M-24 3L-13 -9H13L24 3L0 39Z', 'scarletR', 2.5);
    path('M-21 3L-12 -7H6L-7 4Z', '#ffdad9', 0);
    path('M-6 5L20 4L0 30Z', '#fd315c', 0);
    line('M-6 5L0 30L4 5', '#ff9870', 2.2);
    glint(-14, 0);
  });
}

function thousand_lamps() {
  collar('brass', 'flameR', 2, 6, () => {
    both(() => {
      line('M-35 -30Q-80 -39 -63 -15V5', ink, 8);
      line('M-35 -30Q-80 -39 -63 -15V5', gold, 3.5);
      oval(-63, 6, 13, 17, 'flameR', 3.4);
      oval(-63, 6, 5, 12, light);
      line('M-72 -8H-54M-71 20H-56', ink, 4);
      bead(-63, 27, 6);
    });
    path('M0 19L14 66L2 61L-1 69L-16 66Z', 'scarlet', 3.3);
    line('M-7 60L-2 42M5 56L2 46', gold);
    path('M-43 -28L43 -28L32 29L0 49L-32 29Z', 'gold', 5);
    path('M-35 -23H35L26 25L0 40L-26 25Z', 'flameR', 2.5);
    path('M0 31Q-24 25 -15 0L-10 6Q-3 -3 -4 -18Q6 -16 8 1L14 -4Q26 21 0 31Z', light, 2, '#de481e');
    path('M0 27Q-10 21 3 6Q11 21 0 27Z', '#ffbf22', 0);
    path('M-53 -24Q-27 -29 -16 -47H16Q27 -29 53 -24L42 -16H-42Z', 'scarlet', 4);
    line('M-33 -25H33M-6 -40H7', gold, 3);
    bead(0, -48, 10, 'goldR', 3);
    bead(0, 41, 9, 'mintR');
    glint(-30, -21, .85);
  });
}

function keeper_of_midnight() {
  collar('purple', 'pinkR', 1, -12, () => {
    // The broken ring is a crescent. One tiny grain is still in flight.
    path('M34 -48A61 61 0 1 0 49 41Q-51 31 -5 -38Q6 -48 34 -48Z', 'purple', 4.4);
    line('M5 -55A55 55 0 0 0 -34 37', '#eccfff', 4);
    line('M-26 -30Q-58 25 18 51', '#b783ff', 3);
    for (const a of [-63,-27,17,49]) at(6, 2, a, 1, () => bead(-48, 0, 4.5));
    at(14, -4, 0, 1, () => {
      path('M-25 -37Q-26 -11 -4 0Q-26 13 -25 37H25Q26 13 4 0Q26 -11 25 -37Z', 'blueR', 4);
      path('M-18 -24Q-13 -10 0 -6Q13 -10 18 -24ZM-19 30L0 18L19 30Z', 'pink', 2);
      bead(0, 5, 4, 'pinkR', 1);
      for (const y of [-37,37]) {
        oval(0, y, 34, 8, 'brass', 3);
        bead(0, y, 7, 'purpleR');
      }
      line('M-19 -27Q-18 -20 -13 -16M12 12L17 20', light, 3);
    });
    glint(59, 3, 1.4);
    glint(-35, -27, .75);
  });
}

function lantern_maw() {
  collar('teal', 'flameR', 0, 5, () => {
    both(() => {
      path('M-27 -8L-72 -30Q-66 -4 -43 12L-58 10L-28 38Z', 'blue', 4);
      line('M-63 -20L-46 -8M-48 1L-38 8', ice, 3);
      line('M-20 -26Q-62 -60 -67 -17', ink, 9);
      line('M-20 -26Q-62 -60 -67 -17', gold, 3);
      bead(-67, -21, 15, 'flameR', 3);
      bead(-68, -22, 8, 'goldR', 1.5);
    });
    path('M-45 -21L-29 11L-25 8L-16 28L-12 26Q-6 51 17 66Q11 36 37 -3L44 -21Z', 'steel', 4.5);
    path('M-34 -13L3 47Q8 6 20 -16Z', light, 0);
    line('M19 -3L8 17', '#f9cf7c', 3);
    path('M-48 -14L-38 -36L-17 -45L0 -32L15 -44L42 -34L48 -14L29 -4L0 -12L-29 -4Z', 'brass', 4);
    path('M-32 -25Q0 -12 32 -25L28 -13L0 -19L-28 -13Z', 'teal', 2.5);
    bead(0, -20, 14, 'flameR', 3);
    glint(-72, -27, .86);
  });
}

function black_squall() {
  collar('iron', 'steelR', 2, -5, () => {
    both(() => {
      path('M-20 -24L-66 -48L-53 -9L-79 10L-53 11L-62 32L-20 17Z', 'steel');
      path('M-27 -25L-59 -49Q-62 -12 -46 -2Z', 'iron', 4);
      path('M-51 -36L-35 -22L-48 -14Z', '#ae95f3', 0);
    });
    path('M-54 1Q-40 -43 0 -40Q40 -43 54 1L43 39L11 53H-11L-43 39Z', 'ironR', 4.6);
    both(() => {
      path('M-46 -12L-9 4Q-36 17 -46 -12Z', 'mint', 2.6);
      oval(-28, 0, 2.8, 6, ink);
      path('M-51 6L-28 17L-38 22L-20 39L-49 24L-40 18Z', 'steel', 2);
      line('M-32 -23L-14 -16', '#89cfff', 3);
      line('M-21 26Q-6 31 0 19', '#95bdf7', 3);
    });
    path('M-4 -48L-18 -22L-5 -23L-7 -6L17 -33L4 -30L15 -48Z', 'steel', 2.7);
    path('M-12 12Q0 6 12 12L0 24Z', 'teal', 3);
    drop(0, 49, .78, 'mintR');
    glint(23, -3, .78);
  });
}

function iron_rain() {
  collar('steel', 'blueR', 0, 14, () => {
    // Cobalt horseshoe magnet, red pole caps and suspended shipyard bolts.
    path('M-54 -30A54 54 0 0 1 54 -30V30H23V-27A23 23 0 0 0 -23 -27V30H-54Z', 'iron', 4.5);
    path('M-54 -13A54 54 0 0 1 54 -13V14H23V-13A23 23 0 0 0 -23 -13V14H-54Z', 'blue', 4.5);
    line('M-46 -14A46 46 0 0 1 40 -35', ice, 3.8);
    both(() => {
      path('M-57 1H-20V25H-57Z', 'steel', 3.6);
      path('M-57 19H-20V34H-57Z', 'scarlet', 3);
      line('M-51 7L-42 7', light, 3);
      bead(-39, -16, 7, 'steelR');
      at(-43, 49, -23, .8, () => {
        path('M-14 -9V-19H14V-9H8V18H-8V-9Z', 'steel', 4);
        line('M-8 0L8 -4M-8 9L8 5', ink, 2.4);
      });
    });
    path('M-7 -25H14L2 1H17L-12 40L-6 13H-20Z', 'gold', 3);
    glint(-24, -49, 1);
  });
}

function silk_of_night() {
  collar('steel', 'purpleR', 1, 8, () => {
    path('M-39 -20C-57 -53 25 -64 42 -29Q14 -40 17 -17Q-20 -28 -39 -20Z', 'purple', 4);
    path('M39 -19Q61 14 20 48L39 59L-3 70Q-32 55 -33 19Z', 'purpleR', 4);
    path('M-19 -4Q-33 17 4 18C105 21 50 -79 -26 -42Q-57 -28 -43 2Q-31 24 -6 4Z', 'blue', 3);
    path('M-3 -12L4 -1L19 1L7 10L11 25L-2 17L-16 26L-13 11L-25 1L-9 -1Z', 'gold', 2.8);
    // Follow the oarfish from the silver head round a loop into the split tail.
    path('M-10 -17Q-65 1 -47 -36C-15 -75 84 -44 60 12C47 43 -8 25 -35 52L-67 61L-57 44L-74 34L-32 35C7 17 62 30 39 -12Q24 -34 -10 -17Z', 'steel', 4.3);
    line('M-24 -42Q23 -62 50 -18M-47 45L-17 36', '#fff', 3);
    line('M-4 -25C55 -46 70 18 28 22', '#ab7af4', 4);
    path('M-29 -42Q-35 -59 -14 -66L-18 -56L0 -62L-8 -48Z', 'purple', 2.5);
    bead(-34, -29, 6, 'purpleR');
    bead(-2, 6, 6, 'pinkR');
    glint(25, -40);
    glint(-12, 48, .78);
  });
}

drawTrophies('amulet', {
  kelp_cavalier, banyan_matriarch, glass_tide, rain_tree_stag, brass_widow, quarry_king,
  titan_of_the_strait, ruby_garuda, thousand_lamps, keeper_of_midnight, lantern_maw,
  black_squall, iron_rain, silk_of_night,
});
