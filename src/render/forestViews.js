// Small landscape portraits. The renderer anchors each scene at its bottom
// centre. Local drawing coordinates run down from the top edge to y = 92.
const outline = '#382c39';
const bark = '#533133';
const moss = '#26483f';
const brass = '#ffc65f';

function scene(paint) {
  return ctx => {
    ctx.save();
    ctx.translate(0, -92);
    ctx.lineCap = ctx.lineJoin = 'round';
    const gradient = (y, end, top, bottom) => {
      const g = ctx.createLinearGradient(0, y, 0, end);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      return g;
    };
    function finish(fill, edge, width) {
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = width; ctx.stroke(); }
    }
    // A vertex is either an endpoint or the control points and endpoint of a curve.
    function path(vertices, fill, edge = outline, width = 1.7) {
      ctx.beginPath();
      ctx.moveTo(...vertices[0]);
      for (let i = 1; i < vertices.length; i++) {
        const v = vertices[i];
        if (v.length === 2) ctx.lineTo(...v);
        else if (v.length === 4) ctx.quadraticCurveTo(...v);
        else ctx.bezierCurveTo(...v);
      }
      if (fill) ctx.closePath();
      finish(fill, edge, width);
    }
    const line = (vertices, edge, width) => path(vertices, null, edge, width);
    function oval(x, y, rx, ry, fill, edge, width = 1.5, angle = 0) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
      finish(fill, edge, width);
    }
    function at(x, y, s, draw, mirror = false) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(mirror ? -s : s, s);
      draw();
      ctx.restore();
    }
    function shrub(x, y, s = 1, flowers = false) {
      at(x, y, s, () => {
        path([[-13,0],[-18,-7,-9,-10],[-9,-16,-3,-15],[2,-21,7,-13],
          [15,-13,13,-6],[20,2,6,2],[-6,6,-13,0]], gradient(-16, 2, '#abc93e', '#22624a'), moss);
        for (const [u,v] of [[-9,-7],[-4,-12],[2,-14],[6,-6],[10,-10],[-3,-5]]) {
          oval(u,v,3,1.5, v < -8 ? '#e3e85f' : '#84bc42', null, 0, u < 0 ? .6 : -.6);
        }
        if (flowers) for (const [u,v] of [[-7,-6],[0,-10],[7,-5]]) {
          oval(u,v,2.8,2.5,'#ff7069','#953447',1);
          oval(u-.6,v-.6,1.1,1,'#fff59c');
        }
      });
    }
    function ground(lake = false) {
      oval(0,80,57,10,'rgba(31,37,43,.22)');
      oval(0,77,54,10, lake ? '#277481' : '#53653d', moss, 1.25);
      oval(-1,75,53,10, lake ? gradient(66,85,'#35868d','#80d5c5') : gradient(66,85,'#68944b','#bccc62'));
      if (lake) {
        for (const [x,y,w] of [[-31,77,9],[-4,82,14],[23,78,10],[38,74,7],[-8,72,5]]) {
          oval(x,y,w,1,'#b4f2dc');
        }
      } else {
        for (const x of [-37,-15,7,29,42]) oval(x,78,3,1,'#69873d');
      }
    }
    paint({ path, line, oval, at, gradient, shrub, ground, worldGardens: ctx.worldGardens });
    ctx.restore();
  };
}

// The layered vermilion canopy rises over the zigzag walkway.
const bandstand = scene(({ path, line, oval, gradient, shrub, ground }) => {
  ground(true);
  shrub(-26,69,1.05);
  shrub(-44,68,.78,true);
  oval(17,71,30,5,'#23606c');
  for (const x of [-7,4,30,41]) {
    line([[x,38],[x,68]], outline, 4.6);
    line([[x-.3,38],[x-.3,68]], '#d7e1c9', 2.2);
  }
  oval(17,64,30,5.5,'#88726b',outline);
  oval(17,61,30,5.5,'#ffce86',outline);
  line([[-10,63],[16,69,44,63]],'#fff0b9',1.6);
  for (const [w,y,h] of [[38,44,14],[27,33,12],[17,24,18]]) {
    const left = 17-w, right = 17+w;
    path([[left,y],[17,y+9,right,y],[right-2,y+4],[17,y+13,left+2,y+4]],'#543146');
    path([[left,y],[13,y-4,17,y-h],[21,y-4,right,y],[17,y+7,left,y]],
      gradient(y-h,y+3,'#ffb058','#d34039'));
    path([[17,y-h],[21,y-4,right,y],[29,y+2,24,y+2]],'#9f2e3a',null);
    line([[left+1,y],[17,y+7,right-1,y]],'#ffdf92',2.5);
  }
  oval(17,6,2.3,3,brass,bark,1.2);

  // Two angled runs of timber deck and slender railings.
  for (const [x,y] of [[-51,78],[-15,72],[-22,64],[-5,62]]) {
    line([[x,y],[x,y+7]],outline,3.5);
  }
  path([[-56,75],[-26,68],[-33,62],[-7,58],[-2,63],[-18,66],[-10,72],[-47,83],[-56,81]],
    gradient(59,82,'#ffc784','#a45e40'));
  line([[-55,78],[-22,70],[-29,64],[-6,60]],'#ffe6aa',1.3);
  for (const [x,y] of [[-48,82],[-36,79],[-23,75],[-11,72],[-18,66],[-4,63],[-55,75],[-40,72],[-27,69],[-33,62]]) {
    line([[x,y],[x,y-8]],outline,2.5);
    oval(x,y-8,1.6,1.6,brass,bark,.9);
  }
  line([[-55,67],[-27,61],[-33,54],[-10,50]],bark,1.6);
  line([[-48,74],[-11,64],[-18,58],[-4,55]],bark,2);
  shrub(45,80,.7,true);
});

// The climb through the forest ends at the broad summit shelter and granite marker.
const summit = scene(({ path, line, oval, gradient, shrub, ground, worldGardens }) => {
  ground();
  for (const x of [-39,34]) {
    if (worldGardens) {
      shrub(x,68,.91,true);
      shrub(x*.72,60,.72);
      continue;
    }
    path([[x-10,68],[x-3,52],[x-4,30],[x+4,28],[x+2,57],[x+10,68]],'#986341',bark);
    line([[x-1,50],[x-12,29]],bark,4);
    shrub(x,42,1.45);
    shrub(x*.73,28,1.32);
  }
  path([[-48,72],[-30,49],[22,48],[48,77],[7,83]],gradient(52,82,'#436242','#98b43f'),moss);
  for (const x of [-35,-25,2,11]) {
    line([[x,37],[x,60]],outline,5.5);
    line([[x-1,38],[x-1,59]],'#b26a42',2);
  }
  path([[-47,39],[-27,23],[2,23],[21,39],[19,44],[-46,44]],gradient(23,44,'#ae7554','#533c43'));
  path([[0,23],[21,39],[6,39]],'#46333a',null);
  for (let j = 0; j < 4; j++) line([[-26-5*j,25+4*j],[3+5*j,25+4*j]],'#dc9756',1);
  line([[-46,40],[20,40]],'#f5b964',2.5);
  shrub(-41,64,.95);
  shrub(42,69,.82);
  for (let j = 0; j < 6; j++) {
    const x = -12-j*2.5, y = 57+j*5.2, w = 8+j*1.6;
    path([[x-w,y],[x+w,y],[x+w+1,y+5],[x-w-3,y+5]],'#a3694d',bark,1);
    line([[x-w,y+1],[x+w,y+1]],'#ffcf88',2);
  }
  oval(21,78,28,5,'#465439');
  path([[-5,76],[3,48],[15,32,28,43],[44,48],[49,73],[40,79],[6,80]],
    gradient(41,80,'#deb580','#916457'),bark,2.1);
  path([[-5,76],[3,48],[15,32,28,43],[14,43],[4,59],[2,73]],'#f4ce8f',null);
  path([[27,43],[44,48],[49,73],[40,79],[34,74],[40,67]],'#735353',null);
  // Summit glyph and three lines of gold engraving, kept legible at map scale.
  path([[7,58],[15,48],[21,55],[25,51],[31,58]],brass,bark,1);
  for (const [y,w] of [[62,12],[66,9],[71,6]]) line([[19-w,y],[19+w,y]],'#ffe3a2',1.8);
  shrub(-48,79,.66,true);
  shrub(42,81,.76,true);
});

// Upper Seletar's lookout has an open waist, a spiral stair and four flared fins.
const lookout = scene(({path, line, oval, gradient, shrub, ground, worldGardens}) => {
  ground(true);
  oval(-8,75,43,7,'#9eb946',moss);
  if (worldGardens) {
    shrub(30,68,.99);
    shrub(43,71,.77,true);
  } else {
    path([[28,75],[34,55],[24,43],[37,53],[42,43],[38,59],[42,75]],'#956241',bark);
    shrub(42,54,1.14);
    shrub(27,50,1.29);
    shrub(38,40,1.05);
  }
  shrub(-40,64,1.06);
  oval(-7,73,24,5,'#614b42',outline);
  path([[-21,74],[-14,49],[-22,24],[8,24],[0,49],[8,74]],'#464758');
  line([[-7,25],[-7,70]],'#eb974a',4);
  for(let j = 0; j < 4; j++) {
    const y = 32+j*10;
    path([[-17,y],[2,y+3],[3,y+7],[-17,y+4]],'#d67332',bark,1.1);
    line([[-16,y],[2,y+3]],'#ffd67c',1.6);
  }
  for (const [x,dx] of [[-27,10],[-15,5],[1,-5],[13,-10]]) {
    const rib = [[x,73],[x+dx,48,x,23]];
    line(rib,outline,6);
    line(rib,dx>0?'#ffe9bd':'#85a8a5',3.7);
    line([[x-.8,73],[x+dx-.8,48,x-.8,23]],'#fff3c7',1);
  }
  oval(-7,26,22,6.5,'#7d473d',outline);
  path([[-30,18],[16,18],[15,25],[-7,35,-29,25]],gradient(18,29,'#f9d24e','#e07932'));
  oval(-7,18,23,6,'#efb55a',outline);
  oval(-7,16,17,4,'#7c5349',bark,1);
  for (let j = 0; j < 13; j++) {
    const t = Math.PI*j/6.5, x = -7+21*Math.cos(t), y = 18+5.6*Math.sin(t);
    line([[x,y-8],[x,y]],'#364152',1.6);
  }
  oval(-7,10,21,5.6,null,'#364152',2);
  line([[-24,25],[-8,31,10,25]],'#ffee92',1.5);
  shrub(-32,78,.83,true);
  shrub(19,78,.7);
});

// Two octagonal towers connected by a stone promenade above the lake.
const pagodas = scene(({ path, line, oval, gradient, shrub, ground, at }) => {
  ground(true);
  shrub(-40,68,1.18);
  shrub(39,65,1.22);
  line([[-45,68],[45,68]],outline,8);
  line([[-45,67],[45,67]],'#eed49a',4.5);
  for (let x = -44; x <= 44; x += 8) line([[x,67],[x,60]],'#c7c49d',2.5);
  line([[-45,61],[45,61]],'#ffe7ae',2.3);
  function tower() {
    path([[-17,0],[-17,-44],[17,-44],[17,0],[0,4]],
      gradient(-44,0,'#f9eed1','#ffe1a1'));
    path([[9,-43],[17,-44],[17,0],[9,2]],'#ae9282',null);
    for (let j = 0; j < 3; j++) {
      const y = -13-14*j, w = 23-j;
      for (const x of [-12,0,12]) {
        if (!x && !j) path([[-4,2],[-4,-6],[0,-12,4,-6],[4,2]],'#7a3642',bark,1.2);
        else oval(x,y+9,x?1.8:3,3.2,'#302635','#995442',1);
      }
      path([[-w,y-4],[-w+6,y-1,0,y-(j===2?18:7)],[w-6,y-1,w,y-4],
        [w-3,y+1],[0,y+7,-w+3,y+1]],gradient(y-10,y+3,'#ffa237','#b13529'),bark,1.6);
      line([[-w,y-4],[-w+5,y+3,0,y+1],[w-5,y+3,w,y-4]],brass,1.5);
      if (j === 2) {
        line([[-10,y],[0,y-18],[10,y]],'#ffd05f',1.5);
        line([[0,y-16],[0,y-24]],bark,1.9);
        oval(0,y-21,2.1,2.2,brass,bark,1);
      }
    }
    path([[-21,-2],[0,1],[21,-2],[21,3],[0,6],[-21,3]],'#c5bda4');
    line([[-20,0],[0,3],[20,0]],'#fff2c8',1.7);
  }
  at(-24,65,.84,tower);
  at(18,70,1.02,tower);
  for (const x of [-24,18]) {
    oval(x,79,11,1.8,'#66afa5');
    oval(x-2,82,7,.9,'#ffe3ad');
  }
  shrub(46,80,.73,true);
});

// Eagle Point's open woven shell turns up into a crest over the boardwalk.
const eaglePoint = scene(({ path, line, oval, gradient, shrub, ground, worldGardens }) => {
  ground(true);
  for (const x of [-41,37]) {
    if (worldGardens) {
      oval(x,73,13,4,'#689345',moss);
      shrub(x,71,.85,true);
      continue;
    }
    for (const dx of [-12,0,12]) line([[x,50],[x,62,x+dx,75]],bark,2.7);
    shrub(x,55,1.04);
  }
  for (const x of [-32,-15,3]) line([[x,60],[x,74]],'#42363d',5);
  oval(-12,64,31,7,'#6f473b',outline);
  oval(-12,60,32,7,'#e4a85e',outline);
  const shell = [[-42,45],[-47,24,-10,26,-9,5],[-8,22,21,19,21,51],
    [-3,38,-42,45]];
  path(shell,gradient(9,50,'#e4a350','#774546'),outline,2);
  for (let j = 0; j < 6; j++) {
    const y = 23+j*3.5, w = 10+j*4;
    line([[-10-w,y+4],[-10,y-5, -10+w,y+5]],'#563741',1.3);
  }
  for (const [x,dx] of [[-40,-6],[-31,-4],[-19,-2],[-5,1],[8,7],[19,4]]) {
    const rib = [[-9,7],[x*.31-7,23,x+dx,19,x,44+(x+19)**2*.004],[x,59]];
    line(rib,outline,3.5);
    line(rib,'#d89c54',1.2);
  }
  line([[-42,45],[-10,36,21,51]],outline,3.5);
  line([[-40,56],[-14,49,19,56]],bark,1.7);
  line([[-9,9],[-8,3]],bark,2.2);
  // Foreshortened planks widen towards the shore.
  path([[-17,58],[6,58],[47,84],[3,88]],gradient(58,86,'#e5b072','#9f5c3e'));
  for (let i = 1; i <= 6; i++) {
    const t = i/7;
    line([[-17+20*t,58+30*t],[6+41*t,58+26*t]],'#794133',1.2);
  }
  for (const [x,y,u,v] of [[-17,58,3,88],[6,58,47,84]]) {
    for (let j = 0; j <= 4; j++) {
      const dx = x+(u-x)*j/4, dy = y+(v-y)*j/4;
      line([[dx,dy],[dx,dy-9]],outline,2.3);
    }
    line([[x,y-9],[u,v-9]],outline,3.7);
    line([[x,y-9],[u,v-9]],brass,1.6);
  }
  shrub(-43,79,.77,true);
});

// Sweeping split leaves, heavy bunches of bananas and painted farm boards.
const farm = scene(({path, line, oval, gradient, shrub, ground, at, worldGardens}) => {
  ground();
  shrub(-38,68,1.28);
  shrub(33,66,1.42);
  function banana() {
    path([[-9,0],[-3,-23],[-9,-48],[8,-47],[4,-25],[9,0]],
      gradient(-48,0,'#adca43','#b27238'),bark);
    for (let j = 0; j < 4; j++) line([[-5,-9-j*8],[4,-4-j*8]],'#83512f',2);
    function leaf() {
      path([[0,0],[7,-21,26,-22,35,1],[27,-2],[23,-9],[23,-4],
        [15,-7],[11,-11],[12,-7],[7,-7,0,0]],
        gradient(-17,0,'#d6de4f','#269253'),moss);
      line([[0,0],[13,-20,31,-3]],'#eff282',1.4);
    }
    for (const mirror of [false,true]) {
      at(0,-49,.78,leaf,mirror);
      at(0,-41,1,leaf,mirror);
      at(0,-37,.72,leaf,mirror);
      line([[0,-42],[mirror?-9:9,-58]],moss,2);
    }
    line([[2,-46],[15,-45,13,-32]],moss,3);
    for (let j = 3; j >= 0; j--) {
      for (let k = -1; k <= 1; k++) {
        const x = 13+k*(5-j*.55), y = -34+4*j;
        oval(x,y,2.8,4.6,j===3?'#f8a632':'#ffe15c','#97602a',1,k*.62);
        oval(x+k*1.8,y-3,.85,.85,bark);
      }
    }
    oval(13,-16,2.8,3.4,'#ce4264',bark,1.2);
  }
  if (worldGardens) {
    // Rows of vegetables and two slatted produce crates by the farm sign.
    for (const x of [-19,-2,16]) shrub(x,62,.91,true);
    for (const [x,y] of [[-14,63],[-32,69]]) {
      for (let i=-1; i<=1; i++) {
        oval(x+i*6,y-2,3.8,4.2,i ? '#ffa524' : '#f0563c',bark,1);
        line([[x+i*6-2,y-6],[x+i*6,y-5],[x+i*6+2,y-7]],moss,1.5);
      }
      path([[x-11,y],[x+10,y],[x+9,y+11],[x-10,y+11]],'#c57946',bark);
      line([[x-9,y+2],[x+8,y+2]],'#ffc765',1.3);
      line([[x-10,y+5],[x+9,y+5]],bark,1.2);
    }
  } else {
    at(27,68,.88,banana,true);
    at(-21,74,1.06,banana);
  }
  for (const x of [12,38]) line([[x,80],[x,58]],bark,4.4);
  path([[4,54],[43,57],[43,72],[4,69]],'#237451',bark,2);
  line([[6,56],[41,59]],'#73b255',1);
  // A golden sprout replaces the lettering on the farm entrance sign.
  line([[23,67],[23,61]],brass,2);
  oval(19,61,4.6,2.2,brass,null,0,.5);
  oval(27,62,4.6,2.2,brass,null,0,-.4);
  for (const x of [10,37]) oval(x,63,1.5,1.6,brass);
  for (let j = 0; j < 4; j++) shrub(-43+j*13,80,.6,j%2===1);
  shrub(45,80,.74,true);
});

// A cutaway of Fort Canning's circular light well. The curving staircase
// runs from the opening at the base up to a canopy of overhanging branches.
const treeTunnel = scene(({path, line, oval, gradient, shrub, ground, worldGardens}) => {
  ground();
  path([[-47,54],[-45,34],[-20,18,29,26,44,38],[46,70],[-41,72]],
    gradient(25,75,'#c09b6e','#56404a'));
  oval(-1,39,45,16,'#613f42',outline,2);
  if (worldGardens) {
    for (const [x,y] of [[-33,36],[-13,29],[4,27],[24,30],[40,37]]) shrub(x,y,.68,true);
  } else {
    path([[8,37],[20,21],[15,12],[24,18],[39,9],[29,23],[43,36],[29,42],[20,29]],
      '#8f5338',bark);
    for (const [x,y,s] of [[-33,36,1.14],[-13,26,1.2],[4,24,1.08],[24,25,1.17],[40,37,.99]]) shrub(x,y,s);
  }
  path([[-45,37],[-31,20,7,21,33,29],[46,32,46,46],[44,68],[34,73],
    [27,60],[27,42],[-1,26,-43,47]],gradient(24,55,'#d8bd85','#856359'));
  line([[-43,38],[-20,21,44,29,44,44]],'#f6d591',2.9);
  line([[-33,40],[-3,25,36,34,36,45]],'#6c4d47',1.3);
  for (const [x,y,h] of [[-22,32,12],[-13,29,6],[2,29,9],[9,29,5],[28,34,9],[34,36,14]]) {
    line([[x,y],[x-2,y+h*.55],[x+1,y+h]],'#497238',1.8);
    oval(x+1,y+h,2.2,3,'#89af3e',moss,.7,.48);
  }
  path([[-45,42],[-31,37,-4,39],[24,42,28,54],[33,74],[19,82],[-36,78],[-45,71]],
    gradient(40,78,'#302939','#694353'));
  for (let j = 0; j < 9; j++) {
    const f = j/8, x = 27-39*f*f, y = 44+j*4.4, w = 6+f*9;
    path([[x-w,y],[x+w,y],[x+w+1,y+5],[x-w-2,y+5]],'#916a54',bark,1.2);
    line([[x-w,y],[x+w,y]],'#efd697',1.9);
  }
  path([[-45,40],[-28,46,-15,46,-9,57],[-2,69,-16,71,-28,81],
    [-45,78,-48,70,-45,40]],gradient(40,81,'#e4c58b','#88645b'));
  path([[33,39],[41,42,46,39],[51,69,41,81],[3,84],[36,68,36,56,33,39]],
    gradient(40,84,'#d5ba8c','#735557'));
  line([[34,38],[42,63,20,68,0,79]],moss,3.2);
  line([[33,38],[41,62,19,67,-1,78]],'#b8d364',1.2);
  line([[-45,40],[-28,46,-15,46,-9,57],[-2,69,-16,71,-28,81]],'#ffdf9c',2.6);
  line([[-42,57],[-27,56,-11,67]],'#875f50',1.3);
  shrub(-44,77,.92);
  shrub(43,80,.84,true);
});

// Candidate positions are authored land tiles, before geographical projection.
export const FOREST_VIEWS = {
  'MacRitchie Reservoir': { spots: [[37,61],[37,47],[32,72],[15,81]], draw: bandstand },
  'Bukit Timah': { spots: [[51,25],[63,31],[49,13],[78,34]], draw: summit },
  'Mandai Rainforest': { spots: [[497,218],[492,207],[508,220],[517,210]], draw: lookout },
  'Jurong Forest': { spots: [[119,143],[102,141],[97,154],[128,133]], draw: pagodas },
  'Sungei Buloh Wetlands': { spots: [[33,146],[41,137],[28,174],[36,171]], draw: eaglePoint },
  'Kranji Farmlands': { spots: [[470,133],[431,128],[457,149],[474,118]], draw: farm },
  'Temasek Ruins': { spots: [[279,317],[287,307],[276,331],[244,323]], draw: treeTunnel },
};
