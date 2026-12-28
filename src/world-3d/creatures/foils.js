import {sheet,piping} from '../../preview-3d/modelling.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {marking} from './contour.js';
import {sides,shade} from './shapes.js';

// A thick leading edge rolls into a sharp trailing edge. Both sides
// follow the same spine, even on the rotating tail stock of the dolphin.
function foil(m,form,n,thickness,base,edge,blacktip) {
  surface(m,finish.scale,()=>{
    for(const sign of sides) {
      const skin=(u,v)=>{
        const pos=form(u,v);
        const t=sign*thickness*(1-.974*v)*Math.sqrt(1-u)*Math.sin(Math.PI*u)**.523;
        pos[n]+=t;
        return pos;
      };
      sheet(m,skin,6,8,(u,v)=>{
        if(blacktip&&v>.836-.12*u)return v===1?0x2b3757:0x1d2943;
        if(v>.71)return edge;
        return shade(base,1.069-.302*u-.119*v);
      },sign<0);
      for(const u of [.37,.533,.711])piping(m,t=>skin(u+.13*t,.25+t*.539),5,
        t=>.0017*(1-.978*t),shade(base,.818),4);
    }
    piping(m,t=>form(0,t),9,t=>.006*(1-.91*t),shade(base,1.25),5);
  });
}

export function dorsal(m,c,edge,shark) {
  foil(m,(u,v)=>{
    const lead=.144-.337*v+.069*v*v;
    const chord=.323*(1-v)*(.913-.387*Math.sin(Math.PI*v));
    return [0,.151+.312*v-.012*u*(1-v),lead-u*chord];
  },0,.057,c,edge,shark);
}
export function flipper(m,d,c,edge,shark) {
  foil(m,(u,v)=>[d*(.332*v-.036*u*(1-v)),-.086*v-.063*v*v-.018*u*(1-v),
    .093-.17*v-.164*v*v-.241*u*(1-v)*(.86-.306*Math.sin(v*Math.PI))],1,.062,c,edge,shark);
}
export function tailFin(m,d,h,c,edge,shark) {
  foil(m,(u,v)=>[0,d*h*v,.072-.253*v-.211*u*(1-v)*(.789-.324*Math.sin(v*Math.PI))],
    0,.063,c,edge,shark&&d<0);
}
// Follow the real flank so the arches stay embedded through every tail stroke.
export function gills(m,body,d,edge,scale=1){
  const count=m.coarse?3:5;
  for(let j=0;j<count;j++){
    const z=(.194-.15*j/(count-1))*scale,w=(m.coarse?.009:.006)*scale;
    const slit=[[z,1.029*d,.001],[z-.023,1.287*d,w],[z-.027,1.551*d,w],
      [z-.014,1.807*d,w*.816],[z,1.938*d,.001]];
    marking(m,body,slit,shade(edge,.589));
    if(!m.coarse)marking(m,body,slit.map(([q,a,r])=>[q+r*1.52,a,r*.509]),shade(edge,1.43));
  }
}
