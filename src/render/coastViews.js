// Small coastal landmarks, painted once into the scenery cache. The origin is
// at the foot of the composition. Spots use the original district coordinates.
// See docs/coast-photo-references.md for the local details behind each view.
const INK = '#352d40', WOOD = '#663b34', TEAL = '#204b4b';

function view(spots, paint) {
  return { spots, draw(ctx) {
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    paint(brush(ctx));
    ctx.restore();
  } };
}

// Coordinate pairs are straight edges. A nested control point and end point
// give a curved edge, e.g. for the sweep of a roof or a palm frond.
function brush(ctx) {
  function trace([x, y, ...points]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (Array.isArray(p)) ctx.quadraticCurveTo(...p);
      else ctx.lineTo(p, points[++i]);
    }
  }
  function stroke(colour, weight) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
  function fill(colour, edge, weight) {
    ctx.closePath();
    ctx.fillStyle = colour;
    ctx.fill();
    if (edge) stroke(edge, weight);
  }
  function shape(colour, points, edge = INK, weight = 1.65) {
    trace(points);
    fill(colour, edge, weight);
  }
  function line(colour, weight, points) {
    trace(points);
    stroke(colour, weight);
  }
  function beam(points, colour = '#ba7551', weight = 4) {
    trace(points);
    stroke(INK, weight + 2);
    stroke(colour, weight);
    stroke('#ffe09391', weight * .3);
  }
  function oval(x, y, w, h, colour, edge, tilt = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, tilt, 0, Math.PI * 2);
    fill(colour, edge, 1.4);
  }
  function box(x, y, w, h, colour, edge = INK) {
    shape(colour, [x, y, x + w, y, x + w, y + h, x, y + h], edge, 1.45);
  }
  function shade(y, h, ...inks) {
    const gradient = ctx.createLinearGradient(0, y, 0, y + h);
    inks.forEach((ink, i) => gradient.addColorStop(i / (inks.length - 1), ink));
    return gradient;
  }
  function at(x, y, scale, draw, flip = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip ? -scale : scale, scale);
    draw();
    ctx.restore();
  }
  return { ctx, shape, line, beam, oval, box, shade, at };
}

function shore(b, sand = '#e9b66f') {
  b.oval(0, -10, 59, 9, '#27204256');
  b.shape(sand, [-56, -12, [-49, -24, -24, -21], [-9, -28, 18, -23],
    [47, -24, 55, -13], [57, -8, 30, -8], [2, 1, -24, -6], [-53, -6, -56, -12]], '#6a5146');
  for (const x of [-46, -29, -13, 6, 26, 37]) {
    b.oval(x, -10 - x % 3, 2.3, 1, '#664e4744');
    b.oval(x + 2, -11 - x % 3, 1.6, .8, '#ffea9c');
  }
}

function lagoon(b, deep = '#226c85') {
  b.shape(b.shade(-28, 25, deep, '#42bcba', '#a6e5be'),
    [-59, -16, [-53, -31, -8, -27], [44, -31, 59, -18], [59, -8, 28, -8],
      [6, 0, -25, -6], [-61, -7, -59, -16]], '#274f62');
  for (const [x, y, w] of [[-48,-16,5],[-35,-11,7],[-21,-19,4],[11,-11,6],[26,-17,9],[45,-13,6],[0,-7,3]]) {
    b.oval(x, y, w, .9, '#c8f5d2');
    b.oval(x + 3, y + 2, w * .45, .7, '#288693');
  }
}

function granite(b, x, y, size) {
  b.at(x, y, size, () => {
    b.shape(b.shade(-14, 14, '#efca9e', '#b89181', '#665878'),
      [-10, -2, [-13, -9, -4, -13], [5, -16, 10, -5], [12, 0, 3, 0], [-8, 2, -10, -2]]);
    b.line('#ffe2b0', 2, [-7, -7, [-4, -12, 1, -11]]);
    b.line('#836375', 1, [4, -9, 5, -6, 3, -3]);
  });
}

function foliage(b, x, y, size, flowers = false) {
  b.at(x, y, size, () => {
    b.shape(b.shade(-19, 20, '#bbd845', '#55943c', '#175350'),
      [-14,-4, [-21,-10,-12,-12], [-12,-19,-6,-16], [-1,-25,5,-17],
        [15,-19,13,-11], [22,-6,13,-3], [5,2,-4,-1], [-11,1,-14,-4]], TEAL);
    for (const [u,v,r] of [[-10,-10,.5],[-4,-14,.65],[1,-15,-.7],[7,-11,-.25],[0,-8,.5],[-7,-6,-.35],[12,-6,-.55]]) {
      b.oval(u, v, 3.9, 2.1, v < -10 ? '#d7e84a' : '#90bf39', null, r);
      b.oval(u - 1, v - .6, 1.7, .7, '#f6ec7d', null, r);
    }
    if (flowers) for (const u of [-9, -3, 6]) {
      b.oval(u, u === -3 ? -11 : -7, 2.9, 2.8, '#e45736', WOOD);
      b.oval(u - .6, u === -3 ? -12 : -8, 1.25, 1.3, '#ffdc55');
    }
  });
}

function palm(b, x, y, size, flip = false) {
  if (b.ctx.worldGardens) return foliage(b, x, y, size * .82, true);
  b.at(x, y, size, () => {
    b.shape(b.shade(-51, 51, '#724332', '#edac65', '#986146'),
      [-5,0, [6,-24,-7,-51], -2,-53, [11,-29,4,-1], [0,1,-5,0]]);
    b.line('#ffe09b', 1.6, [-2,-3, [6,-25,-5,-49]]);
    for (const [u,v] of [[0,-8],[2,-16],[2,-24],[1,-32],[-1,-40]]) b.line(WOOD, 1.4, [u-2,v,u+3,v+2]);
    for (const side of [-1,1]) {
      b.at(-4, -50, 1, () => {
        b.shape('#4a9837', [0,0, [1,-19,19,-16], 14,-14,15,-12,9,-10,11,-9, [5,-6,0,0]], TEAL);
        b.shape('#83b52b', [0,0, [17,-15,27,4], 19,0,20,3,13,0,13,3,6,1,0,4], TEAL);
        b.shape('#378445', [0,0,[14,-1,15,17],10,11,9,14,5,7,4,10,0,3], TEAL);
        b.line('#d9e85b', 1.7, [2,-1, [14,-8,22,-1]]);
        b.line('#bbdb53', 1.4, [1,-2, [6,-14,13,-14]]);
        b.line('#9dcf39', 1.6, [2,1, [10,4,12,11]]);
      }, side < 0);
      b.oval(-4 + side * 3, -47, 3.3, 4, '#bc7d2a', WOOD);
      b.oval(-5 + side * 3, -48, 1.4, 1.7, '#ffe178');
    }
  }, flip);
}

function tiles(b, x, y, width, height, overhang) {
  b.shape(b.shade(y, height, '#ffbc54', '#e46138', '#933840'),
    [x,y,x+width,y,x+width+overhang,y+height,x-overhang,y+height]);
  for (let i = 1; i < width / 5; i++) {
    const start = x + i * 5, end = start + overhang * (10 * i / width - 1);
    b.line('#af4333', 1.3, [start,y+1,end,y+height-1]);
    b.line('#ffc264', 1.1, [start+1,y+2,end+1,y+height-4]);
  }
  for (let h = 5; h < height; h += 5) {
    const e = overhang * h / height;
    b.line('#78283685', 1, [x-e,y+h,x+width+e,y+h]);
  }
  b.beam([x,y,x+width,y], '#d96636', 2.5);
  b.beam([x-overhang,y+height,x+width+overhang,y+height], '#8d4236', 2.5);
}

// Chek Jawa House No. 1. Two timber gables rise over the long clay roof.
function ubin(b) {
  shore(b, '#bd9d69');
  palm(b, 38, -22, .79, true);
  foliage(b, -39, -27, 1.26);
  b.box(-44,-46,85,32, b.shade(-46,32,'#aa7456','#ffe7af','#e7b37e'));
  b.box(-44,-21,85,7,'#a36853');
  b.box(-31,-78,8,18,'#c7603c');
  b.box(-33,-80,12,5,'#9b4734');
  tiles(b,-35,-67,68,24,13);
  function windows(x, y, n) {
    b.box(x-2,y-2,n*5+3,15,WOOD);
    for (let i = 0; i < n; i++) {
      b.box(x+i*5,y,4,10,b.shade(y,10,'#244458','#7bc7bd'));
      b.line('#b5efdb', 1, [x+1+i*5,y+5,x+3+i*5,y+2]);
    }
    b.line('#e4a763',1.4,[x-2,y+13,x+n*5+1,y+13]);
  }
  for (const [x,y,w] of [[-21,-60,14],[12,-74,20]]) {
    b.shape('#ffe1af',[x-w,y+20,x,y,x+w,y+20,x+w,-17,x-w,-17]);
    b.beam([x-w,y+20,x+w,y+20],WOOD,2);
    for (const side of [-1,1]) b.line(WOOD,2,[x,y+3,x,y+19,x+side*8,y+12]);
    b.beam([x-w-3,y+22,x,y,x+w+3,y+22],WOOD,4);
  }
  windows(-33,-35,5);
  windows(3,-50,4);
  windows(-5,-33,2);
  windows(21,-33,2);
  b.box(7,-35,12,20,'#6d403c');
  b.box(9,-33,8,9,'#34505d');
  b.oval(16,-21,1.35,1.35,'#ffc957');
  for (let i=0; i<3; i++) b.box(5-i*2,-16+i*3,16+i*4,3.6,'#d3a27e');
  foliage(b,-42,-12,1.1,true);
  foliage(b,39,-14,.94);
  granite(b,33,-7,.78);
  granite(b,-28,-8,.59);
}

// The Changi Point promenade looks past moored boats to the strait.
function changi(b) {
  lagoon(b);
  palm(b, 31,-24,.93);
  foliage(b,42,-20,1.08);
  foliage(b,21,-24,.81,true);
  b.at(-34,-24,.95, () => {
    b.oval(0,0,21,2.8,'#2d526d85');
    b.beam([1,-6,1,-43], '#a36c4b',1.6);
    b.shape('#fbc877', [3,-40,14,-37,3,-34]);
    b.shape(b.shade(-37,25,'#ffefc6','#ffb674'),[-16,-13,[-6,-21,-2,-37],-2,-14]);
    b.shape('#fff1ca',[4,-34,[14,-23,15,-13],4,-14]);
    b.line('#ed6942',3,[4,-19,12,-18]);
    b.shape('#235675',[-20,-11,[1,-7,21,-11],14,-2,[-7,2,-17,-4]]);
    b.line('#e39348',2,[-17,-8,[0,-5,18,-8]]);
  });
  b.shape(b.shade(-32,26,'#9b5c43','#edbf78'),[-22,-14,34,-34,54,-26,-1,-4,-22,-10]);
  for (let i=0; i<10; i++) b.line('#985539',1,[-17+i*5.4,-14-i*1.95,0+i*5.4,-8-i*1.95]);
  for (const [x,y] of [[-21,-13],[-1,-6]]) {
    b.beam([x,y,x+54,y-20],WOOD,3);
    for(let i=0; i<=3; i++) b.beam([x+18*i,y-6.66*i+2,x+18*i,y-6.66*i-14],'#9a613e',3.5);
    b.beam([x,y-12,x+54,y-32],'#e2ac6b',2.4);
  }
  b.shape('#b5deaf',[21,-23,39,-29,46,-20,26,-13],WOOD,2.5);
  b.line('#3e8094',2,[27,-22,33,-21,35,-24,40,-22]);
  granite(b,-43,-10,.82);
  foliage(b,47,-9,.76);
}

// Siloso's bright yellow lookout and blue skirting, with a rescue float.
function siloso(b) {
  shore(b, '#f6d58a');
  palm(b,-32,-19,1);
  foliage(b,-41,-17,.92);
  b.box(-11,-44,38,31,b.shade(-44,31,'#cb6322','#ffbc25','#ffda56'));
  b.shape('#dc8027',[27,-44,40,-49,40,-18,27,-13]);
  b.box(-11,-18,38,5,'#207da3');
  b.shape('#205474',[27,-18,40,-23,40,-18,27,-13]);
  b.shape('#704b3b',[-16,-43,30,-43,45,-50,45,-46,30,-39,-16,-39]);
  for (const x of [-11,26,39]) b.beam([x,-68,x,x===39?-49:-44],WOOD,3);
  for (const y of [-48,-54]) b.beam([-15,y,30,y,44,y-6],'#72a4ac',1.5);
  b.box(-12,-55,37,11,'#ff8331');
  for (const x of [-6,3,12]) b.line(WOOD,2,[x,-47,x+4,-51]);
  b.shape('#ffe29b',[-21,-66,12,-78,49,-68,30,-62,-15,-62]);
  b.shape(b.shade(-81,16,'#bd7951','#844634','#502e36'),[-21,-66,8,-81,24,-81,49,-68,31,-65]);
  b.line('#d79a54',1.8,[8,-80,31,-66,48,-68]);
  b.beam([15,-80,15,-87],'#a45837',2);
  b.oval(7,-29,9,9,'#e64930',WOOD);
  for (const u of [-1,1]) {
    b.line('#ffeeb1',3,[7+u*5,-29,7+u*8,-29]);
    b.line('#ffeeb1',3,[7,-29+u*5,7,-29+u*8]);
  }
  b.oval(7,-29,4,4,'#783631',WOOD);
  b.beam([-24,-14,-24,-51],'#e9a662',2);
  b.shape('#f34639',[-23,-51,[-14,-54,-8,-46],[-15,-47,-23,-43]]);
  b.shape('#ffcd30',[-23,-47,[-14,-51,-8,-46],[-15,-47,-23,-43]],null);
  b.oval(29,-10,22,4,'#c53325',WOOD,-.1);
  b.oval(27,-11,18,2,'#ffc84a',null,-.1);
  foliage(b,-43,-10,.85,true);
  foliage(b,46,-16,.75);
}

function casuarina(b, x, size) {
  if (b.ctx.worldGardens) return foliage(b, x, -17, size * .9, true);
  b.at(x,-17,size, () => {
    b.beam([0,0,-2,-30,1,-63], '#885439',4);
    for (const s of [-1,1]) b.at(0,0,1, () => {
      for (let i=0; i<3; i++) {
        const w = 21-i*4, y = -37-i*11;
        b.line(WOOD,2,[0,y+10,w*.6,y-2]);
        b.shape(b.shade(y-10,15,'#92b737','#34734a','#234654'),
          [0,y,[w*.4,y-15,w,y+1],w-6,y-1,w-4,y+5,w-10,y+1,w-9,y+5,0,y+2],TEAL,1.3);
        b.line('#bbcb55',1.3,[2,y-1,[w*.4,y-8,w-4,y-3]]);
      }
    },s<0);
  });
}

function coney(b) {
  shore(b, '#cfa264');
  casuarina(b,-28,1.04);
  casuarina(b,28,.94);
  casuarina(b,43,.79);
  foliage(b,-42,-18,1.19);
  foliage(b,32,-21,1.05);
  // Leave the middle open to the woodland trail.
  for (const side of [-1,1]) {
    b.at(0,0,1, () => {
      b.shape('#317956ab',[11,-37,49,-42,49,-14,11,-9],TEAL,2);
      for (let i=0;i<9;i++) {
        const x=12+i*4.5;
        b.line('#95b176',.7,[x,-36-i*.6,x,-10-i*.6]);
      }
      b.beam([11,-10,48,-41],'#327b65',2);
      b.beam([11,-37,49,-42,49,-14,11,-9,11,-37],'#438b66',2.2);
      for (const x of [11,49]) {
        b.beam([x,x===11?-8:-13,x,x===11?-42:-52],'#307661',3);
        b.oval(x,x===11?-43:-53,2.8,2.2,'#d79e48',INK);
      }
      foliage(b,51,-11,.66);
    },side<0);
    const { ctx } = b;
    ctx.font = '900 13px Nunito,"Trebuchet MS",sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#182f35';
    ctx.strokeStyle = '#a5ce87';
    ctx.lineWidth = 1.6;
    const word = side < 0 ? 'Coney' : 'Island';
    ctx.strokeText(word,side*30,-21,33);
    ctx.fillText(word,side*30,-21,33);
  }
}

// The long sheltered landing at Hantu opens onto a palm-lined lagoon.
function hantu(b) {
  lagoon(b,'#354d76');
  b.shape('#ddb27b',[-9,-23,[12,-39,42,-31],[59,-29,58,-20],[34,-23,28,-17],[9,-14,-9,-23]],WOOD);
  palm(b,35,-28,.86,true);
  palm(b,21,-29,.69);
  foliage(b,47,-23,.74);
  for (const x of [-48,-30,-12,6]) {
    b.beam([x,-43,x,-13-(x+48)*.16], '#915145',3.6);
    b.beam([x,-23,x,-13-(x+48)*.16], '#afa7a0',4);
  }
  b.shape('#d8ac80',[-54,-22,-39,-31,18,-31,8,-22,8,-18,-54,-18]);
  b.line('#855345',1,[-53,-22,8,-22,17,-30]);
  for (let x=-47; x<=6; x+=4) b.line(WOOD,1.4,[x,-23,x,-31]);
  b.beam([-50,-31,7,-31],'#c99559',2.5);
  tiles(b,-43,-58,51,15,11);
  b.shape('#89523f',[8,-58,24,-49,19,-43]);
  b.oval(-28,-35,3,4.6,'#ffac53',WOOD);
  b.line('#fad277',1.3,[-28,-42,-28,-39]);
  granite(b,35,-16,.7);
  granite(b,46,-15,.58);
  for (const x of [13,18,23]) b.oval(x,-11+x%3,1.8,1.3,'#ffc77c',WOOD);
}

// Kusu's green-roofed pavilion and sculpted tortoise at the water's edge.
function kusu(b) {
  lagoon(b);
  foliage(b,-39,-24,1.2);
  foliage(b,18,-26,.97,true);
  for (const x of [-38,-23,-5,10]) b.beam([x,-47,x,-23],'#db392a',4);
  b.box(-45,-25,65,6,'#ffe1a6');
  b.box(-32,-62,36,12,'#992d35');
  for (const [y,s] of [[-48,1],[-65,.69]]) b.at(-14,y,s, () => {
    b.shape('#ba3734',[-36,-2,36,-2,27,6,-27,6]);
    b.shape(b.shade(-18,22,'#73d8ac','#1c9c8b','#23556b'),
      [-39,-7,[-29,0,0,-21],[27,0,39,-7],[33,6,0,3],[-33,6,-39,-7]]);
    for(const x of [-27,-15,0,15,27]) b.line('#6dc7a3',1.35,[0,-17,[x*.62,0,x,1]]);
    b.line('#ffc456',1.8,[-37,-5,[-30,3,0,2],[30,3,37,-5]]);
    for (const x of [-37,37]) b.oval(x,-7,2.5,3,'#ffc150',INK);
  });
  b.beam([-14,-78,-14,-85],'#f8b533',2.5);
  b.oval(-14,-86,3,4,'#ffcd45',WOOD);
  granite(b,32,-7,1.38);
  granite(b,16,-6,.85);
  granite(b,46,-9,.93);
  for (const x of [19,39]) b.oval(x,-18,4.8,6.1,'#517568',TEAL,.34);
  b.shape('#689377',[5,-28,[13,-27,20,-21],10,-16,[4,-17,5,-28]],TEAL);
  b.oval(4,-28,8,7,'#8cb688',TEAL);
  b.oval(.5,-29,1.6,2,INK);
  b.shape(b.shade(-40,22,'#beda97','#669275','#395f60'),
    [12,-21,[13,-41,31,-40],[47,-40,51,-22],[32,-14,12,-21]],TEAL,2);
  b.line(TEAL,1.4,[17,-21,21,-29,30,-31,35,-25,33,-19]);
  b.line(TEAL,1.3,[21,-29,20,-35,26,-39,30,-31,36,-36,43,-33,43,-26,35,-25]);
  b.line('#dcea9f',1.6,[18,-33,[25,-40,34,-38]]);
  b.line('#b5d486',1.6,[14,-21,[32,-16,49,-22]]);
  foliage(b,53,-12,.55);
}

function mangrove(b) {
  // Arching red mangrove roots and a fringe of young trees in planting collars.
  b.beam([-26,-27,-16,-44,-24,-62], '#804635',8);
  b.beam([-16,-42,1,-60,11,-63], '#995337',5);
  b.beam([-21,-44,-39,-54],'#7a4435',4);
  for (const [x,y] of [[-47,-18],[-35,-11],[-22,-13],[-8,-19],[0,-13]]) {
    b.beam([-18,-42,[x,-37,x,y]],'#924833',3.4);
    b.line('#542d36',2,[x,y-12,x-5,y]);
  }
  foliage(b,-32,-47,1.45);
  foliage(b,5,-51,1.35);
  foliage(b,-14,-56,1.56);
  foliage(b,-9,-42,.95);
}

function tekong(b) {
  lagoon(b,'#3e5463');
  for (const [x,y,s] of [[-49,-13,.95],[-33,-16,1.4],[-11,-22,.82],[10,-23,.83],[44,-21,1.09]]) granite(b,x,y,s);
  if (b.ctx.worldGardens) {
    // A low rocky bank planted with flowering salt-tolerant ground cover.
    for (const [x,y,s] of [[-39,-23,.76],[-7,-23,1.03],[-25,-19,.87],[-12,-13,.63]]) foliage(b,x,y,s,true);
    granite(b,-30,-14,.92);
    b.line('#ffe5ab',1.4,[-16,-9,-4,-9,1,-11,9,-11]);
  } else {
    mangrove(b);
  }
  for (const [x,y,s] of [[36,-19,.9],[49,-12,.74],[20,-9,1.06]]) {
    b.at(x,y,s, () => {
      b.shape('#b7804b',[-8,-11,8,-11,6,0,[0,4,-6,0]],WOOD);
      b.line('#f8c97a',2,[-5,-8,-4,-2]);
      b.oval(0,-11,8,3.7,'#594548',WOOD);
      b.line('#f2c479',1.5,[-8,-11,[0,-5,8,-11]]);
      if (b.ctx.worldGardens) return foliage(b,0,-11,.65,true);
      b.line(TEAL,2.3,[0,-11,-2,-33]);
      b.oval(-6,-26,6,3.4,'#89bc39',TEAL,.7);
      b.oval(3,-32,7,3.5,'#bacc38',TEAL,-.9);
      b.oval(5,-23,6,3.5,'#5baa43',TEAL,-.4);
    });
  }
  granite(b,-42,-8,.6);
  b.oval(-22,-8,6,3.9,'#ea5b37',WOOD);
  for (const side of [-1,1]) {
    b.oval(-22+side*2,-10,1,1.6,INK);
    b.oval(-22+side*7,-11,2.6,3.1,'#fc8743',WOOD);
  }
}

function tuas(b) {
  const steel = '#168366';
  b.oval(0,-11,59,9,'#23394052');
  b.shape('#62778b',[-57,-16,57,-18,46,-6,-46,-6]);
  b.shape('#afbec0',[-57,-16,-43,-27,57,-27,46,-12,-57,-12]);
  for (let i=-50; i<45; i+=10) b.line('#ffd052',3,[i,-10,i+3,-8]);
  // A folded rear jib, the tall A-frame and the long horizontal waterside jib.
  for (const x of [-42,-10]) {
    b.beam([x,-18,x+(x===-42?6:-6),-58],steel,6);
    b.box(x-6,-22,12,6,'#244c58');
    for (const dx of [-3,3]) b.oval(x+dx,-16,2.5,2.5,'#344155',INK);
  }
  b.beam([-36,-56,-29,-83,-15,-57],steel,4);
  for (const x of [-55,16,52]) b.line('#30424c',1.6,[-29,-83,x,-60]);
  b.line(TEAL,2,[-39,-24,-16,-52,-12,-25,-36,-46]);
  b.box(-57,-62,114,8,steel);
  b.line('#6fde96',1.8,[-55,-61,55,-61]);
  for (let x=-54; x<52; x+=10) b.line('#15534e',1.3,[x,-60,x+5,-55,x+10,-60]);
  b.box(-55,-72,22,12,'#348e70');
  b.box(-52,-69,12,5,'#6adac4');
  b.box(-7,-55,12,11,'#f9b940');
  b.box(-5,-54,8,6,'#386078');
  b.oval(-29,-85,3,3.5,'#ff6f32',INK);
  for (const x of [19,39]) b.line(INK,1.45,[x,-53,x,-39]);
  b.beam([16,-40,43,-40], '#f6bd2f',3);
  function cargo(x,y,light,dark) {
    b.box(x,y,25,12,b.shade(y,12,light,dark));
    b.shape(dark,[x+25,y,x+30,y-3,x+30,y+9,x+25,y+12]);
    b.shape(light,[x,y,x+5,y-3,x+30,y-3,x+25,y]);
    for(let i=3;i<24;i+=4) b.line('#6c332a82',1.25,[x+i,y+2,x+i,y+10]);
    b.line('#ffefadac',1,[x+1,y+1,x+23,y+1]);
  }
  cargo(14,-36,'#ff8a45','#b23635');
  cargo(-33,-25,'#ffcf42','#cc6927');
  cargo(-33,-37,'#ff7553','#982944');
  cargo(-7,-25,'#5ac8db','#286b90');
}

export const COAST_VIEWS = {
  'Pulau Ubin': view([[212,56],[202,45],[206,63],[186,65]], ubin),
  'Changi Coast': view([[282,39],[281,69],[279,24],[275,80]], changi),
  'Sentosa Beach': view([[47,95],[37,95],[65,95],[50,91]], siloso),
  'Coney Island': view([[320,175],[313,168],[328,157],[337,140]], coney),
  'Pulau Hantu': view([[126,31],[134,16],[142,45],[125,24]], hantu),
  'Southern Islands': view([[48,233],[35,240],[31,234],[46,241]], kusu),
  'Tekong Badlands': view([[281,175],[272,168],[257,139],[280,134]], tekong),
  'Tuas Docklands': view([[78,325],[42,312],[132,314],[62,324]], tuas),
};
