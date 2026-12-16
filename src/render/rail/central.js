// Circle and Downtown street portraits. The scene helper caches the resulting
// illustration. All detail, including signs and reflected light, is vector art.
// See docs/rail-central.md for architectural references and compressed views.
import { scene, passerby } from './illustration.js';

const ink = '#32334b', cream = '#fff2ca', gold = '#ffbe48', rose = '#eb526f';
const teal = '#1b6571', tile = '#c54c38', blue = '#8fdfef', ivory = '#fffdf1';

const umber = '#733e38', mint = '#8ef3d6', water = '#126783', light = '#fff8db';
const night = '#283354', shadow = '#26204665';

function place(label, street, paint) {
  return { label, street, draw: scene(g => {
    const { shape, rect, oval, line, spray, gradient } = g;
    const shore = street === 'water' || street === 'port';
    const park = street === 'park';
    const urban = ['towers', 'mall', 'works', 'civic'].includes(street);
    const glass = (y, h) => gradient(y, y + h, '#8be2e8', '#224370');

    // Different sections of the island sit on embankments, little terraces
    // of grass, and paved streets with fans of hand-laid brick or granite.
    if (shore) {
      shape('M5 70Q8 64 44 65L95 64Q119 64 119 74Q119 83 89 86L31 85Q-1 83 5 70Z',
        gradient(65,86,'#366296','#25b5b8'),water,1.3);
      line('M6 77q13 8 27 5m52 2q25 -1 31 -8',mint,1.4);
    } else if (park) {
      shape('M6 72Q6 56 38 62Q69 50 88 61Q116 58 119 76L102 85L65 88L22 84Z',
        gradient(59,86,'#2d7162','#92b244'),ink);
      shape('M4 72Q28 56 64 63Q100 50 119 74L101 81L69 85L19 81Z',
        gradient(62,82,'#799a43','#cce865'),'#387453',1.1);
      for (let x=17; x<113; x+=7) line(`M${x} ${79+x%4}l-2 -3 3 1 2 -4`, '#598947',1);
    } else {
      const warm = !urban && street !== 'campus';
      shape('M5 70L28 57L102 61L119 74V79L94 86L28 87L5 78Z', warm ? umber : '#485579',ink,1.4);
      shape('M4 71L28 56L102 60L120 74L92 83H29Z',
        gradient(57,84, warm ? '#965753' : '#526687',warm ? '#ffc47c' : '#c3ccd2'),ink,1);
      for (let i=0; i<7; i++) line(`M${26+i*11} 70l${i*3-9} ${i===0||i===6?8:13}`,shadow,.85);
      line('M13 75L110 75M22 79L105 79','#fff5dc9c',.9);
      line('M7 72L29 83H92L116 75',cream,1.25);
      line('M31 85H88','#dba36a',.85);
      oval(61,73,49,5,shadow);
    }

    // Recessed joints, window blinds, balconies, copings and shaded side walls.
    function block(x, y, w, h, face = cream, rows = 4, cols = 4) {
      const far = x+w, top = y-4, dx = (w-4)/cols, dy = (h-4)/rows;
      shape(`M${x} ${y}l7 -4h${w}v${h}l-7 4Z`, gradient(top,y+h,'#757599','#424366'));
      shape(`M${x} ${y}l7 -4h${w}l-7 4Z`, '#fff1cb', ink, .9);
      rect(x,y,w,h,gradient(y,y+h,face,urban?'#71869a':'#ce8965'),ink,1.3);
      if (w>30) {
        rect(x+6,y-3,w*.32,2.9,'#8291a1',ink,.7);
        rect(x+6,y-3,w*.32,1.3,ivory);
      }
      for (let r=0; r<rows; r++) {
        const v = y+2+r*dy;
        line(`M${far+1} ${v+dy*.63}l4 -2.5`,'#28334d',Math.max(1.5,dy*.63));
        line(`M${far+1} ${v+dy*.23}l4 -2.5`,'#739dac',.85);
        rect(x+1,v-.45,w-2,dy*.44,shadow);
        for (let c=0; c<cols; c++) {
          const u = x+2+c*dx, n = (r*13+c*5+x)%17;
          const lit = n<3;
          rect(u,v,dx-1.35,dy*.75,lit?'#cd7147':night);
          rect(u+.4,v+1,dx-2.1,dy*.38,lit?gold:n<7?'#69d8ce':'#728ca8');
          if (dx>5) rect(u+.45,v+1,1,dy*.47,lit?ivory:'#aeebf7');
          if (dx>8) rect(u+dx*.48,v,.9,dy*.7,face);
        }
        line(`M${x+.4} ${v+dy*.85}h${w-.8}`,'#ffeab4',.8);
        if (street==='estate' && r%3===1) {
          const a = x+4+r%5*dx;
          line(`M${a} ${v+dy*.7}h${dx}`, ink, 1.2);
          rect(a+1,v+dy*.74,dx*.45,3,rose);
          rect(a+4,v+dy*.74,dx*.35,4,ivory);
        }
      }
      line(`M${x} ${y}h${w}l7 -4`, ivory,1.45);
      line(`M${x+1} ${y+1}v${h-2}`,'#fffce0af',1);
    }

    function tree(x, y, s = 1) {
      if (g.ctx.worldGardens) return spray(x, y, Math.min(.92, s * .74), x%3 ? rose : gold);
      oval(x+2*s,y,8*s,2*s,shadow);
      for (const [c,w] of [[ink,4.5],['#945045',2.7]]) {
        line(`M${x-3*s} ${y}q${5*s} ${-6*s} ${s} ${-22*s}m${2*s} ${14*s}l${-6*s} ${-8*s}m${6*s} ${7*s}l${7*s} ${-10*s}`,c,s*w);
      }
      line(`M${x-2*s} ${y-1}q${2*s} ${-7*s} ${-s} ${-16*s}`,'#f8be65',s);
      spray(x-6*s, y-14*s, s);
      spray(x+7*s, y-17*s, .94*s);
      spray(x, y-25*s, .88*s);
      spray(x-4*s,y-19*s,.62*s,x%3===0?rose:null);
    }
    function arch(x, y, w, h, colour = teal, edge = cream) {
      shape(`M${x} ${y}v-${h-w/2}a${w/2} ${w/2} 0 0 1 ${w} 0V${y}Z`, gradient(y-h,y,night,colour),edge,2);
      line(`M${x+2} ${y-2}V${y-h+w/2}a${w/2-2} ${w/2-2} 0 0 1 ${w-4} 0`, '#6bcee2',1.2);
      line(`M${x+w/2} ${y-h+2}V${y}M${x+.5} ${y-h+w/2+1}h${w-1}`, edge, 1);
      rect(x+w/2-1,y-h-2,2,4,edge);
      rect(x+2,y-6,1.8,4,gold);
    }
    function awning(x, y, w, colour) {
      rect(x,y+6,w,8,shadow);
      shape(`M${x} ${y}h${w}l4 9h-${w+8}Z`, gradient(y,y+11,colour,'#943d43'));
      for (let i=3; i<w; i+=8) {
        line(`M${x+i} ${y+1}l${5*i/w-2.5} 7`,cream,3.8);
        oval(x+i+5*i/w-2.5,y+9,2.7,1.7,cream,ink,.75);
      }
      line(`M${x} ${y+1}h${w}`,'#fff9d899',1);
    }
    function person(x,y,coat=tile,s=1) { passerby(g,x,y,coat,s,s>.9); }
    function railing(x,y,w,posts=7) {
      for (let i=0;i<=posts;i++) {
        const u=x+i*w/posts;
        rect(u-1,y-5,2,5,night);
        rect(u-1,y-5,.9,4,ivory);
      }
      line(`M${x-1} ${y-5}h${w+2}`, ink,2.1);
      line(`M${x-1} ${y-5.4}h${w+2}`, cream,.95);
    }
    function steps(x,y,w,num=3) {
      for (let i=0;i<num;i++) {
        rect(x-1.8*i,y+i*2.25,w+3.6*i,2.6,'#976058',ink,.7);
        rect(x-1.8*i,y+i*2.25,w+3.6*i,1.4,cream);
      }
    }
    // Red silk lanterns and brass tassels in market halls and temples.
    function lantern(x,y,s=1) {
      line(`M${x} ${y-6*s}v${14*s}`,umber,s*2);
      oval(x,y,4.3*s,4.8*s,gradient(y-4*s,y+5*s,'#ff7648','#bb1848'),ink,.9*s);
      line(`M${x-s} ${y-3*s}q${-2*s} ${3*s} 0 ${6*s}`,'#ffbd53',s);
      for (const d of [-1,1]) rect(x-2*s,y+d*4.6*s-.6*s,s*4,1.5*s,gold);
      rect(x-.65*s,y+s*5,s*1.3,s*3.7,gold);
    }
    function roofTiles(x,y,w,h,bays=12) {
      for (let i=0;i<=bays;i++) {
        const u = x+w*i/bays;
        const delta = (i/bays-.5)*h*1.4;
        line(`M${u} ${y}l${delta} ${h}`,'#853141',1.4);
        line(`M${u-.95} ${y}l${delta} ${h}`,'#ffbc65',.95);
      }
      line(`M${x-h*.72} ${y+h}h${w+h*1.44}`,umber,2.9);
      line(`M${x-h*.72} ${y+h-1}h${w+h*1.44}`,gold,1.2);
    }
    paint({ ...g, glass, block, tree, arch, awning, person, steps, railing, lantern, roofTiles });

    if (shore) {
      for (let i=0; i<15; i++) {
        const x=12+(i*11)%95, y=78+(i*3)%6;
        line(`M${x} ${y}l${3+i%7} ${i%2-.5}`,[light,'#abffeb',water,'#ffbc59'][i%4],.9);
      }
    } else {
      const size = park ? .92 : urban ? .48 : .7;
      spray(12, 78, size, gold);
      spray(110, 79, size+.09, rose);
      if (!urban) {
        spray(5,81,.34,rose);
        spray(101,82,.48,gold);
      }
    }
  }) };
}

export const places = {
  bras_basah: place('Bras Basah reflecting pool', 'campus', ({ shape, line, rect, glass, block, tree, person, railing }) => {
    // Campus arcades framed in a shallow glass roof pool.
    tree(54,35,.84);
    block(74,16,20,34,'#9db5c4',5,3);
    block(25, 23, 62, 35, '#e4ae80', 3, 6);
    tree(103, 58, 1.28);
    tree(18, 52, .8);
    shape('M24 43L115 53L96 80L6 66Z', glass(43, 39), cream, 4);
    for (let x = 27; x < 110; x += 14) line(`M${x} ${41+x*.11}l-18 23`, teal);
    line('M17 52L106 64M13 59L102 71', teal);
    line('M43 51l21 4M38 57l11 2M69 68l18 3', ivory, 2.1);
    shape('M6 66L96 80L115 53L118 55L98 84L6 70Z', '#295378',ink,1.2);
    line('M8 67L96 81L115 54',mint,1.6);
    shape('M42 47L55 48L76 75L63 73ZM78 51L83 52L96 69L93 73Z','#d3feff66',null);
    line('M19 62l10 1m21 -7l21 2m9 5l10 1m-30 6l9 1',mint,.85);
    for (const x of [35,49,66,77]) rect(x,32,3,10,cream,ink,.7);
    railing(30,45,41,6);
    person(56,41,'#e05653',.67);
    person(65,42,gold,.7);
  }),
  esplanade: place('Esplanade theatres', 'water', ({ ctx, gradient, shape, line, rect, block, person }) => {
    // Two unequal vaulted auditoria. Each aluminium sunshade has a warm
    // upper face, a folded blue return and a triangular shadow on glass panels.
    block(45,31,27,31,'#ffc672',4,3);
    rect(10,55,103,18,night,ink);
    for (let x=17;x<109;x+=6) rect(x,58,4,14,x%4===1?gold:mint);
    for (const [x,y,s] of [[83,61,.94],[42,68,1.08]]) {
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(s,s);
      shape('M-32 -1C-40 -59 28 -71 32 -13L30 -1Q0 8 -32 -1Z',gradient(-50,0,'#bae6cf','#17355a'),ink,1.8);
      for (let j=0;j<6;j++) {
        const n = [1,2,3,3,3,3][j];
        for (let i=-n;i<=n;i++) {
          const u=i*(j===2?7.4:8.25)+(j%2?1.3:-1.3), v=-43+j*7.45+i*i*(.91-j*.12);
          const lean=i*1.3+1;
          shape(`M${u-4.6} ${v+1}l5 4 4 -4 -5 -3Z`,'#194362',null);
          shape(`M${u-4.8} ${v}l${4+lean} -7.8 ${5.6-lean} 8.6 -5 1.7Z`,i<0?cream:'#8eaebe',night,1);
          shape(`M${u-4} ${v-.1}l${3.4+lean} -6.7 ${-.5-lean} 8.6Z`, i>1?'#f5ce91':ivory,null);
        }
      }
      line('M-30 -1Q-3 5 29 -1',ivory,1.4);
      ctx.restore();
    }
    shape('M6 69L69 71L111 64L116 68L74 77L10 75Z','#a76a52',ink,1);
    line('M7 70L69 72L111 65',cream,1.7);
    for (let x=12;x<105;x+=7) rect(x,74-Math.max(0,x-64)*.15,2.5,2.4,gold);
    for (const [x,h] of [[23,6],[34,4],[48,7],[75,6],[97,4]]) line(`M${x} 77v${h}`, '#ffb344aa',2.5);
    person(78,72,rose,.68);
    person(84,71,blue,.63);
  }),
  promenade: place('Singapore Flyer', 'water', ({ shape, line, rect, oval, block, tree, railing }) => {
    block(5,49,20,24,'#57bebd',3,3);
    block(85,34,20,37,'#63b5db',5,3);
    block(99,46,13,27,cream,4,2);
    // Far rim offset from the near rim, 28 suspended glass capsules.
    oval(63,37,29,31,null,'#654563',3);
    line('M47 72L63 36L81 72', '#3f6c80',3);
    for (let i=0;i<28;i++) {
      const a=i*Math.PI/14, u=58+29*Math.cos(a), v=37+31*Math.sin(a);
      line(`M58 37L${u} ${v}h6`,'#42708e',.8);
      line(`M${u} ${v}l${5-6*Math.sin(a)} ${6*Math.cos(a)}`,ink,1.2);
    }
    oval(58,37,29,31,null,ink,3.8);
    oval(58,37,29,31,null,ivory,1.9);
    for (let i=0;i<28;i++) {
      const a=i*Math.PI/14, u=58+30*Math.cos(a), v=37+32*Math.sin(a);
      const tint = i%3===0?'#ed5461':'#57bfc9';
      oval(u,v,3.45,2.45,ink,ink,1);
      rect(u-2.6,v-1.85,5.2,2.5,tint);
      rect(u-2.3,v-1.65,2.9,1.1,ivory);
    }
    shape('M32 74L43 64H79L92 74Z', teal,ink);
    for (let x=41;x<84;x+=5) rect(x,69,3,5,gold);
    line('M38 74L58 37L80 74',night,5.6);
    line('M38 74L58 37L80 74',cream,3);
    oval(58,37,5,5,rose,ink,1.6);
    oval(57,36,2.7,2.7,gold,cream,1);
    railing(16,76,84,13);
    shape('M16 74l29 1 -5 6H21Z',tile);
    rect(23,70,15,5,ivory,teal,1);
    line('M25 72h11',night,1.5);
    tree(98,73,.71);
  }),
  nicoll_highway: place('Golden Mile Complex', 'towers', ({ shape, line, rect, spray, tree, person }) => {
    tree(16,66,1.16);
    rect(44,5,18,6,'#8b655c',ink);
    rect(46,4,16,2,cream);
    shape('M7 72V45L31 8H96L117 63V74Z', '#b2683f');
    for (let i = 0; i < 8; i++) {
      const x = 27-i*2.6, y = 9+i*8;
      rect(x,y,66+i*4,9,i===6 ? tile : gold,ink);
      rect(x+3,y+2,60+i*4,4,teal);
      for (let j = 6; j < 62+i*4; j += 10) line(`M${x+j} ${y}v6`, cream, 1.5);
      line(`M${x} ${y+6}h${66+i*4}`, cream, 2);
    }
    for (const x of [28,52,92]) spray(x,60,.43);
    for (let i=0;i<7;i++) {
      const x=93+i*1.4, y=9+8*i;
      shape(`M${x} ${y}l${4+i*1.5} 4v5l-${4+i*1.5} -2Z`, '#9e5440', umber, .95);
      line(`M${x} ${y}l${4+i*1.5} 4`,gold,1.2);
      for(let j=0;j<2;j++) {
        const u=29+(i*23+j*14)%55;
        rect(u,y+3,4,2,i%2?rose:'#90d4e1');
        if (j===1) spray(u,y+7,.31);
      }
    }
    rect(18,66,82,8,night,umber);
    for (let x=22;x<96;x+=7) rect(x,67,4,6,x%3===0?gold:blue);
    shape('M23 65H84L96 68H14Z',tile,cream,1.2);
    person(60,77,tile);
    person(66,76,teal,.8);
  }),
  stadium: place('National Stadium', 'sport', ({ gradient, shape, line, oval, person, steps }) => {
    // The movable roof parts around a stadium bowl cut into the dome.
    oval(62,64,55,15,'#27455d',ink,1.9);
    oval(62,60,57,15,'#c22340',ink,1.5);
    for (let x=14;x<115;x+=6) {
      const h=16-Math.abs(x-63)*.19;
      line(`M${x} 60l-3 ${h}`, ink,3.7);
      line(`M${x-1} 60l-3 ${h}`,cream,1.65);
    }
    shape('M5 59C7 3 101 -16 119 51Q69 86 5 59Z',gradient(15,69,'#fffced','#6386a0'),ink,2);
    shape('M82 20Q100 34 89 64L117 51Q110 27 82 20Z','#4f719692',null);
    for(let i=0;i<15;i++) {
      const x=9+i*7.6, v=68-(x-51)*(x-51)*.00365;
      line(`M${31+i*3.9} 28Q${x} 38 ${x} ${v}`,'#465877',1.05);
      line(`M${30+i*3.9} 27Q${x-1} 38 ${x-1} ${v-1}`,ivory,.75);
    }
    for (let i=0;i<4;i++) line(`M${10+i*4} ${55-i*6}q40 17 ${103-i*9} -5`,'#537595',1.05);
    oval(58,27,29,10,'#cc344b',ink,2,-.14);
    oval(58,27,25,7,night,gold,.9,-.14);
    oval(60,30,17,3.8,'#9dc754','#86b288',.9,-.14);
    line('M30 31Q55 47 87 24',ivory,3.2);
    line('M6 57Q60 83 118 49M18 44Q69 63 108 39',cream,2.1);
    line('M23 71Q59 83 101 67',gold,2);
    steps(45,73,27,3);
    for (const x of [22,30,76,83,96]) person(x,76+x%4,x%2?tile:teal,.65);
  }),
  mountbatten: place('Mountbatten Road bungalows', 'heritage', ({ shape, line, rect, spray, tree, arch, steps, railing, roofTiles }) => {
    tree(20,69,1.4);
    tree(100,64,1.27);
    rect(24,39,76,36,cream,ink);
    shape('M13 40L35 19H88L110 40Z',tile);
    roofTiles(35,20,53,19);
    rect(32,40,58,5,shadow);
    shape('M39 39L62 12L86 39Z',cream,ink,2);
    line('M35 40L62 10L89 40M62 17V39M51 27L62 38L73 27',ink,3);
    for (const x of [28,47,66,85]) arch(x,71,11,24,teal, '#a27855');
    line('M20 44H104M20 72H104',ink,2.4);
    shape('M95 43L106 39V69L95 74Z','#b68362',ink,1.2);
    line('M100 49v13M103 47v14',teal,2);
    rect(40,39,43,4,'#cd955e',umber,.9);
    steps(47,72,28);
    railing(21,71,22,4);
    railing(79,71,21,4);
    for (const x of [28,46,82]) spray(x,69,.43,rose);
  }),
  dakota: place('Old Airport Road Food Centre', 'market', ({ shape, line, rect, oval, tree, awning, person, lantern, roofTiles }) => {
    tree(102,58,1.15);
    rect(10,39,99,34,cream,ink);
    shape('M6 37L23 23H94L114 37Z',tile);
    roofTiles(23,24,70,13);
    rect(43,18,38,6,'#5c4854',ink);
    line('M41 17H82M46 21H78',cream,1.75);
    for (let x=15; x<100; x+=18) {
      rect(x,42,15,28,teal,ink);
      rect(x,42,15,7,x%4===1 ? rose : gold);
      oval(x+7,46,4,2,ivory);
    }
    awning(16,51,88,'#ee6245');
    for (const x of [23,41,59,77,95]) {
      rect(x-5,62,10,7,'#996143',ink,.8);
      rect(x-6,62,13,1.8,cream);
      oval(x+1,62,3,1.4,gold);
    }
    for(const x of [35,77]) lantern(x,56,.85);
    person(45,76,rose,.9);
    person(78,73,'#91c94d');
    for (const x of [31,63,89]) {
      line(`M${x} 71v8`, ink, 3);
      oval(x,72,9,3,'#f69251',ink);
    }
    for (const x of [31,63,89]) {
      oval(x,70,3.5,2,ivory,ink,.75);
      oval(x,69.5,2.2,.75,tile);
      for(const side of [-1,1]) oval(x+side*8,77,3.3,1.7,rose,ink,.9);
    }
  }),
  macpherson: place('Circuit Road flats', 'estate', ({ shape, line, rect, spray, block, tree, person }) => {
    rect(30,7,15,9,'#d4715d',ink);
    line('M44 7V3M40 4H48',night,1.2);
    block(12,13,61,60,'#ffc78c',8,7);
    block(75,28,30,45,cream,6,3);
    for (let y=19; y<68; y+=7) {
      line(`M12 ${y}h59`, cream, 2.6);
      if (y%2) spray(39,y,.4,rose);
    }
    rect(24,9,11,65,'#ec6e52',ink);
    for (let y=14; y<70; y+=7) rect(26,y,7,3,teal);
    line('M85 30V70M94 30V70',gold,3);
    rect(15,67,54,7,night,ink);
    for (let x=19;x<=65;x+=9) rect(x,67,3,7,cream);
    shape('M22 66L30 61H59L66 66Z',tile);
    line('M35 18V63M37 26H71M37 54H71','#fff4bdd1',1.2);
    for(const x of [44,52,60]) {
      rect(x,29,6,7,x===44?rose:x===60?'#337499':cream,umber,.7);
      rect(x,29,6,2,'#ffe4b2a1');
    }
    tree(88,76,.87);
    person(45,77,teal);
  }),
  tai_seng: place('18 Tai Seng', 'works', ({ shape, line, rect, glass, block, person, steps }) => {
    block(30,12,68,56,'#a0bcc8',9,8);
    shape('M13 32L74 44V76L13 65Z',glass(32,38));
    for (let x=17; x<73; x+=6) line(`M${x} ${30+x*.2}v31`, ivory,1.7);
    shape('M73 44L109 30V64L73 76Z',teal);
    line('M74 55L108 42M74 62L108 49',blue,2);
    rect(80,51,19,22,tile,ink);
    line('M84 58v10M89 58h6v10h-6ZM89 63h6',cream,1.8);
    shape('M24 36L38 39L53 69L40 67ZM53 42L58 43L71 70L66 69Z','#a8ffff6f',null);
    line('M14 50L74 61M14 56L74 68',night,1.4);
    line('M14 34L73 45L106 32',mint,1.6);
    for(const x of [21,29,37,45,53,61]) rect(x,55+x*.17,3.7,6,gold);
    shape('M16 53L30 52L65 59L57 62Z',cream,ink,1);
    steps(77,73,21);
    person(56,77,tile,.93);
  }),
  bartley: place('Maris Stella High School', 'campus', ({ shape, line, rect, block, tree, awning, person, steps, railing }) => {
    block(14,32,89,41,'#d8dee1',4,10);
    shape('M8 32L24 20H98L114 32Z',teal);
    for(let i=0;i<10;i++) line(`M${24+i*8} 21l${(i-4)*2.7} 10`,'#62c6b1',1.25);
    line('M10 32H113',gold,2.3);
    rect(41,14,28,60,cream,ink);
    shape('M35 30L55 8L75 30Z',teal);
    shape('M55 15l2 5 6 1 -5 3 1 5 -4 -3 -4 3 1 -5 -5 -3 6 -1Z',gold,ivory);
    line('M50 37v32M60 37v32',teal,4);
    tree(101,74,.9);
    shape('M69 31L75 29V69L69 73Z','#ad7459',ink);
    line('M42 33H68M42 36H68',gold,2);
    rect(45,62,20,12,teal,ink);
    awning(44,57,22,'#337b7d');
    steps(44,73,22);
    railing(16,75,23,4);
    person(77,77,blue,.87);
    person(83,76,ivory,.81);
  }),
  lorong_chuan: place('New Tech Park', 'mall', ({ shape, line, rect, spray, glass, person, steps, railing }) => {
    rect(13,32,96,40,glass(32,40),ink);
    shape('M3 32L20 14H103L119 32Z','#efca87');
    for (let x=12; x<116; x+=7) line(`M${x} 31L${10+x*.82} 16`,ink,1.8);
    for (let x=17; x<110; x+=12) line(`M${x} 31v42`,ivory,2.8);
    for (let i=0; i<3; i++) {
      rect(13+i*16,51+i*8,36,8,'#d78154',ink);
      spray(28+i*16,50+i*8,.85);
    }
    line('M13 47H109',cream,2);
    for(const y of [20,25,29]) line(`M${36-y} ${y}h${52+2*y}`,'#fff2be',1.2);
    shape('M67 35H79L92 69H80Z','#b5fdf64e',null);
    rect(81,53,19,18,night,cream,1.5);
    rect(84,56,6,12,gold);
    rect(91,56,6,12,blue);
    line('M77 51H104',gold,3);
    for(const x of [17,34,51]) railing(x,54+(x-17)*.47,25,4);
    person(75,76,tile);
    steps(82,73,17);
  }),
  marymount: place('Shunfu Mart', 'market', ({ shape, line, rect, oval, block, person, lantern }) => {
    block(59,12,30,45,'#f4c59a',6,4);
    rect(10,32,99,43,teal,ink);
    for (let x=11; x<107; x+=8) line(`M${x} 34l7 18m-7 0 7 -18`, gold,2);
    line('M9 32H110M9 53H110',gold,4);
    for (const x of [20,42,66,88]) {
      rect(x,59,18,15,'#402e47',cream);
      oval(x+8,60,5,4,rose,ink);
      line(`M${x+5} 60h6`, cream,2);
    }
    shape('M11 30L22 23H95L109 30Z',tile);
    line('M16 29H104',cream,1);
    for (const x of [29,51,75,97]) {
      lantern(x,59,.9);
      rect(x-6,68,12,5,'#cb6d40',ink,.9);
      for (const u of [-4,0,4]) oval(x+u,67,2.1,1.7,u?gold:cream,umber,.6);
    }
    person(40,77,blue);
    person(85,77,gold,.9);
    oval(63,77,10,3,tile,ink);
    oval(62,75,4,2,cream,ink,.9);
  }),
  caldecott: place('Caldecott Hill studios', 'civic', ({ shape, line, rect, oval, block, tree, person, railing }) => {
    tree(23,59,1.2);
    shape('M72 64L83 5L93 64Z','#cce3e1');
    for (let i=1; i<=5; i++) line(`M${83-i*1.8} ${7+i*10}h${i*3.4}l-${3*i} -8`,tile,2);
    for (const s of [-1,1]) for (const r of [10,16]) line(`M${83+s*r} 6q${10*s} 9 0 18`,teal,2);
    oval(83,15,3,3,rose,ink);
    block(12,43,58,30,'#e7b586',3,7);
    block(72,54,30,20,ivory,2,4);
    line('M80 38L92 62M86 35L77 53M83 15L57 42M84 16L106 56',umber,1.1);
    line('M83 4V11',gold,1.4);
    rect(18,40,31,6,teal,ink,1.1);
    for (let i=22;i<48;i+=5) rect(i,42,3,2,cream);
    // A receiving dish and a suspended feed arm.
    shape('M36 28Q48 46 62 39Q60 54 47 47Q37 43 36 28Z', '#d6e4db',ink,1.5);
    line('M39 31L54 30L59 39M47 46L43 52',ink,1.8);
    oval(54,30,2.4,2.7,rose,ink);
    person(65,77,gold,.86);
    railing(23,75,33,5);
  }),
  bukit_brown: place('Bukit Brown Cemetery', 'park', ({ ctx, shape, line, rect, oval, spray, tree, arch, steps }) => {
    // Stone guardians sheltering in the forest. Let the steps turn out of sight.
    if (ctx.worldGardens) {
      for (const [x,y] of [[28,61],[43,55],[56,51],[75,54],[88,57]]) spray(x,y,.81,gold);
    } else {
      for (const [x,y] of [[28,39],[43,31],[56,23],[75,25],[88,37]]) spray(x,y,1.43);
      line('M53 15L49 27L37 33M64 11L77 26L94 27','#834a39',3);
      line('M53 15L50 28M77 26L95 27','#ffa951',.93);
    }
    shape('M10 70Q56 39 112 64L93 76H21Z','#497440',null);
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
    line('M31 61Q46 65 51 36L58 31H71L78 37Q78 57 89 59','#ffe5a8',1.5);
    line('M35 65Q47 67 47 53M76 49Q81 66 92 63',teal,1.8);
    for (const x of [25,98]) {
      for(const s of [-1,1]) {
        oval(x+s*5.5,42,3.6,3.4,'#78958b',ink,.9);
        oval(x+s*3,54,3.5,3,'#eee7c6',ink,.85);
        line(`M${x+s*2} 57l${s*2} 7`,ivory,2);
      }
      oval(x,51,2.8,2,'#64615c',ink,.85);
      shape(`M${x-7} 60l7 3 7 -3 -2 5h-10Z`, '#69827a',ink,.7);
      rect(x-9,66,18,4,'#bbb18e',ink,.97);
    }
    steps(42,67,41,4);
    for(const x of [34,84]) spray(x,75,.59,rose);
    for (const x of [7,44,78,114]) line(`M${x} 24q2 9 -1 14`, '#548836',1.2);
  }),
  botanic_gardens: place('Eco-Lake', 'water', ({ ctx, gradient, shape, line, oval, spray, tree }) => {
    // The far shore of Eco-Lake, palms leaning out over the water.
    shape('M9 47Q23 25 46 34Q89 20 112 39V57H11Z','#428c62',teal,1.4);
    tree(22,55,1.28);
    tree(95,52,1.19);
    tree(106,54,.77);
    for(const [x,y] of [[34,21],[55,15]]) {
      if (ctx.worldGardens) {
        spray(x, 41, .72, rose);
        continue;
      }
      line(`M${x+4} 51Q${x-5} 27 ${x} ${y}`,umber,3);
      line(`M${x+3} 48Q${x-6} 28 ${x-1} ${y}`,gold,1.1);
      for (let i=-2;i<=2;i++) {
        const h=i*i*1.8;
        shape(`M${x} ${y}q${i*6} -13 ${i*10||4} ${h+3}q${-i*5} -9 ${-i*10||-4} ${-h-3}Z`,
           i%2?'#5caa43':'#b1d341','#225e4d',.9);
      }
    }
    oval(61,63,56,17,gradient(49,81,'#126987','#72dfca'),teal);
    for (const x of [16,34,49,89,106]) {
      spray(x,49,.81,x%2?gold:rose);
      line(`M${x-6} 51h11m-7 3h5`,mint,1);
    }
    line('M13 65h23M25 59h15M76 72h28M89 61h11',light,1.3);
    oval(60,67,24,5,'#134f78a0');
    shape('M31 54Q46 59 54 56Q67 54 72 60C81 49 53 38 67 24Q76 15 85 28Q69 25 73 35C98 62 72 77 46 65Z',
      gradient(22,68,'#50455b','#142238'),ink,1.8);
    shape('M83 23L96 30L83 30Z','#ef594c',ink,1);
    line('M91 28l-2 1',ivory,1.2);
    oval(79,24,1.8,1.7,rose,ink,.5);
    oval(79,23.4,.8,.65,ivory);
    shape('M65 61Q60 52 49 51L53 55L39 49L43 56L35 54Q45 65 65 61Z','#464b6f',ink,1);
    line('M39 55l10 5 -4 -6 10 5 -2 -5 10 5M67 30Q63 36 73 45','#8283a4',1.1);
    line('M36 65Q57 73 84 65M74 69l14 -1M29 71h16',ivory,1.6);
    for (const [x,y] of [[19,71],[96,75],[106,70],[33,77]]) {
      oval(x,y,8,2.5,'#6aad57','#226965',1);
      shape(`M${x} ${y}l-5 -5 4 1 2 -4 1 5 5 -3 -5 6Z`,rose,cream,.8);
      oval(x,y-2,1.6,1.2,gold);
    }
  }),
  farrer_road: place('Empress Road Market', 'market', ({ shape, line, rect, oval, spray, tree, awning, person, lantern, roofTiles }) => {
    tree(100,60,1.24);
    rect(17,35,86,37,teal,ink);
    shape('M9 36L35 16H83L113 36Z',tile);
    roofTiles(35,17,48,19);
    shape('M34 37L56 19L78 37Z',cream);
    oval(56,30,4,4,teal,ink);
    for (let x=25;x<100;x+=9) {
      rect(x,51,6,10,night);
      oval(x+3,53,2,1.3,gold);
    }
    awning(20,40,77,'#63b48a');
    for (const x of [23,44,65,86]) {
      rect(x,61,15,13,'#d17842',ink);
      spray(x+7,59,.69,x%2 ? rose : gold);
    }
    for (const x of [23,44,65,86]) {
      line(`M${x} 64h14m-14 5h14`,cream,1.2);
      rect(x+4,59,6,4,light,ink,.75);
    }
    person(41,78,'#ff7e5c');
    person(83,78,'#8ed7c4',1.1);
    line('M51 30h10M56 26v6',cream,.9);
    lantern(21,45);
    lantern(96,45);
  }),
  holland_village: place('Holland Village windmill', 'shops', ({ ctx, shape, line, rect, oval, block, tree, arch, awning, person, railing }) => {
    block(53,28,51,45,'#ffc668',3,5);
    awning(56,49,48,rose);
    shape('M20 76L30 30H49L58 76Z',cream);
    shape('M23 33L39 14L56 33Z',tile);
    shape('M41 35L49 34L57 75H48Z','#c89275',null);
    shape('M26 33L40 16L44 33Z','#fc8955',null);
    line('M28 46h23M27 53h25M24 60h27', '#ce9474',1.3);
    line('M29 50h4m4 -7h6m-9 12h3M47 65h5',umber,1.1);
    arch(32,75,13,16,tile,umber);
    rect(36,41,7,11,teal,cream,1.3);
    line('M39 41v11M36 46h7',cream,.9);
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
    for(const x of [64,78,92]) {
      rect(x,59,10,14,teal,ink,.8);
      rect(x+1,60,7,4,gold);
    }
    oval(85,75,10,2.4,'#9a5646',ink,.95);
    rect(84,72,2,7,ink);
    oval(85,72,9,2.2,cream,ink);
    line('M82 68v3m6 -3v3',tile,2.7);
    person(72,76,rose);
    railing(16,76,13,2);
    tree(109,69,.84);
  }),
  one_north: place('Fusionopolis', 'towers', ({ shape, line, rect, oval, spray, glass, block, person }) => {
    block(11,24,28,49,blue,7,4);
    block(42,9,25,64,'#80b5e7',9,4);
    block(81,18,22,55,'#9ce0df',8,3);
    for (const y of [31,46]) {
      rect(34,y,55,6,cream,ink);
      line(`M37 ${y+3}h48`,teal,2);
    }
    oval(53,55,20,12,glass(40,26),ink,2,-.27);
    line('M36 57Q47 45 61 47',ivory,2.5);
    line('M17 24v45M30 24v45M82 22V69M95 21V68', '#a6f1ee',1.15);
    line('M47 14V38M59 14V35',cream,1.1);
    shape('M36 54Q56 46 69 46L72 50Q52 54 36 62Z', '#faffff65',null);
    line('M36 61Q58 65 70 48M48 45Q60 50 59 64',teal,1);
    line('M56 43Q71 44 68 52','#f3fecf',1.5);
    rect(33,69,49,5,night,cream,.8);
    for(let x=39;x<80;x+=6) rect(x,70,2.8,3,gold);
    spray(31,70,.58);
    spray(81,68,.73);
    person(58,77,rose,.86);
  }),
  kent_ridge: place('NUH Medical Centre', 'campus', ({ shape, line, rect, oval, block, person }) => {
    block(11,23,46,50,'#e2dbcb',7,6);
    block(58,10,39,63,'#94ccdd',8,5);
    for (let y=17; y<67; y+=8) line(`M56 ${y}h44`,ivory,2);
    rect(40,38,34,36,cream,ink);
    shape('M50 40H58V46H65V53H58V60H50V53H44V46H50Z',teal);
    shape('M27 68L41 61H82L93 68Z',gold);
    rect(39,68,35,8,night,ink,1.1);
    for(let x=42;x<74;x+=6) rect(x,70,4,6,x%3 ? blue : ivory);
    shape('M67 64L84 64L89 67L72 67Z','#c27730',null);
    line('M32 65H84',ivory,.85);
    // Ambulance at the covered drop-off.
    shape('M71 77V65H91L99 73V77Z',ivory,ink,1.23);
    shape('M89 67H92L96 71H89Z',teal,ink,.8);
    rect(85,63,5,2,rose,ink,.6);
    line('M71 74h27M77 69h6m-3 -3v6',tile,1.9);
    for(const x of [76,94]) oval(x,77,2.3,2.3,night,ink);
    person(34,77,teal);
  }),
  haw_par_villa: place('Haw Par Villa entrance', 'heritage', ({ gradient, shape, line, rect, oval, spray, tree, arch, steps, lantern }) => {
    tree(100,56,1.16);
    tree(22,53,1.12);
    tree(63,71,1.2);
    // Tiled swallowtail ridges stacked in front of the hillside.
    for (const x of [16,40,76,100]) {
      rect(x,32,8,43,gradient(29,73,'#e45d32','#942431'),ink);
      rect(x+1,38,1.8,30,'#ff9450');
      rect(x-2,64,12,10,teal,ink);
      line(`M${x-1} 64h10m-10 7h10`,gold,1.8);
    }
    for (const x of [18,84]) arch(x+6,72,16,29,'#769e7c',gold);
    shape('M48 73V50Q61 30 76 50V73H71Q59 67 54 73Z','#94b254',tile,2);
    shape('M48 73L59 55L65 54L76 73Z','#f0ba68',null);
    for (let i=0;i<5;i++) spray(55+i*4,54-i%3,.31);
    steps(46,72,32);
    for (const [x,y,w] of [[8,34,108],[24,20,76]]) {
      const next=x+w;
      shape(`M${x} ${y-6}q13 10 25 -3H${next-25}q11 13 25 3l-8 14H${x+8}Z`,
        gradient(y-9,y+8,'#4acf99','#155461'),ink,1.35);
      for (let u=x+9;u<next-6;u+=4) {
        const inside=Math.min(u-x,next-u);
        const top=y-(inside>24?8:0);
        line(`M${u} ${top}l${(u-62)/18} ${y+6-top}`, '#91e5b0',1.15);
        oval(u,y+8,1.4,1.6,gold,umber,.6);
      }
      line(`M${x} ${y-6}q13 10 25 -3H${next-25}q11 13 25 3M${x+7} ${y+6}H${next-7}`,gold,2);
      for (const u of [x,next]) {
        oval(u,y-7,2.7,2.7,rose,ink,.75);
        oval(u-.5,y-7.7,1.2,1.2,cream);
      }
    }
    line('M40 10Q37 1 49 9L57 7M84 10Q87 1 75 9L67 7',tile,3);
    oval(62,7,4,4,gold,ink);
    rect(41,25,42,14,tile,ink);
    rect(43,27,38,10,'#165154',gold,1.3);
    for (const x of [51,62,73]) {
      rect(x-3,29,6,6,teal,gold,.85);
      line(`M${x} 30v4m-2 -2h4`,gold,.85);
    }
    for(const x of [21,44,80,103]) lantern(x,48,.89);
    for(const x of [27,97]) {
      rect(x-6,69,12,5,teal,ink);
      oval(x,66,5,4,gold,umber,1);
      oval(x,60,5.5,5,'#ffb14a',ink,1);
      line(`M${x-4} 57l2 2 2 -3 2 3 2 -2`,ink,1.25);
      oval(x,62,2.6,1.9,cream);
      oval(x,61,1,1,ink);
    }
  }),
  pasir_panjang: place('Pasir Panjang Terminal', 'port', ({ shape, line, rect, oval, block }) => {
    block(21,44,24,14,'#a6cadb',2,3);
    block(63,38,21,22,cream,3,3);
    rect(7,59,104,5,'#697285',ink);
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
    for (const x of [9,52]) {
      for(let u=x;u<x+48;u+=8) line(`M${u} 21l4 4 4 -4`,'#173f4b',.96);
      line(`M${x} 25h56M${x+12} 7v13M${x+4} 45h14`,'#35a085',1.4);
      rect(x+24,23,9,6,cream,ink,.9);
      rect(x+27,24,5,3,teal);
    }
    rect(90,45,12,14,light,ink);
    rect(86,41,20,7,'#b2ebef',night);
    line('M88 44h16M96 41V31M93 34h8',ink,1.3);
    for(let x=31;x<99;x+=6) oval(x,65,1.5,1.7,cream,ink,.65);
    line('M39 76h57L118 66M16 73l25 4',ivory,1.6);
  }),
  labrador_park: place('Dragon’s Teeth Gate replica', 'water', ({ gradient, shape, line, rect, spray, tree }) => {
    // Cross-bedding and fracture planes cut across the weathered flank.
    shape('M5 64Q43 51 80 58T119 71L114 76H6Z',gradient(59,76,'#87e3dc',water),water);
    shape('M95 49L119 48L114 53H99Z',tile);
    rect(103,43,11,5,cream,night,.8);
    line('M110 44V37M114 47h-8',night,1.1);
    line('M96 57h19M104 60h10',mint,1.1);
    tree(23,60,1.13);
    tree(88,53,.87);
    shape('M14 75L25 61L39 58L47 33L53 29L67 6L81 15L75 32L90 59L104 66L110 77Z',gradient(8,77,'#d3a26a','#855740'));
    shape('M66 10L78 16L71 30L86 60L70 66L55 45Z','#654756',null);
    line('M40 61L56 31L62 31M54 69L69 59L61 43M69 34L64 22','#f2b67c',2);
    spray(20,70,.85);
    line('M11 76l14 3M38 76l24 1M89 80h19',ivory,2);
    shape('M22 73L41 62L47 50L54 56L68 57L52 69Z','#ad5b3e',umber,.97);
    shape('M40 58L48 33L53 32L56 38L48 55Z','#ffe19a',null);
    shape('M54 29L67 7L77 15L66 13L59 31Z','#f3c988',null);
    shape('M89 65L72 31L79 56L68 65L81 63L87 74Z','#493944',null);
    line('M45 54l8 -5 5 3 4 -2M40 60l9 1 6 -4 6 1M59 38l-3 -4 5 -4M65 20l2 7 -1 6 7 12M81 55l6 7 5 1M78 65l-5 1 -9 8',umber,1.5);
    line('M34 70L48 64L58 64M68 59l-6 4M81 49l9 11M62 29l6 -16M50 48l6 -5','#ffe39a',1.3);
    for (const [x,y] of [[30,71],[42,73],[69,72],[91,67],[100,71]]) {
      shape(`M${x-6} ${y+3}l4 -8 6 2 5 7Z`,'#845d54',ink,.85);
      line(`M${x-5} ${y+1}l3 -5 4 2`,cream,1);
    }
    for (const [x,y] of [[26,64],[38,68],[88,68],[96,73],[81,60]]) spray(x,y,.46);
    line('M15 76l23 -1 7 2 24 -1 8 2 18 -3 7 1',mint,1.9);
  }),
  telok_blangah: place('Henderson Waves', 'park', ({ shape, line, spray, tree, person }) => {
    shape('M7 60Q28 35 57 50L80 34L116 51V75H8Z','#25624b',teal);
    for (let x=13;x<113;x+=16) spray(x,40+x%9,1.1);
    for (const x of [19,32,47,88,103]) tree(x,69,x%2 ? .98 : 1.57);
    line('M37 49V72M91 46V72',ink,5);
    shape('M4 47Q28 -7 63 42Q92 69 120 35V49Q84 92 61 54Q31 17 4 63Z','#bd6a37');
    for (let i=0; i<4; i++) line(`M5 ${48+i*4}q23 -49 58 -6q30 28 56 -6`,i%2 ? '#834938' : cream,2);
    line('M5 52L119 41',ink,4);
    line('M5 51L119 40',gold,2);
    spray(54,74,1.1,rose);
    for(let i=0;i<=21;i++) {
      const t=i/21, x=6+112*t, y=51-11*t;
      line(`M${x} ${y-1}v-5`,night,.9);
      if (i>1&&i<10) line(`M${x} ${y+2}v${-14*Math.sin(t*7)}`, '#753f39',.85);
      if (i>11&&i<21) line(`M${x} ${y+3}v${-15*Math.sin(t*6.5)}`,'#753f39',.85);
    }
    line('M6 46L118 35',ivory,1.15);
    line('M35 56V71M89 69V73',cream,1.2);
    for (const x of [20,38,68,84,103]) spray(x,71+x%5,.74,x%3===0?rose:null);
    person(67,45,rose,.77);
    person(73,44,teal,.82);
  }),
  keppel: place('Keppel Harbour', 'port', ({ shape, line, rect, oval, block, railing }) => {
    block(12,46,13,17,'#68bac7',2,2);
    block(80,12,23,42,'#bbc8dc',5,3);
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
    rect(73,36,27,8,light,ink);
    rect(80,29,18,8,light,ink);
    line('M84 32h11M77 39h19M96 28V18M90 21h11',night,1.6);
    for (let x=71; x<114; x+=6) oval(x,50,1.6,1.6,gold,ink,.6);
    line('M25 29L13 47M36 29L50 43M31 12L41 14L31 17',rose,1.3);
    line('M31 32v5m5 -5v5M20 44h26M53 22h3M53 25h3',cream,1.1);
    railing(15,57,42,6);
    for(const x of [18,33,49]) oval(x,62,2.5,2.5,night,cream,1.2);
    for(const x of [11,19,52,64,83,107]) oval(x,74+x%4,5.5,1.5,'#acfffc');
  }),
  cantonment: place('Former Tanjong Pagar Railway Station', 'heritage', ({ line, rect, oval, block, arch, person, steps }) => {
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
    line('M27 22H98M32 16H92M42 12H83',light,1.4);
    for (let x=34;x<94;x+=4) {
      rect(x,23,2,3,umber);
      rect(x,23,1.2,1.6,gold);
    }
    for(const x of [31,54,77]) {
      line(`M${x+2} 51h12m-12 8h12`,cream,1);
      rect(x+2,63,12,9,night,cream,.95);
      line(`M${x+8} 64v7`,'#dc9c53',1.1);
    }
    steps(31,73,62);
    person(43,79,teal,.93);
    person(76,76,rose,.77);
    person(85,77,night,.9);
  }),
  prince_edward_road: place('Singapore Chinese Cultural Centre', 'civic', ({ shape, line, rect, spray, glass, block, person, steps, railing }) => {
    block(36,10,53,59,'#bf9b80',7,6);
    rect(15,25,83,49,glass(25,49),ink,2);
    for (let x=19; x<96; x+=6) line(`M${x} 27v44`,x%4===1 ? cream : '#f4b76f',2.5);
    shape('M12 50L47 52L83 32H111V49L72 58H12Z','#f1cc96');
    line('M14 57H70L106 48',ivory,3);
    for (const x of [29,44,77,96]) spray(x,x<70 ? 49 : 42,.57);
    rect(34,62,36,12,teal,cream);
    shape('M99 25L109 21V65L99 74Z','#996255', ink,1);
    for(let y=28;y<70;y+=7) line(`M100 ${y}l7 -5`,cream,1.4);
    line('M14 25L95 25L105 21M16 57L69 59L108 48',light,1.5);
    for(let x=37;x<69;x+=6) rect(x,64,3,8,x%4===1?gold:blue);
    railing(23,56,39,6);
    line('M18 59H66L110 48','#c0563a',2);
    steps(30,74,45);
    person(93,76,'#79c690');
    person(84,76,tile,.83);
  }),
  bayfront: place('ArtScience Museum lily pond', 'water', ({ gradient, shape, line, rect, oval, spray, glass }) => {
    // The dark edges on the concrete fingers reveal their thickness.
    // Glimpses of the hotel's towers show between the petals.
    for (const x of [45,69,93]) {
      shape(`M${x} 17h16q-4 23 5 43h-8l-4 -12 -3 12h-11Z`,glass(17,43));
      shape(`M${x+16} 17l3 -2q-2 20 5 40l-3 5q-8 -17 -5 -43Z`,night,ink,.8);
      for(let y=21;y<58;y+=4) {
        line(`M${x} ${y}h16`,teal,.9);
        if(y%8===1) rect(x+6,y-2,4,1.75,gold);
      }
      line(`M${x+15} 18q-4 21 4 40M${x+4} 19l-3 39`,ivory,1.25);
    }
    shape('M33 10L119 6Q114 19 67 18L40 17Z',cream,ink,1.65);
    line('M39 12L114 9',teal,2.4);
    line('M42 14L108 12',gold,1.25);
    for(let x=47;x<114;x+=8) spray(x,8,.31);
    oval(59,68,54,12,gradient(54,77,'#135a87','#49c1c5'),teal);
    oval(43,67,22,5,night,ink);
    line('M17 68Q37 74 64 68M69 63h20m-5 4h23',mint,1.3);
    for (const [x,y] of [[17,15],[54,23],[26,28],[4,38],[75,33],[51,42],[20,47]]) {
      shape(`M42 66Q${x} ${y+20} ${x} ${y}l12 3Q${x+14} 55 55 64Z`, gradient(y,66,ivory,'#91bfd7'),ink,1.25);
      shape(`M${x+11} ${y+3}Q${x+6} ${y+17} 48 64L55 64Q${x+14} 55 ${x+11} ${y+3}Z`, '#31558aaa',null);
      line(`M${x+1} ${y+1}l9 3`,water,1.65);
      line(`M${x+2} ${y+5}Q${x+4} ${y+17} 44 61`,light,1);
    }
    for(const x of [16,27,57,74,96]) {
      const y=72+x%4;
      oval(x,y,8,2.9,'#72be57',teal);
      line(`M${x-2} ${y-1}l-5 .5`,'#d6f47e',.9);
      if (x===27||x===74) continue;
      shape(`M${x} ${y}l-6 -7 5 2 2 -6 2 6 6 -2 -6 7Z`,rose,cream,1);
      oval(x,y-3,2,2,gold);
    }
  }),

  stevens: place('Singapore Chinese Girls’ School', 'campus', ({ shape, line, rect, oval, block, tree, arch, person, steps, railing, roofTiles }) => {
    block(14,35,90,38,'#e2d5b9',3,9);
    shape('M9 35L28 18H92L114 35Z','#bb5d40');
    line('M14 35H111M23 30H105',cream,2);
    roofTiles(28,19,63,15);
    rect(46,22,29,52,cream,ink);
    shape('M40 27L60 10L81 27Z',tile);
    arch(52,74,17,31);
    line('M49 33H72M49 37H72',teal,2);
    tree(23,75,1.08);
    tree(99,71,.83);
    shape('M75 28L81 27V70L75 75Z','#bc8565',ink,.95);
    line('M39 27L60 9L82 27',cream,1.8);
    line('M47 26H74L60 14Z','#f3963d',.9);
    oval(60,22,4,4,teal,gold,1);
    line('M58 22h4M60 20v4',light,1);
    steps(49,72,23);
    railing(26,73,19,4);
    railing(77,73,17,4);
    person(41,76,blue,.87);
    person(35,77,ivory,.94);
  }),
  rochor: place('LASALLE McNally Campus', 'campus', ({ shape, line, spray, glass, block, person }) => {
    block(43,25,32,44,'#718aa0',5,4);
    shape('M7 22L49 12L57 35L42 76H13Z',ink);
    shape('M53 19L77 9L113 13L108 73H74L65 45Z','#252e3e');
    shape('M35 24L48 15L56 35L42 72Z',glass(18,51));
    shape('M57 20L82 29L75 68L67 44Z',glass(20,48));
    for (let y=28; y<67; y+=9) line(`M15 ${y}l18 -5M88 ${y}l18 3`, '#7899a6',2);
    line('M50 42H69M43 56H73',cream,3);
    shape('M49 78L55 65H69L74 78Z','#93cb50');
    shape('M7 22L23 26L27 75H13ZM82 29L94 19L90 70L75 68Z','#374d62',null);
    for(const x of [8,14,20,26,32]) line(`M${x} 26l6 46`,'#608999',.68);
    for(const x of [95,100,105,110]) line(`M${x} 22l-6 49`,'#496c86',.9);
    line('M8 21L48 12L57 34M61 22L82 30L112 16M35 24L42 71',blue,1.5);
    line('M40 31L50 23M42 44L55 31M68 36L77 30M70 45L77 39',ivory,1.3);
    shape('M12 67H38L48 56L42 74H16Z',glass(55,20),night,.8);
    line('M76 64L108 61M76 68L108 65',gold,1.35);
    for (const x of [18,24,30,36]) line(`M${x} 67v6`,cream,1.1);
    person(62,72,rose,.82);
    spray(26,74,.57);
    spray(95,74,.75);
  }),
  downtown: place('Marina Bay Financial Centre', 'towers', ({ shape, line, rect, spray, glass, block, tree, person }) => {
    block(54,25,37,42,'#a3cece',6,6);
    block(25,17,23,45,'#929acf',6,3);
    for (const [x,y,w] of [[7,29,31],[81,18,29],[42,8,32]]) {
      shape(`M${x} 74V${y+4}l${w-8} -5 8 4V74Z`,glass(y,69-y));
      for (let i=5; i<w; i+=6) line(`M${x+i} ${y+4}V72`,teal,1.5);
      for (let h=y+9; h<70; h+=6) line(`M${x+1} ${h}h${w-2}`,blue);
      shape(`M${x+w-8} ${y}l8 3V73h-9Z`, '#1941659f',null);
      shape(`M${x+1} ${y+12}l${w-10} 17v10l-${w-10} -17Z`,'#c9ffff63',null);
      for(let j=y+10;j<64;j+=7) {
        line(`M${x+w-6} ${j}h4`, '#548ca7',1);
        if(j%3===0) rect(x+12,j-4,4,2.7,cream);
      }
      line(`M${x} ${y+4}l${w-8} -5 8 4`,ivory,1.25);
      line(`M${x+w-8} ${y}V71`,ivory,2.5);
    }
    rect(22,66,68,9,teal,cream);
    for (const x of [41,56,71]) spray(x,63,.48);
    line('M23 64H90',mint,1.35);
    for(let x=25;x<90;x+=5) rect(x,69,3,6,x%2?gold:blue);
    shape('M17 78L47 74L101 77L85 83H31Z','#79cddb',water,1);
    line('M29 79h18m4 -1h16m8 3h9',ivory,1.2);
    tree(95,76,.83);
    person(22,75,rose,.72);
  }),
  telok_ayer: place('Thian Hock Keng', 'heritage', ({ shape, line, rect, oval, tree, steps, lantern }) => {
    tree(26,65,1.14);
    tree(102,63,1.29);
    rect(14,39,96,35,'#bc3d35',ink);
    for (const x of [22,46,85]) rect(x,50,x===46?32:16,24,ink,gold,1.7);
    for (const y of [22,37]) {
      const x=y===22?18:4;
      shape(`M${x} ${y-9}Q${x+15} ${y+4} 40 ${y-7}H84Q${109-x} ${y+4} ${124-x} ${y-9}L${117-x} ${y+9}H${x+7}Z`,teal);
      for(let u=x+10;u<115-x;u+=4) {
        const top=u<40||u>84?y:y-5;
        line(`M${u} ${top}l${(u-62)/20} ${y+5-top}`, '#61c8a5',1.45);
        oval(u,y+9,1.5,1.4,'#df5133',umber,.65);
      }
      line(`M${x+6} ${y+6}H${118-x}`,gold,3);
    }
    line('M40 16Q27 2 51 14L58 12M84 16Q98 2 73 14L66 12',tile,3);
    oval(62,10,4,4,gold,ink);
    for (const x of [30,94]) lantern(x,53,1.55);
    for (const x of [19,42,82,105]) {
      rect(x-1,46,2.4,26,gold);
      rect(x-3,69,6,5,teal,ink,.9);
    }
    for (const x of [51,63]) {
      rect(x,52,10,20,tile,gold,.85);
      line(`M${x+1} 53l8 6 -8 6 8 6M${x+9} 53l-8 6 8 6 -8 6`,cream,.9);
    }
    for(const x of [36,88]) {
      oval(x,70,4.8,5,'#94aaa9',night,.85);
      oval(x,65,5,4.1,'#e7d0a1',night,.85);
      line(`M${x-2} 64h.5m3 0h.5`,night,1.55);
    }
    steps(46,73,32);
    rect(46,37,32,10,ink,gold);
    for (const x of [54,62,70]) rect(x,39,3,6,gold);
    line('M52 42h7m-4 2h5m1 -4h4m4 2h7',cream,.93);
    line('M30 12L21 7L24 15M94 12L103 7L100 15',gold,1.5);
  }),
  fort_canning: place('Fort Canning Tree Tunnel', 'park', ({ ctx, gradient, shape, line, oval, spray }) => {
    // Down in the spiral stair, looking out across the open oculus.
    oval(61,44,52,37,gradient(9,64,'#57baca','#fef3ba'),ink,1.8);
    if (ctx.worldGardens) {
      line('M34 28q5-5 9 1q2-6 7-5M71 20q5-3 8 2q4-5 9-3',ink,1.6);
      for (const [x,y] of [[20,44],[33,52],[47,55],[64,55],[80,52],[96,42]]) spray(x,y,.82,x%2 ? rose : gold);
    } else {
      shape('M23 46Q11 24 41 15L50 15Q31 33 45 51Z','#55723f',null);
      line('M52 55Q45 27 79 14M48 45L32 26M53 38L73 36M47 35L51 17',umber,5);
      line('M50 54Q44 27 78 14M51 36L73 35M48 34L52 16','#f0b461',1.5);
      for(const [x,y,s] of [[24,31,1],[39,18,1],[53,16,.9],[77,19,1.2],[94,28,1.19],[74,32,.6]]) spray(x,y,s);
    }
    shape('M6 33C15 75 111 62 106 24C131 49 108 82 66 82H15Z',
      gradient(34,82,'#c47843','#763d43'),ink,2);
    line('M10 48Q25 70 75 59Q104 51 110 32M14 56Q46 76 89 60Q112 52 113 42M43 73Q88 79 112 51','#ffbd77',1);
    for(let i=0;i<8;i++) line(`M${17+i*12} ${54+12*Math.sin(i*.46)}l2 6`,umber,1);
    shape('M13 61Q75 64 103 41Q102 65 46 81H18Z',gradient(45,80,'#e7985a','#4e3945'),ink,1.7);
    for(let i=0;i<9;i++) {
      const x=25+i*9.2,y=79-i*i*.51;
      line(`M${x} ${y}l${-6+i*1.6} ${-15+i*.98}`,'#42374b',3.3);
      line(`M${x-1} ${y}l${-6+i*1.6} ${-15+i*.98}`,cream,1.7);
    }
    line('M22 83Q125 75 109 32',ink,3.2);
    line('M22 82Q125 74 109 31',gold,1.35);
    for(const x of [12,23,84,100]) {
      line(`M${x} 21q-4 20 5 28`,'#35753f',2);
      for(let i=0;i<6;i++) oval(x+(i%2?2:-2),27+i*4,2,3,i%2?'#3baa4f':'#b4de57',teal,.72,i%2 ? .65 : -.65);
    }
    line('M12 50Q57 64 94 42',cream,2);
    spray(98,68,.92);
    spray(87,74,.68);
  }),
  bencoolen: place('School of the Arts', 'campus', ({ shape, line, rect, spray, glass, person }) => {
    rect(17,39,89,35,glass(39,32),ink);
    for (const [x,y,w] of [[9,19,31],[45,9,28],[78,18,35]]) {
      shape(`M${x+w} ${y}l5 -3v28l-5 7Z`, '#92564a',ink,1);
      line(`M${x+5} ${y-3}h${w}`,gold,2.4);
      rect(x,y,w,44-y,'#ecd8bf',ink);
      for (let i=x+3; i<x+w; i+=5) line(`M${i} ${y+2}V43`, '#744e46',2);
      for (let i=x+6; i<x+w; i+=10) spray(i,42,.47);
    }
    shape('M14 52H110L92 63H35Z','#c78953');
    for (let i=0; i<6; i++) line(`M${40-2*i} ${61+i*3}h${44+4*i}`,cream,2);
    for(const x of [11,47,80]) {
      line(`M${x} 29h23m-23 6h23`, '#fff9d494',1);
      for(let n=0;n<4;n++) line(`M${x+7*n} 39v${(n*5+x)%9+3}`,'#336648',2);
    }
    for(const x of [22,29,96,104]) line(`M${x} 54v18`,ivory,2);
    shape('M14 51L69 54L110 52L92 62H35Z', '#633e48',night,1);
    for (let x=42;x<=84;x+=7) rect(x,56,3.5,4,x%2===0?gold:mint);
    line('M15 52H108',cream,1.4);
    person(52,74,teal);
    person(69,68,rose,.79);
  }),
  jalan_besar: place('Jalan Besar shophouses', 'shops', ({ shape, line, rect, oval, awning, person, railing, lantern }) => {
    for (const [x,y,colour] of [[9,27,'#ea8775'],[43,16,'#71c4ad'],[77,24,'#f2b353']]) {
      shape(`M${x+34} ${y}l7 -4V68l-7 6Z`,'#a16558',ink,1);
      rect(x,y,34,74-y,colour,ink);
      shape(`M${x} ${y}v-5h9l8 -6 8 6h9v5Z`,cream);
      for (const dx of [4,14,24]) {
        rect(x+dx,y+3,6,15,teal,cream);
        line(`M${x+dx} ${y+8}h6m-6 4h6`,blue);
        oval(x+dx+3,y+21,2,2,rose,cream);
      }
      rect(x+5,55,24,19,ink,cream);
      rect(x+7,57,8,16,teal,cream,.85);
      for(let n=0;n<3;n++) rect(x+19+n*3,59,2.4,8,gold);
      rect(x+17,67,12,5,'#c26339',ink,.7);
      awning(x+3,49,28,colour);
    }
    for(const [x,y] of [[9,27],[43,16],[77,24]]) {
      line(`M${x+2} ${y-3}h8l7 -5 7 5h8M${x+2} ${y+2}v20M${x+32} ${y+2}v20`, '#974552',1.2);
      oval(x+17,y-3,2.5,2.5,rose,teal,.8);
      for(let u=5;u<32;u+=8) {
        rect(x+u,y+24,5,3,cream,ink,.6);
        rect(x+u+1,y+25,3,1,teal);
      }
      line(`M${x} 46h34`,cream,2);
      lantern(x+4,61,.79);
    }
    railing(45,46,30,6);
    person(39,78,tile);
    person(86,76,blue,.82);
  }),
  bendemeer: place('Tyrwhitt Road hardware shopfront', 'heritage', ({ shape, line, rect, oval, tree, person, steps }) => {
    shape('M90 20L104 29V71L96 74L77 36Z', '#a27962',ink);
    rect(21,15,52,5,'#dcac6c',ink);
    rect(27,12,31,4,cream,ink);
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
    line('M16 25H87M13 30H102M12 42H105',cream,1.4);
    rect(32,51,24,23,night,ink,1.4);
    for(const x of [34,42,50]) {
      rect(x,52,5,14,x%3? '#986146':gold);
      line(`M${x} 57h5M${x+2} 53v13`,cream,.83);
    }
    for (const x of [21,91]) {
      rect(x,44,3,27,cream,ink,.8);
      rect(x-1.5,69,6,5,tile);
    }
    shape('M71 61h11l-2 6h-7Z',light,ink,1);
    oval(76,61,5,1.5,umber,ink,.6);
    line('M73 58q-3 -3 0 -5M77 58q3 -3 0 -6',cream,1.2);
    person(60,77,rose,1.06);
    steps(30,73,25,2);
  }),
  geylang_bahru: place('Kallang River park connector', 'water', ({ gradient, shape, line, oval, spray, block, tree, railing }) => {
    block(23,13,22,41,'#99d5c9',6,3);
    block(48,23,35,31,cream,4,5);
    tree(18,61,1.09);
    tree(101,55,1.12);
    shape('M11 48H110L119 64L5 76Z','#65b1b5',teal);
    line('M10 63L41 48M80 49L115 60',cream,3);
    shape('M8 74L22 60L44 50L95 49L109 58L118 68L72 73Z',gradient(50,73,'#276d95','#7de1c9'),null);
    for(const x of [33,48,64,82,101]) line(`M${x} 54l6 1m-8 7l7 1`,mint,1.1);
    for(const x of [11,23,97,104]) spray(x,56,.67);
    for (const x of [43,69]) {
      line(`M${x} 60v13m4 0V60`,ink);
      oval(x,59,9,5,ivory,ink);
      line(`M${x+5} 57q9 -7 3 -13q-2 -4 5 -5`,ivory,4);
      line(`M${x+13} 39h9`,gold,2);
    }
    for(const x of [43,69]) {
      oval(x+12,39,1,1,ink);
      line(`M${x-6} 59l8 2 -3 1`, '#89abae',1);
      oval(x+1,74,9,1.3,'#b8ede4');
    }
    for(const x of [14,25,102,108]) {
      line(`M${x} 77q3 -11 -2 -16`,'#388d3f',1.5);
      oval(x,65,1.6,3.6, gold, umber,.8,-.3);
    }
    railing(84,52,21,4);
  }),
  mattar: place('Circuit Road Food Centre', 'market', ({ shape, line, rect, oval, tree, person, lantern }) => {
    tree(30,62,1.36);
    rect(13,41,98,33,'#f9ba60',ink);
    for (const x of [13,46,79]) {
      shape(`M${x-5} 44l20 -20 21 20Z`,'#198e87');
      rect(x+2,47,28,22,ink,cream);
      rect(x+3,48,26,6,x===46 ? rose : '#94ba57');
    }
    for(const x of [23,56,89]) {
      line(`M${x-11} 43l14 -14 13 14`,cream,1.6);
      line(`M${x-5} 42h14m-11 -4h8`,mint,1.25);
      for(const dx of [-6,1,8]) {
        rect(x+dx,50,5,2,cream);
        oval(x+dx+1,60,2.2,2.7,'#ffca78');
      }
      rect(x-8,63,24,6,tile,ink,.9);
      rect(x-8,63,24,2,cream);
    }
    lantern(13,48,.96);
    lantern(111,48,.96);
    person(32,76,rose,1.12);
    person(97,75,blue,1.05);
    oval(62,76,20,5,cream,ink);
    shape('M46 63H78Q77 81 62 78Q47 80 46 63Z','#aa543d');
    oval(62,63,17,4,'#d67e41',ink);
    line('M54 59q-6 -6 0 -9M63 58q6 -7 0 -10M70 58q-2 -5 1 -7',ivory,2);
    oval(61,63,14,2.64, '#492535');
    line('M48 67Q61 72 76 67M56 74L66 76',cream,1.6);
    line('M77 68q11 -5 8 1q-1 3 -10 4',cream,2);
    oval(55,62,3.9,.87,'#ffe4ae');
  }),
  ubi: place('Ubi driving circuit', 'civic', ({ shape, line, rect, oval, block, tree, railing }) => {
    tree(100,56,1.31);
    block(71,31,25,25,'#e57a59',3,3);
    block(11,22,68,31,cream,3,7);
    oval(61,61,56,20,'#515264',cream,2);
    oval(61,60,37,8,'#b2c552',cream,2);
    for(let i=0;i<11;i++) {
      const a=i*.57;
      line(`M${61+47*Math.cos(a)} ${61+14*Math.sin(a)}l${-7*Math.sin(a)} ${2*Math.cos(a)}`,cream,1.6);
    }
    line('M13 44H78M13 47H78',teal,1.55);
    railing(14,48,63,9);
    for (const x of [19,39,59,79]) {
      shape(`M${x} 61l5 -13 5 13Z`,'#f3733b');
      line(`M${x+3} 56h4`,ivory,2);
    }
    shape('M54 74V64L64 60L69 51H89L98 61L108 65V74Z','#f6b840');
    shape('M69 60L73 53H87L94 60Z',blue);
    for (const x of [64,98]) oval(x,73,5,5,cream,ink,3);
    rect(74,43,11,8,ivory,ink);
    line('M78 45v4h4',tile,1.8);
    rect(83,51,1.8,10,ink);
    line('M76 54l-5 5M88 54l-4 5M58 66h11',cream,1.25);
    line('M74 62v10h14V62M79 64h4','#b24b3b',1);
    rect(59,63,8,2.2,ivory);
    rect(99,65,7,3,tile);
    oval(64,73,2.7,2.7,teal);
    oval(98,73,2.7,2.7,teal);
    line('M25 48V27',ink,2.5);
    rect(20,23,10,18,night,ink,.88);
    for(const [i,c] of [rose,gold,'#78bc6b'].entries()) oval(25,26+i*5.5,2,2,c);
  }),
  kaki_bukit: place('Autobay workshops', 'works', ({ shape, line, rect, oval, block, person }) => {
    rect(33,10,27,10,cream,ink);
    for(let x=37;x<57;x+=6) rect(x,12,4,4,teal);
    line('M38 10V6M45 10V8M55 10V7',ink,1.4);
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
    line('M16 28H98M16 38H98',cream,1.3);
    for(const x of [19,79]) {
      line(`M${x} 45h20`,cream,1);
      for(let i=0;i<3;i++) {
        oval(x+3,75-i*3,5.25,1.8,night,teal,.8);
        line(`M${x} ${74-3*i}h5`,blue,.6);
      }
      rect(x+14,63,7,11,gold,ink,.9);
      line(`M${x+15} 66h5m-5 3h5`,tile,.95);
    }
    line('M54 70H66M58 72H62',ink,1.4);
    rect(47,66,25,1.5, '#ff9376');
    line('M54 60l-2 4M61 60l-3 4',ivory,1.3);
    person(39,78,'#419bd0',1.09);
  }),
  bedok_north: place('Bedok Reservoir Road shops', 'estate', ({ shape, line, rect, oval, block, awning, person, steps, lantern }) => {
    block(11,12,79,47,'#b7e5cf',6,8);
    shape('M109 41L117 48V70L111 75Z','#926257',ink);
    rect(20,46,91,29,teal,ink);
    awning(17,42,90,'#e49b3e');
    rect(30,54,16,21,ink,cream);
    for (let x=52; x<97; x+=13) {
      rect(x,58,11,17,'#faf4ce',ink);
      rect(x,55,11,4,rose,ink);
      for (let i=0; i<4; i++) oval(x+3+4*(i%2),64+5*Math.floor(i/2),2,2,'#d68a41');
    }
    line('M14 26H87M14 34H87',ivory,2);
    rect(33,56,10,17, '#5a90af',night,.8);
    line('M34 57v8l7 -7M34 66l7 -7M34 72l8 -8',blue,1.2);
    for(let i=0; i<4;i++) {
      const x=55+13*i;
      for(const y of [63,69]) oval(x,y,2,2,y===63?rose:'#c0cf4e',umber,.75);
      rect(x-4,71,12,3,'#97503c',ink,.82);
    }
    lantern(26,51,.92);
    lantern(106,51,.85);
    person(48,78,teal);
    person(87,78,rose,1.1);
    steps(29,75,15,2);
  }),
  bedok_reservoir: place('Bedok Reservoir dragon boats', 'water', ({ shape, line, oval, spray, block, tree }) => {
    block(24,17,20,24,'#8fb0bc',4,3);
    block(46,9,25,35,cream,5,3);
    tree(76,44,1.04);
    for (let x=16; x<112; x+=16) spray(x,42,.85+(x%3)*.25);
    oval(62,57,58,20,'#409cb7',teal);
    for(let x=14;x<106;x+=13) {
      line(`M${x} 47h10m-8 4h5M${x+2} 72h11`,mint,1.4);
    }
    for (const x of [35,52,69,86]) {
      oval(x,43,5,5,'#e7a674',ink);
      shape(`M${x-8} 57l3 -10h9l5 10Z`,gold);
      oval(x-1,41,5,3.4,ink);
      oval(x+2.4,44,.8,.8,ink);
      line(`M${x-5} 40h10`,rose,1.6);
      line(`M${x-4} 48l9 7m-1 -5l-7 5`,tile,1.5);
    }
    shape('M10 46L26 55H100L114 46Q106 74 31 67Q16 64 10 46Z',tile);
    line('M19 55Q61 66 107 54',gold,3);
    for (const x of [35,52,69,86]) line(`M${x} 50l-11 23`,cream,3);
    shape('M106 56L94 28L103 32L110 24V34L121 39L116 47H109Z',gold);
    oval(106,39,2,2,ink);
    for (const x of [35,52,69,86]) {
      line(`M${x-3} 48l5 3 -6 6`,cream,2);
      oval(x-11,71,2.55,6,'#bd4a27',ink,.85,.42);
      line(`M${x-19} 74h12`,ivory,1);
    }
    shape('M14 51L6 47L9 40L15 48L20 46Z',gold,umber,.94);
    for(let x=37;x<94;x+=6) oval(x,62,1.5,1.5,gold);
    line('M106 51l-3 -6 -5 2 -3 -5M110 44l5 -1M111 31L115 24',tile,1.8);
    oval(106,38,3.2,3,light,ink,.75);
    oval(107,38,1.8,1.8,night);
    line('M111 46l6 12M17 65l6 3M89 68h13',cream,1.25);
  }),
  tampines_west: place('Temasek Polytechnic library', 'campus', ({ shape, line, rect, block, tree, person, railing }) => {
    block(35,10,49,61,'#d57853',8,6);
    for (const x of [42,56,70]) line(`M${x} 10V70`,cream,2.5);
    shape('M20 73V47L62 34L104 47V74H90V53H34V74Z','#d85c43');
    line('M18 48L62 35L106 48M31 53H93',ivory,3);
    rect(36,54,53,10,night,ink);
    for(let x=39;x<87;x+=6) rect(x,55,4,7,x%4===1 ? gold : blue);
    shape('M35 53H89L84 57H38Z',shadow,null);
    line('M37 36H88M37 30H88M37 24H88',cream,.86);
    line('M26 48V71M98 48V71', '#f8bf78',2.3);
    for (let i=0; i<4; i++) rect(47-i*4,63+i*4,28+i*8,4,cream,ink);
    tree(19,67,.88);
    tree(105,68,.98);
    rect(48,41,27,9,cream,ink,.9);
    for(let i=0;i<6;i++) {
      rect(51+i*3.5,42+i%3,2.8,6-i%3,i%2?tile:teal);
      rect(51+i*3.5,46,2.8,.8,gold);
    }
    person(44,73,rose,.9);
    person(75,77,night,.86);
    railing(22,73,13,3);
    railing(88,73,13,3);
  }),
  tampines_east: place('Tampines Avenue 7 cycling path', 'estate', ({ shape, line, oval, spray, block, tree }) => {
    block(13,21,39,42,'#e8a077',5,5);
    block(52,9,31,53,'#efc68a',7,4);
    tree(93,65,1.14);
    shape('M6 64L101 57L119 73L21 81Z','#be6357',ivory);
    line('M10 66l49 -4m42 -1l8 6M18 76l46 -3m33 0h14',cream,1.15);
    for(const x of [41,83]) {
      for(let i=0;i<6;i++) {
        const a=i*Math.PI/3;
        line(`M${x} 65l${11*Math.cos(a)} ${11*Math.sin(a)}`,'#c6eef0',.96);
      }
      oval(x,65,10.5,10.5,null,gold,.96);
      oval(x,65,2,2,cream,night);
    }
    for (const x of [41,83]) oval(x,65,12,12,null,ink,3.6);
    line('M41 65L55 46L65 65H41M65 65L77 45L55 46L52 41M83 65L75 39H83',ink,4);
    line('M41 65L55 46L65 65H41M65 65L77 45H55',gold,2);
    line('M47 40H57',ink,4);
    oval(65,65,3,3,teal,ivory,.8);
    line('M65 65l-4 6h4M55 47l21 -1',cream,.97);
    shape('M79 42H94L92 52H82Z',gold,ink,1.3);
    line('M80 45H93M81 48H92M85 43V51M89 43V51',umber,1.05);
    spray(85,43,.55,rose);
    tree(23,61,.97);
  }),
  upper_changi: place('Singapore University of Technology and Design', 'campus', ({ shape, line, rect, spray, glass, block, tree, person, steps }) => {
    block(23,15,30,49,cream,5,4);
    tree(100,44,.94);
    shape('M8 25Q63 6 116 30L111 72H11Z',glass(20,54));
    for (let x=15; x<110; x+=8) line(`M${x} 21v46`,teal,2);
    for (const [y,c] of [[20,'#f7e5bd'],[34,'#f49236'],[48,'#d8414f'],[62,'#edbb60']]) {
      shape(`M7 ${y}q41 -15 63 -3t47 1v8q-24 13 -47 -1T7 ${y+9}Z`, c);
      line(`M7 ${y}q41 -15 63 -3t47 1`,ivory,2);
    }
    for (const x of [23,39,79,91]) spray(x,x<50 ? 39 : 60,.54);
    for (const y of [20,34,48,62]) {
      line(`M8 ${y+7}q41 -15 63 -3t44 1`,'#813741',1.03);
      for(let x=24;x<72;x+=7) line(`M${x} ${y+1-(70-x)*.12}v3`, '#ffeca39d',.9);
    }
    shape('M34 73L42 61H80L94 73Z',teal,ink);
    for(let x=45;x<80;x+=6) rect(x,64,4.1,8,x%4===1 ? gold : mint);
    line('M37 61H84',cream,2);
    steps(42,73,38);
    person(51,74,teal);
    person(60,76,tile);
    spray(105,70,.82,rose);
  }),
  xilin: place('Changi Business Park', 'water', ({ shape, line, oval, spray, glass, block, tree, railing }) => {
    block(14,21,34,35,'#9ac9ca',4,4);
    shape('M47 25L102 10V55H47Z',glass(11,46));
    for (let i=0; i<5; i++) line(`M49 ${26+i*6}L101 ${13+i*9}`,ivory,2);
    shape('M102 10L108 16V54L102 55Z','#234064',ink,1.25);
    shape('M55 25L68 21L89 54L77 55Z','#e4ffff77',null);
    for(let x=55;x<102;x+=9) line(`M${x} ${24-(x-55)*.27}V54`, teal,.97);
    line('M47 25L102 10L108 16',mint,1.12);
    railing(51,57,43,7);
    tree(109,65,.77);
    tree(28,61,.91);
    oval(61,65,48,13,'#63b7b0',teal);
    for (const x of [38,54,78,94]) line(`M${x} 65l10 2`,cream,2);
    line('M49 62Q55 32 62 61Q69 35 77 62M62 61V34',ivory,2.4);
    oval(62,64,12,3,water,mint,.92);
    line('M50 65Q61 69 75 64M42 61Q59 39 58 62M66 64Q71 44 84 61',ivory,1.3);
    for(const [x,y] of [[44,58],[54,42],[64,37],[60,35],[70,46],[82,53]]) oval(x,y,1.3,1.6,cream);
    for(const x of [23,35,87,100]) spray(x,73,.53,rose);
  }),
  sungei_bedok: place('Bedok Food Centre', 'market', ({ shape, line, rect, oval, tree, arch, person, lantern, roofTiles }) => {
    tree(101,59,1.23);
    tree(21,66,1.15);
    rect(17,42,89,32,'#e29c56',ink);
    for (const x of [21,39,57,75,93]) arch(x,72,11,23,teal);
    shape('M7 46L29 24H91L116 46Z','#af5938');
    roofTiles(29,25,62,20);
    shape('M24 37L44 16L64 37Z',cream);
    shape('M60 37L80 16L100 37Z',cream);
    for (const x of [44,80]) {
      line(`M${x-23} 38l23 -23 23 23`,tile,5);
      line(`M${x-9} 34h18m-15 -4h12m-8 -4h5`,teal,2);
    }
    line('M11 45H112M17 49H107',cream,2);
    for (const x of [21,39,57,75,93]) {
      rect(x+1,63,9,7,'#a24832',ink,.7);
      rect(x+1,63,9,1.5,cream);
      oval(x+5.4,61,2.8,2.1,gold);
      lantern(x+5,51,.79);
    }
    for (const x of [43,81]) {
      rect(x-1,72,2,8,ink);
      oval(x,74,11,3.1,'#ed7c4b',ink);
      oval(x+1,73,5.3,1.6,ivory,umber,.8);
      oval(x+1,72.5,3,1,gold);
    }
    person(28,77,blue,.9);
    person(62,77,teal,1.03);
    person(93,76,rose,.93);
  }),
};
