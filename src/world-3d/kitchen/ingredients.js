import { mix } from '../../preview-3d/carpentry.js';
import { sheet, piping, tint } from '../../preview-3d/modelling.js';
import { surface, finish as F } from '../../preview-3d/surfaces.js';

const tau=2*Math.PI;
const sample=i=>.5+.5*Math.sin(i*49.469+5.876*Math.sin(i*14.72));

// Follow the shoulder of a bowl-pressed portion. The rice inside stays
// solid. Only the grains that break the surface need a separate silhouette.
export function steamedRice(m,c,r,h){
  const point=(a,t)=>{
    const radius=r*Math.sin(1.57*t)**.84*(1+.016*Math.sin(a*7+3*t)+.019*Math.cos(11*a+7*t));
    return [radius*Math.sin(a),h*(1-t**3.71+.019*Math.cos(a*13+3*t)*t),radius*Math.cos(a)];
  };
  surface(m,F.paper,()=>{
    sheet(m,(u,v)=>point(tau*u,.012+.988*v),29,11,
      (u,v)=>tint(c,1.043-.12*v-.063*sample(Math.round(29*u)%29+v*11)),true);
    // A tiny cap closes the centre between the first grains.
    m.ellipsoid(0,h-.004,0,r*.159,.009,r*.152,c,7,3);
    for(let j=0;j<119;j++){
      const a=j*2.4,t=Math.sqrt((j+.5)/122);
      const [x,y,z]=point(a,t);
      const width=(.038+.018*sample(j))*r;
      const angle=sample(31+j)*2.85;
      const tone=mix(c,0xffffed,.23+.52*sample(j+1));
      m.group(x,y,z,a,()=>{
        m.group(0,0,0,angle,()=>m.ellipsoid(0,0,0,width,width*.804,width*2.17,tone,5,3));
      },1,1.461*t**2.27);
    }
  });
}

// Broad banana leaf cut to fit inside the rim. Angled parallel veins run
// out from the folded midrib. Both halves curl up against the porcelain.
export function bananaLeaf(m){
  const leaf=(s,t)=>{
    const z=.531*t-.043*s;
    const w=.56*Math.sqrt(Math.max(.012,1-t*t));
    const x=s*w*(.977+.019*Math.sin(17*t)+.012*Math.sin(31*t));
    const y=.138+.036*(s*s+t*t)+.006*Math.sin(28*t)*s+.02*Math.abs(s)**5;
    return [x,y,z];
  };
  surface(m,F.leaf,()=>{
    for(const d of [-1,1]){
      sheet(m,(u,v)=>leaf(d*u,2*v-1),6,36,(u,v)=>mix(0x185528,d>0?0x90b83b:0x6cb337,
        .16+.23*Math.sin(94*v)+.326*u+.183*Math.cos(68*v)),d>0);
      for(let i=0;i<14;i++){
        const t=i*.137-.897;
        piping(m,v=>leaf(d*v,t),5,u=>.0053*(1-.91*u),0x96bc45,3);
      }
    }
    piping(m,v=>leaf(0,2*v-1),13,t=>.015-.009*t,0xa3c54d,5);
  });
}

// The cut face, golden skin and pale fat are separate layers. Keep the
// slices slightly unequal and offset so the edge of each cut is visible.
export function slicedChicken(m){
  surface(m,F.wet,()=>m.ellipsoid(.248,.144,-.04,.181,.012,.30,0x8c3f15,19,4));
  for(let i=0;i<6;i++){
    const broad=.096+.057*Math.sin((i+.5)*Math.PI/6),h=.068+.011*Math.sin(i*2.188);
    const skin=(u,v)=>[broad*(u*2-1),h+.021*Math.sin(u*3.143)+
      .004*Math.cos(u*14+v*5+i*2.44)-.009*(2*v-1)**2,(v*2-1)*(.052+.004*Math.cos(12*u))];
    m.group(.173+.031*i,.193,-.286+.096*i,.244+.067*Math.sin(i),()=>{
      surface(m,F.skin,()=>{
        m.lathe([[-.053,0,0,0xae6234],[-.042,broad*.93,.047,0xecad76],
          [.018,broad*1.04,.058,0xffd7a1],[h-.003,broad,.056,0xffdfa2],[h+.006,0,0]],14,true,true);
        for(const d of [-1,1])sheet(m,(u,v)=>{
          const p=skin(u,d<0?0:1);
          p[1]-=(1-v)*.106;p[2]*=.971-.099*(1-v);
          return p;
        },12,4,(u,v)=>v===1?0xe3ae65:tint(0xffdba9,.937+.07*Math.cos(u*32+i+v)),d<0);
      });
      surface(m,F.wet,()=>{
        sheet(m,skin,13,5,(u,v)=>mix(0xac481b,0xffc863,
          .53+.184*Math.sin(u*8+v*4.86+i)+.188*Math.cos(17*u+i*3.43+14*v)),true);
        for(const d of [0,1])piping(m,u=>skin(u,d),10,.006,0xb35519,4);
      });
    },1,-.127,.054*Math.cos(i*1.764));
  }
}

export function ikanBilis(m){
  // Crisp anchovies with tapered bodies, forked tails and roasted peanuts.
  for(let i=0;i<9;i++)m.group(-.055+i*.029,.179+i*.004,.311+.051*Math.sin(i),i*2.49,()=>{
    const c=i%2?0xb56228:0xd58334;
    m.sweep([[.012,0,-.1,0,0x8c411d],[0,0,-.079,.018,c],[-.01,0,-.033,.021,0xffbf67],
      [0,0,.032,.014,0xc87934],[.023,.013,.08,.005]],6,true);
    for(const d of [-1,1])m.tri([.022,.012,.076],[.019,.012,.097],[.023+.023*d,.017,.108],c);
    m.ellipsoid(0,.015,-.078,.006,.005,.006,0x412125,5,3);
  });
  for(let i=0;i<7;i++)m.group(.029+.142*Math.sin(i*4.743),.214+i*.003,.304+.056*Math.cos(i*4.743),
    .72*i,()=>m.ellipsoid(0,0,0,.024,.021,.041,i%2?0x8d3b21:0xb95627,7,4));
}

export function sambalPaste(m){
  surface(m,F.wet,()=>{
    m.ellipsoid(.302,.182,.182,.139,.047,.116,0x98261a,14,5);
    for(let i=0;i<32;i++){
      const r=Math.sqrt((i+.5)/32),a=i*2.4;
      const x=.302+.105*r*Math.cos(a),z=.182+.093*r*Math.sin(a);
      const y=.247-.055*r*r+.012*Math.sin(11*a);
      m.ellipsoid(x,y,z,.044,.02,.031,i%3===0?0xd53017:0xb2270f,6,3);
      if(i%3===1)m.ellipsoid(x,y+.017,z,.009,.005,.014,0xffb853,5,3);
    }
  });
}

export function skewer(m,i) {
  surface(m,F.cane,()=>m.rod(0,0,-.451,0,0,.573,.012,0xeab065,7));
  for(let j=0;j<4;j++){
    const k=i*4+j,base=.125*j-.327,spin=k*1.491;
    const cross=(a,t)=>{
      const bulge=.049+.009*Math.cos(a*3+t*5+spin)+.005*Math.cos(t*8+spin);
      const r=bulge*(1.04-.43*(2*t-1)**4);
      return [r*Math.cos(a)+.012*Math.sin(spin+t*4),r*Math.sin(a),base+.14*(t-.5)];
    };
    surface(m,F.leather,()=>{
      sheet(m,(u,v)=>cross(u*tau,v),10,6,(u,v)=>{
        const q=.53+.29*Math.cos(2*u*tau+4.02*v+spin)+.175*Math.cos(u*tau*4-8*v+spin);
        const c=mix(0x732717,0xff972b,q);
        return v===0||v===1?tint(c,.592):c;
      });
      for(const v of [0,1])for(let a=0;a<10;a++)
        m.tri(cross(a*tau/10,v),cross((a+1)*tau/10,v),[0,0,base+.138*(v-.5)],0x83381b);
      piping(m,t=>cross(.291+2.52*t,.27+.061*Math.cos(spin+5*t)),7,.006,0x532013,4);
    });
  }
}
