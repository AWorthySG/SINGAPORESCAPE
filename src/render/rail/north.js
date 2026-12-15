// Neighbourhood miniatures along the North South and North East lines.
// See docs/rail-north.md for the places and architectural references.
import { scene } from '../cityViews.js';

const ink = '#343044', cream = '#fff1c6', teal = '#316080', jade = '#276158';
const gold = '#ffc351', red = '#c64244', tile = '#a64e3c', pearl = '#d5edf0';

// Common materials and details. All distances are local to a 124 × 90 drawing.
function landmark(label, street, paint) {
  const draw = scene(({ shape, rect, line, oval, gradient, spray }) => {
    const windows = (x, y, n, rows, w = 7, h = 8, glass = teal) => {
      for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
        const u = x + i*w, v = y + j*h;
        rect(u, v, w-2, h-2, glass, ink, .8);
        rect(u+.3, v+.4, w-3, 1.2, '#b5ece6');
        if (w > 8) rect(u+w/2-1, v, .9, h-2, cream);
      }
    };
    const columns = (x, y, n, step, height, colour = cream) => {
      for (let i = 0; i < n; i++) {
        const a = x+i*step;
        rect(a, y, 4, height, colour, ink, 1.1);
        rect(a-1, y, 6, 2.5, colour, ink, .8);
      }
    };
    const roof = (x, y, w, h, colour = tile) => {
      shape(`M${x} ${y}l${h+2} -${h}h${w-2*h-4}l${h+2} ${h}Z`, colour);
      line(`M${x+4} ${y-2}h${w-8}`, '#ffc489', 1.1);
    };
    const tree = (x, y, s = 1) => {
      line(`M${x} ${y}v-${21*s}`, ink, s*5);
      line(`M${x-1} ${y}v-${21*s}`, '#c77a4a', s*2);
      spray(x, y-15*s, s);
      spray(x+2, y-24*s, s*.76);
    };
    const tower = (x, y, w, bottom, colour = pearl) => {
      rect(x, y, w, bottom-y, colour, ink, 1.8);
      rect(x+w-6, y+1, 5, bottom-y-2, '#586887');
      rect(x-1, y-1, w+2, 3, colour, ink);
      for (let j = y+5; j < bottom-5; j += 7) {
        rect(x+2, j, w-4, 4, teal);
        rect(x+2, j, w*.62, 1, '#91d8e8');
      }
    };
    const water = () => {
      oval(62, 71, 59, 15, gradient(55, 85, '#277b9e', '#71daca'), jade, 1.7);
      line('M12 71h13m5 6h9m7 4h17m4 -5h12m7 -5h21', '#dcfff1', 1.7);
    };
    const lawn = street === 'park' || street === 'water';
    oval(62, 75, 57, 10, lawn ? '#99c758' : '#d9a478', lawn ? jade : '#87514f');
    paint({ shape, rect, line, oval, gradient, spray, windows, columns, roof, tower, water, tree });
    spray(13, 78, .8, '#ff7c94');
    spray(108, 76, .92, gold);
  });
  return { label, street, draw };
}

export const places = {
  jurong_east: landmark('Science Centre Singapore', 'civic', ({ shape, line, oval, rect, gradient, windows }) => {
    shape('M7 61Q12 8 59 8Q104 9 112 61Z', gradient(8, 58, '#fbf5d8', '#76b9bf'), ink, 2);
    for (const x of [8,26,50,73,95,111]) line(`M59 9Q${x} 20 ${x} 59`, teal, 1.4);
    line('M18 31Q61 45 102 31M10 46Q62 61 108 46', teal, 1.7);
    rect(7, 53, 87, 22, cream, ink, 2);
    windows(13, 59, 6, 1, 11, 14);
    rect(76, 42, 36, 34, '#ff913e', ink, 2);
    for (const a of [0,.95,-.95]) oval(94, 58, 14, 5, null, cream, 1.5, a);
    oval(94, 58, 2.3, 2.3, teal);
  }),
  bukit_batok: landmark('Bukit Batok Nature Park', 'park', ({ line, shape, rect, spray, tree }) => {
    shape('M5 67L17 35L40 44L72 19L94 24L116 68Z', '#4a9053', jade);
    line('M64 44L74 3L84 44M68 24H80M69 17H79', ink, 2.5);
    line('M74 4V41M68 30H80', '#ff845a', 2.3);
    for (let x = 14; x < 115; x += 15) spray(x, 45 - 9*Math.sin(x/35), 1.1);
    for (let i = 0; i < 9; i++) rect(50-i*2, 42+i*4, 25+i*4, 5, '#f5dcc0', ink, 1);
    line('M27 76L46 36M97 76L79 36', '#654543', 3.4);
    tree(19, 69, 1.16); tree(107, 65);
  }),
  bukit_gombak: landmark('Little Guilin', 'water', ({ shape, line, spray, gradient, water }) => {
    water();
    shape('M11 62L20 29L31 31L42 14L53 22L75 6L98 14L110 60L82 69L45 56Z',
      gradient(10,68,'#c8b0a4','#585469'), ink, 2);
    shape('M43 15L56 23L73 7L62 47L41 55L50 32Z', '#837889', null);
    line('M75 12L67 38L74 58M83 19L91 50M30 37L24 51M43 24L38 46', '#e4c6a8', 3);
    for (const [x,y] of [[20,38],[37,24],[59,22],[80,14],[96,24],[103,57],[15,60]]) spray(x,y,.95);
    line('M56 65L78 72H96M14 65H39', '#175565', 2);
  }),
  brickland: landmark('Keat Hong Mirage', 'estate', ({ tower, shape, rect, tree, windows }) => {
    tower(9, 25, 27, 72, '#efb483'); tower(79, 19, 33, 73);
    tower(29, 7, 51, 69, cream);
    for (const x of [33,60]) rect(x, 11, 6, 56, '#c26446', ink);
    shape('M23 75V53H72L91 63V76Z', '#ce704b');
    windows(28,58,4,1,11,15);
    tree(100,74,.92); tree(15,75,.82);
  }),
  choa_chu_kang: landmark('Lot One Shoppers’ Mall', 'mall', ({ rect, shape, line, windows, tree }) => {
    shape('M12 68V24L68 9L109 16V73H27Z', '#e9d7bc', ink, 2);
    windows(19,31,8,3,11,10);
    shape('M11 26L58 16V42L11 52Z', '#4686a6');
    line('M13 31L53 22M13 46L53 37', pearl, 2);
    for (const [x,y,c] of [[61,16,'#ec6e6b'],[79,29,gold],[56,37,'#4ebbaa']]) rect(x,y,24,20,c,ink,2);
    rect(33,59,53,17,teal,ink);
    windows(37,62,4,1,12,14);
    tree(103,75);
  }),
  yew_tee: landmark('YewTee Point', 'mall', ({ tower, rect, shape, windows, tree, line }) => {
    tower(16,12,28,53); tower(75,5,32,56,cream);
    shape('M8 38Q61 19 115 37V71Q59 82 8 71Z', '#f0cca1', ink, 2);
    windows(13,45,9,2,11,13);
    line('M8 40Q60 23 115 39M10 57Q62 63 114 56', red, 4);
    rect(46,44,31,32,'#76516b',ink);
    windows(49,49,2,1,13,27);
    tree(22,72,.78);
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
  }),
  kranji_mrt: landmark('Kranji War Memorial', 'park', ({ shape, line, columns, rect, tree }) => {
    tree(18,62,1.25); tree(106,61,1.17);
    columns(18,36,12,8,21);
    shape('M7 26L62 36L117 26L108 36L61 43L16 36Z', cream, ink, 2);
    shape('M54 56L59 5H65L70 56Z', '#f2e0bb', ink, 2);
    line('M62 9V52', '#cfab85', 2);
    for (let i = 0; i < 4; i++) rect(31-i*4,55+i*3,62+i*8,3,cream,ink);
    for (const x of [24,37,50,75,88,101]) rect(x,70,5,7,pearl,ink);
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
  }),
  woodlands: landmark('Woodlands Waterfront Jetty', 'water', ({ water, tower, shape, line, rect, roof }) => {
    for (const [x,y] of [[11,38],[29,26],[61,31],[92,22]]) tower(x,y,20,61);
    water();
    shape('M13 47H93L116 57H74L64 83H40L57 57H13Z', '#d59663', ink, 2);
    rect(15,36,32,18,cream,ink); roof(10,37,42,9,teal);
    line('M16 58V64M87 58V66M106 58V63M38 79L56 49M61 79L73 49', ink, 2.5);
    line('M48 76H62M51 70H65M54 64H67M57 58H70', cream, 1.5);
  }),
  admiralty: landmark('Kampung Admiralty', 'estate', ({ tower, rect, spray, columns }) => {
    tower(27,8,27,55); tower(63,4,33,51,cream);
    columns(18,54,8,12,20);
    for (let i = 0; i < 3; i++) {
      const x = 11+i*6, y = 57-i*12;
      rect(x,y,102-i*12,11,teal,ink);
      rect(x-2,y-2,106-i*12,4,cream,ink);
      for (let u = x+4; u < 110-i*6; u += 13) spray(u,y-3,.55, u%3 ? null : gold);
    }
  }),
  sembawang: landmark('Beaulieu House', 'heritage', ({ shape, roof, rect, windows, tree, columns }) => {
    tree(105,54,1.2);
    rect(14,32,96,40,'#f4d8a4',ink,2);
    roof(7,34,107,19); windows(22,39,8,1,10,14);
    rect(18,54,87,18,teal,ink);
    columns(19,52,8,12,21);
    shape('M38 38L60 15L82 38Z',cream,ink,2);
    windows(55,29,1,1,11,9);
    roof(26,55,71,8,jade); tree(17,74,.84);
  }),
  canberra: landmark('Canberra Plaza', 'mall', ({ line, shape, windows, oval, rect }) => {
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
  }),
  yishun: landmark('Northpoint City', 'mall', ({ rect, line, tower, windows, spray }) => {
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
  }),
  khatib: landmark('Lower Seletar Heritage Bridge', 'water', ({ water, shape, line, spray }) => {
    for (let x = 17; x < 112; x += 17) spray(x,53,1.1);
    water();
    shape('M18 53L83 42L118 55L37 79Z', '#cf955a',ink,2);
    for (let i = 0; i < 6; i++) {
      const x = 34+i*14, y = 74-i*4;
      line(`M${x} ${y}l-8 -43m8 43l8 -50`,ink,4);
      line(`M${x} ${y}l-8 -43m8 43l8 -50`,gold,1.8);
    }
    line('M29 31L106 8M37 21L114 2M32 71L111 51',tile,3);
  }),
  yio_chu_kang: landmark('Yio Chu Kang Stadium', 'sport', ({ oval, shape, line, columns, rect }) => {
    columns(22,22,6,15,34);
    shape('M15 27L87 18L109 48H24Z',teal,ink,2);
    for (let i = 0; i < 4; i++) line(`M22 ${28+i*5}l${68+i*4} -6`,i%2?gold:red,3);
    shape('M10 24L23 11L98 7L104 16Z',cream);
    for (const x of [12,111]) { rect(x,19,3,38,ink); rect(x-5,14,13,8,cream,ink); }
    oval(62,61,57,22,tile,ink,2);
    for (let i = 0; i < 3; i++) oval(62,61,54-i*5,19-i*3,null,cream,.9);
    oval(62,61,42,11,'#68ae4b',jade);
    oval(62,61,8,5,null,cream); line('M62 51V71',cream);
  }),
  ang_mo_kio: landmark('AMK Hub', 'mall', ({ rect, shape, windows, line, oval, tree }) => {
    shape('M8 61V18L52 8L115 24V71H23Z','#eccb9f',ink,2);
    windows(13,26,9,3,11,12);
    shape('M8 22L60 9L114 24V33L58 23L8 34Z','#f4eaca');
    shape('M31 18Q50 8 75 17V66Q49 74 31 65Z','#e26942',ink,2);
    for (const x of [36,44,52,60,68]) rect(x,21,4,40,'#ffbb55');
    line('M30 32Q51 27 76 32M30 47Q51 44 76 47',cream,3);
    rect(25,60,51,9,teal,ink);
    rect(53,56,59,21,'#8bc443',ink,2);
    windows(56,59,5,1,11,11);
    for (const x of [64,100]) oval(x,77,4,4.5,ink);
    tree(17,74,.94);
  }),
  bishan: landmark('Sky Habitat', 'condo', ({ tower, rect, line, spray }) => {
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
  }),
  braddell: landmark('News Centre', 'works', ({ rect, tower, windows, shape, line }) => {
    tower(8,29,48,70,cream); tower(63,19,50,71,pearl);
    rect(36,9,40,67,cream,ink,2);
    rect(41,15,30,42,'#416f89',ink);
    for (let y=19; y<56; y+=6) line(`M41 ${y}h30`, pearl);
    windows(40,61,3,1,11,15);
    shape('M63 62L92 54L105 71L74 81Z',cream);
    line('M69 64L90 58M74 68L94 63M78 73L98 67',ink,2);
  }),
  toa_payoh: landmark('Toa Payoh Town Park Tower', 'park', ({ rect, water, line, shape, oval, tree }) => {
    tree(19,61,1.34); tree(92,59,1.5); water();
    shape('M50 69L55 14H65L71 69Z',cream,ink,2);
    for (let y=28; y<63; y+=7) line(`M54 ${y}l12 -5`,tile,2.5);
    rect(34,11,52,12,teal,ink);
    for (let x=38; x<83; x+=6) rect(x,12,2,11,red);
    oval(60,11,30,6,red,ink,2); rect(31,21,59,5,'#f35838',ink);
    line('M58 9V2',ink,2);
    line('M31 63L56 76L97 68',cream,4);
  }),
  novena: landmark('Novena Church', 'heritage', ({ shape, rect, line, oval }) => {
    shape('M25 74V40L62 13L99 40V74Z',cream,ink,2);
    for (const x of [23,99]) {
      rect(x-9,30,18,45,pearl,ink,2);
      shape(`M${x-11} 32L${x} 3L${x+11} 32Z`,teal);
      line(`M${x} 7V1M${x-3} 4h6`,ink,1.7);
    }
    for (const x of [23,44,62,80,99]) shape(`M${x-6} 74v-17l6 -10 6 10v17Z`,teal);
    oval(62,34,9,9,teal,ink,2);
    line('M62 26V42M54 34H70M56 28L68 40M56 40L68 28',gold,1.6);
  }),
  newton: landmark('Newton Food Centre', 'market', ({ roof, rect, line, oval, tree, columns }) => {
    tree(19,54,1.3); tree(96,50,1.28);
    rect(14,37,95,24,'#77474c',ink);
    columns(13,39,6,19,24); roof(6,39,111,18); roof(33,22,56,9);
    for (let x=19; x<104; x+=19) rect(x,41,13,6,x%2?gold:'#e87355');
    for (const [x,y] of [[29,60],[56,69],[91,61]]) {
      line(`M${x} ${y}v11`,ink,4);
      oval(x,y,14,5,cream,ink,1.8);
      for (const dx of [-11,11]) oval(x+dx,y+9,5,3,red,ink);
    }
  }),
  orchard: landmark('ION Orchard', 'mall', ({ shape, line, windows, gradient, tree, tower }) => {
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
  }),
  somerset: landmark('Emerald Hill', 'heritage', ({ rect, windows, roof, line, oval }) => {
    for (const [x,y,c] of [[10,26,'#ff9b89'],[44,15,'#88cebb'],[78,23,'#f3c255']]) {
      rect(x,y,34,75-y,c,ink,2); roof(x-2,y+2,38,11);
      windows(x+4,y+6,3,1,9,16,jade);
      rect(x+5,55,24,20,'#775444',ink);
      for (let j=5; j<35; j+=8) oval(x+j,51,2.7,2.7,cream,jade);
      line(`M${x} 47h34M${x+17} 57v17`,cream,2.3);
    }
  }),
  dhoby_ghaut: landmark('National Museum of Singapore', 'civic', ({ rect, oval, shape, windows, columns, roof }) => {
    oval(62,29,22,23,'#849b9c',ink,2);
    rect(58,3,8,6,cream,ink);
    rect(40,25,44,26,cream,ink);
    windows(44,29,5,1,8,11);
    rect(9,48,106,27,cream,ink);
    roof(6,48,112,10,tile); windows(13,54,10,1,10,20);
    columns(37,49,6,9,27);
    shape('M30 50L62 33L94 50Z',cream,ink,2);
    oval(62,43,4,4,gold,ink);
  }),
  city_hall: landmark('National Gallery Singapore', 'civic', ({ rect, oval, columns, shape, line }) => {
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
  }),
  raffles_place: landmark('The Fullerton Hotel', 'heritage', ({ water, rect, windows, line, columns, shape }) => {
    water();
    shape('M10 61V20L40 7H93L113 23V63L83 70H28Z','#d9b686',ink,2);
    rect(16,24,91,36,'#735147',ink);
    windows(18,30,9,2,10,14);
    columns(14,25,11,9,32);
    rect(7,19,108,9,cream,ink,2);
    line('M11 60H112M16 65H107',cream,3);
    windows(39,9,7,1,8,10);
  }),
  marina_bay: landmark('Marina Bay Sands', 'towers', ({ line, rect, shape, spray, water }) => {
    water();
    for (const x of [15,49,83]) {
      shape(`M${x} 65l9 -46h17l3 46Z`,teal,ink,2);
      for (let y=24; y<64; y+=4) rect(x+10,y,15,1.6,'#8cdef1');
      line(`M${x+1} 66l9 -45M${x+30} 65l-5 -43`,cream,3.8);
      spray(x+17,15,.7);
    }
    shape('M4 14Q53 22 119 9L106 20Q75 28 18 23Z',cream,ink,2);
    line('M18 19H63L107 15',gold,1.8);
  }),
  marina_south_pier: landmark('Marina South Pier', 'port', ({ water, windows, rect, shape, columns, line }) => {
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
  }),

  harbourfront: landmark('VivoCity', 'mall', ({ shape, gradient, line, oval, water, windows, spray }) => {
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
  }),
  chinatown: landmark('Buddha Tooth Relic Temple', 'heritage', ({ rect, shape, line, columns, oval }) => {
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
  }),
  clarke_quay: landmark('Old Hill Street Police Station', 'heritage', ({ rect, line, shape, water }) => {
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
  }),
  little_india: landmark('House of Tan Teng Niah', 'heritage', ({ rect, roof, line, oval, shape }) => {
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
  }),
  farrer_park: landmark('Sri Srinivasa Perumal Temple', 'heritage', ({ shape, rect, oval, line }) => {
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
  }),
  boon_keng: landmark('Bendemeer Market', 'market', ({ rect, oval, roof, tower, line }) => {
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
  }),
  potong_pasir: landmark('Potong Pasir sloping roof flats', 'estate', ({ shape, line, windows, tree }) => {
    for (const [x, y, c] of [[10,8,'#ffc197'],[48,14,'#f9e0bc'],[88,24,'#f3b885']]) {
      shape(`M${x} 73V${y+19}l27 -19v${73-y}Z`,c,ink,1.8);
      line(`M${x-2} ${y+20}l30 -21`,tile,3.7);
      windows(x+4,y+23,3,Math.floor((49-y)/8),7,8);
      line(`M${x+23} ${y+9}V69`,red,2.5);
    }
    tree(39,73,.98); tree(79,76,.84);
  }),
  woodleigh: landmark('Alkaff Lake at Bidadari Park', 'water', ({ line, shape, oval, water, tree, tower }) => {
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
  }),
  serangoon: landmark('NEX', 'mall', ({ shape, rect, line, spray, windows }) => {
    shape('M8 19L62 6L116 23V68L73 78L8 67Z','#61747d',ink,2);
    windows(16,32,9,3,10,12,'#5f8e99');
    shape('M7 17L66 9L51 45L7 39Z','#abd246',ink,1.8);
    shape('M64 12L115 21V42L51 49Z','#f9ad39');
    shape('M8 39L51 45L22 59L8 55Z','#e85b54');
    for (const x of [22,42,66,91]) spray(x,18,.58);
    line('M46 74L75 27M54 75L83 28',cream,3);
    rect(70,52,37,10,'#b6db5c',ink);
    rect(73,63,30,12,ink);
  }),
  kovan: landmark('Kovan 209 Market & Food Centre', 'market', ({ rect, shape, roof, columns, oval, spray }) => {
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
  }),
  hougang: landmark('Rainbow Block 316', 'estate', ({ rect, line, windows, tower, tree }) => {
    tower(12,22,45,51); tower(74,15,31,56);
    rect(32,7,53,68,'#ffecce',ink,2);
    windows(35,11,6,2,8,7);
    for (const [i,c] of [red,'#ff8c2d',gold,'#7fbb54','#569cda','#805ab0'].entries()) {
      line(`M35 ${61+i*2.2}Q49 ${32+i*3.4} 83 ${25+i*3.4}`,c,3.6);
    }
    windows(62,55,3,2,7,8);
    tree(19,73,.95); tree(98,73,.8);
  }),
  buangkok: landmark('Kampong Lorong Buangkok', 'heritage', ({ shape, line, rect, windows, tree, roof }) => {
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
  }),
  sengkang: landmark('Sengkang Floating Wetland', 'water', ({ water, oval, line, shape, spray }) => {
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
  }),
  punggol_mrt: landmark('Waterway Terraces', 'estate', ({ rect, line, shape, water, spray }) => {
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
  }),
  punggol_coast: landmark('Singapore Institute of Technology', 'campus', ({ tower, rect, shape, line, windows, tree, spray }) => {
    for (const [x,y,w] of [[9,18,36],[72,5,35],[85,33,31]]) {
      tower(x,y,w,70,'#df8c68');
      for (let i=x+4; i<x+w; i+=7) rect(i,y+4,2.5,63-y,'#ecaf85');
    }
    tree(59,57,1.14);
    shape('M24 40L86 31V50L24 60Z',ink,ink);
    windows(34,43,5,1,10,8);
    line('M23 40L87 31M23 59L86 49', '#e79765',3);
    for (let x=17;x<112;x+=15) spray(x,73,.78);
  }),
};
