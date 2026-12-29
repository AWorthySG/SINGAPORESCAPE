import {surface,finish} from '../../preview-3d/surfaces.js';
import {piping,sheet} from '../../preview-3d/modelling.js';
import {badge,bead,brass,gold,gleam,ink,pearl,sides,tau} from '../../preview-3d/models/figure.js';
import {flower} from '../../preview-3d/models/headwear.js';
import {shade} from '../creatures/shapes.js';

// The underside is visible from street level. Brim and crown meet on a
// separate band so even a headscarf can tuck in under the weave.
export function strawHat(m,s){
  const palm=s.cap==='conical',sun=s.cap==='sunhat';
  const w=palm?.627:sun?.691:.653;
  const h=palm?1.355:sun?1.326:1.305;
  const top=sun?1.748:palm?1.669:1.724;
  const col=palm?0xe4a654:sun?0xd79448:0xe7ae5b;
  const tape=palm?shade(s.trim,.635):sun?0x713039:0x6b3726;
  const at=(u,v,y=0)=>{
    const a=u*tau,x=Math.sin(a),z=Math.cos(a);
    const r=w*(1-v)*(1+.006*Math.cos(a*14));
    const crown=sun?.756*(1-Math.pow(1-v,3))+.244*v:
      palm?.14*(1-Math.pow(1-v,5))+.86*v:Math.min(.964,Math.max(0,(v-.219)*1.61))+.036*v;
    const brim=sun?.193:palm?.056:.097;
    return [r*x,h+crown*(top-h)+brim*(1-v)*(1-v)*(.533*z-.223*x+.081*Math.sin(4*a))+y,r*z*(sun?.954:.928)];
  };
  surface(m,finish.cane,()=>{
    const slices=m.coarse?18:36;
    sheet(m,(u,v)=>at(u,v,-.021),slices,6,shade(col,.651),true);
    sheet(m,(u,v)=>at(u,v),slices,m.coarse?5:18,
      (u,v)=>shade(col,1-.096*Math.cos(50*v+Math.sin(4*u))+.055*Math.sin(111*u)));
    piping(m,u=>at(u,.003,-.009),slices,.019,tape,7);
    piping(m,u=>at(u,.04),slices,.006,0xffdc89,5);
    if(!m.coarse)for(let j=0;j<14;j++)piping(m,t=>at(j/14,.079+t*(palm?.807:.194),.005),palm?6:2,
      .005,palm?0xa5532a:0xb67140,4);
    if(!palm) {
      sheet(m,(u,v)=>at(u,.262+v*.086,.009),slices,3,tape);
      piping(m,u=>at(u,.347,.009),slices,.008,shade(tape,1.38),5);
    } else {
      const p=at(0,1);
      m.frustum(...p,.055,.011,.031,tape,9);
      for(const d of sides)m.curve([[.421*d,1.36,.043,.012,tape],[.383*d,1.169,.117,.012],
        [.31*d,.981,.174,.012],[.19*d,.834,.167,.009]],6);
    }
  });
  if(s.cap==='straw'){
    m.group(-.322,1.417,.348,-.493,()=>{
      surface(m,finish.leaf,()=>{
        for(const k of sides)m.group(.067*k,.033,0,0,()=>{
          m.ellipsoid(.071*k,0,0,.121,.053,.024,0x41702e,9,4);
          m.rod(0,0,.016,.162*k,0,.02,.007,0x98aa31,5);
        },1,0,k*.61);
      });
      flower(m,0,.037,.018,.128,0xc8243c);
      flower(m,-.108,.032,.026,.073,0xf45f4c);
    });
  }
}

const badges={
  johor_bahru:[4,0xe5332f,0xfdda52],melaka:[5,0x2a4f9d,0xffce44],
  george_town:[6,0xf95727,0x9ef6dc],batam:[8,0xe53337,0xffb93c],
  tanjung_pinang:[3,0x04b096,0xfaca49],pekanbaru:[7,0x906acf,0xfed455]
};
export function colours(s) {
  const name=s.id.replace(/^watch_(village_)?/,'').replace(/_(warden|scout|boat)$/,'');
  return badges[name]||[4,s.trim,gold];
}

export function badgePin(m,s,w){
  const [n,jewel,petal]=colours(s);
  m.group(0,0,0,0,()=>{
    m.ellipsoid(0,0,0,1,1,.291,shade(s.cloth,.67),12,6);
    if(m.coarse)badge(m,0,0,.311,.816,gold,n);
    else{
      for(let i=0;i<n;i++)m.group(0,0,.251,0,()=>{
        m.ellipsoid(0,.584,0,.142,.31,.129,petal,8,4);
      },1,0,tau*i/n);
    }
    bead(m,0,0,.288,.348,brass);
    bead(m,0,0,.423,.274,jewel);
    if(!m.coarse)bead(m,-.073,.119,.629,.079,pearl);
  },w);
}

export function crest(m,s){
  const base=s.trim;
  surface(m,finish.metal,()=>{
    m.lathe([[1.584,.071,.083,ink],[1.635,.094,.11,brass],[1.66,.082,.088,gold],
      [1.702,.056,.06,brass],[1.722,.073,.074,gleam]],13,true);
  });
  surface(m,finish.feather,()=>{
    const side=s.id.includes('village_')?1:-1;
    const at=(t,u,o=0)=>{
      const f=Math.sqrt(Math.max(0,Math.sin(Math.PI*t)));
      const w=(u-.5)*.178*f+.009*Math.sin(17*t);
      return [side*(.672*t+.047*t*t),1.696+.229*Math.sin(2.771*t)-.318*t*t*t+w,
        -.008-.467*t+.063*f+.104*t*w+.068*f*Math.sin(Math.PI*u)+o];
    };
    for(const d of sides){
      const c=d===1?base:shade(base,.77);
      sheet(m,(t,u)=>at(t,u,d<0?-.027:0),14,4,(t,u)=>shade(c,.843+.223*u+.09*Math.sin(12*t)),d*side<0);
    }
    piping(m,t=>at(t,.502,.004),15,t=>.019-.016*t,shade(base,1.28),6);
    if(!m.coarse)for(const d of sides)for(let j=1;j<=7;j++){
      const a=j*.109;
      piping(m,t=>at(a+t*.112,.5+d*t*.55,.006),4,t=>.009*(1-t)+.001,
        shade(base,j%2===0?1.24:.804),4);
    }
  });
}

export function bandana(m,s){
  const scout=s.cap==='braid',colour=s.trim;
  const at=(u,v,offset=0)=>{
    const a=(u-.5)*tau,x=Math.sin(a),z=Math.cos(a),r=.474+offset-.014*v+.013*Math.sin(Math.PI*v)+.003*Math.sin(13*u+7*v);
    const top=v**5,edge=r-.037*top-.03*Math.max(0,-z)*top;
    return [x*edge,1.248+.127*v-.043*x+.025*Math.sin(a*2)*v,z*.887*edge];
  };
  sheet(m,at,m.coarse?22:40,7,(u,v)=>shade(colour,.826+.241*v+.113*Math.sin(12*v+13*u)));
  if(!m.coarse){
    for(const v of [.153,.862])piping(m,u=>at(u,v,.004),38,.0047,shade(colour,1.328),4);
    for(let j=-6;j<=6;j++)piping(m,t=>at(.5+(j+.671*t)*.024,.153,.009),2,.0042,gleam,4);
  }
  for(const v of [0,1])piping(m,u=>at(u,v),24,v?.009:.012,v?shade(colour,1.21):shade(colour,.57),5);
  m.group(-.404,1.318,-.106,-1.41,()=>{
    for(const d of sides){
      const ribbon=(t,v)=>[-.227*t,.187*d*t-.135*t*t+(v-.5)*(.079+.069*t),.044+.192*t+.058*Math.sin(4*t+v+d)];
      sheet(m,ribbon,7,3,(t,v)=>shade(colour,.72+.31*Math.sin(v*3.14)),true);
      piping(m,t=>ribbon(t,.931),6,.008,scout?gold:shade(s.cloth,1.047),5);
    }
    m.ellipsoid(0,0,0,.099,.064,.102,colour,9,5);
  });
  if(scout) {
    m.group(...at(.419,.537,.017),-.55,()=>badgePin(m,s,.118));
    for(let j=0;j<5;j++)bead(m,...at(.485+j*.044,.565,.008),.019,j%2?gold:gleam);
  }else if(s.cap!=='goggles'){
    for(let j=-4;j<=4;j++){
      m.group(...at(.5+.039*j,.516,.008),j*.245,()=>{
        m.group(0,0,0,0,()=>m.block(0,0,0,.046,.046,.009,gold,.006),1,0,.756);
      });
    }
  }
}
