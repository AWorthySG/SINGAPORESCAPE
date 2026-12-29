import {surface,finish} from '../../preview-3d/surfaces.js';
import {bead,gold,ink,loop,pearl,rigid,sides} from '../../preview-3d/models/figure.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {shade} from '../creatures/shapes.js';
import {gaze} from './gaze.js';
import {profile,sculpt,featuresAtRest,tint} from './sculpt.js';

const pi=Math.PI;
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
function mouth(m,p,talk) {
  const {at,smile,skin,hand}=p;
  const joy=smile==='laugh'||smile==='grin'||smile==='beam';
  const teeth=smile==='grin'||smile==='laugh'||smile==='beam'&&p.grey;
  const stern=smile==='stern',calm=smile==='calm';
  const stretch=talk/3;
  const w=(joy?.107:stern?.082:.089)*(1-.23*stretch);
  const rest=smile==='laugh'?.082:smile==='beam'?.059:teeth?.052:stern?.003:calm?.006:.011;
  const h=rest*(1-stretch)+.072*stretch;
  const lip=tint(skin,0x9c2533,.473);
  const centre=p.mouthY+.012+(joy?.003:0)+.004*stretch;
  const draw=(s,v,e=0,k=0)=>{
    const x=s*w;
    const slope=(smile==='wry'?.017:calm?.006:.003)*hand*s;
    const bow=(stern?-.006:joy?.02:.015)*(1-.753*stretch);
    const y=centre+bow*s*s+slope-v*h*Math.max(0,1-s*s)**.842+k;
    return [x,y,at(x,y)+.007+e];
  };
  const dark=tint(skin,0x300e1b,.891);
  sheet(m,(u,v)=>draw(2*u-1,v),14,4,(u,v)=>tint(0x34101d,0x902036,.146+.82*v*v),true);
  if(joy||talk){
    sheet(m,(u,v)=>draw((u-.5)*1.546,.959-v*.326*Math.sin(u*pi),.004),12,3,
      (u,v)=>v<.5?0xbf3946:0xfb8080);
    if(teeth)sheet(m,(u,v)=>draw((u-.5)*1.778,.043+v*.332,.006),12,3,
      (u,v)=>tint(0xce916e,pearl,.596+.368*Math.sin(pi*u)+v*.034),true);
  }
  if(!m.coarse){
    const rim=(t,u,lower)=>{
      const s=2*t-1;
      const r=Math.sin(t*pi);
      const cupid=.017-.007*Math.exp(-s*s*24);
      const lift=(lower?-.016:cupid)*r*(stern?.648:1);
      return draw(s,lower?1:0,.005*Math.sin(u*pi)-.01*u*u,lift*u);
    };
    for(const lower of [0,1]){
      sheet(m,(t,u)=>rim(t,u,lower),16,4,(t,u)=>u===1?skin:
        tint(lip,lower?0xffb492:0x8b2231,(lower?.497:.22)*Math.sin(u*pi)),!!lower);
    }
    if(!stern)for(const d of sides)
      m.ellipsoid(...draw(d*.959,.226),.008,.006,.005,tint(skin,dark,.57),7,4);
  }
  piping(m,t=>draw(2*t-1,.026,.002),14,t=>.0027+.0024*Math.sin(t*pi),dark,5);
}

function whiskers(m,p) {
  const {detail:k,locks,at}=p;
  if(!['walrus','silverlip','pencil','beard','goatee','grey','salt','shadow'].includes(k))return;
  const grey=k==='grey'||k==='silverlip';
  const base=grey?0xbcb0a4:k==='salt'?0x55434b:locks;
  if(k==='shadow'){
    if(!m.coarse)for(const d of sides)for(let i=0;i<37;i++){
      const x=d*(.007+i*.0071);
      const y=.833+.09*i*i/1369+.016*Math.sin(i*2.36)+d*.006;
      const u=x+d*.003;
      m.rod(x,y,at(x,y)+.003,u,y+.008,at(u,y+.008)+.004,.00163,tint(p.skin,base,.41),4);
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
    const thick=k==='pencil'||k==='goatee'?.013:k==='beard'?.031:.028;
    const edge=k==='pencil'||k==='goatee'?.123:k==='salt'?.153:.16;
    const curl=k==='walrus'?-.042:grey?.019:-.003;
    const moustache=(t,v,r=0)=>{
      const s=Math.max(0,Math.sin(t*pi)),x=edge*d*t;
      const y=.989+.012*s+curl*t**3+v*thick*(.23+.83*s**.57);
      const z=at(x,y)+.008+.009*s+thick*(1-v*v)*s;
      return [x,y,z+r];
    };
    sheet(m,(u,v)=>moustache(u,2*v-1),16,6,(t,v)=>shade(base,
      .693+.272*v+.168*Math.sin(t*3*pi+v*2)+.182*Math.sin(v*pi)),d<0);
    if(!m.coarse)for(let i=0;i<6;i++){
      const c=k==='salt'||grey?i%3?shade(base,.9):0xe3d7cc:shade(base,1.33);
      const start=.022+i*.071;
      const end=.878+.021*i;
      piping(m,t=>moustache(start+(end-start)*t,.866-(1.472-i*.21)*t,.0036),9,
        t=>.0005+.00296*Math.sin(pi*t),c,4);
    }
  }
}

export function headForm(m,s) {
  const p=profile(s);
  surface(m,finish.skin,()=>{
    sculpt(m,p);
    for (const d of sides)ear(m,p,d);
    featuresAtRest(m,p);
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

export function expression(m,s,guard,p) {
  const f=profile(s),time=p.t||0;
  const cycle=3.631+(f.scale-.927)*6.1;
  const phase=(time+.759+f.spacing*63.11+f.scale*1.571)%cycle;
  const lid=p.hurt>.6?3:m.coarse?0:phase<.047?1:phase<.061?2:phase<.126?3:phase<.153?2:phase<.185?1:0;
  const syllable=.497+.319*Math.sin(time*13.74)+.161*Math.sin(time*5.33+.483);
  const speak=p.calling?3:p.gesture?Math.round(3*syllable):0;
  const key=s.id+(m.coarse?'/far':'/near');
  rigid(m,'town/eyes/'+key+'/'+lid,mesh=>surface(mesh,finish.skin,()=>{
    for(const d of sides)gaze(mesh,f,d,lid,guard);
  }),m.coarse);
  rigid(m,'town/mouth/'+key+'/'+Number(speak),
    mesh=>surface(mesh,finish.skin,()=>mouth(mesh,f,speak)),m.coarse);
}
