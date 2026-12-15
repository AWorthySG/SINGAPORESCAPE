// The island carver's shop. Run node tools/art/island-curios.mjs with
// Inkscape and ImageMagick 7 installed. Only the WebPs ship with the game.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ink = '#211933', brown = '#6d2a23', cream = '#fff1bf', gold = '#ffc457';
const colours = {
  timber: 'ffdd8e ea9b4b b55227 672133 391832',
  redwood: 'ffa456 d8582f 9f3022 631a26 37152b',
  ivory: 'fffbd8 ffedab efbc69 ad5d34 693039',
  brass: 'fffcc1 ffe367 f6891d ba4615 6b2734',
  seed: 'ffc9a3 ff6042 f01f29 a20e24 460d28',
  petal: 'fffbe0 ffbcc8 fc739b c32c68 7c1e51',
  orchid: 'fffed4 fff985 ffc613 eb6b04 96361c',
  leaf: 'f9ff83 b6db39 56a630 147354 113c40',
  jade: 'bcffad 39daa0 0aab86 03745d 053442',
  stone: 'fffec9 fffff8 d8ecff 8bacca 565777',
  lapis: 'cafbff 55d5fa 1771eb 202493 151344',
  plum: 'fff0cc ff9bed a463ff 602fc2 301657',
  dusk: 'fcd362 57efda 3689b4 32366d 131937',
  tourmaline: 'ffec91 ff8296 bd1e60 99e8ad 029973',
};
let defs = '';
for (const [name, palette] of Object.entries(colours)) {
  const stops = palette.split(' ').map((s,i) => `<stop offset="${[0,23,52,79,100][i]}%" stop-color="#${s}"/>`).join('');
  defs += `<linearGradient id="${name}" x2=".32" y2="1">${stops}</linearGradient>
    <radialGradient id="${name}Light" cx=".34" cy=".23" r=".83">${stops}</radialGradient>`;
}
const paint = c => c === 'none' || c.startsWith('#') ? c : `url(#${c})`;
const shape = (d, c, w = 2.3, edge = ink) =>
  `<path d="${d}" fill="${paint(c)}" stroke="${paint(edge)}" stroke-width="${w}"/>`;
const line = (d, c = cream, w = 1.4) => shape(d, 'none', w, c);
const oval = (x,y,a,b,c,w = 2,edge = ink) =>
  `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${paint(c)}" stroke="${edge}" stroke-width="${w}"/>`;
const dot = (x,y,r,c = cream) => oval(x,y,r,r,c,0);
const place = (s,x,y,r=0,k=1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;
const mirror = s => s + `<g transform="translate(160 0) scale(-1 1)">${s}</g>`;
const repeat = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
const fade = (s,a) => `<g opacity="${a}">${s}</g>`;
const sparkle = (x,y,r=1) => place(shape('M-7 0Q-.6 -.8 0 -9Q.8 -.8 7 0Q1 .7 0 9Q-.5 1 -7 0','#fffde5',0),x,y,10,r);
const bead = (x,y,r,c='brassLight') => oval(x,y,r,r,c,1.4,brown) + dot(x-.3*r,y-.4*r,.21*r,'#fffde3');
const cord = (d,c=gold,w=5) => line(d,ink,w+3.6) + line(d,c,w) + line(d,cream,w*.24);
let clips = '', count = 0;
function clipped(d, s) {
  const id = 'part' + count++;
  clips += `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
  return `<g clip-path="url(#${id})">${s}</g>`;
}
// Long alternating bands and fine streaks follow the grain of each carving.
function wood(d, c='timber', angle=-12, w=2.5) {
  const grain = repeat(32,i => {
    const y = i*8 - 44, t = Math.sin(i)*14;
    const wave = `M-64 ${y}q40 -12 77 ${t}t63 -2q18 -7 42 0t114 0`;
    return line(wave,brown,1.8) + place(line(wave,cream,.95),0,2);
  });
  return shape(d,c,0) + clipped(d,fade(`<g transform="rotate(${angle} 80 80)">${grain}</g>`,.31)) + line(d,ink,w);
}
function flower(x,y,k,colour='petal',angle=0) {
  const petals = repeat(5,i=>place(shape('M0 2C-6 -2 -10 -13 -1 -12C7 -14 9 -6 0 2Z',colour,1.1,brown)
    +line('M-3 -9Q-3 -5 0 -2',cream,1.2),0,0,i*72));
  return place(petals+bead(0,0,3.7),x,y,angle,k);
}
function tassel(x,y,r,k,c='seed') {
  return place(bead(0,0,4) + shape('M-3 4Q-4 13 -11 25Q0 30 10 24Q4 16 3 4Z',c,1.6)
    + line('M0 8L-5 23M3 13L5 22','#ffb776',1.3) + oval(0,6,5,2,'brass',1),x,y,r,k);
}
function save(id, body, tilt=0) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="1120" viewBox="-30 -30 220 220">
    <defs>${defs}${clips}</defs><g stroke-linecap="round" stroke-linejoin="round" transform="rotate(${tilt} 80 80)">${body}</g></svg>`;
  const png = execFileSync('inkscape',['--pipe','--export-type=png','--export-filename=-'],{input:svg});
  const file = fileURLToPath(new URL(`../../assets/icons/item-${id}.webp`,import.meta.url));
  execFileSync('magick',['png:-','-trim','+repage','-filter','Lanczos','-resize','152x152','-gravity','center',
    '-background','none','-extent','160x160','-define','webp:lossless=true',file],{input:png});
  clips = '';
}

// A turned gasing with a plump lacquered seed, inset brass rings and
// the cotton winding string trailing away from its neck.
function gasing() {
  const cordPath = 'M69 34C-2 5 -7 60 18 61C42 61 21 13 -1 44Q-25 80 12 100';
  const spin = 'M17 66Q18 89 56 113L69 126Q80 133 91 126L104 113Q144 88 143 66Z';
  return cord(cordPath,'#db913c',4) + tassel(12,99,-17,.78)
    + shape('M68 124L93 123L88 145L80 157L70 144Z','stone',2.8)
    + shape('M81 155L80 134L92 127L88 144Z','#8098bb',.8,'#e9fdff')
    + line('M75 133L77 143', '#fff',3) + oval(80,126,14,6,'brass')
    + wood(spin, 'redwood',5) + line('M46 101Q80 123 114 101',ink,3)
    + line('M44 98Q80 120 116 98',gold,2) + line('M63 115Q79 125 96 115','#f19840',2)
    + oval(80,69,65,31,'brass',2.8) + oval(80,64,64,30,'seedLight',2.3)
    + oval(80,62,54,25,'redwood',1.6,brown) + oval(80,61,50,22,'brass',1.2,brown)
    + oval(80,60,46,20,'seedLight',1.8,brown)
    + repeat(14,i=>{const a=i*Math.PI/7;return bead(80+37*Math.cos(a),61+15*Math.sin(a),2.3);})
    + oval(80,56,27,14,'brass',1.5) + wood('M64 23H96L92 43L99 54Q81 68 61 54L68 43Z','timber',7)
    + repeat(3,i=>place(line('M63 36Q79 43 96 36',brown,5)+line('M63 35Q79 42 96 35',cream,2.8),0,i*4))
    + oval(80,23,25,13,'brass') + oval(80,16,25,17,'seedLight',2.7)
    + line('M62 14Q65 6 78 5','#fff8d9',3.6) + sparkle(82,5,.65)
    + line('M23 66Q27 78 44 82M32 85L46 90',cream,2.5) + sparkle(39,78);
}

// Fan ribs radiate from a banded malachite rosette. Trumpet tree flowers
// grow across the folds, with a narrower gold filigree at the scalloped rim.
function fan() {
  const rib = shape('M0 0L-13 -95Q-7 -104 0 -109Q8 -106 13 -95Z','petal',1.7,brown)
    + shape('M0 -108L13 -95L0 0Z','#b71e5e',0)
    + line('M-12 -95L0 -107L12 -95M-10 -90L0 -99L10 -90',gold,2)
    + line('M-10 -86L0 -92L10 -86',cream,1.2)
    + line('M0 -97V-32','#fff5bb',1.1) + bead(0,-86,2.4)
    + shape('M-2 4L-3 -44L0 -50L3 -44L2 4Z','ivory',1.4,brown);
  const folds = repeat(11,i=>place(rib,80,130,(i-5)*14));
  const buds = 'M6 104Q31 68 82 67T154 102M53 72L48 55M46 74L26 70M88 67L100 48M103 69L130 58';
  const pivot = 'M66 130A14 14 0 1 0 94 130A14 14 0 1 0 66 130';
  return cord('M79 135C94 164 122 150 131 137',gold,2) + tassel(131,137,-54,.8,'petal')
    + folds + mirror(wood('M77 136L-21 109L-20 101L83 126Z','timber',13,2.1))
    + line(buds, '#71203f',3.8) + line(buds,gold,1.5)
    + repeat(7,i=>flower(6+i*24,[100,79,65,66,56,77,96][i],[.67,1,1.45,.8,1.15,1.25,.86][i],i%2?'petalLight':'petal',i*24))
    + flower(26,65,.46,'ivory') + flower(122,61,.62,'ivory') + flower(78,45,.6)
    + oval(80,130,19,19,'brass',2.7) + shape(pivot,'jadeLight',2)
    + clipped(pivot,repeat(5,i=>place(line('M63 145Q66 128 78 129T99 113',i%2?'#035e52':'#aeffd6',1.9),0,i*5-8)))
    + line('M70 127Q71 120 80 119','#fff',2.5) + sparkle(87,125,.77);
}

function songbird() {
  const body = 'M33 55C23 24 53 11 73 24C88 32 85 51 109 65L151 85L116 97C95 135 30 124 25 80Q23 68 33 55Z';
  const wing = 'M63 64C75 44 102 70 120 74L132 82Q105 88 85 96C57 106 49 79 63 64Z';
  return wood('M14 138Q19 130 43 130L53 111L77 109L100 123Q125 124 138 115Q144 124 126 137Q57 155 14 146Z')
    + line('M24 140Q73 142 126 129',gold,2.4)
    + wood('M82 94Q116 84 139 96L162 125Q131 125 99 106Z','redwood',30)
    + line('M107 96L151 119M119 94L142 106','#f79136',2)
    + shape('M39 42L3 59L36 62L48 55Z','brass') + line('M6 59L40 53',brown,1.5)
    + wood(body,'timber',31,3) + shape('M32 59Q48 69 66 48Q44 84 84 117Q26 113 27 78Z','ivoryLight',0)
    + line('M37 39Q43 23 65 28M34 68Q26 86 44 99',cream,3)
    + line('M42 59Q59 65 71 45M48 88Q56 103 69 106','#b64618',1.8)
    + oval(49,43,11,11,'brass',1.5,brown) + oval(49,43,7.8,8,'#28182a',1)
    + dot(46,40,3,'#fffce1') + dot(52,46,1.5,'#ffab47')
    + shape(wing,'brass',2.7) + clipped(wing,repeat(3,i=>repeat(6,j=>{
      const x=58+12*j+5*(i%2), y=57+i*14;
      return place(shape('M0 0L12 -5L18 1L6 6Z','#fffbb3',1,brown)
        +shape('M0 0L6 6V17L0 11Z','#c06312',.9,brown)
        +shape('M6 6L18 1V11L6 17Z','brass',.9,brown),x,y,-10);
    }))) + line(wing,brown,2) + line('M62 69Q68 49 98 66',cream,2.5) + sparkle(86,69,1.3)
    + flower(112,132,.81,'ivory') + flower(128,124,.51,'seed');
}

function sampan() {
  const seat = 'M51 64L70 57L108 83L86 94Z';
  return wood('M7 57C54 29 112 75 157 39L146 78Q76 128 7 57Z','redwood',0)
    + line('M13 56Q36 46 70 57T152 44','#ffcd69',3)
    + repeat(5,i=>place(line('M39 55Q37 80 71 90',ink,5)+line('M39 55Q37 80 71 90','#ac5d32',2.8),i*18,Math.sin(i)*4))
    + wood('M105 61L121 59L140 75L127 82Z','ivory') + shape(seat,'ivory',2.4)
    + clipped(seat,repeat(9,i=>place(line('M43 77C56 70 48 57 71 63S81 86 108 71',['#ffd57e','#ca693b','#fff4df','#6c5a73'][i%4],3.1),2*i-9,3*i-10)))
    + line(seat,brown,1.8) + line('M58 65L69 61L87 72','#fff8ed',2)
    + wood('M-4 48Q65 128 163 36L142 86Q50 159 -4 48Z','timber',-5,3)
    + line('M6 62Q68 128 154 52',ink,9) + line('M6 62Q68 128 154 52','#138579',5)
    + line('M7 60Q68 124 155 49',cream,1.8)
    + line('M22 84Q78 128 144 74M37 99Q88 129 140 83',brown,1.8)
    + shape('M-6 43Q24 51 39 66Q34 82 17 87Q0 71 -6 43Z','seed',2.3)
    + oval(15,65,9,8,'ivory',1.3) + dot(14,65,5,ink) + dot(12,63,1.6,'#fff')
    + line('M0 53Q17 52 27 63',cream,2)
    + wood('M133 64L161 35Q165 29 170 34Q164 61 149 79Z','redwood',-40)
    + line('M140 70L164 41',gold,3)
    + cord('M34 115L117 22','#c77741',4)
    + wood('M48 102Q47 118 19 139L6 127Q24 100 42 96Z','ivory',-43)
    + line('M14 127L42 102',brown,1.8) + sparkle(79,70,.8);
}

// Wau bulan. The bow above the wings and the crescent-shaped tail frame
// flame-tree flowers, with an oval of lapis lazuli at the central crossing.
function kite() {
  const half = 'M80 7Q22 26 1 77Q32 59 67 90Q38 111 19 94Q30 144 80 149';
  const flame = 'M66 60C54 41 28 52 18 62Q33 37 62 33Q43 44 61 47Q53 41 66 28Q65 47 75 53Z';
  const flourish = 'M73 100C57 112 39 109 31 108Q43 131 70 137C48 123 46 111 69 122C60 113 67 111 73 100Z';
  const tail = 'M80 141Q95 155 83 165';
  return cord(tail,gold,2) + tassel(83,164,8,.8) +
    mirror(cord('M7 72L7 84',gold,2) + tassel(7,84,30,.98,'petal')
      + shape(half+'Z','seedLight',0) + line(half,ink,3)
      + line('M76 15Q27 35 10 68Q32 57 73 83M74 91Q51 111 26 102Q38 136 75 143',gold,2.8)
      + shape(flame,'brass',1.3,brown) + shape(flourish,'ivory',1.6,brown)
      + line('M7 74Q41 48 80 69M25 103Q39 136 79 118',brown,2.7)
      + flower(47,54,1.35,'seed') + flower(61,36,.78,'seed') + flower(55,117,.85,'seed'))
    + wood('M80 2L85 9L83 140L80 157L77 140L75 9Z','timber',80,1.6)
    + cord('M19 50Q80 -18 141 50','#db8139',3)
    + line('M24 44Q80 21 136 44',ink,1.2)
    + mirror(shape('M80 42Q72 60 47 63L62 78L54 95Q70 89 80 101','brass',2.1,brown))
    + oval(80,71,21,25,'brass',2.2) + oval(80,71,17,20,'lapisLight',1.9)
    + line('M66 69Q67 57 81 55','#bdffff',2.6) + line('M69 81Q79 90 91 77','#0d90f5',2)
    + repeat(14,i=>dot(80+Math.sin(i*11)*10,72+Math.cos(i*8)*12,.65+.24*(i%3),gold))
    + sparkle(85,59,.87) + bead(80,110,5);
}

function lantern() {
  const pane = 'M52 55H108V115H52Z';
  const finial = 'M29 42Q49 41 63 23L80 17L97 23Q111 41 131 42L108 59H52Z';
  return oval(80,14,10,13,'none',7,ink) + oval(80,14,10,13,'none',3.5,gold)
    + tassel(80,144,4,1,'plum') + mirror(tassel(43,132,0,.68,'petal'))
    + wood('M32 44L51 53H109L128 44V125L107 137H53L32 125Z','ivory',85)
    + mirror(shape('M38 52L53 60V115L38 109Z','plum',1.7)
      + line('M38 64L53 78L38 96L51 104','#e6b3ff',1.5))
    + shape(pane,'plumLight',2.4)
    + clipped(pane,shape('M42 109L97 47H111L47 120ZM92 120L110 100V118Z','#5033ac',0)
      + fade(shape('M39 99L91 45H101L38 114Z','#fff',0),.32))
    + mirror(line('M54 86L74 60M54 87L74 113M58 66V72L64 66M58 107V100L65 107',gold,1.8)
      + wood('M47 52H56V121H47Z','ivory',83,2)
      + line('M49 61V107',cream,1.6))
    + shape('M80 63C69 78 58 83 71 97Q84 108 93 96Q105 83 80 63Z','plum',2,brown)
    + shape('M80 64L77 90L94 85Z','#ee91fb',.7,cream)
    + shape('M80 101L77 90L68 83Z','#fff5a0',.7,cream)
    + sparkle(81,86,1.45)
    + wood('M27 110L51 118H109L133 110L131 122L108 135H52L29 122Z','ivory',5)
    + line('M34 120L53 129H107L126 120',brown,2) + line('M53 122H107',cream,2.5)
    + wood('M58 134H102L96 143H64Z','timber') + oval(80,142,13,5,'brass')
    + wood(finial,'ivory',2,2.9)
    + mirror(shape('M30 42Q54 41 65 23L74 25L53 54Z','timber',1.4,brown)
      + line('M40 42Q61 38 67 25',cream,2.1))
    + wood('M25 40L53 51H107L135 40L132 51L107 62H53L28 51Z','ivory')
    + line('M30 46L54 56H106L129 46',brown,2)
    + oval(80,24,18,6,'brass',1.8) + flower(80,46,.95,'plum')
    + bead(80,124,5) + sparkle(47,52);
}

// The orchid has carved petals, curling purple-spotted lips and a
// honey-coloured citrine culet nested in the throat.
function orchid() {
  const leaf = 'M72 111C40 131 21 104 6 130Q44 160 72 111Z';
  const dorsal = 'M80 76C61 50 47 28 71 10Q85 -5 99 18Q109 37 80 76Z';
  const sepal = 'M80 79Q52 76 39 109Q20 135 33 136C63 134 78 111 80 79Z';
  const petal = 'M79 78C74 45 36 12 16 27C0 40 -4 55 8 70Q3 83 27 86Q49 106 79 78Z';
  const lip = 'M74 75C64 60 50 62 51 80Q48 96 67 104C38 106 44 146 70 143Q76 157 87 148C117 155 123 111 93 105Q117 91 106 73C101 61 91 61 85 74Z';
  return mirror(shape(leaf,'leaf',2.3) + line('M13 130Q45 134 61 119','#d8fb70',1.9))
    + wood(dorsal,'orchid',79) + line('M80 21L80 59M68 27Q67 42 76 53',cream,2.8)
    + mirror(wood(sepal,'orchid',-38,2.6)
      +line('M37 129Q44 121 56 98','#ffcf3a',2.4)
      + wood(petal,'orchidLight',28,2.6)
      + line('M11 51Q21 20 44 35M12 68Q19 80 31 80',cream,3.3)
      +line('M72 74Q48 42 24 44M66 78Q41 58 19 62M68 81Q35 76 34 83','#cc6d27',1.5)
      +line('M63 66Q48 51 34 49M48 72Q37 66 25 66','#fff8a1',2.3))
    + shape(lip,'seedLight',2.4)
    + mirror(shape('M79 141Q48 128 58 115Q72 116 78 92L80 122Z','orchid',1.7,brown)
      + line('M62 128Q73 119 75 108',cream,2.4)
      + repeat(6,i=>dot(56+i*2,75+Math.sin(i)*6+i*2,1.65,'#8d1642')))
    + shape('M80 50L100 62L96 90L80 106L64 90L60 62Z','brass',2.8)
    + shape('M80 55L94 66L91 85L80 98L68 85L65 66Z','orchidLight',1.7,brown)
    + shape('M80 55L74 68L80 98L91 85L94 66L84 75Z','#ef7803',1,cream)
    + line('M65 66L74 68L84 75L68 85',cream,1.6)
    + sparkle(72,66,1.25);
}

function shophouse() {
  const upper = 'M21 31H115V143H21Z';
  const shutter = 'M0 0Q10 -5 20 0V35H0Z';
  const window = wood('M-4 2C-4 -16 24 -16 24 2V39H-4Z','ivory',80,1.9)
    + shape('M0 0Q10 -14 20 0Z','jade',1,brown) + line('M4 -4L10 0L16 -4M10 0V-7',gold,1.2)
    + shape(shutter,'tourmaline',2) + line('M10 1V35',brown,2.4)
    + repeat(6,i=>place(line('M2 4H8M12 4H18',ink,1.15)+line('M2 5H8M12 5H18',cream,.8),0,i*5))
    + shape('M-4 35H24V40H-4Z','ivory',1.6);
  const arch = wood('M-3 49V16C-3 -6 23 -6 23 16V49Z','ivory',82,1.8)
    + shape('M1 47V17C1 0 19 0 19 17V47Z','jade',1.8)
    + line('M1 16H19M10 17V45M2 10L10 16L17 10M10 6V16',ink,1.7)
    + line('M4 39V20H7M13 39V20H16',gold,1.4);
  return wood('M113 24L146 48V137L113 151Z','redwood',85)
    + shape('M126 66L139 72V96L126 92Z','jade',2)
    + line('M132 70V94M126 79L139 84M126 85L139 89','#3a2940',1.8)
    + wood(upper,'timber',76)
    + shape('M16 34H120V92H16Z','jade',2.5)
    + repeat(3,i=>place(window,27+i*31,47))
    + repeat(3,i=>place(arch,27+i*31,98))
    + wood('M14 87H122L148 97V103L120 99H14Z','ivory',0)
    + line('M20 95H116',brown,1.8)
    + repeat(8,i=>place(shape('M-4 0L0 -4L4 0L0 4Z',i%2?'jade':'petal',1,brown),26+i*12,92))
    + wood('M9 143H121L150 135V143L120 155H9Z','ivory',-3)
    + line('M13 149H119L143 141','#b85c40',1.8)
    + wood('M14 32L26 8H124L150 45L144 51L116 38H14Z','redwood')
    + repeat(11,i=>place(line('M20 31L30 9',brown,7)+line('M20 29L29 10','#ff8e4b',4),i*9,0))
    + wood('M10 25H125V37H10Z','ivory',4)
    + shape('M28 32L35 19H49Q66 -8 86 19H102L110 32Z','jade',2.3)
    + line('M36 27L41 23H52Q67 1 82 23H98L102 27','#ffdf76',2)
    + flower(67,21,1,'petal') + bead(13,30,4) + bead(122,30,4)
    + repeat(2,i=>place(cord('M0 0V27',gold,1.6) + oval(0,13,8,10,'seedLight',1.7)
       + line('M-6 7H6M-6 19H6',gold,2) + line('M-2 9V13',cream,1.4),20+i*96,99));
}

function hornbill() {
  const bill = 'M89 45Q64 18 32 31C6 42 1 62 3 86Q11 60 49 65Q78 71 89 45Z';
  const casque = 'M78 41Q60 10 29 7Q26 24 48 31Z';
  const body = 'M91 24C110 12 138 31 131 64Q158 102 137 130L120 138Q77 140 69 111Q61 82 73 66Z';
  const wing = 'M100 80Q121 67 134 84C143 103 141 119 163 144Q125 144 101 114Q89 96 100 80Z';
  return wood('M43 139L83 127L120 136L141 151L58 155Z','timber')
    + line('M61 150L127 147',gold,2)
    + wood(body,'redwood',31,3)
    + shape('M77 66Q104 71 117 45Q117 79 87 87Q102 120 128 126Q82 146 71 111Q62 86 77 66Z','ivoryLight',1.8,brown)
    + line('M74 81Q94 84 110 66M77 100Q80 113 94 116','#bc6430',1.7)
    + line('M88 28Q108 16 126 42','#fcad4a',2.7)
    + wood(wing,'timber',45)
    + repeat(4,i=>place(shape('M0 0Q4 18 25 33Q12 32 4 23Q-6 11 0 0Z',i===0?'ivory':'redwood',1.5,brown)
      +line('M1 11L11 24','#fb9849',1.3),103+7*i,82+i*1.5))
    + line('M112 111Q124 130 146 134',cream,4)
    + shape('M80 34Q95 21 113 38Q118 47 102 54L87 53Z','jade',1.9)
    + oval(98,39,10,10,'brass',1.6,brown) + dot(98,39,7,ink) + dot(95,36,2.7,'#fffbd8') + dot(101,42,1.1,gold)
    + shape(casque,'seedLight',2.7) + line('M32 11Q52 14 65 26',gold,3)
    + shape('M38 25L41 12L47 14L52 30Z',ink,0)
    + shape(bill,'seedLight',2.8)
    + clipped(bill,repeat(27,i=>{
      const x=7+(i*53)%76, y=20+(i*27)%43;
      return place(shape('M-6 4L-4 -4L7 -6L2 3Z',['#ffc221','#ffa529','#fff2a2','#74e7c2','#f47732','#ff815c'][i%6],0),x,y,i*31,.67+(i%3)*.22);
    }))
    + line(bill,ink,2.8)
    + line('M4 78Q19 47 48 56Q68 59 82 45',brown,2.4)
    + line('M12 55Q26 28 55 34',cream,3) + sparkle(38,34,1.1)
    + line('M78 129L74 138M82 129L80 138M87 129L86 137','#ffbf45',3.7)
    + flower(49,138,.83,'orchid');
}

// Profile of the Merlion with a curled mane, fish scales and an inlaid
// labradorite crest breaking over the foot of the pedestal.
function merlion() {
  const mane = 'M41 22Q51 3 67 9Q89 -2 102 12Q122 14 119 31Q136 46 122 64Q137 83 111 93L81 84L51 65Z';
  const curl = 'M0 0C32 -3 30 31 10 29Q-2 28 2 16C5 8 16 13 13 20Q18 16 14 11Q10 5 0 9Z';
  const face = 'M62 17Q37 13 35 34L14 42L19 56Q32 60 41 53L55 56Q39 65 24 61L28 74L54 78L80 55L72 31Z';
  const torso = 'M47 74Q12 96 37 125L108 130Q80 103 112 82L65 63Z';
  const wave = 'M28 119Q40 126 68 118Q96 122 112 106C146 75 170 109 153 125Q142 136 131 122Q146 120 138 113Q128 109 120 130Q109 152 72 146Q33 147 10 132Q28 132 39 129Z';
  return wood('M16 135Q70 117 139 133L145 147Q81 167 13 149Z','redwood',0)
    + line('M19 144Q80 160 140 142',gold,3)
    + wood(torso,'redwood',60,2.9)
    + clipped(torso,repeat(4,j=>repeat(5,i=>place(shape('M0 0Q9 25 20 0','timber',1.6,brown)
      +line('M3 2Q9 13 16 2',cream,1.7),28+i*19+(j%2)*9,111-j*11))))
    + wood('M48 73Q14 101 47 126L62 123Q32 95 67 74Z','ivory',50)
    + line('M38 89L49 93M35 99L46 103M38 111L49 112',brown,1.7)
    + wood(mane,'redwood',61,2.8)
    + repeat(4,i=>place(shape(curl,'timber',2,brown)
      + line('M3 3Q21 0 22 17M6 17L9 15',cream,2),83+i*5,9+i*17,13+i*6,1.02))
    + shape('M19 53Q27 69 50 66L65 48L33 41Z',ink,2)
    + wood(face,'timber',14,2.6)
    + shape('M18 40L28 36Q40 53 65 39Q52 58 21 56Z','ivoryLight',1.2,brown)
    + shape('M13 42Q21 37 27 42L21 51Q15 50 13 42Z',ink,1)
    + line('M16 43L20 42',cream,1.5)
    + line('M41 28Q55 17 69 31',brown,5) + line('M40 25Q54 14 70 28',cream,2)
    + shape('M40 33Q51 25 63 31Q53 43 40 33Z','brass',1.5)
    + dot(48,33,3.6,ink) + dot(47,31,1.3,'#fff')
    + line('M31 46L45 45M32 50L41 50',brown,1.4)
    + shape('M63 24Q85 5 88 23Q91 36 68 38Z','ivory',1.7)
    + oval(79,26,5,6,'redwood',1,brown)
    + repeat(3,i=>place(shape(curl,'redwood',1.7,brown)+line('M3 3Q21 0 22 17',gold,1.8),67+i*4,37+i*13,20+i*13,.93))
    + line('M30 69Q46 73 58 63',cream,2.7)
    + shape(wave,'dusk',2.6)
    + clipped(wave,repeat(6,i=>place(shape('M10 137Q74 145 117 112L89 141L44 143Z',
      ['#3fc0df','#124178','#fcd36e','#376592','#16a993','#85fdd8'][i],0),i*9-12,i*3-8)))
    + line('M24 135Q77 153 113 123Q136 92 145 114M112 110Q138 84 152 108','#9ff9fa',2.4)
    + line('M68 144Q108 144 119 123M140 127Q151 125 151 118','#397bb6',2.3)
    + sparkle(124,110) + sparkle(71,133,.6);
}

save('saga_gasing', gasing(), 13);
save('trumpet_kebaya_fan', fan(), -7);
save('tanjong_songbird', songbird(), -7);
save('almond_sampan', sampan(), -17);
save('flame_kite', kite(), 12);
save('pulai_lantern', lantern(), 6);
save('penda_orchid', orchid(), -9);
save('kempas_shophouse', shophouse());
save('balau_hornbill', hornbill(), -4);
save('merbau_merlion', merlion());
