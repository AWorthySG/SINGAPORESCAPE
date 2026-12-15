// Residential courtyards. All details are painted once at twice world resolution.
// Source photos and the features adapted for this scale are in docs/estate-photo-references.md.
import { scene } from './cityViews.js';

const ink = '#343249', sun = '#fff0c1';
function flats(accent, shade, number, high) {
  return { draw: scene(({ shape, rect, gradient, line, spray, ctx, oval }) => {
    const top = high ? 12 : 21;
    // Open void deck and recessed, shaded east wall.
    shape('M8 76L96 75L116 70L117 78L93 85H11Z', '#cbb79b', '#635863');
    rect(9, top, 88, 64 - top + 13, '#5d5366', ink, 2);
    shape(`M97 ${top}L113 ${top - 6}V71L97 77Z`, shade);
    for (let x = 12; x < 97; x += 13) {
      rect(x, 63, 4, 14, '#ffe9b5', ink);
      rect(x + 3, 66, 1.7, 10, '#ae7c6b');
    }
    rect(9, top, 88, 46 + (21 - top), gradient(top, 67, '#fff6dc', '#e6be96'), ink, 1.6);
    shape(`M7 ${top}L24 ${top - 7}H115L98 ${top}Z`, high ? '#d7ded3' : '#c66348');
    rect(7, top, 91, 3, accent, ink);
    if (!high) for (let x = 24; x < 110; x += 5) line(`M${x} 15l-11 5`, '#f29958', 1);
    for (let x of [9, 36, 66, 93]) rect(x, top + 3, 4, 63 - top, accent);
    for (let r = 0; r < (high ? 6 : 5); r++) {
      const y = top + 4 + r * 8.5;
      for (const x of [15, 25, 42, 72, 82, 101]) {
        const a = y - (x > 98 ? 3 : 0);
        rect(x, a, 8, 5.1, (x + r) % 5 ? '#42647b' : '#ffd670', '#4d4654', .85);
        rect(x + .5, a + .5, 6.8, 1.3, '#bde0dd');
        rect(x + 3.2, a + .2, 1, 5, '#eed6b4');
        rect(x - 1, a + 5.1, 10, 1, '#fff5cd');
      }
      if (r % 2 === 0) {
        const x = r === 2 ? 73 : 16;
        line(`M${x} ${y + 3}l14 3`, ink, 1.1);
        rect(x + 1, y + 4, 4, 5, '#ff766e', '#684353', .6);
        rect(x + 7, y + 5, 5, 4.5, '#74d5cd', '#38525c', .6);
      }
    }
    // Lift core, rooftop water tank, number panel and sheltered entry.
    const cap = top - 6;
    rect(52, cap, 15, 75 - cap, accent, ink, 1.6);
    rect(63, cap, 4, 74 - cap, shade);
    rect(51, cap - 2, 17, 3, '#efdcbb', ink);
    rect(77, top - 10, 9, 6, '#e6c996', ink);
    oval(81.5, top - 10, 4.5, 1.3, '#fff1c2', ink, .85);
    rect(53, cap + 4, 12, 9, '#ffecb6', ink, .7);
    ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.font = 'bold 7px Nunito,"Trebuchet MS",sans-serif';
    ctx.fillText(number, 59, cap + 11, 11);
    for (let y = cap + 16; y < 60; y += 8.5) rect(55, y, 6.5, 3, '#3f546b', '#ffda94', .8);
    rect(54, 66, 10, 10, '#394053', ink);
    rect(58, 66, 1.5, 10, '#b6cec7');
    shape('M49 65H69L73 69H45Z', '#4b9797');
    rect(45, 69, 28, 2.5, '#a2e5d9', ink);
    line('M48 72V79M70 72V79', ink, 2);
    shape('M53 78H65L70 87H48Z', '#ead5ae', '#977668', .9);
    for (const x of [13, 26, 86, 102, 111]) spray(x, 76 + x % 5, .75, x === 26 || x === 102 ? '#fc7181' : null);
  }) };
}

function terraces(glass) {
  return { draw: scene(({ shape, rect, gradient, line, spray }) => {
    const band = glass ? '#b9e8e7' : '#fff6db';
    const tower = (x, y, w, floors) => {
      const bottom = y + 9 * floors;
      rect(x, y, w, bottom - y, gradient(y, bottom, '#4e9ead', '#253656'), ink, 1.8);
      rect(x + w - 9, y, 9, bottom - y, '#374266');
      for (let dx = 4; dx < w; dx += 6) rect(x + dx, y, 1.4, bottom - y, '#20364f');
      for (let i = 0; i < floors; i++) {
        const row = y + i * 9;
        if (i % 2) rect(x + 9, row + 2, 4, 4, '#ffd889');
        line(`M${x + 1} ${row + 4}h${w - 3}`, '#a3d6dc', .75);
        shape(`M${x - 2} ${row}q1 -2 5 -2h${w - 5}l5 2 -8 2h${5 - w}Z`, band, ink, 1.1);
        if ((i + x) % 3 === 0) spray(x + w - 9, row - 1, .39);
      }
      rect(x, bottom - 1, w, 3, band, ink, 1);
    };
    if (glass) {
      tower(64, 8, 40, 7);
      tower(17, 19, 38, 6);
      tower(41, 41, 36, 4);
      for (const [x, y] of [[17,19],[64,8],[41,41]]) {
        rect(x + 1, y - 6, 24, 5, '#425f70', ink);
        rect(x + 2, y - 5, 21, 1, '#8ababe');
        shape(`M${x + 2} ${y + 3}h10l-10 21Z`, '#c0fcfa50', null);
      }
    } else {
      tower(8, 22, 35, 6);
      tower(77, 31, 36, 5);
      tower(35, 12, 47, 7);
      tower(56, 49, 40, 3);
      for (const [x, y] of [[16,19],[26,19],[46,9],[57,9],[89,28]]) spray(x, y, .48);
    }
    shape('M12 73Q60 80 108 72L115 79Q65 88 9 80Z', '#e5c296', ink, 1);
    rect(53, 68, 14, 10, '#393751', ink); rect(59, 69, 2, 9, '#90b5c2');
    rect(50, 65, 20, 4, '#ffbf68', ink);
    for (const x of [11, 22, 40, 82, 98, 110]) spray(x, 76 + x % 5, .78, x % 4 === 2 ? '#ea6ea0' : null);
  }) };
}

const villa = { draw: scene(({ rect, shape, gradient, line, oval, spray }) => {
  const wing = (x, y, w) => {
    rect(x, y, w, 44, gradient(y, y + 46, '#fff4c7', '#d69870'), ink, 1.6);
    shape(`M${x - 3} ${y}l10 -10h${w - 14}l10 10Z`, '#c86849');
    line(`M${x + 6} ${y - 9}h${w - 12}`, '#ffb36a', 2);
    for (let r = 0; r < 3; r++) for (let i = x + 5; i < x + w - 8; i += 11) {
      const a = y + 4 + r * 12;
      rect(i, a, 7, 8, '#3c6075', ink);
      rect(i + 3, a, 1, 8, sun);
      rect(i - 2, a + 6, 11, 3, '#fdf1d2', '#a97a68', .75);
    }
  };
  wing(31, 17, 61); wing(8, 27, 33); wing(82, 26, 33);
  oval(61, 72, 42, 12, '#f8d59c', ink);
  oval(61, 72, 34, 9, gradient(64, 80, '#287db6', '#79e3cf'), '#336987');
  line('M39 72h10m6 -4h8m3 7h15m-25 2h5', '#dcfff6', 1.7);
  for (const x of [19, 99]) {
    shape(`M${x} 72q6 -10 3 -23h3q4 14 -1 24Z`, '#ae6a42');
    for (let s of [-1, 1]) shape(`M${x + 4} 49q${s * 12} -11 ${s * 16} 3q${-s * 7} -4 ${-s * 14} 1Z`, '#82b742', '#234f4a', 1.2);
    spray(x, 77, .8, '#f17298'); spray(x + 8, 80, .5);
  }
}) };

export const HOUSING = {
  coral: flats('#e16b55', '#a45450', '305', true),
  mint: flats('#64b296', '#417c82', '128', false),
  sky: flats('#70a9da', '#57749a', '672', true),
  gold: flats('#efaa49', '#b26749', '85', false),
  waterfront: terraces(false), glass: terraces(true), villa,
};
