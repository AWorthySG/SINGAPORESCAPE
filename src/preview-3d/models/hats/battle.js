// Open-faced armour for the melee roster. A raised brow gives the forehead
// mark clearance from above. The skirt wraps behind the head, with a hinge
// for each cheek piece and a leather facing visible under the rolled edge.
import {sheet,piping,tint} from '../../modelling.js';
import {finish,surface,tailoring} from '../../surfaces.js';
import {bead,leather,sides,tau} from '../figure.js';
import {battleCrest} from './insignia.js';

// Plate, rim, lining, crown rise, length of cheek piece.
// The Knight, Samurai, Lancer, Gladiator, Berserker, Halberdier and
// Juggernaut already have individual plated designs in headwear.js.
const patterns={
  swordsman:        [0x809bc4,0xe5efff,0xc32238,.327,.332],
  paladin:          [0xffdf90,0xfff9e6,0xa55b20,.34,.316],
  rogue:            [0x594377,0xc2c1eb,0x951e72,.36,.29],
  corsair:          [0x1f5377,0xffc34d,0x152447,.316,.306],
  brawler:          [0xbf672c,0xffd086,0x94321c,.249,.324],
  monk:             [0xb97639,0xffdb7e,0xbe371a,.247,.137],
};

function cheeks(m,d,id,plate,edge,lining,drop){
  const solid=drop>.21,broad=id==='brawler';
  const w=broad?.519:solid?.423:.313;
  // Curved lappets leave both the eyelids and blush clear. Each hinge
  // faces outwards along the crown, including in the rear walking pose.
  const cover=(u,v,off=0)=>{
    const a=1.471+(2*u-1)*w-.099*v+.042*Math.sin(3.14*v);
    const r=.39+.026*Math.sin(v*2.85)+off;
    const y=1.316-drop*v+.087*v*(2*u-1)**2-.021*(u-.5);
    return [d*r*Math.sin(a),y,r*Math.cos(a)];
  };
  const n=m.coarse?6:12;
  sheet(m,cover,n,6,(u,v)=>tint(plate,.7+.39*Math.sin(3.14*u)-.13*v),d>0);
  for(const k of [0,1])piping(m,t=>cover(k,t,.002),6,.012,lining,5);
  piping(m,t=>cover(t,1,.003),n,.014,edge,6);
  if(solid){
    piping(m,t=>cover(t,.829,.004),n,.006,lining,5);
    for(const u of [.235,.742])bead(m,...cover(u,.708,.006),.017,edge);
  }
  const hinge=cover(.389,.22,.012);
  m.group(...hinge,d*1.342,()=>{
    const r=broad?.116:solid?.079:.052;
    m.ellipsoid(0,0,0,r,r,.023,lining,12,5);
    m.ellipsoid(0,0,.017,r*.852,r*.852,.02,edge,12,5);
    m.ellipsoid(0,0,.032,r*.53,r*.53,.014,broad?leather:tint(plate,.72),10,5);
    if(!m.coarse)bead(m,0,0,.046,.013,edge);
  });
}

function nape(m,plate,edge,drop){
  const rows=drop>.24?3:2;
  for(let i=0;i<rows;i++){
    const point=(u,v)=>{
      const a=(u-.5)*3.12,r=.384+.016*i+.028*v;
      return [r*Math.sin(a),1.284-(i+v*1.18)*drop/rows+.063*Math.abs(a),-.935*r*Math.cos(a)];
    };
    sheet(m,point,m.coarse?15:25,4,(u,v)=>tint(plate,.598+.421*v+.047*Math.cos(35*u)));
    piping(m,t=>point(t,.97),24,.009,edge,5);
    if(!m.coarse)for(const u of [.19,.81])bead(m,...point(u,.751),.014,edge);
  }
}

export function battleHelmet(m,id) {
  const pattern=patterns[id];
  if(!pattern)return false;
  const [plate,edge,lining,height,drop]=pattern;
  const ribs=id==='monk'?12:8;
  const fluting=id==='rogue'||id==='monk';
  const n=m.coarse?24:48;
  const point=(a,v,off=0)=>{
    const phi=v*1.570796,rib=Math.cos(a*ribs),c=Math.cos(a);
    const r=.389*Math.cos(phi)+off+(fluting?.014:.006)*Math.sin(phi*2)*rib;
    const high=id==='rogue'?.011*Math.cos(a*3):0;
    return [r*Math.sin(a),1.303+height*Math.sin(phi)+(.027*c+high)*(1-v),.934*r*c-.014*v];
  };
  const brow=(u,v,off=0)=>{
    const a=u*tau,c=Math.cos(a),r=.392+.006*Math.sin(v*Math.PI)+off;
    return [r*Math.sin(a),1.242+.051*c+.086*v-.016*v*c,.935*r*c];
  };
  surface(m,finish.metal,()=>{
    sheet(m,(u,v)=>point(u*tau,v),n,m.coarse?7:14,(u,v)=>tint(plate,
      .919+.102*Math.cos(tau*ribs*u)*Math.sin(Math.PI*v)+.12*v));
    for(let i=0;i<ribs;i++){
      if(m.coarse&&i%2)continue;
      const a=i*tau/ribs;
      piping(m,t=>point(a,.027+.923*t,.004),12,t=>(1-.589*t)*(i?.009:.019),
        i%2?tint(plate,.561):edge,5);
      if(!m.coarse)bead(m,...point(a,.113,.008),.015,edge);
    }
    m.ellipsoid(0,1.303+height,-.013,.071,.023,.068,edge,12,5);
    sheet(m,brow,n,5,(u,v)=>tint(lining,.82+.29*Math.sin(3.142*v)));
    sheet(m,(u,v)=>brow(u,v,-.018),n,2,leather,true);
    for(const k of [0,1])piping(m,t=>brow(t,k),n,.012,k?edge:tint(edge,.798));
    for(let j=0;j<12;j++)if(j%3)bead(m,...brow(j/12,.5,.006),.015,edge);
    nape(m,plate,edge,drop);
    for(const d of sides)cheeks(m,d,id,plate,edge,lining,drop);
    battleCrest(m,id,plate,edge,lining);
  },tailoring);
  return true;
}
