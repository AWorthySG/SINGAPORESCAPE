// Painted in the same 124 × 90 space as the district streets. Each drawing
// gets a single cached canvas even where a view recurs along the line.
import { scene } from './cityViews.js';
import { ESTATE_VIEWS } from './estateViews.js';
import { HOUSING } from './housing.js';
import { RAIL_LANDMARKS } from './rail/landmarks.js';
import { trainView } from './rail/trains.js';
import { parkLane, taxiBay, freight } from './rail/streetscape.js';

const ink = '#343044', jade = '#225352', sun = '#ffefb5', gold = '#ffc849';
const view = paint => ({ draw: scene(paint) });

// The birdsinging field behind the Kebun Baru blocks. The cages hang at
// different heights from the small curved arms atop the poles.
const birds = view(({ ctx, gradient, shape, rect, oval, line, spray }) => {
  oval(62, 71, 57, 14, gradient(58, 84, '#81ae4b', '#d5d84b'), jade, 1.6);
  for (const x of [12, 31, 45, 66, 85, 103]) spray(x, 59, .74, x === 31 ? '#fb78a0' : null);
  for (const [x, y, scale, plumage] of [[32, 34, .68, '#35b2c6'], [92, 25, .84, '#ffcc4d'], [57, 14, 1.1, '#f68449']]) {
    const base = (x === 57 ? 79 : 71) - y;
    ctx.save();
    ctx.translate(x, y);
    oval(-17, base, 9, 2, '#42664a');
    const arm = `M-17 ${base}V-4Q-17 -11 -11 -11H-4Q0 -11 0 -6V-1`;
    line(arm, ink, 4);
    line(arm, '#cee2d7', 1.4);
    rect(-20, base - 6, 6, 6, gold, ink);
    ctx.scale(scale, scale);
    oval(0, 0, 3, 3, null, '#9b502c', 1.7);
    shape('M-14 37V16C-14 -2 14 -2 14 16V37Z', gradient(3, 38, '#ffeba6', '#f7b55d'), ink, 2);
    line('M-13 14H13M-13 33H13M-8 6Q-11 14 -10 37M8 6Q11 14 10 37', '#b46738', 1.5);
    line('M-13 28H13', '#6c3833', 2.5);
    shape('M-11 15L-6 12L-6 17Z', '#f47832');
    shape('M-7 15C-7 8 2 9 3 16L10 27L2 24Q-7 27 -7 15Z', ink);
    shape('M-6 17Q-4 20 2 17L5 23Q-4 27 -6 17Z', plumage, null);
    line('M0 16L5 21', '#93c0d8', 1.8);
    oval(-4, 14, 1.1, 1.1, sun);
    rect(-15, 35, 30, 5, '#bb5835', ink, 1.6);
    line('M-13 36H13M-4 4H4', gold, 2.7);
    ctx.restore();
  }
  for (const [x, y] of [[10, 16], [66, 9], [113, 26]]) {
    line(`M${x} ${y}v-8l4 2`, ink, 2);
    oval(x - 2, y, 3, 2, ink, null, 0, -.4);
  }
  spray(14, 77, .87, '#ffaf42');
  spray(104, 75, 1.08, '#ff7190');
});

// Giant tomatoes on a stepped ceramic plinth in the town centre.
const tomatoes = view(({ ctx, gradient, shape, oval, line, spray }) => {
  for (const x of [17, 37, 83, 104]) spray(x, 48, 1.05, '#ff81a6');
  shape('M5 56L36 42H98L119 59V72L84 84H29L5 73Z', '#568394', ink, 2);
  shape('M5 56L36 42H98L119 59L84 71H29Z', '#ffdc92');
  line('M7 60L29 74H84L117 63', sun, 2);
  line('M11 66L28 78M88 78L116 68', '#95ddcf', 3.5);
  for (const [x, y, scale] of [[56, 34, 1], [87, 49, .65], [29, 47, .49]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    oval(0, 25, 28, 6, '#9c5c49');
    shape('M0 -20C38 -31 39 19 9 25Q0 28 -8 25C-40 23 -37 -32 0 -20Z',
      gradient(-19, 25, '#ff8153', '#ce2140'), ink, 2.5);
    line('M-15 -13Q-25 -8 -23 1', '#ffdb9f', 4);
    oval(-21, 7, 1.5, 2, '#ffbf90');
    line('M24 4Q18 20 4 21', '#aa253b', 2.8);
    shape('M-1 -23Q-4 -29 1 -32L5 -31L3 -22Q10 -28 21 -23L8 -19Q18 -18 18 -11L3 -16L-4 -8L-5 -16L-20 -15L-9 -21L-15 -26Z', '#56a343', jade, 1.7);
    line('M-9 -22L-2 -20L1 -28M3 -20L12 -23', '#c8e95b', 2);
    ctx.restore();
  }
  line('M37 81L41 73L45 81M39 78H43M50 81V73L55 79L60 73V81M67 81V73M74 73L67 77L74 81', sun, 2.2);
  spray(15, 77, .88, '#ffcc55');
  spray(104, 80, .96, '#ff6e86');
});

const slides = view(({ shape, oval, line, spray, gradient }) => {
  spray(106, 49, 1.08);
  spray(15, 54, .85);
  oval(62, 68, 58, 16, '#5fabb9', ink, 2);
  oval(62, 64, 58, 16, '#ffda92', ink, 1.5);
  oval(60, 63, 46, 9, '#d99a68');
  for (const x of [37, 82]) {
    line(`M${x} 37V62`, ink, 7);
    line(`M${x} 37V62`, '#e35a4b', 4);
  }
  line('M96 36L111 59M89 43L99 62M94 52L104 48M96 57L107 53', ink, 3);
  shape('M14 9L108 17C98 75 20 73 14 9Z', '#3fa66a', ink, 2.7);
  shape('M22 12L100 18C90 64 31 60 22 12Z', '#ff605f', '#ffeaa7', 3.2);
  for (const [x,y] of [[34,21],[46,31],[53,21],[72,25],[82,35],[90,24],[63,39]]) oval(x,y,1.8,3,ink,null,0,.4);
  shape('M42 43V35Q52 17 61 35V47Z', '#46657e');
  shape('M43 41H60L42 69Q36 77 13 71L9 63Q28 64 32 58Z', gradient(44, 73, '#79b2d2', '#dbfaf3'), ink, 2);
  line('M43 41L29 60Q25 64 11 63M60 42L42 68Q36 76 15 71', '#e95a38', 3.8);
  line('M48 47L37 61Q34 66 28 67', '#f3ffff', 2);
  spray(104, 74, .92, '#e96383');
});

// The seven-storey pagoda on the hill at Chinese Garden.
const pagoda = view(({ gradient, shape, oval, line, rect, spray }) => {
  oval(62, 74, 58, 12, gradient(60, 87, '#32819c', '#72d8ce'), ink, 1.4);
  line('M12 76h12m3 5h12m4 -7h8m13 6h20m3 -6h10', sun, 1.5);
  for (const x of [18, 40, 68, 98]) spray(x, 62, 1.15);
  line('M62 2V15', ink, 2);
  oval(62, 4, 2.4, 2.4, gold, ink);
  for (let i = 0; i < 7; i++) {
    const y = 9 + 9 * i, w = 10 + i * 1.6;
    rect(62 - w, y + 2, w * 2, 10, '#fff0c6', ink, 1.4);
    rect(65, y + 2, w - 3, 10, '#dea778');
    for (const x of [62, 66 - w, 58 + w]) rect(x - 1.4, y + 6, 2.8, 5, '#703635');
    shape(`M${55-w} ${y}Q51 ${y+2} 62 ${y-3}Q73 ${y+2} ${69+w} ${y}L${61+w} ${y+5}H${63-w}Z`, '#537580', ink, 1.3);
    line(`M${61-w} ${y+3}h${w*2+2}`, gold, 1.1);
  }
  rect(39, 73, 46, 3, sun, ink);
  spray(16, 73, .93, '#ff708b');
  spray(104, 76, .87, '#faab52');
});

// Green and red gondolas climb the hillside above HarbourFront.
const gondolas = view(({ ctx, gradient, oval, line, shape, rect, spray }) => {
  shape('M3 74Q9 51 32 49Q55 46 70 64Q79 60 85 50Q100 21 119 62L108 81H12Z', '#548c54', jade, 2);
  oval(62, 76, 54, 10, '#55bebc', jade);
  line('M29 78H44M64 73H80M74 80H95', '#c5fff0', 1.8);
  line('M3 35L120 5M3 42L120 12', ink, 2.2);
  for (const [x, y, scale, fill] of [[88, 14, .79, '#3dc08a'], [35, 27, 1, '#ff624c']]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    line('M-5 2L6 -1M0 1L-3 11L2 17', ink, 4);
    shape('M-22 25L-16 16H15L22 24V37L15 43H-16L-22 35Z', fill, ink, 2);
    rect(-18, 21, 36, 13, gradient(21, 34, '#254265', '#5e96ba'), ink, 1.8);
    line('M-15 18H9M-10 23L-15 29M7 23L2 29M-13 38H5', sun, 1.7);
    line('M-6 21V34M10 21V34', ink, 2);
    ctx.restore();
  }
  spray(14, 77, .87);
  spray(104, 76, 1.18, '#ff6490');
});

const waterfall = view(({ gradient, shape, line, oval, spray }) => {
  shape('M4 64Q4 5 61 4Q119 4 120 64L92 78H31Z', gradient(4, 65, '#b9fff6', '#4475a0'), ink, 2.2);
  for (const x of [4,25,44,80,99,120]) line(`M62 6Q${x} 18 ${x} 64`, '#ffe4c7', 1.9);
  line('M17 24Q62 40 107 24M9 41Q62 59 115 41', sun, 2);
  for (const x of [18,36,51,74,89,104]) {
    spray(x, 47, 1.05);
    spray(x, 63, 1.24);
  }
  oval(62, 69, 52, 15, '#286c79', ink, 2);
  oval(62, 71, 39, 9, '#66e0de', '#defef4', 1.6);
  oval(62, 15, 27, 8, '#498696', ink, 2);
  shape('M38 15Q53 27 50 69H74Q71 27 86 15Q62 7 38 15Z', gradient(11, 69, '#54c5d1', '#c7ffef'), '#d5ffff', 1.3);
  line('M44 15Q55 29 54 59M51 14Q61 26 60 68M79 15Q67 29 68 58', '#fcffe3', 2);
  for (const [x,y] of [[41,69],[50,67],[57,71],[64,68],[73,66],[81,70]]) oval(x,y,7,4,'#eaffff');
  spray(15, 74, .98, '#f993c3');
  spray(108, 72, 1, '#ffac49');
});

const garlands = view(({ oval, line, shape, rect, spray }) => {
  shape('M4 71L20 61H107L120 74L85 84H28Z', '#dd965d');
  for (const x of [21, 102]) {
    rect(x - 3, 14, 7, 57, '#b4595b', ink, 2);
    rect(x - 6, 63, 13, 9, sun, ink);
  }
  shape('M7 22L16 10H106L117 22L96 24H25Z', '#277775', ink, 2);
  line('M12 19H112', gold, 2);
  for (let i = 0; i < 3; i++) {
    const left = 20 + i * 27;
    for (let j = 0; j <= 12; j++) {
      const x = left + j * 2.3, y = 23 + (i === 1 ? 16 : 28) * Math.sin(j * Math.PI / 12);
      oval(x, y, 3.4, 3, [gold,'#f44b75',sun,'#ec733f'][j % 4], '#9c4741', .7);
    }
  }
  for (let x = 15; x <= 109; x += 15) spray(x, 15, .85, x % 2 ? '#f76aa2' : '#ef8a47');
  for (const x of [13, 36, 84, 109]) {
    shape(`M${x-9} 61h18l-3 16h-12Z`, '#d57345');
    spray(x, 62, .92, x < 63 ? '#eb6096' : '#ed9041');
  }
});

const fruit = view(({ rect, line, shape, oval, spray }) => {
  shape('M12 17L28 6H89L111 27V72L24 79L12 66Z', '#926048', ink, 2);
  rect(25, 21, 76, 56, '#593148', ink);
  for (let i = 0; i < 9; i++) {
    const x = 12 + i * 10;
    shape(`M${x} 16h10l8 14v4q-5 9 -10 0v-4Z`, i % 2 ? '#eb5155' : sun, ink, 1.3);
  }
  line('M15 13L28 8H89', gold, 2.4);
  for (const x of [25, 99]) rect(x, 36, 4, 36, '#e9a461', ink);
  for (let k = 0; k < 3; k++) {
    const x = 20 + k * 29;
    rect(x, 54, 28, 22, '#ce703a', ink, 1.6);
    line(`M${x+2} 65h24m-24 7h24`, sun, 2.6);
    for (const [a,b] of [[14,46],[9,50],[21,50],[4,56],[15,55],[24,56]]) {
      oval(x+a,b,5,5,['#9abb46','#ffb62e','#ff606d'][k],ink,1.2);
      oval(x+a-1,b-2,1.8,1.3,sun);
    }
  }
  spray(11, 77, .73);
  spray(111, 74, .76, '#f96689');
});

const crane = view(({ rect, line, shape, oval, spray }) => {
  oval(62, 73, 59, 12, '#6ecbce', jade, 1.6);
  shape('M6 53L86 50L116 46L106 70L24 76Z', '#375477', ink, 2.4);
  line('M23 71L104 65', '#fa6958', 5);
  for (const [x, y, shade] of [[24,40,'#6fb448'], [51,40,'#f69139'], [36,26,'#54c3d6'], [88,26,'#fb6052']]) {
    rect(x, y, 26, 14, shade, ink, 1.7);
    for (let i = 3; i < 25; i += 4) rect(x+i, y+2, 1.3, 10, '#58373e77');
  }
  line('M12 56L23 8H105M24 14L75 9L97 8V26M104 9V26M23 10L36 47', ink, 4);
  line('M12 56L23 8H105M22 10L36 47', gold, 2.4);
  rect(10, 14, 18, 14, '#de6f37', ink);
  rect(12, 16, 13, 7, '#a6f7f4', ink);
  rect(77, 39, 10, 15, sun, ink);
  line('M80 43H83M80 48H83', ink, 2.4);
  spray(14, 76, .96);
  spray(107, 75, .82);
});

const kayaks = view(({ ctx, oval, line, shape, spray, gradient }) => {
  oval(62, 62, 59, 23, gradient(40, 84, '#2782ae', '#69d6cc'), jade, 2);
  for (const x of [16,35,66,86,106]) {
    line(`M${x} 38l-6 -23m6 21l2 -26m-1 29l6 -18`, '#276c46', 3);
    spray(x, 40, .93, x === 66 ? '#ec7090' : null);
  }
  for (const [x,y,tilt,colour] of [[52,47,-.15,gold],[70,65,.15,'#fe7046']]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    shape('M-40 0Q-9 -18 39 0Q5 21 -40 0Z', colour, ink, 1.7);
    oval(0, 0, 10, 5, '#295769', ink, 1.3);
    line('M-25 0H-15M15 0H26', sun, 2);
    line('M-16 9L16 -9', ink, 2);
    for (const sign of [-1,1]) oval(sign*16, -sign*9, 6, 2.5, '#c7e6da', ink, 1.2, -.5);
    ctx.restore();
  }
  line('M13 58h10m-2 9h9m18 11h8m37 -26h14', '#efffdd', 2);
  spray(12, 67, .82);
  spray(107, 78, .8, '#fbb546');
});

// Blue shutters and an open five-foot way. Painted ventilation tiles
// repeat under the second-floor sills.
const shophouses = view(({ shape, line, rect, oval, spray }) => {
  shape('M5 65L102 59L120 74L99 83H22L5 78Z', '#d59c75');
  for (const [x, y, wall, trim] of [[8,10,'#ffaa93','#af454a'],[43,4,'#ffda8f','#ce743c'],[78,13,'#69cfc0','#356883']]) {
    rect(x, y, 35, 74 - y, wall, ink, 1.7);
    rect(x - 1, y, 37, 5, trim, ink);
    rect(x + 3, 49, 29, 25, '#503a48', ink);
    rect(x + 7, 53, 21, 18, '#267579', ink);
    line(`M${x+17} 53v19M${x+8} 63h19`, sun, 1.3);
    for (const u of [x + 5, x + 20]) {
      shape(`M${u} 35V${y+13}q5 -8 10 0V35Z`, '#2f526e', sun, 1.8);
      for (let k = 33; k > y + 12; k -= 4) rect(u+1, k, 8, 1.2, '#6dd1c2');
    }
    rect(x + 1, 38, 33, 6, trim, ink);
    for (let i = 5; i < 35; i += 8) oval(x + i, 41, 2, 2, sun);
    rect(x - 1, 45, 37, 4, wall, ink);
    rect(x - 1, 49, 5, 25, sun, ink);
  }
  line('M17 78H108', sun, 1.6);
  spray(14, 78, .9, '#e45d7d');
  spray(109, 74, .96, '#ec6085');
});

const clockTower = view(({ shape, gradient, rect, oval, line, spray }) => {
  for (const x of [8, 70]) {
    rect(x, 43, 45, 29, '#f7d495', ink, 1.7);
    shape(`M${x-3} 44l10 -11h34l7 11Z`, '#b64432');
    for (let i = 4; i < 41; i += 10) {
      rect(x + i, 50, 6, 16, '#346586', ink);
      line(`M${x+i} 55h6`, sun);
    }
  }
  rect(44, 23, 36, 51, gradient(23, 74, '#ffde91', '#e69f67'), ink, 2);
  for (const x of [47, 74]) rect(x, 26, 3, 47, '#fff4ce');
  shape('M38 22Q49 22 62 3Q75 22 86 22L80 27H44Z', '#ab473a', ink, 2);
  line('M44 24H79M52 21L61 9', '#ffad53', 1.8);
  rect(41, 49, 42, 4, sun, ink);
  oval(62, 37, 10, 10, '#fff1bc', ink, 2);
  line('M62 30V37L67 41', ink, 1.9);
  shape('M55 74V60Q62 50 69 60V74Z', '#4b4557');
  shape('M44 74H80L93 82H31Z', '#d58f61');
  line('M41 77H83M36 80H88', sun, 1.5);
  for (const x of [14,32,92,110]) spray(x,75,.88, x % 4 ? '#e66485' : null);
});

// The planted hill and curving ribs of a pedestrian bridge.
const ridge = view(({ shape, line, oval, spray }) => {
  oval(62, 72, 57, 13, '#8cc861', jade, 1.8);
  for (const [x,y] of [[15,38],[33,31],[79,40],[96,27],[107,44]]) {
    shape(`M${x-3} 73l2 -32h4l3 31Z`, '#b5794a');
    spray(x, y+4, 1.15);
    spray(x, y-8, .85, x === 96 ? '#f9b057' : null);
  }
  line('M33 68V45M91 66V40', ink, 6);
  line('M33 68V45M91 66V40', '#bba583', 3);
  shape('M4 53Q27 14 55 40T118 28V44Q83 76 55 49T4 66Z', '#cb793d', ink, 2);
  for (let i = 0; i < 19; i++) {
    const x = 6 + i * 6, y = 42 - 11 * Math.sin(i * .38 - .66);
    line(`M${x} ${y+3}l2 7`, '#ffcf76', 2);
  }
  line('M5 60Q27 22 55 46T118 35', sun, 2);
  for (const x of [15,40,63,87,108]) spray(x, 74, .92, x === 40 ? '#da5589' : null);
});

const workshop = view(({ shape, rect, oval, line, spray }) => {
  shape('M8 70V35L35 15V30L61 12V28L90 8V70Z', '#e7a86e', ink, 2);
  line('M8 35L35 15V30L61 12V28L90 8', '#9f5350', 4);
  for (const x of [13, 40, 67]) {
    rect(x, 36, 20, 30, '#486f86', ink);
    for (let y = 43; y < 62; y += 5) rect(x, y, 20, 2, '#8ba1ac');
    rect(x-1, 34, 22, 4, sun, ink);
  }
  shape('M5 70L90 63L119 71L99 85H20Z', '#a88d79');
  line('M40 75H20M103 81H80', sun, 2);
  rect(48, 40, 43, 31, '#6796ab', ink, 2);
  for (let x = 51; x < 90; x += 5) rect(x, 43, 2, 23, '#a3d2ce');
  shape('M91 71V46H108L117 60V71Z', '#f6913c', ink, 2);
  shape('M95 50H107L112 60H95Z', '#346383');
  line('M95 50L102 50L97 56M49 68H116', sun, 1.7);
  for (const x of [60,103]) {
    oval(x,71,6,7,ink);
    oval(x,71,3,3,'#c7dcd8');
  }
  spray(12, 76, .83);
});

// A glass shopping arcade under a ribbon of illuminated diamond panels.
// Two rain trees cast a patch of shade across the shop windows.
const orchard = view(({ shape, line, rect, spray, gradient, oval }) => {
  shape('M3 73L86 56L120 69L95 84H26Z', '#c9866c', ink, 1.9);
  line('M13 74L32 81H91L109 73M50 68L59 82M81 68L72 82', sun, 2);
  shape('M16 69V27Q51 -4 107 9V66L91 73H31Z', gradient(9, 72, '#6ccddd', '#363e64'), ink, 2.5);
  for (let x = 23; x < 104; x += 11) {
    const y = 12 + (x - 72) ** 2 / 190;
    line(`M${x} ${y}l-4 27`, '#cdf2ef', 1.6);
  }
  const ribbon = 'M10 21Q31 44 77 23Q102 11 113 21L107 48Q65 30 18 57Z';
  shape(ribbon, gradient(22, 53, '#ffe577', '#ed6358'), ink, 2.5);
  for (let i = 0; i < 7; i++) {
    const x = 24 + i * 13, y = 36 + 5 * Math.cos(i * .75);
    shape(`M${x} ${y-8}l6 6 -6 9 -6 -6Z`, i % 2 ? '#ff9483' : '#b74d74', '#fff6ce', 1.4);
  }
  for (let x = 25; x < 99; x += 15) {
    rect(x, 54, 13, 16, x === 55 ? '#355676' : '#ffd975', ink, 1.6);
    line(`M${x+3} 57v10m6 -10v10`, '#fff3b4', 1.4);
  }
  line('M45 53H79', '#f96b64', 5);
  for (const x of [14, 108]) {
    oval(x, 76, 10, 3, '#776657');
    shape(`M${x-3} 75l2 -19 -7 -11 10 7 7 -8 -6 13 2 18Z`, '#945444');
    spray(x, 48, 1.08);
    spray(x, 40, .78);
    spray(x, 76, .7, '#ff6c90');
  }
});

// From the green at Dhoby Ghaut, the curved slats of the open-air
// amphitheatre fold out like leaves on either side of the stage.
const green = view(({ shape, line, oval, spray, gradient }) => {
  oval(62, 67, 59, 18, '#a7cd5b', jade, 2);
  for (const x of [16, 38, 58, 84, 105]) spray(x, 47, 1.13);
  oval(61, 64, 50, 12, '#dab472', ink, 1.8);
  oval(61, 59, 47, 11, '#ffdc91', ink, 1.4);
  line('M52 66H73M51 70H74M49 74H76', '#a85a41', 1.6);
  shape('M20 57Q9 39 18 10Q37 3 63 33Q84 6 107 12Q112 44 102 61Q60 45 20 57Z',
    gradient(8, 59, '#ffc46d', '#b04f3b'), ink, 2.2);
  for (let i = 0; i < 6; i++) {
    const x = 20 + i * 7;
    line(`M${x} ${12 + i*i*.7}q-5 19 4 ${43 - i*i*.9}M${124-x} ${14 + i*i*.7}q5 19 -4 ${43 - i*i*.9}`, '#ffe9aa', 2);
  }
  shape('M43 56Q63 19 83 56Z', '#475569', ink, 1.5);
  line('M17 10Q34 5 63 32Q87 6 107 12', sun, 2.5);
  line('M56 55V42L68 39V53', ink, 4);
  line('M56 55V42L68 39V53', gold, 2);
  for (const x of [53,65]) oval(x, x === 53 ? 56 : 54, 4.2, 3.2, gold, ink, 1.4, -.3);
  spray(16, 74, .94, '#ef6596');
  spray(105, 72, .91, '#ffd36c');
});

// The west's shopping towers are linked by a glazed elevated walkway.
const west = view(({ shape, line, rect, gradient, spray }) => {
  shape('M4 70L27 61H97L120 73L97 84H22Z', '#e3b080');
  for (const [x,y,w] of [[12,17,32],[68,5,37],[84,30,30]]) {
    rect(x, y, w, 74-y, gradient(y,74,'#8adedc','#37517e'), ink, 2);
    rect(x+w-8, y, 7, 73-y, '#394d72');
    for (let a = y+4; a < 66; a += 6) line(`M${x+2} ${a}h${w-11}`, '#bbf4ed', 1.4);
    line(`M${x+5} ${y+3}v${70-y}M${x+w-6} ${y+3}v${70-y}`, '#ffc65e', 2.4);
    rect(x-2, y, w+4, 3, '#fff4c7', ink);
  }
  for (const x of [39, 74]) rect(x, 46, 5, 29, '#fff2c0', ink);
  shape('M25 40L94 33V47L25 55Z', '#355170', ink, 2);
  for (let i = 0; i < 8; i++) {
    rect(28+i*8, 42-i*.84, 6, 8, '#62dbc8');
    line(`M${29+i*8} ${48-i*.84}l4 -5`, '#e0faff', 1.3);
  }
  line('M24 40L96 33M26 54L95 46', '#ffb458', 2.1);
  for (const x of [14,31,83,108]) spray(x, 76, .98, x === 83 ? '#ff6783' : null);
});

// Canvas awnings over bright rolls of cloth and hanging paper lanterns.
const bazaar = view(({ shape, line, oval, rect, spray, gradient }) => {
  shape('M7 74L80 53L118 66L86 84H28Z', '#e9a460');
  rect(15, 23, 93, 48, '#6e3953', ink, 2);
  for (let i = 0; i < 9; i++) {
    const x = 19+i*10, y = 37 + (i % 4) * 3;
    const colour = ['#ffbd45','#f65076','#54d2cc','#b894df'][i % 4];
    rect(x, y, 9, 72-y, colour, ink, 1.4);
    oval(x+4.5,y,4.5,2.3,sun,ink);
    line(`M${x+2} ${y+5}v${63-y}m2 -2h3m-3 -4h3`, sun, 1.6);
  }
  shape('M5 32L24 16H101L119 32Z', gradient(16, 32, '#f77474', '#bc3754'), ink, 2);
  for (let i = 0; i < 5; i++) {
    shape(`M${26+i*16} 17h8L${24+i*22} 32h-12Z`, sun, ink, 1.1);
  }
  line('M8 5Q60 21 115 5', ink, 1.8);
  for (const [x,y] of [[16,12],[39,16],[62,17],[85,16],[108,12]]) {
    oval(x,y,7,8,'#ef454c',ink,1.8);
    line(`M${x-2} ${y-5}q-4 5 0 11M${x} ${y+7}v4`, gold, 2);
  }
  spray(14, 76, .91);
  spray(107, 74, .88, '#f59d68');
});

const special = {
  orchard, dhoby_ghaut: green, jurong_east: west, bugis: bazaar,
  mayflower: birds, ang_mo_kio: tomatoes, toa_payoh: ESTATE_VIEWS.playground,
  tampines: slides, chinese_garden: pagoda, harbourfront: gondolas,
  changi_airport: waterfall, little_india: garlands, khatib: kayaks,
  telok_blangah: parkLane, labrador_park: ridge, tan_kah_kee: ESTATE_VIEWS.walkway, bras_basah: clockTower, pasir_panjang: freight,
  jalan_besar: shophouses, aljunied: fruit, yishun: fruit,
  bedok_reservoir: kayaks, kaki_bukit: workshop, ubi: workshop,
};

// Local context on either side of the station and behind it. Keep container
// trailers in the industrial belt and commercial blocks out of parkland.
const { coral, mint, sky, gold: amber, villa, glass, waterfront } = HOUSING;
const { busStop, walkway, court } = ESTATE_VIEWS;
const surroundings = {
  estate: [coral, sky, walkway, court, mint],
  condo: [villa, glass, parkLane, busStop],
  towers: [glass, west, taxiBay, walkway],
  mall: [glass, amber, busStop, walkway, taxiBay],
  shops: [shophouses, mint, fruit, busStop],
  market: [fruit, coral, shophouses, busStop, mint],
  civic: [parkLane, glass, walkway, busStop],
  campus: [walkway, glass, parkLane, busStop],
  heritage: [shophouses, parkLane, walkway, busStop],
  park: [parkLane, walkway, busStop],
  water: [parkLane, waterfront, walkway],
  works: [workshop, freight, busStop, walkway],
  port: [crane, freight, workshop, busStop],
  sport: [court, parkLane, walkway, busStop],
  airport: [taxiBay, glass, walkway, busStop],
};

export function stationViews(station) {
  const focal = RAIL_LANDMARKS[station.id];
  const neighbours = surroundings[focal.street];
  const opposite = special[station.id] || neighbours[0];
  const rear = station.platform === 'elevated' ? trainView(station) : neighbours[1];
  return [...new Set([focal, opposite, rear, ...neighbours.slice(2), ...neighbours])];
}
