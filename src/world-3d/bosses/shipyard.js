import {surface,finish,illuminated} from '../../preview-3d/surfaces.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {vane} from '../creatures/vanes.js';
import {sides,brass,cream,red,gold,bead,loop} from './forms.js';
const iron=0x52556f,gunmetal=0x323449,chrome=0xb1bfd0;

// The hull tapers at the bow and squares off towards the transom.
// Cleats and stanchions use the same sheer as the actual deck.
export function keel(m,p,chip){
  const {c,k}=p;
  const profile=[[-.555,.188],[-.47,.294],[-.291,.342],[-.03,.356],[.169,.329],
    [.314,.283],[.43,.229],[.545,.088],[.613,.005]];
  const bands=[[.181,.89,.52,0x572032],[.246,.916,.628,k],[.358,.951,.809,red],
    [.408,.959,.868,0xaf2928],[.429,.968,.884,gunmetal],[.607,.997,.986,c],
    [.662,1,1,brass],[.684,1.004,1.006,cream]];
  const pt=(d,j,i=7)=>{
    const [z,x]=profile[j],[y,l,w]=bands[i];
    return [x*d*w,y+.027*(z*z*3.431)*i/7,z*l];
  };
  for(let j=1;j<profile.length;j++){
    for(const d of sides)for(let i=1;i<bands.length;i++)
      m.quad(pt(d,j-1,i-1),pt(d,j,i-1),pt(d,j,i),pt(d,j-1,i),bands[i][3]);
    for(const [i,col] of [[0,gunmetal],[7,0xbe8151]])
      m.quad(pt(-1,j-1,i),pt(1,j-1,i),pt(1,j,i),pt(-1,j,i),col);
  }
  for(const j of [0,8])for(let i=1;i<bands.length;i++)
    m.quad(pt(1,j,i-1),pt(-1,j,i-1),pt(-1,j,i),pt(1,j,i),bands[i][3]);
  if(chip)return;
  for(const d of sides){
    for(let i=0;i<8;i++){
      const a=pt(d,i),b=pt(d,i+1);
      m.rod(...a,a[0],a[1]+.059,a[2],.007,chrome,5);
      m.rod(a[0],a[1]+.059,a[2],b[0],b[1]+.059,b[2],.006,cream,5);
      if(i>0&&i<6){
        const u=pt(d,i,5),v=pt(d,i+1,5);
        const yaw=Math.atan2(d*(v[2]-u[2]),d*(u[0]-v[0]));
        m.group((u[0]+v[0])*.5+d*.003,.589,(u[2]+v[2])*.5,yaw,()=>{
          m.rod(0,0,-.017,0,0,.008,.03,gunmetal,10);
          loop(m,0,0,.009,.033,.033,.007,brass,11);
          if(!m.coarse)m.rod(.003,.018,.011,-.018,-.003,.011,.004,chrome,5);
        });
      }
    }
    m.group(.183*d,.834,.207,1.571*d,()=>{
      for(let i=-1;i<=1;i++)m.block(i*.071,-.043,0,.061,.049,.018,gunmetal,.004);
    });
  }
  // Painted stripe on the pennant is a real pleat on either side.
  vane(m,[[[0,.99,.164],[0,1.084,.164]],[[.071,1.01,.133],[.071,1.103,.133]],
    [[.136,.998,.079],[.136,1.081,.079]],[[.204,1.046,.063],[.204,1.048,.063]]],red,0x89253c);
}

export function grille(m,p,s,base){
  const wide=s.rail?.338:.277;
  for(const d of sides){
    const x=-.044+wide*d;
    m.curve([[x,.35,.153,.032,gunmetal],[x,.431,.266,.031,brass],
      [x-.014*d,.666,.284,.023,p.c],[x-.061*d,.729,.227,.022,gunmetal]],8);
    m.group(x,.43,.273,0,()=>{
      m.rod(0,0,-.058,0,0,0,.053,gunmetal,10);
      loop(m,0,0,.002,.046,.046,.009,chrome,10);
      surface(m,illuminated.lamp,()=>m.rod(0,0,0,0,0,.017,.037,0xffd26a,10));
    });
    m.rod(x,.684,.197,x+.068*d,.716,.216,.009,iron,6);
    m.block(x+.071*d,.652,.21,.057,.142,.046,gunmetal,.011);
    m.block(x+.071*d,.652,.235,.041,.12,.011,chrome,.004);
    m.rod(x,.347,-.081,x+d*.144,.364,-.091,.042,gunmetal,7);
    m.frustum(x+d*.149,.273,-.091,.038,.041,.19,iron,9);
    m.frustum(x+d*.149,.182,-.091,.069,.062,.036,gunmetal,10);
    if(!m.coarse)for(let j=0;j<3;j++)m.frustum(x+d*.149,.323-.041*j,-.091,.044,.044,.016,gold,8);
  }
  m.block(0,.202,.269,base*1.324,.076,.058,gunmetal,.018);
  for(let i=-3;i<=3;i++)m.rod(i*.051,.187,.297,i*.051,.224,.297,.009,chrome,6);
  if(!s.rail)return;
  for(const d of sides)for(let j=-4;j<=4;j++){
    const x=d*.295,z=j*.069;
    m.block(x,.015,z,.173,.033,.054,iron,.008);
    m.block(x,.185,z,.172,.033,.055,gunmetal,.008);
  }
}

export function gallery(m,p){
  for(const d of sides)for(let j=0;j<3;j++){
    const angle=(.976+.663*j)*d;
    m.group(0,0,0,angle,()=>{
      const y=.231+(j%2)*.174,z=j%2?.298:.321;
      m.block(0,y,z,.076,.122,.035,brass,.009);
      m.block(0,y,z+.018,.044,.097,.021,0x513442,.009);
      m.rod(0,y,z+.032,0,y+.04,z+.028,.011,gold,5);
    });
  }
  for(let i=0;i<12;i++)m.group(0,.971,0,i*Math.PI/6,()=>{
    m.curve([[0,-.022,.279,.016,brass],[0,.014,.259,.019,0xff7944],[0,.117,.062,.016,brass]],5);
  });
  m.frustum(0,1.134,0,.021,.011,.174,brass,9);
  bead(m,0,1.226,0,.02,gold);
}

export function eave(m,c){
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4;
    m.group(0,0,0,a,()=>{
      const roof=(u,v)=>{
        const t=Math.PI*u/4,r=.102+.386*v;
        const arc=.038*Math.sin(Math.PI*u)*v;
        return [(r-arc)*Math.sin(t),1.018-.197*v+.071*v*v*v-arc,(r-arc)*Math.cos(t)];
      };
      surface(m,finish.bronze,()=>{
        sheet(m,roof,6,5,(u,v)=>v===1?gold:u<.13||u>.87?brass:c);
        piping(m,v=>roof(0,v),6,.016,brass);
        piping(m,u=>roof(u,1),6,.017,gold);
      });
      if(!(j%2)){
        m.rod(0,.884,.479,0,.809,.475,.009,brass,6);
        m.frustum(0,.783,.475,.028,.014,.057,gold,8);
        bead(m,0,.748,.475,.012,gunmetal);
      }
    });
  }
}
