import { finish, surface } from '../surfaces.js';
import { wash } from './wash.js';
import { Mesh } from '../mesh.js';

export const ink=0x211b32, skin=0xffedc2, pearl=0xfff8e5, brass=0xad592c, gold=0xffbd32, gleam=0xffed95;
export const leather=0x733627, silver=0xc7dcf0, steel=0x577299;
export const sides=[-1,1], tau=Math.PI*2;

// Ready-to-draw parts live in a bounded LRU. Switching through the entire
// roster on a phone must not retain 57 highly detailed outfits in RAM.
const parts=new Map();
let floats=0;
export function rigid(m,key,draw) {
  // Lair colours belong to the whole animal, including cached heads,
  // armour and wings. Never reuse a different species' painted parts.
  if(m.paint) key+='/wash/'+m.paint.id;
  if(m.material)key+='/surface/'+m.material;
  let data=parts.get(key);
  if (!data) {
    const part=new Mesh();
    part.paint=m.paint;
    part.material=m.material;part.swatches=m.swatches;
    draw(part);
    wash(part,key);
    data=part.copy();
    floats+=data.length;
    while (floats>3200000 && parts.size) {
      const oldest=parts.keys().next().value;
      floats-=parts.get(oldest).length;
      parts.delete(oldest);
    }
  } else parts.delete(key);
  parts.set(key,data);
  m.append(data);
}

export function bead(m,x,y,z,r,c) { m.ellipsoid(x,y,z,r,r,r,c,7,4); }
export function stroke(m,points,r,c,n=6,round=false) {
  for (let i=1;i<points.length;i++) m.rod(...points[i-1],...points[i],r,c,n);
  if (round) for (const pt of points) bead(m,...pt,r,c);
}
export function loop(m,x,y,z,rx,ry,r,col,n=16) {
  const pts=Array.from({length:n+1},(_,i)=>[x+rx*Math.sin(tau*i/n),y+ry*Math.cos(tau*i/n),z]);
  stroke(m,pts,r,col,5);
}
export function badge(m,x,y,z,r,c,points=4) {
  const p=i=>{
    const w=i%2?r*.48:r,a=i*Math.PI/points;
    return [x+Math.sin(a)*w,y+Math.cos(a)*w,z];
  };
  for (let i=0;i<points*2;i++) m.tri(p(i+1),p(i),[x,y,z+r*.36],i%2?c:gleam);
}

const shape=[
  [.123,0,0,0xd3864c],[.16,.155,.147,0xe3a163],[.22,.246,.222,0xf3bc78],
  [.32,.333,.287,0xffd990],[.49,.407,.357,skin],[.68,.445,.39,skin],
  [.83,.446,.392,pearl],[1.0,.423,.375,pearl],[1.14,.387,.35,pearl],
  [1.26,.33,.31,pearl],[1.36,.257,.235,pearl],[1.432,.159,.144,pearl],
  [1.471,.068,.065,pearl],[1.48,0,0],
];

// Place each brush mark on the actual curved surface, including the cheeks
// at the edges of the face. Nothing floats in front of the nose on rotation.
function face(x,y,extra=.01) {
  const k=shape.findIndex(r=>r[0]>y);
  const [ay,ax,az]=shape[k-1], [by,bx,bz]=shape[k];
  const t=(y-ay)/(by-ay),u=x/(ax+(bx-ax)*t);
  return [x,y,(az+(bz-az)*t)*Math.sqrt(Math.max(0,1-u*u))+extra];
}
function dot(m,x,y,a,b,c,z=.012) {
  const pt=i=>face(x+Math.cos(i*tau/16)*a,y+Math.sin(i*tau/16)*b,z);
  for (let i=0;i<16;i++) m.tri(face(x,y,z+.003),pt(i),pt(i+1),c);
}
// Apply blush on the pear-shaped face with a radial colour falloff. Equal
// normals across the rings avoid hard sticker edges under raking light.
function blush(m,side,hurt) {
  const inks=hurt?[0xff6f5d,0xff7967,0xff9178,0xffae8e]:[0xff8792,0xff9294,0xffa294,0xffbe9f];
  const emit=(r,i)=>{
    const a=i*tau/24,t=r/3;
    const x=side*.247+.091*t*Math.cos(a),y=.97+.071*t*Math.sin(a);
    const [u,v,w]=face(x,y,.007+.008*(1-t*t));
    m.vertex(u,v,w,x/.172,.21,w/.143,inks[r]);
  };
  for(let j=0;j<3;j++)for(let i=0;i<24;i++){
    emit(j,i);emit(j+1,i);emit(j+1,i+1);
    if(j){emit(j,i);emit(j+1,i+1);emit(j,i+1);}
  }
}
function expression(m,hurt,brim,driver) {
  m.lathe(shape,38,true,true);
  // Warmth where the little face meets the collar and the soft cast
  // shadow immediately below a hat. Leave the eyes and smile untouched.
  const v=m.data;
  for(let i=0;i<m.count*9;i+=9){
    const x=Math.abs(v[i]),y=v[i+1];
    const collar=Math.max(0,1-Math.abs(y-.776)*5.35);
    const side=Math.max(0,Math.min(1,(x-.174)*4.1));
    const top=Math.max(0,Math.min(1,(y-1.057)*3.94));
    const shade=brim*(.14*top+.076*side)+.123*collar;
    // The ivory in the portraits turns to peach around the temples.
    const amber=Math.min(1,Math.max(0,(1.48-y)*1.62));
    v[i+6]*=1-.51*shade;
    v[i+7]*=.995-.061*amber-.93*shade-.077*side;
    v[i+8]*=.927-.183*amber-.964*shade-.139*side;
  }
  const fill=hurt?0xff7659:0xff9290;
  stroke(m,[face(0,1.184),face(0,1.25),face(0,1.307)],.023,ink,7,true);
  stroke(m,[face(-.058,1.251),face(.058,1.251)],.021,ink,7,true);
  for (const d of sides) {
    const eye=[];
    for (let i=-4;i<=4;i++) {
      const a=i*Math.PI/9;
      eye.push(face(d*.158+.075*Math.sin(a),1.05+.067*Math.cos(a)));
    }
    stroke(m,eye,.022,ink,7,true);
    if(driver){
      dot(m,d*.246,.964,.076,.068,ink);
      dot(m,d*.246,.966,.058,.051,fill,.017);
    } else blush(m,d,hurt);
    for (let i=-1;i<=1;i++) {
      const x=d*.245+i*.034;
      stroke(m,[face(x-.011,.952,.021),face(x+.013,.985,.021)],.0065,0xf86b88,4);
    }
    dot(m,d*.219,.998,.018,.011,0xffd4ca,.022);
  }
  // A scooped upper lip, wine-coloured mouth cavity and pink tongue.
  for (const layer of [0,1,2]) {
    const pt=(u,low)=>{
      const curve=Math.sqrt(Math.max(0,1-u*u));
      const x=u*[.097,.076,.059][layer];
      const y=[1.02,1,.934][layer]-(low?[.154,.113,.041][layer]:[.014,.011,-.013][layer])*curve;
      return face(x,y,.016+.006*layer);
    };
    for (let i=-7;i<7;i++) {
      const a=i/7,b=(i+1)/7;
      m.quad(pt(a,true),pt(b,true),pt(b,false),pt(a,false),[ink,0x8d2345,0xff7580][layer]);
    }
  }
  dot(m,-.021,.932,.018,.008,0xffbbad,.036);
}
export function smile(m,hurt=0) {
  const p=m.sleeve;
  const brim=m.attire?.helmPattern||p?.cut==='field'||p?.ceremonial||p?.id==='pistoler'?1:
    p?.id==='novice'||p?.id==='monk'||!p?0:.65;
  const driver=p?.id==='grab_driver';
  rigid(m,(hurt>.15?'blush/':'smile/')+brim+(driver?'/driver':''),part=>surface(part,finish.skin,()=>expression(part,hurt>.15,brim,driver)));
}

export function boots(m,stride,walking,bare=false,draw=null) {
  for (const d of sides) {
    const phase=Math.max(0,d*walking);
    const gait=phase*(.106+.016*phase);
    const stance=m.stance;
    const front=d===stance?.lead;
    const pivot=front?0:stance?.pivot||0;
    const roll=front?0:stance?.heel||0;
    const kick=front&&stance?.kick;
    const drive=kick?.drive||0,chamber=kick?.chamber||0;
    const z=d*(.035*(1-Math.abs(stride))*(1-(stance?.z?1:0))+stride*.181)*(1-(kick?.balance||0))+(stance?.z||0)*(front?1:-.664)+.046+.184*chamber+.577*drive;
    const step=gait+(front?stance?.raise||0:roll*.115)+.147*chamber+.32*drive;
    const pitch=-.34*phase*stride*d+roll+.403*chamber-1.201*drive;
    const x=d*(.166+(stance?.wide||0)-.097*drive);
    if(kick&&kick.lift>.006) {
      const hip=[.129*d-.097*d*kick.balance,.216,.063];
      const knee=[.148*d-.077*d*drive,.183+.207*chamber+.172*drive,.113+.196*chamber+.243*drive];
      const ankle=[x,.088+step+.078*Math.cos(pitch)+.044*Math.sin(pitch),
        z+.078*Math.sin(pitch)-.044*Math.cos(pitch)];
      m.curve([[...hip,.112,bare?skin:ink],[...knee,.098,bare?skin:ink],
        [...ankle,.076,bare?skin:pearl]],11);
    }else{
      // Keep a continuous line from hip to boot through a deep lunge.
      const trouser=bare?skin:m.attire?.greaves?.shadow??m.sleeve?.shadow??ink;
      const knee=.039+z*.42+.044*phase;
      m.sweep([[d*.141,.318,0,.105,trouser],[d*.153,.251+step*.64,knee,.098,trouser],
        [x,.174+step,z-.021,.084,trouser],[x,.098+step,z-.034,.074]],10);
    }
    m.group(x,.088+step,z,d*(.111+pivot),()=>{
      if(draw&&!bare)return draw(d);
      m.ellipsoid(0,-.026,0,.132,.06,.172,bare?0xca8959:ink,12,6);
      m.ellipsoid(0,.007,.004,.129,.081,.168,bare?skin:0xa65538,12,6);
      if (!bare) {
        m.frustum(0,.063,-.038,.095,.099,.13,leather,10);
        m.frustum(0,.103,-.038,.114,.115,.031,brass,10);
        m.block(0,.07,.091,.087,.041,.026,gold,.008);
      }
    },1,pitch);
  }
}
