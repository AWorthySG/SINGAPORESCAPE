import { sheet, piping, tint } from '../modelling.js';
import { surface, finish } from '../surfaces.js';

const tau=Math.PI*2;
// A shallow shell, with a rolled rim, concave bowl and a darker root.
// Local +Z faces out. The shape at the tip distinguishes the rounded ears
// of cats and primates from the taller folded ears of browsing animals.
export function pinna(m,sign,w,h,c,inner,point=0) {
  const rim=tint(c,1.19),low=tint(inner,.59),n=m.coarse?12:20;
  const profile=(a,r,z)=>{
    const s=Math.sin(a),v=Math.cos(a),tip=point*Math.max(0,v);
    return [w*(s*r*(1-.62*tip)+sign*(.19*v+.103*tip)*r),
      h*(v*r+tip*r*.26),w*(z-.23*tip*r-.157*v*r)];
  };
  const strip=(r0,z0,r1,z1,base,edge)=>{
    sheet(m,(u,v)=>profile(u*tau,r0+v*(r1-r0),z0+v*(z1-z0)),n,1,(_,v)=>v?edge:base);
  };
  strip(.001,-.561,.747,-.32,tint(c,.76),c);
  strip(.747,-.32,1,.082,c,c);
  strip(1,.082,.884,.337,c,rim);
  strip(.884,.337,.767,.422,rim,rim);
  strip(.767,.422,.659,.315,rim,inner);
  surface(m,finish.skin,()=>{
    strip(.659,.315,.478,.045,inner,low);
    strip(.478,.045,.001,-.09,low,tint(low,.804));
  });
  if(m.coarse)return;
  for(let i=-2;i<=2;i++){
    const u=i*.171;
    m.sweep([[w*u,-h*.819,w*.456,.067*w,tint(c,.81)],
      [w*(u+.037*sign),-h*.481,w*.35,.101*w,rim],
      [w*(u-.126*sign),-h*(.181+.147*Math.sin(i*2)),w*.23,.003*w,inner]],5,true);
  }
}

// Follow the curvature of the animal. The dark roots are buried beneath
// the coat. The raised centre and split tips are visible from the side too.
// The small variation in length and curl is tied to a local patch, so no
// lock changes shape when the animal turns, breathes or changes its gait.
export function pelage(m,radii,a0,a1,top,drop,turn,shade,shine,count=10) {
  if(m.coarse)return;
  const [w,h,d]=radii;
  const f=(a,t,out)=>{
    const r=Math.cos(t);
    return [Math.sin(a)*(w+out)*r,(h+out)*Math.sin(t),Math.cos(a)*(d+out)*r];
  };
  for(let i=0;i<count;i++){
    const t=(i+.5)/count,seed=Math.sin(i*2.34+a0*1.861);
    const a=a0+(a1-a0)*t;
    const y=top+.089*Math.sin(4.3*i+a)+.057*seed;
    const width=(a1-a0)/count*(.895+.119*seed);
    const length=drop*(.921+.197*Math.cos(i*3.79)+.115*seed);
    const curve=turn*(.815+.109*seed+.168*Math.cos(i*2.37));
    const base=tint(shade,.856+.084*seed),mid=tint(shade,1.046+.112*seed);
    const tip=tint(shine,.97+.063*seed);
    const lock=(u,v)=>{
      const s=u*2-1;
      const taper=(1-.966*v*v)*(.638+.335*Math.sin(v*3.4));
      const k=a+v*curve+width*(s*taper+.169*seed*Math.sin(v*3.14159));
      const fall=y-v*length+Math.abs(s)*.052*Math.sin(v*3.14159);
      const depth=(v-.201)*.041+.026*Math.sin(3.14*v)*(1-.854*s*s);
      return f(k,fall,depth);
    };
    sheet(m,lock,2,4,(u,v)=>v===0?base:v===1?tip:u===.5?mid:shade);
    if(i%3===0)piping(m,u=>lock(.306+.161*u,u*.831+.137),4,u=>.0026*(1-u*.89),tip,4);
  }
}

// The muzzle can roll with the jaw while the bridge and brow stay on the
// skull. Only the moist nose, lip and whisker follicles get a wet finish.
export function felineMuzzle(m,rise,c,inner,lip){
  m.group(0,rise,0,0,()=>{
    m.ellipsoid(0,-.039,.255,.083,.104,.078,c,14,8);
    m.ellipsoid(0,-.149,.248,.119,.067,.087,inner,14,8);
    for(const d of [-1,1]){
      m.ellipsoid(.066*d,-.102,.265,.107,.079,.084,inner,16,9);
      if(!m.coarse)for(let j=0;j<3;j++){
        const x=d*(.074+j*.026);
        m.ellipsoid(x,-.098+.009*(j%2),.35-.012*j,.005,.005,.004,tint(c,.761),6,4);
      }
      m.curve([[0,-.129,.339,.009,lip],[d*.052,-.149,.337,.006],
        [d*.104,-.148,.323,.004],[d*.122,-.142,.316,.001]],6);
    }
    surface(m,finish.wet,()=>{
      m.lathe([[-.099,0,0,lip,.34],[-.08,.034,.021,lip,.343],[-.061,.062,.033,0x4a263b,.334],
        [-.043,.069,.028,0x71354b,.329],[-.034,.051,.023,0x9d5162,.324],[-.032,0,0]],16,true,true);
      m.sweep([[0,-.077,.351,.007,lip],[0,-.115,.337,.006],[0,-.131,.337,.009]],7);
      for(const d of [-1,1])
        m.ellipsoid(.038*d,-.063,.358,.015,.009,.009,lip,7,4);
    });
  });
}
