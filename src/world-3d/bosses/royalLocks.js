import {mix} from '../../preview-3d/carpentry.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {sides,shade} from './forms.js';

const tau=2*Math.PI;

// An oval, ribbed cross-section follows a continuous guide from the
// parting down to the very tip. The groove, the warm reflection and
// the outline turn with the same twist, even around the reverse curl.
function wave(m,knots,phase,body,high,slender=false){
  const around=m.coarse?6:slender?10:14;
  const count=(knots.length-1)*(m.coarse?1:slender?2:3);
  function sample(v){
    const k=v*(knots.length-1),j=Math.min(knots.length-2,Math.floor(k)),t=k-j;
    const b=knots[j],c=knots[j+1],a=knots[j-1]||b,d=knots[j+2]||c;
    return b.map((x,i)=>x+.5*t*(c[i]-a[i]+t*(2*a[i]-5*x+4*c[i]-d[i]+t*(3*(x-c[i])+d[i]-a[i]))));
  }
  const frame=Array.from({length:count+1},(_,i)=>sample(i/count));
  // Project the section onto the plane perpendicular to the guide.
  // At the turn of a curl this keeps the underside from folding through
  // the outer edge. Transport the width vector so twists stay continuous.
  let axis=[1,0,0];
  const frames=frame.map((p,i)=>{
    const a=frame[i-1]||p,b=frame[i+1]||p;
    let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
    const l=1/(Math.hypot(x,y,z)||1);
    x*=l;y*=l;z*=l;
    const q=x*axis[0]+y*axis[1]+z*axis[2];
    const j=axis[0]-x*q,k=axis[1]-y*q,g=axis[2]-z*q;
    const r=1/(Math.hypot(j,k,g)||1);
    axis=[j*r,k*r,g*r];
    return [axis,[(y*g-z*k)*r,(z*j-x*g)*r,(x*k-y*j)*r]];
  });
  const at=(u,v,offset=0)=>{
    const [x,y,z,r]=frame[Math.round(v*count)];
    const a=tau*u+.573*Math.sin(8*v+phase),f=1+.058*Math.cos(4*tau*u-.512);
    const w=Math.max(.0004,r)*f;
    const [east,south]=frames[Math.round(v*count)];
    const t=w*Math.sin(a),q=(.706*w+offset)*Math.cos(a);
    return [x+t*east[0]+q*south[0],y+t*east[1]+q*south[1],z+t*east[2]+q*south[2]];
  };
  const colour=(u,v)=>{
    const crest=Math.pow(Math.max(0,Math.cos(12*v+phase+.416*Math.cos(tau*u))),3);
    const glint=Math.max(0,Math.cos(tau*u*3-.54));
    const base=shade(body,.906+.094*Math.cos(tau*u)+.074*Math.cos(4*tau*u-.881));
    return mix(base,high,(.12+.154*glint)*crest+.101*glint);
  };
  sheet(m,at,around,count,colour,true);
  if(!m.coarse&&!slender){
    // A single guard strand crosses each lock, picked out in the light.
    const path=t=>at(.027+.055*Math.sin(5*t+phase),t,.002);
    piping(m,path,count,t=>.0004+.00162*Math.sin(Math.PI*t),mix(body,high,.36),4);
  }
}

export function royalLocks(m,s){
  const sun=s.sun;
  const dye=sun?0x552226:0xfadba9,high=sun?0xd37945:0xfffdf4;
  const end=sun?.284:.317;
  // The back cascades in longer waves, the two sides curl up away
  // from the arms. Alternate waves in depth so they interleave.
  for(let j=-5;j<=5;j++){
    const u=j/5,a=Math.PI+u*1.792;
    const p=j*2.667+.641,q=Math.sin(p),l=Math.abs(u),d=j>0?1:-1;
    const w=.096-.009*l;
    const z=.244+.027*q;
    const y=end-.061*l+.058*q;
    const body=shade(dye,.943+.095*Math.cos(j*4.28));
    const flare=l*l*(sun?.054:.083);
    m.group(0,0,-.041,a,()=>{
      wave(m,[
        [0,.344,.071,w*.563],
        [.014*q,.273,.175,w*.853],
        [-.018*q,.178,.19+.027*l,w],
        [-.037*d+.029*q,.067+.023*q,z-.021,w*.964],
        [.018*q,-.028+.027*q,z+.036*l,w*.893],
        [.044*d+.012*q,-y*.48,z+.048+.039*l,w*.861],
        [.038*q,-y*.736,z+.023+flare,w*.715],
        [-.037*d,-y*.946,z+.037+flare,w*.472],
        [-.026*d,-y,z+.083+flare,w*.309],
        [.032*d,-y+.006+.039*l*l+.013*q,z+.119+flare,.001],
      ],p,body,high);
    });
  }
  if(!m.coarse)for(const d of sides){
    // A separate strand in front of the ear leaves the face clear.
    m.group(0,0,0,.632*d,()=>{
      wave(m,[
        [.016*d,.243,.153,.029],[.069*d,.156,.221,.041],
        [.068*d,.059,.233,.029],[.075*d,-.013,.256,.032],
        [.127*d,-.056,.282,.021],[.165*d,-.024,.253,.009],
        [.156*d,.013,.239,.001]
      ],.783*d,mix(dye,high,.19),high,true);
    });
  }
}
