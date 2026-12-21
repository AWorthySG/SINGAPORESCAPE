// Original expedition equipment and fieldwork fittings. Render with Node,
// Inkscape and ImageMagick 7. Only the resulting 160 px stickers ship.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { expeditionReward } from '../../src/data/expeditionRewards.js';
import { fieldGearId } from '../../src/data/fieldMaterials.js';

const ink = '#20213b', gold = '#ffdf73', light = '#fff9d7', ice = '#c6fff6';
const colours = {
  brass: 'fffac4 ffc857 c57423 733035',
  gold: 'fffeda ffee7c f59621 ae4120',
  steel: 'ffffff c2edff 679cbd 373663',
  blue: '8aebf3 4272a1 203966 251734',
  plum: 'febed6 b6649d 7b417c 3d264e',
  mint: 'fffec6 4af9cc 05aba6 174375',
  emerald: 'e6ffaf 70ca49 237d58 122e4a',
  teal: 'a1fff6 27b8bc 207092 213963',
  flame: 'fff4ab ff9933 e3411c 841939',
  scarlet: 'ffce91 fb6377 ce2457 7a1240',
  pink: 'ffebdb ffabc8 e84e87 99295d',
  bronze: 'ffd395 c87543 714043 35182f',
  leather: 'bbad72 706643 474535 272039',
  iron: 'd7e2d8 798da4 414269 222337',
  purple: 'ffe7ec ab85ef 6634a3 342468',
};
const defs = Object.entries(colours).map(([id, stops]) => {
  const s = stops.split(' ').map((c,i) => '<stop offset="'+[0, .34, .7, 1][i]+'" stop-color="#'+c+'"/>').join('');
  return '<linearGradient id="'+id+'" x2=".27" y2="1">'+s+'</linearGradient>'
    + '<radialGradient id="'+id+'R" cx=".36" cy=".28" r=".8">'+s+'</radialGradient>';
}).join('');
let art;
const paint = c => c.startsWith('#') || c === 'none' ? c : 'url(#'+c+')';
const style = (c,w,s) => 'fill="'+paint(c)+'" stroke="'+paint(s)+'" stroke-width="'+w+'"';
const path = (d,c,w=4,s=ink) => art += '<path d="'+d+'" '+style(c,w,s)+'/>';
const line = (d,c=light,w=2) => path(d,'none',w,c);
const oval = (x,y,a,b,c,w=0,s=ink) => art += '<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" '+style(c,w,s)+'/>';
const bead = (x,y,r,c='goldR',w=2) => {
  oval(x,y,r,r,c,w);
  oval(x-r*.27,y-r*.32,r*.26,r*.19,light);
};
function at(x,y,a,k,draw,sy=k) {
  art += '<g transform="translate('+x+' '+y+') rotate('+a+') scale('+k+' '+sy+')">';
  draw();
  art += '</g>';
}
function pair(draw) {
  draw();
  at(200,0,0,-1,draw,1);
}
function glint(x,y,k=1) {
  at(x,y,8,k,()=>path('M0 -12Q1 -2 8 0Q1 1 0 12Q-1 1 -8 0Q-1 -2 0 -12Z',light,1.5,'#ffa220'));
}
function leaf(x,y,a,k,c='emerald') {
  at(x,y,a,k,()=>{
    path('M0 0Q-27 -16 -2 -51Q21 -13 0 0Z',c,2.5);
    path('M0 -4Q-16 -19 -3 -42Q-8 -17 0 -4Z','#bdfa93',0);
    line('M0 0Q-4 -16 -2 -32M-2 -12L7 -22M-3 -18L-10 -25','#164954',1.4);
  });
}
function cord() {
  const d='M98 101 C89 74 12 88 28 42 C40 1 125 4 162 30 C211 66 125 74 98 101';
  line(d,ink,15); line(d,'bronze',9); line(d,gold,2);
  for(const [x,y] of [[30,38],[40,28],[54,21],[149,24],[163,31],[173,43],[35,66],[161,62]]) bead(x,y,6);
  oval(100,80,12,19,'brass',3); oval(100,78,5,12,ink);
}
function band() {
  const d='M61 83C-17 151 85 226 148 151C184 107 141 67 119 87';
  line(d,ink,35); line(d,'brass',27); line(d,'gold',14);
  line('M30 129Q31 151 46 164M77 176Q113 180 137 149M151 130L155 119',light,3);
  line('M48 111L34 107M44 120L27 116M150 103L166 106','#7f3c39',3);
}
function changi() {
  cord();
  at(94,127,12,.95,()=>{
    path('M-52 -30H52L42 37L0 55L-42 37Z','blue',5);
    path('M-44 -28H44L33 32L0 45L-33 32Z','teal',3);
    path('M-21 21C-37 -1 0 -10 -5 -34Q12 -31 9 -6Q21 -10 22 -15C39 16 9 35 0 34Q-16 34 -21 21Z','mintR',2.5);
    path('M-9 24Q-15 11 5 -2Q3 7 12 12Q20 30 0 32Z',ice,0);
    pair(()=>{
      path('M-61 -29L-46 -32L-32 33L-41 43Z','gold',3);
      line('M-49 -18L-40 20',light);
      bead(-39,34,6);
    });
    path('M-64 -32L-49 -43L-31 -48L-14 -58H14L31 -48L49 -43L64 -32L50 -25H-50Z','blue',4);
    line('M-50 -33Q0 -46 50 -33',gold,4);
    path('M-45 42L-32 32L0 40L32 32L45 42L10 52L0 64L-10 52Z','brass');
    bead(0,46,9,'mintR');
    bead(0,-40,7);
  });
}
function haw_par() {
  band();
  at(114,72,-12,1,()=>{
    pair(()=>{
      bead(-46,-28,24,'goldR',4);
      bead(-47,-28,14,'scarletR');
    });
    path('M-60 -6Q-53 -47 0 -48Q55 -47 60 -6L70 13L56 14L62 30L30 36L12 52H-12L-30 36L-62 30L-56 14L-70 13Z','flameR',5);
    pair(()=>{
      path('M-54 -14L-18 -2L-38 -22L-20 -17L-32 -40L-43 -31L-37 -23L-52 -27Z',ink,0);
      path('M-53 -6Q-23 0 -10 11Q-45 31 -53 -6Z',light,2.8);
      bead(-30,8,9,'mintR');
      path('M-60 29L-41 20Q-24 15 0 25L0 45Q-27 50 -35 31Z',light,2.7);
      line('M-10 34L-24 32M-12 38L-26 41',ink,1.9);
    });
    path('M-19 -37H19L6 -31L4 -23H15L2 -17L0 -2L-4 -16L-16 -23H-5L-7 -31Z',ink,0);
    path('M-13 19Q0 13 13 19L0 31Z','scarlet',3);
    bead(0,46,6);
  });
}
function fort() {
  cord();
  at(94,121,-15,1,()=>{
    oval(3,6,61,61,'bronze',5);
    bead(0,0,61,'brassR',4);
    bead(0,0,49,'blueR',3);
    for(let i=0;i<24;i++) at(0,0,15*i,1,()=>line('M0 -44v'+(i%3?4:10),gold,i%3?1.5:3));
    for(let i=0;i<4;i++) at(0,0,90*i,1,()=>path('M-10 -6L0 -32L10 -6Z','gold',2.4));
    at(0,0,51,1,()=>{
      path('M0 -45L11 0L0 44L-11 0Z','steel',3);
      path('M0 -45L11 0H-11Z','scarlet',2);
      line('M-6 -5L0 -34');
    });
    bead(0,0,8);
    for(let i=0;i<6;i++) at(0,0,60*i,1,()=>bead(0,-54,4,'steelR',1.4));
    line('M-56 3Q-57 -38 -20 -52',light,3);
  });
}
function macritchie() {
  path('M56 28Q40 52 52 73Q52 116 18 153L42 150L38 173L71 166L89 186L117 168L146 178L145 160L183 150Q149 102 155 50L122 32Z','teal',5);
  path('M94 55Q59 78 36 155L60 133L53 164L95 141L135 163L124 131L142 149L125 78Z','blue',3);
  line('M51 150Q95 111 133 151M74 142L90 156L108 142',gold,4);
  for(let i=0;i<4;i++) {
    const y=97-i*18;
    leaf(76,y,216,1.4-i*.05,i%2?'mint':'emerald');
    leaf(123,y,144,1.4-i*.05,i%2?'emerald':'mint');
  }
  path('M43 50Q50 11 92 19Q139 7 157 48L126 78L100 56L67 78Z','emerald',5);
  path('M56 37Q84 26 139 34L100 60Z','blue',3);
  line('M44 53L68 73L92 55M109 56L126 73L154 50',gold,4);
  bead(100,64,20,'goldR',3.5);
  path('M100 43Q72 75 100 78Q125 75 100 43Z','mintR',3);
  line('M94 58L91 66',light,3);
}
function tekong() {
  function boot() {
    path('M8 -63L62 -58L52 25L-3 39L-70 37L-70 20Q-70 4 -39 -1L-9 -11Z','leather',5);
    path('M4 -64L63 -62L61 -43L0 -46Z','emerald',4);
    path('M-69 24L-10 20L24 11L55 10L56 30L24 34L20 28L-4 40L-70 39Z','iron',4);
    for(let i=0;i<6;i++) line('M'+(-63+i*10)+' 30v7',ink,3);
    line('M-60 31L-14 30L18 20L46 19',gold,3);
    path('M-68 22Q-58 0 -34 3L-23 20Z','bronze',3);
    path('M32 -40L50 -38L48 9L25 11Z','bronze',2);
    for(let i=0;i<4;i++) {
      line('M'+(5-5*i)+' '+(-35+12*i)+'l26 6',gold,5);
      bead(31-5*i,-29+12*i,3);
    }
    line('M-58 10L-45 7',light,3);
  }
  at(94,73,11,.96,boot);
  at(110,132,-10,1.03,boot);
}
function jurong() {
  at(99,93,-23,1,()=>{
    for(let i=0;i<4;i++) at(-42+i*28,-42+(i===0?6:i===3?11:0),0,1,()=>{
      path('M-15 33V-17Q-14 -29 0 -29Q14 -28 15 -17V33Z','iron',4);
      path('M-15 20V2L15 1V20Z','flame',3);
      line('M-9 -8V-17Q-7 -23 1 -23',light,3);
    });
    path('M-55 -15H57L41 56H-46L-75 17Q-86 -13 -65 -16L-52 2Z','blue',4);
    path('M-56 47L46 45L49 75H-54Z','flame',5);
    line('M-46 54H39',gold,4);
    for(let i=0;i<5;i++) line('M'+(-32+i*13)+' 64l4 9',ink,4);
    for(let i=0;i<8;i++) at(0,16,i*45,1,()=>path('M-8 -24V-35H8V-24','brass',3));
    bead(0,16,27,'brassR',3);
    bead(0,16,19,'mintR',3);
    path('M4 -1L-10 18H0L-5 32L10 12H1Z',light,2);
  });
}
function buloh() {
  cord();
  at(105,117,7,.97,()=>{
    oval(0,5,56,58,'gold',5);
    oval(0,5,48,51,'emeraldR',3);
    pair(()=>{
      leaf(-45,46,-41,.96,'teal');
      leaf(-28,58,-59,.82,'mint');
      bead(-38,41,6);
    });
    oval(0,45,36,9,'tealR',2);
    line('M-12 43Q1 41 15 44',ice);
    line('M7 24L9 44M20 23L28 36L23 43',gold,3);
    path('M-58 -38L-18 -44L-19 -32Z','gold',3);
    path('M-8 29Q-40 18 -11 -4Q14 -21 -7 -26Q-24 -25 -21 -40Q-17 -53 -1 -52L28 -51L18 -45Q43 -27 11 -7L0 4L18 -4L47 29L32 25Q6 39 -8 29Z','steel',3.4);
    path('M-19 -41Q0 -61 28 -51L17 -45L35 -35L3 -38Z','blue',2);
    bead(-6,-38,5,'goldR');
    path('M-8 11Q8 -13 34 -1L57 29L35 25L40 33Q9 31 -8 11Z','blue',3);
    line('M3 8Q24 20 41 20M10 4L35 12',ice,2.4);
    bead(0,58,10,'mintR',3);
  });
}
function sentosa() {
  path('M98 74Q96 20 149 8L146 19L176 14L164 32Q164 54 98 74Z','scarlet',4);
  line('M100 74Q121 37 157 23',light,3);
  line('M120 48L127 29M134 36L151 37','#ad3641',2);
  path('M36 118Q55 52 92 53Q133 51 161 114Z','blue',4);
  path('M8 94Q35 124 89 75L107 75Q167 126 192 92L174 148Q108 190 24 149Z','blue',5);
  line('M15 105Q47 126 94 83L105 83Q152 127 185 105',gold,6);
  line('M27 144Q100 176 172 144','#faa84a',5);
  line('M29 142Q99 173 171 142',light,2);
  for (const x of [36,51,66,134,149,164]) bead(x,132,5);
  bead(100,121,32,'brassR',3);
  bead(100,121,25,'blueR',2);
  line('M100 108V141M87 116H113M80 125Q99 154 120 125',gold,6);
  oval(100,104,6,6,'none',4,gold);
  pair(()=>path('M77 132L78 118L90 126Z','gold',2));
}
function tunnels() {
  at(99,105,-11,.94,()=>{
    path('M-87 -5Q-110 -42 -59 -69Q-17 -94 38 -71L89 -36Q102 -26 85 -4L68 28H-70Z','blue',5);
    path('M-73 7L69 7L60 50H-65Z','scarlet',4);
    line('M-71 17L66 15M-65 39L55 38',gold,4);
    path('M-72 43Q-8 18 62 40L74 52Q49 89 -60 70Q-89 66 -72 43Z','iron',5);
    line('M-71 53Q-18 78 52 60',gold,4);
    line('M-55 42L-28 37',light,3);
    line('M-81 -24Q-36 -46 55 -29','#79c3d6',4);
    pair(()=>{
      bead(-60,24,8);
      path('M-18 -18L-60 -24L-51 -10L-35 -6L-41 0L-23 8Z','gold',3);
      line('M-53 -17L-28 -9',light,2);
    });
    path('M-22 28V-23Q-22 -40 0 -40Q22 -40 22 -23V28Z','brass',4);
    path('M-15 21V-20Q-15 -32 0 -32Q15 -32 15 -20V21Z','iron',3);
    bead(0,-18,7,'scarletR');
    bead(0,3,12,'mintR');
  });
}
function timah() {
  band();
  at(112,67,17,1.06,()=>{
    for(let i=0;i<8;i++) leaf(0,18,45*i,1.29,'emerald');
    for(let i=0;i<8;i++) at(0,5,45*i,1,()=>{
      path('M0 4Q-36 -18 -2 -62Q30 -29 0 4Z','pink',3.2);
      line('M-9 -24Q-14 -31 -4 -52',light,3);
      line('M0 -2Q6 -16 2 -33','#994861',2.2);
    });
    for(let i=0;i<6;i++) at(0,0,60*i,1,()=>bead(0,-23,8));
    bead(0,0,20,'brassR',2.7);
    path('M0 -17L14 -7L13 8L0 16L-13 8L-14 -7Z','scarlet',2);
    path('M0 -14L8 -5L-7 3L-11 -6Z',light,0);
    path('M-5 6L9 -3L7 5L0 11Z','#fa7287',0);
  });
}
// Fieldwork fittings include a waxed leather tool pouch. The item behind it
// stays visible, with a cooler metal finish on the clasp and fastenings.
function fitting() {
  at(151,149,14,.81,()=>{
    leaf(-27,-17,-57,.9,'emerald');
    leaf(21,-14,25,1,'mint');
    path('M-37 -25Q0 -39 37 -25L38 28Q0 40 -38 28Z','bronze',5);
    path('M-40 -30Q0 -41 40 -30L39 -3L0 12L-39 -3Z','emerald',4);
    line('M-34 -23Q0 -33 34 -23M-29 23Q0 30 29 23',gold,3);
    bead(0,4,15,'steelR',3);
    path('M-8 10L-2 -7L9 -11L4 5Z','scarlet',2);
    line('M-8 10L9 -11',light,2);
    glint(31,-24,.84);
  });
}
function render(draw,fieldwork) {
  art='';
  draw();
  glint(33,91,.87);
  glint(175,69,1);
  if(fieldwork) fitting();
  else glint(153,161,.73);
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="270" height="270" viewBox="-35 -35 270 270">'
    + '<defs>'+defs+'</defs><g stroke-linecap="round" stroke-linejoin="round">'+art+'</g></svg>';
  const png = execFileSync('inkscape',['--pipe','--export-filename=-','--export-type=png','--export-width=1120'],{input:svg});
  const base = expeditionReward(draw.name);
  const output = new URL('../../assets/icons/item-'+(fieldwork?fieldGearId(base):base)+'.webp',import.meta.url);
  execFileSync('magick',['png:-','-trim','+repage','-resize','152x152','-gravity','center','-background','none',
    '-extent','160x160','-define','webp:lossless=true',fileURLToPath(output)],{input:png});
}
for(const draw of [changi,haw_par,fort,macritchie,tekong,jurong,buloh,sentosa,tunnels,timah]) {
  render(draw,false);
  render(draw,true);
}
