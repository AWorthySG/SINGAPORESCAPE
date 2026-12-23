// Summit mantles. Keep the neck hollow and the folds deep so the cloth
// still reads as a cape in a small bag slot. The embroidery is boss-specific.
import { ink, gold, light, ice, path, line, oval, bead, at, pair, glint, leaf, drawTrophies } from './summit-art.mjs';

function braid(d, metal = 'gold', w = 7) {
  line(d, ink, w + 3);
  line(d, metal, w);
  line(d, light, 1.3);
}

function jewel(x, y, size, tone) {
  at(x, y, 0, size, () => {
    path('M-15 -5L0 -20L15 -5L11 9L0 19L-11 9Z', 'gold', 3);
    path('M-10 -4L0 -14L10 -4L0 12Z', tone, 2);
    path('M-9 -4L0 -12L-2 -4L-7 0Z', light, 0);
  });
}

function mantle(angle, body, shade, trim, gem, hem, design, collar, side = 0) {
  at(100, 100, angle, 1, () => at(-100, -100, 0, 1, () => {
    const left = 'M57 37C' + (44 + side) + ' 72 ' + (36 + side) + ' 113 10 149';
    const right = 'C' + (164 + side) + ' 113 ' + (156 + side) + ' 72 143 37';
    const bottom = 'M10 149' + hem;
    path(left + hem + right + 'Q100 5 57 37Z', body, 6);
    // Cast shadows along the turned folds, with a fine reflected edge.
    path(left + 'Q36 159 46 133Q54 111 68 47Z', shade, 2);
    path('M130 39Q139 124 151 147Q178 169 190 149' + right + 'Z', shade, 2);
    path('M92 46C80 64 49 137 50 162Q68 142 92 46Z', shade, 0);
    path('M109 48Q124 134 142 163Q139 104 109 48Z', shade, 0);
    line(left, ink, 6);
    line('M190 149' + right, ink, 6);
    line('M47 127C53 103 58 88 68 61M126 65Q141 104 146 134', light, 3);
    line('M79 79Q70 105 67 121M117 75Q127 115 130 129', trim, 2.4);
    design();
    braid(bottom, trim, 8);
    if (collar) collar();
    // Raised, lined neck, with a pair of turned-back lapels.
    path('M51 41Q43 9 65 9Q83 7 100 16Q116 7 135 9Q157 9 149 41Q128 57 100 50Q67 58 51 41Z', body, 5);
    path('M59 33Q50 8 100 25Q148 7 141 33L100 45Z', ink, 2);
    pair(() => {
      path('M53 23Q69 36 99 34L100 52Q63 54 48 43Z', body, 3);
      line('M54 28Q71 40 96 39', light, 3);
      braid('M50 42Q70 55 100 47', trim, 5);
    });
    bead(100, 43, 16, trim + 'R', 3);
    bead(100, 43, 10, gem + 'R', 2);
    glint(90, 35, .75);
  }));
}

function orchid_mirage() {
  mantle(9, 'pink', '#872862', 'gold', 'mint',
    'Q25 175 53 160Q65 192 100 173Q139 193 146 160Q175 176 190 149', () => {
      pair(() => {
        path('M99 103C74 64 23 53 37 91Q41 111 70 116C47 127 57 158 76 144Q94 131 99 103Z', 'purple', 4);
        path('M87 102Q57 63 47 79Q38 98 87 102Z', 'pink', 2);
        oval(58, 88, 7, 9, 'goldR', 2);
        bead(73, 129, 7, 'mintR');
        line('M66 109L92 107M93 94Q89 65 76 67', light, 3);
        line('M60 149Q75 164 97 129', gold, 3);
      });
      for (let i = 0; i < 5; i++) at(100, 107, i * 72, 1, () => {
        path('M0 3Q-26 -23 0 -32Q26 -23 0 3Z', 'pink', 2.6);
        line('M-6 -18L0 -26', light, 3);
      });
      bead(100, 107, 10, 'goldR');
      jewel(100, 146, .7, 'mint');
    }, () => pair(() => leaf(82, 54, -63, 1.18, 'emerald')));
}

function pepper_viper() {
  mantle(-12, 'scarlet', '#612035', 'brass', 'emerald',
    'L42 174L57 149Q74 173 100 193Q126 173 143 149L158 174L190 149', () => {
      for (let row = 0; row < 3; row++) pair(() => at(51 - 9 * row, 83 + 27 * row, 18, 1, () => {
        path('M-8 -8L13 0L2 17L-10 8Z', 'iron', 2);
        line('M-7 -4L8 2', gold, 2);
      }));
      path('M100 62L142 91L130 118L100 139L70 118L58 91Z', 'emerald', 4);
      pair(() => {
        path('M66 88L94 106Q75 116 66 88Z', '#fff286', 3);
        line('M80 98L82 105', ink, 3);
        path('M71 115L89 123L87 151Q70 134 71 115Z', 'steel', 3);
      });
      jewel(100, 87, .74, 'scarlet');
      line('M100 134Q95 154 90 164L101 159L110 165', gold, 4);
    }, () => pair(() => {
      leaf(77, 48, -73, .84);
      for (const [x, y] of [[44, 48], [52, 56], [60, 48]]) bead(x, y, 7, 'scarletR');
    }), 7);
}

function ashen_huntsman() {
  mantle(6, 'purple', '#38214b', 'steel', 'purple',
    'Q24 170 47 174L49 162Q80 196 130 180L127 170Q171 182 190 149', () => {
      pair(() => {
        path('M53 68Q56 84 82 91Q52 92 43 81M39 102L67 111L35 115M29 130L59 127L23 143', ink, 2);
        line('M48 88L61 94M32 119L50 119', '#d8b7ff', 2);
      });
      at(102, 122, -13, 1, () => {
        path('M-25 7C-13 -14 11 -16 25 7Q33 27 10 23Q0 19 -10 23Q-33 27 -25 7Z', 'steel', 4);
        for (const [x,y] of [[-28,-14], [-10,-26], [10,-26], [28,-14]]) bead(x, y, 8, 'steelR');
      });
    }, () => pair(() => {
      path('M99 39Q61 12 31 46L41 45L25 64L39 61L32 79L51 68L53 80L74 66L74 76L99 52Z', 'steel', 4);
      line('M45 55L60 43L59 53L80 43M60 65L75 54', light, 3);
    }), -6);
}

function moonlit_siren() {
  mantle(13, 'teal', '#2a2966', 'steel', 'plum',
    'Q19 174 48 159Q68 194 96 167Q118 189 144 158Q172 166 190 149', () => {
      // A silver crescent above a fluted fan of shell.
      path('M103 68C41 65 57 147 118 128Q141 117 140 91C118 137 67 96 103 68Z', 'steel', 4);
      glint(115, 88, 1.4);
      for (let i = -3; i <= 3; i++) at(100, 117, 180 + 15 * i, 1, () => {
        path('M0 0Q-22 -52 0 -54Q22 -52 0 0Z', i % 2 ? 'purple' : 'steel', 2.5);
        line('M0 -42L0 -24', ice, 2);
      });
      bead(100, 118, 12, 'steelR', 3);
      pair(() => {
        braid('M59 61Q62 115 22 143', 'steel', 3);
        for (const [x, y] of [[56, 85], [46, 111], [29, 134]]) bead(x, y, 5, 'steelR');
      });
    }, () => pair(() => {
      path('M91 49L27 23L39 55L60 48L61 64Z', 'purple', 4);
      line('M40 35L70 48', ice, 3);
    }), 5);
}

function hungry_typhoon() {
  mantle(16, 'blue', '#1f244f', 'steel', 'teal',
    'Q35 181 74 161L68 187Q113 181 140 147Q176 164 190 149', () => {
      path('M29 80Q83 25 129 88Q94 65 68 87Q49 106 74 122Q18 114 29 80Z', 'steel', 3);
      path('M69 121Q86 141 116 130Q142 112 125 87Q164 96 156 131Q133 162 79 148Z', 'mint', 3);
      path('M108 74L80 116L101 111L87 150L132 95L110 99L125 73Z', 'gold', 4);
      line('M36 91Q45 66 79 66M101 143Q138 142 142 119', light, 3);
      braid('M66 54Q112 115 182 83Q204 69 186 59Q177 55 175 67', 'steel', 6);
      braid('M103 154Q45 129 11 157Q-5 168 11 176Q22 181 28 171', 'teal', 7);
    }, null, -14);
}

function ink_emperor() {
  mantle(-6, 'iron', '#19132e', 'brass', 'purple',
    'Q24 172 64 146Q107 198 143 157Q170 169 190 149', () => {
      pair(() => {
        path('M70 62C36 88 67 145 19 122Q2 103 22 99Q34 99 26 112Q49 71 70 62Z', 'purple', 4);
        line('M56 82Q38 134 21 118', '#eccaff', 3);
        for (const [x, y] of [[46, 120], [33, 126], [21, 121]]) bead(x, y, 5, 'pinkR');
      });
      path('M79 141Q80 66 148 59L145 82L129 90L141 93L123 110L110 110L116 118Q103 134 79 141Z', 'gold', 4);
      line('M65 156Q88 123 139 68', ink, 5);
      line('M65 156Q88 123 139 68', light, 2);
      line('M41 140Q81 129 100 143Q119 157 142 130', '#ca91ff', 4);
    }, () => pair(() => {
      path('M94 47L30 13L40 53L66 61Z', 'purple', 4);
      line('M38 24L45 49L68 54', gold, 3);
    }));
}

function eclipse_hydra() {
  mantle(0, 'purple', '#2e1446', 'steel', 'scarlet',
    'L36 181L55 142L100 196L145 142L164 181L190 149', () => {
      for (const x of [45, 155, 100]) {
        const main = x === 100;
        at(x, main ? 102 : 119, main ? 0 : x < 100 ? 15 : -15, main ? 1 : .62, () => {
          path('M0 61L-16 21L-43 -46L-16 -28L0 -46L16 -28L43 -46L16 21Z', 'plum', 4);
          oval(0, 0, 34, 34, 'steel', 4);
          oval(0, -5, 28, 28, '#231732', 2);
          path('M-22 -5L-4 3Q-19 12 -22 -5ZM22 -5L4 3Q19 12 22 -5Z', '#ffb3ef', 0);
          glint(20, 21, 1);
        });
      }
    }, () => pair(() => {
      path('M74 46L24 4Q28 58 77 59Z', 'steel', 4);
      line('M30 19L49 43', light, 3);
    }));
}

function last_astrologer() {
  mantle(-10, 'blue', '#251950', 'gold', 'purple',
    'L36 166L46 144Q79 173 100 184Q123 178 159 151L173 162L190 149', () => {
      oval(100, 107, 41, 42, 'purple', 4);
      oval(100, 107, 35, 35, '#241f55', 3, gold);
      at(100, 107, -28, 1, () => oval(0, 0, 61, 17, 'none', 3, gold));
      path('M100 65L109 99L137 107L109 114L100 149L91 114L63 107L91 99Z', 'gold', 2);
      bead(100, 107, 10, 'tealR');
      line('M47 107L26 141L52 147L100 165L147 139L175 146L158 83', '#cbeaff', 2);
      for (const [x,y] of [[47,107],[26,141],[52,147],[100,165],[147,139],[175,146],[158,83],[127,70],[59,72]]) {
        glint(x,y,.76);
      }
    }, () => pair(() => {
      path('M94 47L29 -2L40 57L68 66Z', 'blue', 4);
      line('M37 14L45 52L62 58', gold, 3);
      glint(48, 36, .7);
    }), 9);
}

function seven_suns() {
  mantle(7, 'flame', '#842536', 'gold', 'flame',
    'L38 168L45 152L68 179L73 163L100 196L127 163L132 179L155 152L162 168L190 149', () => {
      pair(() => {
        for (let i = 0; i < 3; i++) at(94, 103, -42 + i * 19, 1, () => {
          path('M-9 9Q-30 -34 0 -91Q3 -63 16 -46Q25 -22 -9 9Z', i === 1 ? 'gold' : 'scarlet', 3);
          line('M-4 -7Q-7 -34 -1 -66', light, 3);
          bead(0, -53, 8, 'goldR', 2);
        });
        path('M97 101Q47 109 25 132Q61 144 97 101Z', 'gold', 3);
        path('M98 103Q56 120 53 150Q87 142 98 103Z', 'scarlet', 3);
      });
      path('M100 171Q53 114 99 76Q143 112 100 171Z', 'brass', 4);
      bead(100, 99, 28, 'goldR', 4);
      oval(100, 99, 19, 19, 'flameR', 2);
      glint(93, 89, 1.2);
      jewel(100, 139, .83, 'scarlet');
    });
}

function dragon_of_first_light() {
  mantle(-8, 'gold', '#a34a26', 'brass', 'scarlet',
    'Q37 178 73 166L96 194L115 163Q158 174 190 149', () => {
      // The long dragon curves back around a dawn pearl.
      path('M140 147L121 135L143 132L131 122L157 102L155 123L168 121L159 135L169 141Z', 'scarlet', 3);
      braid('M83 87C39 98 51 160 110 152Q132 150 143 128', 'steel', 19);
      line('M57 106Q34 159 110 163Q149 163 152 129', '#a54022', 3);
      for (const [x,y] of [[60,112],[65,134],[83,149],[111,151],[131,142]]) bead(x,y,5,'goldR');
      path('M71 100L31 76L55 78L46 58L84 73L108 63L101 82L128 101L98 108L82 100L69 120Z', 'steel', 4);
      path('M74 77L52 42L90 70L118 54L99 79Z', 'gold', 3);
      path('M81 84L100 91L86 95Z', 'scarlet', 2);
      line('M120 101Q160 118 159 80Q158 70 148 78', ink, 3);
      bead(108, 124, 13, 'scarletR', 3);
      glint(102, 117, .68);
    }, () => pair(() => {
      path('M82 45Q38 41 35 -5L49 16L53 1L60 22L75 27Z', 'brass', 4);
      line('M42 15Q50 30 67 36', light, 3);
    }), 11);
}

function cinnabar_kiln() {
  mantle(5, 'bronze', '#62293b', 'scarlet', 'gold',
    'L48 177Q100 191 152 177L190 149', () => {
      pair(() => {
        path('M37 144Q46 100 77 89L55 140Z', 'flame', 3);
        line('M23 146L49 164L64 164M42 121L33 142L54 152', gold, 3);
      });
      path('M66 86C75 107 45 107 66 144L78 157H122L134 144C155 107 125 107 134 86Z', 'scarlet', 5);
      braid('M66 90H134M73 145Q100 151 127 145', 'gold', 6);
      path('M92 134Q73 124 90 98L94 110Q109 95 97 71Q120 80 111 104L118 99Q134 122 111 135Q120 117 103 109Q105 125 92 134Z', 'gold', 3);
      line('M68 119Q64 122 69 131', light, 4);
      for (let i = 0; i < 3; i++) {
        at(75 + i * 22, 78, 0, .9, () => line('M0 2C16 -9 -11 -10 1 -23', '#ffe7a3', 4));
      }
    }, () => pair(() => {
      path('M74 38L30 32L41 69L60 72L84 53Z', 'scarlet', 4);
      line('M39 43L46 60L61 63', gold, 3);
    }));
}

function crown_of_currents() {
  mantle(-13, 'mint', '#124865', 'gold', 'mint',
    'Q31 181 59 161Q99 204 141 161Q169 181 190 149', () => {
      // Lay overlapping scales from the hem up to the crown.
      for (let row = 0; row < 4; row++) {
        const y = 140 - row * 19;
        for (let j = row - 4; j <= 4 - row; j += 2) {
          at(100 + j * 15, y - Math.abs(j) * 2, 0, 1, () => {
            path('M-17 -8Q0 -16 17 -8Q18 14 0 24Q-18 14 -17 -8Z', j === 0 ? 'gold' : row % 2 ? 'teal' : 'mint', 2.6);
            line('M-12 1Q-9 10 0 16', ice, 3);
          });
        }
      }
      path('M67 115L45 63L80 86L99 59L119 86L155 63L133 115Q100 102 67 115Z', 'gold', 4);
      braid('M68 111Q100 101 132 111', 'brass', 6);
      jewel(100, 92, .86, 'teal');
      pair(() => {
        bead(46, 65, 7, 'steelR');
        bead(73, 97, 5, 'mintR');
      });
    }, null, 5);
}

function banyan_wraith() {
  mantle(10, 'purple', '#372b55', 'mint', 'purple',
    'Q22 172 40 136L58 174L73 154L97 191L113 149L130 162L145 141Q155 179 190 149', () => {
      for (const [x, y, d] of [[46,184,-23],[81,175,10],[114,194,8],[162,183,11]]) {
        braid('M100 58Q' + x + ' 72 ' + (x + d) + ' 131T' + x + ' ' + y, 'bronze', 7);
        jewel(x, y, .58, 'mint');
      }
      pair(() => {
        leaf(98, 102, -72, 1.23, 'emerald');
        leaf(98, 80, -50, 1.18, 'mint');
        leaf(57, 67, -128, .95, 'purple');
        leaf(62, 109, -143, .74, 'emerald');
      });
      path('M101 59Q77 96 85 107Q65 108 56 127Q68 155 96 123Q109 145 130 141L145 120Q125 103 115 102Z', 'iron', 3);
      pair(() => {
        path('M66 115L91 109Q86 130 66 115Z', ice, 1);
        bead(77, 116, 4, 'mintR', 1);
      });
      jewel(100, 93, .78, 'mint');
    }, () => pair(() => {
      leaf(78, 45, -56, 1.25, 'emerald');
      leaf(70, 49, -91, .95, 'mint');
    }));
}

function equinox_merlion() {
  mantle(0, 'teal', '#172d60', 'gold', 'blue',
    'Q30 172 52 158Q65 179 100 191Q135 179 148 158Q170 172 190 149', () => {
      path('M100 54L75 75L48 72L56 95L35 114L58 119L55 138L84 136L100 160L118 137L145 138L142 119L165 114L144 95L152 72L125 75Z', 'gold', 4);
      pair(() => {
        path('M100 66L77 82L58 78L68 105L82 132L100 142', 'steel', 3);
        path('M71 92L94 101Q81 111 71 92Z', ink, 2);
        line('M65 88L75 86L87 91', light, 3);
      });
      path('M100 69L113 90L100 108L87 90Z', 'gold', 2.6);
      path('M87 105L100 116L113 105Z', ink, 2);
      bead(100, 132, 19, 'flameR', 3);
      glint(93, 124, .9);
      pair(() => {
        path('M31 139Q49 100 72 121Q57 119 61 135Q78 158 100 141L100 174Q68 164 55 149Z', 'blue', 3);
        line('M40 136Q45 125 57 123Q49 144 84 152M73 156L100 167', ice, 4);
      });
      jewel(100, 155, .72, 'mint');
    }, () => pair(() => {
      path('M91 48L33 3L35 28L19 23L45 67L72 56Z', 'gold', 4);
      line('M36 20L68 49L38 37L48 58', light, 3);
    }));
}

drawTrophies('cape', {
  orchid_mirage, pepper_viper, ashen_huntsman, moonlit_siren, hungry_typhoon,
  ink_emperor, eclipse_hydra, last_astrologer, seven_suns, dragon_of_first_light,
  cinnabar_kiln, crown_of_currents, banyan_wraith, equinox_merlion,
});
