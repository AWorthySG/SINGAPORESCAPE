// Residential courtyards. All details are painted once at twice world resolution.
// Source photos and the features adapted for this scale are in docs/estate-photo-references.md.
import { scene } from './cityViews.js';
import { estatePainting } from './estateAtlas.js';

const ink = '#343249', sun = '#fff0c1';
function flats(accent, shade, number, high) {
  return { draw: scene(({ shape, rect, gradient, line, spray, ctx, oval }) => {
    const top = high ? 12 : 21;
    // Open void deck and recessed, shaded east wall.
    shape('M8 76L96 75L116 70L117 78L93 85H11Z', gradient(74,85,'#975d54','#f4ca8e'), '#553844');
    line('M15 80H91L110 74M33 77L31 84M46 77L43 84M74 77L77 84M87 77L91 84', '#ae735c', .84);
    line('M12 84H92L114 77', sun, 1.18);
    rect(9, top, 88, 77 - top, gradient(66,77,'#2d2439','#73534c'), ink, 2);
    shape(`M97 ${top}L113 ${top - 6}V71L97 77Z`, shade);
    for (let x = 12; x < 97; x += 13) {
      shape(`M${x} 77l4 -1 4 4h-5Z`, '#3915306a', null);
      rect(x, 63, 4, 14, '#ffe9b5', ink);
      rect(x + 3, 66, 1.7, 10, '#ae7c6b');
    }
    rect(9, 67, 88, 2.3, '#2d182c9c');
    rect(9, top, 88, 67 - top, gradient(top, 67, '#fff3bd', '#efb273'), ink, 1.6);
    shape(`M7 ${top}L24 ${top - 7}H115L98 ${top}Z`, high ? '#e9dfce' : '#c55928');
    if (!high) {
      for (let x = 25; x < 115; x += 5) {
        line(`M${x} 14.5q-6 .5-14 6`, '#7e2625', 2.14);
        line(`M${x-.9} 14.3q-6 .4-14 5.4`, '#ffb54f', 1.35);
      }
    } else {
      line('M15 10L27 6H109M46 7l-8 4m45 -4 -8 4', '#fffacd', 1.3);
    }
    rect(7, top, 91, 3, accent, ink);
    line(`M8 ${top+.68}H96M100 ${top+.4}l11 -4`, '#fff7bb', 1.22);
    for (const x of [9, 36, 66, 93]) {
      rect(x, top + 3, 4, 63 - top, accent);
      rect(x+3.4, top + 3, 1.6, 63 - top, '#6c2c3354');
      line(`M${x+.64} ${top+4}V65`, '#fff4bacc', .85);
    }
    for (let r = 0; r < (high ? 6 : 5); r++) {
      const y = top + 4 + r * 8.5;
      const cyan = gradient(y, y+5, '#132b40', '#147b83');
      const warm = gradient(y, y+5, '#e48226', '#ffef68');
      for (const x of [15, 25, 42, 72, 82, 101]) {
        const a = y - (x > 98 ? 3 : 0);
        const lit = (x + 3 * r) % 7 === 1;
        rect(x, a, 8, 5.1, lit ? warm : cyan, '#472e39', .84);
        rect(x + .5, a + 1.3, 7, .76, lit ? '#fff7a8' : '#6cc9c5');
        rect(x + 3.5, a + .22, 1, 4.42, '#efd099');
        if ((r + x) % 3 === 0) line(`M${x+1} ${a+4}l2.3 -2.6`, '#e8ffdaab', .76);
        rect(x - 1, a + 5.83, 10.2, 1.42, '#63273a73');
        rect(x - 1, a + 5.1, 10, 1, '#fff9d3');
      }
      if (r % 2 === 0) {
        const x = r === 2 ? 73 : 16;
        const a = y + 2.5;
        line(`M${x} ${a}l17 3.4`, '#3f2333', 1.62);
        shape(`M${x+1} ${a+.1}l5 1 -.5 6 -2 -1 -2 .4Z`, '#f7523c', '#6d2733', .73);
        shape(`M${x+7} ${a+1.3}l5 1 -.3 6 -2.4 -1 -1.9 .4Z`, '#5497cc', '#233451', .73);
        shape(`M${x+13} ${a+2.42}l3 .8v4l-3 -.8Z`, '#97ddbb', '#324957', .61);
        line(`M${x+2} ${a+1}l.4 3M${x+8} ${a+2.1}l.3 3M${x+14} ${a+3.6}v1.5`, '#fff9c6', .78);
      }
    }
    // Lift core, rooftop water tank, number panel and sheltered entry.
    const cap = top - 6;
    rect(52, cap, 15, 75 - cap, accent, ink, 1.6);
    rect(63, cap, 4, 74 - cap, shade);
    line(`M53 ${cap+2}V64M66 ${cap+2}V64`, '#ffea9eb3', .92);
    rect(51, cap - 2, 17, 3, '#efdcbb', ink);
    rect(77, top - 10, 9, 6, '#e6c996', ink);
    oval(81.5, top - 10, 4.5, 1.3, '#fff1c2', ink, .85);
    line(`M78 ${top-9}v3M83 ${top-9}v3`, '#fff4c5', 1.18);
    rect(52.8, cap + 3.4, 13, 9.6, '#fff3c0', ink, .94);
    ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.font = 'bold 7px Nunito,"Trebuchet MS",sans-serif';
    ctx.fillText(number, 59.3, cap + 10.9, 11.6);
    for (let y = cap + 16; y < 60; y += 8.5) {
      rect(55, y, 6.5, 3, '#193e55', '#ffda94', .8);
      line(`M56 ${y+2.3}h4.5`, '#51b8b5', .7);
    }
    rect(54, 66, 10, 10, gradient(70,76,'#132137','#247b86'), ink);
    rect(58, 66, 1.2, 10, '#f1bd7d');
    shape('M49 64H69L74 69H44Z', gradient(64,69,'#13bcc3','#12475e'), ink, 1.7);
    line('M52 64l-2 5M57 64l-1 5M62 64l1 5M67 64l3 5', '#b9fff1', .85);
    rect(44, 69, 30, 2.5, '#ffce80', ink);
    line('M48 72V79M70 72V79', ink, 2.6);
    line('M47.6 72v6M69.6 72v6M55 73l1 -1M61 74l1 -1', sun, .88);
    shape('M53 77H65L71 87H47Z', gradient(77,87,'#c38655','#ffe5a1'), '#704141', 1.24);
    line('M52 80H66M50 84H68M59 81V83', '#fff2b3', 1.1);
    for (const x of [13, 26, 36, 86, 98, 110]) {
      oval(x+1.2, 80, 11, 2.3, '#421e3977');
      spray(x, 77 + x % 3, x === 36 || x === 86 ? .72 : .9, x === 26 || x === 98 ? '#ff446a' : null);
    }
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
    spray(x+4, 70, .94);
    spray(x, 77, .8, '#f17298'); spray(x + 8, 80, .5);
  }
}) };

export const HOUSING = {
  coral: flats('#e16b55', '#a45450', '305', true),
  mint: flats('#64b296', '#417c82', '128', false),
  sky: flats('#70a9da', '#57749a', '672', true),
  gold: estatePainting('gold', flats('#efaa49', '#b26749', '85', false).draw),
  waterfront: terraces(false), glass: terraces(true), villa,
};
