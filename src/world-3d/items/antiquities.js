import {sides,shade,bead,loop,stroke,brass,teak,wood,gold,
  jade,pearl} from './materials.js';
import {coil} from './relics.js';
import {part} from './pieces.js';
import {imprint} from './imprints.js';
import {resin} from './timber.js';

const glazes={
  melaka_sherd:[0xecf0d9,0x0e459f,'flower',2.429],
  indigo_shard:[0xfdf4ea,0x2b48b6,'wave',1.741],
  kiln_sherd:[0xb34921,0x83842e,'reed',1.738],
  pottery_shard:[0xc36833,0x893416,null,2.009],
  celadon_shard:[0x7db89f,0x366c57,'leaf',1.474],
  porcelain_shard:[0xfff9dc,0x3664ac,'bird',1.916],
};
const other=new Set(['batam_copper_wire','glazed_tile_fragment','old_coin','bronze_fragment',
  'sunken_trinket','jade_bead','ship_nail','rift_amber','gold_leaf']);
export const excavated=id=>other.has(id)||Object.hasOwn(glazes,id);

function sherd(m,id){
  const [c,a,k,span]=glazes[id];
  const n=id==='kiln_sherd'?7:id==='pottery_shard'?5:id==='celadon_shard'?8:12;
  m.group(0,0,-.231,0,()=>{
    const pt=(i,ins,y)=>{
      const t=span*(i/n-.5);
      const h=.075*Math.abs(Math.sin(i*1.07+span))+.156*Math.abs(2*i/n-1)+
        .19*(.5+.5*Math.sin(i*.61+span*2+id.length));
      const radius=.295+.18*y-ins*.05;
      return [radius*Math.sin(t),h+(.58-h)*y,radius*Math.cos(t)];
    };
    for(let i=0;i<n;i++){
      for(const inner of [0,1]){
        m.quad(pt(i,inner,0),pt(i+1,inner,0),pt(i+1,inner,.881),pt(i,inner,.881),inner?shade(c,.873):c);
        m.quad(pt(i,inner,.881),pt(i+1,inner,.881),pt(i+1,inner,1),pt(i,inner,1),a);
      }
      for(const y of [0,1])m.quad(pt(i,0,y),pt(i+1,0,y),pt(i+1,1,y),pt(i,1,y),y?a:0xbf8a62);
      if(i%2===0&&k)bead(m,...pt(i,0,.932),.011,pearl);
    }
    for(const i of [0,n])m.quad(pt(i,0,0),pt(i,1,0),pt(i,1,1),pt(i,0,1),0xc99568);
    if(k)m.group(0,.394,.432,0,()=>imprint(m,{motif:k,c:a,accent:a},0,0,0,.098),1,.331);
  },1,0,.087*Math.sin(span*2));
}
function bronze(m){
  const pts=[[-.271,-.247],[.112,-.197],[.337,.037],[.168,.272],[-.068,.174],[-.31,.091]];
  m.group(0,.31,0,0,()=>{
    for(let i=0;i<pts.length;i++){
      const a=pts[i],b=pts[(i+1)%pts.length];
      for(const d of sides)m.tri([...a,d*.054],[...b,d*.054],[0,0,d*.081],i%3?0xa16b34:0x768041);
      m.quad([...a,-.054],[...b,-.054],[...b,.054],[...a,.054],teak);
      m.ellipsoid(a[0]*.862,a[1]*.781,.067,.068,.044,.026,i%2?0x659064:jade,7,4);
    }
  });
}
function foil(m){
  const at=(t,d)=>{
    const a=t*1.257;
    return [.326*Math.sin(a),.316+.193*Math.cos(a)-.313*d,.179*d+.096*Math.sin(a*.55)];
  };
  for(let i=0;i<14;i++){
    const t=i*.304;
    m.quad(at(t,-.516),at(t,.516),at(t+.304,.516),at(t+.304,-.516),i%2?gold:0xffda56);
    m.rod(...at(t,.516),...at(t+.304,.516),.006,brass,5);
  }
}
export function antiquity(m,id){
  if(glazes[id])return sherd(m,id);
  switch(id){
    case 'batam_copper_wire':coil(m,0xe28345);break;
    case 'glazed_tile_fragment':
      m.group(0,.317,0,.154,()=>{
        m.block(0,0,0,.56,.55,.132,0xc1713c,.018);
        m.box(0,0,.069,.553,.549,.021,pearl);
        imprint(m,{motif:'flower',c:0x19828d,accent:0xea8d36},0,0,.089,.219);
        for(const d of sides)for(const f of sides)m.tri([d*.271,f*.273,.094],[d*.149,f*.273,.094],[d*.271,f*.162,.094],0x165159);
        stroke(m,[[-.27,.128,.096],[-.134,.086,.1],[-.167,-.04,.098],[-.084,-.08,.123]],.009,wood);
      },1,-.377,.353);break;
    case 'old_coin':part(m,'cash',0x8f7647);break;
    case 'bronze_fragment':bronze(m);break;
    case 'sunken_trinket':
      loop(m,0,.423,0,.272,.304,.051,brass,15);
      m.ellipsoid(0,.314,0,.266,.256,.073,0x846337,13,6);
      m.ellipsoid(0,.307,.072,.166,.168,.041,0x237d77,11,6);
      for(let i=0;i<14;i++){
        const r=.18+.046*Math.sin(i*1.27),x=r*Math.cos(2.739*i),y=.318+r*Math.sin(i*2.739);
        m.rod(x,y,.054,x,y,.127,.039,i%2?0xe5be7c:0x958267,6);
        m.rod(x,y,.128,x,y,.132,.015,teak,7);
      }
      break;
    case 'jade_bead':
      m.group(0,.31,0,0,()=>{
        m.lathe([[-.153,.083,.083,0x15644b],[-.178,.156,.156,jade],[-.097,.267,.267,0x56bb8a],
          [.039,.29,.29,0x4aa678],[.174,.223,.223,0x55c995],[.193,.098,.098,0x8be8b7],
          [.155,.087,.087,0x176749],[-.154,.083,.083,0x0b402a]],18,true);
        bead(m,-.083,.154,.218,.035,pearl);
      },1,1.18);break;
    case 'ship_nail':
      m.group(-.098,.035,0,.391,()=>{
        m.frustum(0,.347,0,.014,.077,.667,0x915539,4);
        m.block(0,.692,0,.181,.081,.183,teak,.018);
        m.rod(-.046,.736,0,.047,.736,0,.013,wood,5);
        for(let i=0;i<4;i++)bead(m,.039,.392+.051*i,.018,.023,i%2?wood:teak);
      },1,-.116,-.379);break;
    case 'rift_amber':resin(m,id,0x9852d4);break;
    case 'gold_leaf':foil(m);break;
  }
}
