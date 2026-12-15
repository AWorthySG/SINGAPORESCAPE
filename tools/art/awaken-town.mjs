// Town professions. Draw each specialisation as an individual object, with
// a common enamel finish. Run with Node, Inkscape and ImageMagick 7.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = new URL('../../assets/awakenings/', import.meta.url);
mkdirSync(out, {recursive:true});
const ink='#1c183d', milk='#fff7d6', glow='#fff', honey='#ffdc68', cold='#95f9ff';
const colours={
  gold:'fff6af ffd53c f8a700 cf5315 823328',
  copper:'ffe69a eb954b c45222 84263a 50233a',
  brown:'eb9b51 ab4f27 762728 491f30 301631',
  red:'ffd377 ff6548 ec263d ae1941 681d44',
  pink:'ffecdf ffafce ff599e cd247e 782664',
  grape:'ffccff d77bff 8c49e6 593697 342766',
  blue:'efffff 80ddff 4187f4 224fc4 262673',
  glass:'ffffff 97faff 14d7ed 1991cf 2353a9',
  teal:'e3ffee 60ffe0 15c6ae 0c8588 16497e',
  lime:'faffb2 d0f744 78c52d 2b912d 105237',
  mint:'f7ffcd 73f57a 1dd068 168568 1d4358',
  pearl:'ffffff fffefa ffecbb f9af70 bb5541',
  ivory:'fffff9 ffffff cdf5ff 8fbee6 6f6aaa',
  steel:'ffffff 99d9ff 6783b2 524982 2d254c',
  navy:'8997ce 51629b 313463 1e1e44 110e27',
  fire:'fffee1 ffe253 ff9824 f23614 b21754',
  ice:'f3feff 5dfaff 4592fb 9257eb 6f36a1',
};
const defs=Object.entries(colours).map(([name,c])=>{
  const s=c.split(' ').map((hex,i)=>`<stop offset="${[0,.19,.48,.77,1][i]}" stop-color="#${hex}"/>`).join('');
  return `<linearGradient id="${name}" x1=".18" y1="0" x2=".6" y2="1">${s}</linearGradient>
  <radialGradient id="${name}R" cx=".33" cy=".21" r=".84">${s}</radialGradient>`;
}).join('');
const paint=c=>c[0]==='#'||c==='none'?c:`url(#${c})`;
const pen=(c,w,k)=>`fill="${paint(c)}" stroke="${w?paint(k):'none'}" stroke-width="${w}"`;
const p=(d,c,w=4,k=ink)=>`<path d="${d}" ${pen(c,w,k)}/>`;
const l=(d,c=glow,w=2.6)=>p(d,'none',w,c);
const r=(x,y,w,h,rx,c,b=4,k=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${pen(c,b,k)}/>`;
const e=(x,y,w,h,c,b=3.8,k=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" ${pen(c,b,k)}/>`;
const d=(x,y,n,c=glow,w=0,k=ink)=>e(x,y,n,n,c,w,k);
const g=(s,x=0,y=0,a=0,k=1)=>`<g transform="translate(${x},${y}) rotate(${a}) scale(${k})">${s}</g>`;
const mirror=s=>s+`<g transform="scale(-1 1)">${s}</g>`;
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const sparkle=(x,y,k=1,c=milk)=>g(p('M0 -15Q1 -1 11 0Q1 2 0 15Q-2 1 -11 0Q-1 -1 0 -15Z',c,1.6,'#ffbd32'),x,y,7,k);
const gem=(x,y,n=6,c='goldR')=>d(x,y,n,c,2.5)+d(x-n*.33,y-n*.42,n*.26);
const cable=(path,c,w=7,edge=ink)=>l(path,edge,w+6)+l(path,c,w)+l(path,milk,1.5);
const star=(x,y,k=1,c='gold')=>g(p('M0 -20L6 -7L20 -5L10 5L13 19L0 12L-13 19L-10 5L-20 -5L-6 -7Z',c,2.8)
  +p('M0 -15L1 0L-15 -3L-4 -5Z',milk,0),x,y,-6,k);
const heart=(x,y,k=1,c='redR')=>g(p('M0 21C-52 -9 -14 -35 0 -14C16 -35 51 -9 0 21Z',c,3.3)+l('M-18 -8Q-17 -15 -11 -15'),x,y,0,k);
const rays=(a=0,c='gold')=>g(rep(11,i=>g(p('M-9 -31L0 -70L9 -31Z',c,2.7),0,0,360*i/11)),0,0,a);
const wing=g(p('M0 0Q-27 1 -57 -36Q-58 -17 -50 -11L-59 -13Q-54 3 -42 6L-52 7Q-43 23 -12 21L1 15Z','ivory',3.5)
  +l('M-50 -11Q-35 0 -19 0M-42 6L-25 10','#5e79b0',2.5));
const wings=(x=0,y=0,k=1)=>mirror(g(wing,-x,y,0,k));
const leaf=(x,y,a=0,k=1)=>g(p('M0 0Q-24 -18 5 -38Q24 -9 0 0Z','lime',3)+l('M0 0L4 -25','#16683d',2.4)+l('M-6 -14Q-6 -22 1 -27',milk,2),x,y,a,k);
const crown=(x,y,k=1)=>g(p('M-22 11L-31 -17L-11 -7L0 -27L12 -7L31 -17L22 11Z','gold')
  +rep(3,i=>gem((i-1)*31,i===1?-26:-16,4,'goldR'))+r(-24,8,48,9,4,'gold',3)+gem(0,1,7,'redR'),x,y,0,k);
const bolt=(x,y,k=1)=>g(p('M0 -26H16L5 -6H17L-11 26L-6 5H-18Z','gold',3.6)+l('M-9 -1L3 -22H10',milk,2.4),x,y,0,k);
const flames=g(p('M-36 30C-88 5 -49 -26 -47 -51L-31 -23Q-19 -45 -30 -76Q12 -65 13 -28L34 -58Q44 -41 39 -16L59 -27Q74 30 31 42Z','fire',3.6)
  +p('M-34 10L-47 -27Q-22 -5 -14 -21L-11 -48Q9 -35 10 -5L31 -27L36 21Z',honey,0));
const wind=(x,y,k=1)=>g(p('M-72 -24L-5 -16L-12 -2L-60 -7L-36 -14Z M-65 5L-13 10L-26 20L-45 17Z M-44 25L-17 28L-13 36Z','glass',2.8),x,y,-9,k);
function save(id,...icons) {
  for (const [i,icon] of icons.entries()) {
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1070" height="1070" viewBox="-125 -125 250 250"><defs>${defs}</defs>
    <g stroke-linecap="round" stroke-linejoin="round">${icon}</g></svg>`;
    const png=execFileSync('inkscape',['--pipe','--export-type=png','--export-filename=-'],{input:svg});
    const file=new URL(`${id}-${i}.webp`,out);
    execFileSync('magick',['png:-','-trim','+repage','-resize','152x152','-gravity','center','-background','none','-extent','160x160','-define','webp:lossless=true',fileURLToPath(file)],{input:png});
  }
}

// Property Agent. Faceted office towers, winged keys and a garden home.
const tower=(x,y,w,h,c)=>g(r(-w/2,-h,w,h,3,c)
  +r(-w/2+5,5-h,w-10,h-12,2,'navy',2)
  +rep(Math.floor((h-16)/13),i=>r(-w/2+8,-h+9+i*13,w-16,8,1,i%3?'glass':'gold',0))
  +l(`M0 ${6-h}V-4`,ink,2),x,y);
save('property_agent',
  rays(10,'fire')+tower(-40,54,38,73,'copper')+tower(37,54,37,91,'red')
    +tower(0,54,48,107,'gold')+crown(0,-52,.86)+r(-63,50,126,13,5,'gold')+star(0,50,.85)+sparkle(47,-38),
  wings(10,-14)+g(p('M-9 -12H10V31H27V43H17V53H26V64H-9Z','gold')
    +l('M-3 11V55',milk,3)+e(0,-24,31,32,'goldR',4)+e(0,-24,20,20,'teal',3.5)
    +p('M0 -36L-13 -24L0 -11L13 -24Z','glass',2.2)+l('M-22 -34Q-19 -44 -6 -48')+r(-14,7,28,8,4,'gold',3),1,-1,32)
    +sparkle(31,32)+sparkle(-59,-9,.66),
  mirror(leaf(-32,30,-54,1.3)+leaf(-30,20,-26,1.65)+leaf(-30,47,-83,1.1))
    +r(-43,-15,86,70,8,'pearl')+r(20,-57,17,36,3,'red')
    +p('M-63 -11L-4 -62Q0 -65 6 -61L64 -11L52 1L0 -42L-53 1Z','mint')
    +l('M-50 -12L0 -55L44 -19',milk)+heart(0,13,1.3)+r(-51,44,102,15,6,'teal')+sparkle(55,-41));

// Middle Manager.
const seal=g(r(-59,35,118,18,6,'navy')+r(-55,45,110,12,5,'red')
  +p('M-51 34L-46 20Q-43 14 -16 10L-14 -10Q-37 -24 -24 -41Q-17 -54 0 -53Q23 -53 27 -36Q32 -19 14 -10L16 10Q43 15 46 20L51 34Z','redR')
  +r(-23,2,46,11,4,'gold',3)+l('M-19 -35Q-18 -43 -8 -44M-34 21Q-23 16 -14 16',milk,4)+star(0,-30,.77)
  +r(-58,29,116,10,4,'gold',3),0,11,-15);
const agenda=r(-48,-48,96,101,11,'grape')+r(-47,-40,94,87,7,'ivory',3)
  +r(-48,-48,96,27,7,'grape',3)+rep(4,i=>r(-34+i*20,-59,9,25,4,'gold',2.8))
  +rep(9,i=>r(-36+i%3*26,-11+16*Math.floor(i/3),18,10,3,i===5?'red':'blue',1.5));
const clock=d(0,0,30,'gold',3)+d(0,0,24,'pearl',2.5)
  +rep(12,i=>g(l('M0 -21V-18',ink,2),0,0,30*i))+l('M-12 -8L0 0L5 -14',ink,4)+gem(0,0,4,'red');
save('middle_manager',
  flames+seal+sparkle(49,-22,.82),
  wind(-10,14)+g(agenda,1,2,14)+g(clock,34,29,-24)+sparkle(-53,-38),
  wings(17,-9,.9)+r(-24,-55,48,37,12,'gold')+r(-14,-46,28,20,6,'teal',2)
    +r(-56,-33,112,84,13,'teal')+r(-48,-26,96,68,8,'mint',2.2)
    +p('M-55 -20Q-56 -36 -41 -35H43Q56 -35 55 -20V-3L0 17L-55 -2Z','teal')
    +mirror(r(-40,-35,12,84,4,'brown',3)+r(-45,2,22,16,4,'gold',3))+heart(0,10,1.13)+sparkle(41,-40));

// Startup Founder.
const rocket=g(p('M-11 30Q-19 47 0 76Q20 47 11 30Z','fire')+p('M-6 37L0 62L6 37Z',milk,1)
  +mirror(p('M-15 -7Q-46 1 -39 43L-12 23Z','red'))
  +p('M0 -70Q-39 -37 -19 27H19Q39 -37 0 -70Z','ivory')
  +p('M0 -70Q-12 -62 -21 -35Q0 -29 21 -35Q14 -56 0 -70Z','red',3)
  +l('M-18 -27Q-25 -6 -17 16',glow,5)+gem(0,-9,18)+gem(0,-9,12,'glassR')
  +r(-19,22,38,11,4,'steel'),0,0,35);
const pig=mirror(r(-44,22,21,27,7,'pink')+p('M-45 -18Q-53 -42 -32 -49L-11 -27Z','pinkR'))
  +e(0,3,55,41,'pinkR')+mirror(gem(-27,1,5,'navy')+e(-37,10,10,4,'#ff6b83',0))
  +e(0,13,21,13,'pinkR',3)+mirror(e(-9,12,4,6,ink,0))
  +l('M-15 -25Q0 -29 15 -25',ink,4);
save('startup_founder',
  rocket+star(-41,-35,.72)+sparkle(44,34)+sparkle(-2,55,.64),
  wind(-9,-16)+p('M-64 3L70 -51L26 53L-10 24L-37 59L-42 17Z','glass')
    +p('M-42 17L70 -51L-20 11L-37 59Z','blue',3)+p('M-20 11L70 -51L26 53Z','ivory',3)
    +l('M-46 3L42 -35M-9 10L50 -32',glow,4)+sparkle(44,23),
  wings(25,7,.9)+g(pig,0,10,-5)+d(0,-45,22,'goldR',3.7)+star(0,-45,.85)+sparkle(-38,-37,.85));

// Personal Trainer.
const bell=r(-57,-8,114,16,3,'steel')
  +mirror(r(-45,-38,17,76,6,'red')+r(-58,-28,16,56,5,'navy')+r(-29,-29,7,58,3,'gold',2)
    +r(-63,-12,7,24,3,'steel',3)+l('M-38 -30V-16M-52 -20V-12',milk,3));
const shoe=p('M-53 -30Q-42 -42 -16 -46L-2 -26Q5 -18 17 -15L49 -9Q64 -4 61 21L-55 26Q-67 14 -55 -3Z','teal')
  +p('M-57 14Q-41 22 2 15T62 9L63 25Q37 39 -56 31Z','ivory',3)
  +rep(4,i=>l(`M${-47+14*i} 25l6 5`,'#458ad1',3))
  +rep(3,i=>g(r(-7,-5,17,7,3,'gold',2),-8+i*12,-22+6*i,-42))
  +p('M-47 -2Q-26 14 11 -1Q-12 15 -37 10Z','pearl',2);
const flask=r(-18,-70,36,22,5,'teal')+r(-12,-54,24,13,4,'steel')
  +p('M-23 -46Q-42 -30 -35 -12Q-28 -2 -36 22L-36 49Q-36 61 -20 61H20Q36 61 36 49V22Q28 -2 35 -12Q42 -30 23 -46Z','glass')
  +p('M-30 7Q-12 -1 3 6Q12 10 30 3L35 26V50Q32 58 23 58H-25Q-36 56 -35 48V25Z','mint',2.8)
  +r(-37,-44,74,14,5,'lime')+l('M-22 -22V-12M-26 16V45',milk,5)+heart(0,21,.86,'pearl');
save('personal_trainer',
  flames+g(bell,0,22,-20)+bolt(6,19,1.3)+sparkle(59,-36),
  wind(-22,18,.94)+g(wing,-11,-10,10,1.1)+g(shoe,3,10,-19)+sparkle(33,-41),
  leaf(14,39,40,1.56)+leaf(29,45,75,1.19)+g(flask,-5,0,-12)+sparkle(-58,-23,.79)+gem(44,-38,7,'glassR'));

// Kopitiam Barista.
const bean=g(e(0,0,35,49,'brownR')
  +l('M5 -45Q-19 -25 -3 -2T-5 46',ink,8)
  +l('M5 -45Q-19 -25 -3 -2T-5 46','#ff9952',3)
  +l('M-21 -22Q-29 -12 -28 2','#ffc571',4),0,0,34);
const cup=p('M27 -10Q62 -22 55 5Q51 18 31 21Z','ivory')
  +e(43,3,7,9,'navy',2)+p('M-39 -14Q-39 13 -19 28H17Q38 18 38 -14Z','ivory')
  +e(0,-14,39,10,'brownR')+l('M-33 2Q0 14 32 2','#15a687',4)+leaf(0,21,15,.61);
const toast=r(-28,-22,56,54,7,'copper')
  +p('M-27 -9Q-44 -19 -32 -30Q-23 -41 0 -33Q25 -40 33 -30Q43 -18 28 -9V26H-27Z','pearl',3)
  +r(-18,-19,37,37,8,'lime',2)+g(r(-12,-9,24,18,4,'gold',2),1,-3,11);
save('kopitiam_barista',
  flames+g(bean,-6,13,0,1.15)+g(bean,32,39,42,.76)+sparkle(39,-32),
  g(cup,18,39,0,.9)+p('M-17 -33C38 -15 -17 0 22 27C-39 -4 10 -15 -31 -25Z','copper',2.4)
    +g(r(-39,-16,25,41,12,'steel')+p('M-25 -24H23L30 21Q1 32 -28 21Z','ivory')
    +p('M20 -14L44 -22L25 7Z','steel',3)+e(0,-24,25,6,'brown',3)+l('M-14 -10L-17 15',glow,5),-25,-37,32)+sparkle(31,-20),
  e(0,13,69,45,'teal')+e(0,9,61,38,'ivory',2.6)+g(toast,-21,-9,-15,1.17)
    +g(toast,23,-15,16,1.14)+e(8,28,35,23,'pearl',3)+gem(10,24,15,'goldR')+sparkle(-53,-42));

// MRT Station Controller.
const train=r(-55,-59,110,113,28,'red')+r(-45,-43,90,53,11,'navy')
  +r(-40,-38,80,39,8,'glass',2.2)+p('M-35 -34L-2 -36L-33 -2H-38ZM-14 -2L16 -35H26L-5 -2Z','#b7f7ff',0)
  +l('M0 -40V3',ink,4)+mirror(gem(-32,28,10,'pearlR'))
  +r(-17,-55,34,9,4,'gold',2)+r(-17,20,34,14,4,'steel',2.7)+l('M-10 26H10',ink,3)
  +r(-36,45,72,13,5,'navy');
const signal=r(-12,17,24,50,6,'steel')+mirror(rep(3,i=>g(p('M-25 -8L-53 -10L-40 10H-22Z','teal'),0,-39+i*34)))
  +r(-31,-65,62,116,17,'navy')+rep(3,i=>gem(0,-42+i*35,[13,13,17][i],['redR','goldR','mintR'][i]))
  +l('M-9 29L0 22L9 29',glow,3.7);
const door=p('M-47 -46H47V21Q42 48 0 68Q-43 49 -47 22Z','blue')
  +mirror(r(-40,-41,37,83,5,'ivory',3)+r(-33,-33,23,48,5,'glass',3)+l('M-13 -23L-29 -9M-25 3L-15 -6',cold))
  +r(-56,-58,112,19,7,'navy')+mirror(gem(-43,-49,4.5,'redR'))+r(-22,-53,44,7,3,'gold',0)
  +p('M-39 32L0 44L39 32L32 43L0 59L-32 43Z','gold',3);
save('mrt_controller',
  mirror(p('M-27 27L-69 66H-45L-18 25Z','steel'))+train+sparkle(49,1)+sparkle(-39,-43,.68),
  g(signal,0,0,11)+sparkle(43,30)+l('M-63 22L-53 18M-62 36L-43 35',honey,4),
  rays(0,'ice')+door+gem(0,29,13,'tealR')+sparkle(44,-32,.64));

// Queue Marshal.
const megaphone=r(-26,1,23,50,5,'navy')+r(-60,-15,29,30,6,'gold')
  +r(-47,-27,42,53,9,'red')+p('M-16 -24L43 -48V48L-16 24Z','ivory')
  +e(42,0,18,50,'red')+e(43,0,10,37,'navyR',2)+l('M-7 -19L28 -32',glow,4)
  +rep(3,i=>g(l('M68 -8H82',honey,5),0,0,i*17-10));
const post=r(-7,-29,14,77,4,'gold')+e(0,48,21,8,'steel')+r(-13,-33,26,14,5,'gold',3)
  +gem(0,-43,15,'goldR')+l('M-2 -14V38',milk,2);
const ticket=p('M-59 -32H59V-12Q31 0 59 12V32H-59V12Q-31 0 -59 -12Z','pink')
  +r(-39,-24,79,48,9,'pearl',3)+mirror(rep(4,i=>d(-31,-16+11*i,2.5,ink)))+star(0,0);
save('queue_marshal',
  g(megaphone,-7,7,-26)+bolt(-6,3,1.03)+sparkle(-43,-37,.75),
  g(post,-42,-11,0,.88)+g(post,43,-11,0,.88)+cable('M-41 -34Q0 9 43 -34','grape',11)
    +g(post,1,17)+cable('M-41 -27Q-51 24 2 -5Q47 -14 43 -28','pink',8)+sparkle(48,-58),
  g(ticket,0,14,-19,1.09)+g(crown(-6,-29),-10,1,-20,1.2)+sparkle(48,40));

// Durian Seller. Rows of hand-set triangular spines follow the fruit curve.
const thorn=(x,y,a=0,k=1)=>g(p('M-13 8L0 -17L13 8L1 14Z','lime',2.4)
  +p('M0 -15L-2 6L11 7L1 12L-11 7Z','#398832',0)+l('M-6 1L-2 -6',milk,1.8),x,y,a,k);
const husk=e(0,0,50,53,'mint')+rep(16,i=>g(thorn(0,-49,0,.95),0,0,i*22.5));
const pod=g(p('M0 -32Q23 -30 18 -9Q29 19 8 31Q-17 42 -21 18Q-24 -9 0 -32Z','goldR',3)
  +l('M-14 9Q-12 -6 -4 -16M-14 18L-12 21',milk,4)+l('M10 8Q16 12 8 25','#ce6827',2));
const full=husk+rep(4,y=>rep(3+(y%2),x=>thorn((x-1-(y%2)/2)*23,-28+y*21,(x-1)*10,.95)));
const bowl=p('M-57 1Q-58 32 -22 49H22Q58 32 57 1Z','ivory')+r(-24,45,48,11,4,'teal')
  +e(0,0,57,14,'teal',3)+l('M-50 14Q0 35 50 14','#369bb4',4)+star(0,29,.8);
save('durian_seller',
  g(full,0,9,14)+crown(0,-43,1.19)+sparkle(44,35),
  g(husk,0,0,24)+e(0,0,47,51,'pearl',3)+g(pod,-18,-5,-12,.96)+g(pod,14,10,20,.95)
    +leaf(-15,-34,-39,1.1)+leaf(-17,-36,-3,.92)+sparkle(44,-25)+l('M-69 -30Q-86 13 -49 40M65 -27Q76 11 60 27','#7bed6d',3),
  g(bowl,0,6,0,1.1)+mirror(leaf(-4,-4,-58,2))+g(pod,-28,-14,-46,.9)+g(pod,30,-11,43,.94)
    +g(pod,1,-21,10,1.19)+e(0,8,45,5,'gold',2)+sparkle(-38,-42));

// Wedding Emcee.
const rose=(x,y,k=1)=>g(rep(6,i=>g(e(0,-9,9,10,'pink',1.7),0,0,i*60))
  +d(0,0,11,'redR',2)+l('M-7 1C-7 -7 6 -8 6 -1Q5 5 0 3',milk,2),x,y,0,k);
const layer=(x,y,w)=>g(r(-w,-17,w*2,35,6,'pearl',3)+e(0,-16,w,8,'pink',3)
  +rep(5,i=>g(p('M-12 -6Q0 15 12 -6','pink',2),-w+(.5+i)*w*.4,-4,0,w/60))
  +r(-w,8,w*2,7,3,'red',1.8),x,y);
const rings=(x,y,angle)=>g(d(0,0,32,'gold',3.5)+d(0,0,22,'pearl',2.5)
  +l('M-25 7Q-24 17 -13 22M16 -21Q23 -16 26 -9',glow,3),x,y,angle);
const confetti=rep(10,i=>g(r(-5,-6,10,16,2,['pink','gold','glass','mint'][i%4],2),-22+i*10,-51+(i*23)%66,i*31))
  +cable('M-12 -19Q-35 -54 -8 -56Q11 -56 1 -43Q-8 -34 -12 -57','red',4)
  +cable('M5 -10C63 -11 37 -35 37 -23Q38 -6 70 -19','grape',4);
save('wedding_emcee',
  layer(0,40,55)+layer(0,9,42)+layer(0,-21,28)+heart(0,-52,.86)+g(rose(0,0),-36,-6,0,.93)
    +rose(38,25,.96)+rose(-7,23,.6)+sparkle(40,-38),
  confetti+p('M-66 64L-40 -24L15 26Z','grape')
    +p('M-54 20L-48 1L-17 42L-31 49Z','gold',2)+g(e(0,0,37,10,'navy',5,'#eb83c8'),-12,1,43)
    +star(26,-55,.95)+star(24,4,.64)+sparkle(62,-33)+rose(-33,-41,.68),
  wings(26,0,.91)+rings(-24,0,-19)+rings(20,10,12)
    +p('M1 -22L-21 -42L-11 -56H11L21 -42Z','glass',3)+l('M-19 -42H20M0 -23L-8 -42L-1 -55L8 -42L0 -23',milk,2.4)
    +rose(-10,39)+sparkle(53,-26));

// Carpark Attendant.
const wheel=d(0,0,49,'navyR',4.2)+d(0,0,32,'steel',3)+d(0,0,25,'navy',2.7)
  +rep(8,i=>g(p('M-3 -23L3 -23L6 0H-6Z','ivory',1.4),0,0,i*45))
  +gem(0,0,12,'gold')+rep(18,i=>g(l('M-11 -42L-4 -37L1 -44','#182041',3),0,0,i*20));
const coupon=r(-34,-51,68,102,7,'ivory')+r(-34,-51,68,20,7,'glass',3)
  +rep(4,i=>rep(3,j=>d(-20+20*j,-18+17*i,6,i===j?'gold':'steel',1.6)))
  +g(l('M-8 0L-3 5L10 -9','#168555',4),1,33);
const boom=g(r(0,-7,106,15,4,'ivory',3)+rep(5,i=>g(p('M0 -6L8 -6L3 6H-5Z','red',.8),16+i*20)), -46,2,-12);
save('carpark_attendant',
  g(wheel,-6,-6)+p('M-64 24L-7 -9L54 20L64 41H42V30L-6 13L-42 33L-49 51H-65Z','gold')
    +g(r(-13,-6,26,64,5,'gold'),-7,-2,-16)+gem(-6,0,18,'fireR')+gem(-6,0,7,'navy')+sparkle(38,-32),
  wind(-8,17,.97)+g(coupon,-10,1,-16)+g(coupon,11,-2,19)+g(clock,34,28,38,.9)+sparkle(49,-39),
  r(25,13,30,39,5,'steel')+r(20,10,40,12,4,'blue')+r(-64,-37,45,91,8,'blue')
    +r(-56,-29,29,29,6,'navy',2.4)+gem(-41,-15,9,'mintR')+r(-68,44,54,14,5,'steel',3)
    +r(-47,-54,12,20,4,'gold')+gem(-41,-52,10,'redR')+boom+gem(-41,4,9,'goldR')+sparkle(50,-41));

// Karung Guni Collector.
const nut=(x,y,k=1)=>g(p('M-14 -13H9L19 2L8 18H-12L-22 1Z','steel')+gem(-1,2,7,'navy'),x,y,18,k);
const magnet=p('M-51 -49L-21 -49V13Q0 39 21 13V-49H51V13C51 79 -51 79 -51 13Z','red')
  +mirror(r(-52,-54,32,28,3,'ivory',3)+l('M-44 -19L-43 10',milk,3));
const horn=p('M-52 -9L-8 -12Q16 -14 40 -43V42Q18 15 -8 12L-52 10Z','gold')
  +e(39,0,19,43,'gold',4)+e(40,0,12,32,'brownR',2)+e(-55,0,20,26,'navyR')
  +r(-42,-15,13,29,3,'copper',3)+l('M-13 -5Q10 -8 27 -21',milk,3);
const sack=p('M-15 -31L-37 -54Q-19 -65 -5 -57Q10 -67 28 -61L15 -31Q77 0 55 48Q42 65 5 60Q-31 66 -54 52Q-81 14 -15 -31Z','teal')
  +r(-27,-38,50,13,5,'gold',3)+l('M-4 -36L-16 -53M8 -30L23 -8M-18 -25L-37 -6','#155572',3)
  +g(r(-21,-19,42,38,6,'pearl',2.8)+heart(0,1,.62)+mirror(rep(3,i=>l(`M-25 ${-12+i*12}h9`,ink,2))),5,19,-16);
save('karung_guni',
  g(magnet,-8,6,28)+nut(-37,-48,.74)+nut(56,-12,.62)+bolt(37,-43,1.05)+bolt(-56,30,.67),
  cable('M-25 2C-25 72 37 50 13 20Q6 9 -10 10','gold',10)+g(horn,-2,-7,-22)
    +l('M56 -41L69 -51M62 -25L77 -31M68 -7L79 -9',honey,4)+sparkle(-24,-42),
  g(sack,-4,2,5)+nut(49,36,.96)+g(leaf(28,1,17,1.3),10,-12)+sparkle(-50,-31));

// Event Photographer.
const lens=d(0,0,46,'navy',4)+d(0,0,38,'steel',2.5)+d(0,0,31,'navy',3)
  +d(0,0,27,'iceR',2)+d(0,0,16,'#30225e',2)+d(-11,-13,8)+d(5,9,3.4,cold)+l('M-26 -35Q-16 -43 -4 -43',milk,3);
const print=r(-39,-50,78,100,4,'ivory')+r(-32,-42,64,66,3,'ice',2.5)
  +d(11,-24,10,'goldR',2)+p('M-31 3L-14 -21L6 5L16 -10L31 7V22H-31Z','teal',2)
  +l('M-20 -13L-14 -20L-9 -13',milk,3)+heart(0,36,.46,'pink');
const camera=r(22,-39,26,18,4,'red')+r(-60,-28,120,77,11,'navy')
  +r(-59,-27,118,20,8,'pink',3)+r(-54,0,27,39,7,'grape',2.5)
  +r(-47,-48,43,24,6,'ivory',3.2)+r(32,-22,20,11,4,'glass',2.5)+g(lens,8,8,0,.85);
save('event_photographer',
  g(camera,1,8,-11)+g(rays(0,'gold'),-36,-21,15,.56)+sparkle(-37,-19,2.6)+sparkle(51,-35),
  wind(-11,10)+g(lens,3,-3,0,1.3)+rep(7,i=>g(p('M0 -39L29 -24L4 -10L-9 -11Z',i%2?'glass':'blue',1.4),3,-3,i*360/7))
    +gem(3,-3,15,'iceR')+sparkle(40,23,1.2)+sparkle(-33,-45,.75),
  g(print,-17,-2,-20)+g(print,12,1,15)+leaf(-22,44,-47,1.15)+rose(-23,43,.98)+sparkle(49,-32));

// Bubble Tea Barista.
const pearls=(x,y,k=1)=>g(rep(2,i=>rep(4,j=>gem(j*16+(i%2)*3-25,12*i,8.3,'navyR'))),x,y,0,k);
const milkTea=p('M-44 -35H44L34 50Q32 62 0 62Q-33 62 -34 50Z','pearl')
  +p('M-41 -31H41C28 -21 41 9 31 20Q25 24 23 -9Q11 -39 8 0Q6 37 -4 1C-9 -39 -17 25 -27 7Z','copper',1.7)
  +pearls(0,32,.93)+l('M-30 -24L-26 23',glow,5)
  +g(r(-7,-38,14,41,2,'red',2.7),20,-34,17)+r(-48,-42,96,15,5,'brown',3)+star(0,7,.87);
const shaker=p('M-27 -23H28L23 52Q0 61 -23 52Z','grape')+p('M-28 -23L-15 -43H15L28 -23Z','ivory')
  +r(-16,-54,32,15,5,'grape',3)+r(-31,-27,62,10,4,'steel',3)+l('M-16 -10L-14 42','#e9d4ff',5.1)
  +pearls(0,28,.65)+bolt(1,5,.77);
const cream=p('M-36 0Q-61 -18 -24 -31Q-12 -35 -9 -47L-18 -61Q19 -66 23 -41Q48 -35 36 -21Q55 -3 38 0Z','ivory')
  +l('M-24 -31Q12 -18 23 -41M-41 -19Q-4 -6 36 -21','#749ac9',2.7);
save('bubble_tea_barista',
  g(flames,0,4,-8,1.08)+g(milkTea,0,3,-14)+sparkle(43,35),
  g(shaker,-12,3,-22)+g(shaker,16,7,29,.94)
    +rep(4,i=>gem(-58+i*33,-35-i*(3-i)*13,i%2?10:8,i%2?'pinkR':'navyR'))+sparkle(53,-21),
  g(bowl,0,8,0,1.09)+g(cream,0,9)+heart(4,26,.68,'tealR')
    +leaf(25,-19,33,1.11)+leaf(28,-16,68,.86)+gem(22,-22,10,'redR')+sparkle(-44,-40));

// Karaoke Host.
const mic=r(-11,17,22,56,9,'navy')+p('M-23 -14H23L13 53L-13 53Z','pink')
  +r(-15,43,30,13,5,'steel',3)+e(0,-32,35,34,'navyR')
  +rep(4,i=>l(`M${-22+i*14} -52l2 34`,'#97bdea',2.4))
  +rep(3,i=>l(`M-26 ${-47+i*12}q26 8 52 0`,'#97bdea',2.5))
  +r(-36,-25,72,10,4,'gold',3)+star(0,19,.78)+l('M-22 -52Q-9 -62 2 -60',milk,3);
const note=p('M-31 -41L42 -58V27C47 59 -9 65 -4 36Q2 17 25 21V-27L-14 -19V40C-15 68 -68 72 -62 46Q-58 29 -31 30Z','glass')
  +l('M-24 -32L35 -46M-51 44Q-42 35 -34 39M7 34Q12 29 20 29',glow,4);
const phones=cable('M-53 14C-67 -87 67 -87 53 14','grape',16)
  +l('M-48 -24Q-22 -64 13 -51',milk,3)+mirror(g(r(-13,-19,24,41,8,'steel',3)
    +r(-1,-32,23,66,11,'grape',3)+r(14,-29,13,58,6,'navy',2.5)+gem(-4,0,9,'pinkR'),-57,18,-17))
  +heart(0,18,1.14,'pinkR');
save('karaoke_host',
  rays(-15,'pink')+g(mic,-3,1,31)+sparkle(42,-49)+sparkle(-39,16,.74),
  wind(1,2,1.06)+g(note,-3,-1,6)+g(note,45,-46,14,.43)+sparkle(4,40),
  phones+star(-38,-44,.79)+sparkle(40,-36));

