// Neighbourhood miniatures along the North South and North East lines.
// See docs/rail-north.md for the places and architectural references.
import { scene, passerby } from './illustration.js';

const ink = '#343044', cream = '#fff1c6', teal = '#316080', jade = '#276158';
const gold = '#ffc351', red = '#c64244', tile = '#a64e3c', pearl = '#d5edf0';

// Common materials and details. All distances are local to a 124 × 90 drawing.
function landmark(label, street, paint) {
  const draw = scene(({ ctx, shape, rect, line, oval, gradient, spray }) => {
    // Glass gets a dark reveal, a sunlit sill and a sliver of reflected sky.
    const windows = (x, y, n, rows, w = 7, h = 8, glass = teal) => {
      for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
        const u = x+i*w, v = y+j*h, width = w-2, height = h-2;
        const warm = (i*7+j*3+Math.round(x))%9 < 2;
        rect(u, v, width, height, warm ? gradient(v,v+height,'#d98043','#ffdf81') : glass, ink, .9);
        rect(u+.45, v+.7, width-.9, height*.18, warm ? cream : '#a3eff8');
        shape(`M${u+.5} ${v+1}h${width*.7}l-${width*.7} ${height*.58}Z`, '#f0ffff58', null);
        if (w > 8) rect(u+width*.5-.5, v, .9, height, '#efd5a4');
        if (h > 12) rect(u, v+height*.32, width, .9, ink);
        line(`M${u-.4} ${v+height+.7}h${width+.8}`, cream, .9);
      }
    };
    const columns = (x, y, n, step, height, colour = cream) => {
      for (let i = 0; i < n; i++) {
        const a = x+i*step;
        rect(a+2, y, 5, height, '#311e4969');
        rect(a, y, 4, height, colour, ink, 1);
        rect(a+2.2, y+1, 1.4, height-1, '#45214350');
        rect(a-1, y, 6, 2.7, colour, ink, .9);
        rect(a-.8, y+height-2.8, 5.6, 2.7, colour, ink, .8);
        line(`M${a+.8} ${y+3}v${height-6}`, '#fff9d9', .8);
      }
    };
    const roof = (x, y, w, h, colour = tile) => {
      const d = `M${x} ${y}l${h+2} -${h}h${w-2*h-4}l${h+2} ${h}Z`;
      rect(x+4,y,w-8,4,'#32193477');
      shape(d, colour);
      shape(`M${x} ${y}l${h+2} -${h}l${h*.45} ${h}Z`, '#ffd48966', null);
      shape(`M${x+w} ${y}l-${h+2} -${h}l-${h*.7} ${h}Z`, '#241c4566', null);
      for (let i=h+4; i<w-h-2; i+=3.6) {
        const run=(i-w*.5)*.1;
        line(`M${x+i} ${y-h+.8}l${run} ${h-2}`, '#4c213883', .9);
        line(`M${x+i+1} ${y-h+.8}l${run} ${h-2}`, '#ffde9b75', .75);
      }
      line(`M${x+h} ${y-h}h${w-h*2}M${x+3} ${y-1.6}h${w-6}`, '#ffd394', 1.3);
    };
    const tree = (x, y, s = 1) => {
      if (ctx.worldGardens) return spray(x, y, Math.min(.9, s * .75), x%2 ? gold : '#fa7884');
      oval(x+3,y,s*10,s*2,'#1c273950');
      line(`M${x} ${y}l-${s*1.7} -${21*s}`, ink, s*5);
      line(`M${x-1} ${y}l-${s*1.7} -${21*s}`, '#c77a4a', s*2);
      line(`M${x} ${y-s*6}l${s*7} -${s*10}m-${s*7} ${s*6}l-${s*7} -${s*8}`, '#503a38', 2.2*s);
      spray(x+4*s, y-15*s, s*.76);
      spray(x-4*s, y-18*s, s*.78);
      spray(x, y-25*s, s*.78);
    };
    const tower = (x, y, w, bottom, colour = pearl) => {
      const side = Math.min(6,w*.24);
      rect(x,y,w,bottom-y,colour,ink,1.6);
      rect(x+w-side,y+1,side,bottom-y-1,'#5b5b7c');
      rect(x-1,y-1,w+2,3,colour,ink);
      line(`M${x} ${y-.4}h${w-side}`, '#fff9d9',1.2);
      for (let j = y+5; j < bottom-5; j += 7) {
        rect(x+1, j-1, w-side-1, 5, '#283750');
        rect(x+2, j, w-side-2, 3, teal);
        for (let u=x+2; u<x+w-side-2; u+=5) {
          rect(u,j,3.4,2.4,(u+j)%7<2 ? '#ffd272' : '#91d8e8');
          rect(u-.4,j-.4,1,4.3,'#c5ced4');
        }
        rect(x+w-side+1,j-1,side-2,4,'#2d3751');
        rect(x+1,j+3.6,w-side,1,cream);
      }
    };
    const water = () => {
      oval(62, 71, 59, 15, gradient(55,85,'#225479','#4de9d2'), jade, 1.7);
      line('M8 76Q61 93 115 77', '#b6ffdf', 1.4);
      for (let i=0; i<41; i++) {
        const u = 11+(i*37)%97, v = 65+(i*23)%15;
        line(`M${u} ${v}h${2+i%6}`, ['#f2ffe6bb','#34748f96','#28b2b9','#2c708a66'][i%4], .7+i%3*.35);
      }
    };
    // A few walkers on the path give the large developments a human scale.
    const walker = (x,y,c,s=1) => passerby({ ctx, shape, line, oval }, x,y,c,s);
    const labelSign = (text,x,y,width,size,colour=cream) => {
      ctx.save();
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.font=`900 ${size}px sans-serif`;
      ctx.fillStyle='#37243b';
      ctx.fillText(text,x+.5,y+.9,width);
      ctx.fillStyle=colour;
      ctx.fillText(text,x,y,width);
      ctx.restore();
    };
    const cycle = (x,y,c=red) => {
      for (const dx of [-6,6]) {
        oval(x+dx,y,3.9,3.9,'#fff8cf5e',ink,1.2);
        oval(x+dx,y,.9,.9,ink);
      }
      const frame = `M${x-6} ${y}l5 -4 6 -1 -5 5 -2 -6m8 6 -2 -7 3 -.4m-11 1h4`;
      line(frame,ink,2); line(frame,c,.95);
    };
    const grass = ['park','estate','condo','sport','campus'].includes(street);
    const stone = ['heritage','civic'].includes(street);
    const waterside = ['water','port'].includes(street) || [
      'Marina Bay Sands', 'The Fullerton Hotel', 'VivoCity', 'Waterway Terraces',
      'Old Hill Street Police Station', 'Toa Payoh Town Park Tower',
    ].includes(label);
    if (!waterside) {
      const outline = grass ? 'M6 68Q37 52 111 65L119 77Q113 83 78 83L61 87L22 84L5 79Z'
        : stone ? 'M6 67L45 59L112 64L119 75L95 82L65 86L21 81L5 76Z'
        : 'M5 72L19 63L91 60L118 69L111 81L72 86L29 84L5 78Z';
      shape(outline, grass ? gradient(66,85,'#497643','#bddd65') : gradient(66,85,'#8e6862','#ffd28e'), ink, 1.5);
      line('M18 79L35 81M46 82L70 83L102 79', grass ? '#effc9c' : '#fff0cb', 1.2);
      if (!grass) for (const x of [27,39,54,70,85,100]) line(`M${x} 80l${(62-x)*.15} -6`, '#8357537d',.9);
      oval(64,72,50,7,'#4228394a');
    }
    paint({ shape, rect, line, oval, gradient, spray, windows, columns, roof, tower, water, tree, walker, labelSign, cycle });
    if (!waterside && street!=='works' && street!=='sport') {
      const left = ['estate','park','heritage'].includes(street);
      const x = left ? 10 : 113;
      spray(x,78,.7, left ? '#fd6a92' : gold);
      spray(x+(left?9:-9),80,.5,'#f06877');
    }
  });
  return { label, street, draw };
}

export const places = {
  jurong_east: landmark('Science Centre Singapore', 'civic', ({ shape, line, oval, rect, gradient, windows, spray, walker }) => {
    shape('M7 61Q12 8 59 8Q104 9 112 61Z', gradient(8, 58, '#fbf5d8', '#76b9bf'), ink, 2);
    for (const x of [8,26,50,73,95,111]) line(`M59 9Q${x} 20 ${x} 59`, teal, 1.4);
    line('M18 31Q61 45 102 31M10 46Q62 61 108 46', teal, 1.7);
    rect(7, 53, 87, 22, cream, ink, 2);
    windows(13, 59, 6, 1, 11, 14);
    rect(76, 42, 36, 34, '#ff913e', ink, 2);
    for (const a of [0,.95,-.95]) oval(94, 58, 14, 5, null, cream, 1.5, a);
    oval(94, 58, 2.3, 2.3, teal);
    shape('M9 48Q21 16 49 13Q24 26 28 49Z','#fffec88c',null);
    shape('M69 10Q99 18 111 50L77 49Q91 29 69 10Z','#1b4b784b',null);
    line('M25 20Q58 35 92 20M18 33Q65 46 102 33M69 10Q89 23 89 42','#fafdd8',1);
    line('M9 56H76L82 49',teal,3);
    line('M9 54H75M79 44H110',cream,1.5);
    shape('M112 42L119 48V72L112 76Z','#a73d35');
    for (const [x,y] of [[85,49],[106,63],[94,69]]) oval(x,y,1.9,1.9,gold,ink,.65);
    spray(17,77,.65); walker(31,79,red); walker(39,80,gold,.76);
  }),
  bukit_batok: landmark('Bukit Batok Nature Park', 'park', ({ line, shape, rect, spray, tree, walker }) => {
    tree(44,46,1.09); tree(89,50,1.23);
    shape('M5 67L17 35L40 44L72 19L94 24L116 68Z', '#4a9053', jade);
    line('M64 44L74 3L84 44M68 24H80M69 17H79', ink, 2.5);
    line('M74 4V41M68 30H80', '#ff845a', 2.3);
    for (let x = 14; x < 115; x += 15) spray(x, 45 - 9*Math.sin(x/35), 1.1);
    for (let i = 0; i < 9; i++) rect(50-i*2, 42+i*4, 25+i*4, 5, '#f5dcc0', ink, 1);
    line('M27 76L46 36M97 76L79 36', '#654543', 3.4);
    tree(19, 69, 1.16); tree(107, 65);
    for (let i=0;i<9;i++) line(`M${51-i*2} ${43+i*4}h${23+i*4}`,'#fff6bf',1.6);
    line('M28 74L47 37M98 75L80 37','#f5b369',1.4);
    for (const x of [35,88]) spray(x,68,.65);
    walker(54,69,'#e54b38',1.07); walker(67,60,teal,.78);
    line('M18 22q3 -3 6 1q3 -4 7 -3M28 14q4 -2 6 2q2 -4 6 -2',ink,1.2);
  }),
  bukit_gombak: landmark('Little Guilin', 'water', ({ shape, line, spray, gradient, water }) => {
    water();
    shape('M11 62L20 29L31 31L42 14L53 22L75 6L98 14L110 60L82 69L45 56Z',
      gradient(10,68,'#c8b0a4','#585469'), ink, 2);
    shape('M43 15L56 23L73 7L62 47L41 55L50 32Z', '#837889', null);
    line('M75 12L67 38L74 58M83 19L91 50M30 37L24 51M43 24L38 46', '#e4c6a8', 3);
    for (const [x,y] of [[20,38],[37,24],[59,22],[80,14],[96,24],[103,57],[15,60]]) spray(x,y,.95);
    line('M56 65L78 72H96M14 65H39', '#175565', 2);
    shape('M26 54L33 35L32 50L44 29L39 53L46 38L42 56L27 61ZM74 59L80 33L86 60L94 49L96 62L83 66Z','#4539539c',null);
    line('M66 20L51 42L55 51M99 39L102 55L91 61M33 58L45 52M77 63L80 60','#e6b18b',1.5);
    for (const [x,y] of [[31,53],[52,56],[97,43],[77,37],[16,54],[97,62]]) spray(x,y,.46);
    shape('M25 64L43 59L84 70L66 80L51 71L24 72Z','#25577490',null);
    line('M21 65h13m7 1h16m-19 6h7m6 3h8m8 -4h12m-15 7h12','#95ebdd',1.35);
    for (const [x,y] of [[10,73],[17,78],[102,74],[111,71]]) line(`M${x} ${y}l-2 -8m2 8l3 -12m-3 12l6 -5`,jade,2.2);
  }),
  brickland: landmark('Keat Hong Mirage', 'estate', ({ tower, shape, rect, tree, windows, line, walker, labelSign, cycle }) => {
    tower(9, 25, 27, 72, '#efb483'); tower(79, 19, 33, 73);
    tower(29, 7, 51, 69, cream);
    for (const x of [33,60]) rect(x, 11, 6, 56, '#c26446', ink);
    shape('M23 75V53H72L91 63V76Z', '#ce704b');
    windows(28,58,4,1,11,15);
    tree(100,74,.92); tree(15,75,.82);
    shape('M72 55L90 64V74H72Z','#67384d',null);
    line('M23 55H72L90 64M32 9H79M78 56V13',cream,1.6);
    rect(33,46,27,9,teal,ink); labelSign('KEAT HONG',46.5,50.5,24,5.2);
    cycle(65,76,'#ff9757'); walker(34,79,gold);
  }),
  choa_chu_kang: landmark('Lot One Shoppers’ Mall', 'mall', ({ rect, shape, line, windows, tree, spray, walker, labelSign }) => {
    shape('M12 68V24L68 9L109 16V73H27Z', '#e9d7bc', ink, 2);
    windows(19,31,8,3,11,10);
    shape('M11 26L58 16V42L11 52Z', '#4686a6');
    line('M13 31L53 22M13 46L53 37', pearl, 2);
    for (const [x,y,c] of [[61,16,'#ec6e6b'],[79,29,gold],[56,37,'#4ebbaa']]) rect(x,y,24,20,c,ink,2);
    rect(33,59,53,17,teal,ink);
    windows(37,62,4,1,12,14);
    tree(103,75);
    shape('M13 33L37 27L19 43L12 44ZM47 21L56 19L38 41L26 44Z','#fff5c859',null);
    shape('M103 31L108 27V56L103 60Z','#593d645c',null);
    for (const [x,y] of [[61,16],[79,29],[56,37]]) line(`M${x+2} ${y+14}v-12h16`,'#fff7d18a',1.7);
    labelSign('LOT',73,26,20,9); labelSign('ONE',91,39,21,9);
    shape('M26 57H68L90 61L32 63Z',cream,ink,1.2);
    spray(14,74,.8); walker(51,80,'#fa7652',1.14); walker(59,79,gold,.82);
  }),
  yew_tee: landmark('YewTee Point', 'mall', ({ tower, rect, shape, windows, tree, line, walker, labelSign, cycle }) => {
    tower(16,12,28,53); tower(75,5,32,56,cream);
    shape('M8 38Q61 19 115 37V71Q59 82 8 71Z', '#f0cca1', ink, 2);
    windows(13,45,9,2,11,13);
    line('M8 40Q60 23 115 39M10 57Q62 63 114 56', red, 4);
    rect(46,44,31,32,'#76516b',ink);
    windows(49,49,2,1,13,27);
    tree(22,72,.78);
    line('M13 38Q63 22 111 37','#fff9e7',1.4);
    for (const x of [26,38,83,94,104]) line(`M${x} 42v28`,'#f6cc85',1.4);
    rect(42,36,39,12,'#b33147',ink,1.1); labelSign('YewTee',61,42,34,8.8);
    line('M41 48H80M46 75H79',gold,1.8);
    cycle(29,75); walker(75,80,'#5dd3c7',1.1);
  }),
  sungei_kadut: landmark('Sungei Kadut timber yards', 'works', ({ shape, rect, line, oval, windows }) => {
    shape('M7 69V29L32 13V30L59 12V30L85 12L115 31V69Z', '#b3c3c5', ink, 2);
    line('M9 29L31 15M34 29L58 14M62 29L85 14L114 32', tile, 4);
    windows(12,33,10,1,10,9);
    rect(15,45,30,26,teal,ink);
    for (let i = 0; i < 5; i++) rect(16,46+i*4,28,1.5,pearl);
    for (const [x,y] of [[52,69],[69,70],[85,71],[62,56],[78,57]]) {
      shape(`M${x} ${y-8}l23 -6q10 5 1 14l-24 8Z`, '#a06742');
      oval(x,y,8,8,'#f1bb79',ink,1.6);
      oval(x,y,4,4,null,'#b9663b',1.4);
    }
    for (const x of [12,39,66]) {
      line(`M${x} 29h17v-10`,'#eeecd4',1.5);
      line(`M${x+7} 28l5 -3v3`,'#43637b',2.2);
    }
    shape('M85 16L112 33V56L100 51V31Z','#2f36693c',null);
    for (const [x,y] of [[52,69],[69,70],[85,71],[62,56],[78,57]]) {
      line(`M${x+7} ${y-5}l14 -4`,'#faae55',1.65);
      line(`M${x-3} ${y+1}l-4 4m8 -12 -1 3`,'#704331',1.1);
    }
    shape('M12 69L21 67L25 56H35L39 69H44V75H12Z',gold,ink,1.5);
    rect(25,58,8,8,teal,ink);
    line('M13 74V54M13 73H6',ink,2.1);
    for (const x of [18,37]) { oval(x,75,4,4,ink); oval(x,75,2,2,'#d7b398'); }
  }),
  kranji_mrt: landmark('Kranji War Memorial', 'park', ({ shape, line, columns, rect, tree, oval, gradient, spray }) => {
    shape('M5 65L14 42L47 34L67 44L95 29L118 45L114 72Z',gradient(41,69,'#276357','#9abf51'),jade);
    for (let x=13;x<118;x+=11) spray(x,49+Math.sin(x)*3,.78);
    tree(18,62,1.25); tree(106,61,1.17);
    columns(18,36,12,8,21);
    shape('M7 26L62 36L117 26L108 36L61 43L16 36Z', cream, ink, 2);
    shape('M54 56L59 5H65L70 56Z', '#f2e0bb', ink, 2);
    line('M62 9V52', '#cfab85', 2);
    for (let i = 0; i < 4; i++) rect(31-i*4,55+i*3,62+i*8,3,cream,ink);
    for (const x of [24,37,50,75,88,101]) rect(x,70,5,7,pearl,ink);
    shape('M62 6H65L69 54H62Z','#b38e7c',null);
    shape('M10 28L55 36L54 41L18 36Z','#a48169',null);
    line('M10 27L56 36M67 36L114 27M60 8L55 54','#ffffe6',1.7);
    for (let i=0;i<4;i++) line(`M${32-i*4} ${56+i*3}h${59+i*8}`,'#fff8cf',1.3);
    shape('M54 68H70L80 84L44 84Z','#e8ca96','#796656',.8);
    for (const x of [24,37,50,75,88,101]) {
      rect(x+.5,71,4,2,cream); line(`M${x+2.3} 73v2`,teal,.8);
      oval(x+3,78,6,1.8,'#3e743b'); oval(x+1,77,1.4,1.2,'#ff473a');
    }
    for (const x of [13,22,99,108]) rect(x,63,3.5,5.5,pearl,ink,.75);
    tree(10,65,.83); tree(114,63,.86);
  }),
  marsiling: landmark('Marsiling Park', 'water', ({ water, shape, line, columns, tree, oval }) => {
    tree(23,60,1.4); tree(100,59,1.3);
    water();
    columns(40,30,3,19,29,red);
    shape('M28 22Q43 29 61 7Q79 29 94 22Q63 51 28 22Z', jade, ink, 2);
    line('M34 27Q62 43 88 27M62 5V13', gold, 2.5);
    line('M32 58H89M39 47H81M54 58V47M72 58V47', tile, 3.3);
    line('M86 59L116 75M87 50L116 66M102 58V66', red, 3);
    for (const x of [22,37,45,67]) oval(x,65+x%9,5,2,'#97d152',jade);
    for (const x of [45,56,67,78]) line(`M61 10Q${x} 25 ${x} 29`,'#8dd4a2',1.3);
    line('M36 31Q61 47 87 31M36 49H84','#f5bd75',1.7);
    for (const x of [48,73]) {
      line(`M${x} 35v10`,ink,1);
      oval(x,41,3,4.2,red,ink,.8); oval(x-1,40,1,1.7,gold);
    }
    line('M34 62H90M39 65H64M74 65H87M51 70H81M55 73H68','#57577889',2.2);
    for (const [x,y] of [[37,65],[67,68],[21,66]]) oval(x,y,2.8,2.1,'#fca4b4',red,.6);
  }),
  woodlands: landmark('Woodlands Waterfront Jetty', 'water', ({ water, tower, shape, line, rect, roof, oval, windows, walker }) => {
    for (const [x,y] of [[11,38],[29,26],[61,31],[92,22]]) tower(x,y,20,61);
    water();
    shape('M13 47H93L116 57H74L64 83H40L57 57H13Z', '#d59663', ink, 2);
    rect(15,36,32,18,cream,ink); roof(10,37,42,9,teal);
    line('M16 58V64M87 58V66M106 58V63M38 79L56 49M61 79L73 49', ink, 2.5);
    line('M48 76H62M51 70H65M54 64H67M57 58H70', cream, 1.5);
    for (const x of [76,84,92,100,108]) line(`M${x} 56v-7`,ink,1.2);
    line('M74 49H109M39 78L57 49M62 78L74 49',cream,1.2);
    rect(19,40,23,10,teal); windows(20,41,3,1,7,9);
    line('M22 67H38M81 70H105M16 74H29','#19547599',3);
    oval(88,53,4.5,4.5,null,red,2.2);
    walker(49,54,gold,.8); walker(58,67,'#df534a',1);
    line('M15 19q4 -2 7 2q2 -4 7 -4M41 10q3 -2 6 2q3 -3 7 -2',ink,1.4);
  }),
  admiralty: landmark('Kampung Admiralty', 'estate', ({ tower, rect, spray, columns, line, walker, cycle }) => {
    tower(27,8,27,55); tower(63,4,33,51,cream);
    columns(18,54,8,12,20);
    for (let i = 0; i < 3; i++) {
      const x = 11+i*6, y = 57-i*12;
      rect(x,y,102-i*12,11,teal,ink);
      rect(x-2,y-2,106-i*12,4,cream,ink);
      for (let u = x+4; u < 110-i*6; u += 13) spray(u,y-3,.55, u%3 ? null : gold);
    }
    for (let i=0;i<3;i++) {
      const y=61-i*12;
      for (let x=17+i*6;x<110-i*6;x+=10) {
        rect(x,y,6,5,x%3?'#50a9bc':'#ffcf6c');
        line(`M${x} ${y+1}h5`,'#f9ffce',.8);
      }
      line(`M${12+6*i} ${y-4}h${99-i*12}`,cream,1.2);
    }
    line('M67 74L82 56H96L79 74M66 72H79',ink,2.1);
    line('M71 70L81 58M81 70L91 58',gold,1.5);
    walker(41,78,'#e45940',1.12); cycle(22,76,'#ff9d4c');
  }),
  sembawang: landmark('Beaulieu House', 'heritage', ({ shape, roof, rect, windows, tree, columns, line, spray }) => {
    tree(105,54,1.2);
    rect(14,32,96,40,'#f4d8a4',ink,2);
    roof(7,34,107,19); windows(22,39,8,1,10,14);
    rect(18,54,87,18,teal,ink);
    columns(19,52,8,12,21);
    shape('M38 38L60 15L82 38Z',cream,ink,2);
    windows(55,29,1,1,11,9);
    roof(26,55,71,8,jade); tree(17,74,.84);
    shape('M41 37L60 18L79 37Z',null,'#a6654a',1.45);
    for (const x of [30,40,80,90]) line(`M${x} 36v13`,jade,1.2);
    line('M21 61H104M22 70H45M72 70H102','#ffe3a0',1.6);
    for (const x of [25,31,38,46,74,81,89,97]) line(`M${x} 62v8`,'#ebc188',1.15);
    for (let i=0;i<3;i++)rect(49-2*i,71+i*3,22+4*i,3,cream,ink,.8);
    spray(97,76,.82,'#eb6861');
  }),
  canberra: landmark('Canberra Plaza', 'mall', ({ line, shape, windows, oval, rect, spray, walker }) => {
    shape('M9 69V25L49 8L73 26L97 16L115 34V70Z',pearl,ink,2);
    windows(14,36,10,2,10,15);
    for (const y of [30,40,50]) {
      const ridge = `M8 ${y}l38 -15 25 14 26 -9 17 11`;
      line(ridge,ink,7); line(ridge,cream,4);
    }
    oval(52,74,34,9,'#49b5cc',teal);
    rect(44,56,5,20,'#f96b49',ink);
    oval(46,57,13,5,gold,ink);
    line('M34 58Q27 63 28 74M58 58Q65 62 64 73',pearl,3);
    line('M10 27L46 12L71 25L98 15L115 28M9 48L46 33L70 47L98 36L113 47','#ffa95a',1.9);
    line('M16 67V57M25 67V55M88 70V49M99 69V52M109 71V56',cream,2);
    line('M23 75Q45 82 75 74M36 73H53','#aefaff',1.4);
    walker(81,77,red,.98); walker(88,76,gold,.72);
    spray(13,78,.73);
  }),
  yishun: landmark('Northpoint City', 'mall', ({ rect, line, tower, windows, spray, walker, labelSign, cycle }) => {
    tower(22,13,35,38); tower(59,6,44,39);
    rect(9,32,105,41,teal,ink,2);
    windows(14,37,9,3,11,12,'#498aa1');
    for (let y = 29; y < 61; y += 13) {
      const d = `M9 ${y}Q30 ${y-8} 60 ${y+1}T114 ${y}`;
      line(d,cream,9); line(d,jade,6); line(d,'#9dc951',3);
    }
    for (const x of [23,44,83,104]) spray(x,30,.66);
    rect(47,60,30,15,ink);
    rect(46,58,32,4,gold,ink);
    for (const x of [16,32,48,64,80,97]) spray(x,43+Math.sin(x/11)*3,.45);
    line('M12 33Q34 27 60 34T111 33M13 59Q33 53 60 60T111 59','#fcffbb',1);
    windows(50,63,3,1,9,12);
    rect(66,33,42,10,teal,ink); labelSign('Northpoint',87,38,38,7);
    cycle(27,76,'#fdae39'); walker(66,80,red,1.15);
  }),
  khatib: landmark('Lower Seletar Heritage Bridge', 'water', ({ water, shape, line, spray, walker }) => {
    for (let x = 17; x < 112; x += 17) spray(x,53,1.1);
    water();
    shape('M18 53L83 42L118 55L37 79Z', '#cf955a',ink,2);
    for (let i = 0; i < 6; i++) {
      const x = 34+i*14, y = 74-i*4;
      line(`M${x} ${y}l-8 -43m8 43l8 -50`,ink,4);
      line(`M${x} ${y}l-8 -43m8 43l8 -50`,gold,1.8);
    }
    line('M29 31L106 8M37 21L114 2M32 71L111 51',tile,3);
    for (let i=0;i<6;i++) {
      const x=33+14*i, y=73-4*i;
      line(`M${x} ${y}l-14 -18m15 16v-10`,ink,.8);
      line(`M${x} ${y-41}l5 -2`,'#ffd686',1.8);
    }
    line('M29 66L112 44M42 75L113 54M23 35L108 12',cream,1.5);
    line('M23 74l-7 -6m12 9 -9 -6m67 1 6 -4m2 5 7 -4m-30 9 6 -4','#23617d',2);
    walker(58,59,'#e44d43',1);
    spray(12,75,.78); spray(106,77,.76);
  }),
  yio_chu_kang: landmark('Yio Chu Kang Stadium', 'sport', ({ oval, shape, line, columns, rect, spray, walker }) => {
    columns(22,22,6,15,34);
    shape('M15 27L87 18L109 48H24Z',teal,ink,2);
    for (let i = 0; i < 4; i++) line(`M22 ${28+i*5}l${68+i*4} -6`,i%2?gold:red,3);
    shape('M10 24L23 11L98 7L104 16Z',cream);
    for (const x of [12,111]) { rect(x,19,3,38,ink); rect(x-5,14,13,8,cream,ink); }
    oval(62,61,57,22,tile,ink,2);
    for (let i = 0; i < 3; i++) oval(62,61,54-i*5,19-i*3,null,cream,.9);
    oval(62,61,42,11,'#68ae4b',jade);
    oval(62,61,8,5,null,cream); line('M62 51V71',cream);
    for (const x of [12,111]) for (let i=0;i<3;i++) for (let j=0;j<2;j++) rect(x-4+i*3.4,15+j*3,2.6,2.5,gold,teal,.5);
    line('M15 23L99 15M17 25L99 17M35 29L41 40M69 26L75 39','#f7e9be',1.3);
    for (const x of [27,83]) rect(x,57,13,8,'#9ccf52',cream,1);
    walker(80,78,red,.94); walker(48,81,'#3268de',.93);
    spray(8,66,.73); spray(114,68,.67);
  }),
  ang_mo_kio: landmark('AMK Hub', 'mall', ({ rect, shape, windows, line, oval, tree, gradient, tower, walker, labelSign }) => {
    tower(67,7,32,47,'#ffdbad'); tower(92,16,25,60);
    shape('M8 61V18L52 8L115 24V71H23Z','#eccb9f',ink,2);
    windows(13,26,9,3,11,12);
    shape('M8 22L60 9L114 24V33L58 23L8 34Z','#f4eaca');
    shape('M31 18Q50 8 75 17V66Q49 74 31 65Z','#e26942',ink,2);
    for (const x of [36,44,52,60,68]) rect(x,21,4,40,'#ffbb55');
    line('M30 32Q51 27 76 32M30 47Q51 44 76 47',cream,3);
    rect(25,60,51,9,teal,ink);
    shape('M8 34L31 28V62L8 58Z','#3e4f7c69',null);
    shape('M32 18Q54 8 75 18V58L61 61L55 14Q44 14 32 20Z','#9133435c',null);
    shape('M77 27L112 33V51L102 46L95 32L77 30Z','#39294e75',null);
    line('M8 25L30 19M80 27L114 34M80 39L113 45M77 50L111 54','#fbd391',1.6);
    line('M32 18Q51 9 74 18M32 45Q51 42 75 45','#fff2c5',1.6);
    for (const x of [36,43,51,59,67]) line(`M${x} 19v9m0 20v9`,'#fff6c9a3',1.3);
    shape('M25 32Q51 24 82 32V49Q53 43 25 49Z',gradient(28,49,'#da4e37','#9d3234'),ink,1.7);
    line('M27 33Q52 26 80 33M26 47Q54 41 81 47',gold,1.4);
    labelSign('AMK HUB',53.5,37.8,48,10,'#fff8da');
    shape('M19 58L51 55L56 59L23 63Z',cream,ink,1.25);
    windows(26,63,3,1,9,11);
    tree(15,75,.94);
    walker(29,77,'#fb9341',.98); walker(37,77,'#45b3ab',.84);
    // Low-floor green city bus with an angled windscreen and destination board.
    oval(83,79,33,3.6,'#3a335269');
    shape('M51 74V57Q51 53 56 53H107Q114 53 115 60L116 73L111 78H54Z',gradient(56,78,'#cef552','#609a2e'),ink,2);
    shape('M53 58H95V67H53ZM98 56H110Q113 57 113 68H98Z',gradient(56,69,'#72b8c9','#20334d'),ink,1.15);
    line('M61 59V67M80 59V67M89 59V67M105 61V67',ink,1.3);
    rect(68,58,9,18,'#26344b',ink); rect(70,60,5,12,teal);
    rect(98,56,13,5,ink); labelSign('88',105,58,10,5,gold);
    line('M53 55H94M57 70H65M79 70H93M99 71H111','#fbffab',1.3);
    shape('M78 59L87 59L79 66H77ZM99 62H105L100 67H99Z','#b3eeff9c',null);
    for (const x of [60,91]) {
      oval(x,77,4.4,4.6,ink); oval(x,77,2.3,2.5,pearl);
      oval(x,77,1.1,1.3,'#6f6484');
    }
    rect(99,73,5,2.7,'#fffdb4',ink,.6); rect(109,73,4,2.7,'#fffdb4',ink,.6);
    // Recessed grille, wheel rims, seats and rain deflector on the bus.
    shape('M96 54H107Q113 54 114 63L115 73L111 77H96Z','#2e335849',null);
    rect(105,73,3,2.8,'#232f40');
    line('M96 56V76M54 73H56M65 73H67M78 73H86','#406241',.8);
    line('M72.6 59V74M54 63V66H57M81 66V63M90 66v-3','#232842',.8);
    line('M54 68H67M78 68H94M101 70h11','#d6ff89',.88);
    line('M98 63L104 66M106 63L110 66','#e3fff595',.73);
    for (const x of [56,63,81.8,90.8]) {
      oval(x+1,63,1.5,1.4,'#28394a');
      rect(x-.7,64.5,3.2,1.6,'#233144');
    }
    rect(54,70,2.9,1.4,'#ed7642'); rect(105,76,4,.8,gold);
    shape('M58 52h21l-2-2H61Z','#f5eddd',ink,.85);
    line('M98 58h-3.8v4M114 60h3v3',ink,1.2);
    line('M94.2 60v2M117 61v2','#b2d148',1.6);
  }),
  bishan: landmark('Sky Habitat', 'condo', ({ tower, rect, line, spray, shape, gradient, tree, walker }) => {
    shape('M27 71L49 25L74 23L98 70Z',gradient(25,69,'#a3e5fa','#edf2d3'),null);
    tower(48,39,10,68); tower(59,42,11,65);
    tree(62,72,.96); tree(13,65,1.07); tree(108,62,.98);
    for (let i = 0; i < 4; i++) {
      tower(37-i*9,8+i*16,14,75,cream);
      tower(73+i*9,8+i*16,14,75,cream);
      spray(43-i*9,8+i*16,.35);
      spray(80+i*9,8+i*16,.35);
    }
    for (const y of [10,32,55]) {
      rect(45,y,36,6,pearl,ink,1.5);
      line(`M46 ${y}l6 6 6 -6 6 6 6 -6 6 6 4 -6`,teal,1.3);
    }
    for (let i=0;i<4;i++) for (const side of [-1,1]) {
      const x=side===-1 ? 38-i*9 : 73+i*9, y=9+i*16;
      for (let row=y+2; row<70; row+=7) {
        line(`M${x-1} ${row+3}h13l2 -2`,cream,1.35);
        if ((row+i)%3===0) spray(x+4,row+1,.22);
      }
      line(`M${x+1} ${y}H${x+10}l4 -2`,'#fffbe5',1.4);
      line(`M${x+side*3+5} ${y+3}v${68-y}`,'#fff7db',1.1);
    }
    for (const y of [10,32,55]) {
      line(`M46 ${y+7}h33`,'#51577b',2.4);
      line(`M46 ${y}h33`,'#fffad5',1.4);
      for (const x of [49,54,59,67,72,76]) spray(x,y-1,.24);
    }
    shape('M41 78L54 68H71L83 78L61 83Z',gradient(68,82,'#28688a','#6ef2e5'),cream,1.7);
    line('M47 78H60M60 75H73M52 72H64','#d6ffec',1);
    walker(92,77,red);
  }),
  braddell: landmark('News Centre', 'works', ({ rect, tower, windows, shape, line, labelSign, cycle }) => {
    tower(8,29,48,70,cream); tower(63,19,50,71,pearl);
    rect(36,9,40,67,cream,ink,2);
    rect(41,15,30,42,'#416f89',ink);
    for (let y=19; y<56; y+=6) line(`M41 ${y}h30`, pearl);
    windows(40,61,3,1,11,15);
    shape('M63 62L92 54L105 71L74 81Z',cream);
    line('M69 64L90 58M74 68L94 63M78 73L98 67',ink,2);
    line('M38 13H74M39 11V71M75 13V55',gold,1.7);
    shape('M43 18L64 18L43 44ZM69 23V35L54 53H48Z','#c9faff61',null);
    rect(33,39,46,11,'#215875',ink,1.3);
    labelSign('NEWS',56,44.5,38,9.6);
    shape('M64 63L73 81L104 71L105 74L72 84L61 65Z','#e6ba93',ink,1);
    line('M70 66L84 62M78 76L93 71',red,1.3);
    shape('M87 61L92 59L97 63L90 65Z',teal,null);
    cycle(24,74,red);
  }),
  toa_payoh: landmark('Toa Payoh Town Park Tower', 'park', ({ rect, water, line, shape, oval, tree, spray, tower }) => {
    tower(27,26,18,48); tower(75,36,27,60);
    tree(19,61,1.34); tree(92,59,1.5); water();
    shape('M50 69L55 14H65L71 69Z',cream,ink,2);
    for (let y=28; y<63; y+=7) line(`M54 ${y}l12 -5`,tile,2.5);
    rect(34,11,52,12,teal,ink);
    for (let x=38; x<83; x+=6) rect(x,12,2,11,red);
    oval(60,11,30,6,red,ink,2); rect(31,21,59,5,'#f35838',ink);
    line('M58 9V2',ink,2);
    line('M31 63L56 76L97 68',cream,4);
    shape('M60 27H66L71 68L62 71Z','#672b3740',null);
    line('M54 29L65 28M32 24H87M36 10Q60 3 84 10','#ffcd74',1.5);
    line('M38 15H81M39 19H80','#83c6e8',1);
    for (const x of [34,42,50,58,66,74,82]) line(`M${x} 18v6`,ink,1.2);
    line('M17 53L40 62L54 70L90 64M30 57V64M40 62V67M55 70V75M69 68V73M86 65V69',tile,1.4);
    line('M48 78H74M58 81H64M33 72H43','#bc5249',1.4);
    spray(18,72,1.03,'#f26898'); spray(103,72,1.1,gold);
  }),
  novena: landmark('Novena Church', 'heritage', ({ shape, rect, line, oval, spray }) => {
    spray(11,61,.91); spray(110,60,.93);
    shape('M25 74V40L62 13L99 40V74Z',cream,ink,2);
    for (const x of [23,99]) {
      rect(x-9,30,18,45,pearl,ink,2);
      shape(`M${x-11} 32L${x} 3L${x+11} 32Z`,teal);
      line(`M${x} 7V1M${x-3} 4h6`,ink,1.7);
    }
    for (const x of [23,44,62,80,99]) shape(`M${x-6} 74v-17l6 -10 6 10v17Z`,teal);
    oval(62,34,9,9,teal,ink,2);
    line('M62 26V42M54 34H70M56 28L68 40M56 40L68 28',gold,1.6);
    shape('M31 42L62 17L92 41L62 22Z','#ffd898','#945641',.9);
    for (const x of [23,99]) {
      shape(`M${x} 7l9 24h-9Z`,'#20304a',null);
      line(`M${x-10} 33h20M${x-9} 45h18`,'#cf8c5e',1.7);
      for (const dx of [-4,3]) shape(`M${x+dx-2} 43v-6l2 -3 2 3v6Z`,teal,ink,.75);
    }
    for (const x of [23,44,62,80,99]) {
      shape(`M${x-3.8} 72V58l4 -7 3.8 7v14Z`,x===62?'#774647':'#347eb7',gold,.8);
      line(`M${x} 52v20m-4 -11h8`,'#fbc985',1);
      oval(x,56,1.3,1.7,'#f1888a');
    }
    for (let i=0;i<8;i++) oval(62+6*Math.cos(i*.785),34+6*Math.sin(i*.785),1.2,1.4,i%2?'#ff896a':'#79e3d7');
    oval(62,34,3.3,3.3,'#ef8a44',cream,1.1);
    for (let i=0;i<3;i++) rect(45-i*4,74+i*2.6,34+i*8,2.4,cream,ink,.8);
    spray(103,76,.72,'#fb6f77');
  }),
  newton: landmark('Newton Food Centre', 'market', ({ roof, rect, line, oval, tree, columns, walker, labelSign }) => {
    tree(19,54,1.3); tree(96,50,1.28);
    rect(14,37,95,24,'#77474c',ink);
    columns(13,39,6,19,24); roof(6,39,111,18); roof(33,22,56,9);
    for (let x=19; x<104; x+=19) rect(x,41,13,6,x%2?gold:'#e87355');
    for (const [x,y] of [[29,60],[56,69],[91,61]]) {
      line(`M${x} ${y}v11`,ink,4);
      oval(x,y,14,5,cream,ink,1.8);
      for (const dx of [-11,11]) oval(x+dx,y+9,5,3,red,ink);
    }
    for (const x of [19,38,57,76,95]) {
      rect(x,47,13,2,'#6f342a'); rect(x,49,13,4,'#ffe394');
      for (let i=0;i<3;i++) rect(x+1+i*4,42,2.8,3,x%2?red:cream);
    }
    rect(36,26,50,11,'#395557',ink,1.3);labelSign('NEWTON',61,32,45,8.5);
    for (const [x,y] of [[29,59],[56,68],[91,60]]) {
      oval(x,y,6,2.8,'#fc8e38','#bd5b36',.7);
      line(`M${x-5} ${y}l3 2h4l3 -2`,cream,2.1);
      line(`M${x-3} ${y-5}q-3 -3 0 -5t0 -5`,'#fffae8bc',1.5);
      rect(x+6,y-5,3,5,'#ff5847',ink,.7);
    }
    walker(76,78,'#42bfc2',1.19);
    line('M9 34Q60 50 113 34',ink,.75);
    for (const x of [12,28,45,61,77,94,109]) oval(x,44-(x-61)**2/300,1.5,2,'#ffcc39','#b35a1a',.8);
  }),
  orchard: landmark('ION Orchard', 'mall', ({ shape, line, windows, gradient, tree, tower, oval, walker, labelSign }) => {
    tower(65,5,34,69,pearl);
    shape('M8 65Q14 34 46 21Q89 10 116 38L108 71L51 60Z',gradient(14,72,'#ccfff9','#4b689b'),ink,2);
    for (let x=21; x<108; x+=12) {
      const top = 19 + (x-63)**2/100;
      line(`M${x} ${top}Q${x-18} 42 ${x+6} 62`,teal,2.4);
      line(`M${x} ${top}Q${x+23} 40 ${x-5} 61`,cream,1.5);
    }
    shape('M13 68Q44 39 81 61L107 54V76H17Z',teal);
    line('M11 64Q48 38 79 57L111 50',gold,4);
    windows(29,63,6,1,10,14,'#754576');
    tree(13,78,.83); tree(110,72,.78);
    shape('M15 49L41 27L63 22L23 46Z','#d8fbfa98',null);
    shape('M83 22L101 30L105 48L76 56L50 47Z','#3f579061',null);
    for (let i=0;i<3;i++) {
      const top=39+6*i;
      line(`M20 ${top+4}Q50 ${top-21} 81 ${top-13}T112 ${top+1}`,'#ddfaf3cb',1.1);
    }
    line('M11 65Q41 38 79 56L109 49',ink,1);
    line('M12 62Q46 37 79 54L111 47','#ffe69a',1.3);
    for (const [x,y] of [[32,29],[53,38],[85,26],[102,45]]) {
      oval(x,y,1.7,1.7,'#fffbe1');
      line(`M${x} ${y-3.2}v6.4m-3.2 -3.2h6.4`,'#fffbe1',1.1);
    }
    shape('M34 26Q55 14 79 21L83 38Q60 32 35 42Z','#1e4457bd',null);
    labelSign('ION',58,28,33,13);
    for (const x of [33,44,54,64,74,83]) line(`M${x} 67v6`,'#ffab69',2.1);
    walker(27,79,'#fa6773',1.07); walker(49,80,'#89dc88',.95); walker(87,78,'#62c4ed',1.2);
  }),
  somerset: landmark('Emerald Hill', 'heritage', ({ rect, windows, roof, line, oval, shape, spray, cycle }) => {
    for (const [x,y,c] of [[10,26,'#ff9b89'],[44,15,'#88cebb'],[78,23,'#f3c255']]) {
      rect(x,y,34,75-y,c,ink,2); roof(x-2,y+2,38,11);
      windows(x+4,y+6,3,1,9,16,jade);
      rect(x+5,55,24,20,'#775444',ink);
      for (let j=5; j<35; j+=8) oval(x+j,51,2.7,2.7,cream,jade);
      line(`M${x} 47h34M${x+17} 57v17`,cream,2.3);
    }
    for (const [x,y,c] of [[10,26,'#da5b59'],[44,15,'#278685'],[78,23,'#99625c']]) {
      for (let i=0;i<3;i++) {
        const a=x+4+i*9;
        for (let j=0;j<4;j++) rect(a+.4,y+8+3*j,6,1,'#83bd97');
        shape(`M${a} ${y+5}q3 -4 7 0Z`,cream,c,.8);
        shape(`M${a} 59h7v14h-7Z`,jade,cream,.8);
        line(`M${a+3} 61v11`,'#e3b489',.8);
      }
      for (let j=0;j<4;j++) {
        const u=x+5+j*8;
        shape(`M${u-2} 51l2 -2 2 2 -2 2Z`,c,null);
        line(`M${u-3} 46v-3`,'#765352',1.4);
      }
      line(`M${x} 55h34M${x+2} ${y+4}v${40-y}`,cream,1.55);
    }
    cycle(69,77,'#fe994b');spray(102,76,.7,red);
  }),
  dhoby_ghaut: landmark('National Museum of Singapore', 'civic', ({ rect, oval, shape, windows, columns, roof, line, tree, walker }) => {
    tree(17,52,1.02); tree(106,48,1.1);
    oval(62,29,22,23,'#849b9c',ink,2);
    rect(58,3,8,6,cream,ink);
    rect(40,25,44,26,cream,ink);
    windows(44,29,5,1,8,11);
    rect(9,48,106,27,cream,ink);
    roof(6,48,112,10,tile); windows(13,54,10,1,10,20);
    columns(37,49,6,9,27);
    shape('M30 50L62 33L94 50Z',cream,ink,2);
    oval(62,43,4,4,gold,ink);
    for (const x of [45,51,57,67,73,79]) line(`M62 7Q${x} 11 ${x} 24`,'#364b67',1.3);
    line('M62 8Q52 11 51 23M43 23H82','#d6f4e3',1.2);
    line('M40 27H84M42 38H82M8 52H30M95 52H114','#b47857',1.2);
    for (const x of [17,27,96,106]) {
      shape(`M${x-4} 71v-12q4 -10 8 0v12Z`,'#2a5364','#e5bf8c',1.45);
      line(`M${x} 58v12m-3 -9h6`,gold,.95);
    }
    shape('M38 48L62 36L86 48Z','#a08c77','#6f4d44',1.1);
    oval(62,43,3.7,3.7,cream,tile,.9);
    line('M62 40V43L64 44',ink,.9);
    line('M31 50H93M37 73H87',cream,1.8);
    for (let i=0;i<3;i++) rect(36-i*4,74+i*2.5,52+i*8,2.6,'#fff0cb','#704c48',.8);
    for (const x of [27,90]) { rect(x,50,6,17,'#c93243',cream,.8);line(`M${x+2} 52v9`,gold,1); }
    walker(72,80,'#e15f3e',1.15); walker(23,76,teal);
  }),
  city_hall: landmark('National Gallery Singapore', 'civic', ({ rect, oval, columns, shape, line, walker }) => {
    oval(32,32,22,23,'#60a69b',ink,2);
    rect(28,4,8,8,cream,ink);
    rect(10,28,44,30,cream,ink);
    columns(16,30,5,7,17);
    rect(9,46,107,30,'#765c54',ink);
    rect(50,31,65,42,teal,ink);
    columns(11,51,5,8,22); columns(52,37,8,8,35);
    shape('M4 49L29 37L54 49Z',cream);
    rect(47,30,71,8,cream,ink);
    line('M9 74H115M15 79H109',cream,3.1);
    for (const x of [14,20,26,38,44,50]) line(`M32 9Q${x} 14 ${x} 27`,'#36566c',1.4);
    line('M23 14Q17 20 17 25M10 26H54','#bde7c1',1.5);
    for (let i=0;i<8;i++) rect(54+i*8,33,4,2,'#c5794e');
    shape('M11 47L29 40L47 47Z','#a6856f',null);
    for (const x of [55,79,95]) {rect(x,41,6,21,red,cream,.7);line(`M${x+3} 43v11`,gold,1.4);}
    line('M11 72H116M19 77H113M26 81H91','#886848',1.3);
    walker(64,77,red,.94);walker(72,77,teal,1.05);
  }),
  raffles_place: landmark('The Fullerton Hotel', 'heritage', ({ water, rect, windows, line, columns, shape, labelSign }) => {
    water();
    shape('M10 61V20L40 7H93L113 23V63L83 70H28Z','#d9b686',ink,2);
    rect(16,24,91,36,'#735147',ink);
    windows(18,30,9,2,10,14);
    columns(14,25,11,9,32);
    rect(7,19,108,9,cream,ink,2);
    line('M11 60H112M16 65H107',cream,3);
    windows(39,9,7,1,8,10);
    shape('M10 20L17 27V57L11 59ZM112 23L103 28V64L112 60Z','#37294e66',null);
    line('M12 21H110M7 26H116M18 60H104','#fff6e6',1.3);
    labelSign('THE FULLERTON',60,23.6,71,6.4,'#ffdb7a');
    for (const x of [29,56,83]) {rect(x,31,7,17,'#b03b4d',gold,.7); line(`M${x+3.5} 34v10`,cream,1);}
    line('M14 64Q61 72 108 65',ink,1.6);
    for (const x of [32,43,57,74,84]) line(`M${x} 72h6m-4 3h5`,'#fff8a49c',1.6);
    shape('M42 74L83 72L74 80H51Z','#883b34',ink,1.4);
    rect(53,68,19,6,gold,ink);windows(55,69,3,1,5,5);
    line('M40 75H29M39 79H19',cream,1.2);
  }),
  marina_bay: landmark('Marina Bay Sands', 'towers', ({ line, rect, shape, spray, water, tower }) => {
    tower(5,44,18,61); tower(37,41,21,63,'#d0b5bb'); tower(73,30,15,68); tower(101,36,16,58);
    water();
    for (const x of [15,49,83]) {
      shape(`M${x} 65l9 -46h17l3 46Z`,teal,ink,2);
      for (let y=24; y<64; y+=4) rect(x+10,y,15,1.6,'#8cdef1');
      line(`M${x+1} 66l9 -45M${x+30} 65l-5 -43`,cream,3.8);
      spray(x+17,15,.7);
    }
    shape('M4 14Q53 22 119 9L106 20Q75 28 18 23Z',cream,ink,2);
    line('M18 19H63L107 15',gold,1.8);
    for (const x of [15,49,83]) {
      const h=x===83?20:24;
      shape(`M${x+10} ${h}h6l-5 40h-7Z`,'#97e2f375',null);
      shape(`M${x+21} ${h}h4l4 41h-8Z`,'#13295191',null);
      for (let i=0;i<4;i++) line(`M${x+11+i*4} ${h}l${i*2-4} ${64-h}`,'#0c567c',.8);
      for (let i=0;i<8;i++) rect(x+8+((i*3+x)%13),h+3+4*i,3,1.4,'#ffc875');
      shape(`M${x+7} 68h18l5 8 -10 -2 3 5 -16 -7Z`,'#153a7085',null);
      line(`M${x+6} 70h9m-6 4h14m-8 4h5`,'#fbefa2',1.4);
    }
    shape('M4 13Q40 16 77 11L120 8L112 14Q65 21 11 18Z','#365569',ink,1.3);
    line('M8 14Q49 17 116 9','#d7f8f4',1.2);
    for (const x of [19,29,38,46,54,67,75,91,98,106]) spray(x,15-(x*x/1900),.42);
    line('M25 64Q63 57 104 64M20 66H111','#d1f5ff',1.5);
    shape('M8 60Q26 64 32 71Q34 57 42 53Q47 70 29 73Q15 76 8 60Z',pearl,ink,1.3);
    shape('M16 55Q30 54 31 70Q16 66 16 55Z',cream,'#425981',1);
    shape('M65 73L95 71L89 78H71Z','#973b38');
    rect(75,67,12,5,cream,ink);rect(77,68,8,3,teal);
    line('M19 79H33M57 79H77M83 81H90',cream,1.6);
  }),
  marina_south_pier: landmark('Marina South Pier', 'port', ({ water, windows, rect, shape, columns, line, oval, spray, labelSign }) => {
    rect(14,23,91,34,teal,ink);
    windows(18,25,8,2,11,16);
    columns(13,24,6,18,35);
    shape('M5 21L30 12H115L104 28H13Z',pearl,ink,2);
    line('M8 21H110M10 40H111',cream,3.3);
    water();
    shape('M32 66H98L81 79H43Z',red,ink,1.8);
    rect(41,54,40,12,cream,ink);
    windows(44,56,4,1,9,9);
    line('M51 54V45L60 48',ink,2);
    line('M13 19L31 13H111M12 26L103 25M14 36H105','#fdfeeb',1.4);
    for (const x of [20,38,56,74,92])line(`M${x} 21l15 -8`,teal,1);
    labelSign('MARINA SOUTH PIER',62,34,85,7.4);
    line('M38 69H90M54 80H78M33 72H23M37 76H15','#ffffdc',1.7);
    line('M60 54V45L70 48L60 50Z',red,1.6);
    for (const x of [46,84])oval(x,70,3.1,3.1,null,ink,1.6);
    spray(11,55,.72);
  }),

  harbourfront: landmark('VivoCity', 'mall', ({ shape, gradient, line, oval, water, windows, spray, rect, tower, labelSign }) => {
    tower(41,10,23,57,'#ffdfcd');tower(73,6,24,48,pearl);
    water();
    shape('M7 54V25Q28 3 65 17T115 21V59Q88 68 60 60T7 54Z',
      gradient(19,60,'#b7e7ef','#477694'),ink,2);
    windows(13,31,10,2,10,12);
    for (const y of [25,41,54]) {
      const d = `M7 ${y}Q26 ${y-18} 64 ${y-3}T115 ${y-4}`;
      line(d,ink,8); line(d,cream,5);
    }
    oval(35,31,17,15,cream,ink,1.8);
    oval(35,31,11,9,teal);
    for (let x=57; x<98; x+=14) spray(x,63,.64);
    line('M30 67H66M67 76H93',pearl,1.7);
    shape('M25 32Q26 22 36 23L29 37Z','#9beff4',null);
    line('M12 21Q27 6 62 21T113 19M9 40Q24 25 58 38T111 37','#fffde0',1.35);
    for (const x of [56,61,67,74,80,90,99,105]) rect(x,47,2.6,4.2,x%2 ? gold : '#d3eef0');
    rect(60,26,41,11,'#aa4453',ink,.9); labelSign('VivoCity',80,32,37,8.3);
    line('M18 59L22 67H46M80 67H110M90 72H115','#2a627d',1.65);
    shape('M16 70L46 71L37 77H21Z',cream,ink,1.1);
    shape('M23 70L31 62L39 70Z',red,ink,1.2);
    line('M47 78H64M15 75H10',cream,1.5);
  }),
  chinatown: landmark('Buddha Tooth Relic Temple', 'heritage', ({ rect, shape, line, columns, oval, tower, walker }) => {
    for (const [x,y] of [[12,44],[104,29]]) tower(x,y,13,66);
    for (let i=0; i<4; i++) {
      const x = 32-i*6, y = 13+i*16, w = 124-2*x;
      rect(x,y,w,16,'#762638',ink);
      columns(x+2,y,Math.floor(w/12)+1,11,16,red);
      const eave = `M${x-9} ${y-4}q10 5 16 -3h${w-14}q7 8 16 3l-9 9h-${w}Z`;
      shape(eave, '#465565', ink, 1.8);
      line(`M${x} ${y+4}h${w}`,gold,1.7);
    }
    rect(53,64,18,13,ink);
    for (const x of [26,42,83,99]) oval(x,71,4,5,'#fd553a',gold,1.1);
    line('M43 77H81M40 81H84',cream,3);
    for (let i=0;i<4;i++) {
      const x=32-i*6,y=13+i*16,w=124-2*x;
      line(`M${x-7} ${y-3}q8 6 15 -3h${w-15}q8 7 16 2`,'#c8d6ce',1.4);
      for (let u=x+7;u<x+w-5;u+=5) {
        line(`M${u} ${y-4}v6`,'#738b9a',1.1);
        rect(u-1.1,y+6,2.5,2.5,gold);
      }
      if (i<3) for (let u=x+7;u<x+w;u+=11) {
        rect(u,y+9,5,3,'#a32932',ink,.7);
        line(`M${u+2} ${y+9}v3`,'#ffbd4c',1);
      }
      for (const end of [x-7,x+w+8]) oval(end,y-5,1.5,2.7,gold,ink,.9);
    }
    line('M47 76L53 68H71L78 76M38 83H86M12 75H35M88 75H111','#d99e59',1.6);
    rect(49,53,26,6,ink,gold,.8);
    for (const u of [53,58,63,68]) rect(u,54,2.5,3.5,gold);
    walker(34,80,teal);walker(82,80,'#ed9343');
  }),
  clarke_quay: landmark('Old Hill Street Police Station', 'heritage', ({ rect, line, shape, water, spray, roof }) => {
    water();
    rect(8,21,106,39,cream,ink,2);
    rect(40,10,42,54,cream,ink,2);
    for (let i=0; i<14; i++) {
      const x = 13+i*7, rise = i>=4 && i<10 ? 1 : 0;
      for (let j=-rise; j<4; j++) {
        const y = 26+j*8;
        rect(x,y,5,6,['#9051ae','#4e8ae1','#64be8e',gold,'#ef6760'][j+1],ink,.8);
        line(`M${x+2.5} ${y}v6`,cream,.8);
      }
    }
    shape('M51 64V60Q61 49 72 60V64Z',ink);
    line('M8 61H50M72 61H113',gold,2.6);
    for (const x of [14,42,77,106]) line(`M${x} 24V55`,'#ffc88076',1.1);
    for (let i=0;i<14;i++) {
      const x=13+i*7;
      for (let j=i>=4 && i<10 ? -1:0;j<4;j++) line(`M${x+.5} ${28+j*8}h4m-4 2h4`,'#38183180',.8);
    }
    line('M9 22H39M84 22H113M42 12H80M41 16H82','#c17a55',1.5);
    shape('M47 57L61 49L76 57L73 61Q61 50 49 61Z',cream,'#8f6358',1);
    for (const [x,c] of [[18,'#677dd6'],[32,'#59cea3'],[47,gold],[76,red],[91,gold],[103,'#e56675']]) {
      line(`M${x} 65h8m-12 3h12m-10 4h6`,c,1.8);
    }
    shape('M42 72L74 69L88 67L78 77H51Z','#974734',ink,1.1);
    rect(53,65,19,7,cream,ink); rect(55,67,15,4,teal);roof(50,66,25,4,red);
    line('M27 76H42M37 80H63M73 78H91',cream,1.4);
    spray(12,61,.9);spray(110,62,.8);
  }),
  little_india: landmark('House of Tan Teng Niah', 'heritage', ({ rect, roof, line, oval, shape, spray, cycle }) => {
    rect(13,22,97,52,'#71d5d3',ink,2);
    roof(5,24,112,16,red);
    for (let i=0; i<5; i++) {
      const x=17+i*18, c=['#fac142','#f75f87','#63b95d','#a77bca','#f28b4c'][i];
      rect(x,25,15,48,c,ink);
      rect(x+2,28,11,16,teal,cream,1.6);
      for (let j=31; j<43; j+=4) line(`M${x+3} ${j}h9`,gold,1.4);
      shape(`M${x+2} 72v-12q5 -8 11 0v12Z`,i===2?ink:jade);
      oval(x+7,49,4,3,'#fe718c',cream,1);
    }
    line('M8 54H115M13 25H111','#963252',4);
    line('M8 53H115M13 24H111',gold,2.2);
    roof(30,54,64,6,jade);
    for (let i=0;i<5;i++) {
      const x=17+i*18;
      line(`M${x+1} 27v23m5 10v11m4 0V60`,cream,1.15);
      line(`M${x} 45h15m-7 -16v13`,'#761448',1);
      for (let j=2;j<15;j+=5) shape(`M${x+j} 47l2 2 -2 2 -1 -2Z`,'#fff194',ink,.4);
      oval(x+7,58,2,2,'#a5445e',gold,1);
    }
    line('M16 72H107M44 75H79M50 78H75',tile,1.9);
    for (const x of [23,39,82,99]) {
      line(`M${x} 53v12`,ink,1.4);
      oval(x,59,3.4,4.4,'#e4334d',ink,.9);
      line(`M${x} 56v6`,gold,1.2);
    }
    cycle(88,77,'#26b8ac'); spray(105,74,.82,'#ff3f84');
  }),
  farrer_park: landmark('Sri Srinivasa Perumal Temple', 'heritage', ({ shape, rect, oval, line, spray, walker }) => {
    rect(9,58,105,16,'#dc865d',ink,2);
    for (const x of [15,101]) {
      oval(x,54,8,8,gold,ink); rect(x-8,57,16,5,'#de5b65',ink);
    }
    for (let i=0; i<6; i++) {
      const x=47-i*4, y=8+i*9;
      rect(x,y,124-2*x,10,'#6497c7',ink);
      for (let j=x+4; j<123-x; j+=8) {
        oval(j,y+5,2.7,4,(j+i)%3 ? '#f78c8b' : '#67d3ab',ink,.9);
        oval(j,y+2,1.6,1.6,gold);
      }
      line(`M${x-3} ${y+9}H${127-x}`, '#ffd864',2);
    }
    for (let x=47;x<81;x+=6) oval(x,6,2.5,3.5,gold,ink);
    shape('M48 75V62L62 54L76 62V75Z',ink,gold,2.4);
    rect(54,63,16,12,'#a34c40',gold);
    for (let i=0;i<6;i++) {
      const x=47-i*4,y=8+i*9;
      for (let j=x+4;j<123-x;j+=8) {
        line(`M${j-2} ${y+5}h4m-2 -1v3`,'#853948',.8);
        oval(j,y+3,1.3,1.3,'#eeb476');
      }
      for (const u of [x-3,127-x]) {
        oval(u,y+6,2.1,2.5,'#ea6748',ink,.7);
        oval(u,y+3,1.2,1.4,gold);
      }
      line(`M${x} ${y+7}h${124-2*x}`,'#42448c',1.2);
    }
    for (const x of [13,27,85,99]) {
      rect(x,62,9,12,teal,gold,1.4);
      rect(x+3,64,3,9,cream);
      oval(x+4.5,64,1.6,1.6,gold,ink,.6);
    }
    line('M62 62V75M48 76H76M45 79H79',cream,1.65);
    for (const x of [40,83]) spray(x,77,.56,'#fd7c27');
    walker(95,79,'#ffd843',1.08);
  }),
  boon_keng: landmark('Bendemeer Market', 'market', ({ rect, oval, roof, tower, line, spray, walker }) => {
    tower(20,8,33,47,cream); tower(62,14,37,49);
    rect(10,39,103,32,teal,ink,2);
    roof(4,42,115,13,jade);
    for (const x of [13,38,63,88]) {
      rect(x,44,22,8,x===38 ? gold : '#eb6959',ink);
      line(`M${x+4} 48h14`,cream,1.6);
      rect(x,61,22,10,cream,ink);
      oval(x+10,59,8,3,'#b7d4d9',ink);
    }
    for (const x of [27,80]) {
      oval(x,73,17,4,'#e36951',ink);
      oval(x,71,6,2.4,cream);
    }
    for (const x of [13,38,63,88]) {
      for (let k=0;k<4;k++) rect(x+2+5*k,45,3,4,k%2?cream:'#983e34');
      for (const dx of [4,17]) {
        oval(x+dx,54,2.6,2.6,'#ffc184',ink,.7);
        line(`M${x+dx-2} 52h4`,cream,1.5);
      }
      rect(x+2,63,18,5,x%2?'#ff9455':'#71a78a');
      line(`M${x+9} 56q-3 -2 0 -5`,'#ffffe8ba',1.5);
    }
    line('M18 36H99M55 29H69',cream,1.4);
    for (const x of [27,80]) {
      line(`M${x} 76v5m-9 -6v5m18 -5v5`,ink,2.6);
      oval(x,71,4,1.9,'#e9a640',ink,.5);
      rect(x+8,67,3,6,'#fbcb63',ink,.6);
    }
    walker(51,80,red,1.17);spray(12,74,.68,'#f47958');
  }),
  potong_pasir: landmark('Potong Pasir sloping roof flats', 'estate', ({ shape, line, windows, tree, rect, walker, cycle }) => {
    for (const [x, y, c] of [[10,8,'#ffc197'],[48,14,'#f9e0bc'],[88,24,'#f3b885']]) {
      shape(`M${x} 73V${y+19}l27 -19v${73-y}Z`,c,ink,1.8);
      line(`M${x-2} ${y+20}l30 -21`,tile,3.7);
      windows(x+4,y+23,3,Math.floor((49-y)/8),7,8);
      line(`M${x+23} ${y+9}V69`,red,2.5);
    }
    tree(39,73,.98); tree(79,76,.84);
    for (const [x,y] of [[10,8],[48,14],[88,24]]) {
      shape(`M${x+27} ${y}l6 4V70l-6 3Z`,'#79566b',ink,1);
      line(`M${x} ${y+22}l26 -19M${x+2} 71V${y+21}`,cream,1.3);
      for (let j=10;j<=21;j+=4.8) line(`M${x+j} ${y+22-j*.6}v${j*.6-1}`,'#c07861',1.6);
      rect(x+6,65,13,8,teal,ink,.8);
      rect(x+12,65,1.6,9,cream);
    }
    cycle(53,77,'#60c1e4');walker(72,80,red);
  }),
  woodleigh: landmark('Alkaff Lake at Bidadari Park', 'water', ({ line, shape, oval, water, tree, tower, spray, walker }) => {
    tower(72,13,24,59); tower(46,27,24,54,cream);
    tree(32,56,1.3); tree(101,60,1.18); tree(12,65,.8);
    water();
    shape('M9 57Q33 47 54 56L61 66L32 78L8 68Z','#abce59',jade,1.4);
    line('M14 61L42 56L51 62L35 73',cream,4.2);
    line('M72 69V54Q63 44 71 42L78 44M68 66L65 73',ink,2);
    oval(74,60,11,5,pearl,teal,1.3,-.3);
    line('M68 53Q62 41 73 42',cream,3);
    line('M74 42L81 44',gold,2.2);
    line('M9 15Q19 11 23 18Q27 11 35 13M19 7Q25 6 28 10Q32 6 37 7',ink,1.9);
    line('M19 54Q34 48 47 53M33 70L46 61','#406532',2);
    for (const x of [12,17,25,36,43]) line(`M${x} 56l-2 -6m2 6 1 -8m-1 8 3 -5`,jade,1.6);
    shape('M69 56Q82 60 86 55Q80 65 71 62Z','#99d7d5',teal,.8);
    oval(71,43,.9,.9,ink);
    line('M62 75h11m4 0h7m-16 3h11','#e5ffe9',1.5);
    for (const [x,y] of [[46,74],[53,68],[88,71],[103,67]]) {
      oval(x,y,4,1.7,'#66a64f',jade,.75);
      oval(x,y-2,2.5,2.2,'#ff91a8',red,.6);
    }
    spray(17,76,.76,'#eb6967'); walker(37,63,gold,.74);
  }),
  serangoon: landmark('NEX', 'mall', ({ shape, rect, line, spray, windows, walker, labelSign }) => {
    shape('M8 19L62 6L116 23V68L73 78L8 67Z','#61747d',ink,2);
    windows(16,32,9,3,10,12,'#5f8e99');
    shape('M7 17L66 9L51 45L7 39Z','#abd246',ink,1.8);
    shape('M64 12L115 21V42L51 49Z','#f9ad39');
    shape('M8 39L51 45L22 59L8 55Z','#e85b54');
    for (const x of [22,42,66,91]) spray(x,18,.58);
    line('M46 74L75 27M54 75L83 28',cream,3);
    rect(70,52,37,10,'#b6db5c',ink);
    rect(73,63,30,12,ink);
    shape('M11 19L60 12L38 19L8 36ZM66 13L102 20L66 28L53 44Z','#fff28f8f',null);
    shape('M115 24L109 28L102 65L115 67Z','#58294870',null);
    for (const x of [19,30,41,52,63,74,85,96,107]) line(`M${x} 25v15`,'#4c345736',1.2);
    labelSign('nex',32,31,31,17,'#fffdf0');
    line('M53 71L80 28M69 62H108M12 57L41 64',gold,1.2);
    windows(74,65,3,1,10,12);
    line('M15 57L40 61',cream,1.5);
    walker(36,76,'#e47131',1.1);walker(42,77,'#88c643',.89);spray(14,69,.69);
  }),
  kovan: landmark('Kovan 209 Market & Food Centre', 'market', ({ rect, shape, roof, columns, oval, spray, line, walker, labelSign }) => {
    for (let x=20; x<112; x+=20) spray(x,43,1.15);
    rect(11,42,100,27,'#733d40',ink,2);
    roof(5,43,113,18,tile);
    roof(33,27,58,12,teal);
    columns(12,43,7,16,27);
    for (const x of [18,34,50,66,82,98]) rect(x,46,10,6,x%3?cream:gold,ink);
    shape('M22 75L15 59H73L80 75Z','#659849',ink,2);
    for (let i=0; i<12; i++) {
      const x=22+i*4;
      oval(x,61+i%3*4,4,4,[gold,'#fa5654','#bee751'][i%3],ink,.9);
    }
    oval(94,72,12,4,cream,ink);
    rect(36,29,48,11,'#2b3851',ink,1.2); labelSign('KOVAN 209',60,34.5,44,7.5);
    for (let i=0;i<12;i++) {
      const x=22+i*4,y=61+i%3*4;
      oval(x-1,y-1,1.6,1.1,'#fffab29c');
      oval(x+1,y-3,2.1,1.1,jade,null,0,-.6);
    }
    shape('M21 72H79L80 78H22Z','#a7573b',ink,1.4);
    line('M21 74H78M35 73V77M63 73V77','#ffd073',1.45);
    line('M94 76V80M83 79H103',ink,2.9);
    oval(94,70,6,2.3,red);
    walker(87,68,'#f7a63e',1.07);
  }),
  hougang: landmark('Rainbow Block 316', 'estate', ({ rect, line, windows, tower, tree, shape, walker, labelSign, cycle }) => {
    tower(12,22,45,51); tower(74,15,31,56);
    rect(32,7,53,68,'#ffecce',ink,2);
    windows(35,11,6,2,8,7);
    for (const [i,c] of [red,'#ff8c2d',gold,'#7fbb54','#569cda','#805ab0'].entries()) {
      line(`M35 ${61+i*2.2}Q49 ${32+i*3.4} 83 ${25+i*3.4}`,c,3.6);
    }
    windows(62,55,3,2,7,8);
    tree(19,73,.95); tree(98,73,.8);
    shape('M85 7L94 12V52L85 68Z','#a06354',ink,1);
    line('M34 9H84L92 13M34 24H83M34 68V28','#ffbc97',1.6);
    for (const y of [16,24,32,40,48]) rect(87,y,4,4,teal,ink,.7);
    rect(36,28,18,10,teal,ink); labelSign('316',45,33,14,7.5);
    rect(42,65,14,10,jade,ink); rect(44,67,3,6,'#77c4d4');rect(50,67,3,6,'#77c4d4');
    cycle(65,76,red); walker(31,78,gold);
  }),
  buangkok: landmark('Kampong Lorong Buangkok', 'heritage', ({ shape, line, rect, windows, tree, roof, spray, cycle }) => {
    tree(15,55,1.18); tree(66,48,1.24); tree(100,56,1.09);
    for (const [x,y,c] of [[57,33,'#e8b482'],[12,42,'#8ecdbf']]) {
      rect(x,y+12,54,21,c,ink,1.8);
      roof(x-4,y+14,62,14,'#8a726e');
      for (let j=0;j<6;j++) line(`M${x+9+j*6} ${y+1}l-6 11`,pearl,1.3);
      windows(x+6,y+17,2,1,11,12,jade);
      rect(x+32,y+16,12,17,'#725047',ink);
    }
    shape('M75 64L96 56L103 60L70 84H49Z','#edcb8d','#9f7248');
    line('M15 18Q57 35 110 13V70',ink,1.8);
    line('M7 60V78M17 69V80M28 74V80M41 71V79M7 70L48 75M7 75L47 79','#725137',2.1);
    line('M15 21Q60 47 109 28',ink,.9);
    for (const [x,y,c] of [[27,26,red],[36,30,gold],[45,31,teal],[58,33,'#eb839c']]) {
      shape(`M${x} ${y}h5v7h-6Z`,c,ink,.75);
    }
    for (const [x,y] of [[57,33],[12,42]]) {
      line(`M${x+35} ${y+18}h6m-6 2h6m-6 2h6`,cream,.9);
      rect(x+2,y+32,52,1.7,tile);
    }
    cycle(83,71,'#9dcff6');spray(113,73,.7,'#f5ae62');
  }),
  sengkang: landmark('Sengkang Floating Wetland', 'water', ({ water, oval, line, shape, spray, walker }) => {
    for (let x=17; x<108; x+=17) spray(x,50,.9);
    water();
    oval(58,62,46,11,'#82b647',jade,2);
    line('M60 83L95 63H48',ink,9);
    line('M60 83L95 63H48','#f5ce98',6);
    oval(50,40,29,25,'#884874',ink,2.3);
    shape('M35 62V48C33 27 67 27 65 48V62Z','#402952',ink);
    line('M34 61Q32 29 49 34Q18 19 26 43', '#b5689e',3);
    for (const a of [-.68,0,.68]) oval(50+18*a,17,6,13,'#92be43',jade,1.6,a);
    oval(51,60,21,5,'#f6cb85',ink);
    oval(99,52,9,11,red,ink);
    shape('M24 38Q23 20 43 17L49 24Q34 22 24 38Z','#ffc4d982',null);
    shape('M65 28Q88 42 69 59L60 58Q76 44 65 28Z','#4d245d95',null);
    line('M44 34Q62 29 65 48M38 18L49 27M50 15V27M64 20L51 26','#dae763',1.6);
    line('M60 68H88L61 84M76 74L70 71M82 71L78 68M89 68L84 64','#784436',1.15);
    line('M55 62H94L61 81',cream,1.2);
    spray(90,59,.76,gold);spray(26,66,.84,'#f683ad');
    for (const x of [9,18,23,103,110]) line(`M${x} 69l-2 -9m2 9 1 -10m-1 10 3 -6`,jade,1.8);
    walker(53,62,'#4bb8de',1.12);
  }),
  punggol_mrt: landmark('Waterway Terraces', 'estate', ({ rect, line, shape, water, spray, tower }) => {
    tower(48,18,18,59); tower(61,28,21,62,'#e5bba0');
    water();
    for (const [x, y, dir] of [[17,11,1],[81,4,-1]]) {
      for (let r=0; r<7; r++) {
        const a=x+dir*r*3, b=y+8*r;
        shape(`M${a} ${b}h24l8 5v6h-32Z`,teal);
        line(`M${a-2} ${b}h27l9 4`,cream,3.2);
        rect(a+8,b+2,1.4,5,pearl); rect(a+17,b+2,1.4,5,pearl);
        if (r%2===0) spray(a+5,b,.42);
      }
    }
    line('M30 66Q61 55 94 66',jade,4);
    line('M30 64Q61 53 94 64',cream,1.8);
    for (const [x,y,dir] of [[17,11,1],[81,4,-1]]) {
      for (let r=0;r<7;r++) {
        const a=x+dir*r*3,b=y+8*r;
        for (let i=0;i<3;i++) rect(a+2+8*i,b+2.8,4.5,2.1,(r+i)%3?'#7bbacc':'#ffd55c');
        line(`M${a+25} ${b+2}l5 3`,teal,2.3);
        if (r%3===0)spray(a+17,b-.5,.36,'#ff9574');
      }
    }
    shape('M37 70L54 75L43 80L30 77ZM70 72L102 69L89 77L74 79Z','#36477675',null);
    line('M42 73H59M33 76H47M79 72H98M69 78H81','#dcffa4',1.2);
    line('M30 59Q61 48 94 59M42 56V61M61 53V59M80 56V61',ink,1.15);
    spray(19,66,.95);spray(104,68,.96);
  }),
  punggol_coast: landmark('Singapore Institute of Technology', 'campus', ({ tower, rect, shape, line, windows, tree, spray, walker, labelSign, cycle }) => {
    for (const [x,y,w] of [[9,18,36],[72,5,35],[85,33,31]]) {
      tower(x,y,w,70,'#df8c68');
      for (let i=x+4; i<x+w; i+=7) rect(i,y+4,2.5,63-y,'#ecaf85');
    }
    tree(59,57,1.14);
    shape('M24 40L86 31V50L24 60Z',ink,ink);
    windows(34,43,5,1,10,8);
    line('M23 40L87 31M23 59L86 49', '#e79765',3);
    for (let x=17;x<112;x+=15) spray(x,73,.78);
    shape('M26 42L72 35L37 54L26 56Z','#beeaff66',null);
    line('M25 42L85 33M25 57L86 48','#ffcf93',1.2);
    for (let i=0;i<6;i++) line(`M${31+i*9} ${41-i*1.4}l7 13`,cream,1.2);
    for (let x=18;x<90;x+=20) spray(x,22-x/6,.53);
    rect(83,41,24,14,'#c43f34',ink,1.1);labelSign('SIT',95,48,19,10);
    line('M29 60H90M24 65H54',gold,1.6);
    cycle(63,78,'#ff8841');walker(41,80,red,1.12);walker(86,78,gold);
  }),
};
