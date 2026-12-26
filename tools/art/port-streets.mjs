// Regenerate the 24 local street props with node tools/art/port-streets.mjs.
// Inked silhouettes and the brightest faces stay clear at one-tile map size.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ink = '#252439', cream = '#fff3c9', gold = '#ffd567', pearl = '#fffbec';
const colours = {
  bronze: 'ffd494 d38646 8c4730 512634', timber: 'e5ad6e 995a3d 743438 432033',
  slate: 'a1c2cc 55637b 34304b 1d2135', steel:'fbffff bcddea 749abb 455277',
  china:'ffffff eae8d7 b7d7dd 668697', plaster:'fffcea ffedba ddac72 9a5849',
  night: '3c6590 29395f 182846 12192b', reed: 'e4eb80 82bc49 23925b 1b4f54',
  vine:'f5ff80 9bc43c 429949 176160', leaf:'89e8ad 27976d 176556 153948',
  rose: 'fff2dc ff8bbd ed3286 9c1c5d', cherry:'ffc7a7 ff4d71 d51c47 752542',
  coral: 'ffed8b fe9853 e04444 9d2149', orchid: 'ffe3fd f5a5e6 be50c8 632378',
  gold: 'ffffc9 ffd64c f49c25 9e4932', brass: 'fff5af e6b148 a66331 73363a',
  cobalt: '87cdea 2868ac 213e80 17264d', jade: 'baffde 51b699 207778 17415c',
  ocean: '8aefff 2aaccc 146299 23365b', emerald: 'abef95 319464 176457 152e47',
  vermilion: 'ff9c79 ee5738 c03132 78243d', brick:'ffb582 e06a43 b63f35 702b34',
  glow:'ffffff fff7b5 ffd75f f48821', ruby:'ffd493 ff6453 c62547 801636',
  purple:'c7bcff 8863cd 5b3995 352864',
};
const defs = Object.entries(colours).map(([id,stops])=>{
  const strip = stops.split(' ').map((c,i)=>'<stop offset="'+[0,.32,.71,1][i]+'" stop-color="#'+c+'"/>').join('');
  return '<linearGradient id="'+id+'" x2=".18" y2="1">'+strip+'</linearGradient>'+
    '<radialGradient id="'+id+'R" cx=".38" cy=".28" r=".86">'+strip+'</radialGradient>';
}).join('')+`
  <linearGradient id="eave" x2="0" y2="1">
    <stop stop-color="#211c37" stop-opacity=".73"/>
    <stop offset="1" stop-color="#371937" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="turn" x2="1" y2="0">
    <stop stop-color="#ffebbc" stop-opacity=".5"/>
    <stop offset=".23" stop-color="#ffeecc" stop-opacity="0"/>
    <stop offset=".65" stop-color="#211c37" stop-opacity=".06"/>
    <stop offset=".92" stop-color="#211c37" stop-opacity=".55"/>
    <stop offset="1" stop-color="#1e263f" stop-opacity=".28"/>
  </linearGradient>
  <radialGradient id="contact" cx=".5" cy=".5" r=".5">
    <stop stop-color="#160e25" stop-opacity=".88"/>
    <stop offset=".76" stop-color="#201027" stop-opacity=".55"/>
    <stop offset="1" stop-color="#351736" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="pane" x2=".18" y2="1">
    <stop stop-color="#111d3c"/>
    <stop offset=".35" stop-color="#23537c"/>
    <stop offset=".72" stop-color="#4ca7b1"/>
    <stop offset="1" stop-color="#245882"/>
  </linearGradient>`;
const paint = v => (v==='none' || v.startsWith('#')) ? v : 'url(#'+v+')';
let svg;
function shape(tag, attrs, c, w, s) {
  svg+='<'+tag+' '+attrs+' fill="'+paint(c)+'" stroke="'+paint(s)+'" stroke-width="'+w+'"/>';
}
function p(d,c,w=3.3,s=ink) { shape('path','d="'+d+'"',c,w,s); }
function l(d,c=cream,w=2) { p(d,'none',w,c); }
function oval(x,y,rx,ry,c,w=0,s=ink) {
  shape('ellipse','cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"',c,w,s);
}
function rect(x,y,width,height,c,r=2,w=3.2,s=ink) {
  shape('rect','x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" rx="'+r+'"',c,w,s);
}
function at(x,y,draw,k=1,a=0,v=k) {
  svg+='<g transform="translate('+x+' '+y+') rotate('+a+') scale('+k+' '+v+')">';
  draw();
  svg+='</g>';
}
function pair(draw) { draw(); at(200,0,draw,-1,0,1); }
function stud(x,y,r=4,c='goldR') {
  oval(x,y,r,r,c,1.8);
  oval(x-r*.24,y-r*.3,r*.28,r*.18,pearl);
}
function repeat(n,x,y,step,draw) {
  for (let i=0;i<n;i++) at(x+i*step,y,()=>draw(i));
}
function diamond(x,y,k=1,c='gold') {
  at(x,y,()=>{
    p('M0 -10L8 0L0 10L-8 0Z',c,1.7);
    p('M0 -6L0 2L-5 0Z',cream,0);
  },k);
}
function rail(x,y,width,c='brass') {
  rect(x,y,width,8,c,3,2.5);
  rect(x+1,y+1,width-2,6,'turn',2,0);
  l('M'+(x+4)+' '+(y+2)+'h'+(width-11),cream,1.7);
}
function crown(x,y,k=1) {
  at(x,y,()=>{
    p('M-23 -11L-11 -6L0 -18L11 -6L23 -11L17 9H-17Z','gold',3);
    rect(-19,6,38,6,'brass',2,2);
    diamond(0,-2,.63,'ruby');
    for (const [a,b] of [[-22,-11],[0,-18],[22,-11]]) stud(a,b,3);
  },k);
}
function anchor(x,y,k=1) {
  at(x,y,()=>{
    oval(0,-13,5,5,'none',3.5,gold);
    l('M0 -8V16M-10 -4H10M-17 5Q0 28 17 5',gold,4);
    p('M-20 0L-9 5L-18 11ZM20 0L9 5L18 11Z',cream,0);
  },k);
}
function crossing(x,y,k=1) {
  at(x,y,()=>{
    p('M-19 -19Q-9 -17 0 -5Q9 -17 19 -19L5 0L20 18L0 6L-20 18L-5 0Z','brass',2.8);
    diamond(0,0,.8,'gold');
  },k);
}
function wheel(x,y,k=1) {
  at(x,y,()=>{
    oval(0,0,17,17,'night',3);
    oval(0,0,14,14,'none',2.7,gold);
    for(let i=0;i<4;i++) at(0,0,()=>l('M0 -14V14',cream,2),1,i*45);
    stud(0,0,5,'rubyR');
  },k);
}
function rosette(x,y,k=1) {
  at(x,y,()=>{
    for(let i=0;i<6;i++) at(0,0,()=>oval(0,-9,4.8,8,'china',1.4,'#1c4783'),1,60*i);
    stud(0,0,5);
  },k);
}
function awning(x,y,n,colour) {
  repeat(n,x,y,14,()=>{
    p('M-7 0H7L0 12Z',colour,1.9);
    oval(0,4,1.7,1.7,ink);
  });
}

// Each exchange has its own profile above a glazed teller window.
// The coin badge, service bell and small stacks tie the street read together.
function coin(x,y,r=23) {
  at(x,y,()=>{
    oval(3,6,30,31,'contact');
    oval(0,4,24,24,'bronzeR',4);
    for(let i=-3;i<=3;i++) at(0,3,()=>l('M0 20v3',gold,1.8),1,i*16);
    oval(0,0,24,24,'goldR',3.6);
    oval(0,0,18,18,'brass',2.4,'#904328');
    oval(1,2,16,15,'goldR');
    l('M-20 -4Q-15 -19 -2 -20M3 -20L8 -19',pearl,2.4);
    l('M3 20Q14 18 19 7',gold,2);
    diamond(0,0,1.38,'brass');
    diamond(0,0,.72,'night');
  },r/24);
}
function boothGlass(x,y,w,h) {
  at(x,y,()=>{
    // Dark lintel and two reveals set the glazing behind the outer wall.
    rect(-2,-2,114,58,'brass',4,3);
    rect(1,1,108,50,'night',2,2);
    p('M2 2L10 9V39L2 45Z','timber',1.5);
    p('M108 2L100 9V39L108 45Z','bronze',1.5);
    rect(9,8,92,34,'pane',1,2.2);
    p('M10 28L31 9H40L10 38ZM44 9H49L16 39H11ZM64 9H74L42 39H32ZM98 9H100V14L74 39H67Z','#82d6cf',0);
    l('M10 19H100M18 9V39M92 9V39','#213758',2);
    l('M11 20H98','#9debe5',1.2);
    for(const x of [26,80]) {
      rect(x,4,6,40,'brass',1,1.9);
      l('M'+(x+1.5)+' 8v32',cream,1.3);
    }
    rect(2,2,106,15,'eave',1,0);
    // Projecting wooden counter, polished lip and cast shadows of the till.
    rect(-4,50,118,12,'eave',1,0);
    p('M7 39H103L117 50H-7Z','bronze',2);
    l('M0 46H109M4 43H104','#773441',1.3);
    oval(60,46,31,5,'contact');
    oval(18,46,15,4,'contact');
    for(const [x,n] of [[43,3],[58,5],[72,2]]) {
      for(let i=0;i<n;i++) oval(x,45-4*i,7,3.4,'gold',1.3);
      oval(x-1,48-4*n,5,1.4,cream);
    }
    p('M7 45Q10 42 10 40Q17 26 24 40L27 45Z','goldR',1.8);
    stud(17,34,2.5);
    rail(5,44,24,'timber');
    rail(-8,49,126,'bronze');
    l('M-4 51H87M95 51H108',pearl,1.6);
  },w/110,0,h/56);
}
function pillar(x,y,h,c) {
  rect(x-7,y,14,h,c,2,3);
  rect(x-6,y+1,12,h-2,'turn',1,0);
  rect(x-6,y+7,12,9,'eave',0,0);
  rect(x-8,y+h-13,16,7,c,2,1.8);
  l('M'+(x-3)+' '+(y+9)+'v'+(h-18),cream,2.3);
  rail(x-11,y,22);
  rail(x-11,y+h-8,22);
}
// Foreshortened right wall with a shaded louvre, returning cornice and plinth.
function returnWall(x,y,h,c,trim) {
  svg+='<g transform="translate('+x+' '+y+') skewY(-28)">';
  rect(0,0,21,h,c,1,3.8);
  rect(1,2,19,h-4,'turn',0,0);
  rect(1,6,19,14,'eave',0,0);
  rect(3,18,14,28,'night',2,1.8);
  for(let y=21;y<44;y+=6) l('M5 '+y+'h10',trim,2.5);
  rail(-1,-2,24,trim);
  rail(-2,h-8,25,trim);
  svg+='</g>';
}
function exchange(t) {
  switch(t) {
    case 0: // JB, white stucco and royal-blue domed pavilion
      returnWall(169,72,104,'bronze','plaster');
      rect(24,167,152,18,'slate',6);
      rect(29,72,142,99,'plaster',4,4);
      rect(30,72,139,23,'eave',0,0);
      rect(44,137,112,26,'china',2,2);
      p('M40 63C34 36 68 26 99 9Q167 34 160 63Z','cobalt',4);
      p('M40 63C34 36 68 26 99 9Q167 34 160 63Z','turn',0);
      pair(()=>{
        l('M50 56Q60 33 98 14M72 57Q75 32 99 14',gold,2.4);
        l('M45 60H82M54 49H76','#284472',3);
        pillar(39,74,96,'china');
        rect(26,48,23,27,'china',4);
        rect(32,54,9,15,'night',4,2);
        p('M21 49L37 32L54 49Z','cobalt');
        stud(37,32,4);
      });
      stud(100,9,6);
      rail(20,63,160);
      p('M53 124V85Q100 54 147 85V124Z','cobalt',3);
      l('M56 85Q100 59 144 85',cream,3);
      boothGlass(53,87,94,51);
      repeat(7,64,155,12,()=>diamond(0,0,.7,'cobalt'));
      rail(22,169,156,'china');
      coin(100,58);
      break;
    case 1: // Melaka Red Square, stepped gable and white cornices
      rect(26,171,151,14,'slate',5);
      p('M111 16L125 10L188 67H98Z','timber',4);
      p('M113 16L124 11L151 36L134 45Z','brick',2);
      l('M119 14L142 37M139 34L170 61M161 47L183 66','#ffb18e',2);
      returnWall(166,73,103,'timber','china');
      p('M23 176V68H39V53H58V35H76V16H114V35H132V53H151V68H166V176Z','brick',4);
      for(const [x,y,w] of [[77,21,36],[59,39,72],[40,57,110],[24,73,142]]) {
        rect(x,y,w,11,'eave',0,0);
        l('M'+(x+3)+' '+(y+9)+'h8m'+(w-22)+' 0h7','#f49e69',1.8);
      }
      l('M18 71H41V55H60V37H78V18H112V37H130V55H149V71H171',ink,10);
      l('M18 71H41V55H60V37H78V18H112V37H130V55H149V71H171',cream,5);
      rail(22,77,146,'plaster');
      rect(24,84,141,17,'eave',0,0);
      for(const x of [34,155]) pillar(x,85,84,'plaster');
      repeat(5,54,144,19,()=>{
        rect(0,0,14,18,'timber',2,1.8,cream);
        rect(3,4,10,13,'brick',1,0);
        l('M4 15V5H10','#ffb487',1.5);
      });
      boothGlass(46,85,98,54);
      rail(15,165,160,'plaster');
      coin(95,53,20);
      wheel(176,138,.66);
      break;
    case 2: // Penang, a tiled Straits shopfront with louvred shutters
      returnWall(171,77,95,'emerald','jade');
      rect(19,168,162,14,'jade',4);
      rect(28,37,144,131,'jade',3,4);
      p('M23 48L23 20L47 33Q69 33 100 6Q132 34 153 33L177 20V48Z','china',4);
      l('M24 24L45 37Q72 37 100 12Q130 36 156 37L176 25','#3571a8',3);
      pair(()=>{rosette(47,37,.63);pillar(36,81,87,'jade');});
      p('M31 47H169L190 77Q100 89 10 77Z','vermilion',4);
      l('M25 60H175M17 71H182','#8a3038',2.6);
      repeat(11,30,50,14,i=>{
        l('M0 1L'+(i-5)*2.4+' 27','#7e2838',3.4);
        l('M3 1L'+((i-5)*2.4+3)+' 25','#ffb666',1.8);
      });
      rail(12,76,176);
      rect(28,84,144,22,'eave',0,0);
      boothGlass(53,85,94,56);
      pair(()=>{
        rect(15,90,26,49,'emerald');
        repeat(2,23,147,17,()=>rosette(0,0,.49));
        rect(19,94,18,40,'night',1,1.5);
        for(let y=95;y<134;y+=7) rect(20,y,16,5,'jade',1,0);
      });
      repeat(5,62,155,19,()=>rosette(0,0,.64));
      coin(100,42,21);
      break;
    case 3: // Barelang cable fan above a corrugated port cabin
      p('M20 66L55 50H184V155L160 178H20Z','slate',4);
      returnWall(160,68,110,'slate','vermilion');
      rect(19,69,141,107,'ocean',6,4);
      rect(21,78,137,19,'eave',1,0);
      rect(18,149,145,29,'vermilion');
      repeat(10,27,151,14,()=>{
        l('M0 2V21','#882139',3);
        l('M3 2V18','#ffa273',2);
      });
      for(const x of [22,154]) rect(x,78,6,72,'steel',1,2);
      for(const x of [21,42,65,120,141,166]) l('M89 13L'+x+' 65',ink,3);
      p('M59 73L82 4H96L117 73H104L89 26L74 73Z','china',4);
      rect(10,61,161,17,'vermilion',4);
      l('M18 66H163',cream,3);
      boothGlass(34,81,109,59);
      coin(89,61,22);
      oval(155,141,21,21,'vermilion',3);
      oval(155,141,17,17,'night',2);
      anchor(155,141,.82);
      rail(17,171,144,'steel');
      break;
    case 4: // Penyengat ochre pavilion, sea-green ridges, fretwork
      returnWall(170,64,95,'bronze','emerald');
      rect(32,156,137,14,'night',1,2);
      pair(()=>{pillar(49,146,41,'timber');pillar(25,147,33,'bronze');});
      rect(29,58,142,94,'gold',3,4);
      rect(31,62,138,32,'eave',0,0);
      rect(23,139,155,22,'emerald');
      repeat(6,39,150,24,()=>diamond(0,0,.78));
      pillar(42,68,78,'emerald');pillar(158,68,78,'emerald');
      boothGlass(55,83,90,49);
      p('M9 61Q41 44 57 21H144Q159 46 191 61Z','emerald',4);
      p('M9 61Q41 44 57 21H144Q159 46 191 61Z','turn',0);
      l('M42 39H159M31 50H170','#184552',2.5);
      l('M41 41H158M31 52H170','#78ca9b',1.8);
      pair(()=>l('M23 59Q51 48 66 25M51 59L80 24',gold,3));
      p('M50 24L100 -2L150 24Z','gold',3);
      rail(44,18,112,'jade');
      stud(100,-2,6);
      rail(8,58,184);
      awning(16,65,13,'plaster');
      coin(100,48,20);
      break;
    case 5: // Riau crossing finials, songket diamond band, timber stilts
      returnWall(170,73,91,'timber','bronze');
      rect(26,150,148,25,'timber');
      repeat(5,37,173,31,()=>rect(-5,-7,10,18,'bronze'));
      rect(29,58,142,97,'bronze',3,4);
      rect(31,81,138,24,'eave',0,0);
      rect(43,136,114,22,'timber',2,2);
      l('M46 137H154M47 155H153','#e99c58',2);
      pair(()=>pillar(40,79,83,'vermilion'));
      boothGlass(52,82,96,51);
      rail(17,158,166);
      repeat(6,58,146,17,()=>diamond(0,0,.74));
      p('M9 38Q100 71 191 38L178 82H22Z','vermilion',4);
      pair(()=>{l('M13 45L24 76H48',gold,3);crossing(16,43,.54);});
      p('M37 78Q65 48 100 7Q133 48 163 78Z','emerald',4);
      p('M100 7Q133 48 163 78H100Z','leaf',1.8);
      l('M77 41H123M64 56H136M50 70H150','#134156',3);
      l('M77 44H123M64 59H136M50 73H150','#80ca96',1.8);
      l('M40 78L100 15L160 78',gold,4);
      crossing(100,12);
      awning(29,76,3,'gold');awning(143,76,3,'gold');
      coin(100,57,21);
      break;
  }
}

// Keep the middle 132 x 42 of each direction board free for a label.
function sign(t) {
  switch(t) {
    case 0:
      rect(87,85,26,89,'cobalt',5);
      rail(81,144,38);
      rect(71,164,58,16,'steel',3);
      p('M11 55H61Q100 20 139 55H189V121H137Q100 141 63 121H11Z','cobalt',5);
      rect(18,62,164,52,'night',10,2.8,gold);
      l('M23 78Q23 67 32 67H166Q176 67 176 78','#162340',4);
      l('M32 109H168','#7594ac',2);
      crown(100,45,1.35);
      pair(()=>{stud(27,88,4);stud(89,156,3);});
      break;
    case 1:
      pair(()=>{pillar(42,89,87,'brick');rect(24,166,36,14,'plaster');});
      p('M17 121V50H48V39H73V24H127V39H152V50H183V121Z','brick',5);
      l('M14 51H48V40H72V25H128V40H152V51H186',cream,5);
      rect(26,61,148,48,'#77293a',5,2.5,cream);
      rect(28,63,144,13,'eave',3,0);
      l('M31 105H169','#ef9563',1.8);
      rail(11,115,178,'china');
      wheel(100,41,.96);
      break;
    case 2:
      pillar(11,30,136,'jade');
      rect(0,164,25,14,'slate');
      l('M12 67Q61 60 66 29M11 28H182',ink,11);
      l('M12 67Q61 60 66 29M11 28H182','#89c8a2',4);
      for(const x of [47,150]) l('M'+x+' 32v32',ink,5);
      p('M22 56H168L186 86L168 117H22Z','timber',4);
      p('M29 64H165L177 86L165 108H29Z','night',2.5,gold);
      l('M32 104H162L172 86','#7098a8',2);
      rosette(10,27,1.06);
      for(const x of [43,149]) {
        stud(x,118,6,'rubyR');
        l('M'+x+' 125l-3 13m5 -13l4 13','#ca3333',4);
      }
      break;
    case 3:
      rect(83,59,34,108,'steel',3);
      rect(84,127,32,19,'vermilion');
      rect(70,163,60,18,'slate');
      p('M25 53H176L203 88L174 124H25L-3 88Z','ocean',5);
      p('M29 62H172L191 88L172 114H29L9 88Z','night',2.8,cream);
      l('M34 109H169L183 88','#6698bf',2.4);
      pair(()=>l('M31 77L20 88L31 99',gold,4));
      oval(100,42,26,26,'vermilion',4);
      oval(100,42,20,20,'night',2);
      anchor(100,42,.86);
      break;
    case 4:
      pair(()=>{pillar(37,73,98,'timber');rect(24,161,26,14,'bronze');});
      rect(17,54,166,67,'emerald',8,4);
      rect(25,62,150,52,'night',6,2.6,gold);
      rect(27,64,146,16,'eave',2,0);
      l('M33 110H166','#7594ac',2);
      p('M6 51L59 22H139L194 51Z','emerald',4);
      pair(()=>l('M23 49L68 25M55 49L80 25',cream,2.8));
      rail(47,17,106);
      rail(3,49,194);
      awning(30,120,11,'gold');
      diamond(100,36,1.48);
      break;
    case 5:
      rect(89,100,22,74,'timber');
      rect(76,162,48,16,'bronze');
      p('M0 35Q99 77 200 35L182 69V118Q100 151 18 118V69Z','vermilion',4);
      rect(16,62,168,52,'night',8,3,gold);
      rect(18,64,164,14,'eave',4,0);
      l('M24 110H176','#7594ac',2);
      pair(()=>{crossing(17,40,.86);stud(25,87,4);});
      crossing(100,44,1.27);
      repeat(5,64,124,18,()=>diamond(0,0,.74));
      break;
  }
}

function base(c) {
  p('M79 171L91 146H109L121 171V181H79Z',c,4);
  l('M91 157L85 171',cream,3);
  rect(73,173,54,13,'slate',4);
  rail(79,165,42);
  diamond(100,156,.62);
}
function glass(x,y,k=1,c='slate') {
  at(x,y,()=>{
    p('M-25 -15L-16 27H16L25 -15Z','glowR',4);
    p('M-25 -15L-16 27H16L25 -15Z','turn',0);
    p('M-22 -11H22L20 1H-20Z','eave',0);
    l('M-14 -4L-11 10',pearl,3);
    l('M-8 -16L-5 28M9 -16L6 28','#a45728',2.5);
    p('M-31 -14L0 -39L31 -14Z',c,4);
    l('M-17 -17L0 -32L16 -18',gold,2.8);
    rail(-31,-17,62);
    rail(-19,25,38,c);
    stud(0,-39,5);
  },k);
}
function lamp(t) {
  switch(t) {
    case 0:
      pillar(100,51,106,'cobalt');
      pair(()=>{
        l('M100 119Q94 90 70 89Q53 88 54 69',ink,10);
        l('M100 119Q94 90 70 89Q53 88 54 69',gold,3.5);
        glass(54,52,.74,'cobalt');
      });
      base('cobalt');
      crown(100,42,1.08);
      rail(83,114,34);
      break;
    case 1:
      rect(105,26,13,137,'slate');
      l('M111 72Q76 70 75 30M113 31Q70 -3 39 26Q26 41 41 43Q51 42 47 32M67 17V34',ink,8);
      l('M111 31Q73 0 39 26M110 77V151','#e3af7a',2.7);
      at(11,0,()=>base('brick'));
      wheel(111,60,.9);
      stud(111,26,8);
      glass(67,65,1.1,'vermilion');
      stud(67,107,5,'rubyR');
      break;
    case 2:
      pillar(98,45,119,'jade');
      base('jade');
      pair(()=>{
        l('M100 48Q64 16 36 39L48 21M47 35V59',ink,8);
        l('M97 46Q60 19 39 37',gold,3);
        oval(47,81,25,30,'rubyR',3.8);
        oval(47,81,24,29,'turn');
        oval(47,81,15,30,'none',2.4,gold);
        l('M31 67L27 76M27 85L29 92',cream,2.5);
        l('M47 55V105M24 80H70','#ffcb64',2.4);
        rail(33,49,28);
        rail(33,105,28);
        stud(47,115,5);
        for(const x of [43,47,51]) l('M'+x+' 119v15','#d53153',3);
      });
      rosette(100,37,1.32);
      break;
    case 3:
      p('M78 58L65 174H135L122 58Z','china',4);
      p('M76 76L125 85L128 111L73 102ZM70 128L131 137L133 161L67 152Z','vermilion',2.8);
      p('M78 58L65 174H135L122 58Z','turn',0);
      rect(80,59,41,15,'eave',0,0);
      l('M119 68L128 164','#7b3944',4);
      rect(77,16,46,43,'glowR',4);
      p('M68 20L100 -1L132 20Z','vermilion',4);
      l('M90 21V59M111 21V59',ink,3);
      for(const x of [64,77,123,136]) l('M'+x+' 39v20',ink,4);
      rail(58,36,84,'steel');
      rail(55,55,90,'slate');
      rail(58,170,84,'slate');
      oval(100,121,17,17,'night',3);
      anchor(100,121,.75);
      stud(100,-2,5);
      break;
    case 4:
      rect(92,89,16,79,'emerald');
      base('emerald');
      rail(83,112,34);
      p('M68 39Q100 12 132 39V82L109 105H91L68 82Z','glowR',4);
      p('M68 39Q100 12 132 39V82L109 105H91L68 82Z','turn',0);
      rect(70,44,60,17,'eave',0,0);
      l('M68 78L100 90L132 78M80 37L85 83L97 104M120 37L115 83L103 104','#925034',3.6);
      p('M59 40Q95 20 100 0Q107 21 141 40Z','emerald',4);
      rail(56,37,88);
      awning(65,43,6,'gold');
      stud(100,1,7);
      rail(82,99,36);
      break;
    case 5:
      pillar(100,82,79,'bronze');
      base('timber');
      p('M73 38H127L120 99H80Z','glowR',4);
      p('M73 38H127L120 99H80Z','turn',0);
      rect(77,49,46,17,'eave',0,0);
      l('M82 44L100 84L118 44M80 85L100 60L120 85','#b05236',3.4);
      p('M46 19Q100 44 154 19L133 49H67Z','vermilion',4);
      p('M67 47L100 7L133 47Z','emerald',3);
      crossing(100,9,.84);
      diamond(100,35,.84);
      pair(()=>{
        crossing(54,23,.69);
        l('M57 35V71',ink,4);
        diamond(57,76,.9);
        l('M55 84L52 97M59 84L62 97','#d83344',4);
      });
      rail(75,95,50);
      diamond(100,122,.9);
      break;
  }
}

function twig(x,y,k,a,hue) {
  at(x,y,()=>{
    p('M0 14Q-22 19 -25 -1Q-33 -20 -9 -21Q5 -39 21 -19Q38 -9 24 7Q21 25 0 14Z','leafR',3.8);
    for(const [tx,ty,ang,c] of [[-2,-4,-59,'vine'],[5,2,55,'leaf'],[-7,10,-91,'leaf'],[8,15,74,'reed'],[-3,-5,8,'vine']]) {
      at(tx,ty,()=>{
        p('M0 2Q-20 -12 -1 -30Q17 -13 0 2Z',c,2.7);
        l('M0 0L-2 -21','#d1eb78',1.9);
      },.86,ang);
    }
    for(const [tx,ty,s] of [[-13,-7,.83],[9,-17,.94],[4,6,1.13]]) {
      at(tx,ty,()=>{
        for(let i=0;i<3;i++) at(0,0,()=>{
          p('M0 3Q-13 -3 -6 -12L1 -15Q12 -13 9 -5L0 3Z',hue+'R',1.9,'#6c2346');
          l('M-5 -8L-1 -11','#ffe2c5',1.8);
        },1,i*120);
        oval(0,0,3.8,3.8,cream);
        oval(.5,0,2,2,'#e3a023');
      },s,tx*3);
    }
  },k,a);
}
function planter(t) {
  switch(t) {
    case 0:
      p('M33 103Q24 141 72 161L67 179Q100 194 133 179L128 161Q176 142 167 103Z','china',4);
      p('M33 103Q24 141 72 161L67 179Q100 194 133 179L128 161Q176 142 167 103Z','turn',0);
      oval(100,114,69,23,'contact');
      rail(62,170,76,'cobalt');
      oval(100,104,73,17,'cobalt',4);
      pair(()=>{l('M47 125Q69 142 80 130M55 141Q66 151 76 152','#204982',4);});
      oval(100,140,25,22,'cobaltR',2);
      crown(100,142,.82);
      twig(98,52,1.42,8,'cherry');
      twig(53,87,1.16,-32,'rose');
      twig(143,82,1.26,22,'cherry');
      twig(94,95,1,8,'rose');
      break;
    case 1:
      p('M20 99L33 169L153 180L181 155L190 98Z','brick',4);
      p('M154 116L189 99L180 155L153 180Z','#883448',3);
      p('M15 93L151 104L190 80V103L154 125L15 114Z','plaster',3.5);
      p('M26 115L154 127V143L30 132Z','eave',0);
      l('M155 119L184 101','#b97654',4);
      l('M35 155L143 165',cream,4);
      repeat(4,51,139,27,()=>diamond(0,0,1.08,'china'));
      wheel(92,140,1.06);
      twig(49,80,1.13,-10,'coral');
      twig(85,61,1.16,29,'cherry');
      twig(147,57,1.19,-13,'coral');
      twig(138,95,1.11,41,'cherry');
      twig(86,101,.83,24,'coral');
      break;
    case 2:
      p('M57 92C74 123 20 127 74 181Q100 190 126 181C181 127 126 123 143 92Z','china',4);
      p('M57 92C74 123 20 127 74 181Q100 190 126 181C181 127 126 123 143 92Z','turn',0);
      oval(100,114,40,13,'contact');
      oval(100,96,51,14,'cobalt',4);
      rail(61,109,78,'jade');
      rail(66,174,68,'cobalt');
      l('M50 134Q100 151 150 134M55 152Q100 165 145 152','#295294',4);
      repeat(3,68,145,32,()=>rosette(0,0,1));
      twig(82,34,1.05,-24,'orchid');
      twig(123,52,1.17,24,'rose');
      twig(143,91,1.04,26,'orchid');
      twig(55,82,1,-8,'rose');
      twig(40,111,.78,-35,'orchid');
      twig(96,81,1.18,6,'rose');
      break;
    case 3:
      p('M1 94Q123 118 197 79L171 153Q137 185 52 171Z','ocean',4);
      p('M1 94Q123 118 197 79L171 153Q137 185 52 171Z','turn',0);
      p('M5 100Q126 124 194 86L187 106Q127 140 18 117Z','vermilion',3);
      l('M37 143Q107 160 177 135',cream,5);
      for(const x of [66,105,144]) {
        oval(x,133,13,13,'steel',3);
        oval(x,133,8,8,'night',1);
        l('M'+(x-4)+' 133l4 -4','#9be4ef',2);
      }
      anchor(107,132,.53);
      rail(51,171,106,'bronze');
      twig(142,63,1.21,20,'rose');
      twig(92,49,1.1,-2,'coral');
      twig(46,80,1,-27,'rose');
      twig(102,95,1.1,17,'cherry');
      break;
    case 4:
      p('M34 88L52 162Q100 184 148 162L166 88Z','brass',4);
      for(let i=0;i<4;i++) {
        at(100,104+i*14,()=>repeat(7,-54,0,18,n=>{
          p('M-9 0L0 -7L9 0L0 7Z',n%2?'bronze':'plaster',1.4);
        }),1-i*.08);
      }
      l('M40 113Q100 129 160 113M49 151Q100 166 151 151',ink,11);
      l('M40 113Q100 129 160 113M49 151Q100 166 151 151','#27875b',6);
      p('M34 88L52 162Q100 184 148 162L166 88Z','turn',0);
      oval(100,96,60,18,'contact');
      oval(100,90,69,16,'bronze',4);
      p('M46 92C12 -20 189 -24 154 91','none',11);
      l('M46 92C12 -20 189 -24 154 91',gold,5);
      twig(42,66,1.03,-20,'coral');
      twig(133,56,1.12,25,'orchid');
      twig(88,76,1.23,8,'rose');
      twig(157,90,.89,36,'rose');
      twig(57,113,.86,-30,'cherry');
      break;
    case 5:
      pair(()=>{rect(31,126,19,52,'bronze',3);rail(25,168,30);});
      p('M4 83Q94 136 196 83L166 154Q98 170 34 154Z','timber',4);
      p('M4 83Q94 136 196 83L166 154Q98 170 34 154Z','turn',0);
      l('M30 127Q96 160 170 127M37 150Q98 165 163 150','#532738',2.7);
      l('M11 94Q97 137 189 94',gold,6);
      pair(()=>{crossing(17,92,.91);diamond(48,134,.83);diamond(71,139,1);});
      diamond(100,142,1.36,'vermilion');
      twig(101,32,1.07,-7,'coral');
      twig(67,68,1.12,-15,'rose');
      twig(143,66,1.19,13,'coral');
      twig(110,94,.84,3,'cherry');
      break;
  }
}

const towns = ['johor_bahru','melaka','george_town','batam','tanjung_pinang','pekanbaru'];
const props = {bank_booth: exchange, sign, heritage_lamp: lamp, bougainvillea_pot: planter};
for(const [i,town] of towns.entries()) {
  const dir = new URL('../../assets/overseas/'+town+'/',import.meta.url);
  mkdirSync(dir,{recursive:true});
  for(const [id,draw] of Object.entries(props)) {
    svg = '';
    draw(i);
    const doc='<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="-40 -40 280 280">'+
      '<defs>'+defs+'</defs><g stroke-linecap="round" stroke-linejoin="round">'+svg+'</g></svg>';
    const png=execFileSync('inkscape',['--pipe','--export-type=png','--export-filename=-','--export-width=1280'],{input:doc});
    execFileSync('magick',['png:-','-trim','+repage','-resize','204x204','-bordercolor','none','-border','2',
      '-define','webp:lossless=true',fileURLToPath(new URL(id+'.webp',dir))],{input:png});
  }
}
