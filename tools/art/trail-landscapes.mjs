// Illustrated destinations of the hidden trails.
// Run with node tools/art/trail-landscapes.mjs [place] and Inkscape + ImageMagick 7.
// Work in panorama coordinates and rasterise at double the export size.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

let defs, scene, seed;
const ink = '191d37', light = 'fff8d4';
const rnd = (n=1) => (seed = seed * 16807 % 2147483647) / 2147483647 * n;
const pick = list => list[Math.floor(rnd(list.length))];
const many = (n,fn) => { for (let i=0;i<n;i++) fn(i); };
const colour = c => !c ? 'none' : c.startsWith('@') ? `url(#${c.slice(1)})` : '#' + c;
const style = (f,w,c,a) => `fill="${colour(f)}" stroke="${w?colour(c||ink):'none'}" stroke-width="${w}" opacity="${a}"`;
function p(d,f,w=0,c,a=1) { scene += `<path d="${d}" ${style(f,w,c,a)}/>`; }
function l(d,c,w=2,a=1) { p(d,null,w,c,a); }
function o(x,y,rx,ry,f,w=0,c,a=1) {
  scene += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${style(f,w,c,a)}/>`;
}
function b(x,y,width,height,f,w=0,c,r=0,a=1) {
  scene += `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${r}" ${style(f,w,c,a)}/>`;
}
function g(x,y,s,draw,rotation=0,a=1) {
  scene += `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${s})" opacity="${a}">`;
  draw();
  scene += '</g>';
}
function gradient(id,colours,attrs='x2="0" y2="1"') {
  const cs=colours.split(' ');
  const stops=cs.map((c,i)=>`<stop offset="${i/(cs.length-1)}" stop-color="#${c}"/>`).join('');
  defs += `<linearGradient id="${id}" ${attrs}>${stops}</linearGradient>`;
  return '@'+id;
}
function glow(x,y,r,c,a=1,h=r) {
  if(!defs.includes(`id="a${c}"`)) defs += `<radialGradient id="a${c}"><stop stop-color="#${c}"/><stop offset="1" stop-color="#${c}" stop-opacity="0"/></radialGradient>`;
  o(x,y,r,h,'@a'+c,0,null,a);
}
function sparkle(x,y,s,c=light) {
  g(x,y,s,()=>p('M0 -10 Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10',c));
}
function dust(n,c,firefly=false) {
  many(n,()=>{
    const x=rnd(900),y=rnd(400),r=rnd(1.8)+.35;
    if(firefly) glow(x,y,r*5,c,.75);
    if(r>1.95) sparkle(x,y,.48,c);
    else o(x,y,r,r,c,0,null,.4+rnd(.6));
  });
}
function ripples(y0,c,n=120) {
  many(n,()=>{
    const y=y0+rnd(400-y0);
    o(rnd(900),y,2+rnd(30),.35+rnd(1.2),c,0,null,.13+rnd(.35));
  });
}
function reflection(x,y,w,c,count=46) {
  glow(x, y+40,w,c,.34,130);
  many(count, i=>{
    const k=i/count;
    o(x+(rnd(1)-.5)*w*(k+.5),y+k*(400-y),2+rnd(w*.38),.6+rnd(1.8),c,0,null,.2+rnd(.65));
  });
}
function sky(colours,x,y,r) {
  b(0,0,900,400,gradient('sky',colours));
  glow(x,y,r*5,'fff9bc',.88);
  o(x,y,r,r,'fffcd6');
  many(14,()=>{
    const x0=rnd(900),y0=rnd(y+70);
    g(x0,y0,.25+rnd(.75),()=>{
      p('M-138 0Q-130 -4 -80 -5 Q-62 -25 -37 -21Q-8 -62 25 -28Q50 -36 61 -12L132 -5Q135 1 66 0Z','fff9dc');
      o(38,7,41,1,'ffffff');
    },0,.25+rnd(.55));
  });
  many(6,i=>g(x-64+rnd(144),y+rnd(40),.35+rnd(.6),()=>l('M-9 -3 Q-3 -4 0 2Q1 -4 9 -5','6a5261',2),-14+rnd(38)));
}
function hills(y,c) {
  let d='M-50 420V'+y;
  many(14,i=>{ d+=`q36 -${rnd(46)} 77 ${rnd(28)-14}`; });
  p(d+'V420Z',c);
}
function rock(x,y,s,c=['3c3055','655887','aa91b1','e4cfdf'],angle=0) {
  g(x,y,s,()=>{
    p('M-54 3L-47 -17L-22 -37L11 -44L41 -28L57 0L27 9L-18 11Z',c[0],1.8);
    p('M-52 1L-45 -16L-21 -35L8 -41L-1 -27L-25 -20L-27 -8Z',c[1]);
    p('M-1 -27L8 -41L39 -27L19 -23L13 -5Z',c[1]);
    p('M-44 -16L-21 -36L12 -42L37 -28L12 -34L-17 -30Z',c[2]);
    l('M-42 -19L-20 -36L6 -41',c[3],2);
    p('M23 -21L40 -25L49 -8Z',c[1]);
  },angle);
}
const tropical=['104447','16715a','49a454','b4db64'];
const shade=['101e36','113952','206073','4aac95'];
function frond(x,y,s,pal=tropical,angle=0) {
  g(x,y,s,()=>many(7,i=>g(0,0,.62+rnd(.45),()=>{
    p('M0 0Q-18 -18 1 -53Q17 -25 0 0Z',pal[(i%3)],1.6,ink);
    p('M0 0L1 -52Q16 -24 0 0Z',pal[(i%3)+1]);
    l('M0 0L1 -43',pal[0],1);
  },i*24-72+rnd(12))),angle);
}
function crown(x,y,s,pal=tropical) {
  g(x,y,s,()=>{
    const shapes=[];
    many(10,i=>{
      const a=i*.63;
      shapes.push([Math.cos(a)*28,Math.sin(a)*17,12+rnd(11)]);
    });
    for(const [x,y,r] of shapes) o(x,y,r+2,r+2,pal[0]);
    for(const [x,y,r] of shapes) o(x,y,r,r,pal[1]);
    for(const [x,y,r] of shapes) {
      g(x,y,r/18,()=>{
        p('M-15 6 Q-6 12 -3 6 Q5 9 13 3 Q6 21 -15 6Z',pal[0],0,null,.43);
        p('M-11 -2Q-12 -9 -6 -10Q-4 -5 -11 -2M-5 -1Q0 -4 3 -10Q5 -2 -5 -1',pal[2]);
      });
    }
    many(16,()=>{
      const x=rnd(55)-28,y=-rnd(16)-2;
      o(x,y,7+rnd(9),6+rnd(8),pal[2]);
    });
    many(24,()=>g(rnd(65)-33,-rnd(22)-6,.5+rnd(.7),()=>{
      p('M0 0Q-2 -10 12 -6Q9 1 0 0',pick(pal.slice(2)));
    },rnd(78)-38));
  });
}
function vine(x,y,s,pal=tropical) {
  g(x,y,s,()=>{
    l('M0 0Q18 29 1 67T-2 125',pal[1],3);
    many(10,i=>{
      const y=i*12,x=Math.sin(y*.05)*10;
      g(x,y,.6+rnd(.66),()=>{
        p('M0 0 C5 -8 20 -2 18 19Q-1 18 0 0Z',pick(pal.slice(1)),1.2,pal[0]);
        l('M0 0L13 13',pal[3],1.2);
      },i%2?85:0);
    });
  });
}
function lantern(x,y,s,chain=26) {
  g(x,y,s,()=>{
    l(`M0 -17V-${chain+16}`,'49233b',2.4);
    glow(0,0,68,'ff9438',.65);
    b(-7,-21,14,41,'6b3236',2);
    o(0,0,15,18,'@lamp',2,'802a36');
    l('M-4 -16Q-14 0 -4 16 M4 -16Q14 0 4 16','df4c2a',1.3);
    b(-8,16,16,3,'ffc454',1);
    b(-8,-19,16,3,'ffc454',1);
    l('M0 20V29M-1 25L-2 34M1 25L2 34','d93422',3);
    glow(0,-1,19,'ffef89',.85);
    o(-3,-3,3,6,'fff5b9');
  });
}
function roof(x,y,s,night=false) {
  g(x,y,s,()=>{
    p('M-112 -16Q-99 4 -63 -9L-26 -37L-5 -39L0 -52L6 -39L29 -36L63 -8Q100 5 112 -16L104 8L83 15L-82 15L-104 7Z','482241',2.8);
    p('M-105 -3Q-59 0 -25 -34L27 -34Q56 0 105 -4Q71 7 0 3Q-80 7 -105 -3',night?'@jade':'@tiles');
    many(23,i=>{
      const u=(i-11)/11;
      l(`M${u*25} -33Q${u*48} -7 ${u*86} 3`,night?'12456a':'883236',2.5);
      o(u*86,4,2.7,2.8,'ffb442',1.2,'602337');
    });
    l('M-111 -15Q-104 6 -62 6Q0 10 62 6Q104 6 111 -15','ffc367',3.5);
    l('M-41 -43Q-40 -34 -20 -36H21Q40 -35 41 -43','ffbd5a',4.5);
    b(-2,-48,4,12,'c27636',1);
    o(0,-51,4,6,'ffe173',1.5);
    b(-77,12,154,6,'a43c28',1.6);
    b(-32,12,64,9,'1c6669',2,'eda847');
    many(7,i=>o(-24+i*8,16,1.6,1.6,'ffe289'));
  });
}
function pavilion(x,y,s,night=false) {
  g(x,y,s,()=>{
    b(-91,-7,182,9,'ac6850',2);
    b(-96,-1,192,5,'f7b87a',2);
    if(night) {
      b(-54,-92,108,84,'742035',2);
      many(6,i=>b(-49+i*17,-65,14,52,'@lamp',2,'61213a'));
      many(6,i=>l(`M-51 ${i*8-61}H50`,'9b3b32',2));
    }
    for (const dx of [-71,-43,43,71]) {
      b(dx-5,-95,10,90,'a52c2e',1.8);
      b(dx-5,-83,3,67,'ff8e40');
      b(dx-7,-16,14,10,'fabe66',1.6);
      b(dx-7,-87,14,6,'ffbc52',1.6);
    }
    for (const side of [-1,1]) {
      many(6,i=>b(side*(33+i*9)-1.5,-26,3,20,'bc442c',1.5));
      b(side<0?-82:30,-27,52,4,'ffbb54',1.6);
      lantern(side*83,-57,.58,39);
    }
    if(night) {
      // Jade moon gate and a tiled swallowtail roof.
      roof(0,-96,1,true);
      p('M-92 -92Q-48 -100 0 -170Q45 -100 92 -92Z','143551',3);
      p('M-53 -99L0 -160L54 -99Z','267576',2,'ffb644');
      l('M-98 -91Q-53 -100 0 -172Q54 -100 98 -91','ffca72',5);
      l('M-126 -125Q-110 -99 -83 -111M126 -125Q110 -99 83 -111','f4a743',5);
      o(0,-123,17,17,'163d68',3,'f3ab4e');
      o(0,-123,9,9,'69e5ee',2,ink);
      sparkle(0,-123,1.23);
      o(0,-44,33,33,'4f283e',3,'d78e44');
      o(0,-44,27,27,'@jade',2,'ffc866');
      for(const a of [-49,49,0]) g(0,-38,1,()=>{
        p('M0 10Q-17 -6 0 -23Q17 -6 0 10Z','bcfff0',1.3,'218c97');
      },a);
      glow(0,-44,45,'68ffdd',.55);
    } else {
      b(-46,-132,92,14,'852336',2);
      roof(0,-141,.69);
    }
    b(-38,-6,76,7,'ef9964',1.5);
    b(-45,0,90,6,'eeb883',1.5);
  });
}

function orchard() {
  sky('6fc0de fff1a7 ffc673',371,107,50);
  many(45,()=>{const x=rnd(900),y=145+rnd(68); b(x,y,6+rnd(13),120,'c99682',0,null,0,.42);});
  hills(180,'ae9984'); hills(191,'97a671'); hills(218,'57886a');
  many(19,i=>crown(i*53,241+rnd(16),.84,['4d8464','76a35d','a3c852','fee971']));
  p('M0 298Q216 303 378 233Q560 176 900 270V400H0Z',gradient('ground','f4df5e a8b341 396849'));
  p('M498 219Q399 232 397 249C386 278 531 259 548 291Q561 320 259 400H612C767 316 588 268 505 265Q326 246 512 226Z','ffda79');
  many(24,()=>o(rnd(900),238+rnd(168),rnd(45),1+rnd(4),'ffcc58',0,null,.55));
  o(527,219,137,9,'927843',0,null,.6);
  pavilion(507,217,.99);
  function citrus(x,y,s) {
    g(x,y,s,()=>{
      o(7,-2,73,7,'3a6338',0,null,.7);
      p('M-42 2Q-9 -15 -16 -62L-64 -116L-49 -111L-12 -83L-20 -140L-5 -133L6 -83L59 -125L61 -107L17 -58Q1 -13 40 2L11 -4L1 3L-11 -4Z','793f2a',2.5);
      p('M-24 -7Q-8 -17 -11 -73L-34 -99L-5 -78Q5 -19 -24 -7','de8740');
      l('M1 -15Q-3 -55 8 -69L34 -91M-4 -20L-10 -8','432630',2.2);
      many(7,i=>{
        const cx=(i<4?i*46-69:(i-5)*48),cy=(i<4?-111:-147)+rnd(17);
        crown(cx,cy,1.1,['394322','788329','e0a020','fff05a']);
        many(4,()=>{
          const x=cx-30+rnd(60),y=cy+rnd(27)-13;
          o(x,y,7.2,7.8,'@tiles',1.3,'994119');
          o(x-2,y-2,4,4,'ffdc3c');
          o(x-3,y-3,2,2,'fff8ac');
          g(x,y-7,.9,()=>p('M0 0Q-3 -9 10 -7Q9 1 0 0','629438'),rnd(35));
        });
      });
      frond(19,5,.47);
    });
  }
  for (const [x,y,s] of [[351,239,.31],[660,243,.42],[251,265,.62],[762,289,.78],[125,323,1.16],
    [862,366,1.58],[-25,430,2.5]]) citrus(x,y,s);
  glow(385,124,210,'fff7a8',.6);
  for (const x of [75,161]) p(`M${x} 0h41L${x+229} 342L${x+58} 412Z`,'fff1aa',0,null,.17);
  many(35,()=>{
    const x=pick([rnd(360),679+rnd(220)]),y=306+rnd(100);
    frond(x,y,.25+rnd(.57));
    if (rnd(1)<.42) many(6,i=>o(x+Math.cos(i*1.047)*6,y-26+Math.sin(i*1.047)*6,4,4,'fff8cb'));
    o(x,y-26,4,4,'ffb425');
  });
  many(7,i=>crown(i*73-70,-18-i*3,1.55,['432a33','79531b','ec981a','fff68c']));
  dust(70,'fff79e',true);
}
function hollow() {
  b(0,0,900,400,gradient('bark','141227 592342 8d3937 351b34'));
  many(65,()=>{
    const x=rnd(900),d=(x<460?1:-1)*rnd(150);
    l(`M${x} -10 q${d} 150 0 280 t0 250`,pick(['1a1832','f37140']),rnd(12)+1,.16);
  });
  glow(495,136,254,'ff822e',.65);
  const pane='M413 174C405 101 448 57 490 42Q586 90 560 177Z';
  p(pane,gradient('pane','ffb949 fffdaf fff8ab'),17,'522136');
  p(pane,null,4,'d9752f');
  l('M485 49V173M452 68V175M521 66V175M418 113H554M415 148H557','843b36',6);
  b(387,171,204,16,'b45535',3,ink,4);
  l('M397 172H580','ffd771',4);
  glow(485,124,113,'fff4a5',.74);
  function books(x,y,w,h,count) {
    g(x,y,1,()=>{
      b(-9,-10,w+18,h+18,'572134',5,ink,9);
      b(0,0,w,h,'26172a',4,'a54b2d',4);
      many(count,i=>{
        const row = (i+1)*h/count;
        let j=7;
        while(j<w-17) {
          const bw=6+rnd(8),bh=h/count*(.4+rnd(.38));
          g(j,row-4,1,()=>{
            b(0,-bh,bw,bh,pick(['843441','26847a','dc7241','414568','96629d','c2822d']),1.2,'281b30',1);
            b(1,-bh+4,bw-2,2,'ffc77a',0,null,0,.83);
            b(1,-7,bw-2,1,'f6a553');
            b(2,-bh+1,1.6,bh-2,'ffe3a0',0,null,0,.17);
          },rnd()<.1?-16:0);
          j+=bw+1;
        }
        b(-8,row-5,w+16,10,'944230',2,ink,3);
        l(`M-4 ${row-3}H${w+3}`,'ed9253',1.5);
      });
    });
  }
  books(49,18,197,284,5);
  books(278,79,83,154,4);
  books(627,43,220,125,3);
  p('M-18 -2Q98 120 65 200C45 318 193 260 424 308L-17 400Z','552535',7);
  l('M14 32Q87 106 56 224Q49 287 215 282','aa482d',9);
  p('M-10 335Q477 224 910 324V410H-10Z',gradient('floor','be643a 5d2c2c 271830'),5);
  many(13,i=>l(`M${i*57+76} 288L${i*120-297} 415`,'451f2a',3,.58));
  o(395,359,227,41,'a13039',5,'492132');
  o(395,357,206,33,'953439',4,'e68047');
  o(395,357,177,25,'ad3844',2,'f9ac43');
  // Steps sweep around the trunk to the upper library.
  b(682,165,231,29,'673136',4);
  l('M709 170L436 351M781 181L508 366','32182b',22);
  l('M709 170L436 351M781 181L508 366','8c3d37',10);
  many(17,i=>{
    const x=682-i*18, y=165+i*12;
    b(x,y,115,19,'673133',3,ink,4);
    b(x-5,y,125,7,'bc6136',2,ink,3);
    l(`M${x} ${y+2}h113`,'ffb74e',2);
    if (i%2===0) {
      b(x+105,y-42,6,53,'7c4431',1.6);
      o(x+108,y-42,5,6,'e69448',2);
    }
  });
  l('M493 317L787 122H923','342031',11);
  l('M493 315L787 120H923','ce7f3f',5);
  // Reading table and open folio.
  for (const x of [202,344]) b(x,270,15,80,'743535',3,ink,5);
  o(279,276,109,22,'763130',3);
  o(279,269,109,20,'cb6639',2);
  p('M233 251Q260 242 279 257Q297 243 323 251L341 274Q311 269 279 282Q255 271 217 274Z','fff1b3',4,'6a302c');
  l('M279 258V281M237 258Q255 255 270 261M234 263Q251 261 270 267M288 263L318 257M289 268L323 263','b47042',2);
  for(const [x,y,s] of [[146,159,1.43],[350,99,.85],[601,156,1],[759,96,1.12]]) lantern(x,y,s,174);
  for(const [x,y] of [[206,251],[364,248],[427,158],[546,158]]) {
    b(x,y-12,8,23,'ffb75a',2);
    glow(x+4,y-18,39,'ffb735');
    o(x+4,y-18,3,7,'fffbe9');
  }
  for (const x of [0,810]) g(x,0,1,()=>{
    p('M-40 0H140Q48 72 66 202Q104 372 161 404H-48Z','2d1c32',5);
    many(8,i=>l(`M${86-i*12} 0Q${-31+i*7} 172 ${i*17-16} 401`,'622738',4,.7));
  });
  for(const x of [58,98,269,650,855]) vine(x,-13,.38+rnd(.78));
  p('M464 76L564 161L533 398L70 407Z','ffdc82',0,null,.11);
  glow(439,218,231,'ff9c40',.35);
  for(const x of [81,39,880,738,785]) frond(x,401,1.8,shade);
  dust(106,'fff5a8',true);
}

function mangrove() {
  b(0,0,900,400,gradient('sky','281e61 287995 8ff4d7 2781a3'));
  glow(369,101,162,'72ffd8',.84);
  o(369,101,48,48,'e0fff4');
  many(9,()=>o(348+rnd(47),75+rnd(51),3+rnd(11),3+rnd(8),'b8ecf2',0,null,.46));
  for(const y of [97,128,141]) o(277+rnd(181),y,38+rnd(66),2,'83ece7',0,null,.67);
  hills(161,'418e9c'); hills(187,'267189');
  many(29,i=>{
    const x=i*36;
    b(x,159,4,80,'145570');
    crown(x,175+rnd(25),.5,['155576','196078','257582','268293']);
  });
  b(0,222,900,183,gradient('water','41d2ce 21819b 152f58 211c4a'));
  reflection(369,222,128,'b4fff2',61);
  ripples(222,'81e9da');
  reflection(556,228,101,'ffac47');
  glow(556,171,136,'ffd081',.43);
  many(7,i=>rock(445+i*35,229,.55,['1b2946','1c4657','38716d','62bf9e']));
  pavilion(554,210,.77,true);
  glow(552,189,48,'ffaa47',.53);
  function roots(x,y,s,mirror) {
    g(x,y,`${s*mirror} ${s}`,()=>{
      many(7,i=>{
        const dx=i*45-148;
        o(dx,4,29,3,'65ced4',0,null,.45);
        o(dx,0,26,4,'0c2e4a');
        const d=`M4 -154Q-27 -86 ${dx*.58} -73Q${dx} -57 ${dx} 3`;
        l(d,'101c37',18);
        l(d,'104259',9);
        l(d,'1e6c7b',2);
      });
      p('M-28 -371L-6 -275Q31 -245 89 -289Q52 -252 6 -234L18 -190L81 -218L140 -270L113 -223L29 -179L12 -126Q42 -86 46 -70Q-1 -103 -58 -78Q-24 -115 -31 -190Q-92 -213 -132 -272Q-58 -225 -26 -231L-72 -372Z','142039',3);
      l('M5 -122Q-3 -160 7 -183L76 -213M1 -191L-11 -243L49 -262','23667a',4);
      for(const dx of [-116,-51,9,88,143]) crown(dx,-260-rnd(61),1.8,shade);
      for(const x of [-93,37,77,120]) vine(x,-253,.35+rnd(.65),shade);
    });
  }
  roots(201,254,.67,1); roots(706,245,.68,-1);
  roots(803,317,1.1,-1); roots(66,325,1.17,1);
  function point(t) {
    const w=21+107*t*t;
    return {x:557-260*t-115*Math.sin(5.7*t),y:214+218*t*t,w};
  }
  many(25,i=>{
    const a=point(i/25),d=point((i+1)/25);
    p(`M${a.x-a.w} ${a.y}H${a.x+a.w}L${d.x+d.w} ${d.y}H${d.x-d.w}Z`,pick(['694258','59445c','8e5760']),2,'251d3d');
    l(`M${d.x-d.w*.96} ${d.y-1}h${d.w*1.9}`,'f2a66d',1.4,.76);
    many(4,()=>o(d.x+(rnd(1.6)-.8)*d.w,d.y-2-rnd(4),rnd(d.w*.27),.5,'482944'));
  });
  for(const side of [-1,1]) {
    let last;
    for(const t of [.24,.4,.56,.72,.88,1]) {
      const pt=point(t),x=pt.x+side*pt.w,y=pt.y,s=t*.87+.19;
      if(last) l(`M${last[0]} ${last[1]}Q${(last[0]+x)/2} ${y-20*s} ${x} ${y-41*s}`,'301f39',4*s);
      last=[x,y-41*s];
      g(x,y,s,()=>{
        b(-7,-54,14,75,'764035',3);
        o(0,-54,7,3,'fba14e',1.7);
        for (const v of [-41,-36,-31]) l(`M-8 ${v}h16`,'e5ad6d',3);
      });
      if(t===.4||t===.88) lantern(x,y-70*s,s*.84,2);
    }
  }
  for(const x of [0,90,191,847,725]) crown(x,18,1.68,shade);
  for(const x of [12,106,188,861,755,912]) frond(x,410,2.1,shade);
  dust(92,'ceff89',true);
}
const gems = [
  ['2d2575','495dda','5ac9fa','ddffff'],['522075','bd3ad6','ee91fa','ffddfc'],
  ['12406c','1ba2bb','49f8df','e5fff0'],['9e3961','fc6256','ffb43c','fff8b6'],
  ['621c67','e03c85','ff6eaa','fff6c8'],['135265','24b787','cffa78','ffffc9'],
];
function crystal(x,y,h,angle,pal) {
  g(x,y,h/100,()=>{
    p('M-14 0L-15 -72L-2 -100L15 -81L17 0Z',pal[0],1.4);
    p('M-14 -72L-1 -98L-4 -64L-13 -29Z',pal[3]);
    p('M-4 -64L-1 -98L14 -80L9 -69Z',pal[2]);
    p('M-4 -64L9 -69L7 -9L-4 0Z',pal[1]);
    p('M9 -69L14 -79L16 -6L7 -9Z',pal[0]);
    p('M-14 -72L-4 -64L-4 -7L-12 -17Z',pal[2]);
    p('M-13 -30L11 -57L-13 -43Z M-3 -58L11 -47L-3 -23Z',pal[3],0,null,.4);
    l('M-14 -26V-72L-2 -99L15 -81M-13 -72L-4 -64L9 -69L15 -81',pal[3],1.2);
    l('M-5 -58L-5 -20',pal[3],.9);
  },angle);
}
function prism() {
  b(0,0,900,400,gradient('interior','201446 634bc5 8ad4ff 2b2974'));
  glow(442,151,211,'74edff');
  many(49,()=>{
    const x=rnd(900),h=58+rnd(160)+Math.abs(x-439)*.23;
    p(`M${x} -4l${-20-rnd(24)} ${h*.34}l${rnd(67)} ${h*.65}L${x+34} -2Z`,pick(['663f9c','473997','302370']),0,null,.48);
  });
  many(68,i=>crystal(i*14,265,20+rnd(100),rnd(44)-22,gems[i%3]));
  glow(443,185,240,'a8faff');
  for(const x of [276,321,332,339,566,573,592,621]) {
    b(x,105,3+rnd(5),161,'aaffff',0,null,0,.42);
    o(x,265,41,5,'d9ffff',0,null,.92);
  }
  b(0,260,900,140,gradient('pool','b0fff6 4bdfd6 2191ba 2c3887'));
  many(37,i=>{
    const x=i*25;
    g(x,260,'1 -0.74',()=>crystal(0,0,28+rnd(70),rnd(31)-17,pick(gems)),0,.28);
  });
  ripples(260,'c4f7ff');
  reflection(442,260,142,'c0fff3',44);
  for(const dx of [0,900]) g(dx,0,dx?' -1 1':'1',()=>{
    p('M-15 -10H416L278 53L207 147L244 207L311 267L248 288L37 314L-11 380Z','25184f');
    for (const [x,y,s] of [[142,294,2.6],[56,176,2.8],[179,132,1.65],[124,227,1.4],[259,48,1.76],[133,91,2]]) rock(x,y,s,undefined,27);
    many(22,()=>crystal(210,267,rnd(167)+42,-10+rnd(70),pick(gems)));
    crystal(173,247,225,24,dx?gems[4]:gems[2]);
    many(8,()=>rock(40+rnd(238),284+rnd(14),.53+rnd(.35)));
    many(10,i=>crystal(20+i*31,-5,44+rnd(83),135+rnd(58),pick(gems.slice(0,3))));
    many(16,i=>crystal(78+rnd(58),382,137+rnd(140),rnd(90)-30,pick(gems)));
    rock(51,410,2.8); rock(167,394,1.5);
    glow(160,246,110,dx?'ff42ba':'3beeff',.55);
  });
  many(20,()=>crystal(450+rnd(15)-8,256,19+rnd(28),rnd(130)-65,pick(gems)));
  o(450,260,67,4,'c5ffff');
  g(450,174,.97,()=>{
    glow(0,0,85,'ffffff');
    const pal=['ff6ebc','ffc773','e6ff55','54f6f2','8c80ff','fd76ff'];
    many(6,i=>p(`M0 -58L${(i-3)*9} -6L${(i-2)*9} -6Z`,pal[i],.75,light));
    many(6,i=>p(`M0 62L${(i-3)*9} -6L${(i-2)*9} -6Z`,pal[5-i],.75,light));
    sparkle(-12,-9,2.1);
  });
  dust(111,'e7ffff',true);
}

function platform() {
  // The bay and the ceiling fan out from the far end of the line.
  b(0,0,900,400,gradient('cave','152037 366077 8db999 2b4255'));
  p('M0 0H900V172L475 214L0 122Z','233247');
  p('M900 25L475 182V220L900 283Z','185064');
  many(12,i=>{
    const x=i*83;
    p(`M${x} 0L461 201L${x+23} 0Z`,'101931');
  });
  for(const [x,y,s] of [[493,178,.15],[531,160,.23],[591,139,.39],[676,104,.66],[807,59,1.05]]) {
    g(x,y,s,()=>{
      b(0,-55,44,252,'294353',4);
      b(26,-54,17,248,'396672');
      b(1,-44,42,17,'47767a',3);
      b(1,148,42,50,'203449',4);
      b(6,12,7,131,'689889',0,null,0,.48);
    });
  }
  for(const [x,y,s] of [[410,88,.47],[449,146,.23],[306,10,.7]]) {
    g(x,y,s,()=>{
      p('M0 0H164L95 40H15Z','a3c7a7',7);
      p('M0 0H164L95 40H15Z','eeffc4',3,'faffde');
      glow(70,15,169,'c6ff8c',.66);
    });
  }
  p('M-10 289L475 211L910 259V414H-10Z','182134');
  for(const x of [7,227]) {
    l(`M${x} 408L475 211`,'101932',18);
    l(`M${x} 408L475 211`,'6a7e78',5.5);
  }
  p('M204 412L475 211L905 261V412Z',gradient('paving','7fb4a7 556c7d 2d435a'),2);
  many(10,i=>l(`M475 211L${214+i*148} 410`,'283552',1.6,.62));
  for (const y of [216,223,235,257,285,332,394]) l(`M${475-(y-211)*1.29} ${y}H920`,'152438',1.6,.62);
  p('M197 417L475 211L253 414Z','fbbb57');
  l('M236 413L475 211','895955',3);
  many(35,i=>{
    const k=(i/35)**2;
    o(476-226*k,211+193*k,k*4,k*2,'ffde74');
  });
  glow(473,199,154,'b7feb7',.86);
  g(0,1,1,()=>{
    // Side windows shrink towards the tunnel.
    p('M242 69L457 202V221L233 346Z','315d65',3);
    p('M244 89L453 203L453 213L250 273Z','d4b183');
    p('M258 257L449 213V216L245 307Z','96283a');
    p('M263 257L449 213L257 277Z','c8343a');
    for(const a of [1,.73,.52,.35,.24,.16]) {
      const x=476-201*a,n=476-161*a;
      p(`M${x} ${211-97*a}L${n} ${211-77*a}V${211+23*a}L${x} ${211+31*a}Z`,'163946',1.9);
      p(`M${x+2} ${211-91*a}L${n-2} ${211-70*a}L${x+4} ${211+14*a}Z`,'639398');
      l(`M${x-5} ${211-128*a}V${211+105*a}`,'352533',1.8);
    }
    b(55,274,201,79,'182139',5,ink,27);
    b(27,65,249,268,gradient('train','f2ebbc d8a978 924840'),5,'16192e',49);
    b(38,82,226,150,'123643',5,'552d39',29);
    b(51,97,205,125,gradient('glass','122539 275c67 578a75'),3,'739a8a',16);
    p('M65 103H133L79 220H56Z M175 101H225L188 220H146Z','aae0b3',0,null,.18);
    b(145,98,8,125,'243848',2);
    b(111,74,87,20,'182138',2,ink,7);
    b(122,79,67,8,'d99039',1,'f8cb5e',3);
    l('M64 211L122 185L128 197M166 211L229 185L235 197','172237',4);
    l('M65 212L132 180M168 210L240 179','182134',2);
    p('M29 226Q71 249 151 245Q234 248 274 225V289Q162 326 29 289Z','b4363d',2,'752942');
    l('M36 280Q153 316 269 280','e87649',3);
    for (const x of [66,235]) {
      o(x,261,18,17,'182236',3,'88413a');
      o(x,262,12,11,'e4ba6d',1.5);
      o(x-2,261,8,7,'fffbd9');
      glow(x,260,72,'ffc456',.69);
      p(`M${x} 252l120 148H${x+3}L${x-14} 270Z`,'fff3a0',0,null,.105);
    }
    b(104,307,94,21,'223044',3,ink,4);
    many(7,i=>b(113+i*12,312,7,11,'121a2e'));
    l('M40 112Q45 76 79 74H99M212 74Q246 74 260 94','fff2be',3);
  });
  // Clock and antique iron brackets.
  l('M664 -13V68M711 -13V68','141b32',7);
  o(687,116,65,65,'272237',4);
  o(687,116,60,60,'b88249',3,'ffd376');
  o(687,116,53,53,'ffe9a4',3);
  many(60,i=>g(687,116,1,()=>l(`M0 -49V-${i%5?45:39}`,'31213a',i%5?1:3.65),6*i));
  l('M662 101L687 116L708 85','342236',6);
  o(687,116,5,5,'c33b29',2);
  glow(687,115,81,'ffdc83',.21);
  // Platform bench
  g(736,265,1,()=>{
    for (const x of [8,125]) b(x,-4,8,37,'182238',2);
    for (const y of [-48,-35,-22]) b(2,y,144,10,'995434',2,ink,2);
    p('M1 -11H145L152 2H-19Z','d78448',3);
    b(-18,1,169,8,'6f3336',2);
  });
  for (const x of [9,60,76,150,197,256,326,549,573,782,811,857,895]) vine(x,-16,.46+rnd(.83));
  for(const x of [5,120,228,815,904]) crown(x,2,1.55,shade);
  for(const x of [557,665,827,868,883]) {
    const y=x>760?322:270;
    g(x,y,1,()=>{
      o(0,0,45,4,'172039',0,null,.38);
      l('M-67 7L-34 1L-28 -3L-10 1L11 -2L28 3H46L56 7M-37 1L-53 -8H-65L-75 -15','172039',2);
    });
    frond(x,y,.78,tropical);
  }
  for (const x of [16,73,143,712,840,900]) frond(x,404,1.4+rnd(.71),shade);
  p('M498 0L538 0L698 401H414Z','ceffcc',0,null,.085);
  dust(81,'e2ffc4',true);
}
function tide() {
  sky('ed8193 ffdf9a f1e494',565,145,56);
  hills(211,'dc8e81'); hills(222,'927789');
  b(0,238,900,162,gradient('sea','99f5dc 2f9caa 18678b 15346c'));
  ripples(238,'9efff3');
  reflection(571,239,131,'fff5ae');
  const cliff=['46315b','76496b','bf7179','f7b790'];
  // A sea stack at the mouth of the cave.
  p('M308 243L334 173L340 123L370 102L403 105L424 140L498 164L504 209L544 243H475L459 188L418 169L392 189L378 243Z','945373',2,'774865');
  p('M333 182L342 124L370 102L404 105L424 140L498 164L484 177L404 155L383 124Z','b96275');
  p('M341 126L372 102L404 105L426 138L497 162L452 156L392 125Z','eb9b7c');
  p('M501 170L511 216L546 242L525 242L491 205Z','ed9378');
  for(const [x,y] of [[379,105],[424,136],[336,176],[484,166]]) crown(x,y,.4,['6d4852','986140','c68e3f','ffe69b']);
  for (const x of [340,363,514,534,625,655]) rock(x,244,.41,cliff);
  o(327,248,93,3,'d4ffdf');
  o(510,248,49,3,'fef6c4');
  glow(560,139,177,'ffce7e',.65);
  p('M0 0H900V315L774 257L728 176L745 121L691 73L519 41L363 57L231 167L188 264L0 340Z','211d46');
  for (const [x,y,s,a] of [[88,376,2.77,16],[51,239,2.98,5],[166,123,2.42,-14],[283,72,1.94,-22],
    [615,18,1.74,5],[698,64,1.81,21],[876,104,2.96,15],[869,213,2.47,26],[870,327,2.51,-13],
    [792,202,1.21,65],[95,317,1.36,14],[175,255,1.22,93],[167,138,2,22]]) rock(x,y,s,undefined,a);
  for(const x of [37,167,214,263,707,769,816]) vine(x,-4,.6+rnd(1.06),shade);
  p('M180 400Q336 314 534 329Q650 307 692 310Q735 302 831 293L931 420Z',gradient('sand','fac583 e49a7b 9a5572'),3,'95f3ec');
  many(55,()=>{
    const x=369+rnd(473);
    o(x,349+rnd(54),rnd(10),rnd(2.5),'7f4361',0,null,.55);
  });
  g(515,323,1,()=>{
    o(0,3,173,17,'592f4d',0,null,.76);
    g(0,0,1,()=>{
      p('M-186 -99Q-74 -17 186 -108L142 -19Q-38 14 -149 -24Z','833641',5);
      p('M-181 -96Q-65 -43 182 -106Q77 -54 -11 -54Q-126 -53 -181 -96Z','361e3c',3);
      l('M-165 -79Q-52 -1 164 -81','e2a14e',7);
      l('M-152 -50Q-11 6 158 -53','ab6845',4);
      p('M-132 -60L-117 -53L-110 -25L-121 -25ZM-88 -44L-71 -42L-68 -11L-78 -12Z','573044');
      p('M33 -54L56 -59L70 -27L85 -61L109 -72L82 -14L41 -9Z','281c36');
      l('M24 -54L46 -9M97 -62L78 -16','cf6d46',3);
      l('M-181 -97Q-47 -29 185 -106','ffbd63',5);
      p('M-48 -58L-75 -156L-70 -170L-56 -138L-49 -151L-35 -59Z','854133',3);
      p('M-49 -133Q39 -108 63 -132L50 -117L56 -109Q0 -97 -43 -117Z','c2473b',2);
      l('M-164 -88L-58 -126Q109 -51 182 -103','6e4033',2);
      many(5,i=>l(`M-56 ${-96+i*4}l17 -4`,'fab771',3));
      o(144,-65,12,9,'fff4c5',2);
      o(147,-65,6,7,'251c3c');
      l('M169 -101Q173 -14 211 4','e3aa60',4);
    },9);
  });
  function coral(x,y,s,pal) {
    const paths=['M0 0Q6 -58 -6 -86M1 -39Q-35 -36 -34 -66M4 -19Q46 -18 40 -59M-2 -59Q18 -56 22 -76M27 -31Q19 -37 22 -45M-19 -41Q-21 -51 -15 -62'];
    g(x,y,s,()=>{
      for(const d of paths) {
        l(d,'592143',13);l(d,pal[0],10);l(d,pal[1],5);
      }
    });
  }
  for (const x of [62,174,242,754,868]) coral(x,383,.7+rnd(.88),pick([['ae2961','ff775b'],['be4350','ffa43e'],['64328c','de61b5']]));
  for(const x of [24,105,214,782,873]) rock(x,404,1.57);
  for(const x of [44,290,838,908]) frond(x,410,1.43,shade);
  for (const x of [383,635,702]) g(x,350+rnd(34),.7+rnd(.62),()=>{
    p('M0 -15L5 -4L19 -3L8 4L12 17L0 9L-15 15L-10 3L-18 -9L-6 -6Z','ff7946',2,'98414d');
    o(0,2,3,3,'ffe688');
  },rnd(60));
  dust(43,'ffeaa0');
}

for (const draw of [orchard,hollow,mangrove,prism,platform,tide]) {
  if (process.argv[2] && process.argv[2]!==draw.name) continue;
  scene=defs='';
  seed=draw.name.charCodeAt(0)*3571+draw.name.charCodeAt(1);
  gradient('lamp','f14f21 fff19a ff681c');
  gradient('tiles','ffb749 fd6927 b2291d');
  gradient('jade','2573a2 33cbc2 174858');
  draw();
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="400" viewBox="0 0 900 400"><defs>${defs}</defs><g stroke-linecap="round" stroke-linejoin="round">${scene}</g></svg>`;
  const png=execFileSync('inkscape',['--pipe','--export-filename=-','--export-type=png','--export-width=1800'],{input:svg,maxBuffer:16<<20});
  const img=execFileSync('magick',['png:-','-resize','900x400','-quality','94','-define','webp:method=6','webp:-'],{input:png});
  writeFileSync(new URL(`../../assets/trails/place-${draw.name}.webp`,import.meta.url),img);
}
