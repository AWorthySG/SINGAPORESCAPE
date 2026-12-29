import {mitten} from '../../preview-3d/models/hands.js';
import {sides,rigid,skin} from '../../preview-3d/models/figure.js';
import {cargo} from './cargo.js';

// Half-span of the rim, underside, depth of grip, height at rest. These
// are measured on the carried model before applying the resident scale.
const sizes={
  satay:[.235,-.093,.034,.596],parcels:[.235,-.093,.034,.534],
  jars:[.277,-.126,.032,.551],cakes:[.257,-.119,.013,.58],
  parcel:[.241,-.156,.033,.583],toolbox:[.242,-.154,.067,.517],
  bricks:[.236,-.106,.035,.481],timber:[.232,-.121,.048,.47],
  beam:[.258,-.073,.01,.549],ingot:[.251,-.076,.031,.442],
  ledger:[.145,-.126,.009,.549],net:[.242,-.092,.011,.572],batik:[.266,-.096,.016,.574],
  cloth:[.227,-.105,.014,.548],wheel:[.184,-.074,.002,.562],
  vase:[.159,-.059,.032,.548],tea:[.156,-.081,.022,.616],
  fish:[.149,-.077,.038,.55],mee:[.19,-.045,.04,.568],
  pineapple:[.19,-.091,.041,.362],leaves:[.22,-.106,.042,.457],
  coffee:[.18,-.049,.044,.533],latex:[.18,-.048,.047,.491],
};
const fine=new Set(['wheel','cloth','batik','ledger','net']);
const tray=new Set(['cakes','satay','parcels','jars']);
const heavy=new Set(['ingot','toolbox','bricks','timber','beam','parcel']);
const fallback=[.235,-.083,.047,.544];

export function bearing(m,s,p,greeting,arm){
  const k=s.trade;
  const [span,base,depth,y0]=sizes[k]||fallback;
  const factor=k==='pineapple'?1:1.116,large=heavy.has(k),pinch=fine.has(k),level=tray.has(k);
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
    m.group(...grip,yaw,()=>rigid(m,'bearing/'+d,
      b=>mitten(b,d,skin),m.coarse),pinch?.87:1,0,roll+(support?.854:d*.317));
  }
  m.group(x,y,z,yaw,()=>rigid(m,'load/'+s.id,b=>cargo(b,s),m.coarse),factor,0,roll);
}
