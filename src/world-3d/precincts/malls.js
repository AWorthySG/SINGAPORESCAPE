import { sides,cream,white,teak,navy,gold,red,plaster,glass,jade,sea,slate,steel,
  brick,wood,brass,clay,roof,dial,panes,bead,loop,plank } from '../ports/masonry.js';
import { surface,finish as F } from '../../preview-3d/surfaces.js';
import { mix,windowLight } from '../../preview-3d/carpentry.js';
import { awning,hull } from '../ports/trade.js';
import { terrace,vehicle } from '../city/estates.js';
import { ripple } from '../city/shore.js';
import { street } from '../city/street.js';
import { bank } from '../city/vistas.js';
import { orchard } from '../city/attractions.js';
import { court,sign,floors,gable,gateway,orange,pink,blue,teal,lime,sky,peach,fern } from './common.js';

// Massing, canopy and entrance follow the separately painted focal
// building. Recognisable signs stay legible on the far-detail mesh.
const malls={
  choa_chu_kang:['LOT ONE','angle',red,cream,5],
  yew_tee:['YEWTEE','pair',brick,pink,4],
  canberra:['CANBERRA','fold',blue,white,4],
  yishun:['NORTHPOINT','ribbon',teal,lime,5],
  ang_mo_kio:['AMK HUB','interchange',red,peach,5],
  harbourfront:['VIVO CITY','porthole',orange,plaster,4],
  serangoon:['NEX','slit',fern,lime,4],
  lorong_chuan:['NEW TECH PARK','lattice',teal,sky,4],
  paya_lebar:['SINGPOST','envelope',red,white,3],
  boon_lay:['JP','interchange',red,cream,4],
  bukit_panjang:['HILLION','pair',teak,plaster,3],
  beauty_world:['BEAUTY WORLD','tile',teak,plaster,4],
  upper_thomson:['THOMSON PLAZA','slab',teal,peach,5],
  orchard_boulevard:['TANGLIN MALL','bend',brick,plaster,4],
  marine_parade:['PARKWAY PARADE','glass',navy,cream,4],
  gek_poh:['GEK POH','clock',brick,peach,4]
};

export function mall(m,lod,id){
  const [name,shape,tint,trim,levels]=malls[id];
  const high=shape==='pair'||shape==='envelope'||shape==='glass'||shape==='ribbon';
  const relay=shape==='interchange',plus=id==='bukit_panjang'||id==='boon_lay';
  const label=Math.max(1.064,Math.min(3.268,.231*name.length+.319));
  const body=shape==='porthole'||shape==='bend'||shape==='ribbon'||plus;
  const h=levels*.499;
  court(m,lod,3.828,2.614);
  if(high){
    for(const s of sides){
      const n=id==='bukit_panjang'?7:id==='yew_tee'?6:7-(s>0?1:0);
      floors(m,lod,.832*s,.171,-.661,1.272,.962,n,3,trim,glass,.452);
    }
  }
  m.group(0,0,high?.263:-.197,0,()=>{
    const z=high?.549:.797,d=2*z;
    if(body){
      for(let j=0;j<levels;j++){
        const v=.166+.499*j;
        m.group(.114*Math.sin(j*1.721),v,0,0,()=>{
          surface(m,F.glazing,()=>m.lathe([[0,1.651,z,navy],[.236,1.664,z,teal],
            [.382,1.663,z,mix(blue,sky,.52)]],24,true,true));
          m.lathe([[.367,1.661,z,slate],[.401,1.781,z+.073,trim],[.433,1.795,z+.097,trim],
            [.477,1.793,z+.097,white],[.499,1.757,z+.062,white],[.499,0,0]],24,true);
          if(!lod){
            for(let i=0;i<24;i++){
              const a=i*Math.PI/12,x=Math.sin(a)*1.666,b=Math.cos(a)*(z+.009);
              m.rod(x,.016,b,x,.374,b,i%4?.011:.024,i%4?steel:white,5);
            }
            if(j===levels-1)m.lathe([[.499,.869,.423,white],[.561,.868,.424,navy],
              [.632,.812,.373,teal],[.712,.504,.277,sky],[.731,0,0]],24,true,true);
          }
          if(shape==='ribbon'&&j%2)for(const s of sides)m.ellipsoid(.823*s,.477,z*.796,.447,.142,.158,lime,8,5);
        });
      }
    }else if(shape==='fold') {
      for(let j=0;j<levels;j++)for(const s of sides)for(const k of sides){
        const x=s*.791+.409*k,y=.531+.543*j;
        m.group(x,y,0,0,()=>{
          m.block(0,0,0,.912,.519,1.476,glass,.058);
          for(const side of sides)m.group(0,-.064,.741*side,side<0?Math.PI:0,()=>windowLight(m,0,0,.01,.865,.361,teal,!lod));
          m.box(0,.217,0,.958,.141,1.692,white);
          m.box(0,.133,0,.954,.068,1.676,gold);
        },1,0,-.337*k);
      }
    }else if(shape==='slit'){
      for(const k of sides) {
        m.box(k*.848,h*.5+.137,0,1.607,h,d,k<0?lime:orange);
        for(let j=0;j<2;j++)panes(m,k*.856,.533+j*.527,z+.011,1.397,.44,teal,white,lod);
        m.rod(-.568+k*.107,.238,z+.236,.389+k*.107,h+.116,z+.236,.057,white,6);
      }
    }else floors(m,lod,0,.151,0,3.295,d,levels,6,trim,
      shape==='glass'?blue:teal,.499,shape==='slab'?'balcony':'curtain');
    if(shape==='bend'||shape==='tile')roof(m,h+.329,3.439,d+.327,.441,clay,brick,.278,lod);
    if(relay&&!body){
      const y=h+.279;
      for(const v of sides){
        m.block(v*1.028,y+.073,-.283,.531,.157,.636,cream,.046);
        m.frustum(v*1.028,y+.156,-.29,.174,.174,.027,slate,13);
        if(!lod)for(let k=-2;k<=2;k++)m.box(v*1.028+.058*k,y+.177,-.29,.021,.016,.271,steel);
        m.block(v*1.434,h*.483+.184,z+.079,.146,h,.163,red,.041);
        m.block(v*1.283,h*.483+.184,z+.051,.041,h,.107,white,.018);
      }
      m.group(0,y,.102,0,()=>m.lathe([[0,.593,.376,teal],[.126,.569,.363,glass],
        [.179,.498,.331,sky],[.217,0,0]],16,true,true));
      m.block(0,.899,z+.266,2.762,.129,.623,cream,.046);
      if(!lod)for(const v of sides)for(let j=0;j<2;j++)m.rod(v*(1.286-j*.37),.211,z+.463,v*(1.234-j*.37),.874,z+.429,.043,slate,7);
    }
    if(shape==='angle'){
      m.group(-.649,h-.611,z+.151,.038,()=>{
        m.box(0,0,0,1.834,1.114,.229,sky);
        for(const s of sides)m.rod(-.911,s*.507,.146,.917,s*.507,.148,.057,brass,6);
      },1,0,.226);
    }
    if(shape==='clock'){
      gable(m,lod,0,h+.045,z,.998,.776,.609,brick,cream,wood);
      m.box(0,1.618,z+.061,.857,1.596,.461,plaster);
      dial(m,0,1.907,z+.313,.257);
      for(const s of sides)awning(m,1.014*s,1.286,z+.016,1.038,.457,red,lod);
    }
    if(shape==='lattice'){
      for(let j=-5;j<=5;j++)plank(m,j*.317,h+.494,-z,j*.317,h+.076,z+.282,.087,.065,cream);
      for(let i=-2;i<=2;i++)m.box(0,h+.297-.091*i,i*.384,3.438,.057,.106,cream);
    }
    if(shape==='envelope'){
      m.box(0,1.17,z+.092,1.43,.818,.161,white);
      for(const s of sides){
        m.rod(.684*s,1.523,z+.181,0,1.036,z+.181,.041,red,6);
        m.rod(.681*s,.783,z+.18,.158*s,1.131,z+.18,.037,red,6);
      }
    }
    if(shape==='porthole'){
      m.ellipsoid(-.806,1.607,z-.049,.513,.49,.219,blue,10,6);
      loop(m,-.804,1.602,z+.057,.477,.478,.085,gold,14);
    }
    if(shape!=='envelope')gateway(m,lod,shape==='slit'?.914:0,z+.088,.944,.899,trim);
    const tx=shape==='angle'?.862:shape==='porthole'?.594:shape==='slit'?-.868:0;
    if(shape!=='clock')sign(m,tx,shape==='envelope'?1.804:shape==='slit'?1.59:1.341,z+.312,label,.491,name,tint);
    if(shape==='glass'){
      floors(m,lod,0,1.703,.124,1.287,.913,3,3,white,sky,.469,'curtain');
    }
  });
  if(relay)m.group(.73,.106,1.044,-.13,()=>vehicle(m,lod,false,plus?sea:lime,plus?'179':'88'),.638);
  if(shape==='porthole'||shape==='fold') {
    m.group(0,.091,1.112,0,()=>ripple(m,0,0,1.343,.473,lod));
    if(shape==='porthole')hull(m,-.613,.233,1.136,.434,orange,lod);
    else m.ellipsoid(0,.39,1.139,.451,.297,.296,0x57d3da,9,4);
  }
}
export function star(m,lod) {
  court(m,lod);
  floors(m,lod,0,.14,-.077,2.841,1.296,4,6,teal,blue,.589,'curtain');
  const p=(k,j)=>{
    const u=k/12;
    return [-1.656+3.33*u,.728+u*1.239+Math.sin(Math.PI*u+.05)*(.314+j*.544),.742-.119*j];
  };
  for(let j=0;j<3;j++)for(let k=0;k<12;k++){
    const a=p(k,j),b=p(k+1,j),c=p(k+1,j+1),d=p(k,j+1);
    m.quad(a,b,c,d,j===1?sky:glass);
    m.rod(...a,...b,j===1?.064:.039,j===1?gold:cream,6);
    if(!lod)m.rod(...a,...c,.022,white,5);
    if(j===2)m.rod(...d,...c,.067,cream,6);
  }
  gateway(m,lod,0,.624,1.086,.85);
  sign(m,0,1.203,.873,1.84,.392,'THE STAR',teal);
}
const heights={yew_tee:3.075,yishun:3.519,paya_lebar:3.596,bukit_panjang:3.557,
  beauty_world:2.846,orchard_boulevard:2.863,marine_parade:3.569,gek_poh:2.793};
export const retail={
  ...Object.keys(malls).reduce((a,id)=>{
    a[id]=[(m,l)=>mall(m,l,id),3.918,heights[id]||2.964];
    return a;
  },{}),
  orchard:[orchard,3.641,3.851],buona_vista:[star,3.819,3.571]
};
