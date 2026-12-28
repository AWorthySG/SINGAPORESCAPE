import { blade } from '../../botany.js';
import { sheet,piping } from '../../modelling.js';
import { mix } from '../../carpentry.js';
import { finish as F,surface } from '../../surfaces.js';

// A compound spray bends along its midrib and carries offset pairs of
// leaves. Normalised dimensions let the same shoot travel from the crown
// of a rain tree to a small fork of a mangrove.
export function spray(m,p,len,seed,willowy=false){
  const twist=Math.sin(seed*2.117);
  const lift=.176+.114*Math.sin(seed*5.42);
  const at=t=>[len*(.052*t+.167*t*t*twist),len*(lift*t+.49*t*(1-t)),len*.886*t];
  const green=mix(p[1],p[3],.26);
  const young=mix(p[3],p[4],.456+.194*twist);
  surface(m,F.bark,()=>piping(m,at,4,t=>len*(.035-.029*t),mix(0x77552d,p[1],.45),4));
  surface(m,F.foliage,()=>{
    const pairs=willowy?4:3;
    for(let j=0;j<pairs;j++)for(const d of [-1,1]){
      const t=.191+.666*(j+(d+1)*.132)/pairs;
      const noise=Math.sin(2.293*j+3.924*seed+.564*d);
      const length=len*(willowy?.761:.572)*(1.083-.336*t+.156*noise);
      const width=length*(willowy?.104:.241)*(1+.119*noise);
      const a=d*(1.178-.501*t+.163*noise);
      m.group(...at(t),a,()=>{
        blade(m,width,.163*length,length,-length*(willowy?.612:.234+.101*noise),
          j===0?p[1]:green,noise>.09?young:p[3],length*.203*noise,willowy?4:3,false);
      },1,.14+noise*.21,d*(.379+.261*noise));
    }
    m.group(...at(.863),.311*twist,()=>{
      blade(m,len*(willowy?.075:.144),len*.113,len*.5,-len*.166,p[2],young,len*.076,4,true);
    },1,-.07,.49*twist);
  });
}

// Old leaf bases clasp individual culms. The scar turns round the node
// and the papery point curls away from the upper internode.
export function sheath(m,r,h,p,dry){
  const shadow=mix(p[0],0x7b3e22,.54),tip=dry?0xe4b869:mix(p[3],0xe9d96a,.37);
  const hue=dry?0xa47738:p[2];
  const form=(u,v)=>{
    const a=(u-.5)*(3.809-3.397*v)+.568*v;
    const s=r*(1.114-.167*v+.71*v*v*v);
    return [Math.sin(a)*s,h*v*(1-.177*Math.abs(u-.5)),Math.cos(a)*s];
  };
  surface(m,dry?F.cane:F.leaf,()=>{
    sheet(m,form,6,4,(_,v)=>v===0?shadow:v>.72?tip:hue);
    piping(m,t=>form(.48,t),4,t=>r*(.069-.054*t),tip,4);
  });
}

// Fine bark breaks and concentric wound wood grow around a branch scar.
export function knot(m,r,w){
  const ring=(a,t,lift)=>[Math.sin(a)*r*.441*t,
    r*(.618*Math.cos(a)*t-.101*Math.cos(2*a)*t),r*(1+lift-.106*t*t)];
  surface(m,F.bark,()=>{
    const band=(a,b,l,r,c,d)=>sheet(m,(u,v)=>ring(u*2*Math.PI,a+(b-a)*v,l+(r-l)*v),
      12,1,(_,v)=>v?d:c);
    band(.018,.463,.036,.052,w[0],w[1]);
    band(.463,.621,.052,.179,w[1],w[3]);
    band(.621,.824,.179,.142,w[3],w[2]);
    band(.824,1.2,.142,-.103,w[2],w[1]);
  });
}
