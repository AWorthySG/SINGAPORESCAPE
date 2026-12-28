import {sheet} from '../../preview-3d/modelling.js';
import {shade} from './forms.js';

const ease=(a,b,v)=>{const k=Math.min(1,Math.max(0,(v-a)/(b-a)));return k*k*(3-2*k);};
// Two plump turns of the Reservoir Serpent. A single tube carries both the
// green back and the cream belly, so the plates bend round with the coil.
export function lotusNest(m,p,chip){
  const {c}=p,belly=0xfbe9a0,groove=0xd9b967,rim=shade(c,.71);
  const at=(u,v)=>{
    const a=Math.PI*2*(.27+2.12*v),k=ease(.43,.76,v);
    // The last bend tucks under the neck so its end never shows.
    const R=(.379-.171*k)*(1-.68*ease(.9,1,v)),r=(.146-.021*k)*Math.min(1,.55+v*9)*Math.min(1,(1.012-v)*15);
    const q=(u-.5)*Math.PI*2,out=R+r*Math.cos(q);
    return [Math.sin(a)*out+.014*k,.139+.213*k+r*.97*Math.sin(q),Math.cos(a)*out*.89-.012*k];
  };
  const around=m.coarse?8:24,along=m.coarse?36:150;
  // u .5 faces out. The belly wraps from beneath to just below the middle.
  sheet(m,at,around,along,(u,v)=>{
    const j=Math.round(v*along),i=Math.round(u*around),q=u*24;
    if(q>3.6&&q<11.4)return j%6===0&&!m.coarse?groove:belly;
    if(q>2.6&&q<12.4)return rim;
    if(chip&&v>.21&&v<.31)return shade(c,.63);
    if(m.coarse)return c;
    // Soft staggered scales: a dark notch at the root, a pale crown.
    const brick=(j+(i%4<2?0:2))%4;
    const tone=brick===0?.925:brick===2?1.06:1;
    return shade(c,tone*(q>13&&q<18?1.05:.98));
  },true);
  m.ellipsoid(0,.161,-.017,.291,.121,.247,shade(c,.7),14,7);
}
