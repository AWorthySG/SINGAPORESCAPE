import { enamel, surface } from '../surfaces.js';
import { portrait, portraitFit } from './atelier/form.js';
import { mascot } from './mascot.js';
import { wash } from './wash.js';
import { Mesh } from '../mesh.js';
import { ModelCache } from '../modelCache.js';

export const ink=0x211b32, skin=0xffedc2, pearl=0xfff8e5, brass=0xad592c, gold=0xffbd32, gleam=0xffed95;
export const leather=0x733627, silver=0xc7dcf0, steel=0x577299;
export const sides=[-1,1], tau=Math.PI*2;

// Ready-to-draw parts live in a bounded LRU. Switching through the entire
// roster on a phone must not retain 57 highly detailed outfits in RAM.
const parts=new ModelCache();
// The cached copy owns its exact-size arrays. Reuse just two small work
// meshes, so a new wave of outfits doesn't allocate 288 KiB per part.
// Taking a builder out of the pool also makes nested parts independent.
const builders=[];
let floats=0;
export function rigid(m,key,draw,detail=0) {
  if(detail)key+='/lod/'+detail;
  // Lair colours belong to the whole animal, including cached heads,
  // armour and wings. Never reuse a different species' painted parts.
  if(m.paint) key+='/wash/'+m.paint.id;
  if(m.material)key+='/surface/'+m.material;
  if(m.tailored)key+='/wear';
  let data=parts.get(key);
  if (!data) {
    const part=builders.pop()||new Mesh();
    part.coarse=detail||undefined;
    part.paint=m.paint;part.tailored=m.tailored;
    part.material=m.material;part.swatches=m.swatches;
    draw(part);
    wash(part,key);
    data=part.copy();
    if(builders.length<2&&part.data.length<=9*32768){
      part.reset();
      builders.push(part);
    }
    floats+=data.length;
    while (floats>3200000 && parts.size) floats-=parts.shift().length;
    parts.set(key,data);
  }
  m.append(data);
}

export function bead(m,x,y,z,r,c) { m.ellipsoid(x,y,z,r,r,r,c,7,4); }
export function stroke(m,points,r,c,n=6,round=false) {
  for (let i=1;i<points.length;i++) m.rod(...points[i-1],...points[i],r,c,n);
  if (round) for (const pt of points) bead(m,...pt,r,c);
}
export function loop(m,x,y,z,rx,ry,r,col,n=16) {
  if(m.fauna&&m.coarse){
    // A continuous hoop has no hidden end caps between links.
    n=Math.min(n,m.coarse===2?6:9);
    m.sweep(Array.from({length:n+1},(_,i)=>[x+rx*Math.sin(tau*i/n),y+ry*Math.cos(tau*i/n),z,r,col]),5);
    return;
  }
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

// Keep the brow below the brim, including from the raised gameplay camera.
function brimHeight(m) {
  if(m.attire?.helmPattern&&m.sleeve?.headwear!=='work')return 1;
  switch(m.sleeve?.hat){
    case 'bare':case 'wreath':case 'pencil':case 'flower':case 'daisy':
    case 'curl':case 'curls':case 'part':case 'tuft':case 'bun':
    case 'comb':case 'quiff':case 'headphones':case 'agent':case 'clerk':case 'manager':
    case 'pins':case 'bow':return 0;
    case 'hood':case 'ribbon':case 'sunglasses':case undefined:return .54;
    default:return 1;
  }
}
export function smile(m,hurt=0,brim=brimHeight(m)) {
  // Use separate caches for the player's portrait and the two crowd sizes.
  // A visitor crossing the horizon must never change the local player's face.
  const detail=m.coarse===2?2:m.coarse?1:0;
  const broad=portraitFit(m);
  rigid(m,(hurt>.15?'blush/':'smile/')+brim+'/'+detail+(broad?'/portrait':''),part=>{
    mascot(part,hurt>.15,brim,'smile',detail);
    if(broad)portrait(part);
  });
}

// On a one-piece mascot the pivot sits inside the collar. The cap,
// forehead mark and smile have to rock together, including under armour.
export function crown(m,yaw,nod,level,offset,draw) {
  if(!nod&&!level)return m.group(0,offset,0,yaw,draw);
  m.group(0,.793,0,yaw,()=>m.group(0,offset-.793,0,0,draw),1,nod,level);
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
    const place=front?stance?.z||0:-(stance?.rearZ??((stance?.z||0)*.664));
    // Rock the trailing boot around its toe. Neither a lunge nor the
    // follow-through translates the planted sole.
    const moved=front?stance?.frontWidth:stance?.backWidth;
    const lift=front?stance?.raise:stance?.backLift;
    const idle=moved!=null?1-moved:stance?.z?0:1;
    const toe=front?stance?.toe||0:0;
    let z=d*(.035*(1-Math.abs(stride))*idle+stride*.181)*(1-(kick?.balance||0))+
      place+.046+.184*chamber+.577*drive+.151*(1-Math.cos(roll))+.062*Math.sin(roll);
    let step=gait+(lift||0)+.134*Math.sin(roll)+.147*chamber+.32*drive;
    const pitch=-.34*phase*stride*d+roll+(front?stance?.frontPitch||0:0)+.403*chamber-1.201*drive;
    const uniform=!bare&&!m.sleeve?.look&&!m.attire?.footwear&&!m.attire?.greaves&&m.sleeve;
    const soft=uniform&&m.sleeve.id==='novice';
    let x=d*((soft?.137:uniform?.153:.166)+ (stance?.wide||0)*(moved??1)-.097*drive);
    let yaw=d*(.111+pivot+toe);
    if(stance?.form&&!stance.kick){
      // Transform about a point on the outsole, including the lateral
      // displacement when the trailing leg pivots. Without the X term
      // a turning boot skates sideways at the moment it takes the weight.
      const angle=front?0:d*(stance.peel||0);
      const a=yaw+angle,ball=soft?.108:.136,depth=.082;
      const contact=ball*Math.cos(roll)-depth*Math.sin(roll);
      const heel=ball*Math.sin(roll)+depth*(Math.cos(roll)-1);
      x+=ball*Math.sin(yaw)-contact*Math.sin(a);
      z+=ball*Math.cos(yaw)-contact*Math.cos(a)-.151*(1-Math.cos(roll))-.062*Math.sin(roll);
      step+=heel-.134*Math.sin(roll);
      yaw=a;
    }
    if(kick&&kick.lift>.006) {
      const hip=[.129*d-.097*d*kick.balance,.216,.063];
      const knee=[.148*d-.077*d*drive,.183+.207*chamber+.172*drive,.113+.196*chamber+.243*drive];
      const ankle=[x,.088+step+.078*Math.cos(pitch)+.044*Math.sin(pitch),
        z+.078*Math.sin(pitch)-.044*Math.cos(pitch)];
      m.curve([[...hip,.112,bare?skin:ink],[...knee,.098,bare?skin:ink],
        [...ankle,.076,bare?skin:pearl]],11);
    }else if(soft){
      // The little oval feet tuck under the body at rest. Only expose a
      // rounded ankle as the foot reaches out for a step or a lunge.
      surface(m,enamel.ivory,()=>m.sweep([
        [d*.084+(stance?.hipX||0),.247,.014+(stance?.hipZ||0),.063,0xf7be81],
        [d*.094+(stance?.hipX||0)*.57,.182+step*.62,z*.48+.63*(stance?.hipZ||0),.061,0xf9ce93],
        [x*.93,.109+step,z-.018,.046,0xffedc2],[x,.067+step,z,.041]],10,true));
    }else{
      // Keep a continuous line from hip to boot through a deep lunge.
      const trouser=bare?skin:m.attire?.greaves?.shadow??m.sleeve?.shadow??ink;
      const knee=.039+z*.42+.044*phase-.572*(stance?.hipY||0);
      m.sweep([[d*.141+(stance?.hipX||0),.318+(stance?.hipY||0),stance?.hipZ||0,.105,trouser],
        [d*.153+(stance?.hipX||0)*.59,.251+step*.64+.371*(stance?.hipY||0),knee+.6*(stance?.hipZ||0),.098,trouser],
        [x,.174+step,z-.021,.084,trouser],[x,.098+step,z-.034,.074]],10);
    }
    m.group(x,.088+step,z,yaw,()=>{
      if(draw&&(!bare||m.sleeve?.look===3))return draw(d);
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
