// Original close-combat awakening insignia. Render with Node, Inkscape and
// ImageMagick 7. Pass one class id to regenerate only that trio.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = new URL('../../assets/awakenings/', import.meta.url);
mkdirSync(dir, { recursive: true });
const ink = '#1b193c', light = '#fffadd', rim = '#ffec8a', dark = '#772838';
const tones = {
  pearl: 'ffffff fffbd6 f5cb96 bb7b61 673053',
  snow: 'ffffff effcff b6e6fe 7d87ca 46386b',
  steel: 'ffffff add7ee 627eb7 343b76 1e173d',
  shade: '799bd6 454675 292344 1c142e 0e0c20',
  bronze: 'ffeb94 f0a859 be633e 863138 461c37',
  gold: 'fff59d ffd933 ff9f12 e04c0a 862044',
  sun: 'ffffea fff764 ffaf00 f74412 9c1628',
  flame: 'ffe892 ff9d25 ff4a13 d51835 780749',
  red: 'ffce83 ff6260 d82046 8c1042 41163d',
  rose: 'fff6b1 ff9ebf fd3c96 b92082 6b175f',
  violet: 'ffe4f3 c694ff 8144d9 4c2696 281048',
  plum: 'ffa1df b545b6 821981 5c185f 351947',
  ocean: 'c9ffff 61d8fe 187bee 3a36b2 22104f',
  aqua: 'f1ffff 75fff2 13c1d2 2664b4 26256d',
  jade: 'e5ff8b 65e792 08b498 086778 132d57',
  leaf: 'f7ffa4 a4f74a 56bd58 048161 0e424a',
  wood: 'ffdc8e c88445 944030 5c2432 2a1534',
};
const defs = Object.entries(tones).map(([name, palette]) => {
  const stops = palette.split(' ').map((c,i) => `<stop offset="${[0,28,57,85,100][i]}%" stop-color="#${c}"/>`).join('');
  return `<radialGradient id="${name}" cx=".32" cy=".1" r=".94">${stops}</radialGradient>
  <linearGradient id="${name}L" x2=".24" y2="1">${stops}</linearGradient>`;
}).join('');
const colour = c => c === 'none' || c.startsWith('#') ? c : `url(#${c})`;
const style = (c,w,s) => `fill="${colour(c)}" stroke="${colour(s)}" stroke-width="${w}"`;
const p = (d,c,w=5,s=ink) => `<path d="${d}" ${style(c,w,s)}/>`;
const l = (d,c=light,w=3) => p(d,'none',w,c);
const e = (x,y,a,b,c,w=4,s=ink) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" ${style(c,w,s)}/>`;
const o = (x,y,r,c,w=4,s=ink) => e(x,y,r,r,c,w,s);
const g = (body,x=0,y=0,angle=0,scale=1,h=scale) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale} ${h})">${body}</g>`;
const pair = body => body + g(body,0,0,0,-1,1);
const many = (n,draw) => Array.from({length:n},(_,i) => draw(i)).join('');
const glint = (x,y,k=1,c=light) => g(p('M0 -14Q2 -2 11 0Q2 2 0 14Q-2 2 -11 0Q-2 -2 0 -14',c,1,c),x,y,0,k);
const chain = (d,c='goldL',w=8) => l(d,ink,w+6)+l(d,c,w)+l(d,rim,w*.15);
const stud = (x,y,r=7,c='gold') => o(x,y,r,c,2.5)+o(x-.29*r,y-.35*r,r*.25,light,0);
const jewel = (x,y,c='red',k=1) => g(
  p('M0 -31L26 0L0 31L-26 0Z','goldL',3.7)+p('M0 -23L18 0L0 23L-18 0Z',c,3)
  +p('M0 -20L-15 0L0 -4Z',light,0)+p('M0 -4L15 0L0 20Z',rim,0)+glint(-8,-8,.45),x,y,0,k);
const crest = c => p('M0 -86Q29 -58 72 -55L68 12Q61 55 0 90Q-61 55 -68 12L-72 -55Q-29 -58 0 -86Z','goldL')
  +p('M0 -72Q28 -48 60 -45L56 10Q50 46 0 77Q-50 46 -56 10L-60 -45Q-28 -48 0 -72Z',c+'L',3)
  +pair(l('M-52 -38L-49 8Q-43 40 0 68',rim,2)+stud(-63,-47,4));
const wing = (c='snow',line='#6988be') => p('M-3 8Q-44 -1 -106 -61Q-111 -25 -91 -8L-102 -13Q-97 11 -74 21L-83 20Q-57 51 -12 35Z',c+'L')
  +l('M-94 -13Q-68 6 -32 9M-74 21Q-55 28 -22 22',line,3.5)
  +l('M-95 -38Q-80 -13 -42 -4',light,4)
  +p('M-22 4Q-58 5 -78 -14Q-66 15 -34 18L-53 21Q-38 32 -15 28Z','goldL',3);
const flame = (c='flame',core='sun') => p('M0 24Q-40 20 -40 -13Q-40 -30 -33 -43Q-32 -30 -24 -27Q-34 -58 -7 -93Q-9 -67 11 -51Q20 -40 18 -33Q27 -40 28 -55Q64 0 0 24Z',c)
  +p('M-4 19Q-29 11 -26 -13L-17 -5Q-14 -27 1 -44Q-4 -24 12 -15L20 -26Q32 13 -4 19',core,2,dark)
  +p('M-3 12Q-13 5 -5 -14Q-2 -4 8 -1Q9 8 -3 12',light,0)+glint(-27,-55,.5);
const crown = (x=0,y=0,k=1,c='red') => g(p('M-38 12L-49 -35L-21 -15L0 -52L21 -15L49 -35L38 12Q0 26 -38 12Z','goldL')
  +pair(stud(-49,-35,7)+stud(-28,-5,5,c)+l('M-40 -24L-33 -10',light,2))
  +p('M-40 7Q0 16 40 7L40 19Q1 29 -40 19Z','gold',3)+stud(0,-51,6)+jewel(0,-13,c,.7),x,y,0,k);
const eye = (x,y,c='gold',k=1,a=0) => g(p('M-24 -11Q0 -12 21 8Q-11 25 -24 -11Z',c,4)
  +e(-2,4,5.5,8,'shade',0)+o(-7,-1,4,light,0),x,y,a,k);
const fur = (c,outer=c) => p('M0 -61Q-42 -65 -57 -29L-74 -36L-68 -6L-82 -10L-69 16L-81 22L-45 51L-45 64L0 81L45 64L45 51L81 22L69 16L82 -10L68 -6L74 -36L57 -29Q42 -65 0 -61Z',outer+'L')
  +p('M0 -55Q-48 -55 -52 -3L-65 -6L-56 17L-62 23L-28 49L0 60L28 49L62 23L56 17L65 -6L52 -3Q48 -55 0 -55',c,2.5);
const muzzle = (c='pearl') => p('M0 14Q-32 9 -36 32Q-29 60 0 46Q29 60 36 32Q32 9 0 14Z',c,3)
  +p('M-13 21Q0 16 13 21Q11 33 0 36Q-11 33 -13 21Z','shade',3)
  +l('M0 35Q-1 47 -14 46M0 35Q1 47 14 46',ink,3)+l('M-8 23L-3 22',light,2);
const ear = (c='wood',k=1,a=0) => g(p('M-57 -12Q-79 -38 -72 -78Q-44 -71 -23 -44Z',c)
  +p('M-57 -29L-64 -63Q-50 -54 -40 -40Z','rose',3),0,0,a,k);
const horn = p('M-40 -20Q-94 -23 -87 -91Q-75 -57 -30 -51Z','pearl')+l('M-76 -59Q-64 -42 -46 -43',light,4);
const lotusPetal = c => p('M0 0Q-41 -31 0 -89Q41 -31 0 0Z',c,4)+l('M-11 -34Q-15 -54 -2 -74',light,3)+l('M0 -5L0 -48','#a53c65',2);
function save(name, trio) {
  if (process.argv[2] && process.argv[2] !== name) return;
  for (const [i,body] of trio.entries()) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="-160 -160 320 320">
      <defs>${defs}</defs><g stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
    const png = execFileSync('inkscape',['--pipe','--export-type=png','--export-filename=-'],{input:svg});
    execFileSync('magick',['png:-','-trim','+repage','-resize','152x152','-gravity','center','-background','none','-extent','160x160',
      '-define','webp:lossless=true',fileURLToPath(new URL(`${name}-${i}.webp`,dir))],{input:png});
  }
}
// Viper fangs, a bat eclipsing the moon, and a silk hood.
save('rogue', [
  p('M0 -66C-78 -95 -111 -30 -72 29Q-38 69 -20 55L0 86L20 55Q38 69 72 29C111 -30 78 -95 0 -66','jadeL')
    +pair(p('M-59 -57Q-94 -12 -47 31L-27 12L-51 -51Z','leaf',3)
      +many(4,i=>g(l('M-17 0L0 -9L17 0',ink,3),-64+i*i*2,-33+i*17,-23)))
    +p('M-43 -12Q-40 79 0 62Q40 79 43 -12Z','red')+p('M0 27L-2 87L-19 101L0 96L20 102L7 84L5 27','roseL',3)
    +pair(p('M-40 7L-21 12L-25 62Q-42 47 -40 7Z','snowL'))
    +p('M0 -64Q-38 -74 -62 -39L-41 11L-11 29L11 29L41 11L62 -39Q38 -74 0 -64Z','jade')
    +pair(eye(-35,-23,'sun',.8)+o(-11,10,3,ink,0))+jewel(0,-46,'leaf',.6)+glint(-66,-60),
  pair(g(wing('violet','#49236a'),0,0,-7,1.05))
    +p('M28 -86A86 86 0 1 0 79 50Q-27 71 28 -86Z','goldL')
    +l('M9 -76Q-56 -54 -60 5',light,5)
    +p('M0 -16L-40 -43L-42 6L-31 29L0 48L31 29L42 6L40 -43Z','shade')
    +pair(eye(-20,4,'rose',.6,-8)+p('M-13 22L-7 33L-5 22Z',light,1))+jewel(0,-12,'violet',.4)+glint(51,-56,1.7,'gold')+glint(74,-33,.8,'sun'),
  p('M-5 -94Q-66 -68 -69 -3L-89 39L-61 45L-78 61L0 93L78 61L61 45L89 39L69 -3Q66 -68 -5 -94Z','oceanL')
    +pair(l('M-8 -81Q-54 -52 -61 -7M-52 52L-40 60',rim,4))
    +p('M0 -52Q-67 -34 -54 41L0 64L54 41Q67 -34 0 -52Z','shade',4)
    +pair(eye(-25,-6,'aqua',.76,-6))
    +p('M-61 18L-19 13L54 35L82 68L51 61L60 78L-42 48Z','aquaL')
    +l('M-50 26Q-22 24 25 41M42 56L51 59',light,3)+jewel(-36,38,'violet',.64)+glint(44,-51),
]);

const mane = many(13,i=>g(p('M-27 -50Q-37 -78 0 -102L26 -55L0 -39Z','red',3)
   +l('M-17 -64L-3 -89',rim,3),0,0,i*360/13));
const pennant = p('M-98 18C-67 -40 -19 -49 28 -20Q71 -2 114 -37L77 -1L102 7Q51 44 -5 14Q-37 -3 -98 18Z','aquaL')
  +l('M-57 -2Q-17 -22 18 -3Q51 12 82 -1',light,3);
save('swordsman', [
  mane+pair(g(ear('gold'),0,0,0,.75))+fur('gold','flame')+pair(eye(-27,-4,'red',.88))
    +p('M-18 43Q0 90 18 43Z','shade',3)+muzzle()+crown(0,-54,.8)+glint(-60,-69)+glint(77,8,.8),
  g(pennant,0,-36,12,.87)+g(pennant,0,47,6,.8)+g(pennant,0,10,-27)
    +g(p('M-10 50Q-55 -6 0 -85Q21 -49 14 -26L38 -37L-7 62Z','snowL')+l('M-7 54L0 -66','#2d6787',2.5)
    +l('M-5 15L17 -10M-9 -3L-20 -24','#3893a7',3),0,4,27)+jewel(-14,21,'jade',.82)+glint(47,-76,1.2,'sun'),
  g(crest('ocean'),0,18,0,1.2,.96)
    +p('M-45 47L-34 -39L-49 -47L-49 -83L-26 -83L-26 -68L-12 -68L-12 -87L12 -87L12 -68L26 -68L26 -83L49 -83L49 -47L34 -39L45 47Q0 66 -45 47Z','snowL')
    +p('M7 -55H43L33 -39L43 47L0 56Z','steelL',1)+l('M-46 -54H46M-33 -38H33M-38 -11H38M-20 -37V-12M13 -37V-12',ink,3)
    +p('M-20 53V22Q0 -7 20 22V53Z','shade',3)+jewel(0,-24,'ocean',.63)+glint(-46,-72),
]);

const surf = p('M-107 13Q-64 -49 -29 -7Q-51 -15 -59 1Q-24 -10 -10 13Q25 44 72 6Q85 -4 109 -2Q95 17 63 30Q0 69 -69 24Q-93 11 -107 13Z','oceanL',4)
 +l('M-95 3Q-72 -17 -53 -13M-54 8Q-30 11 -16 23Q8 38 45 26',light,5);
const tentacle = p('M-21 -15C-74 77 -116 6 -91 -24C-82 -37 -66 -19 -78 -11C-94 3 -67 40 -52 -11Z','violetL',4)
  +many(5,i=>stud(-86+i*i*2.4,-6+12*i-i*i*.9,4,'rose'));
save('corsair', [
  pair(g(tentacle,0,9,23)+g(tentacle,0,30,-10)+g(tentacle,0,40,-53,.78))
    +p('M-47 -18C-85 -119 85 -119 47 -18L54 6Q0 55 -54 6Z','violet')
    +pair(eye(-26,-7,'sun',.98)+stud(-39,-43,5,'pearl'))+p('M-12 16L0 39L12 16Z','goldL',3)
    +jewel(0,-48,'aqua',.7)+glint(38,-72),
  g(surf,0,34,3)+g(wing(),-3,-16,12,1.1)+g(wing(),1,-3,-11,-1.1,1.1)
    +p('M-28 8Q-13 -23 5 -33Q44 -53 48 -11L27 2Q9 33 -26 30L-70 36L-53 18L-71 1Z','snow')
    +p('M39 -17Q67 -14 68 -1L41 -2Z','goldL',3)+stud(23,-17,7,'shade')
    +p('M-8 -11Q10 6 34 -1L26 10Q-4 9 -16 -4Z','redL',3)+g(surf,2,56,-4,.78)+glint(-40,-39,1.3,'sun'),
  g(g(surf,0,21,7)+o(0,-68,26,'gold',5)+o(0,-68,12,'oceanL',3)
    +p('M-10 -45H10V47Q45 36 56 2L42 6L77 -34L91 22L76 13Q60 59 0 87Q-60 59 -76 13L-91 22L-77 -34L-42 6L-56 2Q-45 36 -10 47Z','steelL')
    +l('M-4 -38V59M-69 12Q-55 48 -20 58',light,4)+chain('M-44 -28H44','goldL',14)
    +jewel(0,-28,'aqua',.68)+chain('M9 -73C87 -79 34 -2 1 6Q-44 26 -14 48','goldL',8),0,0,18),
]);

save('paladin', [
  many(12,i=>g(p('M-19 -47L0 -101L19 -47Z','sun',3),0,0,i*30))
    +o(0,0,67,'redL')+o(0,0,56,'sun')+crown(0,0,1,'red')+glint(-49,-32)+glint(58,35,.75),
  pair(g(wing(),0,13,4,.95))
    +g(p('M-74 -13Q15 -13 54 -62L54 51Q21 7 -74 7Z','goldL')
      +e(54,-5,25,57,'bronze',7,'#ffdf79')+e(51,-4,16,37,'wood',3)
      +chain('M-21 0C-18 63 61 26 11 -3','goldL',10)+chain('M-82 -18V9','bronze',11)
      +p('M-34 5V72L-8 51L18 72V4Z','roseL')+jewel(-8,27,'gold',.72),0,0,-43)
    +glint(81,-72,1.05,'sun'),
  pair(g(wing('aqua'),0,8,6,.94))
    +o(0,-72,21,'gold')+o(0,-72,9,'steel',2)+stud(0,62,24,'gold')
    +p('M0 -64Q-45 -63 -48 -13Q-47 17 -68 33Q-88 62 0 66Q88 62 68 33Q47 17 48 -13Q45 -63 0 -64Z','ocean')
    +chain('M-63 38Q0 54 63 38','goldL',10)+chain('M-40 -39Q0 -28 40 -39','goldL',6)+jewel(0,0,'aqua',1.15)
    +l('M-33 -22L-39 8',light,4)+glint(-49,-8),
]);
const helm = c => p('M0 -69Q-66 -65 -63 -4L-54 53L0 84L54 53L63 -4Q66 -65 0 -69Z',c)
  +p('M0 -65V78L51 50L58 -4Q62 -58 0 -65','shadeL',2)
  +p('M-62 -26L0 -6L62 -26L58 4L0 25L-58 4Z',ink,3)
  +pair(l('M-52 -14L-13 0','#95f4ff',5)+l('M-29 -6L-17 -1',light,2))
  +p('M-61 -1L0 17L61 -1L55 52L0 83L-55 52Z',c+'L')
  +pair(many(3,i=>g(l('M-4 0L1 22',ink,5),-42+i*13,19+i*4)))
  +p('M-12 -53L0 -74L12 -53L6 73L0 84L-6 73Z','goldL',3)+jewel(0,-5,'aqua',.61);
save('knight', [
  pair(g(wing('red','#5a1339'),-2,6,-1,.94)+horn)+g(flame(),0,76,180,.72)
    +p('M0 -77L19 -53L63 -67L49 -24L70 -28L38 14L24 52H-24L-38 14L-70 -28L-49 -24L-63 -67L-19 -53Z','red')
    +pair(eye(-30,-12,'sun',.85,-15)+p('M-39 33L-27 66L-19 34Z','pearl',3))
    +p('M-37 21L-18 8H18L37 21L30 44H-30Z','redL',4)
    +pair(e(-17,25,4,7,ink,2))+jewel(0,-39,'red',.96)+glint(10,-48),
  pair(g(wing('gold',dark),0,-1,9,1.04)+g(ear('bronze'),0,4,0,.8))
    +g(fur('pearl','bronze'),0,0,0,.77,.97)
    +pair(eye(-25,-5,'ocean',.95)+l('M-37 19L-25 29','#cc674a',3))
    +p('M0 3Q38 20 0 58Q-38 20 0 3Z','gold')+p('M0 9V51L17 25Z','bronze',1)
    +p('M-36 -41L-7 -81L0 -67L26 -90L26 -56L48 -61L12 -29Z','snow',4)+jewel(0,-31,'ocean',.67),
  pair(p('M-30 -12Q-89 -9 -96 54L-74 47L-79 78L-43 68L-30 91L0 67Z','oceanL')
    +l('M-81 39Q-73 23 -54 18',rim,3))+helm('steel')+crown(0,-64,1.13,'ocean')+glint(-45,-67),
]);

const roundEar = c => o(-51,-46,31,c,5)+o(-51,-46,19,'rose',3);
const tusk = p('M-22 57Q-69 58 -61 5Q-51 31 -24 31Z','pearlL')+l('M-53 31L-41 44',light);
const ice = p('M0 -34L-14 -65L0 -104L14 -65Z','aqua',3)
  +p('M0 -98V-43L10 -65Z','ocean',1)+l('M-9 -65L-2 -84',light);
save('berserker', [
  pair(ear('wood'))+fur('bronze','wood')
    +p('M-38 -47L-20 -80L-14 -66L12 -98L15 -73L39 -80L25 -36L0 -20Z','shade')
    +pair(eye(-28,-13,'sun',.94,-11)+tusk)
    +e(0,33,36,25,'bronze',5)+e(0,32,29,18,'rose',3)+pair(e(-12,32,6,10,ink,1))
    +chain('M-11 46A17 17 0 1 0 11 46','goldL',8)+glint(-14,66),
  many(9,i=>g(ice,0,0,i*40))+pair(g(ear('steel'),0,-10))+fur('snow','ocean')
    +p('M-49 -26L-24 -51L0 -62L24 -51L49 -26L24 -19L0 17L-24 -19Z','steel',3)
    +pair(eye(-30,-4,'aqua',.96,-10)+p('M-38 19L-58 9L-42 27Z','ocean',2))
    +muzzle('snow')+jewel(0,-39,'aqua',.72)+glint(44,-67),
  pair(roundEar('wood'))+p('M0 -62Q-56 -68 -72 -9L-78 31L-54 61L0 80L54 61L78 31L72 -9Q56 -68 0 -62Z','wood')
    +pair(p('M-55 -13Q-26 -35 -9 -4Q-43 26 -55 -13Z','bronze',3)+stud(-32,-4,9,'shade')
      +l('M-63 17L-53 28M-49 15L-43 22',rim,3))
    +g(muzzle(),0,-6,0,1.25)+p('M-24 -49L0 -39L24 -49L0 -19Z','gold',3)
    +chain('M-64 42Q0 82 64 42','goldL',10)+jewel(0,61,'jade',.85)+glint(-55,-51),
]);

const rocks = p('M-78 22L-89 -20L-62 -49L-19 -37L-8 19L-41 53Z','steelL')
  +p('M-84 -19L-61 -46L-30 -32L-65 -7Z','snow',2)
  +p('M-65 -7L-31 -28L-38 38Z','shade',2)+l('M-82 -15L-73 18L-46 40','#42ffcd',4);
const bolt = p('M7 -79L-46 8L-8 5L-24 80L49 -19L11 -13L38 -83Z','sun')
  +l('M14 -70L-28 -4L-18 -5M25 -6L-4 30',light,4);
save('juggernaut', [
  pair(g(flame(),-31,-5,-40,.79))+g(flame(),0,-8,6,1.05)
    +p('M-97 62L-56 13L-41 -34L41 -34L56 13L97 62L54 80H-54Z','shade')
    +p('M-41 -27L-68 41L-30 14L-13 43L0 1L19 36L36 16L65 44L41 -27Z','flameL',3)
    +e(0,-31,43,12,'sun',4)+p('M-25 79L-11 26L0 11L11 38L33 79Z','red',3)
    +l('M-16 72L0 30L5 47L15 68',rim,5)+pair(stud(-81,-50,7,'flame'))+glint(25,-73),
  many(6,i=>g(p('M-43 -60L-33 -83L30 -109L7 -82L46 -85L14 -53Z','violet',4)
      +l('M-29 -77L4 -92',light,3),0,0,60*i))
    +o(0,0,77,'goldL')+o(0,0,64,'violet')+o(0,0,50,'shade')
    +many(8,i=>g(stud(0,-57,5,'snow'),0,0,i*45))+g(bolt,-5,1,-4,1.09)+glint(-51,-41),
  pair(g(rocks,-6,34,7))+p('M-68 -41L-41 -77L10 -86L53 -72L71 -34L55 42L30 76H-30L-55 42Z','steel')
    +p('M-66 -35L0 -15L66 -35L57 11L0 31L-57 11Z','shade',4)
    +pair(p('M-48 -14L-14 -5L-25 9L-46 5Z','jade',2)+l('M-42 -7L-24 -2',light,3)
      +l('M-47 -52L-20 -65M-43 35L-28 57','#84ffcb',5))
    +p('M-23 25L0 -1L23 25L15 68H-15Z','steelL',4)+jewel(0,-39,'jade')+glint(-33,-69),
]);
const wreath = pair(many(5,i=>g(p('M-8 0Q-42 -14 -24 -52Q7 -32 -8 0Z','leaf',3)
  +l('M-10 -5L-22 -41',light,2),-17-51*Math.sin(.64*i),74-23*i-i*i*1.3,29-16*i))
  +chain('M2 80Q-82 62 -68 -31','jadeL',6));
save('gladiator', [
  p('M-30 -21L-82 -58Q-21 -139 79 -65L92 7L35 -4Z','red')
    +many(7,i=>g(l('M0 -32L0 -83',dark,4)+l('M-6 -62L-6 -77',rim,2),0,2,-45+19*i))
    +p('M-52 -37Q-15 -79 44 -32L33 -4H-34Z','bronze')
    +p('M-63 6Q-52 -55 0 -44Q59 -47 63 10L49 72L21 91L0 51L-21 91L-49 72Z','gold')
    +p('M-50 -2L0 14L50 -2L46 14L18 29L14 75L0 54L-14 75L-18 29L-46 14Z','shade')
    +pair(l('M-40 7L-15 15',rim,4)+stud(-38,45,7,'red'))
    +p('M-9 -17H9L6 42L0 48L-6 42Z','bronze',3)+jewel(0,-21,'red',.85)+glint(-44,-29),
  g(pennant,5,52,1,.86)
    +g(p('M-39 -66L25 -66L7 -3Q14 15 64 22Q85 29 75 50L26 61L-66 51L-60 7Z','oceanL')
      +p('M-64 33Q20 56 78 36L76 55Q18 76 -68 52Z','goldL',4)
      +chain('M-43 -56L26 -56','gold',12)
      +pair(l('M-19 -40L17 -18',rim,5))
      +chain('M14 11L6 39M40 18L33 39','gold',9)+g(wing(),-24,10,15,.83)+jewel(-29,10,'aqua',.82),8,8,-23)
    +glint(67,-55,1.4,'gold')+glint(90,-28,.7,'aqua'),
  wreath+pair(chain('M-35 -46C-109 -82 -67 18 -26 2','goldL',10))
    +p('M-44 -57Q-51 5 -13 21L-13 46L-36 59H36L13 46L13 21Q51 5 44 -57Z','goldL')
    +e(0,-58,48,12,'bronze')+e(0,-59,37,6,'shade',2)+chain('M-39 59H39','bronze',9)
    +l('M-33 -35Q-34 -7 -18 7',light,4)+jewel(0,-16,'jade',.87)+glint(37,-46)+glint(-54,31,.7),
]);

const star = c => p('M0 -66L17 -23L64 -21L28 10L40 57L0 32L-40 57L-28 10L-64 -21L-17 -23Z',c)
  +p('M0 -58L0 0L17 -19L56 -18L0 0L25 10L35 51L0 0L0 28L-33 49L0 0L-23 9L-55 -18L0 0L-15 -21Z','sun',2,dark)
  +stud(0,0,15,'rose')+glint(-8,-7,.65);
const coral = c => chain('M-22 63Q-68 18 -59 -58M-56 8Q-90 -1 -90 -29M-58 -16Q-32 -24 -35 -50M-46 31Q-83 38 -92 21',c+'L',14)
  +stud(-59,-58,9,c)+stud(-90,-29,8,c)+stud(-35,-50,9,c)+stud(-92,21,8,c);
save('lancer', [
  p('M-62 -7Q-25 -78 107 -98L50 -56L85 -61L46 -12L73 -24L12 63Z','rose')
    +p('M-38 -3L52 -73L19 -33L49 -40L10 37Z','pearlL',3)+g(star('gold'),-28,26,13,1.05)
    +glint(-55,-59,1.45,'rose')+glint(-77,-37,.75,'sun')+glint(79,-8,1.12,'gold'),
  g(surf,0,43,-4,.92)
    +p('M-64 52L-39 15L-54 -9L-22 -1L-7 -52L-52 -69L0 -75Q48 -79 44 -31Q44 26 -10 42Z','ocean')
    +p('M30 -48L106 -9L33 -22Z','shade',4)
    +p('M24 -29Q31 15 -29 31L-10 -10L-9 -35Z','flame',3)
    +p('M-9 -39L19 -31L0 -14L-14 -23Z','pearl',2)+stud(16,-49,10,'shade')
    +g(wing('aqua'),-9,4,13,.88)+stud(-27,8,9,'ocean')+glint(44,-63)+glint(-62,33,.7,'aqua'),
  pair(coral('red'))
    +p('M0 -86L-37 -34L-35 19L-54 46H54L35 19L37 -34Z','pearl')
    +p('M0 -88L-42 -31Q0 -40 42 -31Z','roseL')+jewel(0,-4,'aqua',.66)
    +p('M0 73Q-64 39 -57 7Q-49 -7 -35 10Q-31 -14 -12 5Q0 -12 12 5Q31 -14 35 10Q49 -7 57 7Q64 39 0 73Z','rose')
    +pair(l('M-35 10L-8 57M-12 5L-4 49',rim,4))+g(surf,0,52,0,.83)+stud(0,52,22,'pearl')+glint(-11,46)
    +stud(44,-73,7,'aqua')+stud(70,-85,11,'aqua'),
]);

const knuckle = i=>g(p('M-15 25V-13Q-12 -25 0 -23Q12 -25 15 -13V25Z','bronze',4)
  +p('M-16 8L-15 -13Q0 -22 15 -13L16 8Z','gold',3)+l('M-11 -5L1 -10',light),-44+i*30,[-19,-30,-26,-15][i]);
save('brawler', [
  pair(g(flame(),-48,10,-24,.93))+g(flame(),0,-11,4,1.08)
    +g(p('M-51 -14H57L48 35L34 63H-39L-53 34Z','redL')+many(4,knuckle)
      +p('M-46 33Q-88 3 -55 -11L-15 -4Q4 5 -15 21L-33 17L-23 32Z','bronze')
      +chain('M-47 50H39','goldL',19)+jewel(0,45,'red',.8),0,14,-12)+glint(-23,-28),
  g(p('M-53 68Q-94 57 -78 0C-54 -79 45 -79 67 -12Q73 37 96 17Q104 8 87 -4Q128 -1 110 37Q91 67 61 49Q36 90 -53 68Z','plum')
    +p('M-41 16Q-9 -34 21 7Q51 25 36 49Q20 62 -2 51Q-40 68 -54 44Q-62 26 -41 16Z','rose')
    +pair(g(e(0,0,18,24,'rose')+p('M-12 -19Q-16 -39 4 -43L11 -21Z','pearl',3)
        +glint(-5,-9,.6),-22,-46,-3)
      +g(e(0,0,15,21,'rose')+p('M-12 -19Q-16 -39 4 -43L11 -21Z','pearl',3),-58,-15,-26))
    +jewel(-6,25,'violet',.68),0,0,-18)+glint(66,-59,1.28,'rose'),
  pair(g(roundEar('shade'),0,0,0,.9))+fur('shade','steel')
    +p('M-52 -35Q0 -70 52 -35L26 -26L9 12L29 28L0 58L-29 28L-9 12L-26 -26Z','snow')
    +pair(eye(-32,-9,'aqua',.84)+p('M-68 8L-14 18L-46 32Z','snow',3))
    +muzzle('snow')+p('M-79 19L0 65L79 19L72 61L0 92L-72 61Z','steelL')
    +pair(stud(-57,52,7,'snow')+stud(-34,62,6,'snow'))+jewel(0,69,'ocean',.8)+glint(34,-40),
]);
const blossom = (x,y,k=1) => g(many(5,i=>g(p('M0 1Q-24 -11 -6 -26L0 -20L6 -26Q24 -11 0 1Z','rose',2),0,0,72*i))
  +stud(0,0,7),x,y,0,k);
const gate = p('M-84 -74Q0 -48 84 -74L69 -47H-69Z','shade')
  +p('M-58 -49H-36L-39 68H-68ZM58 -49H36L39 68H68Z','red',4)
  +pair(l('M-52 -38L-58 48',rim,3)+chain('M-65 56H-42','shade',15))
  +chain('M-75 -23H75','red',10)+jewel(0,-33,'gold',.85);
save('samurai', [
  pair(g(horn,4,-5,-5,.97))
    +p('M-18 -56L0 -73L18 -56L57 -51L56 -21L82 -29L58 27L42 33L38 71L0 89L-38 71L-42 33L-58 27L-82 -29L-56 -21L-57 -51Z','red')
    +pair(eye(-32,-6,'sun',1,-29)+p('M-59 -37Q-21 -38 -6 -6Z','shade',2)
      +l('M-49 5L-34 16L-20 14',dark,4))
    +p('M-46 21Q0 42 46 21Q26 74 0 65Q-26 74 -46 21Z','shade',4)
    +pair(p('M-43 49L-49 14L-21 43L-19 29L-4 31L-11 45L-14 58Z','pearl',3)
      +p('M-21 60L-9 46L-2 66Z','snow',2))
    +p('M-15 20L0 -7L15 20L0 25Z','bronze',3)+jewel(0,-38,'red',.84)+glint(54,-61),
  p('M-36 20L-27 -79L23 -6L91 -62L51 34Z','roseL')
    +p('M-70 12L-48 -55L4 15L89 46L-17 68Z','pearlL')
    +p('M-48 -55L-20 26L-17 68L4 15Z','roseL',3)
    +p('M-47 -58L-82 -58L-106 -32Z','flame',4)+p('M-82 -58L-49 -55L-63 -31Z','snow',3)
    +p('M-22 28L99 -51L53 40L-17 68Z','snowL')
    +p('M-19 29L99 -51L-1 39Z','rose',3)+l('M-1 44L-14 60',ink,2)
    +blossom(17,40,.75)+blossom(38,-62,.96)+blossom(-79,48,.57),
  o(0,-4,77,'sun')+many(4,i=>g(l('M-78 0H69',rim,3),0,-38+i*22))
    +gate+chain('M-47 -17Q0 23 47 -17','bronze',6)
    +pair(p('M-30 -6V9L-25 7L-32 23L-13 11L-18 5L-19 -2Z','pearl',2))
    +g(p('M-79 0H79L93 19H-93Z','steelL')+l('M-70 6H76',light,3),0,63)
    +blossom(64,36,1.08)+blossom(-60,61,.82)+glint(-72,-60),
]);

const wheat = c=>pair(many(5,i=>g(p('M0 0Q-24 -2 -22 -31Q-1 -27 0 0Z',c,3)
    +l('M-14 -34L-19 -52',rim,2)+l('M-16 -23L-8 -13',light,2),0,-13*i)))
  +p('M0 -69Q-21 -88 0 -108Q21 -88 0 -69Z','gold',3)+chain('M0 0V65','bronze',5);
const bullHorn = p('M-38 -6Q-132 -15 -100 -87Q-93 -44 -72 -48L-42 -62Z','bronzeL')
  +p('M-97 -74Q-90 -1 -44 -27L-49 -8Q-111 -19 -97 -74Z','gold',2)
  +l('M-79 -39L-70 -20M-64 -46L-55 -20',rim,4);
const elephantEar = p('M-21 -34Q-75 -108 -104 -34Q-107 3 -76 37L-74 59L-32 41Z','violet')
  +p('M-34 -23Q-77 -74 -91 -34Q-94 -1 -69 17L-68 39L-39 26Z','roseL',3)
  +l('M-83 -21L-60 -8M-79 -35L-58 -20',rim,2);
save('halberdier', [
  pair(bullHorn)
    +p('M0 -61L49 -48L61 7L39 22L28 62L0 78L-28 62L-39 22L-61 7L-49 -48Z','bronze')
    +pair(eye(-31,-1,'flame',.89,-8)+p('M-55 -18L-43 -51L0 -28L-13 -2Z','gold',3))
    +p('M-15 -14L0 -36L15 -14L8 37H-8Z','goldL',3)
    +p('M-35 38L-18 25H18L35 38L26 61H-26Z','shade',4)
    +pair(e(-16,42,6,9,ink,2))+chain('M-13 48A23 23 0 1 0 13 48','gold',9)+jewel(0,-36,'flame',.76)
    +glint(59,-36),
  pair(g(wheat('bronze'),-12,23,-41,.92)+g(wheat('sun'),-9,20,-23,.98))+g(wheat('gold'),0,9)
    +pair(p('M0 37Q-51 31 -81 -16Q-75 46 -20 56L-51 86L-11 75Z','leaf',4)
      +l('M-63 13Q-49 32 -21 40',rim,3))+chain('M-20 40L20 28','red',15)
    +jewel(0,34,'leaf',.9)+glint(43,-52),
  pair(elephantEar)+p('M0 -69Q-63 -70 -58 -5L-45 45L0 73L45 45L58 -5Q63 -70 0 -69Z','steel')
    +pair(p('M-34 18Q-40 58 -86 45Q-43 95 -16 47Z','pearl',4)+stud(-32,2,9,'shade'))
    +p('M-18 18Q-25 92 17 94C51 95 58 58 43 54Q30 48 29 64Q10 78 18 18','steelL',4)
    +l('M-11 36Q-4 39 6 36M-10 48H7M-7 61H8',ink,3)
    +p('M-57 -22Q-51 -72 0 -79Q51 -72 57 -22L0 -10Z','violet')
    +chain('M-54 -28L0 -10L54 -28','goldL',8)+jewel(0,-40,'aqua',1.15)+glint(34,-56),
]);

const twister = (x,y,w,c) => g(p('M-81 -23Q-5 0 75 -39Q99 6 20 15L-23 20L-70 49Q-65 21 -33 8Q-75 9 -81 -23Z',c)
  +l('M-55 -9Q-2 6 63 -23',light,4),x,y,0,w);
const lotus = (a,c,k=1) => g(lotusPetal(c),0,32,a,k,1.17*k);
save('monk', [
  pair(roundEar('gold'))+fur('flame','pearl')
    +pair(eye(-30,-4,'jade',.99,-7)+p('M-63 -28L-18 -10L-45 -14L-58 -9Z','shade',2)
      +p('M-67 4L-28 17L-61 17ZM-59 23L-23 30L-47 35Z','shade',2))
    +p('M-34 -38L-9 -35L0 -55L9 -35L34 -38L9 -22L0 -9L-9 -22Z','shade',2)
    +muzzle()+pair(many(4,i=>stud(-12-i*16,78-i*i*3,10,'wood')))+jewel(0,70,'jade',.73)+glint(64,-38),
  g(twister(-7,62,.61,'oceanL')+twister(9,20,.93,'aquaL')+twister(0,-25,1.17,'aqua')
    +e(0,-61,97,29,'snowL')+e(0,-60,77,18,'ocean')
    +l('M-59 -59Q-33 -71 25 -65M21 -51H-19','#83f8fe',4)
    +stud(15,-59,23,'jade'),-4,0,-12)+glint(67,49,1.25,'aqua')+glint(-80,28,.6,'gold'),
  e(0,52,96,26,'aqua')+e(0,52,65,15,'jade',3)
    +pair(lotus(-58,'plum',1.03)+lotus(-33,'rose',1.02))+lotus(0,'rose',1.12)
    +pair(g(lotusPetal('pearl'),0,51,-68,.78)+g(lotusPetal('rose'),0,47,-38,.79))
    +jewel(0,20,'jade',1.03)+glint(-65,-48,.84,'gold')+glint(58,-63,1.2,'rose')+glint(11,9),
]);

const phoenixWing = p('M-9 -4Q-75 -4 -105 -81Q-121 -34 -85 -10L-104 -19Q-78 47 -20 33Z','flame')
  +p('M-88 -31Q-61 4 -18 4L-20 25L-70 11L-49 10Q-77 -1 -88 -31Z','sun',3)
  +l('M-98 -40L-76 -16',rim,4);
const feather = p('M0 21C-10 -3 -43 -46 -22 -74Q0 -106 22 -74C43 -46 10 -3 0 21Z','jade',3)
  +e(0,-52,18,24,'gold')+e(0,-50,12,17,'ocean',3)+stud(0,-50,8,'violet')
  +l('M0 15V-22M0 -15L-17 -26M0 -15L17 -26',rim,2);
const fanFold = i=>g(p('M0 0L-17 -94Q-4 -115 17 -94Z',i%2 === 0?'rose':'plum',3)
    +l('M0 -28V-98',rim,2)+stud(0,-81,5,'pearl'),0,39,18*(i-4));
save('dancer', [
  pair(phoenixWing+g(flame(),-10,29,216,.74))+g(flame(),0,26,180,.9)
    +p('M-16 -6Q-54 -76 19 -72L9 -57L42 -62L25 -43Q42 -27 25 -1L8 26H-16Z','flame')
    +p('M-14 -24Q-41 -23 -47 -10L-9 -9Z','gold',3)+stud(-9,-34,7,'shade')
    +g(star('sun'),4,20,0,.54)+glint(-52,-51,1.16,'sun'),
  many(9,fanFold)
    +chain('M4 44C81 80 99 -10 39 20C-22 50 -73 53 -101 16','aquaL',12)
    +chain('M4 47Q-30 99 -86 70L-108 75','rose',15)+blossom(1,42,1.18)
    +glint(-66,-41,1.1,'sun')+glint(91,2,.72,'rose'),
  many(9,i=>g(feather,0,13,(i-4)*24,1.1))
    +p('M-30 39Q-27 12 -3 5Q17 -10 5 -25Q-12 -57 21 -55Q43 -53 40 -29L30 -23C54 17 16 80 -42 70L-67 54Z','ocean')
    +p('M34 -42L61 -30L36 -28Z','gold',3)+stud(25,-40,7,'shade')
    +g(wing('aqua'),6,29,-18,.69)+crown(18,-60,.48,'aqua')+jewel(0,34,'jade',.79)+glint(-59,-54),
]);
