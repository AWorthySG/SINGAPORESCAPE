// Small streetscapes painted once into the scenery cache. Coordinates here
// run from the top left of a 124 × 90 drawing to its front paving stones.
// See docs/city-photo-references.md for the details behind each scene.
const ink = '#343044';
const jade = '#21494a';
const sun = '#ffe4a1';

export function scene(paint) {
  return (ctx) => {
    // Every street view (and the rail illustrations built on this) is drawn
    // with Path2D. Headless runs have no Path2D, so they leave the view blank.
    if (typeof Path2D === 'undefined') return;
    ctx.save();
    ctx.translate(-62, -91);
    ctx.lineJoin = ctx.lineCap = 'round';
    const gradient = (y, bottom, a, b) => {
      const g = ctx.createLinearGradient(0, y, 0, bottom);
      g.addColorStop(0, a);
      g.addColorStop(1, b);
      return g;
    };
    function finish(path, color, edge, width) {
      if (color) { ctx.fillStyle = color; ctx.fill(path); }
      if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = width; ctx.stroke(path); }
    }
    const shape = (d, color, edge = ink, width = 1.55) => finish(new Path2D(d), color, edge, width);
    const line = (d, color = ink, width = 1.2) => shape(d, null, color, width);
    const oval = (x, y, rx, ry, color, edge, width = 1.2, angle = 0) => {
      const p = new Path2D();
      p.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
      finish(p, color, edge, width);
    };
    const rect = (x, y, w, h, color, edge, width = 1) => {
      const p = new Path2D();
      p.rect(x, y, w, h);
      finish(p, color, edge, width);
    };

    // Overlapping sprays have a dark underside, two leaf tones and tips
    // catching light from the upper left.
    const spray = (x, y, s, bloom) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      shape('M-11 1Q-15 -9 -7 -9Q-5 -17 3 -12Q10 -15 10 -7Q17 -3 10 2Q-1 6 -11 1Z',
        gradient(-12, 3, '#82ae41', '#155a4e'), jade, 1.8);
      for (const [u, v, a] of [[-8,-5,.64],[-3,-9,-.75],[2,-7,.94],[7,-4,-.9],[-3,-3,.85],[4,0,.3]]) {
        oval(u, v, 3.8, 1.95, v < -4 ? '#b9d94e' : '#6aaa3b', null, 0, a);
        oval(u - 1, v - .9, 1.6, .75, v < -4 ? '#faed83' : '#abce46', null, 0, a);
      }
      if (bloom) for (const [u, v] of [[-6,-9],[1,-6],[7,-8]]) {
        oval(u, v, 2.9, 2.8, bloom, '#89394c', .9);
        oval(u - .5, v - .7, 1.15, 1, sun);
      }
      ctx.restore();
    };
    oval(62, 82, 58, 7.6, '#29304442');
    oval(62, 81, 51, 5.5, '#24233848');
    paint({ ctx, gradient, shape, line, oval, rect, spray });
    ctx.restore();
  };
}

// Haji Lane. A painted gable recedes along a five-foot way. The kingfisher
// and its flowering ginger are an original mural for the game.
const hajiLane = scene(({ ctx, gradient, shape, line, oval, rect, spray }) => {
  shape('M4 74L85 59L120 70L47 87L8 82Z', gradient(61, 87, '#a76b59', '#efb575'), '#664049');
  line('M7 77L44 83L115 68M43 83L22 72M72 76L56 68M94 72L78 64', sun);
  shape('M81 5L101 22V63L81 71Z', '#a84352');
  shape('M81 5L101 22L101 27L81 12Z', '#514051');
  for (const x of [85,93]) {
    rect(x, 30, 5, 21, '#352c4f', '#f59f65', 1.4);
    for (let y = 32; y < 50; y += 4) rect(x, y, 4, 1.8, '#538783');
  }
  ctx.save();
  ctx.transform(1, -.14, 0, 1, 8, 15);
  rect(0, 0, 73, 62, gradient(0, 62, '#1a8895', '#54cbb7'), ink, 2);
  rect(0, 1, 73, 6, '#1f5164');
  rect(1, 32, 71, 29, '#eb7368');
  rect(1, 42, 71, 19, '#8e436b');
  oval(42, 25, 17, 17, '#ffba49', '#f56a3d', 2);
  // Painted leaves and the sloping perch run right up to the cornice.
  shape('M22 61Q15 39 32 34L32 43Q37 29 50 33L34 50L60 36Q62 15 71 9V61Z', '#154563', '#273353');
  line('M23 57L60 42L72 45', '#ffb144', 3.2);
  line('M27 59L54 46L67 50', '#f36b5b', 2.5);
  shape('M34 32Q26 22 37 17Q48 13 52 26L65 49L52 44Q36 44 34 32Z', '#1e426a');
  shape('M33 23L23 26L34 29L39 27L46 36L51 41Q33 41 33 23Z', '#ff9051', ink, 1);
  shape('M39 29Q48 21 54 29L60 43Q43 39 39 29Z', '#25cbda', jade, 1);
  line('M32 21Q41 13 49 22M46 31L55 38', '#a9f1dc', 2.2);
  oval(37, 23, 2.5, 2.5, ink);
  oval(36, 22, .8, .8, sun);
  for (const [x, y] of [[29,39],[65,27],[56,54]]) {
    shape(`M${x} ${y}l-5 -5 4 1 1 -6 2 6 4 -2 -4 6Z`, '#fd467a', '#79385f', 1);
    oval(x + 1, y - 2, 1.6, 1.5, sun);
  }
  shape('M1 62V29Q1 15 11 15T21 29V62Z', '#e89b42');
  shape('M4 61V28Q4 19 11 19T18 28V61Z', '#196565', '#ffdc88', 2);
  rect(6, 29, 10, 29, '#49ba94', ink);
  for (let i = 0; i < 6; i++) rect(6, 31 + i * 2.6, 10, 1.2, '#184863');
  line('M11 30V58M6 48H16', '#f3cd91', 1.3);
  rect(-1, -1, 75, 5, '#cd5634', ink, 1.4);
  for (let x = 0; x < 72; x += 5) line(`M${x} 0l2 3`, '#ffb15b', 2);
  ctx.restore();
  // Pennants, cafe stools and a single lamp at the bend.
  line('M111 69V26M107 68H115', ink, 3.8);
  line('M110 65V30', '#b79c6a', 1.1);
  shape('M105 16H117L115 27H107ZM104 16L111 9L118 16Z', '#fcb839');
  oval(110, 21, 2, 4, '#ffef9f');
  line('M56 10Q84 29 110 17');
  for (let i = 0; i < 6; i++) {
    const x = 63 + i * 8, t = (x - 56) / 54, y = 10 + 38 * t - 31 * t * t;
    shape(`M${x} ${y}l6 1 -4 7Z`, ['#f44962','#ffcb44','#4abeb6'][i % 3], ink, .9);
  }
  for (const [x, y, r] of [[79,66,11],[64,73,6],[93,69,6]]) {
    line(`M${x-3} ${y}l-2 8M${x+3} ${y}l2 8`, ink, 2.5);
    oval(x, y, r, 3.3, '#ec674a', ink, 1.5);
    oval(x - 1, y - 1, r - 2, 1.5, '#ffb354');
  }
  spray(15, 80, .98, '#f55c8e');
  spray(110, 71, .78, '#ffb139');
});

// The yellow and green era of People's Park Complex above lantern strings.
const peoplesPark = scene(({ gradient, shape, line, oval, rect, spray }) => {
  shape('M9 61L30 51H108L116 60V77L93 84H10Z', '#aa6950');
  shape('M12 57L95 56L114 61L93 69H8Z', '#ffcb6e');
  shape('M8 63H94V80H8Z', '#3d7b50');
  rect(13, 67, 77, 12, '#353753');
  for (let x = 14; x < 90; x += 9) {
    rect(x, 67, 2.7, 13, '#79ae53');
    rect(x + 3, 68, 5, 4, '#eca054');
  }
  shape('M26 6H99V58L86 63H26Z', '#ba703a');
  shape('M25 6L37 2H98L86 7Z', '#b1c356');
  rect(23, 6, 64, 56, gradient(6, 62, '#ffd440', '#e08635'), ink, 1.7);
  rect(23, 6, 64, 9, '#82aa44', ink);
  rect(89, 6, 8, 51, '#53753e');
  for (let i = 0; i < 7; i++) {
    const y = 16 + i * 6.3;
    rect(25, y, 60, 4.5, '#614649');
    for (let x = 26; x < 84; x += 6) {
      rect(x, y, 4.2, 2.9, (x + i * 6) % 24 === 2 ? '#ffac48' : '#435369');
      rect(x, y, 1, 2.9, '#84b5b2');
    }
    rect(24, y + 3.8, 62, 1.45, '#ffe487');
    line(`M89 ${y+4}l8 -3`, '#b2ac54', 1.7);
  }
  for (const x of [28,41,54,67,80]) {
    oval(x, 10, 2.5, 2.5, '#243f48', '#bdd95c', .9);
    line(`M${x-2} 10h4M${x} 8v4`, '#7ca347', .8);
  }
  line('M24 15V61M85 15V61', '#fff096', 1.7);
  shape('M9 61H94L115 55V62L94 68H9Z', '#e2a832');
  line('M10 62H94L113 57', sun, 1.5);
  for (const x of [9,111]) {
    rect(x, 32, 3, 47, '#ac392b', ink, 1.8);
    oval(x + 1.5, 32, 3.4, 3.4, '#fbc54c', ink);
  }
  line('M10 35Q61 79 113 35', '#583043', 2);
  for (let i = 0; i < 7; i++) {
    const x = 16 + 15 * i, t = (x - 10) / 103, y = 42 + 88 * t * (1 - t);
    rect(x - 2.5, y - 8, 5, 17, '#ffad36', '#762832');
    line(`M${x} ${y+8}v4`, '#ffb346', 2);
    oval(x, y, 6.5, 6.2, gradient(y - 6, y + 6, '#ff6045', '#bc163a'), '#691f38', 1.6);
    oval(x - 1, y, 3.6, 5.9, '#f53739', '#ffad48', .9);
    oval(x - 2, y - 2, 1.2, 2, '#ffca65');
  }
  spray(15, 80, 1.02, '#f5704c');
  spray(108, 79, 1.1);
  spray(94, 83, .65, '#ffac3d');
});

const artScience = scene(({ gradient, shape, line, oval, rect, spray }) => {
  // A stepped bay skyline picks up the colour of the water.
  for (const [x, y, w] of [[11,26,17],[25,19,13],[84,23,15],[98,12,13],[109,34,9]]) {
    rect(x, y, w, 67 - y, gradient(y, 67, '#6ecadc', '#43567e'), '#32425f', 1.5);
    rect(x + w - 5, y + 1, 4.5, 65 - y, '#414d79');
    for (let j = y + 4; j < 65; j += 4) rect(x + 1, j, w - 6, 1.3, '#bbe7da');
    line(`M${x+2} ${y+1}v18`, '#ffe8b0', 1);
  }
  oval(61, 73, 59, 15, '#ba7855', ink, 1.7);
  oval(61, 71, 59, 14, '#ffd28d', ink);
  oval(61, 72, 53, 11, gradient(61, 84, '#305283', '#48cccf'), '#573e63');
  oval(62, 67, 34, 8, '#25355e');
  oval(62, 65, 32, 7, '#dfb987', ink);
  shape('M41 64L48 45H76L83 64Q62 71 41 64Z', '#224863');
  for (let x = 45; x <= 80; x += 5) line(`M${x} 64l${(62-x)*.3} -11`, '#80d5da', 1.9);
  // Broad cupped fingers, with a darker underside and skylight on the lip.
  const shade = gradient(3, 57, '#b6e6de', '#685586');
  const shell = gradient(6, 58, '#fff2c9', '#8b9fbb');
  shape('M59 50Q29 39 34 11L47 14L55 32L66 31L76 15L89 11Q91 44 59 50Z', shade);
  shape('M61 58Q22 59 14 28L28 26L54 46L96 24L110 28Q100 62 61 58Z', shade);
  shape('M59 57Q30 54 21 19L32 16Q44 39 65 42Z', shell);
  shape('M59 57Q76 38 82 9L95 7Q94 56 59 57Z', shell);
  shape('M56 56Q32 45 39 24L52 22L66 53Z', shell);
  shape('M61 57L75 28L88 28Q83 49 61 57Z', '#e2dbc8');
  shape('M54 56Q43 40 55 4L69 4Q82 35 68 56Q62 59 54 56Z', shell, ink, 1.8);
  shape('M56 5H68L67 8H56Z', '#489daa', ink, 1);
  line('M56 11Q50 29 53 41M84 12Q81 24 78 29M25 21L31 31', '#fff2c9', 2);
  line('M22 74H37M67 78H89M41 80H57M95 71H105', '#aaf3db', 1.6);
  for (const [x, y] of [[20,75],[30,79],[88,79],[99,75]]) {
    oval(x, y, 6.4, 2.6, '#82b839', jade);
    shape(`M${x} ${y}q-5 -1 -5 -6l3 1 2 -4 2 4 3 -1q0 5 -5 6Z`, '#ff75ac', '#783660', 1);
    oval(x, y - 2, 1.9, 1.6, sun);
  }
  spray(12, 67, .72);
  spray(111, 64, .84);
});

const cloudForest = scene(({ gradient, shape, line, oval, spray }) => {
  // A cutaway, with the glasshouse ribs behind the mountain.
  shape('M6 71Q0 11 64 3Q121 3 116 66L88 78Z', gradient(4, 70, '#ace7df', '#377897'), '#2d4661', 2);
  for (const x of [11,24,38,53,71,86,99,112]) {
    const d = `M64 4Q${x * 1.24 - 15} 11 ${x} 66`;
    line(d, '#407284', 2.9);
    line(d, '#d8efd4', 1.25);
  }
  line('M14 32Q58 4 110 30M8 48Q53 19 116 44', '#5089a0');
  oval(63, 76, 56, 11, '#24627d', jade, 2);
  oval(57, 76, 43, 8, '#44bfbb');
  shape('M14 71L29 50L24 35L43 16L70 12L92 31L99 55L112 72L83 76L47 72Z',
    gradient(15, 68, '#347652', '#213956'), jade, 1.9);
  for (const [x, y, s] of [[72,24,.84],[57,23,1],[43,27,.8],[33,38,.87],[26,51,.8],[23,64,1.15],
    [40,53,.7],[37,66,1.1],[82,33,.85],[71,44,1.15],[89,51,1.1],[79,61,.9],[94,66,1.2]]) spray(x, y, s);
  // The falling water fans out into the pool between two banks of orchids.
  shape('M44 29Q51 23 61 28L66 76Q57 81 42 76Q50 44 44 29Z',
    gradient(26, 77, '#d3fff1', '#3aadd4'), '#246684');
  shape('M46 29L53 27L51 57L48 73Z M56 29L60 29L61 67Z', '#d6fffa', null);
  line('M53 36L55 68M58 52L61 74M46 54L44 70', '#87e4f0', 1.4);
  for (const [x, y, r] of [[44,75,5],[51,73,4],[57,76,5],[64,74,4],[68,76,4]]) oval(x, y, r, 3.5, '#bcf5e8');
  line('M28 79Q51 83 86 79M34 75H49', '#90e8e2', 1.5);
  // A high curved walkway wraps around the right side.
  const deck = 'M73 20C113 12 119 33 84 40C57 45 69 60 103 60';
  line('M85 41L92 65M106 31L94 56', '#243e51', 4.5);
  line(deck, ink, 6.2);
  line(deck, '#c6874d', 3.6);
  line('M73 19C113 11 119 32 84 39C57 44 69 59 103 59', sun, 1.6);
  for (const [x, y] of [[78,19],[92,18],[104,22],[107,30],[98,36],[86,40],[74,43],[68,50],[76,55],[90,59]]) {
    line(`M${x} ${y}v-6`, '#314056', 1.8);
  }
  line('M73 14C113 6 119 27 84 34C57 39 69 54 103 54', '#623b49', 1.9);
  for (const [x, y, s, flower] of [[12,75,.82,'#f58644'],[24,80,.95,'#ef69a1'],[35,83,.67,'#b978fa'],
    [109,72,1,'#ef69a1'],[98,80,1.12,'#ff963c'],[80,82,.84,'#ce85ff']]) spray(x, y, s, flower);
});

const transitRoad = scene(({ gradient, shape, line, oval, rect, spray }) => {
  // Rain-wet kerb under the orange fascia of the old Transit Road row.
  shape('M4 69L94 58L121 75L109 84L23 87L5 81Z', gradient(65, 86, '#46526b', '#668898'));
  shape('M5 64L98 60L113 69L11 77Z', '#d89e74', ink);
  line('M10 73L108 66', sun, 2.5);
  line('M14 80L38 78M86 75L113 73', '#f8b842', 1.7);
  for (let x = 38; x < 84; x += 10) shape(`M${x} 74l6 -.4 6 10 -6 .4Z`, '#afc1bb', null);
  rect(9, 29, 80, 38, '#7c4848', ink, 1.8);
  for (let x = 12; x <= 56; x += 22) {
    rect(x, 43, 19, 23, gradient(43, 66, '#41394c', '#818f8c'), ink);
    for (let j = 49; j < 66; j += 3) rect(x, j, 18, 1, '#404655');
    rect(x + 18, 44, 3, 23, '#ebb064', '#693538');
  }
  shape('M7 29L18 23H90L97 30L91 42L6 42Z', '#e56b38');
  line('M7 30H94M7 39H89', '#ffb759', 2.2);
  for (const x of [10,32,54]) {
    shape(`M${x} 42h21l-3 8h-23Z`, '#326778');
    line(`M${x-3} 48h19`, '#77b8ae', 1.8);
  }
  // Low, spreading rain tree with a fork visible below the canopy.
  shape('M78 70Q88 58 78 39L54 22L64 21L81 31L77 15L85 18L88 37L106 17L113 20L94 44Q88 61 100 69Z',
    '#6f4340', '#362f3b', 2.2);
  line('M83 67Q89 52 84 37L68 26M88 47L99 32', '#c07b44', 2.3);
  for (const [x, y, s] of [[51,26,1.3],[65,21,1.3],[81,19,1.25],[96,21,1.4],[107,30,1.14],[72,30,1.04],[90,29,1.15]]) spray(x, y, s);
  spray(102, 67, 1.1, '#ed6b73');
  spray(116, 68, .55);
  // A signal and the distinctive green street blade over the zebra stripes.
  rect(26, 16, 4, 57, '#77a09d', ink, 1.5);
  rect(23, 64, 10, 10, '#394255', ink);
  shape('M14 12H51V22H14L10 17Z', '#128764', ink, 1.8);
  line('M16 17H25M29 17H34M39 17H46', '#ffe7a4', 1.9);
  rect(20, 25, 16, 36, '#3b3b47', ink, 2.2);
  for (const [y, color] of [[32,'#ff4744'],[43,'#8a632c'],[54,'#1a716d']]) oval(28, y, 4.7, 4.7, color, '#211f34', 1.6);
  oval(26.5, 31, 2, 1.65, '#ffbd68');
  line('M22 78H33M24 81H31', '#ec725a', 1.8);
  spray(12, 73, .78);
});

const jewelBridge = scene(({ gradient, shape, line, oval, rect, spray }) => {
  // The estate is on the opposite bank, seen through the open steel ribs.
  for (const [x, y, w] of [[9,28,16],[21,19,17],[83,25,21],[100,34,15]]) {
    rect(x, y, w, 63 - y, '#a6bfbd', '#3d4864', 1.4);
    rect(x + 1, y + 1, w - 6, 61 - y, '#edd9ae');
    for (let j = y + 5; j < 60; j += 5) {
      rect(x + 1, j, w - 6, 2.7, '#517992');
      rect(x + 5, j, 1, 3, '#f0c87c');
    }
    rect(x - 1, y, w + 2, 3, '#edbd7a', ink);
  }
  oval(62, 72, 58, 15, gradient(58, 87, '#245471', '#52c8c8'), jade, 1.7);
  line('M13 74H30M50 83H73M85 74H102M74 80H88M34 80H43', '#98e8d4', 1.5);
  for (const x of [16,30,46,80,96,110]) spray(x, 59, .86);
  shape('M24 54L27 75H34L37 54ZM88 54L90 73H97L100 54Z', '#71939a');
  line('M28 59L30 73M92 60L93 71', '#ffcc87', 2);
  const rib = (rx, color, width) => oval(63, 40, rx, 31, null, color, width);
  for (const rx of [34,27,17,6]) rib(rx, '#375171', 4);
  for (const rx of [34,27,17,6]) rib(rx, '#8cadb1', 1.6);
  shape('M4 45H120V54L65 58L4 54Z', '#516477', ink, 1.9);
  rect(5, 45, 114, 4, '#eb984c', ink);
  line('M6 46H118', sun, 1.5);
  for (let x = 8; x <= 116; x += 6) line(`M${x} 44v-8`, '#39435b', 1.45);
  line('M5 36H119', '#253747', 3.2);
  line('M6 35H118', '#edb475', 1.5);
  for (const rx of [35,24,10]) {
    rib(rx, '#263551', 5.3);
    rib(rx, '#9fcacc', 3);
    oval(62.5, 39.5, rx, 31, null, '#ffedb4', 1.35);
  }
  oval(63, 9, 7, 2.8, '#86a7ab', ink);
  oval(63, 71, 8, 2.6, '#4a6581', ink);
  line('M43 74Q62 80 81 74M53 80H70', '#a8e5da', 1.8);
  for (const [x, y, s] of [[13,72,.92],[24,80,1.1],[108,75,1.12],[98,82,.74]]) spray(x, y, s, '#f39936');
  line('M21 74L14 56M17 73L20 54M103 76L109 54M109 74L115 62', '#536028', 2);
  for (const [x, y] of [[14,56],[20,54],[109,54],[115,62]]) oval(x, y, 1.7, 4.3, '#ce772c', '#663931');
});

// Candidate anchors use the original authored map, before geographic projection.
export const CITY_VIEWS = {
  'Kampong Glam': { spots: [[68, 53], [55, 62], [69, 66], [47, 54]], draw: hajiLane },
  Chinatown: { spots: [[85, 46], [76, 56], [83, 69], [90, 48]], draw: peoplesPark },
  'Marina Bay': { spots: [[206, 168], [203, 164], [180, 171], [196, 159]], draw: artScience },
  'Gardens by the Bay': { spots: [[340, 36], [348, 44], [334, 43], [358, 37]], draw: cloudForest },
  'Transit Road, Nee Soon Camp': { spots: [[455, 156], [433, 151], [454, 161], [447, 164]], draw: transitRoad },
  'Punggol Waterway': { spots: [[455, 59], [450, 61], [462, 56], [472, 55]], draw: jewelBridge },
};
