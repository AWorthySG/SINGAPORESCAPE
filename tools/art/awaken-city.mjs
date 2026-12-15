// Original city profession insignia. Run with Node, Inkscape and ImageMagick 7.
// Pass one class id to draw just that profession's three illustrations.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = new URL('../../assets/awakenings/', import.meta.url);
mkdirSync(out, { recursive: true });

const ink = '#21193d', light = '#fffded', yellow = '#ffe596', mint = '#acfff2';
const palette = {
  red: 'fff8a0 ff6750 db1835 870e43 4c163b',
  pink: 'fffabc ff95ab f04383 a41e71 4b205a',
  peach: 'ffffdf ffd5af ff8b76 c64265 5d2e55',
  gold: 'ffffce ffe452 ffab0c d25b09 863127',
  amber: 'fff89c ffb638 ff6b13 c02c0c 681642',
  silver: 'ffffff e1f5ff 9bc4e2 5b6c9c 38295c',
  white: 'ffffff ffffe4 ffe3bc dd9273 995571',
  frost: 'ffffff eaffff b7f8ff 59b0ed 305997',
  tea: 'ffe8a6 e18645 b34927 662033 371d37',
  blue: 'daffff 63e4ff 1292ea 294baf 2d1f60',
  green: 'faffa8 98ed4d 31b030 158052 185256',
  teal: 'efffdd 68ffda 10c9b3 1374ac 281f64',
  pine: 'e4f887 91af4d 497538 214542 151738',
  purple: 'fff4ff ffa3fb c04ddd 6929ac 361854',
  iris: 'fffffc b7c1ff 8064ed 4627af 2d154a',
  navy: '95e8ff 4e80db 293983 20195d 14112b',
  dark: '77a4c9 35476a 27274f 191735 090f26',
};
const defs = Object.entries(palette).map(([id, shades]) => {
  const stops = shades.split(' ').map((s,i) => `<stop offset="${[0,26,57,83,100][i]}%" stop-color="#${s}"/>`).join('');
  return `<radialGradient id="${id}" cx=".35" cy=".18" r=".9">${stops}</radialGradient>
    <linearGradient id="${id}Band" x2=".08" y2="1">${stops}</linearGradient>`;
}).join('');
const fill = c => c[0] === '#' || c === 'none' ? c : `url(#${c})`;
const paint = (c,w,b) => `fill="${fill(c)}" stroke="${fill(b)}" stroke-width="${w}"`;
const p = (s,c,w=4,b=ink) => `<path d="${s}" ${paint(c,w,b)}/>`;
const l = (s,c=light,w=3) => p(s,'none',w,c);
const e = (x,y,rx,ry,c,w=4,b=ink) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${paint(c,w,b)}/>`;
const d = (x,y,r,c=light,w=0,b=ink) => e(x,y,r,r,c,w,b);
const r = (x,y,a,h,radius,c,w=4,b=ink) => `<rect x="${x}" y="${y}" width="${a}" height="${h}" rx="${radius}" ${paint(c,w,b)}/>`;
const g = (s,x=0,y=0,angle=0,k=1) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})">${s}</g>`;
const mirror = s => s+`<g transform="translate(180 0) scale(-1 1)">${s}</g>`;
const seq = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
const line = (s,c,w) => l(s,ink,w+7)+l(s,c,w);
const gem = (x,y,z,c='gold') => d(x,y,z,c,2.7)+d(x-z*.32,y-z*.35,z*.27);
const spark = (x,y,k=1) => g(p('M0 -15Q2 -2 11 0Q2 1 0 15Q-2 1 -11 0Q-2 -2 0 -15',light,1,'#ffbf40'),x,y,6,k);
const star = (x,y,k=1,c='gold',a=0) => g(p('M0 -24L8 -9L25 -6L13 6L16 23L0 15L-16 23L-13 6L-25 -6L-8 -9Z',c,3.5)
  +l('M-11 -3L-4 -5L0 -13',light,3),x,y,a,k);
const heart = (x,y,k=1,c='pink',a=0)=>g(p('M0 -14C-21 -45 -57 -11 0 25C57 -11 21 -45 0 -14Z',c,3)
  +l('M-21 -7Q-19 -17 -11 -16',light,3),x,y,a,k);
const leaf = (x,y,k=1,a=0,c='green')=>g(p('M0 0Q-28 -30 5 -57Q29 -33 0 0Z',c,3.5)
  +l('M0 0L3 -37M1 -16L-8 -27M1 -23L12 -34','#185a54',2.5),x,y,a,k);
const wing = (x,y,a=0,k=1,c='frost')=>g(p('M0 0Q-33 5 -42 -9L-28 -13Q-58 -15 -62 -31L-47 -29Q-72 -45 -68 -59C-48 -42 -8 -51 0 -24Z',c)
  +l('M-48 -30Q-32 -20 -17 -24M-32 -13Q-20 -11 -9 -15','#5363ac',3)
  +l('M-49 -43Q-29 -39 -19 -36'),x,y,a,k);
const coin = (x,y,k=1)=>g(d(0,0,27,'amber',4)+d(0,-3,24,'gold',2)+d(0,-3,17,'amber',2,'#985317')
  +g(r(-7,-7,14,14,1,'gold',2),0,-3,45)+spark(-14,-17,.65),x,y,0,k);
const eye = (x,y,k=1) => g(e(0,0,9,13,'dark',2)+d(-2,-5,4)+d(4,3,2)+l('M-4 8Q0 10 4 8',mint,2),x,y,0,k);
const blush = (x,y) => e(x,y,9,4,'#ff837e',0)+l(`M${x-4} ${y+1}l2 -2m3 2l2 -2`,light,1.4);
const bolt = (x,y,k=1,a=0) => g(p('M3 -39L-24 4H-5L-17 39L26 -10H7L22 -39Z','gold')
  +l('M9 -33L-9 -3',light,3),x,y,a,k);
const drop = (x,y,k=1,a=0) => g(p('M0 -24C-51 36 51 36 0 -24Z','blue',3.5)+l('M-8 5L-4 -5'),x,y,a,k);
const wheel = (x,y,k,spokes,c='gold') => g(d(0,0,65,c,4)+d(0,0,51,'navy',3)
  +seq(spokes,i=>g(r(-8,-55,16,56,6,c,3),0,0,i*360/spokes))
  +d(0,0,24,c,4)+gem(0,0,13,'blue')+l('M-55 -21Q-43 -50 -16 -56'),x,y,0,k);
function save(id, images) {
  if (process.argv[2] && process.argv[2] !== id) return;
  images.forEach((art,i) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="860" height="860" viewBox="-30 -30 240 240"><defs>${defs}</defs><g stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`;
    const png = execFileSync('inkscape',['--pipe','--export-type=png','--export-filename=-'],{input:svg});
    execFileSync('magick',['png:-','-trim','+repage','-resize','154x154','-gravity','center','-background','none','-extent','160x160',
      '-define','webp:lossless=true',fileURLToPath(new URL(`${id}-${i}.webp`,out))],{input:png});
  });
}

const scroll = r(-45,-61,90,122,6,'whiteBand')+r(-50,-59,16,125,7,'redBand',3)
  +seq(5,i=>l(`M-20 ${i*14-22}h${i%2 ? 27:45}`,'#bf785a',3.5));
const pen = r(-11,-72,22,90,8,'redBand')+r(-13,-62,26,8,3,'gold',2.5)
  +r(-14,5,28,10,4,'gold',3)+p('M-9 15L-15 29L0 54L15 29L9 15Z','goldBand')
  +l('M0 51L0 30',ink,3)+d(0,29,4,ink)+l('M-4 -47L-4 -17');
const book = p('M12 59Q40 49 90 65Q128 49 168 59V151Q132 145 90 157Q41 146 12 153Z','navy')
  +mirror(p('M18 47Q58 39 90 58L90 145Q63 130 18 138Z','whiteBand')
    +seq(4,i=>l(`M29 ${68+15*i}q20 -6 45 2`,'#a8614a',3))+l('M16 143Q51 136 85 149',yellow,3))
  +p('M112 92L126 88L126 157L119 150L112 162Z','red',2.5);
save('tuition_teacher', [
  g(scroll,72,92,-14)+l('M53 47L61 60L85 36M67 113Q50 149 93 141T124 126','#d11a43',6)
    +g(pen,115,70,34,1.15)+star(39,137,.77)+spark(148,21),
  mirror(wing(70,80,9,.98))+g(book,9,9,2,.9)+star(93,49,1.15,'blue',9)
    +spark(54,27)+spark(119,21,.54)+spark(151,113,.6),
  e(90,34,53,13,'none',9,ink)+e(90,34,53,13,'none',4,'gold')
    +p('M42 75L138 75V127Q94 152 42 127Z','irisBand')
    +l('M48 119Q90 137 132 119',yellow,4)
    +p('M8 74L90 40L172 74L90 108Z','navyBand')+l('M25 75L90 49L116 60')
    +line('M90 71L151 83V121','gold',5)+gem(90,71,8)
    +p('M153 116L166 147L145 151Z','gold')+gem(153,119,7)+star(88,137,.86,'gold')+spark(33,28),
]);

const stamp = p('M-24 -2L-17 -23Q-43 -55 0 -61Q43 -55 17 -23L24 -2Z','red')
  +l('M-19 -39Q-22 -50 -2 -53',light,5)+r(-26,-11,52,14,6,'goldBand')
  +r(-53,0,106,28,10,'teaBand')+r(-49,22,98,16,4,'darkBand')+r(-43,33,86,6,2,'red',3);
const seal = g(p('M-16 4L-28 47L-11 39L0 51L13 35L25 41L16 4Z','redBand')
  +d(0,0,26,'red',4)+d(0,0,19,'gold',3)+star(0,-1,.55,'red'),115,109,17);
save('civil_servant', [
  g(r(-63,-33,126,66,6,'whiteBand'),78,125,12)+g(stamp,85,75,-13)+seal+spark(30,47)+spark(154,68,.6),
  mirror(wing(63,94,12,1.08,'teal'))+r(17,63,146,95,9,'whiteBand')
    +p('M18 150L88 93L162 150Q162 158 153 158H25Q18 158 18 150Z','frost')
    +p('M18 71L90 124L162 71Q162 63 153 63H26Q18 63 18 71Z','whiteBand')
    +gem(90,117,15,'teal')+spark(90,36,1.35)+l('M58 40L70 55M112 53L124 37',yellow,5),
  g(r(56,22,68,39,9,'gold')+r(67,33,46,26,5,'dark',3)
    +r(12,47,156,111,14,'tea')+r(12,40,156,109,14,'redBand')
    +p('M14 51Q14 40 25 40H155Q167 40 167 51V89Q89 126 14 89Z','red')
    +mirror(r(32,40,15,109,5,'teaBand',3)+r(30,91,19,19,5,'goldBand',3)+gem(40,98,4))
    +r(73,85,34,37,7,'goldBand')+d(90,101,5,ink)+l('M90 104V112',ink,5)
    +l('M60 49H130',light,3)+spark(38,46)+spark(135,127,.7),-8,9,-6),
]);
const crest = p('M23 43Q63 43 90 18Q118 42 157 43C157 117 141 139 90 167C43 138 23 119 23 43Z','gold')
  +p('M33 53Q58 54 90 31Q122 53 147 53Q150 121 90 153Q30 121 33 53Z','blue')
  +p('M90 34Q116 50 144 54Q143 103 90 150Z','navyBand',0);
const lion = mirror(p('M90 25Q42 20 36 55L12 83L28 84L16 128L49 114L49 147L90 128Z','amber')
  +d(48,58,20,'gold',4)+d(49,60,11,'tea',2)+l('M21 113L38 91M32 71L46 79',yellow,4))
  +p('M90 47C12 46 32 140 90 149C145 141 171 44 90 47Z','gold')
  +mirror(eye(62,90,.98)+e(77,113,19,16,'white',3)+l('M51 72L71 76',ink,5))
  +p('M78 102Q89 98 102 102Q98 114 90 114Q82 114 78 102Z','dark',3)+star(90,35,.95);
const signal = r(-39,-74,78,148,18,'darkBand')
  +['red','gold','teal'].map((c,i)=>d(0,i*46-46,21,c,3)+l(`M-13 ${i*46-53}q2 -7 10 -8`)).join('')
  +l('M-9 45L0 34L9 45M0 35V58',light,5);
save('policeman', [
  lion+spark(136,39)+spark(35,108,.6),
  mirror(wing(61,112,6,.95))+g(signal,89,89,12)+spark(136,122,1.26)+spark(35,41),
  crest+g(p('M22 89Q-12 73 38 52L90 29L150 56Q186 76 158 88L134 102H44Z','blue')
    +r(32,86,116,23,8,'darkBand')+l('M40 99H140','gold',7)
    +p('M31 107Q60 154 148 107Q87 96 31 107Z','navyBand')+star(90,77,1.02)+gem(40,95,6)+gem(139,95,6),
    4,-12,-4,.92)+spark(42,42),
]);

const stick = line('M0 0L0 -92','tea',7)+gem(0,-96,11);
const compass = d(0,-71,17,'gold',4)+d(0,-71,9,'dark',3)+d(0,0,66,'gold',4)+d(0,0,56,'teal',3)+d(0,0,38,'navy',3)
  +seq(16,i=>g(l('M0 -51V-45',i%4?light:yellow,i%4?2:6),0,0,i*22.5))
  +p('M0 -50L14 0L0 51L-14 0Z','whiteBand')+p('M0 -50L14 0L0 4L-14 0Z','red',3)+gem(0,0,9);
save('ns_regular', [
  g(stick,132,91,-57)+g(stick,46,92,58)+p('M25 78H155V143Q90 181 25 143Z','redBand')
    +l('M28 82L48 151L69 96L91 159L111 96L135 151L152 85','gold',7)
    +e(90,78,66,27,'goldBand')+e(90,75,58,21,'white',3)+star(89,130,.89)+spark(158,53),
  g(compass,84,103,34)+leaf(134,145,1.2,28)+leaf(144,147,.96,-19)+spark(30,69)+spark(85,159,.7),
  p('M26 63L149 65L134 136L90 163L47 132Z','pine')
    +g(r(16,40,148,100,12,'pineBand')+r(14,32,152,41,9,'greenBand')
    +mirror(r(34,31,19,108,6,'teaBand',3)+r(31,65,25,20,4,'goldBand',3)+d(44,75,4,ink))
    +star(90,78,1.17)+l('M61 116H119M68 123H112',yellow,3),-8,12,-6)
    +leaf(29,93,1,-26)+spark(137,44),
]);

const umbrella = line('M90 49V146Q73 174 57 148','gold',8)
  +p('M5 96Q23 23 90 24Q152 20 175 96Q149 75 133 100Q91 76 47 100Q29 72 5 96Z','iris')
  +p('M47 100Q52 48 90 24Q122 43 133 100Q91 76 47 100Z','purple',3)
  +l('M68 61Q74 47 86 40M52 43L37 57',light,5)+gem(90,24,9);
const plane = p('M8 83L169 29L115 148L79 117L53 151L52 102Z','frost')
  +p('M52 102L169 29L76 111L53 151Z','blue',3)+l('M76 111L79 117',ink)
  +l('M11 120L33 110M22 145L36 133M102 165L115 155','gold',6);
save('unemployed', [
  g(umbrella,22,-9,13)+bolt(109,108,.96,8)+drop(25,106,.75,9)+spark(54,64)+spark(137,39,.6),
  coin(45,53,1.09)+coin(87,28,.72)+plane+coin(141,127,.95)+spark(167,25,.9),
  p('M30 91L120 72L143 129L54 156Z','teal')+line('M52 155L149 112M130 168L33 129','tea',8)
    +p('M21 28L99 42L135 125L76 141Z','frost')+p('M25 33L44 36L102 131L81 137Z','teal',0)
    +p('M68 40L91 43L132 122L117 126Z','teal',0)
    +line('M25 24L77 142L151 122M103 39L141 121','gold',7)
    +g(r(0,12,39,42,9,'teal')+r(-5,5,48,12,4,'whiteBand')+line('M20 5L27 -14L46 -14','red',5),127,49,7)+spark(31,43),
]);

const flame = p('M-13 19C-59 0 -15 -46 -16 -66Q7 -57 10 -30L24 -46C60 -2 26 31 -13 19Z','red')
  +p('M-11 18Q-26 -1 0 -32Q-4 -20 12 -10Q20 4 8 19Z','gold',2);
const valve = r(27,88,124,32,5,'redBand')+mirror(r(10,82,23,45,6,'silverBand'))
  +r(59,57,62,100,10,'redBand')+r(44,142,92,16,4,'darkBand')
  +r(73,28,34,20,4,'silverBand')+p('M46 67Q90 -4 135 67Z','red')+r(44,61,92,13,6,'silverBand')
  +d(90,105,28,'silver',4)+d(90,105,20,'blue',3)+drop(90,104,.61);
save('firefighter', [
  mirror(p('M54 109Q1 87 3 46Q25 60 46 82L42 44Q70 51 61 106Z','blue')+drop(17,20,.79,-33))
    +valve+spark(78,47)+spark(129,131,.7),
  g(flame,124,121,-9,1.37)+g(seq(6,i=>r(-30,i*23-60,60,12,3,'silverBand',3))
    +r(-36,-76,14,155,6,'blueBand')+r(22,-76,14,155,6,'blueBand'),86,88,27)
    +wing(52,116,-15,.72)+spark(104,37),
  r(30,93,119,59,16,'teaBand')+p('M25 113C19 4 161 4 158 112Z','gold')
    +mirror(p('M31 113Q32 49 66 34Q44 69 54 110Z','red',3))
    +r(16,101,148,26,12,'amberBand')+r(24,102,131,9,4,'whiteBand',2)
    +p('M64 51L90 39L116 51Q123 96 90 119Q54 94 64 51Z','dark')
    +g(flame,89,93,0,.52)+spark(41,76)+spark(121,47,.8),
]);
const pulse = 'M18 91L56 91L74 60L90 117L108 76L117 91L163 91';
const watch = r(-17,-81,34,15,5,'silverBand')+r(-9,-69,18,21,4,'silver')
  +g(r(-12,-69,24,17,5,'red'),0,0,39)
  +d(0,0,60,'blue',4)+d(0,0,50,'frost',4)
  +seq(12,i=>g(l('M0 -44V-37',ink,4),0,0,i*30))
  +p('M0 0V-33Q28 -33 32 -15Z','teal',0)
  +line('M0 0L29 -21','red',4)+heart(0,0,.51,'red');
save('staff_nurse', [
  heart(90,86,2.57,'red')+line(pulse,light,6)+spark(133,32,1.38)+spark(43,136,.74)
    +g(r(-15,-5,30,10,3,'frost',1)+r(-5,-15,10,30,2,'frost',1),42,46),
  wing(64,118,8,.94)+g(watch,107,107,15)+spark(57,76)+spark(148,47,.7),
  e(99,125,48,18,'goldBand')+r(79,94,40,29,6,'gold')+g(flame,57,73,12,.95)
    +line('M119 91C161 15 188 103 129 103','gold',9)
    +p('M24 57Q74 89 149 71Q146 124 87 115Q41 105 24 57Z','goldBand')
    +heart(98,92,.54,'red')+e(98,142,70,17,'silverBand')+e(98,135,75,15,'whiteBand')
    +r(56,121,86,17,7,'goldBand')+spark(114,42,1.24)+spark(152,128,.75),
]);

const coil = r(51,33,79,108,8,'navyBand')+seq(4,i=>r(28,38+i*25,124,18,8,'amberBand',4))
  +mirror(d(50,113,9,'silver',2))+r(39,122,104,29,6,'blueBand');
const cog = d(0,0,61,'dark',4)+seq(10,i=>g(r(-15,-72,30,32,6,'silverBand',3),0,0,i*36))
  +d(0,0,55,'silver',4)+d(0,0,43,'navy',3);
const hdb = p('M41 59L107 34L146 57V135L83 151L41 131Z','white')
  +g(seq(4,j=>seq(3,i=>r(i*17,j*16,12,11,2,'blueBand',2)))+r(12,61,24,16,1,'navy',2),49,66,13)
  +p('M102 70L146 57V135L102 151Z','tealBand')
  +seq(4,i=>p(`M111 ${74+i*17}l26 -7v10l-26 7Z`,'frost',2))
  +p('M32 59L103 28L155 53L103 79Z','redBand')+r(62,28,36,25,3,'frost')+r(59,23,42,9,3,'red',3);
save('estate_technician', [
  g(coil,-9,18,-12)+bolt(86,88,2.01,6)+spark(59,40)+spark(152,106,.7),
  r(31,19,118,142,7,'blueBand')+r(40,52,100,98,3,'dark')
    +mirror(r(44,55,45,93,2,'silverBand',3)+l('M55 63V121'))
    +r(57,24,66,22,5,'navyBand')+p('M68 40L76 29L84 40Z','green',1)+p('M96 30H112L104 42Z','red',1)
    +p('M89 58L51 99H74V132H106V99H129Z','teal')
    +l('M69 92L87 71')+spark(140,117)+spark(46,27,.75),
  g(cog,90,93,13,1.1)+hdb+leaf(37,141,.78,-45)+leaf(52,154,.72,30)+spark(138,48),
]);

const bus = r(28,29,130,134,23,'redBand')+mirror(r(34,148,28,25,6,'dark'))
  +r(36,36,114,41,8,'navyBand')+r(36,84,114,37,5,'blueBand')
  +mirror(r(16,86,15,28,4,'dark')+r(44,131,22,12,6,'goldBand',2)+l('M52 61L70 43M53 111L71 93',mint,4))
  +r(72,128,40,21,5,'silverBand',3)+l('M81 135H104M81 142H104',ink,3)
  +l('M90 38V75M90 85V118',ink,3)+star(91,56,.61);
save('bus_captain', [
  g(bus,-20,14,-10)+l('M147 98L163 75M151 115L178 87M149 67L162 39','gold',6)+spark(39,66),
  l('M20 59H85M6 85H42M8 123H61M26 143H70','teal',8)
    +wheel(105,89,1.01,3,'silver')+p('M91 49L140 89L85 129L94 103H48L58 76H95Z','teal')
    +l('M71 81H103L101 69')+spark(132,34),
  d(87,81,67,'navy',4)+p('M138 98Q69 140 46 72Q42 118 81 133Q129 141 138 98Z','gold')
    +line('M77 83V162','silver',10)+r(36,27,88,88,11,'whiteBand')+g(bus,41,26,0,.42)
    +star(143,68,.94,'gold',10)+star(28,130,.62)+spark(147,43,.8)+r(47,155,65,11,5,'goldBand'),
]);

const shears = mirror(p('M87 113L30 16Q21 104 95 117Z','silverBand')
  +line('M92 109Q64 105 56 133','gold',8)
  +e(48,140,22,26,'gold',4)+e(48,140,12,15,'red',2)+l('M35 39L38 62'))
  +gem(90,106,12);
const comb = r(0,0,131,19,7,'tealBand')+seq(11,i=>r(3+i*12,13,7,34,3,'tealBand',2));
const towel = (x,y,c)=>g(r(0,0,126,43,20,c)+d(106,21,20,c,3)
  +l('M107 32Q119 28 114 17Q107 8 99 19Q98 25 105 25','#4d636d',2.5)
  +l('M14 10H53M17 29H77',light,3),x,y);
save('barber', [
  p('M84 79Q124 9 166 30L130 68L160 65Q116 119 56 93Z','redBand')
    +shears+spark(28,42)+spark(103,38,.84)+spark(121,125,.68),
  g(comb,26,122,-49)+g(r(-20,-29,40,100,12,'blueBand')+r(-25,-48,50,36,5,'dark')
    +seq(8,i=>r(i*7-28,-59,6,18,1,'silverBand',2))+r(-13,-10,26,55,8,'silverBand',2)+bolt(0,16,.58),100,94,26)
    +spark(51,94)+spark(128,31),
  towel(18,118,'tealBand')+towel(34,81,'frost')+towel(14,48,'whiteBand')
    +leaf(55,75,1.2,-46)+leaf(57,74,1,13)+leaf(56,72,.73,64)
    +g(r(-11,-45,22,34,4,'frost')+r(-25,-20,50,64,13,'tealBand')+r(-18,-55,36,17,5,'goldBand')+drop(0,11,.91),136,82,16)+spark(103,97),
]);
const petal = (x,y,a,k,c) => g(p('M0 0C-40 -18 -34 -58 -14 -62Q0 -66 14 -62C39 -59 37 -15 0 0Z',c,3)
  +l('M-19 -43Q-17 -53 -9 -54M-18 -39L-17 -36',light,3),x,y,a,k);
const rose = seq(5,i=>petal(90,79,i*72-14,1.02,'red'))+seq(4,i=>petal(90,79,i*90+23,.7,'pink'))
  +p('M59 79Q78 38 113 70Q130 97 101 106Q70 120 57 84L95 83Q94 72 80 75','red')
  +l('M77 65Q93 57 105 71M66 90Q82 103 102 93',yellow);
const orchid = mirror(petal(90,99,-78,1.18,'purple')+petal(90,99,-129,.9,'iris'))
  +petal(90,99,0,1.18,'pink')
  +mirror(g(p('M0 0C-32 -9 -56 -50 -26 -61Q-9 -65 -4 -40Q5 -17 0 0Z','pinkBand',3)
  +seq(3,i=>d(-14-i*7,-23-i*9,2.7,'#90236f')),90,100,-15))
  +p('M90 104C42 64 46 123 69 125Q70 160 91 142Q118 155 111 123C140 118 124 66 90 104Z','white')
  +p('M90 104L72 109L80 124L91 132L102 122L109 109Z','gold',2)+gem(90,93,13);
const lotus = (a,k,c)=>g(p('M0 0Q-47 -31 0 -88Q44 -36 0 0Z',c,3.5)+l('M-12 -42Q-11 -54 0 -69'),90,128,a,k);
save('florist', [
  line('M78 68Q145 120 72 166','pine',12)+p('M84 140L114 136L87 105Z','red',3)
    +p('M109 119L138 104L105 98Z','red',3)+leaf(82,159,1.5,-65)+leaf(107,139,1.23,54)
    +rose+spark(39,72)+spark(136,118,.77),
  leaf(60,139,1.25,-38)+leaf(118,130,1.2,48)+orchid+spark(134,51)+spark(27,114,.76)+spark(56,31,.56),
  e(90,131,85,26,'teal',3)+e(90,127,62,15,'green',2)
    +mirror(lotus(-54,.99,'purple')+lotus(-26,1.13,'pink'))+lotus(0,1.27,'frost')
    +mirror(lotus(-66,.81,'teal')+lotus(-32,.73,'pink'))+gem(90,111,16)
    +drop(36,33,.75,-13)+drop(144,38,.57,17)+spark(89,41,1.18),
]);

const hornbill = p('M102 149Q64 163 17 122L42 112L25 97L44 87C3 7 117 10 126 65L110 106L137 147Z','dark')
  +p('M43 67Q57 33 92 43L105 82Q51 107 43 67Z','white')
  +p('M50 81Q83 115 105 82L114 104Q81 130 50 81Z','white',1.5)
  +e(67,65,16,17,'blue',2)+eye(70,66)+blush(62,83)
  +p('M90 64C154 22 188 86 153 122Q155 87 84 89Z','goldBand')
  +p('M86 65C71 3 112 6 149 21L134 45Z','amber')
  +l('M94 43Q93 18 115 24M107 61Q139 51 153 71',light,4)
  +p('M136 97Q152 97 153 122Q163 108 166 87Z','dark',2);
const swift = p('M68 97Q38 60 0 42Q65 46 100 68Q121 39 150 76L173 89L150 95Q128 128 80 123L11 154L36 115L0 98Z','blue')
  +p('M147 93Q127 132 67 122L85 96Q123 111 147 93Z','frost',2)
  +p('M66 106Q45 75 51 8Q68 49 106 83L82 75L89 92L77 86L81 103Z','navy')
  +l('M54 31Q66 59 80 71',mint,3)+eye(129,76,.88)+p('M147 77L173 88L145 94Z','gold',3);
const panda = mirror(d(40,44,29,'dark',4)+d(40,44,19,'pink',2))
  +e(90,90,73,59,'frost',4)
  +mirror(g(e(0,0,21,27,'dark',3)+eye(1,-4)+blush(-3,27),55,88,24))
  +p('M79 99Q90 93 101 99Q101 109 90 111Q78 109 79 99Z','dark',2.5)
  +l('M77 115Q90 126 103 115',ink,3);
save('wildlife_rescuer', [
  hornbill+leaf(74,149,1.1,-67)+leaf(71,139,.9,-40)+spark(120,69)+spark(23,46,.7),
  l('M9 70L95 99M19 87L107 112M67 142L112 126','teal',7)
    +g(swift,-8,17,-9)+spark(85,35)+spark(144,120,.72),
  panda+g(r(-66,-10,132,20,7,'greenBand')+seq(3,i=>r(-47+i*42,-13,9,26,2,'green',2)),91,132,-8)
    +mirror(e(44,143,21,18,'dark')+e(44,148,11,7,'pink',1))
    +leaf(142,129,.95,37)+leaf(141,131,.53,-32)+spark(21,85),
]);

const shout = r(-22,12,27,60,8,'navyBand')+r(-18,41,19,13,3,'gold',2)
  +r(-73,-19,55,40,12,'goldBand')
  +p('M-56 -21Q0 -17 42 -58V58Q-4 21 -56 22Z','pinkBand')
  +e(45,0,24,58,'white',4)+e(46,0,17,47,'redBand',2.5)+e(38,0,10,17,'gold',3)
  +l('M-43 -10Q-10 -9 18 -25');
const clap = r(19,64,142,96,12,'navyBand')+r(19,62,142,24,4,'darkBand')
  +seq(4,i=>g(p('M0 0H16L36 21H20Z','frost',1),20+i*34,63))
  +g(r(0,-20,143,22,4,'dark')
  +seq(4,i=>g(p('M18 0H35L17 19H0Z','frost',1),1+i*34,-19)),18,61,-16)
  +p('M73 96L115 124L73 148Z','pink')+gem(30,73,7);
const speech = (x,y,a,c)=>g(p('M-38 -38H38Q56 -38 56 -15V12Q56 34 36 34H9L-18 58L-16 34H-38Q-58 34 -58 14V-18Q-58 -38 -38 -38Z',c)
  +l('M-47 -14Q-48 -30 -31 -30'),x,y,a);
save('social_influencer', [
  g(shout,83,94,-24)+heart(150,29,.76,'pink',17)+star(155,82,.89)+star(42,48,.81,'iris')+spark(38,99),
  g(clap,-6,6,-4)+bolt(142,127,.92,8)+spark(42,41)+spark(101,19,.8),
  speech(67,58,-11,'teal')+seq(3,i=>gem(42+i*20,57-i*4,7,'frost'))
    +speech(109,112,9,'purple')+heart(111,110,1.23,'pink',7)
    +p('M95 63L88 33L110 43L124 21L135 45L158 35L147 69Z','gold')+gem(122,52,7,'blue')+spark(97,31),
]);

const bull = mirror(p('M85 66Q23 59 15 22Q-8 85 45 99L68 108Z','gold'))
  +mirror(p('M63 78L28 84Q29 111 66 109Z','amber')+e(48,96,10,5,'pink',1))
  +p('M90 44Q34 35 45 105L61 142H119L134 104Q145 39 90 44Z','gold')
  +mirror(eye(66,96,.87)+l('M51 78L73 85',ink,5))
  +e(90,130,39,24,'peach')+mirror(e(77,126,5,7,'tea',2))+star(90,58,.79)
  +e(90,146,12,11,'none',10,ink)+e(90,146,12,11,'none',6,'gold');
const bell = gem(90,44,17,'gold')+gem(90,137,17,'amber')
  +p('M27 123Q47 110 49 73C49 32 134 31 134 74Q135 109 153 123Z','gold')
  +r(23,117,134,17,8,'amberBand')+p('M50 92H134L136 105H47Z','tealBand',2.5)
  +l('M62 78Q62 60 81 55',light,6)+gem(90,97,11,'teal');
const pig = mirror(r(46,117,27,46,9,'pinkBand')+p('M35 92Q12 27 67 66Z','pink'))
  +e(90,104,68,52,'pink')+e(90,120,27,18,'peach',3)+mirror(eye(57,99,.9)+d(80,120,4,ink)+blush(48,117))
  +l('M72 68Q90 62 108 68',ink,6)+coin(90,34,1.04);
save('financial_advisor', [
  bull+spark(136,65)+spark(44,38,.64),
  p('M7 74L52 20L91 39L137 12L130 0L171 7L164 42L150 27L95 67L59 46L25 91Z','teal')
    +g(bell,20,-4,13)+coin(33,137,.85)+spark(129,63)+spark(170,32,.6),
  pig+spark(36,27)+spark(150,67,.75)+heart(135,26,.49,'red',14),
]);
