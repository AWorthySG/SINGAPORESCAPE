// Hand-fitted brim, soft crown, peak and lining. Work on the upper curve
// of the mascot rather than translating a complete hat down over its eyes.
import {piping,sheet,tint} from '../../preview-3d/modelling.js';
import {badge,bead,brass,gold,ink,pearl,sides,tau} from '../../preview-3d/models/figure.js';
import {flower,leaves} from '../../preview-3d/models/headwear.js';

const navy=0x17284b,sky=0x3c74bc;
const colours={
  beanie:navy,baker:0xc07432,pillbox:navy,site:pearl,netcap:0x845677,
  rainhat:0x27869d,songkok:0x3a1d2b,beretPink:0xb94183,beretRed:0xdd263d,
  beretStar:0x612685,patrol:0x668426
};

function visor(m,c,rain=false){
  const low=tint(c,.481),high=tint(c,1.151);
  const at=(u,v,b=0)=>{
    const a=(u-.5)*(rain?tau:2.771);
    const x=Math.sin(a),f=Math.cos(a);
    const w=rain?.426:.394;
    const depth=rain?.152:.24*Math.max(0,f)**1.124;
    return [x*(w+v*(rain?.098:.069*f)),
      -.014-.069*x*x-(rain?.121:.038)*v+.021*Math.cos(a*2)*v+b,
      f*(.358+v*depth)];
  };
  const n=m.coarse?14:32;
  sheet(m,at,n,5,(u,v)=>tint(c,.826+.172*v),true);
  sheet(m,(u,v)=>at(u,v,-.023),n,4,low);
  piping(m,t=>at(t,.984,-.009),n,.014,low,6);
  piping(m,t=>at(t,.891,.002),n,.005,high,5);
  if(rain)piping(m,t=>at(t,.15,.003),n,.007,low,6);
}

function sports(m,s,c,h) {
  const {id}=s,back=id==='town_punggol_han'||id==='town_ubin_kenny';
  const stop=id==='town_transit_leena',rain=h==='rainhat',patrol=h==='patrol';
  const jasmine=id==='town_changi_jasmine';
  const dye=jasmine?0xffe2b0:c;
  const rim=tint(c,.646);
  m.group(0,stop?1.355:1.366,-.025,back?2.883:rain?.191:-.127,()=>{
    if(!stop){
      const dome=(u,v,z=0)=>{
        const a=tau*u,b=v*1.57,k=Math.cos(b);
        const ridge=Math.cos(6*a)*.006*k,w=.409+ridge+z;
        return [Math.sin(a)*w*k,.296*Math.sin(b)+.007*Math.sin(3*a)*k,
          Math.cos(a)*k*(.369+ridge+z)];
      };
      sheet(m,dome,m.coarse?18:36,m.coarse?6:12,(u,v)=>tint(dye,.856+.055*Math.cos(u*6*tau)+.157*v));
      if(!m.coarse)for(let j=0;j<6;j++){
        const u=(j+.5)/6;
        piping(m,t=>dome(u,t,.003),11,.006,rain?rim:tint(dye,.798),5);
        m.group(...dome(u-.085,.491,.003),(u-.085)*tau,()=>{
          m.ellipsoid(0,0,0,.018,.019,.007,rim,8,4);
          m.ellipsoid(0,0,.006,.01,.011,.004,ink,7,3);
        },1,-.964);
      }
      if(!rain){
        m.ellipsoid(0,.297,0,.038,.026,.038,rim,10,6);
        m.ellipsoid(0,.304,0,.035,.022,.035,c,10,6);
      }
      if(back){
        m.ellipsoid(0,.036,-.367,.158,.094,.021,rim,15,8);
        m.ellipsoid(0,.035,-.375,.13,.079,.026,ink,15,8);
        m.block(0,.014,-.398,.284,.051,.023,c,.009);
        m.block(-.087,.015,-.414,.051,.053,.016,brass,.006);
        for(const x of [.005,.044,.083])bead(m,x,.014,-.41,.008,ink);
      }
    }
    m.lathe([[-.067,.376,.325,rim],[-.061,.406,.358,rim],[-.014,.42,.366,c],
      [.037,.411,.371,c],[.047,.398,.361,tint(c,1.192)],[.048,.367,.312]],m.coarse?14:28,true,true);
    visor(m,c,rain);
    if(patrol){
      m.group(0,.093,.367,0,()=>{
        m.ellipsoid(0,0,0,.086,.089,.021,brass,11,5);
        m.ellipsoid(0,0,.009,.074,.077,.024,id==='pest_officer'?0xd6251e:0xa9b234,11,6);
        if(id==='pest_officer')badge(m,0,0,.033,.067,pearl,7);
        else leaves(m,0,.003,.041,.468);
      },1,-.305);
    }
  },rain?1.017:1,back?.117:rain?-.071:.064,patrol?.044:0);
  if(stop)flower(m,-.324,1.413,.154,.077,0xff7fa9);
}

function felt(m,h,c){
  const star=h==='beretStar',red=h==='beretRed',baker=h==='baker';
  const shade=tint(c,.531);
  m.group(-.017,1.381,-.044,baker?.244:.376,()=>{
    m.lathe([[-.058,.339,.327,shade],[-.049,.373,.355,shade],[-.017,.381,.352,c],
      [.009,.378,.339,tint(c,1.195)],[.019,.336,.31]],26,true,true);
    const dome=(u,v,z=0)=>{
      const a=tau*u,cs=Math.cos(a),sn=Math.sin(a);
      const roll=Math.cos(Math.PI*(v-.292)*.681);
      const tuck=Math.sin(v*Math.PI)*(.011*Math.cos(8*a+v)+.007*Math.sin(5*a-.2));
      const w=(.458+z+tuck)*roll;
      return [w*sn-.114*v,
        -.039+(.18*v+.077*Math.sin(v*1.91))-.064*sn*(1-v)+.015*cs-.017*Math.sin(3*a)*Math.sin(3.14*v),
        w*.931*cs+.052*cs*(1-v)];
    };
    sheet(m,dome,m.coarse?19:39,m.coarse?7:14,(u,v)=>tint(c,.765+.312*Math.sin(v*2.48)+.051*Math.cos(8*u*tau)));
    // Pull in the crown at the small stem on top.
    sheet(m,(u,v)=>{
      const [x,y,z]=dome(u,1);
      return [x*(1-v)-.114*v,y*(1-v)+.214*v,z*(1-v)];
    },26,3,tint(c,1.103));
    piping(m,u=>dome(u,.185,.002),34,.009,shade);
    if(!m.coarse)for(let j=0;j<6;j++)piping(m,t=>dome(j/6,.257+t*.709,.003),
      11,.0048,tint(c,.865),4);
    if(baker)visor(m,tint(c,.794));
    else m.curve([[-.102,.171,0,.018,shade],[-.11,.231,0,.024,c],[-.137,.281,0,.011]],7);
  },1,baker?.059:-.078,red?-.136:.164);
  if(star){
    m.group(-.245,1.372,.389,-.422,()=>{
      badge(m,0,0,0,.141,brass,5);
      badge(m,0,0,.012,.129,gold,5);
      bead(m,0,0,.024,.039,pearl);
    },1,-.118,-.267);
  }
}

function stitched(m,h,c){
  const baker=h==='netcap',harbour=h==='site',knit=h==='beanie';
  const edge=harbour?0x1a3a61:baker?0xffe6d6:sky,dark=tint(c,.69);
  const front=harbour?.011:knit?.067:.048;
  const at=(u,v,x=0)=>{
    const a=u*tau,f=v*1.559;
    const t=Math.cos(f),g=Math.sin(f);
    const r=(.402+x+.013*Math.sin(2*f))*t;
    return [Math.sin(a)*r,.261*g,Math.cos(a)*r*.91-front];
  };
  m.group(0,harbour?1.357:1.317,0,harbour?0:.167,()=>{
    const n=m.coarse?18:34;
    sheet(m,at,n,m.coarse?6:12,(u,v)=>tint(c,.841+.154*v+.054*Math.cos(6*u*tau)));
    if(baker||knit){
      for(const d of sides){
        if(d===1&&knit)continue;
        const count=m.coarse?11:knit?24:17;
        for(let j=0;j<count;j++){
          const seam=t=>at(j/count+d*t*(knit?.021:.175),t*.924,.005);
          piping(m,seam,13,knit?.006:.007,knit?tint(c,1.478):edge,5);
        }
      }
    }
    const folded=knit?.108:.056;
    const cuff=(u,v,z=0)=>{
      const angle=u*tau,r=.394+.02*Math.sin(Math.PI*v)+z;
      return [Math.sin(angle)*r,-.031+folded*v,Math.cos(angle)*r*.92-front];
    };
    sheet(m,cuff,n,6,(u,v)=>tint(baker?0xffe2d6:c,.831+.296*Math.sin(3.14*v)));
    piping(m,t=>cuff(t,.043),27,.008,baker?0xae6b67:dark);
    piping(m,t=>cuff(t,.917),27,.009,baker?pearl:knit?sky:0xaab9ce);
    if(harbour){
      const brim=(u,v)=>{
        const a=tau*u,r=.403+.087*v;
        return [r*Math.sin(a),.017-.023*v+.009*Math.cos(2*a),r*.921*Math.cos(a)-front];
      };
      sheet(m,brim,n,3,(u,v)=>tint(c,.764+.276*v),true);
      piping(m,t=>brim(t,1),29,.014,0xe3d7b7);
      m.group(0,.124,.328,0,()=>{
        m.rod(0,-.062,.016,0,.067,.019,.011,edge,8);
        m.rod(-.036,.017,.015,.036,.017,.015,.009,edge,6);
        m.curve([[-.065,-.015,.014,.01,edge],[-.044,-.043,.009,.013],[0,-.064,.014,.014],
          [.044,-.043,.009,.013],[.065,-.015,.014,.01]],6);
        bead(m,0,.061,.018,.017,gold);
      },1,-.555);
    }
    if(knit){
      const rows=m.coarse?16:39;
      for(let j=0;j<rows;j++){
        const t=j/rows;
        piping(m,u=>cuff(t,u,.003),5,.007,tint(c,1.241),4);
      }
    }
  },1,harbour?-.083:-.071,knit?-.095:.028);
}

function formal(m,h,c){
  const box=h==='pillbox',n=m.coarse?16:34,edge=tint(c,.685);
  const round=(u,v,b=0)=>{
    const a=tau*u,w=.374-.06*v+.01*Math.sin(3.14*v)+b;
    const x=box?Math.sin(a):Math.tanh(1.147*Math.sin(a))*1.224;
    const z=box?Math.cos(a):Math.tanh(.941*Math.cos(a))*1.359;
    return [x*w,1.338+.232*v+.006*Math.cos(2*a),z*w*.896-.01];
  };
  m.lathe([[1.318,.326,.283,edge],[1.334,.365,.324,edge],[1.354,.363,.317,c],[1.36,.305,.266]],n,true);
  sheet(m,round,n,6,(u,v)=>tint(c,.905+.106*v+.044*Math.cos(5*tau*u)));
  sheet(m,(u,v)=>{
    const [x,y,z]=round(u,1);
    return [x*(1-v),y*(1-v)+v*1.591,(z+.01)*(1-v)-.01];
  },n,5,tint(c,1.144));
  for(const v of [.071,.084,.968,.998]){
    const thread=box?gold:v===.968?tint(c,1.569):edge;
    piping(m,t=>round(t,v,.004),n,v===.071?.014:.008,thread,6);
  }
  if(box){
    piping(m,t=>round(t,.209,.006),n,.006,gold,5);
    for(const d of sides)for(let j=0;j<4;j++) {
      const at=t=>round(d*(.074+.056*j+.037*t),.264+.361*t,.006);
      piping(m,at,6,.008,brass,5);
      m.group(...at(.641),d*(.617+.318*j),()=>badge(m,0,0,0,.027,gold,4));
    }
  }
}
export function localCap(m,s){
  const h=s.cap;
  const c=s.id==='town_ubin_salleh'?ink:s.id==='pest_officer'?0x958635:
    s.id==='town_ubin_kenny'?0x1458a4:h==='sports'?s.trim:colours[h];
  if(!c)return false;
  if(h==='songkok'||h==='pillbox')formal(m,h,c);
  else if(h==='patrol'||h==='sports'||h==='rainhat')sports(m,s,c,h);
  else if(h==='beanie'||h==='netcap'||h==='site')stitched(m,h,c);
  else felt(m,h,c);
  return true;
}
