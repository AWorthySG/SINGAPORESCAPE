// Circle and Downtown street portraits. The scene helper caches the resulting
// illustration. All detail, including signs and reflected light, is vector art.
// See docs/rail-central.md for architectural references and compressed views.
import { scene } from '../cityViews.js';

const ink = '#32334b', cream = '#fff2ca', gold = '#ffbe48', rose = '#eb526f';
const teal = '#1b6571', tile = '#c54c38', blue = '#8fdfef', ivory = '#fffdf1';

function place(label, street, paint) {
  return { label, street, draw: scene(g => {
    const { shape, rect, oval, line, spray, gradient } = g;
    const shore = street === 'water' || street === 'port';
    const park = street === 'park';
    oval(62, 77, 58, 10, shore ? '#419ebd' : park ? '#81ad41' : '#c4855e', ink, 1.6);
    oval(62, 75, 56, 9, shore ? '#72d8e0' : park ? '#bbdb65' : '#f3c785');
    line('M17 78l10 1M35 81l13 1M83 80l15 -1M29 75l14 -1M72 76h9', shore ? ivory : cream, 1.7);
    const glass = (y, h) => gradient(y, y + h, '#bdeafa', '#3b648e');
    // A three-quarter view with a shaded return, lit windows and roof coping.
    function block(x, y, w, h, face = cream, rows = 4, cols = 4) {
      shape(`M${x} ${y}l7 -4h${w}v${h}l-7 4Z`, '#5a6682');
      rect(x, y, w, h, face, ink, 1.5);
      line(`M${x} ${y}h${w}l7 -4`, ivory, 1.8);
      const dx = (w - 4) / cols, dy = (h - 4) / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const left = x + 2 + c * dx, top = y + 2 + r * dy;
        rect(left, top, dx - 1.4, dy * .72, (r * 5 + c * 3) % 11 ? '#284763' : gold);
        rect(left, top, dx - 1.4, dy * .25, blue);
      }
    }
    function tree(x, y, s = 1) {
      line(`M${x} ${y}l${-2*s} ${-22*s}`, ink, 5 * s);
      line(`M${x} ${y}l${-2*s} ${-22*s}`, '#bc8053', 2 * s);
      spray(x - 5*s, y - 14*s, s);
      spray(x + 6*s, y - 18*s, .9*s);
      spray(x, y - 26*s, .8*s);
    }
    function arch(x, y, w, h, colour = teal, edge = cream) {
      shape(`M${x} ${y}v-${h-w/2}a${w/2} ${w/2} 0 0 1 ${w} 0V${y}Z`, colour, edge, 2);
      line(`M${x+w/2} ${y-h+2}V${y}`, edge, 1);
    }
    function awning(x, y, w, colour) {
      shape(`M${x} ${y}h${w}l4 9h-${w+8}Z`, colour);
      for (let i = 3; i < w; i += 8) line(`M${x+i} ${y+1}l${5*i/w-2.5} 7`, cream, 3.8);
    }
    paint({ ...g, glass, block, tree, arch, awning });
    if (!shore) {
      spray(13, 78, .74, gold);
      spray(107, 79, .87, rose);
    }
  }) };
}

export const places = {
  bras_basah: place('Bras Basah reflecting pool', 'campus', ({ block, tree, shape, line, glass }) => {
    block(25, 23, 62, 35, '#e4ae80', 3, 6);
    tree(103, 58, 1.28);
    tree(18, 52, .8);
    shape('M24 43L115 53L96 80L6 66Z', glass(43, 39), cream, 4);
    for (let x = 27; x < 110; x += 14) line(`M${x} ${41+x*.11}l-18 23`, teal);
    line('M17 52L106 64M13 59L102 71', teal);
    line('M43 51l21 4M38 57l11 2M69 68l18 3', ivory, 2.1);
  }),
  esplanade: place('Esplanade theatres', 'water', ({ ctx, gradient, shape, line, rect }) => {
    rect(10, 54, 104, 19, teal, ink);
    for (const [x, y, s] of [[83,59,.87],[41,68,1.1]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      shape('M-32 0C-40 -53 25 -66 32 -11L30 0Q0 8 -32 0Z', gradient(-48,0,'#a4e2da','#266480'));
      for (let j = 0; j < 5; j++) for (let i = j === 0 ? -1 : -3; i <= (j === 0 ? 1 : 3); i++) {
        const u = i * 8, v = -39 + j * 8 + i*i*.75;
        shape(`M${u-5} ${v}l${4+i} -8 5 9Z`, j % 2 ? '#f9e6b4' : ivory, '#384760', .9);
      }
      ctx.restore();
    }
    line('M17 75H96M62 80H76', ivory, 2);
  }),
  promenade: place('Singapore Flyer', 'water', ({ oval, line, block, rect }) => {
    block(5, 49, 20, 24, '#57bebd', 3, 3);
    block(87, 35, 21, 39, '#63b5db', 5, 3);
    for (let i = 0; i < 14; i++) {
      const a = i * Math.PI / 7;
      line(`M58 37l${30*Math.cos(a)} ${30*Math.sin(a)}`, '#487686');
    }
    for (const [c, w] of [[ink,6],[ivory,3]]) {
      oval(58,37,30,30,null,c,w);
      line('M42 75L58 37L76 75', c, w);
    }
    for (let i = 0; i < 14; i++) {
      const a = i * Math.PI / 7;
      rect(54+31*Math.cos(a),34+31*Math.sin(a),8,6,i%3 ? blue : rose, ink,1.4);
    }
    oval(58,37,5,5,gold,ink);
  }),
  nicoll_highway: place('Golden Mile Complex', 'towers', ({ rect, line, shape, spray }) => {
    shape('M7 72V45L31 8H96L117 63V74Z', '#b2683f');
    for (let i = 0; i < 8; i++) {
      const x = 27-i*2.6, y = 9+i*8;
      rect(x,y,66+i*4,9,i===6 ? tile : gold,ink);
      rect(x+3,y+2,60+i*4,4,teal);
      for (let j = 6; j < 62+i*4; j += 10) line(`M${x+j} ${y}v6`, cream, 1.5);
      line(`M${x} ${y+6}h${66+i*4}`, cream, 2);
    }
    for (const x of [28,52,92]) spray(x,60,.43);
  }),
  stadium: place('National Stadium', 'sport', ({ oval, line, shape, gradient }) => {
    oval(62,62,56,16,'#bc373f',ink,2);
    for (let x=15; x<=111; x+=8) line(`M${x} 60l-3 ${15-Math.abs(x-63)*.16}`,cream,2);
    shape('M5 61C10 5 100 -12 119 53Q65 81 5 61Z',gradient(16,70,ivory,'#738ea5'));
    for (const x of [15,29,47,68,94,109]) line(`M52 24Q${x} 30 ${x} ${68-Math.abs(x-58)*.2}`,'#567592');
    oval(58,29,28,9,ink,ivory,3,-.14);
    line('M40 33Q59 24 79 28',rose,4);
    line('M29 53Q62 63 102 48',ivory,3);
  }),
  mountbatten: place('Mountbatten Road bungalows', 'heritage', ({ tree, arch, rect, shape, line }) => {
    tree(20,69,1.4);
    tree(100,64,1.27);
    rect(24,39,76,36,cream,ink);
    shape('M13 40L35 19H88L110 40Z',tile);
    shape('M39 39L62 12L86 39Z',cream,ink,2);
    line('M35 40L62 10L89 40M62 17V39M51 27L62 38L73 27',ink,3);
    for (const x of [28,47,66,85]) arch(x,71,11,24,teal, '#a27855');
    line('M20 44H104M20 72H104',ink,2.4);
  }),
  dakota: place('Old Airport Road Food Centre', 'market', ({ rect, line, shape, oval, awning, tree }) => {
    tree(102,58,1.15);
    rect(10,39,99,34,cream,ink);
    shape('M6 37L23 23H94L114 37Z',tile);
    for (let x=15; x<100; x+=18) {
      rect(x,42,15,28,teal,ink);
      rect(x,42,15,7,x%4===1 ? rose : gold);
      oval(x+7,46,4,2,ivory);
    }
    awning(16,51,88,'#ee6245');
    for (const x of [31,63,89]) {
      line(`M${x} 71v8`, ink, 3);
      oval(x,72,9,3,'#f69251',ink);
    }
  }),
  macpherson: place('Circuit Road flats', 'estate', ({ block, spray, line, rect }) => {
    block(12,13,61,60,'#ffc78c',8,7);
    block(75,28,30,45,cream,6,3);
    for (let y=19; y<68; y+=7) {
      line(`M12 ${y}h59`, cream, 2.6);
      if (y%2) spray(39,y,.4,rose);
    }
    rect(24,9,11,65,'#ec6e52',ink);
    for (let y=14; y<70; y+=7) rect(26,y,7,3,teal);
    line('M85 30V70M94 30V70',gold,3);
  }),
  tai_seng: place('18 Tai Seng', 'works', ({ block, rect, shape, line, glass }) => {
    block(30,12,68,56,'#a0bcc8',9,8);
    shape('M13 32L74 44V76L13 65Z',glass(32,38));
    for (let x=17; x<73; x+=6) line(`M${x} ${30+x*.2}v31`, ivory,1.7);
    shape('M73 44L109 30V64L73 76Z',teal);
    line('M74 55L108 42M74 62L108 49',blue,2);
    rect(80,51,19,22,tile,ink);
    line('M84 58v10M89 58h6v10h-6ZM89 63h6',cream,1.8);
  }),
  bartley: place('Maris Stella High School', 'campus', ({ block, shape, tree, rect, line }) => {
    block(14,32,89,41,'#d8dee1',4,10);
    shape('M8 32L24 20H98L114 32Z',teal);
    rect(41,14,28,60,cream,ink);
    shape('M35 30L55 8L75 30Z',teal);
    shape('M55 15l2 5 6 1 -5 3 1 5 -4 -3 -4 3 1 -5 -5 -3 6 -1Z',gold,ivory);
    line('M50 37v32M60 37v32',teal,4);
    tree(101,74,.9);
  }),
  lorong_chuan: place('New Tech Park', 'mall', ({ rect, line, shape, spray, glass }) => {
    rect(13,32,96,40,glass(32,40),ink);
    shape('M3 32L20 14H103L119 32Z','#efca87');
    for (let x=12; x<116; x+=7) line(`M${x} 31L${10+x*.82} 16`,ink,1.8);
    for (let x=17; x<110; x+=12) line(`M${x} 31v42`,ivory,2.8);
    for (let i=0; i<3; i++) {
      rect(13+i*16,51+i*8,36,8,'#d78154',ink);
      spray(28+i*16,50+i*8,.85);
    }
    line('M13 47H109',cream,2);
  }),
  marymount: place('Shunfu Mart', 'market', ({ block, rect, line, oval }) => {
    block(59,12,30,45,'#f4c59a',6,4);
    rect(10,32,99,43,teal,ink);
    for (let x=11; x<107; x+=8) line(`M${x} 34l7 18m-7 0 7 -18`, gold,2);
    line('M9 32H110M9 53H110',gold,4);
    for (const x of [20,42,66,88]) {
      rect(x,59,18,15,'#402e47',cream);
      oval(x+8,60,5,4,rose,ink);
      line(`M${x+5} 60h6`, cream,2);
    }
  }),
  caldecott: place('Caldecott Hill studios', 'civic', ({ tree, block, line, shape, oval }) => {
    tree(23,59,1.2);
    shape('M72 64L83 5L93 64Z','#cce3e1');
    for (let i=1; i<=5; i++) line(`M${83-i*1.8} ${7+i*10}h${i*3.4}l-${3*i} -8`,tile,2);
    for (const s of [-1,1]) for (const r of [10,16]) line(`M${83+s*r} 6q${10*s} 9 0 18`,teal,2);
    oval(83,15,3,3,rose,ink);
    block(12,43,58,30,'#e7b586',3,7);
    block(72,54,30,20,ivory,2,4);
  }),
  bukit_brown: place('Bukit Brown Cemetery', 'park', ({ tree, shape, arch, oval, line, spray }) => {
    tree(31,59,1.45);
    tree(91,61,1.4);
    shape('M13 55Q36 64 46 45L57 34H71L81 45Q92 64 111 55L105 70Q61 84 19 70Z','#94a49c');
    arch(48,66,29,31,'#69645d','#c6c7a7');
    line('M54 51v8M62 42v18M70 50v9',gold,2.3);
    for (const x of [25,98]) {
      oval(x,58,8,11,'#a2aca1',ink);
      oval(x,48,9,8,'#d6d7bc',ink);
      for (const d of [-3,3]) oval(x+d,47,1.7,2,ink);
      spray(x+5,69,.52);
    }
  }),
  botanic_gardens: place('Eco-Lake', 'water', ({ tree, line, shape, oval, spray }) => {
    tree(20,57,1.23);
    tree(89,49,1.14);
    oval(61,63,56,17,'#4da4b4',teal);
    for (const x of [16,34,53,76,98]) spray(x,49,.8,rose);
    shape('M38 58Q66 50 73 61C81 51 57 40 72 28Q85 22 87 34Q72 29 78 43C95 68 64 82 38 58Z',ink);
    shape('M84 29L96 36L85 36Z',tile);
    oval(81,30,1.4,1.4,ivory);
    line('M51 59Q56 65 68 61M30 69h16M66 72h23',ivory,2);
  }),
  farrer_road: place('Empress Road Market', 'market', ({ tree, rect, shape, oval, awning, spray }) => {
    tree(100,60,1.24);
    rect(17,35,86,37,teal,ink);
    shape('M9 36L35 16H83L113 36Z',tile);
    shape('M34 37L56 19L78 37Z',cream);
    oval(56,30,4,4,teal,ink);
    awning(20,40,77,'#63b48a');
    for (const x of [23,44,65,86]) {
      rect(x,61,15,13,'#d17842',ink);
      spray(x+7,59,.69,x%2 ? rose : gold);
    }
  }),
  holland_village: place('Holland Village windmill', 'shops', ({ block, awning, shape, oval, ctx, line }) => {
    block(53,28,51,45,'#ffc668',3,5);
    awning(56,49,48,rose);
    shape('M20 76L30 30H49L58 76Z',cream);
    shape('M23 33L39 14L56 33Z',tile);
    for (let j=0; j<4; j++) {
      ctx.save();
      ctx.translate(39,32);
      ctx.rotate(j*Math.PI/2+.62);
      line('M0 0H31',ink,3);
      shape('M9 0L11 -6H31V0Z',ivory);
      line('M16 -5V0M23 -5V0',tile);
      ctx.restore();
    }
    oval(39,32,4,4,gold,ink);
  }),
  one_north: place('Fusionopolis', 'towers', ({ block, oval, line, glass, rect }) => {
    block(11,24,28,49,blue,7,4);
    block(42,9,25,64,'#80b5e7',9,4);
    block(81,18,22,55,'#9ce0df',8,3);
    for (const y of [31,46]) {
      rect(34,y,55,6,cream,ink);
      line(`M37 ${y+3}h48`,teal,2);
    }
    oval(53,55,20,12,glass(40,26),ink,2,-.27);
    line('M36 57Q47 45 61 47',ivory,2.5);
  }),
  kent_ridge: place('NUH Medical Centre', 'campus', ({ block, line, rect, shape }) => {
    block(11,23,46,50,'#e2dbcb',7,6);
    block(58,10,39,63,'#94ccdd',8,5);
    for (let y=17; y<67; y+=8) line(`M56 ${y}h44`,ivory,2);
    rect(40,38,34,36,cream,ink);
    shape('M50 40H58V46H65V53H58V60H50V53H44V46H50Z',teal);
    shape('M27 68L41 61H82L93 68Z',gold);
  }),
  haw_par_villa: place('Haw Par Villa entrance', 'heritage', ({ rect, line, shape, oval, arch }) => {
    for (const x of [17,40,76,99]) {
      rect(x,33,8,42,tile,ink);
      rect(x-2,63,12,11,teal,ink);
    }
    for (const x of [18,84]) arch(x+6,72,16,29,'#769e7c',gold);
    arch(48,76,28,41,'#85a76a',tile);
    shape('M9 31Q27 42 44 26H80Q99 42 115 31L108 44H16Z',teal);
    shape('M26 13Q39 24 48 11L62 6L76 11Q85 24 98 13L90 30H34Z', '#379e86');
    line('M32 18Q51 28 62 12Q74 28 94 18',gold,3);
    rect(41,25,42,14,tile,ink);
    for (const x of [50,62,74]) oval(x,32,4,4,gold,ink);
  }),
  pasir_panjang: place('Pasir Panjang Terminal', 'port', ({ line, shape, rect }) => {
    for (const x of [9,52]) {
      line(`M${x} 63l11 -38 16 38M${x} 20h56M${x+3} 18l9 -12 39 14`, ink,4);
      line(`M${x} 63l11 -38 16 38M${x} 20h56`, '#63bf84',2.3);
      line(`M${x+43} 20v21h8V20`);
      rect(x+38,41,17,8,gold,ink);
    }
    shape('M14 59H116L102 76H30Z',teal);
    for (let x=21; x<98; x+=19) {
      rect(x,51,17,10,x%2 ? tile : gold,ink);
      line(`M${x+4} 53v6m4 -6v6m4 -6v6`,cream);
    }
    line('M29 70H105',rose,3);
  }),
  labrador_park: place('Dragon’s Teeth Gate replica', 'water', ({ line, shape, gradient, tree, spray }) => {
    tree(23,60,1.13);
    tree(88,53,.87);
    shape('M14 75L25 61L39 58L47 33L53 29L67 6L81 15L75 32L90 59L104 66L110 77Z',gradient(8,77,'#d3a26a','#855740'));
    shape('M66 10L78 16L71 30L86 60L70 66L55 45Z','#654756',null);
    line('M40 61L56 31L62 31M54 69L69 59L61 43M69 34L64 22','#f2b67c',2);
    spray(20,70,.85);
    line('M11 76l14 3M38 76l24 1M89 80h19',ivory,2);
  }),
  telok_blangah: place('Henderson Waves', 'park', ({ line, shape, tree, spray }) => {
    for (const x of [19,32,47,88,103]) tree(x,69,x%2 ? .98 : 1.57);
    line('M37 49V72M91 46V72',ink,5);
    shape('M4 47Q28 -7 63 42Q92 69 120 35V49Q84 92 61 54Q31 17 4 63Z','#bd6a37');
    for (let i=0; i<4; i++) line(`M5 ${48+i*4}q23 -49 58 -6q30 28 56 -6`,i%2 ? '#834938' : cream,2);
    line('M5 52L119 41',ink,4);
    line('M5 51L119 40',gold,2);
    spray(54,74,1.1,rose);
  }),
  keppel: place('Keppel Harbour', 'port', ({ line, shape, block, rect, oval }) => {
    block(48,20,48,38,'#cedddb',5,6);
    shape('M42 44H120L107 68H52Z',ink);
    line('M56 63H108',tile,5);
    shape('M4 56H69L58 76H17Z',tile);
    line('M31 31V11M25 19H40',ink,2.4);
    rect(18,41,32,15,gold,ink);
    rect(25,29,22,13,ivory,ink);
    rect(27,31,18,7,teal,ink);
    rect(51,18,7,27,tile,ink);
    for (const x of [18,33,49]) oval(x,62,5,5,teal,ink,3);
    line('M7 71L30 78H51M71 74H99',ivory,2);
  }),
  cantonment: place('Former Tanjong Pagar Railway Station', 'heritage', ({ block, rect, arch, oval, line }) => {
    block(8,32,101,40,'#d1b692',3,11);
    rect(22,20,80,55,'#f0d3a0',ink,2);
    rect(30,14,64,7,cream,ink);
    rect(39,10,46,4,'#f4bd7f',ink);
    for (const x of [31,54,77]) arch(x,72,16,39,'#285264',ivory);
    for (const x of [27,50,73,96]) {
      line(`M${x} 26v36`,ink,6);
      oval(x,33,2.3,3,cream);
      line(`M${x} 39v18`,cream,3.7);
    }
    line('M17 75H107M20 79H102',cream,2);
  }),
  prince_edward_road: place('Singapore Chinese Cultural Centre', 'civic', ({ block, rect, line, shape, glass, spray }) => {
    block(36,10,53,59,'#bf9b80',7,6);
    rect(15,25,83,49,glass(25,49),ink,2);
    for (let x=19; x<96; x+=6) line(`M${x} 27v44`,x%4===1 ? cream : '#f4b76f',2.5);
    shape('M12 50L47 52L83 32H111V49L72 58H12Z','#f1cc96');
    line('M14 57H70L106 48',ivory,3);
    for (const x of [29,44,77,96]) spray(x,x<70 ? 49 : 42,.57);
    rect(34,62,36,12,teal,cream);
  }),
  bayfront: place('ArtScience Museum lily pond', 'water', ({ shape, line, glass, gradient, oval }) => {
    for (const x of [45,69,93]) {
      shape(`M${x} 17h16q-4 23 5 43h-8l-4 -12 -3 12h-11Z`,glass(17,43));
      for (let y=22; y<60; y+=6) line(`M${x} ${y}h16`,teal);
      line(`M${x+15} 18q-4 21 4 40`,ivory,2);
    }
    shape('M33 10L119 6Q114 19 67 18L40 17Z',cream,ink,2);
    line('M39 12L114 9',teal,2.5);
    oval(57,68,53,11,'#409ab5',teal);
    oval(42,66,19,5,teal,ink);
    for (const [x,y] of [[17,17],[54,23],[26,28],[4,38],[75,33],[51,42],[20,47]]) {
      shape(`M42 66Q${x} ${y+20} ${x} ${y}l12 3Q${x+14} 55 55 64Z`, gradient(y,66,ivory,'#91bfd7'),ink,1.4);
    }
    for (const x of [19,57,89]) {
      oval(x,73,9,3,'#5ca24a',teal);
      shape(`M${x} 73l-6 -7 5 2 2 -6 2 6 6 -2 -6 7Z`,rose,cream,1);
    }
  }),

  stevens: place('Singapore Chinese Girls’ School', 'campus', ({ block, tree, shape, line, arch, rect }) => {
    block(14,35,90,38,'#e2d5b9',3,9);
    shape('M9 35L28 18H92L114 35Z','#bb5d40');
    line('M14 35H111M23 30H105',cream,2);
    rect(46,22,29,52,cream,ink);
    shape('M40 27L60 10L81 27Z',tile);
    arch(52,74,17,31);
    line('M49 33H72M49 37H72',teal,2);
    tree(23,75,1.08);
    tree(99,71,.83);
  }),
  rochor: place('LASALLE McNally Campus', 'campus', ({ shape, line, glass }) => {
    shape('M7 22L49 12L57 35L42 76H13Z',ink);
    shape('M53 19L77 9L113 13L108 73H74L65 45Z','#252e3e');
    shape('M35 24L48 15L56 35L42 72Z',glass(18,51));
    shape('M57 20L82 29L75 68L67 44Z',glass(20,48));
    for (let y=28; y<67; y+=9) line(`M15 ${y}l18 -5M88 ${y}l18 3`, '#7899a6',2);
    line('M50 42H69M43 56H73',cream,3);
    shape('M49 78L55 65H69L74 78Z','#93cb50');
  }),
  downtown: place('Marina Bay Financial Centre', 'towers', ({ shape, line, glass, rect, spray }) => {
    for (const [x,y,w] of [[7,29,31],[81,18,29],[42,8,32]]) {
      shape(`M${x} 74V${y+4}l${w-8} -5 8 4V74Z`,glass(y,69-y));
      for (let i=5; i<w; i+=6) line(`M${x+i} ${y+4}V72`,teal,1.5);
      for (let h=y+9; h<70; h+=6) line(`M${x+1} ${h}h${w-2}`,blue);
      line(`M${x+w-8} ${y}V71`,ivory,2.5);
    }
    rect(22,66,68,9,teal,cream);
    for (const x of [41,56,71]) spray(x,63,.48);
  }),
  telok_ayer: place('Thian Hock Keng', 'heritage', ({ rect, shape, line, oval }) => {
    rect(14,39,96,35,'#bc3d35',ink);
    for (const x of [22,46,85]) rect(x,50,x===46?32:16,24,ink,gold,1.7);
    for (const y of [22,37]) {
      const x=y===22?18:4;
      shape(`M${x} ${y-9}Q${x+15} ${y+4} 40 ${y-7}H84Q${109-x} ${y+4} ${124-x} ${y-9}L${117-x} ${y+9}H${x+7}Z`,teal);
      line(`M${x+6} ${y+6}H${118-x}`,gold,3);
    }
    line('M40 16Q27 2 51 14L58 12M84 16Q98 2 73 14L66 12',tile,3);
    oval(62,10,4,4,gold,ink);
    for (const x of [32,92]) oval(x,52,6,7,rose,gold,2);
    rect(46,37,32,10,ink,gold);
    for (const x of [54,62,70]) rect(x,39,3,6,gold);
  }),
  fort_canning: place('Fort Canning Tree Tunnel', 'park', ({ shape, oval, line, spray }) => {
    oval(60,43,49,35,'#87d9db',ink,2);
    for (const x of [21,38,56,76,93]) spray(x,25,1.18);
    shape('M6 33C15 75 111 62 106 24C131 49 108 82 66 82H15Z','#996545');
    shape('M13 61Q75 64 103 41Q102 65 46 81H18Z','#5a3e44');
    for (let i=0; i<7; i++) line(`M${23+11*i} ${77-i*i*.8}l${-6+i*2} ${-12+i}`, '#e3b583',2.7);
    for (const x of [12,23,84,100]) line(`M${x} 21q-4 20 5 28`,'#35753f',3);
    line('M12 50Q57 64 94 42',cream,2);
  }),
  bencoolen: place('School of the Arts', 'campus', ({ shape, rect, line, spray, glass }) => {
    rect(17,39,89,35,glass(39,32),ink);
    for (const [x,y,w] of [[9,19,31],[45,9,28],[78,18,35]]) {
      rect(x,y,w,44-y,'#ecd8bf',ink);
      for (let i=x+3; i<x+w; i+=5) line(`M${i} ${y+2}V43`, '#744e46',2);
      for (let i=x+6; i<x+w; i+=10) spray(i,42,.47);
    }
    shape('M14 52H110L92 63H35Z','#c78953');
    for (let i=0; i<6; i++) line(`M${40-2*i} ${61+i*3}h${44+4*i}`,cream,2);
  }),
  jalan_besar: place('Jalan Besar shophouses', 'shops', ({ rect, oval, line, shape, awning }) => {
    for (const [x,y,colour] of [[9,27,'#ea8775'],[43,16,'#71c4ad'],[77,24,'#f2b353']]) {
      rect(x,y,34,74-y,colour,ink);
      shape(`M${x} ${y}v-5h9l8 -6 8 6h9v5Z`,cream);
      for (const dx of [4,14,24]) {
        rect(x+dx,y+3,6,15,teal,cream);
        line(`M${x+dx} ${y+8}h6m-6 4h6`,blue);
        oval(x+dx+3,y+21,2,2,rose,cream);
      }
      rect(x+5,55,24,19,ink,cream);
      awning(x+3,49,28,colour);
    }
  }),
  bendemeer: place('Tyrwhitt Road hardware shopfront', 'heritage', ({ rect, line, oval, tree }) => {
    tree(102,67,1.48);
    rect(13,27,86,46,'#d4be92',ink,2);
    rect(16,20,72,9,cream,ink);
    rect(21,44,70,29,teal,ink);
    for (let x=24; x<91; x+=7) line(`M${x} 45v28`, '#96d7bd',1.7);
    rect(9,28,99,16,teal,ink);
    for (let x=16; x<106; x+=12) {
      rect(x,31,6,10,'#be975d');
      line(`M${x+2} 32v8M${x} 36h7`,cream,1.3);
    }
    oval(76,67,13,5,cream,ink);
    line('M76 70v9',ink,3);
  }),
  geylang_bahru: place('Kallang River park connector', 'water', ({ tree, block, shape, line, oval }) => {
    block(23,13,22,41,'#99d5c9',6,3);
    block(48,23,35,31,cream,4,5);
    tree(18,61,1.09);
    tree(101,55,1.12);
    shape('M11 48H110L119 64L5 76Z','#65b1b5',teal);
    line('M10 63L41 48M80 49L115 60',cream,3);
    for (const x of [43,69]) {
      line(`M${x} 60v13m4 0V60`,ink);
      oval(x,59,9,5,ivory,ink);
      line(`M${x+5} 57q9 -7 3 -13q-2 -4 5 -5`,ivory,4);
      line(`M${x+13} 39h9`,gold,2);
    }
  }),
  mattar: place('Circuit Road Food Centre', 'market', ({ rect, shape, oval, line, tree }) => {
    tree(30,62,1.36);
    rect(13,41,98,33,'#f9ba60',ink);
    for (const x of [13,46,79]) {
      shape(`M${x-5} 44l20 -20 21 20Z`,'#198e87');
      rect(x+2,47,28,22,ink,cream);
      rect(x+3,48,26,6,x===46 ? rose : '#94ba57');
    }
    oval(62,76,20,5,cream,ink);
    shape('M46 63H78Q77 81 62 78Q47 80 46 63Z','#aa543d');
    oval(62,63,17,4,'#d67e41',ink);
    line('M54 59q-6 -6 0 -9M63 58q6 -7 0 -10M70 58q-2 -5 1 -7',ivory,2);
  }),
  ubi: place('Ubi driving circuit', 'civic', ({ block, shape, oval, line, rect }) => {
    block(11,22,68,31,cream,3,7);
    oval(61,61,56,20,'#515264',cream,2);
    oval(61,60,37,8,'#b2c552',cream,2);
    for (const x of [19,39,59,79]) {
      shape(`M${x} 61l5 -13 5 13Z`,'#f3733b');
      line(`M${x+3} 56h4`,ivory,2);
    }
    shape('M54 74V64L64 60L69 51H89L98 61L108 65V74Z','#f6b840');
    shape('M69 60L73 53H87L94 60Z',blue);
    for (const x of [64,98]) oval(x,73,5,5,cream,ink,3);
    rect(74,43,11,8,ivory,ink);
    line('M78 45v4h4',tile,1.8);
  }),
  kaki_bukit: place('Autobay workshops', 'works', ({ block, rect, shape, line, oval }) => {
    block(17,18,82,39,'#acd3d4',4,8);
    rect(12,47,95,27,'#418093',ink);
    for (const x of [17,47,77]) {
      rect(x,50,25,24,ink,cream);
      for (let j=0; j<(x===47 ? 2 : 6); j++) line(`M${x+1} ${52+j*3}h23`, '#aabdc6',2);
      rect(x,43,25,5,x===47 ? gold : tile);
    }
    shape('M44 73V66L50 57H68L75 66V74Z',rose);
    rect(51,59,16,6,blue,ink);
    for (const x of [50,69]) oval(x,69,3,2,cream);
    line('M49 75v3M70 75v3',ink,5);
  }),
  bedok_north: place('Bedok Reservoir Road shops', 'estate', ({ block, rect, awning, line, oval }) => {
    block(11,12,79,47,'#b7e5cf',6,8);
    rect(20,46,91,29,teal,ink);
    awning(17,42,90,'#e49b3e');
    rect(30,54,16,21,ink,cream);
    for (let x=52; x<97; x+=13) {
      rect(x,58,11,17,'#faf4ce',ink);
      rect(x,55,11,4,rose,ink);
      for (let i=0; i<4; i++) oval(x+3+4*(i%2),64+5*Math.floor(i/2),2,2,'#d68a41');
    }
    line('M14 26H87M14 34H87',ivory,2);
  }),
  bedok_reservoir: place('Bedok Reservoir dragon boats', 'water', ({ spray, shape, line, oval }) => {
    for (let x=16; x<112; x+=16) spray(x,42,.85+(x%3)*.25);
    oval(62,57,58,20,'#409cb7',teal);
    for (const x of [35,52,69,86]) {
      oval(x,43,5,5,'#e7a674',ink);
      shape(`M${x-8} 57l3 -10h9l5 10Z`,gold);
    }
    shape('M10 46L26 55H100L114 46Q106 74 31 67Q16 64 10 46Z',tile);
    line('M19 55Q61 66 107 54',gold,3);
    for (const x of [35,52,69,86]) line(`M${x} 50l-11 23`,cream,3);
    shape('M106 56L94 28L103 32L110 24V34L121 39L116 47H109Z',gold);
    oval(106,39,2,2,ink);
  }),
  tampines_west: place('Temasek Polytechnic library', 'campus', ({ block, rect, line, shape, tree }) => {
    block(35,10,49,61,'#d57853',8,6);
    for (const x of [42,56,70]) line(`M${x} 10V70`,cream,2.5);
    shape('M20 73V47L62 34L104 47V74H90V53H34V74Z','#d85c43');
    line('M18 48L62 35L106 48M31 53H93',ivory,3);
    for (let i=0; i<4; i++) rect(47-i*4,63+i*4,28+i*8,4,cream,ink);
    tree(19,67,.88);
    tree(105,68,.98);
  }),
  tampines_east: place('Tampines Avenue 7 cycling path', 'estate', ({ block, tree, oval, shape, line }) => {
    block(13,21,39,42,'#e8a077',5,5);
    block(52,9,31,53,'#efc68a',7,4);
    tree(93,65,1.14);
    shape('M6 64L101 57L119 73L21 81Z','#be6357',ivory);
    for (const x of [41,83]) oval(x,65,12,12,null,ink,3.6);
    line('M41 65L55 46L65 65H41M65 65L77 45L55 46L52 41M83 65L75 39H83',ink,4);
    line('M41 65L55 46L65 65H41M65 65L77 45H55',gold,2);
    line('M47 40H57',ink,4);
  }),
  upper_changi: place('Singapore University of Technology and Design', 'campus', ({ shape, line, spray, glass }) => {
    shape('M8 25Q63 6 116 30L111 72H11Z',glass(20,54));
    for (let x=15; x<110; x+=8) line(`M${x} 21v46`,teal,2);
    for (const [y,c] of [[20,'#f7e5bd'],[34,'#f49236'],[48,'#d8414f'],[62,'#edbb60']]) {
      shape(`M7 ${y}q41 -15 63 -3t47 1v8q-24 13 -47 -1T7 ${y+9}Z`, c);
      line(`M7 ${y}q41 -15 63 -3t47 1`,ivory,2);
    }
    for (const x of [23,39,79,91]) spray(x,x<50 ? 39 : 60,.54);
  }),
  xilin: place('Changi Business Park', 'water', ({ block, shape, line, oval, tree, glass }) => {
    block(14,21,34,35,'#9ac9ca',4,4);
    shape('M47 25L102 10V55H47Z',glass(11,46));
    for (let i=0; i<5; i++) line(`M49 ${26+i*6}L101 ${13+i*9}`,ivory,2);
    tree(109,65,.77);
    tree(28,61,.91);
    oval(61,65,48,13,'#63b7b0',teal);
    for (const x of [38,54,78,94]) line(`M${x} 65l10 2`,cream,2);
    line('M49 62Q55 32 62 61Q69 35 77 62M62 61V34',ivory,2.4);
  }),
  sungei_bedok: place('Bedok Food Centre', 'market', ({ tree, rect, shape, line, arch }) => {
    tree(101,59,1.23);
    tree(21,66,1.15);
    rect(17,42,89,32,'#e29c56',ink);
    for (const x of [21,39,57,75,93]) arch(x,72,11,23,teal);
    shape('M7 46L29 24H91L116 46Z','#af5938');
    shape('M24 37L44 16L64 37Z',cream);
    shape('M60 37L80 16L100 37Z',cream);
    for (const x of [44,80]) {
      line(`M${x-23} 38l23 -23 23 23`,tile,5);
      line(`M${x-9} 34h18m-15 -4h12m-8 -4h5`,teal,2);
    }
    line('M11 45H112M17 49H107',cream,2);
  }),
};
