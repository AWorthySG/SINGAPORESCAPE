// node tools/art/port-resources.mjs
// Centre the material on the bag sticker and keep the gathering scene
// grounded. No skyline glints on the trees, ground foliage or stumps.
import { ink, gold, light, ice, path, line, oval, bead, at, glint, leaf, render, renderWorld } from './equipment-stickers.mjs';

function ground() {
  path('M16 148 Q28 130 58 132 Q96 108 151 128 Q175 127 186 147 Q203 163 165 175 Q117 195 61 182 Q12 177 16 148Z','leather',5);
  for(const [x,y,k] of [[36,143,16],[164,149,19],[48,166,11],[131,175,9],[70,179,5]]) {
    oval(x,y,k,k*.64,'emeraldR',2);
    leaf(x,y-3,x<80?-44:43,.5);
    leaf(x,y-3,x<80?15:-12,.43);
  }
  for(const [x,y] of [[28,159],[120,181],[171,163],[157,171],[76,183]])
    oval(x,y,7,5,'steelR',1.8);
}

// Dense resak crowns and the lighter, taller kempas canopy.
function crown(x,y,k,cool) {
  at(x,y,0,k,()=>{
    path('M-49 13Q-62 -7 -44 -15Q-40 -37 -22 -32Q-9 -52 12 -34Q40 -41 42 -15Q61 -4 51 13Q56 31 28 32Q8 51 -13 37Q-43 45 -49 13Z',
      cool?'tealR':'emeraldR',5);
    for(const [a,b,s] of [[-38,-4,.9],[-9,-18,1.2],[18,-13,1],[34,3,.9],[6,9,1],[-21,4,.9]]) {
      at(a,b,-10,s,()=>{
        path('M-14 9Q-22 -3 -12 -10Q-6 -19 5 -13Q20 -11 15 4L9 2Q5 15 -5 12Q-7 5 -14 9Z',
          cool?'#519f60':'#9cc845',0);
        path('M-14 1Q-12 -10 -5 -10L-7 -2Q2 -14 11 -6Q3 -6 1 1Q-3 -4 -14 1Z',cool?'#b9df79':'#ffed78',0);
      });
    }
    for (const [a,b] of [[-25,14],[25,12],[39,-11]]) {
      leaf(a,b,34,.32);
      leaf(a,b,-24,.31);
      if(!cool) bead(a-5,b+1,4,'flameR',1.5);
    }
  });
}
function bole(red,stump) {
  const bark = red?'#9a4344':'#926336';
  path('M83 95Q91 151 46 165L62 170L73 167L64 181Q76 182 94 169L96 187Q108 186 116 170L145 179L138 167L161 169Q120 148 117 92Z',bark,5);
  line('M92 102Q97 147 67 163M105 123Q106 160 79 173M111 122Q101 161 105 174M114 136Q119 160 137 169',red?'#ff935b':'#eeb15f',5);
  line('M85 158L78 164M98 152L92 165M118 147L123 167M111 161L110 171','#532b3c',3);
  if(stump) {
    oval(100,97,23,13,bark,4);
    oval(100,96,18,10,'brass',2);
    oval(100,96,11,6,'none',1.8,'#8e4930');
    line('M110 87L104 95L100 93','#904533',2);
    leaf(116,124,43,.7);
    leaf(118,120,80,.52);
    if(red) {
      oval(76,136,6,11,'steel',2);
      path('M59 132Q75 104 90 131Q77 138 59 132Z','scarlet',3);
      oval(70,126,3,2,light);
    } else bead(86,128,6,'goldR');
  }
}
function tree(red) {
  ground();
  bole(red,false);
  const fork = red?'M82 126Q89 99 45 65L60 58L93 88L95 29L110 28L112 79L149 50L161 58Q114 97 118 128'
    :'M82 123Q83 91 33 81L45 62L87 78L82 43L111 45L115 93L163 68L170 81Q125 101 118 122';
  path(fork,red?'#9a4344':'#926336',5);
  line('M94 127L94 104L71 80M107 118Q111 100 131 86',red?'#ef7b5f':'#efb65f',4);
  const clumps = red?[[56,57,.68],[150,60,.7],[103,25,.94],[44,86,.68],[149,93,.62],[95,71,.61]]
    :[[47,74,.84],[151,77,.83],[127,46,.86],[74,39,.93],[99,74,.66]];
  for(const args of clumps) crown(...args,red);
  if(!red) {
    bead(96,134,7,'goldR');
    bead(89,145,4,'goldR');
  }
}
function log(x,y,a,red) {
  at(x,y,a,1,()=>{
    path('M-55 -20L54 -20Q81 -2 55 23L-54 23Z',red?'scarlet':'bronze',4);
    line('M-49 -10Q-26 -17 24 -12M-48 6Q-9 11 18 3M31 3L50 4M-40 16L33 15','#54293b',3);
    line('M-29 -16L14 -16M-42 -1L30 -4',red?'#ffac6e':'#ffd685',3);
    oval(-53,1,17,22,'brass',4);
    oval(-53,1,11,16,'none',2.6,'#994432');
    oval(-53,0,6,9,'none',2,'#994432');
    line('M-64 -14L-54 -5','#773337',3);
  });
}
for(const red of [true,false]) {
  const id = red?'riau_kempas':'danga_resak';
  renderWorld('tree-'+id,()=>tree(red));
  renderWorld('stump-'+id,()=>{ground();at(-2,-85,0,1.15,()=>bole(red,true));});
  render(red?'kempas_logs':'resak_logs',()=>{
    leaf(119,77,32,1.2);
    leaf(137,79,66,.74);
    log(86,93,-28,red);
    log(121,127,-28,red);
    log(104,89,-28,red);
    if(red) {
      line('M93 71Q127 73 149 128M100 68Q135 70 156 125',ink,9);
      line('M93 71Q127 73 149 128M100 68Q135 70 156 125',gold,4);
    } else {
      bead(88,119,12,'goldR');
      bead(102,130,7,'goldR');
    }
  });
}

function cassiterite(x,y,a,k) {
  at(x,y,a,k,()=>{
    path('M-21 0L-27 -66L-12 -92L12 -97L29 -71L21 0Z','bronze',5);
    path('M-26 -66L-6 -58L12 -96L27 -71L15 -53L-6 -57L0 -1L-18 -1Z','iron',2.5);
    path('M15 -53L27 -71L20 -3L9 -2Z','#513348',0);
    line('M-19 -69L-11 -85L6 -90M1 -52L6 -17',gold,4);
    line('M-21 -51L-18 -22',light,3);
  });
}
function malachite(x,y,a,k) {
  at(x,y,a,k,()=>{
    path('M-35 0Q-52 -14 -38 -37L-14 -74Q24 -87 40 -45L44 -16L28 0Z','tealR',5);
    path('M-34 -5Q-47 -32 -19 -44Q-13 -54 4 -58Q20 -60 29 -42Q45 -27 30 -5Z','mint',3);
    for(let i=0;i<3;i++) at(-5,-4,0,1-i*.25,()=>{
      line('M-25 -2Q-38 -21 -15 -34Q15 -59 30 -18L30 -5','#11545b',6);
      line('M-22 -14Q-22 -28 4 -36',ice,2.6);
    });
    line('M-24 -52Q-11 -76 13 -68',ice,4);
  });
}
function outcrop(green) {
  ground();
  path('M24 142L15 103L28 81L52 76L78 39L109 37L133 65L171 79L186 123L173 151L94 169L52 158Z','iron',6);
  path('M16 103L31 80L52 76L67 96L35 114ZM136 101L160 75L180 98L184 120L156 127Z','steel',3);
  line('M34 118L41 143M155 132L151 148M92 149L77 160','#2d2347',5);
  if(green) {
    malachite(85,106,-5,1.24);
    malachite(130,143,25,.89);
    malachite(65,154,-22,.72);
    bead(105,145,13,'mintR',3);
  } else {
    cassiterite(81,119,-23,.9);
    cassiterite(100,112,8,1.1);
    cassiterite(117,147,33,.85);
    cassiterite(73,155,-7,.58);
  }
  glint(65,61,1.4);
  glint(138,114);
}
renderWorld('rock-jonker_seam',()=>outcrop(false));
renderWorld('rock-barelang_seam',()=>outcrop(true));
render('jonker_cassiterite',()=>{
  cassiterite(96,138,-36,1);
  cassiterite(95,159,8,1.4);
  cassiterite(122,169,42,.81);
  path('M46 149L73 125L95 143L115 133L155 153L133 178L72 174Z','iron',5);
});
render('barelang_malachite',()=>{
  malachite(89,141,-12,1.58);
  malachite(126,161,27,.91);
  bead(78,158,17,'tealR',3);
});

function bloom(x,y,a,k) {
  at(x,y,a,k,()=>{
    path('M-4 22C-26 23 -47 -7 -32 -24Q-23 -38 -9 -33Q5 -48 21 -32C46 -27 35 13 10 19Z','#4047cd',4);
    line('M-27 -10Q-30 -27 -14 -24M-6 -25Q10 -36 19 -20M26 -14Q26 -1 17 4','#919dff',5);
    path('M0 20Q-24 0 -16 -11L-3 -1L2 -15L10 -4L20 -10Q21 6 0 20Z','steel',1.8);
    path('M-7 8Q-13 -13 0 -8Q13 -12 9 10L1 22Z','gold',2.4);
    path('M-22 12Q-8 -1 0 15Q17 -1 23 12Q13 29 0 22Q-14 26 -22 12Z','purple',3);
  });
}
renderWorld('obj-penang_telang',()=>{
  ground();
  for(const x of [60,135]) {
    path(`M${x} 157l9 -133 10 1 -3 132Z`,'bronze',3);
  }
  line('M48 48L164 45M49 96L155 94',ink,11);
  line('M48 48L164 45M49 96L155 94',gold,5);
  line('M78 164Q7 123 72 80Q111 42 155 51Q185 84 121 133L100 163','#174534',8);
  for (const [x,y,a] of [[53,129,-42],[67,91,-48],[75,60,-13],[115,52,23],[153,86,36],[140,134,51],[104,154,-41],[89,167,-72],[103,167,68]])
    leaf(x,y,a,.92);
  for(const args of [[76,60,-8,.79],[137,74,21,.8],[55,119,-19,.74],[108,118,8,1],[148,148,40,.65]]) bloom(...args);
});
render('telang_petals',()=>{
  leaf(88,130,-49,1.45);
  leaf(115,98,37,1.53);
  bloom(82,68,-24,1.37);
  bloom(139,108,35,1.09);
  bloom(84,136,-10,1.37);
});
function blade(x,y,a,k) {
  at(x,y,a,k,()=>{
    path('M-6 8Q-27 -73 22 -134Q-1 -80 13 -4Z','emerald',3);
    path('M-2 2Q-14 -64 14 -117Q-7 -52 3 0Z','#e4e865',0);
    line('M-10 -90L-6 -81M-13 -69L-8 -62M3 -52L11 -63','#23583d',2);
  });
}
renderWorld('obj-bintan_pandan',()=>{
  ground();
  for(const a of [-82,-61,-41,-19,-2,15,39,64]) blade(101,157,a,1-Math.abs(a)/225);
  for(const a of [-81,-58,-36,-5,26,51,69]) blade(98,169,a,.67-Math.abs(a)/385);
  for(const [x,y] of [[57,109],[135,92]]) {
    oval(x,y,19,22,'flameR',4);
    for(const dx of [-10,0,10]) for(const dy of [-11,0,11]) bead(x+dx,y+dy,6,'flameR',1);
    leaf(x,y-20,-25,.48);
    leaf(x,y-19,30,.5);
  }
});
render('pandan_strips',()=>{
  for(const a of [4,14,24,34]) blade(59,165,a,1.16);
  path('M46 135Q70 139 96 160L108 131Q85 114 51 108Z','brass',4);
  line('M51 123Q80 124 102 144','#874335',3);
  bead(78,130,10,'goldR');
});

function plume(x,y,a,k,blue) {
  at(x,y,a,k,()=>{
    path('M0 -13C-41 -29 -34 -97 -14 -126Q10 -154 24 -122Q36 -96 22 -79L32 -85L27 -65L13 -53L24 -56Q24 -28 0 -13Z',
      blue?'teal':'bronze',4);
    if(blue) {
      path('M-23 -102Q-8 -133 13 -126Q-6 -80 8 -35Q-21 -48 -23 -102Z','steel',0);
      for(const b of [-76,-57,-38]) line(`M-19 ${b-9}L-2 ${b+1}L18 ${b-18}`,'#1b417e',5);
    } else {
      for(const b of [-110,-80,-50]) {
        oval(-7,b,12,15,'brass',2);
        bead(-6,b-3,7,'blueR');
        oval(14,b+6,5,7,light,1);
      }
    }
    line('M-7 8Q5 -43 1 -101',ink,7);
    line('M-7 8Q5 -43 1 -101',light,3);
  });
}
for(const blue of [false,true]) {
  render(blue?'siak_plume':'argus_plume',()=>{
    plume(87,159,-18,.85,blue);
    plume(92,166,25,1.18,blue);
    line('M67 133L107 147',ink,13);
    line('M67 133L107 147',gold,7);
  });
  renderWorld(blue?'obj-siak_roost':'obj-perak_argus',()=>{
    ground();
    if(blue) {
      path('M46 156L54 42L93 41L91 83L166 57L177 70L93 121L101 162Z','bronze',5);
      oval(74,40,21,10,'brass',4);
      line('M61 58L59 124M76 123L76 151M88 105L165 68',gold,3);
      leaf(145,72,20,.91);
      leaf(148,68,64,.62);
      plume(77,154,45,.83,true);
      plume(114,154,69,.55,true);
    } else {
      for(const a of [-63,-40,-21,0,23,46,62]) plume(99,153,a,.93-Math.abs(a)/180,false);
    }
    for (const x of [50,108,156]) {
      leaf(x,162,-47,.71);
      leaf(x,166,11,.72);
      leaf(x,166,50,.61);
    }
    for (const x of [73,127]) {
      oval(x,163,10,6,'bronzeR',2);
      for(const dx of [-9,0,9]) oval(x+dx,150+Math.abs(dx)/2,3,6,'bronzeR',1);
    }
  });
}
