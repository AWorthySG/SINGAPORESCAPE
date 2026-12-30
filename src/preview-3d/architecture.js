// Kampong Glam street kit. Fronts face +Z and the origin is the centre
// of the ground footprint. Keep the trim in the static, opaque mesh.
import { canvasShade, courses, windowLight } from './carpentry.js';
import { finish as F, surface, illuminated } from './surfaces.js';
import { pitched } from './roofing.js';
import { border } from './borders.js';

const ink = 0x263147, recess = 0x203245, cornice = 0xd39b67, plaster = 0xffecc4;
const ivory = 0xfff6da, teak = 0x703c32, wood = 0xb76a40, brass = 0xc57724;
const gold = 0xffbb32, glint = 0xffe994, jade = 0x176261, glass = 0x4d9da5;
const PI = Math.PI;


// Paint into recesses using single faces. The surround, sill and posts
// still project in front of the masonry when viewed along the street.
function panel(m, x, y, z, w, h, colour) {
  const l = x - w / 2, r = x + w / 2, b = y - h / 2, t = y + h / 2;
  m.quad([l, b, z], [r, b, z], [r, t, z], [l, t, z], colour);
}

function diamond(m, x, y, z, r, colour) {
  m.quad([x - r, y, z], [x, y - r, z], [x + r, y, z], [x, y + r, z], colour);
}

// The pointed heads on the prayer hall are steeper than the round
// fanlights over the shutters.
function opening(m, x, y, z, w, h, colour, pointed = false) {
  const rise = w * (pointed ? .71 : .5), joint = y + h - rise;
  panel(m, x, (y + joint) / 2, z, w, joint - y, colour);
  let last = [x + w / 2, joint, z];
  for (let i = 1; i <= 10; i++) {
    const t = i * PI / 10;
    const next = [x + w / 2 * Math.cos(t), joint + rise * Math.sin(t) * (pointed ? 1 - .39 * Math.abs(Math.cos(t)) : 1), z];
    m.tri([x, joint, z], last, next, colour);
    last = next;
  }
}

// A continuous turned profile avoids hidden caps between the courses.
// Each entry gives height, radius and the colour up to the next ring.
function turn(m, rings, n) {
  for (let i = 0; i < n; i++) {
    const a = 2 * PI * i / n, b = 2 * PI * (i + 1) / n;
    const l = Math.sin(a), r = Math.sin(b), front = Math.cos(a), back = Math.cos(b);
    let prevL, prevR;
    for (let k = 0; k < rings.length; k++) {
      const [y, radius] = rings[k];
      const left = [l * radius, y, front * radius], right = [r * radius, y, back * radius];
      if (k) {
        m.tri(prevL, prevR, right, rings[k - 1][2]);
        if (radius) m.tri(prevL, right, left, rings[k - 1][2]);
      }
      prevL = left;
      prevR = right;
    }
  }
}

function cupola(m, divisions) {
  const rings=[
    [0,.82,ink],[.08,.85,0x162c37],[.17,.85,brass],[.21,.83,0xe89219],
    [.36,.94,0xf7a418],[.58,1,0xffb721],[.78,.99,gold],[.98,.9,gold],
    [1.18,.73,0xffc231],[1.36,.49,0xffc442],[1.53,.19,gold],[1.67,.055,brass],
    [1.78,.041,gold],[1.87,0]
  ];
  surface(m,F.bronze,()=>m.lathe(rings.map(([h,r,c])=>[h,r,r,c]),divisions,true,true));
  if(divisions<20||m.coarse===2)return;
  // The dark ring of glass bottle bottoms is set back from the gold
  // drum. Each circlet catches a spot of sky as the camera goes past.
  surface(m,F.glazing,()=>{
    turn(m,[[.023,.85,ink],[.038,.866,0x0d3436],[.169,.866,ink],[.19,.846,brass]],32);
    const steps=m.coarse?32:64;
    for(let i=0;i<steps;i++)m.group(0,0,0,(i+.5)*2*PI/steps,()=>{
      diamond(m,0,.106,.871,.041,i%2?0x487469:0x2e5e5c);
      if(!m.coarse)diamond(m,-.009,.122,.874,.014,0xaeceab);
    });
  });
  // Seams of the gilded panels narrow towards the finial. The small
  // minaret caps keep the same smooth silhouette without those fine lines.
  const pt=(row,t)=>[(row[1]+.006)*Math.sin(t),row[0],(row[1]+.006)*Math.cos(t)];
  for(let j=0;j<12;j++){
    const a=j*PI/6;
    for(let k=3;k<11;k++){
      const u=rings[k],v=rings[k+1];
      m.quad(pt(u,a),pt(u,a+.012),pt(v,a+.012),pt(v,a),0xfcdf73);
    }
    m.group(0,0,0,a,()=>panel(m,0,.214,.84,.026,.066,glint));
  }
}

// The gilt crescent has an open centre and a narrow edge visible in profile.
function crescent(m, y, size) {
  for (let i = 0; i < 12; i++) {
    const arc = (j, inset) => {
      const t = PI * (.24 + 1.52 * j / 12);
      const r = size * (inset ? 1 - .42 * Math.sin(PI * j / 12) : 1);
      return [r * Math.cos(t), y + r * Math.sin(t)];
    };
    const a = arc(i, false), b = arc(i + 1, false), c = arc(i + 1, true), d = arc(i, true);
    const f = size * .12;
    m.quad([...a, f], [...b, f], [...c, f], [...d, f], gold);
    m.quad([...d, -f], [...c, -f], [...b, -f], [...a, -f], gold);
    m.quad([...a, -f], [...b, -f], [...b, f], [...a, f], brass);
    m.quad([...d, f], [...c, f], [...c, -f], [...d, -f], glint);
  }
}

function spire(m){
  surface(m,F.bronze,()=>{
    m.lathe([[0,.126,.126,brass],[.082,.141,.141,gold],[.117,.077,.077,glint],
      [.219,.11,.11,gold],[.371,.067,.067,brass],[.575,.016,.016,gold]],8,true,true);
  });
}

function minaret(m) {
  turn(m, [
    [.15, .69, cornice], [.5, .69, ivory], [.61, .59, plaster], [3.13, .58, brass],
    [3.23, .67, ink], [3.32, .7, ivory], [3.54, .7, gold], [3.6, .71, cornice],
    [3.63, .45, plaster], [4.78, .415, cornice], [4.86, .57, ink], [4.94, .57, ivory],
    [5, .42, plaster], [5.24, .38, gold], [5.27, 0],
  ], 8);
  for (let i = 0; i < 8; i++) {
    m.group(0, 0, 0, (i + .5) * PI / 4, () => {
      opening(m, 0, 1.08, .555, .27, 1.72, jade, true);
      panel(m, 0, 3.43, .652, .29, .11, jade);
      opening(m, 0, 3.78, .421, .21, .86, recess, true);
      panel(m, 0, 4.09, .425, .035, .62, gold);
    });
  }
  m.group(0, 5.16, 0, 0, () => cupola(m, 10), .45);
  m.group(0,5.874,0,0,()=>spire(m),.713);
  if(m.coarse===2)return;
  turn(m,[[3.026,.577,brass],[3.144,.741,teak],[3.206,.75,ivory],[3.26,.69,ivory]],8);
  // Piers separating the tall openings and a projecting balcony ledge.
  for(let i=0;i<8;i++)m.group(0,0,0,i*PI/4,()=>{
    panel(m,0,2.061,.583,.091,1.883,0xffdfa1);
    m.tri([-.127,3.168,.656],[.127,3.168,.656],[0,2.819,.584],ivory);
    if(!m.coarse)m.rod(0,3.578,.487,0,4.799,.45,.039,ivory,5);
  });
}

function prayerBay(m, width, count) {
  for (let i = 0; i < count; i++) {
    const span = width / count, x = (i - (count - 1) / 2) * span;
    opening(m, x, .76, .015, span * .82, 2.1, cornice, true);
    opening(m, x, .78, .032, span * .67, 1.98, recess, true);
    surface(m,i%3===2?F.glazing:illuminated.window,
      ()=>opening(m,x,.87,.045,span*.52,1.73,jade,true));
    for (const d of [-1, 1]) panel(m, x + d * span * .12, 1.56, .054, span * .033, 1.35, gold);
    for (const y of [1.23, 1.85]) panel(m, x, y, .06, span * .55, .052, glint);
    diamond(m, x, 2.26, .064, .11, gold);
    m.box(x, .735, .045, span * .87, .1, .16, ivory);
  }
}

// Inspired by the black glass band below Sultan Mosque's golden dome,
// its four octagonal towers, deep green doors and tall central portico.
export function mosque(m) {
  courses(m,0,0,[[0,9.89,5.982,.43,0xb87b56],[.158,9.934,5.976,.462,cornice],
    [.238,9.811,5.863,.41,0xffdb9e],[.316,9.74,5.786,.398,plaster]]);
  for(let j=0;j<3;j++)m.box(0,.258-j*.093,2.923+j*.128,2.34+j*.176,.12,.181,ivory);
  m.box(0, 1.8, 0, 8.46, 3.02, 4.32, plaster);
  m.box(0, .48, 0, 8.65, .34, 4.43, cornice);
  m.box(0, 3.08, 0, 8.67, .19, 4.53, 0xb4774c);
  m.box(0, 3.24, 0, 8.92, .15, 4.71, ivory);
  m.box(0, 3.36, 0, 8.82, .12, 4.64, 0x38766d);
  if(m.coarse!==2)for(const d of [-1,1]){
    // A low pierced parapet breaks up the flat roof from above.
    for(let i=-6;i<=6;i++){
      if(d===1&&Math.abs(i)<3)continue;
      const x=i*.545;
      m.box(x,3.476,2.221*d,.387,.223,.126,ivory);
      m.group(x,3.57,2.221*d,0,()=>spire(m),.556);
      diamond(m,x,3.46,2.293*d,.087,jade);
    }
    for(let i=-2;i<=2;i++){
      m.box(4.287*d,3.481,i*.535,.122,.232,.386,ivory);
      m.group(4.287*d,3.57,i*.535,0,()=>spire(m),.556);
    }
    for(let i=1;i<=4;i++){
      m.rod(1.752*d,3.438-i*.012,i*.397,3.778*d,3.438,i*.397,.021,0x71ab8c,5);
    }
  }
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      m.group(side * 4.18, 0, end * 2.01, 0, () => minaret(m));
    }
    m.group(side * 2.57, 0, 2.16, 0, () => prayerBay(m, 1.96, 2));
    m.group(side * 4.23, 0, 0, side * PI / 2, () => prayerBay(m, 2.66, 3));
  }
  m.group(0, 0, -2.16, PI, () => prayerBay(m, 7, 7));

  // The drum's pierced arcade is set out on the flats of the polygon.
  turn(m, [
    [3.38, 2.11, jade], [3.56, 2.06, ivory], [3.63, 1.94, plaster],
    [4.23, 1.94, brass], [4.32, 2, ivory], [4.43, 2, cornice], [4.44, 0],
  ], 16);
  for (let i = 0; i < 16; i++) {
    m.group(0, 0, 0, (i + .5) * PI / 8, () => {
      surface(m,illuminated.window,()=>{
        for(const x of [-.165,.165])opening(m,x,3.69,1.91,.235,.47,jade,true);
      });
    });
  }
  m.group(0, 4.38, 0, 0, () => cupola(m, 32), 1.65);
  m.frustum(0, 7.32, 0, .033, .027, .49, gold, 8);
  crescent(m, 7.56, .23);

  m.box(0, 2.11, 2.38, 3.04, 3.61, .64, 0xffd182);
  m.box(0, 3.78, 2.44, 3.19, .15, .81, cornice);
  m.box(0, 3.9, 2.42, 3.34, .12, .91, ivory);
  opening(m, 0, .32, 2.71, 2.39, 3.35, ivory, true);
  opening(m, 0, .32, 2.725, 2.14, 3.13, brass, true);
  opening(m, 0, .32, 2.74, 2, 3, recess, true);
  opening(m, 0, .32, 2.752, 1.64, 2.73, jade, true);
  diamond(m, 0, 2.51, 2.77, .21, gold);
  // Gable above the portico with pointed stepped mouldings. The
  // bevelled arch has a shadowed inner return, visible from either lane.
  const crown=[[-1.54,3.962],[-1.001,4.072],[-.668,4.141],[-.441,4.477],
    [0,4.741],[.441,4.477],[.668,4.141],[1.001,4.072],[1.54,3.962]];
  for(let i=1;i<crown.length;i++){
    const [a,b]=crown[i-1],[x,y]=crown[i];
    m.quad([a,3.92,2.711],[x,3.92,2.711],[x,y,2.711],[a,b,2.711],0xffd082);
    m.quad([a,b,2.731],[x,y,2.731],[x,y,2.163],[a,b,2.163],jade);
    m.quad([a,b,2.163],[x,y,2.163],[x,3.922,2.163],[a,3.922,2.163],ivory);
    if(m.coarse!==2)m.rod(a,b,2.733,x,y,2.733,.045,ivory,5);
  }
  diamond(m,0,4.299,2.728,.271,jade);
  diamond(m,0,4.299,2.737,.138,glint);
  if(m.coarse!==2){
    for(let i=0;i<16;i++){
      const edge=(n,s,z)=>{
        const a=n*PI/16;
        return [(1.073+s)*Math.cos(a),1.915+(1.539+s)*Math.sin(a)*(1-.39*Math.abs(Math.cos(a))),z];
      };
      m.quad(edge(i,0,2.733),edge(i+1,0,2.733),edge(i+1,0,2.936),edge(i,0,2.936),teak);
      m.quad(edge(i,0,2.936),edge(i+1,0,2.936),edge(i+1,.121,2.94),edge(i,.121,2.94),
        i%2?ivory:0xf2b761);
      m.quad(edge(i,.121,2.94),edge(i+1,.121,2.94),edge(i+1,.121,2.7),edge(i,.121,2.7),cornice);
    }
    for(const d of [-1,1]){
      m.box(d*1.128,1.119,2.828,.122,1.602,.226,ivory);
      m.rod(d*1.28,1.933,2.89,d*1.28,3.345,2.89,.032,brass,5);
      for(let j=0;j<5;j++){
        const x=d*(.237+.099*j);
        const h=.126+.364*(1-j/5);
        panel(m,x,2.126+.5*h,2.772,.046,h,glint);
      }
    }
  }
  for (const d of [-1, 1]) {
    m.box(d * 1.29, 1.86, 2.739, .21, 3.08, .24, ivory);
    for (const y of [.59, 3.36]) m.box(d * 1.29, y, 2.757, .3, .22, .31, cornice);
    m.group(d * 1.29, 3.94, 2.44, 0, () => cupola(m, 10), .255);
    panel(m, d * .415, 1.2, 2.77, .765, 1.73, 0x104740);
    m.box(d * .415, 1.13, 2.793, .62, 1.39, .042, 0x1c7263);
    diamond(m, d * .415, 1.19, 2.82, .17, gold);
    m.box(d * .125, 1.17, 2.834, .047, .25, .06, glint);
  }
}

// Stucco, shutters, cloth and clay. Alternate a few details independently
// of the wall colour so the terrace reads as a row of separate trades.
const fronts = [
  [0x84c9b3, 0x135750, 0x268677, 0xc4603d],
  [0xf9b398, 0x743745, 0xd34b41, 0xab4b36],
  [0x91c8e1, 0x2d4775, 0x3075a4, 0xbe5343],
  [0xffd479, 0x176664, 0x379777, 0xcd6741],
  [0xcca8cf, 0x534463, 0xba4763, 0x98453a],
  [0xffccac, 0x793e33, 0xdf7042, 0xaf5041],
];

// Shallow, overlapping courses of pantiles with lit lips and deep eaves.
function tileRoof(m, width, depth, y, rise, clay) {
  pitched(m,y,width,depth,rise,clay,0xa6442f,0,m.coarse===2);
  for(const s of [-1,1]){
    m.tri([s*(width*.5+.004),y,-depth*.497],[s*(width*.5+.004),y+rise-.033,0],
      [s*(width*.5+.004),y,depth*.497],plaster);
    m.box(0,y-.071,s*(depth*.5-.074),width,.16,.126,teak);
    if(m.coarse===2)continue;
    m.rod(-.502*width,y-.075,s*depth*.5,.502*width,y-.075,s*depth*.5,.043,0xd07646,8);
    for(const d of [-1,1])m.rod(s*width*.504,y+.018,d*depth*.5,s*width*.504,y+rise+.01,0,.066,0xcb6239,8);
  }
}

function fanlight(m, x, shutter, trim) {
  opening(m, x, 2.35, 1.859, .97, 1.39, ivory);
  opening(m, x, 2.4, 1.875, .79, 1.22, shutter);
  surface(m,x>-.7?illuminated.window:F.glazing,()=>opening(m,x,2.46,1.883,.68,1.09,glass));
  panel(m, x, 3.385, 1.894, .047, .34, ivory);
  m.box(x, 3.223, 1.91, .81, .063, .086, ivory);
  for (const d of [-1, 1]) {
    const fx = x + d * .192;
    m.box(fx, 2.812, 1.924, .36, .77, .084, shutter);
    for (let slat = 0; slat < 5; slat++) {
      const y = 2.51 + .131 * slat;
      panel(m, fx, y, 1.971, .278, .081, trim);
      panel(m, fx, y + .043, 1.974, .278, .018, plaster);
    }
  }
  m.box(x, 2.383, 1.917, 1.01, .101, .22, ivory);
  m.box(x, 2.318, 1.91, .88, .046, .15, cornice);
  m.box(x, 3.68, 1.907, .135, .172, .144, cornice);
}

function lantern(m, x, y, z, colour) {
  m.frustum(x, y, z, .036, .036, .6, brass, 5);
  m.group(x,y,z,0,()=>{
    surface(m,illuminated.lantern,()=>{
      m.lathe([[-.187,.067,.067,colour],[-.151,.118,.118,colour],
        [-.074,.162,.162,colour],[0,.173,.173,0xfb5937],
        [.074,.162,.162,colour],[.151,.118,.118,colour],[.187,.067,.067,colour]],12,true,true);
    });
    if(m.coarse!==2){
      for(let i=0;i<6;i++)m.group(0,0,0,i*PI/3,()=>{
        m.sweep([[0,-.184,.083,.006,brass],[0,-.121,.143,.007,brass],[0,0,.176,.008,gold],
          [0,.121,.143,.007,brass],[0,.184,.083,.006,gold]],4,true);
      });
      m.sweep([[0,-.202,0,.021,gold],[0,-.269,0,.024,0xb42629],
        [0,-.324,0,.038,colour],[0,-.362,0,.018,gold]],6,true);
    }
  });
  for (const d of [-1, 1]) m.frustum(x, y + d * .187, z, .087, .087, .048, gold, 6);
}

function canopy(m, width, z, overhang, y, drop, colour, stripes) {
  canvasShade(m,0,y+drop,z,width,overhang,drop,stripes,colour,ivory,m.coarse===2);
}

// Put the bank coin on both sides of the hanging sign.
function bankSign(m) {
  m.group(0, 1.77, 1.849, 0, () => {
    m.frustum(0, 0, 0, .333, .333, .085, ink, 16);
    m.frustum(0, 0, 0, .282, .282, .095, gold, 16);
    m.frustum(0, 0, 0, .206, .206, .109, brass, 16);
  }, 1, PI / 2);
  for (const d of [-1, 1]) diamond(m, 0, 1.77, 1.849 + d * .061, .16, glint);
}

export function shophouse(m, variant = 0) {
  const [wall, shutter, trim, clay] = fronts[variant % fronts.length];
  // A setback glass shopfront, shaded by the upper floor and colonnade.
  m.box(0, .066, 0, 4, .132, 4.18, cornice);
  m.box(0, .144, 0, 3.99, .075, 4.12, plaster);
  m.box(0, 1.06, -.415, 3.963, 1.87, 3.05, wall);
  m.box(0, 2.971, -.043, 3.963, 1.832, 3.78, wall);
  m.box(0, 2.016, 0, 3.99, .19, 3.986, ivory);
  m.box(0, 2.152, 0, 3.99, .107, 4.006, shutter);
  m.box(0, 3.81, 0, 3.99, .086, 3.952, ivory);
  m.box(0, 3.893, 0, 3.99, .091, 3.996, teak);
  for (const d of [-1, 1]) {
    m.box(d * 1.759, 1.072, 1.79, .234, 1.881, .245, plaster);
    for (const y of [.326, 1.793]) {
      m.box(d * 1.759, y, 1.79, .348, .264, .38, shutter);
      m.box(d * 1.759, y + .067, 1.79, .366, .074, .401, gold);
    }
    m.box(d * 1.777, 3.003, 1.877, .141, 1.553, .147, ivory);
    m.box(d * 1.778, 2.426, 1.89, .213, .374, .167, cornice);

    // Lit display windows with a top transom and panelled kickboard.
    const x = d * 1.061;
    panel(m, x, 1.037, 1.12, 1.016, 1.493, shutter);
    windowLight(m,x,1.127,1.13,.844,.916,variant%2?0xffcc77:glass,true,x<0||variant===0);
    panel(m, x, 1.269, 1.14, .877, .052, teak);
    panel(m, x, 1.119, 1.15, .043, .917, teak);
    panel(m, x, .46, 1.13, .753, .183, trim);
    m.box(x, .65, 1.174, 1.098, .08, .231, ivory);
    m.box(d * .232, 1.024, 1.158, .444, 1.624, .11, teak);
    panel(m, d * .232, 1.248, 1.223, .321, .943, recess);
    panel(m, d * .232, 1.573, 1.229, .321, .182, 0xffc965);
    m.box(d * .102, .993, 1.271, .045, .218, .102, gold);

    // Side walls remain visible on the two ends of each row.
    m.group(d * 1.982, 0, 0, d * PI / 2, () => {
      if(m.coarse!==2) {
        const z=d*.415;
        for(const k of [-1,1]){
          const x=z+.721*k;
          panel(m,x,1.139,.01,.963,1.146,ivory);
          windowLight(m,x,1.163,.021,.82,.976,glass);
          m.box(x,.601,.081,1.066,.141,.195,cornice);
          m.box(x,1.41,.052,.807,.049,.062,ivory);
          m.box(x,1.153,.056,.057,.97,.068,ivory);
        }
        m.curve([[d*1.832,.147,.09,.047,teak],[d*1.792,.427,.051,.041],
          [d*1.792,3.609,.051,.042],[d*1.932,3.844,.084,.056]],7);
        for(let i=-3;i<=3;i++)diamond(m,i*.483,2.042,.026,.082,i%2?shutter:gold);
      }
      for (const sx of [-.94, .06, 1.06]) {
        panel(m, sx, 2.986, .005, .653, 1, plaster);
        panel(m, sx, 2.986, .013, .538, .872, shutter);
        for (let j = 0; j < 4; j++) panel(m, sx, 2.704 + .18 * j, .019, .45, .073, trim);
      }
    });
  }
  m.group(0, 0, -1.94, PI, () => {
    panel(m, 0, .994, .012, 1, 1.634, teak);
    panel(m, 0, 1.46, .018, .852, .319, recess);
    for (const x of [-1.129, 0, 1.129]) {
      opening(m, x, 2.442, .014, .81, 1.101, plaster);
      opening(m, x, 2.507, .022, .677, .968, shutter);
      panel(m, x, 2.927, .033, .046, .766, ivory);
      panel(m, x, 3.126, .041, .66, .051, ivory);
    }
  });
  for (const x of [-1.055, 0, 1.055]){
    fanlight(m,x,shutter,trim);
    if(m.coarse===2)continue;
    for(let j=-2;j<=2;j++){
      diamond(m,x+j*.176,2.041,2.013,.063,j%2?shutter:gold);
      const t=j*.462;
      m.rod(x,3.226,1.927,x+.358*Math.sin(t),3.226+.337*Math.cos(t),1.92,.013,ivory,5);
    }
    if((x===0)===(variant%2===0)){
      m.box(x,2.419,2.02,.919,.117,.212,cornice);
      border(m,x,2.447,2.057,.69,.219,false,variant===2?0xffb329:0xff4961);
    }
  }
  if (variant % 2) canopy(m, 3.134, 1.146, .887, 1.695, .244, trim, 11);
  else {
    m.box(0, 1.819, 1.741, 2.612, .302, .11, shutter);
    for (const x of [-1, -.7, .7, 1]) diamond(m, x, 1.82, 1.806, .083, gold);
    for (const x of [-1.38, 1.38]) lantern(m, x, 1.624, 1.683, 0xec493a);
    if (!variant) bankSign(m);
    else diamond(m, 0, 1.808, 1.817, .15, glint);
  }
  tileRoof(m, 3.99, 4.176, 3.966, .752, clay);
  terrace(m,variant,trim,shutter);
}

function terrace(m,variant,trim,shutter){
  // A five-foot way needs a deep shaded threshold. Lay tiles just under
  // the colonnade so they do not spill into the neighbouring unit.
  if(m.coarse!==2){
    for(let i=-7;i<=7;i++)for(let j=0;j<3;j++){
      const x=i*.254,z=1.291+j*.254;
      m.quad([x-.123,.185,z],[x,.185,z+.123],[x+.123,.185,z],[x,.185,z-.123],
        (j+i)%2?trim:0xc88c57);
    }
    for(const d of [-1,1]){
      m.tri([1.641*d,1.375,1.818],[1.218*d,1.952,1.818],[1.641*d,1.952,1.818],shutter);
      m.curve([[1.643*d,1.347,1.832,.033,ivory],[1.536*d,1.622,1.832,.039],
        [1.436*d,1.749,1.832,.041],[1.224*d,1.892,1.832,.03]],5);
    }
  }
  const style=variant%4;
  if(style===0||style===2){
    m.box(0,3.973,1.921,3.98,.241,.229,trim);
    for(let i=-2;i<=2;i++){
      const x=i*.874,h=style===0?.399-.091*Math.abs(i):.3+.119*(i%2)**2;
      m.box(x,4.011+h/2,1.914,.161,h,.186,ivory);
      m.box(x,4.011+h,1.91,.224,.089,.244,shutter);
      if(Math.abs(i)===2)continue;
      const w=i===0?.888:.755;
      m.box(x,4.038+.331*h,1.924,w,h*.82,.148,plaster);
      if(style===0){
        const a=x-w*.563,b=x+w*.563,y=4.038+.74*h,peak=4.114+1.47*h;
        m.tri([a,y,2.02],[b,y,2.02],[x,peak,2.02],trim);
        m.tri([a,y,1.81],[x,peak,1.81],[b,y,1.81],shutter);
        for(const s of [a,b])m.quad([s,y,1.81],[s,y,2.02],[x,peak,2.02],[x,peak,1.81],ivory);
        diamond(m,x,4.075+.657*h,2.03,.108,gold);
      }else{
        opening(m,x,4.096,2.024,.664,.437,shutter);
        opening(m,x,4.092,1.843,.664,.441,trim);
        const point=(i,z)=>[x+.332*Math.cos(i*PI/8),4.201+.332*Math.sin(i*PI/8),z];
        for(let j=0;j<8;j++)m.quad(point(j,1.843),point(j+1,1.843),point(j+1,2.024),point(j,2.024),ivory);
        for(const d of [-1,1])m.box(x+.319*d,4.137,1.92,.034,.129,.186,trim);
        opening(m,x,4.116,2.035,.515,.299,ivory);
        diamond(m,x,4.219,2.045,.092,gold);
      }
    }
    for(const d of [-1,1]){
      m.box(d*1.898,4.095,1.059,.198,.226,1.934,ivory);
      if(m.coarse!==2)m.rod(d*1.898,4.163,1.991,d*1.898,4.779,0,.067,trim,6);
    }
  }else{
    // Projecting timber gallery. Railings leave the fan lights exposed.
    const span=style===1?1.051:3.305;
    m.box(0,2.273,2.068,span+.11,.086,.548,shutter);
    m.box(0,2.731,2.318,span+.065,.054,.077,teak);
    const count=style===1?6:18;
    for(let i=0;i<=count;i++){
      const x=(i/count-.5)*span;
      if(m.coarse===2&&i%2)continue;
      m.box(x,2.49,2.318,.038,.421,.041,ivory);
      if(i%3===0)diamond(m,x,2.47,2.345,.069,gold);
    }
    for(const d of [-1,1])m.box(.5*d*span,2.73,2.114,.043,.054,.472,teak);
  }
  if(m.coarse===2)return;
  // Rear service window and an awning with timber braces.
  m.group(0,0,-1.945,PI,()=>{
    for(const d of [-1,1]){
      windowLight(m,d*1.129,1.142,.018,.758,.917,glass);
      m.box(d*1.129,1.141,.032,.049,.925,.054,ivory);
      m.box(d*1.129,.652,.082,.895,.071,.174,ivory);
      m.rod(.577*d,1.513,.024,.577*d,1.853,.481,.043,teak,5);
    }
    canvasShade(m,0,2.011,.016,1.465,.565,.169,7,trim,ivory,false);
  });
}

// Freestanding market gate. The coloured lozenges run along both sides
// of the lintel, leaving the central passage open to the street.
export function arch(m) {
  for (const d of [-1, 1]) {
    const x = d * 2;
    m.box(x, 1.61, 0, .497, 3.22, .513, jade);
    m.box(x, .214, 0, .826, .428, .866, ink);
    m.box(x, .437, 0, .764, .115, .793, cornice);
    for (const y of [.59, 2.754]) {
      m.box(x, y, 0, .561, .168, .58, gold);
      m.box(x, y + .063, 0, .601, .039, .612, glint);
    }
    m.box(x, 2.942, 0, .735, .186, .704, teak);
    m.group(0, 0, 0, d === 1 ? 0 : PI, () => {
      for (const side of [-1, 1]) {
        panel(m, side * 2, 1.627, .26, .299, 1.716, 0x2d9991);
        for (const y of [1.2, 1.635, 2.07]) diamond(m, side * 2, y, .27, .104, glint);
      }
      for (let j = -6; j <= 6; j++) {
        const x = j * .333;
        diamond(m, x, 3.331, .302, .147, j % 2 ? 0x37a396 : gold);
        diamond(m, x, 3.331, .313, .064, j % 2 ? ivory : 0xc45440);
      }
    });
  }
  m.box(0, 3.32, 0, 4.573, .592, .581, jade);
  for (const y of [3.074, 3.583]) m.box(0, y, 0, 4.786, .104, .707, gold);
  m.box(0, 3.665, 0, 4.866, .122, .769, teak);
  tileRoof(m, 4.978, .9, 3.758, .21, 0xbd4d34);
  for (const x of [-2.34, 2.34]) lantern(m, x, 2.736, 0, 0xe64936);
  for(const s of [-1,1]){
    // Swept eave tips and carved knees below the tile roof.
    m.sweep([[1.823*s,3.96,0,.059,teak],[2.389*s,3.993,0,.083,brass],
      [2.528*s,4.051,0,.073,gold],[2.674*s,4.258,0,.004,glint]],7);
    m.curve([[1.84*s,2.132,0,.07,jade],[1.637*s,2.427,0,.113,teak],
      [1.434*s,2.739,0,.091,0xb46730],[.864*s,3.115,0,.086,brass]],6);
    if(m.coarse===2)continue;
    m.box(1.686*s,2.912,0,.663,.123,.246,teak);
    m.box(1.666*s,2.703,0,.196,.521,.19,gold);
    m.group(1.318*s,2.762,0,0,()=>m.frustum(0,0,0,.147,.147,.166,teak,10),1,PI/2);
    m.rod(1.318*s,2.764,-.1,1.318*s,2.764,.1,.068,gold,7);
    for(let i=0;i<3;i++){
      const x=s*(2.356+.062*i);
      m.rod(2.367*s,2.561,0,x,2.189+.046*i,0,.021,0xbc3634,4);
    }
  }
}

export function stall(m, variant = 0) {
  const [, shutter, trim] = fronts[variant % fronts.length];
  m.box(0, .071, 0, 2.218, .142, 1.467, teak);
  m.box(0, .423, .398, 2.107, .668, .582, shutter);
  for (const y of [.182, .645]) m.box(0, y, .681, 2.146, .082, .072, wood);
  for (const d of [-1, 1]) {
    for (const end of [-1, 1]) {
      m.box(d * 1.025, 1.016, end * .584, .094, 1.94, .093, teak);
      m.box(d * 1.025, 1.813, end * .584, .125, .128, .126, brass);
    }
    m.box(d * 1.014, 1.91, 0, .106, .079, 1.313, wood);
    diamond(m, d * .78, .425, .7, .15, gold);
    diamond(m, d * .78, .425, .709, .082, trim);
  }
  for (const y of [.325, 1.189, 1.608]) m.box(0, y, -.569, 2.128, .086, .112, wood);
  m.box(0, .747, .395, 2.263, .102, .678, 0xe69450);
  for (const d of [-1, 1]) m.group(0, 0, 0, d === 1 ? 0 : PI, () => {
    canopy(m, 2.3, 0, .74, 1.963, .403, trim, 9);
  });
  m.rod(-1.139, 2.356, 0, 1.139, 2.356, 0, .04, gold, 6);
  for (const x of [-.883, .883]) lantern(m, x, 1.716, -.372, 0xf4853b);

  // A bolt of folded cloth or a pyramid of fruit on each of the trays.
  const colours = [0xf75b47, 0xffbf24, 0x8fbd3e, 0xa76798];
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * .635, colour = colours[(i + variant) % colours.length];
    m.box(x, .841, .387, .603, .119, .535, teak);
    m.box(x, .887, .387, .614, .05, .55, cornice);
    if (variant % 2) {
      for (let j = 0; j < 4 - i % 2; j++) {
        m.box(x, .948 + j * .08, .367, .539 - j * .018, .079, .414, j % 2 ? colour : plaster);
        panel(m, x, .948 + j * .08, .58, .091, .08, brass);
      }
    } else {
      for (let j = 0; j < 5; j++) {
        const px = j === 4 ? 0 : (j % 2 ? .138 : -.138);
        const pz = j === 4 ? 0 : (j < 2 ? .12 : -.12);
        m.ellipsoid(x + px, j === 4 ? 1.17 : 1.015, .388 + pz, .137, .134, .137, colour, 6, 4);
      }
    }
  }
}
