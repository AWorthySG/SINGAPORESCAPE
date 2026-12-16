// Neighbourhoods around the new lines. Draw the place itself, including
// established quarters before the railway opens. See docs/rail-future.md.
import { scene, passerby } from './illustration.js';

const ink = '#343044', paper = '#fff6cf', glass = '#275070', sky = '#9ce6ef';
const red = '#e54e42', gold = '#ffb52d', teal = '#28acaa', fern = '#387450';

function view(label, street, paint) {
  return { label, street, draw: scene(p => {
    const { shape, line, rect, oval, spray, gradient } = p;
    const lawn = ['park', 'water', 'campus', 'sport'].includes(street);
    const industrial = ['port', 'works', 'airport'].includes(street);
    // A foreshortened plinth with an exposed edge, paving, and a shadow
    // behind the sunlit lip. Leave the reservoir scenes open to the water.
    if (street !== 'water' && street !== 'port') {
      shape('M5 72L19 65L96 60L119 70V78L101 86L36 89L7 83Z',
        gradient(72,88,lawn?'#215062':'#5b4361',lawn?'#589740':'#aa6245'),ink,1.6);
      shape('M5 72L19 64L96 58L119 70L118 76L98 83L36 86L6 80Z',
        gradient(63,85,...(lawn ? ['#507d43','#e4ef6e'] : industrial ? ['#453d55','#948a88'] : ['#966257','#ffd995'])),ink,1.1);
      if (lawn) {
        for (const [x,y] of [[15,74],[30,80],[45,82],[80,77],[91,79],[102,74]]) {
          line(`M${x} ${y}l-2 -3m2 3l1 -4m1 3l2 -1`,'#67892f',1.1);
          oval(x+4,y-2,1.25,1.25,'#fff5c7');
        }
      } else if (industrial) {
        line('M13 77L40 83L95 80L113 74M13 75L40 81L95 78L113 72', '#ffd058',1);
        for (const x of [46,59,72,85]) line(`M${x} ${80-x*.05}l7 -.4`,paper,1.3);
      } else {
        for (let x=27;x<106;x+=10) line(`M${x} 72l${(x-58)*.21} ${x<38?10:11}`,'#9a5d524f',.9);
        line('M12 75L38 81L98 78L115 73M14 78L38 84L98 81L115 75', '#ffe8b6',1.1);
      }
      line('M9 80L36 86L95 83',paper,1.2);
    }
    function tree(x, y, h, flower) {
      if (p.ctx.worldGardens) return spray(x, y, Math.min(.95, h / 38), flower || (x%2 ? '#fc7186' : gold));
      oval(x+3,y,9,2.2,'#25406555');
      line(`M${x} ${y}q-3 -7 -1 -${h}m0 ${h*.6}l7 -11m-7 6l-8 -8`, '#3a2d42', 4.4);
      line(`M${x-1} ${y-1}q-3 -8 0 -${h-3}`, '#c87c4b',2.2);
      line(`M${x-2} ${y-2}l-1 -8`, '#ffce70',1.1);
      spray(x-6,y-h+6,.8);
      spray(x+6,y-h+4,.85,flower);
      spray(x-1,y-h-3,1.02,flower);
    }
    function palm(x,y,h) {
      if (p.ctx.worldGardens) return spray(x, y, Math.min(.89, h / 34), '#ff9d5d');
      p.ctx.save();
      p.ctx.translate(x,y);
      p.ctx.scale(h/30,h/30);
      shape('M-3 0Q2 -12 -2 -28L0 -28Q6 -15 1 0Z','#a16246',ink,1.2);
      line('M-1 0Q3 -15 -1 -26','#ffc776',1.1);
      for (const a of [-1,1]) {
        p.ctx.save();
        p.ctx.scale(a,1);
        shape('M0 -27Q10 -43 18 -31L11 -32L13 -29Q5 -33 0 -26Z','#60ad42','#215652',1);
        shape('M0 -27Q13 -32 17 -18L11 -23V-20L8 -24V-22Z','#31905c','#1c5054',1);
        line('M1 -28Q8 -36 14 -33M1 -27Q8 -28 13 -23','#d3ef7a',1.1);
        p.ctx.restore();
      }
      oval(1,-25,2,2,'#ffe073',ink,.8);
      p.ctx.restore();
    }
    function walker(x,y,shirt=red,scale=1) { passerby(p,x,y,shirt,scale*1.23); }
    function lamp(x,y) {
      line(`M${x} ${y}v-16q0 -4 4 -4h3`,ink,1.8);
      line(`M${x+3} ${y-19}h4`,paper,1.4);
      rect(x-2,y-2,4,3,'#4c5561',ink,.7);
    }
    function block(x, y, w, foot, accent, pitch = 8) {
      // HDB blocks. Compress the service end in shade and stagger the
      // drying yards, lit flats and planters along the projecting decks.
      shape(`M${x+w} ${y}l6 -3V${foot-4}l-6 4Z`,gradient(y,foot,'#71819e','#453855'),ink,1.3);
      shape(`M${x-1} ${y}l6 -4h${w+2}l-6 4Z`,paper,ink,1.2);
      if (y>=11) {
        rect(x+6,y-8,10,5,'#96beb2',ink,.95);
        rect(x+12,y-8,4,5,glass);
        line(`M${x+5} ${y-8}h11`,paper,1.1);
      }
      rect(x,y,w,foot-y,gradient(y,foot,'#fff7cf','#bf8779'),ink,1.7);
      rect(x+w-6,y,6,foot-y,accent,ink,1.1);
      line(`M${x+w-5} ${y}V${foot-1}`,'#fff8c991',1.1);
      rect(x-1,y-2,w+2,4,accent,ink,1.2);
      line(`M${x} ${y-1}h${w}`,paper,.9);
      for (let j=y+4; j<foot-5; j+=pitch) {
        rect(x+2,j,w-9,5,'#403b57');
        for (let i=x+3; i<x+w-10; i+=7) {
          const lit=(j+i)%5===0;
          rect(i,j+.4,4.6,4.2,gradient(j,j+5,lit?'#fff9ae':'#b9fff6',lit?'#ff8552':'#1461a3'));
          line(`M${i+2} ${j+.5}v4`,glass,.7);
          if ((i+j)%9===2) spray(i+2,j+5,.25,'#f16f87');
        }
        rect(x+.5,j+5,w-6,1.5,'#ffeca9');
        line(`M${x+.5} ${j+6.7}h${w-6}l5 -2`,'#57395690',1);
        line(`M${x+w+2} ${j+4}v-3l2 -1`,'#73aebd',1.2);
        rect(x+w-4,j,2,3,'#48355796');
      }
    }
    function bay(x,y,w,h,color=glass) {
      rect(x,y,w,h,gradient(y,y+h,color,'#162341'),ink,1.4);
      // Diagonal reflections across a run of glass panels.
      for (let i=x+1; i+9<x+w; i+=21) {
        shape(`M${i} ${y+h-1}l5 -${h-2}h4l-5 ${h-2}Z`,'#c6f9ff5a',null);
      }
      for (let i=x+4; i<x+w; i+=6) {
        rect(i,y+1,1,h-1,sky);
        if ((i+y)%5<2) rect(i-3,y+2,2,Math.min(4,h-4),'#ffcf69');
      }
      line(`M${x+1} ${y+1}h${w-2}`,paper,1.1);
      line(`M${x+1} ${y+h-1.2}h${w-2}`,'#88dcdf',.9);
    }
    function water() {
      shape('M4 67L21 60L107 61L120 69L119 79Q91 92 24 87L4 80Z',gradient(65,89,'#243563','#19617a'),ink,1.7);
      shape('M4 68Q23 59 49 62L108 61L119 69L119 76Q93 89 24 84L4 78Z',gradient(62,86,'#264873','#64ecd5'),glass,1);
      for (let i=0;i<10;i++) {
        const x=9+i*10,y=66+(i%3)*2;
        line(`M${x} ${y}h9m-6 2h6m-8 2h9m-6 2h4m-6 2h6`,i%3?'#85fff67f':'#ffe898bb',1.2);
      }
      line('M10 76h13m7 3h16m4 4h24M52 77h14m13 2h11m4 -4h16',paper,1.3);
    }
    function wheels(y,...axles) {
      for (const i of axles) {
        oval(i,y,4.6,4.6,ink);
        oval(i,y,2.8,2.8,'#84a5b6');
        oval(i,y,1.6,1.6,glass);
        oval(i-.5,y-.7,.8,.8,paper);
      }
    }
    function awning(x,y,n,color) {
      rect(x-2,y+10,n*7,7,'#34213f77');
      for (let i=0; i<n; i++) {
        const u=x+i*7;
        shape(`M${u} ${y}h7l-3 9v3q-4 4 -7 0v-3Z`,i%2?paper:color,ink,.9);
        line(`M${u-2} ${y+9}h5`,'#ffefac',1.2);
        line(`M${u+1} ${y+1}l-2 7`,'#fff8eb91',1.1);
      }
    }
    function shed(x,y,w,foot,color) {
      shape(`M${x} ${foot}V${y+9}l${w/2} -9 ${w/2} 9V${foot}Z`,color);
      for (let i=x+3;i<x+w;i+=4) line(`M${i} ${y+10}V${foot-1}`,'#5044656b',1);
      line(`M${x-2} ${y+10}l${w/2+2} -11 ${w/2+2} 11`,ink,4);
      line(`M${x-2} ${y+9}l${w/2+2} -11 ${w/2+2} 11`,paper,2);
      const m=x+w/2;
      for(let i=0;i<3;i++) line(`M${m-4} ${y+5+i*2}h8`,glass,1.1);
      bay(x+5,y+13,w-10,foot-y-13,'#599aae');
      rect(x+3,y+12,w-6,2,'#506b87',ink,.9);
    }
    function crate(x,y,w,h,col) {
      rect(x,y,w,h,col,ink,1.1);
      for (let i=x+2;i<x+w-1;i+=3) line(`M${i} ${y+1}v${h-2}`,'#2c284960',1.1);
      line(`M${x+1} ${y+1}h${w-2}`,'#fff3b6',1);
      rect(x+w-6,y+2,4,2,paper);
    }
    function crane(x,y,size) {
      p.ctx.save();
      p.ctx.translate(x,y);
      p.ctx.scale(size,size);
      shape('M-15 0L-6 -40H3L14 0H8L0 -22H-5L-10 0Z',gold);
      line('M-19 -34L-3 -54L32 -34M-3 -54V-33M26 -34V-17M-3 -54L14 -37M-3 -54L-12 -37M20 -34V-17M32 -34V-17',ink,1.25);
      line('M-13 -2L-6 -34M1 -35L11 -2',paper,1.4);
      rect(-20,-37,55,5,red,ink);
      line('M-19 -36H33',gold,1.1);
      for (let i=-18;i<31;i+=6) line(`M${i} -33l3 -3l3 3`,ink,.9);
      rect(-10,-32,12,9,paper,ink);
      rect(-8,-31,8,5,glass);
      rect(-7,-30,6,2,sky);
      rect(-4,-55,3,3,red,ink,.9);
      crate(18,-17,16,9,teal);
      p.ctx.restore();
    }
    paint({ ...p, tree, palm, walker, lamp, block, bay, water, wheels, awning, shed, crate, crane });
    if (!industrial && street !== 'water') {
      spray(13,78,.68,street==='heritage'?'#ff7850':null);
      spray(108,77,.75,street==='park'?'#ff7485':null);
    }
  }) };
}

export const places = {
  choa_chu_kang_west: view('Keat Hong covered walk', 'estate', ({ block, tree, line, shape, rect, walker, palm }) => {
    block(17,19,31,69,'#ee7d48');
    block(50,8,42,69,'#73aab6');
    tree(99,70,31);
    for (const x of [27,48,69,90]) line(`M${x} 55v23`, ink, 3);
    shape('M15 60Q19 46 28 46H91Q102 46 109 60Z', '#4983ae');
    for (let x=19; x<92; x+=9) line(`M${x} 58q3 -9 10 -10`, sky);
    line('M18 61H107', paper, 2);
    // One linkway recedes behind the other, seen through the blue ribs.
    shape('M15 60L25 66H101L109 60Z','#214064');
    line('M20 61H104M25 64H99',sky,1.2);
    for (const x of [27,48,69,90]) {
      rect(x-2,61,4,16,'#c5d1cd',ink,.9);
      rect(x-1,62,1,13,paper);
      rect(x-3,74,6,4,'#33658c',ink,.9);
      rect(x+5,62,7,1.6,'#fff2a1');
    }
    line('M24 51L31 48H88',paper,1.4);
    walker(35,77,red,.85); walker(59,77,'#71dafa',.7);
    palm(14,76,26);
  }),
  forest_hill: view('Tengah Forest Corridor', 'park', ({ ctx, tree, shape, line, spray, oval, walker }) => {
    if (ctx.worldGardens) {
      shape('M9 68Q39 31 69 45Q96 34 113 67Z', '#358453', fern);
      for (const [x,y] of [[21,58],[43,50],[59,47],[75,47],[91,46],[102,53]]) spray(x,y,.74,gold);
    } else {
      for (const [x,y] of [[15,44],[54,21],[82,39],[107,33],[40,31],[64,28],[100,54]]) spray(x,y,1.18);
    }
    tree(15,66,25);
    for (const [x,h] of [[30,34],[52,47],[73,37],[95,53]]) tree(x,69,h);
    shape('M6 70Q32 41 69 52T118 68L98 79H11Z', '#68a854', fern);
    shape('M20 82Q27 59 71 61T87 48Q113 63 78 66Q49 67 48 84Z', '#edb679');
    for (const x of [21,38,56,79,96]) spray(x,x<60 ? 55 : 73,.83);
    line('M12 26q5 -3 9 3q1 -6 9 -7M68 14q3 -1 6 3q1 -4 6 -4', ink, 2.4);
    line('M27 80Q36 63 64 64T96 56','#ffe69e',2);
    for(const [x,y] of [[24,76],[33,67],[45,62],[58,60]]) {
      line(`M${x} ${y}v-7`,'#523c47',2.2);
      oval(x,y-7,1.3,1,paper);
    }
    line('M24 71Q32 55 58 55M24 73Q32 57 58 57','#ae7941',1.5);
    walker(47,71,red,.81);
    line('M50 65l3 5',ink,1);
    for(const x of [16,59,88,106]) spray(x,76,.59,'#f78943');
    shape('M70 33q7 -12 7 0q10 -9 6 4l-8 2Z','#faaf21',ink,1.1);
    line('M75 35l2 4',ink,1.5);
  }),
  tengah: view('Tengah town centre', 'towers', ({ block, spray, shape, bay, oval, rect, line, walker, palm }) => {
    block(13,25,30,63,teal);
    block(43,9,35,65,'#669759');
    block(81,18,26,62,'#f2a451');
    bay(25,52,77,20);
    shape('M18 54Q44 40 67 48T109 48L108 54Q68 65 18 54Z', '#bae061');
    for (const x of [30,50,78,93]) spray(x,51,.52);
    for (const x of [50,68]) oval(x,75,6,6,null,ink,2);
    shape('M50 75L56 64H63L68 75H50L62 67',null,red,2.6);
    shape('M19 54Q52 66 108 54L105 59Q58 70 21 59Z','#236a67',ink,1.1);
    line('M22 56Q54 66 106 56',paper,1.4);
    for(const x of [26,40,80,96]) rect(x,60,2,12,paper,ink,.7);
    line('M45 75L49 71M63 75L68 70',sky,1.1);
    line('M55 64h6m3 0l-2 -5h5',ink,2);
    walker(87,76,gold,.83);
    palm(14,69,22); palm(105,72,31);
  }),
  hong_kah: view('Hong Kah village church', 'heritage', ({ shape, line, rect, tree, oval, spray, gradient }) => {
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
    for(const x of [20,26,32,38,82,88,94]) line(`M${x} 46l${x<45?5:-5} -7`, '#ffaf46',1.5);
    line('M16 49H44M80 49H104M46 34L62 18L78 34','#774241',2);
    line('M46 30L62 13L78 30M21 46H43M81 46H98',paper,1.6);
    for(const x of [27,86]) {
      shape(`M${x} 54q3 -10 7 0v12h-7Z`,gradient(51,66,'#ffcb4c','#3187ac'),ink,1.2);
      line(`M${x+3.5} 51v15m-3 -9h6`,ink,1);
    }
    for(const x of [45,75]) rect(x,34,3,39,'#fda963',ink,.9);
    line('M57 73V60q5 -10 10 0v13M50 43V35M73 43V35','#d59044',1.1);
    line('M55 38H69M62 31V45M57 33L67 43M67 33L57 43',paper,.95);
    oval(62,38,2.5,2.5,red,ink,.8);
    for(let i=0;i<3;i++) rect(50-i*3,74+i*3,24+i*6,3,paper,'#7e523f',1);
    spray(38,73,.67,'#ff8894');spray(85,74,.75,gold);
  }),
  corporation: view('Corporation Road', 'works', ({ shed, tree, shape, line, rect, wheels, oval, crate, lamp }) => {
    shed(34,20,69,68,'#ff9450');
    tree(19,70,26);
    rect(60,22,24,6,glass,ink);
    shape('M12 74V48Q12 43 20 43H77Q85 43 85 52V74Z', '#9ace39');
    rect(15,48,67,13,glass,ink);
    for (const x of [19,32,45,58,71]) line(`M${x} 49v11`, sky,2);
    rect(27,51,8,21,glass,ink);
    line('M14 68H83',paper,2);
    wheels(74,23,65,76);
    shape('M84 47L92 52V71L85 74Z','#499042');
    shape('M84 51L90 54V63L84 62Z','#223451',ink,.9);
    shape('M15 43L20 40H76L83 45Z',paper,ink,1);
    rect(35,61,46,3,'#397d4b');
    for (const x of [20,42,55,66,78]) {
      oval(x,54,1.8,2,'#f4aa6a');
      rect(x-2,56,4,3,x%3?teal:gold);
    }
    line('M16 49L23 49M32 52V69M56 45H76','#fff9aa',1.2);
    rect(42,64,11,3,paper);
    rect(84,65,5,2,red);rect(85,69,5,2,paper);
    crate(95,59,19,12,red);lamp(107,56);
  }),
  jurong_west: view('Jurong West Street 52 market', 'market', ({ block, shed, oval, awning, rect, line, spray, walker }) => {
    block(31,17,63,55,'#c66950');
    shed(14,32,95,73,paper);
    awning(21,48,12,'#f05d39');
    for (const x of [27,57,86]) {
      rect(x-7,66,23,10,'#ca8742',ink);
      for (let i=0; i<4; i++) oval(x-4+i*5,65,3,3,x>60? gold : x>40 ? '#a7dd34' : '#ef5445',ink,.75);
      line(`M${x-4} 70h18`,paper);
    }
    for(const x of [26,56,86]) {
      line(`M${x-4} 49h20`,'#425572',2.6);
      for(let i=0;i<4;i++) {
        const u=x-4+i*5;
        oval(u,64,2.4,2.2,x<44?'#ff8930':x<80?'#b3e345':'#f7b044');
        oval(u-.6,63,.9,.8,paper);
        line(`M${u} 61l1 -2`,fern,1.3);
      }
      rect(x+4,69,6,4,paper,ink,.8);
      line(`M${x+6} 71h2`,red,.9);
      line(`M${x-5} 74h20`,'#884534',1);
    }
    for (const x of [32,89]) { oval(x,55,3,4,'#e53c43',ink,.7);line(`M${x} 52v7`,'#ffb439',1.4); }
    walker(45,80,teal,.93);walker(80,78,'#f56b49',.82);
    spray(17,71,.48);spray(98,63,.43);
  }),
  bahar_junction: view('Bahar rail junction', 'civic', ({ block, tree, shape, rect, line, spray, walker, oval }) => {
    block(17,16,38,59,'#80afaf');
    tree(101,74,38);
    for (const x of [31,76]) rect(x,49,10,27,'#bda99e',ink);
    shape('M5 55L79 37L112 18V27L84 48L14 66Z', '#dbd4ba');
    shape('M9 39L68 41Q97 43 115 59L110 68Q84 49 12 50Z', '#a89992');
    shape('M22 39L23 23H62Q75 23 85 45Z', paper);
    line('M25 35L80 40',teal,4);
    for (const x of [27,39,51,63]) rect(x,26,8,6,glass);
    spray(64,75,.93,'#ff7991');
    line('M6 54L19 51M83 35L111 19M88 37L108 23',paper,1.4);
    line('M14 47L67 49Q91 51 109 66','#5f5261',2.4);
    line('M11 41L68 44Q93 46 112 60',paper,1.6);
    for(const x of [31,76]) {
      rect(x+1,53,3,21,'#f2d8a4');
      rect(x-2,72,14,4,'#947672',ink,1.1);
    }
    shape('M61 24Q76 23 83 41L71 39Z','#23455e',ink,.9);
    line('M66 26l7 2 5 6M27 28h5m7 0h5m7 0h4',sky,1.3);
    oval(77,40,2,1.3,gold);
    for(const x of [36,47,59]) line(`M${x} 25v13`,ink,.85);
    walker(49,76,'#fc695b',.89);
    spray(16,71,.92);
  }),
  enterprise: view('Jalan Boon Lay loading yards', 'works', ({ shed, rect, shape, wheels, line, crate, oval, lamp }) => {
    for (const x of [13,44,75]) shed(x,28,31,68,'#b3cdcc');
    for (const x of [76,92]) {
      rect(x,50,15,22,'#e5a044', ink);
      line(`M${x} 50l15 22m0 -22l-15 22`, paper);
    }
    shape('M21 75V48H53V57H65L73 68V75Z', '#ff6b47');
    rect(24,51,26,19,paper,ink);
    shape('M56 60H63L68 67H56Z', glass);
    wheels(75,32,62);
    for (const x of [17,48,79]) {
      for (let y=43;y<51;y+=2) rect(x+2,y,19,1.1,'#82b3b8');
      rect(x+4,37,16,4,'#f4c945',ink,.9);
      line(`M${x+8} 39h8`,'#8f572c',1);
    }
    shape('M23 48L29 44H58L53 48Z',paper,ink,1);
    shape('M54 48L59 44V55L54 57Z','#9b3745',ink,1);
    rect(25,66,24,4,'#4f9aae');
    rect(24,61,26,3,'#e37542');
    line('M58 62L61 61M15 69H8M15 66H11',paper,1.3);
    rect(69,69,4,2,gold);
    crate(92,63,22,12,teal);
    lamp(12,71);
  }),
  tukang: view('Tukang Innovation Park', 'works', ({ rect, shape, bay, oval, line, crate, walker, spray }) => {
    bay(15,25,92,46,'#70c4c6');
    shape('M12 24L81 9L109 18L74 30H12Z',paper);
    for (const x of [19,29,39,49]) line(`M${x} 32v33`,paper,3);
    rect(60,29,42,35,'#22667d',ink);
    line('M63 61L96 31M76 61L98 39',sky,2);
    line('M42 74L35 53L55 43L71 51',ink,10);
    line('M42 74L35 53L55 43L71 51',gold,6);
    for (const [x,y] of [[35,53],[55,43]]) oval(x,y,4,4,'#dc8431',ink);
    shape('M70 47L80 53L76 63L73 55L65 53Z',paper);
    shape('M109 18L115 24V64L106 70V24Z','#305165',ink,1.1);
    line('M16 24L78 11L104 19','#ffa047',2.2);
    for(let i=0;i<4;i++) line(`M${26+i*12} ${23-i*2.5}l13 3`,'#68b9c8',1.7);
    for(const x of [65,88]) line(`M${x} 30v10`,paper,1.1);
    line('M17 43H53M18 59H29M84 50H100',paper,1.3);
    line('M34 51L54 41L67 48M33 57L38 71','#fff580',1.6);
    for(const [x,y] of [[35,53],[55,43]]) oval(x,y,1.65,1.65,'#54718e',ink,.7);
    rect(30,72,23,5,'#485d78',ink,1.2);
    crate(63,64,21,12,red);
    walker(95,76,teal,.93);
    spray(18,74,1);
  }),
  jurong_hill: view('Jurong Hill lookout', 'park', ({ oval, rect, shape, spray, line, palm, tree, walker }) => {
    rect(51,16,20,54,'#bb9581',ink);
    for (const y of [61,47,33]) {
      shape(`M32 ${y}q8 -12 48 -14l7 5q-42 4 -53 16Z`, '#ffefce');
      line(`M33 ${y}q11 -12 47 -14`, '#a27864', 2);
    }
    shape('M27 19L39 12H84L97 19L91 28H34Z',paper);
    line('M32 20H92',glass,4);
    oval(61,13,22,4,'#eac097',ink);
    for (const [x,y] of [[23,64],[39,76],[65,70],[85,75],[102,61]]) spray(x,y,1.15);
    tree(21,71,30); tree(98,69,34,red);
    palm(107,71,22);
    for (const y of [61,47,33]) {
      line(`M36 ${y+4}q16 -12 49 -14`,'#bf784d',1.2);
      line(`M34 ${y}q15 -12 46 -14`,paper,1.3);
      for (let i=0;i<5;i++) line(`M${38+i*9} ${y-3-Math.sqrt(i)*5}v-4`,'#655764',1.2);
      line(`M34 ${y-4}q17 -11 46 -14`,ink,1);
    }
    for(let x=36;x<=91;x+=7) line(`M${x} 18v5`,ink,1.2);
    line('M33 23L89 23M34 25H91','#c57142',1.4);
    walker(49,79,red,.8);
  }),
  jurong_pier: view('Jurong waterfront', 'port', ({ water, shape, rect, crane, line, crate, oval }) => {
    crane(33,67,1.03);
    crane(79,66,.78);
    water();
    shape('M34 65L112 61L101 74L46 77Z', '#c24c43');
    rect(54,55,40,10,paper,ink);
    rect(62,44,23,12,paper,ink);
    line('M66 49H80',glass,5);
    line('M74 42V29L85 34H74',red,2);
    line('M40 66L109 63M43 74L101 71',paper,1.6);
    for (const x of [57,64,71,78]) {
      rect(x,57,4,3,glass);
      line(`M${x} 57h3`,sky,1);
    }
    for (const x of [54,71,88]) oval(x,69,3.5,3.5,null,ink,1.9);
    rect(88,47,6,11,red,ink,.9);
    rect(87,46,8,3,ink);
    line('M42 78Q30 72 18 75M102 75l10 -4M46 81h22',paper,1.5);
    crate(10,58,18,11,'#ce5036');
    line('M10 26q3 -4 7 0q2 -5 7 -5M84 9q4 -3 6 1q2 -4 7 -5',ink,1.5);
  }),

  tengah_plantation: view('Plantation Farmway', 'park', ({ block, shape, line, spray, oval, tree, walker, rect }) => {
    block(53,22,27,57,'#709552',10);
    tree(16,64,21);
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
    for (const x of [22,43,64,85]) {
      line(`M${x} 78l12 -22M${x} 78h13l10 -19`, '#ffcb76',1.3);
      line(`M${x+1} 80h13l7 -12`, '#743f39',1.3);
      for(let i=0;i<3;i++) {
        const xx=x+10+i*3,yy=48-i*4;
        oval(xx,yy,2.7,1.8,fern,'#215f54',.8,-.5);
        oval(xx+3,yy+4,1.7,2,i%2?'#f05636':gold,ink,.6);
      }
      spray(x+7,75,.47,x===43?'#ff7677':'#fcba4f');
    }
    walker(66,79,sky,.95);
    shape('M60 67L66 62L72 67Z',gold,ink,.9);
    rect(71,73,6,5,teal,ink,1);
    line('M71 74L67 72',teal,2);
  }),
  tengah_park: view('Garden Farmway', 'park', ({ ctx, tree, shape, spray, oval, line, walker }) => {
    if (ctx.worldGardens) {
      shape('M6 72Q19 48 50 54Q91 32 118 70L99 74H20Z', '#67a949', fern);
      for (const x of [15,31,50,74,92,106]) spray(x, 63-x%7, .8, gold);
    } else {
      for (const [x,y] of [[12,58],[41,50],[59,42],[83,40],[108,55]]) spray(x,y,1.3);
    }
    tree(33,53,24);
    tree(87,54,25);
    tree(29,59,33);
    tree(98,64,37,'#e65653');
    shape('M21 77Q37 32 63 32T106 74L92 77Q59 5 34 79Z', '#f7b44b');
    line('M27 71Q62 0 100 70',paper,2);
    shape('M40 80Q76 70 58 52Q91 72 62 82Z', '#dba26a', null);
    for (const x of [20,37,87,99]) spray(x,76,.87,x<50?'#f77898':gold);
    oval(61,21,7,4,teal,ink,1);
    shape('M52 19L41 13L51 23L40 24L53 27Z', '#196675');
    shape('M67 19L81 18L67 22Z',gold);
    line('M23 76Q61 3 104 74','#935329',2);
    line('M29 75Q61 12 98 73','#fff1ae',1.25);
    for (const [x,y] of [[29,60],[38,47],[45,40],[74,38],[83,46],[94,58]]) {
      spray(x,y,.46,x%2?'#ff6488':'#fff8e3');
    }
    for (const x of [20,99]) spray(x,68,.6,'#ffc850');
    line('M49 82Q73 72 65 63','#ffde91',1.5);
    walker(57,72,'#d42d54',.69);
    // Iridescent breast and blue-green flight feathers of a tiny sunbird.
    shape('M57 19Q42 14 49 5L63 15Z',teal,ink,1);
    line('M51 10L60 17M45 16L53 22',sky,1.2);
    oval(64,20,6,4,'#fdb324',ink,.9);
    oval(68,16,4.7,4.7,'#174861',ink,.9);
    oval(69,15,1.1,1.1,paper);
    line('M72 15q8 0 10 5',ink,1.4);
  }),
  bukit_batok_west: view('West Rock flats', 'estate', ({ block, bay, awning, tree, rect, line, shape, spray, walker, oval }) => {
    block(23,12,48,58,'#af6240');
    block(64,25,36,57,'#de9546');
    rect(35,12,4,43,'#cc6f47');
    rect(18,51,88,25,'#c58655',ink);
    bay(23,55,32,19);
    bay(61,55,39,19);
    awning(25,49,11,teal);
    tree(19,77,32);
    shape('M106 52L113 48V69L106 75Z','#674560');
    line('M107 53L111 50V65','#e6a66f',1.5);
    for(const x of [32,44,75,87]) {
      rect(x,65,9,6,x<64?'#e47848':'#51ae95',ink,.8);
      for(const y of [66,68]) line(`M${x+1} ${y}h7`,paper,.9);
    }
    for (const x of [27,55,92]) {
      rect(x,23,6,4,'#9c5849',ink,.8);
      spray(x+3,23,.32,'#ff5a62');
    }
    line('M21 48H107M57 59V73',paper,1.8);
    rect(62,64,3,7,gold);
    walker(51,79,red,.97);walker(61,79,'#53a661',.63);
    oval(56,69,2,2.5,'#ff6494',ink,.8);
    line('M56 71L59 74',ink,.7);
  }),
  toh_guan: view('Toh Guan warehouses', 'works', ({ rect, bay, shape, line, wheels, crate, walker }) => {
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
    shape('M15 19L27 12H111L104 19Z','#7c9cb2',ink,1.2);
    shape('M104 20L111 12V58L105 64Z','#3b526e',ink,1);
    line('M17 19H104M44 17L49 14M65 17L70 14M87 17L92 14',paper,1.2);
    for (const x of [24,41,59,75,93]) {
      line(`M${x} 23V${64-(x-23)*.34}`, '#71969e',2);
      line(`M${x-1} 23V${64-(x-23)*.34}`, paper,1);
    }
    line('M16 74L54 60M17 67L99 38','#ffde7d',1.4);
    for(let x=21;x<52;x+=7) line(`M${x} ${73-(x-14)*.34}l-1 -6`,'#624451',1.7);
    crate(55,52,34,20,'#ef6145');
    line('M93 68H105M102 71H108','#f89d26',2);
    rect(91,61,4,6,sky);
    walker(43,79,'#e84b38',.81);
    rect(40,66,6,2.5,gold,ink,.8);
  }),
  jurong_town_hall: view('Jurong Town Hall', 'heritage', ({ shape, line, rect, oval, spray, walker, palm }) => {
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
    shape('M7 33L20 28L65 23V27Z',paper,ink,1.1);
    shape('M65 39L81 34L115 30V34Z',paper,ink,1);
    shape('M65 27L73 32L73 66L65 67Z','#714356',ink,.8);
    for(const y of [39,49,59]) {
      for(let x=y>48?19:15;x<61;x+=6) line(`M${x} ${y-(x-15)*.1-1}v4`,sky,.86);
      for(let x=76;x<106;x+=7) line(`M${x} ${y-(x-76)*.09+3}v3`,'#ffc78a',.88);
    }
    line('M66 6V23M7 34L63 28M73 38L113 34',paper,1.1);
    rect(56,9,23,11,'#202c4a',ink,1);
    for (const x of [58,63,70,75]) {
      rect(x,12,2.7,5,'#ffc636');
      rect(x+.7,13,1.4,3,ink);
    }
    oval(68,13,.67,.67,gold);oval(68,16,.67,.67,gold);
    shape('M48 82L54 69H66L73 82Z','#f6a157',ink,.9);
    for(let y=72;y<=81;y+=3) line(`M${54-(y-71)*.4} ${y}h${11+(y-71)*.97}`,paper,1);
    palm(99,73,22);
    walker(48,77,teal,.81);
  }),
  pandan_reservoir: view('Pandan Reservoir paddle lodge', 'water', ({ shed, spray, water, line, oval, shape, rect, palm, block }) => {
    block(53,29,21,56,'#acccad');block(78,35,22,57,'#8ec7c6');
    palm(88,52,31);palm(104,53,20);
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
    line('M5 62H37M82 62H114','#e8fff9',1.7);
    line('M28 71Q68 75 99 65','#e26628',2);
    for (const x of [44,60,76]) {
      line(`M${x-3} 56q3 -4 6 -1`,ink,2.5);
      oval(x+2,56,.6,.7,ink);
      line(`M${x-2} 61v5m4 -5v5`,gold,1.3);
      line(`M${x-3} 62l5 2 4 -5`,paper,1.4);
    }
    shape('M5 65L33 61V65L5 71Z','#9b5a31',ink,.9);
    for (const x of [11,24]) rect(x,59,3,11,paper,ink,.7);
    line('M94 73q7 -5 16 -5M14 74h15m-10 3h12',paper,1.5);
    line('M33 17q5 -2 6 3q3 -5 8 -4M47 10q3 0 5 3q3 -5 8 -5',ink,1.5);
  }),

  gek_poh: view('Gek Poh Shopping Centre', 'mall', ({ rect, shape, bay, line, awning, oval, block, walker, spray, lamp }) => {
    block(23,17,27,59,'#6eb6a6');
    block(78,19,23,57,'#d0834b');
    rect(11,34,102,39,'#ecc288',ink,2);
    bay(15,39,95,11);
    bay(18,57,89,15);
    awning(21,50,12,red);
    shape('M39 37L61 14L85 37L81 41L61 24L43 41Z', '#e98349');
    rect(46,35,31,39,'#f3d396',ink);
    shape('M51 74V55Q62 38 72 55V74Z',glass);
    line('M61 50V74',sky,2);
    oval(61,37,6,6,'#fff195',ink);
    shape('M113 34L119 30V65L113 73Z','#754e53',ink,1);
    line('M41 37L61 17L82 37M13 36H39M82 36H111',paper,1.4);
    for(const x of [17,30,79,94]) {
      line(`M${x} 40v9`,paper,1.7);
      rect(x+2,46,7,3,'#aa6542',ink,.8);
      spray(x+5,46,.32,'#fd579b');
      rect(x+3,64,8,6,x>60?teal:gold,ink,.9);
    }
    for(let y=71;y<79;y+=3) rect(51-(y-71),y,22+2*(y-71),3,paper,'#76485f',.8);
    line('M61 33v4l3 2',ink,1.5);
    lamp(14,75);walker(41,78,teal,.92);walker(73,76,red,.83);
  }),
  tawas: view('CleanTech Park', 'works', ({ shape, line, bay, spray, tree, oval, walker }) => {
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
    for (const y of [20,33,46,59]) {
      line(`M23 ${y+2}l33 -8 33 6`, '#fffadc',1.6);
      line(`M24 ${y+6}l30 -6 32 5`, '#2f2d48',1.4);
      for(const x of [27,48,63,78]) {
        line(`M${x} ${y-6+Math.abs(54-x)*.18}v4`, '#315863',1);
      }
    }
    for(const y of [46,57]) line(`M88 ${y}h15`,sky,1.5);
    shape('M35 70L44 58L47 68L45 73Z','#559cb3',ink,1);
    line('M39 68l5 -7M42 69l3 -4',sky,1.1);
    oval(74,77,12,2,'#5b596852');
    walker(75,76,red,.77);
  }),
  nanyang_gateway: view('The Hive, NTU', 'campus', ({ shape, line, gradient, oval, spray, rect, walker }) => {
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
    for(const [x,y] of [[41,11],[81,14],[24,27],[98,32],[61,20]]) {
      oval(x,y,12,1.8,'#965b47',ink,.8);
      oval(x,y,8,1.3,'#302d48');
      line(`M${x-14} ${y-1}q12 -3 26 0`,paper,1);
    }
    for(const x of [23,40,61,83,98]) {
      for(let y=(x===23?33:x===98?38:x===61?26:30);y<64;y+=8) {
        const r=x===61?11:7;
        for(let u=x-r;u<=x+r;u+=4) line(`M${u} ${y+1}v2`,'#ffc96d',.85);
      }
    }
    shape('M49 78V69Q62 75 74 69V78Z',glass,ink,1.1);
    for(const x of [52,57,62,67,72]) rect(x,73,2,4,sky);
    spray(21,72,.76);spray(100,72,.79);
    walker(44,79,red,.83); walker(76,79,teal,.74);
  }),
  nanyang_crescent: view('NTU art and design school', 'campus', ({ shape, line, bay, oval, gradient, spray, walker }) => {
    bay(20,29,81,43,'#64b6c0');
    shape('M6 71Q30 19 77 10L110 24Q57 25 38 70Z',gradient(10,71,'#b2da47','#5b9a39'));
    shape('M36 71Q54 25 111 24L105 32Q66 30 44 73Z',paper);
    shape('M19 40Q74 34 113 75L81 74Q48 43 18 49Z','#83b73f');
    line('M9 69Q30 26 77 14M22 44Q70 42 103 72','#e6f59b',2);
    oval(58,77,30,5,'#66c3c2',glass);
    line('M41 76H63M62 79H70',paper);
    // Follow the long arc of the two living roofs with the mowing pattern.
    for (const [x,y,w] of [[37,37,12],[42,32,13],[48,27,14],[54,22,15],[63,18,14],[69,14,12]]) {
      line(`M${x} ${y}l${w} 5`,'#ecf89973',1.6);
    }
    line('M14 64Q25 41 34 38M69 34Q91 22 110 26M43 71L50 57','#e7fff3',1.5);
    for(let i=0;i<6;i++) {
      line(`M${36+i*11} ${43+i*i*.99}l-2 2`,'#477d28',1.4);
    }
    line('M12 70H33M86 73H111M52 80h12','#eef8bf',1.4);
    spray(14,70,.71);spray(89,77,.68);
    walker(24,73,red,.76);walker(101,77,'#2089bb',.69);
  }),
  peng_kang_hill: view('NTU Chinese Heritage Centre', 'heritage', ({ rect, shape, bay, line, tree, oval, spray, walker }) => {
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
    for(const x of [21,28,36,87,95,102]) line(`M${x} 35l${x<60?-5:4} 8`,gold,1.4);
    for(const y of [20,30]) {
      line(`M37 ${y}q9 5 19 -9h10q10 14 19 9`,gold,1.2);
      for(const x of [45,50,56,62,68,74]) line(`M${x} ${y+1}v3`,ink,.86);
    }
    for (const x of [25,35,83,93]) {
      line(`M${x} 50v17`,paper,2.6);
      rect(x-1,48,4,3,red);
    }
    for(const x of [38,84]) {
      line(`M${x} 44v13`,gold,1);
      oval(x,53,3.4,4.5,red,ink,.8);
      line(`M${x} 49v7`,gold,.9);
    }
    rect(49,30,24,6,'#4b322e',ink,.8);
    for(const x of [52,57,62,67]) line(`M${x} 32h2v2h-2`,gold,.88);
    spray(32,74,.76);spray(94,73,.8);
    walker(74,79,teal,.84);
  }),

  aviation_park: view('Changi airfreight apron', 'airport', ({ shed, shape, line, rect, oval, crate, wheels }) => {
    shed(12,37,65,68,'#b3dada');
    shed(76,43,34,68,'#6085aa');
    rect(9,68,104,8,'#616577',ink);
    line('M15 72H107',gold,1.8);
    shape('M12 19L24 21L34 29L65 22L43 10L52 8L78 19Q105 12 111 20Q113 25 87 29L56 49L46 48L68 32L26 38Z',paper);
    shape('M12 19L22 21L30 34L22 34Z',red);
    line('M26 35L98 22',teal,1.7);
    for (const x of [76,82,88,94]) oval(x,34-x*.15,1.7,1.5,ink);
    for (let x=19; x<106; x+=16) oval(x,76,2,2,sky,glass);
    line('M30 31L48 27M46 46L69 31M83 20L96 18','#ffb434',1.3);
    shape('M97 17L105 17L110 21L100 21Z',glass,ink,.8);
    line('M88 29L78 30L60 42L72 31L51 33','#718fb1',1.4);
    shape('M87 34L96 32L99 38L90 40Z',paper,ink,1);
    oval(97,35,2,3,glass,ink,.7,-.25);
    shape('M72 14L81 12L84 17L77 19Z','#71cacf',ink,1);
    line('M13 18L22 32M35 27L45 25M16 14L6 16M25 14L32 13',sky,1.1);
    crate(11,56,18,11,red);crate(31,55,18,12,'#116b82');
    rect(53,60,22,9,gold,ink,1.1);
    rect(61,55,10,7,teal,ink,1);
    wheels(68,57,71);
    line('M110 61V38M106 39L114 37',ink,1.5);
    for (let i=0;i<3;i++) oval(110,40+i*4,2,2,i%2?paper:red,ink,.8);
  }),
  loyang: view('Loyang marine yards', 'port', ({ crane, shape, water, rect, line, oval, crate }) => {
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
    line('M17 60L85 60L102 55M25 67H36',sky,1.3);
    for(const x of [35,44,53]) rect(x,47,6,5,glass,ink,.7);
    for(const x of [46,52,58]) rect(x,37,1,5,paper);
    rect(27,37,5,16,red,ink,1);
    rect(26,35,7,4,ink);
    line('M14 55Q10 66 23 66M43 32L54 34',paper,1.5);
    for(const x of [40,54,68,82]) line(`M${x-2} 62l3 -2`,paper,1.1);
    crate(67,46,16,11,gold);crate(85,43,15,11,red);
    shape('M24 73Q32 74 39 79L78 77L94 74L71 75Z','#8effee',null);
    line('M12 71Q24 76 39 76M70 81h22M101 68l11 -4M96 74l8 -3',paper,1.8);
  }),
  pasir_ris_east: view('Pasir Ris Drive 4', 'estate', ({ block, tree, shape, bay, oval, line, palm, rect, walker }) => {
    block(15,20,31,60,'#75c2c1');
    block(68,15,38,58,'#9caad2');
    bay(24,43,72,29,'#6a9daa');
    shape('M12 45Q29 32 54 40Q84 48 109 33L104 44Q78 54 56 46Q30 40 15 52Z', sky);
    line('M44 45V72M81 47V72',paper,3);
    for (const x of [32,62,89]) oval(x,56,5,5,'#fcdf9e',ink,1.8);
    tree(103,76,23);
    shape('M15 52Q26 42 53 47Q90 57 104 42L101 48Q86 59 53 51Q30 44 19 55Z',teal,ink,.94);
    line('M15 44Q27 34 54 42Q83 51 107 36',paper,1.7);
    for(const x of [32,62,89]) {
      oval(x,56,3.2,3.2,'#63ccdd',ink,.8);
      line(`M${x-2} 56l2 -2`,paper,1.5);
      rect(x-5,63,10,9,'#d99357',ink,.88);
      rect(x-3,64,6,8,glass);
      line(`M${x} 64v8`,sky,1.1);
    }
    palm(13,71,24);
    walker(51,76,red,.83);walker(75,77,gold,.92);
    line('M40 80q5 -4 10 0t10 0t10 0t10 0',teal,1.8);
  }),
  tampines_north: view('Tampines GreenTopaz', 'estate', ({ block, shape, spray, line, rect, walker, tree }) => {
    for (const [x,y,c] of [[19,27,teal],[43,8,'#467dbf'],[74,17,'#7db97b']]) {
      block(x,y,30,67,c);
      rect(x+6,y+2,4,64-y,c);
      shape(`M${x-2} ${y}l15 -5 18 5 -9 3Z`,c);
    }
    line('M13 72Q47 52 108 68', '#609826', 7);
    line('M14 76Q53 62 108 73',paper,3);
    for (const x of [24,55,89]) spray(x,67,.6,'#ef7980');
    for(const [x,y,c] of [[19,27,teal],[43,8,'#467dbf'],[74,17,'#7db97b']]) {
      line(`M${x+3} ${y-1}l10 -3 13 3`,paper,1);
      for(let i=y+10;i<58;i+=16){
        shape(`M${x+10} ${i}h14v4h-14Z`,c,ink,.7);
        line(`M${x+10} ${i}h14`,paper,1.1);
        spray(x+14,i,.31);
        spray(x+18,i,.29,'#ff9d67');
      }
    }
    tree(109,69,23);
    line('M13 76Q54 62 106 73M19 79Q47 68 107 77','#e68647',1.3);
    walker(64,72,red,.77); walker(74,74,'#483361',.91);
    spray(22,76,.63);
  }),
  defu: view('Defu Industrial City', 'works', ({ rect, bay, line, shape, oval, crate, lamp }) => {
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
    shape('M13 19L22 12H111L107 19Z','#8ba1b2',ink,.95);
    shape('M107 19L111 12V64L106 71Z','#595076',ink,.95);
    line('M20 18H58M70 19V66M77 17V45',paper,1.5);
    for(let x=21;x<61;x+=9) line(`M${x} 14h4`,sky,2);
    for (const x of [26,91]) {
      line(`M${x} 21v45`, '#89bec0',3);
      line(`M${x-1} 21v45`,paper,.8);
    }
    rect(30,42,41,4,'#9c4236',ink,.8);
    line('M33 43H69',gold,1);
    for(const x of [41,51,61]) for(const y of [54,64]) {
      line(`M${x-2} ${y-1}l2 -1m0 2l2 -2`,paper,1.1);
    }
    for(const x of [42,51,60]) line(`M${x} 40q-3 -3 0 -6t0 -6`,paper,1.6);
    crate(79,63,22,12,'#e36a37');
    lamp(15,68);
  }),
  serangoon_north: view('Serangoon North pet shops', 'shops', ({ block, bay, awning, oval, line, shape, rect, spray, lamp }) => {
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
    // The stall to the left sells aquarium fish.
    rect(18,57,29,16,'#3dbbd4',ink,1.3);
    line('M20 60Q25 58 31 60T45 60',paper,1.1);
    for(const [x,y] of [[26,64],[37,68]]) {
      oval(x,y,4,2.4,gold,ink,.8);
      shape(`M${x-4} ${y}l-3 -2v4Z`,red,ink,.7);
      oval(x+2,y,.6,.6,ink);
      oval(x+5,y-2,1,1,null,paper,.8);
    }
    rect(52,65,17,8,'#ae6040',ink,.9);
    for(const x of [55,61,67]) oval(x,63,3,4,x===55?gold:paper,ink,.7);
    shape('M90 56Q94 63 98 57L93 66Z',teal,ink,.7);
    line('M79 69H107M89 37Q94 32 98 37M80 47L87 46',gold,1.5);
    oval(93,32,3.6,3.6,null,'#98621f',1.8);
    spray(21,42,.5,'#ff7149');
    lamp(9,68);
  }),
  tavistock: view('Serangoon Gardens lanes', 'estate', ({ rect, shape, bay, tree, line, spray, oval }) => {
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
    shape('M55 46L78 29L106 46Z','#f5d59e',ink,.9);
    for (let i=0;i<3;i++) rect(72,37+i*2,12,1,'#925045');
    for (const y of [25,30]) line(`M${39-y*.71} ${y}h43`,'#923631',.92);
    line('M17 27L64 26M10 33H56M54 40L78 20L108 44','#ffb855',1.4);
    for(let x=22;x<=51;x+=8) line(`M${x} 21l-5 11`,'#893737',.85);
    for(const x of [19,46,101]) spray(x,63,.75,'#fa5577');
    for(const x of [15,23,31,39,47,55,63,71,79,87,95,103]) {
      shape(`M${x} 65l2 -3 2 3`,paper,ink,.85);
      rect(x+2,69,1.7,7,'#bf9173');
    }
    line('M17 70H103',paper,1.1);
    oval(55,68,3,4,gold,ink,.9);
    rect(55,67,6,5,red,ink,1);
  }),
  teck_ghee: view('Teck Ghee Court', 'market', ({ block, rect, shape, oval, line, bay, spray }) => {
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
    for(let x=22;x<104;x+=6) line(`M${x} 44l${(60-x)*.2} -10`, '#932830',1.25);
    line('M13 45H111M30 32H97',gold,1.2);
    for(const x of [20,32,52,66,88,99]) {
      rect(x,48,8,4,x%3?red:teal,ink,.8);
      line(`M${x+2} 50h4`,paper,1.2);
    }
    for(const x of [38,78]) {
      oval(x,65,5.5,1.5,'#b75226');
      line(`M${x-3} 63l3 2 3 -2`,'#f0b239',1.5);
      line(`M${x+7} 64l5 -8m-3 8l5 -7`,ink,.95);
      for (const u of [x-11,x+10]) {
        rect(u-2,74,4,6,'#6e4c48',ink,.74);
        oval(u,74,5,2,red,ink,.9);
      }
    }
    spray(17,69,.74);spray(102,72,.5);
  }),
  turf_city: view('Bukit Timah grandstand', 'heritage', ({ shape, rect, line, tree, oval, spray, walker }) => {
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
    shape('M99 30L114 18L105 62L99 67Z','#678297',ink,1.2);
    for (const [x,y] of [[22,18],[32,12],[45,12],[58,14],[71,16],[84,18],[97,19]]) {
      line(`M${x} ${y}l-9 ${24-y}`, '#91bd9b',1.2);
    }
    line('M38 10L109 19M8 25L98 28L111 20','#ffe7a6',1.25);
    for (const y of [31,44,57]) {
      for(let x=26;x<=87;x+=6) {
        rect(x,y,3,3,x%4?red:gold,ink,.6);
        rect(x,y-1,3,1,paper);
      }
      line(`M19 ${y+4}h73l6 -1`,paper,1.2);
    }
    line('M15 78L108 72M19 74L108 68','#fdfce6',1.4);
    for(let x=23;x<110;x+=14) line(`M${x} ${74-x*.061}v5`,'#547255',1.1);
    walker(68,78,gold,.78);spray(13,67,.7);
  }),
  maju: view('Clementi Road campuses', 'campus', ({ block, rect, bay, tree, shape, line, oval, lamp, walker, spray }) => {
    block(20,20,36,49,red);
    block(72,9,33,62,'#7499b5');
    bay(37,27,59,26,'#519bb2');
    shape('M15 51L83 33L103 39L30 61Z', '#fff1c4');
    for (const x of [31,58,86]) rect(x,53-(x-31)*.25,5,24,'#eee6cb',ink);
    tree(19,73,34);
    for (const x of [65,87]) oval(x,72,7,7,null,ink,2);
    line('M65 72L72 60L78 72H65L82 62L87 72M68 60H75',red,2.5);
    shape('M15 51L30 61L29 67L15 57Z','#9b6652',ink,1);
    shape('M30 61L103 39V44L29 67Z','#3a475f',ink,.85);
    for(let i=0;i<6;i++) {
      line(`M${24+i*10} ${50-i*2.6}l11 7`,'#ca815d',1.4);
      line(`M${34+i*10} ${63-i*3}l5 -1.5`,gold,1.2);
    }
    line('M70 58h5M82 63l-2 -7 5 -2',ink,1.5);
    for(const x of [65,87]) {
      line(`M${x+3} 67l-6 10M${x-4} 68l8 8`,'#355d6d',.8);
      oval(x,72,1.5,1.5,ink);
    }
    walker(40,77,teal,.87);walker(49,75,gold,.75);
    lamp(104,70);spray(96,65,.6,gold);
  }),
  west_coast: view('West Coast Park', 'sport', ({ water, line, shape, rect, spray, crate, walker, oval }) => {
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
    shape('M80 22L87 8L91 19Z','#ef614e',ink,.75);
    shape('M91 20L101 16L95 32Z',teal,ink,.8);
    line('M85 8L94 32M80 22L100 16',paper,1);
    for(const x of [65,78,91]) crate(x,43,12,11,x===78?gold:red);
    line('M54 57L109 54M70 64H107M82 68H103',paper,1.4);
    rect(104,44,10,9,paper,ink,.9);
    rect(106,46,7,3,glass);
    line('M108 43V34l6 3h-5',red,1.6);
    for(const y of [33,43,53,63]) {
      const w=(y-23)*.5;
      line(`M${42-w} ${y}l${w*2+5} 8m-5 -8l${-w*2-5} 8`,'#ffd585',1.2);
    }
    oval(42,20,3,3,gold,ink,1);
    line('M41 24V73',paper,1.3);
    walker(53,78,'#ef504e',.83);
    line('M82 38Q59 48 55 68',ink,.88);
  }),
  jurong_lake_district: view('Jurong Lake skyline', 'towers', ({ water, shape, bay, rect, spray, line, palm }) => {
    for (const [x,y,w] of [[18,27,29],[48,10,34],[82,19,22]]) {
      bay(x,y,w,60-y,'#55b6c3');
      shape(`M${x} ${y}l${w} -6v9h-${w}Z`,paper);
      for (let j=y+9; j<60; j+=9) rect(x-1,j,w+2,2,'#e3d1b8');
    }
    for (const x of [14,34,54,74,94,108]) spray(x,61,.81);
    water();
    for (let x=29; x<95; x+=9) line(`M${x} 69l-2 5 3 3`, x%2 ? gold : sky,3);
    for(const [x,y,w] of [[18,27,29],[48,10,34],[82,19,22]]) {
      shape(`M${x+w-1} ${y-6}l6 4V57h-6Z`,'#284c6c',ink,.99);
      const foot=59-y;
      line(`M${x+w+1} ${y}v${foot}`,teal,1.25);
      line(`M${x+2} ${y+1}l${w-5} -6`,gold,1.5);
      for(let j=y+7;j<57;j+=9) {
        line(`M${x+w+1} ${j}l3 -2`,'#a8bec2',1.45);
        rect(x+3,j-2,w*.5,2,'#eefff6');
      }
    }
    palm(19,65,30);palm(98,68,28);
    shape('M34 68Q49 62 89 64L95 68H72L65 65L57 68Z',paper,ink,.9);
    shape('M54 79Q69 76 82 73L75 79L60 81Z','#fd6643',ink,1);
    shape('M65 74L71 64L72 75Z',paper,ink,.85);
    line('M60 82H72M39 79H50M87 76H98',paper,1.35);
  }),
  taman_jurong: view('Taman Jurong Food Centre', 'market', ({ bay, rect, line, oval, shape, walker, spray }) => {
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
    shape('M109 23L116 18V63L109 72Z','#64415b',ink,1);
    for(let x=21;x<=102;x+=7) line(`M${x} 19l${(60-x)*.17} -7`,'#ffab5d',1.2);
    line('M12 20H110M24 11H95',gold,1.25);
    for(const y of [24,42,60]) {
      for(const x of [57,68,80,91]) {
        rect(x,y,9,5,x%2?red:teal,ink,.85);
        line(`M${x+2} ${y+2}h5`,paper,1.3);
      }
    }
    for(let i=0;i<6;i++) {
      const x=28+i*4;
      line(`M${x} ${67-i*2.39}v-4M${x} ${36+i*2.49}v-4M${x} ${34-i*2.39}v-4`,'#5b4545',1.1);
    }
    for(const x of [74,80,86]) for(let i=0;i<3;i++) {
      oval(x+6+i*3,72-i*3,2.6,2.2,i===1?'#ffb02f':'#c35b25','#904121',.8,.55);
      line(`M${x+6+i*3} ${71-i*3}l1 .6`,paper,.8);
    }
    walker(51,78,red,.86); spray(12,70,.67);
  }),
  gul_circle_east: view('Gul industrial belt', 'works', ({ rect, shape, bay, line, oval, crate, lamp }) => {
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
    for(const x of [68,89]) {
      rect(x+9,21,3,19,'#2b28485f');
      oval(x+6,18,4,1.35,'#40304a');
      line(`M${x+1} 24h10M${x+2} 31h10`,gold,1.1);
      line(`M${x-3} 36h18v3h-18Z`,ink,.95);
      line(`M${x+2} 14q-8 -3 -1 -11`, '#96b5c6',2.6);
    }
    for(const x of [12,42,72]) {
      shape(`M${x+7} 43l19 -9v9Z`,'#5086a2',ink,.85);
      for (const u of [14,19,24]) line(`M${x+u} 43v-${(u-7)*.43}`,sky,1);
      line(`M${x} 46h30`,gold,1.4);
      line(`M${x+4} 49h20`,ink,1.5);
    }
    for (const x of [34,52,86]) {
      rect(x,65,4,8,'#d67736',ink,1);
      rect(x+.7,65.5,2.6,2,paper);
    }
    oval(66,68,5,5,null,red,2);
    line('M63 65l6 6m0 -6l-6 6',ink,1.15);
    crate(9,63,19,11,teal);
    lamp(106,53);
  }),
  elias: view('Elias Road', 'estate', ({ block, tree, shape, oval, line, walker, palm, spray }) => {
    block(12,14,39,62,'#5797aa');
    block(71,28,35,62,'#d88d76');
    tree(57,52,24); tree(91,68,19);
    shape('M17 78Q61 76 59 51Q78 65 51 82Z', '#b8836c');
    shape('M19 69V41L45 52L29 72Z',sky);
    oval(28,54,4,4,glass,paper,2);
    line('M23 70L39 72',gold,4);
    shape('M18 72L43 74L50 63L47 72L40 77H24Z','#dc5654',ink,1);
    shape('M21 45L41 53L34 64Z','#f8d074',ink,1);
    oval(27,55,3.5,3.5,glass,paper,1.15);
    line('M19 70L34 70M22 75H39M21 44L36 50',paper,1.1);
    line('M36 80Q62 76 61 56',paper,1.1);
    for(const x of [62,76,90]) {
      shape(`M${x} 57q5 -5 15 0v4h-15Z`,teal,ink,1);
      line(`M${x+1} 61v9M${x+12} 61v10`,ink,1.4);
      line(`M${x+1} 59h12`,sky,1.2);
    }
    walker(56,77,red,.83);palm(105,72,26);
    spray(72,74,.64,'#e8775e');
  }),
  riviera: view('Lorong Halus bridge', 'water', ({ tree, water, shape, line, spray, palm, oval, walker }) => {
    tree(23,60,31); tree(97,64,36);
    for (const x of [25,44,67,83,102]) spray(x,59,.87);
    water();
    shape('M8 58H117V65H8Z','#b73832');
    line('M10 59L27 28H92L114 59',ink,6);
    line('M10 59L27 28H92L114 59',red,3);
    for (const x of [27,49,71]) line(`M${x} 28l11 30 11 -30`,red,3);
    line('M10 57H111',gold,2);
    for (const x of [18,29,86,99]) line(`M${x} 81l-5 -13 6 5 5 -10`,fern,3);
    // A second truss visible through the first, and a reflection of the red steel.
    line('M9 56L25 23H86L109 53M27 23L39 56L48 23L61 56L71 23L85 56','#862e47',1.35);
    for(let x=14;x<113;x+=6) line(`M${x} 58v-7`,ink,.88);
    line('M14 51H110M10 60H114',paper,1.35);
    for(const [x,y] of [[27,28],[49,28],[71,28],[92,28],[38,57],[60,57],[82,57]]) {
      oval(x,y,2.2,2.2,'#ce432e',ink,.75);
      oval(x-.7,y-.5,.85,.85,paper);
    }
    line('M24 68h29m3 0h34M38 71h15m11 1h19M54 74h15M23 75h9','#ef8165',1.35);
    walker(56,58,gold,.79);walker(67,58,sky,.75);
    palm(15,61,23);
    for(const x of [13,20,97,110]) line(`M${x} 80l-2 -11m3 10l2 -7`,'#6ea53a',1.5);
    oval(49,79,5,1.2,fern);oval(47,78,1.8,1.5,'#fa6999');
  }),
};
