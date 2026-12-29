import {finish,surface} from '../surfaces.js';
import {sheet,piping,tint} from '../modelling.js';
import {bead,gold,gleam,pearl,sides,tau} from './figure.js';
import {lock} from './tresses.js';

// Sculpt a curved petal with a pinched root, a folded lip and shaded
// throat. The centre is visible even from above when the dancer turns.
export function blossom(m,colour,inside=0xff9522){
  for(let j=0;j<5;j++)m.group(0,0,0,0,()=>{
    const at=(t,u,k=0)=>{
      const v=u*2-1;
      const w=Math.sqrt(Math.max(0,Math.sin(Math.PI*t)))*(.302+.305*t);
      return [w*v,t*(.939+.092*Math.cos(2*v)),.113+.079*j/5+.268*t-.273*t**4+.107*w*v*v+t*v*.065+k];
    };
    if(!m.coarse)sheet(m,(t,u)=>at(t,u,-.041),6,3,tint(colour,.74));
    sheet(m,at,m.coarse?5:9,m.coarse?3:5,(t,u)=>t<.168?inside:
      tint(colour,.849+.253*t+.055*Math.cos(13*u+3*t)),true);
    if(!m.coarse)piping(m,t=>at(t*.538,.508,.014),5,t=>.029*(1-t),tint(colour,1.134),4);
  },1,0,tau*j/5);
  m.ellipsoid(0,0,.321,.294,.294,.195,inside,11,6);
  if(!m.coarse)for(let j=0;j<6;j++)bead(m,.202*Math.sin(tau*j/6),.202*Math.cos(tau*j/6),.443,.057,gleam);
}
export function hair(m){
  const umber=0x49222a;
  const dome=(u,v)=>{
    const a=u*tau,c=Math.cos(a),s=Math.sin(a);
    const front=Math.max(c,0);
    const start=-.61+.642*(c+1)+.428*front;
    const t=start+(Math.PI*.5-start)*v;
    return [.422*Math.cos(t)*s,.947+.603*Math.sin(t),.397*Math.cos(t)*c-.031];
  };
  sheet(m,dome,m.coarse?17:37,m.coarse?6:13,(u,v)=>tint(umber,1+.184*v+.094*Math.sin(tau*13*u)));
  for(let i=-5;i<=5;i++){
    const a=i*.309;
    const d=Math.sin(a),z=-Math.cos(a);
    const q=.027*Math.sin(4.4*i),tip=.277+.064*Math.cos(i*2.715)+.057*Math.abs(d);
    const wave=.031*Math.sin(i*2+.627);
    const at=(r,y,w,twist=0)=>[r*d-twist*z,y,r*z-.028+w*.225,w];
    const c=tint(0x743327,.949+.154*Math.cos(i*1.482));
    lock(m,[[d*.024,1.51,-.046,.056],at(.204,1.451,.088,.037),
      at(.347,1.293,.114,wave),at(.406,1.083,.135,-wave),
      at(.421,.889,.136,-.025),at(.446,.705+q,.127,.016+wave),
      at(.462,.533+q,.109,.063+q*.689),at(.499,tip+.091,.067,.019),
      at(.503,tip,.034,-.016),at(.493,tip-.026,.011,-.041),
      at(.464,tip+.024,.001,-.059)],c,[d,.316,z],.731);
    if(!m.coarse&&i%2===0)lock(m,[at(.395,1.16,.011),
      at(.483,1.013,.033,q),at(.514,.838,.045,q-.061),
      at(.537,.691,.05,.017),at(.539,.523+q,.04,.076),
      at(.563,.414,.017,.143),at(.597,.468,.001,.213)],tint(c,1.316),[d,.063,z]);
  }
  for(const d of sides){
    lock(m,[[.081*d,1.471,.041,.019],[.242*d,1.423,.148,.082],
      [.315*d,1.298,.145,.061],[.369*d,1.124,.139,.057],
      [.394*d,.975,.151,.06],[.411*d,.853,.149,.068],
      [.402*d,.744,.174,.042],[.364*d,.649,.119,.015],
      [.398*d,.62,.141,.001]],0x642424,[d*.669,.247,1]);
    if(!m.coarse)lock(m,[[.288*d,1.394,.121,.022],[.347*d,1.29,.159,.034],
      [.339*d,1.205,.181,.024],[.379*d,1.124,.19,.02],
      [.365*d,1.037,.181,.001]],0xa0572e,[.673*d,0,1]);
  }
}

export function garland(m){
  surface(m,finish.hair,()=>hair(m));
  const at=t=>{
    const c=Math.cos(t),f=Math.max(0,c),s=Math.sin(t);
    return [s*(.405-.026*f),1.369+.059*c-.017*Math.sin(t*3),(.381-.118*f)*c-.017];
  };
  // A silk bow holds the lower locks. It belongs to the hair here, so
  // a glance, turn or sprint cannot strand its ribbon on the jacket.
  m.group(0,.639,-.549,Math.PI,()=>surface(m,finish.cloth,()=>{
    m.ellipsoid(0,0,-.023,.06,.064,.099,0x226337,14,7);
    for(const d of sides){
      const loop=(u,v)=>{
        const a=tau*v,w=.022+.093*Math.sin(.201+2.283*u);
        return [d*(.005+u*.189),.059*u+w*Math.cos(a),.023*u+.482*w*Math.sin(a)];
      };
      sheet(m,loop,9,11,(u,v)=>tint(0x7ccd82,.747+.36*u+.137*Math.sin(17*v)),d<0);
      sheet(m,(u,v)=>[d*(.194+u*.007),.059+.072*v*Math.cos(tau*u),
        .023+.034*v*Math.sin(tau*u)],13,4,0x307855);
      piping(m,t=>loop(1,t),13,.006,gleam,5);
      const end=(t,w)=>[d*(.036+.142*t+.083*(w-.5)+.027*Math.sin(t*5)),
        -.008-.248*t+.034*Math.cos(t*5)+.029*Math.sin(Math.PI*w)*t,
        .024+.041*Math.sin(t*3.641)+.031*t];
      sheet(m,end,9,5,(u,v)=>tint(0x64b67c,.844+.224*Math.sin(6*v)),d<0);
      piping(m,t=>end(t,.893),8,.005,gold,5);
      bead(m,...end(.942,.514),.023,gold);
    }
    m.group(0,.019,.059,0,()=>blossom(m,pearl,gold),.081);
  }));
  const stem=0x367023;
  surface(m,finish.leaf,()=>{
    piping(m,t=>at(t*tau),36,.028,stem);
    for(let j=0;j<18;j++){
      const a=tau*j/18;
      m.group(...at(a),a,()=>{
        sheet(m,(t,v)=>{
          const w=(v-.5)*.096*Math.sin(t*Math.PI);
          return [w,.013+.154*t,.017+.056*t-.443*Math.abs(w)];
        },6,4,(t,v)=>v<.5?0x609831:0x9ab539,true);
        piping(m,t=>[0,.013+.147*t,.018+.057*t],4,.0046,0xb8ca53,4);
      },1,-.071,j%2?-.703:.576);
    }
  });
  for(let j=-4;j<=4;j++){
    const a=.363*j;
    const c=[pearl,0xfcab1c,0xf84a83,0xffedd1,0xff98af][Math.abs(j)];
    m.group(...at(a),a,()=>blossom(m,c,j%2?0xf56a25:gold),j===0?.123:j%2?.087:.105,-.481,j*.483);
  }
  if(!m.coarse)for(let j=0;j<7;j++){
    const a=1.762+j*.461;
    m.group(...at(a),a,()=>blossom(m,j%2?pearl:0xfc5184),.057,-.317,j*.375);
  }
}
