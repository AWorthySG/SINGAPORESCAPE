// Neighbourhoods around the new lines. Draw the place itself, including
// established quarters before the railway opens. See docs/rail-future.md.
import { scene } from '../cityViews.js';

const ink = '#343044', paper = '#fff6cf', glass = '#275070', sky = '#9ce6ef';
const red = '#e54e42', gold = '#ffb52d', teal = '#28acaa', fern = '#387450';

function view(label, street, paint) {
  return { label, street, draw: scene(p => {
    const { shape, line, rect, oval, spray, gradient } = p;
    const base = ['park', 'water', 'campus', 'sport'].includes(street) ? '#abd45c' : '#e3b28a';
    shape('M5 74L35 63H94L120 75L100 84L39 87L8 82Z', gradient(63, 87, base, '#f7df99'), '#715553');
    line('M17 79L39 83L95 81', paper, 1.7);

    function tree(x, y, h, flower) {
      line(`M${x} ${y}l-1 -${h}m1 ${h/2}l7 -9`, '#573c43', 4);
      line(`M${x-1} ${y-2}v-${h-2}`, '#edb46f');
      spray(x-3, y-h+2, .85);
      spray(x+5, y-h-3, .78, flower);
    }
    function block(x, y, w, foot, accent, pitch = 8) {
      // Catch the light on the parapet and keep the return in shade.
      shape(`M${x+w} ${y}l5 -3V${foot-4}l-5 4Z`, '#7b7378', ink, 1.3);
      shape(`M${x-1} ${y}l6 -4h${w+1}l-5 4Z`, paper, ink, 1.2);
      rect(x, y, w, foot-y, gradient(y, foot, paper, '#daa380'), ink, 1.7);
      rect(x+w-5, y, 5, foot-y, accent, ink);
      rect(x-1, y-2, w+2, 4, accent, ink);
      for (let j=y+5; j<foot-5; j+=pitch) {
        for (let i=x+3; i<x+w-9; i+=7) {
          rect(i, j, 5, 5, glass);
          rect(i, j+1, 4, 2, (j+i)%3 ? sky : gold);
        }
        rect(x+1, j+5, w-6, 1.5, '#ffeca9');
        line(`M${x+w+1} ${j}l3 -2`, glass, 1.8);
      }
    }
    function bay(x, y, w, h, color = glass) {
      rect(x, y, w, h, gradient(y, y+h, color, '#223556'), ink, 1.4);
      for (let i=x+4; i<x+w; i+=6) rect(i, y+1, 1, h-1, sky);
      line(`M${x+1} ${y+1}h${w-2}`, paper);
    }
    function water() {
      shape('M5 71Q19 65 48 68L114 65L120 77Q93 90 25 85L4 79Z', gradient(65,85, '#277d9d', '#63e4d6'), glass);
      line('M15 76h12m7 3h29m5 -7h21m-8 8h21M44 83h8', '#fffdd7', 1.7);
    }
    function wheels(y, ...axles) {
      for (const i of axles) {
        oval(i, y, 4.4, 4.4, ink);
        oval(i, y, 2, 2, '#f2d696');
      }
    }
    function awning(x, y, n, color) {
      for (let i=0; i<n; i++) shape(`M${x+i*7} ${y}h7l-3 9v3q-4 4 -7 0v-3Z`, i%2 ? paper : color, ink, .9);
    }
    function shed(x, y, w, foot, color) {
      shape(`M${x} ${foot}V${y+9}l${w/2} -9 ${w/2} 9V${foot}Z`, color);
      line(`M${x-2} ${y+10}l${w/2+2} -11 ${w/2+2} 11`, ink, 4);
      line(`M${x-2} ${y+9}l${w/2+2} -11 ${w/2+2} 11`, paper, 2);
      bay(x+5, y+13, w-10, foot-y-13, '#599aae');
    }
    function crane(x, y, size) {
      p.ctx.save();
      p.ctx.translate(x,y);
      p.ctx.scale(size,size);
      shape('M-15 0L-6 -40H3L14 0H8L0 -22H-5L-10 0Z', gold);
      line('M-19 -34L-3 -54L32 -34M-3 -54V-33M26 -34V-17', ink, 1.6);
      rect(-20,-37,55,5,red,ink);
      rect(-10,-32,12,9,paper,ink);
      rect(-8,-31,8,4,glass);
      rect(18,-17,16,9,teal,ink);
      p.ctx.restore();
    }
    paint({ ...p, tree, block, bay, water, wheels, awning, shed, crane });
    spray(13, 78, .68);
    spray(108, 77, .75, street === 'park' ? '#ff7485' : null);
  }) };
}

export const places = {
  choa_chu_kang_west: view('Keat Hong covered walk', 'estate', ({ block, tree, line, shape }) => {
    block(17,19,31,69,'#ee7d48');
    block(50,8,42,69,'#73aab6');
    tree(99,70,31);
    for (const x of [27,48,69,90]) line(`M${x} 55v23`, ink, 3);
    shape('M15 60Q19 46 28 46H91Q102 46 109 60Z', '#4983ae');
    for (let x=19; x<92; x+=9) line(`M${x} 58q3 -9 10 -10`, sky);
    line('M18 61H107', paper, 2);
  }),
  forest_hill: view('Tengah Forest Corridor', 'park', ({ tree, shape, line, spray }) => {
    for (const [x,h] of [[30,34],[52,47],[73,37],[95,53]]) tree(x,69,h);
    shape('M6 70Q32 41 69 52T118 68L98 79H11Z', '#68a854', fern);
    shape('M20 82Q27 59 71 61T87 48Q113 63 78 66Q49 67 48 84Z', '#edb679');
    for (const x of [21,38,56,79,96]) spray(x,x<60 ? 55 : 73,.83);
    line('M12 26q5 -3 9 3q1 -6 9 -7M68 14q3 -1 6 3q1 -4 6 -4', ink, 2.4);
  }),
  tengah: view('Tengah town centre', 'towers', ({ block, spray, shape, bay, oval }) => {
    block(13,25,30,63,teal);
    block(43,9,35,65,'#669759');
    block(81,18,26,62,'#f2a451');
    bay(25,52,77,20);
    shape('M18 54Q44 40 67 48T109 48L108 54Q68 65 18 54Z', '#bae061');
    for (const x of [30,50,78,93]) spray(x,51,.52);
    for (const x of [50,68]) oval(x,75,6,6,null,ink,2);
    shape('M50 75L56 64H63L68 75H50L62 67',null,red,2.6);
  }),
  hong_kah: view('Hong Kah village church', 'heritage', ({ shape, line, rect, tree, oval }) => {
    tree(23,71,38);
    tree(102,74,27);
    shape('M19 74V48L49 24L97 32V74Z', '#f9d995');
    shape('M45 75V32L62 14L80 32V75Z', paper);
    shape('M13 48L35 28L84 28L105 48H79V34L62 18L45 34V48Z', red);
    line('M62 5V23M56 11H68', ink, 3.1);
    oval(62,38,7,7,teal,ink);
    shape('M53 75V60Q62 44 71 60V75Z', '#7f5040');
    line('M62 55V75M62 32V44M56 38H68', '#f9c458', 2);
    for (const x of [27,86]) rect(x,54,7,13,glass,ink);
  }),
  corporation: view('Corporation Road', 'works', ({ shed, tree, shape, line, rect, wheels }) => {
    shed(34,20,69,68,'#ff9450');
    tree(19,70,26);
    rect(60,22,24,6,glass,ink);
    shape('M12 74V48Q12 43 20 43H77Q85 43 85 52V74Z', '#9ace39');
    rect(15,48,67,13,glass,ink);
    for (const x of [19,32,45,58,71]) line(`M${x} 49v11`, sky,2);
    rect(27,51,8,21,glass,ink);
    line('M14 68H83',paper,2);
    wheels(74,23,65,76);
  }),
  jurong_west: view('Jurong West Street 52 market', 'market', ({ block, shed, oval, awning, rect, line }) => {
    block(31,17,63,55,'#c66950');
    shed(14,32,95,73,paper);
    awning(21,48,12,'#f05d39');
    for (const x of [27,57,86]) {
      rect(x-7,66,23,10,'#ca8742',ink);
      for (let i=0; i<4; i++) oval(x-4+i*5,65,3,3,x>60? gold : x>40 ? '#a7dd34' : '#ef5445',ink,.75);
      line(`M${x-4} 70h18`,paper);
    }
  }),
  bahar_junction: view('Bahar rail junction', 'civic', ({ block, tree, shape, rect, line, spray }) => {
    block(17,16,38,59,'#80afaf');
    tree(101,74,38);
    for (const x of [31,76]) rect(x,49,10,27,'#bda99e',ink);
    shape('M5 55L79 37L112 18V27L84 48L14 66Z', '#dbd4ba');
    shape('M9 39L68 41Q97 43 115 59L110 68Q84 49 12 50Z', '#a89992');
    shape('M22 39L23 23H62Q75 23 85 45Z', paper);
    line('M25 35L80 40',teal,4);
    for (const x of [27,39,51,63]) rect(x,26,8,6,glass);
    spray(64,75,.93,'#ff7991');
  }),
  enterprise: view('Jalan Boon Lay loading yards', 'works', ({ shed, rect, shape, wheels, line }) => {
    for (const x of [13,44,75]) shed(x,28,31,68,'#b3cdcc');
    for (const x of [76,92]) {
      rect(x,50,15,22,'#e5a044', ink);
      line(`M${x} 50l15 22m0 -22l-15 22`, paper);
    }
    shape('M21 75V48H53V57H65L73 68V75Z', '#ff6b47');
    rect(24,51,26,19,paper,ink);
    shape('M56 60H63L68 67H56Z', glass);
    wheels(75,32,62);
  }),
  tukang: view('Tukang Innovation Park', 'works', ({ rect, shape, bay, oval, line }) => {
    bay(15,25,92,46,'#70c4c6');
    shape('M12 24L81 9L109 18L74 30H12Z',paper);
    for (const x of [19,29,39,49]) line(`M${x} 32v33`,paper,3);
    rect(60,29,42,35,'#22667d',ink);
    line('M63 61L96 31M76 61L98 39',sky,2);
    line('M42 74L35 53L55 43L71 51',ink,10);
    line('M42 74L35 53L55 43L71 51',gold,6);
    for (const [x,y] of [[35,53],[55,43]]) oval(x,y,4,4,'#dc8431',ink);
    shape('M70 47L80 53L76 63L73 55L65 53Z',paper);
  }),
  jurong_hill: view('Jurong Hill lookout', 'park', ({ oval, rect, shape, spray, line }) => {
    rect(51,16,20,54,'#bb9581',ink);
    for (const y of [61,47,33]) {
      shape(`M32 ${y}q8 -12 48 -14l7 5q-42 4 -53 16Z`, '#ffefce');
      line(`M33 ${y}q11 -12 47 -14`, '#a27864', 2);
    }
    shape('M27 19L39 12H84L97 19L91 28H34Z',paper);
    line('M32 20H92',glass,4);
    oval(61,13,22,4,'#eac097',ink);
    for (const [x,y] of [[23,64],[39,76],[65,70],[85,75],[102,61]]) spray(x,y,1.15);
  }),
  jurong_pier: view('Jurong waterfront', 'port', ({ water, shape, rect, crane, line }) => {
    crane(33,67,1.03);
    crane(79,66,.78);
    water();
    shape('M34 65L112 61L101 74L46 77Z', '#c24c43');
    rect(54,55,40,10,paper,ink);
    rect(62,44,23,12,paper,ink);
    line('M66 49H80',glass,5);
    line('M74 42V29L85 34H74',red,2);
  }),

  tengah_plantation: view('Plantation Farmway', 'park', ({ block, shape, line, spray, oval }) => {
    block(14,15,36,53,teal);
    block(82,24,26,58,'#ba8558');
    shape('M11 72L47 55L117 67L83 83Z','#70994c');
    for (const x of [22,43,64,85]) {
      shape(`M${x} 78l12 -23h12l-10 23Z`, '#b86f45');
      spray(x+9,69,.49);
      spray(x+13,60,.44);
      line(`M${x+5} 71l10 -34 9 21`, '#7d4d3a',2);
      oval(x+13,49,4,3,gold,fern);
    }
    line('M37 37H100', '#85543a', 2);
  }),
  tengah_park: view('Garden Farmway', 'park', ({ tree, shape, spray, oval, line }) => {
    tree(29,59,33);
    tree(98,64,37,'#e65653');
    shape('M21 77Q37 32 63 32T106 74L92 77Q59 5 34 79Z', '#f7b44b');
    line('M27 71Q62 0 100 70',paper,2);
    shape('M40 80Q76 70 58 52Q91 72 62 82Z', '#dba26a', null);
    for (const x of [20,37,87,99]) spray(x,76,.87,x<50?'#f77898':gold);
    oval(61,21,7,4,teal,ink,1);
    shape('M52 19L41 13L51 23L40 24L53 27Z', '#196675');
    shape('M67 19L81 18L67 22Z',gold);
  }),
  bukit_batok_west: view('West Rock flats', 'estate', ({ block, bay, awning, tree, rect }) => {
    block(23,12,48,58,'#af6240');
    block(64,25,36,57,'#de9546');
    rect(35,12,4,43,'#cc6f47');
    rect(18,51,88,25,'#c58655',ink);
    bay(23,55,32,19);
    bay(61,55,39,19);
    awning(25,49,11,teal);
    tree(19,77,32);
  }),
  toh_guan: view('Toh Guan warehouses', 'works', ({ rect, bay, shape, line, wheels }) => {
    rect(16,19,88,52,'#c1cece',ink,2);
    for (const y of [22,35,48]) {
      bay(19,y,83,9);
      rect(15,y+8,90,3,paper,ink);
    }
    shape('M13 77L14 64L103 33V43Z','#ffa73c');
    line('M21 69L100 40',paper,1.8);
    rect(56,51,34,22,'#ee7251',ink);
    shape('M90 58H101L109 68V74H90Z',paper);
    rect(93,61,8,6,glass);
    wheels(74,68,97);
  }),
  jurong_town_hall: view('Jurong Town Hall', 'heritage', ({ shape, line, rect, oval, spray }) => {
    // Two offset, tapered wings frame the tall digital clock mast.
    rect(64,6,8,59,'#dbc093',ink,2);
    rect(56,10,23,11,ink,ink);
    for (const x of [59,64,70,75]) line(`M${x} 13v5`, gold,2);
    shape('M7 33L65 27V67L18 72Z', '#e9d7a9');
    shape('M65 39L115 33L105 68L65 65Z', '#bc9175');
    for (const i of [0,1,2]) {
      line(`M${13+i*2} ${40+i*10}L63 ${35+i*10}`,glass,5);
      line(`M68 ${45+i*8}L${109-i*2} ${41+i*8}`,glass,4);
      line(`M${13+i*2} ${43+i*10}L63 ${38+i*10}`,paper,2);
    }
    oval(60,72,41,5,'#508360');
    spray(32,72,.8); spray(80,72,.7);
  }),
  pandan_reservoir: view('Pandan Reservoir paddle lodge', 'water', ({ shed, spray, water, line, oval, shape, rect }) => {
    for (const x of [17,36,62,81,100]) spray(x,51,.9);
    shed(20,33,42,63,'#f1ac56');
    shape('M4 59H119L113 73H7Z','#61c6df',glass);
    water();
    shape('M20 69Q49 70 104 62Q68 89 20 69Z',gold);
    for (const x of [44,60,76]) {
      oval(x,56,4,4,'#995632',ink);
      rect(x-4,60,8,8,red,ink);
      line(`M${x+7} 53l-14 24`,ink,2);
      line(`M${x-8} 78l3 -5`,red,4);
    }
  }),

  gek_poh: view('Gek Poh Shopping Centre', 'mall', ({ rect, shape, bay, line, awning, oval }) => {
    rect(11,34,102,39,'#ecc288',ink,2);
    bay(15,39,95,11);
    bay(18,57,89,15);
    awning(21,50,12,red);
    shape('M39 37L61 14L85 37L81 41L61 24L43 41Z', '#e98349');
    rect(46,35,31,39,'#f3d396',ink);
    shape('M51 74V55Q62 38 72 55V74Z',glass);
    line('M61 50V74',sky,2);
    oval(61,37,6,6,'#fff195',ink);
  }),
  tawas: view('CleanTech Park', 'works', ({ shape, line, bay, spray, tree }) => {
    tree(18,67,35);
    bay(24,20,60,51,'#58a39b');
    bay(73,37,31,33);
    for (const y of [20,33,46,59]) {
      shape(`M21 ${y}l35 -9 35 8v4l-36 -6 -34 8Z`, paper);
      spray(39,y,.5);
      spray(73,y,.43);
    }
    line('M57 12V70M82 21V70', '#fcd49a', 3);
    tree(97,76,22);
    spray(55,74,1.1);
  }),
  nanyang_gateway: view('The Hive, NTU', 'campus', ({ shape, line, gradient, oval, spray }) => {
    // The stacks swell towards their upper floors.
    for (const [x,y,n] of [[41,11,7],[81,14,7],[24,27,6],[98,32,5],[61,20,7]]) {
      for (let i=n-1; i>=0; i--) {
        const r=18-i, t=y+i*8;
        oval(x,t+6,r,4,glass,ink);
        shape(`M${x-r} ${t}q${r} 4 ${2*r} 0l-1 6q-${r} 5 -${2*r-2} 0Z`,
          gradient(t,t+8,'#ffe3ae','#b97351'), '#674637',1.1);
        line(`M${x-r+4} ${t+3}l6 1`,paper,1.6);
      }
      oval(x,y,17,3,'#edcc9c',ink);
    }
    spray(39,72,.8); spray(82,74,.61);
  }),
  nanyang_crescent: view('NTU art and design school', 'campus', ({ shape, line, bay, oval, gradient }) => {
    bay(20,29,81,43,'#64b6c0');
    shape('M6 71Q30 19 77 10L110 24Q57 25 38 70Z',gradient(10,71,'#b2da47','#5b9a39'));
    shape('M36 71Q54 25 111 24L105 32Q66 30 44 73Z',paper);
    shape('M19 40Q74 34 113 75L81 74Q48 43 18 49Z','#83b73f');
    line('M9 69Q30 26 77 14M22 44Q70 42 103 72','#e6f59b',2);
    oval(58,77,30,5,'#66c3c2',glass);
    line('M41 76H63M62 79H70',paper);
  }),
  peng_kang_hill: view('NTU Chinese Heritage Centre', 'heritage', ({ rect, shape, bay, line, tree }) => {
    tree(17,68,39);
    tree(100,70,42);
    rect(17,41,89,33,paper,ink,2);
    bay(20,48,82,20,'#68818b');
    shape('M11 45L22 33H97L111 45Z','#d06337');
    rect(44,23,34,52,paper,ink,2);
    for (const y of [20,30]) shape(`M35 ${y}q11 3 20 -10h12q9 13 20 10l-9 5H44Z`, '#db6034');
    for (const x of [49,59,69]) {
      rect(x,39,5,28,glass,ink);
      line(`M${x-2} 38v32`,red,2);
    }
    for (const y of [70,74,78]) rect(39,y,45,4,'#efce9b', ink);
  }),

  aviation_park: view('Changi airfreight apron', 'airport', ({ shed, shape, line, rect, oval }) => {
    shed(12,37,65,68,'#b3dada');
    shed(76,43,34,68,'#6085aa');
    rect(9,68,104,8,'#616577',ink);
    line('M15 72H107',gold,1.8);
    shape('M12 19L24 21L34 29L65 22L43 10L52 8L78 19Q105 12 111 20Q113 25 87 29L56 49L46 48L68 32L26 38Z',paper);
    shape('M12 19L22 21L30 34L22 34Z',red);
    line('M26 35L98 22',teal,1.7);
    for (const x of [76,82,88,94]) oval(x,34-x*.15,1.7,1.5,ink);
    for (let x=19; x<106; x+=16) oval(x,76,2,2,sky,glass);
  }),
  loyang: view('Loyang marine yards', 'port', ({ crane, shape, water, rect, line, oval }) => {
    crane(31,67,.8);
    crane(65,68,1.1);
    rect(12,59,97,12,'#737478',ink);
    water();
    shape('M10 58L86 58L107 51L95 72H29Z', '#307f9c');
    line('M29 69H95',red,3);
    rect(32,43,31,14,paper,ink);
    rect(39,35,26,8,teal,ink);
    line('M43 39H61',glass,4);
    for (const x of [40,54,68,82]) oval(x,64,3,3,null,ink,2.2);
  }),
  pasir_ris_east: view('Pasir Ris Drive 4', 'estate', ({ block, tree, shape, bay, oval, line }) => {
    block(15,20,31,60,'#75c2c1');
    block(68,15,38,58,'#9caad2');
    bay(24,43,72,29,'#6a9daa');
    shape('M12 45Q29 32 54 40Q84 48 109 33L104 44Q78 54 56 46Q30 40 15 52Z', sky);
    line('M44 45V72M81 47V72',paper,3);
    for (const x of [32,62,89]) oval(x,56,5,5,'#fcdf9e',ink,1.8);
    tree(103,76,23);
  }),
  tampines_north: view('Tampines GreenTopaz', 'estate', ({ block, shape, spray, line, rect }) => {
    for (const [x,y,c] of [[19,27,teal],[43,8,'#467dbf'],[74,17,'#7db97b']]) {
      block(x,y,30,67,c);
      rect(x+6,y+2,4,64-y,c);
      shape(`M${x-2} ${y}l15 -5 18 5 -9 3Z`,c);
    }
    line('M13 72Q47 52 108 68', '#609826', 7);
    line('M14 76Q53 62 108 73',paper,3);
    for (const x of [24,55,89]) spray(x,67,.6,'#ef7980');
  }),
  defu: view('Defu Industrial City', 'works', ({ rect, bay, line, shape, oval }) => {
    rect(12,19,95,52,'#b8d4ca',ink,2);
    for (const y of [26,40,54]) {
      bay(16,y,84,10);
      rect(11,y+8,95,4,paper,ink);
    }
    shape('M65 18L85 11V71H65Z',teal);
    rect(32,43,38,32,'#e0a35f',ink);
    rect(35,48,32,23,'#63363d',ink);
    for (const y of [54,64]) {
      for (const x of [41,51,61]) oval(x,y,4.5,3.5,gold,'#c57441');
      line(`M37 ${y+4}h27`,paper);
    }
  }),
  serangoon_north: view('Serangoon North pet shops', 'shops', ({ block, bay, awning, oval, line, shape }) => {
    block(13,24,82,66,'#f2956a');
    bay(13,48,80,26);
    awning(18,41,11,teal);
    // The hanging brass cage and cockatiel sit in front of the five-foot way.
    line('M73 27H93V36',ink,3);
    shape('M76 72V50Q92 19 109 50V72Z', '#d3edea',ink,2);
    line('M81 64H103', '#825442',3);
    oval(93,55,7,10,'#7daba5',ink);
    oval(95,46,6,6,'#ffe378',ink);
    shape('M91 41L86 33L96 40ZM100 44L105 48L100 50Z', gold);
    oval(96,45,1,1,ink); oval(94,49,2,2,red);
    for (const x of [78,85,103,109]) line(`M${x} 48V70`, '#b78638',1.4);
  }),
  tavistock: view('Serangoon Gardens lanes', 'estate', ({ rect, shape, bay, tree, line }) => {
    tree(101,62,38);
    rect(14,33,59,34,'#ecdaad',ink);
    shape('M6 35L24 19H63L83 35Z', '#ce5b36');
    bay(23,39,36,19);
    rect(53,39,55,32,paper,ink);
    shape('M45 46L78 18L115 46H106L78 29L55 46Z', red);
    bay(60,49,18,20);
    bay(84,49,18,15);
    for (let x=15; x<=105; x+=8) rect(x,65,4,12,paper,ink);
    line('M14 71H111','#a66f45',2);
  }),
  teck_ghee: view('Teck Ghee Court', 'market', ({ block, rect, shape, oval, line, bay }) => {
    block(27,14,73,54,'#bb765a');
    rect(12,43,98,30,paper,ink);
    bay(15,51,92,20);
    shape('M6 46L31 31H97L117 46Z','#d85232');
    line('M16 44H108M35 37H95','#fd9e4a',2);
    for (const x of [24,48,74,95]) rect(x,43,5,30,paper,ink);
    for (const x of [38,78]) {
      rect(x-2,68,4,11,ink);
      oval(x,67,14,4,'#ffd948',ink,1.6);
      oval(x,65,7,2,paper,ink);
      line(`M${x} 60q-4 -4 0 -8`,paper,2);
    }
  }),
  turf_city: view('Bukit Timah grandstand', 'heritage', ({ shape, rect, line, tree }) => {
    tree(102,63,25);
    shape('M19 28H99V67H19Z', '#dec39b');
    for (const y of [28,41,54]) {
      rect(23,y,70,8,glass,ink);
      shape(`M20 ${y+6}h81l-9 6h-80Z`,paper);
    }
    for (const x of [24,46,68,90]) line(`M${x} 21V68`, '#618991', 3);
    shape('M6 26L34 8L114 18L99 29Z', '#427468');
    line('M8 25L98 28', '#aaddbd',3);
    shape('M9 69L110 63L116 78L20 83Z', '#6da946');
    line('M15 77L108 71M20 73L107 67',paper,2);
  }),
  maju: view('Clementi Road campuses', 'campus', ({ block, rect, bay, tree, shape, line, oval }) => {
    block(20,20,36,49,red);
    block(72,9,33,62,'#7499b5');
    bay(37,27,59,26,'#519bb2');
    shape('M15 51L83 33L103 39L30 61Z', '#fff1c4');
    for (const x of [31,58,86]) rect(x,53-(x-31)*.25,5,24,'#eee6cb',ink);
    tree(19,73,34);
    for (const x of [65,87]) oval(x,72,7,7,null,ink,2);
    line('M65 72L72 60L78 72H65L82 62L87 72M68 60H75',red,2.5);
  }),
  west_coast: view('West Coast Park', 'sport', ({ water, line, shape, rect, spray }) => {
    water();
    shape('M37 57L117 51L107 67H53Z',glass);
    for (let x=65; x<104; x+=13) rect(x,43,12,11,x===78? gold : red,ink);
    shape('M4 67L51 55L86 78L44 86L9 81Z','#badb67');
    line('M42 75V19',ink,4);
    for (const x of [13,27,56,72]) line(`M42 23L${x} 75`,'#b03e30',2.2);
    for (let i=1; i<=4; i++) line(`M${42-i*6} ${23+i*10}q${6*i} 6 ${12*i} 0`, '#197793',2);
    shape('M86 7L102 15L95 34L77 22Z',gold);
    line('M86 7L95 34Q92 45 81 38T59 44M77 22L102 15',red,1.6);
    spray(80,76,.6);
  }),
  jurong_lake_district: view('Jurong Lake skyline', 'towers', ({ water, shape, bay, rect, spray, line }) => {
    for (const [x,y,w] of [[18,27,29],[48,10,34],[82,19,22]]) {
      bay(x,y,w,60-y,'#55b6c3');
      shape(`M${x} ${y}l${w} -6v9h-${w}Z`,paper);
      for (let j=y+9; j<60; j+=9) rect(x-1,j,w+2,2,'#e3d1b8');
    }
    for (const x of [14,34,54,74,94,108]) spray(x,61,.81);
    water();
    for (let x=29; x<95; x+=9) line(`M${x} 69l-2 5 3 3`, x%2 ? gold : sky,3);
  }),
  taman_jurong: view('Taman Jurong Food Centre', 'market', ({ bay, rect, line, oval, shape }) => {
    for (const y of [22,40,58]) {
      bay(14,y,92,15);
      rect(11,y+10,98,6,'#edab50',ink);
      for (const x of [22,43,64,85]) rect(x,y,4,13,paper);
    }
    shape('M8 21L25 11H95L114 21Z','#ad5742');
    line('M23 72L55 54L27 36L55 20', ink, 6);
    line('M23 71L55 53L27 35L55 19', paper, 3);
    oval(86,72,15,6,'#ffedd6',ink);
    for (const x of [74,80,86]) {
      line(`M${x} 78l16 -15`,'#9e5833',2);
      line(`M${x+5} 73l9 -8`, '#e98a32',4);
    }
  }),
  gul_circle_east: view('Gul industrial belt', 'works', ({ rect, shape, bay, line, oval }) => {
    for (const x of [68,89]) {
      rect(x,18,13,47,'#c39272',ink);
      for (let y=19; y<=39; y+=8) rect(x,y,13,4,paper);
      oval(x+6,18,6.8,3,red,ink);
    }
    rect(12,45,91,28,'#76b9ad',ink);
    for (const x of [12,42,72]) {
      shape(`M${x} 45l30 -14v14Z`,paper);
      bay(x+5,52,18,20);
    }
    line('M19 69L97 69V58H115',ink,7);
    line('M19 68L97 68V57H115',gold,4);
  }),
  elias: view('Elias Road', 'estate', ({ block, tree, shape, oval, line }) => {
    block(12,14,39,62,'#5797aa');
    block(71,28,35,62,'#d88d76');
    tree(57,52,24); tree(91,68,19);
    shape('M17 78Q61 76 59 51Q78 65 51 82Z', '#b8836c');
    shape('M19 69V41L45 52L29 72Z',sky);
    oval(28,54,4,4,glass,paper,2);
    line('M23 70L39 72',gold,4);
  }),
  riviera: view('Lorong Halus bridge', 'water', ({ tree, water, shape, line, spray }) => {
    tree(23,60,31); tree(97,64,36);
    for (const x of [25,44,67,83,102]) spray(x,59,.87);
    water();
    shape('M8 58H117V65H8Z','#b73832');
    line('M10 59L27 28H92L114 59',ink,6);
    line('M10 59L27 28H92L114 59',red,3);
    for (const x of [27,49,71]) line(`M${x} 28l11 30 11 -30`,red,3);
    line('M10 57H111',gold,2);
    for (const x of [18,29,86,99]) line(`M${x} 81l-5 -13 6 5 5 -10`,fern,3);
  }),
};

