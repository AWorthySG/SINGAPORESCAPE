import { sheet, piping, tint } from '../modelling.js';
import { finish,surface } from '../surfaces.js';
import { brass,gold,ink,leather,gleam,sides } from './figure.js';

// The outer and inner edges of a pierced steel visor. Model a recessed
// leather lining beneath real openings with an angled return around each.
export function faceGuard(m,id) {
  const warm=id==='gladiator',edge=warm?0xffdf81:0xd4e8f3;
  const plate=warm?0xcb7a1e:0x6985a4,shadow=warm?0x7d381c:0x324568;
  const gap=.246,span=gap*4.5;
  const point=(a,v,raise=0)=>{
    const c=Math.cos(a),s=Math.sin(a);
    const arch=(warm?.052:.172)*(1-.61*Math.abs(a));
    const keel=.014*Math.exp(-a*a*145);
    const r=.45-.094*v+.02*Math.sin(Math.PI*v)+raise+keel;
    return [s*r,1.243+c*.082+v*(.133+arch),c*(r*.942+.014-.012*v)];
  };
  const strip=(a,b,lo,hi,k,hue,div=2)=>
    sheet(m,(u,v)=>point(a+(b-a)*u,lo+(hi-lo)*v,k),div,2,hue,a>b);
  surface(m,finish.matte,()=>strip(-span,span,.132,.88,-.041,0x141322,32));
  for(const [a,b,c] of [[0,.05,shadow],[.05,.112,edge],[.112,.192,plate],
    [.823,.904,plate],[.904,.957,edge],[.957,1,shadow]]){
    strip(-span,span,a,b,0,c,36);
  }
  for(let j=-4;j<=4;j++){
    const mid=j*gap;
    // The material between consecutive slots is a complete bridge. Its
    // sides taper inwards towards the ends, following the arch of the helm.
    const rows=[.192,.25,.344,.696,.772,.823];
    const spanAt=[.001,.06,.072,.062,.039,.001];
    for(const sign of sides){
      const nodes=rows.map((t,i)=>point(mid+sign*spanAt[i],t));
      for(let i=0;i<rows.length-1;i++){
        const r=mid+sign*gap*.5,p=nodes[i],q=nodes[i+1];
        const flared=(u,v)=>{
          const k=i+v;
          const h=rows[i]+v*(rows[i+1]-rows[i]);
          const a=mid+sign*(spanAt[i]+v*(spanAt[i+1]-spanAt[i]));
          return point(a+u*(r-a),h,.009*Math.cos(Math.PI*u/2)*Math.sin(.6283*k));
        };
        sheet(m,flared,2,1,(u,v)=>tint(plate,.941+.119*u+.026*v),sign<0);
        const inner=(k,offset)=>point(mid+sign*spanAt[k]*.84,rows[k]+offset,-.031);
        m.quad(p,q,inner(i+1,-.006),inner(i,.006),sign<0?shadow:0x46566c);
      }
      m.sweep(nodes.map((p,i)=>[...p,i===0||i===5?.001:.0046,sign<0?edge:shadow]),5);
    }
    if(!(j%2)){
      const stud=point(mid,.139,.002);
      m.ellipsoid(...stud,.011,.011,.011,warm?brass:gold,7,4);
    }
  }
  for(const sign of sides){
    strip(sign*span,sign*1.48,0,1,0,plate,6);
    m.group(.414*sign,1.3,.126,1.03*sign,()=>{
      m.group(0,0,.037,0,()=>m.lathe([[-.048,0,0,ink],[-.038,.088,.088,shadow],
        [.005,.089,.089,edge],[.012,.079,.079,shadow],[.02,.073,.073,plate],
        [.025,.058,.058,brass],[.033,.047,.047,gold],[.041,.036,.036,edge],[.047,0,0]],20,true),1,Math.PI*.5);
      m.rod(-.018,.019,.086,.018,-.019,.086,.005,shadow,5);
    });
    piping(m,t=>point(sign*1.42*t,.986,.008),19,.009,edge);
  }
  // Roll the face over onto the domed skull instead of ending it in a plane.
  const vault=(u,v)=>{
    const a=(u-.5)*2.96,c=Math.cos(a),p=point(a,1);
    const swell=Math.sin(v*Math.PI);
    return [p[0]*(1-v)+.283*Math.sin(a)*v,
      p[1]*(1-v)+(1.505+.101*c)*v+.032*swell,p[2]*(1-v)+.113*c*v];
  };
  sheet(m,vault,36,5,plate);
  for(let i=-2;i<=2;i++)piping(m,t=>vault(.5+i*.124,t),6,.007,i?shadow:edge);
}

// Articulated cheek plates curve back around the head. The cutout stays
// clear of the expression even in profile, with a strap inside each hinge.
export function earGuard(m,sign,shell,rim,shadow,samurai) {
  const form=(u,v,relief=0)=>{
    const a=sign*(1.046+.693*u-.048*v);
    const w=.406+.054*(1-v)+.016*Math.sin(v*Math.PI)+relief;
    return [Math.sin(a)*w,.904+.41*v+.065*(u-.49)**2+.021*Math.cos(u*6.28)*(1-v),
      Math.cos(a)*w*.928];
  };
  sheet(m,(u,v)=>form(u,v,-.024),8,5,leather,sign>0);
  sheet(m,form,9,8,(u,v)=>u===0||u===1||v<.125?shadow:shell,sign<0);
  if(!samurai){
    // Fold a reinforcement into the cheek piece. A recessed bed and
    // polished rib keep the fluting legible when seen behind the visor.
    const flute=(t,w)=>form(.492+.31*(w*2-1)*Math.sin(t*Math.PI),
      .197+.606*t,.005+.017*Math.sin(w*Math.PI)*Math.sin(t*Math.PI));
    sheet(m,flute,10,6,(t,w)=>w===0||w===1?shadow:tint(shell,.85+.198*w),sign>0);
    piping(m,t=>flute(t,.5),10,.0067,rim,5);
    for(const w of [0,1])piping(m,t=>flute(t,w),10,.0049,shadow,5);
  }
  for(const u of [0,1]){
    sheet(m,(a,v)=>form(u,v,(a-1)*.026),1,6,shadow);
    piping(m,v=>form(u,v,.003),8,.007,rim);
  }
  for(const [v,c] of [[.01,shadow],[.073,rim],[.172,shadow]])piping(m,u=>form(u,v,.004),8,.01,c);
  for(const u of [.18,.82])for(const v of [.23,.81])
    m.ellipsoid(...form(u,v,.004),.014,.014,.014,gold,7,4);
  if(samurai)for(let i=0;i<3;i++){
    const f=(u,v)=>form(u,i*.263+v*.251,.022-.018*v);
    sheet(m,f,8,2,0x9d1629,sign<0);
    piping(m,t=>f(t,0),8,.012,brass);
    for(const u of [.22,.75])for(const d of sides){
      piping(m,t=>form(u+d*(t-.5)*.153,i*.263+.085+.254*t,.031+.006*Math.sin(t*Math.PI)),4,.0086,d<0?gold:0xe17138,5);
    }
  }
}

// Shaped, overlapping lames across the lower cuirass, with a return on the
// rolled lower lip, bronze fastenings and a scribed groove below each one.
export function faulds(m,main,dark,edge) {
  for(let j=0;j<2;j++){
    const form=(u,v,out=0)=>{
      const a=(u-.5)*2.65,c=Math.cos(a);
      const y=.266+.089*j+.078*(1-c)+.097*v;
      const r=.343+.052*j+.055*(1-c)+.066*v+.031*(1-v)**2+out;
      return [r*Math.sin(a),y,(.919*r+.013)*c];
    };
    const hue=j?main:tint(main,.87);
    sheet(m,form,24,5,(_,v)=>v===0?dark:v<.3?tint(hue,1.12):hue);
    sheet(m,(u,v)=>form(u,0,-.031*v),24,1,dark);
    for(const [v,r,c] of [[.0,.008,edge],[.24,.004,dark]])piping(m,u=>form(u,v,.004),24,r,c);
    for(let i=1;i<=5;i++){
      const p=form(i/6,.484,.004);
      m.ellipsoid(...p,.013,.013,.013,brass,7,4);
      m.ellipsoid(p[0],p[1]+.003,p[2]+.004,.01,.01,.01,gleam,7,4);
    }
  }
}
