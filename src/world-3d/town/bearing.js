import {finish,surface} from '../../preview-3d/surfaces.js';
import {sides,rigid} from '../../preview-3d/models/figure.js';
import {shade} from '../creatures/shapes.js';
import {cargo} from './cargo.js';

// Half-span of the rim, underside, depth of grip, height at rest. These
// are measured on the carried model before applying the resident scale.
const sizes={
  satay:[.235,-.093,.034,.596],parcels:[.235,-.093,.034,.534],
  jars:[.277,-.126,.032,.551],cakes:[.257,-.119,.013,.58],
  parcel:[.241,-.156,.033,.583],toolbox:[.242,-.154,.067,.597],
  bricks:[.236,-.106,.035,.481],timber:[.232,-.121,.048,.47],
  beam:[.258,-.073,.01,.549],ingot:[.251,-.076,.031,.442],
  ledger:[.145,-.126,.009,.549],net:[.242,-.092,.011,.572],batik:[.266,-.096,.016,.574],
  cloth:[.227,-.105,.014,.548],wheel:[.184,-.074,.002,.562],
  vase:[.159,-.059,.032,.548],tea:[.156,-.081,.022,.616],
  fish:[.149,-.077,.038,.55],mee:[.19,-.045,.04,.568],
  coffee:[.18,-.049,.044,.533],latex:[.18,-.048,.047,.491],
};
const fine=new Set(['wheel','cloth','batik','ledger','net']);
const tray=new Set(['cakes','satay','parcels','jars']);
const heavy=new Set(['ingot','toolbox','bricks','timber','beam','parcel']);
const fallback=[.235,-.083,.047,.544];

function cradle(m,d,c,flat,pinch){
  // Palm against the rim, short fingers bending under the load, thumb
  // resting on top. A ledger or cloth calls for a shallower pinch.
  const crease=shade(c,.721),knuckle=shade(c,1.076);
  surface(m,finish.skin,()=>{
    m.ellipsoid(0,.014,-.038,.063,.071,.084,c,11,6);
    if(m.coarse===2)return;
    const count=m.coarse?3:4;
    for(let j=0;j<count;j++){
      const v=j/(count-1),z=.124*v-.062;
      const r=m.coarse?.027:.022;
      const h=pinch?.056:0;
      const pt=(x,y,o,r,col)=>[x*d,y+h,z+o,r,col];
      m.sweep([pt(.035,.026,-.026,r,crease),pt(.027,.002,-.011,r*1.15,knuckle),
        pt(.003,-.02,.008,r,c),pt(-.039,-.021,.014,r,c),
        pt(-.079+.013*v,-.007,.011,r*.741,c),pt(-.092+.013*v,.006,.009,.005,crease)],m.coarse?5:8,true);
    }
    const height=flat?.072:pinch?.142:.105;
    m.sweep([[.041*d,.016,-.026,.034,crease],[.036*d,height*.61,.002,.036,c],
      [.019*d,height,.034,.031,knuckle],[-.018*d,height+.007,.04,.025,c],
      [-.048*d,height,.036,.009,crease]],m.coarse?6:9,true);
  });
}

export function bearing(m,s,p,greeting,arm){
  const k=s.trade;
  const [span,base,depth,y0]=sizes[k]||fallback;
  const factor=1.116,large=heavy.has(k),pinch=fine.has(k),level=tray.has(k);
  const shift=Math.sin(p.t*1.366+.237*y0);
  const dir=s.id.length%2?1:-1;
  const turn=pinch?.261*dir:large?.174*dir:.088*dir;
  const yaw=turn+.041*shift-.056*p.step;
  const roll=(large?.093:level?.014:.047)*dir+.021*shift+(p.calling?-.182:0);
  const x=greeting?-.178:(large?.059:.029)*dir+.011*shift;
  const y=y0+.01*Math.cos(p.t*2.471)-.015*p.walk;
  const z=pinch?.492:large?.561:.614;
  const c=Math.cos(yaw),a=Math.sin(yaw),cr=Math.cos(roll),sr=Math.sin(roll);
  function place(u,v,w){
    const dx=cr*u-sr*v;
    return [x+dx*c+w*a,y+u*sr+v*cr,z+w*c-dx*a];
  }
  for(const d of sides){
    if(greeting&&d===1){arm(d,greeting,true);continue;}
    const support=greeting&&d<0;
    const u=support?-.087:d*(span*factor+.033);
    const v=base*factor-(support?.056:.014);
    const w=depth*factor;
    const grip=place(u,v,w);
    arm(d,grip,false,true);
    m.group(...grip,yaw,()=>rigid(m,'bearing/'+s.skin+'/'+d+'/'+Number(level)+'/'+Number(pinch&&!support),
      b=>cradle(b,d,s.skin,level,pinch&&!support),m.coarse),1,0,roll+(support?.854:0));
  }
  m.group(x,y,z,yaw,()=>rigid(m,'load/'+s.id,b=>cargo(b,s),m.coarse),factor,0,roll);
}
