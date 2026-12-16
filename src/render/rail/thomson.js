// Thomson–East Coast and the northern Downtown corridor. The architectural
// profiles are drawn at sticker scale. See docs/rail-thomson.md for landmarks.
import { scene, passerby as visitor } from './illustration.js';

const ink = '#343044', cream = '#fff1bd', rust = '#bc5048', jade = '#256155', blue = '#276383';
function place(label, street, paint) {
  const lawn = ['condo', 'estate', 'park', 'civic', 'campus'].includes(street);
  return { label, street, draw: scene(p => {
    if (street !== 'water') {
      const { shape, gradient, line, oval } = p;
      // A cutaway garden, stone plinth or stepped forecourt, with a
      // narrow light-catching rim and the shadow of the building's return.
      if (lawn) {
        shape('M3 73L26 61H97L121 74L114 82L87 87H37L9 82Z', '#596d49', ink, 1.4);
        shape('M3 73Q19 60 73 62L110 66L120 74L108 81L83 85H36L9 79Z', gradient(66,85,'#357461','#c6dc57'));
        shape('M53 67L67 66L88 85H38Z', '#f9d791', '#aa8455', .9);
        line('M41 82H79M49 77H75M12 78l12 2M93 82l12 -2', cream, .9);
      } else {
        shape('M3 74L30 61L103 65L121 74V79L97 85L39 88L4 80Z', '#a46550', ink, 1.4);
        shape('M3 74L30 61L102 64L121 74L94 82L40 85L4 78Z', gradient(65,85,'#b47b68','#ffda93'), '#81504d', .8);
        line('M8 78L40 84L95 81L116 75', cream, 1.6);
        for (let i = 0; i < 7; i++) line(`M${27+i*11} 78l${i-4} ${4-Math.abs(i-3)*.55}`, '#bb8562', .8);
      }
      oval(65, 73, 51, 7, '#422b4c52');
    }
    paint(p);
  }) };
}

// Let the walls, water and roofs keep their own outlines. The repeating
// details below share the mural palette used by the older districts.
function glass({ rect, gradient, shape, line }, x, y, w, h, bays, rows = 1, frame = cream) {
  const dx = w / bays, dy = h / rows;
  rect(x, y, w, h, gradient(y, y+h, '#5fd1de', '#213657'), ink, 1.35);
  for (let i = 0; i < bays; i++) {
    const a = x+i*dx;
    for (let j = 0; j < rows; j++) {
      const b = y+j*dy, lit = (i*5+j*7+Math.floor(x)) % 11 < 2;
      rect(a+.5, b+.5, dx-.9, dy*.63, lit ? '#ffae55' : '#92e6e65c');
      rect(a+.5, b+1, dx-1, .9, lit ? '#ffef99' : '#d5fffb7d');
      if (dy > 8) {
        rect(a+1, b+2, dx-2, dy-3, gradient(b,b+dy,'#112342a0','#ff84651c'));
        if (lit) rect(a+dx*.22,b+dy*.46,dx*.58,dy*.43,'#ffcb79b4');
      }
    }
  }
  if (w > 11) {
    shape(`M${x+w*.07} ${y+h-.5}l${w*.37} -${h-1}h${w*.2}l-${w*.35} ${h-1}Z`,'#d6ffff45',null);
    line(`M${x+w*.43} ${y+h-1}l${w*.36} -${h-2}`,'#dcffff74',1);
  }
  for (let i = 1; i < bays; i++) {
    rect(x+i*dx, y, 1.5, h, '#1b3149ab');
    rect(x+i*dx-.4, y, .95, h, frame);
  }
  for (let j = 1; j < rows; j++) {
    rect(x, y+j*dy, w, 1.9, '#203354b3');
    rect(x, y+j*dy-.3, w, 1, frame);
  }
  rect(x, y, w, 1.5, '#1a34598c');
}

function tree({ ctx, rect, spray, line }, x, y, size = 1) {
  if (ctx.worldGardens) return spray(x, y, Math.min(.88, size * .64), x%2 ? '#ff856f' : '#ffdb58');
  rect(x - size * 2, y - size * 23, size * 4, size * 24, '#925443', ink);
  line(`M${x-size} ${y}v-${size*13}l-${size*5} -${size*4}m${size*5} ${size*8}l${size*6} -${size*6}`, '#e89c52', 1.3*size);
  const s = Math.min(size, (x-1)/10, (123-x)/10);
  spray(x+3*s, y-size*13, s*.76);
  spray(x-3*s, y-size*16, s*.73);
  spray(x, y-size*22, s*.74);
}

function shore({ shape, line, gradient }) {
  shape('M3 74Q30 64 76 69L119 72L102 84L45 88L7 82Z', gradient(69, 87, '#3a8ab6', '#54ddca'));
  shape('M6 74L39 69L94 70L114 73L77 77L90 79L48 83L24 80L37 78Z', '#165e849a',null);
  line('M8 78h13m7 4h8m6 -5h21m3 6h14m6 -7h23', '#cdfaff', 1.6);
  line('M22 75h7m5 4h18m-2 5h4m10-10h8m2 5h14m9-6h4','#80fff0',.9);
  line('M11 81L43 86L100 83','#91f5ee',1.2);
}

// Bound the caption to the available space, even when the web font is loading.
function sign({ ctx, rect, line }, x, y, width, text, colour = rust) {
  rect(x+1.5, y+2, width, 11, '#301b399e');
  rect(x, y, width, 11, colour, ink, 1.3);
  line(`M${x+.6} ${y+10}v-9.5h${width-1}`, '#ffe696cc', 1);
  ctx.font = '900 9px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = cream;
  ctx.fillText(text, x + width / 2, y + 6, width - 4);
}

function eaves({ shape, line, rect }, left, top, width, height, colour = rust) {
  const right = left + width, foot = top + height;
  rect(left+3, foot-1, width-6, 4, '#39283ba8');
  shape(`M${left} ${foot}l12 -${height}h${width-24}l12 ${height}Z`, colour);
  shape(`M${right-12} ${top}L${right} ${foot}h-26Z`, '#271e4d4d', null);
  for (let x=0; x<width-24; x+=4) {
    const u = x + left + 12, slope = x/(width-24)*24-12;
    line(`M${u} ${top+1}l${slope} ${height-2}`, '#42203384', 1.6);
    line(`M${u-1} ${top+1}l${slope} ${height-2}`, '#ffe39baf', .9);
  }
  for (let y=5; y<height-3; y+=5) {
    const inset = (1-y/height)*12;
    line(`M${left+inset} ${top+y}H${right-inset}`, '#481c3b80', .85);
  }
  line(`M${left+11} ${top}H${right-11}M${left+1} ${foot-2}H${right-1}`, cream, 1.5);
}

function stalls({ rect, oval, line, shape }, x, y, colours) {
  for (const [j,accent] of colours.entries()) {
    rect(x, y, 22, 22, '#412e4a', ink);
    rect(x+1, y, 20, 6, accent, ink);
    rect(x+2, y+1, 12, 3.5, cream);
    for (let i=0; i<3; i++) rect(x+3+i*3.7, y+1.5, 2, 2.5, accent);
    oval(x+17.5, y+3, 2, 2, '#ffdb80');
    line(`M${x+2} ${y+7}h18`, '#ffe39a', 1.2);
    // Cooks peek out over the shelf, with a wok or a row of hanging poultry.
    const a = x + (j%2 ? 6 : 15);
    oval(a, y+13, 4.2, 3.6, j%2 ? '#64c7ae' : '#fbde8d');
    oval(a, y+10, 2.8, 2.8, '#f3ac7e');
    oval(a, y+8.2, 3.5, 1.4, j%2 ? cream : rust);
    if (j%2) {
      shape(`M${x+10} ${y+12}h10q-5 7 -10 0Z`, blue, ink,.8);
      line(`M${x+12} ${y+11}q-2 -3 1 -3m3 3q-1 -1 1 -3`, '#fff9cd', .85);
    } else for (const dx of [4,9]) {
      rect(x+dx,y+7,1,4,cream);
      oval(x+dx, y+11, 2, 2.6, '#e26d3e');
      oval(x+dx-.7, y+10, .7,1,'#ffdb6b');
    }
    rect(x, y+14, 22, 8, '#e6a653', ink);
    rect(x+1,y+15,20,1,cream);
    rect(x+1,y+17,20,4,accent);
    for (let i=0; i<3; i++) oval(x+5+i*6, y+14, 2.7, 1.1, [cream,'#ff9261','#bade56'][i],ink,.45);
    x += 23;
  }
}

function lantern({ oval, line, rect }, x, y, s = 1) {
  line(`M${x} ${y-9*s}v${18*s}`, '#df9131', 1.6*s);
  oval(x,y,4.6*s,5.6*s,'#d72747',ink,.9*s);
  oval(x-.5*s,y,2.8*s,5.1*s,'#ff6d3a');
  oval(x-1.4*s,y-s,1.1*s,2.7*s,'#ffbf59');
  for (const dy of [-6,5]) rect(x-2.5*s,y+dy*s,5*s,1.6*s,'#ffd665',ink,.65);
}

function steps({ line, shape }, centre, y, width) {
  const x = centre-width/2;
  shape(`M${x} ${y}h${width}l5 7h-${width+10}Z`, '#b88470',ink,.9);
  for (const i of [0,1,2]) line(`M${x-i*1.6} ${y+i*2.4}h${width+i*3.2}`,'#ffedbf',1.45);
}

// Edge-on return with oblique window openings and a warm stone coping.
function returnWall({ shape, line }, x, y, width, height, depth, floors) {
  const end = x+width;
  shape(`M${end} ${y}l${depth} 4v${height-5}l-${depth} 1Z`, '#7b5c66',ink,1);
  for (let i=0; i<floors; i++) {
    const top = y + 4 + i*(height-8)/floors;
    line(`M${end+1} ${top}l${depth-2} ${3-i*3/floors}`,'#263c5c',2.6);
    line(`M${end+1} ${top-1}l${depth-2} ${3-i*3/floors}`,'#a8bfcd',.8);
  }
  line(`M${x} ${y}h${width}l${depth} 4`, cream,1.5);
}

export const places = {
  bukit_panjang: place('Hillion Mall and Residences', 'mall', p => {
    const { rect, shape, line, spray } = p;
    for (const [x, y] of [[14,18],[47,4],[82,11]]) {
      rect(x, y, 27, 57, '#f4cc95', ink, 1.7);
      rect(x + 20, y, 7, 56, '#ba7058', ink);
      returnWall(p,x,y,27,50,6,7);
      glass(p, x + 2, y + 4, 16, 42, 2, 7);
      rect(x+19,y,2,41,cream);
      for (let j=0; j<6; j++) {
        const v = y+8+6*j;
        rect(x+1,v,10,2.5,'#f5d8ab',ink,.55);
        rect(x+23,v-4,2,3.8,'#975849');
        if ((j+x)%3 === 1) spray(x+6,v,.26,'#ea5774');
      }
      rect(x+1,y-1,16,3.5,cream,ink,.8);
      rect(x+2,y+1,14,.8,rust);
    }
    shape('M9 45Q45 54 75 44L114 49V75L76 83L9 77Z', '#4a7b82');
    for (let y = 45; y < 65; y += 6) line(`M10 ${y}q34 11 65 0l38 5`, '#f9dc91', 3);
    for (const x of [17,23,29,91,97,103]) {
      rect(x,65,4.8,10,'#243c5b',ink,.65);
      rect(x+1,66,2.8,6,'#ffbe68');
    }
    shape('M76 45L114 49V75L76 82Z','#2723443d',null);
    glass(p, 37, 65, 46, 15, 5);
    shape('M31 66Q60 60 88 65L82 68Q59 65 36 69Z',cream,ink,.95);
    for (let i=0; i<9; i++) spray(16+i*7,47+(i%3),.37,i%2 ? '#f8837f' : null);
    sign(p, 52, 53, 39, 'HILLION', jade);
    spray(13, 78, .94); spray(107, 76, 1, '#ffd754');
    visitor(p,33,80,'#329d95',.94,true); visitor(p,72,81,'#fe8050',.84);
  }),

  cashew: place('Rail Corridor', 'park', p => {
    const { rect, shape, line, spray } = p;
    tree(p, 61, 48, 1.85); tree(p, 37, 63, 1.54); tree(p, 87, 57, 1.36);
    tree(p, 16, 67, 1.44); tree(p, 106, 61, 1.56);
    for (let i=0; i<8; i++) spray(26+i*10,60-(i%3)*3,.75+i%2*.24);
    shape('M6 63L95 56L120 71L84 85H12Z', '#9ebd50');
    shape('M43 60H66Q63 69 92 85H35Q54 72 43 60Z', '#f9cf85');
    shape('M12 57L105 53L95 60L46 64L18 74Z','#26345065',null);
    line('M30 63l6 3m-9 8h10m7 7l5 -2m24 -3l9 2M90 63l-6 4',cream,1.5);
    rect(13, 42, 12, 32, '#bf8e64', ink); rect(98, 37, 11, 36, '#bf8e64', ink);
    for (const [x,y] of [[13,42],[98,37]]) {
      rect(x+8,y,4,32,'#814a42',ink,.8);
      for (let j=0;j<5;j++) line(`M${x} ${y+11+4*j}h10`,'#ffe0aa',1);
    }
    shape('M6 47L115 41V49L6 55Z', '#486375');
    line('M7 39L115 33M7 34L115 28','#c96947',1.3);
    for (let i=0; i<18; i++) line(`M${8+i*6} ${29-i/3}v17`, '#436485',.8);
    for (let i = 0; i < 6; i++) {
      const x = 8 + 18 * i, y = 47 - i;
      line(`M${x} ${y}l9 -18 9 17`, ink, 4.4);
      line(`M${x} ${y-1}l9 -17 9 16`, '#90aaa9');
    }
    line('M6 29L117 23M6 46L115 40', ink, 3);
    line('M6 28L117 22M6 45L115 39M7 53L114 47','#c4dee0',1.15);
    for(let i=0;i<12;i++) rect(9+i*9,49-i*.5,2,2,'#e9c583');
    visitor(p,51,73,'#f04354',.87); visitor(p,60,78,'#ffa734',1.15);
    for (const x of [27,79,91]) spray(x,72+(x%6),.56);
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
    rect(44,13,52,9,'#774946',ink);
    for (let x=47;x<95;x+=6) rect(x,15,3,5,cream);
    eaves(p,40,9,61,7,'#7b5451');
    eaves(p, 5, 21, 113, 25, '#825645');
    for (const x of [15,33,51,71,89,108]) {
      rect(x,47,3,29,'#f5cc8f',ink,.8);
      line(`M${x-2} 49l3 5 5 -6`,'#694932',1.8);
    }
    line('M18 73H106M17 76H106','#885844',1.5);
    shape('M7 46L26 22L45 46Z', cream);
    line('M10 43L26 24L42 43M26 26V45M15 37L26 43L37 37', jade, 2);
    rect(46, 62, 5, 20, '#845341', ink); sign(p, 26, 55, 44, 'WALLACE', jade);
    spray(13, 80, .85); spray(109, 77, 1.08, '#ff8966');
    steps(p,82,75,15);
    visitor(p,68,79,'#d46044',.93,true);
    // Orange oakleaf butterflies at the edge of the Wallace trail.
    for (const [x,y] of [[17,14],[26,8]]) {
      p.oval(x-1,y,2.7,1.4,'#ffbf38',ink,.7,.7);
      p.oval(x+2,y-1,2.8,1.4,'#ff8645',ink,.7,-.7);
      p.oval(x+.5,y+1,.65,1.6,ink);
    }
  }),

  hume: place('Former Ford Factory', 'heritage', p => {
    const { rect, shape, line, spray } = p;
    tree(p, 15, 62, 1.08); tree(p, 103, 67, 1.5);
    shape('M8 75V35H41V23H48V15H75V23H83V35H116V75Z', '#f5d4a0');
    for (const x of [10,84]) {
      glass(p, x, 42, 30, 23, 5, 2);
      line(`M${x} 40h30m-30 28h30`, cream, 3);
    }
    line('M11 36H42V24H49V16H74L80 23M83 36H114','#fff7d0',2.3);
    for (const x of [10,85]) {
      rect(x,67,29,7,'#d89d76');
      for (let u=1;u<29;u+=5) rect(x+u,68,1.3,6,'#cf8561');
      line(`M${x} 39h29`,'#964d42',1);
    }
    rect(45, 25, 34, 50, cream, ink);
    shape('M73 16L80 23V53H74Z','#92567755',null);
    for (const x of [42,46,77,81]) line(`M${x} 26V54`,'#c18456',1.3);
    glass(p, 51, 30, 22, 37, 3, 3, '#d28158');
    rect(39, 55, 46, 6, '#de9a64', ink);
    shape('M39 54L44 51H80L85 54Z',cream,ink,.9);
    line('M41 57H83','#fff1cb',1.3);
    rect(46,61,32,4,'#6c4b5f80');
    glass(p, 50, 61, 24, 15, 2);
    shape('M47 75H77L87 83H37Z', '#c0b3a6'); line('M44 78H81M41 81H84', cream);
    for (const x of [33,90]) {
      rect(x,61,1.6,16,ink);
      p.oval(x+.8,60,2.2,2.5,cream,ink,.9);
      spray(x,78,.6);
    }
    spray(17, 76, 1.08); spray(106, 76, .9, '#eb6483');
    visitor(p,72,78,'#71d3bc',.84);
  }),

  beauty_world: place('Beauty World Centre', 'mall', p => {
    const { rect, line, shape, spray } = p;
    returnWall(p,19,20,72,48,17,6);
    rect(86,13,9,7,'#fbe0ac',ink);
    line('M90 16V7M87 10h6',ink,1.3);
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
    shape('M83 44L112 50V74L83 81Z','#39234e50',null);
    for (const x of [16,20,75,79,85,91,97,103]) rect(x,60,2.2,13,cream);
    line('M13 66H82L110 70M16 74H35M73 76h19','#c26d50',2);
    sign(p, 24, 45, 74, 'BEAUTY WORLD', '#68547b');
    steps(p,52,78,26);
    visitor(p,68,80,'#ff7167',.9,true);
    tree(p,14,78,.88);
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
    line('M17 65H104M19 68H104','#6c3e3b',2);
    for (const x of [34,55,79]) {
      rect(x,48,3,18,'#905345',ink,.7);
      line(`M${x-4} 50l5 6 6 -6`,'#a84036',1.1);
    }
    sign(p, 33, 40, 60, 'BUKIT TIMAH', ink);
    // The signal arm and black counterweight mark the preserved railway.
    rect(13,14,3.5,54,cream,ink);
    rect(14,37,2.5,18,ink);
    line('M15 15l16 -6',ink,5.5);
    line('M15 15l16 -6','#f0443c',3.6);
    line('M27 11l1 3',cream,2);
    p.oval(15,15,3.5,3.5,jade,ink,1.2);
    p.oval(14,14,1.4,1.4,'#91ef7c');
    for (const x of [58,65]) {
      rect(x,61,7,6,'#a34d39',ink,.8);
      rect(x+1,62,1.4,5,cream);
    }
    for (let x = 18; x < 113; x += 10) line(`M${x} 70l-6 14`, '#884f36', 4);
    line('M5 74H118M5 81H118', ink, 4); line('M6 73H117M6 80H117', '#cccac2');
    spray(10, 69, .73); spray(113, 70, .72);
  }),

  sixth_avenue: place('Guthrie House', 'shops', p => {
    const { rect, line, shape, spray } = p;
    shape('M9 75V27H81L115 38V75Z', '#d7976b');
    shape('M9 27L33 18H87L115 38L81 28Z','#fceabf');
    shape('M81 27L115 38V73L81 69Z','#815d61',ink,.9);
    rect(56,14,18,8,'#e5b58c',ink);
    line('M58 17H72M58 20H72','#9a5a49',1.35);
    for (let y = 32; y < 65; y += 11) {
      glass(p, 13, y, 68, 8, 8, 1, '#d4af89');
      line(`M82 ${y+4}l31 9`, blue, 6);
    }
    for (let x=86; x<114; x+=6) line(`M${x} ${34+(x-86)*.31}v29`,'#d89570',1.55);
    for (const y of [30,41,52]) line(`M11 ${y}H81l31 9`,'#fff0b6',1.4);
    rect(41, 24, 13, 48, '#ead7b6', ink);
    for (const x of [43,47,51]) rect(x,26,1.4,26,'#b4785c');
    glass(p, 17, 64, 61, 15, 6);
    sign(p, 29, 55, 68, 'GUTHRIE HOUSE', jade);
    for (const x of [14,74]) {
      shape(`M${x} 61h17l3 7h-23Z`,'#e46250',ink,.8);
      line(`M${x+5} 62l-1 5m8 -5l1 5`,cream,3);
    }
    visitor(p,47,79,'#ff8977',.94,true);
    tree(p, 103, 78, 1.16); spray(16, 78, .85, '#e55574');
  }),

  tan_kah_kee: place('Hwa Chong clock tower', 'campus', p => {
    const { rect, shape, line, oval, spray } = p;
    rect(12, 44, 100, 33, '#fce6bf', ink);
    eaves(p, 5, 26, 114, 19);
    for (const x of [16,27,38,77,88,99]) glass(p, x, 48, 8, 25, 1, 2);
    shape('M46 77V33L50 30V10H74V30L78 33V77Z', cream);
    shape('M46 10L62 2L78 10Z', rust);
    line('M47 11H77M48 32H76M46 57H78','#9a5c49',2.1);
    for (const x of [48,74]) rect(x,35,2,42,'#d5a25e');
    oval(62,21,9.6,9.6,'#fffbdd','#793e34',1.7);
    for (let i=0; i<12; i++) oval(62+7.5*Math.sin(i*Math.PI/6),21+7.5*Math.cos(i*Math.PI/6),.75,.75,ink);
    line('M62 15V21L68 24',ink,1.7);
    oval(62,21,1.4,1.4,'#c3362d');
    for (const x of [50,57,64,71]) rect(x, 35, 3, 22, '#6f4b47', ink);
    shape('M54 78V67A8 8 0 0 1 70 67V78Z', jade);
    line('M13 74H45M79 74H111M15 47H44M80 47H109','#a74036',2.2);
    steps(p,62,76,20);
    for (const x of [33,92]) {
      rect(x-7,75,14,4,'#995055',ink,.8);
      for(const dx of [-5,0,5]) spray(x+dx,75,.43,'#ff7c67');
    }
    spray(15, 77, .91); spray(108, 77, 1);
    visitor(p,51,81,cream,.9); visitor(p,74,80,cream,.85,true);
  }),

  woodlands_north: place('Woodlands Waterfront jetty', 'water', p => {
    const { rect, line, shape, oval } = p;
    shore(p);
    // A fishing float and the hazy Johor shoreline beyond the jetty.
    for (const [x,y,w] of [[12,44,9],[18,32,10],[21,25,6],[93,36,8],[102,41,8]]) {
      rect(x,y,w,57-y,'#7ea5ad','#496e85',.85);
      for(let v=y+2;v<52;v+=4) rect(x+.7,v,w-1.4,1.4,'#ffedc8');
    }
    for (const x of [23,43,69,92]) {
      rect(x,55,6,22,'#776d75',ink);
      rect(x,62,2,12,'#fbd486');
      line(`M${x-2} 77q4 -2 11 0`,'#8bf6ec',1.2);
    }
    shape('M4 57L82 51L120 58V64L40 71L4 63Z', '#ceb497');
    shape('M4 57L40 63L120 58V64L40 71L4 63Z', '#705054',ink,1.2);
    line('M6 60L40 66L116 60','#ffe3a6',1.3);
    rect(29, 35, 61, 23, cream, ink); glass(p, 32, 39, 55, 16, 6);
    eaves(p, 19, 22, 84, 16, '#52909c');
    for (let x = 9; x < 120; x += 12) line(`M${x} 64V53`, ink, 1.7);
    line('M8 52H117M8 57H117', ink, 3);
    line('M8 51H117M8 56H117', cream, 1.5);
    // Life rings strapped to the rail.
    for (const x of [32,86]) {
      oval(x,56,4.7,4.7,'#ef4f38',ink,1.1);
      oval(x,56,2.2,2.2,blue,ink,.7);
      line(`M${x} 52v2m0 4v2m-4 -4h2m4 0h2`,cream,1.5);
    }
    visitor(p,68,62,'#ea7042',1.14);
    line('M69 56Q95 25 111 51L117 71',ink,1);
    oval(115,71,2.2,2.8,'#ec554b');
    for (const x of [10,113]) {
      line(`M${x} 57V31`, ink, 2.5); oval(x, 30, 4, 5, '#ffdd82', ink);
    }
    line('M21 17q4 -4 8 0q4 -5 8 -2M84 11q4 -4 8 0q4 -5 8 -2', blue, 2);
  }),

  woodlands_south: place('Woodlands Health Campus', 'civic', p => {
    const { rect, line, spray } = p;
    for (const [x,y] of [[44,9],[13,24],[72,30]]) {
      returnWall(p,x,y,37,46,9,5);
      rect(x, y, 37, 46, '#dae7c3', ink);
      glass(p, x + 3, y + 5, 31, 39, 5, 5);
      for (let i = 0; i < 4; i++) line(`M${x-1} ${y+6+i*8}h39`, '#f5e4b1', 2.4);
      for (const dx of [4,9,15,22]) spray(x+dx,y+1,.41,dx===9 ? '#fb945f' : null);
      rect(x-1,y,39,3.5,'#fff0b9',ink,.8);
      for (let j=0;j<3;j++) {
        const u = x+6+j*11, v = y+14+j*8;
        spray(u,v,.43);
        rect(u-6,v,12,1.6,cream);
      }
    }
    rect(16, 58, 90, 20, '#52968a', ink);
    glass(p, 37, 60, 44, 18, 6);
    for (const x of [18,32,88,104]) spray(x, 58, .69);
    p.shape('M32 62L42 53H77L88 62V65H32Z','#90d7c4',ink,1.15);
    line('M34 62H86M36 65V77M84 65V77',cream,2);
    // The sheltered patient drop-off and a taxi on its curved driveway.
    p.shape('M53 78l4-6h10l4 4h4v5H50v-3Z','#ffc451',ink,.9);
    p.shape('M55 76l3-3h8l3 3Z',blue,ink,.5);
    for(const u of [55,70]) p.oval(u,81,2,2,ink);
    visitor(p,41,79,'#ec7568',.89);
    spray(26, 79, .96); spray(98, 79, .94);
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
    for (let x=22; x<98; x+=9) line(`M${x+1} 37v5m0 7v5`,'#ffd07f',1.3);
    line('M18 59L47 64L100 57M25 69v4m32-6v6m29-10v10','#ffe49e',1.4);
    // White-throated kingfisher. Long red bill and cobalt flight feathers.
    shape('M43 34L51 21Q49 8 62 7Q78 7 75 22L68 25Q69 37 53 39L39 46Z',p.gradient(8,44,'#b9673c','#69303a'),ink,1.6);
    shape('M59 22L74 20Q72 24 66 25Q66 35 58 36Z',cream,'#652e28',.9);
    shape('M71 14L96 20L71 21Z','#ff6646',ink,1.2);
    shape('M37 43L47 22Q50 14 61 21Q64 31 37 43Z',p.gradient(20,41,'#4df1ee','#1a57ab'),ink,1.1);
    line('M55 24L43 38M58 27L47 36M50 24L44 33','#89eaff',1);
    oval(66,14,3,3,ink,cream,.9);
    oval(65.2,13,1,1,'white');
    line('M56 37l2 3h3m1-4l2 4h2','#f98236',1.5);
    for(const x of [12,97]) shape(`M${x} 77q-9 -14 -4 -24l6 15 7 -11q1 8 -5 19Z`,'#9fca48',jade,.95);
    spray(15, 75, .86); spray(104, 74, 1.06, '#fdd660');
  }),

  lentor: place('Lentor Modern', 'condo', p => {
    const { rect, shape, spray } = p;
    for (const [x, y] of [[49,4],[15,16],[83,12]]) {
      returnWall(p,x,y,26,55,7,8);
      rect(x, y, 26, 57, '#c48754', ink, 1.5);
      glass(p, x + 2, y + 3, 22, 49, 3, 8, '#374e60');
      rect(x+21,y+1,2,49,'#c67c43',ink,.6);
      rect(x-1,y-1,28,3,cream,ink,1);
      for (let j=0; j<8; j++) {
        const v = y + 3 + j*6;
        if (j%3===2) spray(x+4,v,.3);
        rect(x-1,v,15,2,cream,ink,.6);
        rect(x,v+2,15,1.4,'#43364a82');
      }
    }
    shape('M9 59Q64 48 115 60V75Q63 86 9 76Z', '#b87947');
    p.line('M11 60Q61 51 113 60M13 64Q61 54 110 64',cream,1.6);
    for(let i=0; i<9; i++) spray(23+9*i,55+(i-4)**2*.2,.47,i%2 ? '#e96257' : null);
    glass(p, 27, 63, 70, 13, 9, 1, '#ffc86b');
    steps(p,62,76,24);
    visitor(p,44,80,'#eb686b',1,true); visitor(p,87,77,'#fdb836',.79);
    for (const x of [12,26,94,109]) spray(x, 60, .72);
    for (const x of [17,105]) spray(x, 76, .93, '#ff6e78');
  }),

  mayflower: place('Mayflower Market & Food Centre', 'market', p => {
    const { rect, line, oval, spray, shape, gradient } = p;
    // Rear market hall under the Ang Mo Kio flats. A taller central
    // section catches the afternoon sun above the shaded eating area.
    for (const [x,y] of [[20,12],[78,6]]) {
      returnWall(p,x,y,26,35,6,4);
      rect(x,y,26,35,'#fecba3',ink,1);
      glass(p,x+2,y+2,22,27,4,5);
      rect(x+14,y-2,5,30,'#f0886a',ink,.8);
    }
    tree(p,14,60,1.39); tree(p,110,62,1.58);
    rect(10,35,104,41,'#fff4d0',ink,1.65);
    eaves(p,17,17,90,15,'#659582');
    rect(22,32,80,6,jade,ink);
    for (let x=24; x<99; x+=6) rect(x,33,2,4,cream);
    eaves(p,3,38,117,14,'#399689');
    stalls(p,16,53,['#f75954','#62c3b5','#f6a526','#e6608d']);
    for (const x of [12,39,85,111]) {
      rect(x-1.5,52,3.5,23,'#fff1ad',ink,.85);
      rect(x-1.5,65,3.5,10,'#ba4843',ink,.75);
    }
    shape('M36 40L61 22L89 40Z',gradient(23,40,'#f7dc9c','#fff4d8'),ink,1);
    line('M32 40L61 20L92 40',ink,4);
    line('M32 39L61 19L92 39','#fcb961',2);
    for (let i=-2;i<=2;i++) rect(60+i*4,28+Math.abs(i)*2,2.5,10-Math.abs(i)*2,jade);
    sign(p,31,40,63,'MAYFLOWER','#b13546');
    for (const x of [11,111]) lantern(p,x,55,.95);
    // A provision stall with two piles of fruit in slatted crates.
    for(const [x,col] of [[7,'#ffc323'],[17,'#86d633']]) {
      for(const [dx,dy] of [[4,0],[7,0],[2,3],[5,3],[9,3]]) oval(x+dx,65+dy,2.2,2.2,col,ink,.55);
      rect(x,69,11,6,'#be643e',ink,.9);
      line(`M${x+1} 70h9m-9 3h9`,'#ffc060',1);
    }
    for (const x of [40,84]) {
      oval(x,83,13,2,'#48284259');
      rect(x-1.5,74,3,8,blue,ink,.75);
      oval(x,74,10,3.3,'#f5844f',ink,.95);
      oval(x,73,9,2.2,'#ffd89f');
      shape(`M${x-4} 71h8q-4 6-8 0Z`,'#fff8d9',ink,.8);
      line(`M${x+1} 71l4 -5m-6 5l2-5`,'#e64d46',.85);
      for (const dx of [-8,8]) {
        rect(x+dx-1,79,2,4,ink);
        oval(x+dx,79,4.6,2.1,'#e54c42',ink,.85);
        line(`M${x+dx-2} 78h4`,'#ffd09d',1);
      }
    }
    visitor(p,58,82,'#318699',1.24,true);
    visitor(p,66,81,'#ff8261',.79);
    visitor(p,101,77,'#84d98c',.9,true);
    spray(10,80,.71,'#f35e72'); spray(111,78,.79);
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
    // Swept rows of glazed barrel tiles with gilded finials.
    for (const [x,y,w] of [[21,13,82],[6,36,112]]) {
      for (let i=-5; i<=5; i++) {
        const v = i/5, u = v*(w/2-14), top = y+6-6*(1-Math.abs(v));
        const edge = y+18-Math.abs(v)**2*4;
        line(`M${62+u*.57} ${top}Q${62+u*.77} ${y+13} ${62+u} ${edge}`,'#bd552b',1.5);
        line(`M${61+u*.57} ${top}Q${61+u*.77} ${y+13} ${61+u} ${edge}`,'#ffdd61',.98);
        oval(62+u,edge+1,1.5,1.1,'#ffed72','#80312e',.65);
      }
      for (const d of [1,-1]) {
        const u = 62+d*(w/2-2);
        shape(`M${u} ${y+3}q${d*2} -9 ${-d*5} -10q${d*4} 6 ${-d*4} 7Z`,'#ffd054','#801f25',.9);
        line(`M${u} ${y+3}q${-d*17} 6 ${-d*(w/2-23)} -6`,'#fff09b',2.2);
      }
    }
    for (const x of [26,43,60,77,94]) {
      rect(x,55,4,21,'#c62936',ink,.8);
      rect(x,55,1.5,19,'#fc8155');
      rect(x-1,56,6,2,'#ffc634',ink,.65);
      rect(x-1,72,6,3,cream,ink,.65);
    }
    for (const x of [21,101]) lantern(p,x,58,1.15);
    for (const x of [46,54,62,70,78]) rect(x-1,34,2,5,cream);
    oval(62,6,2.6,3.9,'#ffcf47',ink,1);
    rect(54,9,16,2,'#fff6af','#b46834',1);
    rect(51, 47, 22, 9, ink, '#f9be4b', 2);
    for (const x of [55,61,67]) rect(x, 49, 3, 5, '#ffcf5b');
    steps(p,62,76,34);
    for (const x of [35,89]) {
      rect(x-2,68,4,12,'#e6cab0',ink,.75);
      shape(`M${x-6} 67l6 -6 6 6Z`,'#c58243',ink,.95);
      rect(x-3,67,6,4,'#ffd254',ink,.8);
      spray(x,81,.72,'#e14769');
    }
    line('M48 80H76','#fff1d5',1);
    spray(18, 76, 1.07); spray(106, 78, 1.11, '#ff5e72');
  }),

  upper_thomson: place('Thomson Plaza', 'mall', p => {
    const { rect, shape, line, spray } = p;
    tree(p,24,41,1.2); tree(p,93,46,1.27);
    rect(37,16,37,9,cream,ink);
    rect(40,18,31,5,'#386480');
    shape('M8 72V33L21 21H84L114 33V74L88 79H8Z', '#e1bd9b');
    glass(p,26,26,60,38,14,3);
    for (const y of [27,40,53]) {
      shape(`M8 ${y+7}L24 ${y}H85L114 ${y+8}v8L85 ${y+8}H23L8 ${y+15}Z`, '#995747');
      line(`M10 ${y+8}l14 -7h61l27 8`, '#ffc285', 2);
    }
    rect(24, 28, 17, 46, '#ffe6ae', ink); glass(p, 27, 32, 11, 38, 2, 4);
    glass(p, 45, 61, 48, 17, 6);
    shape('M84 22L114 33V74L84 77Z','#4e345346',null);
    for (const y of [34,47,60]) line(`M10 ${y+8}l13 -7h61l28 8`,'#fff2c7',1.6);
    sign(p,41,45,69,'THOMSON PLAZA',blue);
    shape('M39 64L46 58H91L101 64Z','#72c8c3',ink,.9);
    line('M39 64H101M42 64V76M97 64V74',cream,1.6);
    steps(p,66,76,29);
    visitor(p,38,78,'#ef7161',1,true);
    visitor(p,89,77,'#8ac998',.92);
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
    shape('M41 40L62 18L80 38L65 39L54 51H41Z','#33748a36',null);
    for (const x of [44,69]) {
      rect(x,57,11,19,'#213846');
      line(`M${x} 61h10m-10 11h10m-6 -14v14`,'#74aca8',1.1);
    }
    for(const x of [18,33,84,103]) {
      rect(x,38,2.5,37,ink);
      line(`M${x+1} 61l4 -6`,ink,2);
    }
    rect(55,56,14,20,'#96563f',ink,2);
    rect(58,59,8,5,'#ffd37e',ink,.9);
    line('M62 59V75M59 63H65','#633528',1.2);
    p.oval(65,68,1,1,cream);
    steps(p,62,75,17);
    for(const x of [25,92]) {
      rect(x-1,50,11,3,'#79483f',ink,.6);
      for(const dx of [1,5,9]) spray(x+dx,50,.3,'#fa537d');
    }
    spray(15, 78, .92); spray(36, 78, .74, '#d6446c'); spray(102, 79, 1.27);
  }),

  napier: place('Tanglin Gate', 'park', p => {
    const { line, rect, oval, shape, spray } = p;
    tree(p, 18, 69, 1.67); tree(p, 106, 69, 1.7);
    for (const [x,y,s] of [[37,56,1.26],[51,51,1.17],[78,54,1.37],[91,63,1.52]]) tree(p,x,y,s);
    for (const x of [32,44,52,66,80,87]) spray(x,60-x%9,.74,x%3 ? '#fba7b0' : null);
    shape('M31 82L58 46L67 47L98 83Z', '#eac28b', '#b6806b');
    line('M54 60h17M45 69h32M31 78h58','#fff2b0',1.3);
    line('M42 80L61 58M81 80L64 58','#bfa16c',.8);
    for (const x of [21,93]) {
      rect(x, 30, 10, 48, '#eac08c', ink);
      rect(x-2, 29, 14, 5, cream, ink);
      oval(x+5,24,5,5,'#ffefb3',ink);
      oval(x+4,22,2.5,2.5,'#fffbea');
      rect(x+7,35,3,41,'#a77354');
      rect(x-1,60,12,11,'#edac67',ink,1);
      line(`M${x+2} 35v21m-4 -25h13`,cream,1.6);
    }
    // Curled botanical ironwork and gilded leaves.
    line('M31 38Q62 13 93 38M31 46Q62 21 93 46M31 72H93M62 26V72', jade, 3);
    for (let x = 34; x <= 90; x += 7) {
      const top = 26 + (x-62)*(x-62)/76;
      line(`M${x} ${top}V71m0 -14q-8 -5 -3 -11m3 17q9 -4 4 -10`, jade, 1.7);
      oval(x, top-2, 2, 3.4, '#ffbf46', ink, .7);
      oval(x+3, 52, 2.5, 5, '#b7cb47', jade, .8, .44);
    }
    line('M33 38Q62 16 91 38M32 69H93','#f7dd74',1.4);
    // Brass floral medallion at the meeting of the gate leaves.
    oval(62,48,8.4,8.4,'#114e43',ink,1.3);
    for (let i=0; i<5; i++) {
      const a=i*Math.PI*.4;
      oval(62+4*Math.sin(a),48-4*Math.cos(a),1.9,3.6,'#ffce48','#974733',.55,a);
    }
    oval(62,48,2.1,2.1,cream);
    spray(21,77,1.18,'#e862b9'); spray(105,79,1.19,'#ffaf57');
    spray(32,80,.73,'#ffaf57'); spray(89,81,.64,'#e659ad');
  }),

  orchard_boulevard: place('Tanglin Mall', 'mall', p => {
    const { shape, line, rect, spray } = p;
    tree(p,92,57,1.46); tree(p,107,58,1.03);
    shape('M9 77V29H98L114 42V76Z','#f3cd9a');
    shape('M64 29L74 21H93L101 29Z','#bf6442',ink,.95);
    line('M68 28H99M71 25H96','#ffc572',1.2);
    for (const y of [33,48,63]) glass(p, 13, y, 89, 11, 10, 1, '#f2b973');
    shape('M20 20Q42 10 64 20V69Q42 77 20 69Z', '#bd785a');
    for (const y of [24,37,50]) {
      line(`M21 ${y}q21 -7 42 0`, cream, 4);
      line(`M24 ${y+6}q18 -6 36 0`,blue,6);
      line(`M25 ${y+5}q17 -6 34 0`,'#8fd5d3',1.4);
      for (const dx of [30,38,46,54]) rect(dx,y+.5+(dx-42)**2/67,1.4,6,cream);
    }
    rect(54, 57, 54, 21, '#ffe0b7', ink);
    glass(p, 58, 59, 44, 19, 5);
    shape('M49 62L57 54H102L112 62Z','#f1b670',ink,1.1);
    line('M49 62H111M54 64V77M104 64V77','#ffeaab',1.8);
    for (const x of [23,31,39,47]) {
      p.oval(x,69,3.6,5.8,'#793849',ink,.7);
      rect(x-1,65,2,6,'#ffbc6f');
    }
    sign(p,38,48,73,'TANGLIN MALL','#92546e');
    steps(p,76,77,24);
    visitor(p,56,81,'#ff7299',1,true); visitor(p,90,79,'#296f81',1.1);
    tree(p, 18, 78, 1.1); spray(105, 77, 1.02, '#f75173');
  }),

  great_world: place('Great World City', 'towers', p => {
    const { rect, shape, line, spray } = p;
    for (const x of [18,68]) {
      shape(`M${x} 62V9l29 -4 10 5v52Z`, '#dbc79d');
      glass(p, x+3, 13, 26, 47, 4, 8, '#d6dcc3');
      rect(x+31, 13, 6, 46, '#587b88', ink);
      for(let j=0; j<7; j++) {
        const top = 15 + j*6;
        line(`M${x+31} ${top}l6 2`,'#9ed0cb',1.1);
        rect(x+3,top+1,26,.9,'#c8e3ce6b');
      }
      shape(`M${x+3} 13h26l-26 26Z`,'#f6ffff36',null);
      rect(x+31,10,1.5,38,'#8b6656');
      line(`M${x+2} 11l27 -4 9 4`,'#fcf5ca',2);
    }
    shape('M7 51Q30 42 71 53L116 46V76Q86 85 7 76Z', '#f6bf7c');
    glass(p, 12, 59, 99, 16, 12);
    line('M10 53Q36 44 72 55L114 49','#a36144',3);
    line('M10 52Q36 43 72 54L114 48','#fff6ce',1.5);
    for (let i=0; i<5; i++) spray(14+i*8,50+i%3,.49,i%2 ? '#eb617f' : null);
    for(const x of [16,26,97,107]) rect(x,55,2.5,20,'#e7b972',ink,.5);
    shape('M39 75V53L70 49L89 57V78H39Z', '#b87248');
    glass(p, 48, 62, 32, 16, 4);
    shape('M43 64L49 57H78L86 64Z',cream,ink,.9);
    sign(p,33,50,59,'GREAT WORLD','#354865');
    steps(p,64,76,22);
    // A city cab by the entrance.
    shape('M20 74l5 -1 5 -5h10l5 5 3 1v5H20Z','#319acc',ink,1.15);
    shape('M28 73l3 -4h8l3 4Z','#eaffdf',ink,.75);
    rect(33,66,5,2,'#ffb32f',ink,.7);
    for(const x of [26,42]) p.oval(x,79,2.4,2.4,ink);
    visitor(p,91,80,'#f8bd4e',1,true);
    spray(11, 77, .79, '#ff7c7c'); spray(108, 78, .97);
  }),

  havelock: place('The Warehouse Hotel', 'heritage', p => {
    const { rect, line, oval, shape } = p;
    tree(p,28,60,1.32); tree(p,98,55,1.32);
    // The three sawtooth gables have a second, receding ridge.
    for (const x of [26,62,98]) {
      shape(`M${x} 19l10 -7 17 16v28h-10V37Z`,'#874b43',ink,1.25);
      for (const dx of [3,8,13]) line(`M${x+dx} ${19+dx}l9 -6`,'#f69b59',1.2);
    }
    shore(p);
    for (const x of [8,44,80]) {
      shape(`M${x} 70V38l18 -18 18 18v32Z`, '#f6e6c8');
      line(`M${x-1} 38l19 -19 19 19`, '#82493e', 3.5);
      oval(x+18, 34, 4, 4, ink, '#c09579', 1.7);
      rect(x+3, 40, 30, 3, '#dcb59e');
      line(`M${x+2} 39L${x+18} 23L${x+34} 39`,'#c59568',1.2);
      line(`M${x+15} 34h6m-3 -3v6`,'#b78c73',1);
      for (const dx of [4,20]) {
        glass(p,x+dx,46,12,23,2,3,ink);
        rect(x+dx+2,57,1.5,10,'#ffe5a1');
        rect(x+dx+7,57,1.5,10,'#ffaf53');
      }
      rect(x+33,39,2,30,'#8f5858');
      line(`M${x+1} 42h31`,cream,1.2);
      for (const dx of [9,26]) line(`M${x+dx-4} 75h8m-6 3h10m-10 3h4`,'#fdcc89',1.1);
    }
    line('M6 71H118', '#875140', 3.2);
    for (const x of [11,33,91,113]) {
      rect(x,58,2,14,ink);
      oval(x+1,58,2,2.8,'#ffc561',ink,.9);
    }
    line('M9 65H115',ink,1);
    shape('M42 80H76L70 85H48Z','#b53b37',ink,.85);
    shape('M49 80v-6h21v6Z',jade,ink,1);
    for (const x of [51,57,63]) rect(x,75,4,4,cream);
    line('M47 74H72','#ff9c44',2);
  }),

  maxwell: place('Maxwell Food Centre', 'market', p => {
    const { shape, oval, line, rect, spray } = p;
    // A backdrop of Chinatown terraces and apartment blocks.
    returnWall(p,32,9,27,40,5,7);
    rect(32,9,27,40,'#e9b1a2',ink); glass(p,35,12,21,32,3,5);
    rect(70,14,17,18,'#fad399',ink);
    glass(p,72,15,13,16,3,3);
    rect(9,22,25,16,'#8fcec2',ink);
    eaves(p,5,13,35,10);
    glass(p,13,24,17,9,3);
    tree(p, 93, 45, 1.16);
    rect(12, 38, 100, 35, '#f6ddae', ink);
    eaves(p, 4, 27, 116, 21);
    stalls(p, 16, 50, ['#59977a', '#3975a0', '#ed8247', '#5fb4b1']);
    shape('M32 49L62 24L92 49Z', cream, ink, 1.8);
    line('M29 47L62 20L95 47', '#9b4635', 4);
    line('M41 44L62 27L84 44','#b45334',1.5);
    for (const x of [52,57,62,67,72]) {
      const y = 29+Math.abs(62-x)*.91;
      line(`M${x} ${y}V41`,jade,2.4);
    }
    for (const x of [12,39,85,110]) {
      rect(x-1.5,49,3,22,cream,ink,.85);
      rect(x-1.5,65,3,7,'#bd513c');
    }
    sign(p,39,40,47,'MAXWELL',jade);
    for(const x of [13,31,94,111]) lantern(p,x,50,.81);
    visitor(p,47,79,'#fb635e',1.12);
    visitor(p,76,80,'#6bcca8',1.08,true);
    for (const x of [32,62,92]) {
      rect(x - 2, 74, 4, 8, ink); oval(x, 74, 10, 3.8, '#f19b57', ink);
      for(const d of [-6,6]) oval(x+d,81,4.6,2.5,'#df7042',ink,.9);
      oval(x-1,73,5,2.5,'#f4f6db',ink,.6);
      oval(x-2,72,3,1.9,cream);
      oval(x+1,73,1.7,1.1,'#bc492c');
      rect(x+4,69,3,4,'#72c6ac',ink,.7);
      line(`M${x+6} 68l1 -3`,'#f87271',1);
    }
    spray(11, 76, .7); spray(113, 73, .74);
  }),

  shenton_way: place('Lau Pa Sat', 'market', p => {
    const { rect, shape, line, oval, gradient } = p;
    // Office towers frame the iron roof in the business district.
    for (const [x,y,w] of [[13,22,16],[31,9,12],[82,15,16],[100,26,12]]) {
      shape(`M${x} 51V${y}l${w-4} -3 4 4V51Z`,'#446581','#373d5b',1);
      for (let v=y+2; v<46; v+=4) rect(x+1,v,w-5,1.9,v%3 ? '#97c6d8' : '#fed680');
    }
    shape('M9 51L27 45H97L115 51V72L91 79H33L9 72Z',gradient(51,77,'#312945','#cd6641'));
    for (const x of [13,29,45,61,77,93]) {
      shape(`M${x} 74V57q7 -10 14 0V74h-2V58q-5 -7 -10 0v16Z`, cream, '#936744', .75);
      oval(x+7,61,2.6,3.7,'#ffb83e');
      oval(x+7,60,1.4,2.1,cream);
      line(`M${x+1} 68h13m-10 -12l3 -3 3 3m-10 13h13`,'#ffd895',.86);
      rect(x+1,66,11,4,'#9d5038',ink,.5);
    }
    shape('M5 46L47 27H77L119 46L92 54H32Z', gradient(26,54,'#609f9f','#205563'));
    line('M6 46L33 52L50 27M118 46L91 52L74 27M33 52H91M62 52V30M16 46L49 28M108 46L75 28', cream, 1.8);
    for(let i=0; i<7; i++) line(`M${38+8*i} 51L${50+4*i} 31`,'#8ad2b8',1.1);
    for(let i=0; i<19; i++) {
      const offset = Math.abs(i-9);
      oval(8+6*i,53-Math.max(0,offset-5)*1.6,1.9,1.7,cream,'#a6764c',.55);
    }
    rect(50,13,24,21,'#e3ac6c',ink);
    shape('M44 16Q60 10 62 2Q64 10 80 16Z', jade);
    oval(62, 24, 8, 8, cream, ink, 1.5); line('M62 18V24L67 26', ink, 1.8);
    for(let i=0; i<12; i++) oval(62+6.7*Math.cos(i*Math.PI/6),24+6.7*Math.sin(i*Math.PI/6),.6,.6,ink);
    line('M47 16H77M49 33H75','#ffcd6d',1.9);
    visitor(p,47,79,'#49bc98',1.11); visitor(p,79,80,'#fa8366',1.02);
    for (const x of [31,62,93]) {
      rect(x-2,74,4,8,ink); oval(x,74,11,3.4,'#e7c699',ink);
      oval(x-2,73,4.4,2.6,cream,ink,.6);
      for (const i of [-3,0,3]) {
        line(`M${x-6+i} 73l7 -4`,'#833a24',1.4);
        line(`M${x+i} 70l3 -2`,'#f9cf7d',.8);
      }
      for (const d of [-7,7]) oval(x+d,80,3.6,2.1,'#d84c38',ink,.8);
    }
  }),

  marina_south: place('Marina Barrage', 'water', p => {
    const { shape, line, oval, gradient } = p;
    shore(p);
    // A low, distant line of towers seen over the rooftop lawn.
    for (const [x,y,w] of [[13,23,12],[25,14,10],[36,19,8],[46,25,11],[100,29,9]]) {
      shape(`M${x} 46V${y}l${w-3} -3 3 4V46Z`,'#8ebaca','#346789',.8);
      for(let j=y+2;j<38;j+=4) p.rect(x+1,j,w-4,1.4,'#e3f6de');
    }
    shape('M9 49L35 33L101 37L114 55V70L35 74L9 65Z', '#b8b8b4');
    glass(p, 28, 54, 78, 13, 12);
    shape('M6 54Q0 35 47 30Q105 25 115 49Q126 75 68 79L22 75Q15 73 28 69Q71 71 84 55Q88 46 61 45Q43 45 36 56Z',
      gradient(30,79,'#cbdf66','#5ab044'));
    line('M12 43Q64 19 106 42Q129 68 67 76L27 74', cream, 2);
    shape('M12 52Q39 39 81 48Q64 40 31 45Z','#76ad42',null);
    line('M33 71Q70 75 88 57Q95 48 83 44M10 49Q31 29 83 39','#468348',1.5);
    line('M8 54Q34 45 41 47M22 76Q69 85 102 68','#f7dc83',1.6);
    for(const [x,y] of [[21,45],[88,40],[71,71],[103,56],[55,74]]) {
      line(`M${x} ${y}l2 -3m1 4l2 -2`,'#e1ee75',1);
    }
    shape('M79 68L91 63L99 66L88 71Z','#f56151',ink,.7);
    line('M83 67l8 2m-5 -4l8 2',cream,1);
    visitor(p,50,44,'#fe645b',.9);
    visitor(p,59,43,'#3b73a7',.72);
    visitor(p,82,68,'#55bec4',.8);
    line('M52 41Q83 29 92 9', ink);
    shape('M80 10L94 3L103 12L90 25Z', '#ef6a56');
    shape('M80 10L94 3L90 25Z', '#ffdc5b', null);
    line('M90 25q6 7 14 1t12 0', '#d9435e', 1.8);
    line('M81 10L102 12M94 4L90 24',cream,.85);
    shape('M67 15l7 -3 4 4 -7 8Z','#5cc7d1',ink,.8);
    line('M71 24q3 4 7 2','#eb6a52',1.1);
    oval(36,45,6,2,'#add43c');
  }),

  gardens: place('Flower Dome and Cloud Forest', 'park', p => {
    const { shape, line, spray, gradient, oval } = p;
    // Branching garden towers behind the overlapping glass shells.
    for(const [x,y,s] of [[76,13,.64],[109,12,.76],[93,7,1]]) {
      const w = 16*s;
      shape(`M${x-4*s} 59Q${x} ${y+15} ${x-w} ${y}h${2*w}Q${x} ${y+15} ${x+4*s} 59Z`,
        gradient(y,y+33,'#f571b8','#494476'),'#532f67',1);
      for(const dx of [-15,-8,0,8,15]) line(`M${x+dx*s} ${y}Q${x-dx*.18} ${y+16} ${x+dx*.2} 45`,'#ffc774',.9);
      oval(x,y,w,4*s,'#ac51a0','#582958',1.15);
      oval(x,y-.35,w*.82,2.5*s,'#573569','#ffaf9a',.8);
      spray(x,y+20,.42,'#eb6cab');
    }
    shape('M9 71Q10 17 38 6Q69 -3 82 70Z', gradient(9,70,'#afffff','#0e5da1'), ink, 2);
    // Cascade and mountain foliage show through the Cloud Forest ribs.
    shape('M12 67Q11 38 29 27L36 19Q53 42 66 65Z',gradient(23,65,'#36b994','#154f6a'),null);
    for (const [x,y,s] of [[25,37,.72],[34,28,.65],[49,45,1],[22,54,.73],[29,63,.91]]) spray(x,y,s);
    shape('M34 26Q39 24 43 28Q38 46 48 63H28Q36 52 34 26Z',gradient(27,61,'#b1fcf6','#419adf'),null);
    line('M36 28Q38 48 33 59M40 29Q37 48 43 57','#e0fffac9',1.4);
    shape('M12 64Q17 19 39 8L50 9L14 61Z','#f3ffff67',null);
    for(let y=19; y<70; y+=10) {
      const half = 19+(y-19)*.32;
      line(`M${44-half} ${y+1}q${half} -7 ${half*2} 1`,'#34799d',.99);
    }
    for(let x=14; x<76; x+=7) {
      line(`M${x} 69Q${x-5} 21 40 7`,'#27688b',2.6);
      line(`M${x-.55} 69Q${x-5.55} 21 40 7`,'#efffe8',1.25);
    }
    line('M10 63Q13 17 38 7Q49 2 58 13','#fffce9',1.6);
    shape('M29 72Q37 28 72 25Q105 21 119 68Q76 85 29 72Z',gradient(23,77,'#bcfff0','#2868b0'),ink,2);
    shape('M33 69Q40 54 58 55Q66 41 79 59Q98 48 115 65Q69 77 33 69Z','#1d7781',null);
    for(const [x,y] of [[49,65],[62,60],[86,67],[99,61]]) spray(x,y,.59,'#ff8db4');
    shape('M41 50Q54 27 79 27L93 29L49 74L37 71L75 31Z','#e6fffd65',null);
    line('M55 34Q76 39 94 32M41 46Q75 54 109 42M34 60Q78 69 114 55','#286991',1.2);
    for (let x=35; x<117; x+=8) {
      const dy = Math.abs(x-77)/7;
      line(`M${x} ${77-dy}Q${x-8} 40 77 26`,blue,2.85);
      line(`M${x-.5} ${77-dy}Q${x-8.5} 40 77 26`,'#edfff5',1.48);
    }
    line('M31 71Q69 83 118 66M39 48Q53 26 76 25Q94 24 105 39',cream,1.8);
    line('M18 76Q52 92 103 75','#316d66',3);
    for (const [x,y,s,col] of [[12,75,.86,'#ff586c'],[26,77,.97,'#ffb545'],[39,80,.72,'#b65bea'],[80,81,.71,'#fb6479'],[95,78,.9,'#ffd455'],[110,76,.81,'#fd84a5']]) spray(x,y,s,col);
    visitor(p,57,82,'#e4584e',.9); visitor(p,64,82,'#ffdb6c',.66);
  }),

  founders_memorial: place('Founders’ Memorial', 'civic', p => {
    const { shape, line, gradient, spray } = p;
    tree(p, 27, 59, 1.4); tree(p, 106, 61, 1.27);
    // A winding line of clustered canopy trees above the walkway.
    for(const [x,y] of [[40,42],[52,39],[65,34],[77,29],[90,25]]) {
      tree(p,x,y,.73); spray(x-8,y-7,.57);
    }
    shape('M4 75Q36 63 54 33L101 22L111 74Z','#dab188');
    shape('M10 76Q63 57 107 29L112 72Z', '#365775');
    for (let x = 39; x < 112; x += 5) line(`M${x} ${85-x*.51}V72`, '#f9ddb1', 1.7);
    shape('M3 70Q32 56 45 32L105 18L110 25Q56 54 33 74L4 76Z', gradient(19,72,'#b1d542','#468d53'));
    line('M5 72Q42 54 51 36L103 22',cream,2);
    line('M32 71Q55 51 106 23','#306c54',2);
    line('M24 75Q53 54 107 27','#ffd089',1.5);
    for(const u of [56,66,76,86,96]) {
      line(`M${u} ${46-(u-56)*.4}l4 -4`,'#d2e663',1.2);
    }
    visitor(p,49,71,'#fe862b',.9); visitor(p,56,70,'#ffcf6d',.72);
    shape('M12 83Q61 78 90 48L119 42Q84 87 12 83Z', '#8cc645');
    line('M24 82Q70 80 95 51L114 46', '#f8d5a3', 2);
    for(const x of [44,51,67,74,82]) spray(x,86-(x-41)**2*.009,.41,x%2 ? '#f9736d' : null);
    visitor(p,82,60,'#c43542',.75);
    spray(15,75,.83); spray(108,73,.98,'#ffc354');
  }),

  tanjong_rhu: place('Tanjong Rhu Suspension Bridge', 'water', p => {
    const { line, shape, rect, spray } = p;
    shore(p);
    for(const [x,y,w] of [[11,35,8],[37,30,12],[52,37,12],[67,23,13],[102,31,8]]) {
      shape(`M${x} 63V${y}l${w-3} -3 3 4V63Z`,'#79a7ba','#4e748d',.9);
      for(let v=y+2; v<55; v+=4) rect(x+1,v,w-4,1.4,'#d4ede6');
    }
    for(const x of [14,38,48,62,76,86,107]) spray(x,58,.68);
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
    line('M4 56Q63 62 120 56',cream,2);
    line('M6 61Q62 68 119 61','#894853',1.5);
    for (const x of [22,90]) {
      line(`M${x+3} 26V57M${x-1} 64h12M${x-1} 69h12`,'#ffc770',1.5);
      line(`M${x-8} 77h22m-17 3h13`,'#adffec',1.4);
    }
    visitor(p,51,59,'#ff7b62',.72); visitor(p,59,60,'#ffd469',.9);
    shape('M54 78h33l-6 4H61Z','#ff6a35',ink,.8);
    visitor(p,69,78,'#e97342',.74);
    line('M65 72l13 10',ink,1.6);
    spray(11, 68, .77); spray(112, 66, .82);
  }),

  katong_park: place('Fort Tanjong Katong', 'park', p => {
    const { shape, line, spray } = p;
    tree(p,49,51,1.9); tree(p,83,53,1.73);
    for (const [x,s] of [[16,1.1],[34,1.5],[64,1.3],[99,1.68]]) tree(p,x,61,s);
    for(const x of [19,33,44,61,79,104]) spray(x,(p.ctx.worldGardens ? 61 : 50)-x%5,.7);
    shape('M3 70Q20 43 61 47L109 53L119 73L81 85L19 80Z', '#80b755');
    shape('M12 66L49 49L107 58L80 80L27 76Z', '#795647');
    shape('M17 63L48 47L109 56V71L55 65L20 78Z', '#b28264');
    shape('M15 61L48 45L112 54L105 59L51 53L21 67Z', '#ecd1a3');
    for (const y of [55,60]) line(`M24 ${y+13}l29 -12 51 7`, '#624943');
    for (let x = 33; x < 101; x += 12) line(`M${x} ${53+Math.abs(x-50)*.14}v9`, '#7e5647');
    shape('M24 76L53 64L99 70L80 79L34 78Z','#492f36',null);
    line('M19 62L49 47L108 55M55 54L106 60M23 68L51 55','#ffdfab',1.8);
    for(let i=0;i<8;i++) {
      line(`M${52+i*7} ${54+i}v5m3 0v5`,'#66463e',.8);
      line(`M${57+i*6} ${58+i*.8}h3`,'#ffc893',.7);
    }
    p.rect(26,44,2,16,ink);
    shape('M18 49L22 42H39L35 49Z',cream,ink,1);
    line('M23 44H36M22 47H31','#985330',1.1);
    visitor(p,91,53,'#ef6c4f',1.1);
    spray(12,76,.8); spray(104,77,.98,'#ffc347'); spray(76,80,.64);
  }),

  tanjong_katong: place('Koon Seng Road terraces', 'heritage', p => {
    const { shape, rect, line, oval, spray } = p;
    for (const [x,colour,trim] of [[8,'#e78da8','#a84c62'],[44,'#75c3bc',jade],[80,'#e6b26e','#b76b3c']]) {
      rect(x, 25, 36, 52, colour, ink, 1.55);
      shape(`M${x} 27V15q5 5 11 0q7 -13 14 0q5 5 11 0v12Z`, colour);
      shape(`M${x+26} 26l10 -7v58H${x+29}Z`,'#4c315d26',null);
      line(`M${x+2} 18q5 4 10 -1q6 -10 12 0q5 5 10 1`,cream,1.3);
      for (const dx of [5,31]) {
        oval(x+dx,20,2.5,2.4,cream,trim,.6);
        oval(x+dx,20,1.1,1.1,trim);
      }
      oval(x+18,17,4,4,cream,trim);
      for(let j=0; j<5; j++) {
        const a=j*Math.PI*.4;
        oval(x+18+2*Math.sin(a),17-2*Math.cos(a),1.1,1.85,trim,null,0,a);
      }
      oval(x+18,17,1,1,'#ffe251');
      rect(x+1, 23, 34, 3, cream);
      for (const dx of [3,14,25]) {
        rect(x+dx, 29, 8, 16, trim, cream, 1.6);
        for (let y=32;y<45;y+=3) line(`M${x+dx+1} ${y}h6`, '#bdebca');
        const t = x+dx+4;
        shape(`M${t-4} 30q4 -5 8 0Z`,cream,trim,.65);
        oval(t,50,3.2,3.2,cream,trim);
        shape(`M${t} 47l2.1 3 -2.1 3 -2.1 -3Z`,trim,null);
        rect(t-5,44,10,1.8,cream,trim,.55);
      }
      line(`M${x+1} 55h34`, cream, 3);
      rect(x+4, 60, 12, 17, trim, ink);
      glass(p,x+20,59,11,11,2,2);
      line(`M${x+10} 61v15m-5 -7h10m-12 -11h29`,cream,1);
      for (const dx of [19,23,27,31]) {
        rect(x+dx-1,72,3,4,cream,trim,.45);
        oval(x+dx+.5,74,.95,1.2,jade);
      }
      line(`M${x+1} 26v50m33 -50v50`,cream,1.6);
      lantern(p,x+17,61,.55);
      for (const dx of [5,14,23,32]) rect(x+dx-2, 79, 6, 3, '#ede1b0', ink, .6);
    }
    for (const x of [10,40,76,111]) {
      rect(x-3,74,7,6,rust,ink,.6);
      spray(x,75,.51,'#e34275');
    }
    visitor(p,59,81,'#ffcb3c',.93,true);
    spray(9,79,.6,'#d8266c'); spray(111,80,.76);
  }),

  marine_parade: place('Parkway Parade', 'mall', p => {
    const { rect, line, shape, spray } = p;
    // The coastal shopping podium with a shaded arcade at its foot.
    for(const [x,y,w] of [[15,27,13],[29,18,18],[91,26,16]]) {
      rect(x,y,w,26,'#dca58e',ink,.97);
      glass(p,x+1,y+3,w-3,17,3,4);
      rect(x-1,y-2,w+2,3,cream,ink,.65);
    }
    shape('M42 58V8L80 4L94 10V58Z','#cdc3ae');
    glass(p,47,12,32,43,4,9,'#b6cbcc');
    shape('M80 5L94 11V49L80 42Z','#786577',ink,.85);
    for (let x=82; x<93; x+=4) rect(x,12,2,32,blue);
    line('M44 9L79 5L92 11M45 11L79 8M45 13V43',cream,1.4);
    for(let y=14; y<40; y+=5) line(`M82 ${y}l10 3`,'#9dcdd0',1);
    shape('M48 13H72L48 37Z','#ecfeff42',null);
    rect(12,46,101,31,'#efc191',ink,1.7);
    glass(p,14,53,97,21,12,2);
    shape('M10 42L74 40L116 46V59L79 56L10 58Z','#2e759e');
    for (const x of [20,29,38,47,56,65]) line(`M${x} 44l-4 10`, '#7fc4d0', 3);
    shape('M74 40L116 46V59L80 56Z','#144663',ink,.8);
    line('M10 42L74 40L115 46M12 57L80 55','#f4df98',1.3);
    for (const x of [22,35,46,87,100]) {
      rect(x,56,3,19,cream,ink,.85);
      rect(x-1,58,5,2,'#feb152');
    }
    for (const x of [31,40,88,96,104]) spray(x,43,.5,x%2 ? '#ff9469' : null);
    sign(p,37,46,75,'PARKWAY PARADE',blue);
    glass(p,49,62,32,18,4);
    shape('M42 65L50 58H79L89 65Z','#2c849a',ink,.9);
    line('M43 64H87M48 65V79M82 65V79',cream,1.5);
    steps(p,65,78,25);
    visitor(p,41,79,'#eb6370',1.04,true); visitor(p,87,80,'#ffd05a',.82);
    shape('M20 76l7 -5h6l4 5v3H20Z','#de5b34',ink,.8);
    for (const x of [24,34]) p.oval(x,79,1.9,1.9,ink);
    tree(p, 18, 77, 1.1); spray(109, 76, .9, '#ff9f3d');
  }),

  marine_terrace: place('Marine Terrace flats', 'estate', p => {
    const { rect, line, spray } = p;
    for (const [x,y,s] of [[68,17,'#8cb5b8'],[15,8,'#fabf98']]) {
      returnWall(p,x,y,45,61,7,8);
      rect(x,y,45,68,s,ink,1.65);
      rect(x-1,y+1,47,3,cream,ink,.72);
      glass(p,x+3,y+6,39,48,6,7);
      for (let j=0;j<7;j++) line(`M${x+2} ${y+6+j*7}h41`, cream, 2.3);
      rect(x+15,y-3,13,64,'#fdf4c4',ink);
      glass(p,x+18,y+3,7,49,1,7);
      // Clothes on bamboo poles outside the flat windows.
      for (let i=0; i<4; i++) {
        const a = x + (i%2 ? 30 : 5), b = y + 13+i*10;
        line(`M${a-1} ${b}l12 -2`,ink,.8);
        rect(a,b,3.8,4.3,i%2 ? '#e85742' : '#ffd766',ink,.45);
        rect(a+5,b-1,3.5,3.6,i%2 ? '#77dfc0' : '#ff8b94',ink,.45);
      }
      rect(x+28,y,2,50,'#865b6259');
    }
    rect(11,67,68,10,jade,ink);
    for (let x=13;x<78;x+=11) rect(x,68,4,10,cream);
    line('M5 62Q44 68 92 62', ink, 6);
    line('M5 61Q44 67 92 61','#72b6bc',3);
    line('M7 60Q45 66 89 61','#d8fff1',1.1);
    for (const x of [23,34,55,66]) line(`M${x} 65v11`,'#f5c568',1.1);
    steps(p,47,77,23);
    visitor(p,38,80,'#ff6257',1.04,true); visitor(p,58,79,'#4fabed',.87);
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
    shape('M53 36L74 18L96 35L91 34L74 24L53 41Z','#90505365',null);
    line('M56 34L74 19L92 34M74 21V31','#b95e42',1.45);
    p.oval(74,26,3,3.6,'#6a8d87',ink,.85);
    line('M61 57H78M69 55V74','#f4a76e',1.3);
    p.oval(73,64,1,1,cream);
    shape('M16 52L22 44H47L53 52Z','#5da797',ink,.9);
    for(let i=0;i<5;i++) line(`M${24+5*i} 45l${i*1.3-2.5} 6`,cream,2.1);
    line('M54 51H95',jade,4);
    line('M56 50H93M54 74H76',cream,1.2);
    steps(p,67,75,17);
    for(const x of [57,81]) {
      rect(x-3,55,5,5,'#ffcf63',ink,.8);
      line(`M${x-.5} 54v5`,rust,.85);
    }
    for (let x = 77; x < 112; x += 5) rect(x, 65, 4, 14, '#f7e5c5', ink);
    line('M77 69h36m-36 7h34','#a76a50',1.4);
    spray(15,76,1.09); spray(37,77,.92,'#f4508e'); spray(106,78,.95,'#f76370');
    p.oval(46,76,4,4.5,'#ffcc80',ink,.85);
    p.oval(47,72,3,2.4,'#fff1bf',ink,.85);
    shape('M42 73l1 -5 4 3 4 -3 1 5Z','#fa973c',ink,.75);
    line('M44 77q-7 2 -6 -6','#c76641',1.6);
  }),

  bayshore: place('Bedok Jetty', 'water', p => {
    const { shape, rect, line, oval, gradient } = p;
    // Blue shallows break on the blocks under the pier.
    oval(88,30,21,20,gradient(10,48,'#ffca64','#ff8050'));
    shape('M58 25q-1 -4 4 -4q2 -8 10 -3q5 -3 8 1q7 -2 7 5Z','#ffebb4',null);
    shape('M90 18q0 -4 8 -3q5 -9 11 -1q6 -2 7 4Z','#fff6d8',null);
    line('M47 14q4 -4 8 0q3 -5 7 -3M59 8q3 -4 6 0q4 -4 6 -2',blue,1.05);
    shape('M3 50Q81 41 121 47L116 77L78 85L10 78Z',gradient(43,83,'#24578e','#4bdbc6'));
    for(let j=0;j<7;j++) {
      const x=75+(j%3)*5;
      line(`M${x} ${49+j*4}h${22-j*1.3}`,'#ffd777',1.7);
      line(`M${x+7} ${50+j*4}h${15-j}`,'#fff4bd',1);
    }
    for (const x of [23,45,97]) {
      shape(`M${x} 42h19l-4 5h-12Z`, '#884c46');
      rect(x+4,38,6,4,cream,ink);
      rect(x+5,39,4,1.4,blue);
      rect(x+6,34,1.1,4,ink);
      for (const dx of [11,15]) rect(x+dx,39,3,3,dx===11 ? '#efa644' : jade,ink,.7);
      line(`M${x} 47h18`,'#fff1aa',1.1);
    }
    for (const x of [35,58,83]) rect(x, 53, 3, 10, '#58536a', ink);
    shape('M24 49L93 47L105 53L30 57Z', '#eee0b2');
    shape('M61 54H74L53 84H15Z', '#dfa97a');
    line('M15 84V74L60 49H72L54 77V83M25 78V68M37 69V62M65 66V58', ink, 2);
    line('M73 75h19m7 -9h12m-99 -4h10', cream, 1.8);
    line('M28 73L43 25q8 -19 12 11v10M31 70L14 23', ink, 1.5);
    oval(55,46,1.8,2.5,rust);
    line('M15 84L61 55M53 83L74 54M28 57L103 54','#fbdb99',2);
    for(let i=0;i<5;i++) line(`M${22+i*8} ${80-i*5}h${33-i*4}`,'#9f6946',1);
    visitor(p,41,75,'#ea6456',1.19);
    visitor(p,80,53,cream,.86);
    rect(47,71,6,7,blue,ink,.7);
    oval(50,71,3.4,1.6,'#88eaca',ink,.75);
    line('M76 49L85 21Q93 22 90 42',ink,1);
    for (const x of [12,94,105]) {
      shape(`M${x} 78l3 -7 6 -2 3 8Z`,'#60738a',ink,.78);
      line(`M${x+3} 72l5 -2`,'#e9eac7',1);
    }
  }),

  bedok_south: place('Bedok South estate', 'estate', p => {
    const { rect, line, shape, spray } = p;
    for (const [x,y] of [[50,14],[12,32]]) {
      returnWall(p,x,y,61,47,7,6);
      rect(x,y,61,47,'#f1d6ae',ink,1.7);
      rect(x+2,y-1,56,4,'#e79e55',ink,.9);
      for(const dx of [5,48]) {
        rect(x+dx,y-5,8,5,'#f4c099',ink,.9);
        rect(x+dx+2,y-4,4,1.4,'#764955');
      }
      glass(p, x + 4, y + 6, 53, 29, 8, 5, '#f2d9a4');
      for (let i = 0; i < 6; i++) rect(x+6+i*9, y+37, 5, 10, blue);
      rect(x+21, y-3, 12, 49, '#d17c64', ink);
      glass(p,x+24,y+2,6,41,1,6);
      for(const j of [0,1,2]) {
        const u = x+6+15*j;
        rect(u,y+36,9,5,['#e05a53','#257671','#feac41'][j],ink,.7);
        line(`M${u+1} ${y+38}h6`,cream,.95);
      }
      line(`M${x+2} ${y+35}h57`,'#c96348',1.8);
    }
    // Palms recall the coconut plantations of the old Bedok coastline.
    shape('M91 79Q102 56 92 34Q108 48 99 79Z', '#a16c46');
    for (const dx of [-21,-16,16,21]) {
      const y = Math.abs(dx) === 21 ? 51 : 21;
      shape(`M94 36Q${94+dx} ${y-15} ${94+dx} ${y}Q${94+dx/2} ${y-3} 94 40Z`, y < 30 ? '#9ccc4d' : '#3b9662', jade);
    }
    line('M81 80H111',jade,3);
    for(const x of [89,94,99]) p.oval(x,40,3.1,3.5,'#edb54d','#56313c',.7);
    line('M95 43q5 13 -1 33','#ffc477',1.4);
    line('M75 32L94 37L112 32M77 44L94 37L111 44','#acd846',1.1);
    for (const x of [26,43]) p.oval(x,79,4,4,'#efc997',ink,1.7);
    line('M26 79l5 -7h9l3 7m-12 -7l4 7h-9M35 79l6 -11h3',jade,1.6);
    visitor(p,59,81,'#f6685a',1.07,true);
    spray(13, 78, .84, '#fb4360'); spray(81, 78, .74); spray(110, 79, .88);
  }),

  changi_terminal_5: place('Changi Airport Terminal 5', 'airport', p => {
    const { shape, line, rect, gradient, spray } = p;
    // A control tower, taxiway lights and scalloped metal roof bays.
    shape('M85 39L87 15H93L95 39Z','#d3beaa',ink,1);
    shape('M81 10H99L95 19H85Z',gradient(10,19,'#88e2dd','#22578c'),ink,.95);
    rect(84,8,12,3,cream,ink,.8);
    line('M89 8V3M92 8V4M85 15H96M87 11L88 17M93 11V17',ink,.85);
    p.oval(89,3,1.4,1.45,'#e74e3d');
    shape('M99 36v-9h13v14Z','#70a394',ink,1);
    rect(10,42,104,33,'#d9ac69',ink,1.7);
    glass(p, 12, 46, 100, 28, 13, 3, '#94ccc6');
    for (const x of [24,62,100]) line(`M${x} 75V53l-11 -11m11 11l11 -11`, cream, 3);
    // The design breaks the long roof into a chain of low, curved bays.
    shape('M4 45Q20 22 39 32Q60 11 83 31Q106 23 120 45L116 51Q97 41 83 48Q61 35 39 49Q19 42 8 52Z',
      gradient(22,51,'#fdf6d6','#e3b578'));
    line('M7 45Q22 30 39 37Q60 18 83 37Q101 31 117 45M20 34L15 45M45 29L38 45M76 28L84 44M103 32L110 46', cream, 2);
    shape('M8 50Q19 39 39 49Q58 34 83 48Q101 38 116 50L110 56Q99 48 83 53Q61 42 39 54Q17 45 13 57Z','#a66a39',ink,.98);
    line('M9 49Q19 40 39 49Q58 34 83 48Q101 38 115 49','#fff6cd',2);
    for(let i=0; i<7; i++) {
      const u = i-3;
      line(`M${61+6.3*u} ${23+u*u*.95}l${u*1.1} 15`,'#be845a',.84);
    }
    line('M10 40Q24 26 39 32Q61 14 83 32Q104 25 117 40','#fffbe6',1.5);
    for(let i=0; i<17; i++) p.oval(16+i*5.7,52+Math.cos(i*.72)*2,1.16,1.2,'#ffde74');
    shape('M17 18L38 13L24 7L32 5L48 11L65 8Q72 9 66 13L48 18L39 26L33 27L37 19L18 22L9 14L13 12Z',gradient(7,24,'#ffffff','#8bcad8'));
    shape('M18 21L10 14L13 12L23 17Z',blue,ink,.72);
    line('M20 19L64 10M35 9L44 12M35 25L41 21','#eda936',1.65);
    for(let i=0;i<8;i++) p.oval(27+4*i,19-i*.8,.85,.85,blue);
    p.oval(61,10.5,2.3,.86,blue);
    sign(p, 49, 55, 23, 'T5', jade);
    shape('M28 67Q59 61 93 67L89 70Q60 67 32 70Z','#ffd484',ink,.95);
    line('M37 69V76M85 69V76M15 74H107',cream,1.5);
    shape('M47 76h26l13 7H31Z','#59738a',ink,.7);
    for(const x of [46,52,58,64,70]) line(`M${x} 77l${(x-58)*.3} 5`,'#f1e9cb',2.6);
    visitor(p,34,78,'#eb554d',.88,true);
    visitor(p,81,77,blue,.98);
    rect(85,72,5,6,'#e66b35',ink,.75);
    line('M88 72v-3h-3',ink,1);
    spray(17,77,.93); spray(106,76,1.05,'#ff8c58');
  }),
};
