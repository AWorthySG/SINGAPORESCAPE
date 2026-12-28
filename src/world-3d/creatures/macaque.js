// A long-tailed macaque at rest on its haunches. The leaf monkey and the
// orangutan keep the shared climbing rig in mammals.js.
import {finish,surface} from '../../preview-3d/surfaces.js';
import {pelage,pinna} from '../../preview-3d/models/pelage.js';
import {sheet} from '../../preview-3d/modelling.js';
import {iris,shade,dark,pearl,rose,sides} from './shapes.js';

const coat=0xa8702f,sun=0xcd9548,root=0x7a4a20,face=0xf6bd8a,blush=0xf9ce9f,cream=0xf7e2bd,paw=0xeda877;

// Finer than the shared lock, and lighter. This coat uses two dozen of them.
function lock(m,x,y,z,dx,dy,dz,r,c,tip){
  m.sweep([[x,y,z,r*.81,c],[x+dx*.42,y+dy*.42+r*.21,z+dz*.42,r,c],
    [x+dx*.76,y+dy*.76+r*.13,z+dz*.76,r*.54,tip],[x+dx,y+dy,z+dz,.001,tip]],m.coarse?5:6,true);
}
function digits(m,x,y,z,yaw,w){
  surface(m,finish.skin,()=>m.group(x,y,z,yaw,()=>{
    m.ellipsoid(0,.005,0,w,.042,w*1.16,paw,12,7);
    for(let i=-1.5;i<=1.5;i++)
      m.ellipsoid(i*w*.47,-.007,w*(1.02-.07*i*i),w*.29,.029,w*.49,blush,m.coarse?6:7,4);
  }));
}
function tail(m,t){
  const w=.047*Math.sin(t*3);
  const at=[[.021,.171,-.171,.071,coat],[.121,.117,-.337,.074,coat],[.271,.171,-.401,.074,coat],
    [.372+w*.4,.331,-.386,.071,coat],[.371+w*.8,.491,-.361,.069,sun],[.331+w,.632,-.344,.067,coat],
    [.369+w,.759,-.328,.063,sun],[.471+w,.801,-.309,.057,coat],[.541+w,.744,-.293,.047,sun],
    [.537+w,.691,-.287,.012,coat]];
  m.curve(at,12);
}
function body(m){
  m.lathe([[.031,.121,.121,root,-.021],[.071,.219,.199,coat,-.026],[.167,.249,.216,coat,-.024],
    [.291,.223,.191,coat,-.011],[.401,.183,.158,sun,.006],[.493,.139,.121,coat,.011],[.551,.057,.057,coat,.011],[.561,0,0]],24,true,true);
  if(m.coarse)return m.ellipsoid(0,.309,.123,.121,.181,.071,cream,10,6);
  // Pale chest with a ragged lower edge.
  m.ellipsoid(0,.301,.091,.137,.197,.121,cream,18,10);
  m.group(0,.301,.091,0,()=>{
    for(let j=0;j<2;j++)pelage(m,[.139,.199,.123],-.94,.94,.31-.62*j,.61,.05,cream,0xfff4da,7);
  });
  for(const d of sides)m.group(0,.291,-.017,0,()=>{
    pelage(m,[.226,.236,.191],1.02*d,3.09*d,.71,.5,.14*d,coat,sun,7);
    pelage(m,[.241,.246,.206],1.13*d,3.05*d,.21,.51,.17*d,root,coat,8);
  });
}
function limbs(m,p,d,up){
  const {step,hit}=p,swing=d*step;
  const x=d*(.107+.119*hit),y=.047+.083*Math.max(0,swing)+.281*hit,z=.246+.076*swing+.226*hit;
  m.curve([[d*.134,.467+up,.036,.081,coat],[d*(.196+.031*hit),.327+.071*hit,.089,.077,coat],
    [d*(.151+.081*hit),.181+.181*hit,.169+.071*hit,.061,sun],[x,y+.031,z-.011,.047,coat]],12);
  if(!m.coarse)for(let i=0;i<2;i++)
    lock(m,d*(.206-.011*i),.401-.081*i+.041*hit,.061+.027*i,d*.031,-.089,-.027,.033,coat,sun);
  digits(m,x,y,z+.021,d*.09,.061);
  const fz=.171-.121*swing,fy=.041+.053*Math.max(0,swing);
  // Rounded folded haunch, with the long foot tucked below it.
  m.group(d*.197,.177+up,.031-.029*swing,d*.21,()=>{
    m.ellipsoid(0,0,0,.111,.156,.171,coat,16,10);
    if(!m.coarse)pelage(m,[.114,.157,.173],d*.28,d*2.61,.51,.67,.21*d,coat,sun,6);
  },1,-.17);
  m.curve([[d*.231,.079,-.041-.061*swing,.047,coat],[d*.227,fy+.021,fz-.071,.044,coat]],9);
  digits(m,d*.224,fy,fz,d*.17,.066);
}
function head(m,hit){
  for(const d of sides)m.group(d*.277,-.004,-.021,d*.41,()=>{
    if(m.coarse){
      m.ellipsoid(0,0,0,.104,.107,.046,coat,10,6);m.ellipsoid(0,-.003,.027,.071,.074,.033,0xf29a83,9,5);
    }else pinna(m,d,.106,.107,shade(face,.93),0xef8d78);
  });
  m.ellipsoid(0,.017,-.011,.284,.269,.259,coat,20,12);
  surface(m,finish.skin,()=>{
    m.ellipsoid(0,-.026,.086,.231,.211,.187,face,20,12);
    for(const d of sides)m.ellipsoid(d*.097,-.077,.177,.116,.091,.087,blush,14,8);
    m.ellipsoid(0,-.071,.207,.113,.081,.087,blush,14,8);
    for(const d of sides){
      m.ellipsoid(d*.177,-.066,.189,.049,.031,.031,0xf7867f,11,6);
      if(!m.coarse)for(let i=-1;i<=1;i++)
        m.rod(d*(.177+i*.018)-.005,-.079,.219-.004*i,d*(.177+i*.018)+.006,-.054,.219-.004*i,.0028,0xd9525a,4);
    }
    // Small snub nose.
    m.ellipsoid(0,-.031,.287,.026,.017,.017,shade(face,.87),9,6);
    if(!m.coarse)for(const d of sides)m.ellipsoid(d*.011,-.037,.302,.0055,.0065,.004,root,6,4);
  });
  for(const d of sides){
    iris(m,d*.101,.022,.246,.043,dark);
    m.curve([[d*.047,.093,.263,.006,root],[d*.084,.107,.264,.014,0x4b2a19],[d*.135,.124,.239,.013,0x4b2a19],[d*.167,.119,.213,.003,root]],7);
  }
  // Open, cheerful mouth. The jaw drops a little further on the bite.
  const open=.071+.021*hit;
  const lips=(u,v)=>{
    const s=2*u-1,x=s*.077*(1-.12*v),z=.295-3.4*x*x-.017*v;
    return [x,-.083+.036*s*s-v*open*Math.sqrt(Math.max(0,1-s*s*.93)),z+.003];
  };
  surface(m,finish.wet,()=>{
    sheet(m,lips,12,4,(u,v)=>v<.2?0x3e0f1c:0x6e1a2c,true);
    m.ellipsoid(0,-.083-open*.69,.283,.043,open*.27,.015,0xf0697a,12,7);
  });
  m.curve([[...lips(0,0),.004,root],[...lips(.27,0),.008,0x5a2a1c],[...lips(.5,0),.008,0x5a2a1c],
    [...lips(.73,0),.008,0x5a2a1c],[...lips(1,0),.004,root]],7);
  surface(m,finish.horn,()=>{
    for(const d of sides)m.frustum(d*.041,-.085,.294,.003,.009,.019,pearl,7);
    if(!m.coarse)for(const d of sides)m.block(d*.013,-.088,.299,.023,.015,.009,pearl,.004);
  });
  // The coat is combed from the brow over the skull. Turn the shells so
  // their downward fall runs back along the head instead.
  if(!m.coarse)m.group(0,.017,-.011,0,()=>{
    for(let r=0;r<4;r++)pelage(m,[.287+.004*r,.263+.004*r,.272+.004*r],1.43+.09*(r%2),4.85-.09*(r%2),.83-.43*r,.67,0,r%2?coat:shade(coat,.93),sun,9);
  },1,1.571);
  // A ragged crest breaks the outline.
  const crest=[[0,.241,.121,.013,.081,-.121,.036],[-.071,.236,.081,-.019,.087,-.137,.034],[.074,.236,.077,.027,.079,-.141,.034],
    [-.009,.274,.021,-.006,.079,-.163,.04],[-.127,.217,.017,-.053,.069,-.143,.034],[.127,.217,.017,.053,.069,-.143,.034],
    [-.049,.263,-.069,-.017,.041,-.171,.039],[.053,.263,-.077,.021,.036,-.171,.039],[-.171,.166,-.051,-.069,.031,-.141,.034],
    [.171,.166,-.051,.069,.031,-.141,.034],[0,.219,-.147,0,-.011,-.161,.041]];
  for(let i=0;i<crest.length;i+=m.coarse?3:1)lock(m,...crest[i],coat,sun);
  if(!m.coarse)for(const d of sides)for(let i=0;i<4;i++)
    lock(m,d*(.243-.023*i),.063-.071*i,.099-.002*i,d*(.061-.014*i),-.071,-.017,.026,i%2?coat:sun,sun);
}

export function macaque(m,p){
  const {t,step,hit}=p,up=.021*Math.abs(step);
  tail(m,t);
  m.group(0,up,0,0,()=>body(m),1,.061*hit);
  for(const d of sides)limbs(m,p,d,up);
  m.group(0,.717+.011*Math.sin(t*4)+up-.051*hit,.076+.041*hit,.07*Math.sin(t*.7),()=>head(m,hit),1.02,.101*hit,.031*step+.035);
}
