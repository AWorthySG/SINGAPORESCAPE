import {surface,finish} from '../../preview-3d/surfaces.js';
import {bead,gold,ink,loop,pearl,rigid,sides} from '../../preview-3d/models/figure.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {shade} from '../creatures/shapes.js';
import {features} from './features.js';

const pi=Math.PI;
function tint(a,b,v){
  const q=k=>Math.round(((a>>k)&255)*(1-v)+((b>>k)&255)*v);
  return q(16)<<16|q(8)<<8|q(0);
}
const profiles=new Map();
function profile(spec){
  if(profiles.has(spec.id))return profiles.get(spec.id);
  const skin=spec.skin,f=features(spec.id);
  const {width:w,jaw,lift}=f;
  const chin=shade(skin,.79),cheek=tint(skin,0xf8845f,.119);
  const rings=[
    [.753+lift,0,0,chin,.092],
    [.785+lift,.153*jaw,.164,shade(skin,.902),.091],
    [.827+lift,.231*jaw,.226,skin,.078],
    [.901+lift,.316*jaw,.284,skin,.061],
    [.996,.386*w,.321,cheek,.051],
    [1.04,.407*w,.328,cheek,.046],
    [1.093,.415*w,.331,skin,.038],
    [1.162,.411*w,.326,skin,.032],
    [1.231,.399*w,.323,skin,.023],
    [1.309,.376,.305,shade(skin,.954),.014],
    [1.393,.312,.268,shade(skin,.909),.003],
    [1.463,.209,.18,chin,-.004],[1.499,.127,.097,chin,-.007],[1.511,0,0,chin,-.007],
  ];
  const at=(x,y)=>{
    let j=0;
    while(j+2<rings.length&&rings[j+1][0]<y)j++;
    const row=rings[j],n=rings[j+1],v=(y-row[0])/(n[0]-row[0]);
    const read=k=>row[k]+(n[k]-row[k])*v;
    const u=x/Math.max(.01,read(1));
    return read(4)+read(2)*Math.sqrt(Math.max(0,1-u*u));
  };
  const form={...f,rings,at,skin};
  profiles.set(spec.id,form);
  return form;
}

function cheek(m,p,d) {
  const {skin,at,width:w}=p;
  const rouge=tint(skin,0xe04549,p.grey?.209:.342);
  const point=(u,v)=>{
    const a=2*pi*u;
    const x=(.228+.078*Math.cos(a)*v)*d*w;
    const y=1.014+.04*Math.sin(a)*v+.012*Math.cos(a)*v;
    return [x,y,at(x,y)+.004+.006*(1-v)];
  };
  sheet(m,point,10,3,(_,v)=>tint(rouge,skin,v*v*.687),d>0);
  if(!m.coarse&&p.grey)for(const k of [0,1]){
    piping(m,t=>{
      const x=(.246+.044*t)*d*w,y=1.063+.016*k-.026*t;
      return [x,y,at(x,y)+.006];
    },4,t=>.0038*Math.sin(t*pi)+.0004,shade(skin,.761),4);
  }
}

function ear(m,p,d){
  const {skin,width:w}=p;
  const shadow=tint(skin,0x69212d,.38);
  m.group(.392*w*d,1.048,.044,.48*d,()=>{
    m.ellipsoid(0,0,0,.063,.086,.054,skin,11,7);
    m.ellipsoid(.019*d,.004,.036,.033,.054,.019,shadow,9,5);
    m.curve([[-.012*d,.023,.048,.008,skin],[.018*d,.057,.047,.012],
      [.043*d,.031,.049,.013],[.035*d,-.013,.052,.009],[.014*d,-.019,.05,.004]],6);
    if(['pearl','stud','ribbon','flower'].includes(p.detail)){
      bead(m,.009*d,-.071,.036,p.detail==='pearl'?.026:.022,gold);
      bead(m,.005*d,-.071,.049,.017,p.detail==='pearl'?pearl:0xfda73a);
    }
  });
}
function nose(m,p){
  const col=p.skin,brown=tint(col,0x781e23,.39),base=tint(col,0xe26344,.168);
  const w=p.shape==='broad'?.046:p.grey?.043:.033;
  m.lathe([[1.006,0,0,brown,.374],[1.017,w*.733,.017,brown,.376],
    [1.031,w,.027,base,.383],[1.045,w*.826,.027,tint(col,0xffdaa8,.294),.38],
    [1.063,w*.601,.024,col,.366],[1.113,.017,.013,col,.352],[1.166,0,0,col,.335]],12,true,true);
  for (const d of sides) {
    m.ellipsoid(w*.711*d,1.026,.389,.009,.004,.006,brown,7,4);
    if(!m.coarse&&p.grey)m.ellipsoid(w*.854*d,1.029,.376,.019,.013,.014,base,8,5);
  }
}
function mouth(m,p,open) {
  const {at,smile,skin,lift,hand,detail}=p;
  const joy=smile==='laugh'||smile==='grin'||smile==='beam';
  const teeth=smile==='grin'||smile==='laugh';
  const stern=smile==='stern',calm=smile==='calm';
  const w=open?.074:joy?.108:stern?.083:.089;
  const h=open?.066:smile==='laugh'?.091:smile==='beam'?.072:teeth?.058:stern?.004:calm?.01:.022;
  const lip=tint(skin,0x73202b,.534),depth=0x501d29;
  const centre=.962+lift*.81-(detail==='beard'||detail==='goatee'?.019:0);
  const draw=(s,v,e=0)=>{
    const x=s*w;
    const slope=(smile==='wry'?.019:calm?.007:.003)*hand*s;
    const bow=stern?-.009:joy?.023:.016;
    const y=centre+bow*s*s+slope-v*h*Math.pow(Math.max(0,1-s*s),.83);
    return [x,y,at(x,y)+.009+e];
  };
  sheet(m,(u,v)=>draw(2*u-1,v),14,3,(_,v)=>v>.97?0x931f35:depth);
  piping(m,t=>draw(2*t-1,0,.002),14,t=>.004+.004*Math.sin(t*pi),tint(skin,0x390f22,.818),5);
  if(joy||open){
    sheet(m,(u,v)=>draw((u-.5)*1.387,.945-v*.363*Math.sin(u*pi),.004),10,2,0xf77671,true);
    if(teeth)sheet(m,(u,v)=>draw((u-.5)*1.691,.065+v*.31,.005),10,2,pearl,true);
  }
  if(!m.coarse) {
    piping(m,t=>draw(1.451*t-.726,1,.001),9,t=>.005*Math.sin(t*pi)+.001,lip,5);
    if(!stern)for(const d of sides)bead(m,...draw(d*.949,.209),.007,lip);
  }
}

function whiskers(m,p) {
  const {detail:k,locks,at}=p;
  if(!['walrus','silverlip','pencil','beard','goatee','grey','salt','shadow'].includes(k))return;
  const grey=k==='grey'||k==='silverlip';
  const base=grey?0xbcb0a4:k==='salt'?0x55434b:locks;
  if(k==='shadow'){
    if(!m.coarse)for(const d of sides)for(let i=0;i<19;i++){
      const x=d*(.013+i*.014);
      const y=.851+.065*i*i/361+.009*Math.sin(i*2.4);
      m.ellipsoid(x,y,at(x,y)+.003,.008,.009,.005,tint(p.skin,base,.278),5,4);
    }
    return;
  }
  const full=k==='beard';
  for(const d of sides){
    if(full||k==='goatee'){
      const goatee=k==='goatee';
      const bands=goatee?7:15;
      const start=goatee?.128:.335;
      for(let j=0;j<bands;j++){
        const v=(j+.5)/bands,x=d*start*v,y=.851+v*v*(goatee?.022:.114),z=at(x,y);
        const size=goatee?.023:.045;
        const c=shade(base,.928+.049*(j%4));
        m.sweep([[x,y+.019,z-.018,.013,c],[x,y,z+.011,size,c],
          [x*.889,y-.044,z-.017,size*.893,c],[x*.78,y-(goatee?.124:.083),z-.083,.002,c]],6);
      }
    }
    const thick=k==='pencil'||k==='goatee'?.016:k==='beard'?.032:.028;
    const edge=k==='pencil'||k==='goatee'?.116:k==='salt'?.154:.164;
    const tip=k==='walrus'?-.037:k==='grey'?.031:.014;
    m.curve([[0,.997,.384,.01,base],[.049*d,1.002,.387,thick,base],
      [d*edge*.69,.99,.376,thick*.974],[d*edge,.992+tip,.356,.003]],8);
    if(k==='salt'||grey)m.curve([[.021*d,1.014,.407,.004,0xcebbb0],
      [.089*d,1.007,.405,.005],[d*edge,.995+tip,.361,.001]],5);
  }
}

export function headForm(m,s) {
  const p=profile(s);
  surface(m,finish.skin,()=>{
    m.lathe(p.rings,28,true,true);
    for (const d of sides){ear(m,p,d);cheek(m,p,d);}
    nose(m,p);
  });
  surface(m,finish.hair,()=>whiskers(m,p));
  if(s.extra==='specs')surface(m,finish.metal,()=>{
    for(const d of sides){
      m.group(.173*d,1.104,.401,d*.264,()=>{
        loop(m,0,0,0,.124,.106,.013,ink,19);
        loop(m,0,0,.007,.121,.104,.004,0x7a593f,19);
      });
      m.rod(.288*d,1.115,.369,.423*d,1.114,.041,.012,ink,6);
    }
    m.curve([[-.057,1.104,.428,.012,ink],[0,1.124,.431,.011],[.057,1.104,.428,.012]],7);
  });
}

function gaze(m,p,d,closed,guard) {
  const {at,locks,spacing,eye,width,skin}=p;
  const lash=0x361d29,smiling=p.gaze==='arc';
  const x=d*spacing*width,y=1.102-p.lift*.16;
  const w=eye*1.161,h=eye;
  const surfaceAt=(s,q,b=0)=>{
    const u=x+s*w*d,v=y+q*h+s*(guard?.012:.004);
    return [u,v,at(u,v)+.012+.023*Math.max(0,1-s*s-q*q)+b];
  };
  const arch=s=>Math.sqrt(Math.max(0,1-s*s));
  const upper=s=>smiling||closed?-.126+.497*(1-s*s):arch(s)*(.963-.074*s);
  const dark=shade(locks,p.grey?.633:1);
  if(!smiling&&!closed) {
    sheet(m,(t,v)=>{
      const s=t*2-1;
      return surfaceAt(s,upper(s)*v-.728*arch(s)*(1-v));
    },12,5,(_,v)=>v>.971?tint(skin,0x876256,.568):0xffefda,d<0);
    // Paint an iris under the lid, conforming to the eye surface. A warm
    // rim and two small catchlights keep the pupils clear at game scale.
    const iris=(u,v)=>{
      const s=-.096+v*.689*Math.cos(2*pi*u),q=.116+.811*v*Math.sin(2*pi*u);
      return surfaceAt(s,Math.min(upper(s)-.026,q),.005);
    };
    sheet(m,iris,16,6,(u,v)=>v>.956?lash:v>.612?u>.54?0x9c552b:0x543034:0x301a24,d>0);
    m.ellipsoid(...surfaceAt(-.109,.153,.012),.473*h,.59*h,.006,0x211824,11,6);
    m.ellipsoid(...surfaceAt(-.317*d,.439,.021),h*.212,h*.23,.009,pearl,8,5);
    m.ellipsoid(...surfaceAt(.169*d,-.194,.02),.099*h,.107*h,.006,0xffdfb3,6,4);
    if(!m.coarse)piping(m,t=>{
      const s=t*1.824-.858;
      return surfaceAt(s,-.751*arch(s),.003);
    },9,t=>.002+.003*Math.sin(pi*t),tint(skin,0x570f1f,.677),4);
  }
  piping(m,t=>{
    const s=2.079*t-1;
    return surfaceAt(s,upper(Math.min(s,1)),.009);
  },12,t=>.004+.011*Math.sin(pi*t)*(smiling?1.36:1),lash,6);
  if(!closed&&p.gaze==='bright') {
    const a=surfaceAt(.796,upper(.796),.011);
    m.curve([[...a,.009,lash],[a[0]+.018*d,a[1]+.009,a[2]-.003,.012],
      [a[0]+.037*d,a[1]+.027,a[2]-.01,.002]],5);
  }
  const raise=guard&&p.smile==='stern'?.011:0;
  piping(m,t=>{
    const a=.146*t-.072;
    const b=x+a*d;
    const v=y+.091+raise*(t*2-1)+p.slope*(t-.54)+.023*Math.sin(t*pi);
    return [b,v,at(b,v)+.012];
  },10,t=>.003+p.brow*(1-.63*t)*Math.pow(Math.max(0,Math.sin(.207+t*2.926)),.66),dark,6);
}

export function expression(m,s,guard,p) {
  const f=profile(s),time=p.t||0;
  const closed=p.hurt>.6||(!m.coarse&&(time+.887+f.spacing*63.11+f.scale*1.571)%3.917<.117);
  const speak=!!p.calling||!!p.gesture&&Math.sin(time*14)>.03;
  const key=s.id+(m.coarse?'/far':'/near');
  rigid(m,'town/eyes/'+key+'/'+Number(closed),mesh=>surface(mesh,finish.skin,()=>{
    for(const d of sides)gaze(mesh,f,d,closed,guard);
  }),m.coarse);
  rigid(m,'town/mouth/'+key+'/'+Number(speak),
    mesh=>surface(mesh,finish.skin,()=>mouth(mesh,f,speak)),m.coarse);
}
