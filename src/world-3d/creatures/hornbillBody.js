// The great hornbill in flight. Broad fingered wings and the banded tail are
// built feather by feather, so they keep their thickness from every side.
import {finish,surface} from '../../preview-3d/surfaces.js';
import {casque,hornbillBeak} from './hornbill.js';
import {iris,shade,dark,sides} from './shapes.js';

const night=0x2a2634,slate=0x514b60,cream=0xfbeac6,ivory=0xfff6de,sand=0xe8c996,sun=0xf5c64a;

// A closed, rounded vane that lies back along the wing. Angle 0 trails
// behind the bird and larger angles fan out towards the wing tip.
function vane(m,d,x,y,z,angle,length,width,base,tip,split=.38,droop=0){
  m.group(x,y,z,-d*angle,()=>{
    // Overlapping vanes hide most of each other. Six sides are enough.
    const n=m.coarse?4:6;
    m.lathe([[-.02,width*.31,.011,base],[length*split*.8,width*.92,.014,base],
      [length*(split+.04),width*.97,.013,tip],[length*.81,width*.96,.011,tip],
      [length*.95,width*.61,.007,tip],[length,0,0,tip]],n,true);
    // The quill runs down the pale part of a long feather only.
    if(!m.coarse&&split<.5)m.sweep([[0,length*split,.013,.005,sand],[0,length*.93,.009,.001,sand]],4);
  },1,-1.571-droop);
}
function wing(m,d,phase){
  const beat=Math.sin(phase),lag=Math.sin(phase-.9);
  m.group(d*.115,.071,.041,d*.12,()=>{
    const n=m.coarse?3:6;
    // Inner wing: secondaries under three rows of dark coverts.
    for(let i=0;i<n;i++){
      const u=i/(n-1),x=d*(.03+.29*u);
      vane(m,d,x,-.006,-.03,.03+.2*u,.33+.035*u,.046*(6/n),night,ivory,.62,.06);
    }
    for(let r=0;r<(m.coarse?1:2);r++)for(let i=0;i<n+1;i++){
      const u=i/n,x=d*(.01+.33*u);
      vane(m,d,x,.009+.009*r,.012+.024*r,.02+.23*u,.225-.081*r,.041*(6/n),r%2?slate:night,r%2?night:slate,.7,.02);
    }
    m.curve([[-d*.02,0,.031,.056,night],[d*.17,.015,.061,.046,night],[d*.35,.01,.041,.036,night]],9);
    m.group(d*.34,.008,.026,0,()=>{
      const q=m.coarse?4:8;
      for(let i=0;i<q;i++){
        const u=i/(q-1);
        vane(m,d,d*(.01+.105*u),-.004-.003*i,-.034+.058*u,.2+1.52*u,.41+.09*Math.sin(u*2.6),.041*(8/q),night,i%2?cream:ivory,.36,-.05*u);
      }
      if(!m.coarse)for(let r=0;r<2;r++)for(let i=0;i<6;i++){
        const u=i/5;
        vane(m,d,d*(.004+.092*u),.012+.01*r,-.012+.05*u+.012*r,.17+1.47*u,.205-.071*r,.038,r?night:slate,r?slate:night,.7);
      }
      m.curve([[-d*.02,.002,.013,.037,night],[d*.07,.006,.029,.031,night],[d*.131,.004,.033,.009,night]],8);
    },1,0,d*(.17+.33*lag));
  },1.24,-.87,d*(.36+.47*beat));
}
function tail(m){
  const n=m.coarse?3:6;
  for(let i=0;i<n;i++){
    const u=n===1?0:i/(n-1)*2-1,a=u*.55;
    m.group(.035*u,.004-.012*Math.abs(u),-.26,-a,()=>{
      m.lathe([[-.03,.03,.012,cream],[.14,.056,.015,cream],[.18,.059,.015,night],[.275,.063,.014,night],
        [.29,.063,.014,ivory],[.38,.055,.011,ivory],[.43-.03*u*u,0,0,ivory]],m.coarse?6:8,true);
    },1,-1.63);
  }
  for(let i=0;i<(m.coarse?1:4);i++){
    const u=m.coarse?0:i/3*2-1;
    vane(m,1,.045*u,.028,-.19,-.36*u,.18,.048,night,slate,.7);
  }
}
function claws(m,step){
  for(const d of sides){
    const x=d*.064,z=-.021+.027*step*d;
    m.curve([[x,-.119,-.041,.031,cream],[x*1.08,-.176,z,.017,sun],[x*1.08,-.201,z+.017,.017,0xe9a126]],7);
    for(let i=-1;i<=1;i++)m.sweep([[x,-.199,z+.012,.014,0xe9a126],[x+i*.03,-.211,z+.057,.014,sun],
      [x+i*.036,-.237,z+.066,.003,dark]],5);
  }
}
function head(m,hit){
  m.ellipsoid(0,0,0,.143,.146,.157,night,18,11);
  // Yellow-stained cheeks below a black mask.
  for(const d of sides){
    m.ellipsoid(d*.079,-.071,-.031,.077,.083,.096,sun,12,7);
    m.group(d*.119,.031,.066,d*.93,()=>{
      surface(m,finish.skin,()=>m.ellipsoid(0,0,-.009,.049,.049,.021,0xe5461e,14,8));
      iris(m,0,0,.007,.031,0xf28a22,0xfffef0,.61);
      m.curve([[-.047,.029,.021,.005,dark],[-.004,.051,.029,.013,dark],[.046,.037,.021,.005,dark]],7);
    });
  }
  surface(m,finish.horn,()=>{
    if(!m.coarse){
      m.group(0,-.019,.082,0,()=>hornbillBeak(m,.047+.183*hit,false),.93);
      m.group(0,-.031,-.031,0,()=>casque(m,'sun'),.8);
      return;
    }
    m.curve([[0,-.017,.104,.087,0xffc43a],[0,.004,.241,.096],[0,-.009,.371,.069,0xf9a02c],
      [0,-.061,.487,.038,0xe66421],[0,-.131,.541,.004]],10);
    m.curve([[0,-.071,.126,.057,0xe9981f],[0,-.071,.267,.055],[0,-.086,.451,.006]],8);
    m.curve([[0,.111,.021,.057,sun],[0,.171,.141,.079,0xffc22e],[0,.187,.291,.061,0xf6a42a],[0,.211,.391,.006]],9);
  });
}

export function hornbill(m,p){
  const {t,hit,step}=p,phase=t*9.83+.61;
  const y=.571+.061*Math.sin(phase-.589)-hit*.151;
  m.group(0,y,.13*hit,0,()=>{
    m.curve([[0,-.007,-.331,.041,cream],[0,-.001,-.211,.121,night],[0,.004,-.061,.169,night],
      [0,.029,.077,.171,night],[0,.091,.176,.134,night],[0,.159,.229,.113,cream]],16);
    m.ellipsoid(0,-.067,-.061,.139,.121,.251,cream,16,9);
    // Feathered ruff where the pale neck meets the dark mantle.
    m.curve([[0,.061,.151,.128,cream],[0,.131,.219,.121,cream],[0,.201,.249,.111,sun]],15);
    if(!m.coarse)for(let i=0;i<11;i++){
      const a=(i/10-.5)*4.4,s=Math.sin(a),c=Math.cos(a);
      m.sweep([[s*.106,.113-.016*c,.206+c*.099,.027,cream],[s*.146,.061-.031*c,.177+c*.121,.037,cream],
        [s*.151,.019-.051*c,.151+c*.121,.002,ivory]],5,true);
    }
    for(const d of sides)wing(m,d,phase);
    tail(m);
    claws(m,step);
    m.group(0,.231,.276,.21,()=>head(m,hit),1.06,.041+.171*hit);
  },1.12,.021+.174*hit);
}
