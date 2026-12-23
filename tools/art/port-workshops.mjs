// The small working streets of Malaysia and Indonesia. Each cabinet, kiln,
// counter and dish is drawn here. No map tiles or inventory icons are inputs.
// Run with Node, Inkscape and ImageMagick. Only the WebPs ship with the game.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ports = {
  johor_bahru:    ['jade', 'brass', 'clay', 'cream'],
  melaka:         ['red', 'cream', 'chestnut', 'red'],
  george_town:    ['lagoon', 'pink', 'brass', 'jade'],
  batam:          ['navy', 'orange', 'steel', 'navy'],
  tanjung_pinang: ['chestnut', 'lagoon', 'cane', 'aqua'],
  pekanbaru:      ['berry', 'brass', 'forest', 'green'],
};
const palette = {
  jade: 'b9ffdc 52c9b2 287977 224463', lagoon: 'cefbff 62c4ea 3261ae 2a305c',
  red: 'ffa978 f06040 af3340 6b233b', cream: 'fffff4 fde8b0 cc9455 9a5340',
  brass: 'fffdaf ffd15b e98726 9d4528', clay: 'ffa670 d97546 a84e3d 55293a',
  pink: 'fff5da ffada5 ce5d78 742f53', cane: 'ffe7a3 e8ac5d a46c3a 663634',
  navy: '9fbad3 617a9a 344262 1e233e', orange: 'ffe88c ffa13d e34e30 9a3142',
  steel: 'f4fffc b9d8ed 6a8db6 3d476a', chestnut: 'efac63 b4683f 82433c 4d2639',
  berry: 'ffbc92 e0485c 8c234c 461e44', forest: '86d59c 36956b 12555b 232843',
  aqua: 'caffea 66e1d0 2e9fbc 215578', green: 'f5fcaa 99cc52 3a9144 1d5240',
  marble: 'ffffff e7f6e6 b5ced4 7091a9', flame: 'ffffa8 ffc735 f96218 9a233b',
};
const defs = Object.entries(palette).map(([name, value]) => {
  const stops = value.split(' ').map((s,i) =>
    '<stop offset="'+[0,.32,.7,1][i]+'" stop-color="#'+s+'"/>').join('');
  return '<linearGradient id="'+name+'" x2=".16" y2="1">'+stops+'</linearGradient>'
    + '<radialGradient id="'+name+'R" cx=".29" cy=".28" r=".8">'+stops+'</radialGradient>';
}).join('');
const ink = '#29253f', ivory = '#fffad2', sun = '#ffe97a', dark = '#582c35', ice = '#cbf8ff';
let art, port, town, primary, trim, frame, glaze;
const paint = c => c[0] === '#' || c === 'none' ? c : 'url(#'+c+')';
const style = (c, w, edge) => ' fill="'+paint(c)+'" stroke="'+paint(edge)+'" stroke-width="'+w+'"';
const path = (d,c,w=4,edge=ink) => { art += '<path d="'+d+'"'+style(c,w,edge)+'/>'; };
const line = (d,c=ivory,w=2) => path(d,'none',w,c);
const oval = (x,y,a,b,c,w=0,edge=ink) => { art += '<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'"'+style(c,w,edge)+'/>'; };
const box = (x,y,a,b,r,c,w=3) => { art += '<rect x="'+x+'" y="'+y+'" width="'+a+'" height="'+b+'" rx="'+r+'"'+style(c,w,ink)+'/>'; };
function at(x,y,angle,k,draw,ky=k) {
  art += '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+k+' '+ky+')">';
  draw();
  art += '</g>';
}
const stud = (x,y,r=4,c='brass') => oval(x,y,r,r,c+'R',1.8);
function rod(d,c,w=8) {
  line(d,ink,w+4); line(d,c,w); line(d,ivory,1.4);
}
function plume(x,y,k) {
  at(x,y,0,k,()=>{
    line('M0 0C-15 -11 10 -13 -1 -27M12 1Q20 -4 14 -13','#906453',5);
    line('M0 0C-15 -11 10 -13 -1 -27M12 1Q20 -4 14 -13',ivory,3.5);
  });
}
function glazeMark(x,y,k=1) {
  at(x,y,0,k,()=>{
    if (port===0) {
      path('M-16 1Q-11 -8 -2 -2L0 -11L3 -2Q12 -8 16 1Q5 1 0 10Q-6 1 -16 1Z','brass',1.6);
      stud(0,0,3,'green');
    } else if (port===1) {
      box(-11,-10,22,20,2,'marble',1.8);
      for (const a of [0,90,180,270]) at(0,0,a,1,()=>oval(0,-5,2.8,4,'lagoon',.8));
      stud(0,0,2);
    } else if (port===2) {
      for (let i=0;i<6;i++) at(0,0,i*60,1,()=>oval(0,-6,4.2,6,'pink',1.25));
      stud(0,0);
    } else if (port===3) {
      box(-15,-8,30,16,2,'orange',2);
      line('M-12 5L-5 -5M-3 5L4 -5M6 5L13 -5',ink,4);
    } else if (port===4) {
      line('M-17 3Q-9 -6 0 3T17 3',ivory,3);
      line('M-15 8Q-7 0 1 8T17 8','#74f8ee',2);
      path('M-5 -1L0 -12L8 -3Z','cream',1.2);
    } else {
      path('M-15 0L0 -11L15 0L0 11Z','brass',1.8);
      path('M-8 0L0 -6L8 0L0 6Z','forest',1);
      stud(0,0,2.6);
    }
  });
}
function shadow(width=89) {
  art += '<g opacity=".42">';
  oval(103,177,width,14,'#39263c');
  oval(103,174,width*.8,11,'#2b2344');
  art += '</g>';
}

// Local joinery. Melaka's stepped tile drawers, George Town's perforated
// rattan panels, Batam steel trestles and Bintan pier lashings stay legible
// behind a large wheel, stove or bundle of arrows.
function cabinet() {
  if (port===0) {
    for (const x of [43,146]) box(x,153,13,26,4,'chestnut');
    box(31,109,140,55,12,'jade',4);
    box(38,122,83,34,7,'cream');
    for (const y of [130,139,148]) line('M46 '+y+'h64','#875342',4);
    box(127,122,36,34,6,'forest');
    glazeMark(145,139,.9);
  } else if (port===1) {
    box(31,110,138,66,3,'red',4);
    box(42,119,116,24,3,'chestnut');
    for (let i=0;i<5;i++) glazeMark(54+i*23,131,.96);
    box(28,163,144,13,3,'cream');
    for (const x of [45,106]) {
      box(x,145,49,16,2,'red',2);
      stud(x+24,152,4);
    }
  } else if (port===2) {
    box(38,108,124,56,4,'chestnut',4);
    for (const x of [29,151]) {
      path('M'+x+' 112h20l-5 49 5 18h-20l5 -18Z','lagoon',3);
      stud(x+10,160,5);
    }
    box(55,121,90,36,6,'cane');
    for (let i=0;i<6;i++) at(64+i*12,139,0,1,()=>{
      line('M-6 12L6 -12M6 12L-6 -12','#89523e',2);
    });
    glazeMark(100,138,1.16);
    line('M47 164Q100 174 153 164',trim,5);
  } else if (port===3) {
    rod('M40 168L160 115M40 115L160 168','navy',10);
    for (const x of [35,147]) {
      box(x,111,18,62,2,'steel');
      box(x-8,166,34,12,3,'navy');
      stud(x+9,155,5,'steel');
    }
    box(26,114,148,23,2,'navy',4);
    for (const x of [48,152]) glazeMark(x,125,.88);
    for (const x of [73,100,127]) stud(x,125,4,'steel');
  } else if (port===4) {
    rod('M41 169L152 123M42 125L157 169','chestnut',10);
    for (const x of [35,74,145]) {
      box(x,111,18,67,6,'cane',4);
      line('M'+(x+6)+' 136v30',ivory);
      for (let i=0;i<3;i++) rod('M'+(x-1)+' '+(122+i*6)+'l21 -3','cream',3);
    }
    box(30,144,139,17,4,'chestnut');
    glazeMark(115,151,.82);
  } else {
    box(33,111,134,56,5,'forest',4);
    for (const x of [34,148]) box(x,111,18,68,5,'chestnut',4);
    path('M49 113H151V158L130 151L100 170L70 151L49 158Z','berry',3);
    line('M57 149L72 143L100 159L128 143L143 149M55 122H145',sun,3);
    for (const x of [67,100,133]) glazeMark(x,x===100 ? 139 : 134,x===100 ? 1.12 : .82);
  }
}

function counter(top=frame) {
  cabinet();
  if (port===0 || port===2) {
    box(18,98,164,22,10,primary,4);
    path('M18 103Q15 90 42 82H158Q188 90 182 103Q179 109 163 109H37Q21 109 18 103Z',top,4);
    line('M28 102H73M78 102H118');
  } else {
    box(19,102,162,17,3,primary,4);
    path('M19 104L35 81H165L181 104Z',top,4);
    line('M23 110H174',ivory,2);
    for (const x of [27,173]) stud(x,111,3);
    if (port===4) line('M26 96H173M32 88H168',dark,1.6);
  }
}

function furnace() {
  shadow(80);
  const chimney = [74,123,95,137,57,105][port];
  const y = [19,13,22,4,27,12][port];
  const side = port===3 ? 'steel' : 'clay';
  box(chimney-19,y+4,38,69,3,side,4);
  box(chimney-25,y,50,14,4,primary,4);
  oval(chimney,y+1,24,5,ink,2);
  for(let i=0;i<3;i++) line('M'+(chimney-16)+' '+(y+20+i*9)+'h32',dark);
  const profile = [
    'M39 167V89Q36 42 91 42H109Q164 42 161 89V167Z',
    'M36 166V73H53V57H73V41H126V57H146V73H164V166Z',
    'M36 165L42 89Q43 57 100 40Q157 57 158 89L164 165Z',
    'M28 164V89L50 52H148L172 89V164Z',
    'M31 166Q41 66 64 53Q86 41 136 72L161 166Z',
    'M36 166V87L28 74Q63 72 100 40Q137 72 172 74L164 87V166Z',
  ][port];
  path(profile,primary,5);
  if (port===1) line('M36 74H54V58H74V42H126V58H146V74H164',ivory,5);
  if (port===5) line('M31 75Q82 73 100 49Q138 76 169 75',sun,5);
  if (port===3) {
    box(26,74,148,18,3,'navy');
    for (let i=0;i<6;i++) stud(40+i*24,83,4,'steel');
  } else {
    for (const x of [49,151]) for (const y of [116,133,150]) box(x-10,y-7,20,14,3,frame,2);
  }
  path('M54 160V126C55 66 145 66 146 126V160Z',trim,5);
  path('M67 160V125C67 84 133 84 133 125V160Z',ink,3);
  for (let i=-2;i<=2;i++) at(100,126,28*i,1,()=>line('M0 -32V-43',ink,2.8));
  path('M74 152Q65 139 83 121L88 134Q102 123 99 104Q116 117 114 135L124 123Q137 146 119 155Z','flame',2.2,'#d44721');
  path('M88 153Q77 146 101 126Q105 138 116 140L110 154Z',ivory,0);
  box(24,158,152,17,4,'navy',4);
  box(54,152,92,12,4,'steel');
  for (const x of [66,80,94,108,122,136]) line('M'+x+' 155v7',ink,3);
  glazeMark(100,port===3?62:68,.94);
}

function hammer(x,y,a,k) {
  at(x,y,a,k,()=>{
    box(-6,-10,12,84,5,'cane',4);
    line('M-2 13V57');
    path('M-30 -12H16L32 7L12 6L7 12H-30Z','steel',4);
    box(-32,-14,12,28,2,'navy',3);
    line('M-16 -7H12L20 -1');
    stud(0,0,5);
  });
}

function anvil() {
  shadow(81);
  at(25,27,0,.75,cabinet,.85);
  const scale=[1,.95,.9,1.1,.88,.97][port];
  at(100,94,0,port%2 ? -scale : scale,()=>{
    path('M-58 31Q-24 7 -39 -15H-57L-70 -34H47L82 -25Q68 -3 33 -2Q15 19 56 31L60 42H-61Z','navy',5);
    path('M-68 -34L-52 -48H38L83 -25H-55Z','steel',4);
    path('M-8 -42H11L20 -34H-1Z',ink,1);
    line('M-50 -16H27M-27 -8Q-13 16 -35 26',ice,3.6);
    box(-64,30,124,13,2,frame,3);
    glazeMark(-2,10,1.14);
  },scale);
  hammer(port%2?143:51,44,[30,-32,39,-24,41,-42][port],.85);
}

function craft() {
  shadow();
  counter(port===2?'marble':'cane');
  const spread = [55,66,48,60,62,54][port];
  at(spread,90,0,1,()=>{
    for (let i=0;i<3;i++) at(-10+i*11,-7,(i-1)*24+port*2,1,()=>{
      box(-4,-57,8,54,3,'chestnut');
      path('M-5 -53L-8 -75L6 -69L5 -53Z',i===1?trim:'steel',2.5);
    });
    box(-20,-29,40,34,8,primary,4);
    box(-24,-33,48,9,3,trim);
    glazeMark(0,-11,.78);
  });
  at(130,76,[12,-8,18,-17,10,-10][port],1,()=>{
    box(-31,-8,67,22,4,'cream');
    box(-28,-17,58,20,4,glaze);
    rod('M-7 -15V10','cane',4);
    hammer(-4,-35,-8,.72);
  });
  path('M80 98L94 84L110 89L104 100Z','aqua',2.4);
  line('M86 96L95 88L103 91',ivory);
}

function arrow(feather) {
  rod('M0 0V-85','cane',4);
  path('M0 -63L-8 -75L-8 -94L0 -85L8 -94L8 -75Z',feather,2.8);
  line('M0 -83V-69',ivory,1.8);
  path('M0 10L-6 -6H6Z','steel',2.5);
}

function fletch() {
  shadow();
  counter('cane');
  const quiver = [60,58,133,69,121,64][port];
  at(quiver,94,[0,-8,14,-5,6,9][port],.86,()=>{
    for (let i=0;i<4;i++) at(-8+i*5,-8,9*(i-1.5),1,()=>arrow([trim,glaze,'red','aqua'][i]));
    path('M-26 -46L-18 4H18L26 -46Z',primary,4);
    box(-28,-50,56,11,4,trim);
    glazeMark(0,-21,.98);
  });
  const x=quiver<100 ? 135 : 65;
  at(x,86,0,1,()=>{
    line('M-30 6Q-43 -48 0 -75Q43 -48 30 6',ink,11);
    line('M-30 6Q-43 -48 0 -75Q43 -48 30 6','chestnut',6);
    line('M-30 6H30',ink,3);
    line('M-27 -29Q-22 -51 -4 -67',ivory,2);
    rod('M-10 -67L0 -74L10 -67',trim,7);
  });
  at(76,96,88,.64,()=>arrow('red'));
}

function plate(x,y,k,colour='marble') {
  at(x,y,0,k,()=>{
    oval(0,2,36,12,colour,3.4);
    oval(0,0,28,7,'#6986a0',1.8);
    oval(1,1,24,5,'#fff4de');
  });
}

function greens(x,y,k) {
  at(x,y,0,k,()=>{
    for (let i=-1;i<=1;i++) at(0,0,i*43,1,()=>{
      path('M0 0Q-21 -15 -5 -30Q17 -29 0 0Z','green',2.7);
      line('M0 -2L-4 -23',sun,1.8);
    });
  });
}

function dish(x,y,k) {
  at(x,y,0,k,()=>{
    plate(0,0,1,trim);
    if(port===0) {
      // Johor bakery buns.
      for(const [bx,by] of [[-14,-6],[12,-6],[0,-15]]) {
        oval(bx,by,15,12,'caneR',2.6);
        line('M'+(bx-7)+' '+(by-5)+'l5 -4m1 6l6 -4',ivory,2.7);
      }
    } else if(port===1) {
      // Chicken rice balls.
      greens(-13,-5,.81);
      for(const [bx,by] of [[-15,-7],[0,-8],[15,-7],[-7,-18],[9,-18]]) stud(bx,by,9,'cream');
    } else if(port===2) {
      // Stir-fried flat rice noodles with shrimp.
      oval(0,-8,27,14,'chestnutR',2.6);
      for(let i=0;i<4;i++) line('M-18 '+(-13+i*3)+'q8 -6 17 0t18 -1',sun,2.3);
      for(const bx of [-10,13]) {
        rod('M'+bx+' -19q-12 6 1 10','orange',7);
        line('M'+(bx-7)+' -16l3 1M'+(bx-6)+' -11l3 -2',dark);
      }
    } else if(port===3) {
      // Grilled fish on banana leaf.
      oval(0,-7,29,9,'forest',2);
      path('M-30 -14L-17 -9Q4 -31 27 -9Q7 9 -17 -5L-30 0Z','orange',2.8);
      line('M-8 -12L-3 -6M0 -15L5 -8M8 -15L12 -9',dark,2.5);
      stud(18,-10,2,'navy');
    } else if(port===4) {
      // Gonggong sea snails.
      for(const [bx,by] of [[-14,-4],[10,-5],[1,-16]]) at(bx,by,16,1,()=>{
        path('M-17 -8L-1 -16Q16 -13 10 -3Q6 5 -17 -8Z','cream',2.5);
        line('M-9 -9L-6 -5M-4 -10L-1 -4',dark,1.8);
        oval(5,-7,5,3,'clay',1.5);
      });
    } else {
      // Banana-leaf rice cone and chilli relish.
      oval(0,-6,27,8,'green',2);
      path('M-18 -8L0 -40L17 -8Q1 -1 -18 -8Z','brass',2.5);
      line('M-10 -13L-2 -30',ivory,2.5);
      for(const bx of [9,19,24]) stud(bx,-7,6,'red');
    }
  });
}

function stove() {
  shadow();
  counter('steel');
  box(38,78,124,29,8,port===3?'navy':frame,4);
  for (const x of [52,148]) {
    stud(x,94,7,'steel');
    line('M'+(x-2)+' 96l4 -6',ink,2.8);
  }
  path('M70 96L67 74L79 82L90 64L101 83L110 66L122 83L132 70L130 96Z','flame',2.7);
  if (port===1 || port===4 || port===5) {
    rod('M48 53H31V62H53M150 53H169V62H148','steel',7);
    path('M48 45L52 69Q53 85 100 85Q146 85 148 69L152 45Z',primary,4.5);
    line('M61 51L64 68M65 72L73 75',ivory,3);
    oval(100,43,52,13,'steel',4);
    oval(100,42,44,9,'orangeR',2);
    greens(119,41,.74);
    for (const x of [73,84,96]) stud(x,42,5,'cream');
    glazeMark(100,68,.89);
    plume(77,24,.93);
  } else {
    rod('M143 54L187 30','chestnut',11);
    path('M32 46Q41 84 94 84Q145 84 159 46Z','navy',4);
    oval(95,47,64,15,'steel',3.7);
    oval(95,47,57,10,ink);
    for(let i=0;i<8;i++) stud(53+12*i,46+(i%2)*4,7,['orange','green','cream'][i%3]);
    rod('M28 5L74 45','cane',6);
    oval(74,44,13,7,'steel',2.7);
    line('M63 69Q86 81 106 77',ice,3);
    plume(94,26,.96);
  }
}

function tray() {
  shadow();
  at(0,33,0,1,cabinet,.81);
  // Compartments, an upturned rim and a second row of prepared food.
  path('M14 113L32 62H168L186 113V134H14Z',frame,4.5);
  path('M14 113L32 62H168L186 113Z','steel',3.8);
  line('M22 121H178',ivory,2.8);
  box(63,116,74,14,5,primary,2.5);
  glazeMark(100,123,.77);
  const x=port%2?123:76;
  greens(45,81,1.26);
  greens(149,76,1.3);
  dish(x,78,1.32);
  for(const x of [44,100,155]) {
    if (x===100) dish(x,108,.94);
    else {
      oval(x,104,22,8,'cream',2.7);
      for(const [u,v] of [[-10,-7],[8,-8],[0,-18]]) stud(x+u,104+v,10,x===44?'green':'orange');
      path('M'+(x-20)+' 104q20 7 40 0l-6 10h-28Z',glaze,2.3);
    }
  }
}

function cup(x,y,k,c=glaze) {
  at(x,y,0,k,()=>{
    plate(0,0,.76);
    oval(19,-15,10,9,c,3);
    oval(19,-15,5,4,ink);
    path('M-19 -26L-16 -7Q-8 4 11 -3Q20 -6 18 -26Z',c,3.4);
    oval(0,-26,19,6,'marble',3.2);
    oval(0,-25,14,3.6,'#502833');
    line('M-12 -18L-9 -8',ivory,2.7);
    glazeMark(1,-12,.51);
  });
}

function kopi() {
  shadow(83);
  if (port===4 || port===3) {
    rod('M51 115L33 174M149 115L167 174',frame,12);
    rod('M40 151H160M80 113L115 151L150 114',primary,8);
  } else {
    oval(100,171,42,12,frame,4);
    path('M84 112L89 150Q87 165 64 171Q100 181 136 171Q108 161 111 150L116 112Z',primary,4);
    box(80,134,40,11,5,trim,3);
    line('M95 151L87 166',ivory,3);
  }
  path('M18 96Q18 118 100 122Q183 119 182 96V108Q174 135 99 134Q20 132 18 108Z',frame,4);
  oval(100,96,82,26,'marble',4.4);
  oval(100,96,72,20,'none',2,primary);
  const x = [57,64,51,130,132,63][port];
  cup(x,94,1.14);
  plume(x-5,51,.86);
  if (port===0 || port===2) {
    plate(127,99,1.03);
    for (let i=0;i<2;i++) at(127+i*4,93-11*i,-5,1,()=>{
      path('M-32 -9L9 -18L29 -5V4L-31 6Z','cane',3);
      line('M-26 -3H17',ivory,3);
      line('M-21 1H19','#508547',2.5);
    });
  } else dish(200-x,99,1.05);
  glazeMark(100,125,.68);
}

function wheel() {
  shadow(76);
  oval(100,164,68,18,frame,4.5);
  oval(100,158,68,16,'cane',3);
  oval(100,156,52,11,'none',2,dark);
  if (port===3) {
    box(43,128,114,35,6,'navy');
    for(const x of [53,144]) stud(x,146,5,'steel');
  } else {
    path('M77 120L69 156Q100 168 131 156L123 120Z',primary,4);
    line('M82 128L80 151',ivory,2.8);
  }
  glazeMark(100,146,.92);
  oval(100,119,78,22,frame,4.5);
  oval(100,110,79,22,trim,4.5);
  oval(100,108,69,16,'cane',3);
  oval(100,108,58,11,'none',2,dark);
  const [neck, height, width] = [[24,24,45],[30,48,53],[20,15,52],[30,26,37],[38,54,57],[17,17,46]][port];
  const rim = 'M'+(100-neck)+' '+height;
  const body = rim+'C'+(97-neck)+' 50 '+(100-width-24)+' 62 72 108Q100 118 128 108C'+(100+width+24)+' 62 '+(103+neck)+' 50 '+(100+neck)+' '+height+'Z';
  path(body,glaze+'R',4.5);
  oval(100,height,neck+4,9,trim,3.7);
  oval(100,height,neck-4,4.7,dark,1.5);
  line('M67 84Q99 98 133 84M72 97Q100 107 128 97',sun,3);
  line('M70 65L67 73',ivory,4);
  glazeMark(100,75,1.08);
}

function tea() {
  shadow();
  counter(port===3?'steel':'cane');
  const x = [83,97,76,117,122,78][port];
  at(x,83,0,x<100 ? 1 : -1,()=>{
    oval(29,-24,23,20,trim,4);
    oval(29,-24,14,12,ink);
    path('M-24 -30L-48 -58L-65 -58L-54 -48L-41 -13L-12 -5Z',glaze,4);
    oval(0,-23,37,31,glaze+'R',4);
    oval(0,-47,29,9,frame,3.6);
    path('M-26 -48Q0 -71 26 -48Q0 -42 -26 -48Z',trim,3.2);
    stud(0,-61,7,primary);
    line('M-25 -32Q-31 -18 -24 -13',ivory,3.5);
    glazeMark(2,-21,1.12);
    plume(-59,-66,.75);
  },1);
  cup(x<100 ? 151 : 49,91,.92,trim);
  cup(x<100 ? 115 : 86,100,.74,primary);
}

function paper() {
  shadow();
  counter(frame);
  for(const x of [42,143]) {
    box(x,24,15,74,4,primary,4);
    line('M'+(x+4)+' 36V84',ivory);
    box(x-6,86,27,13,3,trim);
  }
  box(60,77,79,23,3,'cream');
  for (let i=0;i<3;i++) line('M64 '+(84+i*6)+'h70','#ab6854',1.6);
  box(51,69,98,13,3,primary);
  box(91,11,18,60,3,'steel');
  for(let j=0;j<4;j++) line('M92 '+(46+6*j)+'l16 -4',ink,2.6);
  box(30,23,140,22,5,frame,4);
  glazeMark(100,34,.91);
  for (const x of [45,155]) stud(x,34,6,'steel');
  at(100,11,[-13,10,3,-5,15,-16][port],1,()=>{
    rod('M-47 0H47','steel',7);
    for (const x of [-47,47]) stud(x,0,8,trim);
    box(-12,-8,24,16,3,primary);
  });
}

const draws = { furnace, anvil, crafting_table: craft, fletching_bench: fletch, range: stove,
  surplus_tray: tray, kopitiam_table: kopi, pottery_wheel: wheel, tea_counter: tea, paper_press: paper };
const scratch=mkdtempSync('/dev/shm/port-workshops-');
try {
  const svg=scratch+'/art.svg', png=scratch+'/art.png';
  for ([port,town] of Object.keys(ports).entries()) {
    [primary,trim,frame,glaze]=ports[town];
    const dir=fileURLToPath(new URL('../../assets/overseas/'+town+'/',import.meta.url));
    mkdirSync(dir,{recursive:true});
    for (const [id,draw] of Object.entries(draws)) {
      art='';
      draw();
      writeFileSync(svg,'<svg xmlns="http://www.w3.org/2000/svg" width="250" height="250" viewBox="-25 -35 250 250"><defs>'
        +defs+'</defs><g stroke-linecap="round" stroke-linejoin="round">'+art+'</g></svg>');
      execFileSync('inkscape',[svg,'--export-type=png','--export-width=750','--export-filename='+png],{cwd:scratch,stdio:'pipe'});
      execFileSync('magick',[png,'-trim','+repage','-resize','180x180','-define','webp:lossless=true',dir+id+'.webp'],{cwd:scratch});
    }
  }
} finally {
  rmSync(scratch,{recursive:true,force:true});
}
