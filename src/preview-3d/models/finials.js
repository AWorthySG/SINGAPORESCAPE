// Shaped brims and raised fittings. Keep the face opening and the cross
// visible. The broad planes should still read when a hero is 50px tall.
import { sheet,piping,tint } from '../modelling.js';
import { finish,surface } from '../surfaces.js';
import { brass,bead,gleam,gold,ink,pearl,sides,silver,steel,tau } from './figure.js';

// A feather grows in two webs along a bending rachis. The breaks in the
// trailing edge follow the direction of growth rather than crossing the shaft.
function plume(m,x,y,z,span,bend,height,rise,light,blue,deep) {
  function fan(u,v,d) {
    const t=u+.19*(1-u)*v*(d>0?1:.68);
    const a=Math.PI*t, dx=rise+Math.PI*height*Math.cos(a);
    const len=Math.hypot(span,dx);
    const width=Math.sin(Math.PI*u)**.77*bend*v*(d<0?.82:1);
    const barb=1-.31*Math.max(0,1-Math.abs((u*8)%1-.42)*9);
    const w=d*width*barb;
    return [x+span*t-dx*w/len,y+rise*t+height*Math.sin(a)+span*w/len,
      z+.065*Math.sin(a)-v*width*.65+.016*d*v];
  }
  for(const d of sides){
    sheet(m,(u,v)=>fan(u,v,d),38,4,(u,v)=>tint(v>.76?blue:d>0?light:deep,
      .93+.095*Math.sin(16*Math.PI*u)),d<0);
    for(let j=1;j<9;j++){
      const u=(j-.52)/9;
      piping(m,t=>fan(u,.09+.9*t,d),4,t=>.0065*(1-t),d>0?pearl:light,4);
    }
  }
  piping(m,t=>fan(t,0,1),18,t=>.013*(1-t)+.001,light);
}

export function tricorn(m) {
  const navy=0x102446;
  const lip=(u,v)=>{
    const a=u*tau,c=Math.cos(a),s=Math.sin(a);
    const corner=(1-Math.cos(3*a))*.5;
    const flare=.422+.165*corner**2;
    const r=.331+(.092+corner*.169)*Math.sin(1.68*v)+(flare-.435-corner*.17)*v;
    return [r*s,1.279+.041*c+.034*corner+v*(.288-.225*corner)+.072*v*Math.cos(a*3)**8,
      r*c*.956-.016];
  };
  surface(m,finish.cloth,()=>{
    m.ellipsoid(0,1.392,-.044,.38,.234,.364,0x143968,28,12);
    m.lathe([[1.267,.335,.314,0x551032],[1.285,.383,.351,0xaf2042],[1.34,.37,.34,navy],[1.38,.313,.309,navy]],32);
    sheet(m,lip,60,6,(u,v)=>v<.21?0x2e5d81:v>.93?0x453337:navy);
    piping(m,u=>lip(u,.923),60,.032,0x92461b);
    piping(m,u=>lip(u,1),60,.023,0xffd456);
    piping(m,u=>lip(u,1.033),60,.01,gleam);
    piping(m,u=>lip(u,.14),54,.012,0x5f8cac);
    plume(m,.283,1.44,.031,.442,.098,.232,.186,0x7cfbe9,0x087988,0x088093);
    plume(m,.254,1.462,.087,.381,.085,.206,.056,0x3ddace,0x075673,0x116da0);
    m.curve([[.26,1.465,.197,.012,0x094353],[.34,1.55,.193,.066,0x1f91a5],[.438,1.568,.148,0,0x5cfada]],8);
  });
  for(const d of sides){
    m.curve([[d*.014,1.443,.413,.013,brass],[d*.076,1.495,.401,.018,gold],
      [d*.094,1.532,.38,.014,gold],[d*.07,1.519,.401,.009,gleam]],6);
  }
  m.rod(0,1.446,.412,0,1.57,.398,.014,gold,8);
  bead(m,0,1.566,.401,.022,gleam);
  m.ellipsoid(0,1.476,.417,.032,.042,.024,0x21e8d0);
}

// A pointed bevor flanks the jaw. The Juggernaut wears a single forged
// cheek piece, the Halberdier a flared, fluted sallet.
export function sallet(m,id) {
  const high=id==='halberdier';
  const shell=high?0x9e254f:0x495775, shadow=high?0x451a39:0x17213f;
  const trim=high?0xf2a43c:0xabc4dc;
  for(const d of sides){
    const point=(u,v)=>{
      const a=u*1.81+.947+.164*v-.18*Math.sin(Math.PI*v);
      const tip=Math.pow(Math.max(0,1-u*3),2);
      const r=.433+.05*v+.011*Math.cos(u*28)-.048*v*tip;
      return [d*r*Math.sin(a),1.372-.071*u-v*(.289+.105*tip+(high?.075:-.15)*Math.sin(2*u)),r*Math.cos(a)*.973];
    };
    sheet(m,point,22,6,(u,v)=>v>.92?shadow:tint(shell,.96+.14*Math.cos(28*u)),d>0);
    piping(m,u=>point(u,1),22,.023,shadow);
    piping(m,u=>point(u,.924),22,.013,trim);
    piping(m,v=>point(0,v),8,.016,trim);
    m.group(...point(.089,.34),d*1.12,()=>{
      m.ellipsoid(0,0,0,.07,.07,.032,shadow,12,6);
      m.ellipsoid(0,.004,.014,.056,.056,.029,trim,12,6);
      bead(m,0,0,.037,.023,high?0xfe785d:steel);
    });
  }
  const rim=(t,v)=>{
    const a=2.82*(t-.5),c=Math.cos(a),b=Math.abs(Math.sin(a));
    const peak=high?.216:.018;
    const r=.412-.037*v;
    return [r*Math.sin(a),1.315+.059*c+peak*c**4-.139*b+.061*v,.981*r*c-.019*v];
  };
  if(high){
    sheet(m,(t,v)=>{
      const [x,y,z]=rim(t,0),c=Math.cos(2.82*(t-.5));
      return [x*(1-v*.092),y*v+(1.242+.064*c)*(1-v),z*(.933+.067*v)];
    },28,5,shell);
    sheet(m,rim,28,3,shell);
    sheet(m,(t,v)=>{
      const [x,y,z]=rim(t,1);
      return [x*(1-.28*v),y-.077*v,z*(1-.78*v)];
    },28,5,shell);
    piping(m,t=>rim(t,0),28,.024,shadow);
    piping(m,t=>rim(t,.22),28,.012,trim);
    for(const d of sides) m.curve([[d*.038,1.355,.396,.003,brass],
      [d*.038,1.459,.407,.012,trim],[0,1.51,.394,.019,trim]]);
    m.ellipsoid(0,1.484,.423,.024,.037,.014,0xfb354e);
    m.curve([[0,1.543,.389,.046,shell],[0,1.679,.242,.061,0xb14b71],
      [0,1.714,.039,.052,0x8f2957],[0,1.666,-.127,.033,shell],[0,1.513,-.347,0,shadow]],10);
  }else{
    const locking=(u,v)=>{
      const x=(u-.5)*2,w=.069+.022*Math.sin(v*3.14);
      return [x*w,1.308+.391*v+.058*Math.abs(x)*(1-v),
        .422-.182*v*v-.043*Math.abs(x)];
    };
    sheet(m,locking,6,9,(u,v)=>u===.5?0x718caa:u<.1||u>.9?shadow:steel);
    for(const i of [0,1]){
      const d=2*i-1;
      sheet(m,(t,v)=>{
        const [x,y,z]=locking(i,v);
        return [x+d*t*.038,y-.011*t,z-.14*t];
      },2,8,0x324368,d<0);
      piping(m,t=>locking(i,t),9,.011,silver);
    }
    sheet(m,(t,v)=>{
      const [x,y,z]=locking(t,1);return [x*(1-.52*v),y-.087*v,z-.295*v];
    },6,6,steel);
    piping(m,t=>locking(t,1),6,.013,steel);
    piping(m,t=>locking(t,0),6,.013,shadow);
    bead(m,0,1.609,.312,.022,silver);
  }
}

export function circlet(m){
  for(const d of sides){
    const diadem=(t,v)=>{
      const a=t*1.89,r=.35-.018*v;
      const fold=.083*Math.exp(-9*t);
      return [d*r*Math.sin(a),1.303+.048*Math.cos(a*2)+fold+v*(.041+.033*Math.sin(3.14*t)),r*Math.cos(a)*.964];
    };
    sheet(m,diadem,16,3,(u,v)=>v>.8?gleam:gold,d<0);
    piping(m,t=>diadem(t,0),16,.019,brass);
    piping(m,t=>diadem(t,.3),16,.009,gleam);
    for(let j=0;j<3;j++){
      const x=.083+.042*j, y=1.363-.016*j;
      m.curve([[x*d,y,.337-j*.015,.021,brass],[(x+.028)*d,y+.027,.325-.019*j,.029,gold],
        [(x+.041)*d,y+.066-j*.008,.279-j*.025,0,gleam]],6);
    }
  }
}

export function hornBands(m) {
  for(const d of sides) {
    m.group(.362*d,1.387,.002,0,()=>{
      for(const [h,r,c] of [[-.087,.112,brass],[-.051,.121,gold],[-.029,.105,ink],[0,.117,brass],[.015,.105,gold]])
        m.frustum(0,h,0,r,r,.021,c,14);
    },1,0,-d*1.373);
    m.curve([[d*.411,1.396,.064,.015,0xd89358],[d*.511,1.46,.053,.007,0xd5995c],[d*.516,1.544,.042,0]],5);
  }
}
