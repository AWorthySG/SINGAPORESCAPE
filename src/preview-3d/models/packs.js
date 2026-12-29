// Field and market gear is centred over the lower back. Model both
// sides of anything projecting above a shoulder, even under the brim.
import {piping,sheet,tint} from '../modelling.js';
import {surface,finish} from '../surfaces.js';
import {bead,brass,leather,gold,pearl,sides,tau} from './figure.js';

export function creel(m) {
  // Alternating strips pass inside and outside each stake.
  const low=m.coarse;
  const reed=(u,v,k=0)=>{
    const a=u*tau;
    const w=.158+.042*v+.014*Math.sin(v*Math.PI)+k;
    return [Math.sin(a)*w,-.175+.212*v,.083+Math.cos(a)*(w-.094)];
  };
  surface(m,finish.cane,()=>{
    sheet(m,(u,v)=>reed(u,v,-.006),20,4,0x77411b);
    const spokes=low?14:24;
    for(let j=0;j<spokes;j++)piping(m,t=>reed((j+.5)/spokes,t),4,.008,0xeaa150,5);
    for(let j=0;j<6;j++){
      const k=j%2?1:-1;
      const ring=(t,v)=>reed(t,(j+.11+v*.86)/6,.006+.011*k*Math.sin(spokes*.5*tau*t));
      sheet(m,ring,low?21:48,2,(t,v)=>tint(j%2?0xd58c39:0xefad48,.86+v*.231));
    }
    for(const j of [0,1])piping(m,t=>reed(t,j,.002),24,.016,0xffc068);
    m.lathe([[-.187,0,0,0x703517,.085],[-.174,.159,.073,0x9e5524,.085]],18);
    m.lathe([[.04,.205,.119,0x9e5524,.085],[.058,.219,.125,0xd8872c,.085],
      [.071,.211,.115,0xffc654,.085],[.089,.144,.076,0xe49530,.085],[.093,0,0,0xecab44,.085]],24,true);
  });
  m.curve([[0,.093,.109,.026,leather],[0,.086,.186,.028],[0,.058,.215,.026],
    [0,-.019,.217,.026],[0,-.055,.203,.016]],7);
  bead(m,0,-.024,.239,.021,gold);
  for(const d of sides) {
    const x=.166*d;
    m.curve([[x,.045,.151,.012,leather],[.202*d,.128,.094,.011],[.229*d,.137,0,.012],
      [.293*d,.19,-.096,.021]],7);
    m.group(.182*d,.115,.13,0,()=>{
      m.ellipsoid(0,0,0,.043,.057,.044,pearl,10,6);
      m.lathe([[.004,.044,.045,0xdb2921],[.034,.04,.041,0xf74c31],[.059,.015,.016,0xff6550],[.06,0,0]],12,true);
      m.rod(0,.05,0,0,.091,0,.009,brass,6);
    },1,-.068,-.254*d);
  }
}

function husk(m) {
  // Five seams converge at the stalk. The tips point away from the
  // centre of each lobe and shorten close to the ends of the fruit.
  const shape=(u,v,w=0)=>{
    const a=u*tau,b=(v-.5)*Math.PI,r=Math.cos(b);
    const lip=.009*Math.cos(a*5+.444*v);
    return [(.15+w+lip)*r*Math.sin(a),(.192+w)*Math.sin(b),(.146+w+lip)*r*Math.cos(a)];
  };
  sheet(m,shape,25,10,(u,v)=>tint(0x73891f,.73+.24*v+.173*Math.cos(u*5*tau)));
  const rings=m.coarse?6:9;
  for(let i=0;i<rings;i++){
    const t=(i+.5)/rings,count=5*Math.max(1,Math.round(Math.sin(Math.PI*t)*(m.coarse?2.7:4)));
    for(let j=0;j<count;j++){
      const u=(j+.5*(i%2))/count;
      const ring=(j*7+i*13)%11;
      const tip=shape(u+.007,t+.009,.022+.0019*ring);
      const base=[[u-.58/count,t],[u,t-.624/rings],[u+.58/count,t],[u,t+.624/rings]];
      const p=base.map(([a,b])=>shape(a,b,.001));
      for(let k=0;k<4;k++){
        const c=tint(k<2?0x708222:k===2?0xb4c838:0x96ab24,.903+.022*ring);
        m.tri(p[k],p[(k+1)%4],tip,c);
      }
    }
  }
  m.curve([[0,.171,0,.037,0x524627],[.008,.213,0,.021,0x7f4822],[.058,.262,-.017,.022,0x9c5e29]],10);
  m.rod(.057,.261,-.017,.062,.265,-.018,.019,0xd99c58);
}

export function durianBasket(m,strap) {
  m.group(0,.008,.113,0,()=>husk(m),.934,.137,.139);
  const hoop=(t,v)=>{
    const a=t*tau;
    return [(.129+.052*v)*Math.sin(a),-.188+.16*v,.104+(.134+.07*v)*Math.cos(a)];
  };
  for(let j=0;j<11;j++)piping(m,t=>hoop(j/11,t),6,.008,strap,5);
  for(const v of [.147,.543,.971])piping(m,t=>hoop(t,v),21,.011,0xeeb860);
  for(const d of sides){
    const x=.156*d;
    m.curve([[x,-.036,.191,.016,leather],[.207*d,.079,.115,.016],
      [.217*d,.193,-.016,.021],[.269*d,.238,-.085,.022]],7);
    bead(m,x,-.033,.185,.016,gold);
  }
}

export function newspaperSack(m,shade){
  function knot(t,v) {
    const a=tau*t;
    const gather=.017*Math.sin(10*a+v*2)*(.33+v);
    const belly=Math.abs(Math.sin(Math.PI*v))**.73;
    const radius=.038+.148*belly+gather;
    return [radius*Math.sin(a),-.214+.336*v,.089+(radius*.731)*Math.cos(a)];
  }
  sheet(m,knot,36,11,(u,v)=>tint(0xcd8746,.867+.187*v+.126*Math.sin(u*10*tau+.49*v)));
  const neck=(t,v)=>{
    const a=t*tau,r=.041+.071*v+.016*Math.sin(10*a+v);
    return [r*Math.sin(a),.105+.087*v+.014*Math.sin(8*a)*v,.089+.798*r*Math.cos(a)];
  };
  sheet(m,neck,33,4,(u,v)=>tint(0xe1a15a,.762+.241*v+.127*Math.sin(6*tau*u)));
  piping(m,t=>neck(t,1),33,.007,0xffc88a);
  for(const h of [-.01,.013])piping(m,t=>[.077*Math.sin(tau*t),.114+h,.089+.058*Math.cos(tau*t)],16,.015,shade);
  for(const d of sides){
    piping(m,t=>[.071*d*Math.sin(t*tau),.111+.032*Math.sin(t*tau*2),.15+.052*Math.abs(Math.sin(t*tau))],
      21,.008,leather);
    m.group(d*.076,.162,.091,.108*d,()=>{
      m.rod(0,0,0,0,.19,0,.039,pearl,11);
      m.frustum(0,.181,0,.041,.041,.025,0xe4d5af,10);
      m.frustum(0,.195,0,.029,.029,.006,0x7a5442,10);
      m.frustum(0,.096,0,.042,.042,.035,d>0?0xcb4023:0x145a71,10);
      m.frustum(0,.073,0,.042,.042,.009,0x576371,9);
    },.873,0,-.422*d);
  }
  m.block(0,-.056,.225,.157,.116,.019,0xf2be74,.011);
  for(const d of sides)m.rod(-.047,d*.039-.057,.241,.047,-.057-d*.039,.241,.006,leather,5);
}

// Flatten the canvas into a rounded rectangle and pull it in just
// behind the retaining straps, where the top flap presses on the bag.
export function rucksack(m,c,shade,edge) {
  const flat=x=>Math.sign(x)*Math.pow(Math.abs(x),.53);
  const shell=(t,v)=>{
    const a=t*tau;
    const b=Math.sin(v*Math.PI)**.39;
    const width=.141+.043*b;
    const x=width*flat(Math.sin(a));
    const z=flat(Math.cos(a))*(.056+.035*b+.009*Math.cos(10*v+a));
    return [x,-.154+.347*v,.064+z];
  };
  sheet(m,shell,m.coarse?14:26,m.coarse?5:9,(t,v)=>tint(c,.749+.279*v+.057*Math.cos(t*tau*9+v*3)));
  for(const v of [0,1]){
    const edge=t=>shell(t,v);
    piping(m,edge,26,.015,shade);
    m.ellipsoid(0,v?.192:-.15,.068,.149,.026,.063,c,13,5);
  }
  const yoke=(u,v)=>{
    const x=.174*(2*u-1),fold=1.57*v;
    return [x,.077+.035*(2*u-1)**2+.139*Math.sin(fold),
      .057+(.142-.021*(2*u-1)**4)*Math.cos(fold)];
  };
  sheet(m,yoke,m.coarse?8:14,m.coarse?4:7,(u,v)=>tint(c,.977+.24*v));
  piping(m,t=>yoke(t,0),15,.011,shade);
  piping(m,t=>yoke(t,.095),15,.004,edge);
  for(const d of sides){
    const tab=(u,v)=>[.092*d+.036*(u-.5),-.102+.302*v,
      .164+.046*Math.sin(2.9*v)*Math.sin(2.9*v)-.028*(2*v-1)**6];
    sheet(m,tab,m.coarse?1:3,m.coarse?6:13,shade);
    m.group(.092*d,.055,.213,0,()=>{
      m.block(0,0,0,.061,.067,.034,shade,.011);
      m.block(0,.004,.011,.052,.055,.023,edge,.006);
      m.block(0,.01,.021,.038,.026,.013,shade,.003);
      bead(m,0,-.031,.016,.009,brass);
    });
    m.group(.196*d,-.036,.08,.351*d,()=>{
      m.block(0,0,.007,.079,.188,.121,shade,.021);
      m.block(0,.015,.012,.087,.152,.128,c,.019);
      m.block(0,.046,.013,.088,.036,.137,shade,.009);
    });
  }
}
