// Six rare gathering discoveries and their keepsakes. Rebuild with Node,
// Inkscape and ImageMagick 7. The game only loads the transparent WebPs.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const assets = new URL('../../assets/', import.meta.url);
mkdirSync(new URL('trails/', assets), { recursive: true });
const ink = '#171735', ivory = '#fffcdc', fire = '#ffaf20', bark = '#572232', mint = '#99fff5';
const palettes = {
  sun: 'ffffdc fffa64 febd10 f37807 9c3024',
  gold: 'fff6a0 ffa619 bd5c1c 95332c 512238',
  brass: 'ffffd8 fff283 ffb81b c15612 60252a',
  amber: 'fff77c ffbd02 f38403 f84800 90223e',
  cedar: 'ffd577 c1713a 823636 5b2835 321d38',
  wood: 'ffbc51 c05e23 932e21 5c1d2e 361531',
  moss: 'ffff97 ccec4a 83b918 318238 075247',
  fern: 'e5ffbc 67d658 199e6b 06645c 133052',
  wisp: 'ffffe7 d7ffd8 4cfff3 05d0e8 415fe9',
  leaf: 'bcfff2 3af9cf 00979c 14508a 2d2462',
  roots: '87e5fc 28709a 41447a 2a235a 100e34',
  night: '14122a 211637 493151 9e4545 f5b33a',
  cave: '090b25 131133 201a58 153988 20c4fa',
  violet: 'dda0ff b455ef 7137be 462a79 19194d',
  pearl: 'fffff9 afffff 42fee9 369bf8 7044bf',
  wave: 'f8ffff 70e7fa 14a4db 1751bd 212575',
  rose: 'ffffc4 ffdb85 ff8e89 c74581 732365',
  shell: 'fffaed ffdabc f7aabc cc6b9f 5d327d',
  silver: 'ffffff def5fa 9ac7eb 565c8e 202445',
  rail: '82b2d5 617b9f 324664 21253f 11142c',
  slate: 'a8a8d4 646589 464266 2e284a 191531',
  rainbow: 'ff68a2 ffd25a 62ffca 46bcfc 9044ec',
};
let defs = '', layer = '', seed = 10677;
for (const [id, colours] of Object.entries(palettes)) {
  const stops = colours.split(' ').map((c,i) => `<stop offset="${25*i}%" stop-color="#${c}"/>`).join('');
  defs += `<linearGradient id="${id}" x2=".32" y2="1">${stops}</linearGradient>
    <radialGradient id="${id}R" cx=".35" cy=".25" r=".82">${stops}</radialGradient>`;
}
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2**32;
const paint = c => c === 'none' || c.startsWith('#') ? c : `url(#${c})`;
const style = (c, w, e, a) => `fill="${paint(c)}" stroke="${paint(e)}" stroke-width="${w}" opacity="${a}"`;
const path = (d,c,w=3,e=ink,a=1) => layer += `<path d="${d}" ${style(c,w,e,a)}/>`;
const line = (d,c=ivory,w=2,a=1) => path(d,'none',w,c,a);
const oval = (x,y,rx,ry,c,w=0,e=ink,a=1) =>
  layer += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${style(c,w,e,a)}/>`;
const dot = (x,y,r,c=ivory,w=0,e=ink) => oval(x,y,r,r,c,w,e);
function at(x,y,angle,k,draw,sy=k) {
  layer += `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k} ${sy})">`;
  draw();
  layer += '</g>';
}
function pair(draw) {
  draw();
  at(240,0,0,-1,draw,1);
}
function star(x,y,size,c=ivory) {
  at(x,y,9,size/10,() => {
    path('M0 -14 Q1 -2 10 0 Q1 2 0 14 Q-1 2 -10 0 Q-1 -2 0 -14Z',c,1.4,'#faaf46');
    dot(0,0,2,'#fff');
  });
}
function bead(x,y,r,c='brassR') {
  dot(x,y,r,c,1.8);
  dot(x-r*.28,y-r*.31,r*.26);
}
function leaf(x,y,angle,len,c='moss',e=ink) {
  at(x,y,angle,len/28,() => {
    path('M0 0Q-16 -8 -2 -28Q14 -13 0 0Z',c,1.5,e);
    path('M0 -1Q-4 -9 -2 -24Q-10 -9 0 -1',ivory,0,ink,.61);
    line('M0 0Q-2 -7 -1 -16',e,1.15,.62);
  });
}
function crown(x,y,k,c='sun',e=bark) {
  at(x,y,0,k,() => {
    path('M-29 -1Q-24 -25 -13 -19Q-9 -30 2 -23Q19 -24 20 -11Q34 -3 26 8Q29 18 9 18Q-3 31 -15 17Q-30 21 -29 -1Z',c+'R',3,e);
    for(let i=0;i<10;i++) {
      const a = i*36 + random()*18;
      at(0,0,a,1,()=>leaf(0,0,0,22+random()*16,c,e),.78);
    }
    for(let i=-1;i<=1;i++) leaf(0,6,i*57,21+5*random(),c,e);
  });
}
function vines(d,n) {
  line(d,ink,8); line(d,'#319457',4.6); line(d,'#e7f766',1.4);
  for(const [x,y,a] of n) leaf(x,y,a,15+12*random());
}
function save(id,draw,item=false) {
  layer = '';
  draw();
  const sz = item?160:240;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="-40 -40 320 320">
    <defs>${defs}</defs><g stroke-linejoin="round" stroke-linecap="round">${layer}</g></svg>`;
  const png = execFileSync('inkscape',['--pipe','--export-filename=-','--export-type=png','--export-width=1200'],{input:svg});
  const file = fileURLToPath(new URL(`${item?'icons/item':'trails/find'}-${id}.webp`,assets));
  execFileSync('magick',['png:-','-trim','+repage','-resize',`${sz-8}x${sz-8}`,'-gravity','center',
    '-background','none','-extent',`${sz}x${sz}`,'-define','webp:lossless=true',file],{input:png});
}

function orchard() {
  path('M36 216Q85 197 87 158C91 127 56 145 33 92L49 92Q84 130 99 110L86 55L132 44L128 110Q157 135 183 79L207 78Q194 133 156 136C126 155 155 198 198 217L154 215L139 224L106 212L81 230L80 211Z','gold',4);
  path('M48 208Q132 154 57 119Q85 132 96 124Q125 167 48 208M99 117L94 72L124 74Q110 89 112 121Q110 142 99 117M150 135Q181 118 192 99Q183 126 150 135','brass',0);
  path('M112 141C150 125 133 103 156 75L141 50Q125 94 112 141Z','gold',2,bark);
  path('M69 225Q118 203 113 155Q142 169 131 205L151 226L119 215L98 232L101 211Z','brass',3,bark);
  line('M118 146Q119 125 141 98M120 157Q127 183 106 206M79 188Q111 161 95 138M143 173Q145 187 163 198',ivory,3);
  line('M104 173Q119 141 90 114M128 191Q121 204 144 213M142 140Q147 158 175 125',bark,2);
  oval(124,159,9,14,'goldR',2,bark);
  bead(124,159,5.5,'sunR');
  for(const [x,y] of [[46,221],[164,220],[179,221],[83,226]]) for (let i=-1;i<=1;i++) leaf(x,y,i*52,14+random()*10,i?'moss':'sun',bark);
  path('M17 95Q-5 60 54 49Q72 15 127 27Q173 12 184 44Q224 46 227 88Q244 108 190 119Q119 116 87 125Q41 138 17 95','goldR',4);
  for(const p of [[38,87,1.07],[74,58,1.18],[128,40,1.24],[177,54,1.09],[203,90,1.11],[78,96,1.19],[149,90,1.32],[114,75,1.21]]) crown(...p);
  for(const [x,y] of [[31,115],[173,121],[92,105],[195,98],[57,78],[138,85]]) {
    line(`M${x} ${y-14}v13`,bark,2.5);
    bead(x,y,8,'amberR'); leaf(x,y-8,62,12,'sun',bark);
  }
  for(const p of [[20,54,11],[89,34,8],[134,104,12],[212,57,12],[63,149,8],[171,159,6],[191,146,3],[86,201,5]]) star(...p);
}

function hollow() {
  path('M14 202Q39 164 35 124L3 95L10 70L59 104L67 74L50 36L93 51L103 14L144 10L141 55L185 24L202 47L173 89Q204 90 224 52L234 106L202 123Q195 174 236 213L201 208L174 225L116 216L39 229L43 209Z','cedar',4);
  for(const [x,y,a,k] of [[122,17,4,1],[189,38,-22,.72],[15,82,-30,.6]]) at(x,y,a,k,()=>{
    oval(0,0,29,11,'gold',3); oval(0,0,21,8,'cedarR',2,bark); oval(0,0,11,4,'wood',2,bark);
    line('M-25 -1Q-4 -12 19 -5',ivory,2.5);
  });
  path('M19 202Q46 183 50 128Q85 102 94 63Q101 80 92 122Q64 141 61 185L38 202M45 219L64 184L99 152L112 197M171 197Q164 125 178 95Q176 141 207 166L183 165L204 208','cedar',2,bark);
  line('M13 89L47 113M52 168Q62 124 88 105M24 196Q46 180 43 152M191 118Q179 156 212 171M120 34Q115 64 93 90M170 78L151 95',fire,3);
  path('M55 202C57 152 68 105 123 59C178 95 193 149 188 202Z','wood',3);
  path('M67 194Q73 113 127 77Q182 127 176 194Z','night',5);
  line('M70 136Q77 115 105 88M151 94Q190 148 182 186','#ffd36a',3);
  for(const p of [[48,62,.92],[86,66,.73],[158,61,.9],[190,76,.69],[215,83,.73],[35,100,.73]]) crown(...p,'moss',ink);
  vines('M41 78C108 87 64 124 40 157Q30 181 49 183Q67 179 56 166',[[65,107,-75],[60,124,-106],[50,145,86],[37,164,-45]]);
  vines('M161 74C224 123 165 153 202 175Q221 183 216 160',[[184,97,68],[194,112,-31],[190,125,105],[190,149,47]]);
  for(const [x,y] of [[34,212],[50,208],[199,217],[181,207]]) for(let i=-1;i<=1;i++) leaf(x,y,i*51,25*random()+12,'fern');
  at(122,167,-3,.95,()=>{
    path('M-51 -4Q-56 -47 -23 -48L38 -46Q57 -45 56 -16L54 21L32 36L-48 29Z','wood',4);
    path('M-51 -8Q-57 -51 -24 -48L14 -44Q36 -44 33 -2Z','cedar',3);
    line('M-47 11L27 18M-42 -23L28 -17M39 9L53 2',bark,4);
    for(const x of [-42,18]) at(x,0,0,1,()=>path('M11 -42Q-1 -35 1 1L2 29L-7 27L-9 -3Q-10 -44 11 -42Z','brass',2));
    path('M-52 -10L32 -4L57 -19L57 -10L32 5L-52 0Z','brass',2.7);
    path('M-52 21L31 29L55 16L54 25L32 38L-50 31Z','brass',2);
    path('M-23 -13L2 -12L3 11L-9 18L-23 12Z','sun',2.6);
    dot(-10,-3,4,ink); path('M-10 -3L-14 9L-6 9Z',ink,0);
    star(26,-16,10);
  });
  for(const p of [[88,113,7],[144,108,5],[61,201,8],[196,185,5],[115,92,4]]) star(...p);
}

function mangrove() {
  oval(120,202,105,24,'wave',3);
  oval(120,196,90,16,'leafR',2,mint);
  line('M51 213L68 215M123 221L173 218M29 203L63 202',mint,2);
  pair(() => {
    path('M10 207C40 149 80 197 80 129Q44 118 29 59L42 60Q56 96 79 93L65 43L85 50L105 90L121 23L135 109L119 169L88 156Q89 176 44 187L32 200L34 187Z','roots',3.6);
    path('M39 215C62 155 118 181 91 90L131 111L113 164Q121 181 101 193L93 211L85 196Q50 195 39 215Z','roots',3.2);
    line('M47 209Q56 193 88 191Q110 181 108 150M20 198C32 170 81 184 85 140M44 83Q52 101 84 109',mint,2.6);
    for(const x of [34,49,64,78]) {
      const y = 155 - random()*35;
      line(`M${x} 72V${y}`,'#142451',4.2);
      line(`M${x} 72V${y}`,'#25eec8',1.8);
      bead(x,y,4,'wispR');
    }
  });
  path('M70 84Q92 92 120 54Q146 94 171 83L161 135Q151 158 119 189Q91 170 74 131Z','rootsR',4);
  pair(()=>{
    path('M120 167Q74 140 80 98Q96 114 120 91','roots',2.5,ink);
    path('M87 114Q103 114 112 129Q92 136 87 114Z','wispR',3);
    dot(99,123,3.3);
    line('M84 125Q83 138 109 153M108 116L97 103',mint,2.3);
  });
  path('M119 76L128 96L120 116L112 95Z','wisp',2);
  line('M114 143Q120 147 126 143',mint,2.6);
  for(const p of [[31,84,.94],[60,46,1.1],[90,60,1.12],[125,31,1.17],[163,52,1.07],[204,72,1.07],[190,88,.78],[126,65,.91]]) crown(...p,'leaf',ink);
  for(const [x,y,k] of [[22,152,.72],[207,136,.77],[121,49,1],[166,165,.48]]) at(x,y,5,k,()=>{
    path('M2 -27Q-21 -12 -14 4A15 15 0 1 0 15 0Q8 -18 10 -8Q-1 -11 2 -27Z','wispR',2.7);
    dot(-3,0,6,'#fff');
  });
  for(const p of [[60,71,10],[97,19,8],[171,39,13],[81,166,6],[154,214,7]]) star(...p,mint);
}

function boulder(x,y,k,c='slate',a=0) {
  at(x,y,a,k,()=>{
    path('M-42 25L-43 -5L-21 -34L8 -39L39 -19L46 21L17 35L-24 32Z',c,3.6);
    path('M-42 -5L-21 -33L8 -38L-4 -19L-24 5Z','#d1bee0',0,ink,.52);
    path('M-23 6L-5 -18L37 -18L14 6L4 30L-18 29Z',c+'R',1,ink,.72);
    path('M39 -16L46 21L15 34L6 31L15 6Z',ink,0,ink,.47);
    line('M-39 -6L-21 -32L6 -36M-24 7L-5 -18L29 -18','#cceeff',1.8,.65);
    line('M-29 25L-24 6L-39 -4M10 -16L0 -2L4 10L-3 19',ink,1.6,.72);
  });
}
function crystal(x,y,k,a,c) {
  at(x,y,a,k,()=>{
    path('M-27 30L-29 -54L-5 -96L23 -68L28 24L7 38Z',c,3.5);
    path('M-28 -54L-5 -94L-8 -48L-9 29L-22 14Z','#fff',0,ink,.61);
    path('M-5 -95L23 -68L-8 -48Z','#fff',0,ink,.36);
    path('M22 -67L28 25L11 32L5 -58Z','#311477',0,ink,.5);
    line('M-27 -54L-8 -48L22 -67M-8 -48L-8 30M-4 -93L-8 -48','#fffde9',2.3);
    line('M-22 -36L-21 8M-1 -29L0 -12M-2 4L-2 11',ivory,2.3,.76);
    path('M-26 -6L17 -41L19 -27L-25 11Z',ivory,0,ink,.24);
  });
}
function prism() {
  boulder(121,156,1.46,'roots');
  boulder(55,179,.95,'violet');
  boulder(177,176,1.1,'violet');
  crystal(79,140,.95,-42,'rose');
  crystal(146,135,1.18,33,'leaf');
  crystal(110,124,1.25,-5,'rainbow');
  crystal(92,164,.73,-21,'wave');
  crystal(130,170,.78,13,'violet');
  crystal(165,172,.75,49,'rainbow');
  boulder(65,201,.64,'roots');
  boulder(160,207,.69,'roots');
  boulder(122,212,.52,'violet');
  crystal(83,209,.43,-42,'fern');
  crystal(98,207,.52,-7,'rose');
  crystal(170,211,.47,21,'sun');
  crystal(183,209,.38,53,'leaf');
  for(const p of [[40,67,11],[147,19,10],[97,56,15],[194,105,13],[110,147,7],[45,186,8],[154,211,6]]) star(...p);
}

function diamond(x,y,k,a) {
  at(x,y,a,k,()=>{
    path('M-52 -8L-28 -33L26 -33L52 -8L0 48Z','silver',4);
    path('M-50 -8L-22 -11L0 46L-4 -5L22 -11L50 -8L0 47Z','#626897',0);
    path('M-21 -9L0 -8L0 47Z','wave',0);
    path('M-48 -9L-27 -30L-20 -10L0 -31L21 -10L26 -32L51 -8Z','#fff',0);
    line('M-50 -8L-21 -10L0 -32L21 -10L26 -31M-21 -10L0 45L22 -10L50 -8M-22 -10H22','#d9fcff',2.8);
    line('M-27 -30L-21 -10L-51 -8M-20 -10H21L1 40','#3564b8',1.7);
  });
}

function platform() {
  at(118,163,-17,1,()=>{
    for (let i=-2;i<3;i++) at(i*41,0,0,1,()=>{
      path('M-12 -50L15 -53L17 47L13 60L-11 61L-14 52Z','wood',3.2);
      line('M-8 50H12M-6 53H7M-6 19L-8 39',fire,1.5);
    });
    for(const y of [-29,25]) at(0,y,0,1,()=>{
      path('M-105 9L-105 -7L105 -7L105 10L96 15L-107 15Z','rail',3);
      path('M-105 -7L-101 -13L108 -13L105 -1L-105 -1Z','silver',2.3);
      line('M-87 -10H85',ivory,1.8);
      for (let i=-2;i<3;i++) bead(i*41,7,3.7,'silverR');
    });
  });
  boulder(133,111,1.5,'rail');
  boulder(61,146,.95,'slate',-25);
  boulder(178,124,1,'rail',13);
  boulder(114,159,.83,'slate',12);
  line('M28 149L58 129L72 131L114 88L129 93L164 57M75 173L108 146L129 149L162 120L175 125L196 102','#86edff',5);
  line('M28 149L58 129L72 131L114 88L129 93L164 57M75 173L108 146L129 149L162 120L175 125L196 102','#fff',2);
  diamond(60,102,.67,-23);
  diamond(176,76,.68,25);
  diamond(112,65,1.02,-6);
  diamond(137,141,.6,8);
  for(const p of [[40,51,10],[98,37,11],[159,15,10],[192,91,8],[114,130,7],[189,168,6]]) star(...p,'#fff');
}

function tide() {
  path('M19 186Q-4 93 57 37Q134 -13 193 35Q236 90 217 188L125 214Z','rail',5);
  path('M43 190Q40 54 122 38Q201 52 192 185Z','cave',4);
  for(const p of [[41,143,.97,-18],[50,86,.93,-2],[80,48,.89,-13],[184,65,1.09,19],[206,121,.81,26],[124,33,.95,0]]) boulder(p[0],p[1],p[2],'rail',p[3]);
  path('M59 88L73 131L77 88L86 110L93 64L106 71L115 104L128 65L137 95L147 62L164 102L173 69L159 50L104 58L66 62Z','slate',3);
  path('M122 161Q136 113 150 164L174 188L69 190Z','leafR',2);
  path('M144 181C176 135 132 99 166 80Q188 73 199 91C176 116 215 151 210 198Z','wave',3);
  line('M158 177Q170 145 163 129Q151 78 193 87M172 102Q167 130 184 166M185 132L193 156','#bcfffb',5);
  line('M170 162L165 118M161 107Q160 85 179 84M197 167L200 177','#fff',2);
  boulder(43,181,.77,'roots',23); boulder(74,186,.55,'roots',-6);
  oval(128,204,101,28,'wave',3.6);
  oval(133,200,78,16,'leafR',1.3,mint);
  for(let i=0;i<18;i++) dot(148+random()*56,177+random()*16,2+random()*7,i%3?'#e2ffff':'#87ffc5');
  line('M81 196L113 195M99 221L148 219M140 211L169 210M44 206L74 209M129 202L161 202',ivory,3);
  for(const p of [[18,202,.45,-13],[38,198,.68,7],[58,207,.41,50],[210,198,.39,9]]) crystal(...p,'leaf');
  for(const p of [[115,137,7],[199,100,10],[35,151,7],[86,212,8],[144,68,6],[125,114,3]]) star(...p,mint);
}

for(const [id,draw] of Object.entries({orchard,hollow,mangrove,prism,platform,tide})) save(id,draw);


// A separate bag illustration of the reward for each place.
function timber() {
  function log(x,y,a) {
    at(x,y,a,1,()=>{
      path('M0 -38L115 -38Q148 -29 141 3Q134 38 112 39L0 39Z','gold',4);
      path('M5 -33Q39 -28 70 -35L129 -33Q136 -30 138 -17Q120 -23 86 -15Q33 -7 17 -15Z','sunR',0);
      line('M14 -29Q37 -21 71 -29T122 -29M33 -7Q68 -11 77 -8T137 -9',ivory,3);
      line('M28 4Q62 -3 89 3Q119 10 137 -2M26 12Q87 23 93 14Q104 3 118 13Q127 17 132 9M29 26L80 30L112 23','#813424',3);
      path('M83 -37Q112 -17 93 24L83 39L99 38Q136 -1 104 -37Z','brass',2.3,bark);
      line('M94 -34Q117 -5 101 23',ivory,3);
      bead(108,-4,4.2,'amberR');
      oval(0,0,32,39,'brassR',3.5);
      oval(0,0,25,31,'sunR',2,bark);
      oval(-3,-1,18,23,'brassR',2.2,'#b34f1e');
      oval(-4,-1,12,16,'sunR',2.3,'#cd4b1b');
      oval(-4,-1,5,8,'goldR',1.7,bark);
      line('M-16 29L-10 14L-12 7M17 -21L8 -12',bark,2);
      line('M-19 -19Q-7 -38 10 -29',ivory,3.6);
    });
  }
  log(37,143,-26);
  log(103,193,-26);
  log(72,103,-26);
  for(const a of [-72,-33,10,49]) leaf(121,49,a,44,'sun',bark);
  star(123,43,15); star(201,79,11); star(90,165,12); star(160,139,9);
}

function amber() {
  path('M120 231C34 234 3 166 45 109Q86 58 177 12Q169 69 202 104Q256 220 120 231Z','amberR',5);
  path('M115 217C21 199 73 110 144 75C115 128 203 117 177 192Q152 221 115 217Z','sunR',1.5,'#ffdb35',.86);
  line('M50 143Q58 92 157 37M67 206Q136 246 185 192','#fffed9',5);
  line('M179 60Q185 92 206 132M63 184Q60 139 85 125','#ffe988',3);
  path('M124 181C94 171 104 131 128 120Q165 111 162 75Q146 80 126 91Q94 108 91 140Q90 181 124 181Z','moss',3,bark);
  path('M103 138Q75 126 74 89Q116 94 103 138Z','fernR',3,bark);
  path('M104 157Q130 116 187 136Q154 180 104 157Z','moss',3,bark);
  line('M121 180Q75 130 150 89M110 154Q135 146 174 140M85 101L100 126',ivory,2.5);
  oval(95,195,16,6,ivory,0,ink,.61);
  for(const [x,y,r] of [[53,154,6],[130,114,3],[175,169,7],[157,185,4],[191,125,4],[144,44,6]]) dot(x,y,r,'sunR');
  star(79,83,15); star(184,190,13); star(214,93,10); star(51,51,8);
}

function bloom() {
  for(const [a,s] of [[-66,103],[-24,94],[22,85],[58,106]]) leaf(111,221,a,s,'leaf');
  line('M112 223Q132 190 118 115',ink,14);
  line('M112 223Q132 190 118 115','#2bd7ce',8);
  line('M111 221Q128 194 121 159',mint,3);
  function petal(a,s,c) {
    at(118,112,a,s,()=>{
      path('M0 3C-32 -15 -42 -57 -11 -83Q-3 -94 -2 -105Q10 -87 24 -72Q50 -27 0 3Z',c,3.7);
      path('M-1 -6Q-33 -52 -3 -84Q-8 -61 -1 -6Z',mint,0,ink,.65);
      line('M-1 -16Q-1 -34 11 -61M6 -12Q18 -25 21 -45M-24 -54Q-19 -74 -10 -78','#d4ffff',2.4,.83);
    });
  }
  for(let i=0;i<7;i++) petal(i*360/7,1,'wave');
  for(let i=0;i<7;i++) petal(i*360/7+25,.78,'wisp');
  for(let i=0;i<6;i++) petal(i*60,.46,'pearlR');
  for(let i=0;i<8;i++) at(118,112,45*i,1,()=>bead(0,21,7.5,'brassR'));
  bead(118,112,18,'wispR');
  star(112,107,10); star(203,63,11); star(17,144,11); star(173,176,13); star(61,27,8);
}

function heart() {
  path('M121 225L16 122L5 72L33 28L83 15L120 42L159 15L205 24L232 64L227 116Z','rainbow',6);
  for(const [d,c] of [
    ['M9 72L33 28L39 66L19 121Z','#ff5976'],
    ['M18 122L41 65L65 133Z','#ffac35'],
    ['M34 28L83 17L41 65Z','#ffe169'],
    ['M41 65L83 17L120 43L73 52Z','#ffffce'],
    ['M41 65L74 52L119 68L65 133Z','#ffb3da'],
    ['M119 68L74 52L119 43L165 53Z','#ca79fb'],
    ['M19 122L65 133L121 221Z','#dd499c'],
    ['M65 133L119 68L121 222Z','#ff894d'],
    ['M119 43L159 16L165 53Z','#ffcc57'],
    ['M159 16L204 25L165 53Z','#fff484'],
    ['M204 25L229 65L198 70L165 53Z','#71ffde'],
    ['M119 68L165 53L198 70L171 140Z','#65e7fe'],
    ['M119 68L171 140L65 133Z','#b8fff2'],
    ['M198 70L229 65L225 115L170 140Z','#2692f4'],
    ['M171 140L225 115L121 222Z','#6146d2'],
    ['M65 133L171 140L121 222Z','#944aef'],
    ['M118 137L171 140L121 222Z','#5f79ff'],
  ]) path(d,c,1.45,ivory,.72);
  line('M18 119L41 65L74 51L119 68L165 53L198 70L172 139L122 218M65 133L119 68L171 140','#fff',3.6);
  line('M50 67L78 30M72 96L82 83M172 62L154 82',ivory,4.7);
  star(41,65,17); star(171,139,13); star(220,33,11); star(68,170,7);
}

function token() {
  at(119,121,-16,1,()=>{
    oval(6,7,108,108,'rail',5);
    for(let i=0;i<24;i++) at(6,7,i*7.6,1,()=>line('M0 -107V-97','#ccdeef',2.6));
    dot(0,0,108,'silver',5);
    dot(0,0,98,'rail',3,'#eaffff');
    dot(0,0,95,'silverR',2);
    dot(0,0,76,'railR',3,ink);
    for(let i=0;i<30;i++) at(0,0,12*i,1,()=>{
      dot(0,-85,3.4,'railR'); dot(0,-84,1.9,'#fff');
    });
    path('M-41 55L-18 12H18L42 55L32 55L25 44H-24L-31 55Z','silver',2);
    line('M-23 37H23','#304878',4);
    path('M-44 8L-41 -34Q-40 -57 0 -57Q40 -57 41 -34L44 8L31 29H-31Z','silver',4);
    path('M-35 -7L-33 -32Q-32 -39 0 -39Q32 -39 33 -32L35 -7Z','rail',3);
    path('M-33 -8L-6 -37H0L-24 -8ZM7 -8L30 -34L31 -28L14 -8Z','#88cbff',0);
    line('M0 -38V-8M-15 -46H15','#e9ffff',3.5);
    for(const x of [-26,26]) bead(x,9,7,'wispR');
    path('M-13 8L0 15L13 8L0 23Z','#314264',2);
    line('M-70 -75Q-30 -114 39 -95M-77 49Q-65 68 -55 72',ivory,4);
  });
  star(44,51,14); star(164,197,12); star(212,76,9);
}

function shell() {
  for(let i=-3;i<=3;i++) at(120,181,i*19,1,()=>{
    path('M0 0C-12 -25 -34 -108 -29 -132C-22 -172 22 -172 29 -132C34 -91 13 -36 0 0Z','shell',3);
    line('M-11 -125Q-8 -144 4 -144M0 -121V-49',ivory,3.5);
  },1-Math.abs(i)*.065);
  oval(120,171,107,44,'rose',3.7);
  oval(120,169,92,35,'violet',3,bark);
  oval(120,183,79,20,'#211a46',0,ink,.47);
  for(let i=-4;i<=4;i++) bead(120+i*22,169-Math.abs(i)*3,9,'silverR');
  dot(120,129,67,'pearlR',4);
  line('M68 101Q85 65 124 72M76 165Q112 205 164 166','#faffff',4.6);
  oval(99,98,20,14,'#fff',0,ink,.77);
  oval(91,115,7,4,'#fff');
  star(140,108,14); star(66,124,9);
  path('M11 164Q120 237 230 164Q222 205 183 204Q157 232 120 220Q80 236 57 204Q18 206 11 164Z','shell',4);
  line('M19 177Q121 239 222 178',ivory,4);
  for(const x of [47,69,92,148,171,193]) bead(x,210-(Math.abs(x-120)/70)**2*19,6,'brassR');
  path('M120 189L139 208L119 231L101 208Z','brass',3);
  bead(120,208,10,'leafR');
  star(195,72,13); star(32,95,10); star(89,44,6);
}

const keepsakes = { sunwood:timber, amber_seed:amber, wisp_bloom:bloom, prism_heart:heart, silver_token:token, tide_pearl:shell };
for(const [id,draw] of Object.entries(keepsakes)) save(id,draw,true);
