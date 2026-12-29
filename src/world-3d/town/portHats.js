import {surface,finish} from '../../preview-3d/surfaces.js';
import {piping,sheet} from '../../preview-3d/modelling.js';
import {badgePin} from './headpieces.js';
import {bead,brass,gleam,gold,ink,pearl,sides,tau} from '../../preview-3d/models/figure.js';
import {shade} from '../creatures/shapes.js';

export function workCap(m,s) {
  const base=s.trim;
  const at=(a,v,bias=0)=>{
    const f=Math.sin(a);
    const angle=v*Math.PI*.498;
    const d=Math.cos(angle);
    const pinch=.014*Math.cos(a*6.0)*d*Math.sin(angle*2);
    const radius=d*(.459-pinch)+bias;
    return [f*radius,1.312+.315*Math.sin(angle)+.014*f*f,
      .858*Math.cos(a)*radius-.016*d];
  };
  sheet(m,(u,v)=>at(tau*u,v),m.coarse?24:48,10,
    (u,v)=>shade(base,1+.074*Math.sin(37.699*u+2*v)));
  for(let i=0;i<6;i++){
    const a=tau*(i+.5)/6;
    piping(m,t=>at(a,t,.006),10,.007,shade(base,.54),4);
    if(!m.coarse)for(let j=0;j<6;j++)piping(m,t=>at(a+.035,.018+.113*(j+.574*t),.008),
      2,.0034,shade(base,1.562),4);
  }
  const hem=t=>at(tau*t,0,.001);
  piping(m,hem,m.coarse?24:40,.013,shade(base,.648),6);
  const brim=(t,v,h=0)=>{
    const a=(t-.5)*2.596,c=Math.cos(a),b=Math.sin(a);
    return [.446*b*(1+.056*v),1.332+.041*c-.064*b*b-.026*v*v+h,
      .319*c+.279*v*(.23+.77*c)-.021*b*b];
  };
  for(const d of sides)sheet(m,(t,v)=>brim(t,v,d*.017),26,6,
    (t,v)=>shade(base,d<0?.576:.97+.167*v),d>0);
  sheet(m,(t,v)=>brim(t,1,.034*v-.017),26,3,shade(base,.697));
  piping(m,t=>brim(t,1,.012),26,.009,shade(base,1.312));
  if(!m.coarse)for(let j=1;j<22;j++)
    piping(m,t=>brim((j+t*.613)/22,.855,.021),2,.0036,shade(base,1.67),4);
  m.ellipsoid(0,1.627,0,.045,.025,.045,shade(base,.893),12,5);
  for(const d of sides){
    const a=d*1.237;
    m.group(...at(a,.377,.009),a,()=>{
      m.ellipsoid(0,0,0,.025,.024,.011,shade(base,1.289),10,5);
      m.ellipsoid(0,0,.008,.015,.014,.009,ink,8,5);
    },1,-.73);
  }
}

export function foldedCloth(m,s){
  // A tanjak has a wrapped base and folded panels with a visible return.
  // Keep a small step under the overlapping piece at the temple.
  const tall=s.cap==='fold',c=s.cloth,trim=s.trim;
  const drape=(u,v,r=0)=>{
    const a=(u-.5)*tau;
    const radii=.469+.013*Math.sin(11*v+1.3*a)-.018*v+r;
    return [radii*Math.sin(a),1.246+.171*v+.073*Math.sin(a+.921)*v-.022*Math.cos(a),
      .864*radii*Math.cos(a)];
  };
  const steps=m.coarse?20:36;
  sheet(m,drape,steps,m.coarse?4:8,(u,v)=>shade(c,.916+.182*Math.sin(11*v+6.21*u)));
  for(const v of [.071,.851])piping(m,t=>drape(t,v,.005),steps,.009,trim);
  const crown=(u,v)=>{
    const a=u*tau,w=Math.cos(v*Math.PI*.5)*.461;
    return [Math.sin(a)*w-.022*v,1.303+Math.sin(v*Math.PI*.5)*(.27+.023*(1-v)*Math.sin(a*2)),
      Math.cos(a)*w*.875-.017*w];
  };
  sheet(m,crown,m.coarse?16:31,m.coarse?5:8,(u,v)=>shade(c,.73+.053*Math.sin(25*u)+.22*v));
  const fold=(t,w,side,r=0)=>{
    const a=(t-.407)*(side<0?2.516:2.173);
    const front=side>0;
    const y=1.264+(front?.177:.126)*t+.017*Math.sin(t*Math.PI);
    const rise=front?(tall?.088:.047)+.132*t:(.187-.136*t);
    const crease=Math.sin(1.851*Math.PI*w-1.163*t);
    const radius=.484+.015*crease-.014*w+(front?.016:0)+r+(front?.094*t**9*w:0);
    return [radius*Math.sin(a),y+w*rise,.853*radius*Math.cos(a)];
  };
  const folds=m.coarse?12:21;
  for(const side of sides){
    const cloth=side<0?trim:c;
    sheet(m,(t,w)=>fold(t,w,side),folds,m.coarse?4:7,(t,w)=>shade(cloth,.949+.219*Math.sin(6.219*w-2*t)));
    piping(m,t=>fold(t,.034,side,.002),folds,.012,shade(cloth,.627));
    piping(m,t=>fold(t,.913,side,.006),folds,.0084,side<0?c:trim);
    if(side>0)for(let i=0;i<7;i++){
      const t=.271+.094*i;
      m.group(...fold(t,.563,side,.012),(t-.407)*2.173,()=>{
        if(m.coarse)return m.box(0,0,0,.034,.034,.011,gold);
        m.block(0,0,0,.034,.034,.011,gold,.004);
        bead(m,0,0,.006,.009,gleam);
      },1,0,.723);
    }
  }
  m.group(...fold(.202,.21,1,.017),-.461,()=>badgePin(m,s,.102));
}

export function goggles(m){
  surface(m,finish.leather,()=>{
    const strap=(u,v)=>{
      const a=(u-.5)*tau,x=Math.sin(a),z=Math.cos(a);
      return [x*.503,1.318+.055*v-.033*x+.033*z,z*.447];
    };
    sheet(m,strap,28,2,(u,v)=>shade(0x683428,.8+.284*v));
    for(const v of [0,1])piping(m,t=>strap(t,v),24,.005,0xe39957,4);
    for(const d of sides){
      m.group(...strap(.5+d*.172,.47),d*1.09,()=>{
        m.block(0,0,0,.096,.091,.036,gold,.009);
        m.block(0,0,.019,.062,.058,.021,0x79422c,.006);
        bead(m,.029*d,0,.031,.011,gold);
      });
    }
  });
  for(const d of sides)m.group(d*.149,1.398,.389,d*.24,()=>{
    surface(m,finish.metal,()=>{
      m.group(0,0,0,0,()=>m.lathe([[-.039,.103,.103,0x402828],[0,.141,.141,ink],
        [.052,.143,.143,brass],[.063,.141,.141,gold],[.077,.134,.134,ink],
        [.082,.116,.116,ink],[.074,.109,.109,0x26354c]],22,true),1,Math.PI*.5);
    });
    surface(m,finish.crystal,()=>{
      m.ellipsoid(0,0,.051,.118,.118,.051,0x426284,19,11);
      const mark=(t,v)=>{
        const x=.102*t-.093+.022*v,y=x+.057-.033*v;
        return [x,y,.058+.051*Math.sqrt(Math.max(0,1-(x*x+y*y)/.014))];
      };
      sheet(m,mark,9,2,(t,v)=>v===1?0x85bbcb:0xdfedf6,true);
      bead(m,.027,.063,.102,.011,pearl);
    });
  },1,-.307);
}
