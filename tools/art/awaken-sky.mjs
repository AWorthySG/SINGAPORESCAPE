// Original stand-alone sticker drawings. Convert from vectors at 8x for
// the game and the combat animation layers. Requires Inkscape and ImageMagick.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SKY_PATHS } from '../../src/data/awakeningSky.js';

const out = new URL('../../assets/awakenings/', import.meta.url);
mkdirSync(out, {recursive:true});
const ink = '#171834', light = '#fffad5';
const colours = {
  gold: 'fff6b9 ffcb32 f88810 943026',
  tangerine: 'fff590 ff9127 e44e1f 85223d',
  fire: 'fffdbe fdda31 fe5624 9a1836',
  red: 'ffc9a7 ff5152 cf1644 570f3e',
  rose: 'fff1db fd8fae fa3e8a 7f174d',
  purple: 'efc7ff b275ff 6831c9 251553',
  silver: 'ffffff ccf8ff 94abd3 43436d',
  frost: 'ffffff b1fcff 40c7f3 214ccc',
  blue: 'd5f6ff 31c7ff 1d78dd 22287f',
  navy: '8ba3cc 43679d 282e67 12132d',
  shadow: '9789ca 53488b 2a2458 13162f',
  green: 'efff8b 92df36 229f56 0a4a48',
  jade: 'ecffbf 4fe9a8 04a38c 124777',
  teal: 'e0ffff 36f3dd 07a6ab 173c72',
  bark: 'f9bc53 be6444 85402a 421634',
  honey: 'fff4be f2b958 c87434 803729',
  ivory: 'ffffff fff1d9 f7ca9d 925675',
};
const defs = Object.entries(colours).map(([id, values]) => {
  const stops = values.split(' ').map((v,i)=>`<stop offset="${i/3}" stop-color="#${v}"/>`).join('');
  return `<linearGradient id="${id}" x2=".25" y2=".96">${stops}</linearGradient>
    <radialGradient id="${id}R" cx=".32" cy=".21" r=".8">${stops}</radialGradient>`;
}).join('');
let layer;
const fill = f => f === 'none' || f.startsWith('#') ? f : `url(#${f})`;
function shape(tag,data,c,w,edge) {
  layer += `<${tag} ${data} fill="${fill(c)}" stroke="${fill(edge)}" stroke-width="${w}"/>`;
}
const p = (d,c,w=2.8,e=ink) => shape('path',`d="${d}"`,c,w,e);
const l = (d,c=light,w=1.7) => p(d,'none',w,c);
const o = (x,y,rx,ry,c,w=0,e=ink) => shape('ellipse',`cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"`,c,w,e);
const dot = (x,y,r,c=light,w=0,e) => o(x,y,r,r,c,w,e);
const rect = (x,y,width,height,c,r=4,w=2.7) => shape('rect',`x="${x}" y="${y}" width="${width}" height="${height}" rx="${r}"`,c,w,ink);
function group(x,y,rotation,k,draw,v=k) {
  layer += `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${k} ${v})">`;
  draw();
  layer += '</g>';
}
function pair(draw) { draw(); group(100,0,0,-1,draw,1); }
const tilt = (a,draw) => group(50,50,a,1,()=>group(-50,-50,0,1,draw));
const orbit = (x,y,n,draw,first=0) => { for(let i=0;i<n;i++) group(x,y,first+360*i/n,1,()=>draw(i)); };
function spark(x,y,r=5,c=light) {
  group(x,y,0,r/5,()=>p('M0 -7Q.6 -1 5 0Q1 .8 0 7Q-1 1 -5 0Q-.8 -1 0 -7Z',c,1,'#feab46'));
}
function jewel(x,y,r,c) {
  dot(x,y,r,c+'R',1.8);
  dot(x-r*.25,y-r*.4,r*.23,'#fff');
}
function gem(x,y,s,c='teal') {
  group(x,y,0,s/8,()=>{
    p('M0 -11L8 0L0 11L-8 0Z',c,1.8);
    p('M-7 0L0 -9L0 -1L6 0L0 1L0 7Z',light,0);
  });
}
function sparkle(x,y,r,c='gold') {
  group(x,y,0,r/22,()=>{
    p('M0 -22L7 -7L23 -5L11 6L14 22L0 14L-14 22L-11 6L-23 -5L-7 -7Z',c,2.6);
    p('M0 -18L0 0L-19 -4L-5 -5ZM0 0L11 18L0 10L-10 18Z',light,0);
  });
}
function wing(x,y,a,k,c='silver') {
  group(x,y,a,k,()=>{
    p('M0 0Q-9 -16 -23 -18Q-35 -20 -44 -31Q-45 -21 -33 -12L-42 -14Q-37 -3 -25 -2L-34 0Q-30 9 -16 7Q-14 13 0 10Z',c,2.7);
    l('M-39 -21Q-33 -15 -25 -14M-33 -9Q-28 -6 -17 -4M-22 2L-14 3');
    p('M-5 2Q-11 -10 -23 -9Q-20 0 -5 2Z','gold',1.3);
  });
}
function flame(x,y,s=1,a=0,c='fire') {
  group(x,y,a,s,()=>{
    p('M0 0C-32 -8 -13 -31 -17 -37L-8 -29Q-14 -40 6 -56Q2 -37 14 -29L19 -37Q28 -5 0 0Z',c,2.5);
    p('M-3 -4Q-15 -8 -11 -23L-5 -18L0 -35Q1 -23 10 -18Q15 -9 2 -4Q6 -9 1 -14Z',light,0);
  });
}
function plume(x,y,r,k,c='green') {
  group(x,y,r,k,()=>{
    p('M0 0Q-23 -15 -8 -43L-1 -68L7 -49L4 -44L10 -46Q19 -31 6 -20L12 -21Q11 -5 0 0Z',c,2.2);
    l('M0 4Q-4 -20 0 -54M-2 -21L-9 -33M-1 -11L7 -17M-1 -33L4 -41');
  });
}
function eyes(x,y,spread,k=1) {
  for (const dir of [-1,1]) group(x+spread*dir,y,0,k,()=>{
    o(0,0,5.4,7.4,ink);
    o(.7,2,4,4.5,'navy');
    dot(-1.7,-2.9,2.2,'#fff'); dot(2,2,.9);
    o(1.5*dir,9,5.2,2.2,'#ff9786');
  });
}
function heart(x,y,k,c='red') {
  group(x,y,0,k,()=>{
    p('M0 26C-57 -14 -17 -38 0 -16C17 -38 57 -14 0 26Z',c,3);
    l('M-22 -7Q-19 -21 -8 -16',light,3);
  });
}
function coin(x,y,a=0,k=1) {
  group(x,y,a,k,()=>{
    dot(0,0,13,'gold',2); dot(0,0,10,'tangerineR',1.2,'#933538');
    rect(-3.4,-3.4,6.8,6.8,'bark',.5,1.3);l('M-8 -3Q-5 -10 3 -8');
  });
}

// Merchant
function treasury() {
  pair(()=>{coin(14,35,-26,.69);coin(29,18,18,.9);});
  coin(50,23,-12,1.23);
  p('M7 39Q24 47 50 43Q74 47 93 39L84 65Q80 89 50 89Q20 89 16 65Z','gold');
  p('M8 39Q19 21 32 39L72 37Q87 22 93 39Q84 69 50 70Q17 69 8 39Z','tangerine');
  pair(()=>l('M13 38Q19 30 24 35M25 67Q28 76 36 78',light,2.4));
  coin(50,46,8,1.36);gem(50,71,11,'red');spark(60,17);spark(84,67,7);
}
function junk() {
  l('M45 84V10M75 85V32',ink,5);
  p('M44 13Q37 15 22 6L28 16L17 18Q37 30 44 19Z','gold');
  p('M42 20Q10 30 5 63L43 59Z','red');
  p('M47 25Q70 34 70 61H47Z','ivory');
  p('M76 33Q94 36 96 60H76Z','tangerine');
  l('M25 34L40 32M15 47L40 42M51 34L60 40M51 47L65 49M80 45L88 49',ink,1.6);
  p('M6 64L33 70H79L95 64L81 85H22Z','bark');
  l('M20 72Q49 81 86 71','gold',3);
  p('M4 86Q14 76 26 84T53 85T75 82L92 79Q89 93 73 93H23Z','teal');
  spark(10,34);spark(74,18,6);
}
function vault() {
  rect(13,75,19,17,'navy');rect(67,75,19,17,'navy');
  rect(7,10,86,75,'navy',10);rect(13,16,74,62,'silver',7,1.8);
  dot(49,47,28,'blueR',3);dot(49,47,23,'navy',1.4);
  orbit(49,47,6,()=>{l('M0 -5V-19','gold',5);jewel(0,-20,3,'gold');});
  pair(()=>{rect(9,28,8,13,'gold',2,1.3);rect(9,56,8,13,'gold',2,1.3);});
  jewel(49,47,12,'silver');gem(49,47,6,'blue');l('M16 23Q16 17 28 19');spark(87,14);
}
// Archer
function plumeFlare() {
  flame(46,84,1.04,80);flame(22,55,.95,-8,'red');
  plume(28,78,42,1.37,'fire');l('M18 91L56 47',ink,5);l('M18 91L56 47','gold',2.4);
  spark(81,60,7);spark(44,19);
}
function runner() {
  tilt(17,()=>{
    p('M25 22H62L55 57Q85 52 89 70Q89 83 34 83H24Z','jade');
    p('M24 67Q42 78 88 67L90 77Q72 88 24 81Z','gold');
    rect(22,15,43,15,'teal',6);
    l('M40 36L57 41M41 46L55 51M68 61Q78 59 82 66');
    wing(40,54,2,.85);jewel(41,55,9,'gold');gem(41,55,6,'blue');
  });spark(78,24);l('M5 70L19 74M17 80L33 84','teal',3);
}
function umbrella() {
  tilt(20,()=>{
    l('M50 9V78Q38 99 29 78',ink,7);l('M50 9V78Q38 99 29 78','gold',3.8);
    p('M3 57Q4 27 50 14Q96 27 97 57Q84 49 73 59Q50 48 27 59Q16 49 3 57Z','rose');
    pair(()=>{p('M50 15Q34 17 27 58Q15 51 6 55Q14 34 50 15','red',1.5);l('M25 36Q20 38 17 45');});
    jewel(50,12,5,'gold');
    orbit(50,38,5,()=>o(0,-7,3.6,4.6,'ivory',1.1));dot(50,38,4,'gold',1);
  });
  for(const x of [12,74,89])gem(x,x===74?85:56,5,'frost');
}
// Ranger
function hornbill() {
  p('M17 82L27 61C17 27 45 16 65 35L65 65L79 87L55 81L41 95L39 82Z','navy');
  p('M30 58Q51 70 68 57L72 75L62 74L61 84Q39 87 30 58','ivory',1.8);
  p('M53 39Q90 22 94 68Q88 55 55 60Z','gold');l('M59 50Q80 46 90 56',ink);
  p('M37 30Q58 14 58 3Q79 1 79 35Q47 32 37 30Z','fire');l('M56 20L65 9',light,3);
  o(41,45,12,11,'gold',2);jewel(44,44,7,'navy');
  plume(22,63,-26,.6);spark(21,21);
}
function kingfisher() {
  for (const [x,y,r,s] of [[35,67,-31,.73],[46,60,-12,.82],[51,62,10,.71]])plume(x,y,r,s,'blue');
  p('M3 61L29 54L54 45C62 28 90 31 80 58Q67 94 24 68L7 73L13 67Z','teal');
  p('M34 71Q48 68 52 54L78 58Q62 86 34 71Z','tangerine',1.8);
  p('M74 46L101 63L73 56Z','navy',2);
  l('M57 47L74 43M54 54L61 57',light,3);jewel(68,47,5,'navy');
  l('M12 85Q48 104 83 78M3 79L24 86','frost',3.8);spark(83,25);
}
function forest() {
  pair(()=>{plume(36,68,-36,.82);plume(34,45,-9,.63,'jade');});
  p('M20 39L48 49L79 40L73 69L81 75L64 79L50 94L35 80L17 79L24 67Z','bark');
  pair(()=>{p('M20 36L44 50L41 62Q24 57 20 36Z','jade',2);jewel(36,57,5,'gold');l('M27 65L33 73M40 70L44 78','#ffc989',2.2);});
  plume(50,43,0,.59);gem(50,39,9,'gold');
  p('M50 49L57 69L50 83L43 69Z','honey',2);spark(78,18);
}
// Pistoler
function noon() {
  dot(50,48,40,'fireR',2.5);dot(50,41,34,'gold',1.5);
  p('M38 65L16 82L39 80L49 95L73 70Z','red');
  tilt(-13,()=>{
    p('M23 56L30 18Q35 9 50 21Q69 7 72 23L80 57Z','honey');
    l('M32 27Q47 43 69 24','#7a3430',3.3);l('M33 32L30 43',light,2.5);
    p('M25 42Q50 51 76 42L81 56L19 58Z','red');
    p('M3 40Q17 65 49 55Q83 65 97 40Q102 83 50 71Q1 81 3 40Z','bark');
    sparkle(50,54,12);spark(82,59);
  });
}
function focus() {
  tilt(-22,()=>{
    rect(43,65,14,35,'gold',5);dot(50,41,38,'navy',3);dot(50,41,33,'gold',1.6);
    dot(50,41,28,'tealR',2);dot(50,41,20,'none',2,light);
    orbit(50,41,4,()=>l('M0 -27V-9',ink,3));
    gem(50,41,8,'tangerine');l('M28 33Q31 24 36 23',light,3.1);spark(69,29,6);
  });
  spark(13,74);
}
function phantom() {
  pair(()=>{plume(43,65,-35,.87,'purple');plume(37,62,-66,.6,'frost');});
  p('M6 38Q26 35 50 48Q70 36 94 38L81 72Q72 87 59 73L50 89L40 73Q26 86 18 72Z','shadow');
  pair(()=>{p('M16 50Q36 49 43 64Q20 70 16 50Z','frost',2);l('M20 44Q34 44 43 50M27 72L35 72','#b987fe',2);});
  gem(50,42,10,'purple');gem(50,69,5,'frost');spark(50,12,7);
}
// Sniper
function thunder() {
  p('M9 49Q-4 27 22 24Q34 -4 57 13Q74 6 82 30Q105 31 94 55Q84 65 75 59Q62 71 47 59Q32 69 25 55Q16 61 9 49Z','purple');
  l('M12 39Q13 29 25 30Q32 10 48 16M59 21Q73 18 76 34','#ffc9ff',3);
  p('M43 34H69L52 54H70L30 100L40 67H25Z','gold');
  l('M48 38L35 59H46L40 74');spark(16,73);spark(82,72,7);
}
function telescope() {
  l('M49 50L27 87M49 50L69 90M49 50V94',ink,8);
  l('M49 50L27 87M49 50L69 90M49 50V94','gold',4);
  tilt(-31,()=>{
    rect(4,42,43,15,'gold');rect(1,39,10,21,'navy');
    rect(20,37,41,24,'blue');rect(40,31,51,35,'navy');
    for(const x of [41,75])rect(x,30,8,37,'gold',2,1.6);
    o(90,48,10,21,'gold',2.5);o(91,48,7,16,'blueR',2);
    l('M52 37H69');spark(91,42,5);
  });jewel(49,61,7,'gold');spark(24,34,7);spark(67,9);
}
function polar() {
  pair(()=>{gem(14,62,13,'frost');jewel(22,25,14,'silver');dot(22,25,7,'blue');});
  p('M11 56Q15 18 50 18Q85 18 89 56Q102 85 50 86Q-2 85 11 56Z','silverR');
  o(50,68,19,13,'ivory',1.6);eyes(50,55,19);
  p('M43 64Q50 59 57 64Q51 75 43 64Z',ink);
  l('M43 73Q46 76 50 71Q53 76 57 73',ink);
  gem(50,28,9,'frost');pair(()=>gem(34,86,8,'blue'));gem(50,88,10,'frost');
}
// Ninja
function vermilion() {
  p('M12 38L25 17L48 25L73 18L89 38L80 74L52 96L20 74Z','red');
  pair(()=>{
    p('M18 35L9 2L39 28Z','gold');p('M7 30L42 42L47 56Q26 56 7 30Z','navy',2);
    l('M23 45Q27 55 39 51','#ffea63',3.3);
    p('M24 62Q37 68 43 84Q25 77 24 62','ivory',1.7);
  });gem(50,34,8,'red');l('M40 66L50 61L60 66',ink,3);spark(83,22);
}
function rabbit() {
  p('M85 21C42 4 21 79 93 65C61 128 -20 71 22 21Q50 -6 85 21Z','purple');
  tilt(18,()=>{
    pair(()=>{o(40,25,9,24,'silver',2.6);o(40,26,4,16,'rose');});
    o(50,54,26,21,'silverR',2.7);eyes(50,52,12,.79);
    l('M45 60Q49 64 50 59Q52 63 55 60',ink);dot(50,58,1.8,ink);
  });spark(18,55,6);spark(79,78);
}
function smoke() {
  pair(()=>{jewel(22,28,16,'navy');dot(22,28,9,'rose');});
  o(50,53,41,32,'silver',3);
  pair(()=>{o(31,55,17,13,'navyR',2);l('M25 54Q33 51 39 55',light,2.6);});
  jewel(50,61,5,'navy');plume(49,31,-31,.52);
  p('M2 87Q2 63 25 71Q36 60 48 78Q68 63 78 76Q93 72 98 88Q80 94 65 91H19Z','teal',2.3);
  l('M10 82Q18 73 22 84T38 84M57 83Q65 72 71 81',light,2);
}
// Wizard
function volcano() {
  pair(()=>flame(51,58,.83,-29));flame(51,55,.93);
  p('M3 89Q25 74 34 44Q49 38 67 44L78 67L99 89Q51 100 3 89Z','shadow');
  p('M21 70L34 44Q50 39 67 44L89 80L66 60L61 66L52 51L48 75L40 65L26 80L33 61Z','fire',1.9);
  l('M22 85L37 77L44 84L48 80M64 76L73 83',ink,3);spark(14,39);spark(91,42,6);
}
function wave() {
  p('M2 77C28 58 16 8 65 11Q98 11 96 46Q75 24 64 51C49 80 90 78 95 76Q55 115 2 77Z','blue');
  p('M31 30C58 -14 113 24 95 51Q89 61 80 46Q86 68 72 64L63 48Q56 32 39 35Z','frost');
  l('M24 67Q27 49 47 43M28 75Q46 55 47 50Q48 79 80 81',light,2.7);
  jewel(12,37,6,'teal');jewel(21,20,4,'blue');spark(58,19);
}
function stone() {
  pair(()=>{p('M46 69Q18 44 5 62L18 69L10 72Q21 86 46 79Z','jade');gem(24,39,15,'green');});
  p('M17 62L23 28L42 9L62 10L81 33L84 62Z','jade');
  p('M24 30L43 32L42 11L62 11L58 31L78 32L68 49H34Z','green',2.2);
  o(50,67,26,24,'jadeR',3);eyes(50,67,15,.83);
  l('M44 78Q50 81 56 78',ink);gem(49,48,6,'gold');spark(12,22);
}
// Sorcerer
function thorn() {
  pair(()=>{p('M52 79L34 90Q3 75 15 58L1 51L12 51L2 28L27 46L20 60Z','shadow');});
  for(const r of [-57,57,-29,29,0])group(50,75,r,1,()=>p('M0 2Q-30 -17 0 -65Q30 -17 0 2Z',r?'purple':'rose',2.4));
  gem(50,64,16,'red');spark(16,19,6);spark(81,35);
}
function mirror() {
  tilt(26,()=>{
    rect(42,54,16,46,'purple',7);o(50,40,33,38,'gold',2.8);o(50,40,27,32,'purpleR',2.4);
    p('M28 44L55 11L62 15L29 57ZM33 61L68 21L70 26L37 65Z','#d2e8ff',0);
    pair(()=>{jewel(21,45,6,'gold');plume(45,77,-48,.41,'purple');});
    gem(50,76,9,'gold');gem(50,9,7,'purple');spark(58,44,8);
  });
}
function dream() {
  p('M12 49L10 10L34 25Q53 17 66 25L91 11L86 47C102 95 1 94 12 49Z','purpleR');
  pair(()=>{p('M17 20L30 29L18 40Z','rose',1.7);l('M21 46Q31 59 39 46',ink,3.3);o(29,58,7,3,'#ff98a5');});
  l('M44 57Q48 61 50 56Q53 61 56 57',ink,2);gem(50,28,7,'gold');
  p('M7 67Q50 78 92 60C90 111 12 106 7 67Z','navy');
  sparkle(52,82,10);spark(34,79);spark(77,78);spark(64,10);
}
// Priest
function halo() {
  orbit(50,50,12,i=>p(i%2?'M-7 -25L0 -48L8 -25Z':'M-12 -26L0 -39L12 -25Z',i%2?'gold':'tangerine',2.2));
  dot(50,50,30,'goldR',2.6);dot(50,50,24,'fireR',1.8,'#98552f');
  eyes(50,50,12,.84);l('M45 59Q50 64 55 59',ink,2);
  spark(32,33,6);spark(69,64);
}
function bell() {
  pair(()=>wing(42,55,6,.98));
  jewel(50,23,12,'gold');dot(50,23,5,ink);
  jewel(50,76,10,'gold');
  p('M20 74C38 55 22 32 50 27C78 32 62 55 80 74Z','silver');
  rect(18,67,64,10,'gold');gem(50,45,9,'blue');
  l('M36 42Q34 47 34 55M22 71H74');
  spark(13,67);spark(87,69);
}
function mercy() {
  pair(()=>plume(44,46,-46,.79,'gold'));heart(50,43,1.03,'rose');
  pair(()=>{
    p('M51 89Q36 98 9 71L6 37Q15 33 20 57Q23 54 40 66Q50 71 51 89Z','ivory');
    l('M20 57Q17 63 34 73','#773d55',2.2);
  });gem(50,83,9,'red');spark(51,11);
}
// Zealot
function coronation() {
  flame(47,61,1.03);
  p('M19 75L5 24L32 48L50 28L70 48L94 24L81 75Z','red');
  p('M6 24L34 56L50 38L67 56L94 24L77 68H23Z','gold',2);
  rect(17,68,66,17,'gold');pair(()=>{jewel(7,25,5,'gold');jewel(28,76,5,'red');});
  gem(50,61,16,'red');spark(71,15);spark(21,65);
}
function whirl() {
  p('M86 5Q63 25 69 47Q82 31 89 32Q113 107 35 95Q66 83 61 71Q8 96 5 59Q6 40 27 35L15 53Q28 58 34 33Q44 -5 86 5Z','fire');
  l('M50 31Q54 16 70 12M76 76Q87 68 86 48',light,3);
  p('M30 66Q77 48 75 21Q93 64 30 66Z','gold',2);spark(16,21,6);spark(31,82);
}
function lamp() {
  flame(50,51,.77,0,'rose');
  pair(()=>{l('M29 36C-6 9 0 86 41 68',ink,8);l('M29 36C-6 9 0 86 41 68','gold',4);});
  p('M13 41Q50 48 87 41Q61 64 57 73L75 89H23L43 73Z','gold');
  p('M24 52Q50 59 75 52L61 69H39Z','red',2);gem(50,63,10,'rose');
  l('M32 86H65');spark(19,21);spark(83,79);
}
// Hawker
function wok() {
  tilt(-14,()=>{
    l('M59 57L98 41',ink,12);l('M58 55L97 40','honey',6);
    flame(41,67,1,15);flame(35,72,.76,-30);flame(52,71,.63,47);
    p('M2 57Q41 53 77 57Q71 88 39 88Q9 88 2 57Z','navy');
    l('M6 60L73 60M13 70Q22 81 30 81','silver',3);gem(42,71,9,'fire');
  });spark(12,39);spark(77,31,7);
}
function satay() {
  for(const a of [-29,29,0])group(49,92,a,1,()=>{
    l('M0 0V-85',ink,6.5);l('M0 0V-85','gold',3);
    for(let i=0;i<3;i++)group(0,-35-i*18,i%2?-11:13,1,()=>{
      rect(-10,-10,20,19,i%2?'bark':'tangerine',6,2.2);
      l('M-5 -6L-2 -4M4 2L7 6','#693236',2.4);l('M-5 3L-3 5');
    });
  });plume(49,86,-69,.58);plume(49,86,71,.56,'jade');spark(64,13);
}
function laksa() {
  rect(32,82,36,12,'jade');
  p('M5 50Q8 86 50 86Q92 86 95 50Z','jade');
  o(50,47,45,17,'ivory',2.5);o(50,48,40,12,'fireR',1.3);
  l('M20 50Q28 43 34 50T51 50T68 50M23 55Q29 49 35 55T52 55',light,2.3);
  group(35,38,-28,1,()=>{o(0,0,13,17,'ivory',2);dot(0,2,8,'gold',1);});
  plume(53,47,9,.54);plume(54,44,44,.54,'jade');
  l('M23 69Q50 81 77 69',light,2);spark(50,74);spark(13,24,6);
}
// Fisher
function marlin() {
  p('M19 63Q7 26 44 19L62 37L28 65Z','blue');
  l('M24 53L22 41M33 47L32 31M43 42L44 26',light);
  p('M6 54L21 68Q23 36 58 31L96 9L72 35Q68 64 30 69L29 94L17 77L3 78L14 69Z','blueR');
  p('M26 67L70 40Q61 61 26 67Z','silver',1.7);
  jewel(57,39,5,'navy');p('M53 51L25 60L38 50Z','teal',1.7);
  l('M41 80Q78 73 85 48M62 80Q82 77 88 63','frost',3);spark(77,51);
}
function prawn() {
  l('M82 52Q95 -4 44 7T20 32M76 29Q81 11 92 10',ink,2.6);
  p('M50 73Q12 41 60 36L57 18C-6 10 -5 85 43 87L53 99L79 81L70 79L81 68Z','rose');
  l('M35 19L43 40M14 32L33 49M11 58L31 59M24 78L39 65M48 74L49 87',ink,2.1);
  p('M48 24Q67 10 81 36L99 34L87 59Q56 66 48 24Z','tangerine');
  jewel(74,37,7,'navy');l('M58 29Q60 40 66 45M62 76L71 74');
  spark(34,7);spark(18,83);
}
function coral() {
  pair(()=>{
    const stem='M29 74Q11 55 20 25M16 47L7 35V27M17 40L30 30L31 19';
    l(stem,ink,10);l(stem,'rose',6);jewel(11,12,5,'teal');
  });
  p('M50 72Q12 66 22 44Q17 25 33 27Q43 6 54 18Q76 10 77 32Q96 36 72 67Z','teal');
  l('M49 63L32 29M50 59L52 20M57 60L75 32',light,2.5);
  jewel(50,58,21,'silver');spark(38,49,7);
  p('M9 63Q49 79 91 63Q88 82 69 86Q60 99 50 92Q30 98 26 85Q16 84 9 63Z','jade');
  gem(50,83,8,'rose');spark(84,22);
}
// Tailor
function ruby() {
  p('M28 20L43 8L50 23L58 8L72 20L61 43Q65 59 93 74L81 77L74 91L58 88L48 95L32 89L17 90L7 77Q34 56 39 43Z','red');
  pair(()=>{
    p('M27 20L16 36L30 40L38 33L32 18Z','rose',2);
    l('M39 52L24 79M45 54L40 81','#ffab81',2.6);
    l('M40 10L43 20L50 34','gold',3);
  });
  rect(34,39,32,10,'gold');gem(50,43,8,'red');spark(73,66,6);
}
function silk() {
  p('M24 8Q38 43 94 30Q89 58 77 71Q72 28 10 32Z','rose');
  p('M8 33C20 -7 84 58 76 74Q75 84 57 87Q63 47 15 51L5 60Z','purple');
  p('M4 64Q7 38 38 47Q69 56 95 9L89 41Q74 66 45 68Q15 62 4 85Z','teal');
  l('M14 56Q42 44 53 51Q74 44 85 28M22 18L44 23M42 27Q61 35 67 41');
  gem(37,56,12,'purple');spark(62,16);spark(84,78,6);
}
function batik() {
  tilt(-17,()=>{
    rect(17,12,65,78,'jade');rect(12,6,65,78,'blue');
    rect(18,12,53,66,'teal',2,1.6);
    orbit(45,45,8,i=>{
      p('M0 0Q-16 -13 0 -26Q16 -13 0 0Z',i%2?'gold':'jade',1.7);
      l('M0 -5V-17');
    });
    for(const y of [18,72])for(const x of [24,65])gem(x,y,4,'gold');
    jewel(45,45,8,'rose');
  });spark(87,69);
}
// Delivery Rider
function parcel() {
  tilt(-18,()=>{
    flame(53,40,.75,-48);flame(53,58,.86,-73);
    p('M19 43L51 28L87 43V78L54 92L19 75Z','honey');
    p('M19 43L55 58L87 43L51 28Z','gold',2.2);
    l('M54 59V90',ink,2);
    l('M39 82V51L68 36M35 35L70 50V83','#b32b4a',6);
    sparkle(54,55,11);spark(79,19);
  });
}
function helmet() {
  tilt(-11,()=>{
    p('M12 63C-3 19 47 -9 78 22L90 42L79 48L91 76Q61 98 35 75H15Z','teal');
    p('M46 37L88 37L87 62L51 64Q40 55 46 37Z','navy');
    p('M52 41H66L55 60L47 54ZM68 59L79 42H83L74 59Z','silver',0);
    l('M17 42Q31 14 62 20M19 58L40 68L70 70',light,3);
    jewel(37,46,9,'navy');gem(37,46,5,'gold');spark(34,18);
  });
  l('M9 73H25M16 83H38','jade',4);
}
function pack() {
  rect(32,5,36,24,'silver');rect(39,11,22,12,'navy',3,1.2);
  pair(()=>rect(6,52,23,36,'gold',7));rect(14,18,72,76,'blue',10);
  rect(20,58,60,30,'navy',5,1.8);
  p('M14 28Q14 18 25 18H75Q86 18 86 28L77 47Q50 56 23 47Z','teal');
  pair(()=>{rect(25,39,9,20,'gold',2,1.8);l('M28 70H37M28 77H35',light);});
  heart(50,34,.48,'red');gem(50,72,7,'gold');spark(87,29);
}

const art = {
  merchant:[treasury,junk,vault], archer:[plumeFlare,runner,umbrella],
  ranger:[hornbill,kingfisher,forest], pistoler:[noon,focus,phantom],
  sniper:[thunder,telescope,polar], ninja:[vermilion,rabbit,smoke],
  wizard:[volcano,wave,stone], sorcerer:[thorn,mirror,dream],
  priest:[halo,bell,mercy], zealot:[coronation,whirl,lamp],
  hawker:[wok,satay,laksa], fisher:[marlin,prawn,coral],
  tailor:[ruby,silk,batik], delivery_rider:[parcel,helmet,pack],
};
for (const id of Object.keys(SKY_PATHS)) {
  if (process.argv[2] && process.argv[2] !== id) continue;
  for (const [i, draw] of art[id].entries()) {
    layer = '';
    draw();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="-25 -25 150 150">
      <defs>${defs}</defs><g stroke-linecap="round" stroke-linejoin="round">${layer}</g></svg>`;
    const png = execFileSync('inkscape', ['--pipe','--export-type=png','--export-filename=-','--export-width=1200'], {input:svg});
    const file = fileURLToPath(new URL(`${id}-${i}.webp`, out));
    execFileSync('magick',['png:-','-trim','+repage','-resize','152x152','-gravity','center','-background','none','-extent','160x160','-define','webp:lossless=true',file],{input:png});
  }
}
