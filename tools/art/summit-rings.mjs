// Raised enamel seals on a hollow, bevelled shank. Coordinates inside
// each bezel are local to the face of the ring.
import { ink, gold, light, ice, path, line, oval, bead, at, glint, leaf, drawTrophies } from './summit-art.mjs';

function mirror(draw) {
  draw();
  at(0, 0, 0, -1, draw, 1);
}
function band(metal, enamel, tilt, face) {
  at(100, 111, tilt, 1, () => {
    // Recessed inner wall, outer lip and polished shoulders.
    const arc = 'M-34 -49C-114 -22 -66 85 0 73C67 73 99 -23 34 -49';
    line(arc, ink, 42);
    line(arc, metal, 33);
    line('M-57 14Q-35 67 0 59Q45 55 59 8', '#381934', 5);
    line('M-61 17Q-39 74 0 67Q47 64 61 13', light, 4);
    line('M-56 37Q-30 88 11 78Q32 77 52 47', '#592541', 3);
    mirror(() => {
      path('M-25 -65L-76 -34L-82 -9L-69 24L-43 3L-38 -25L-13 -39Z',metal,4);
      path('M-36 -48L-66 -29L-74 -9L-67 12L-53 -3L-49 -23Z',enamel,3);
      line('M-73 -29L-78 -10M-53 5L-65 16', light, 3);
      bead(-62,-11,6,metal+'R');
      for (let i=0;i<3;i++) bead(-59+i*6,26+i*10,3.6,enamel+'R',1.6);
    });
    at(0,-48,0,1,face);
  });
}

function shard(x,y,angle,k,c) {
  at(x,y,angle,k,()=>{
    path('M0 -32L21 -10L16 11L0 30L-16 11L-21 -10Z', c,3);
    path('M0 -29V-10L-8 3L-19 -10Z',light,0);
    path('M-14 10L-7 4L0 9L14 9L0 27Z','#472951',0);
    line('M1 -11L18 -10L8 2',ice,2);
  });
}
function rays(count,draw) {
  for(let i=0;i<count;i++) at(0,0,360*i/count,1,()=>draw(i));
}
function granite_tusker() {
  band('steel','teal',-20,()=>{
    path('M-50 5L-42 -30L-15 -48L24 -43L48 -18L47 12L23 40L-26 36Z','iron',5);
    mirror(()=>{
      path('M-8 18Q-58 13 -58 -34Q-81 23 -20 43L-7 33Z','steel',4);
      line('M-58 -10Q-56 14 -32 21',light,3);
      path('M-31 14L-12 22L-19 40L-40 32Z','gold',3);
      line('M-35 -12L-24 -31L-14 -15L-21 2','#6bf4ff',4);
    });
    shard(0,-5,0,1.12,'mint');
    glint(13,-16);
  });
}
function monsoon_herald() {
  band('gold','blue',17,()=>{
    mirror(()=>{
      path('M0 3Q-37 -7 -74 -45Q-72 -23 -59 -12L-71 -14Q-61 7 -47 9L-54 13Q-37 30 -7 26Z','blue',4);
      line('M-61 -29L-24 3M-54 -5L-25 12M-42 13L-23 19',ice,3);
      path('M-4 -11Q-37 -26 -43 -44Q-20 -45 0 -31Z','gold',3);
    });
    path('M0 -55C-7 -30 -39 -12 -34 12A35 35 0 0 0 34 12C40 -10 7 -30 0 -55Z','steel',5);
    path('M0 -39C-7 -20 -31 -5 -25 15C-16 43 27 39 26 8Q25 -8 0 -39Z','tealR',3);
    line('M-17 13Q-21 6 -9 -9',light,6);
    glint(13,22);
  });
}
function harvest_moon() {
  band('brass','scarlet',-14,()=>{
    oval(0,0,53,46,'goldR',5);
    oval(0,0,44,38,'scarletR',3);
    path('M-25 -27C-52 1 -6 45 29 17C-1 64 -76 11 -25 -27Z','gold',3);
    mirror(()=>at(-15,-21,-18,.92,()=>{
      oval(0,-6,11,30,'steel',3.5);
      oval(0,-8,4,19,'pink',1.6);
    }));
    oval(0,6,28,22,'steelR',3.8);
    mirror(()=>{bead(-12,4,4,'ironR',2); oval(-18,11,5,3,'#ff998b');});
    path('M-4 8Q0 5 4 8L0 13Z','scarlet',1.5);
    glint(36,-17,1.25);
  });
}
function railstorm() {
  band('iron','flame',22,()=>{
    rays(10,()=>path('M-10 -36L-10 -54H10V-36Z','steel',3));
    oval(0,0,47,47,'iron',4); oval(0,0,37,37,'flameR',3);
    rays(8,()=>{line('M0 -35V-8',ink,8); line('M0 -35V-8','steel',4);});
    path('M7 -48L-26 6L-4 6L-15 49L26 -9H9L24 -48Z','gold',4);
    line('M11 -41L-12 -6',light,4); glint(-37,-19,.9);
  });
}
function obsidian_smith() {
  band('iron','scarlet',-21,()=>{
    mirror(()=>{
      path('M0 17L-65 -22L-54 13L-36 37L-15 39Z','flame',4);
      path('M-8 13L-55 -42L-49 -6L-20 28Z','iron',3);
      line('M-47 -21L-26 14','#ff6484',3.5);
    });
    path('M0 -51L34 -21L27 16L0 48L-27 16L-34 -21Z','iron',5);
    path('M1 -36Q7 -20 -12 -4L-21 -11C-36 20 -8 32 0 36C19 29 31 13 19 -9L14 -3Z','scarlet',3);
    shard(0,9,10,.55,'gold'); glint(-5,-28,.85);
  });
}
function beacon_keeper() {
  band('brass','blue',13,()=>{
    mirror(()=>{
      path('M-12 -15L-78 -32L-69 -7L-78 4L-19 5Z','gold',3.5);
      line('M-62 -18L-25 -9',light,4);
      path('M-58 30Q-35 -4 -20 17L0 28V44H-41Z','teal',3);
    });
    path('M-30 34L-18 -16H18L30 34Z','steel',4);
    path('M-23 1L18 -12L22 2L-26 18Z','scarlet',2);
    path('M-25 -32H25V-4H-25Z','goldR',4);
    path('M-36 -29L0 -50L36 -29Z','scarlet',4);
    bead(0,-48,7); line('M-16 -6V-28M16 -6V-28',ink,3);
    glint(0,-19,1.7); line('M-36 34H36',ink,10); line('M-36 34H36','gold',5);
  });
}
function twelve_oaks() {
  band('bronze','emerald',-12,()=>{
    oval(0,0,49,43,'gold',4); oval(0,0,41,37,'ironR',3);
    rays(12,i=>leaf(0,-17,18,.94,i%2?'emerald':'mint'));
    mirror(()=>{
      path('M0 -6L-13 -22L-32 -26L-15 -11L-5 3L-6 19L-22 33L0 27Z','bronze',2);
      line('M0 22V-5L-16 -20',gold,4);
    });
    shard(0,-7,0,.72,'emerald'); glint(-32,-27);
  });
}
function sunken_crown() {
  band('gold','teal',-15,()=>{
    path('M-58 -36L-29 -7L0 -49L29 -7L58 -36L39 28Q0 44 -39 28Z','brass',5);
    mirror(()=>{
      path('M-61 20Q-65 -4 -34 -1Q-50 7 -26 20L0 23V40Q-52 47 -61 20Z','mint',3);
      line('M-54 11Q-54 28 -26 31',ice,3);
      bead(-57,-35,8,'mintR'); bead(-31,6,6,'steelR');
    });
    bead(0,-48,7); shard(0,-3,0,1.09,'mint'); glint(9,-14);
  });
}
function void_jaws() {
  band('iron','purple',19,()=>{
    oval(0,0,60,47,'purpleR',5);
    oval(0,-2,49,39,'#13112b',3);
    mirror(()=>{
      path('M-54 -17L-36 -27Q-25 -19 -19 21Q-33 4 -47 4Z','steel',3);
      path('M-37 23L-19 35L-7 6Q-19 16 -37 23Z','steel',3);
      path('M-28 -33L-16 -37L-15 -14Z','gold',2);
      line('M-49 -29L-38 -39','#d9c7ff',3);
    });
    path('M-20 2Q0 -26 20 2Q0 26 -20 2Z','pinkR',3);
    oval(0,2,4,12,ink); glint(-7,-4,.76);
  });
}
function starfall_lion() {
  band('gold','blue',-9,()=>{
    rays(10,i=>path('M-20 -22Q-5 -65 10 -60L12 -30L22 -20L-4 -4Z',i%2?'teal':'gold',2.8));
    mirror(()=>{
      oval(-30,-25,14,13,'brass',3);
      oval(-29,-22,8,8,'bronze',2);
    });
    oval(0,0,35,33,'goldR',4);
    mirror(()=>{
      line('M-26 -6L-11 -1',ink,5);
      oval(-9,13,13,11,'#fff3c4',2);
    });
    path('M-9 7Q0 3 9 7L0 14Z',ink,1.5);
    path('M0 -48L7 -33L24 -31L11 -19L15 -4L0 -12L-15 -4L-11 -19L-24 -31L-7 -33Z','mintR',3);
    glint(-3,-27,1.23);
  });
}
function jade_bellkeeper() {
  band('brass','emerald',15,()=>{
    mirror(()=>{
      leaf(-22,13,-55,.99,'emerald');
      oval(-25,-27,18,18,'mint',3);
      bead(-22,-25,9,'ironR');
    });
    bead(0,-36,11);
    bead(0,38,15,'goldR',3);
    path('M-50 24Q-37 18 -35 -7C-30 -42 30 -42 35 -7Q37 18 50 24V31Q0 44 -50 31Z','mint',4);
    path('M-50 24Q0 32 50 24L54 34Q0 48 -54 34Z','gold',3);
    line('M-25 -6Q-20 -22 -8 -22',light,4);
    line('M-36 1L-19 11L0 -3L19 11L36 1',ink,8);
    line('M-36 1L-19 11L0 -3L19 11L36 1',gold,4);
    bead(0,0,8,'goldR'); glint(26,11,.78);
  });
}
function orchid_duchess() {
  band('steel','purple',-21,()=>{
    mirror(()=>{
      leaf(-2,23,-88,1.27,'teal');
      leaf(-14,7,-55,1.14,'emerald');
    });
    for(const [angle,c] of [[0,'purple'],[-142,'purple'],[142,'purple'],[-68,'pink'],[68,'pink']]){
      at(0,0,angle,1,()=>{
        path('M0 5Q-39 -33 -14 -50C22 -75 41 -26 0 5Z',c,3.5);
        line('M-16 -38Q-13 -49 -2 -49',light,3);
        line('M0 1Q-5 -23 -12 -26M0 2Q0 -15 7 -33M1 3Q6 -8 15 -21','#8a235f',2.2);
      });
    }
    path('M-23 6Q-18 -11 0 3Q18 -11 23 6L10 12Q16 32 0 31Q-16 32 -10 12Z','scarlet',3);
    bead(0,-1,13); glint(-6,-5);
  });
}
function pearl_diviner() {
  band('gold','plum',16,()=>{
    for (let i=-3;i<=3;i++) at(0,22,24*i,1,()=>{
      path('M0 5C-8 -14 -34 -70 -5 -74Q25 -76 14 -39L0 5Z',i%2?'pink':'steel',3.2);
      line('M0 -16L-5 -59',light,3);
    });
    path('M-62 5Q0 28 62 5Q48 54 0 48Q-48 54 -62 5Z','gold',4);
    mirror(()=>{bead(-43,17,9,'mintR');bead(-29,29,7,'plumR');});
    oval(0,-3,33,33,'plumR',4);
    oval(-2,-6,30,29,'steelR',0);
    oval(-5,-10,25,24,'#ffeaca',0);
    oval(-12,-16,12,9,'#ffffff',0);
    line('M-16 15Q6 29 22 5','#ffacd4',5);
    glint(17,-20,1.25);
  });
}
function chainbreaker() {
  band('bronze','flame',-14,()=>{
    mirror(()=>{
      at(-41,10,51,1,()=>{
        const d='M0 -38C-26 -38 -26 -3 -24 12C-23 48 23 48 24 12C26 -3 26 -38 0 -38Z';
        line(d,ink,21);line(d,'iron',14);
        line('M-18 -23Q-9 -37 5 -36M-21 14L-17 21',ice,3);
      });
      const crack='M-5 -33L-14 -49Q-48 -46 -37 -16L-21 7L-28 14';
      line(crack,ink,24);line(crack,'brass',16);line('M-18 -44Q-34 -43 -33 -28',light,4);
      path('M-29 -12L-2 -1L0 47L-31 23Z','iron',4);
      bead(-20,12,5,'goldR');
    });
    path('M0 -31L24 -7L15 24L0 40L-15 24L-24 -7Z','flameR',3);
    path('M9 -24L-14 6H-2L-9 27L14 -5H2Z',light,1.5);
    glint(0,-42,1.45);
  });
}

drawTrophies('ring', {
  granite_tusker, monsoon_herald, harvest_moon, railstorm, obsidian_smith, beacon_keeper, twelve_oaks,
  sunken_crown, void_jaws, starfall_lion, jade_bellkeeper, orchid_duchess, pearl_diviner, chainbreaker,
});
