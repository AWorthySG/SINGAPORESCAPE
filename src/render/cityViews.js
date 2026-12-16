// Small streetscapes painted once into the scenery cache. Coordinates here
// run from the top left of a 124 × 90 drawing to its front paving stones.
// See docs/city-photo-references.md for the details behind each scene.
const ink = '#343044';
const jade = '#21494a';
const sun = '#ffe4a1';

const colourStops = new Map();
function tones(hex) {
  let palette = colourStops.get(hex);
  if (palette) return palette;
  const n = parseInt(hex.slice(1), 16);
  const tint = (r, g, b, amt) => {
    const c = (v, target) => Math.round(v * (1 - amt) + target * amt);
    return `rgb(${c(n >> 16, r)},${c((n >> 8) & 255, g)},${c(n & 255, b)})`;
  };
  palette = [tint(255, 246, 176, .35), tint(44, 18, 54, .4)];
  colourStops.set(hex, palette);
  return palette;
}

// Each clump is a handful of cut leaves with a cool underside. The separate
// highlights let the direction of the sun stay constant as crowns tilt.
const crowns = [
  'M-12 0Q-14-2-12-6Q-13-10-8-10Q-7-14-3-13Q0-16 3-13Q8-14 9-10Q13-9 12-5Q15 0 10 1Q8 5 5 3Q2 6-1 4Q-5 6-8 2Q-11 3-12 0Z',
  'M-12 0Q-15-5-11-7Q-12-11-6-11Q-5-15-1-13Q3-16 6-12Q11-13 10-8Q15-6 12-3Q14 2 9 2Q7 5 3 3Q0 6-4 3Q-8 5-9 2Q-12 3-12 0Z',
  'M-12 1Q-14-3-12-6Q-12-10-8-10Q-8-13-4-12Q-1-16 3-13Q8-13 9-10Q13-9 12-5Q15-2 12 1Q9 1 8 3Q5 5 2 3Q0 6-3 3Q-7 5-9 1Q-10 2-12 1Z',
];
const shadeLeaves = 'M-10-5Q-13-3-11 0Q-8-1-10-5M-8-5Q-10-1-7 2Q-4 0-8-5M-3-3Q-8 0-3 3Q-1 0-3-3M0-2Q-2 2 1 4Q4 1 0-2M6-4Q1-3 4 3Q7 1 6-4M7-4Q6 0 9 1Q12-3 7-4M8-8Q8-3 12-2Q13-6 8-8Z';
const leafSprays = 'M-7-8Q-12-10-12-5Q-10-4-7-8M-7-8Q-12-4-9-2Q-5-3-7-8M-7-8Q-7-3-4-3Q-2-6-7-8M-1-5Q-5-6-6-1Q-2 0-1-5M-1-5Q-3 0 0 1Q2-2-1-5M-1-5Q1-1 4-2Q4-6-1-5M6-8Q2-8 2-4Q6-4 6-8M6-8Q4-4 7-2Q10-6 6-8M6-8Q8-4 11-5Q11-9 6-8Z';
const sunLeaves = 'M-5-10Q-8-13-10-9Q-8-7-5-10M-5-10Q-9-8-7-5Q-4-6-5-10M-5-10Q-5-6-2-6Q-1-10-5-10M0-11Q-3-16-5-12Q-3-10 0-11M0-11Q3-15 5-11Q4-10 0-11M0-11Q-4-11-3-8Q-1-7 0-11M0-11Q-2-8 1-6Q4-9 0-11M2-11Q2-7 5-7Q6-10 2-11M6-10Q7-8 10-8Q9-11 6-10Z';
const sunSpots = 'M-9.9-9Q-8.4-11-6-10L-8-9ZM-7.3-7Q-7.4-9-5-9L-7-6ZM-4-12.3Q-2-14-1-12L-2-12ZM1-11Q3-14 4-11ZM-3-9Q-3-11 0-10L-2.5-9ZM.5-10Q2-9 1-8Z';
const veins = 'M-10-6l1.6-.9M-8-3l.4-2M-4-2l1-1M-.3-2.2l-.4-1.4M1-4l1.6 1M3-6l2-1M6-6l.7 1.9M8.5-7.4l1.3 1.3M.3 1.8L0 .5M4.2 1L5-1';
const blossom = 'M0-2Q-2-5 .2-5Q2-5 1.6-2Q5-4 4-1Q4 0 2 .2Q5 3 2 3.6Q1 3.5 0 2Q-2 5-3 3Q-4 1-2 0Q-6 0-4-2Q-3-3 0-2Z';
const flowerLight = 'M-3.6-1.5Q-3.5-3-1-1.4L-2-.8ZM-.7-3Q-.4-5 .9-3.8L.2-2ZM2-1Q3-3 3.7-2Z';
// Only these fixed, frequently repeated botanical paths are memoised. The
// view-specific coordinates in a street scene stay local to the cache fill.
const foliage = new Map();
function leafPath(d) {
  let path = foliage.get(d);
  if (!path) foliage.set(d, path = new Path2D(d));
  return path;
}

export function scene(paint, outline = ink) {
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

    function material(colour, x, y, w, h) {
      // Leave transparent washes and artist-specified gradients intact.
      if (typeof colour !== 'string' || colour.length !== 7 || colour[0] !== '#') return colour;
      const [light, dark] = tones(colour);
      const glaze = ctx.createLinearGradient(x, y, x + w * .42, y + h);
      glaze.addColorStop(0, light);
      glaze.addColorStop(.36, colour);
      glaze.addColorStop(.61, colour);
      glaze.addColorStop(1, dark);
      return glaze;
    }

    function contour(path, colour, edge, width) {
      ctx.fillStyle = colour;
      ctx.fill(path);
      ctx.save();
      ctx.clip(path);
      // A fine warm highlight and a broader, violet reflected shadow.
      ctx.translate(-1.25, -1.8);
      ctx.lineWidth = width + 1.2;
      ctx.strokeStyle = '#22183d62';
      ctx.stroke(path);
      ctx.translate(2.05, 2.95);
      ctx.lineWidth = width + .52;
      ctx.strokeStyle = '#fff2afbe';
      ctx.stroke(path);
      ctx.restore();
      ctx.lineWidth = width;
      ctx.strokeStyle = edge;
      ctx.stroke(path);
    }

    // Directional rim light is restricted to substantial, outlined forms.
    // Fine strokes, transparencies and small fittings keep their original ink.
    const shape = (d, color, edge = outline, width = 1.55) => {
      const path = new Path2D(d);
      if (!color || !edge || width < 1.15) return finish(path, color, edge, width);
      contour(path, material(color, 7, 5, 115, 76), edge, width);
    };
    const line = (d, color = ink, width = 1.2) => shape(d, null, color, width);
    const oval = (x, y, rx, ry, color, edge, width = 1.2, angle = 0) => {
      const path = new Path2D();
      path.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
      if (!color || !edge || rx < 6 || ry < 4) return finish(path, color, edge, width);
      contour(path, material(color, x - rx, y - ry, rx * 2, ry * 2), edge, width);
    };
    const rect = (x, y, w, h, color, edge, width = 1) => {
      const path = new Path2D();
      path.rect(x, y, w, h);
      if (!color || w < 5 || h < 3 || w * h < 44) return finish(path, color, edge, width);
      const fill = material(color, x, y, w, h);
      if (!edge || width < .9) return finish(path, fill, edge, width);
      // The cast shadow below a ledge separates a facade's storeys.
      if (h < 8 && w > 16) {
        const shade = new Path2D();
        shade.rect(x + 1, y + 1.65, w, h);
        finish(shade, '#25143953');
      }
      contour(path, fill, edge, width);
    };

    let bush = 0;
    const spray = (x, y, size = 1, bloom) => {
      const k = Math.abs(Math.round(x * 5 + y * 7) + bush++ * 11);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size, size);
      ctx.rotate(((k % 7) - 3) * .044);
      finish(leafPath(crowns[k % 3]), gradient(-14, 4, '#8baa26', '#073d40'), '#182934', 1.65);
      if (size >= .52) finish(leafPath(shadeLeaves), gradient(-6, 3, '#6dae2d', '#0a6951'));
      finish(leafPath(leafSprays), gradient(-9, 1, '#bfdc34', '#2e8930'), '#185739', .53);
      ctx.translate((k % 4 - 1.5) * .42, 0);
      finish(leafPath(sunLeaves), gradient(-14, -6, '#fff965', '#96c223'), '#658421', .49);
      finish(leafPath(sunSpots), '#fffcc1');
      if (size >= .65) finish(leafPath(veins), null, '#f7ee6899', .72);
      if (bloom) {
        for (let i = 0; i < 3; i++) {
          const scale = (k+i) % 3 === 0 ? .9 : .7;
          ctx.save();
          ctx.translate(-6.7 + i * 6.5, -5 - (k + i * 2) % 4);
          ctx.rotate((i - 1) * .56);
          ctx.scale(scale, scale);
          finish(leafPath(blossom), bloom, '#872643', .85);
          if (size >= .52) finish(leafPath(flowerLight), '#fff4cfb8');
          oval(-.25, -.48, 1.24, 1.15, '#fff5a1', '#ffaa26', .48);
          ctx.restore();
        }
      }
      ctx.restore();
    };
    oval(63, 82, 58, 7.6, '#24204430');
    oval(64, 81.4, 52, 6.5, '#241b3d42');
    oval(63, 81, 44, 5.5, '#27153450');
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
  // Brick planter under the rightmost awning.
  rect(81, 59, 34, 9, '#af5233', ink, 1.4);
  line('M82 61H113M85 63V67M96 63V67M107 63V67', '#f2a45c', 1.22);
  spray(88, 57, .8);
  spray(104, 55, .89, '#ff6b88');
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
