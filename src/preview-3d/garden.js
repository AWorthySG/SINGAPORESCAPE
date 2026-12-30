import { plant } from './models/groves/index.js';
import { border } from './borders.js';
import { surface, finish, illuminated } from './surfaces.js';
// Kampong Glam street furniture and harvestable trees. All heights are
// relative to the same ground point, including the cut trunk and regrowth.
const TAU = Math.PI * 2;
const iron = 0x213449, jade = 0x146664, enamel = 0x249a92;
const gold = 0xf3b94c, brass = 0xb97734, cream = 0xffe6af;
const bark = 0x85422d, wood = 0xac5834;
const around = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];

function band(m, y, bottom, top, height, colour, n = 8) {
  m.frustum(0, y, 0, bottom, top, height, colour, n);
}

// A shallow, folded flower. The petals rise from a little golden throat.
function blossom(m, r, light, dark) {
  for (let i = 0; i < 5; i++) {
    const a = i * TAU / 5;
    const l = around(a - .63, r * .47, r * .11);
    const h = around(a + .63, r * .47, r * .11);
    const tip = around(a, r, r * .38);
    m.tri(l, h, [0, -r * .68, 0], dark);
    m.tri([0, r * .18, 0], h, l, gold);
    m.tri(l, tip, h, dark);
    m.tri(l, around(a - .38, r * .9, r * .32), tip, light);
    m.tri(tip, around(a + .38, r * .9, r * .32), h, light);
  }
}

export {stump} from './models/groves/harvest.js';
export const treeScale=[1.81,1.697,1.736];
export const treeSpecies=['angsana','coconut_palm','trumpet_tree'];
export function tree(m,variant) {
  const id=treeSpecies[variant];
  m.group(0,0,0,0,()=>plant(m,id,!!m.distant),treeScale[variant]);
}

export function lamp(m) {
  band(m, .08, .22, .19, .16, iron);
  band(m, .2, .154, .125, .12, brass);
  band(m, .39, .132, .09, .3, jade);
  band(m, 1.19, .072, .05, 1.36, iron);
  for (const y of [.55, 1.72, 1.84]) band(m, y, .095, .095, .052, gold);
  band(m, 1.92, .09, .235, .17, jade, 6);
  band(m, 2.02, .235, .235, .056, brass, 6);
  surface(m,illuminated.lamp,()=>band(m,2.25,.17,.235,.42,0xffe994,6));
  if(m.coarse!==2)surface(m,finish.bronze,()=>{
    // Scrolled knee braces under the six faces of the lantern.
    for(let j=0;j<6;j++)m.group(0,0,0,j*TAU/6,()=>{
      m.sweep([[0,1.574,.041,.021,brass],[0,1.693,.092,.014,gold],
        [0,1.797,.176,.014,brass],[0,1.882,.195,.013,gold],
        [0,1.954,.171,.009,brass]],5,true);
      m.sweep([[0,2.457,.265,.017,iron],[0,2.535,.255,.013,brass],
        [0,2.577,.164,.014,gold],[0,2.73,.045,.007,gold]],5,true);
      if(!m.coarse)m.sweep([[0,.24,.126,.025,iron],[0,.313,.126,.014,gold],
        [0,.451,.102,.019,brass],[0,.535,.091,.005,gold]],5);
    });
  });
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6;
    m.rod(...around(a, .179, 2.03), ...around(a, .245, 2.48), .022, iron, 5);
    m.ellipsoid(...around(a, .275, 2.48), .031, .066, .031, gold, 5, 3);
  }
  band(m, 2.49, .323, .323, .06, iron, 6);
  band(m, 2.55, .315, .149, .08, enamel, 6);
  band(m, 2.65, .15, .04, .14, jade, 6);
  m.ellipsoid(0, 2.75, 0, .065, .092, .065, gold, 7, 4);
}

function tile(m, y, z, size) {
  const right = [size, y, z], left = [-size, y, z];
  const centre = [0, y, z + .026];
  for (const sign of [1, -1]) {
    const tip = [0, y + sign * size, z];
    m.tri(left, centre, tip, sign > 0 ? cream : gold);
    m.tri(tip, centre, right, sign > 0 ? gold : brass);
  }
}

export function planter(m, variant = 0) {
  m.box(0, .095, 0, 1.28, .19, .55, iron);
  m.box(0, .255, 0, 1.34, .31, .61, variant % 2 ? jade : 0x40638b);
  m.box(0, .41, 0, 1.4, .074, .68, cream);
  m.box(0, .448, 0, 1.29, .028, .56, 0x463237);
  for (const yaw of [0, Math.PI]) m.group(0, 0, 0, yaw, () => {
    for (let i = -2; i <= 2; i++) m.group(i * .235, 0, 0, 0, () => tile(m, .25, .31, .08));
  });
  for(const d of [-1,1])m.group(0,0,0,d<0?Math.PI:0,()=>{
    border(m,0,.459,.038,1.081,.381,m.coarse===2,variant?0xffb02a:0xe63e69,d<0?0x568839:0x338959);
  });
  if(m.coarse===2)return;
  for (let i = -1; i <= 1; i++) {
    const y = i ? .526 : .58;
    for (let j = 0; j < 5; j++) {
      const a = j * TAU / 5 + .41 * i;
      const [x, dy, z] = around(a, j % 2 ? .235 : .16, j % 2 ? .18 : .223);
      const warm = (i + j + variant) % 2;
      m.rod(i*.39,.449,0,i*.412+x,y+dy-.016,z,.018,0x5b833e,4);
      m.group(i * .412 + x, y + dy, z, a, () =>
        blossom(m, .113, warm ? 0xffa0bf : 0xfff6c3, warm ? 0xec3977 : 0xffb72b), 1, .76);
    }
  }
}

export function bench(m) {
  for (const x of [-.65, .65]) {
    for (const z of [-.19, .19]) {
      m.rod(x, .04, z * 1.25, x, .42, z, .046, iron, 6);
      m.box(x, .03, z * 1.25, .127, .06, .1, brass);
    }
    m.box(x, .388, 0, .082, .086, .55, jade);
    m.rod(x, .36, -.17, x, .976, -.261, .045, iron, 6);
    m.rod(x, .43, .21, x, .66, .175, .031, iron, 6);
    m.box(x, .666, 0, .09, .057, .45, brass);
  }
  for (let i = 0; i < 4; i++) {
    m.box(0, .462, -.185 + i * .131, 1.52, .062, .112, i % 2 ? wood : 0xc67a42);
  }
  for (let i = 0; i < 3; i++) {
    const y = .603 + .157 * i, z = -.155 - .023 * i;
    m.box(0, y, z, 1.58, .132, .071, i === 1 ? wood : 0xc67a42);
    for (const x of [-.65, .65]) m.box(x, y, z + .036, .036, .036, .019, gold);
  }
}

// Polygonal rims around the water are open in the centre, including when
// the player looks directly down into either basin.
function basin(m, y, radius, colour) {
  const inset = radius * .86;
  band(m, y - .062, radius * .95, radius * .95, .12, colour);
  // A shallow gradient under the spray, open at the coping stones.
  surface(m,finish.pool,()=>{
    const ring=(i,r,c)=>m.vertex(...around(TAU*i/8,inset*r,y+.006),0,1,0,c);
    for(let j=0;j<8;j++){
      const mid=j%2?0x4ccecc:0x5addcd,edge=0x258e98;
      m.vertex(0,y+.004,0,0,1,0,0x39879f);
      ring(j,.716,mid);ring(j+1,.716,mid);
      ring(j,.716,mid);ring(j,1,edge);ring(j+1,1,edge);
      ring(j,.716,mid);ring(j+1,1,edge);ring(j+1,.716,mid);
    }
  });
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8, b = a + TAU / 8;
    const profile = [[radius * .9, -.144], [radius, -.086], [radius, .035],
      [radius * .974, .068], [inset, .068], [inset * .964, 0]];
    const shades = [brass, colour, gold, cream, 0x229794];
    for (let j = 0; j < shades.length; j++) {
      const [r, v] = profile[j], [r2, v2] = profile[j + 1];
      m.quad(around(a, r, y + v), around(b, r, y + v),
        around(b, r2, y + v2), around(a, r2, y + v2), shades[j]);
    }
  }
}

export function fountain(m) {
  band(m, .065, 1.54, 1.48, .13, 0xb68b6c);
  band(m, .145, 1.48, 1.41, .052, cream);
  band(m, .266, 1.382, 1.414, .214, jade);
  basin(m, .48, 1.55, enamel);
  band(m, .564, .46, .314, .175, cream);
  band(m, .775, .235, .17, .28, enamel);
  band(m, .93, .216, .55, .132, gold);
  basin(m, 1.12, .686, jade);
  band(m, 1.24, .174, .087, .24, cream);
  m.ellipsoid(0, 1.355, 0, .135, .091, .135, gold, 8, 4);
  band(m, 1.523, .061, .043, .212, 0x92fdf9);
  m.ellipsoid(0, 1.635, 0, .085, .068, .085, 0xc0fffa, 7, 4);
  // Centre each ornament on a face, halfway between two corners.
  for (let i = 0; i < 8; i++) m.group(0, 0, 0, (i + .5) * TAU / 8, () => {
    // Place the cartouche on the outside of each face. A thin ledge
    // breaks up the base and catches reflections below the coping.
    m.box(0,.194,1.274,1.036,.043,.065,brass);
    for(let k=-2;k<=2;k++){
      m.group(k*.197,0,0,0,()=>tile(m,.29,1.312,k%2?.053:.08));
    }
    if(m.coarse!==2){
      m.box(0,.51,1.427,1.13,.049,.026,jade);
      for(let j=-3;j<=3;j++){
        const x=j*.159;
        m.tri([x-.062,.493,1.444],[x+.062,.493,1.444],[x,.525,1.444],j%2?gold:cream);
      }
      for(const x of [-.383,.383])m.box(x,.552,1.336,.016,.012,.19,0xb2976e);
      m.rod(0,1.021,.582,0,1.157,.553,.045,brass,7);
    }
    surface(m,finish.pool,()=>{
      const n=m.coarse===2?4:9;
      const streak=[];
      for(let j=0;j<=n;j++){
        const t=j/n;
        streak.push([0,1.131+.76*t-1.405*t*t,.48+.593*t,.016+.017*(t-.341)**2,
          t>.82?0xefffff:t>.34?0x8be3ee:0xc3fffd]);
      }
      m.sweep(streak,5,true);
      m.ellipsoid(0,.491,1.07,.078,.032,.081,0xdbfff8,6,3);
      if(m.coarse===2)return;
      for(let j=0;j<16;j++){
        if((j+2*i)%5===0)continue;
        const arc=(k,r)=>[Math.sin(k*TAU/16)*r,.491,1.071+Math.cos(k*TAU/16)*r];
        const r=.138+.019*Math.sin(i*4+j*1.364);
        m.tri(arc(j,r),arc(j+1,r),arc(j+.6,r-.024),0xb5f7e9);
      }
    });
  });
}

// The town square shares its spray with the old district. Keep the
// streams in the cached basin and animate only the glints and droplets.
export function fountainSpray(m,time){
  function drop(x,y,z,r,h,c){
    const a=[x,y-h,z],b=[x,y+h,z];
    m.quad(a,[x+r,y,z],b,[x-r,y,z],c);
    m.quad(a,[x,y,z+r],b,[x,y,z-r],c);
  }
  for(let i=0;i<8;i++){
    const a=(i+.5)*TAU/8,dx=Math.sin(a),dz=Math.cos(a);
    const t=(time*1.84+i*.382)%1,r=.48+t*.593;
    drop(dx*r,1.131+.76*t-1.405*t*t,dz*r,.03,.046,0xf2ffff);
    const spread=1.066+t*.172;
    drop(dx*spread,.488+t*(1-t)*.58,dz*spread,.019,.031,0xa6ffff);
    const lift=(time*1.57+i*.618)%1;
    drop(dx*.27*lift,1.63+lift*(.92-lift),dz*.27*lift,.022,.038,0xd5ffff);
  }
}
