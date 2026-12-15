// Thomson–East Coast and the northern Downtown corridor. The architectural
// profiles are drawn at sticker scale. See docs/rail-thomson.md for landmarks.
import { scene } from '../cityViews.js';

const ink = '#343044', cream = '#fff1bd', rust = '#bc5048', jade = '#256155', blue = '#276383';
function place(label, street, paint) {
  const lawn = ['condo', 'estate', 'park', 'civic', 'campus'].includes(street);
  return { label, street, draw: scene(p => {
    if (street !== 'water') {
      p.oval(62, 78, 58, 9, lawn ? '#77a643' : '#ba8056', ink, 1.4);
      p.oval(62, 76, 56, 8, lawn ? '#c7dc6e' : '#ffcf8e');
      p.line('M10 79l15 2M32 80l18 2M82 81l20 -2', cream, 1.5);
    }
    paint(p);
  }) };
}

// Let the walls, water and roofs keep their own outlines. The repeating
// details below share the mural palette used by the older districts.
function glass({ rect, gradient }, x, y, w, h, bays, rows = 1, frame = cream) {
  const dx = w / bays, dy = h / rows;
  rect(x, y, w, h, gradient(y, y + h, '#89e6df', '#2d567a'), ink, 1.5);
  for (let i = 0; i < bays; i++) {
    if (i) rect(x + i * dx, y, 1, h, frame);
    for (let j = 0; j < rows; j++) {
      rect(x + i * dx + 1.5, y + j * dy + 1, dx - 2, dy * .28, (i * 3 + j) % 7 ? '#ddffe993' : '#ffd57a');
    }
  }
  for (let j = 1; j < rows; j++) rect(x, y + j * dy, w, 1.5, frame);
}

function tree({ rect, spray }, x, y, size = 1) {
  rect(x - size * 2, y - size * 23, size * 4, size * 24, '#ae6944', ink);
  spray(x, y - size * 15, size);
  spray(x - 3, y - size * 23, size * .74);
}

function shore({ shape, line, gradient }) {
  shape('M3 74Q30 64 76 69L119 72L102 84L45 88L7 82Z', gradient(69, 87, '#3a8ab6', '#54ddca'));
  line('M8 78h13m7 4h8m6 -5h21m3 6h14m6 -7h23', '#cdfaff', 1.6);
}

// Bound the caption to the available space, even when the web font is loading.
function sign({ ctx, rect }, x, y, width, text, colour = rust) {
  rect(x, y, width, 11, colour, ink, 1.3);
  ctx.font = '900 9px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = cream;
  ctx.fillText(text, x + width / 2, y + 6, width - 4);
}

function eaves({ shape, line }, left, top, width, height, colour = rust) {
  shape(`M${left} ${top+height}l12 -${height}h${width-24}l12 ${height}Z`, colour);
  for (let x = 13; x < width - 11; x += 6) {
    line(`M${x+left} ${top+2}l${(x-width/2)*.2} ${height-4}`, '#ffaf72');
  }
  line(`M${left+2} ${top+height-2}h${width-4}`, cream);
}

function stalls({ rect, oval }, x, y, colours) {
  for (const accent of colours) {
    rect(x, y, 22, 22, '#523953', ink);
    rect(x + 1, y, 20, 6, accent, ink);
    rect(x + 5, y + 2, 12, 2, cream);
    rect(x, y + 14, 22, 8, '#f1ac62', ink);
    for (let i = 0; i < 3; i++) oval(x + 5 + i * 6, y + 13, 2.8, 2.5, [cream, '#f57e53', '#a7d354'][i]);
    x += 23;
  }
}

export const places = {
  bukit_panjang: place('Hillion Mall and Residences', 'mall', p => {
    const { rect, shape, line, spray } = p;
    for (const [x, y] of [[14,18],[47,4],[82,11]]) {
      rect(x, y, 27, 57, '#f4cc95', ink, 1.7);
      rect(x + 20, y, 7, 56, '#ba7058', ink);
      glass(p, x + 2, y + 4, 16, 42, 2, 7);
    }
    shape('M9 45Q45 54 75 44L114 49V75L76 83L9 77Z', '#4a7b82');
    for (let y = 45; y < 65; y += 6) line(`M10 ${y}q34 11 65 0l38 5`, '#f9dc91', 3);
    glass(p, 37, 65, 46, 15, 5);
    sign(p, 52, 53, 39, 'HILLION', jade);
    spray(13, 78, .94); spray(107, 76, 1, '#ffd754');
  }),

  cashew: place('Rail Corridor', 'park', p => {
    const { rect, shape, line, spray } = p;
    tree(p, 37, 63, 1.54); tree(p, 87, 57, 1.36); tree(p, 65, 51, .95);
    shape('M6 63L95 56L120 71L84 85H12Z', '#9ebd50');
    shape('M46 60H65L92 85H35Z', '#f9cf85');
    rect(13, 42, 12, 32, '#bf8e64', ink); rect(98, 37, 11, 36, '#bf8e64', ink);
    shape('M6 47L115 41V49L6 55Z', '#486375');
    for (let i = 0; i < 6; i++) {
      const x = 8 + 18 * i, y = 47 - i;
      line(`M${x} ${y}l9 -18 9 17`, ink, 4.4);
      line(`M${x} ${y-1}l9 -17 9 16`, '#90aaa9');
    }
    line('M6 29L117 23M6 46L115 40', ink, 3);
    spray(18, 78, 1.16, '#ed6273'); spray(105, 79, 1.2);
  }),

  hillview: place('Wallace Education Centre', 'park', p => {
    const { shape, line, rect, spray } = p;
    tree(p, 20, 54, 1.26); tree(p, 91, 52, 1.35);
    rect(15, 39, 95, 39, '#f9e7b8', ink);
    for (const x of [19,38,57,76,95]) {
      rect(x, 48, 11, 23, jade, ink);
      for (let i = 0; i < 5; i++) rect(x+1, 50+i*4, 9, 1.5, '#86b897');
    }
    eaves(p, 5, 21, 113, 25, '#825645');
    shape('M7 46L26 22L45 46Z', cream);
    line('M10 43L26 24L42 43M26 26V45M15 37L26 43L37 37', jade, 2);
    rect(46, 62, 5, 20, '#845341', ink); sign(p, 26, 55, 44, 'WALLACE', jade);
    spray(13, 80, .85); spray(109, 77, 1.08, '#ff8966');
  }),

  hume: place('Former Ford Factory', 'heritage', p => {
    const { rect, shape, line, spray } = p;
    tree(p, 15, 62, 1.08); tree(p, 103, 67, 1.5);
    shape('M8 75V35H41V23H48V15H75V23H83V35H116V75Z', '#f5d4a0');
    for (const x of [10,84]) {
      glass(p, x, 42, 30, 23, 5, 2);
      line(`M${x} 40h30m-30 28h30`, cream, 3);
    }
    rect(45, 25, 34, 50, cream, ink);
    glass(p, 51, 30, 22, 37, 3, 3, '#d28158');
    rect(39, 55, 46, 6, '#de9a64', ink);
    glass(p, 50, 61, 24, 15, 2);
    shape('M47 75H77L87 83H37Z', '#c0b3a6'); line('M44 78H81M41 81H84', cream);
    spray(17, 76, 1.08); spray(106, 76, .9, '#eb6483');
  }),

  beauty_world: place('Beauty World Centre', 'mall', p => {
    const { rect, line, shape, spray } = p;
    rect(19, 20, 72, 49, '#e69670', ink);
    for (let x = 24; x < 88; x += 16) glass(p, x, 22, 12, 34, 2, 5);
    shape('M12 45L80 42L112 50V74L83 81H12Z', '#e2c495');
    for (const y of [47,56,65]) {
      line(`M13 ${y}h68l29 5`, '#845958', 4);
      line(`M13 ${y+3}h68l29 5`, cream, 2);
    }
    stalls(p, 11, 20, [jade, rust, '#ed8a36']);
    eaves(p, 6, 11, 78, 10);
    glass(p, 38, 68, 32, 13, 4);
    sign(p, 24, 45, 74, 'BEAUTY WORLD', '#68547b');
    spray(103, 75, .85);
  }),

  king_albert_park: place('Bukit Timah Railway Station', 'heritage', p => {
    const { rect, line, spray } = p;
    tree(p, 26, 58, 1.51); tree(p, 100, 54, 1.34);
    rect(18, 39, 86, 29, '#efdfbd', ink);
    eaves(p, 8, 24, 106, 23, '#964f3a');
    for (const x of [21,42,65,89]) {
      rect(x, 48, 10, 20, '#795044', ink);
      glass(p, x + 1, 49, 8, 9, 2);
    }
    sign(p, 33, 40, 60, 'BUKIT TIMAH', ink);
    for (let x = 18; x < 113; x += 10) line(`M${x} 70l-6 14`, '#884f36', 4);
    line('M5 74H118M5 81H118', ink, 4); line('M6 73H117M6 80H117', '#cccac2');
    spray(10, 69, .73); spray(113, 70, .72);
  }),

  sixth_avenue: place('Guthrie House', 'shops', p => {
    const { rect, line, shape, spray } = p;
    shape('M9 75V27H81L115 38V75Z', '#d7976b');
    for (let y = 32; y < 65; y += 11) {
      glass(p, 13, y, 68, 8, 8, 1, '#d4af89');
      line(`M82 ${y+4}l31 9`, blue, 6);
    }
    rect(41, 24, 13, 48, '#ead7b6', ink);
    glass(p, 17, 64, 61, 15, 6);
    sign(p, 29, 55, 68, 'GUTHRIE HOUSE', jade);
    tree(p, 103, 78, 1.16); spray(16, 78, .85, '#e55574');
  }),

  tan_kah_kee: place('Hwa Chong clock tower', 'campus', p => {
    const { rect, shape, line, oval, spray } = p;
    rect(12, 44, 100, 33, '#fce6bf', ink);
    eaves(p, 5, 26, 114, 19);
    for (const x of [16,27,38,77,88,99]) glass(p, x, 48, 8, 25, 1, 2);
    shape('M46 77V33L50 30V10H74V30L78 33V77Z', cream);
    shape('M46 10L62 2L78 10Z', rust);
    oval(62, 21, 9, 9, '#fffbe8', ink, 1.8); line('M62 15V21L68 24', ink, 2);
    for (const x of [50,57,64,71]) rect(x, 35, 3, 22, '#6f4b47', ink);
    shape('M54 78V67A8 8 0 0 1 70 67V78Z', jade);
    spray(15, 77, .91); spray(108, 77, 1);
  }),

  woodlands_north: place('Woodlands Waterfront jetty', 'water', p => {
    const { rect, line, shape, oval } = p;
    shore(p);
    for (const x of [23,43,69,92]) rect(x, 55, 6, 22, '#776d75', ink);
    shape('M4 57L82 51L120 58V64L40 71L4 63Z', '#ceb497');
    rect(29, 35, 61, 23, cream, ink); glass(p, 32, 39, 55, 16, 6);
    eaves(p, 19, 22, 84, 16, '#52909c');
    for (let x = 9; x < 120; x += 12) line(`M${x} 64V53`, ink, 1.7);
    line('M8 52H117M8 57H117', cream, 2.4);
    for (const x of [10,113]) {
      line(`M${x} 57V31`, ink, 2.5); oval(x, 30, 4, 5, '#ffdd82', ink);
    }
    line('M21 17q4 -4 8 0q4 -5 8 -2M84 11q4 -4 8 0q4 -5 8 -2', blue, 2);
  }),

  woodlands_south: place('Woodlands Health Campus', 'civic', p => {
    const { rect, line, spray } = p;
    for (const [x,y] of [[44,6],[13,24],[72,30]]) {
      rect(x, y, 37, 46, '#dae7c3', ink);
      glass(p, x + 3, y + 5, 31, 39, 5, 5);
      for (let i = 0; i < 4; i++) line(`M${x-1} ${y+6+i*8}h39`, '#f5e4b1', 2.4);
      spray(x + 16, y, .46);
    }
    rect(16, 58, 90, 20, '#52968a', ink);
    glass(p, 37, 60, 44, 18, 6);
    for (const x of [18,32,88,104]) spray(x, 58, .69);
    line('M45 58H73', cream, 4); spray(26, 79, .96); spray(98, 79, .94);
  }),

  springleaf: place('Springleaf birdwatching platform', 'park', p => {
    const { rect, shape, line, oval, spray } = p;
    tree(p, 21, 64, 1.6); tree(p, 43, 54, 1.35); tree(p, 102, 68, 1.37);
    shore(p);
    for (const x of [24,56,84]) rect(x, 51, 5, 25, '#96573b', ink);
    shape('M14 59L70 50L103 58L46 68L14 63Z', '#d68c45');
    for (let x = 22; x < 98; x += 9) rect(x, 35, 7, 25, '#b2774f', ink);
    rect(22, 43, 78, 5, jade, ink);
    line('M16 43H104M16 56H104', '#ffc170', 3);
    shape('M56 34Q40 14 62 20L82 24L64 26L57 42Z', '#38aec7');
    oval(56, 29, 4, 6, '#f88b42'); oval(60, 22, 2, 2, ink);
    spray(15, 75, .86); spray(104, 74, 1.06, '#fdd660');
  }),

  lentor: place('Lentor Modern', 'condo', p => {
    const { rect, shape, spray } = p;
    for (const [x, y] of [[49,4],[15,16],[83,12]]) {
      rect(x, y, 26, 57, '#c48754', ink, 1.5);
      glass(p, x + 2, y + 3, 22, 49, 3, 8, '#374e60');
      for (let j = 0; j < 8; j++) rect(x - 1, y + 3 + j * 6, 15, 2, cream, ink, .6);
    }
    shape('M9 59Q64 48 115 60V75Q63 86 9 76Z', '#b87947');
    glass(p, 27, 63, 70, 13, 9, 1, '#ffc86b');
    for (const x of [12,26,94,109]) spray(x, 60, .72);
    for (const x of [17,105]) spray(x, 76, .93, '#ff6e78');
  }),

  mayflower: place('Mayflower Market & Food Centre', 'market', p => {
    const { rect, line, oval, spray } = p;
    tree(p, 22, 53, 1.3); tree(p, 98, 55, 1.5);
    rect(10, 35, 104, 41, '#fff4d0', ink, 1.65);
    eaves(p, 17, 17, 90, 15, '#798f7b');
    rect(22, 32, 80, 6, jade, ink);
    for (let x = 24; x < 99; x += 6) rect(x, 33, 2, 4, cream);
    eaves(p, 3, 38, 117, 14, '#48948d');
    stalls(p, 16, 53, ['#f75954', '#62c3b5', '#f6a526', '#e6608d']);
    sign(p, 32, 40, 61, 'MAYFLOWER', '#b13546');
    for (const x of [39,84]) {
      line(`M${x-5} 82l2 -9h6l2 9`, blue, 2);
      oval(x, 73, 10, 3.3, '#ff9964', ink);
      oval(x + 7, 80, 5, 2.4, '#ee6b56', ink);
    }
    spray(12, 77, .8, '#f35e72'); spray(109, 78, .86);
  }),

  bright_hill: place('Kong Meng San Phor Kark See Monastery', 'heritage', p => {
    const { shape, rect, line, oval, gradient, spray } = p;
    tree(p, 18, 69, 1.18); tree(p, 106, 67, 1.14);
    rect(25, 43, 74, 34, '#c6423b', ink);
    for (const x of [30,46,62,78]) {
      rect(x, 54, 13, 21, '#643e44', ink);
      rect(x + 1, 57, 11, 8, '#f4bf68', ink);
      line(`M${x + 6} 56v18`, '#e48637', 1.8);
    }
    rect(42, 23, 40, 25, rust, ink);
    for (const [x,y,w] of [[21,13,82],[6,36,112]]) {
      shape(`M${x} ${y}q24 12 35 -5h${w-70}q12 16 35 5l-10 14q-${w/2-10} 10 -${w-20} 0Z`,
        gradient(y, y+22, '#ffce45', '#d65326'));
      line(`M${x+4} ${y+6}q${w/2-4} 19 ${w-8} 0`, cream, 2);
    }
    for (const x of [21,101]) oval(x, 58, 5, 7, '#ec3548', '#ffd753', 1.5);
    rect(51, 47, 22, 9, ink, '#f9be4b', 2);
    for (const x of [55,61,67]) rect(x, 49, 3, 5, '#ffcf5b');
    shape('M46 76H78L88 84H36Z', '#ded1a7');
    spray(18, 76, 1.07); spray(106, 78, 1.11, '#ff5e72');
  }),

  upper_thomson: place('Thomson Plaza', 'mall', p => {
    const { rect, shape, line, spray } = p;
    shape('M8 72V33L21 21H84L114 33V74L88 79H8Z', '#e1bd9b');
    for (const y of [27,40,53]) {
      shape(`M8 ${y+7}L24 ${y}H85L114 ${y+8}v8L85 ${y+8}H23L8 ${y+15}Z`, '#995747');
      line(`M10 ${y+8}l14 -7h61l27 8`, '#ffc285', 2);
    }
    rect(24, 28, 17, 46, '#ffe6ae', ink); glass(p, 27, 32, 11, 38, 2, 4);
    glass(p, 45, 61, 48, 17, 6);
    sign(p, 41, 45, 69, 'THOMSON PLAZA', blue);
    spray(15, 74, 1.05); spray(105, 77, .92, '#df446d');
  }),

  mount_pleasant: place('Mount Pleasant black-and-white bungalows', 'heritage', p => {
    const { rect, line, shape, spray } = p;
    tree(p, 19, 58, 1.48); tree(p, 101, 60, 1.54);
    rect(18, 29, 88, 47, '#fff7de', ink, 2.4);
    eaves(p, 8, 10, 109, 25, '#70403e');
    for (const x of [24,41,69,86]) {
      glass(p, x, 39, 13, 12, 2, 1, ink);
      rect(x, 58, 13, 18, '#3b474b', ink);
      for (let y = 60; y < 75; y += 3) line(`M${x+2} ${y}h9`, '#69877c');
    }
    shape('M39 39L62 13L85 39Z', '#fff5cc', ink, 3);
    line('M47 32L62 39L77 32M62 16V38M53 25V38M71 25V38M15 54H109M40 38V76M84 38V76', ink, 2.6);
    rect(55, 56, 14, 20, '#96563f', ink, 2);
    spray(15, 78, .92); spray(36, 78, .74, '#d6446c'); spray(102, 79, 1.27);
  }),

  napier: place('Tanglin Gate', 'park', p => {
    const { line, rect, oval, shape, spray } = p;
    tree(p, 18, 69, 1.67); tree(p, 106, 69, 1.7);
    shape('M31 82L58 46L67 47L98 83Z', '#eac28b', '#b6806b');
    for (const x of [21,93]) {
      rect(x, 30, 10, 48, '#eac08c', ink);
      rect(x-2, 29, 14, 5, cream, ink);
      oval(x+5, 24, 5, 5, '#ffefb3', ink);
    }
    // Curled botanical ironwork and gilded leaves.
    line('M31 38Q62 13 93 38M31 46Q62 21 93 46M31 72H93M62 26V72', jade, 3);
    for (let x = 34; x <= 90; x += 7) {
      const top = 26 + (x-62)*(x-62)/76;
      line(`M${x} ${top}V71m0 -14q-8 -5 -3 -11m3 17q9 -4 4 -10`, jade, 1.7);
      oval(x, top-2, 2, 3.4, '#ffbf46', ink, .7);
      oval(x+3, 52, 2.5, 5, '#b7cb47', jade, .8, .44);
    }
    spray(21, 77, 1.18, '#e862b9'); spray(105, 79, 1.19, '#ffaf57');
  }),

  orchard_boulevard: place('Tanglin Mall', 'mall', p => {
    const { shape, line, rect, spray } = p;
    shape('M9 77V29H98L114 42V76Z', '#f3cd9a');
    for (const y of [33,48,63]) glass(p, 13, y, 89, 11, 10, 1, '#f2b973');
    shape('M20 20Q42 10 64 20V69Q42 77 20 69Z', '#bd785a');
    for (const y of [24,37,50]) {
      line(`M21 ${y}q21 -7 42 0`, cream, 4);
      line(`M24 ${y+6}q18 -6 36 0`, blue, 6);
    }
    rect(54, 57, 54, 21, '#ffe0b7', ink);
    glass(p, 58, 59, 44, 19, 5);
    sign(p, 38, 48, 73, 'TANGLIN MALL', '#92546e');
    tree(p, 18, 78, 1.1); spray(105, 77, 1.02, '#f75173');
  }),

  great_world: place('Great World City', 'towers', p => {
    const { rect, shape, line, spray } = p;
    for (const x of [18,68]) {
      shape(`M${x} 62V9l29 -4 10 5v52Z`, '#dbc79d');
      glass(p, x+3, 13, 26, 47, 4, 8, '#d6dcc3');
      rect(x+31, 13, 6, 46, '#587b88', ink);
      line(`M${x+2} 11l27 -4 9 4`, '#fcf5ca', 2);
    }
    shape('M7 51Q30 42 71 53L116 46V76Q86 85 7 76Z', '#f6bf7c');
    glass(p, 12, 59, 99, 16, 12);
    shape('M39 75V53L70 49L89 57V78H39Z', '#b87248');
    glass(p, 48, 62, 32, 16, 4);
    sign(p, 33, 50, 59, 'GREAT WORLD', '#354865');
    spray(11, 77, .79, '#ff7c7c'); spray(108, 78, .97);
  }),

  havelock: place('The Warehouse Hotel', 'heritage', p => {
    const { rect, line, oval, shape } = p;
    tree(p, 28, 60, 1.32); tree(p, 98, 55, 1.32);
    shore(p);
    for (const x of [8,44,80]) {
      shape(`M${x} 70V38l18 -18 18 18v32Z`, '#f6e6c8');
      line(`M${x-1} 38l19 -19 19 19`, '#82493e', 3.5);
      oval(x+18, 34, 4, 4, ink, '#c09579', 1.7);
      rect(x+3, 40, 30, 3, '#dcb59e');
      for (const dx of [4,20]) glass(p, x+dx, 46, 12, 23, 2, 3, ink);
    }
    line('M6 71H118', '#875140', 3.2);
    for (const x of [11,33,91,113]) rect(x, 62, 2, 10, ink);
  }),

  maxwell: place('Maxwell Food Centre', 'market', p => {
    const { shape, oval, line, rect, spray } = p;
    rect(32, 9, 27, 40, '#e9b1a2', ink); glass(p, 35, 12, 21, 32, 3, 5);
    tree(p, 93, 45, 1.16);
    rect(12, 38, 100, 35, '#f6ddae', ink);
    eaves(p, 4, 27, 116, 21);
    stalls(p, 16, 50, ['#59977a', '#3975a0', '#ed8247', '#5fb4b1']);
    shape('M32 49L62 24L92 49Z', cream, ink, 1.8);
    line('M29 47L62 20L95 47', '#9b4635', 4);
    sign(p, 39, 40, 47, 'MAXWELL', jade);
    for (const x of [32,62,92]) {
      rect(x - 2, 74, 4, 8, ink); oval(x, 74, 10, 3.8, '#f19b57', ink);
      oval(x + 5, 81, 4.8, 2.6, '#df7042', ink);
    }
    spray(11, 76, .7); spray(113, 73, .74);
  }),

  shenton_way: place('Lau Pa Sat', 'market', p => {
    const { rect, shape, line, oval, gradient } = p;
    shape('M9 51L27 45H97L115 51V72L91 79H33L9 72Z', '#654548');
    for (const x of [13,29,45,61,77,93]) {
      shape(`M${x} 74V57q7 -10 14 0V74h-2V58q-5 -7 -10 0v16Z`, cream, '#936744', .75);
      oval(x+7, 61, 2.6, 3.7, '#ffb83e');
    }
    shape('M5 46L47 27H77L119 46L92 54H32Z', gradient(26,54,'#609f9f','#205563'));
    line('M6 46L33 52L50 27M118 46L91 52L74 27M33 52H91M62 52V30M16 46L49 28M108 46L75 28', cream, 1.8);
    rect(50, 13, 24, 21, '#e3ac6c', ink);
    shape('M44 16Q60 10 62 2Q64 10 80 16Z', jade);
    oval(62, 24, 8, 8, cream, ink, 1.5); line('M62 18V24L67 26', ink, 1.8);
    for (const x of [31,62,93]) {
      rect(x - 2, 74, 4, 8, ink); oval(x, 74, 11, 3.4, '#e7c699', ink);
    }
  }),

  marina_south: place('Marina Barrage', 'water', p => {
    const { shape, line, oval, gradient } = p;
    shore(p);
    shape('M9 49L35 33L101 37L114 55V70L35 74L9 65Z', '#b8b8b4');
    glass(p, 28, 54, 78, 13, 12);
    shape('M6 54Q0 35 47 30Q105 25 115 49Q126 75 68 79L22 75Q15 73 28 69Q71 71 84 55Q88 46 61 45Q43 45 36 56Z',
      gradient(30,79,'#cbdf66','#5ab044'));
    line('M12 43Q64 19 106 42Q129 68 67 76L27 74', cream, 2);
    line('M52 41Q83 29 92 9', ink);
    shape('M80 10L94 3L103 12L90 25Z', '#ef6a56');
    shape('M80 10L94 3L90 25Z', '#ffdc5b', null);
    line('M90 25q6 7 14 1t12 0', '#d9435e', 1.8);
    oval(36, 45, 6, 2, '#add43c');
  }),

  gardens: place('Flower Dome and Cloud Forest', 'park', p => {
    const { shape, line, spray, gradient } = p;
    shape('M9 71Q10 17 38 6Q69 -3 82 70Z', gradient(9,70,'#c5f8ea','#2683b3'), ink, 2);
    for (let x = 14; x < 76; x += 7) line(`M${x} 69Q${x-5} 21 40 7`, cream, 1.55);
    line('M17 36Q43 28 70 37M12 53Q41 45 75 53', blue);
    shape('M29 72Q37 28 72 25Q105 21 119 68Q76 85 29 72Z', gradient(23,77,'#c8f9e1','#4285af'), ink, 2);
    for (let x = 35; x < 117; x += 8) {
      const dy = Math.abs(x - 77) / 7;
      line(`M${x} ${77-dy}Q${x-8} 40 77 26`, '#f1ffeb', 1.8);
    }
    line('M41 46Q75 54 109 42M34 60Q78 69 114 55', blue);
    for (const x of [12,26,82,96,109]) spray(x, 76, .86, x % 2 ? '#f7943b' : '#e66aad');
  }),

  founders_memorial: place('Founders’ Memorial', 'civic', p => {
    const { shape, line, gradient, spray } = p;
    tree(p, 27, 59, 1.4); tree(p, 106, 61, 1.27);
    shape('M4 75Q36 63 54 33L101 22L111 74Z', '#dab188');
    shape('M10 76Q63 57 107 29L112 72Z', '#365775');
    for (let x = 39; x < 112; x += 5) line(`M${x} ${85-x*.51}V72`, '#f9ddb1', 1.7);
    shape('M3 70Q32 56 45 32L105 18L110 25Q56 54 33 74L4 76Z', gradient(19,72,'#b1d542','#468d53'));
    line('M5 72Q42 54 51 36L103 22', cream, 2);
    shape('M12 83Q61 78 90 48L119 42Q84 87 12 83Z', '#8cc645');
    line('M24 82Q70 80 95 51L114 46', '#f8d5a3', 2);
    spray(15, 75, .83); spray(108, 73, .98, '#ffc354');
  }),

  tanjong_rhu: place('Tanjong Rhu Suspension Bridge', 'water', p => {
    const { line, shape, rect, spray } = p;
    shore(p);
    for (const x of [22,90]) {
      rect(x-2, 57, 15, 19, '#9fa3af', ink);
      shape(`M${x} 63V17l5 -8 5 8v46h-3V22h-4v41Z`, '#f8f2d3', blue, 1.6);
      rect(x-3, 18, 16, 4, cream, ink);
    }
    for (let offset = -3; offset <= 4; offset += 7) {
      const curve = `M4 ${59+offset/4}L${27+offset} 19Q62 79 ${95+offset} 19L120 59`;
      line(curve, blue, 2.6); line(curve, cream, 1.2);
    }
    for (let x = 34; x < 93; x += 6) line(`M${x} ${49-(x-61)**2*.026}V61`, blue, 1.5);
    shape('M3 56Q63 62 121 56V62Q63 70 3 62Z', '#ecbb89');
    line('M4 56Q63 62 120 56', cream, 2);
    spray(11, 68, .77); spray(112, 66, .82);
  }),

  katong_park: place('Fort Tanjong Katong', 'park', p => {
    const { shape, line, spray } = p;
    for (const [x,s] of [[16,1.1],[34,1.5],[64,1.3],[99,1.68]]) tree(p,x,61,s);
    shape('M3 70Q20 43 61 47L109 53L119 73L81 85L19 80Z', '#80b755');
    shape('M12 66L49 49L107 58L80 80L27 76Z', '#795647');
    shape('M17 63L48 47L109 56V71L55 65L20 78Z', '#b28264');
    shape('M15 61L48 45L112 54L105 59L51 53L21 67Z', '#ecd1a3');
    for (const y of [55,60]) line(`M24 ${y+13}l29 -12 51 7`, '#624943');
    for (let x = 33; x < 101; x += 12) line(`M${x} ${53+Math.abs(x-50)*.14}v9`, '#7e5647');
    spray(12,76,.8); spray(104,77,.98,'#ffc347'); spray(76,80,.64);
  }),

  tanjong_katong: place('Koon Seng Road terraces', 'heritage', p => {
    const { shape, rect, line, oval, spray } = p;
    for (const [x,colour,trim] of [[8,'#e78da8','#a84c62'],[44,'#75c3bc',jade],[80,'#e6b26e','#b76b3c']]) {
      rect(x, 25, 36, 52, colour, ink, 1.55);
      shape(`M${x} 27V15q5 5 11 0q7 -13 14 0q5 5 11 0v12Z`, colour);
      oval(x+18, 17, 4, 4, cream, trim);
      rect(x+1, 23, 34, 3, cream);
      for (const dx of [3,14,25]) {
        rect(x+dx, 29, 8, 16, trim, cream, 1.6);
        for (let y=32;y<45;y+=3) line(`M${x+dx+1} ${y}h6`, '#bdebca');
        oval(x+dx+4,50,3.2,3.2,cream,trim);
      }
      line(`M${x+1} 55h34`, cream, 3);
      rect(x+4, 60, 12, 17, trim, ink);
      glass(p, x+20, 59, 11, 11, 2, 2);
      for (const dx of [5,14,23,32]) rect(x+dx-2, 79, 6, 3, '#ede1b0', ink, .6);
    }
    spray(9,79,.6,'#d8266c'); spray(111,80,.76);
  }),

  marine_parade: place('Parkway Parade', 'mall', p => {
    const { rect, line, shape, spray } = p;
    shape('M42 58V8L80 4L94 10V58Z', '#cdc3ae');
    glass(p,47,12,32,43,4,9,'#b6cbcc');
    for (let x=82;x<93;x+=4) rect(x,12,2,39,blue);
    rect(12,46,101,31,'#efc191',ink,1.7);
    glass(p,14,53,97,21,12,2);
    shape('M10 42L74 40L116 46V59L79 56L10 58Z','#2e759e');
    for (const x of [20,29,38,47,56,65]) line(`M${x} 44l-4 10`, '#7fc4d0', 3);
    sign(p, 37, 46, 75, 'PARKWAY PARADE', blue);
    glass(p,49,62,32,18,4);
    tree(p, 18, 77, 1.1); spray(109, 76, .9, '#ff9f3d');
  }),

  marine_terrace: place('Marine Terrace flats', 'estate', p => {
    const { rect, line, spray } = p;
    for (const [x,y,s] of [[68,21,'#8cb5b8'],[15,8,'#fabf98']]) {
      rect(x,y,45,68,s,ink,1.65);
      glass(p,x+3,y+6,39,48,6,7);
      for (let j=0;j<7;j++) line(`M${x+2} ${y+6+j*7}h41`, cream, 2.3);
      rect(x+15,y-3,13,64,'#fdf4c4',ink);
      glass(p,x+18,y+3,7,49,1,7);
    }
    rect(11,67,68,10,jade,ink);
    for (let x=13;x<78;x+=11) rect(x,68,4,10,cream);
    line('M5 62Q44 68 92 62', ink, 6);
    line('M5 61Q44 67 92 61', '#72b6bc', 3);
    tree(p, 96, 77, 1.3); spray(15, 79, .98, '#f45d7d'); spray(79,80,.7);
  }),

  siglap: place('Frankel Estate', 'estate', p => {
    const { shape, rect, line, spray } = p;
    tree(p, 24, 58, 1.5); tree(p, 97, 59, 1.45);
    rect(19, 38, 85, 36, '#f4ce8e', ink);
    eaves(p, 9, 21, 105, 21, '#bf6247');
    shape('M51 75V32L74 15L98 33V75Z', cream);
    line('M46 34L74 12L103 34', ink, 6);
    line('M46 33L74 11L103 33', '#e8784e', 3.5);
    glass(p, 59, 33, 30, 15, 4);
    glass(p, 23, 48, 25, 20, 3);
    rect(61, 53, 17, 22, '#8d5140', ink);
    line('M54 51H95', jade, 4);
    for (let x = 77; x < 112; x += 5) rect(x, 65, 4, 14, '#f7e5c5', ink);
    spray(15, 76, 1.09); spray(37, 77, .92, '#f4508e'); spray(106, 78, .95, '#f76370');
  }),

  bayshore: place('Bedok Jetty', 'water', p => {
    const { shape, rect, line, oval, gradient } = p;
    shape('M3 50Q81 41 121 47L116 77L78 85L10 78Z', gradient(43,83,'#388dc2','#80e1d3'));
    for (const x of [23,45,97]) {
      shape(`M${x} 42h19l-4 5h-12Z`, '#884c46');
      rect(x+4, 38, 6, 4, cream, ink);
    }
    for (const x of [35,58,83]) rect(x, 53, 3, 10, '#58536a', ink);
    shape('M24 49L93 47L105 53L30 57Z', '#eee0b2');
    shape('M61 54H74L53 84H15Z', '#dfa97a');
    line('M15 84V74L60 49H72L54 77V83M25 78V68M37 69V62M65 66V58', ink, 2);
    line('M73 75h19m7 -9h12m-99 -4h10', cream, 1.8);
    line('M28 73L43 25q8 -19 12 11v10M31 70L14 23', ink, 1.5);
    oval(55,46,1.8,2.5,rust);
  }),

  bedok_south: place('Bedok South estate', 'estate', p => {
    const { rect, line, shape, spray } = p;
    for (const [x,y] of [[50,14],[12,32]]) {
      rect(x, y, 61, 47, '#f1d6ae', ink, 1.7);
      glass(p, x + 4, y + 6, 53, 29, 8, 5, '#f2d9a4');
      for (let i = 0; i < 6; i++) rect(x+6+i*9, y+37, 5, 10, blue);
      rect(x+21, y-3, 12, 49, '#d17c64', ink);
      glass(p, x + 24, y+2, 6, 41, 1, 6);
    }
    // Palms recall the coconut plantations of the old Bedok coastline.
    shape('M91 79Q102 56 92 34Q108 48 99 79Z', '#a16c46');
    for (const dx of [-21,-16,16,21]) {
      const y = Math.abs(dx) === 21 ? 51 : 21;
      shape(`M94 36Q${94+dx} ${y-15} ${94+dx} ${y}Q${94+dx/2} ${y-3} 94 40Z`, y < 30 ? '#9ccc4d' : '#3b9662', jade);
    }
    line('M81 80H111', jade, 3);
    spray(13, 78, .84, '#fb4360'); spray(81, 78, .74); spray(110, 79, .88);
  }),

  changi_terminal_5: place('Changi Airport Terminal 5', 'airport', p => {
    const { shape, line, rect, gradient, spray } = p;
    rect(10,42,104,33,'#d9ac69',ink,1.7);
    glass(p, 12, 46, 100, 28, 13, 3, '#94ccc6');
    for (const x of [24,62,100]) line(`M${x} 75V53l-11 -11m11 11l11 -11`, cream, 3);
    // The design breaks the long roof into a chain of low, curved bays.
    shape('M4 45Q20 22 39 32Q60 11 83 31Q106 23 120 45L116 51Q97 41 83 48Q61 35 39 49Q19 42 8 52Z',
      gradient(22,51,'#fdf6d6','#e3b578'));
    line('M7 45Q22 30 39 37Q60 18 83 37Q101 31 117 45M20 34L15 45M45 29L38 45M76 28L84 44M103 32L110 46', cream, 2);
    shape('M17 18L38 13L24 7L32 5L48 11L65 8Q72 9 66 13L48 18L39 26L33 27L37 19L18 22L9 14L13 12Z', '#e4fcff');
    sign(p, 49, 55, 23, 'T5', jade);
    spray(17,77,.93); spray(106,76,1.05,'#ff8c58');
  }),
};
